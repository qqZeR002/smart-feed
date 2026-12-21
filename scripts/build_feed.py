"""Собирает feed.json для «Умной ленты».

Берёт свежие ролики из RSS-лент YouTube-каналов и новости из RSS-лент изданий,
просит бесплатную нейросеть GitHub Models перевести и пересказать их по-русски,
добавляет квизы, пересказы книг и факты по профилю, и сохраняет всё в feed.json.

Запускается из GitHub Actions по расписанию. Нужна только стандартная библиотека Python.
Переменные окружения: GITHUB_TOKEN (для GitHub Models), MODEL (необязательно).
"""

import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEED = os.path.join(ROOT, "feed.json")
SOURCES = os.path.join(ROOT, "scripts", "sources.json")
PROFILE = os.path.join(ROOT, "profile.json")

TOKEN = os.environ.get("GITHUB_TOKEN", "")
MODELS = [m for m in [os.environ.get("MODEL"), "openai/gpt-4.1-mini", "openai/gpt-4o-mini"] if m]
ENDPOINT = "https://models.github.ai/inference/chat/completions"

KEEP_DAYS = 45          # сколько дней хранить карточки
MAX_ITEMS = 700         # максимум карточек в feed.json
PER_SOURCE = 3          # сколько новых записей брать из одного источника за запуск
MAX_AGE_DAYS = 10       # не брать записи старше
BATCH = 8               # записей в одном запросе к нейросети
TOPICS = ["ai", "tech", "science", "space", "brain", "history", "books", "code", "save", "earn", "startup", "psy", "health"]

NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "media": "http://search.yahoo.com/mrss/",
    "content": "http://purl.org/rss/1.0/modules/content/",
}


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def fetch(url, data=None, headers=None, timeout=25):
    h = {"User-Agent": "smart-feed/1.0 (+personal learning feed)"}
    h.update(headers or {})
    req = urllib.request.Request(url, data=data, headers=h)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def clean(text, limit=1200):
    text = re.sub(r"<[^>]+>", " ", text or "")
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()[:limit]


def parse_date(s):
    if not s:
        return None
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00"))
    except ValueError:
        pass
    try:
        return parsedate_to_datetime(s)
    except (TypeError, ValueError):
        return None


def item_id(*parts):
    return hashlib.sha1("|".join(parts).encode()).hexdigest()[:12]


def read_youtube(src):
    url = "https://www.youtube.com/feeds/videos.xml?channel_id=" + src["id"]
    root = ET.fromstring(fetch(url))
    out = []
    for e in root.findall("atom:entry", NS):
        vid = e.findtext("yt:videoId", "", NS)
        title = e.findtext("atom:title", "", NS)
        desc = e.findtext("media:group/media:description", "", NS)
        link = e.find("atom:link", NS)
        href = link.get("href") if link is not None else ""
        out.append({
            "kind": "video", "video_id": vid, "short": "/shorts/" in href,
            "orig_title": clean(title, 200), "orig_text": clean(desc, 900),
            "source_title": src["name"], "source_url": "https://www.youtube.com/watch?v=" + vid,
            "date": parse_date(e.findtext("atom:published", "", NS)), "topic": src["topic"],
        })
    return out


def read_rss(src):
    root = ET.fromstring(fetch(src["url"]))
    out = []
    entries = root.findall("./channel/item") or root.findall("atom:entry", NS)
    for e in entries:
        if e.tag.endswith("entry"):
            title = e.findtext("atom:title", "", NS)
            link = e.find("atom:link", NS)
            href = link.get("href") if link is not None else ""
            text = e.findtext("atom:summary", "", NS) or e.findtext("atom:content", "", NS)
            date = parse_date(e.findtext("atom:updated", "", NS) or e.findtext("atom:published", "", NS))
        else:
            title = e.findtext("title", "")
            href = e.findtext("link", "")
            text = e.findtext("description", "") or e.findtext("content:encoded", "", NS)
            date = parse_date(e.findtext("pubDate", ""))
        if not href.startswith("https://"):
            continue
        out.append({
            "kind": "news", "orig_title": clean(title, 200), "orig_text": clean(text, 900),
            "source_title": src["name"], "source_url": href, "date": date, "topic": src["topic"],
        })
    return out


def llm(prompt, max_tokens=4000):
    """Один запрос к GitHub Models. Возвращает разобранный JSON или None."""
    if not TOKEN:
        return None
    for model in MODELS:
        body = json.dumps({
            "model": model, "temperature": 0.4, "max_tokens": max_tokens,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": "Ты редактор познавательной ленты для русскоязычного читателя. Пишешь живо, понятно и точно, без markdown. Отвечаешь только валидным JSON."},
                {"role": "user", "content": prompt},
            ],
        }).encode()
        for attempt in range(3):
            try:
                raw = fetch(ENDPOINT, data=body, timeout=120, headers={
                    "Authorization": "Bearer " + TOKEN, "Content-Type": "application/json", "Accept": "application/json",
                })
                try:
                    text = json.loads(raw)["choices"][0]["message"]["content"] or ""
                except (ValueError, KeyError, IndexError):
                    log(f"llm {model}: unexpected response: {raw[:300]!r}")
                    break
                m = re.search(r"[\[{].*[\]}]", text, flags=re.S)
                if not m:
                    log(f"llm {model}: no JSON in answer: {text[:300]!r}")
                    continue
                return json.loads(m.group(0))
            except urllib.error.HTTPError as e:
                log(f"llm {model}: HTTP {e.code}")
                if e.code == 429:
                    time.sleep(30 * (attempt + 1))
                    continue
                break
            except Exception as e:  # сеть, разбор JSON
                log(f"llm {model}: {type(e).__name__}: {e}")
                time.sleep(5)
    return None


def profile_text(p):
    parts = []
    for key, label in [("who", "Кто читатель"), ("about", "Увлечения"), ("goals", "Цели"), ("books", "Книги по душе"), ("level", "Уровень")]:
        if p.get(key):
            parts.append(f"{label}: {p[key]}")
    if p.get("interests"):
        parts.append("Ключевые интересы: " + ", ".join(p["interests"]))
    if p.get("topics"):
        parts.append("Темы: " + ", ".join(p["topics"]))
    return ". ".join(parts) or "Любознательный читатель, интересуется нейросетями, наукой и саморазвитием."


def enrich(batch, prof):
    """Перевод, пересказ, теги и квиз для пачки записей."""
    listing = [{"i": i, "type": x["kind"], "source": x["source_title"], "title": x["orig_title"], "text": x["orig_text"][:700]} for i, x in enumerate(batch)]
    prompt = f"""Профиль читателя: {profile_text(prof)}
Вот новые материалы (видео и новости) на разных языках:
{json.dumps(listing, ensure_ascii=False)}

Для КАЖДОГО материала верни объект:
{{"i": номер, "title": "заголовок по-русски, до 90 символов, цепляющий, но честный",
 "body": "2–3 предложения по-русски: о чём это и главная мысль (для видео: о чём ролик)",
 "more": "3–5 предложений: подробности, что это значит и почему важно",
 "tags": ["3–5 тегов по-русски, 1–2 слова"],
 "topic": один из {TOPICS},
 "useful": число 0–10, насколько это полезно и познавательно (реклама, мелочи и сплетни ниже 4)}}
Плюс сделай 1 квиз по самому интересному материалу:
{{"quiz": {{"for": номер, "title": "вопрос", "options": ["4 варианта"], "answer": индекс верного, "more": "объяснение ответа"}}}}
Опирайся только на данные выше, ничего не выдумывай.
Верни ТОЛЬКО JSON: {{"items": [...], "quiz": {{...}}}}"""
    return llm(prompt)


def extras(prof, known_titles):
    """Пересказы книг и познавательные факты по профилю (без привязки к новостям)."""
    prompt = f"""Профиль читателя: {profile_text(prof)}
Сделай 6 познавательных карточек для его ленты:
- 2 карточки kind "book" про одну реальную популярную книгу, которая поможет читателю стать лучше (саморазвитие, мышление, деньги, бизнес, наука — под его цели). Первая карточка-тизер: title цепляет, hook это интригующее начало (история автора или яркий факт из книги), body главная идея, more «почему стоит прочитать». Вторая: одна практическая идея из книги и как её применить;
- 1 карточку kind "quiz" по этой книге;
- 3 карточки kind "fact" или "article": проверенные, интересные знания по его темам и целям (не новости), полезные для того, к чему он стремится.
Пиши только то, в чём уверен. Не повторяй: {' | '.join(known_titles[:80])}
Для карточек о книге (и квиза по ней) заполни book_title, author, year и series = "«Название», Автор". Не повторяй уже прочитанные: {', '.join(prof.get('read_books', [])) or 'нет'}.
Верни ТОЛЬКО JSON: {{"items": [{{"kind": "book|quiz|fact|article", "topic": один из {TOPICS}, "series": "", "book_title": "", "author": "", "year": 0, "hook": "", "title": "до 90 символов", "body": "2–3 предложения", "more": "3–5 предложений (для quiz: объяснение)", "options": ["только для quiz"], "answer": 0, "tags": ["2–4 тега"]}}]}}"""
    return llm(prompt, max_tokens=5000)


def iso(d):
    return d.astimezone(timezone.utc).strftime("%Y-%m-%d") if d else datetime.now(timezone.utc).strftime("%Y-%m-%d")


def main():
    now = datetime.now(timezone.utc)
    feed = {"items": []}
    if os.path.exists(FEED):
        with open(FEED, encoding="utf-8") as f:
            feed = json.load(f)
    prof = {}
    if os.path.exists(PROFILE):
        with open(PROFILE, encoding="utf-8") as f:
            prof = json.load(f)
    with open(SOURCES, encoding="utf-8") as f:
        sources = json.load(f)

    items = feed.get("items", [])
    cutoff = (now - timedelta(days=KEEP_DAYS)).timestamp() * 1000
    items = [x for x in items if x.get("ts", 0) >= cutoff or x.get("kind") in ("book",)]
    known = {x["id"] for x in items}
    known_urls = {x.get("source_url") for x in items}

    fresh = []
    for kind, reader in (("youtube", read_youtube), ("rss", read_rss)):
        for src in sources.get(kind, []):
            try:
                got = reader(src)
            except Exception as e:
                log(f"skip {src['name']}: {type(e).__name__}: {e}")
                continue
            got = [g for g in got if g["source_url"] not in known_urls and (not g["date"] or now - g["date"] < timedelta(days=MAX_AGE_DAYS))]
            got.sort(key=lambda g: g["date"] or now, reverse=True)
            fresh += got[:PER_SOURCE]
            log(f"{src['name']}: {len(got[:PER_SOURCE])} new")

    added = []
    for b in range(0, len(fresh), BATCH):
        batch = fresh[b:b + BATCH]
        res = enrich(batch, prof) or {}
        by_i = {r.get("i"): r for r in res.get("items", []) if isinstance(r, dict)}
        for i, x in enumerate(batch):
            r = by_i.get(i, {})
            if r and r.get("useful", 10) < 4:
                continue
            it = {
                "id": item_id(x["source_url"]), "kind": x["kind"],
                "topic": r.get("topic") if r.get("topic") in TOPICS else x["topic"],
                "title": (r.get("title") or x["orig_title"])[:140],
                "body": (r.get("body") or x["orig_text"][:300])[:600],
                "more": (r.get("more") or "")[:1400],
                "tags": [str(t)[:30] for t in (r.get("tags") or [])][:5],
                "source_title": x["source_title"], "source_url": x["source_url"],
                "date": iso(x["date"]), "ts": int((x["date"] or now).timestamp() * 1000),
                "translated": bool(r),
            }
            if x["kind"] == "video":
                it["video_id"] = x["video_id"]
                it["short"] = x["short"]
            added.append(it)
        q = res.get("quiz") if isinstance(res, dict) else None
        if isinstance(q, dict) and isinstance(q.get("options"), list) and len(q["options"]) >= 2 and q.get("title"):
            base = batch[q.get("for", 0)] if isinstance(q.get("for"), int) and 0 <= q.get("for") < len(batch) else batch[0]
            added.append({
                "id": item_id("quiz", q["title"]), "kind": "quiz", "topic": base["topic"],
                "title": str(q["title"])[:160], "options": [str(o)[:120] for o in q["options"][:4]],
                "answer": max(0, min(len(q["options"][:4]) - 1, int(q.get("answer", 0)))),
                "more": str(q.get("more", ""))[:800], "tags": [], "series": "",
                "date": iso(now), "ts": int(now.timestamp() * 1000) - 1, "related": item_id(base["source_url"]),
            })

    # раз в запуск: книги и факты по профилю
    ex = extras(prof, [x["title"] for x in items + added]) or {}
    for k, r in enumerate(ex.get("items", []) if isinstance(ex, dict) else []):
        if not isinstance(r, dict) or not r.get("title"):
            continue
        it = {
            "id": item_id("x", r["title"]), "kind": r.get("kind") if r.get("kind") in ("book", "quiz", "fact", "article") else "fact",
            "topic": r.get("topic") if r.get("topic") in TOPICS else "books",
            "title": str(r["title"])[:140], "body": str(r.get("body", ""))[:600], "more": str(r.get("more", ""))[:1400],
            "series": str(r.get("series", ""))[:80], "tags": [str(t)[:30] for t in (r.get("tags") or [])][:5],
            "date": iso(now), "ts": int(now.timestamp() * 1000) - 10 - k,
        }
        if r.get("book_title"):
            it.update(book_title=str(r["book_title"])[:100], author=str(r.get("author", ""))[:80],
                      year=r.get("year") if isinstance(r.get("year"), int) else None, hook=str(r.get("hook", ""))[:600])
        if it["kind"] == "quiz":
            opts = r.get("options") or []
            if len(opts) < 2:
                continue
            it["options"] = [str(o)[:120] for o in opts[:4]]
            it["answer"] = max(0, min(len(it["options"]) - 1, int(r.get("answer", 0))))
        added.append(it)

    added = [a for a in added if a["id"] not in known]
    items = added + items
    items.sort(key=lambda x: x.get("ts", 0), reverse=True)
    feed = {"updated": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "items": items[:MAX_ITEMS]}
    with open(FEED, "w", encoding="utf-8") as f:
        json.dump(feed, f, ensure_ascii=False, separators=(",", ":"))
    log(f"added {len(added)}, total {len(feed['items'])}, llm={'on' if TOKEN else 'off'}")


if __name__ == "__main__":
    main()
