/* Мини-игры для «Умной ленты». Работают и пальцем (iPhone), и мышкой/клавиатурой (Mac).
   Каждая игра: {id, n (название), d (описание), t: "edu"|"fun", e (эмодзи), run(box, end)}.
   run(box, end, ctx) рисует игру и вызывает end(текст результата, число для рекорда, {p: успех 0–1}); возвращает функцию остановки.
   ctx.lv — уровень игрока в этой игре. Квизы и головоломки лежат в папке play/. */
(function(){
"use strict";
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const h=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function timerBar(box,sec,onEnd){
  const bar=h("div","g-timer"),fill=h("i");bar.append(fill);box.append(bar);
  const t0=performance.now();let raf;
  const tick=()=>{const p=Math.min(1,(performance.now()-t0)/(sec*1000));fill.style.width=(100-p*100)+"%";if(p>=1){onEnd();return}raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf);
}
/* ---------- игры ---------- */
const G=[
{id:"react",t:"fun",e:"⚡",n:"Реакция",d:"Жди, пока экран станет зелёным, и сразу нажимай. Всего пять попыток.",
 run:(box,end,{lv})=>{const pad=h("button","g-pad","Нажми, чтобы начать");box.append(pad);let st="idle",t0=0,to=0,res=[],over=false;
   const go=()=>{st="wait";pad.className="g-pad wait";pad.textContent="Жди зелёный…";to=setTimeout(()=>{st="now";t0=performance.now();pad.className="g-pad now";pad.textContent="ЖМИ!"},900+rnd(2200))};
   pad.onpointerdown=()=>{if(over)return;if(st==="idle"||st==="res")return go();
     if(st==="wait"){clearTimeout(to);st="res";pad.className="g-pad bad";pad.textContent="Рано! Нажми, чтобы повторить";return}
     if(st==="now"){const ms=Math.round(performance.now()-t0);res.push(ms);st="res";pad.className="g-pad";
       if(res.length>=5){over=true;const avg=Math.round(res.reduce((a,b)=>a+b)/res.length);return end(`Средняя реакция: ${avg} мс`,-avg,{p:avg<360-lv*20?1:avg<460-lv*20?.6:.2})}
       pad.textContent=`${ms} мс. Попытка ${res.length} из 5. Нажми, чтобы продолжить`}};
   return()=>{over=true;clearTimeout(to)}}},
{id:"memory",t:"fun",e:"🧠",n:"Найди пары",d:"Запоминай, где лежат картинки, и открой все пары за наименьшее число ходов.",
 run:(box,end,{lv})=>{const pairs=Math.min(12,4+lv*2);const em=shuffle(["🚀","🧠","📚","🤖","💡","🎧","🌍","⚡","🔭","🧬","🎨","🍕","🚲","🎸"]).slice(0,pairs);const cards=shuffle([...em,...em]);
   const head=h("div","g-head","Ходов: 0"),grid=h("div","g-grid4");box.append(head,grid);let open=[],moves=0,found=0,lock=false;
   cards.forEach(c=>{const b=h("button","g-cell","");b.onclick=()=>{if(lock||b.classList.contains("on"))return;b.classList.add("on");b.textContent=c;open.push(b);
     if(open.length===2){moves++;head.textContent=`Ходов: ${moves}`;const [x,y]=open;open=[];
       if(x.textContent===y.textContent){found++;x.classList.add("ok");y.classList.add("ok");if(found===pairs)setTimeout(()=>end(`Все пары найдены, ходов: ${moves}`,pairs*10-moves,{p:moves<pairs*2?1:moves<pairs*2.8?.6:.2}),400)}
       else{lock=true;setTimeout(()=>{x.classList.remove("on");y.classList.remove("on");x.textContent="";y.textContent="";lock=false},700)}}};grid.append(b)});
   return()=>{}}},
{id:"simon",t:"fun",e:"🎵",n:"Повтори за мной",d:"Цвета загораются по очереди. Запомни порядок и нажми их так же. С каждым разом цветов на один больше.",
 run:(box,end,{lv})=>{const head=h("div","g-head","Смотри внимательно"),grid=h("div","g-grid2");box.append(head,grid);const cols=["#ff6f59","#ffd166","#7ee0c3","#9bb7ff"];
   const btn=cols.map((c,i)=>{const b=h("button","g-simon");b.style.background=c;b.onclick=()=>press(i);grid.append(b);return b});
   let seq=Array.from({length:Math.min(6,lv-1)},()=>rnd(4)),pos=0,input=false,over=false,tm=[];
   const flash=(i,d)=>tm.push(setTimeout(()=>{btn[i].classList.add("lit");tm.push(setTimeout(()=>btn[i].classList.remove("lit"),300))},d));
   const play=()=>{input=false;seq.push(rnd(4));head.textContent=`Уровень ${seq.length}`;seq.forEach((s,k)=>flash(s,500+k*550));tm.push(setTimeout(()=>{input=true;pos=0;head.textContent=`Уровень ${seq.length}. Теперь ты`},500+seq.length*550))};
   const press=i=>{if(!input||over)return;btn[i].classList.add("lit");setTimeout(()=>btn[i].classList.remove("lit"),150);
     if(i!==seq[pos]){over=true;return end(`Ты запомнил цветов подряд: ${seq.length-1}`,seq.length-1,{p:seq.length>lv+5?1:seq.length>lv+3?.6:.2})}pos++;if(pos===seq.length){input=false;setTimeout(play,600)}};
   play();return()=>{over=true;tm.forEach(clearTimeout)}}},
{id:"stroop",t:"fun",e:"🎨",n:"Цвет, а не слово",d:"Нажимай на цвет, которым написано слово, а не на то, что в нём сказано. Мозг будет сопротивляться 30 секунд.",
 run:(box,end,{lv})=>{const C=[["Красный","#ff5a4f"],["Синий","#5a8dff"],["Зелёный","#3fcf6a"],["Жёлтый","#ffd23f"]];let ok=0,over=false;
   const head=h("div","g-head","Верно: 0"),word=h("div","g-word"),opts=h("div","g-opts g-two");box.append(head,word,opts);
   const stop=timerBar(box,30,()=>{over=true;end(`Верно за 30 секунд: ${ok}`,ok,{p:ok>18+lv*2?1:ok>12+lv?.6:.2})});
   const show=()=>{const w=C[rnd(4)],c=C[rnd(4)];word.textContent=w[0];word.style.color=c[1];opts.innerHTML="";
     C.forEach(x=>{const b=h("button","g-opt",x[0]);b.onclick=()=>{if(over)return;if(x===c){ok++;head.textContent=`Верно: ${ok}`}else{box.classList.add("shake");setTimeout(()=>box.classList.remove("shake"),300)}show()};opts.append(b)})};
   show();return()=>{over=true;stop()}}},
{id:"aim",t:"fun",e:"🎯",n:"Лови кружки",d:"Кружок прыгает по экрану. Поймай его как можно больше раз за 20 секунд.",
 run:(box,end,{lv})=>{const head=h("div","g-head","Поймано: 0"),field=h("div","g-field");box.append(head,field);let n=0,over=false;
   const dot=h("button","g-dot");field.append(dot);
   const move=()=>{const r=field.getBoundingClientRect(),s=Math.max(26,60-lv*3-n);dot.style.width=dot.style.height=s+"px";dot.style.left=rnd(Math.max(1,r.width-s))+"px";dot.style.top=rnd(Math.max(1,r.height-s))+"px"};
   dot.onpointerdown=e=>{e.preventDefault();if(over)return;n++;head.textContent=`Поймано: ${n}`;move()};
   const stop=timerBar(box,20,()=>{over=true;end(`Поймано кружков: ${n}`,n,{p:n>22+lv?1:n>15?.6:.2})});requestAnimationFrame(move);return()=>{over=true;stop()}}},
{id:"snake",t:"fun",e:"🐍",n:"Змейка",d:"Веди пальцем туда, куда должна повернуть змейка, или нажимай стрелки. Собирай яблоки и не врезайся в стены и в свой хвост.",
 run:(box,end,{lv})=>{const head=h("div","g-head","Яблок: 0"),cv=h("canvas","g-canvas");box.append(head,cv);const N=16;
   const size=Math.min(box.clientWidth||320,420);cv.width=cv.height=size*2;cv.style.width=cv.style.height=size+"px";const ctx=cv.getContext("2d"),s=cv.width/N;
   let sn=[[8,8],[7,8],[6,8]],dir=[1,0],nd=[1,0],food=[12,8],sc=0,over=false;
   const place=()=>{do food=[rnd(N),rnd(N)];while(sn.some(p=>p[0]===food[0]&&p[1]===food[1]))};
   const turn=(x,y)=>{if(x===-dir[0]&&y===-dir[1])return;nd=[x,y]};
   const key=e=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(m){e.preventDefault();turn(...m)}};
   let sx,sy;cv.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
   cv.addEventListener("touchmove",e=>{e.preventDefault();const dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;if(Math.abs(dx)+Math.abs(dy)<24)return;
     Math.abs(dx)>Math.abs(dy)?turn(Math.sign(dx),0):turn(0,Math.sign(dy));sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:false});
   document.addEventListener("keydown",key);
   const iv=setInterval(()=>{if(over)return;dir=nd;const hd=[sn[0][0]+dir[0],sn[0][1]+dir[1]];
     if(hd[0]<0||hd[1]<0||hd[0]>=N||hd[1]>=N||sn.some(p=>p[0]===hd[0]&&p[1]===hd[1])){over=true;return end(`Яблок собрано: ${sc}`,sc,{p:sc>9+lv?1:sc>4?.6:.2})}
     sn.unshift(hd);if(hd[0]===food[0]&&hd[1]===food[1]){sc++;head.textContent=`Яблок: ${sc}`;place()}else sn.pop();
     ctx.fillStyle="#0b2a24";ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle="#ff6f59";ctx.beginPath();ctx.arc(food[0]*s+s/2,food[1]*s+s/2,s*.4,0,7);ctx.fill();
     sn.forEach((p,k)=>{ctx.fillStyle=k?"#9fe870":"#e6f5c8";ctx.fillRect(p[0]*s+1,p[1]*s+1,s-2,s-2)})},Math.max(75,165-lv*10));
   return()=>{over=true;clearInterval(iv);document.removeEventListener("keydown",key)}}},
{id:"2048",t:"fun",e:"🔢",n:"2048",d:"Проводи пальцем в любую сторону: все плитки сдвинутся, а одинаковые сложатся. Собери плитку 2048.",
 run:(box,end,{lv})=>{const head=h("div","g-head","Счёт: 0"),grid=h("div","g-grid4 g2048");box.append(head,grid);let g=Array(16).fill(0),sc=0,over=false;
   const cells=g.map(()=>{const c=h("div","g-tile");grid.append(c);return c});
   const add=()=>{const e=g.map((v,i)=>v?-1:i).filter(i=>i>=0);if(e.length)g[e[rnd(e.length)]]=Math.random()<.9?2:4};
   const draw=()=>{g.forEach((v,i)=>{cells[i].textContent=v||"";cells[i].dataset.v=Math.min(v,2048)});head.textContent=`Счёт: ${sc}`};
   const line=a=>{a=a.filter(Boolean);for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1]){a[i]*=2;sc+=a[i];a.splice(i+1,1)}while(a.length<4)a.push(0);return a};
   const mv=d=>{if(over)return;const old=g.join();for(let k=0;k<4;k++){const idx=[0,1,2,3].map(j=>d==="L"?k*4+j:d==="R"?k*4+3-j:d==="U"?j*4+k:(3-j)*4+k);
       const r=line(idx.map(i=>g[i]));idx.forEach((i,j)=>g[i]=r[j])}
     if(g.join()!==old){add();draw()}
     const can=g.includes(0)||g.some((v,i)=>(i%4<3&&v===g[i+1])||(i<12&&v===g[i+4]));if(!can){over=true;end(`Счёт: ${sc}, лучшая плитка ${Math.max(...g)}`,sc,{p:sc>800+lv*900?1:sc>400+lv*400?.6:.2})}};
   const key=e=>{const m={ArrowUp:"U",ArrowDown:"D",ArrowLeft:"L",ArrowRight:"R"}[e.key];if(m){e.preventDefault();mv(m)}};document.addEventListener("keydown",key);
   let sx,sy;grid.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
   grid.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
   grid.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;mv(Math.abs(dx)>Math.abs(dy)?(dx>0?"R":"L"):(dy>0?"D":"U"))});
   add();add();draw();return()=>{over=true;document.removeEventListener("keydown",key)}}},
{id:"lights",t:"fun",e:"💡",n:"Выключи свет",d:"Нажатие переключает лампу и её соседей сверху, снизу, слева и справа. Погаси все лампы за наименьшее число ходов.",
 run:(box,end,{lv})=>{const head=h("div","g-head","Ходов: 0"),grid=h("div","g-grid4 g-lights");box.append(head,grid);const g=Array(16).fill(false);let mv=0,over=false;
   const tog=i=>[i,i%4?i-1:-1,i%4<3?i+1:-1,i-4,i+4].forEach(j=>{if(j>=0&&j<16)g[j]=!g[j]});
   for(let k=0;k<2+lv;k++)tog(rnd(16));if(!g.some(Boolean))tog(5);
   const cells=g.map((_,i)=>{const c=h("button","g-cell");c.onclick=()=>{if(over)return;tog(i);mv++;draw();if(!g.some(Boolean)){over=true;setTimeout(()=>end(`Свет погашен, ходов: ${mv}`,null,{p:mv<=4+lv*2?1:.6}),300)}};grid.append(c);return c});
   const draw=()=>{g.forEach((v,i)=>cells[i].classList.toggle("lit",v));head.textContent=`Ходов: ${mv}`};draw();return()=>{over=true}}},

{id:"schulte",t:"fun",e:"🔢",n:"Таблица Шульте",d:"Находи числа по порядку от единицы и нажимай на них как можно быстрее. Тренирует внимание.",
 run:(box,end,{lv})=>{const head=h("div","g-head","Найди: 1"),side=lv<3?4:lv<7?5:6,N=side*side,grid=h("div","g-grid5");grid.style.gridTemplateColumns=`repeat(${side},1fr)`;box.append(head,grid);let n=1,t0=0,over=false;
   shuffle(Array.from({length:N},(_,i)=>i+1)).forEach(v=>{const c=h("button","g-cell num",String(v));c.onclick=()=>{if(over)return;
     if(v===n){if(n===1)t0=performance.now();c.classList.add("ok");n++;head.textContent=n>N?"":`Найди: ${n}`;
       if(n>N){over=true;const s=(performance.now()-t0)/1000;end(`Время: ${s.toFixed(1).replace(".",",")} с`,Math.round(N/s*100),{p:s<N*1.1?1:s<N*1.8?.6:.2})}}
     else{c.classList.add("bad");setTimeout(()=>c.classList.remove("bad"),250)}};grid.append(c)});return()=>{over=true}}},
{id:"whack",t:"fun",e:"🔨",n:"Бей крота",d:"За 20 секунд поймай как можно больше зверьков: каждый даёт одно очко. Бомбы не трогай, они отнимают три очка.",
 run:(box,end,{lv})=>{const head=h("div","g-head","Очки: 0"),grid=h("div","g-grid3");box.append(head,grid);let sc=0,over=false,tm;
   const holes=Array.from({length:9},()=>{const c=h("button","g-cell big","");c.onclick=()=>{if(over||!c.dataset.v)return;
     if(c.dataset.v==="m"){sc++;c.textContent="💥"}else{sc=Math.max(0,sc-3);c.textContent="💣";box.classList.add("shake");setTimeout(()=>box.classList.remove("shake"),300)}
     c.dataset.v="";head.textContent=`Очки: ${sc}`};grid.append(c);return c});
   const tick=()=>{holes.forEach(c=>{c.textContent="";c.dataset.v=""});const k=rnd(9);holes[k].dataset.v=Math.random()<.18?"b":"m";holes[k].textContent=holes[k].dataset.v==="m"?"🐹":"💣";
     tm=setTimeout(tick,Math.max(330,980-lv*50-sc*12))};tick();
   const stop=timerBar(box,20,()=>{over=true;clearTimeout(tm);end(`Очки: ${sc}`,sc,{p:sc>16?1:sc>9?.6:.2})});return()=>{over=true;clearTimeout(tm);stop()}}},
];
PLAY.add(...G.map(g=>({how:g.d,...g})));

/* рекорды быстрых игр */
const LSK="sf.games";
window.gameBest=function(id,v){let st={};try{st=JSON.parse(localStorage.getItem(LSK))||{}}catch(e){}st.best=st.best||{};const b=st.best[id];
  if(v!=null&&(b==null||v>b)){st.best[id]=v;localStorage.setItem(LSK,JSON.stringify(st));return{rec:b!=null,b:v}}return{rec:false,b}};
})();
