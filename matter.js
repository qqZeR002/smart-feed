/* Материя: живой фон карточки. У каждой области знаний своё вещество: у космоса лучи, у техники пиксельная рябь,
   у живой природы мрамор и жидкость, у мозга нервная сеть, у истории и искусства зернистая печать.
   Шейдеры из библиотеки Paper Shaders (vendor/paper-shaders.js). На каждый вид один общий невидимый холст,
   карточка получает готовый кадр, поэтому движется только та, что на экране. */
(()=>{
"use strict";
const P=window.PaperShaders,calm=matchMedia("(prefers-reduced-motion:reduce)");
const rgba=(s,a=1)=>{s=String(s).trim();if(s[0]==="#")return[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255).concat(a);const m=s.match(/[\d.]+/g)||[0,0,0];return m.slice(0,3).map(x=>x/255).concat(a)};
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const lum=c=>.3*c[0]+.59*c[1]+.11*c[2];
/* цвета приходят от карточки: g фон, s поддержка, a акцент, i текст. На светлом фоне узор мягче, чтобы текст и фигура читались */
const KINDS={
 rays:{f:"godRaysFragmentShader",sp:.55,size:{offsetY:-.62,scale:1.15},u:(c,L)=>({u_colorBack:c.g,u_colorBloom:mix(c.g,c.s,.7),u_colors:[mix(c.g,c.s,L?.8:.75),mix(c.g,c.a,L?.4:.62),mix(c.g,c.s,.45)],u_colorsCount:3,u_bloom:.35,u_intensity:.85,u_density:.42,u_spotty:.3,u_midSize:.2,u_midIntensity:.35})},
 pixels:{f:"ditheringFragmentShader",sp:.5,size:{scale:1.15},u:(c,L)=>({u_colorBack:c.g,u_colorFront:mix(c.g,c.s,L?.62:.62),u_shape:2,u_type:4,u_pxSize:3.2})},
 ripple:{f:"ditheringFragmentShader",sp:.45,size:{scale:.9},u:(c,L)=>({u_colorBack:c.g,u_colorFront:mix(c.g,c.s,L?.6:.6),u_shape:5,u_type:4,u_pxSize:3.2})},
 fluid:{f:"warpFragmentShader",sp:.35,size:{scale:1.5,rotation:20},u:(c,L)=>({u_colors:[c.g,mix(c.g,c.s,L?.62:.72),mix(c.g,c.s,.28),mix(c.g,c.a,L?.3:.4)],u_colorsCount:4,u_proportion:.42,u_softness:.9,u_shape:2,u_shapeScale:.4,u_distortion:.28,u_swirl:.85,u_swirlIterations:8})},
 marble:{f:"warpFragmentShader",sp:.22,size:{scale:1.1,rotation:-30},u:(c,L)=>({u_colors:[c.g,mix(c.g,c.s,.55),c.g,mix(c.g,c.s,.3)],u_colorsCount:4,u_proportion:.5,u_softness:.35,u_shape:1,u_shapeScale:.12,u_distortion:.22,u_swirl:.7,u_swirlIterations:10})},
 nerve:{f:"neuroNoiseFragmentShader",sp:.4,size:{scale:.62},u:(c,L)=>({u_colorFront:mix(c.g,c.a,L?.5:.7),u_colorMid:mix(c.g,c.s,L?.8:.75),u_colorBack:c.g,u_brightness:.05,u_contrast:.3})},
 print:{f:"grainGradientFragmentShader",sp:.5,size:{scale:1.2},u:(c,L)=>({u_colorBack:c.g,u_colors:[mix(c.g,c.s,.85),mix(c.g,c.a,L?.55:.6),mix(c.g,c.s,.4)],u_colorsCount:3,u_softness:.6,u_intensity:.35,u_noise:.45,u_shape:4})},
 wave:{f:"grainGradientFragmentShader",sp:.6,size:{scale:1,rotation:12},u:(c,L)=>({u_colorBack:c.g,u_colors:[mix(c.g,c.s,.35),mix(c.g,c.s,.8),mix(c.g,c.a,L?.5:.55)],u_colorsCount:3,u_softness:.75,u_intensity:.3,u_noise:.5,u_shape:1})},
 maze:{f:"grainGradientFragmentShader",sp:.4,size:{scale:.7},u:(c,L)=>({u_colorBack:c.g,u_colors:[mix(c.g,c.s,.6),mix(c.g,c.s,.3)],u_colorsCount:2,u_softness:.25,u_intensity:.2,u_noise:.4,u_shape:3})}
};
const OF=[["space|phys|energy|climate|myth","rays"],["ai|tech|code|cs|python|cyber|robot|gaming","pixels"],["quant|electro|speech|music|math|logic|stats","ripple"],["bio|ocean|micro|med|health|chem|pharma|gene|food|cooking|mukbang|vet|plants|zoo","fluid"],["geol|geo|archi|ancient|law|engin","marble"],["brain|neuro|psy|study|socio|philos|anat","nerve"],["history|books|lit|art|film|archeo|rushist|paleo|evo|cross|lab","print"],["travel|english|ling|rus|sport|fitness|cars|fun|comedy","wave"],["save|earn|invest|startup|econ|market|design|cheat","maze"]].map(([k,v])=>[new Set(k.split("|")),v]);
const kindOf=t=>(OF.find(([k])=>k.has(t))||[0,"wave"])[1];

/* ---------- общие холсты ---------- */
const W=300,H=620,pool=new Map();let noise=null,dead=!P;
const ready=P?new Promise(r=>{noise=P.getShaderNoiseTexture();if(!noise||noise.complete)return r();noise.onload=()=>r();noise.onerror=()=>{dead=true;r()}}).then(()=>noise?.decode?.().catch(()=>{})):Promise.resolve();
const sizing=o=>({u_fit:0,u_scale:o.scale??1,u_rotation:o.rotation||0,u_offsetX:o.offsetX||0,u_offsetY:o.offsetY||0,u_originX:.5,u_originY:.5,u_worldWidth:0,u_worldHeight:0});
function mount(f,u){let m=pool.get(f);if(m)return m;const d=document.createElement("div");d.className="mat-src";d.setAttribute("aria-hidden","true");d.style.width=W+"px";d.style.height=H+"px";document.body.append(d);
  try{m=new P.ShaderMount(d,P[f],{...u,u_noiseTexture:noise},{alpha:false,preserveDrawingBuffer:true},0,0,1.5,W*H*2.25)}catch(e){dead=true;d.remove();return null}pool.set(f,m);return m}
/* один кадр: t секунды */
function draw(c,t){if(dead||!c.isConnected)return false;const K=KINDS[c.dataset.m];if(!K)return false;const cs=getComputedStyle(c),q={};for(const k of"gisa")q[k]=rgba(cs.getPropertyValue("--"+k)||"#111111");
  const u={...K.u(q,lum(q.g)>.5),...sizing(K.size)},m=mount(K.f,u);if(!m)return false;m.setUniforms(u);m.setFrame((+c.dataset.seed||0)*977+t*1000*K.sp);
  const s=m.canvasElement;if(!s.width||s.width<10)return false;if(c.width!==s.width||c.height!==s.height){c.width=s.width;c.height=s.height}c.getContext("2d").drawImage(s,0,0);c.classList.add("on");return true}
let act=null,raf=0,last=0,t0=0;
/* фон движется медленно, 24 кадра в секунду ему хватает */
function loop(n){raf=0;if(!act||!act.isConnected||document.hidden)return;if(n-last>41){last=n;draw(act,(n-t0)/1000)}raf=requestAnimationFrame(loop)}
const canvas=e=>e?.querySelector?.("canvas.mat");
/* соседняя карточка получает один готовый кадр заранее */
const still=e=>ready.then(()=>{const c=canvas(e);if(c&&!c._st&&c!==act&&draw(c,0))c._st=1});
const focus=e=>ready.then(()=>{const c=canvas(e);if(c===act&&raf)return;act=c||null;cancelAnimationFrame(raf);raf=0;if(!c)return;if(!t0)t0=performance.now();if(!draw(c,calm.matches?0:(performance.now()-t0)/1000))setTimeout(()=>act===c&&draw(c,0),200);if(!calm.matches)raf=requestAnimationFrame(loop)});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&act&&!raf&&!calm.matches)raf=requestAnimationFrame(loop)});
window.MATTER={kindOf,draw,still,focus,ready,KINDS,html:(topic,seed)=>dead?"":`<canvas class="mat" data-m="${KINDS[topic]?topic:kindOf(topic)}" data-seed="${ART.hash(seed)%997}" aria-hidden="true"></canvas>`};
})();
