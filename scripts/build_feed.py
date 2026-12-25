"""Сборщик сырья для «Умной ленты».

Берёт свежие ролики из RSS-лент YouTube-каналов и новости из RSS-лент изданий
и складывает их в pending.json. В ленту (feed.json) они попадают только после того,
как Claude переведёт и оформит их по-русски (см. CURATE.md и scripts/apply_curated.py).

Запускается из GitHub Actions по расписанию. Нужна только стандартная библиотека Python.
"""

import urllib.parse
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
PENDING = os.path.join(ROOT, "pending.json")

KEEP_DAYS = 45          # сколько дней хранить карточки
MAX_ITEMS = 1500        # максимум карточек в feed.json
PER_SOURCE = 4          # сколько новых записей брать из одного источника за запуск
PER_VIDEO_SOURCE = 4    # с YouTube-канала: познавательные ролики не устаревают
VIDEO_MAX_AGE_DAYS = 400
MAX_AGE_DAYS = 10       # не брать записи старше
MAX_PENDING = 400       # сколько записей ждут оформления

# Любимые каналы: в sources.json у источника можно указать "priority": true.
# С них берём все ролики, что есть в RSS (YouTube отдаёт 15), без ограничения по возрасту,
# и не выбрасываем из очереди, когда она переполнена.
PER_PRIORITY_SOURCE = 15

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
        d = datetime.fromisoformat(str(s).replace("Z", "+00:00"))
        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
    except ValueError:
        pass
    try:
        return parsedate_to_datetime(s)
    except (TypeError, ValueError):
        return None


def read_telegram(src):
    """Публичный Telegram-канал через его веб-версию t.me/s/<канал> (без ключей и входа)."""
    name = src["channel"].lstrip("@")
    page = fetch("https://t.me/s/" + name).decode("utf-8", "replace")
    out = []
    for m in re.finditer(r'data-post="([\w/]+)".*?(?=data-post="|\Z)', page, flags=re.S):
        block = m.group(0)
        t = re.search(r'class="tgme_widget_message_text[^"]*"[^>]*>(.*?)</div>', block, flags=re.S)
        d = re.search(r'<time[^>]*datetime="([^"]+)"', block)
        if not t:
            continue
        txt = clean(t.group(1).replace("<br/>", " ").replace("<br>", " "), 1200)
        if len(txt) < 80:
            continue
        out.append({
            "kind": "news", "orig_title": txt[:120], "orig_text": txt,
            "source_title": src.get("name") or name, "source_url": "https://t.me/" + m.group(1),
            "date": parse_date(d.group(1)) if d else None, "topic": src["topic"],
        })
    if not out:
        raise ValueError("нет постов (канал закрыт, пуст или без веб-версии)")
    return out


def item_id(*parts):
    return hashlib.sha1("|".join(parts).encode()).hexdigest()[:12]


IDS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "yt_ids.json")
try:
    YT_IDS = json.load(open(IDS_FILE, encoding="utf-8"))
except Exception:
    YT_IDS = {}


def channel_id(src):
    """id канала: либо задан в sources.json, либо находим по @handle (и запоминаем в yt_ids.json)."""
    if src.get("id"):
        return src["id"]
    h = src["handle"].lstrip("@").lower()
    if h in YT_IDS:
        if not YT_IDS[h]:
            raise ValueError("канала нет (запомнено)")
        return YT_IDS[h]
    try:
        YT_IDS[h] = _resolve(src)
    except urllib.error.HTTPError as e:
        if e.code == 404:  # канала не существует: запоминаем и больше не спрашиваем
            YT_IDS[h] = None
            json.dump(YT_IDS, open(IDS_FILE, "w", encoding="utf-8"), indent=0, sort_keys=True)
        raise
    json.dump(YT_IDS, open(IDS_FILE, "w", encoding="utf-8"), indent=0, sort_keys=True)
    return YT_IDS[h]


def _resolve(src):
    page = fetch("https://www.youtube.com/@" + src["handle"].lstrip("@"), headers={"Accept-Language": "ru"}).decode("utf-8", "replace")
    m = re.search(r'"externalId":"(UC[\w-]{22})"', page) or re.search(r'<link rel="canonical" href="https://www.youtube.com/channel/(UC[\w-]{22})"', page)
    if not m:
        raise ValueError("канал не найден")
    return m.group(1)


def read_youtube(src):
    url = "https://www.youtube.com/feeds/videos.xml?channel_id=" + channel_id(src)
    root = ET.fromstring(fetch(url))
    real = clean(root.findtext("atom:title", "", NS), 80) or src["name"]  # настоящее имя канала из YouTube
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
            "source_title": real, "source_url": "https://www.youtube.com/watch?v=" + vid,
            "date": parse_date(e.findtext("atom:published", "", NS)), "topic": src["topic"],
            "lang": src.get("lang", "en"),
        })
    return out


def _rt_item(v, src):
    vid = str(v.get("id") or "")
    if not re.fullmatch(r"[0-9a-f]{32}", vid):
        return None
    dur = int(v.get("duration") or 0)
    return {
        "kind": "video", "platform": "rutube", "video_id": vid, "short": 0 < dur <= 90, "duration": dur,
        "orig_title": clean(v.get("title", ""), 200), "orig_text": clean(v.get("description", ""), 900),
        "source_title": (v.get("author") or {}).get("name") or src["name"], "source_url": "https://rutube.ru/video/" + vid + "/",
        "date": parse_date(v.get("publication_ts") or v.get("created_ts") or ""), "topic": src["topic"], "lang": "ru",
    }


def read_rutube(src):
    """Rutube: официальный открытый API. Канал по id ("channel") или поиск по запросу ("query")."""
    if src.get("channel"):
        url = "https://rutube.ru/api/video/person/%s/?page=1" % src["channel"]
    else:
        url = "https://rutube.ru/api/search/video/?query=" + urllib.parse.quote(src["query"])
    data = json.loads(fetch(url, headers={"Accept": "application/json"}))
    out = [x for x in (_rt_item(v, src) for v in data.get("results", [])) if x]
    if not data.get("results"):
        raise ValueError("пусто")
    # без мусора: только ролики от 30 секунд до 2 часов
    return [x for x in out if 30 <= x["duration"] <= 7200]


def read_vimeo(src):
    """Vimeo: RSS канала или подборки (например Staff Picks — лучшие короткометражки)."""
    root = ET.fromstring(fetch(src["url"]))
    out = []
    for e in root.findall("./channel/item"):
        link = e.findtext("link", "")
        m = re.search(r"vimeo\.com/(?:.*/)?(\d{5,12})", link)
        if not m:
            continue
        out.append({
            "kind": "video", "platform": "vimeo", "video_id": m.group(1), "short": False,
            "orig_title": clean(e.findtext("title", ""), 200), "orig_text": clean(e.findtext("description", ""), 900),
            "source_title": src["name"], "source_url": "https://vimeo.com/" + m.group(1),
            "date": parse_date(e.findtext("pubDate", "")), "topic": src["topic"], "lang": src.get("lang", "en"),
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


def iso(d):
    return d.astimezone(timezone.utc).strftime("%Y-%m-%d") if d else datetime.now(timezone.utc).strftime("%Y-%m-%d")


def main():
    """Собирает новые записи из источников в pending.json. Их переводит и оформляет Claude (см. CURATE.md)."""
    now = datetime.now(timezone.utc)
    feed = json.load(open(FEED, encoding="utf-8")) if os.path.exists(FEED) else {"items": []}
    pending = json.load(open(PENDING, encoding="utf-8")) if os.path.exists(PENDING) else {"items": []}
    with open(SOURCES, encoding="utf-8") as f:
        sources = json.load(f)

    known_urls = {x.get("source_url") for x in feed["items"] + pending["items"]}
    for name in os.listdir(os.path.join(ROOT, "know")):  # ролики больших тем уже в ленте
        if name.endswith(".json"):
            data = json.load(open(os.path.join(ROOT, "know", name), encoding="utf-8"))
            if isinstance(data, dict):
                known_urls |= {x.get("source_url") for x in data.get("items", [])}
    added = 0
    for kind, reader in (("youtube", read_youtube), ("rutube", read_rutube), ("vimeo", read_vimeo), ("rss", read_rss), ("telegram", read_telegram)):
        for src in sources.get(kind, []):
            try:
                got = reader(src)
            except Exception as e:
                log(f"skip {src['name']}: {type(e).__name__}: {e}")
                continue
            video = kind in ("youtube", "rutube", "vimeo")
            priority = bool(src.get("priority"))
            age = VIDEO_MAX_AGE_DAYS if video else MAX_AGE_DAYS
            limit = PER_PRIORITY_SOURCE if priority else PER_VIDEO_SOURCE if video else PER_SOURCE
            got = [g for g in got if g["source_url"] not in known_urls
                   and (not g["date"] or (priority and video) or now - g["date"] < timedelta(days=age))]
            got.sort(key=lambda g: g["date"] or now, reverse=True)
            got = got[:limit]
            for g in got:
                g["id"] = item_id(g["source_url"])
                g["ts"] = int((g["date"] or now).timestamp() * 1000)
                g["date"] = iso(g["date"])
                if priority:
                    g["priority"] = True
                pending["items"].append(g)
                known_urls.add(g["source_url"])
                added += 1
            log(f"{src['name']}: {len(got)} new")

    # не копим бесконечно: сначала любимые каналы, потом самое свежее
    pending["items"].sort(key=lambda x: (bool(x.get("priority")), x.get("ts", 0)), reverse=True)
    pending["items"] = pending["items"][:MAX_PENDING]
    # старые карточки ленты удаляем (книги и знания оставляем)
    cutoff = (now - timedelta(days=KEEP_DAYS)).timestamp() * 1000
    feed["items"] = [x for x in feed["items"] if x.get("ts", 0) >= cutoff or x.get("kind") in ("book", "fact", "article", "quiz", "video")][:MAX_ITEMS]
    with open(PENDING, "w", encoding="utf-8") as f:
        json.dump(pending, f, ensure_ascii=False, indent=0)
    with open(FEED, "w", encoding="utf-8") as f:
        json.dump(feed, f, ensure_ascii=False, separators=(",", ":"))
    log(f"pending +{added}, waiting {len(pending['items'])}")


if __name__ == "__main__":
    main()
