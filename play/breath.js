/* Передышки: игры на полминуты прямо в карточке. Без правил, без уровней и без проигрыша: отвлёкся, улыбнулся, листаешь дальше.
   Каждая заканчивается одним фактом о том, что ты сейчас почувствовал. */
(function(){
"use strict";
const {h,btn,rnd,FX,add}=PLAY,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),f1=v=>v.toFixed(1).replace(".",","),f2=v=>v.toFixed(2).replace(".",",");
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* итог: крупное число, слово о нём, факт и ещё раз */
function fin(id,box,big,text,fact,p,again){PLAY.done(id,p);window.sfDay?.("g");window.sfDay?.("g_"+id);const st=PLAY.st(id);const w=h("div","br-f");w.append(h("b","br-n",big),h("p","br-t",text),h("p","br-x",fact));const a=h("div","br-a");a.append(btn("act","Ещё раз",again));w.append(a);box.replaceChildren(w);PLAY.teaser?.(w);FX[p>.6?"win":"ok"]();if(window.Motion&&!calm)[...w.children].forEach((e,i)=>Motion.animate(e,{opacity:[0,1],y:[20,0]},{type:"spring",stiffness:200,damping:24,delay:i*.08}));return st}
const best=(id,v,low)=>{const s=PLAY.st(id),f=s.best==null,n=f?0:(low?v<s.best:v>s.best);if(n||f)s.best=v;PLAY.store();return f?-1:n};
const head=(box,t,n,of)=>{const e=h("div","br-h");e.append(h("p","br-q",t),h("span","",`${n} из ${of}`));box.append(e);return e.firstChild};

/* ---------- секундомер в голове ---------- */
function second(box){let k=0,err=[],raf=0,tm=0;const T=[5+rnd(3),8+rnd(3),6+rnd(6)];
  const round=()=>{const goal=T[k];box.replaceChildren();head(box,`Останови ровно на ${goal} ${PLAY.plural(goal,"секунде","секундах","секундах")}`,k+1,3);const pad=h("button","br-pad"),v=h("b","","Старт"),s=h("span","","Через две секунды цифры исчезнут");pad.append(v,s);pad.dataset.hush=1;box.append(pad);let t0=0,st=0;
    const tick=()=>{const t=(performance.now()-t0)/1000;if(t<2)v.textContent=f1(t);else if(!pad.classList.contains("hid")){pad.classList.add("hid");v.textContent="…";s.textContent="Считай про себя и нажми"}if(t>goal*2+4){stop();return}raf=requestAnimationFrame(tick)};
    const stop=()=>{cancelAnimationFrame(raf);const t=(performance.now()-t0)/1000,d=t-goal;err.push(Math.abs(d));st=2;pad.classList.remove("hid");pad.classList.add(Math.abs(d)<.5?"hit":"off");v.textContent=f2(t);s.textContent=Math.abs(d)<.05?"Невероятно":`${d>0?"Позже":"Раньше"} на ${f2(Math.abs(d))} с`;FX[Math.abs(d)<.5?"ok":"place"]();k++;tm=setTimeout(()=>k<3?round():end(),1300)};
    pad.onclick=()=>{if(!st){st=1;t0=performance.now();FX.tap();raf=requestAnimationFrame(tick)}else if(st===1&&performance.now()-t0>400)stop()}};
  const end=()=>{const a=err.reduce((x,y)=>x+y,0)/3,n=best("second",a,true);fin("second",box,`±${f2(a)} с`,n<0?"Средняя ошибка. Это первая отметка, теперь её можно побить.":n?"Твой лучший результат. Так ты ошибаешься в среднем.":`Средняя ошибка. Лучшая была ${f2(PLAY.st("second").best)} с.`,"Чем внимательнее следишь за временем, тем длиннее оно кажется. Поэтому чайник закипает вечность, а час в ленте пролетает незаметно.",cl(1-a/1.5,0,1),()=>box._go())};
  round();return()=>{cancelAnimationFrame(raf);clearTimeout(tm)}}

/* ---------- оттенок по памяти ---------- */
function hue(box){let k=0,sc=[],tm=0;const L=()=>.55+rnd(26)/100,col=(l,H)=>ART.hex(l,.13,H);
  const round=()=>{const H=rnd(360),l=k?L():.72;box.replaceChildren();const q=head(box,"Запомни цвет",k+1,3),sw=h("div","br-c"),a=h("i"),b=h("i");a.style.background=col(l,H);b.style.background=col(l,H);sw.append(a,b);box.append(sw);
    tm=setTimeout(()=>{q.textContent="Верни его на место";sw.classList.add("ask");const h0=(H+110+rnd(140))%360;const r=h("input","br-s hue"),r2=h("input","br-s lit");[r,r2].forEach(x=>{x.type="range";x.setAttribute("aria-label",x===r?"Цвет":"Светлота")});r.min=0;r.max=359;r.value=h0;r2.min=45;r2.max=90;r2.value=k?68:72;r.style.setProperty("--tr",`linear-gradient(90deg,${Array.from({length:13},(_,i)=>col(.72,i*30%360)).join(",")})`);
      const upd=()=>{const c=col(r2.value/100,+r.value);a.style.background=c;b.style.background=c;r2.style.setProperty("--tr",`linear-gradient(90deg,${col(.45,+r.value)},${col(.9,+r.value)})`)};r.oninput=r2.oninput=upd;upd();
      const ok=btn("act more br-ok","Готово",()=>{const dh=Math.min(Math.abs(r.value-H),360-Math.abs(r.value-H)),dl=Math.abs(r2.value/100-l),s=Math.round(cl(100-dh*.9-dl*160,0,100));sc.push(s);b.style.background=col(l,H);sw.classList.add("cmp");q.textContent=`Похоже на ${s}%`;r.remove();r2.remove();ok.remove();FX[s>84?"ok":"place"]();k++;tm=setTimeout(()=>k<3?round():end(),1700)});box.append(r);if(k)box.append(r2);box.append(ok)},1900)};
  const end=()=>{const a=Math.round(sc.reduce((x,y)=>x+y,0)/3),n=best("hue",a);fin("hue",box,a+"%",n<0?"Точность в среднем. Это первая отметка, теперь её можно побить.":n?"Лучшая точность. Слева был твой цвет, справа настоящий.":`Точность в среднем. Лучшая была ${PLAY.st("hue").best}%.`,"Рядом глаз различает миллионы оттенков, а в памяти цвет сползает к ближайшему знакомому: просто синему, просто зелёному.",a/100,()=>box._go())};
  round();return()=>clearTimeout(tm)}

/* ---------- глазомер ---------- */
const S=(b,x="")=>`<svg viewBox="0 0 300 300" ${x}>${b}</svg>`,ln=(a,b,c,d,o="")=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="currentColor" stroke-width="7" stroke-linecap="round" ${o}/>`;
/* задание: рисунок от положения ползунка v (0–1), верное значение и ошибка в процентах */
const EYE=[
 ()=>{const a=20+rnd(30),b=250+rnd(30),f=[[1/2,"Раздели линию пополам"],[1/3,"Отметь треть слева"],[3/4,"Отметь три четверти слева"]][rnd(3)];return{q:f[1],d:v=>ln(a,150,b,150,'opacity=".35"')+ln(a+(b-a)*v,116,a+(b-a)*v,184),t:f[0],e:v=>Math.abs(v-f[0])*100}},
 ()=>{const w=130+rnd(90);return{q:"Сделай вертикаль такой же длины, как горизонталь",d:v=>ln(150-w/2,280,150+w/2,280)+ln(150,266,150,266-260*v,'opacity=".6"'),t:w/260,e:v=>Math.abs(v-w/260)/(w/260)*100}},
 ()=>{const r=34+rnd(16),t=(r*Math.SQRT2-20)/70;return{q:"Сделай правый круг вдвое больше по площади",d:v=>`<circle cx="80" cy="150" r="${r}" fill="currentColor" opacity=".4"/><circle cx="205" cy="150" r="${20+70*v}" fill="currentColor"/>`,t,e:v=>Math.abs((20+70*v)**2/r/r/2-1)*50}},
 ()=>{const g=[30,45,60][rnd(3)];return{q:`Поставь угол ${g} градусов`,d:v=>{const a=v*Math.PI/2;return ln(40,240,270,240,'opacity=".35"')+ln(40,240,40+225*Math.cos(a),240-225*Math.sin(a))},t:g/90,e:v=>Math.abs(v*90-g)/90*100}},
 ()=>{const p=[[50,150+rnd(80)],[250,60+rnd(80)]],y=(p[0][1]+p[1][1])/2,t=(y-30)/240;return{q:"Поставь точку ровно на прямую между двумя другими",d:v=>p.map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="9" fill="currentColor" opacity=".45"/>`).join("")+`<circle cx="150" cy="${30+240*v}" r="11" fill="currentColor"/>`,t,e:v=>Math.abs(v-t)*150}}];
function eye(box){let k=0,sc=[],tm=0;const Q=PLAY.shuffle(EYE).slice(0,4).map(f=>f());
  const round=()=>{const g=Q[k];box.replaceChildren();const q=head(box,g.q,k+1,4),v=h("div","br-e"),r=h("input","br-s");r.type="range";r.min=0;r.max=1000;r.value=g.t>.5?120+rnd(120):780+rnd(120);r.setAttribute("aria-label",g.q);const dr=()=>v.innerHTML=S(g.d(r.value/1000));r.oninput=dr;dr();
    const ok=btn("act more br-ok","Готово",()=>{const e=g.e(r.value/1000),s=Math.round(cl(100-e*2.4,0,100));sc.push(s);r.remove();ok.remove();v.innerHTML=S(`<g opacity=".95">${g.d(r.value/1000)}</g><g color="var(--a)" style="color:var(--a)">${g.d(g.t)}</g>`);q.textContent=e<1?"Идеально":`Ошибка ${f1(e)}%`;FX[s>88?"ok":"place"]();k++;tm=setTimeout(()=>k<4?round():end(),1500)});box.append(v,r,ok)};
  const end=()=>{const a=Math.round(sc.reduce((x,y)=>x+y,0)/4),n=best("eyeb",a);fin("eyeb",box,a+"%",n<0?"Глазомер сегодня. Это первая отметка, теперь её можно побить.":n?"Лучший глазомер за всё время.":`Глазомер сегодня. Лучший был ${PLAY.st("eyeb").best}%.`,"Вертикальная линия кажется длиннее горизонтальной той же длины. Попробуй проверить на рюмке: её высота и край обычно обманывают.",a/100,()=>box._go())};
  round();return()=>clearTimeout(tm)}

/* ---------- выдох ---------- */
function calmer(box){let raf=0,t0=0;const N=5,IN=4,OUT=6,w=h("div","br-o"),l=h("b","","Выдохни"),s=h("span","","Пять медленных вдохов, меньше минуты"),ring=h("i"),go=btn("act more br-ok","Начать",()=>{go.remove();t0=performance.now();raf=requestAnimationFrame(tick)});w.append(ring,l);box.replaceChildren(w,s,go);s.className="br-t";let ph="";
  const tick=n=>{const t=(n-t0)/1000,c=Math.floor(t/(IN+OUT)),x=t%(IN+OUT),inn=x<IN,p=inn?x/IN:1-(x-IN)/OUT,e=.5-.5*Math.cos(Math.PI*p);if(c>=N)return fin("calm",box,"Готово","Пятьдесят секунд только для тебя.","На вдохе сердце немного ускоряется, на выдохе замедляется. Поэтому длинный выдох успокаивает.",.9,()=>box._go());
    ring.style.transform=`scale(${.42+.58*e})`;const q=inn?"Вдох":"Выдох";if(q!==ph){ph=q;l.textContent=q;try{navigator.vibrate?.(inn?14:7)}catch(e){}}s.textContent=`${c+1} из ${N}`;raf=requestAnimationFrame(tick)};
  return()=>cancelAnimationFrame(raf)}

/* ---------- калейдоскоп ---------- */
function kaleido(box){const c=h("canvas","br-k"),N=10,D=Math.min(2,devicePixelRatio||1);let hu=rnd(360),p=null,n=0,sz=0;const x=c.getContext("2d");head(box,"Проведи пальцем по кругу","калейдоскоп","").nextSibling.remove();
  const fit=()=>{const w=c.clientWidth;if(!w)return;sz=w;c.width=c.height=w*D;x.setTransform(D,0,0,D,w*D/2,w*D/2);x.lineCap="round"};
  const seg=(a,b)=>{hu=(hu+1.3)%360;const d=Math.hypot(b[0]-a[0],b[1]-a[1]);x.strokeStyle=ART.hex(.74,.16,hu);x.lineWidth=cl(15-d*.35,2.5,13);for(let i=0;i<N;i++){x.save();x.rotate(i*Math.PI*2/N);if(i%2)x.scale(1,-1);x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();x.restore()}};
  const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left-r.width/2),(e.clientY-r.top-r.height/2)]};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);p=at(e);seg(p,[p[0]+.1,p[1]]);FX.tap()};c.onpointermove=e=>{if(!p)return;for(const q of e.getCoalescedEvents?.()||[e]){const b=at(q);seg(p,b);p=b}if(++n===40)done()};c.onpointerup=c.onpointercancel=()=>p=null;
  const t=h("p","br-x",""),a=h("div","br-a");a.append(btn("act","Очистить",()=>{x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.restore();FX.slide()}),btn("act","Сохранить картинку",()=>{const o=document.createElement("canvas");o.width=o.height=c.width;const y=o.getContext("2d");y.fillStyle=getComputedStyle(c).backgroundColor;y.fillRect(0,0,o.width,o.height);y.drawImage(c,0,0);o.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),l=document.createElement("a");l.href=u;l.download="kaleidoskop.png";l.click();setTimeout(()=>URL.revokeObjectURL(u),2e4)})}));
  const done=()=>{PLAY.done("kaleido",.9);window.sfDay?.("g");window.sfDay?.("g_kaleido");t.textContent="Калейдоскоп придумал физик Дэвид Брюстер, когда изучал свет и зеркала. За первые месяцы игрушку раскупили сотнями тысяч."};
  box.append(c,t,a);requestAnimationFrame(fit);return()=>{}}

const B=[["second","Секундомер в голове","Останови время ровно на нужной секунде, не глядя на цифры.",second],["hue","Цвет по памяти","Две секунды смотришь на оттенок, потом возвращаешь его сам.",hue],["eyeb","Глазомер","Половина, треть, прямой угол. Только на глаз.",eye],["calm","Выдохни","Пять медленных вдохов, и дальше.",calmer],["kaleido","Калейдоскоп","Один палец, десять отражений. Без цели и счёта.",kaleido]];
add(...B.map(([id,n,d,run])=>({id,t:"fun",n,d,how:d,inline:1,flat:1,breath:1,run:(box)=>{box.classList.add("brk");box._go=()=>{box._s?.();box._s=run(box)};box._go();return()=>{box.classList.remove("brk");box._s?.()}}})));
/* следующая передышка: та, которую давно не показывали */
PLAY.breath=()=>B.map(b=>PLAY.get(b[0])).sort((a,b)=>(PLAY.S.sh[a.id]||0)-(PLAY.S.sh[b.id]||0)||Math.random()-.5)[0];
const out={};PLAY.breaths=()=>()=>{const g=B.map(b=>PLAY.get(b[0])).sort((a,b)=>Math.max(PLAY.S.sh[a.id]||0,out[a.id]||0)-Math.max(PLAY.S.sh[b.id]||0,out[b.id]||0))[0];out[g.id]=Date.now()+(out.n=(out.n||0)+1);return g};
})();
