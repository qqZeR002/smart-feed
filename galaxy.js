/* Карта знаний в объёме: галактика из всех карточек. Одна звезда это одна карточка, скопление это тема.
   Рисуется на обычном холсте: свой поворот, своя перспектива, поэтому открывается сразу и не ждёт 3D-библиотеку. */
(function(){
"use strict";
const A=window.APP,{h,btn}=PLAY,{sin,cos,min,max,hypot,exp,PI,sqrt,round,abs}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const rnd=s=>{let x=ART.hash(s)||1;return()=>((x=Math.imul(x^x>>>15,2246822519)^x<<7)>>>0)/4294967296};
/* мягкое пятно света нужного цвета, рисуется один раз */
const GL={};const glow=c=>GL[c]||(GL[c]=(()=>{const e=document.createElement("canvas");e.width=e.height=64;const x=e.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"#fff");g.addColorStop(.12,c);g.addColorStop(.35,c+"55");g.addColorStop(1,c+"00");x.fillStyle=g;x.fillRect(0,0,64,64);return e})());
const FOG={};const fog=c=>FOG[c]||(FOG[c]=(()=>{const e=document.createElement("canvas");e.width=e.height=96;const x=e.getContext("2d"),g=x.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,c+"66");g.addColorStop(.5,c+"22");g.addColorStop(1,c+"00");x.fillStyle=g;x.fillRect(0,0,96,96);return e})());

/* плоская раскладка тем становится диском, а каждая тема шаром */
function build(){
  const W=A.world(),b=W.b,cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2;W.r=max(b[2]-b[0],b[3]-b[1])/2;
  for(const T of W.T){const q=rnd(T.k+"y");T.px=T.x-cx;T.pz=T.y-cz;T.py=(q()-.5)*W.r*.22;const n=T.S.length,r=T.R*1.15;T.S.forEach((s,i)=>{const y=1-2*(i+.5)/n,a=i*2.39996,k=sqrt(1-y*y),d=r*(.55+.45*sqrt(q()));s.X=T.px+cos(a)*k*d;s.Y=T.py+y*d;s.Z=T.pz+sin(a)*k*d;s.id=T.ids[i]})}
  /* пыль галактики: два рукава, чтобы был виден поворот */
  const q=rnd("dust");W.D=Array.from({length:620},(_,i)=>{const t=q(),r=W.r*(.08+1.25*t),a=t*4.4+(i%2)*PI+(q()-.5)*.9;return[cos(a)*r,(q()-.5)*W.r*.16*(1.2-t),sin(a)*r,q()]});return W}

/* камера: цель, поворот, наклон, расстояние */
const view0=(W,w,ht)=>({x:0,y:0,z:0,a:.5,p:.86,d:W.r*(w<ht?2.3:2.1)});
function paint(c,W,v,t,o={}){
  const D=min(2,devicePixelRatio||1),w=c.clientWidth,ht=c.clientHeight;if(!w||!ht)return;if(c.width!==round(w*D)||c.height!==round(ht*D)){c.width=round(w*D);c.height=round(ht*D)}
  const x=c.getContext("2d");x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,w,ht);const f=min(w,ht*.8)*1.25,mx=w/2,my=ht*(o.mid||.5),ca=cos(v.a),sa=sin(v.a),cp=cos(v.p),sp=sin(v.p);
  const pr=(X,Y,Z,q)=>{X-=v.x;Y-=v.y;Z-=v.z;const x1=X*ca-Z*sa,z1=X*sa+Z*ca,y1=Y*cp-z1*sp,z2=Y*sp+z1*cp,d=v.d-z2;q[2]=d;const k=d>20?f/d:0;q[0]=mx+x1*k;q[1]=my-y1*k;q[3]=k;return q};
  const P=[0,0,0,0],Q=[0,0,0,0],far=v.d+W.r*1.2,near=v.d-W.r*1.1;
  x.globalCompositeOperation="lighter";
  x.fillStyle="#9fc3ff";for(const d of W.D){pr(d[0],d[1],d[2],P);if(P[2]<W.r*.3)continue;x.globalAlpha=(.14+.4*d[3])*cl((P[2]-W.r*.3)/W.r/.4);const s=cl(P[3]*1.3,.8,1.7);x.fillRect(P[0],P[1],s,s)}
  /* сердцевина галактики */pr(0,0,0,P);if(P[3]){const r=W.r*.42*P[3];x.globalAlpha=.75*cl((v.d-W.r*.5)/W.r);x.drawImage(fog("#ffd9a0"),P[0]-r,P[1]-r,r*2,r*2)}
  /* нити между соседними темами */x.lineWidth=1;x.strokeStyle="#a0c4e0";for(const[,a,b]of W.E){pr(a.px,a.py,a.pz,P);pr(b.px,b.py,b.pz,Q);if(!P[3]||!Q[3])continue;x.globalAlpha=.1+.4*min(1,a.on/5)*min(1,b.on/5);x.beginPath();x.moveTo(P[0],P[1]);x.lineTo(Q[0],Q[1]);x.stroke()}
  const TT=W.T.map(T=>{const p=pr(T.px,T.py,T.pz,[0,0,0,0]);T.s=p;return T}).sort((a,b)=>b.s[2]-a.s[2]);
  for(const T of TT){const p=T.s;if(!p[3])continue;const R=T.R*p[3],dim=o.sel&&o.sel!==T?.3:1,z=cl((far-p[2])/(far-near));if(p[0]<-R*2||p[0]>w+R*2||p[1]<-R*2||p[1]>ht+R*2)continue;
    const fr=T.on/T.ids.length,r=R*2.1;x.globalAlpha=dim*(.5+.5*sqrt(fr));x.drawImage(fog(T.c),p[0]-r,p[1]-r,r*2,r*2);
    const near1=o.sel===T,k=cl(p[3]*1.15,.55,3.4);x.fillStyle=near1?T.c:"#b9cbdc";for(const s of T.S)if(!s.on||near1){pr(s.X,s.Y,s.Z,P);if(!P[3])continue;s.sx=P[0];s.sy=P[1];if(s.on)continue;x.globalAlpha=dim*(.34+.6*z);x.beginPath();x.arc(P[0],P[1],k*(near1?1.15:.72),0,6.3);x.fill()}
    const g=glow(T.c);for(const s of T.S)if(s.on){pr(s.X,s.Y,s.Z,P);if(!P[3])continue;const q=(6.5+1.5*sin(t*1.7+s.q))*max(.8,k);x.globalAlpha=dim*(.65+.35*z);x.drawImage(g,P[0]-q,P[1]-q,q*2,q*2)}
    if(near1&&o.star){const s=o.star,q=16+2*sin(t*4);pr(s.X,s.Y,s.Z,P);x.globalAlpha=1;x.drawImage(glow(T.c),P[0]-q,P[1]-q,q*2,q*2);x.strokeStyle="#fff";x.lineWidth=1.5;x.beginPath();x.arc(P[0],P[1],13,0,6.3);x.stroke()}}
  x.globalCompositeOperation="source-over";x.globalAlpha=1;
  /* подписи: выбранная тема, потом начатые, потом ближние; места нет, значит появится при приближении */
  const fs=o.fs||13;x.textAlign="center";x.textBaseline="top";x.font=`600 ${fs}px Onest,sans-serif`;const B=[];
  for(const T of W.T.slice().sort((a,b)=>(b===o.sel)-(a===o.sel)||(b.on>0)-(a.on>0)||b.ids.length-a.ids.length||0)){const p=T.s;if(!p[3]||o.max&&B.length>=o.max)continue;const z=cl((far-p[2])/(far-near)),tw=T.tw?.[fs]||((T.tw=T.tw||{})[fs]=x.measureText(T.n).width),y=p[1]+T.R*p[3]*1.1+4,r=[p[0]-tw/2-6,y-3,p[0]+tw/2+6,y+fs+4];if(r[0]<4||r[2]>w-4||r[1]<(o.top||4)||r[3]>ht-(o.bot||4)||B.some(b=>r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1])){T.la=max(0,(T.la||0)-.12);if(!T.la)continue}else{B.push(r);T.la=o.still?1:min(1,(T.la||0)+.12)}
    x.globalAlpha=T.la*(o.sel&&o.sel!==T?.35:.55+.45*z);x.fillStyle=T.on||T===o.sel?"#f3f7fa":"#b3c1cd";x.shadowColor="#060a0f";x.shadowBlur=6;x.fillText(T.n,p[0],y);x.shadowBlur=0}
  x.globalAlpha=1}

/* в профиле галактика медленно крутится, пока её видно */
let mini=0;
A.mapDraw=()=>{const c=document.querySelector(".mapc canvas");if(!c)return;const W=build();document.getElementById("mapn").textContent=W.on?`Открыто ${W.on} из ${W.all} звёзд`:`${W.all} звёзд ждут тебя`;const v=view0(W,c.clientWidth,c.clientHeight);v.d*=.8;const o={max:7,fs:12,bot:44,mid:.47,still:1};paint(c,W,v,1,o);cancelAnimationFrame(mini);if(calm)return;let last=0,n=0;const loop=t=>{if(!c.isConnected||!c.offsetParent)return;mini=requestAnimationFrame(loop);if(t-last<40||document.querySelector(".kmap"))return;if(n++%15===0){const r=c.getBoundingClientRect();c.vis=r.bottom>0&&r.top<innerHeight}const dt=min(.1,(t-last)/1000);last=t;if(!c.vis)return;v.a+=dt*.07;o.still=0;paint(c,W,v,t/1000,o)};mini=requestAnimationFrame(loop)};

A.mapOpen=()=>{
  const W=build(),el=h("div","kmap");el.setAttribute("role","dialog");el.setAttribute("aria-label","Карта знаний");
  const c=h("canvas"),top=h("div","km-t"),info=h("div","km-i"),x=btn("ib","",()=>close());x.innerHTML=A.ICON.x;x.setAttribute("aria-label","Закрыть");
  const tt=h("div");tt.append(h("b","","Карта знаний"),h("span","",W.on?`Горит ${W.on} из ${W.all}. Крути и приближай`:`Звезда это карточка. Прочитай, и загорится`));top.append(tt,x);el.append(c,top,info);document.body.append(el);
  const home=()=>view0(W,c.clientWidth,c.clientHeight),v=home();let to={...v},va=0,vp=0,sel=null,star=null,raf=0,last=0,idle=0;
  if(!calm){v.d*=2.6;v.a-=1.6;v.p=1.35}
  const K=["x","y","z","d","p"],loop=n=>{raf=requestAnimationFrame(loop);if(n-last<14)return;const dt=min(.05,(n-last)/1000);last=n;const k=calm?1:1-exp(-dt*3.4);
    if(!P.size){to.a+=va*dt;to.p=cl(to.p+vp*dt,.12,1.45);va*=exp(-dt*2.2);vp*=exp(-dt*3);idle+=dt;if(!calm&&!star)to.a+=dt*(sel?.16:.05)*cl(idle-.6)}
    for(const q of K)v[q]+=(to[q]-v[q])*k;v.a+=(to.a-v.a)*(P.size?1:k);paint(c,W,v,calm?1:n/1000,{sel,star,top:92,bot:sel?120:20,mid:sel?.47:.53})};
  const pick=T=>{sel=T;star=null;info.classList.toggle("on",!!T);if(!T){to={...home(),a:to.a};return}Object.assign(to,{x:T.px,y:T.py,z:T.pz,d:max(T.R,24)*5,p:.42});idle=0;info.innerHTML="";info.style.setProperty("--c",T.c);
    const p=round(T.on/T.ids.length*100),b=h("div");b.append(h("b","",T.n),h("span","",T.on<T.ids.length?`Горит ${T.on} из ${T.ids.length}. Нажми на звезду`:`Вся тема горит, звёзд ${T.ids.length}`));const br=h("i");br.style.setProperty("--w",max(p,T.on?3:0)+"%");info.append(b,btn("btn",T.on<T.ids.length?"Вся тема":"В ленту",()=>{close();A.setFilter(T.k)}),br)};
  const show=s=>{const it=A.item(s.id);if(!it)return;star=s;info.innerHTML="";const b=h("div");b.append(h("b","",it.title),h("span","",`${sel.n}. ${s.on?"Уже горит":"Ещё не открыта"}`));info.append(b,btn("btn","Открыть",()=>{close();A.openOne(it)}))};
  const P=new Map();let moved=0,d0=0;const span=()=>{const[a,b]=[...P.values()];return hypot(a.x-b.x,a.y-b.y)},zoom=k=>{to.d=cl(to.d/k,W.r*.12,W.r*4);idle=0};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);if(!P.size){moved=0;va=vp=0}P.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});if(P.size===2){d0=span();moved=99}};
  c.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y,dt=max(.004,(e.timeStamp-p.t)/1000);p.x=e.clientX;p.y=e.clientY;p.t=e.timeStamp;if(P.size===1){moved+=abs(dx)+abs(dy);if(moved>6){const s=4.2/c.clientWidth;to.a-=dx*s;to.p=cl(to.p+dy*s*.7,.12,1.45);va=va*.5-dx*s/dt*.5;vp=vp*.5+dy*s*.7/dt*.5;idle=0}}else if(P.size===2){const m=span();if(d0>0&&m>0)zoom(m/d0);d0=m}};
  c.onpointercancel=e=>P.delete(e.pointerId);
  c.onpointerup=e=>{if(!P.delete(e.pointerId)||moved>6)return;const X=e.clientX,Y=e.clientY;if(sel){const S=sel.s,lim=hypot(S[0]-X,S[1]-Y)<sel.R*S[3]?70:24;let b=null;for(const s of sel.S){const d=hypot(s.sx-X,s.sy-Y);if(d<lim&&(!b||d<b[0]))b=[d,s]}if(b){PLAY.FX.note(520+ART.hash(b[1].id)%5*98,.05,.7);return show(b[1])}}
    let b=null;for(const T of W.T){if(!T.s?.[3])continue;const d=hypot(T.s[0]-X,T.s[1]-Y)-T.R*T.s[3];if(d<24&&T!==sel&&(!b||d<b[0]))b=[d,T]}PLAY.FX.tap();pick(b?b[1]:null)};
  c.addEventListener("wheel",e=>{e.preventDefault();zoom(exp(-e.deltaY*(e.ctrlKey?.01:.0022)))},{passive:false});
  const key=e=>{if(e.key==="Escape")sel?pick(null):close()};addEventListener("keydown",key);
  function close(){cancelAnimationFrame(raf);removeEventListener("keydown",key);el.classList.add("bye");setTimeout(()=>el.remove(),220)}
  raf=requestAnimationFrame(loop);x.focus()};
})();
