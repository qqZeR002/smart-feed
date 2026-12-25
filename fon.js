/* Фон карточки: ровный цвет темы и узор из её маленьких значков. Узор лежит в fon/<тема>.svg и служит маской,
   поэтому цвет берётся у карточки, а один файл подходит и тёмному, и светлому виду. Узор бесшовный:
   сдвиг зависит от карточки, так что двух одинаковых фонов подряд не бывает. Собирает узоры scripts/build_fon.py. */
(()=>{
"use strict";
const F=window.FON||{k:[],same:{}},has=new Set(F.k),W=430,H=880;
const of=t=>{t=F.same[t]||t;return has.has(t)?t:"science"};
const html=(topic,seed)=>{const n=ART.hash(seed),u=`url(fon/${of(topic)}.svg)`,p=`${-(n%W)}px ${-((n>>>9)%H)}px`;return`<div class="mat" aria-hidden="true"><i style="-webkit-mask-image:${u};mask-image:${u};-webkit-mask-position:${p};mask-position:${p}"></i></div>`};
/* тот же фон на холсте, для картинки другу: внизу под текстом узор тише */
const paint=(x,topic,seed,p,w,h)=>new Promise(r=>{const i=new Image,n=ART.hash(seed),k=w/390;i.onerror=()=>r();i.onload=()=>{const c=document.createElement("canvas");c.width=w;c.height=h;const y=c.getContext("2d"),ox=-(n%W)*k,oy=-((n>>>9)%H)*k;
  for(let a=ox;a<w;a+=W*k)for(let b=oy;b<h;b+=H*k)y.drawImage(i,a,b,W*k,H*k);
  const g=y.createLinearGradient(0,0,0,h);[[0,.46],[.35,.46],[.6,.18],[1,.1]].forEach(([s,o])=>g.addColorStop(s,p[2]+Math.round(o*255).toString(16).padStart(2,"0")));y.globalCompositeOperation="source-in";y.fillStyle=g;y.fillRect(0,0,w,h);x.drawImage(c,0,0);r()};i.src=`fon/${of(topic)}.svg`});
window.MATTER={html,of,paint};
})();
