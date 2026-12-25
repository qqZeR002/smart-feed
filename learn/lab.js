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
  A:"var(--a)",S:"var(--s)",I:"var(--i)",H:"var(--hair)",C:"var(--cell2)",G:"var(--g)"};
const{svg,out,btns,A,S,I,H,C}=K,F=LC.fmt;
window.LAB={
/* шаги выбора: отвечай на вопросы и придёшь к правилу. Данные кладут файлы предметов в LAB.trees */
tree(box,{t}){const T=LAB.trees[t],q=document.createElement("p"),way=document.createElement("div");q.className="lb-o";way.className="ln-mut";let b;box.append(way,q);let path=[];
  const go=k=>{const n=T[k];b?.remove();way.textContent=path.join(" → ");q.innerHTML=LC.rich(n.q||n.a);b=n.q?btns(box,n.o.map((o,i)=>[i,o[0]]),i=>{path.push(n.o[i][0]);go(n.o[i][1])}):btns(box,[["s","Начать с другим словом"]],()=>{path=[];go("s")})};go("s")},
trees:{},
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
