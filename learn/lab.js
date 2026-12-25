/* Наглядные модели уроков: общие детали. Каждая модель это LAB.имя(куда, параметры), может вернуть функцию остановки. */
(function(){
"use strict";
const NS="http://www.w3.org/2000/svg";
const K=window.LABK={
  el(n,a={},t){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;return e},
  svg(box,w,h,label){const s=K.el("svg",{viewBox:`0 0 ${w} ${h}`,role:"img","aria-label":label||"Модель"});box.append(s);s.add=(n,a,t)=>{const e=K.el(n,a,t);s.append(e);return e};s.at=e=>{const r=s.getBoundingClientRect(),k=Math.max(w/r.width,h/r.height);return[(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height,k]};s.clear=()=>s.replaceChildren();return s},
  /* перетаскивание: палец может начать и рядом с точкой */
  drag(s,fn,start){s.style.touchAction="none";let on=false;s.onpointerdown=e=>{const p=s.at(e);if(start&&start(...p)===false)return;on=true;try{s.setPointerCapture(e.pointerId)}catch{}fn(...p);e.preventDefault()};s.onpointermove=e=>{if(on)fn(...s.at(e))};s.onpointerup=s.onpointercancel=()=>{on=false}},
  slider(box,label,min,max,step,v,fn,f=x=>LC.fmt(x)){const r=document.createElement("label");r.className="lb-r";const a=document.createElement("span"),i=document.createElement("input"),o=document.createElement("output");a.innerHTML=label;i.type="range";Object.assign(i,{min,max,step,value:v});o.innerHTML=f(+v);i.oninput=()=>{o.innerHTML=f(+i.value);fn(+i.value)};r.append(a,i,o);box.append(r);return{set(x){i.value=x;o.innerHTML=f(+x)},get v(){return+i.value},max(x){i.max=x},el:r}},
  out(box){const o=document.createElement("div");o.className="lb-o";o.setAttribute("aria-live","polite");box.append(o);return{set(t){o.innerHTML=LC.rich(t)}}},
  btns(box,list,fn,cur){const w=document.createElement("div");w.className="lb-b";const L=list.map(([k,t])=>{const b=document.createElement("button");b.type="button";b.innerHTML=LC.rich(t);if(cur!==undefined)b.setAttribute("aria-pressed",k===cur);b.onclick=()=>{window.FX?.tap?.();if(cur!==undefined)L.forEach(x=>x.setAttribute("aria-pressed",x===b));fn(k)};w.append(b);return b});box.append(w);return w},
  loop(fn){let id,t0=performance.now(),on=true;const f=t=>{if(!on)return;if(!document.hidden)fn(Math.min(.05,(t-t0)/1000));t0=t;id=requestAnimationFrame(f)};id=requestAnimationFrame(f);return()=>{on=false;cancelAnimationFrame(id)}},
  /* координатная сетка: возвращает перевод чисел в точки и рисует кривую */
  axes(s,x0,x1,y0,y1,w,h,g=1){s.style.overflow="hidden";const X=x=>(x-x0)/(x1-x0)*w,Y=y=>h-(y-y0)/(y1-y0)*h,{H,I}=K;for(let x=Math.ceil(x0/g)*g;x<=x1;x+=g){s.add("line",{x1:X(x),x2:X(x),y1:0,y2:h,stroke:H});if(x&&x>x0&&x<x1)s.add("text",{x:X(x),y:Math.min(h-3,Y(0)+13),"text-anchor":"middle",class:"m"},LC.fmt(x))}for(let y=Math.ceil(y0/g)*g;y<=y1;y+=g){s.add("line",{x1:0,x2:w,y1:Y(y),y2:Y(y),stroke:H});if(y&&y>y0&&y<y1)s.add("text",{x:Math.max(12,X(0)-5),y:Y(y)+4,"text-anchor":"end",class:"m"},LC.fmt(y))}s.add("path",{d:`M0 ${Y(0)}H${w}M${X(0)} ${h}V0`,stroke:I,"stroke-width":1.5,fill:"none"});
    return{X,Y,x:q=>x0+q/w*(x1-x0),y:q=>y0+(h-q)/h*(y1-y0),curve(f,c,o={}){let d="",on=false;for(let i=0;i<=w;i+=2){const y=f(x0+i/w*(x1-x0));if(!isFinite(y)||Math.abs(y)>1e4){on=false;continue}const q=Math.max(-h,Math.min(2*h,Y(y)));d+=(on?"L":"M")+i+" "+q.toFixed(1);on=true}return s.add("path",{d,fill:"none",stroke:c,"stroke-width":3.5,"stroke-linejoin":"round",...o})},dot(x,y,c=K.A,r=8){return s.add("circle",{cx:X(x),cy:Y(y),r,fill:c})}}},
  A:"var(--a)",S:"var(--s)",I:"var(--i)",H:"var(--hair)",C:"var(--cell2)",G:"var(--g)"};
const{svg,out,btns,A,S,I,H,C,G}=K,F=LC.fmt;
window.LAB={
/* шаги выбора: отвечай на вопросы и придёшь к правилу. Данные кладут файлы предметов в LAB.trees */
tree(box,{t}){const T=LAB.trees[t],q=document.createElement("p"),way=document.createElement("div");q.className="lb-o";way.className="ln-mut";let b;box.append(way,q);let path=[];
  const go=k=>{const n=T[k];b?.remove();way.textContent=path.join(" → ");q.innerHTML=LC.rich(n.q||n.a);b=n.q?btns(box,n.o.map((o,i)=>[i,o[0]]),i=>{path.push(n.o[i][0]);go(n.o[i][1])}):btns(box,[["s","Начать с другим словом"]],()=>{path=[];go("s")})};go("s")},
trees:{},
/* лента времени: данные LAB.times[имя]=[[год, подпись, рассказ],…] */
times:{},
time(box,{t}){const L=LAB.times[t],y0=L[0][0],y1=L[L.length-1][0],s=svg(box,340,86,"Лента времени"),b=document.createElement("p");b.className="lb-o";let k=0;/* места точек: по времени, но не ближе 15, чтобы попадать пальцем */const P=L.map(e=>16+(e[0]-y0)/(y1-y0||1)*308);for(let n=0;n<60;n++)for(let i=1;i<P.length;i++){const d=15-P[i]+P[i-1];if(d>0){P[i-1]=Math.max(16,P[i-1]-d/2);P[i]=Math.min(324,P[i]+d/2)}}const yr=y=>t==="life_time"?(y>-1?"300 тыс. лет назад":`${LC.fmt(-y)} млн лет назад`):y<-20000?`примерно ${LC.fmt(-y)} лет назад`:y<0?`${-y} год до н. э.`:`${Math.floor(y)} год`;
  const draw=()=>{s.clear();s.add("line",{x1:8,x2:332,y1:44,y2:44,stroke:H,"stroke-width":4,"stroke-linecap":"round"});s.add("line",{x1:8,x2:P[k],y1:44,y2:44,stroke:A,"stroke-width":4,"stroke-linecap":"round"});L.forEach((e,i)=>s.add("circle",{cx:P[i],cy:44,r:i===k?10:6,fill:i<=k?A:C,stroke:G,"stroke-width":2}));const a=P[k];s.add("text",{x:Math.max(yr(L[k][0]).length*5,Math.min(340-yr(L[k][0]).length*5,a)),y:22,"text-anchor":"middle",style:"font-size:17px;font-weight:700"},yr(L[k][0]));b.innerHTML=`<b>${LC.rich(L[k][1])}</b><br><span class="ln-mut">${LC.rich(L[k][2])}</span>`};
  K.drag(s,x=>{let m=0;L.forEach((e,i)=>{if(Math.abs(P[i]-x)<Math.abs(P[m]-x))m=i});if(m!==k){k=m;window.FX?.tap?.();draw()}});btns(box,[[-1,"Раньше"],[1,"Позже"]],d=>{k=Math.max(0,Math.min(L.length-1,k+d));draw()});box.append(b);draw()},
/* числовая прямая с точкой, которую можно тащить: min max step v; round=10 показывает ближайшее круглое; abs показывает модуль */
line(box,g){const a=+g.min,b=+g.max,st=+(g.step||1),big=+(g.big||(b-a)/10),W=340,s=svg(box,W,96,"Числовая прямая"),o=out(box),X=v=>20+(v-a)/(b-a)*(W-40);let v=+(g.v??a);
  const draw=()=>{s.clear();s.add("line",{x1:8,x2:W-8,y1:52,y2:52,stroke:I,"stroke-width":2,"stroke-linecap":"round"});for(let i=0;i<=Math.round((b-a)/big);i++){const x=a+i*big;s.add("line",{x1:X(x),x2:X(x),y1:45,y2:59,stroke:I,"stroke-width":Math.abs(x)<1e-9?3:1.4});s.add("text",{x:X(x),y:78,"text-anchor":"middle",class:"m"},F(x,3))}
    let t=`$${F(v,3)}$`;if(g.round){const r=+g.round,lo=Math.floor(v/r+1e-9)*r,hi=lo+r,n=Math.floor(v/r+.5+1e-9)*r;s.add("rect",{x:X(lo),y:48,width:X(hi)-X(lo),height:8,fill:A,opacity:.35});s.add("circle",{cx:X(n),cy:52,r:6,fill:"none",stroke:A,"stroke-width":3});t=v===lo?`$${F(v,3)}$ уже круглое`:`$${F(v,3)}≈${F(n,3)}$, до ${F(n,3)} ближе${Math.abs(v-lo-r/2)<1e-9?" не стало: ровно середина, договорились вверх":""}`}
    if(g.abs){s.add("line",{x1:X(0),x2:X(v),y1:52,y2:52,stroke:A,"stroke-width":7,"stroke-linecap":"round"});t=`$∣${F(v,3)}∣=${F(Math.abs(v),3)}$: столько шагов до нуля`}
    if(g.opp){s.add("circle",{cx:X(-v),cy:52,r:8,fill:S});t=`Число $${F(v,3)}$, противоположное $${F(-v,3)}$`}
    s.add("circle",{cx:X(v),cy:52,r:11,fill:A});s.add("text",{x:X(v),y:30,"text-anchor":"middle",style:"font-size:17px;font-weight:700"},F(v,3));o.set(t)};
  K.drag(s,x=>{v=Math.round(Math.max(a,Math.min(b,a+(x-20)/(W-40)*(b-a)))/st)*st;draw()});draw()}
};
})();
