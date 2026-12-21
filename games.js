/* Мини-игры для «Умной ленты». Работают и пальцем (iPhone), и мышкой/клавиатурой (Mac).
   Каждая игра: {id, n (название), d (описание), t: "edu"|"fun", e (эмодзи), run(box, end)}.
   run рисует игру в box и вызывает end(текст результата, число для рекорда); возвращает функцию остановки. */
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
/* общий движок «вопрос — 4 варианта» */
function quizRun(box,end,qs,{sec=0,label="Верно"}={}){
  let i=0,ok=0,stopT=null,over=false;
  const head=h("div","g-head"),q=h("div","g-q"),opts=h("div","g-opts");box.append(head,q,opts);
  const fin=()=>{if(over)return;over=true;stopT&&stopT();end(`${label}: ${ok} из ${sec?i:qs.length}`,ok)};
  if(sec)stopT=timerBar(box,sec,fin);
  const show=()=>{
    if(i>=qs.length)return fin();
    const it=qs[i];head.textContent=sec?`Счёт: ${ok}`:`${i+1} / ${qs.length} · верно ${ok}`;q.textContent=it.q;opts.innerHTML="";
    it.o.forEach((o,k)=>{const b=h("button","g-opt",o);b.onclick=()=>{if(over||opts.dataset.lock)return;opts.dataset.lock=1;
      const right=k===it.a;if(right)ok++;b.classList.add(right?"ok":"bad");opts.children[it.a].classList.add("ok");
      setTimeout(()=>{delete opts.dataset.lock;i++;show()},right?350:900)};opts.append(b)});
  };
  show();return()=>{over=true;stopT&&stopT()};
}
const mk4=(right,pool)=>{const o=shuffle([right,...shuffle(pool.filter(x=>x!==right)).slice(0,3)]);return{o,a:o.indexOf(right)}};

/* ---------- данные для познавательных игр ---------- */
const TF=[
["Осьминог имеет три сердца.",1],["Великую Китайскую стену видно с Луны невооружённым глазом.",0],["Бананы — ягоды, а клубника — нет.",1],
["Молния никогда не бьёт в одно место дважды.",0],["Человек использует только 10% мозга.",0],["Мёд не портится тысячи лет.",1],
["У улитки около 14 000 зубов.",1],["Золотые рыбки помнят только 3 секунды.",0],["Венера вращается в обратную сторону.",1],
["Первым программистом считают Аду Лавлейс.",1],["Летучие мыши слепые.",0],["В космосе абсолютная тишина, потому что звуку не в чем распространяться.",1],
["Наполеон был очень низкого роста для своего времени.",0],["Акулы появились раньше деревьев.",1],["Wi-Fi расшифровывается как Wireless Fidelity.",0],
["Слово «робот» придумал чешский писатель Карел Чапек.",1],["Первые часы Apple Watch вышли раньше первого iPhone.",0],["Хамелеоны меняют цвет в основном для маскировки.",0],
["Сердце кита может весить около 180 кг.",1],["Эйнштейн плохо учился по математике.",0],["Капибары умеют плавать и задерживать дыхание под водой.",1],
["ChatGPT впервые вышел в 2022 году.",1],["Электрические угри — это угри.",0],["На Марсе закаты голубого цвета.",1]];
const EVENTS=[["Пирамида Хеопса",-2560],["Основание Рима",-753],["Падение Западной Римской империи",476],["Крещение Руси",988],["Изобретение книгопечатания Гутенбергом",1440],
["Открытие Америки Колумбом",1492],["Основание Санкт-Петербурга",1703],["Изобретение телефона",1876],["Первый полёт братьев Райт",1903],["Полёт Гагарина",1961],
["Высадка на Луну",1969],["Появление World Wide Web",1991],["Выход первого iPhone",2007],["Запуск ChatGPT",2022],["Изобретение паровой машины Уаттом",1769],
["Начало Второй мировой войны",1939],["Открытие пенициллина",1928],["Распад СССР",1991],["Основание Google",1998],["Падение Берлинской стены",1989]];
const NUMS=[["Высота Эвереста, м",8849],["Население Земли, млрд",8.1],["Скорость звука, м/с",343],["Длина Великой Китайской стены, км",21196],["Глубина Марианской впадины, м",10994],
["Температура на Солнце (поверхность), °C",5500],["Расстояние до Луны, тыс. км",384],["Число костей у взрослого человека",206],["Год основания Москвы",1147],["Высота Эйфелевой башни, м",330],
["Количество стран в ООН",193],["Длина Нила, км",6650],["Скорость гепарда, км/ч",110],["Возраст Вселенной, млрд лет",13.8],["Население Москвы, млн",13],
["Количество зубов у взрослого человека",32],["Площадь России, млн км²",17.1],["Высота Бурдж-Халифы, м",828],["Год выхода первого iPhone",2007],["Вес африканского слона, кг",6000]];
const CAPS=[["Австралия","Канберра"],["Канада","Оттава"],["Бразилия","Бразилиа"],["Турция","Анкара"],["Швейцария","Берн"],["Казахстан","Астана"],["Новая Зеландия","Веллингтон"],
["Марокко","Рабат"],["Вьетнам","Ханой"],["Нигерия","Абуджа"],["Пакистан","Исламабад"],["Мьянма","Нейпьидо"],["ЮАР","Претория"],["Индия","Нью-Дели"],["Египет","Каир"],
["Япония","Токио"],["Аргентина","Буэнос-Айрес"],["Норвегия","Осло"],["Португалия","Лиссабон"],["Таиланд","Бангкок"],["Мексика","Мехико"],["Кения","Найроби"],["Перу","Лима"],["ОАЭ","Абу-Даби"]];
const FLAGS=[["🇯🇵","Япония"],["🇧🇷","Бразилия"],["🇨🇦","Канада"],["🇰🇷","Южная Корея"],["🇲🇽","Мексика"],["🇸🇪","Швеция"],["🇹🇷","Турция"],["🇮🇳","Индия"],["🇦🇷","Аргентина"],
["🇿🇦","ЮАР"],["🇳🇴","Норвегия"],["🇮🇹","Италия"],["🇪🇸","Испания"],["🇵🇹","Португалия"],["🇨🇭","Швейцария"],["🇬🇷","Греция"],["🇪🇬","Египет"],["🇻🇳","Вьетнам"],["🇹🇭","Таиланд"],["🇺🇦","Украина"],["🇫🇮","Финляндия"],["🇮🇪","Ирландия"]];
const WORDS=[["reliable","надёжный"],["to deal with","справляться с"],["outcome","результат"],["to figure out","разобраться"],["awkward","неловкий"],["to come up with","придумать"],
["thorough","тщательный"],["to rely on","полагаться на"],["insight","понимание, озарение"],["eventually","в конце концов"],["to postpone","откладывать"],["feasible","осуществимый"],
["to get rid of","избавиться от"],["willing","готовый, согласный"],["to look forward to","ждать с нетерпением"],["gorgeous","великолепный"],["to struggle","бороться, с трудом справляться"],
["approach","подход"],["to run out of","закончиться (запас)"],["meanwhile","тем временем"],["to take for granted","принимать как должное"],["benefit","польза, выгода"],["to keep up with","не отставать от"],["sustainable","устойчивый"]];

/* ---------- игры ---------- */
const G=[
{id:"tf",t:"edu",e:"🤔",n:"Правда или миф",d:"10 утверждений. Отличишь факт от популярного мифа?",
 run:(box,end)=>quizRun(box,end,shuffle(TF).slice(0,10).map(([q,v])=>({q,o:["Правда","Миф"],a:v?0:1})),{label:"Угадано"})},
{id:"caps",t:"edu",e:"🌍",n:"Столицы мира",d:"Угадай столицу. Многие ошибаются на Австралии и Канаде.",
 run:(box,end)=>quizRun(box,end,shuffle(CAPS).slice(0,10).map(([c,cap])=>({q:`Столица: ${c}`,...mk4(cap,CAPS.map(x=>x[1]))})))},
{id:"flags",t:"edu",e:"🚩",n:"Флаги на скорость",d:"30 секунд: сколько флагов узнаешь?",
 run:(box,end)=>quizRun(box,end,shuffle(FLAGS).map(([f,c])=>({q:f,...mk4(c,FLAGS.map(x=>x[1]))})),{sec:30,label:"Флагов"})},
{id:"words",t:"edu",e:"🇬🇧",n:"English Sprint",d:"30 секунд: выбери перевод английского слова.",
 run:(box,end)=>quizRun(box,end,shuffle(WORDS).map(([en,ru])=>({q:en,...mk4(ru,WORDS.map(x=>x[1]))})),{sec:30,label:"Слов"})},
{id:"math",t:"edu",e:"🧮",n:"Устный счёт",d:"30 секунд примеров. Разгоняет мозг лучше кофе.",
 run:(box,end)=>{const qs=[];for(let k=0;k<60;k++){const op=rnd(3),a=op===2?rnd(9)+2:rnd(50)+5,b=op===2?rnd(9)+2:rnd(40)+3;const r=op===0?a+b:op===1?a-b:a*b;
   const wrong=new Set();while(wrong.size<3){const w=r+(rnd(2)?1:-1)*(rnd(op===2?12:9)+1);if(w!==r)wrong.add(w)}const o=shuffle([r,...wrong]).map(String);
   qs.push({q:`${a} ${["+","−","×"][op]} ${b}`,o,a:o.indexOf(String(r))})}return quizRun(box,end,qs,{sec:30,label:"Решено"})}},
{id:"higher",t:"edu",e:"📈",n:"Больше или меньше",d:"Что больше? Сравни два числа из реального мира.",
 run:(box,end)=>quizRun(box,end,Array.from({length:8},()=>{const [x,y]=shuffle(NUMS);return{q:`Что больше?\n${x[0]} или ${y[0]}`,o:[x[0],y[0]],a:x[1]>=y[1]?0:1}}),{label:"Верно"})},
{id:"chrono",t:"edu",e:"⏳",n:"Хронология",d:"Нажми на события по порядку: от самого раннего к позднему.",
 run:(box,end)=>{let round=0,score=0,over=false;const head=h("div","g-head"),wrap=h("div","g-opts");box.append(head,wrap);
   const next=()=>{if(round>=5){over=true;return end(`Правильных порядков: ${score} из 5`,score)}
     const ev=shuffle(EVENTS).slice(0,4),sorted=ev.slice().sort((a,b)=>a[1]-b[1]);let pos=0,bad=false;head.textContent=`Раунд ${round+1} из 5 · нажимай от раннего к позднему`;wrap.innerHTML="";
     ev.forEach(e=>{const b=h("button","g-opt",e[0]);b.onclick=()=>{if(over||b.disabled)return;b.disabled=true;
       const yr=e[1]<0?`${-e[1]} до н. э.`:e[1];if(e===sorted[pos]){b.classList.add("ok");b.textContent=`${pos+1}. ${e[0]} · ${yr}`}else{bad=true;b.classList.add("bad");b.textContent=`${e[0]} · ${yr}`}
       pos++;if(pos===4){if(!bad)score++;round++;setTimeout(next,1100)}};wrap.append(b)})};
   next();return()=>{over=true}}},
{id:"react",t:"fun",e:"⚡",n:"Реакция",d:"Жди зелёный и жми как можно быстрее. 5 попыток.",
 run:(box,end)=>{const pad=h("button","g-pad","Нажми, чтобы начать");box.append(pad);let st="idle",t0=0,to=0,res=[],over=false;
   const go=()=>{st="wait";pad.className="g-pad wait";pad.textContent="Жди зелёный…";to=setTimeout(()=>{st="now";t0=performance.now();pad.className="g-pad now";pad.textContent="ЖМИ!"},900+rnd(2200))};
   pad.onpointerdown=()=>{if(over)return;if(st==="idle"||st==="res")return go();
     if(st==="wait"){clearTimeout(to);st="res";pad.className="g-pad bad";pad.textContent="Рано! Нажми, чтобы повторить";return}
     if(st==="now"){const ms=Math.round(performance.now()-t0);res.push(ms);st="res";pad.className="g-pad";
       if(res.length>=5){over=true;const avg=Math.round(res.reduce((a,b)=>a+b)/res.length);return end(`Средняя реакция: ${avg} мс`,-avg)}
       pad.textContent=`${ms} мс · попытка ${res.length}/5 · нажми дальше`}};
   return()=>{over=true;clearTimeout(to)}}},
{id:"memory",t:"fun",e:"🧠",n:"Найди пары",d:"Открой все пары карточек за минимум ходов.",
 run:(box,end)=>{const em=shuffle(["🚀","🧠","📚","🤖","💡","🎧","🌍","⚡","🔭","🧬"]).slice(0,8);const cards=shuffle([...em,...em]);
   const head=h("div","g-head","Ходов: 0"),grid=h("div","g-grid4");box.append(head,grid);let open=[],moves=0,found=0,lock=false;
   cards.forEach(c=>{const b=h("button","g-cell","");b.onclick=()=>{if(lock||b.classList.contains("on"))return;b.classList.add("on");b.textContent=c;open.push(b);
     if(open.length===2){moves++;head.textContent=`Ходов: ${moves}`;const [x,y]=open;open=[];
       if(x.textContent===y.textContent){found++;x.classList.add("ok");y.classList.add("ok");if(found===8)setTimeout(()=>end(`Все пары за ${moves} ходов`,-moves),400)}
       else{lock=true;setTimeout(()=>{x.classList.remove("on");y.classList.remove("on");x.textContent="";y.textContent="";lock=false},700)}}};grid.append(b)});
   return()=>{}}},
{id:"simon",t:"fun",e:"🎵",n:"Повтори за мной",d:"Запоминай последовательность цветов и повторяй. Сколько выдержишь?",
 run:(box,end)=>{const head=h("div","g-head","Смотри внимательно"),grid=h("div","g-grid2");box.append(head,grid);const cols=["#ff6f59","#ffd166","#7ee0c3","#9bb7ff"];
   const btn=cols.map((c,i)=>{const b=h("button","g-simon");b.style.background=c;b.onclick=()=>press(i);grid.append(b);return b});
   let seq=[],pos=0,input=false,over=false,tm=[];
   const flash=(i,d)=>tm.push(setTimeout(()=>{btn[i].classList.add("lit");tm.push(setTimeout(()=>btn[i].classList.remove("lit"),300))},d));
   const play=()=>{input=false;seq.push(rnd(4));head.textContent=`Уровень ${seq.length}`;seq.forEach((s,k)=>flash(s,500+k*550));tm.push(setTimeout(()=>{input=true;pos=0;head.textContent=`Уровень ${seq.length} · твой ход`},500+seq.length*550))};
   const press=i=>{if(!input||over)return;btn[i].classList.add("lit");setTimeout(()=>btn[i].classList.remove("lit"),150);
     if(i!==seq[pos]){over=true;return end(`Ты дошёл до уровня ${seq.length}`,seq.length-1)}pos++;if(pos===seq.length){input=false;setTimeout(play,600)}};
   play();return()=>{over=true;tm.forEach(clearTimeout)}}},
{id:"stroop",t:"fun",e:"🎨",n:"Цвет, а не слово",d:"Нажми на ЦВЕТ, которым написано слово. Мозг будет сопротивляться!",
 run:(box,end)=>{const C=[["Красный","#ff5a4f"],["Синий","#5a8dff"],["Зелёный","#3fcf6a"],["Жёлтый","#ffd23f"]];let ok=0,over=false;
   const head=h("div","g-head","Верно: 0"),word=h("div","g-word"),opts=h("div","g-opts g-two");box.append(head,word,opts);
   const stop=timerBar(box,30,()=>{over=true;end(`Верно за 30 секунд: ${ok}`,ok)});
   const show=()=>{const w=C[rnd(4)],c=C[rnd(4)];word.textContent=w[0];word.style.color=c[1];opts.innerHTML="";
     C.forEach(x=>{const b=h("button","g-opt",x[0]);b.onclick=()=>{if(over)return;if(x===c){ok++;head.textContent=`Верно: ${ok}`}else{box.classList.add("shake");setTimeout(()=>box.classList.remove("shake"),300)}show()};opts.append(b)})};
   show();return()=>{over=true;stop()}}},
{id:"aim",t:"fun",e:"🎯",n:"Лови кружки",d:"20 секунд: нажимай на появляющиеся кружки как можно быстрее.",
 run:(box,end)=>{const head=h("div","g-head","Поймано: 0"),field=h("div","g-field");box.append(head,field);let n=0,over=false;
   const dot=h("button","g-dot");field.append(dot);
   const move=()=>{const r=field.getBoundingClientRect(),s=Math.max(36,56-n);dot.style.width=dot.style.height=s+"px";dot.style.left=rnd(Math.max(1,r.width-s))+"px";dot.style.top=rnd(Math.max(1,r.height-s))+"px"};
   dot.onpointerdown=e=>{e.preventDefault();if(over)return;n++;head.textContent=`Поймано: ${n}`;move()};
   const stop=timerBar(box,20,()=>{over=true;end(`Поймано кружков: ${n}`,n)});requestAnimationFrame(move);return()=>{over=true;stop()}}},
{id:"ttt",t:"fun",e:"❌",n:"Крестики-нолики",d:"Сыграй против ИИ. Выиграть почти невозможно, но ничья тоже успех.",
 run:(box,end)=>{const head=h("div","g-head","Ты ходишь крестиком"),grid=h("div","g-grid3");box.append(head,grid);const b=Array(9).fill("");let over=false;
   const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];const win=s=>{for(const [a,c,d] of L)if(s[a]&&s[a]===s[c]&&s[a]===s[d])return s[a];return s.includes("")?null:"="};
   const mm=(s,me)=>{const w=win(s);if(w==="O")return 1;if(w==="X")return -1;if(w==="=")return 0;let best=me?-2:2;
     for(let i=0;i<9;i++)if(!s[i]){s[i]=me?"O":"X";const v=mm(s,!me);s[i]="";best=me?Math.max(best,v):Math.min(best,v)}return best};
   const cells=b.map((_,i)=>{const c=h("button","g-cell big");c.onclick=()=>move(i);grid.append(c);return c});
   const draw=()=>b.forEach((v,i)=>{cells[i].textContent=v==="X"?"✕":v==="O"?"○":""});
   const fin=w=>{over=true;setTimeout(()=>end(w==="X"?"Ты победил ИИ! Невероятно":w==="O"?"ИИ победил. Попробуй ещё":"Ничья. Достойно!",w==="X"?2:w==="="?1:0),500)};
   const move=i=>{if(over||b[i])return;b[i]="X";draw();let w=win(b);if(w)return fin(w);
     let bi=-1,bv=-3;for(let k=0;k<9;k++)if(!b[k]){b[k]="O";const v=mm(b,false)+(Math.random()<.15?Math.random():0);b[k]="";if(v>bv){bv=v;bi=k}}
     b[bi]="O";draw();w=win(b);if(w)fin(w)};
   return()=>{over=true}}},
{id:"snake",t:"fun",e:"🐍",n:"Змейка",d:"Классика. Свайпай или жми стрелки. Собирай яблоки.",
 run:(box,end)=>{const head=h("div","g-head","Яблок: 0 · свайп или стрелки"),cv=h("canvas","g-canvas");box.append(head,cv);const N=16;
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
     if(hd[0]<0||hd[1]<0||hd[0]>=N||hd[1]>=N||sn.some(p=>p[0]===hd[0]&&p[1]===hd[1])){over=true;return end(`Яблок собрано: ${sc}`,sc)}
     sn.unshift(hd);if(hd[0]===food[0]&&hd[1]===food[1]){sc++;head.textContent=`Яблок: ${sc}`;place()}else sn.pop();
     ctx.fillStyle="#0b2a24";ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle="#ff6f59";ctx.beginPath();ctx.arc(food[0]*s+s/2,food[1]*s+s/2,s*.4,0,7);ctx.fill();
     sn.forEach((p,k)=>{ctx.fillStyle=k?"#9fe870":"#e6f5c8";ctx.fillRect(p[0]*s+1,p[1]*s+1,s-2,s-2)})},140);
   return()=>{over=true;clearInterval(iv);document.removeEventListener("keydown",key)}}},
{id:"2048",t:"fun",e:"🔢",n:"2048",d:"Сдвигай плитки и складывай одинаковые. Дойдёшь до 2048?",
 run:(box,end)=>{const head=h("div","g-head","Счёт: 0"),grid=h("div","g-grid4 g2048");box.append(head,grid);let g=Array(16).fill(0),sc=0,over=false;
   const cells=g.map(()=>{const c=h("div","g-tile");grid.append(c);return c});
   const add=()=>{const e=g.map((v,i)=>v?-1:i).filter(i=>i>=0);if(e.length)g[e[rnd(e.length)]]=Math.random()<.9?2:4};
   const draw=()=>{g.forEach((v,i)=>{cells[i].textContent=v||"";cells[i].dataset.v=Math.min(v,2048)});head.textContent=`Счёт: ${sc}`};
   const line=a=>{a=a.filter(Boolean);for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1]){a[i]*=2;sc+=a[i];a.splice(i+1,1)}while(a.length<4)a.push(0);return a};
   const mv=d=>{if(over)return;const old=g.join();for(let k=0;k<4;k++){const idx=[0,1,2,3].map(j=>d==="L"?k*4+j:d==="R"?k*4+3-j:d==="U"?j*4+k:(3-j)*4+k);
       const r=line(idx.map(i=>g[i]));idx.forEach((i,j)=>g[i]=r[j])}
     if(g.join()!==old){add();draw()}
     const can=g.includes(0)||g.some((v,i)=>(i%4<3&&v===g[i+1])||(i<12&&v===g[i+4]));if(!can){over=true;end(`Счёт: ${sc}, лучшая плитка ${Math.max(...g)}`,sc)}};
   const key=e=>{const m={ArrowUp:"U",ArrowDown:"D",ArrowLeft:"L",ArrowRight:"R"}[e.key];if(m){e.preventDefault();mv(m)}};document.addEventListener("keydown",key);
   let sx,sy;grid.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
   grid.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
   grid.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;mv(Math.abs(dx)>Math.abs(dy)?(dx>0?"R":"L"):(dy>0?"D":"U"))});
   add();add();draw();return()=>{over=true;document.removeEventListener("keydown",key)}}},
{id:"lights",t:"fun",e:"💡",n:"Выключи свет",d:"Нажатие переключает лампу и соседей. Погаси все за минимум ходов.",
 run:(box,end)=>{const head=h("div","g-head","Ходов: 0"),grid=h("div","g-grid4 g-lights");box.append(head,grid);const g=Array(16).fill(false);let mv=0,over=false;
   const tog=i=>[i,i%4?i-1:-1,i%4<3?i+1:-1,i-4,i+4].forEach(j=>{if(j>=0&&j<16)g[j]=!g[j]});
   for(let k=0;k<6;k++)tog(rnd(16));if(!g.some(Boolean))tog(5);
   const cells=g.map((_,i)=>{const c=h("button","g-cell");c.onclick=()=>{if(over)return;tog(i);mv++;draw();if(!g.some(Boolean)){over=true;setTimeout(()=>end(`Свет погашен за ${mv} ходов`,-mv),300)}};grid.append(c);return c});
   const draw=()=>{g.forEach((v,i)=>cells[i].classList.toggle("lit",v));head.textContent=`Ходов: ${mv}`};draw();return()=>{over=true}}},
];
window.GAMES=G;

/* очередь игр: не повторяем, пока не сыграны все; чередуем познавательные и просто игры */
const LSK="sf.games";
function nextGame(){
  let st={};try{st=JSON.parse(localStorage.getItem(LSK))||{}}catch(e){}
  let q=(st.q||[]).filter(id=>G.some(g=>g.id===id));
  if(!q.length){const edu=shuffle(G.filter(g=>g.t==="edu")),fun=shuffle(G.filter(g=>g.t==="fun"));q=[];while(edu.length||fun.length){fun.length&&q.push(fun.shift().id);edu.length&&q.push(edu.shift().id)}
    if(q[0]===st.last)q.push(q.shift())}
  const id=q.shift();st.q=q;st.last=id;localStorage.setItem(LSK,JSON.stringify(st));return G.find(g=>g.id===id);
}
window.nextGame=nextGame;
function best(id,v){let st={};try{st=JSON.parse(localStorage.getItem(LSK))||{}}catch(e){}st.best=st.best||{};const b=st.best[id];
  if(v!=null&&(b==null||v>b)){st.best[id]=v;localStorage.setItem(LSK,JSON.stringify(st));return{rec:b!=null,b:v}}return{rec:false,b}}
window.gameBest=id=>best(id);

/* полноэкранное окно игры */
let stop=null;
window.openGame=function(id){
  const g=G.find(x=>x.id===id);if(!g)return;const ov=document.getElementById("game");
  ov.innerHTML="";const top=h("div","g-top"),title=h("div","g-title",`${g.e} ${g.n}`),x=h("button","g-x","Закрыть");x.setAttribute("aria-label","Закрыть игру");top.append(title,x);
  const box=h("div","g-box");ov.append(top,box);ov.classList.add("on");
  const close=()=>{stop&&stop();stop=null;ov.classList.remove("on");ov.innerHTML=""};x.onclick=close;
  const start=()=>{stop&&stop();box.innerHTML="";const d=h("p","g-desc",g.d);box.append(d);
    stop=g.run(box,(txt,v)=>{stop&&stop();stop=null;const r=best(g.id,v);box.innerHTML="";const res=h("div","g-res");
      res.append(h("div","g-big",txt));if(r.rec)res.append(h("div","g-rec","Новый рекорд!"));
      const again=h("button","btn","Ещё раз"),back=h("button","btn ghost","Вернуться в ленту");again.onclick=start;back.onclick=close;res.append(again,back);box.append(res)})};
  start();
};
})();
