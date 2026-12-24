/* Поверх обычной ленты: статьи экранами, «Угадай, потом узнай», «Помнишь?», коллекция находок и движение.
   Анимация из библиотеки Motion (vendor/motion.js). Данные и действия приходят из app.js через window.APP, всё личное хранится на устройстве. */
(function(){
"use strict";
const A=window.APP,{esc,LS,TOPICS,ICON,toast}=A,{h,btn,plural,shuffle,FX}=PLAY,M=window.Motion;
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches||!M;
const go=(el,k,o)=>calm?null:M.animate(el,k,o),SPR={type:"spring",stiffness:210,damping:26},feed=document.getElementById("feed");
const nf=v=>Number(v).toLocaleString("ru-RU",{maximumFractionDigits:1});

/* ================= ДВИЖЕНИЕ: строки заголовка поднимаются, когда карточка встала на место ================= */
const words=t=>t.split(/(\s+)/).map(w=>/^\s*$/.test(w)?" ":`<span class="w"><span>${esc(w)}</span></span>`).join("");
/* в хуке одно число: оно становится главным на карточке */
const NUM=/(?:^|\s)((?:[$+])?\d+(?:[\s\u00a0]\d{3})*(?:[.,]\d+)?%?)(?=[\s,.?!]|$)/g;
A.hookHTML=t=>{const m=[...t.matchAll(NUM)],n=m.length===1&&m[0][1];if(!n||n.length>7||n.length<2||/\d\s*[×=+]/.test(t))return{html:words(t),num:0};
  const i=m[0].index+m[0][0].indexOf(n),a=t.slice(0,i).trim(),b=t.slice(i+n.length).trim();
  /* знак препинания сразу после числа остаётся при нём */
  if(/^[.,?!]/.test(b))return{html:words(t),num:0};
  return{html:`${a?words(a)+" ":""}<span class="num" style="--n:${n.length}"><span class="w"><span>${esc(n)}</span></span></span>${b?" "+words(b):""}`,num:1}};
A.wordsHTML=words;
const parts=c=>c.querySelectorAll(".hk2 .w>span");
A.prep=c=>{if(calm||c.dataset.in||!c.classList.contains("story"))return;parts(c).forEach(e=>e.style.transform="translateY(112%)")};
A.enter=c=>{if(c.dataset.in)return;c.dataset.in=1;if(calm)return;const W=[...parts(c)];if(!W.length)return;
  /* слова одной строки идут вместе, строки одна за другой */
  let top=null,ln=-1;W.forEach(e=>{const y=e.parentElement.offsetTop;if(top===null||Math.abs(y-top)>6){ln++;top=y}go(e,{y:["112%","0%"]},{type:"spring",stiffness:190,damping:24,delay:ln*.07})});
  const sub=c.querySelector(".head h2");if(sub)go(sub,{opacity:[0,.8],y:[14,0]},{duration:.5,delay:.16+ln*.07})};

/* ================= УГАДАЙ, ПОТОМ УЗНАЙ ================= */
let GU={};const guessed=()=>LS.get("sf.gd",{});
A.guessReady=fetch("know/guess.json").then(r=>r.ok?r.json():{}).then(j=>{GU=j}).catch(()=>{});
A.guess=id=>GU[id]&&!guessed()[id]?GU[id]:null;
/* насколько близко: 0 в точку, 1 на другом конце шкалы */
const wide=g=>g.r[0]>0&&g.r[1]/g.r[0]>=50;
const pos=(g,v)=>wide(g)?Math.log(v/g.r[0])/Math.log(g.r[1]/g.r[0]):(v-g.r[0])/(g.r[1]-g.r[0]);
const nice=(g,v)=>{const s=g.r[1]-g.r[0];if(wide(g)||s>1000){const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.max(1,v)))-1));return v<10&&g.r[0]<1?Math.round(v*10)/10:Math.round(v/p)*p}return s<=60&&!Number.isInteger(g.n)?Math.round(v*2)/2:Math.round(v)};
const at=(g,p)=>nice(g,wide(g)?g.r[0]*Math.pow(g.r[1]/g.r[0],p):g.r[0]+p*(g.r[1]-g.r[0]));
/* рисует вопрос в box и один раз зовёт done(верно) */
function ask(g,box,done){box.innerHTML="";
  if(g.o){const L=h("div","gs-o"),O=shuffle(g.o);O.forEach(o=>{const b=btn("gs-b",o,()=>{if(L.dataset.x)return;L.dataset.x=1;const ok=o===g.o[0];[...L.children].forEach(x=>{const r=x.textContent===g.o[0];x.classList.add(r?"ok":x===b?"bad":"no")});FX[ok?"ok":"bad"]();done(ok,0,null)});L.append(b)});box.append(L);return}
  const v0=h("div","gs-v"),num=h("b"),un=h("span","",g.u),w=h("div","gs-r"),r=h("input");v0.append(num,un);r.type="range";r.min=0;r.max=1000;r.step=1;r.setAttribute("aria-label",g.q);
  /* ползунок стоит там, где нет подсказки: чуть в стороне от ответа */
  const p0=pos(g,g.n);r.value=p0>.5?260:740;const val=()=>at(g,r.value/1000),show=()=>{num.textContent=nf(val());r.style.setProperty("--v",r.value/10+"%")};let last="";
  r.oninput=()=>{show();if(num.textContent!==last){last=num.textContent;FX.pick&&Math.random()<.35&&FX.slide()}};show();
  const ends=h("div","gs-e");ends.append(h("span","",nf(g.r[0])),h("span","",nf(g.r[1])));w.append(r,ends);
  const ok=btn("act more gs-go","Проверить",()=>{const v=val(),d=Math.abs(r.value/1000-p0),fine=d<.09||v===g.n;r.disabled=true;ok.remove();const mk=h("i","gs-t");mk.style.left=`calc(${p0*100}% + ${(0.5-p0)*28}px)`;w.append(mk);v0.classList.add("end");
    const from=v,set=x=>num.textContent=nf(x);calm?set(g.n):M.animate(from,g.n,{duration:.9,ease:[.2,.8,.2,1],onUpdate:x=>set(Number.isInteger(g.n)?Math.round(x):Math.round(x*10)/10),onComplete:()=>set(g.n)});FX[fine?"ok":"place"]();done(fine,d,v)});
  box.append(v0,w,ok)}
const verdict=(ok,d,v,g)=>g.o?(ok?"Верно":"А вот и нет"):v===g.n||d<.02?"В точку!":ok?`Очень близко, твой ответ ${nf(v)}`:d<.22?`Недалеко, твой ответ ${nf(v)}`:`Ого, твой ответ ${nf(v)}`;
const score=ok=>{const s=LS.get("sf.gs",{n:0,ok:0});s.n++;if(ok)s.ok++;LS.set("sf.gs",s);return s};
A.hydrate=()=>feed.querySelectorAll(".gs:not([data-r])").forEach(box=>{box.dataset.r=1;const id=box.dataset.gs,mem=box.dataset.mem!=null,g=GU[id],card=box.closest(".card");if(!g)return;
  ask(g,box,(ok,d,v)=>{const f=h("div","gs-f"),s=mem?0:score(ok);f.append(h("b","",verdict(ok,d,v,g)),h("p","",g.x));
    ART.burst(card.querySelector("canvas.live"));card.classList.add("told");
    if(mem){again(id,ok);if(!ok)f.append(btn("act more","Перечитать",()=>{const it=A.item(id);if(it){A.putNext(it);A.advance()}}));else f.append(h("small","","Запомнил. Спрошу ещё раз, но позже."))}
    else{const D=guessed();D[id]=ok?1:2;LS.set("sf.gd",D);A.day("q");const r=h("div","gs-w"),m=btn("act more",ok?"Почему так":"Узнать почему",()=>{const it=A.item(id);it&&A.open(it,card)});r.append(m);if(s.n>2)r.append(h("small","",`Угадано ${s.ok} из ${s.n}`));f.append(r);const bm=card.querySelector(".bar .act.more");if(bm)bm.remove()}
    box.append(f);if(!calm)go(f,{opacity:[0,1],y:[18,0]},{...SPR,delay:.12})})});

/* ================= ПОМНИШЬ? Вопрос по прочитанному через 1, 3, 10 и 30 дней ================= */
const GAP=[1,3,10,30],DAY=864e5;
const again=(id,ok)=>{const m=LS.get("sf.mem",{}),x=m[id];if(!x)return;x.b=ok?x.b+1:0;if(x.b>=GAP.length)delete m[id];else x.t=Date.now()+GAP[x.b]*DAY-36e5*3;LS.set("sf.mem",m)};
A.recalls=()=>{const m=LS.get("sf.mem",{}),n=Date.now();return Object.keys(m).filter(id=>GU[id]&&m[id].t<=n).sort((a,b)=>m[a].t-m[b].t).slice(0,2).map(id=>({id:"rc-"+id,kind:"recall",src:id,topic:A.item(id)?.topic||id.split("-")[1],title:GU[id].q,r:m[id].r}))};
A.recallHTML=(it,css)=>{const d=Math.max(1,Math.round((Date.now()-(it.r||Date.now()))/DAY)),src=A.item(it.src);return `<article class="card story bet mem" data-id="${esc(it.id)}" style="${css}">${MATTER.html(it.topic,it.id)}<div class="art">${src?ART.html(A.formOf(src),src.id):ART.html("brain",it.id)}</div>
  <div class="txt"><div class="head"><div class="meta"><b>Помнишь?</b><span>${d===1?"прочитано вчера":`прочитано ${d} ${plural(d,"день","дня","дней")} назад`}</span></div><p class="hk2">${words(it.title)}</p></div><div class="gs" data-gs="${esc(it.src)}" data-mem></div></div></article>`};

/* ================= НАХОДКИ: дочитал статью, её фигура твоя ================= */
const NAME={brain:"Мозг",helix:"Спираль ДНК",net:"Нейросеть",planet:"Планета",galaxy:"Галактика",waves:"Волны",lattice:"Кристалл",knot:"Узел",terrain:"Горы",city:"Город",ridges:"Хребты данных",heart:"Сердце",pages:"Книга",column:"Колонна",tree:"Дерево",shell:"Раковина",globe:"Глобус",vinyl:"Пластинка",apple:"Яблоко",pawn:"Пешка",king:"Король",coins:"Монеты",flask:"Колба",atom:"Атом",orbital:"Орбиталь",eye:"Глаз",rocket:"Ракета",voxel:"Кубы",code:"Код",road:"Дорога",ball:"Мяч",flower:"Цветок",paw:"Лапа",swarm:"Рой",rings:"Кольца",cone:"Прожектор",scale:"Весы",fish:"Рыба",bulbs:"Лампы",lock:"Замок",virus:"Вирус",bone:"Кость",phone:"Телефон",frame:"Картина",masks:"Маски",speech:"Разговор",hourglass:"Песочные часы",plane:"Самолёт",bridge:"Мост",drop:"Капля",bolt:"Молния",magnet:"Магнит",pen:"Перо",mic:"Микрофон"};
const ALLF=Object.keys(ART.F).filter(k=>NAME[k]);
function find(it){const F=LS.get("sf.finds",{}),k=A.formOf(it);if(!NAME[k])return null;const fresh=!F[k],l=F[k]||(F[k]=[]);if(!l.includes(it.id)){l.push(it.id);if(l.length>60)l.shift();LS.set("sf.finds",F)}return{k,fresh,n:Object.keys(F).length}}
A.findsN=()=>Object.keys(LS.get("sf.finds",{})).length;
A.cabHTML=()=>{const F=LS.get("sf.finds",{}),got=ALLF.filter(k=>F[k]).sort((a,b)=>F[b].length-F[a].length),no=ALLF.filter(k=>!F[k]),hue=k=>ART.hash(k)*47%360;
  return `<p class="lede">${got.length?`Найдено ${got.length} из ${ALLF.length}. Нажми на фигуру и вспомни, из какой она статьи.`:"Дочитай статью до последнего экрана, и её фигура останется здесь."}</p><div class="cab">${got.map((k,i)=>`<button class="cb" data-find="${k}" style="${ART.css(ART.palette(hue(k),i))};--ap:var(--i)">${ART.html(k,k)}<b>${NAME[k]}</b>${F[k].length>1?`<small>${F[k].length}</small>`:""}</button>`).join("")}${no.map(k=>`<span class="cb no">${ART.html(k,k)}</span>`).join("")}</div>`};
document.getElementById("v-shelf").addEventListener("click",e=>{const b=e.target.closest("[data-find]");if(!b)return;const k=b.dataset.find,L=(LS.get("sf.finds",{})[k]||[]).map(A.item).filter(Boolean).reverse(),n=h("div","rul");const a=h("div","rul-a");a.innerHTML=ART.html(k,k);n.append(a,h("h2","",NAME[k]));const r=h("div","rows");r.innerHTML=L.slice(0,12).map(A.rowHTML).join("");n.append(L.length?r:h("p","","Статья ещё загружается, загляни чуть позже."));const c=PLAY.sheet(document.body,n,b.getAttribute("style"));A.watchArt(r);requestAnimationFrame(()=>ART.focus(n));
  r.onclick=e=>{const x=e.target.closest("[data-id]"),it=x&&A.item(x.dataset.id);if(it){c();A.openOne(it)}}});

/* ================= СТАТЬЯ ЭКРАНАМИ ================= */
const mark=t=>esc(t).replace(/(?<![\wа-яё])\d+(?:[\s\u00a0]\d{3})*(?:[.,–-]\d+)?(?:\s?%|\s(?:процент|тысяч|миллион|миллиард|градус|километр|метр|рубл|доллар)[а-яё]*)?/gi,"<b>$&</b>");
function pages(it,L){const P=[{c:"lead",h:it.title,p:[L.lead||it.body]}];
  for(const s of L.sections||[]){let cur=[],n=0,first=1;const put=()=>{if(cur.length){P.push({h:first?s.h:"",p:cur});first=0;cur=[];n=0}};for(const p of s.p||[]){if(n&&n+p.length>330)put();cur.push(p);n+=p.length}put()}
  P.push({c:"fin",t:L.takeaways?.length?L.takeaways:[it.more||it.body].filter(Boolean)});return P}
let D=null;
/* статья вслух: читает экран и сама листает дальше; выбор действует до закрытия статьи */
const EAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.500" width="4.500" height="7" rx="1.800"/><rect x="16.500" y="13.500" width="4.500" height="7" rx="1.800"/></svg>';
let vt=0;const hush=()=>{vt++;if("speechSynthesis" in window)speechSynthesis.cancel()};
function tell(d,p){hush();if(!d.voice)return;const my=vt,W=[...d.box.querySelectorAll(".dk-p>h3,.dk-p>p:not(.dk-h):not(.dk-f),.dk-p li")];let i=0,k=0,S=[];
  const next=()=>{if(my!==vt||D!==d)return;if(k>=S.length){W[i-1]?.classList.remove("say");if(i>=W.length){if(p.c!=="fin")setTimeout(()=>{if(my===vt&&D===d)step(1)},450);else voiceOn(d,false);return}const e=W[i++];e.classList.add("say");S=(A.cut?.(e.textContent)||[e.textContent]).filter(Boolean);k=0;if(!S.length)return next()}
    const u=new SpeechSynthesisUtterance(S[k++]);u.lang="ru-RU";u.rate=LS.get("sf.rate",1);const v=A.ruVoice?.();if(v)u.voice=v;u.onend=next;u.onerror=e=>{if(my===vt&&!/interrupt|cancel/.test(e.error))voiceOn(d,false)};speechSynthesis.speak(u)};next()}
function voiceOn(d,on){d.voice=on;d.el.classList.toggle("vo",on);const b=d.bar.querySelector(".dk-v");if(b){b.setAttribute("aria-label",on?"Остановить чтение вслух":"Слушать статью");b.classList.toggle("on",on)}if(on)tell(d,d.P[d.i]);else{hush();d.box.querySelectorAll(".say").forEach(e=>e.classList.remove("say"))}}
/* ближайшая по смыслу непрочитанная карточка той же темы */
const near=it=>{const tg=new Set((it.tags||[]).map(t=>t.toLowerCase()));return A.all().filter(x=>x.id!==it.id&&x.topic===it.topic&&!A.seen.has(x.id)&&x.hook&&x.kind!=="quiz"&&x.kind!=="video").map(x=>[(x.tags||[]).filter(t=>tg.has(t.toLowerCase())).length*2+(ART.hash(x.id+it.id)%10)/10,x]).sort((a,b)=>b[0]-a[0])[0]?.[1]};
A.deck=(it,L,card)=>{A.deckClose();const P=pages(it,L),el=h("div","deck"),seg=h("div","dk-s"),box=h("div","dk-b"),bar=h("div","dk-c"),art=card.querySelector(".art"),cv=art.querySelector("canvas.live"),css=card.getAttribute("style"),n0=+card.dataset.n||0,r0=art.getBoundingClientRect();
  P.forEach(()=>seg.append(h("i")));const ib=(ic,lb,a,pr)=>`<button class="ia" data-a="${a}" aria-label="${lb}"${pr!=null?` aria-pressed="${pr}"`:""}>${ic}</button>`;
  const on=a=>card.querySelector(`.bar [data-a="${a}"]`)?.getAttribute("aria-pressed")||"false";
  bar.innerHTML=`<button class="dk-t" data-dk="text">Весь текст</button>${"speechSynthesis" in window?`<button class="ia dk-v" data-dk="say" aria-label="Слушать статью">${EAR}</button>`:""}${ib(ICON.like,"Интересно","like",on("like"))}${ib(ICON.save,"Сохранить","save",on("save"))}${ib(ICON.share,"Поделиться картинкой","share")}`;
  const x=h("button","ib dk-x");x.innerHTML=ICON.x;x.dataset.dk="x";x.setAttribute("aria-label","Закрыть статью");el.append(seg,x,box,bar);card.append(el);
  const alt=card.classList.contains("alt");card.classList.add("dk");card.classList.remove("alt");A.reading(card,true);
  const r1=art.getBoundingClientRect(),H=card.clientHeight,top=r1.top-card.getBoundingClientRect().top;
  /* у каждой части статьи своя фигура, если в заголовке или первой фразе есть о чём её собрать */const f0=cv?.dataset.form;const own=ART.forms(it.topic,TOPICS[it.topic]?.n).filter(x=>x!==f0);let fl=f0,oi=0;/* ничего не нашлось: по очереди фигуры темы и своя */P.forEach((x,k)=>{if(x.c)fl=f0;else if(x.h)fl=ART.about(x.h)||ART.about((x.p[0]||"").split(/[.!?]/)[0])||(fl===f0&&own.length?own[oi++%own.length]:f0);x.f=fl})
  D={f0,it,L,card,el,bar,P,i:-1,seg,box,art,cv,css,n0,alt,top,ah:r1.height,H,pose:{y:r0.top-r1.top,scale:Math.min(1.4,r0.height/r1.height)||1,x:0}};show(0,1)};
function fin(p){const {it}=D,w=h("div","dk-p fin");w.append(h("h3","",p.t.length>1?"Главное":"Коротко"));const u=h("ul");p.t.slice(0,4).forEach(t=>{const l=h("li");l.innerHTML=mark(t);u.append(l)});w.append(u);
  if(!D.done){D.done=1;D.find=find(it);A.finished(it);if(GU[it.id]){const m=LS.get("sf.mem",{});if(!m[it.id]){m[it.id]={b:0,r:Date.now(),t:Date.now()+GAP[0]*DAY-36e5*8};LS.set("sf.mem",m)}}}
  const f=D.find;if(f)w.append(h("p","dk-f",f.fresh?`Новая находка: ${NAME[f.k].toLowerCase()}. В коллекции ${f.n} из ${ALLF.length}`:`${NAME[f.k]} уже в коллекции, теперь с ещё одной историей`));
  const nx=near(it),s3=D3.near(it),two=h("div","dk-2");if(s3){const b=btn("dk-3","",()=>D3.full(s3.scene));b.style.cssText=`${s3.css};background-image:url(img/d3/${s3.scene}.webp)`;b.append(h("small","","Покрути в 3D"),h("b","",s3.title));two.append(b)}w.append(two);if(nx){const b=btn("dk-n","",()=>{A.putNext(nx);A.advance()});b.style.cssText=ART.css(A.palOf(nx.topic,D.n0+D.i+1));b.append(h("small","","Ещё глубже"),h("b","",nx.hook));two.append(b)}return w}
function show(i,dir){const d=D,p=d.P[i];if(!p)return;d.i=i;[...d.seg.children].forEach((e,k)=>e.className=k<=i?"on":"");
  let w;if(p.c==="fin")w=fin(p);else{w=h("div","dk-p "+(p.c||""));if(p.h)w.append(h("h3","",p.h));p.p.forEach(t=>{const e=h("p");e.innerHTML=mark(t);w.append(e)})}
  if(i===0&&LS.get("sf.dkh",0)<2){LS.set("sf.dkh",LS.get("sf.dkh",0)+1);w.append(h("p","dk-h","Нажимай справа, чтобы листать дальше"))}
  d.box.replaceChildren(w);let s=1;const cap=()=>d.H-d.top-70;while(w.offsetHeight>cap()&&s>.74){s-=.04;w.style.setProperty("--fs",s)}w.classList.toggle("over",w.offsetHeight>cap()+4);
  /* цвет экрана меняется вместе с мыслью, оттенок остаётся у темы */
  const pal=i?A.palOf(d.it.topic,d.n0+i):null;if(pal)["g","i","s","a"].forEach((k,j)=>d.card.style.setProperty("--"+k,pal[j]));else d.card.setAttribute("style",d.css);A.tone(d.card,pal);
  if(d.cv&&p.f)ART.morph(d.cv,p.f);clearInterval(d.rc);let q=0;if(calm)setTimeout(()=>{if(D!==d)return;ART.recolor(d.cv);ART.focus(null);ART.focus(d.card);MATTER.focus(null);MATTER.focus(d.card)},30);else d.rc=setInterval(()=>{ART.recolor(d.cv);if(++q>16)clearInterval(d.rc)},40);
  /* фигура одна на всю статью: переезжает, растёт и поворачивается */
  const free=d.H-(d.H-(w.getBoundingClientRect().top-d.card.getBoundingClientRect().top))-d.top-8,sc=Math.max(.3,Math.min(i%3===2?1.5:1.18,free/d.ah*1.06)),to={scale:sc,y:(free-d.ah)/2,x:i%3===2?d.card.clientWidth*.2:i%3===1?-d.card.clientWidth*.06:0};
  const o=free<84?0:1;if(calm){d.art.style.transform=`translate(${to.x}px,${to.y}px) scale(${to.scale})`;d.art.style.opacity=o}else{go(d.art,{x:[d.pose.x,to.x],y:[d.pose.y,to.y],scale:[d.pose.scale,to.scale]},{type:"spring",stiffness:120,damping:20});go(d.art,{opacity:o},{duration:.3});
    if(d.cv)d.cv._vy=dir*.085;[...w.children].forEach((e,k)=>go(e,{opacity:[0,1],x:[dir*34,0]},{...SPR,delay:.04+k*.055}))}
  d.pose=to;if(d.voice)tell(d,p);if(p.c==="fin"){ART.burst(d.cv);FX.clear(3)}}
function step(k){if(!D)return;const i=D.i+k;if(i<0)return A.deckClose();if(i>=D.P.length)return A.advance();if(k>0)FX.slide();show(i,k)}
A.deckClose=()=>{const d=D;if(!d)return;D=null;if(d.voice)hush();clearInterval(d.rc);if(d.cv&&d.f0)ART.morph(d.cv,d.f0);d.el.remove();d.card.classList.remove("dk");if(d.alt)d.card.classList.add("alt");d.card.setAttribute("style",d.css);if(!calm){const a=go(d.art,{x:0,y:0,scale:1,opacity:1},{duration:.01});a?.finished?.then?.(()=>{d.art.style.transform="";d.art.style.opacity=""})}else{d.art.style.transform="";d.art.style.opacity=""}ART.recolor(d.cv);setTimeout(()=>{ART.recolor(d.cv);if(calm&&d.card.isConnected){ART.focus(null);ART.focus(d.card);MATTER.focus(null);MATTER.focus(d.card)}},calm?30:520);A.reading(d.card,false)};
A.deckOn=()=>!!D;document.addEventListener("visibilitychange",()=>{if(document.hidden&&D?.voice)voiceOn(D,false)});
{let x0=0,y0=0,t0=0,on=0;feed.addEventListener("pointerdown",e=>{on=D&&e.target.closest(".deck")&&!e.target.closest("button");x0=e.clientX;y0=e.clientY;t0=Date.now()});
 feed.addEventListener("pointerup",e=>{if(!on||!D)return;on=0;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.3)return step(dx<0?1:-1);if(Math.abs(dx)+Math.abs(dy)>12||Date.now()-t0>600)return;const r=D.card.getBoundingClientRect();step(e.clientX-r.left<r.width*.3?-1:1)});
 feed.addEventListener("click",e=>{const b=e.target.closest("[data-dk]");if(!b||!D)return;if(b.dataset.dk==="x")return A.deckClose();if(b.dataset.dk==="say")return voiceOn(D,!D.voice);const {it,card}=D;A.deckClose();A.openText(it,card)});
 addEventListener("keydown",e=>{if(!D||document.querySelector(".sh-w,.gameov.on"))return;if(e.key==="ArrowRight"||e.key===" "){e.preventDefault();step(1)}if(e.key==="ArrowLeft"){e.preventDefault();step(-1)}if(e.key==="Escape")A.deckClose()})}

/* ================= ЛАЙК ДВОЙНЫМ НАЖАТИЕМ по фигуре ================= */
{let t=0,c=null;ART.hands(feed);feed.addEventListener("poke",e=>{const {card,x,y}=e.detail,n=Date.now();FX.tap();if(card===c&&n-t<450){t=0;const b=card.querySelector('[data-a="like"]');if(b&&b.getAttribute("aria-pressed")!=="true")b.click();const i=h("i","hrt");i.innerHTML=ICON.like;i.style.cssText=`left:${x}px;top:${y}px`;document.body.append(i);if(calm)setTimeout(()=>i.remove(),500);else M.animate(i,{scale:[.2,1.25,1],opacity:[0,1,1,0],y:[0,-10,-60],rotate:[-16,8,0]},{duration:.95}).finished.then(()=>i.remove());FX.ok()}else{t=n;c=card}})}

/* ================= ПЕРЕДЫШКА ВОВРЕМЯ: долго читаешь без перерыва, следующей встанет короткая игра ================= */
let rest=Date.now(),hid=0;document.addEventListener("visibilitychange",()=>{if(document.hidden)hid=Date.now();else if(Date.now()-hid>3e5)rest=Date.now()});
A.seenCard=card=>{if(card.dataset.g){rest=Date.now();return}const n1=card.nextElementSibling,n2=n1?.nextElementSibling;if(Date.now()-rest<36e4||n1?.dataset.g||n2?.dataset.g||A.filter()==="session")return;const m=Math.round((Date.now()-rest)/6e4);rest=Date.now();const g=PLAY.breath?.();if(g)A.putNext(Object.assign(A.gameCard(g),{note:`Ты в ленте уже ${m} ${plural(m,"минуту","минуты","минут")}. Дай голове отдохнуть`}))};

})();
