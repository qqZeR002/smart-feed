(function(){
"use strict";
const S=SIGHT,{V,by,calm,CAM}=S,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),esc=t=>t.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const ic=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),flip:ic('<path d="M4.5 10.5A8 8 0 0 1 18 6.5l2 2M20 4v4.5h-4.5M19.5 13.5A8 8 0 0 1 6 17.5l-2-2M4 20v-4.5h4.5"/>'),pic:ic('<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M4.5 16.5l4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5"/><circle cx="15.5" cy="9.3" r="1.3"/>'),eye:ic('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>')};
let el=null,X=null,on=false,run=0;

const html=()=>`<canvas-host></canvas-host><video playsinline muted autoplay aria-hidden="true" tabindex="-1"></video><input type="file" accept="image/*" hidden>
<div class="sc-top"><button class="ib" data-x aria-label="Закрыть">${I.x}</button><span class="sc-safe">Картинка не покидает устройство</span><button class="ib" data-pic aria-label="Взять фото вместо камеры" title="Взять фото">${I.pic}</button><button class="ib" data-flip aria-label="Другая камера" title="Другая камера" hidden>${I.flip}</button></div>
<div class="sc-msg" hidden></div>
<div class="sc-b"><div class="sc-h"><p class="sc-n" aria-live="polite"></p><p class="sc-t"></p></div>
<label class="sc-s" hidden><span></span><input type="range" min="0" max="1" step="0.01" aria-label="Сила"></label>
<div class="sc-r"><button class="act" data-hold>${I.eye}Как вижу я</button><button class="sc-shot" data-shot aria-label="Сделать снимок"></button><button class="act" data-more>Почему так</button></div>
<div class="sc-l" role="radiogroup" aria-label="Чьими глазами смотреть"></div></div>`;

const chips=()=>["a","p"].map(g=>`<span class="sc-g">${g==="a"?"Животные":"Люди"}</span>`+V.filter(v=>v.g===g).map(v=>`<button role="radio" aria-checked="false" data-v="${v.id}"><i style="background-image:url(img/sight/${v.id}.webp)"></i>${v.n}</button>`).join("")).join("");

function mount(){el=document.createElement("section");el.className="scam";el.tabIndex=-1;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Камера чужими глазами");el.innerHTML=html().replace("<canvas-host></canvas-host>","");document.body.append(el);el.querySelector(".sc-l").innerHTML=chips();
  const q=s=>el.querySelector(s),st=el.st={q,v:by("dog"),val:{},mir:0,face:"environment",stream:null,photo:null,vid:q("video"),hold:0,gx:.5,gy:.5,sx:.5,sy:.5,lid:1,to:null};
  el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if("x" in b.dataset)close();else if("flip" in b.dataset){st.face=st.face==="user"?"environment":"user";st.photo=null;cam()}else if("pic" in b.dataset||"file" in b.dataset)q("input[type=file]").click();else if("shot" in b.dataset)shot();else if("more" in b.dataset)more();else if("retry" in b.dataset)cam();else if(b.dataset.v)pick(b.dataset.v)});
  q("input[type=file]").addEventListener("change",async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const id=run;try{const m=await createImageBitmap(f,{imageOrientation:"from-image"});if(!on||id!==run)return m.close();const k=Math.min(1,2048/Math.max(m.width,m.height)),c=document.createElement("canvas");c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);c.getContext("2d").drawImage(m,0,0,c.width,c.height);m.close();stop();msg("");st.photo=c;st.dirty=1;st.mir=0}catch(x){APP.toast("Это фото не открылось, попробуй другое")}});
  const sl=q(".sc-s input");sl.addEventListener("input",()=>{st.val[st.v.id]=+sl.value;lab()});
  const h=q("[data-hold]"),dn=e=>{st.hold=1;h.classList.add("on");try{h.setPointerCapture(e.pointerId)}catch(x){}},up=()=>{st.hold=0;h.classList.remove("on")};h.addEventListener("pointerdown",dn);for(const n of["pointerup","pointercancel","lostpointercapture","blur"])h.addEventListener(n,up);h.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();dn({})}});h.addEventListener("keyup",up);h.addEventListener("contextmenu",e=>e.preventDefault());
  let g=null;const at=e=>{const r=el.getBoundingClientRect();return[(e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height]};
  el.addEventListener("pointerdown",e=>{if(e.target.closest(".sc-b,.sc-top,.sc-msg")||e.button)return;g={id:e.pointerId,x:e.clientX,y:e.clientY};if(st.v.gaze)[st.gx,st.gy]=at(e)});
  el.addEventListener("pointermove",e=>{if(g&&e.pointerId===g.id&&st.v.gaze)[st.gx,st.gy]=at(e)});
  el.addEventListener("pointerup",e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;g=null;if(!st.v.gaze&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1)});el.addEventListener("pointercancel",()=>g=null);
  addEventListener("keydown",e=>{if(!on||document.querySelector(".sh-w"))return;if(e.key==="Escape"){e.stopImmediatePropagation();e.preventDefault();return close()}if(e.key==="Tab"){const f=[...el.querySelectorAll("button,input[type=range]")].filter(b=>b.offsetParent!==null),a=document.activeElement,i=f.indexOf(a);if(i<0||(e.shiftKey?i===0:i===f.length-1)){e.preventDefault();f[e.shiftKey?f.length-1:0]?.focus()}return}if(e.target.type!=="range"&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){e.stopImmediatePropagation();e.preventDefault();step(e.key==="ArrowRight"?1:-1)}},true);
  document.addEventListener("visibilitychange",()=>{if(!on)return;if(document.hidden){st.was=!!st.stream;stop()}else if(st.was&&!st.photo)cam()});
  return st}

const step=d=>{const i=V.indexOf(el.st.v);pick(V[(i+d+V.length)%V.length].id)};
function lab(){const st=el.st,v=st.v,s=st.q(".sc-s");s.hidden=!v.sl;if(!v.sl)return;const x=st.val[v.id]??v.sl[0];s.querySelector("input").value=x;const t=v.sl[1](x);s.querySelector("span").textContent=t;s.querySelector("input").setAttribute("aria-valuetext",t);s.style.setProperty("--p",x)}
function paint(){const st=el.st,v=st.v;st.q(".sc-n").textContent=v.n;st.q(".sc-t").textContent=v.cam||v.t;lab();el.classList.toggle("gz",!!v.gaze);const c=v.k===17;if(c)st.t0=performance.now();for(const b of el.querySelectorAll("[data-v]")){const y=b.dataset.v===v.id;b.setAttribute("aria-checked",y);if(y){const l=b.parentElement;l.scrollTo({left:b.offsetLeft-l.clientWidth/2+b.offsetWidth/2,behavior:calm?"auto":"smooth"})}}}
function pick(id){const st=el.st;if(st.v.id===id&&!st.to)return;PLAY.FX.tap?.();if(calm){st.v=by(id);paint()}else st.to=by(id);try{localStorage.setItem("sf.sight",id)}catch(e){}}

function msg(t,acts=""){const m=el.st.q(".sc-msg");m.hidden=!t;m.innerHTML=t?`<p>${esc(t)}</p>${acts}`:""}
const FAIL='<div><button class="act more" data-retry>Попробовать снова</button><button class="act" data-file>Выбрать фото</button></div>';
function stop(){const st=el.st;run++;st.stream?.getTracks().forEach(t=>t.stop());st.stream=null;st.vid.srcObject=null;st.ready=0}
async function cam(){const st=el.st;stop();st.photo=null;const id=run;if(!navigator.mediaDevices?.getUserMedia)return msg("Этот браузер не даёт сайту камеру. Можно выбрать фото и посмотреть на него.",'<div><button class="act more" data-file>Выбрать фото</button></div>');
  msg("Разреши камеру. Видео обрабатывается прямо здесь, никуда не отправляется и не сохраняется.");
  let s;try{s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:st.face},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}}})}catch(e){if(!on||id!==run)return;return msg(e.name==="NotAllowedError"?"Камера не разрешена. Разрешить её можно в настройках браузера для этого сайта, а пока подойдёт любое фото.":e.name==="NotFoundError"?"Камера не нашлась. Можно выбрать фото и посмотреть на него.":"Камера не включилась. Возможно, её занимает другая программа.",FAIL)}
  if(!on||id!==run)return s.getTracks().forEach(t=>t.stop());
  st.stream=s;st.vid.srcObject=s;const tr=s.getVideoTracks()[0],f=tr.getSettings?.().facingMode;st.mir=f?f==="user":!/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)||st.face==="user";tr.addEventListener("ended",()=>{if(on&&st.stream===s){stop();msg("Камера выключилась.",FAIL)}});
  try{await st.vid.play()}catch(e){}if(!on||id!==run)return;msg("");st.ready=1;
  navigator.mediaDevices.enumerateDevices?.().then(d=>{if(on)st.q("[data-flip]").hidden=d.filter(x=>x.kind==="videoinput").length<2}).catch(()=>{})}

function frame(n){if(!on)return;X.raf=requestAnimationFrame(frame);const st=el.st,{r,T,kt}=X,ms=n-X.last;if(ms<15)return;X.last=n;const dt=Math.min(.05,ms/1000);
  if(st.to){st.lid=Math.min(1,st.lid+dt*8);if(st.lid>=1){st.v=st.to;st.to=null;paint()}}else if(st.lid>0&&(st.ready||st.photo))st.lid=Math.max(0,st.lid-dt*4.5);
  const src=st.photo||(st.ready&&st.vid.readyState>1?st.vid:null);if(!src){r.setClearColor(0x0c0908,1);r.setRenderTarget(null);r.clear();return}
  const sw=src.videoWidth||src.width,sh=src.videoHeight||src.height,w=el.clientWidth,h=el.clientHeight,d=Math.min(2,devicePixelRatio||1)*X.k;if(!sw||!w)return;
  if(X.w!==w||X.h!==h||X.d!==d){X.w=w;X.h=h;X.d=d;r.setPixelRatio(d);r.setSize(w,h,false);kt.size(r.domElement.width,r.domElement.height,w)}
  if(!X.tex||X.src!==src||X.sw!==sw||X.sh!==sh){X.tex?.dispose();if(src===st.vid){src.width=sw;src.height=sh}X.tex=new T.CanvasTexture(src);X.tex.generateMipmaps=false;X.tex.minFilter=X.tex.magFilter;X.src=src;X.sw=sw;X.sh=sh}else if(src===st.vid)X.tex.needsUpdate=true;
  const e=1-Math.exp(-dt*10);st.sx+=(st.gx-st.sx)*e;st.sy+=(st.gy-st.sy)*e;const u=kt.u;kt.use(st.v,st.val[st.v.id]??(st.v.sl?st.v.sl[0]:1));u.gz.value.set(st.sx,st.sy);u.tm.value=st.v.k===17?(n-(st.t0||0))/1000%20:n/1000;u.split.value=st.hold?1:0;u.lid.value=st.lid*st.lid*(3-2*st.lid);
  kt.load(r,X.tex,sw,sh,st.mir);kt.blur(r);kt.show(r);
  if(ms<200){X.sum+=ms;if(++X.n===50){if(X.sum/50>30&&X.k>.55)X.k=Math.max(.5,X.k-.2);X.sum=X.n=0}}}

async function open(id){if(on)return;if(!el)mount();const st=el.st;on=true;let was;try{was=localStorage.getItem("sf.sight")}catch(e){}st.v=by(id)||by(was)||by("dog");st.to=null;st.lid=1;st.hold=0;st.gx=st.sx=.5;st.gy=st.sy=.62;el.classList.add("on");el.back=D3.canvas()?.parentElement;el.foc=document.activeElement;D3.focus(null);paint();el.focus({preventScroll:true});cam();APP.day?.("s3");
  try{if(!X){const o=await D3.K.own(),T=D3.K.T;o.r.toneMapping=T.NoToneMapping;X={r:o.r,T,o,kt:S.kit(T),k:1,sum:0,n:0};o.c.className="sc-c";o.c.setAttribute("role","img");o.c.setAttribute("aria-label","Картинка с камеры");o.c.addEventListener("webglcontextlost",e=>{e.preventDefault();drop();if(on){close();APP.toast("Видеокарта устала. Открой камеру ещё раз")}})}
    if(!on)return drop();el.prepend(X.o.c);X.last=0;cancelAnimationFrame(X.raf);X.raf=requestAnimationFrame(frame)}catch(e){console.warn("sight",e);if(on){close();APP.toast("На этом устройстве 3D-графика не работает")}}}
function drop(){if(!X)return;const x=X;X=null;cancelAnimationFrame(x.raf);x.tex?.dispose();x.kt.free();x.o.c.remove();x.o.free()}
function close(){if(!on)return;on=false;stop();el.st.photo=null;msg("");el.classList.remove("on");drop();const b=el.back;D3.focus(b?.isConnected?b:null);el.foc?.isConnected&&el.foc.focus({preventScroll:true})}

const THEME="--g:#1a1411;--i:#fff4e6;--a:#ffc46a;--s:#fff4e6";
function facts(v,n){const {h}=PLAY,ul=h("ul","sc-src");for(const [t,u] of v.src){const a=h("a","",t),li=h("li");a.href=u;a.target="_blank";a.rel="noopener noreferrer";li.append(a);ul.append(li)}n.append(h("b","sc-hw","Что известно точно"),h("p","sc-how",v.ok),h("b","sc-hw","Что здесь приближение"),h("p","sc-how",v.no),h("b","sc-hw","Источники"),ul);if(v.g==="p"&&v.k>7)n.append(h("p","sc-how","Это иллюстрация, а не проверка зрения. Если картинка перед глазами меняется, покажись окулисту."));return n}
function more(){const v=el.st.v,{h}=PLAY,n=h("div","rul d3-why");n.append(h("h2","",v.n),h("p","",v.more));PLAY.sheet(document.body,facts(v,n),THEME)}
addEventListener("load",()=>{const q=D3.quiz;D3.quiz=k=>{const z=q?.(k);if(k!=="sight")return z;const v=by(S.now?.())||by("dog"),{h}=PLAY,n=h("div","sc-facts");n.append(h("h3","",v.n),h("p","",v.more));facts(v,n);if(z)n.append(z);return n}});

async function shot(){const st=el.st;if(!X||!(st.ready||st.photo)||st.busy)return;st.busy=1;try{const c0=X.r.domElement,v=st.v,W=1080,H=Math.round(cl(c0.height/c0.width,.75,1.6)*W),c=document.createElement("canvas"),x=c.getContext("2d"),k=Math.max(W/c0.width,H/c0.height);c.width=W;c.height=H;X.kt.show(X.r);x.drawImage(c0,(W-c0.width*k)/2,(H-c0.height*k)/2,c0.width*k,c0.height*k);el.classList.remove("fl");void el.offsetWidth;el.classList.add("fl");PLAY.FX.tap?.();
    try{await Promise.all([600,500].map(w=>document.fonts.load(`${w} 60px Onest`,"Ая")))}catch(e){}const g=x.createLinearGradient(0,H-330,0,H);g.addColorStop(0,"#0000");g.addColorStop(1,"#000c");x.fillStyle=g;x.fillRect(0,H-330,W,330);x.fillStyle="#fff";x.font="600 64px Onest,sans-serif";x.fillText(v.g==="a"||v.id==="baby"?`Глазами ${v.of}`:v.n,64,H-112,W-128);x.font="500 30px Onest,sans-serif";x.globalAlpha=.75;x.fillText("Умная лента",64,H-58);
    const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.9)),f=new File([blob],"chuzhimi-glazami.jpg",{type:"image/jpeg"}),can=navigator.canShare?.({files:[f]}),{h,btn}=PLAY,n=h("div","rul fcard"),save=()=>{const u=URL.createObjectURL(blob),a=h("a");a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2e4);APP.toast("Снимок сохранён")};c.className="shc";c.setAttribute("role","img");c.setAttribute("aria-label",`Снимок глазами ${v.of}`);n.append(c,btn("q-next",can?"Отправить другу":"Скачать снимок",()=>{if(!can)return save();navigator.share({files:[f]}).catch(e=>{if(e.name!=="AbortError")save()})}));if(can)n.append(btn("q-next ghost","Скачать",save));if(on)PLAY.sheet(document.body,n,THEME)}finally{st.busy=0}}

document.addEventListener("click",e=>{if(e.target.closest("[data-sight]"))open(S.now?.())});
Object.assign(S,{open,close});
})();
