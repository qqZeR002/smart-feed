/* Мини-игры на экране: карточка в ленте, квиз внутри карточки, полноэкранное окно со своими цветами, правила, итог и раздел «Игры». */
(function(){
"use strict";
const {h,btn,G,FX}=PLAY;
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const svg=(d,f)=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={x:svg('<path d="M6 6l12 12M18 6L6 18"/>'),q:svg('<path d="M9.2 9.2a2.9 2.9 0 1 1 4.3 2.6c-1 .6-1.5 1.1-1.5 2.2"/><path d="M12 17.6v.1"/><circle cx="12" cy="12" r="9.2"/>'),new:svg('<path d="M20 11a8 8 0 1 0-2.3 6.2M20 5v6h-6"/>'),on:svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),off:svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>'),ok:svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>')};
const ic=(n,label,fn)=>{const b=btn("g-i","",fn);b.innerHTML=IC[n];b.setAttribute("aria-label",label);return b};
const mmss=s=>s<3600?`${s/60|0}:${String(s%60).padStart(2,"0")}`:`${s/3600|0} ч ${(s%3600)/60|0} мин`;
const today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};

/* ---------- задание дня: одна доска, одна словесная или настольная игра и один квиз, у всех одинаковые ---------- */
const A1=["queens","tango","zip","arrows","patches","sudoku","nono","mines","pipes","futo","code"],A2=["cross","five","links","fill","cipher","mate","assoc","detect","scan","anagram"],A3=["fact","caps","price","flags","hist","sci","shape","height","riddle","tf","year","mass"];
const daily=()=>{const d=Math.floor(Date.now()/864e5-new Date().getTimezoneOffset()/1440),has=a=>a.filter(x=>PLAY.get(x));return[A1,A2,A3].map((a,i)=>{const l=has(a);return l[(d*[5,7,5][i]+i)%l.length]})};
const dayS=()=>{const t=today(),S=PLAY.S;if(!S.dy||S.dy.d!==t)S.dy={d:t,x:[],s:S.dy?.s||0,l:S.dy?.l||0};return S.dy};
const mark=id=>{const D=dayS();if(!daily().includes(id)||D.x.includes(id))return 0;D.x.push(id);if(D.x.length===3){const y=new Date();y.setDate(y.getDate()-1);const k=y.getFullYear()*1e4+(y.getMonth()+1)*100+y.getDate();D.s=D.l===k?D.s+1:1;D.l=D.d}PLAY.store();return D.x.length};

/* ---------- запуск и итог ---------- */
/* короткое имя для карточек и шапки */
PLAY.short=g=>({chess:'Шахматы',checkers:'Шашки',assoc:'Пасьянс',mate:'Шахматные задачи'})[g.id]||g.n;
function start(g,box,{again,back,other}){
  let stop=null,dead=false;box.innerHTML="";PLAY.rest(g.id);let t0=Date.now(),sp=0;const vis=()=>{if(document.hidden)sp+=Date.now()-t0;else t0=Date.now()};document.addEventListener("visibilitychange",vis);
  const off=()=>document.removeEventListener("visibilitychange",vis);
  const ctx={lv:PLAY.level(g.id),saved:PLAY.saved(g.id),save:v=>PLAY.save(g.id,v)};
  const end=(title,v,o={})=>{if(dead)return;dead=true;off();stop&&stop();if(title==null)return again(PLAY.get("math"));
    const sec=Math.round((sp+Date.now()-t0)/1000),p=o.p??(o.win?1:o.win===false?0:.5),win=o.win??p>=.5,w0=PLAY.st(g.id).w,ch=PLAY.done(g.id,p),w1=PLAY.st(g.id).w,lv=PLAY.level(g.id),mx=lv===PLAY.top(g.id),rec=window.gameBest&&v!=null?gameBest(g.id,v):{};
    if(window.sfDay){sfDay("g");sfDay("g_"+g.id);sfDay("s",Math.min(1200,sec))}const dn=win?mark(g.id):0;FX[win?"win":"lose"]();
    box.innerHTML="";const r=h("div","g-res"+(win?" win":""));
    const art=h("div","r-art");const fs=ART.forms("",g.n);art.innerHTML=ART.html(win?PLAY.trophy(g.id):"waves",g.id+PLAY.st(g.id).n);r.append(art);
    r.append(h("h2","g-big",title));if(o.text)r.append(h("p","r-t",o.text));
    const S=h("div","r-st");const cell=(a,b)=>{const e=h("div");e.append(h("b","",a),h("span","",b));S.append(e)};cell(mmss(sec),"время");if(o.best>2)cell(o.best,"верных подряд");if(rec.b!=null)cell(rec.rec?"Новый":Math.abs(rec.b),rec.rec?"рекорд":"рекорд");cell(PLAY.st(g.id).n,"сыграно всего");r.append(S);
    const L=h("div","r-lv"),bar=h("div","r-bar"),fi=h("i");bar.append(fi);L.append(h("b","",ch>0?`Уровень ${lv}, новый!`:`Уровень ${lv}`),h("span","",mx?"Высший в этой игре":ch>0?"Задания станут труднее":ch<0?"Следующее задание будет легче":w1>w0?"Ты ближе к следующему":"Держимся на этом уровне"),bar);if(!g.flat)r.append(L);
    const f=mx?1:Math.max(.04,w1%1);fi.style.setProperty("--f",ch>0?0:Math.max(.04,w0%1));requestAnimationFrame(()=>requestAnimationFrame(()=>fi.style.setProperty("--f",f)));
    if(dn)r.append(h("p","r-day",dn===3?"Все три задания дня выполнены!":`Задание дня: ${dn} из 3`));
    if(o.miss?.length){const d=h("details","g-miss");d.open=o.miss.length<3;d.append(h("summary","",`Разобрать ошибки (${o.miss.length})`));o.miss.slice(0,6).forEach(([q,a])=>{const e=h("p","");e.append(h("span","",q+" "),h("strong","",a));d.append(e)});r.append(d)}
    const how=h("div","g-how");how.append(h("span","","Сложность"));[["Легко",1],["Как надо",0],["Сложно",-1]].forEach(([t,d])=>how.append(btn("g-hb",t,()=>{if(d)PLAY.move(g.id,d);how.innerHTML="";how.append(h("span","",d>0?"Понял, дальше будет сложнее.":d<0?"Понял, дальше будет легче.":"Отлично, так и продолжим."))})));if(!g.flat)r.append(how);
    const act=h("div","r-act");PLAY.teaser?.(r);act.append(btn("q-next"+(r.querySelector(".tz")?" ghost":""),g.t==="quiz"?"Ещё раунд":"Следующее",()=>again(g)));if(other)act.append(btn("q-next ghost","Другая игра",other));r.append(act);box.append(r);if(box.parentElement)box.parentElement.scrollTop=0;requestAnimationFrame(()=>ART.focus(r))};
  stop=g.run(box,end,ctx)||null;return()=>{if(!dead)off();dead=true;stop&&stop()}}

/* ---------- игра прямо в карточке ---------- */
const live=new Map();
PLAY.mount=function(card){const box=card.querySelector(".qz");if(!box||live.has(card))return;let id=card.dataset.g;const go=g=>{live.get(card)?.();if(g.id!==id){id=g.id;card.querySelector(".qn").textContent=g.n}live.set(card,start(g,box,{again:go}))};go(PLAY.get(id))};
PLAY.sweep=()=>{for(const [c,s] of live)if(!c.isConnected){s();live.delete(c)}};
PLAY.cardHTML=function(it,pal,esc){const g=PLAY.get(it.game);if(!g)return"";const st=PLAY.S.k[g.id],sv=PLAY.saved(g.id),lv=PLAY.level(g.id);
  if(g.inline)return`<article class="card story qcard${g.breath?" breath":""}" data-id="${esc(it.id)}" data-g="${esc(g.id)}" style="${pal}">${g.breath&&window.MATTER?MATTER.html({second:"ripple",hue:"wave",eyeb:"maze",calm:"fluid",kaleido:"nerve"}[g.id],it.id):""}<div class="qtop"><b class="qn">${esc(g.n)}</b><span>${g.breath?"Передышка":`Уровень ${lv}`}</span></div>${it.note?`<p class="br-note">${esc(it.note)}</p>`:""}<div class="qz"></div></article>`;
  return`<article class="card story gamecard" data-id="${esc(it.id)}" data-g="${esc(g.id)}" style="${pal}"><div class="art">${PLAY.cover(g.id)}</div><div class="txt"><div class="head"><div class="meta"><b>Игра</b><span>Уровень ${lv}</span>${st?.n?`<span>сыграно ${st.n}</span>`:""}</div><h2>${esc(PLAY.short(g))}</h2><p>${esc(g.d)}</p></div><div class="bar"><button class="act more" data-a="game">${sv?"Продолжить":"Играть"}</button></div></div></article>`};

/* после игры человека ждёт лента: показываем, какая мысль следующая, и возвращаем к ней одним нажатием */
let shut=null;
PLAY.teaser=box=>{const t=window.APP?.tease?.();if(!t)return;const b=btn("tz","",()=>{shut&&shut();APP.advance()});b.style.cssText=t.css;b.append(h("small","","Дальше в ленте"),h("b","",t.hook));box.append(b)};

/* ---------- раздел «Игры» ---------- */
const SEC=[["Головоломки","Доска, правила и ничего лишнего",["sling","turn","slice","blocks","queens","zip","tango","arrows","patches","sudoku","mines","nono","pipes","water","futo","code","stroke","fifteen","match","lights"]],
 ["Слова",null,["cross","scan","five","links","fill","cipher","anagram"]],
 ["Настольные",null,["chess","checkers","mahjong","assoc","sea","four","reversi","mate"]],
 ["Азарт и реакция","Партия на одну-две минуты",["planets","2048","snake","memory","simon","schulte","stroop","react","change"]],
 ["Внимание и расследования",null,["detect","diff"]]];
const tile=(g,x="")=>`<button class="gt" data-g="${g.id}" style="${PLAY.pal(g.id)}"><i class="gt-a">${PLAY.cover(g.id)}</i><b>${PLAY.short(g)}</b><small>${x||(PLAY.saved(g.id)&&!g.inline?"Продолжить":"Уровень "+PLAY.level(g.id))}</small></button>`;
let see;
PLAY.hub=(el,o)=>{PLAY.redraw=()=>{const y=el.scrollTop;PLAY.hub(el,o);el.scrollTop=y};const D=dayS(),dl=daily(),used=new Set();
  const sv=G.filter(g=>!g.inline&&PLAY.saved(g.id)),row=l=>`<div class="gr">${l.map(g=>tile(g)).join("")}</div>`;
  const br=G.filter(g=>g.breath),secs=SEC.map(([n,s,ids])=>{const l=ids.map(PLAY.get).filter(Boolean);l.forEach(g=>used.add(g.id));return[n,s,l]}),vs=G.filter(g=>g.vs),qz=G.filter(g=>g.t==="quiz"&&!g.vs&&!g.topic),rest=G.filter(g=>!g.inline&&!g.topic&&!used.has(g.id));if(rest.length)secs[4][2].push(...rest);
  const tp=[...new Set(G.filter(g=>g.topic&&o.topics[g.topic]).map(g=>g.topic))];
  el.innerHTML=`<h1>Игры</h1><section class="dayc"><div class="dc-h"><h2>Задание дня</h2><span>${D.x.length===3?"Готово, новое завтра":`${D.x.length} из 3`}${D.s>1?`, дней подряд: ${D.s}`:""}</span></div><div class="dc-r">${dl.map((id,i)=>{const g=PLAY.get(id),d=D.x.includes(id);return`<button class="gt${d?" done":""}" data-g="${id}" style="${PLAY.pal(id)}"><i class="gt-a">${PLAY.cover(id)}${d?`<u>${IC.ok}</u>`:""}</i><b>${PLAY.short(g)}</b><small>${["Логика","Слова и доски","Квиз"][i]}</small></button>`}).join("")}</div></section>
  <h2>Передышка на полминуты</h2><div class="gr">${br.map(g=>tile(g,{second:"Время",hue:"Цвет",eyeb:"Глаз",calm:"Дыхание",kaleido:"Рисунок"}[g.id])).join("")}</div>${sv.length?`<h2>Продолжить</h2>${row(sv)}`:""}${secs.map(([n,s,l],i)=>`<h2>${n}</h2>${row(l)}${i===2?`<h2>Вдвоём на одном телефоне</h2><div class="gr">${G.filter(g=>g.duo).map(g=>tile({...g,n:g.n.replace(" вдвоём","")},(S=>S&&S[0]+S[1]?`Счёт ${S[0]} : ${S[1]}`:"С другом рядом")(PLAY.S.duo?.[g.like]))).join("")}</div>`:""}`).join("")}
  <h2>Что больше, дороже, раньше</h2>${row(vs)}<h2>Квизы</h2>${row(qz)}${PLAY.S.miss?.length?`<button class="q-next ghost hub-all" data-g="redo">Разобрать ошибки: ${PLAY.S.miss.length}</button>`:""}
  ${tp.length?`<h2>Квизы по одной теме</h2><p class="lede">Внутри вопросы, термины, задачи и кроссворд только об этом.</p><div class="tpg">${tp.map(k=>`<button data-t="${k}" style="${ART.css(o.palOf(k,0))}">${o.esc(o.topics[k].n)}</button>`).join("")}</div>`:""}
  <button class="q-next hub-all" data-all="1">Листать игры подряд</button>`;
  see?.disconnect();see=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){see.unobserve(x.target);ART.draw(x.target,2.2,1)}}),{root:el,rootMargin:'200px'});el.querySelectorAll('canvas.live').forEach(c=>see.observe(c));
  el.onclick=e=>{const b=e.target.closest("[data-g],[data-t],[data-all]");if(!b)return;FX.tap();if(b.dataset.all)return o.feed();
    if(b.dataset.t){const k=b.dataset.t,L=PLAY.byTopic(k),st=b.getAttribute("style"),s=h("div","");s.append(h("h2","",o.topics[k].n));L.forEach(g=>{const x=btn("sh-row","",()=>{c();openGame(g.id,st)});x.append(h("b","",g.t==="quiz"?(g.id[0]==="q"?"Квиз":g.id[0]==="w"?"Термины":g.n):"Кроссворд"),h("span","",g.d),h("em","","Уровень "+PLAY.level(g.id)));s.append(x)});const c=sheet(document.body,s,st);return}
    openGame(b.dataset.g)}};

/* ---------- шторка снизу ---------- */
function sheet(host,node,style){const w=h("div","sh-w"),s=h("div","sh");if(style)w.style.cssText=style;s.setAttribute("role","dialog");s.append(h("i","sh-g"),node);w.append(s);host.append(w);
  const esc=e=>{if(!w.isConnected)return removeEventListener("keydown",esc,true);if(e.key==="Escape"&&w===[...document.querySelectorAll(".sh-w")].pop()){e.stopImmediatePropagation();close()}},close=()=>{removeEventListener("keydown",esc,true);w.classList.add("bye");setTimeout(()=>w.remove(),220)};addEventListener("keydown",esc,true);w.addEventListener("click",e=>{if(e.target===w)close()});
  let y0=null;s.addEventListener("touchstart",e=>{y0=s.scrollTop<=0?e.touches[0].clientY:null},{passive:true});s.addEventListener("touchmove",e=>{if(y0==null)return;const d=e.touches[0].clientY-y0;if(d>0)s.style.transform=`translateY(${d}px)`},{passive:true});s.addEventListener("touchend",e=>{if(y0==null)return;const d=e.changedTouches[0].clientY-y0;s.style.transform="";if(d>90)close()});return close}
PLAY.sheet=sheet;

/* ---------- полноэкранное окно ---------- */
let stopGame=null;
window.openGame=function(id,style){
  const ov=document.getElementById("game");let g=PLAY.get(id);if(!g)return;let tm;
  const key=e=>{if(e.key==="Escape"){const w=ov.querySelector(".sh-w");w?w.click():close()}};
  const close=()=>{shut=null;clearInterval(tm);removeEventListener("keydown",key);stopGame&&stopGame();stopGame=null;ov.classList.remove("on");setTimeout(()=>{if(!ov.classList.contains("on"))ov.innerHTML=""},260);document.querySelectorAll(`.gamecard[data-g="${g.id}"] .act.more`).forEach(b=>b.textContent=PLAY.saved(g.id)?"Продолжить":"Играть");
    const hub=document.getElementById("v-games");if(hub?.classList.contains("on")&&PLAY.redraw)PLAY.redraw();window.APP?.closed?.()};
  const rules=first=>{const n=h("div","rul");const c=h("div","rul-a");c.innerHTML=PLAY.cover(g.id);n.append(c,h("h2","",g.n));(g.how||g.d).split(/(?<=[.!?])\s+(?=[А-ЯA-Z«0-9])/).forEach(t=>n.append(h("p","",t)));let cl;n.append(btn("q-next",first?"Начать":"Понятно",()=>{FX.tap();cl()}));cl=sheet(ov,n);requestAnimationFrame(()=>ART.focus(n))};
  const open=x=>{g=x;stopGame&&stopGame();clearInterval(tm);ov.innerHTML="";ov.style.cssText=g.topic&&style?style:PLAY.pal(g.id);ov.dataset.g=g.like||g.id;ov.className="gameov on"+(g.inline?" quiz":"");
    const top=h("div","g-top"),t=h("div","g-title"),sub=h("span","",g.duo?"На одном телефоне":g.flat?"":`Уровень ${PLAY.level(g.id)}`),clk=h("em","","0:00");sub.append(clk);t.append(h("b","",PLAY.short(g)),sub);
    top.append(ic("x","Закрыть",close),t);const sn=ic(LS("sf.fx",true)?"on":"off","Звук игр",()=>{const v=!LS("sf.fx",true);localStorage.setItem("sf.fx",v);sn.innerHTML=IC[v?"on":"off"];if(v)FX.ok()});
    if(!g.inline&&!g.duo&&!["chess","checkers"].includes(g.id))top.append(ic("new","Другое поле",()=>{const n=h("div","rul");let cl;n.append(h("h2","","Взять другое поле?"),h("p","","Это поле больше не появится, а следующее будет чуть легче."),btn("q-next","Взять другое",()=>{cl();PLAY.done(g.id,0);open(g)}),btn("q-next ghost","Остаться",()=>cl()));cl=sheet(ov,n)}));
    if(!g.inline)top.append(ic("q","Как играть",()=>rules()));top.append(sn);
    const box=h("div","g-box");ov.append(top,box);ov.scrollTop=0;let s=0;tm=setInterval(()=>{if(!document.hidden&&!ov.querySelector(".g-res"))clk.textContent=mmss(++s)},1000);
    stopGame=start(g,box,{again:open,back:close,other:()=>{const nx=PLAY.seq();let y;do y=nx();while(y.inline||y.id===g.id);PLAY.shown(y.id);open(y)}});if(!g.inline&&!PLAY.S.k[g.id]?.n&&!PLAY.S.k[g.id]?.ru){PLAY.st(g.id).ru=1;PLAY.store();rules(1)}};
  addEventListener("keydown",key);shut=close;open(g)};
/* мягкий щелчок на любое нажатие в игре */
document.addEventListener("pointerdown",e=>{const b=e.target.closest?.(".gameov button,.qcard button");if(b&&!b.disabled&&!b.closest("[data-hush]"))FX.tap()},{passive:true});
})();
