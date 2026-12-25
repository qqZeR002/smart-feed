/* Фоновая музыка ленты: подборки, мини-плеер и правило «никогда не поверх другого звука».
   Треки перечислены в music/list.js (его собирает scripts/build_music.py), сами файлы лежат в music/. */
(()=>{
const {LS,ICON,toast,esc}=window.APP,{lists,tracks}=window.MUSIC,{h,btn}=PLAY,$=id=>document.getElementById(id);
const st=Object.assign({on:!navigator.connection?.saveData,pl:"light",vol:.7,heard:{}},LS.get("sf.music",{})),keep=()=>LS.set("sf.music",st);
const T=tracks.map(([pl,id,n,orig,by,lic,src,sec])=>({pl,id,n,orig,by,lic,src,sec})),of=pl=>pl==="all"?T:T.filter(t=>t.pl===pl);
if(st.pl!=="all"&&!lists.some(l=>l[0]===st.pl))st.pl="light";
const a=new Audio();a.preload="none";a.loop=false;
/* iPhone не даёт странице менять громкость: там музыка просто встаёт на паузу, без затухания */
const canVol=(()=>{a.volume=.5;const ok=a.volume===.5;a.volume=ok?0:1;return ok})();
let cur=null,back=[],why="",free=0,fails=0,busy=false,ui=null,fade=0;
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;

/* ---------- очередь: трек не повторяется, пока не прозвучит вся подборка ---------- */
function pick(){let was=st.heard[st.pl]||[],L=of(st.pl).filter(t=>!was.includes(t.id));
  if(!L.length){was=[];L=of(st.pl);if(L.length>1)L=L.filter(t=>t!==cur)}st.heard[st.pl]=was;return L[Math.random()*L.length|0]}
function load(t){if(cur)back=[...back,cur].slice(-50);set(t)}
function set(t){clearInterval(fade);stop=false;cur=t;for(const k of new Set([st.pl,t.pl,"all"])){const l=st.heard[k]=st.heard[k]||[];if(!l.includes(t.id))l.push(t.id)}keep();
  a.src=`music/${t.id}.m4a`;if(canVol)a.volume=0;
  if("mediaSession" in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:t.n,artist:t.by,album:"Умная лента",artwork:[{src:"icon-512.png",sizes:"512x512",type:"image/png"}]})}catch(e){}
  draw()}
const next=()=>{load(pick());st.on=true;keep();run()},prev=()=>{const t=back.pop();if(t)set(t);else a.currentTime=0;st.on=true;keep();run()};
function toggle(v=!st.on){st.on=v;free=0;keep();tick();draw()}

/* ---------- кто сейчас звучит: возвращает причину молчать или пустую строку ---------- */
const HUSH={video:"Молчит, пока идёт ролик",voice:"Молчит, пока идёт чтение вслух",scene:"Молчит, пока звучит сцена",game:"Молчит: в этой игре нужно слушать"};
function other(){
  if(document.hidden||$("onb").classList.contains("on"))return"away";
  if("speechSynthesis" in window&&(speechSynthesis.speaking||speechSynthesis.pending))return"voice";
  if(D3.snd?.busy?.())return"scene";
  const g=$("game");if(g.classList.contains("on")){if(g.dataset.g==="simon")return"game";if(g.querySelector("iframe"))return"video"}
  const{c,p,on}=window.APP.media();if(!c?.isConnected||!on)return"";
  const box=c.querySelector(".vbox");if(!box)return"";
  if(p){let s=-1;try{s=p.getPlayerState?.()??-1}catch(e){}return s===2||s===0||s===5&&!c.classList.contains("vid")?"":"video"}
  if(box.querySelector("iframe"))return"video";
  /* ролик ещё загружается: молчим заранее, чтобы звук не наложился на первую секунду */
  return c.classList.contains("vid")&&box.querySelector(".ph button")?"video":""}

/* ---------- пуск, пауза, плавная громкость ---------- */
function to(v,then){clearInterval(fade);if(!canVol){then?.();return}const step=(v-a.volume)/8;let n=0;if(Math.abs(step)<.001){a.volume=v;then?.();return}
  fade=setInterval(()=>{n++;a.volume=Math.min(1,Math.max(0,n<8?a.volume+step:v));if(n>=8){clearInterval(fade);then?.()}},v?70:28)}
async function run(){if(busy||!st.on||other())return;if(!cur)load(pick());
  if(!a.paused)return;busy=true;const t=cur;
  try{await a.play();fails=0;stop=false;if(!st.on||other())hush();else{to(st.vol);if(!LS.get("sf.music.hi",0)){LS.set("sf.music.hi",1);toast("Играет музыка. Сменить или выключить: значок вверху")}}}
  catch(e){/* NotAllowedError: ждём первого касания; AbortError: трек сменили на ходу */if(!["NotAllowedError","AbortError"].includes(e.name))broken(t)}
  busy=false;draw()}
let stop=false;
function hush(){if(a.paused||stop)return;stop=true;to(0,()=>{a.pause();stop=false;draw()})}
/* файл не загрузился: пробуем другой, но не бесконечно */
function broken(t){if(t!==cur)return;if(++fails<4)setTimeout(()=>{if(t===cur){load(pick());run()}},900*fails);else{fails=0;free=Date.now()+60000;cur=null}}
function tick(){const w=other(),now=Date.now();if(w!==why){if(!w)free=Math.max(free,now+900);why=w;draw()}
  if(!st.on||w){hush();return}
  if(stop){if(now>=free){stop=false;to(st.vol)}return}
  if(a.paused&&now>=free)run()}
setInterval(tick,140);
document.addEventListener("visibilitychange",()=>{if(document.hidden){clearInterval(fade);stop=false;a.pause()}else tick()});
/* браузер разрешает звук только после касания */
for(const ev of["pointerup","touchend","click","keydown"])addEventListener(ev,()=>{if(st.on&&a.paused&&Date.now()>=free)run()},{passive:true});
a.addEventListener("ended",()=>{load(pick());run()});
a.addEventListener("error",()=>{if(a.src&&cur)broken(cur)});
a.addEventListener("timeupdate",()=>{if(ui)ui.bar.style.transform=`scaleX(${Math.min(1,a.currentTime/(a.duration||cur?.sec||1))})`});
if("mediaSession" in navigator)for(const [k,f] of[["play",()=>toggle(true)],["pause",()=>toggle(false)],["nexttrack",next],["previoustrack",prev]])try{navigator.mediaSession.setActionHandler(k,f)}catch(e){}

/* ---------- значок и плеер ---------- */
const S=d=>`<svg viewBox="0 0 24 24" fill="currentColor">${d}</svg>`,NEXT=S('<path d="M5 5.500v13l9.500-6.500z"/><rect x="16.500" y="5.500" width="2.600" height="13" rx="1.200"/>'),PREV=S('<path d="M19 5.500v13L9.500 12z"/><rect x="4.900" y="5.500" width="2.600" height="13" rx="1.200"/>'),PAUSE=S('<rect x="6.500" y="5" width="3.800" height="14" rx="1.300"/><rect x="13.700" y="5" width="3.800" height="14" rx="1.300"/>');
const NOTE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.500V6l10-2v11.500"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/><path class="mus-no" d="M4 4l16 16"/></svg>';
const b=$("mus");b.innerHTML=`${NOTE}<i class="mus-eq"><u></u><u></u><u></u></i>`;b.onclick=open;
document.addEventListener("click",e=>{if(e.target.closest("[data-music]"))open()});
const playing=()=>st.on&&!a.paused&&!stop;
function draw(){b.classList.toggle("off",!st.on);b.classList.toggle("play",playing());b.setAttribute("aria-label",st.on?`Музыка: ${cur?.n||"включена"}`:"Музыка выключена");
  if(!ui)return;ui.n.textContent=cur?.n||"Музыка";ui.by.textContent=st.on&&HUSH[why]||(cur?cur.by==="Умная лента"?"Сочинено для этой ленты":cur.by:"Выбери подборку");
  ui.pp.innerHTML=st.on?PAUSE:ICON.play;ui.pp.setAttribute("aria-label",st.on?"Выключить музыку":"Включить музыку");
  ui.L.forEach(x=>x.setAttribute("aria-pressed",x.dataset.p===st.pl));ui.R.querySelectorAll("button").forEach(x=>x.setAttribute("aria-current",x.dataset.id===cur?.id))}
function open(){const n=h("div","mus"),top=h("div","mus-now"),n1=h("h2",""),by=h("p",""),bar=h("i",""),line=h("div","mus-line"),ctl=h("div","mus-ctl"),L=h("div","mus-pl"),d=h("p","mus-d"),R=h("div","mus-l");
  const ib=(html,label,f,c="")=>{const x=btn("mus-b"+c,"",f);x.innerHTML=html;x.setAttribute("aria-label",label);return x};
  line.append(bar);const pp=ib("","",()=>toggle()," mus-pp");ctl.append(ib(PREV,"Предыдущий трек",prev),pp,ib(NEXT,"Следующий трек",next));top.append(n1,by,line,ctl);
  if(canVol){const v=h("input","mus-v");v.type="range";v.min=.1;v.max=1;v.step=.05;v.value=st.vol;v.setAttribute("aria-label","Громкость музыки");v.oninput=()=>{st.vol=+v.value;keep();if(playing()){clearInterval(fade);a.volume=st.vol}};top.append(v)}
  const rows=()=>{const l=lists.find(l=>l[0]===st.pl);d.textContent=l?l[2]:"Все подборки подряд, в случайном порядке";R.innerHTML="";for(const t of of(st.pl)){const x=btn("mus-r","",()=>{load(t);st.on=true;keep();run()});x.dataset.id=t.id;x.append(h("b","",t.n),h("em","",mmss(t.sec)));R.append(x)}};
  const chips=[...lists,["all","Всё вперемешку"]].map(([k,t])=>{const x=btn("chip",t,()=>{if(st.pl!==k){st.pl=k;rows();next()}else toggle(true)});x.dataset.p=k;return x});L.append(...chips);
  const cr=h("details","mus-cr"),src=s=>{const m=/^(.*?) (https:\/\/\S+)$/.exec(s);return m?`<a href="${esc(m[2])}" target="_blank" rel="noopener">${esc(m[1])}</a>`:esc(s)},by2={};for(const t of T)if(t.src)(by2[`${t.by}|${t.src}|${t.lic}`]??=[]).push(t.orig);
  cr.innerHTML=`<summary>Авторы и лицензии</summary><p>Громкость выровнена, длинные записи сокращены.</p>${Object.entries(by2).map(([k,o])=>{const[w,s,l]=k.split("|"),m=/^CC (BY(?:-SA)?) ([\d.]+)/.exec(l),u=m?`https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/`:/CC0/.test(l)?"https://creativecommons.org/publicdomain/zero/1.0/":"";
    return`<p><b>${esc(w)}</b>, ${src(s)}, ${u?`<a href="${u}" target="_blank" rel="noopener">${esc(l)}</a>`:esc(l)}: ${o.map(esc).join(", ")}</p>`}).join("")}`;
  n.append(top,L,d,R,cr);rows();ui={n:n1,by,bar,pp,L:chips,R};PLAY.sheet(document.body,n);draw();
  L.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:"nearest",inline:"center"});
  const w=setInterval(()=>{if(!n.isConnected){clearInterval(w);if(ui?.n===n1)ui=null}},500)}
draw();
window.MUSIC.dbg=()=>({on:st.on,pl:st.pl,id:cur?.id,paused:a.paused,vol:a.volume,t:a.currentTime,why,heard:st.heard});
})();
