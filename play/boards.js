/* Шахматы и шашки против компьютера. Правила и расчёт хода в ai.js, здесь доска и управление. */
(function(){
"use strict";
const {rnd,h,btn,add,plural}=PLAY,FX=new Proxy({},{get:(_,k)=>(...a)=>PLAY.FX[k](...a)});const Ch=Rules.chess,Dr=Rules.checkers;
const bar=(...b)=>{const e=h("div","p-bar");e.append(...b);return e};
const SH={
 1:'<circle cx="22.5" cy="13" r="6"/><path d="M17 20h11l-2 3c0 5 3 8 6 11H13c3-3 6-6 6-11z"/><path d="M10 34h25v5H10z"/>',
 2:'<path d="M13 34c0-9 9-11 9-17l-7 5-5-1-1-5 8-9 1-4 4 3c9 0 13 8 13 28z"/><path d="M10 34h26v5H10z"/><circle class="ey" cx="19.500" cy="12.500" r="1.5"/>',
 3:'<circle cx="22.500" cy="7" r="3"/><path d="M22.500 10c7 5 9 9 9 13 0 3-2 5-4 6v5h-10v-5c-2-1-4-3-4-6 0-4 2-8 9-13z"/><path d="M10 34h25v5H10z"/><path class="ln" d="M22.500 15v9M18.500 19h8"/>',
 4:'<path d="M12 8h5v4h3V8h5v4h3V8h5v9l-4 3v11l3 3H13l3-3V20l-4-3z"/><path d="M10 34h25v5H10z"/>',
 5:'<circle cx="7" cy="13" r="2.500"/><circle cx="15" cy="9" r="2.500"/><circle cx="22.500" cy="7.500" r="2.500"/><circle cx="30" cy="9" r="2.500"/><circle cx="38" cy="13" r="2.500"/><path d="M8 15l6 7 2-11 6.500 10L29 11l2 11 6-7-4 19H12z"/><path d="M10 34h25v5H10z"/>',
 6:'<path d="M21 3h3v4h4v3h-4v4h-3v-4h-4V7h4z"/><path d="M22.500 14c3 0 4 3 3 6 5-4 13-2 13 4 0 5-4 7-6 10H12c-2-3-6-5-6-10 0-6 8-8 13-4-1-3 0-6 3.500-6z"/><path d="M10 34h25v5H10z"/>'};
const piece=v=>`<svg class="pc ${v>0?"w":"b"}" width="45" height="45" viewBox="0 0 45 45">${SH[Math.abs(v)]}</svg>`;
PLAY.piece=piece;
/* расчёт хода в отдельном потоке; если он недоступен, считаем здесь */
let W=null,seq=0;const wait={};
function ask(game,st,lv,hist){return new Promise(res=>{const id=++seq,here=()=>setTimeout(()=>res(Rules.think(game,st,lv,hist)),30);
  try{if(!W){W=new Worker("play/ai.js");W.onmessage=e=>{const f=wait[e.data.id];delete wait[e.data.id];f&&f(e.data.m)};W.onerror=()=>{W=0;for(const k in wait){const f=wait[k];delete wait[k];f(null,1)}}}
    if(!W)return here();wait[id]=(m,bad)=>bad?here():res(m);W.postMessage({id,game,st,lv,hist})}catch(e){W=0;here()}})}
const pause=t0=>new Promise(r=>setTimeout(r,Math.max(0,550-(Date.now()-t0))));

/* ---------- шахматы ---------- */
const NAME={1:"пешка",2:"конь",3:"слон",4:"ладья",5:"ферзь",6:"король"};
add({id:"chess",t:"logic",n:"Шахматы против компьютера",d:"Сыграй полную партию против компьютера. Он подстраивается под твой уровень.",
 how:"Нажми на свою фигуру, и точки покажут, куда она может пойти. Цель: поставить мат королю соперника. Партия сохраняется, её можно доиграть позже. После каждой победы компьютер играет сильнее.",
 run(box,end,ctx){const z=ctx.saved||{f:Ch.start,me:PLAY.st("chess").n%2?-1:1,h:[],un:[],last:null};ctx.save(z);let s=Ch.from(z.f),sel=-1,over=false,busy=false,prom=null,mvd=null;const at=i=>cells.find(b=>+b.dataset.i===i);
  const g=h("div","bd"),msg=h("p","p-msg"),cap=h("div","caps");const sq=i=>z.me>0?i:7-i;
  const cells=Array.from({length:64},(_,n)=>{const r=sq(n>>3),f=sq(n&7),i=r*16+f,b=btn("bq"+((r+f)%2?" dk":""),"",()=>tap(i));b.dataset.i=i;g.append(b);return b});
  const status=()=>{const M=Ch.moves(s);if(!M.length)return Ch.check(s)?(s.t===z.me?"lose":"win"):"pat";if(s.h>=100)return"50";const k=Ch.key(s);if(z.h.filter(x=>x===k).length>=3)return"rep";
    const m=[];for(let i=0;i<120;i++)if(!(i&136)&&s.b[i]&&Math.abs(s.b[i])<6)m.push(Math.abs(s.b[i]));if(!m.length||m.length===1&&(m[0]===2||m[0]===3))return"mat";return""};
  const draw=()=>{const M=sel>=0?Ch.moves(s).filter(m=>m.f===sel):[],chk=Ch.check(s);cells.forEach(b=>{const i=+b.dataset.i,v=s.b[i];b.innerHTML=v?piece(v):"";b.classList.toggle("sel",i===sel);b.classList.toggle("last",!!z.last&&z.last.includes(i));b.classList.toggle("chk",chk&&v===s.t*6);
      const m=M.find(x=>x.t===i);b.classList.toggle("to",!!m&&!m.v);b.classList.toggle("hit",!!m&&!!m.v);b.setAttribute("aria-label","abcdefgh"[i&7]+(8-(i>>4))+(v?" "+(v>0?"белые, ":"чёрные, ")+NAME[Math.abs(v)]:""))});
    if(mvd){PLAY.glide(at(mvd[1]).firstElementChild,mvd.map(at));mvd=null}
    let d=0;const V=[0,1,3,3,5,9,0];for(let i=0;i<120;i++)if(!(i&136)&&s.b[i])d+=Math.sign(s.b[i])*V[Math.abs(s.b[i])];d*=z.me;cap.textContent=`Ты играешь ${z.me>0?"белыми":"чёрными"}. ${d>0?`Перевес у тебя: +${d}`:d<0?`Перевес у компьютера: +${-d}`:"Силы равны"}`;
    msg.textContent=over?"":busy?"Компьютер думает…":chk?"Тебе шах. Защити короля.":"Твой ход."};
  const make=m=>{mvd=[m.f,m.t];m.v?FX.clear(0):FX.place();z.un.push([z.f,z.last]);z.un=z.un.slice(-40);Ch.make(s,m);z.f=Ch.fen(s);z.last=[m.f,m.t];z.h.push(Ch.key(s));z.h=z.h.slice(-100);sel=-1;ctx.save(z)};
  const fin=r=>{over=true;draw();const T={win:["Мат! Ты победил",true,"В следующей партии компьютер будет сильнее."],lose:["Мат. Победил компьютер",false,"Попробуй ещё раз: в каждой партии позиции новые."],pat:["Пат, ничья",false,"Королю некуда ходить, но шаха нет."],"50":["Ничья",false,"50 ходов без взятий и ходов пешками."],rep:["Ничья",false,"Позиция повторилась три раза."],mat:["Ничья",false,"Фигур для мата не хватает."],res:["Ты сдался",false,"Иногда это тоже решение."]}[r];setTimeout(()=>end(T[0],null,{win:T[1],text:T[2]}),900)};
  const comp=async()=>{busy=true;draw();const t0=Date.now(),m=await ask("chess",z.f,ctx.lv,z.h.slice(-12));await pause(t0);if(over)return;busy=false;if(m)make(m);const r=status();r?fin(r):draw()};
  const go=m=>{make(m);const r=status();if(r)return fin(r);comp()};
  const tap=i=>{if(over||busy||prom)return;const M=Ch.moves(s),c=M.filter(m=>m.f===sel&&m.t===i);if(c.length>1){prom=h("div","prom");prom.append(h("span","","В кого превратить пешку?"));c.forEach(m=>{const b=btn("bq","",()=>{prom.remove();prom=null;go(m)});b.innerHTML=piece(z.me*m.p);b.setAttribute("aria-label",NAME[m.p]);prom.append(b)});g.after(prom);return}
    if(c.length)return go(c[0]);sel=s.b[i]*z.me>0&&i!==sel?i:-1;draw();if(sel>=0&&!M.some(m=>m.f===sel))msg.textContent="Этой фигурой сейчас пойти нельзя."};
  const back=()=>{if(over||busy||prom||z.un.length<2)return;let n=2;while(n--){const u=z.un.pop();z.f=u[0];z.last=u[1];z.h.pop()}s=Ch.from(z.f);sel=-1;ctx.save(z);draw()};
  let sure=0;const gv=btn("p-b","Сдаться",()=>{if(over)return;if(!sure){sure=1;gv.textContent="Точно сдаться?";setTimeout(()=>{sure=0;gv.textContent="Сдаться"},3000)}else fin("res")});
  box.append(cap,g,msg,bar(btn("p-b","Вернуть ход",back),gv));draw();if(s.t!==z.me)comp();return()=>{over=true}}});

/* ---------- русские шашки ---------- */
add({id:"checkers",t:"logic",n:"Шашки против компьютера",d:"Полная партия в русские шашки. После победы он играет сильнее.",
 how:"Ходи по диагонали вперёд. Если можно бить, бить обязательно, и назад тоже. Шашка, дошедшая до последнего ряда, становится дамкой и ходит на любое расстояние. Выиграет тот, кто заберёт или запрёт все шашки соперника.",
 run(box,end,ctx){const z=ctx.saved||{s:Dr.start(),me:PLAY.st("checkers").n%2?-1:1,h:[],un:[],q:0,last:null};ctx.save(z);let sel=-1,path=[],over=false,busy=false,mvd=null;const at=i=>cells.find(b=>+b.dataset.i===i);
  const g=h("div","bd dr"),msg=h("p","p-msg"),cap=h("div","caps"),sq=i=>z.me>0?i:63-i;const cells=Array.from({length:64},(_,n)=>{const i=sq(n),b=btn("bq"+(((i>>3)+(i&7))%2?" dk":""),"",()=>tap(i));b.dataset.i=i;g.append(b);return b});
  const mine=()=>Dr.moves(z.s),match=()=>mine().filter(m=>path.every((x,k)=>m.p[k]===x));
  const draw=()=>{const my=!busy&&!over&&z.s.t===z.me,M=my?mine():[],C=path.length?match():[],must=M.length&&M[0].e.length,nx=new Set(C.map(m=>m.p[path.length])),eaten=C[0]&&path.length>1?C[0].e.slice(0,path.length-1):[];
    cells.forEach(b=>{const i=+b.dataset.i;let v=z.s.b[i];if(path.length>1){if(i===path[0])v=0;if(i===path[path.length-1])v=z.s.b[path[0]]}b.innerHTML=v?`<i class="ds ${v>0?"w":"b"}${Math.abs(v)>1?" k":""}${eaten.includes(i)?" gone":""}">${Math.abs(v)>1?"♛":""}</i>`:"";
      b.classList.toggle("sel",path.length>0&&i===path[path.length-1]);b.classList.toggle("to",nx.has(i));b.classList.toggle("can",!path.length&&!!must&&M.some(m=>m.p[0]===i));b.classList.toggle("last",!!z.last&&z.last.includes(i));b.setAttribute("aria-label","abcdefgh"[i&7]+(8-(i>>3))+(v?v>0?", белая":", чёрная":""))});
    if(mvd){PLAY.glide(at(mvd.at(-1)).firstElementChild,mvd.map(at));mvd=null}
    const n=t=>z.s.b.filter(x=>x*t>0).length;cap.textContent=`Ты играешь ${z.me>0?"белыми":"чёрными"}. У тебя ${n(z.me)}, у компьютера ${n(-z.me)}.`;msg.textContent=over?"":busy?"Компьютер думает…":path.length>1?"Бей дальше: нажми на следующую клетку.":must?"Нужно бить. Подсвечены шашки, которые могут это сделать.":"Твой ход."};
  const key=()=>z.s.b.join("")+z.s.t;
  const make=m=>{mvd=z.s.t===z.me&&m.p.length>2?m.p.slice(-2):m.p;m.e.length?FX.clear(Math.min(4,m.e.length-1)):FX.place();z.un.push([z.s,z.last,z.q]);z.un=z.un.slice(-40);const man=Math.abs(z.s.b[m.p[0]])===1;z.s=Dr.make(z.s,m);z.q=m.e.length||man?0:z.q+1;z.last=[m.p[0],m.p[m.p.length-1]];z.h.push(key());z.h=z.h.slice(-60);path=[];ctx.save(z)};
  const status=()=>!Dr.moves(z.s).length?(z.s.t===z.me?"lose":"win"):z.q>=30||z.h.filter(x=>x===key()).length>=3?"draw":"";
  const fin=r=>{over=true;draw();const T={win:["Ты победил",true,"В следующей партии компьютер будет сильнее."],lose:["Победил компьютер",false,"Попробуй ещё раз: в каждой партии позиции новые."],draw:["Ничья",false,"Позиция повторилась или долго не было взятий."],res:["Ты сдался",false,"Иногда это тоже решение."]}[r];setTimeout(()=>end(T[0],null,{win:T[1],text:T[2]}),800)};
  const comp=async()=>{busy=true;draw();const t0=Date.now(),m=await ask("checkers",z.s,ctx.lv,z.h.slice(-12));await pause(t0);if(over)return;busy=false;if(m)make(m);const r=status();r?fin(r):draw()};
  const tap=i=>{if(over||busy)return;const C=path.length?match():[];const n=C.filter(m=>m.p[path.length]===i);if(n.length){path.push(i);const full=n.find(m=>m.p.length===path.length);if(full){make(full);const r=status();if(r)return fin(r);return comp()}return draw()}
    if(path.length>1)return;if(z.s.b[i]*z.me>0&&path[0]!==i){if(mine().some(m=>m.p[0]===i)){path=[i];return draw()}path=[];draw();msg.textContent=mine()[0]?.e.length?"Сейчас обязательно бить. Выбери подсвеченную шашку.":"Этой шашкой сейчас пойти нельзя.";return}path=[];draw()};
  const back=()=>{if(over||busy||z.un.length<2)return;let n=2;while(n--){const u=z.un.pop();[z.s,z.last,z.q]=u;z.h.pop()}path=[];ctx.save(z);draw()};
  let sure=0;const gv=btn("p-b","Сдаться",()=>{if(over)return;if(!sure){sure=1;gv.textContent="Точно сдаться?";setTimeout(()=>{sure=0;gv.textContent="Сдаться"},3000)}else fin("res")});
  box.append(cap,g,msg,bar(btn("p-b","Вернуть ход",back),gv));draw();if(z.s.t!==z.me)comp();return()=>{over=true}}});
})();
