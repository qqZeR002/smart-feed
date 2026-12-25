#!/usr/bin/env python3
"""Собирает music/list.js из music/tracks.tsv.

Новый трек: файл music/<id>.m4a (AAC 64 кбит/с, 32 кГц, около -20 LUFS) и строка в tracks.tsv:
подборка, id, название по-русски, название у автора, автор, лицензия, откуда взят (через табуляцию).
Годятся только CC0, общественное достояние, CC BY и CC BY-SA: сайт публичный.
"""
import csv, json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent / "music"
LISTS = [
    ("light", "Лёгкая", "Мягкие аккорды и тихий ритм, как в видео"),
    ("calm", "Спокойная", "Гитара, рояль, флейта и арфа без спешки"),
    ("classic", "Классика", "Бах, Сати, Григ, Чайковский"),
    ("jazz", "Джаз и кафе", "Саксофон, вибрафон, боссанова"),
    ("world", "Вокруг света", "Египет, Восток, кельты, Средиземное море"),
    ("space", "Космос", "Медленная электроника и глубокий звук"),
    ("drive", "Энергичная", "Бодрая электроника и гонки"),
    ("power", "Мощная", "Гитары, барабаны и оркестр во весь голос"),
]
OK = ("CC0", "CC BY", "Public Domain", "Общественное достояние")

rows, seen, bad = [], set(), []
with open(ROOT / "tracks.tsv", encoding="utf-8") as f:
    for r in csv.reader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
        if not r or r[0].startswith("#"):
            continue
        pl, tid, name, orig, by, lic, src = r
        path = ROOT / f"{tid}.m4a"
        if tid in seen: bad.append(f"{tid}: повтор")
        if pl not in {x[0] for x in LISTS}: bad.append(f"{tid}: нет подборки {pl}")
        if not lic.startswith(OK) or "NC" in lic or "ND" in lic: bad.append(f"{tid}: лицензия {lic}")
        if not path.exists(): bad.append(f"{tid}: нет файла"); continue
        seen.add(tid)
        sec = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                                   capture_output=True, text=True, check=True).stdout)
        rows.append([pl, tid, name, orig, by, lic, src, round(sec)])
extra = {p.stem for p in ROOT.glob("*.m4a")} - seen
bad += [f"{x}: файл есть, строки нет" for x in sorted(extra)]
if bad:
    sys.exit("\n".join(bad))
used = {r[0] for r in rows}
data = {"lists": [x for x in LISTS if x[0] in used], "tracks": rows}
(ROOT / "list.js").write_text("window.MUSIC=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("],[", "],\n[") + ";\n", encoding="utf-8")
print(len(rows), "треков,", round(sum(r[-1] for r in rows) / 60), "минут")
