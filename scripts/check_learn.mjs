// Проверка тренажёра: формат тем, термины, модели, ответы. Каждое числовое равенство в тексте и в решениях пересчитывается заново.
// Запуск: node scripts/check_learn.mjs [предмет или предмет/тема]
import fs from "fs";
import path from "path";
import { createRequire } from "module";
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..") + "/learn/", req = createRequire(import.meta.url);
req(R + "core.js");
const LC = globalThis.LC, only = process.argv[2] || "";
globalThis.window = globalThis;
globalThis.document = { createElementNS() { return {}; } };
req(R + "lab.js");
for (const d of ["gen", "lab"]) for (const f of fs.readdirSync(R + d).sort((a, b) => /^(hist|rus)\.js$/.test(b) - /^(hist|rus)\.js$/.test(a))) if (f.endsWith(".js")) req(R + d + "/" + f);
let err = 0, eqs = 0;
const bad = (w, m) => { err++; if (err < 80) console.log("✗", w, "-", m); };

/* значение формулы из одних чисел или null, если в ней есть буквы */
function value(s) {
  s = s.replace(/([\d)])π/g, "$1·π").replace(/π/g, "(3,14)").replace(/[−–]/g, "-").trim();
  const t = [];
  let i = 0;
  while (i < s.length) {
    const m = s.slice(i).match(/^(\d+(?: \d{3}(?!\d))*(?:,\d+)?)|^([-+·:/^(){}√])|^\s+/);
    if (!m) return null;
    i += m[0].length;
    if (m[1]) t.push(+m[1].replace(/ /g, "").replace(",", "."));
    else if (m[2]) t.push(m[2]);
  }
  let k = 0;
  const pk = () => t[k];
  const atom = () => {
    const x = t[k++];
    if (typeof x === "number") return x;
    if (x === "(" || x === "{") { const v = sum(); k++; return v; }
    if (x === "√") return Math.sqrt(atom());
    if (x === "-") return -pow();
    throw 0;
  };
  const pow = () => { const a = atom(); if (pk() === "^") { k++; return a ** atom(); } return a; };
  const frac = () => {
    let a = pow();
    if (pk() === "/") { while (pk() === "/") { k++; a /= pow(); } return a; }
    if (typeof t[k] === "number" && t[k + 1] === "/") { const n = t[k]; k += 2; return a + n / pow(); }
    return a;
  };
  const mul = () => { let a = frac(); while (pk() === "·" || pk() === ":") { const o = t[k++], b = frac(); a = o === "·" ? a * b : a / b; } return a; };
  const sum = () => {
    let a;
    if (pk() === "-") { k++; a = -mul(); } else a = mul();
    while (pk() === "+" || pk() === "-") { const o = t[k++], b = mul(); a = o === "+" ? a + b : a - b; }
    return a;
  };
  try { const v = sum(); return k === t.length ? v : null; } catch { return null; }
}
/* все равенства внутри формул */
function eq(w, x) {
  for (const m of String(x).matchAll(/\$([^$]+)\$/g)) {
    const f = m[1];
    if (/[<>≤≥;∣%°a-zа-яё]/i.test(f) || !f.includes("=")) continue;
    const p = f.split("=").map(y => y.includes("≈") ? null : value(y));
    for (let i = 1; i < p.length; i++) if (p[i] != null && p[i - 1] != null) {
      eqs++;
      if (Math.abs(p[i] - p[i - 1]) > 1e-6 * Math.max(1, Math.abs(p[i]))) bad(w, "неверное равенство $" + f + "$");
    }
  }
}
/* химические уравнения: атомов и зарядов слева и справа должно быть поровну */
let reac = 0;
function chem(w, x) {
  for (const m of String(x).matchAll(/\$([^$]*[=⇄][^$]*)\$/g)) {
    const side = p => p.replace(/[↑↓]|\^\{?0\}?(?=[+=→⇄]|$)/g, "").split(/\+(?=\d*(?:[A-Z(]|e))/).filter(y => y && y !== "Q").map(y => y.match(/^(\d*)([A-Z(][A-Za-z\d()_{}]*?|e)(?:\^\{?(\d*)([+−])\}?)?(?:[+−]Q)?$/));
    const p = m[1].replace(/\s/g, "").split(/[=⇄]/);
    if (p.length !== 2) continue;
    const s = p.map(side);
    if (s.flat().some(y => !y) || s.some(y => !y.length)) continue;
    const sum = l => { const o = { q: 0 }; for (const y of l) { const k = +(y[1] || 1), a = y[2] === "e" ? {} : CHEM.atoms(y[2]); for (const e in a) o[e] = (o[e] || 0) + k * a[e]; if (y[4]) o.q += k * (+(y[3] || 1)) * (y[4] === "+" ? 1 : -1); } return JSON.stringify(Object.entries(o).sort()); };
    try { const [a, b] = s.map(sum); if (/[A-Z]/.test(a)) { reac++; if (a !== b) bad(w, "не уравнено: $" + m[1] + "$ " + a + b); } } catch { /* это не формула вещества */ }
  }
}
/* здесь неверное равенство стоит нарочно: частая ошибка, «найди неверный», «расставь скобки» */
const wrong = x => /неверн|неправда|Расставь|ошибка:|Запись|нельзя считать/.test(x);
function text(w, x, T, skip) {
  if (!skip && !wrong(x)) { eq(w, x); if (/chem|^ген ch/.test(w) && !x.includes("▢")) chem(w, x); }
  LC.rich(x);
  if ((x.replace(/`[^`]*`/g, "").match(/\$/g) || []).length % 2) bad(w, "непарный $: " + x.slice(0, 80));
  if (/—/.test(x) && !/^(rus|bel)\//.test(w)) bad(w, "длинное тире: " + x.slice(0, 60));
  for (const m of x.matchAll(/\[\[(.+?)(?:\|.+?)?\]\]/g)) if (T && !T.terms[m[1].toLowerCase()]) bad(w, "нет определения «" + m[1] + "»");
}
const idx = l => l.map((o, i) => o.ok ? i : -1).filter(i => i >= 0);
function task(w, q, T) {
  if (!q.q) bad(w, "нет вопроса");
  text(w, q.q, T);
  (q.s || []).forEach(x => text(w, x, T));
  const v = { n: () => q.a[0], k: () => q.f.map(f => f.a[0]), c: () => q.o.findIndex(o => o.ok), w: () => q.a[0], m: () => idx(q.o), o: () => q.o.map((_, i) => i), e: () => q.o.findIndex(o => o.ok), t: () => idx(q.p) }[q.t];
  if (v && !LC.check(q, v()).ok) bad(w, "верный ответ не принимается: " + q.q);
  if (q.t === "c") {
    if (q.o.length < 2) bad(w, "мало вариантов: " + q.q);
    if (new Set(q.o.map(o => o.x)).size < q.o.length) bad(w, "одинаковые варианты: " + q.q);
    q.o.forEach(o => { text(w, o.x, T, 1); if (o.why) text(w, o.why, T); });
  }
  if (q.t === "m" && (!q.o.some(o => o.ok) || q.o.every(o => o.ok))) bad(w, "в множественном выборе нужны и верные, и неверные: " + q.q);
  if (q.t === "e" && q.o.filter(o => o.ok).length !== 1) bad(w, "нужна ровно одна строка с ошибкой: " + q.q);
  if (q.t === "t" && !q.p.some(p => p.ok)) bad(w, "нет верных слов: " + q.q);
  if (q.t === "g" && !/\{[^}]*~/.test(q.g)) bad(w, "нет пропусков: " + q.q);
  if (q.t === "n") for (const a of q.a) if (isNaN(LC.num(a))) bad(w, "ответ не число: " + a);
  if (q.t === "k") q.f.forEach(f => f.a.forEach(a => { if (isNaN(LC.num(a))) bad(w, "ответ не число: " + a); }));
  if (["n", "c", "k", "w"].includes(q.t) && !(q.s && q.s.length)) bad(w, "нет объяснения: " + q.q);
}
const plan = LC.parsePlan(fs.readFileSync(R + "plan.txt", "utf8"));
let topics = 0, tasks = 0, screens = 0, words = 0, terms = 0, missing = [];
const usedGen = new Set(), ids = new Set(plan.flatMap(s => s.t.map(t => t.id)));
for (const s of plan) for (const t of s.t) {
  const f = R + "t/" + t.id + ".txt", ex = fs.existsSync(f), w = t.id;
  if (t.on && !ex) { missing.push(w); err++; continue; }
  if (!t.on && ex) bad(w, "файл есть, а в плане не помечена");
  if (!ex || only && !w.startsWith(only)) continue;
  const src = fs.readFileSync(f, "utf8");
  let T;
  try { T = LC.parse(src); } catch (e) { bad(w, e.message); continue; }
  topics++; screens += T.sc.length; words += src.split(/\s+/).length; terms += Object.keys(T.terms).length; tasks += T.tasks.length + T.prob.length;
  if (!T.hook) bad(w, "нет первой строки @"); else text(w, T.hook, T);
  if (T.sc.length < 4) bad(w, "мало экранов: " + T.sc.length);
  if (!T.sc.some(S => S.b.some(b => b.k === "lab"))) console.log("  нет модели:", w);
  for (const S of T.sc) for (const b of S.b) {
    if (b.x) text(w, b.x, T);
    (b.l || []).forEach(x => text(w, x, T));
    if (b.r) b.r.forEach(r => r.forEach(x => text(w, x, T)));
    if (b.k === "lab" && !window.LAB[b.n]) bad(w, "нет модели " + b.n);
    if (b.k === "lab" && b.n === "tree" && !LAB.trees[b.g.t]) bad(w, "нет дерева " + b.g.t);
    for (const [n, m] of [["time", "times"], ["deck", "decks"], ["weigh", "weighs"], ["chart", "charts"], ["plot", "plots"], ["net", "nets"]])
      if (b.k === "lab" && b.n === n && !LAB[m]?.[b.g.t]) bad(w, "нет данных " + n + " " + b.g.t);
    if (b.cap) text(w, b.cap, T);
    if (b.k === "ask") task(w, b.q, T);
  }
  for (const e of [...T.prob, ...T.sc.flatMap(S => S.b.filter(b => b.k === "ex"))]) {
    text(w, e.q, T);
    if (!e.a || e.st.length < 2) bad(w, "пример без ответа или шагов: " + e.q.slice(0, 60));
    text(w, e.a, T);
    e.st.forEach(x => { text(w, x.x, T); text(w, x.w, T); });
  }
  for (const k in T.terms) text(w, T.terms[k].d, T);
  for (const q of T.tasks) task(w, q, T);
  const ks = T.tasks.map(q => q.key);
  if (new Set(ks).size < ks.length) bad(w, "одинаковые задания");
  for (const g of T.gens) { usedGen.add(g); if (!LC.GEN[g]) bad(w, "нет генератора " + g); }
  for (const b of T.banks) {
    tasks += b.w.length;
    if (b.w.length < 20) bad(w, "мало слов в банке: " + b.w.length);
    if (new Set(b.w.map(x => x.g)).size < b.w.length) bad(w, "повтор слов в банке");
    if (!b.c) b.w.forEach(x => { if (!/\{[^}]*~[^}]*\}/.test(x.g)) bad(w, "слово без пропуска: " + x.g); });
  }
  if (!T.gens.length && !T.banks.length) {
    if (T.tasks.length < 14) bad(w, "мало заданий: " + T.tasks.length);
    for (const d of [1, 2, 3]) if (!T.tasks.some(q => q.d === d)) bad(w, "нет заданий сложности " + d);
  }
  for (const n of T.need) { const id = n.includes("/") ? n : s.id + "/" + n; if (!ids.has(id)) bad(w, "нет темы " + id); }
}
if (missing.length) console.log("Помечены готовыми, но файла нет:", missing.join(", "));
let gens = 0;
for (const n in LC.GEN) {
  gens++;
  if (!only && !usedGen.has(n)) console.log("  генератор нигде не используется:", n);
  for (const d of [1, 2, 3]) for (let i = 0; i < (only ? 60 : 300) && err < 80; i++) {
    let q;
    try { q = LC.make(n, d); } catch (e) { bad(n, e.stack.slice(0, 200)); break; }
    if (/NaN(?!O)|undefined|Infinity/.test(JSON.stringify(q))) bad(n, "дыра: " + JSON.stringify(q).slice(0, 200));
    task("ген " + n + " " + d, q);
  }
}
console.log(`тем ${topics}, экранов ${screens}, слов ${words}, терминов ${terms}, своих заданий и слов ${tasks}, генераторов ${gens}, проверено равенств ${eqs}, реакций ${reac}, ошибок ${err}`);
process.exit(err ? 1 : 0);
