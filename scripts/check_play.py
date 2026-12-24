#!/usr/bin/env python3
"""Проверка банков мини-игр play/bank/*.txt: формат, повторы, длина слов. Запуск: python3 scripts/check_play.py"""
import re, sys
from pathlib import Path

BANK = Path(__file__).resolve().parent.parent / "play" / "bank"
errors = []


def rows(name):
    for n, line in enumerate((BANK / f"{name}.txt").read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if line and not line.startswith("#"):
            yield n, line


def norm(word):
    return word.upper().replace("Ё", "Е")


def fail(name, n, text):
    errors.append(f"{name}.txt:{n}: {text}")


def table(name, cols, key, level=True):
    """Строки «a|b|c»: число колонок (число или набор), сложность 1–5 (в квизах до 6) в первой, без повторов по колонке key."""
    cols = cols if isinstance(cols, tuple) else (cols,)
    seen = {}
    for n, line in rows(name):
        p = line.split("|")
        if len(p) not in cols or not all(x.strip() for x in p):
            fail(name, n, f"колонок {len(p)}, нужно {cols}, пустых быть не должно")
            continue
        if level and p[0] not in ("123456" if name in ("fact", "hist", "sci", "riddle", "tf") else "12345"):
            fail(name, n, "сложность должна быть от 1 до 5 (в квизах до 6)")
        k = norm(p[key])
        if k in seen:
            fail(name, n, f"повтор строки {seen[k]}: {p[key]}")
        seen[k] = n
        yield n, p


def number(name, n, text):
    try:
        return float(text)
    except ValueError:
        fail(name, n, f"не число: {text}")


for name in ("fact", "hist", "sci", "riddle"):
    for n, p in table(name, 7, 1):
        if len({norm(x) for x in p[2:6]}) < 4:
            fail(name, n, "одинаковые варианты ответа")
for n, p in table("tf", 4, 1):
    if p[2] not in "01":
        fail("tf", n, "третья колонка: 1 правда, 0 миф")
for n, p in table("events", 3, 1):
    number("events", n, p[2])
for name, cols in (("price", 3), ("google", 2), ("people", (2, 3)), ("films", 2), ("height", (2, 3)), ("peaks", (2, 3)),
                   ("mass", (2, 3)), ("speed", (2, 3)), ("kcal", (2, 3)), ("people2", (2, 3)), ("born", (2, 3))):
    for n, p in table(name, cols, 0, level=False):
        number(name, n, p[1])
for name, cols, key in (("eng", 3, 1), ("emoji", 4, 3), ("phrases", 3, 1), ("mate", 4, 1)):
    for _ in table(name, cols, key):
        pass
for n, p in table("words", 3, 1):
    if not re.fullmatch(r"[А-Я]{3,11}", norm(p[1])):
        fail("words", n, "слово: 3–11 русских букв без пробелов")
    if not re.search(r"[А-Яа-я]", p[2]):
        fail("words", n, "подсказка из одного эмодзи: добавь слова")
    if len(re.sub(r"^[^\w«]+ ", "", p[2])) > 28:
        fail("words", n, "подсказка длиннее 28 знаков")
for n, p in table("cats", 3, 1):
    w = [norm(x.strip()) for x in p[2].split(",")]
    if len(w) < 8 or len(set(w)) < len(w):
        fail("cats", n, "нужно 8 и больше разных слов")
seen = set()
for n, line in rows("five"):
    for w in line.split("|")[1].split():
        if not re.fullmatch(r"[А-Я]{5}", norm(w)) or norm(w) in seen:
            fail("five", n, f"не пять букв или повтор: {w}")
        seen.add(norm(w))
known = set()
for n, line in rows("fivefact"):
    w, _, fact = line.partition("|")
    if norm(w) not in seen or norm(w) in known or not 10 < len(fact) < 130:
        fail("fivefact", n, f"нет такого слова в five, повтор или длина пояснения: {w}")
    known.add(norm(w))
if seen - known:
    fail("fivefact", 0, "нет пояснений: " + ", ".join(sorted(seen - known)))
theme, seen = None, set()
for n, line in rows("themes"):
    if line.startswith("="):
        theme, seen = line, set()
        if not re.fullmatch(r"=[1-5]\|.+", line):
            fail("themes", n, "строка темы: =сложность|Тема")
        continue
    p = line.split("|")
    if len(p) != 2 or not re.fullmatch(r"[А-Я]{3,9}", norm(p[0])) or norm(p[0]) in seen:
        fail("themes", n, f"слово 3–9 букв без повторов в теме и вопрос: {line}")
    seen.add(norm(p[0]))

# «ИИ или фото»: у каждой картинки известно происхождение, у каждой строки есть файл и наоборот
IMG = BANK.parent.parent / "img" / "real"
files = set()
for n, line in rows("real"):
    p = line.split("|")
    if len(p) != 8 or p[0] not in "12345" or p[1] not in ("0", "1") or not all(x.strip() for x in (p[2], p[3], p[4], p[6])):
        fail("real", n, "8 колонок: сложность|ИИ 1 или 0|файл|подпись|разбор|x,y|нейросеть или автор|ссылка")
        continue
    if p[2] in files or not (IMG / f"{p[2]}.webp").exists():
        fail("real", n, f"повтор или нет файла img/real/{p[2]}.webp")
    files.add(p[2])
    if p[5] and not re.fullmatch(r"\d{1,2},\d{1,2}", p[5]):
        fail("real", n, "место ошибки: x,y в процентах")
    if (p[1] == "0") != p[7].startswith("https://"):
        fail("real", n, "ссылка на оригинал нужна у каждого фото и только у фото")
for f in IMG.glob("*.webp"):
    if f.stem not in files:
        fail("real", 0, f"лишний файл img/real/{f.name}")

print("\n".join(errors) or "Банки мини-игр в порядке.")
sys.exit(bool(errors))
