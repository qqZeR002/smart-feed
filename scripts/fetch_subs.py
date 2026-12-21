"""Забирает текст (субтитры) зарубежных роликов из ленты, чтобы Claude перевёл их на русский.
Сырые субтитры кладутся в subs_raw/<video_id>.json как [[начало, длительность, текст], ...].
Готовый перевод лежит в subs/<video_id>.json и показывается в приложении своей аккуратной строкой."""
import json, os, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEED = os.path.join(ROOT, "feed.json")
PER_RUN = int(os.environ.get("SUBS_PER_RUN", "60"))


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def get(vid):
    from youtube_transcript_api import YouTubeTranscriptApi
    api = YouTubeTranscriptApi()
    tl = api.list(vid)
    langs = [t.language_code for t in tl]
    pick = None
    for want in ("en", "en-US", "en-GB"):
        for t in tl:
            if t.language_code == want and not t.is_generated:
                pick = t
    if not pick:
        for t in tl:
            if t.language_code.startswith("en"):
                pick = t
                break
    if not pick:
        pick = next(iter(tl))
    snip = pick.fetch()
    return pick.language_code, pick.is_generated, [[round(s.start, 2), round(s.duration, 2), s.text] for s in snip]


def main():
    feed = json.load(open(FEED, encoding="utf-8"))
    os.makedirs(os.path.join(ROOT, "subs_raw"), exist_ok=True)
    todo = [x for x in feed["items"] if x.get("video_id") and x.get("lang", "en") != "ru"
            and not os.path.exists(os.path.join(ROOT, "subs", x["video_id"] + ".json"))
            and not os.path.exists(os.path.join(ROOT, "subs_raw", x["video_id"] + ".json"))]
    todo.sort(key=lambda x: (not x.get("short"), -x.get("ts", 0)))
    ok = fail = 0
    for x in todo[:PER_RUN]:
        vid = x["video_id"]
        try:
            lang, gen, lines = get(vid)
        except Exception as e:
            fail += 1
            log(f"subs skip {vid}: {type(e).__name__}: {str(e)[:120]}")
            continue
        json.dump({"lang": lang, "auto": gen, "lines": lines}, open(os.path.join(ROOT, "subs_raw", vid + ".json"), "w", encoding="utf-8"), ensure_ascii=False)
        ok += 1
        time.sleep(1.5)
    log(f"subs fetched {ok}, failed {fail}, left {max(0, len(todo) - PER_RUN)}")


if __name__ == "__main__":
    main()
