/* Сверх обычной ленты: карта знаний, сеанс на выбранное время, итог дня, карточка-картинка для друзей.
   Данные и действия ленты приходят из app.js через window.APP. Всё хранится только на устройстве. */
(function(){
"use strict";
const A=window.APP,{esc,LS,TOPICS,GROUPS,hueOf,palOf,seen}=A,{h,btn,plural}=PLAY;
const $=id=>document.getElementById(id),cards=n=>`${n} ${plural(n,"карточка","карточки","карточек")}`,mins=n=>`${n} ${plural(n,"минута","минуты","минут")}`;
const DARK="--g:#0c0f12;--i:#f3f5f6;--s:#5d6a73;--a:#7fd0ff";

/* ================= ДНЕВНИК: что человек действительно прочитал или посмотрел ================= */
const log=()=>LS.get("sf.log",{});
/* мельком пролистанное не считаем */
A.learned=(it,sec)=>{if(it.kind==="game"||it.kind==="knownew"||sec<(it.kind==="video"?10:6))return;const L=log(),d=A.dkey(),x=L[d]||(L[d]=[]);if(x.includes(it.id))return;x.push(it.id);sec=Math.min(900,Math.round(sec));A.day("s",sec);const M=LS.get("sf.long",{});if(!M[d]||M[d][1]<sec)M[d]=[it.id,sec];for(const k of Object.keys(M).sort().slice(0,-14))delete M[k];LS.set("sf.long",M);for(const k of Object.keys(L).sort().slice(0,-14))delete L[k];LS.set("sf.log",L)};
const items=ids=>{const m=new Map(A.all().map(x=>[x.id,x]));return ids.map(i=>m.get(i)).filter(Boolean)};
A.todayHTML=()=>{const L=items(log()[A.dkey()]||[]).reverse();if(!L.length)return"";const t=new Set(L.map(x=>x.topic)).size;
  return `<h2>Сегодня</h2><p class="lede">${cards(L.length)} из ${t} ${plural(t,"темы","тем","тем")}. Нажми, чтобы вернуться к любой.</p><div class="rows today">${L.slice(0,4).map(A.rowHTML).join("")}</div>${L.length>4?`<button class="btn ghost wide" data-m="today">Показать все</button>`:""}`};
A.todayAll=b=>{const L=items(log()[A.dkey()]||[]).reverse();const r=document.querySelector(".today");r.innerHTML=L.map(A.rowHTML).join("");A.watchArt(r);b.remove()};

/* ================= СЕАНС: лента ровно на выбранное время ================= */
let ses=null;
const cost=it=>it.kind==="game"?2.5:it.kind==="quiz"?.4:it.kind==="video"?1:it.long?+it.long||2:.7;
function build(min){
  /* длинные ролики в сеанс не берём: их время заранее неизвестно */
  const pool=A.fresh().filter(x=>x.kind!=="knownew"&&x.kind!=="game"&&!(x.kind==="video"&&!x.short)),out=[];let left=min,n=0,last="";const cnt={};
  const g=PLAY.seq();let games=min>=20?2:min>=10?1:0;const at=games?Math.ceil(min/(games+1)):0;let next=at;
  const need=["article","video","video","article","quiz","video"];
  while(left>.35&&n<60){
    if(games&&min-left>=next){let x;do x=g();while(x.inline);out.push(A.gameCard(x));left-=2.5;games--;next+=at+2;continue}
    const want=need[n++%need.length],ok=x=>cost(x)<=left+.3&&(cnt[x.topic]||0)<Math.max(2,min/5),kind=x=>want==="article"?x.kind!=="video"&&x.kind!=="quiz":x.kind===want;
    let i=pool.findIndex(x=>kind(x)&&ok(x)&&x.topic!==last);if(i<0)i=pool.findIndex(x=>ok(x)&&x.topic!==last);if(i<0)i=pool.findIndex(ok);if(i<0)break;
    const it=pool.splice(i,1)[0];out.push(it);left-=cost(it);last=it.topic;cnt[it.topic]=(cnt[it.topic]||0)+1}
  return out}
A.session=()=>ses;
A.sessionTab=()=>{if(!ses)return"Сеанс";const n=ses.list.length-ses.pos;return n>0?`Сеанс, ещё ${n}`:"Сеанс окончен"};
A.sessionCard=id=>{if(!ses)return;const i=ses.list.findIndex(x=>x.id===id);if(i<0)return;ses.pos=Math.max(ses.pos,i+1);const b=$("chips").querySelector('[data-f="session"]');if(b)b.textContent=A.sessionTab()};
A.sessionStart=()=>{const n=h("div","rul ses");n.append(h("h2","","Сколько у тебя времени?"),h("p","","Соберу ленту под него: статьи, короткие ролики и игры. В конце покажу, что ты узнал."));
  const g=h("div","ses-g");let cl;[[5,"Короткий перерыв"],[10,"Чашка кофе"],[20,"Спокойный вечер"]].forEach(([m,t])=>{const b=btn("ses-b","",()=>{cl();go(m)});b.append(h("b","",m),h("span","","минут"),h("small","",t));g.append(b)});n.append(g);cl=PLAY.sheet(document.body,n,DARK)};
function go(min){const list=build(min);if(!list.length)return A.toast("Свежих карточек для сеанса не осталось");ses={min,list,pos:0,t:Date.now()};A.setFilter("session")}
A.sessionEnd=()=>{if(!ses)return"";const m=Math.max(1,Math.round(((ses.end||(ses.end=Date.now()))-ses.t)/6e4)),got=new Set((log()[A.dkey()]||[])),L=ses.list.filter(x=>got.has(x.id));
  return `<div class="ses-r"><h2>Сеанс окончен</h2><p>${mins(m)}. ${L.length?`Ты разобрался в ${L.length===1?"одной вещи":cards(L.length).replace(/карточк\S*/,"вещах")}:`:"В этот раз ты только пролистал. Так тоже можно."}</p>${L.length?`<ul>${L.slice(0,6).map(x=>`<li style="--c:${ART.hex(.78,.13,hueOf(x.topic))}"><span>${esc(TOPICS[x.topic]?.n||"")}</span>${esc(x.title)}</li>`).join("")}</ul>`:""}<button class="btn" data-a="home">В обычную ленту</button><button class="btn ghost" data-a="session">Ещё сеанс</button></div>`};

/* ================= КАРТА ЗНАНИЙ: каждая звезда это карточка, созвездие это тема ================= */
const rng=s=>{let x=ART.hash(s)||1;return()=>((x=Math.imul(x^x>>>15,2246822519)^x<<7)>>>0)/4294967296};
function world(wide=1){
  const by={};for(const it of A.all())if(TOPICS[it.topic])(by[it.topic]=by[it.topic]||[]).push(it.id);
  const T=[],G=GROUPS.map(([n,ks],g)=>{const a=g*2.39996,r=150*Math.sqrt(g),L=ks.filter(k=>by[k]).map((k,i,all)=>{const q=i/all.length*6.283,ids=by[k],R=15+Math.sqrt(ids.length)*3.1;const t={k,g,n:TOPICS[k].n,ids,R,x:Math.cos(a)*r+Math.cos(q)*50,y:Math.sin(a)*r+Math.sin(q)*50,h:hueOf(k)};T.push(t);return t});return{n,L,x:Math.cos(a)*r,y:Math.sin(a)*r}});
  /* темы расталкиваются, пока не перестанут накрывать друг друга */
  for(let s=0;s<260;s++){for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],b=T[j],dx=b.x-a.x||.1,dy=b.y-a.y||.1,d=Math.hypot(dx,dy),m=a.R+b.R+(a.g===b.g?26:54);if(d<m){const f=(m-d)/d*.5;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}}
    for(const g of G){if(!g.L.length)continue;const cx=g.L.reduce((s,t)=>s+t.x,0)/g.L.length,cy=g.L.reduce((s,t)=>s+t.y,0)/g.L.length;for(const t of g.L){t.x+=(cx-t.x)*.02-t.x*.004;t.y+=(cy-t.y)*.02-t.y*.004}}}
  for(const t of T)t.x*=wide;
  const E=[];for(const g of G){const inn=g.L.slice(0,1),out=g.L.slice(1);while(out.length){let b=null;for(const a of inn)for(const c of out){const d=Math.hypot(a.x-c.x,a.y-c.y);if(!b||d<b[0])b=[d,a,c]}E.push(b);inn.push(b[2]);out.splice(out.indexOf(b[2]),1)}}
  for(const t of T){const r=rng(t.k);t.S=t.ids.map((id,i)=>{const a=i*2.39996+r()*.7,d=Math.sqrt((i+.6)/t.ids.length)*t.R*(.82+r()*.3);return{x:t.x+Math.cos(a)*d,y:t.y+Math.sin(a)*d,on:seen.has(id),q:r()*6.283}});t.on=t.S.filter(s=>s.on).length;t.c=ART.hex(.84,.12,t.h)}
  const b=[1e9,1e9,-1e9,-1e9];for(const t of T){b[0]=Math.min(b[0],t.x-t.R);b[1]=Math.min(b[1],t.y-t.R);b[2]=Math.max(b[2],t.x+t.R);b[3]=Math.max(b[3],t.y+t.R)}
  return{T,E,b,on:T.reduce((s,t)=>s+t.on,0),all:T.reduce((s,t)=>s+t.ids.length,0)}}
const fit=(W,w,ht,pad)=>{const b=W.b,z=Math.min((w-pad*2)/(b[2]-b[0]),(ht-pad*2)/(b[3]-b[1]));return{z,x:w/2-(b[0]+b[2])/2*z,y:ht/2-(b[1]+b[3])/2*z}};
function paint(c,W,v,t,o={}){const D=Math.min(2,devicePixelRatio||1),w=c.clientWidth,ht=c.clientHeight;if(!w||!ht)return;if(c.width!==Math.round(w*D)||c.height!==Math.round(ht*D)){c.width=Math.round(w*D);c.height=Math.round(ht*D)}
  const x=c.getContext("2d");x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,w,ht);const X=a=>a*v.z+v.x,Y=a=>a*v.z+v.y,k=Math.max(.62,Math.min(2.6,v.z)),vis=T=>X(T.x)+T.R*v.z>-40&&X(T.x)-T.R*v.z<w+40&&Y(T.y)+T.R*v.z>-40&&Y(T.y)-T.R*v.z<ht+40;
  x.lineWidth=1;for(const [,a,b] of W.E){const f=Math.min(1,a.on/5)*Math.min(1,b.on/5);x.strokeStyle=`rgba(160,190,215,${.09+.4*f})`;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;x.beginPath();x.moveTo(X(a.x+dx/d*(a.R+3)),Y(a.y+dy/d*(a.R+3)));x.lineTo(X(b.x-dx/d*(b.R+3)),Y(b.y-dy/d*(b.R+3)));x.stroke()}
  for(const T of W.T){if(!vis(T))continue;const f=T.on/T.ids.length;
    if(T.on){const r=T.R*v.z*1.5,g=x.createRadialGradient(X(T.x),Y(T.y),0,X(T.x),Y(T.y),r);g.addColorStop(0,T.c+Math.round(26+90*Math.sqrt(f)).toString(16).padStart(2,"0"));g.addColorStop(1,T.c+"00");x.fillStyle=g;x.fillRect(X(T.x)-r,Y(T.y)-r,r*2,r*2)}
    x.fillStyle="rgba(178,196,212,.6)";for(const s of T.S)if(!s.on)x.fillRect(X(s.x)-.6*k,Y(s.y)-.6*k,1.2*k,1.2*k);
    x.fillStyle=T.c;for(const s of T.S)if(s.on){x.globalAlpha=.78+.22*Math.sin(t*1.6+s.q);x.beginPath();x.arc(X(s.x),Y(s.y),1.75*k,0,6.3);x.fill()}x.globalAlpha=1;
    if(o.sel===T){x.strokeStyle=T.c;x.lineWidth=1.5;x.beginPath();x.arc(X(T.x),Y(T.y),T.R*v.z+7,0,6.3);x.stroke();x.lineWidth=1}}
  /* подписи: сначала те темы, где больше открыто; если места нет, подпись появится при приближении */
  const fs=o.fs||13;x.font=`600 ${fs}px Onest,sans-serif`;x.textAlign="center";x.textBaseline="top";const B=[];
  for(const T of W.T.slice().sort((a,b)=>(b===o.sel)-(a===o.sel)||b.on-a.on||b.ids.length-a.ids.length)){if(!vis(T)||o.max&&B.length>=o.max)continue;const tw=x.measureText(T.n).width,cx=X(T.x),y=Y(T.y)+T.R*v.z+5,r=[cx-tw/2-5,y-2,cx+tw/2+5,y+fs+3];if(r[0]<2||r[2]>w-2||B.some(b=>r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1]))continue;B.push(r);x.fillStyle=T.on||T===o.sel?"#eef3f6":"#93a1ac";x.fillText(T.n,cx,y)}}
A.mapHTML=()=>`<h2>Карта знаний</h2><button class="mapc" data-m="map" aria-label="Открыть карту знаний"><canvas></canvas><span id="mapn"></span></button>`;
A.mapDraw=()=>{const c=document.querySelector(".mapc canvas");if(!c)return;const W=world();$("mapn").textContent=W.on?`Открыто ${W.on} из ${W.all} звёзд`:`${W.all} звёзд ждут тебя`;paint(c,W,fit(W,c.clientWidth,c.clientHeight-44,16),1,{max:9,fs:12})};
A.mapOpen=()=>{
  const W=world(Math.max(1,Math.min(2,innerWidth/innerHeight))),el=h("div","kmap");el.setAttribute("role","dialog");el.setAttribute("aria-label","Карта знаний");const c=h("canvas"),top=h("div","km-t"),info=h("div","km-i"),x=btn("ib","",()=>close());x.innerHTML=A.ICON.x;x.setAttribute("aria-label","Закрыть");const tt=h("div");tt.append(h("b","","Карта знаний"),h("span","",`Одна звезда это одна карточка. Открыто ${W.on} из ${W.all}.`));top.append(tt,x);el.append(c,top,info);document.body.append(el);
  const full=()=>fit(W,c.clientWidth,c.clientHeight-150,18),f0=full();f0.y+=70;let v={...f0},sel=null,raf=0,last=0,anim=null;const min=f0.z*.8;
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,loop=n=>{raf=requestAnimationFrame(loop);if(n-last<30)return;last=n;if(anim){const p=Math.min(1,(n-anim.t)/520),e=1-Math.pow(1-p,4);for(const k of["x","y","z"])v[k]=anim.a[k]+(anim.b[k]-anim.a[k])*e;if(p===1)anim=null}paint(c,W,v,calm?1:n/1000,{sel})};raf=requestAnimationFrame(loop);
  const fly=b=>anim={a:{...v},b,t:performance.now()};
  const pick=T=>{sel=T;info.innerHTML="";info.classList.toggle("on",!!T);if(!T)return;const p=Math.round(T.on/T.ids.length*100),z=Math.max(v.z,Math.min(2.2,c.clientWidth/(T.R*5)));fly({z,x:c.clientWidth/2-T.x*z,y:c.clientHeight*.44-T.y*z});info.style.setProperty("--c",T.c);
    const b=h("div");b.append(h("b","",T.n),h("span","",`${GROUPS[T.g][0]}. Открыто ${T.on} из ${T.ids.length}`));const br=h("i");br.style.setProperty("--w",Math.max(p,T.on?3:0)+"%");info.append(b,btn("btn",T.on<T.ids.length?"Зажечь ещё":"Вся тема открыта",()=>{close();A.setFilter(T.k)}),br)};
  const zoom=(k,x0,y0)=>{const z=Math.max(min,Math.min(5,v.z*k)),q=z/v.z;v={z,x:x0-(x0-v.x)*q,y:y0-(y0-v.y)*q};anim=null};
  const P=new Map();let moved=0,d0=0;const mid=()=>{const [a,b]=[...P.values()];return[(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);if(!P.size)moved=0;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){d0=mid();moved=99}};
  c.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(P.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>6){v.x+=dx;v.y+=dy;anim=null}}else if(P.size===2){const m=mid();v.x+=m[0]-d0[0];v.y+=m[1]-d0[1];if(d0[2]>0)zoom(m[2]/d0[2],m[0],m[1]);d0=m}};
  c.onpointercancel=e=>P.delete(e.pointerId);
  c.onpointerup=e=>{if(!P.delete(e.pointerId)||moved>6)return;const x0=(e.clientX-v.x)/v.z,y0=(e.clientY-v.y)/v.z;let b=null;for(const T of W.T){const d=Math.hypot(T.x-x0,T.y-y0)-T.R;if(d<22/v.z&&(!b||d<b[0]))b=[d,T]}PLAY.FX.tap();if(b)pick(b[1]);else if(sel){pick(null);fly({...f0})}};
  c.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0022)),e.clientX,e.clientY)},{passive:false});
  const key=e=>{if(e.key==="Escape")close()};addEventListener("keydown",key);
  function close(){cancelAnimationFrame(raf);removeEventListener("keydown",key);el.classList.add("bye");setTimeout(()=>el.remove(),220)}
  x.focus()};

/* ================= КАРТОЧКА ДЛЯ ДРУЗЕЙ: картинка рисуется прямо на устройстве ================= */
function wrap(x,t,w){const L=[];let l="";for(const s of t.split(/\s+/)){const n=l?l+" "+s:s;if(x.measureText(n).width>w&&l){L.push(l);l=s}else l=n}if(l)L.push(l);return L}
/* самый крупный размер, при котором текст встаёт в отведённые строки */
function big(x,t,w,wt,from,to,max){for(let s=from;s>to;s-=3){x.font=`${wt} ${s}px Onest,sans-serif`;const L=wrap(x,t,w);if(L.length<=max&&L.every(l=>x.measureText(l).width<=w))return[s,L]}x.font=`${wt} ${to}px Onest,sans-serif`;const L=wrap(x,t,w);if(L.length>max){L.length=max;L[max-1]=L[max-1].replace(/[\s,.:;]*$/,"…")}return[to,L]}
async function picture(it){
  const W=1080,H=1350,M=84,c=h("canvas","shc"),p=palOf(it.topic,ART.hash(it.id)%5);c.width=W;c.height=H;const x=c.getContext("2d");
  try{await Promise.all([600,500].map(w=>document.fonts.load(`${w} 60px Onest`,"Ая")))}catch(e){}
  x.fillStyle=p[0];x.fillRect(0,0,W,H);
  /* живая фигура темы: рисуем её за экраном и переносим готовый кадр */
  const off=h("div");off.style.cssText=ART.css(p)+`;--ap:${p[1]};position:fixed;left:-2000px;top:0;width:540px;height:400px`;off.innerHTML=ART.html(A.formOf(it),it.id);const a=off.firstElementChild;a.style.cssText="width:540px;height:400px;display:block";document.body.append(off);
    const own=it.hook&&it.hook!==it.title,main=own?it.hook:it.title;x.fillStyle=p[1];x.textBaseline="alphabetic";x.font="600 36px Onest,sans-serif";x.fillText(TOPICS[it.topic]?.n||"",M,M+34);
  const [s2,L2]=own?big(x,it.title,W-M*2,500,42,34,3):[0,[]],[s1,L1]=big(x,main,W-M*2,600,104,56,5);const y0=H-M-84-L2.length*s2*1.28-(own?26:0)-(L1.length-1)*s1*1.06;let y=y0;
  /* фигура занимает всё место между темой и заголовком */
  const at=y0-s1-24-170,ah=Math.min(733,at),aw=ah*1.35;if(ART.draw(a,3,1))x.drawImage(a,(W-aw)/2,150+(at-ah)/2,aw,ah);off.remove();
  x.font=`600 ${s1}px Onest,sans-serif`;x.letterSpacing=-.03*s1+"px";for(const l of L1){x.fillText(l,M,y);y+=s1*1.06}x.letterSpacing="0px";y+=26-s1*1.06+s2*1.28;x.globalAlpha=.86;x.font=`500 ${s2}px Onest,sans-serif`;for(const l of L2){x.fillText(l,M,y);y+=s2*1.28}
  x.globalAlpha=.6;x.font="500 30px Onest,sans-serif";x.fillText("Умная лента",M,H-M+8);x.textAlign="right";x.fillText(location.host+location.pathname.replace(/\/(index\.html)?$/,""),W-M,H-M+8);return[c,p]}
const show=async([c,p],title)=>{const blob=await new Promise(r=>c.toBlob(r,"image/png")),f=blob&&new File([blob],"umnaya-lenta.png",{type:"image/png"}),can=f&&navigator.canShare?.({files:[f]}),n=h("div","rul fcard");c.setAttribute("role","img");c.setAttribute("aria-label",title);
  const save=()=>{const u=URL.createObjectURL(blob),a=h("a");a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2e4);A.toast("Картинка сохранена")};
  n.append(c,btn("q-next",can?"Отправить другу":"Скачать картинку",()=>{if(!can)return save();navigator.share({files:[f]}).catch(e=>{if(e.name!=="AbortError")save()})}));if(can)n.append(btn("q-next ghost","Скачать",save));PLAY.sheet(document.body,n,ART.css(p))};
A.share=async it=>show(await picture(it),it.title);
/* 3D-сцена такой, какой её сделал человек: своя снежинка, свой пульс, свой рисунок из кругов */
A.share3d=async()=>{const s=D3.shot();if(!s)return;const W=1080,H=1350,M=84,c=h("canvas","shc"),g=s.it.css.match(/--g:([^;]+)/)[1],i=s.it.css.match(/--i:([^;]+)/)[1];c.width=W;c.height=H;const x=c.getContext("2d");
  try{await Promise.all([600,500].map(w=>document.fonts.load(`${w} 60px Onest`,"Ая")))}catch(e){}
  x.fillStyle=g;x.fillRect(0,0,W,H);const [s1,L1]=big(x,s.it.title,W-M*2,600,84,52,3),[s2,L2]=big(x,s.say,W-M*2,500,40,32,4),y0=H-M-84-L2.length*s2*1.28-22-(L1.length-1)*s1*1.06,top=y0-s1-20;
  /* где на кадре сама сцена: ищем всё, что отличается от фона */const m=h("canvas"),mw=m.width=72,mh=m.height=Math.round(72*s.c.height/s.c.width),y2=m.getContext("2d");y2.drawImage(s.c,0,0,mw,mh);const D=y2.getImageData(0,0,mw,mh).data;const X=Array(mw).fill(0),Y=Array(mh).fill(0);for(let j=0;j<mh;j++)for(let e=0;e<mw;e++){const o=(j*mw+e)*4;if(Math.abs(D[o]-D[0])+Math.abs(D[o+1]-D[1])+Math.abs(D[o+2]-D[2])>70){X[e]++;Y[j]++}}/* отдельные звёзды и снежинки фона не в счёт */const ed=N=>{const i=N.findIndex(n=>n>3);return i<0?[0,N.length]:[i,N.length-[...N].reverse().findIndex(n=>n>3)]},[a,b]=ed(X),[t,l]=ed(Y);
  const u=s.c.width/mw,k=Math.min((W-90)/((b-a)*u),(top-(s.big?150:90))/((l-t)*u),W/s.c.width*1.7),w=s.c.width*k,hh=s.c.height*k,ox=W/2-(a+b)/2*u*k,oy=top*(s.big?.54:.5)-(t+l)/2*u*k,q=x.createLinearGradient(0,top-130,0,top);x.save();x.beginPath();x.rect(0,0,W,top);x.clip();x.drawImage(s.c,ox,oy,w,hh);x.restore();q.addColorStop(0,g+"00");q.addColorStop(1,g);x.fillStyle=q;x.fillRect(0,top-130,W,131);/* края кадра растворяются в фоне */for(const d of[-1,1]){const e=d<0?ox:ox+w;if(d<0?e<=0:e>=W)continue;const z=x.createLinearGradient(e-d*90,0,e,0);z.addColorStop(0,g+"00");z.addColorStop(1,g);x.fillStyle=z;x.fillRect(d>0?e-90:e-2,0,92,top)}
  x.fillStyle=i;x.textBaseline="alphabetic";if(s.big){x.font="500 34px Onest,sans-serif";x.fillText(s.big[0],M,M+30);x.font="700 92px Onest,sans-serif";x.letterSpacing="-3px";x.fillText(s.big[1],M,M+122);x.letterSpacing="0px"}
  let y=y0;x.font=`600 ${s1}px Onest,sans-serif`;x.letterSpacing=-.03*s1+"px";for(const l of L1){x.fillText(l,M,y);y+=s1*1.06}x.letterSpacing="0px";y+=22-s1*1.06+s2*1.28;x.globalAlpha=.86;x.font=`500 ${s2}px Onest,sans-serif`;for(const l of L2){x.fillText(l,M,y);y+=s2*1.28}
  x.globalAlpha=.6;x.font="500 30px Onest,sans-serif";x.fillText("Умная лента",M,H-M+8);x.textAlign="right";x.fillText(location.host+location.pathname.replace(/\/(index\.html)?$/,""),W-M,H-M+8);show([c,[g,i,i,i]],s.it.title)};

/* ================= ИТОГИ НЕДЕЛИ: последние семь дней как короткая живая история ================= */
const WD=["вс","пн","вт","ср","чт","пт","сб"];
function week(){const D=LS.get("sf.days",{}),L=log(),T=LS.get("sf.long",{}),now=new Date(),days=[],ids=[],G={};let g=0,s=0,best=null;
  for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(now.getDate()-i);const k=A.dkey(d),x=D[k]||{},l=L[k]||[];days.push({d,n:l.length+(x.g||0)});ids.push(...l);g+=x.g||0;s+=x.s||0;for(const q in x)if(q.startsWith("g_"))G[q.slice(2)]=(G[q.slice(2)]||0)+x[q];if(T[k]&&(!best||T[k][1]>best[1]))best=T[k]}
  const it=items([...new Set(ids)]),t={};it.forEach(x=>t[x.topic]=(t[x.topic]||0)+1);
  return{days,it,n:new Set(ids).size,g,min:Math.round(s/60),top:Object.entries(t).filter(x=>TOPICS[x[0]]).sort((a,b)=>b[1]-a[1]),best:best&&best[1]>=30?[items([best[0]])[0],best[1]]:null,game:Object.entries(G).filter(x=>PLAY.get(x[0])).sort((a,b)=>b[1]-a[1])[0]}}
const span=W=>{const f=d=>d.toLocaleDateString("ru-RU",{day:"numeric",month:"long"}),a=W.days[0].d,b=W.days[6].d;return a.getMonth()===b.getMonth()?`${a.getDate()}–${f(b)}`:`${f(a)} – ${f(b)}`};
const games=n=>`${n} ${plural(n,"игра","игры","игр")}`,ready=W=>W.n+W.g>=5&&W.it.length>=3;
A.weekHTML=()=>{const W=week();if(!ready(W))return"";const k=W.top[0][0],p=ART.palette(hueOf(k),2);return`<h2>Твоя неделя</h2><button class="wkc" data-m="week" style="${ART.css(p)};--ap:${p[1]}"><span class="wkc-a">${ART.html(ART.pick(k,TOPICS[k].n,"week"),"week")}</span><b>${cards(W.n)}${W.g?`<br>и ${games(W.g)}`:""}</b><small>${span(W)}</small><i>Смотреть итоги</i></button>`};
/* тема, в которой ещё ничего не открыто: сначала из выбранных человеком */
function fresher(W){const mine=new Set(A.all().filter(x=>seen.has(x.id)).map(x=>x.topic)),n={};A.fresh().forEach(x=>{if(x.kind!=="game"&&x.kind!=="knownew")n[x.topic]=(n[x.topic]||0)+1});const G=GROUPS.find(g=>g[1].includes(W.top[0][0]))?.[1]||[];return Object.keys(n).filter(k=>TOPICS[k]&&n[k]>=5&&!mine.has(k)).map(k=>[(G.includes(k)?0:1)+ART.hash(k+A.dkey())%100/100,k]).sort((a,b)=>a[0]-b[0])[0]?.[1]}
async function weekPic(W){const w=1080,H=1350,M=84,k=W.top[0][0],p=ART.palette(hueOf(k),0),c=h("canvas","shc");c.width=w;c.height=H;const x=c.getContext("2d");try{await Promise.all([600,500].map(q=>document.fonts.load(`${q} 60px Onest`,"Ая")))}catch(e){}
  x.fillStyle=p[0];x.fillRect(0,0,w,H);const off=h("div");off.style.cssText=ART.css(p)+`;--ap:${p[1]};position:fixed;left:-2000px;top:0;width:540px;height:400px`;off.innerHTML=ART.html(ART.pick(k,TOPICS[k].n,"week"),"week");const a=off.firstElementChild;a.style.cssText="width:540px;height:400px;display:block";document.body.append(off);if(ART.draw(a,3,1))x.drawImage(a,(w-864)/2,130,864,640);off.remove();
  const T=(t,X,Y,f,al=1,right)=>{x.font=f+" Onest,sans-serif";x.globalAlpha=al;x.textAlign=right?"right":"left";x.fillStyle=p[1];x.fillText(t,X,Y);x.globalAlpha=1};
  T("Моя неделя",M,M+34,"600 36px");T(span(W),w-M,M+34,"500 32px",.7,true);
  const S=[[W.n,plural(W.n,"карточка","карточки","карточек")],...(W.g?[[W.g,plural(W.g,"игра","игры","игр")]]:[]),...(W.min>=2?[[W.min,plural(W.min,"минута","минуты","минут")]]:[])];S.forEach(([n,t],i)=>{T(String(n),M+i*310,892,"600 120px");T(t,M+i*310,940,"500 34px",.75)});
  W.top.slice(0,3).forEach(([k,n],i)=>{const y=1010+i*76;x.fillStyle=ART.hex(.78,.14,hueOf(k));x.beginPath();x.roundRect(M,y+30,Math.max(20,(w-M*2)*n/W.top[0][1]),10,5);x.fill();T(TOPICS[k].n,M,y+12,"600 34px");T(String(n),w-M,y+12,"600 34px",.8,true)});
  T("Умная лента",M,H-M+8,"500 30px",.6);T(location.host+location.pathname.replace(/\/(index\.html)?$/,""),w-M,H-M+8,"500 30px",.6,true);return[c,p]}
A.weekOpen=()=>{const W=week();if(!ready(W))return;const S=[],k=W.top[0][0],fig=(t,s)=>ART.html(ART.pick(t,TOPICS[t].n,s),s),add=(hue,tone,art,...n)=>S.push({p:ART.palette(hue,tone),art,n});
  const big=(n,t)=>{const e=h("div","wk-n");e.append(h("b","",String(n)),h("span","",t));return e};
  add(265,0,ART.html("galaxy","wk"),h("p","wk-k",span(W)),h("h2","","Твоя неделя в ленте"),h("p","","Семь дней за минуту. Нажимай справа, чтобы листать дальше."));
  const mx=Math.max(...W.days.map(d=>d.n),1),bars=h("div","wk-b");W.days.forEach(d=>{const e=h("div",d.n===mx?"mx":"");const i=h("i");i.style.height=Math.max(3,d.n/mx*100)+"%";e.append(i,h("small","",WD[d.d.getDay()]));bars.append(e)});const nums=h("div","wk-g");nums.append(big(W.n,plural(W.n,"карточка","карточки","карточек")));if(W.g)nums.append(big(W.g,plural(W.g,"игра","игры","игр")));if(W.min>=2)nums.append(big(W.min,plural(W.min,"минута","минуты","минут")));const act=W.days.filter(d=>d.n).length;
  add(hueOf(k)+60,1,null,h("p","wk-k","Сколько всего"),nums,bars,h("p","",act===7?"Ты заходишь каждый день без пропусков.":`Активных дней: ${act} из 7.`));
  const lst=h("div","wk-l");W.top.slice(0,4).forEach(([t,n])=>{const e=h("div");e.style.setProperty("--w",Math.max(6,n/W.top[0][1]*100)+"%");e.append(h("span","",TOPICS[t].n),h("b","",String(n)),h("i"));lst.append(e)});
  add(hueOf(k),2,fig(k,"week"),h("p","wk-k","Главная тема"),h("h2","",TOPICS[k].n),W.top.length>1?lst:h("p","","Всю неделю тебя держала одна тема."));
  if(W.best?.[0]){const [it,sec]=W.best;add(hueOf(it.topic),1,ART.html(A.formOf(it),it.id),h("p","wk-k","Самая долгая остановка"),h("h2",(it.title.length>60?"sm":""),it.title),h("p","",`${TOPICS[it.topic]?.n||""}, ${sec>=90?mins(Math.round(sec/60)):sec+" "+plural(sec,"секунда","секунды","секунд")}`),btn("wk-a","Открыть ещё раз",()=>{close();A.openOne(it)}))}
  if(W.game){const [id,n]=W.game,g=PLAY.get(id),w=PLAY.world(id);S.push({p:w.p,art:PLAY.cover(id),st:PLAY.pal(id),n:[h("p","wk-k","Игра недели"),h("h2","",g.n),h("p","",`Сыграно ${n} ${plural(n,"раз","раза","раз")}. Сейчас у тебя уровень ${PLAY.level(id)}.`),btn("wk-a","Сыграть",()=>{close();openGame(id)})]})}
  const f=fresher(W);if(f)add(hueOf(f),0,fig(f,"new"),h("p","wk-k","Куда заглянуть дальше"),h("h2","",TOPICS[f].n),h("p","","Здесь ещё ничего не открыто. Самое время начать."),btn("wk-a","Открыть тему",()=>{close();A.setFilter(f)}));
  add(hueOf((W.top[1]||W.top[0])[0])+(W.top[1]?0:180),2,ART.html(k==="space"?"globe":"planet","end"),h("p","wk-k","Это была твоя неделя"),h("h2","",W.top.length>2?`${W.top.length} ${plural(W.top.length,"тема","темы","тем")} за семь дней`:"Продолжаем?"),btn("wk-a","Картинка для друзей",async()=>{hold=true;show(await weekPic(W),"Моя неделя в ленте")}),btn("wk-a gh","Закрыть",()=>close()));
  const el=h("div","wks"),pr=h("div","wk-p"),x=btn("ib wk-x","",()=>close()),body=h("div","wk-c"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches,TM=7000;let i=-1,t=0,last=0,raf=0,hold=false,down=0;el.setAttribute("role","dialog");el.setAttribute("aria-label","Итоги недели");x.innerHTML=A.ICON.x;x.setAttribute("aria-label","Закрыть");S.forEach(()=>{const e=h("i");e.append(h("b"));pr.append(e)});el.append(pr,x,body);document.body.append(el);
  const go=n=>{if(n<0)n=0;if(n>=S.length)return close();if(n===i){t=0;return}i=n;t=0;const s=S[i];el.style.cssText=(s.st||ART.css(s.p))+`;--ap:${s.p[1]}`;body.innerHTML="";const art=h("div","wk-f"+(s.art?"":" no"));art.innerHTML=s.art||"";const tx=h("div","wk-t");tx.append(...s.n);const h2=tx.querySelector("h2");if(h2)h2.style.setProperty("--n",Math.max(...h2.textContent.split(/[\s-]+/).map(w=>w.length)));body.append(art,tx);body.classList.toggle("al",i%2===1&&!!s.art);ART.focus(art);[...pr.children].forEach((e,j)=>e.firstChild.style.width=j<i?"100%":"0")};
  const loop=n=>{raf=requestAnimationFrame(loop);const d=Math.min(60,n-last);last=n;if(hold||down||calm||document.hidden||i===S.length-1){if(i===S.length-1)pr.lastChild.firstChild.style.width="100%";return}t+=d;pr.children[i].firstChild.style.width=Math.min(100,t/TM*100)+"%";if(t>=TM)go(i+1)};
  el.onpointerdown=e=>{if(!e.target.closest("button"))down=performance.now()};el.onpointercancel=()=>down=0;el.onpointerup=e=>{if(!down)return;const q=performance.now()-down;down=0;if(q<350){const r=el.getBoundingClientRect();PLAY.FX.tap();e.clientX-r.left<r.width*.3?go(i-1):i<S.length-1&&go(i+1)}};
  const key=e=>{if(document.querySelector(".sh-w"))return;if(e.key==="Escape")close();if(e.key==="ArrowRight"&&i<S.length-1)go(i+1);if(e.key==="ArrowLeft")go(i-1)};addEventListener("keydown",key);
  function close(){cancelAnimationFrame(raf);removeEventListener("keydown",key);ART.focus(null);el.classList.add("bye");setTimeout(()=>el.remove(),220)}
  go(0);raf=requestAnimationFrame(loop);x.focus({preventScroll:true})};

/* ================= КОНЕЦ СТАТЬИ: проверить себя и две близкие карточки ================= */
A.nextHTML=it=>{const g=PLAY.byTopic(it.topic).find(g=>g.t==="quiz"),tg=new Set((it.tags||[]).map(t=>t.toLowerCase()));
  const L=A.all().filter(x=>x.id!==it.id&&x.topic===it.topic&&!seen.has(x.id)&&x.kind!=="quiz").map(x=>[(x.tags||[]).filter(t=>tg.has(t.toLowerCase())).length*2+(x.kind!=="video")+(ART.hash(x.id+it.id)%10)/10,x]).sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1]);
  if(!g&&!L.length)return"";return `<div class="nx">${g?`<button class="nx-q" data-nx="${esc(g.id)}"><b>Проверь себя</b><span>${esc(g.n)}</span></button>`:""}${L.length?`<h3>Дальше по теме</h3><div class="rows">${L.map(A.rowHTML).join("")}</div>`:""}</div>`};
document.addEventListener("click",e=>{const b=e.target.closest(".nx button");if(!b)return;if(b.dataset.nx)return openGame(b.dataset.nx,b.closest(".card").getAttribute("style"));const it=A.all().find(x=>x.id===b.dataset.id);if(it){A.leave();A.openOne(it)}});

/* ================= СЛУШАТЬ ЛЕНТУ: статьи вслух одна за другой, текст идёт по предложениям ================= */
const TTS="speechSynthesis" in window;
A.radioHTML=()=>TTS?`<button class="rad" data-radio><i>${A.ICON.play}</i><span><b>Слушать ленту</b><small>Статьи вслух подряд, руки свободны</small></span></button>`:"";
const cut=t=>String(t||"").split(/(?<=[.!?…])\s+(?=[А-ЯЁA-Z«„"0-9])/).map(x=>x.trim()).filter(Boolean);
A.cut=cut;A.ruVoice=()=>{const V=speechSynthesis.getVoices().filter(v=>/^ru/i.test(v.lang));return V.find(v=>/enhanced|premium|улучш|natural|siri/i.test(v.name))||V[0]};
A.radio=()=>{
  const list=A.fresh().filter(x=>["article","fact","news","book"].includes(x.kind)||x.body&&!["video","quiz","game","knownew"].includes(x.kind));if(!list.length)return A.toast("Новых статей пока нет");
  const el=h("div","radio"),art=h("div","ra-a"),head=h("div","ra-h"),line=h("div","ra-l"),ctl=h("div","ra-c"),pr=h("i","ra-p");el.setAttribute("role","dialog");el.setAttribute("aria-label","Слушать ленту");
  const ib=(ic,lb,fn,c="ib")=>{const b=btn(c,"",fn);b.innerHTML=ic;b.setAttribute("aria-label",lb);return b},arrow=d=>`<svg viewBox="0 0 24 24" fill="currentColor"><path d="${d>0?"M5 5v14l9-7zM16 5h2.600v14H16z":"M19 5v14l-9-7zM8 5H5.400v14H8z"}"/></svg>`,PAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.500" y="5" width="3.800" height="14" rx="1.200"/><rect x="13.700" y="5" width="3.800" height="14" rx="1.200"/></svg>';
  let n=0,k=0,L=[],on=true,dead=false,turn=0,rate=LS.get("sf.rate",1),lock=null;const voice=A.ruVoice;
  const show=()=>{line.innerHTML="";[-1,0,1].forEach(d=>{const t=L[k+d];if(t)line.append(h("p",d?d<0?"was":"nxt":"now",t))});pr.style.setProperty("--w",(L.length>1?k/(L.length-1)*100:0)+"%")};
  /* каждое предложение отдельной фразой: длинный текст браузеры обрывают */
  const say=()=>{const my=++turn;speechSynthesis.cancel();show();if(!on||dead)return;const u=new SpeechSynthesisUtterance(L[k]);u.lang="ru-RU";u.rate=rate;const v=voice();if(v)u.voice=v;u.onend=()=>{if(my!==turn||dead)return;if(k<L.length-1){k++;say()}else{done();open(n+1)}};u.onerror=e=>{if(my===turn&&!/interrupt|cancel/.test(e.error)){on=false;pp()}};speechSynthesis.speak(u)};
  const done=()=>{const it=list[n];A.learned(it,99);seen.add(it.id);LS.set("sf.seen",[...seen].slice(-6000));A.day("c")};
  const open=i=>{if(i>=list.length){close();return A.toast("Статьи закончились, новые будут утром")}n=Math.max(0,i);k=0;const it=list[n],my=n;el.style.cssText=ART.css(palOf(it.topic,n));art.innerHTML=ART.html(A.formOf(it),it.id);ART.focus(art);head.innerHTML="";head.append(h("span","",TOPICS[it.topic]?.n||""),h("b","",it.title));
    L=[...cut(it.title+(/[.!?…]$/.test(it.title)?"":".")),...cut(it.body),...cut(it.more)];say();
    if(it.long)fetch("longreads/"+encodeURIComponent(it.id)+".json").then(r=>r.ok?r.json():null).then(d=>{if(!d||my!==n||dead)return;const T=[];if(d.lead)T.push(...cut(d.lead));(d.sections||[]).forEach(s=>{if(s.h)T.push(s.h);(s.p||[]).forEach(p=>T.push(...cut(p)))});if(T.length>L.length-1&&k===0){L=[L[0],...T];show()}}).catch(()=>{});
    if(navigator.mediaSession)try{navigator.mediaSession.metadata=new MediaMetadata({title:it.title,artist:"Умная лента"})}catch(e){}};
  const pp=()=>{play.innerHTML=on?PAUSE:A.ICON.play;play.setAttribute("aria-label",on?"Пауза":"Слушать")},play=ib(PAUSE,"Пауза",()=>{on=!on;pp();if(on)say();else{turn++;speechSynthesis.cancel()}},"ra-pp"),sp=btn("ra-s",rate+"×",()=>{rate={1:1.25,1.25:1.5,1.5:.85,.85:1}[rate]||1;LS.set("sf.rate",rate);sp.textContent=String(rate).replace(".",",")+"×";if(on)say()});sp.textContent=String(rate).replace(".",",")+"×";sp.setAttribute("aria-label","Скорость");
  const sv=ib(A.ICON.save,"Сохранить",()=>{A.keep(list[n].id);A.toast("Сохранено на полку")});ctl.append(sp,ib(arrow(-1),"Назад",()=>{if(k>1){k=0;say()}else open(n-1)}),play,ib(arrow(1),"Следующая статья",()=>open(n+1)),sv);
  const x=ib(A.ICON.x,"Закрыть",()=>close());x.classList.add("ra-x");el.append(x,art,head,line,pr,ctl);document.body.append(el);
  const key=e=>{if(e.key==="Escape")close();if(e.key===" "&&e.target===document.body){e.preventDefault();play.click()}};addEventListener("keydown",key);
  navigator.wakeLock?.request("screen").then(w=>{lock=w;if(dead)w.release()}).catch(()=>{});
  function close(){if(dead)return;dead=true;turn++;speechSynthesis.cancel();lock?.release?.();removeEventListener("keydown",key);ART.focus(null);el.classList.add("bye");setTimeout(()=>el.remove(),220)}
  open(0)};
document.addEventListener("click",e=>{if(e.target.closest("[data-radio]"))A.radio()});
})();
