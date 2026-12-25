/* «ИИ или фото»: снимок, два ответа и разбор. Картинки в img/real, подписи и происхождение в bank/real.txt.
   Все картинки одного размера и сжаты одинаково, имена файлов случайные: ответ не выдаёт ничего, кроме самого изображения. */
(function(){
"use strict";
const {h,rnd,rows,pick,shuffle}=PLAY,src=x=>`img/real/${x.f}.webp`;
/* нажатие приближает место под пальцем, дальше картинку можно двигать; второе нажатие возвращает */
function photo(x){
  const w=h("div","rl"),i=new Image(680,680);i.alt=x.t;i.draggable=false;w.append(i);const z=h("span","rl-z");z.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></svg>';w.append(z);w.tabIndex=0;w.setAttribute("role","button");w.setAttribute("aria-label","Приблизить картинку");
  let on=0,X=50,Y=50,px,py,mv=0,id=null;const Z=2.4;
  const put=()=>{i.style.transformOrigin=`${X}% ${Y}%`;i.style.transform=on?`scale(${Z})`:""};
  const flip=(a,b)=>{on=!on;if(on){X=a;Y=b}w.classList.toggle("in",!!on);put()};
  w.onpointerdown=e=>{id=e.pointerId;px=e.clientX;py=e.clientY;mv=0;if(on)w.setPointerCapture(id)};
  w.onpointermove=e=>{if(e.pointerId!==id)return;const dx=e.clientX-px,dy=e.clientY-py;if(!mv&&Math.hypot(dx,dy)<8)return;mv=1;if(!on)return;const k=100/w.clientWidth/(Z-1);X=Math.min(100,Math.max(0,X-dx*k));Y=Math.min(100,Math.max(0,Y-dy*k));px=e.clientX;py=e.clientY;put()};
  w.onpointercancel=()=>{id=null};
  w.onpointerup=e=>{if(e.pointerId!==id)return;id=null;if(mv)return;const r=w.getBoundingClientRect();flip((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)};
  w.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flip(50,50)}};
  /* без картинки вопроса нет: предлагаем загрузить ещё раз */
  i.onerror=()=>{if(w.querySelector(".rl-e"))return;const b=PLAY.btn("rl-e","Картинка не загрузилась. Повторить",e=>{e.stopPropagation();b.remove();i.src=src(x)+"?"+Date.now()});b.onpointerdown=b.onpointerup=e=>e.stopPropagation();w.append(b)};
  i.src=src(x);
  /* после ответа: печать и, если ошибка видна глазом, кружок на ней */
  x.show=()=>{if(on)flip();w.append(h("span","rl-s "+(x.ai?"ai":"ph"),x.ai?"Сделал ИИ":"Настоящее фото"));if(x.m){const c=h("i","rl-m");c.style.left=x.m[0]+"%";c.style.top=x.m[1]+"%";w.append(c)}};
  return w}
const credit=x=>{const p=h("small","rl-c");if(x.ai){p.textContent=`Нейросеть: ${x.by}`;return p}
  const a=(t,u)=>{const e=h("a","",t);e.href=u;e.target="_blank";e.rel="noopener";return e};
  p.append("Фото: ",a(x.by,x.u),", ",a("CC BY 2.0","https://creativecommons.org/licenses/by/2.0/"),", обрезано");return p};
const make=async(id,lv)=>{
  const L=(await rows("real")).map(l=>{const[d,ai,f,t,x,m,by,u]=l.split("|");return{d:+d,ai:ai==="1",f,t,x,m:m&&m.split(",").map(Number),by,u}});
  /* картинок ИИ в раунде каждый раз разное число, чтобы остаток нельзя было вычислить */
  const n=6,k=2+rnd(3),A=pick(id,L.filter(x=>x.ai),k,x=>x.f),B=pick(id,L.filter(x=>!x.ai),n-k,x=>x.f);if(!A.length||!B.length)return[];
  const Q=shuffle([...A,...B]);Q.forEach(x=>{new Image().src=src(x)});
  return Q.map(x=>({q:`${x.t}. Кто это сделал?`,o:["Нейросеть","Фотограф"],two:1,a:x.ai?0:1,x:x.x,key:x.f,img:()=>photo(x),more:f=>{x.show();f.querySelector("p").after(credit(x))}}))};
const def={id:"real",make,text:"В проверке Microsoft 12 500 человек отвечали верно в 62 случаях из 100. Труднее всего им давались виды природы и города."};
PLAY.add({id:"real",t:"quiz",inline:true,n:"ИИ или фото",d:"Одни картинки нарисовала нейросеть, другие снял человек. Нажми на картинку, чтобы рассмотреть ближе.",run:(box,end,ctx)=>PLAY.runQuiz(def,box,end,ctx)});
})();
