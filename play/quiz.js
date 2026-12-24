/* Квизы: идут прямо в карточке ленты. Каждый вид выдаёт вопросы {q, o, a, x, img, key}. */
(function(){
"use strict";
const {rnd,shuffle,h,btn,rows,geo,pick,add,use,isUsed,plural}=PLAY;
const flag=c=>{const i=h("img","fl");i.src=`play/flags/${c.toLowerCase()}.svg`;i.alt="";i.draggable=false;return i};
const mk=(right,wrong)=>{const o=shuffle([right,...wrong]);return{o,a:o.indexOf(right)}};
const cnt=(lv,max)=>Math.min(max,4+lv);
/* похожие флаги: на высоких уровнях становятся неверными вариантами */
const ALIKE=["RO TD MD AD","ID MC PL SG","NL LU PY HR","IE CI IT","AU NZ FJ TV","NO IS DK FI SE","SI SK RU RS","ML GN SN CM GW BJ","VE CO EC","HN NI SV GT AR","QA BH","YE SY IQ EG SD","GH ET BO LT","LV AT PE","HU BG IR TJ","IN NE","JO PS KW AE SS","BE DE","TR TN","PK DZ MR MV","KP CR TH","US LR MY","KE MW SS","TZ NA CG KN","GA RW SL UZ"].map(x=>x.split(" "));
const others=(c,L,lv)=>{const al=ALIKE.filter(g=>g.includes(c.c)).flat().filter(x=>x!==c.c),byc=k=>L.find(x=>x.c===k);
  const near=shuffle(L.filter(x=>x!==c&&x.part===c.part&&Math.abs(x.d-c.d)<2)),far=shuffle(L.filter(x=>x!==c&&x.d<=c.d+1));
  return [...new Set([...shuffle(al).slice(0,lv>2||c.d>3?3:1).map(byc).filter(Boolean),...near.slice(0,c.d>1?3:1),...far])].slice(0,3)};
const YR=y=>y<0?`${-y} год до н. э.`:`${y} год`;
const textQuiz=(file,cap=8)=>async(id,lv)=>pick(id,(await rows(file)).map(l=>{const [d,q,r,a,b,c,x]=l.split("|");return{d:+d,q,r,w:[a,b,c],x}}).filter(x=>x.x),cnt(lv,cap),x=>x.q).map(x=>({q:x.q,...mk(x.r,x.w),x:x.x,key:x.q}));

/* «что больше»: пары из банка с настоящими числами. В паре вещи одного порядка (разница от 1,2 до 4 раз): не слишком легко и не на уровне погрешности.
   С уровнем числа всё ближе, одна и та же пара не повторяется */
const big=(v,u)=>{const f=(x,s)=>(x>=100?Math.round(x):Math.round(x*10)/10).toString().replace(".",",")+" "+s;return(v>=1e9?f(v/1e9,"млрд"):v>=1e6?f(v/1e6,"млн"):v>=1e4?f(v/1e3,"тыс."):(v<100?String(Math.round(v*100)/100).replace(".",","):Math.round(v).toLocaleString("ru-RU")))+" "+u};
const versus=(file,ask,unit,src,rng)=>async(id,lv)=>{const L=(await rows(file)).map(l=>{const [n,v,x]=l.split("|");return{n,v:+v,x}}),C=PLAY.st(id).c=PLAY.st(id).c||{},Q=[],busy=new Set(),n=cnt(lv,10);
  const j=Math.min(rng?4:6,lv-1),lim=rng?rng[1][j]:[4,3.2,2.6,2.2,1.9,1.75,1.6][j],low=rng?rng[0][j]:[1.5,1.4,1.3,1.22,1.16,1.13,1.1][j];
  for(let k=0;k<4000&&Q.length<n;k++){const P=L.filter(x=>!busy.has(x.n)).map(x=>[(C[x.n]||0)+Math.random()*1.5,x]).sort((a,b)=>a[0]-b[0]).slice(0,14).map(x=>x[1]),[a,b]=shuffle(P);if(!b)break;const R=Math.max(a.v,b.v)/Math.min(a.v,b.v);if(R<low||R>lim)continue;
    const key=[a.n,b.n].sort().join("|");if(isUsed(id,key))continue;busy.add(a.n);busy.add(b.n);const val=x=>unit==="год"?`${Math.floor(x.v)} год`:big(x.v,unit),m=mk((a.v>b.v)===(unit!=="год")?a:b,[(a.v>b.v)===(unit!=="год")?b:a]);
    Q.push({R,q:ask,o:m.o.map(x=>x.n),vals:m.o.map(val),a:m.a,x:(R>=1.95?`Разница примерно в ${String(Math.round(R*2)/2).replace(".",",")} раза.`:unit==="год"?`Разница: ${Math.max(1,Math.abs(Math.floor(a.v)-Math.floor(b.v)))} ${plural(Math.max(1,Math.abs(Math.floor(a.v)-Math.floor(b.v))),"год","года","лет")}.`:"Разница небольшая, ошибиться легко.")+m.o.filter(x=>x.x).map(x=>` ${x.n}: ${x.x}.`).join("")+(src?" "+src:""),key,names:[a.n,b.n]})}
  return Q.length<4?[]:Q.sort((x,y)=>y.R-x.R)};

/* ---------- математика: примеры придумываются на лету ---------- */
function mathQ(L){
  const r=(a,b)=>a+rnd(b-a+1),near=(v,s)=>{const w=new Set();let k=0;while(w.size<3&&k++<99){const x=v+(rnd(2)?1:-1)*(v>=40&&rnd(3)===0?10*r(1,Math.max(1,Math.min(4,v/60|0))):r(1,Math.max(3,Math.min(s,6))));if(x!==v&&(v<0||x>=0))w.add(x)}return [...w]};
  const T=[
   [1,()=>{const a=r(8,40),b=r(6,40);return[`Сколько будет ${a} + ${b}?`,a+b,9,`${a} + ${b} = ${a+b}.`]}],
   [1,()=>{const b=r(6,30),v=r(5,40);return[`Сколько будет ${b+v} − ${b}?`,v,8,`Проверь сложением: ${v} + ${b} = ${b+v}.`]}],
   [1,()=>{const a=r(3,9),b=r(3,9);return[`Сколько будет ${a} × ${b}?`,a*b,7,`${a} раз по ${b} это ${a*b}.`]}],
   [2,()=>{const a=r(12,60),x=r(8,50);return[`Какое число пропущено: ${a} + ? = ${a+x}`,x,8,`${a+x} − ${a} = ${x}.`]}],
   [2,()=>{const a=r(4,20),b=r(3,9),c=r(2,9);return[`Сколько будет ${a} + ${b} × ${c}?`,a+b*c,6,`Сначала умножение: ${b} × ${c} = ${b*c}, потом прибавь ${a}.`,[(a+b)*c]]}],
   [2,()=>{const p=[10,20,25,50][rnd(4)],n=r(2,20)*20;return[`Сколько будет ${p}% от ${n}?`,n*p/100,9,`${p}% это ${({10:"десятая часть",20:"пятая часть",25:"четверть",50:"половина"})[p]}: ${n} ÷ ${100/p} = ${n*p/100}.`]}],
   [3,()=>{const a=r(1,9),k=r(3,12),s=[0,1,2,3,4].map(i=>a+k*i);return[`Какое число дальше: ${s.slice(0,4).join(", ")}, …`,s[4],7,`Каждый раз прибавляется ${k}.`]}],
   [3,()=>{const a=r(2,4),k=r(2,3),s=[0,1,2,3,4].map(i=>a*k**i);return[`Какое число дальше: ${s.slice(0,4).join(", ")}, …`,s[4],9,`Каждое число ${k===2?"вдвое":"втрое"} больше прошлого.`]}],
   [3,()=>{const a=r(11,19);return[`Сколько будет ${a} в квадрате?`,a*a,12,`${a} × ${a} = ${a*a}.`]}],
   [3,()=>{const x=r(3,14),k=r(2,6),b=r(3,20);return[`Чему равен x, если ${k}x + ${b} = ${k*x+b}?`,x,4,`${k}x = ${k*x}, значит x = ${x}.`]}],
   [4,()=>{const p=r(1,4)*10,n=r(3,20)*100;return[`Вещь стоит ${n} ₽. Скидка ${p}%. Сколько заплатишь?`,n-n*p/100,9,`Скидка ${n*p/100} ₽, остаётся ${n-n*p/100} ₽.`,[n*p/100]]}],
   [4,()=>{const a=r(1,6),s=[a];for(let i=1;i<6;i++)s.push(s[i-1]+i+1);return[`Какое число дальше: ${s.slice(0,5).join(", ")}, …`,s[5],5,`Разница растёт на один: +2, +3, +4, +5, теперь +6.`]}],
   [4,()=>{const v=r(4,12)*10,t=r(2,5);return[`Машина едет ${v} км/ч. Сколько километров она проедет за ${t} ч 30 мин?`,v*t+v/2,9,`${v} × ${t} = ${v*t}, и ещё полчаса: ${v/2}.`,[v*t]]}],
   [5,()=>{const a=r(12,29),b=r(11,19);return[`Сколько будет ${a} × ${b}?`,a*b,14,`${a} × 10 = ${a*10} и ${a} × ${b-10} = ${a*(b-10)}, вместе ${a*b}.`]}],
   [5,()=>{const e=r(7,12);return[`Сколько будет 2 в степени ${e}?`,2**e,16,`Удвой единицу ${e} раз. Опорная точка: 2 в степени 10 = 1024.`,[2**(e-1),2**(e+1)]]}],
   [5,()=>{const a=r(2,6),s=[a,a+1];for(let i=2;i<7;i++)s.push(s[i-1]+s[i-2]);return[`Какое число дальше: ${s.slice(0,6).join(", ")}, …`,s[6],6,`Каждое число равно сумме двух предыдущих: ${s[4]} + ${s[5]} = ${s[6]}.`]}],
   [6,()=>{const n=r(8,15);return[`${n} друзей пожали руки, каждый каждому один раз. Сколько было рукопожатий?`,n*(n-1)/2,9,`${n} × ${n-1} = ${n*(n-1)}, но каждое рукопожатие посчитано дважды. Делим пополам.`,[n*(n-1)]]}],
   [6,()=>{const n=r(3,9)*10;return[`Чему равна сумма всех чисел от 1 до ${n}?`,n*(n+1)/2,20,`Сложи пары с краёв: каждая даёт ${n+1}, таких пар ${n/2}.`]}],
   [6,()=>{const p=r(2,9)*5,n=r(3,18)*20;return[`Сколько будет ${p}% от ${n}?`,n*p/100,12,`1% это ${n/100}, умножь на ${p}.`]}],
   [7,()=>{const a=r(21,49),b=r(21,49);return[`Сколько будет ${a} × ${b}?`,a*b,30,`${a} × ${b-b%10} = ${a*(b-b%10)}, ${a} × ${b%10} = ${a*(b%10)}, вместе ${a*b}.`]}],
   [7,()=>{const n=r(12,99),m=[7,9,11,13][rnd(4)];return[`Какой остаток от деления ${n*3+1} на ${m}?`,(n*3+1)%m,5,`${m} × ${Math.floor((n*3+1)/m)} = ${m*Math.floor((n*3+1)/m)}, остаётся ${(n*3+1)%m}.`]}]];
  const lo=Math.min(5,Math.max(1,Math.floor(L-1))),P=T.filter(t=>t[0]>=Math.min(lo,L)&&t[0]<=Math.max(1,L)),[d,f]=P[rnd(P.length)],[q,v,s,x,trap]=f();
  let w=[...new Set([...(trap||[]),...near(v,s)])].filter(y=>y!==v).slice(0,3);
  return{d,q,...(()=>{const m=mk(v,w);return{o:m.o.map(y=>Number.isInteger(y)?String(y):String(y).replace(".",",")),a:m.a}})(),x,key:q};
}

const VS=new Set(["price","google","people","films","height","peaks","mass","speed","kcal","popul","born"]);/* сравнения двух вещей */
const QUIZ=[
{id:"flags",n:"Угадай флаг",d:"Чей это флаг? От простых к сложным.",make:async(id,lv)=>{const L=await geo();
  return pick(id,L,cnt(lv,10),x=>x.c).map(c=>({q:"Флаг какой страны на картинке?",img:()=>flag(c.c),...mk(c.n,others(c,L,lv).map(x=>x.n)),x:`${c.n}: столица ${c.cap}.`,key:c.c}))}},
{id:"flagpick",n:"Найди флаг",d:"Дана страна. Найди её флаг среди четырёх.",make:async(id,lv)=>{const L=await geo();
  return pick(id,L,cnt(lv,10),x=>x.c).map(c=>{const m=mk(c,others(c,L,lv));return{q:`Где здесь флаг страны ${c.n}?`,o:m.o.map(x=>x.n),oi:m.o.map(x=>x.c),a:m.a,x:`${c.n}, ${c.part}. Столица ${c.cap}.`,key:c.c}})}},
{id:"shape",n:"Страна по силуэту",d:"Узнай страну только по её контуру на карте.",make:async(id,lv)=>{const D=(await geo()).filter(x=>x.shape);
  return pick(id,D,cnt(lv,8),x=>x.c).map(c=>({q:"Контур какой страны на картинке?",img:()=>{const s=h("div","shp");s.innerHTML=`<svg viewBox="0 0 200 200"><path d="${c.shape}"/></svg>`;return s},
    ...mk(c.n,shuffle(D.filter(x=>x!==c&&x.part===c.part)).slice(0,3).map(x=>x.n)),x:`Это ${c.n}, ${c.part}. Столица ${c.cap}.`,key:c.c})).filter(q=>q.o.length===4)}},
{id:"caps",n:"Столицы мира",d:"Назови столицу страны. Ловушки в виде других крупных городов.",make:async(id,lv)=>{const L=(await geo()).filter(x=>!["IL","PS"].includes(x.c)&&x.cap!==x.n);
  return pick(id,L,cnt(lv,8),x=>x.c).map(c=>{const w=[...(BIG[c.c]||[]),...shuffle(L.filter(x=>x!==c&&x.part===c.part&&Math.abs(x.d-c.d)<3)).map(x=>x.cap)].slice(0,3);
    return{q:`Какой город столица страны ${c.n}?`,...mk(c.cap,w),x:BIG[c.c]?`${c.cap}. ${BIG[c.c][0]} крупнее или известнее, поэтому их часто путают.`:`${c.n}: столица ${c.cap}.`,key:c.c}})}},
{id:"neigh",n:"Соседи на карте",d:"С какой страной есть общая граница по суше?",make:async(id,lv)=>{const L=await geo(),by=c=>L.find(x=>x.c===c);
  return pick(id,L.filter(x=>x.nb&&x.nb.length),cnt(lv,8),x=>x.c).map(c=>{const r=by(c.nb[rnd(c.nb.length)]),bad=L.filter(x=>x!==c&&!c.nb.includes(x.c)&&x.nb);
    const w=[...shuffle(bad.filter(x=>x.part===r.part&&x.d<=Math.max(3,c.d))),...shuffle(bad.filter(x=>x.part===c.part)),...shuffle(bad)];
    return{q:`С какой из этих стран граничит ${c.n}?`,...mk(r.n,[...new Set(w)].slice(0,3).map(x=>x.n)),x:`${c.n} граничит по суше: ${c.nb.slice(0,8).map(k=>by(k).n).join(", ")}${c.nb.length>8?" и другие":""}.`,key:c.c}})}},
{id:"area",n:"Что больше?",d:"Сравни страны по площади. Плоская карта мира часто обманывает.",make:async(id,lv)=>{const L=(await geo()).filter(x=>x.a>1&&!["UA","RU","IL","PS"].includes(x.c)),Q=[];let k=0;const seen=new Set();
  while(Q.length<cnt(lv,8)&&k++<900){const mxd=Math.min(4,1+Math.ceil(lv/2)),P=L.filter(x=>x.d<=mxd),a=P[rnd(P.length)],b=P[rnd(P.length)],R=Math.max(a.a,b.a)/Math.min(a.a,b.a),lim=[9,5,3,2.2,1.8][Math.min(4,lv-1)];
    if(a===b||R<1.12||R>lim||seen.has(a.c)||seen.has(b.c))continue;const key=[a.c,b.c].sort().join();if(isUsed(id,key))continue;seen.add(a.c);seen.add(b.c);
    const big=a.a>b.a?a:b,sm=big===a?b:a,km=x=>x.a<100?`${x.a} тыс. км²`:`${Math.round(x.a/10)*10>=1000?(x.a/1000).toFixed(1).replace(".",",")+" млн км²":Math.round(x.a/10)*10+" тыс. км²"}`;
    Q.push({R,q:"Какая страна больше по площади?",o:[a.n,b.n],oi:[a.c,b.c],lab:1,a:a===big?0:1,x:`${big.n}: около ${km(big)}. ${sm.n}: около ${km(sm)}.`,key})}
  return Q.sort((x,y)=>y.R-x.R)}},
{id:"price",n:"Что дороже?",d:"Картины, машины, вещи звёзд. Выбери, что из двух стоило дороже.",make:versus("price","Что из этого стоит дороже?","$")},
{id:"google",n:"Что чаще ищут в Google?",d:"Два запроса. Угадай, какой из них люди вводят чаще.",make:versus("google","Какой запрос вводят в Google чаще?","запросов в месяц","Это оценка сервиса Ahrefs по всему миру, ноябрь 2026.")},
{id:"people",n:"Кого чаще ищут в Google?",d:"Две знаменитости. Угадай, кого гуглят чаще.",make:versus("people","Кого в США чаще ищут в Google?","запросов в месяц","Это оценка сервиса Ahrefs по США, ноябрь 2026.")},
{id:"films",n:"Какой фильм собрал больше?",d:"Два хита. Угадай, какой заработал в кинотеатрах больше.",make:versus("films","Какой фильм собрал больше денег в кинотеатрах мира?","$")},
{id:"height",n:"Что выше?",d:"Небоскрёбы, статуи, башни и водопады. Угадай, что выше.",make:versus("height","Что из этого выше?","м")},
{id:"peaks",n:"Где выше над морем?",d:"Горы, вулканы и города. Угадай, что поднимается выше.",make:versus("peaks","Что находится выше над уровнем моря?","м")},
{id:"mass",n:"Кто тяжелее?",d:"Два животных. Угадай, кто весит больше.",make:versus("mass","Кто из них обычно весит больше?","кг")},
{id:"speed",n:"Кто быстрее?",d:"Звери, машины и рекорды. Угадай, кто разгоняется сильнее.",make:versus("speed","У кого максимальная скорость выше?","км/ч")},
{id:"kcal",n:"Где больше калорий?",d:"Два продукта. Угадай, какой калорийнее при одинаковом весе.",make:versus("kcal","Где больше калорий, если взять по 100 граммов?","ккал")},
{id:"popul",n:"Где больше людей?",d:"Две страны. Угадай, в какой живёт больше людей.",make:versus("people2","В какой стране живёт больше людей?","млн человек")},
{id:"born",n:"Что появилось раньше?",d:"Бренды, игры, гаджеты. Угадай, что из двух старше.",make:versus("born","Что из этого появилось раньше?","год","",[[1.006,1.005,1.004,1.003,1.002],[1.03,1.02,1.015,1.01,1.008]])},
{id:"emoji",n:"Угадай по эмодзи",d:"Фильмы, сказки и пословицы, зашифрованные в эмодзи.",make:async(id,lv)=>{const L=(await rows("emoji")).map(l=>{const [d,k,e,a]=l.split("|");return{d:+d,k,e,a}}),Q={"фильм":"Какой фильм спрятан в эмодзи?","пословица":"Какая пословица или поговорка спрятана в эмодзи?","сказка":"Какая сказка спрятана в эмодзи?"},kinds=shuffle(Object.keys(Q));
  for(const k of kinds){const P=pick(id,L.filter(x=>x.k===k),cnt(lv,8),x=>x.e);if(P.length)return P.map(x=>({q:Q[k],img:()=>h("div","emo",x.e),...mk(x.a,shuffle(L.filter(y=>y.k===k&&y!==x)).slice(0,3).map(y=>y.a)),x:`Это «${x.a}».`,key:x.e}))}return[]}},
{id:"tf",n:"Правда или миф",d:"Прочитай утверждение и реши: это правда или популярный миф?",make:async(id,lv)=>pick(id,(await rows("tf")).map(l=>{const [d,q,v,x]=l.split("|");return{d:+d,q,v,x}}),cnt(lv,8),x=>x.q).map(x=>({q:x.q,o:["Правда","Миф"],two:1,a:x.v==="1"?0:1,x:x.x,key:x.q}))},
{id:"fact",n:"Удивительные факты",d:"Вопросы о странном и интересном в нашем мире.",make:textQuiz("fact")},
{id:"hist",n:"Квиз по истории",d:"Правители, войны, открытия. От известного к редкому.",make:textQuiz("hist")},
{id:"sci",n:"Квиз о науке",d:"Физика, химия, космос и тело человека простыми вопросами.",make:textQuiz("sci")},
{id:"riddle",n:"Задачки на смекалку",d:"Ответ, который приходит первым, часто неверный. Подумай ещё раз.",make:textQuiz("riddle",7)},
{id:"math",n:"Математика в уме",d:"Реши примеры без калькулятора. Каждый раунд сложнее прошлого.",make:async(id,lv)=>{const Q=[],s=new Set();let k=0;while(Q.length<cnt(lv,8)&&k++<200){const q=mathQ(lv);if(s.has(q.q)||isUsed(id,q.key)||q.o.length<4)continue;s.add(q.q);Q.push(q)}return Q.sort((a,b)=>a.d-b.d)}},
{id:"year",n:"Угадай год",d:"Когда это случилось? Выбери верный год.",make:async(id,lv)=>pick(id,(await rows("events")).map(l=>{const [d,q,y]=l.split("|");return{d:+d,q,y:+y}}),cnt(lv,8),x=>x.q).map(x=>{const far=Math.abs(2026-x.y),st=Math.max(2,Math.round(far/(lv<3?4:lv<6?8:14))),w=new Set();let k=0;
    while(w.size<3&&k++<200){const v=x.y+(rnd(2)?1:-1)*(st+rnd(st*2));if(v<=2026&&v!==x.y&&v!==0&&Math.abs(v-x.y)>=st&&[...w].every(u=>Math.abs(u-v)>=st*.6))w.add(v)}while(w.size<3)w.add(x.y-st*(w.size+3));
    const m=mk(x.y,[...w]);return{q:`В каком году это случилось: ${x.q}?`,o:m.o.map(YR),a:m.a,x:`${x.q}: ${YR(x.y)}.`,key:x.q}})},
{id:"chrono",n:"Расставь по порядку",d:"Нажимай на события от самого раннего к самому позднему.",make:async(id,lv)=>{const P=pick(id,(await rows("events")).map(l=>{const [d,q,y]=l.split("|");return{d:+d,q,y:+y}}),lv<3?12:16,x=>x.q),n=lv<3?3:4,Q=[];
    const s=shuffle(P);while(s.length>=n){const g=[];for(const e of s.slice())if(g.length<n&&g.every(x=>x.y!==e.y)){g.push(e);s.splice(s.indexOf(e),1)}if(g.length<n)break;Q.push({q:"Нажми на события по порядку: сначала самое раннее, в конце самое позднее.",order:g,key:g.map(x=>x.q)})}return Q.slice(0,4)}},
{id:"odd",n:"Найди лишнее",d:"Три слова связаны между собой, а четвёртое нет. Найди его.",make:async(id,lv)=>{const C=(await rows("cats")).map(l=>{const [d,n,w]=l.split("|");return{d:+d,n,w:w.split(",")}}),Q=[],mx=lv<2?1:lv<4?2:lv<7?3:lv<9?4:5;let k=0;
    const P=C.filter(c=>c.d<=mx&&c.d>=Math.min(3,mx-1)),B=C.filter(c=>c.d<=Math.min(3,mx+1)),seen=new Set();
    while(Q.length<cnt(lv,8)&&k++<400){const a=P[rnd(P.length)],b=B[rnd(B.length)];if(a===b||seen.has(a.n))continue;const o=b.w[rnd(b.w.length)];if(C.some(c=>c.n===a.n&&c.w.includes(o))||a.w.some(w=>b.w.includes(w)))continue;
      const t=shuffle(a.w).slice(0,3),key=t.slice().sort().join();if(isUsed(id,key))continue;seen.add(a.n);const m=mk(o,t);Q.push({d:a.d,q:"Какое слово здесь лишнее?",o:m.o,a:m.a,x:`${t.join(", ")}: общее у них «${a.n}». А ${o} сюда не подходит.`,key})}return Q.sort((a,b)=>a.d-b.d)}},
{id:"eng",n:"Английские слова",d:"Выбери верный перевод слова или выражения.",make:async(id,lv)=>{const L=(await rows("eng")).map(l=>{const [d,e,r]=l.split("|");return{d:+d,e,r}});
    return pick(id,L,cnt(lv,8),x=>x.e).map(x=>{const vb=/^to /.test(x.e);return{q:`Как переводится «${x.e}»?`,...mk(x.r,shuffle(L.filter(y=>y!==x&&/^to /.test(y.e)===vb&&Math.abs(y.d-x.d)<3)).slice(0,3).map(y=>y.r)),x:`${x.e} = ${x.r}.`,key:x.e}})}}
];
const BIG={AU:["Сидней","Мельбурн"],CA:["Торонто","Монреаль"],BR:["Рио-де-Жанейро","Сан-Паулу"],TR:["Стамбул","Измир"],CH:["Цюрих","Женева"],KZ:["Алма-Ата"],NZ:["Окленд"],MA:["Касабланка","Марракеш"],VN:["Хошимин"],NG:["Лагос"],PK:["Карачи","Лахор"],MM:["Янгон"],ZA:["Йоханнесбург","Кейптаун"],IN:["Мумбаи","Калькутта"],US:["Нью-Йорк","Лос-Анджелес"],CN:["Шанхай","Гонконг"],AE:["Дубай"],EC:["Гуаякиль"],BO:["Ла-Пас"],TZ:["Дар-эс-Салам"],CI:["Абиджан"],IT:["Милан"],ES:["Барселона"],DE:["Мюнхен","Франкфурт"],SA:["Джидда","Мекка"],PL:["Краков"],PT:["Порту"],MT:["Слима"],BZ:["Белиз-Сити"]};

/* ---------- вид вопроса на экране ---------- */
function runQuiz(def,box,end,ctx){
  let i=0,ok=0,row=0,best=0,over=false,tm;const id=def.id,miss=[];
  const head=h("div","q-head"),art=h("div","q-art"),body=h("div","q-body");box.append(head,art,body);
  /* живая фигура над вопросом: у темы своя на каждый вопрос, у остальных квизов одна, под другим углом */
  const near=()=>{const c=box.closest(".qcard");return!c||Math.abs(c.getBoundingClientRect().top-c.parentElement.getBoundingClientRect().top)<8};
  const figure=it=>{const on=!it.img&&!it.oi&&!it.order;box.classList.toggle("has-art",on);if(!on){art.innerHTML="";return}const t=(PLAY.get(id)?.topic||"")[0]==="_"?"":PLAY.get(id)?.topic,k=[].concat(it.key).join();art.innerHTML=ART.html(t?ART.pick(t,PLAY.get(id).n,k):PLAY.form(id),k);const c=art.firstChild;if(near())ART.focus(art);else requestAnimationFrame(()=>ART.draw(c,3,1))};
  /* число набегает до настоящего значения */
  const count=(e,v)=>{const m=v.match(/^[\d\s\u00a0\u202f]+(,\d+)?/);if(!m||/год/.test(v)||matchMedia("(prefers-reduced-motion:reduce)").matches){e.textContent=v;return}const to=+m[0].replace(/[\s\u00a0\u202f]/g,"").replace(",","."),d=(m[1]||"").length-1,rest=v.slice(m[0].trimEnd().length),t0=performance.now();
    const f=t=>{const p=Math.min(1,(t-t0)/650);if(p===1||over)return void(e.textContent=v);const x=to*(1-Math.pow(1-p,3));e.textContent=(d>0?x.toFixed(d).replace(".",","):Math.round(x).toLocaleString("ru-RU"))+rest;requestAnimationFrame(f)};requestAnimationFrame(f)};
  let Q=[];
  const bar=()=>{head.innerHTML="";const d=h("div","q-dots");Q.forEach((q,k)=>d.append(h("i",k<i||q.done?(q.res?"ok":"bad"):k===i?"on":"")));head.append(d);if(row>1)head.append(h("b","q-row",`${row} подряд`));head.append(h("span","",`${Math.min(i+1,Q.length)} из ${Q.length}`))};
  const fin=()=>{over=true;const f=ok/Q.length,k=Q[0].order?0:1/Q[0].o.length;end(`${ok} из ${Q.length}`,null,{win:f>=.6,p:(f-k)/(1-k),best,miss,text:def.text})};
  const next=()=>{clearTimeout(tm);i++;i<Q.length?show():fin()};
  const after=(right,x,auto)=>{const it=Q[i];it.res=right;PLAY.slip?.(it,right);PLAY.FX[right?"ok":"bad"]();[].concat(it.key).forEach(k=>use(id,k));if(it.names){const C=PLAY.st(id).c;it.names.forEach(x=>C[x]=(C[x]||0)+1);PLAY.store()}if(right){ok++;row++;best=Math.max(best,row)}else{row=0;if(!it.order)miss.push([it.q,it.o[it.a]])}
    it.done=1;bar();const cv=art.firstChild;if(right&&cv&&near()){cv._t0=0;cv._in=0;ART.focus(art)}
    const f=h("div","q-fb "+(right?"ok":"bad"));f.append(h("b","",right?(row>2?`Верно! Уже ${row} подряд`:"Верно!"):it.order?"Порядок был другим":"Неверно"),h("p","",x));it.more?.(f);
    f.append(btn("q-next",i+1<Q.length?"Дальше":"Итог",next));body.append(f);f.scrollIntoView({block:"nearest",behavior:"smooth"})};
  const show=()=>{const it=Q[i];bar();body.innerHTML="";body.scrollTop=0;figure(it);
    if(it.img){const w=h("div","q-img");w.append(it.img());body.append(w)}
    body.append(h("h3","q-q"+(it.q.length>95?" long":""),it.q));
    const w=h("div","q-opts"+(it.oi?" pics":"")+(it.two?" two":"")+(it.o&&!it.oi&&!it.vals&&it.o.every(x=>x.length<19)?" two":"")+(it.vals?" vs":""));body.append(w);let lock=false;
    if(it.order){const S=it.order.slice().sort((a,b)=>a.y-b.y);let pos=0,bad=false;
      it.order.forEach(e=>{const b=btn("q-opt","",()=>{if(lock||b.disabled)return;b.disabled=true;const hit=e===S[pos];if(!hit)bad=true;b.classList.add(hit?"ok":"bad");b.textContent=`${pos+1}. ${e.q} · ${YR(e.y)}`;
        if(++pos===S.length){lock=true;after(!bad,"Верный порядок: "+S.map(x=>`${x.q} (${YR(x.y)})`).join(" → ")+".")}});b.textContent=e.q;w.append(b)});return}
    it.o.forEach((o,k)=>{const b=btn("q-opt","",()=>{if(lock)return;lock=true;const right=k===it.a;b.classList.add(right?"ok":"bad");w.children[it.a].classList.add("ok");w.classList.add("lock");if(it.vals)[...w.children].forEach((c,j)=>{const e=h("em","");c.append(e);count(e,it.vals[j]);if(it.R&&!/год/.test(it.vals[j])){c.classList.add("vbar");c.style.setProperty("--w",(j===it.a?100:Math.round(100/it.R))+"%")}});after(right,it.x)});
      if(it.oi){b.append(flag(it.oi[k]));b.setAttribute("aria-label",it.lab?o:`Вариант ${k+1}`);if(it.lab)b.append(h("span","",o))}else b.textContent=o;w.append(b)})};
  body.append(h("p","q-load","Готовлю вопросы…"));
  def.make(id,ctx.lv).then(q=>{if(over)return;Q=q;if(!Q.length){PLAY.exhausted(id);end(null);return}show()}).catch(()=>{if(over)return;body.innerHTML="";body.append(h("p","q-load","Вопросы не загрузились. Проверь интернет и попробуй ещё раз."),btn("q-next","Повторить",()=>{box.innerHTML="";runQuiz(def,box,end,ctx)}))});
  return()=>{over=true;clearTimeout(tm)};
}
QUIZ.forEach(q=>add({...q,t:"quiz",vs:VS.has(q.id),inline:true,run:(box,end,ctx)=>runQuiz(q,box,end,ctx)}));
PLAY.flag=flag;PLAY.runQuiz=runQuiz;PLAY.mkOpts=mk;
})();
