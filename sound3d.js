/* Звук 3D-сцен: у каждой свой тихий фон, он откликается на палец и на главу. Всё синтезируется, файлов нет.
   Рядом озвучка: голос телефона читает заголовки, главы и подписи. Общий выключатель звука тот же, что у роликов. */
(function(){
"use strict";
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),R=Math.random,TTS="speechSynthesis" in window;
const sound=()=>LS.get("sf.sound",true),voiceOn=()=>TTS&&LS.get("sf.voice",true)&&sound();
/* звуковые портреты.
   pad: аккорд, громкость, форма волны; air: шум [фильтр, частота, добротность, громкость, скорость волны, глубина волны, сдвиг частоты от главы и пальца];
   seq: отдельные ноты [промежуток от, до, ноты, длительность, громкость, форма, во сколько раз уезжает частота, по порядку] */
const Am=[110,164.8,220,261.6],Dm=[146.8,220,293.7,349.2],F=[87.3,174.6,220,261.6],E9=[82.4,164.8,246.9,370],sky=[523.3,659.3,784,987.8,1174.7],glass=[880,1046.5,1318.5,1568,1975.5];
const P={
time:{pad:[[98,146.8,220,293.7],.08,"sine"],air:["lowpass",420,.5,.1,.08,.4,.6]},
sight:{pad:[[130.8,196,261.6,329.6],.07,"sine"],air:["lowpass",480,.5,.1,.1,.4,.6]},
hole:{pad:[[98,146.8,155.6,233.1],.2,"sawtooth"],air:["lowpass",260,.8,.32,.09,.5,1.6]},
engine:{air:["bandpass",170,1.2,.22,3.3,.85,.8],seq:[.3,.3,[98,98,104,92],.1,.2,"triangle",.55,1]},
deep:{pad:[[110,165,196,247],.13,"sine"],air:["lowpass",620,.6,.36,.13,.45,-.75],seq:[.5,1.9,[420,520,640,760],.12,.05,"sine",1.9]},
fill:{pad:[F,.13,"triangle"],seq:[1.4,3.2,sky,.9,.035,"sine",1]},
wing:{air:["bandpass",520,.7,.42,.21,.25,2.2]},
eye:{pad:[Dm,.13,"triangle"],seq:[2.2,4.4,[587.3,698.5,880],1.4,.03,"sine",1]},
fourier:{pad:[[130.8,196,261.6],.1,"triangle"],seq:[.42,.42,[523.3,784,659.3,1046.5,784,987.8,659.3,784],.5,.03,"sine",1,1]},
atoms:{pad:[E9,.13,"triangle"],seq:[.16,.7,glass,.25,.018,"sine",1]},
sand:{air:["highpass",5200,.5,.07,.3,.4,.4]},
snow:{air:["highpass",3800,.5,.08,.2,.4,.4],seq:[.7,2.4,[1318.5,1568,1760,2093,2637],.08,.03,"sine",1.9]},
jam:{air:["lowpass",260,.7,.5,.12,.6,.6],pad:[[55,82.4],.05,"triangle"]},
net:{pad:[[98,146.8,196],.045,"sine"],seq:[.9,2.6,[587.3,784,880,1174.7],.04,.03,"triangle",.5]},
flock:{air:["bandpass",700,.5,.28,.2,1.4,.8],seq:[.35,1.6,[2349,2637,2960,3136,3520],.014,.02,"sine",.12]},
rain:{air:["highpass",2600,.5,.07,.3,.4,.4],seq:[.12,.7,[1568,1976,2349,2794,3136],.018,.02,"sine",.25]},
quake:{air:["lowpass",140,.8,.75,.35,.9,.9],pad:[[41.2,61.7],.05,"triangle"]},
herd:{pad:[[110,164.8,220],.06,"triangle"],air:["bandpass",700,.5,.08,.25,.4,1.6]},
erode:{air:["bandpass",1500,.5,.2,.3,.5,1.4],pad:[[98,146.8,220],.05,"triangle"]},
sunf:{pad:[[130.8,196,293.7],.08,"triangle"],air:["bandpass",900,.6,.05,.3,.4,1.6],seq:[.45,1.8,[784,880,1046.5,1318.5],.4,.022,"sine",1]},
string:{pad:[[110,165],.018,"sine"],seq:0},
heart:{pad:[[110,146.8,220],.07,"sine"],seq:0},
orbits:{pad:[Am,.14,"triangle"],seq:[1.6,3.6,sky,1.5,.03,"sine",1]},
xray:{air:["bandpass",240,6,.16,.4,.2,1],pad:[[120,240,360],.04,"sine"],seq:[.5,1.5,[1318.5,1568,1760],.05,.022,"square",1]},
year:{pad:[[73.4,146.8,220,329.6],.15,"triangle"],seq:[1,1,[1568,1318.5],.05,.035,"triangle",.8,1]},
people:{pad:[[146.8,220,277.2,370],.12,"triangle"],air:["bandpass",900,.5,.06,.17,.6,.4],seq:[1.2,3,[740,880,1108.7],.9,.024,"sine",1]},
cradle:{pad:[[130.8,196],.05,"sine"]},
light:{pad:[[98,196,293.7,392],.14,"triangle"],seq:[1.28,1.28,[1174.7],.5,.035,"sine",1,1]},
weeks:{pad:[[174.6,261.6,349.2],.06,"sine"],seq:[1,1,[2100,1700],.035,.06,"triangle",.7,1]},
gold:{pad:[[116.5,174.6,233.1,293.7],.12,"triangle"],seq:[.5,1.8,[2093,2637,3136,3520],.7,.02,"sine",1]},
gears:{air:["bandpass",300,2,.14,5.2,.8,.5],seq:[.19,.19,[720,640],.03,.12,"square",.6,1]},
speed:{pad:[[82.4,123.5,185],.14,"sawtooth"],air:["bandpass",380,.6,.2,.11,.4,3.4]},
life:{air:["lowpass",900,.4,.1,.12,.6,.3],seq:[.35,2.2,[2300,2700,3100,3500],.09,.028,"sine",1.35]},
dna:{pad:[[146.8,220,329.6],.1,"triangle"],seq:[.5,.5,[293.7,440,587.3,659.3,587.3,440],.7,.034,"triangle",1,1]},
sizes:{pad:[[65.4,130.8,196,329.6],.16,"triangle"],air:["lowpass",240,.6,.14,.07,.6,.6]},
pend:{pad:[[98,196],.06,"sine"]},
core:{pad:[[73.4,110,146.8],.12,"sawtooth"],air:["lowpass",210,1,.5,.16,.45,.9]},
moon:{pad:[[130.8,196,246.9,329.6],.13,"sine"],seq:[2.6,5,[659.3,784,987.8],2,.028,"sine",1]},
water:{air:["lowpass",900,.5,.3,.16,.85,.6],seq:[.5,2.1,[700,900,1150],.08,.04,"sine",1.7]},
mobius:{pad:[[174.6,220,261.6],.06,"sine"],seq:[.34,.34,[698.5,880,1046.5,1318.5,1046.5,880],.45,.03,"triangle",1,1]},
earth:{pad:[[110,220,277.2,329.6],.12,"triangle"],air:["bandpass",600,.5,.06,.1,.7,.4]},
tess:{pad:[[103.8,155.6,207.7,311.1],.13,"triangle"],seq:[.9,2.4,[622.3,830.6,1244.5],1.1,.028,"sine",1.02]}
};
let ac=null,out=null,nb=null,now=null,act=0,duck=1;
function ctx(){if(ac)return ac;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();out=wire(ac);return ac}
/* общий выход: мягкий потолок громкости */
function wire(a){const g=a.createGain(),c=a.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;g.gain.value=.9;g.connect(c).connect(a.destination);return g}
const noise=a=>{if(nb&&nb.sampleRate===a.sampleRate)return nb;const n=a.sampleRate*4|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.6+(R()*2-1)*.4;d[i]=l*1.7}/* края склеены, петля не щёлкает */const k=a.sampleRate*.1|0;for(let i=0;i<k;i++)d[i]=d[i]*(i/k)+d[n-k+i]*(1-i/k);return nb=b};
const usable=a=>{const n=noise(a);return n.duration-.1};
/* собираем портрет: возвращает ручки, которые крутит кадр */
function build(a,to,id){const p=P[id];if(!p)return null;const g=a.createGain(),S=[],lfo=(f,d,t)=>{const o=a.createOscillator(),k=a.createGain();o.frequency.value=f;k.gain.value=d;o.connect(k).connect(t);o.start();S.push(o)};g.gain.value=0;g.connect(to);const z={g,S,p,t:.6,i:0};
  if(p.pad){const[N,v,w]=p.pad,f=z.f=a.createBiquadFilter();f.type="lowpass";z.f0=w==="sawtooth"?420:1100;f.frequency.value=z.f0;f.Q.value=.4;f.connect(g);N.forEach((n,i)=>{for(const det of[-4,5]){const o=a.createOscillator(),k=a.createGain();o.type=w;o.frequency.value=n;o.detune.value=det;k.gain.value=v/N.length*.62;o.connect(k).connect(f);o.start();S.push(o);if(det<0)lfo(.05+i*.027,v/N.length*.36,k.gain)}})}
  if(p.air){const[ty,fr,q,v,r,d]=p.air,s=a.createBufferSource(),f=z.n=a.createBiquadFilter(),k=a.createGain();s.buffer=noise(a);s.loop=true;s.loopEnd=usable(a);f.type=ty;f.frequency.value=fr;f.Q.value=q;k.gain.value=v*(1-d/2);s.connect(f).connect(k).connect(g);s.start();S.push(s);lfo(r,v*d/2,k.gain)}
  return z}
function note(a,g,f,d,v,w,gl,at=a.currentTime){const o=a.createOscillator(),k=a.createGain();o.type=w;o.frequency.setValueAtTime(f,at);if(gl!==1)o.frequency.exponentialRampToValueAtTime(f*gl,at+d);k.gain.setValueAtTime(0,at);k.gain.linearRampToValueAtTime(v,at+Math.min(.02,d*.2));k.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(k).connect(g);o.start(at);o.stop(at+d+.03)}
function step(a,z,dt,mod){const s=z.p.seq,t=a.currentTime;if(s){z.t-=dt*(1+act*.6);if(z.t<=0){const[a0,b0,N,d,v,w,gl,ord]=s;z.t=a0+R()*(b0-a0);note(a,z.g,ord?N[z.i++%N.length]:N[R()*N.length|0],d,v,w,gl)}}
  if(z.f)z.f.frequency.setTargetAtTime(z.f0*(1+mod*1.8),t,.12);if(z.n){const[,f,,,,,k]=z.p.air;z.n.frequency.setTargetAtTime(Math.max(90,f*(1+k*mod)),t,.12)}}
const kill=z=>{if(!z)return;const t=ac.currentTime;z.g.gain.cancelScheduledValues(t);z.g.gain.setTargetAtTime(0,t,.16);setTimeout(()=>{for(const o of z.S)try{o.stop()}catch(e){}z.g.disconnect()},900)};
/* палец: чем быстрее движется, тем ярче звук */
let px=0,py=0,pt=0;addEventListener("pointermove",e=>{if(!now||!e.target.closest?.(".d3"))return;const t=e.timeStamp,d=Math.hypot(e.clientX-px,e.clientY-py);if(t-pt<120)act=cl(act+d*.006);px=e.clientX;py=e.clientY;pt=t},{passive:true});
/* браузер разрешает звук только после первого касания */
let open=false;const unlock=()=>{if(!sound())return;const a=ctx();if(a&&a.state!=="running")a.resume?.();if(TTS&&!open){open=true;if(voiceOn()){const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u);if(late)talk(late,true)}}open=true};for(const e of["pointerup","click","keydown"])addEventListener(e,unlock,{capture:true,passive:true});

/* ---------- голос ---------- */
let late=null,saidT="",timer=0,turn=0,pick=null;const best=()=>{if(pick)return pick;const V=speechSynthesis.getVoices().filter(v=>/^ru/i.test(v.lang));return pick=V.find(v=>/enhanced|premium|улучш|natural|siri/i.test(v.name))||V[0]||null};if(TTS)speechSynthesis.addEventListener?.("voiceschanged",()=>pick=null);
const UN=[[/(\d)[\u00a0\u202f ](?=\d{3}(\D|$))/g,"$1"],[/[−–](?=\d)/g,"минус "],[/км\/ч/g,"километров в час"],[/км\/с/g,"километров в секунду"],[/(\d) кг(?![а-яё])/g,"$1 килограммов"],[/(\d) км(?![а-яё])/g,"$1 километров"],[/(\d) см(?![а-яё])/g,"$1 сантиметров"],[/(\d) м(?![а-яё])/g,"$1 метров"],[/(\d) с(?![а-яё])/g,"$1 секунд"],[/Гц/g,"герц"],[/°/g," градусов"],[/»(?=[^.,!?:]|$)/g,","],[/[«»]/g,""]];
const clean=t=>UN.reduce((s,[a,b])=>s.replace(a,b),t);
function hush(){clearTimeout(timer);timer=0;turn++;late=null;if(TTS&&speechSynthesis.speaking)speechSynthesis.cancel();duck=1}
function talk(t,force){if(!voiceOn()||!t||!force&&t===saidT)return;if(!open){late=t;return}late=null;saidT=t;const my=++turn;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(clean(t));u.lang="ru-RU";u.rate=1.02;const v=best();if(v)u.voice=v;duck=.35;u.onend=u.onerror=()=>{if(my===turn)duck=1};speechSynthesis.speak(u)}
/* подпись меняется десятки раз, пока ведёшь пальцем: читаем только ту, на которой остановились */
const later=(t,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{timer=0;if(now)down?later(t,ms):talk(t)},ms)};let down=false;addEventListener("pointerdown",()=>down=true,{capture:true,passive:true});for(const e of["pointerup","pointercancel"])addEventListener(e,()=>down=false,{capture:true,passive:true});

D3.snd={
  enter(c){this.leave();now={c,z:null,t0:performance.now()};act=0;saidT="";const it=c.it;later(it.steps?it.steps[0].join(". "):`${it.title}. ${it.how}`,700)},
  leave(){if(!now)return;kill(now.z);now=null;hush()},
  frame(c,dt){if(!now||now.c!==c)return;act*=Math.exp(-dt*1.8);if(!sound()||!ac||ac.state!=="running"){if(now.z&&!sound()){kill(now.z);now.z=null;hush()}return}
    if(!now.z){now.z=build(ac,out,c.id);if(!now.z)return}const n=c.steps?.length-1||0,m=cl((n?c.p/n*.7:0)+act*.7+(c.o.air?.()||0));step(ac,now.z,dt,m);now.z.g.gain.setTargetAtTime(duck*.8,ac.currentTime,.35)},
  chapter(t,x){if(now)later(`${t}. ${x}`,260)},
  /* подсказку, что делать руками, уже прочитали; дальше читаем то, что рассказывает сцена после касания */
  said(t){if(now&&!now.c.steps&&now.c.box.parentElement.classList.contains("used"))later(t,650)},
  busy:()=>!!now?.z,
  why(it){if(voiceOn())talk(it.why,true)},hush,voiceOn,has:TTS,
  toggle(){const v=!voiceOn();LS.set("sf.voice",v);if(v&&!sound())document.getElementById("snd")?.click();if(v){open=true;const c=now?.c;if(c){const h=c.box.parentElement;talk(`${h.querySelector(".hk2").textContent}. ${h.querySelector(".d3-say").textContent}`,true)}}else hush();return v},
  /* для проверки: записать портрет сцены без колонок */
  async test(id,sec=6){const a=new OfflineAudioContext(1,44100*sec,44100),z=build(a,wire(a),id);z.g.gain.value=.8;const s=z.p.seq;if(s)for(let t=.2,i=0;t<sec;t+=s[0]+R()*(s[1]-s[0]))note(a,z.g,s[7]?s[2][i++%s[2].length]:s[2][R()*s[2].length|0],s[3],s[4],s[5],s[6],t);const b=await a.startRendering();return b.getChannelData(0)},list:Object.keys(P)};
document.addEventListener("visibilitychange",()=>{if(document.hidden){hush();ac?.suspend?.()}else if(sound())ac?.resume?.()});
/* кнопки «голос» на карточках и на весь экран */
const I=v=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>${v?'<path d="M8.5 9.8v2.4M12 8.4v5.2M15.5 9.8v2.4"/>':'<path d="M9.8 8.8l4.4 4.4M14.2 8.8l-4.4 4.4"/>'}</svg>`;
D3.voiceBtn=()=>TTS?`<button class="ia" data-d3voice aria-label="${voiceOn()?"Выключить озвучку":"Включить озвучку"}" title="Озвучка">${I(voiceOn())}</button>`:"";
document.addEventListener("click",e=>{const b=e.target.closest("[data-d3voice]");if(b){const v=D3.snd.toggle();document.querySelectorAll("[data-d3voice]").forEach(x=>{x.innerHTML=I(v);x.setAttribute("aria-label",v?"Выключить озвучку":"Включить озвучку")});return}const s=e.target.closest("[data-d3snd]");if(s){document.getElementById("snd").click();s.innerHTML=document.getElementById("snd").innerHTML}});
})();
