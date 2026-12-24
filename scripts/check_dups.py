#!/usr/bin/env python3
"""Ищет статьи-повторы: сравнивает все longreads по редким словам и печатает похожие пары.

Запуск: python3 scripts/check_dups.py [порог, по умолчанию 0.3]
Пара выше 0.35 почти всегда об одном и том же: одну из статей надо заменить.
Заодно удаляет longreads/k-*.json, на которые больше не ссылается ни одна карточка.
"""
import collections, glob, json, math, os, re, sys
from pathlib import Path

os.chdir(Path(__file__).resolve().parent.parent)
LIMIT = float(sys.argv[1]) if len(sys.argv) > 1 else 0.3
# land.json это контуры материков, а не статьи
KN=[d for d in (json.load(open(f)) for f in glob.glob('know/*.json')) if isinstance(d,dict)]
ids={x['id'] for d in KN for x in d.get('items',[])}|{x['id'] for x in json.load(open('feed.json'))['items']}
for f in glob.glob('longreads/k-*.json'):
    if os.path.basename(f)[:-5] not in ids: print('-',f); os.remove(f)
A=[]
for f in glob.glob('longreads/*.json'):
    d=json.load(open(f));t=d.get('title','')+' '+(d.get('lead') or '')+' '.join(p for s in d.get('sections',[]) for p in s.get('p',[]))
    A.append((f[10:-5],d['title'],collections.Counter(x[:6] for x in re.findall('[а-яё]{5,}',t.lower()))))
df=collections.Counter(x for a in A for x in a[2])
V=[{x:c*math.log(len(A)/df[x]) for x,c in a[2].items() if df[x]<len(A)*.2} for a in A]
N=[math.sqrt(sum(v*v for v in a.values())) or 1 for a in V];R=[]
for i in range(len(V)):
    for j in range(i):
        s=sum(v*V[j].get(x,0) for x,v in V[i].items())/N[i]/N[j]
        if s>LIMIT:R.append((round(s,2),A[i][0][:14],A[i][1],'<>',A[j][0][:14],A[j][1]))
for r in sorted(R,reverse=True)[:45]:print(*r)
