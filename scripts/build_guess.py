#!/usr/bin/env python3
"""Собирает «Угадай, потом узнай»: know/src/_guess.txt -> know/guess.json. Формат строк описан в начале файла.

Запуск: python3 scripts/build_guess.py
Проверяет, что статья есть, ответы разные, верное число внутри ползунка, а само число встречается в тексте статьи.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "know" / "src" / "_guess.txt"


def article(aid):
    path = ROOT / "longreads" / f"{aid}.json"
    if not path.exists():
        return None
    d = json.loads(path.read_text(encoding="utf-8"))
    parts = [d.get("title", ""), d.get("lead", "")] + [p for s in d.get("sections", []) for p in [s.get("h", ""), *s.get("p", [])]]
    return " ".join(parts + d.get("takeaways", []))


def main():
    out, errors, warns = {}, [], []
    for n, line in enumerate(SRC.read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line or line[0] == ";":
            continue
        p, num = [x.strip() for x in line.lstrip("#").split("|")], line[0] == "#"
        aid, text = p[0], article(p[0])
        if text is None:
            errors.append(f"{n}: нет статьи longreads/{aid}.json"); continue
        if aid in out:
            errors.append(f"{n}: у статьи {aid} уже есть вопрос"); continue
        if num:
            if len(p) != 7:
                errors.append(f"{n}: для ползунка нужно 7 полей"); continue
            a, lo, hi = map(float, p[2:5])
            if not lo <= a <= hi or lo >= hi:
                errors.append(f"{n}: верное число вне ползунка"); continue
            flat = re.sub(r"(?<=\d)[\s\u00a0](?=\d{3})", "", text)
            forms = {f"{a:g}", f"{a:g}".replace(".", ","), str(int(a)), f"{a / 1000:g} тысяч"}
            if not any(re.search(rf"(?<!\d){re.escape(f)}(?!\d)", flat) for f in forms):
                warns.append(f"{n}: числа {a:g} цифрами в статье нет, проверь: {p[1]}")
            clean = lambda v: int(v) if v == int(v) else v
            out[aid] = {"q": p[1], "n": clean(a), "r": [clean(lo), clean(hi)], "u": p[5], "x": p[6]}
        else:
            if len(p) not in (6, 7) or not all(p):
                errors.append(f"{n}: нужно: id|вопрос|верно|2–3 неверных|итог"); continue
            opts = p[2:-1]
            if len({o.lower() for o in opts}) != len(opts):
                errors.append(f"{n}: одинаковые варианты"); continue
            out[aid] = {"q": p[1], "o": opts, "x": p[-1]}
    for w in warns:
        print("проверь:", w)
    if errors:
        print("\n".join(errors))
        sys.exit(1)
    (ROOT / "know" / "guess.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"вопросов: {len(out)}, ползунков: {sum('n' in v for v in out.values())}")


if __name__ == "__main__":
    main()
