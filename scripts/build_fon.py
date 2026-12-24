#!/usr/bin/env python3
"""Фон карточек: для каждой темы плотный узор из её значков, файл fon/<тема>.svg.

Списки значков лежат в know/src/_icons.txt. Сами значки берутся из набора Tabler (MIT, лицензия в fon/LICENSE):
    npm pack @iconify-json/tabler && tar xf iconify-json-tabler-*.tgz
    python3 scripts/build_fon.py package/icons.json [тема ...]
Узор бесшовный: край переходит в противоположный, поэтому у каждой карточки темы свой сдвиг и свой рисунок.
Файл работает как маска, цвет даёт look.css, так один файл служит и тёмному, и светлому виду."""
import json, math, random, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
W, H = 430, 880                                      # шире телефона, чтобы повтор не был виден
SIZES = ((60, 9), (45, 24), (33, 74), (24, 330))     # размер значка и сколько таких поместить
GAP, STROKE = 5, 1.5


def lists():
    out, same = {}, {}
    for line in (ROOT / "know/src/_icons.txt").read_text("utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        key, names = (x.strip() for x in line.split(":", 1))
        if names.startswith("="):
            same[key] = names[1:]
        else:
            out[key] = names.split()
    return out, same


def pack(names, body, seed):
    rnd = random.Random(seed)
    placed, bag = [], []

    def dist(x, y, a, b):
        dx, dy = abs(x - a), abs(y - b)
        return math.hypot(min(dx, W - dx), min(dy, H - dy))

    def room(x, y, s):
        """Свободное место до ближайшего соседа, отрицательное значит наложение."""
        return min((dist(x, y, a, b) - (s + c) * .56 for a, b, c, _ in placed), default=99)

    for size, count in SIZES:
        for _ in range(count):
            best = None
            for _ in range(260):
                x, y = rnd.uniform(0, W), rnd.uniform(0, H)
                r = room(x, y, size)
                if r < GAP:
                    continue
                score = -abs(r - 60) if size > 40 else -r + rnd.random() * 14   # крупные ровно, мелкие вплотную
                if best is None or score > best[0]:
                    best = (score, x, y)
            if not best:
                break
            _, x, y = best
            if not bag:
                bag = names[:]
                rnd.shuffle(bag)
            i = next((i for i, k in enumerate(bag) if all(k != q or dist(x, y, a, b) > 170 for a, b, _, q in placed)), 0)
            placed.append((x, y, size, bag.pop(i)))

    used = sorted({k for *_, k in placed})
    ids = {k: f"i{n}" for n, k in enumerate(used)}
    out = ["<defs>" + "".join(f'<g id="{ids[k]}">{body(k)}</g>' for k in used) + "</defs>"]

    def wrap(x, y, r):
        """Значок на краю рисуется ещё раз с другой стороны."""
        for dx in (0, W, -W):
            for dy in (0, H, -H):
                if -r < x + dx < W + r and -r < y + dy < H + r:
                    yield x + dx, y + dy

    for x, y, s, k in placed:
        z, a = s / 24, rnd.randint(-24, 24)
        for u, v in wrap(x, y, s * .72):
            out.append(f'<use href="#{ids[k]}" transform="translate({u:.0f} {v:.0f})rotate({a})scale({z:.4g})translate(-12-12)" stroke-width="{STROKE / z:.3g}"/>')
    dots, path, fill, ring = [], "", "", ""
    for _ in range(9000):
        x, y = rnd.uniform(4, W - 4), rnd.uniform(4, H - 4)
        if room(x, y, 5) > 5 and all(dist(x, y, a, b) > 24 for a, b in dots):
            dots.append((x, y))
            kind = rnd.choice("....+o")
            if kind == ".":
                fill += f"M{x:.0f} {y:.0f}h0"
            elif kind == "o":
                ring += f"M{x - 2.6:.1f} {y:.0f}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0"
            else:
                path += f"M{x - 3:.0f} {y:.0f}h6m-3-3v6"
    out.append(f'<path d="{path}{ring}" stroke-width="1.3"/><path d="{fill}" stroke-width="3"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill="none" stroke="#000" '
            f'stroke-linecap="round" stroke-linejoin="round">{"".join(out)}</svg>')


def main():
    icons = json.loads(Path(sys.argv[1]).read_text("utf-8"))["icons"]
    topics, same = lists()
    only = sys.argv[2:] or list(topics)

    def body(k):
        return re.sub(r'\s(stroke|stroke-width|stroke-linecap|stroke-linejoin|fill)="(?:currentColor|none|round|2)"', "",
                      re.sub(r'^<g[^>]*>|</g>$', "", icons[k]["body"]))

    for n, key in enumerate(topics):
        if key not in only:
            continue
        good = [k for k in dict.fromkeys(topics[key]) if k in icons]
        lost = [k for k in topics[key] if k not in icons]
        if len(good) < 12:
            sys.exit(f"{key}: нашлось только {len(good)} значков, нет: {' '.join(lost)}")
        svg = pack(good, body, 7 + n)
        (ROOT / "fon" / f"{key}.svg").write_text(svg, "utf-8")
        print(key, len(good), f"{len(svg) // 1024} КБ", "нет: " + " ".join(lost) if lost else "")
    js = json.dumps({"k": sorted(topics), "same": same}, separators=(",", ":"))
    (ROOT / "fon" / "list.js").write_text("/* собрано scripts/build_fon.py, руками не править */\nwindow.FON=" + js + ";\n", "utf-8")


if __name__ == "__main__":
    main()
