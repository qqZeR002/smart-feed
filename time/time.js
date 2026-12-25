(function(){
"use strict";
const K=D3.K,{cl,mix,sm,calm,FX,nf}=K,{PI,sin,cos,abs,min,max,floor,round,exp,log,pow}=Math,Y=2026,BB=13.787e9,EARTH=4.543e9;
let EV=null,wait=null;
const era=k=>TIME.eras[k];
const load=()=>wait||(wait=fetch("know/time.json").then(r=>r.json()).then(a=>{EV=a.map(e=>({...e,ago:e.b!=null?BB-e.b:e.ago!=null?e.ago:Y-e.y}));const g={};EV.forEach((e,i)=>(g[e.e]??=[]).push(i));for(const k in g)g[k].forEach((i,j)=>EV[i].u=e01(EV[i],j,g[k].length))}).catch(()=>{wait=null}));
const e01=(e,j,n)=>e.u??(n>1?j/(n-1):.5);

const trim=(v,d)=>nf(v,d).replace(/,0+$/,"").replace(/(,\d*?)0+$/,"$1");
const word=(v,a,b,c)=>v%1?b:K.pl(v,a,b,c);
const span=v=>{if(v>=1e9){const q=+(v/1e9).toFixed(v>=1e10?1:2);return`${trim(q,2)} млрд лет`}if(v>=1e6){const q=v>=1e7?round(v/1e6):+(v/1e6).toFixed(1);return`${trim(q,1)} млн лет`}if(v>=1e4)return`${round(v/1e3)} ${K.pl(round(v/1e3),"тысяча","тысячи","тысяч")} лет`;const q=round(v);return`${q.toLocaleString("ru-RU")} ${K.pl(q,"год","года","лет")}`};
const when=e=>{if(e.b===0)return[e.bs,""];if(e.b!=null&&e.b<1e9)return e.b<1?[e.bs||"Первый миг","после Большого взрыва"]:[span(e.b),"после Большого взрыва"];if(e.ago>=1e4)return[span(e.ago),"назад"];const y=round(Y-e.ago);if(e.a)return[`около ${y<=0?1-y:y} года`,y<=0?"до нашей эры":""];return y<=0?[`${1-y} год`,"до нашей эры"]:[`${y} год`,y<1000?"нашей эры":""]};
const since=e=>{if(e.b!=null&&e.b<1e9)return`${span(e.ago)} назад`;if(e.ago>EARTH)return`Вселенной ${span(BB-e.ago)}`;if(e.ago>1e6)return EARTH-e.ago<2e7?"Земля только собирается":`Земле ${span(EARTH-e.ago)}`;return""};
const at=p=>{const n=EV.length-1,i=min(n-1,floor(p)),f=p-i,a=EV[i],b=EV[i+1];if(a.b!=null&&b.b!=null&&b.b<2e9){const x=max(a.b,1),y=max(b.b,1);return{b:x*pow(y/x,f),ago:BB-x*pow(y/x,f)}}const x=max(a.ago,1),y=max(b.ago,1);return{ago:x*pow(y/x,f)}};

const VS="varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}";
const half=x=>{if(x<=0)return 0;const e=floor(Math.log2(x));if(e<-14)return round(x*16777216);return(e+15<<10)|round((x/2**e-1)*1024)};
const noise=T=>{let s=9241;const r=()=>(s=(s*16807)%2147483647)/2147483647,a=new Float32Array(65536).map(r),d=new Uint16Array(65536*4);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=y*256+x;d[i*4]=half(a[i]);d[i*4+1]=half(a[((y-17)&255)*256+((x-37)&255)]);d[i*4+3]=15360}const t=new T.DataTexture(d,256,256,1023,T.HalfFloatType);t.magFilter=t.minFilter=1006;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t};

const RUN={
time(say){const T=K.T,s=new T.Scene(),c=new T.PerspectiveCamera(),nt=noise(T),v=x=>({value:x}),quad=(m,sc)=>{const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);return q};
  const cu={a:v(null),b:v(null),k:v(0),w:v(0),t:v(0),r:v(1),N:v(nt),R:v(new T.Vector2(1,1))};
  quad(new T.ShaderMaterial({uniforms:cu,depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:`uniform sampler2D a,b,N;uniform float k,w,t,r;uniform vec2 R;varying vec2 U;
   vec3 tap(sampler2D m,vec2 q){vec2 C=vec2(.5,.67),d=(q-C);float W=abs(w);if(W<.004){return texture2D(m,q).rgb;}vec3 s=vec3(0.);float n=0.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<12;i++){float f=(float(i)+j)/12.;vec2 x=C+d*(1.-W*f*.55);float g=1.-f*.6;s+=vec3(texture2D(m,x+d*W*.035).r,texture2D(m,x).g,texture2D(m,x-d*W*.035).b)*g;n+=g;}return s/n;}
   void main(){vec2 d=(U-vec2(.5,.67))*vec2(1.,r);vec3 c;if(k<=.001)c=tap(a,U);else if(k>=.999)c=tap(b,U);else{float n=texture2D(N,U*vec2(.03,.03*r)).r*.5+texture2D(N,U*vec2(.075,.075*r)+.3).r*.3+texture2D(N,U*vec2(.2,.2*r)).r*.2;float e=n*.55+length(d)*.62;float th=k*1.75-.3;float m=smoothstep(th+.13,th-.13,e);float rim=exp(-pow((e-th)*9.,2.));c=mix(tap(a,U),tap(b,U),m)+rim*vec3(1.1,.72,.42)*.55*sin(k*3.14159);}
    c*=1.-.32*smoothstep(.45,1.25,length(d));c=max(c,0.)*.82;c=1.22*(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float q=fract(52.9829189*fract(dot(gl_FragCoord.xy+t,vec2(.06711056,.00583715))));gl_FragColor.rgb+=(q-.5)*.018;}`}),s);
  const live=new Map(),tgt=(d,n=0)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:d,samples:n}),slot=[0,1].map(()=>({h:[tgt(false),tgt(false)],i:0,k:"",n:0})),raw=tgt(false),au={n:v(null),o:v(null),q:v(0),p:v(new T.Vector2())},am=new T.ShaderMaterial({uniforms:au,vertexShader:VS,depthTest:false,depthWrite:false,fragmentShader:`uniform sampler2D n,o;uniform float q;uniform vec2 p;varying vec2 U;void main(){vec3 c=texture2D(n,U).rgb,a=c,b=c;for(int i=0;i<8;i++){vec2 d=i<4?vec2(i<2?1.:-1.,i%2==0?1.:-1.):vec2(i<6?(i==4?1.:-1.):0.,i<6?0.:(i==6?1.:-1.));vec3 x=texture2D(n,U+d*p).rgb;a=min(a,x);b=max(b,x);}vec3 w=(b-a)*.35;vec3 h=clamp(texture2D(o,U).rgb,a-w,b+w);gl_FragColor=vec4(mix(min(c,vec3(40.)),h,q),1.);}`}),fs=new T.Scene(),fq=quad(null,fs);let W=1,H=1;
  const get=k=>{let x=live.get(k);if(x)return x;const e=era(k);if(e.make)x=e.make(T,{noise:nt,quad,VS,K});else{const u={R:v(new T.Vector2()),t:v(0),u:v(0),yaw:v(0),pit:v(0),N:v(nt),J:v(new T.Vector2()),F0:v(0),...(e.more?.(T)||{})};x={u,m:new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:e.frag,depthTest:false,depthWrite:false})}}live.set(k,x);return x};
  const vw={},view=k=>vw[k]??={y:0,p:0};
  const fit=(rt,w,h)=>{if(rt.width!==w||rt.height!==h){rt.setSize(w,h);return 1}return 0};let fno=0;
  const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=floor(i/b)}return r};
  const draw=(k,u,S,dt)=>{const e=era(k),x=get(k),q=e.scale||1,w=max(2,round(W*q)),h=max(2,round(H*q)),R=K.R,V=view(k),yw=e.yaw+V.y,pt=cl(e.pit+V.p,...e.lim);
    if(x.draw){const z=x.draw(R,{u,t:time,yaw:yw,pit:pt,w,h,dt,pr:R.getPixelRatio()});R.setRenderTarget(null);S.k="";return z}
    const a=S.h[S.i],b=S.h[S.i^1],n=fit(raw,w,h)+fit(a,w,h)+fit(b,w,h);if(n||S.k!==k)S.n=0;S.k=k;const U=x.u;U.R.value.set(w,h);U.t.value=time;U.u.value=u;U.yaw.value=yw;U.pit.value=pt;U.F0.value=fno%1024;const j=fno%16+1;U.J.value.set(hal(j,2)-.5,hal(j,3)-.5);
    fq.material=x.m;R.setRenderTarget(raw);R.render(fs,c);const mv=abs(vel)*.5+(drag?.12:0)+abs(vy)*.25;au.n.value=raw.texture;au.o.value=a.texture;au.p.value.set(1/w,1/h);au.q.value=S.n++?cl(.9-mv,.35,.9):0;fq.material=am;R.setRenderTarget(b);R.render(fs,c);R.setRenderTarget(null);S.i^=1;return b.texture};
  let sv=0,time=calm?20:0,fresh=0,seenAt=0,p=-1,goal=-1,vel=0,now="",vy=0,vp=0,drag=0,hold=0,host=null,ui=null,shown=-1,intro=calm?0:1,warp=0,lastY="";
  const pick=()=>{let was=[];try{was=JSON.parse(localStorage.getItem("sf.time"))||[]}catch(e){}was=was.filter(Number.isInteger);let i,n=0;do i=floor(Math.random()*EV.length);while(was.includes(i)&&n++<200);try{localStorage.setItem("sf.time",JSON.stringify([...was,i].slice(-60)))}catch(e){}return i};
  const seg=p=>{const n=EV.length-1,i=min(n-1,floor(p)),f=p-i,a=EV[i],b=EV[i+1];if(a.e===b.e)return{a:a.e,u:mix(a.u,b.u,f),k:0};const A=era(a.e).film,B=era(b.e).film;return{a:a.e,u:A?cl(a.u+f*.45,0,1):a.u,b:b.e,v:B?cl(b.u-(1-f)*.45,0,1):b.u,k:A&&B?sm((f-.32)/.36):sm((f-.18)/.64)}};
  const mount=h=>{host=h;shown=-1;lastY="";ui=null;const t=h.querySelector(".d3-t");if(!t)return;h.classList.add("tmx");h.querySelector(".tm-y")?.remove();h.querySelector(".tm-r")?.remove();
    const y=document.createElement("p"),r=document.createElement("div");y.className="tm-y";const fc=document.createElement("ul");h.querySelector(".tm-f")?.remove();fc.className="tm-f";y.innerHTML="<b></b><span></span><small></small>";r.className="tm-r";r.tabIndex=0;r.setAttribute("role","slider");r.setAttribute("aria-label","Лента времени");r.setAttribute("aria-valuemin",0);r.setAttribute("aria-valuemax",EV.length-1);
    r.innerHTML=`<div class="tm-s">${EV.map((e,i)=>`<i class="${!i||EV[i-1].e!==e.e?"era":""}" style="left:${i*GAP}px"></i>`).join("")}</div>`;
    {const m=t.querySelector("[data-d3why]");if(m)m.textContent="Подробнее"}t.insertBefore(y,t.querySelector(".hk2"));t.insertBefore(fc,t.querySelector(".bar"));t.insertBefore(r,t.querySelector(".bar"));
    let g=null;r.addEventListener("pointerdown",e=>{g={x:e.clientX,m:0,v:0,t:e.timeStamp};r.setPointerCapture(e.pointerId);hold=1;intro=0;goal=p;e.stopPropagation()});
    r.addEventListener("pointermove",e=>{if(!g)return;const d=e.clientX-g.x,q=max(1,e.timeStamp-g.t);g.m+=abs(d);g.v=mix(g.v,d/q,.4);g.x=e.clientX;g.t=e.timeStamp;goal=cl(goal-d/GAP,-.3,EV.length-.7);h.classList.add("used")});
    const up=e=>{if(!g)return;const z=g;g=null;hold=0;if(z.m<6){const b=r.getBoundingClientRect();goal=round(p)+round((e.clientX-b.left-b.width/2)/GAP)}else goal-=(e.timeStamp-z.t>90?0:z.v)*170/GAP;goal=cl(round(goal),0,EV.length-1)};r.addEventListener("pointerup",up);r.addEventListener("pointercancel",up);
    r.addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowLeft:-1,PageDown:5,PageUp:-5}[e.key];if(d){e.preventDefault();e.stopPropagation();intro=0;goal=cl(round(goal)+d,0,EV.length-1)}});
    ui={y,r,f:fc,s:r.firstChild,t:h.querySelector(".hk2"),b:[...y.children]}};
  const show=()=>{const i=cl(round(p),0,EV.length-1),e=EV[i],still=abs(p-i)<.02,w=when(still?e:at(cl(p,0,EV.length-1))),q=since(still?e:at(cl(p,0,EV.length-1))),k=w.join()+q;if(k!==lastY){lastY=k;ui.b[0].textContent=w[0];ui.b[1].textContent=w[1];ui.b[2].textContent=q}
    ui.s.style.transform=`translateX(${(-p*GAP).toFixed(1)}px)`;
    if(i!==shown){const f=shown<0,dir=i>shown?1:-1;ui.s.children[shown]?.classList.remove("on");ui.s.children[i].classList.add("on");shown=i;D3.by("time").now={title:e.h,why:e.m||e.x,parts:e.s};ui.f.innerHTML=(e.f||[]).map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join("");ui.t.textContent=e.h;say(e.x);const q=host.querySelector(".d3-say");if(q)q.textContent=e.x;ui.r.setAttribute("aria-valuenow",i);ui.r.setAttribute("aria-valuetext",`${when(e).join(" ")}. ${e.h}`);if(!f){hold?FX().tap():FX().slide();if(!calm&&window.Motion)[ui.t,q,ui.f].forEach((x,j)=>Motion.animate(x,{opacity:[0,1],y:[dir*14,0]},{type:"spring",stiffness:240,damping:28,delay:j*.04}))}}};
  const GAP=26;
  const o={s,c,raw:1,glow:.7,size(w,h){W=w;H=h;cu.r.value=h/w;cu.R.value.set(w,h)},
    tick(dt){const h=D3.canvas()?.closest(".d3")?.parentElement;if(!EV){load();return}{const n=performance.now();if(p<0||fresh&&n-seenAt>12e4){p=goal=pick();vel=0}fresh=0;seenAt=n}if(h&&h!==host||h&&!h.querySelector(".tm-r"))mount(h);
      time+=calm?0:dt;const pp=p;p+=(goal-p)*(1-exp(-dt*(hold?16:4.2)));if(abs(goal-p)<.0006)p=goal;p=cl(p,0,EV.length-1);vel=mix(vel,(p-pp)/dt,.25);warp=mix(warp,cl(abs(vel)*.16-.03,0,.75),1-exp(-dt*9));
      {const g=seg(p),k=g.k>.5?g.b:g.a;if(k!==now){const o=now;now=k;vy=vp=0;if(o&&vw[o])vw[o].old=1;if(vw[k]?.old)vw[k]={y:0,p:0}}if(!drag){const e=era(k),V=view(k);V.y+=(vy+(calm?0:e.spin||0))*dt;V.p+=vp*dt;const q=exp(-dt*2.4);vy*=q;vp*=q;V.p*=exp(-dt*.12)}}
      const g=seg(p),A=era(g.a),B=g.k>0?era(g.b):null;cu.t.value=calm?0:floor(time*60)%64;cu.w.value=calm?0:warp;cu.k.value=g.k;fno++;const sl=k=>slot.find(x=>x.k===k)||slot.find(x=>x.k!==g.a&&x.k!==g.b)||slot[0];let ta=null,tb=null;if(g.k<.999)ta=draw(g.a,g.u,sl(g.a),dt);if(B)tb=draw(g.b,g.v,sl(g.b),dt);cu.a.value=ta||tb;cu.b.value=tb||ta;o.glow=B?mix(A.glow,B.glow,g.k):A.glow;
      if(ui)show();
      if(!B&&!hold){const i=round(p),nx=EV[i+1]?.e;for(const j of[i+1,i-1,i+2])EV[j]&&era(EV[j].e).load?.();if(nx&&nx!==g.a&&!live.has(nx)){const x=get(nx);if(x.m){const m=fq.material;fq.material=x.m;K.R.compileAsync?.(fs,c);fq.material=m}}}},
    move(e){if(EV&&era(EV[cl(round(p),0,EV.length-1)].e).film){if(!drag){goal=p;intro=0}drag=hold=2;goal=cl(goal-e.dx*2.4,-.2,EV.length-.8);sv=-e.vx*2.4;return}drag=1;const V=view(now||seg(p).a);V.y-=e.dx*2.6;V.p+=e.dy*1.8;vy=-e.vx*2.6;vp=e.vy*1.8},up(){if(drag===2){hold=0;goal=cl(goal+cl(sv*.22,-2,2),0,EV.length-1);const i=min(EV.length-2,floor(goal)),f=goal-i;if(EV[i].e!==EV[i+1].e||abs(goal-round(goal))<.12)goal=round(goal);sv=0}drag=0},
    tap(e){goal=cl(round(goal)+(e.nx<-.35?-1:1),0,EV.length-1)},
    reset(){host=null;fresh=1},to(i){intro=0;goal=cl(i,0,EV.length-1)},go(i){goal=p=cl(i,0,EV.length-1)},get n(){return EV?.length},get p(){return p},
    dispose(){live.forEach(x=>{x.m?.dispose();x.dispose?.()});live.clear();slot.forEach(x=>x.h.forEach(r=>r.dispose()));raw.dispose();am.dispose();nt.dispose()}};
  load();TIME.o=o;return o}
};
D3.add([["time","Машина времени","#040406;#f6f1e8;#ffb36b","Машина времени","Тяни ленту времени и смотри, что было в любой год","Здесь вся история: от первой секунды Вселенной до сегодняшнего дня. Тяни шкалу внизу, и мир вокруг изменится. Каждая метка это событие, которое подтверждено наблюдениями или находками. Картинка нарисована по научным данным, но это реконструкция, а не съёмка.","space hist geol evo relat stars"]],RUN);
})();
