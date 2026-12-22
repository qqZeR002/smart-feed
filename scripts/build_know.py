#!/usr/bin/env python3
"""Собирает большие темы знаний: know/src/<ключ>.txt -> know/<ключ>.json, longreads/k-*.json, know/quiz/<ключ>.txt, know/topics.js.

Запуск: python3 scripts/build_know.py            (все темы)
Темы перечислены в know/src/_topics.txt:  ключ|название|группа|оттенок 0-360|рисунки через запятую

Формат файла темы:
  @хук|заголовок            статья; следующая строка: вступление (2-3 предложения)
  #подзаголовок             раздел, ниже абзацы, каждый с новой строки
  *главная мысль            пункт «Главное»
  ~источник                 где об этом написано
  v|id|язык|заголовок|хук|описание|теги через запятую
  1|вопрос|верный|неверный|неверный|неверный|почему         вопрос квиза, сложность 1-5
  ?1|утверждение|1 правда, 0 миф|почему
  =ТЕРМИН|определение

«В этот день»: know/src/_days.txt, строка ММ-ДД|год|тема|хук|текст -> know/days/ММ.json
"""
import hashlib, json, re, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KNOW, SRC = ROOT / "know", ROOT / "know" / "src"
META = SRC / "_videos.json"  # автор и подтверждение, что ролик открыт и его можно встроить
meta = json.loads(META.read_text(encoding="utf-8")) if META.exists() else {}
errors, warns = [], []


def oembed(vid):
    url = "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote("https://www.youtube.com/watch?v=" + vid)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                d = json.load(r)
                return vid, {"author": d["author_name"], "title": d["title"]}
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404):
                return vid, None
        except OSError:
            pass
        time.sleep(1 + attempt)
    return vid, "error"


def parse(key):
    arts, vids, quiz, terms, art = [], [], [], [], None
    for n, line in enumerate((SRC / f"{key}.txt").read_text(encoding="utf-8").splitlines(), 1):
        line, at = line.strip(), f"{key}:{n}"
        if not line:
            continue
        p = line.split("|")
        if line[0] == "@":
            if len(p) != 2:
                errors.append(f"{at}: нужен хук|заголовок"); continue
            art = {"hook": p[0][1:].strip(), "title": p[1].strip(), "body": "", "sections": [], "takeaways": [], "sources": []}
            arts.append(art)
        elif line.startswith("v|"):
            art = None
            if len(p) not in (6, 7) or not re.fullmatch(r"[\w-]{11}", p[1]) or p[2] not in ("ru", "en"):
                errors.append(f"{at}: плохая строка ролика"); continue
            vids.append(p[1:])
        elif re.match(r"[1-5]\|", line):
            art = None
            if len(p) != 7 or not all(x.strip() for x in p) or len({x.lower().strip() for x in p[2:6]}) < 4:
                errors.append(f"{at}: вопрос: 7 колонок, 4 разных ответа"); continue
            quiz.append(line)
        elif re.match(r"\?[1-5]\|", line):
            art = None
            if len(p) != 4 or p[2] not in "01":
                errors.append(f"{at}: правда или миф: 4 колонки"); continue
            quiz.append(line)
        elif line[0] == "=":
            art = None
            if len(p) != 2:
                errors.append(f"{at}: термин|определение"); continue
            word = re.escape(p[0][1:].lower()[: max(4, len(p[0]) - 3)])
            if re.search(r"\b" + word, p[1].lower()):
                errors.append(f"{at}: в определении есть сам термин")
            terms.append(line)
        elif art is None:
            errors.append(f"{at}: непонятная строка: {line[:50]}")
        elif line[0] == "#":
            art["sections"].append({"h": line[1:].strip(), "p": []})
        elif line[0] == "*":
            art["takeaways"].append(line[1:].strip())
        elif line[0] == "~":
            art["sources"].append(line[1:].strip())
        elif not art["body"]:
            art["body"] = line
        elif art["sections"]:
            art["sections"][-1]["p"].append(line)
        else:
            errors.append(f"{at}: абзац до первого раздела")
    for a in arts:
        if len(a["sections"]) < 3 or len(a["takeaways"]) < 2 or not a["sources"]:
            errors.append(f"{key}: «{a['title']}»: нужно 3 раздела, 2 вывода и источник")
        if len(a["hook"]) > 80:
            warns.append(f"{key}: длинный хук ({len(a['hook'])}): {a['hook']}")
    qs = [q.split("|")[1] for q in quiz]
    for q in {q for q in qs if qs.count(q) > 1}:
        errors.append(f"{key}: повтор вопроса: {q}")
    return arts, vids, quiz, terms


def days(keys):
    """366 событий, по одному на день; телефон качает только текущий месяц."""
    by, seen = {}, set()
    for n, line in enumerate((SRC / "_days.txt").read_text(encoding="utf-8").splitlines(), 1):
        p = [x.strip() for x in line.split("|")]
        if len(p) != 5 or not all(p) or not re.fullmatch(r"\d\d-\d\d", p[0]) or p[0] in seen or p[2] not in keys:
            errors.append(f"_days:{n}: плохая строка или повтор дня: {line[:50]}"); continue
        seen.add(p[0])
        by.setdefault(p[0][:2], {})[p[0][3:]] = {"y": p[1], "topic": p[2], "hook": p[3], "body": p[4]}
    if len(seen) != 366:
        errors.append(f"_days: дней {len(seen)}, а нужно 366")
    (KNOW / "days").mkdir(exist_ok=True)
    for m, d in by.items():
        (KNOW / "days" / f"{m}.json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main():
    topics = [l.split("|") for l in (SRC / "_topics.txt").read_text(encoding="utf-8").splitlines() if l.strip() and l[0] != "/"]
    days({t[0] for t in topics} | set("ai tech science space brain history psy health code books".split()))
    data = {t[0]: parse(t[0]) for t in topics if (SRC / f"{t[0]}.txt").exists()}
    need = {v[0] for d in data.values() for v in d[1]} - set(meta)
    if need:
        with ThreadPoolExecutor(4) as ex:
            for vid, m in ex.map(oembed, sorted(need)):
                if m != "error":
                    meta[vid] = m
                else:
                    warns.append(f"ролик {vid} не проверен: нет связи")
        META.write_text(json.dumps(meta, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
    known = {x.get("video_id") for x in json.loads((ROOT / "feed.json").read_text(encoding="utf-8"))["items"]}
    now, out, total = int(time.time() * 1000), [], [0, 0, 0]
    (KNOW / "quiz").mkdir(exist_ok=True)
    for t in topics:
        key = t[0]
        if key not in data:
            continue
        arts, vids, quiz, terms = data[key]
        path = KNOW / f"{key}.json"
        old = {x["id"]: x for x in json.loads(path.read_text(encoding="utf-8"))["items"]} if path.exists() else {}
        items = []

        def put(it):
            was = old.get(it["id"], {})
            it["ts"] = was.get("ts", now - len(items) * 1000)
            it["date"] = was.get("date", time.strftime("%Y-%m-%d"))
            items.append(it)

        for a in arts:
            aid = f"k-{key}-" + hashlib.sha1(a["title"].encode()).hexdigest()[:8]
            words = sum(len(p.split()) for s in a["sections"] for p in s["p"]) + len(a["body"].split())
            put({"id": aid, "kind": "article", "hook": a["hook"], "title": a["title"], "body": a["body"], "tags": [t[1].lower()], "long": max(1, round(words / 150))})
            long = {"title": a["title"], "lead": a["body"], "sections": a["sections"], "takeaways": a["takeaways"], "sources": a["sources"]}
            (ROOT / "longreads" / f"{aid}.json").write_text(json.dumps(long, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        for v in vids:
            vid, lang, title, hook, body = v[:5]
            if not meta.get(vid):
                errors.append(f"{key}: ролик {vid} закрыт или его нельзя встроить: {title}"); continue
            if vid in known:
                warns.append(f"{key}: ролик {vid} уже есть, пропущен: {title}"); continue
            known.add(vid)
            put({"id": "kv-" + vid, "kind": "video", "video_id": vid, "short": False, "lang": lang, "hook": hook, "title": title, "body": body,
                 "tags": [t[1].lower()] + [x.strip() for x in (v[5] if len(v) > 5 else "").split(",") if x.strip()],
                 "source_title": meta[vid]["author"], "source_url": "https://www.youtube.com/watch?v=" + vid})
        path.write_text(json.dumps({"items": items}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        (KNOW / "quiz" / f"{key}.txt").write_text("\n".join(quiz + terms) + "\n", encoding="utf-8")
        out.append({"k": key, "n": t[1], "g": t[2], "h": int(t[3]), "pic": t[4].split(","), "quiz": 1})
        na = sum(i["kind"] == "article" for i in items); nv = len(items) - na
        total = [total[0] + na, total[1] + nv, total[2] + len(quiz)]
        print(f"{key:9} статей {na:2}  роликов {nv:2}  вопросов {len(quiz):2}  терминов {len(terms):2}" + ("   МАЛО" if len(items) < 10 else ""))
    (KNOW / "topics.js").write_text("/* собрано scripts/build_know.py из know/src/_topics.txt, руками не править */\nwindow.KNOW=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"тем {len(out)}, статей {total[0]}, роликов {total[1]}, вопросов {total[2]}")
    print("\n".join(warns + ["ОШИБКА " + e for e in errors]))
    sys.exit(bool(errors))


main()
