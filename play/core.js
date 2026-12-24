/* Мини-игры и квизы: общий движок.
   Отвечает за три вещи: сложность (подстраивается под человека отдельно в каждом виде: получается, растёт, не получается, снижается),
   отсутствие повторов (использованные вопросы, слова и поля помнит устройство) и сохранение недоигранного.
   Игра: {id, t:"quiz"|"logic"|"fun", n, d, how, inline, run(box,end,ctx)}; вопросы лежат в bank/*.txt. */
(function(){
"use strict";
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const h=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const btn=(cls,txt,fn)=>{const b=h("button",cls,txt);b.type="button";b.onclick=fn;return b};
const hash=s=>{let x=2166136261;for(const c of String(s)){x^=c.charCodeAt(0);x=Math.imul(x,16777619)}return (x>>>0).toString(36)};
const plural=(n,a,b,c)=>{const m=n%100,k=n%10;return m>10&&m<20?c:k===1?a:k>1&&k<5?b:c};

/* ---------- состояние ---------- */
const KEY="sf.play";
let S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
S.k=S.k||{};S.sv=S.sv||{};S.sh=S.sh||{};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* w: сила игрока в этом виде игр (0 новичок). Новый вид начинаем не с нуля, а с учётом успехов в остальных */
const skill=()=>{const a=Object.values(S.k).filter(k=>k.n>1).map(k=>k.w);return a.length>2?Math.min(3,a.reduce((x,y)=>x+y,0)/a.length*.6):0};
const st=id=>S.k[id]=S.k[id]||{n:0,w:Math.round(skill()*10)/10,u:[]};
/* высший уровень: дальше игра уже не умеет становиться труднее, поэтому и число не растёт */
const MAX={real:7,sling:10,turn:10,slice:9,queens:10,zip:10,tango:10,arrows:10,patches:10,blocks:12,planets:9,price:7,google:7,people:7,films:7,height:7,peaks:7,mass:7,speed:7,kcal:7,popul:7,born:5,odd:9,match:7,diff:7,nono:8,water:7,mines:9,sudoku:10,mahjong:20,cross:11,scan:12,assoc:10,detect:9,fill:9,mate:9,chess:11,checkers:11,memory:5,lights:5,fact:11,hist:11,sci:11,riddle:11,tf:11,schulte:10,sea:8,four:10,reversi:10,code:8,pipes:10,stroke:12,futo:9,fifteen:11,change:8,snake:9};
const top=id=>MAX[id]||8;
const level=id=>Math.min(top(id),1+Math.floor(st(id).w+1e-6));
const move=(id,d)=>{const s=st(id);s.w=Math.max(0,Math.min(top(id)-.5,Math.round((s.w+d)*100)/100));store()};
const usedSets={};
const usedSet=id=>usedSets[id]=usedSets[id]||new Set(st(id).u);
const isUsed=(id,x)=>usedSet(id).has(hash(x));
const use=(id,x)=>{const k=hash(x),s=usedSet(id);if(s.has(k))return;s.add(k);st(id).u.push(k);store()};
/* новое поле, которого этот человек ещё не видел */
function fresh(id,make,sig){let g;for(let i=0;i<30;i++){g=make(i);if(g&&!isUsed(id,sig(g))){use(id,sig(g));return g}}return g}
/* p от 0 до 1: насколько хорошо справился (угадывание наугад даёт 0). Цель: держать человека там, где трудно, но получается */
function done(id,p){const s=st(id),old=level(id);s.n++;s.r=p>=.5?Math.max(1,(s.r||0)+1):p<.25?Math.min(-1,(s.r||0)-1):0;
  let d=p>=.85?1:p>=.5?.5:p>=.25?0:-.6;if(s.r>2)d+=.4;if(s.r<-1)d-=.4;delete S.sv[id];move(id,d);return level(id)-old}
/* долго не играл в этот вид: возвращаемся чуть мягче */
const rest=id=>{const t=st(id).t;if(t&&Date.now()-t>12096e5)move(id,-.5);st(id).t=Date.now();store()};

/* ---------- банки вопросов ---------- */
const cache={};
const text=f=>cache[f]=cache[f]||fetch("play/"+f).then(r=>{if(!r.ok)throw 0;return r.text()}).catch(e=>{delete cache[f];throw e});
const rows=async f=>(await text("bank/"+f+".txt")).split("\n").map(l=>l.trim()).filter(l=>l&&l[0]!=="#");
let geoP;const geo=()=>geoP=geoP||Promise.all([text("geo.json"),rows("countries")]).then(([g,r])=>{const G=JSON.parse(g),L=[];let part="";
  for(const l of r){if(l[0]==="="){part=l.slice(1);continue}const [c,n,cap,d]=l.split("|");L.push({c,n,cap,d:+d,part,...(G[c]||{})})}return L}).catch(e=>{geoP=null;throw e});
/* n заданий, которых ещё не было, вокруг уровня игрока: начинаем чуть проще, заканчиваем чуть сложнее */
/* в этих банках есть и шестая, самая трудная ступень */
const DEEP=["fact","hist","sci","riddle","tf"];
const target=id=>Math.min(DEEP.includes(id)?5.6:4.6,1.3+st(id).w*.42);
function pick(id,items,n,key,d=x=>x.d){
  /* слишком лёгкое для этого уровня не предлагаем, даже если трудное кончилось */
  const T=target(id),left=shuffle(items.filter(x=>!isUsed(id,key(x))&&d(x)>T-1.8));if(left.length<Math.min(4,n))return [];
  const out=[];n=Math.min(n,left.length);
  for(let i=0;i<n;i++){const t=T-.8+1.7*(n>1?i/(n-1):.5);let b=0,bd=99;left.forEach((x,k)=>{const e=Math.abs(d(x)-t)+Math.random()*.6;if(e<bd){bd=e;b=k}});out.push(left.splice(b,1)[0])}
  return out.sort((a,b)=>d(a)-d(b));
}

/* ---------- какая игра следующая: давно не попадавшиеся вперёд, виды чередуются ---------- */
const G=[];
const add=(...g)=>{G.push(...g)};
/* сравнения («что дороже», «кто тяжелее») идут отдельным видом vs: каждая четвёртая игра, и начинаем с них */
const FIRST=["real","sling","turn","slice","blocks","queens","planets","arrows","chess","sea","checkers","cross","scan","sudoku","mahjong","price","google","flags"];
const PLAN=["vs","logic","quiz","logic","vs","quiz","fun","logic"];
const kind=g=>g.vs?"vs":g.t;
const seq=()=>{const q={vs:[],quiz:[],logic:[],fun:[]};
  /* раньше всех то, чего человек ещё не видел, а среди невиденного главные игры */
  const rank=g=>S.sh[g.id]||(FIRST.includes(g.id)?0:1);
  shuffle(G.filter(g=>!g.topic&&!g.breath&&!S.sh["x-"+g.id])).sort((a,b)=>rank(a)-rank(b)).forEach(g=>q[kind(g)].push(g));
  let i=G.some(g=>g.vs&&S.sh[g.id])?S.i||0:0;
  return()=>{let g;for(let k=0;k<PLAN.length&&!g;k++){const t=PLAN[i++%PLAN.length];if(q[t].length){g=q[t].shift();q[t].push(g)}}return g}};
/* следующая игра в чередовании идёт после той, которую только что увидели */
const shown=id=>{S.sh[id]=Date.now();const t=kind(G.find(g=>g.id===id)||{}),n=PLAN.length;for(let k=0;k<n;k++){const j=((S.i||0)+k)%n;if(PLAN[j]===t){S.i=(j+1)%n;break}}store()};
/* игры по теме карточек: сначала те, что давно не показывались */
const byTopic=k=>G.filter(g=>g.topic===k&&!S.sh["x-"+g.id]).sort((a,b)=>(S.sh[a.id]||0)-(S.sh[b.id]||0));
const exhausted=id=>{S.sh["x-"+id]=Date.now();store()};
/* банк пополняется каждый день: раз в сутки снова пробуем виды, где вопросы кончились */
for(const k in S.sh)if(k.slice(0,2)==="x-"&&Date.now()-S.sh[k]>864e5)delete S.sh[k];

/* фигура плавно переезжает на новую клетку: el уже стоит на месте, pts это клетки пути */
const glide=(el,pts)=>{if(!el||!el.animate||pts.length<2)return;const z=el.parentElement.getBoundingClientRect(),K=pts.map(c=>{const r=c.getBoundingClientRect();return{transform:`translate(${r.left-z.left}px,${r.top-z.top}px)`}});el.parentElement.style.zIndex=6;el.animate(K,{duration:190*(pts.length-1)+70,easing:pts.length>2?"ease-in-out":"cubic-bezier(.3,.7,.2,1)"}).onfinish=()=>{if(el.parentElement)el.parentElement.style.zIndex=""}};
window.PLAY={glide,top,move,rest,target,rnd,shuffle,h,btn,hash,plural,S,store,st,level,isUsed,use,fresh,done,rows,geo,pick,G,add,seq,byTopic,shown,exhausted,
  get:id=>G.find(g=>g.id===id),saved:id=>S.sv[id],save:(id,v)=>{S.sv[id]=v;store()}};
})();

/* ---------- звук и вибрация: короткие синтезированные звуки, ничего не загружаем ---------- */
(()=>{
let ac,sw;const on=()=>{try{return JSON.parse(localStorage.getItem("sf.fx"))??true}catch(e){return true}};
const ctx=()=>{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A()}if(ac.state==="suspended")ac.resume();return ac};
/* тон: частота, длительность, громкость, задержка, форма, куда скользит */
function tone(f,d,v=.12,t=0,w="sine",to){const a=ctx();if(!a)return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=w;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.004);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(a.destination);o.start(s);o.stop(s+d+.02)}
function tick(v=.1,f=1800,d=.03,t=0){const a=ctx();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();s.buffer=b;q.type="bandpass";q.frequency.value=f;q.Q.value=1.1;g.gain.value=v;s.connect(q).connect(g).connect(a.destination);s.start(a.currentTime+t)}
/* Android вибрирует напрямую, iPhone отдаёт щелчок через системный переключатель */
function buzz(p){try{if(navigator.vibrate){navigator.vibrate(p);return}if(!sw){sw=document.createElement("label");sw.style.cssText="position:fixed;left:-99px;opacity:0;pointer-events:none";sw.ariaHidden="true";sw.innerHTML='<input type="checkbox" switch tabindex="-1">';document.body.append(sw)}sw.click()}catch(e){}}
const S={beat:()=>{tone(62,.13,.3,0,"sine",44);tone(78,.1,.2,.26,"sine",52);buzz(12)},/* струна: основной тон и обертоны со своей громкостью */str:(f,A)=>{A.forEach((v,i)=>{if(v>.0015)tone(f*(i+1),2.2/(1+i*.4),v)});buzz(8)},note:(f,v=.05,d=.6)=>{tone(f,d,v);tone(f*2,d*.5,v*.25)},steel:v=>{tone(2100,.09,.05*v);tone(3370,.06,.03*v);tick(.1*v,4200,.012);buzz(6)},tap:()=>{tick(.09,2200,.02);buzz(6)},place:()=>{tone(210,.09,.16,0,"sine",130);tick(.12,900,.03);buzz(10)},slide:()=>tick(.07,700,.09),pick:()=>{tone(420,.05,.06,0,"sine",520);buzz(6)},
 ok:()=>{tone(660,.12,.1);tone(990,.2,.09,.07);buzz([8,40,12])},bad:()=>{tone(180,.16,.13,0,"triangle",120);buzz([24,50,24])},pour:()=>{for(let i=0;i<7;i++)tone(300+i*55+Math.random()*40,.07,.045,i*.05)},
 clear:n=>{const b=[523,587,659,784,880,1047][Math.min(5,n||0)];tone(b,.16,.1);tone(b*1.5,.26,.08,.06);tick(.1,3000,.06);buzz([10,30,16])},coin:n=>tone(440*Math.pow(1.122,n||0),.12,.09,0,"triangle"),
 win:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.42,.09,i*.085,"triangle"));buzz([12,60,12,60,30])},lose:()=>{[392,330,262].forEach((f,i)=>tone(f,.34,.08,i*.13,"triangle"));buzz([30,60,30])}};
const FX={};for(const k in S)FX[k]=(...a)=>{if(on())try{S[k](...a)}catch(e){}};
window.FX=FX;PLAY.FX=FX;
})();
