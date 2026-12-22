"""Переносит оформленные Claude карточки в feed.json.

Использование: python scripts/apply_curated.py curated.json

curated.json — {"items": [...], "extra": [...]}:
- items: по одной записи на каждую обработанную запись из pending.json:
  {"id": id из pending, "skip": true}  — если запись бесполезна, или
  {"id", "hook", "title", "body", "more", "tags", "topic", "vocab"?}  — готовая русская карточка.
- extra: новые карточки без источника (книги, квизы, факты, уроки английского) в формате feed.json.
Обработанные записи убираются из pending.json.
"""
import re
import hashlib
import json
import os
import sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOPICS = {"fun", "comedy", "mukbang", "cooking", "food", "fitness", "sport", "cars", "gaming", "film", "music", "travel", "invest", "ai", "tech", "science", "space", "brain", "history", "books", "code", "save", "earn", "startup", "psy", "health", "english"}
KINDS = {"video", "news", "article", "fact", "quiz", "book"}


def load(name, default):
    path = os.path.join(ROOT, name)
    return json.load(open(path, encoding="utf-8")) if os.path.exists(path) else default


def text(v, n):
    return str(v or "").strip()[:n]


def main(path):
    cur = json.load(open(path, encoding="utf-8"))
    feed = load("feed.json", {"items": []})
    pending = load("pending.json", {"items": []})
    by_id = {p["id"]: p for p in pending["items"]}
    have = {x["id"] for x in feed["items"]}
    done, added = set(), 0
    now = datetime.now(timezone.utc)

    for c in cur.get("items", []):
        p = by_id.get(c.get("id"))
        if not p:
            continue
        done.add(p["id"])
        if c.get("skip") or not c.get("title") or p["id"] in have:
            continue
        it = {
            "id": p["id"], "kind": p["kind"], "topic": c.get("topic") if c.get("topic") in TOPICS else p["topic"],
            "title": text(c["title"], 140), "body": text(c.get("body"), 600), "more": text(c.get("more"), 1400),
            "tags": [text(t, 30) for t in c.get("tags", [])][:5], "source_title": p["source_title"],
            "source_url": p["source_url"], "date": p["date"], "ts": p["ts"], "translated": True,
            "add": int(now.timestamp() * 1000),  # когда попала в ленту: по этому времени её поднимаем наверх
        }
        if p["kind"] != "video" and (p.get("lang") or "en") == "en" and not any("а" <= ch <= "я" for ch in p.get("orig_text", "")[:200].lower()):
            # оригинал на английском: в ленте «Английский» показываем его, с кнопкой перевода
            it["en_title"], it["en"] = text(p.get("orig_title"), 200), text(p.get("orig_text"), 1500)
            if c.get("pairs"):  # перевод по предложениям: нажал на предложение — видишь перевод
                it["pairs"] = [[text(a, 400), text(b, 400)] for a, b in c["pairs"][:20]]
            if c.get("gloss"):  # трудные слова с переводом
                it["gloss"] = [[text(a, 40), text(b, 60)] for a, b in c["gloss"][:15]]
        if p.get("video_id"):
            it["video_id"], it["short"] = p["video_id"], bool(p.get("short"))
            if p.get("platform") in ("rutube", "vimeo", "tiktok"):
                it["platform"] = p["platform"]
            it["lang"] = p.get("lang", "en")
        elif re.fullmatch(r"[A-Za-z0-9_-]{11}", str(c.get("video_id") or "")):
            it["video_id"] = c["video_id"]  # статья с наглядным видео по теме (ролик из той же партии)
        if c.get("vocab"):
            it["vocab"] = [{"en": text(v.get("en"), 60), "ru": text(v.get("ru"), 80)} for v in c["vocab"][:8] if isinstance(v, dict)]
        if c.get("hook"):
            it["hook"] = text(c["hook"], 140)
        if c.get("reveal") == "Показать ответ":
            it["reveal"] = "Показать ответ"  # головоломка: ответ спрятан в «Подробнее»
        if c.get("series"):
            it["series"] = text(c["series"], 80)
        feed["items"].append(it)
        have.add(it["id"])
        added += 1

    # подробные статьи: longreads/<id>.json уже записан, отмечаем карточку (и новые, и старые)
    for lid, mins in (cur.get("long") or {}).items():
        if os.path.exists(os.path.join(ROOT, "longreads", f"{lid}.json")):
            for it in feed["items"]:
                if it["id"] == lid:
                    it["long"] = max(2, min(30, int(mins or 5)))

    for k, e in enumerate(cur.get("extra", [])):
        if e.get("kind") not in KINDS or not e.get("title"):
            continue
        e = dict(e)
        e["id"] = e.get("id") or "x-" + hashlib.sha1(e["title"].encode()).hexdigest()[:10]
        if e["id"] in have:
            continue
        e.setdefault("topic", "books")
        e.setdefault("tags", [])
        e.setdefault("date", now.strftime("%Y-%m-%d"))
        e.setdefault("ts", int(now.timestamp() * 1000) - k)
        e.setdefault("add", int(now.timestamp() * 1000))
        feed["items"].append(e)
        have.add(e["id"])
        added += 1

    pending["items"] = [p for p in pending["items"] if p["id"] not in done]
    feed["items"].sort(key=lambda x: x.get("ts", 0), reverse=True)
    feed["updated"] = now.strftime("%Y-%m-%dT%H:%M:%SZ")
    json.dump(feed, open(os.path.join(ROOT, "feed.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump(pending, open(os.path.join(ROOT, "pending.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(f"added {added}, processed {len(done)}, still pending {len(pending['items'])}")


if __name__ == "__main__":
    main(sys.argv[1])
