/* Тренажёр: предметы, карта тем, урок по экранам, тренировка с пошаговым разбором, контрольная, конспект, повторение.
   Темы лежат в learn/plan.txt и learn/t/<предмет>/<тема>.txt, задачи с новыми числами в learn/gen, наглядные модели в learn/lab. */
(function(){
"use strict";
const {esc,rich,plain,num,check,parse,parsePlan,make,fromBank,shuffle,of,rnd,plural,GEN,tex}=LC;
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const H=(t,c,x)=>{const e=h(t,c);e.innerHTML=x;return e};
const B=(c,x,fn)=>{const b=H("button",c,x);b.type="button";b.onclick=fn;return b};
const sv=(d,w=1.9)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={x:sv('<path d="M6 6l12 12M18 6L6 18"/>'),back:sv('<path d="M15 5l-7 7 7 7"/>'),go:sv('<path d="M9 5l7 7-7 7"/>'),ok:sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',2.4),bulb:sv('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.800c.7.6 1.100 1.300 1.100 2.200h5c0-.9.4-1.600 1.100-2.200A6 6 0 0 0 12 3z"/>'),del:sv('<path d="M9 6h11v12H9l-6-6zM12.500 9.500l5 5M17.500 9.500l-5 5"/>'),look:sv('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'),lock:sv('<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.500"/>')};
const FX=new Proxy({},{get:(o,k)=>(...a)=>window.FX?.[k]?.(...a)});
const PACK={math:1,phys:1,rus:1,algebra:1,geom:1,chem:1,bio:1,inf:1,prob:1,geo:1,hist:1,eng:1,belhist:1,world:1,soc:1,lit:1,start:1,bel:1,bellit:1};
/* предмет, которому нужны модели другого предмета */
const USES={hist:["hist","belhist","geo","ruhist"],phys:["algebra"],belhist:["hist"],geo:["hist","belhist"],world:["hist","belhist","geo"],start:["math","rus"],bel:["rus"],bellit:["lit"]};

/* ---------- память: всё только на устройстве ---------- */
const load=()=>{try{return JSON.parse(localStorage.getItem("sf.learn"))||{}}catch{return{}}};
const L=Object.assign({t:{},miss:[],last:null,cls:{}},load());
const keep=()=>{try{localStorage.setItem("sf.learn",JSON.stringify(L))}catch{}};
const DAY=864e5,today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/DAY);
const st=id=>L.t[id]??={m:0,n:0,ok:0,u:[],iv:0,due:0,sc:0};
const peek=id=>L.t[id]||{m:0,n:0,ok:0,u:[],iv:0,due:0,sc:0};
const STEPS=[2,5,12,30,60,120];
const LEVEL=m=>m>=85?"Освоено":m>=60?"Уверенно":m>=30?"Тренируюсь":m>0?"Начато":"";
const dueList=()=>Object.keys(L.t).filter(id=>byId[id]?.on&&L.t[id].due&&L.t[id].due<=today()).sort((a,b)=>L.t[a].due-L.t[b].due);
/* верный ответ поднимает уровень тем сильнее, чем труднее задание; подсказка даёт меньше */
function score(id,ok,d,hint){const s=st(id);s.n++;if(ok){s.ok++;const top=[45,75,100][Math.max(1,d)-1];if(s.m<top)s.m=Math.min(top,s.m+(hint?.4:1)*(top-s.m)*[.22,.2,.17][Math.max(1,d)-1]+.6)}else s.m=Math.max(0,s.m-(d>2?2:d>1?4:6));if(!s.due&&s.m>=50){s.iv=0;s.due=today()+STEPS[0]}window.sfDay?.("l");keep()}
function spaced(id,good){const s=st(id);s.iv=good?Math.min(STEPS.length-1,(s.iv||0)+1):0;s.due=today()+(good?STEPS[s.iv]:1);keep()}

/* ---------- загрузка ---------- */
let PLAN=null,byId={};const TC=new Map(),SC=new Map();
const script=src=>{if(!SC.has(src))SC.set(src,new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{SC.delete(src);s.remove();no(Error(src))};document.head.append(s)}));return SC.get(src)};
const text=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.text()});
async function plan(){if(PLAN)return PLAN;const p=parsePlan(await text("learn/plan.txt"));for(const s of p)for(const t of s.t)byId[t.id]=t;return PLAN=p}
async function packs(s){await script("learn/lab.js");if(PACK[s])for(const x of [...(USES[s]||[]),s]){await script(`learn/gen/${x}.js`);await script(`learn/lab/${x}.js`)}}
async function topic(id){if(TC.has(id))return TC.get(id);const t=byId[id],s=t.s.id;
  const [x]=await Promise.all([text(`learn/t/${id}.txt`),packs(s)]);const T=parse(x);T.id=id;T.meta=t;TC.set(id,T);return T}
const pal=s=>ART.css(ART.look(s.pal));

/* ---------- окно ---------- */
const ov=h("section","ln");ov.setAttribute("aria-label","Тренажёр");document.body.append(ov);
const stack=[];let stopNow=null;
function draw(fn,style){stopNow?.();stopNow=null;ov.innerHTML="";ov.onkeydown=null;keyFn=null;if(style)ov.style.cssText=style;ov.classList.add("on");const p=h("div","ln-p");ov.append(p);fn(p)}
function push(fn,style){stack.push([fn,style||ov.style.cssText]);draw(...stack[stack.length-1])}
function pop(n=1){while(n--)stack.pop();if(stack.length)draw(...stack[stack.length-1]);else shut()}
function swap(fn){stack[stack.length-1][0]=fn;draw(...stack[stack.length-1])}
function shut(){stack.length=0;stopNow?.();stopNow=null;keyFn=null;ov.classList.remove("on");setTimeout(()=>{if(!stack.length)ov.innerHTML=""},260);const v=document.getElementById("v-learn");if(v.classList.contains("on")){const y=v.scrollTop;hub(v).then(()=>v.scrollTop=y)}window.APP?.closed?.()}
let keyFn=null;addEventListener("keydown",e=>{if(!stack.length)return;const w=ov.querySelector(".ln-sh");if(e.key==="Escape"){e.stopImmediatePropagation();return w?w.click():pop()}if(!w&&keyFn&&!e.metaKey&&!e.ctrlKey&&!e.altKey)keyFn(e)},true);
function head(p,title,sub,close){const t=h("div","ln-top");const b=B("ln-ib",close?I.x:I.back,()=>pop());b.setAttribute("aria-label",close?"Закрыть":"Назад");const c=h("div","ln-tt");c.append(h("b","",title));if(sub)c.append(h("span","",sub));t.append(b,c);p.append(t);return t}
const ring=(m,x)=>`<span class="ln-ring${m>=85?" full":""}" style="--v:${Math.round(m)}">${m>=85?I.ok:x??(m>=1?Math.round(m):"")}</span>`;
const fail=(p,again)=>{const e=H("div","ln-empty","<b>Не загрузилось</b><p>Проверь интернет и попробуй ещё раз.</p>");e.append(B("ln-cta","Повторить",again));p.append(e)};
const wait=p=>{const w=H("div","ln-empty",'<div class="spin" aria-hidden="true"></div>');p.append(w);return w};
/* шторка снизу: термин, решение */
function sheet(node){const w=h("div","ln-sh"),s=h("div","ln-shb");s.setAttribute("role","dialog");s.append(node);w.append(s);w.onclick=e=>{if(e.target===w){w.classList.add("bye");setTimeout(()=>w.remove(),180)}};ov.append(w);return w}
/* термин по нажатию работает в любом месте окна */
ov.addEventListener("click",e=>{const b=e.target.closest(".tm");if(!b)return;e.stopPropagation();const k=b.dataset.tm.toLowerCase();let x;for(const T of TC.values())if(x=T.terms[k])break;const n=h("div","ln-term");n.append(h("h3","",x?.n||b.dataset.tm),H("p","",rich(x?.d||"Определение есть в конспекте темы.")));sheet(n)});

/* ---------- раздел «Тренажёр» ---------- */
const readyT=s=>s.t.filter(t=>t.on),avg=l=>l.length?l.reduce((a,t)=>a+peek(t.id).m,0)/l.length:0;
async function hub(el){
  try{await plan()}catch{el.innerHTML="<h1>Тренажёр</h1>";fail(el,()=>hub(el));return}
  const on=PLAN.filter(s=>readyT(s).length),off=PLAN.filter(s=>!readyT(s).length),due=dueList(),last=L.last&&byId[L.last]?.on?byId[L.last]:null,n=on.reduce((a,s)=>a+readyT(s).length,0);
  el.innerHTML=`<h1>Тренажёр</h1><p class="lede">Выбери предмет и тему. Сначала понятный разбор, потом задачи, пока не станет легко.</p><label class="ln-find">${I.look}<input type="search" placeholder="Найти тему: дроби, приставки, сила" autocomplete="off" enterkeyhint="search"></label><div class="ln-res"></div><div class="ln-body">
  ${last?`<button class="ln-cont" data-t="${last.id}" style="${pal(last.s)}">${MATTER.html(last.s.pal,last.id)}<span><small>Продолжить, ${esc(last.s.n.toLowerCase())}</small><b>${esc(last.n)}</b></span>${ring(peek(last.id).m)}</button>`:""}
  ${due.length||L.miss.length?`<div class="ln-two">${due.length?`<button data-due="1"><b>${due.length} ${plural(due.length,"тема","темы","тем")}</b><span>Пора вспомнить, пока не забылось</span></button>`:""}${L.miss.length?`<button data-miss="1"><b>${L.miss.length} ${plural(L.miss.length,"ошибка","ошибки","ошибок")}</b><span>Решить ещё раз и закрыть</span></button>`:""}</div>`:""}
  <h2>Предметы</h2><div class="tiles">${on.map(s=>{const l=readyT(s),d=l.filter(t=>peek(t.id).m>=85).length;return`<button class="tile" data-s="${s.id}" style="${pal(s)}">${MATTER.html(s.pal,s.id)}<b>${esc(s.n)}</b><span>${d?`Освоено ${d} из ${l.length}`:`${l.length} ${plural(l.length,"тема","темы","тем")}, ${esc(s.cl)}`}</span></button>`}).join("")}</div>
  ${off.length?`<h2>Следующие предметы</h2><p class="lede">Уроков здесь пока нет, но план тем уже составлен, его можно посмотреть.</p><div class="ln-off">${off.map(s=>`<button data-s="${s.id}" style="${pal(s)}"><i></i><b>${esc(s.n)}</b><span>${s.t.length} ${plural(s.t.length,"тема","темы","тем")} в плане</span></button>`).join("")}</div>`:""}</div>`;
  const inp=el.querySelector("input"),res=el.querySelector(".ln-res"),body=el.querySelector(".ln-body");
  inp.oninput=()=>{const q=LC.word(inp.value);body.hidden=q.length>1;if(q.length<2){res.innerHTML="";return}
    const f=Object.values(byId).filter(t=>LC.word(t.n+" "+t.h+" "+t.sec.n+" "+t.s.n).includes(q)).sort((a,b)=>b.on-a.on).slice(0,30);
    res.innerHTML=f.length?f.map(t=>row(t,1)).join(""):`<p class="lede">Такой темы пока нет. Попробуй другое слово.</p>`};
  el.onclick=e=>{const b=e.target.closest("[data-t],[data-s],[data-due],[data-miss]");if(!b)return;FX.tap();const D=b.dataset;
    if(D.t){if(byId[D.t].on)openTopic(D.t)}else if(D.s)push(p=>subject(p,D.s),pal(PLAN.find(s=>s.id===D.s)));else if(D.due)review();else redo()}}
const row=(t,sub)=>{const m=peek(t.id).m;return`<button class="ln-row${t.on?"":" off"}" data-t="${t.id}"${t.on?"":" disabled"}>${t.on?ring(m):`<span class="ln-ring no">${I.lock}</span>`}<span><b>${esc(t.n)}</b><small>${t.on?esc(sub?t.s.n:t.h):`${sub?esc(t.s.n)+", у":"У"}рок готовится`}</small></span>${t.on?I.go:""}</button>`};

/* ---------- предмет ---------- */
function subject(p,sid){
  const s=PLAN.find(x=>x.id===sid),cl=[...new Set(s.t.map(t=>t.c))].sort((a,b)=>a-b),R=readyT(s);head(p,s.n,s.cl);
  const b=h("div","ln-scr");p.append(b);const c0=L.cls[sid]||0;
  const hero=H("div","ln-hero",`${MATTER.html(s.pal,s.id)}<h1>${esc(s.n)}</h1><p>${esc(s.d)}</p>${R.length?`<div class="ln-bar"><i style="width:${avg(R)}%"></i></div><small>${R.filter(t=>peek(t.id).m>=85).length} из ${R.length} ${plural(R.length,"темы","тем","тем")} освоено</small>`:""}`);b.append(hero);
  if(R.length>3){const a=h("div","ln-two");a.append(B("","<b>С чего начать</b><span>8 заданий покажут, какие темы уже знаешь</span>",()=>diag(s)),B("","<b>Всё вперемешку</b><span>10 заданий из разных тем, как на экзамене</span>",()=>mixed(s)));b.append(a)}
  if(cl.length>1){const f=h("div","ln-chips");[0,...cl].forEach(c=>{const x=B("",c?c+" класс":"Все",()=>{L.cls[sid]=c;keep();swap(p=>subject(p,sid))});x.setAttribute("aria-pressed",c0===c);f.append(x)});b.append(f)}
  for(const q of s.sec){const l=q.t.filter(t=>!c0||t.c===c0);if(!l.length)continue;b.append(H("section","ln-sec",`<h2>${esc(q.n)}</h2>${l.map(t=>row(t)).join("")}`))}
  b.onclick=e=>{const x=e.target.closest(".ln-row");if(x&&!x.disabled){FX.tap();openTopic(x.dataset.t)}}}

/* ---------- тема ---------- */
const openTopic=id=>push(p=>topicPage(p,id),pal(byId[id].s));
async function topicPage(p,id){
  const t=byId[id];head(p,t.s.n,`${t.c} класс`);const b=h("div","ln-scr");p.append(b);const w=wait(b);let T;
  try{T=await topic(id)}catch{w.remove();return fail(b,()=>swap(p=>topicPage(p,id)))}if(!b.isConnected)return;w.remove();
  const s=peek(id),n=T.sc.length,done=s.sc>=n;
  b.append(H("div","ln-hero",`${MATTER.html(t.s.pal,id)}<h1>${esc(t.n)}</h1><p>${rich(T.hook||t.h)}</p>${s.m?`<div class="ln-bar"><i style="width:${s.m}%"></i></div><small>${LEVEL(s.m)}${s.n?`, верно ${s.ok} из ${s.n}`:""}</small>`:""}`));
  const act=h("div","ln-acts"),A=(a,b2,fn,main)=>act.append(B(main?"main":"",`<span><b>${a}</b><small>${b2}</small></span>${I.go}`,fn));
  A(s.sc&&!done?"Продолжить урок":done?"Пройти урок ещё раз":"Начать урок",s.sc&&!done?`Экран ${s.sc+1} из ${n}`:`${n} ${plural(n,"экран","экрана","экранов")} с примерами и моделями`,()=>push(p=>lesson(p,T,done?0:s.sc)),!done);
  A("Тренировка","Задания подстраиваются под тебя, есть подсказки",()=>train(T),done);
  if(T.prob.length)A("Задачи с разбором",`${T.prob.length} ${plural(T.prob.length,"задача","задачи","задач")}, решение открывается по шагам`,()=>push(p=>problems(p,T)));
  A("Контрольная","10 заданий без подсказок, итог в конце",()=>exam(T));
  A("Конспект","Все правила, термины и примеры на одном листе",()=>push(p=>notes(p,T)));b.append(act);
  const nd=T.need.map(k=>byId[k.includes("/")?k:t.s.id+"/"+k]).filter(x=>x?.on);
  if(nd.length)b.append(H("section","ln-sec",`<h2>На что опирается</h2><p class="ln-mut">Если что-то непонятно, причина часто здесь.</p>${nd.map(x=>row(x)).join("")}`));
  const i=t.s.t.indexOf(t),nx=t.s.t.slice(i+1).find(x=>x.on);if(nx)b.append(H("section","ln-sec",`<h2>Дальше</h2>${row(nx)}`));
  b.addEventListener("click",e=>{const x=e.target.closest(".ln-row");if(x&&!x.disabled){FX.tap();stack.pop();openTopic(x.dataset.t)}})}

/* ---------- кусочки урока ---------- */
function example(e,all){
  const w=h("div","ln-ex");w.append(h("small","","Пример"),H("p","ln-exq",rich(e.q)));const ol=h("ol","");w.append(ol);let i=0;
  const add=()=>{const s=e.st[i++],li=H("li","",`<div>${rich(s.x)}</div>${s.w?`<p>${rich(s.w)}</p>`:""}`);ol.append(li);if(i>=e.st.length){if(e.a)w.append(H("p","ln-ans",`Ответ: ${rich(e.a)}`));bt?.remove()}else if(bt)bt.textContent=`Следующий шаг, ${i+1} из ${e.st.length}`;return li};
  let bt=null;if(all){while(i<e.st.length)add()}else{bt=B("ln-step",`Показать решение по шагам`,()=>{FX.tap();const li=add();li.scrollIntoView({block:"nearest",behavior:"smooth"})});w.append(bt)}
  return w}
function lab(b){const w=h("figure","ln-lab"),box=h("div","ln-lb");w.append(box);if(b.cap)w.append(H("figcaption","",rich(b.cap)));const f=window.LAB?.[b.n];if(f)try{const s=f(box,b.g);if(s)w._stop=s}catch(e){console.error(b.n,e);w.remove()}return w}
function block(b,o={}){
  if(b.k==="p")return H("p",/^\$[^$]+\$$/.test(b.x)?"ln-f":"",rich(b.x));if(b.k==="code")return H("div","ln-code",LC.code(b.x+(b.x.includes("⏎")?"":"⏎")));if(b.k==="rule")return H("div","ln-rule",rich(b.x));if(b.k==="mis")return H("div","ln-mis",`<b>Частая ошибка</b><p>${rich(b.x)}</p>`);
  if(b.k==="ul")return H("ul","",b.l.map(x=>`<li>${rich(x)}</li>`).join(""));
  if(b.k==="tab")return H("div","ln-tab",`<table>${b.r.map((r,i)=>`<tr>${r.map(c=>i?`<td>${rich(c)}</td>`:`<th>${rich(c)}</th>`).join("")}</tr>`).join("")}</table>`);
  if(b.k==="lab")return lab(b);if(b.k==="ex")return example(b,o.all);
  if(b.k==="ask"){const w=h("div","ln-ask");w.append(h("small","","Проверь себя"));taskUI(w,b.q,{inline:1});return w}
  return h("span")}

/* ---------- урок ---------- */
function lesson(p,T,at){
  L.last=T.id;keep();const top=head(p,T.meta.n,"",1),bar=h("div","ln-seg");T.sc.forEach(()=>bar.append(h("i")));p.append(bar);
  const b=h("div","ln-scr les"),f=h("div","ln-foot");p.append(b,f);let i=at;
  const show=()=>{const S=T.sc[i];b.innerHTML="";b.scrollTop=0;[...bar.children].forEach((x,j)=>x.className=j<i?"d":j===i?"c":"");top.querySelector(".ln-tt").innerHTML=`<b>${esc(T.meta.n)}</b><span>${i+1} из ${T.sc.length}</span>`;
    b.append(h("h1","",S.h));S.b.forEach(x=>b.append(block(x)));f.innerHTML="";
    if(i)f.append(B("ln-ghost","Назад",()=>{FX.tap();i--;show()}));f.append(B("ln-cta",i<T.sc.length-1?"Дальше":"Закрепить задачами",next))};
  const next=()=>{FX.tap();const s=st(T.id);s.sc=Math.max(s.sc,i+1);if(!s.m)s.m=5;keep();if(i<T.sc.length-1){i++;show()}else{stack.pop();train(T,6)}};
  keyFn=e=>{if(e.key==="ArrowRight")next();if(e.key==="ArrowLeft"&&i){i--;show()}};stopNow=()=>b.querySelectorAll(".ln-lab").forEach(x=>x._stop?.());show()}
function problems(p,T){head(p,"Задачи с разбором",T.meta.n);const b=h("div","ln-scr les");p.append(b);b.append(H("p","ln-mut","Попробуй решить на листке, потом открывай шаги и сверяй."));T.prob.forEach((x,i)=>{const e=example(x);e.firstChild.textContent=`Задача ${i+1}`;b.append(e)})}
function notes(p,T){head(p,"Конспект",T.meta.n);const b=h("div","ln-scr les");p.append(b);b.append(h("h1","",T.meta.n));
  const tm=Object.values(T.terms);T.sc.forEach(S=>{const k=S.b.filter(x=>["rule","tab","mis"].includes(x.k));const e=S.b.find(x=>x.k==="ex");if(!k.length&&!e)return;b.append(h("h2","",S.h));k.forEach(x=>b.append(block(x)));if(e)b.append(example(e,1))});
  if(tm.length){b.append(h("h2","","Термины"));b.append(H("dl","ln-dl",tm.map(x=>`<dt>${esc(x.n)}</dt><dd>${rich(x.d)}</dd>`).join("")))}
  if(T.src.length)b.append(H("p","ln-mut","По программе и источникам: "+esc(T.src.join("; "))+"."))}

/* ---------- одно задание на экране ----------
   taskUI(куда, задание, {foot, done(ok,ответ), hint, blind, inline}) */
function taskUI(w,q,o={}){
  const box=h("div","ln-task t-"+q.t);w.append(box);const foot=o.foot||h("div","ln-inl");if(!o.foot)w.append(foot);
  let val=null,over=false,hinted=0,marks=null;const long=plain(q.q).length>90;
  if(q.q)box.append(H("p","ln-q"+(long?" long":""),rich(q.q)));if(q.art&&window.LAB?.[q.art[0]]){const g=h("div","ln-lb");box.append(g);LAB[q.art[0]](g,q.art[1]||{})}
  const hb=h("div","ln-hints");
  const cta=B("ln-cta","Проверить",()=>fin());cta.disabled=true;const setV=(v,ok=true)=>{val=v;cta.disabled=!ok};
  const fin=()=>{if(over||cta.disabled)return;const r=check(q,val);if(r.bad){toast("Введи число");return}over=true;keyFn2=null;marks&&marks(r);box.classList.add("over");
    if(o.blind){o.done(r.ok,val,hinted);return}FX[r.ok?"ok":"bad"]();foot.innerHTML="";const fb=h("div","ln-fb "+(r.ok?"good":"bad"));
    fb.append(H("b","",r.ok?`${I.ok}${of(["Верно","Точно","Правильно","Так и есть"])}`:T==="p"||T==="b"?"Не всё с первого раза":"Пока нет"));
    if(r.note)fb.append(H("p","",rich(r.note)));if(!r.ok&&r.why)fb.append(H("p","",rich(r.why)));
    if(!r.ok){const a=answer(q);if(a)fb.append(H("p","ln-right",`Правильно: ${a}`))}
    if(q.s?.length){const one=q.s.length===1||r.ok&&q.s.length<3;if(one)fb.append(H("p","",q.s.map(rich).join(" ")));else{const d=h("details","");d.open=!r.ok;d.append(h("summary","","Решение по шагам"),H("ol","",q.s.map(x=>`<li>${rich(x)}</li>`).join("")));fb.append(d)}}
    if(q.why&&!r.ok)fb.append(H("ul","",q.why.map((x,i)=>x&&!r.each[gapOf(q,i)]?`<li>${rich(x)}</li>`:"").join("")));
    if(o.inline){foot.append(fb);return}
    fb.append(B("ln-cta","Дальше",()=>{FX.tap();o.done(r.ok,val,hinted)}));foot.append(fb);o.after?.(r.ok)};
  let keyFn2=null;const setKey=f=>{keyFn2=f;if(!o.inline)keyFn=e=>{if(over){if(e.key==="Enter"){e.preventDefault();foot.querySelector(".ln-cta")?.click()}return}if(e.key==="Enter"&&!cta.disabled){e.preventDefault();return fin()}keyFn2?.(e)}};setKey(null);
  const steps=q.s||[],hintN=q.hint?1:Math.max(0,steps.length-1);
  const row=h("div","ln-fr");
  if(o.hint&&hintN){const b=B("ln-ghost",I.bulb+"Подсказка",()=>{FX.tap();const x=q.hint&&!hinted?q.hint:steps[hinted-(q.hint?1:0)];hb.append(H("p","",rich(x)));hinted++;if(hinted>=hintN)b.disabled=true;hb.lastChild.scrollIntoView({block:"nearest",behavior:"smooth"})});row.append(b)}
  const T=q.t;
  if(T==="c"||T==="e"){const idx=T==="e"?q.o.map((_,i)=>i):q.keep?q.o.map((_,i)=>i):shuffle(q.o.map((_,i)=>i)),l=h("div",T==="e"?"ln-lines":"ln-opts"+(q.o.every(x=>plain(x.x).length<13)?" two":""));
    if(T==="e")box.append(H("p","ln-mut","Нажми на строку, где допущена ошибка."));
    const bs=idx.map((i,n)=>{const b=B("ln-opt",rich(q.o[i].x),()=>{if(over)return;val=i;cta.disabled=false;b.classList.add("sel");fin()});b.dataset.i=i;l.append(b);return b});box.append(l);
    marks=r=>bs.forEach(b=>{const x=q.o[b.dataset.i];if(o.blind)return;if(x.ok)b.classList.add("ok");else if(+b.dataset.i===val)b.classList.add("no")});
    setKey(e=>{const n=+e.key;if(n>=1&&n<=bs.length)bs[n-1].click()})}
  if(T==="m"){box.append(H("p","ln-mut","Отметь все верные варианты."));const l=h("div","ln-opts multi"),sel=new Set();const bs=shuffle(q.o.map((_,i)=>i)).map(i=>{const b=B("ln-opt",`<i>${I.ok}</i><span>${rich(q.o[i].x)}</span>`,()=>{if(over)return;FX.tap();sel.has(i)?sel.delete(i):sel.add(i);b.classList.toggle("sel",sel.has(i));setV([...sel],sel.size>0)});b.dataset.i=i;l.append(b);return b});box.append(l);marks=()=>{if(!o.blind)bs.forEach(b=>{const i=+b.dataset.i;if(q.o[i].ok)b.classList.add("ok");else if(sel.has(i))b.classList.add("no")})}}
  if(T==="n"||T==="k"){const F=T==="k"?q.f:[{l:"",u:q.u}],vs=F.map(()=>"");let c=0;const l=h("div","ln-nums");const cells=F.map((f,i)=>{const r=h("div","ln-num"),b=B("ln-in","",()=>{c=i;up()});if(f.l)r.append(H("span","",rich(f.l)));r.append(b);if(T==="n"&&q.u)r.append(H("span","",rich(q.u)));l.append(r);return b});box.append(l);
    const view=s=>{const m=s.match(/^(−?)(?:(\d+) )?(\d+)\/(\d*)$/);return m?tex(`${m[1]}${m[2]?m[2]+" ":""}${m[3]}/{${m[4]||" "}}`):esc(s)};
    const up=()=>{cells.forEach((b,i)=>{b.innerHTML=view(vs[i])||"&nbsp;";b.classList.toggle("cur",i===c&&!over);b.setAttribute("aria-label",(F[i].l?plain(F[i].l)+" ":"")+(vs[i]||"пусто"))});setV(T==="k"?vs.slice():vs[0],vs.every(v=>v&&!isNaN(num(v))))};
    const put=k=>{if(over)return;let v=vs[c];if(k==="<")v=v.slice(0,-1);else if(k==="−")v=v[0]==="−"?v.slice(1):"−"+v;else if(v.replace(/\D/g,"").length>11)return;else if(k===","){if(/[,/]/.test(v.split(" ").pop()))return;v+=v&&/\d$/.test(v)?",":"0,"}else if(k==="/"){if(!/\d$/.test(v)||/\//.test(v))return;v+="/"}else if(k===" "){if(!/^−?\d+$/.test(v))return;v+=" "}else v+=k;vs[c]=v;up()};
    const pad=h("div","ln-pad");["7","8","9","<","4","5","6","−","1","2","3","/","0",","," "].forEach(k=>{const b=B(k===" "?"wide":"",k==="<"?I.del:k===" "?"целая и дробь":k==="/"?"<sup>a</sup>⁄<sub>b</sub>":k==="−"?"±":k,()=>{FX.tap();put(k)});b.setAttribute("aria-label",{"<":"Стереть","−":"Минус","/":"Дробная черта"," ":"Целая часть и дробь"}[k]||k);pad.append(b)});
    if(F.length>1){const nx=B("wide","следующее поле",()=>{c=(c+1)%F.length;up()});pad.lastChild.replaceWith(nx)}
    if(o.inline)box.append(pad);else foot._pad=pad;
    marks=r=>{cells.forEach((b,i)=>{b.classList.remove("cur");if(!o.blind)b.classList.add((r.each?r.each[i]:r.ok)?"ok":"no")});pad.remove()};up();
    setKey(e=>{const k=e.key;if(/^\d$/.test(k)||k==="/"||k===" ")put(k);else if(k===","||k===".")put(",");else if(k==="-")put("−");else if(k==="Backspace")put("<");else if(k==="Tab"&&F.length>1)c=(c+1)%F.length,up();else return;e.preventDefault()})}
  if(T==="w"){const i=h("input","ln-w");i.placeholder="Напиши ответ";i.autocomplete="off";i.autocapitalize="off";i.spellcheck=false;i.setAttribute("autocorrect","off");i.enterKeyHint="done";i.oninput=()=>setV(i.value,!!i.value.trim());if(o.inline)i.onkeydown=e=>{if(e.key==="Enter")fin()};box.append(i);marks=r=>{i.disabled=true;if(!o.blind)i.classList.add(r.ok?"ok":"no")}}
  if(T==="o"){box.append(H("p","ln-mut","Нажимай по порядку, начиная с первого."));const a=h("div","ln-ord"),b=h("div","ln-pool"),v=[],pool=shuffle(q.o.map((_,i)=>i));const up=()=>{a.innerHTML="";b.innerHTML="";v.forEach((i,n)=>a.append(B("ln-oi",`<i>${n+1}</i><span>${rich(q.o[i])}</span>`,()=>{if(over)return;v.splice(n,1);up()})));pool.filter(i=>!v.includes(i)).forEach(i=>b.append(B("ln-opt",rich(q.o[i]),()=>{if(over)return;FX.tap();v.push(i);up()})));setV(v.slice(),v.length===q.o.length)};box.append(a,b);up();marks=r=>{if(!o.blind)[...a.children].forEach((x,i)=>x.classList.add(r.each[i]?"ok":"no"))}}
  if(T==="p"){const n=q.p.length,g=h("div","ln-pairs"),LL=shuffle(q.p.map((_,i)=>i)),RR=shuffle(LL);let s=null,left=n;const v=Array(n).fill(true);const mkB=(i,k)=>{const b=B("ln-opt",rich(q.p[i][k]),()=>{if(b.disabled||over)return;if(!s||s.k===k){s?.b.classList.remove("sel");s={b,i,k};b.classList.add("sel");FX.tap();return}
      const good=s.i===i||q.p[s.i][1]===q.p[i][1]&&k===1||q.p[s.i][0]===q.p[i][0]&&k===0;if(good){for(const x of[b,s.b]){x.classList.remove("sel");x.classList.add("ok");x.disabled=true}left--;FX.tap();s=null;if(!left){setV(v,true);fin()}}else{v[k?s.i:i]=false;for(const x of[b,s.b]){x.classList.add("no");setTimeout(()=>x.classList.remove("no","sel"),420)}s=null;FX.bad?.()}});return b};
    box.append(H("p","ln-mut","Нажми слева, потом подходящее справа."));LL.forEach((i,j)=>g.append(mkB(i,0),mkB(RR[j],1)));box.append(g);cta.hidden=true}
  if(T==="b"){const it=shuffle(q.b.flatMap((b,i)=>b.l.map(x=>({x,i})))),v=[];let c=0;const now=h("div","ln-now"),g=h("div","ln-bk");const up=()=>{now.innerHTML=c<it.length?`<small>${c+1} из ${it.length}</small><b>${rich(it[c].x)}</b>`:""};box.append(now,g);
    const cs=q.b.map((b,i)=>{const e=B("",`<b>${rich(b.n)}</b><div></div>`,()=>{if(over||c>=it.length)return;const x=it[c],ok=x.i===i;v.push(ok);if(o.blind)FX.tap();else FX[ok?"tap":"bad"]();const s=H("span",o.blind?"":ok?"ok":"no",rich(x.x));cs[o.blind?i:x.i].lastChild.append(s);c++;up();if(c===it.length){q._r=it.map(y=>y.x);q.why=q.whyOf?it.map(y=>q.whyOf[y.x]):null;setV(v,true);fin()}});g.append(e);return e});up();cta.hidden=true;setKey(e=>{const n=+e.key;if(n>=1&&n<=cs.length)cs[n-1].click()})}
  if(T==="t"){box.append(H("p","ln-mut",q.tap||"Нажми на нужные слова."));const l=h("p","ln-txt"),sel=new Set();const bs=q.p.map((x,i)=>{if(x.sp){l.append(" ");return null}const b=B("",rich(x.x),()=>{if(over)return;FX.tap();sel.has(i)?sel.delete(i):sel.add(i);b.classList.toggle("sel",sel.has(i));setV([...sel],sel.size>0)});l.append(b);return b});box.append(l);marks=()=>{if(!o.blind)bs.forEach((b,i)=>{if(!b)return;if(q.p[i].ok)b.classList.add("ok");else if(sel.has(i))b.classList.add("no")})}}
  if(T==="g"){const l=h("div","ln-gap"),G=[];q.g.split("\n").forEach(line=>{const p=h("p","");line.split(/(\{[^}]*~[^}]*\})/).forEach(x=>{if(x[0]==="{"){const op=x.slice(1,-1).split("~"),i=G.length,b=B("","",()=>{if(!over){cur=i;up()}});G.push({r:op[0],op:op[0].length<3&&op.length===2&&op.every(y=>/^[а-яё]+$/i.test(y))?op.slice().sort((a,b)=>a.localeCompare(b)):shuffle(op),b,v:null});p.append(b)}else if(x)p.append(H("span","",rich(x)))});l.append(p)});let cur=0;const ch=h("div","ln-ch");box.append(l,ch);
    const lab2=x=>x===""?"ничего":x===" "?"раздельно":x;
    const up=()=>{G.forEach((g,i)=>{g.b.textContent=g.v==null?"…":g.v===""?"∅":g.v;g.b.classList.toggle("cur",i===cur&&!over);g.b.classList.toggle("set",g.v!=null)});ch.innerHTML="";const g=G[cur];g.op.forEach(x=>ch.append(B("ln-opt",esc(lab2(x)),()=>{if(over)return;FX.tap();g.v=x;const n=G.findIndex((y,j)=>j>cur&&y.v==null),n2=n<0?G.findIndex(y=>y.v==null):n;if(n2>=0)cur=n2;up()})));setV(G.map(g=>g.v===g.r),G.every(g=>g.v!=null))};up();q._n=q.g.split("\n").map(x=>(x.match(/\{[^}]*~[^}]*\}/g)||[]).length);
    marks=()=>{ch.remove();G.forEach(g=>{g.b.classList.remove("cur");if(!o.blind){const ok=g.v===g.r;g.b.classList.add(ok?"ok":"no");if(!ok)g.b.innerHTML=`<s>${esc(g.v||"∅")}</s>${esc(g.r||"∅")}`}})};
    setKey(e=>{const n=+e.key;if(n>=1&&n<=ch.children.length)ch.children[n-1].click()})}
  box.append(hb);if(T!=="c"&&T!=="e")row.append(cta);if(foot._pad){foot.append(foot._pad);foot._pad=null}if(row.children.length)foot.append(row);
  return{fin}}
/* к какой проверке относится объяснение i: у пропусков в строке может быть несколько букв */
const gapOf=(q,i)=>q.t!=="g"?i:q._n.slice(0,i).reduce((a,b)=>a+b,0);
function answer(q){const T=q.t;if(T==="n")return rich(`$${q.a[0]}$`)+(q.u?" "+rich(q.u):"");if(T==="c")return rich(q.o.find(o=>o.ok).x);if(T==="w")return esc(q.a[0]);if(T==="k")return q.f.map(f=>`${rich(f.l)} ${rich(`$${f.a[0]}$`)}`).join(", ");
  if(T==="o")return q.o.map((x,i)=>`<br>${i+1}. ${rich(x)}`).join("");if(T==="e"){const x=q.o.find(o=>o.ok);return rich(x.fix||x.x)}return""}
function toast(t){const e=h("div","ln-toast",t);ov.append(e);setTimeout(()=>e.remove(),1800)}

/* ---------- серия заданий ---------- */
/* следующее задание темы нужной сложности: свежее из списка, с новыми числами или из банка слов */
function pick(T,d,recent=[]){const s=st(T.id),used=new Set(s.u);let S=T.tasks.filter(q=>!used.has(q.key)),G=T.gens.filter(g=>!recent.includes(g)&&GEN[g]);if(!G.length)G=T.gens.filter(g=>GEN[g]);
  if(!S.length&&T.tasks.length&&!G.length&&!T.banks.length){s.u=[];S=T.tasks}
  const near=S.filter(q=>q.d===d),w=[];if(near.length||S.length)w.push("s","s");if(G.length)w.push("g","g",G.length>2?"g":"s");if(T.banks.length)w.push("b","b","b");let k=of(w);if(k==="s"&&!S.length)k=G.length?"g":T.banks.length?"b":"s";
  if(k==="g")return make(of(G),d);
  if(k==="b"){const b=of(T.banks),q=fromBank(b,d,g=>used.has(g));for(const x of q.keys)s.u.push(x);if(s.u.length>600)s.u.splice(0,200);
    if(b.w.every(x=>s.u.includes(x.g)))s.u=s.u.filter(x=>!b.w.some(y=>y.g===x));keep();if(b.c){q.t="b";q.b=b.c.map((n,i)=>({n,l:b.w.filter(x=>q.keys.includes(x.g)&&x.i===i).map(x=>x.g)}));q.whyOf=Object.fromEntries(b.w.map(x=>[x.g,x.why&&`**${x.g}**: ${x.why}`]));q.why=null}else q.why=q.why.map((x,i)=>x&&`**${q.keys[i].replace(/\{([^~}]*)~[^}]*\}/g,"$1")}**: ${x}`);return q}
  const q=of(near.length?near:S);s.u.push(q.key);keep();return q}
const want=m=>{const x=Math.random();return m<30?(x<.8?1:2):m<60?(x<.2?1:x<.85?2:3):x<.35?2:3};
/* серия: next(i, ответы) отдаёт [тема, задание], after(итоги) рисует конец */
function run(p,{title,total,next,after,hint=true,blind=false,sub,repeat=true}){
  const top=head(p,title,sub||"",1),bar=H("div","ln-prog","<i></i>"),b=h("div","ln-scr task"),f=h("div","ln-foot");p.append(bar,b,f);
  const R=[],again=[];let i=0;const t0=Date.now();
  const step=()=>{bar.firstChild.style.width=`${i/total*100}%`;if(i>=total)return fin();
    let x=again.length&&again[0].at<=i?again.shift().x:next(i,R)||again.shift()?.x;if(!x)return fin();const[T,q]=x;b.innerHTML="";b.scrollTop=0;f.innerHTML="";top.querySelector(".ln-tt span")?.remove();top.querySelector(".ln-tt").append(h("span","",`${i+1} из ${total}${q.d?["",", простое",", среднее",", трудное"][q.d]:""}`));
    taskUI(b,q,{foot:f,hint,blind,done(ok,v,hinted){R.push({T,q,ok,hinted});score(T.id,ok,q.d,hinted);const k=L.miss.findIndex(m=>m.q.key===q.key);
      if(!ok){if(k<0){const c={...q};delete c.bank;delete c._r;L.miss.unshift({t:T.id,q:c});L.miss.length=Math.min(L.miss.length,120)}if(repeat&&!blind&&!x[2]&&i<total-2)again.push({at:i+3,x:[T,q.gen?make(q.gen,q.d):q,1]})}else if(k>=0)L.miss.splice(k,1);keep();i++;step()}})};
  const fin=()=>{window.sfDay?.("s",Math.min(1800,Math.round((Date.now()-t0)/1000)));keyFn=null;bar.firstChild.style.width="100%";b.innerHTML="";f.innerHTML="";b.classList.remove("task");after(b,f,R)};step()}
function result(b,f,R,{title,text,acts}){
  const ok=R.filter(r=>r.ok).length,pr=R.length?ok/R.length:0;FX[pr>=.6?"win":"lose"]();
  b.append(H("div","ln-fin",`<div class="ln-big" style="--v:${Math.round(pr*100)}"><b>${ok}</b><span>из ${R.length}</span></div><h1>${esc(title(pr))}</h1><p>${text?rich(text(pr)):""}</p>`));
  const m=R.filter(r=>!r.ok);if(m.length){const s=H("section","ln-sec",`<h2>Что разобрать</h2>`);m.forEach(r=>{s.append(B("ln-row",`<span><b>${esc(plain(r.q.q)).slice(0,110)}</b><small>${esc(r.T.meta.n)}</small></span>${I.go}`,()=>{const n=h("div","ln-sol");n.append(H("p","ln-q long",rich(r.q.q)));if(r.q.t==="g")n.append(H("p","",r.q.g.split("\n").map(x=>esc(x).replace(/\{([^~}]*)~[^}]*\}/g,"<b>$1</b>")).join("<br>")));if(r.q.t==="b")n.append(H("p","",r.q.b.map(x=>`<b>${rich(x.n)}:</b> ${x.l.map(rich).join(", ")}`).join("<br>")));if(r.q.t==="p")n.append(H("p","",r.q.p.map(x=>x.map(rich).join(" → ")).join("<br>")));if(r.q.t==="m")n.append(H("p","",r.q.o.filter(x=>x.ok).map(x=>rich(x.x)).join("<br>")));if(r.q.t==="t")n.append(H("p","",r.q.p.map(x=>x.ok?`<b>${esc(x.x)}</b>`:esc(x.x)).join("")));const a=answer(r.q);if(a)n.append(H("p","ln-right",`Ответ: ${a}`));if(r.q.s?.length)n.append(H("ol","",r.q.s.map(x=>`<li>${rich(x)}</li>`).join("")));sheet(n)}))});b.append(s)}
  acts.filter(Boolean).forEach(([t,fn],i)=>f.append(B(i?"ln-ghost":"ln-cta",t,()=>{FX.tap();fn()})))}
/* после серии с ошибками предлагаем тему, на которую опирается эта */
const weak=T=>T.need.map(k=>byId[k.includes("/")?k:T.meta.s.id+"/"+k]).filter(x=>x?.on).sort((a,b)=>peek(a.id).m-peek(b.id).m)[0];
function train(T,n=10){L.last=T.id;const m0=peek(T.id).m,rec=[];
  push(p=>run(p,{title:T.meta.n,total:n,next:()=>{const q=pick(T,want(peek(T.id).m),rec);if(q.gen){rec.push(q.gen);if(rec.length>Math.min(3,T.gens.length-1))rec.shift()}return[T,q]},
    after:(b,f,R)=>{const m=peek(T.id).m,w=weak(T),i=T.meta.s.t.indexOf(T.meta),nx=T.meta.s.t.slice(i+1).find(x=>x.on);
      result(b,f,R,{title:pr=>pr>=.9?"Отлично идёт":pr>=.6?"Хорошая тренировка":"Тема пока сопротивляется",text:pr=>`Уровень темы: **${Math.round(m)} из 100**${m>m0+.5?`, было ${Math.round(m0)}`:""}. ${pr<.6&&w?`Возможно, дело в прошлой теме «${w.n}».`:m>=85?"Можно идти дальше, мы напомним о теме через несколько дней.":m>=60?"Самое время для контрольной.":"Ещё серия, и станет легче."}`,
        acts:[pr(R)<.6&&w?[`Повторить: ${w.n}`,()=>{pop();stack.pop();openTopic(w.id)}]:m>=85&&nx?["Следующая тема",()=>{pop();stack.pop();openTopic(nx.id)}]:["Ещё серия",()=>{stack.pop();train(T)}],["К теме",()=>pop()]]})}}),pal(T.meta.s))}
const pr=R=>R.length?R.filter(r=>r.ok).length/R.length:0;
function exam(T){const D=[1,1,1,2,2,2,2,3,3,3],rec=[];push(p=>run(p,{title:"Контрольная",total:10,hint:false,blind:true,next:i=>{const q=pick(T,D[i],rec);if(q.gen){rec.push(q.gen);if(rec.length>2)rec.shift()}return[T,q]},
  after:(b,f,R)=>{const v=pr(R),s=st(T.id);if(v>=.8){s.m=Math.max(s.m,v>=.9?92:86);if(!s.iv){s.iv=1;s.due=today()+STEPS[1]}}keep();result(b,f,R,{title:v=>v>=.8?"Тема освоена":v>=.6?"Почти освоена":"Рано для контрольной",text:v=>v>=.8?"Через несколько дней предложим короткое повторение, чтобы знание осталось надолго.":"Для зачёта нужно 8 верных из 10. Посмотри разбор ошибок и потренируйся с подсказками.",acts:[v>=.8?["К теме",()=>pop()]:["Тренировка",()=>{stack.pop();train(T)}],v>=.8?null:["К теме",()=>pop()]]})}}),pal(T.meta.s))}
async function many(ids,style,fn){push(async p=>{const w=wait(p);try{const Ts=await Promise.all(ids.map(topic));w.remove();fn(p,Ts)}catch(e){console.error(e);w.remove();head(p,"Тренажёр","",1);fail(p,()=>{stack.pop();many(ids,style,fn)})}},style)}
function review(){const ids=dueList().slice(0,5);many(ids,pal(byId[ids[0]].s),(p,Ts)=>{const q=shuffle(Ts.flatMap(T=>[T,T,T]));run(p,{title:"Повторение",repeat:false,total:q.length,next:i=>q[i]&&[q[i],pick(q[i],want(peek(q[i].id).m))],after:(b,f,R)=>{for(const T of Ts){const r=R.filter(x=>x.T===T);if(r.length)spaced(T.id,pr(r)>=.6)}result(b,f,R,{title:v=>v>=.8?"Помнишь отлично":"Освежили память",text:()=>"Темы, которые помнишь, вернутся позже. Те, что подзабылись, завтра.",acts:[["Готово",()=>pop()]]})}})})}
function redo(){const l=L.miss.filter(m=>byId[m.t]?.on).slice(0,10);if(!l.length){L.miss=[];keep();return}many([...new Set(l.map(m=>m.t))],pal(byId[l[0].t].s),(p,Ts)=>run(p,{title:"Мои ошибки",repeat:false,total:l.length,next:i=>l[i]&&[Ts.find(T=>T.id===l[i].t),l[i].q],after:(b,f,R)=>result(b,f,R,{title:v=>v===1?"Все ошибки закрыты":"Часть ошибок закрыта",text:()=>"Верно решённые задания ушли из списка.",acts:[["Готово",()=>pop()]]})}))}
function mixed(s){const c=L.cls[s.id],A=readyT(s).filter(t=>!c||t.c===c),l=shuffle(A).slice(0,10);many(l.map(t=>t.id),pal(s),(p,Ts)=>run(p,{title:"Всё вперемешку",total:10,next:i=>{const T=Ts[i%Ts.length];return[T,pick(T,Math.max(1,want(peek(T.id).m)))]},after:(b,f,R)=>result(b,f,R,{title:v=>v>=.8?"Уверенно по всему предмету":"Теперь видно, что подтянуть",text:()=>"",acts:[["Ещё раз",()=>{stack.pop();mixed(s)}],["К предмету",()=>pop()]]})}))}
/* «С чего начать»: идём по темам по порядку, шагаем шире, пока всё верно */
function diag(s){const c=L.cls[s.id],A=readyT(s).filter(t=>!c||t.c===c),k=Math.min(8,A.length),l=Array.from({length:k},(_,i)=>A[Math.floor(i*A.length/k)]);
  many(l.map(t=>t.id),pal(s),(p,Ts)=>run(p,{title:"С чего начать",total:k,hint:false,blind:true,next:i=>[Ts[i],pick(Ts[i],2)],after:(b,f,R)=>{for(const r of R)if(r.ok){const x=st(r.T.id);x.m=Math.max(x.m,40)}keep();const bad=R.filter(r=>!r.ok)[0],to=bad?.T||null;
    result(b,f,R,{title:()=>to?"Начни отсюда":"База крепкая",text:()=>to?`Первая тема, где вышла ошибка: **${to.meta.n}**. С неё и стоит начать.`:"Во всех проверенных темах всё верно. Бери трудные задания или контрольные.",acts:[to?["Открыть тему",()=>{stack.pop();openTopic(to.id)}]:["К предмету",()=>pop()],to?["К предмету",()=>pop()]:null]})}}))}

window.LEARN={hub,open:async id=>{await plan();if(byId[id]?.on)openTopic(id)},subject:async id=>{await plan();push(p=>subject(p,id),pal(PLAN.find(s=>s.id===id)))},taskUI,L};
})();
