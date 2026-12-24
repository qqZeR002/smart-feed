/* Струна: щипок раскладывается на обертоны по точной формуле, их же складывает звук. Движение замедлено, чтобы его было видно. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,cam,onPlane,calm,FX}=K,{PI,sin,cos,abs,min,max,round,exp,hypot,pow}=Math,TAU=PI*2,M=8,SG=110,LX=1.62;
const HUE=["#ffcf5c","#ff8f4a","#ff5a6e","#e45cff","#8a6bff","#4aa3ff","#35e0d0","#8df06a"],NOTE=[["Ля",220],["До",261.6],["Ре",293.7],["Ми",329.6],["Соль",392]];

const RUN={
string(say){const T=K.T,s=new T.Scene(),c=cam(30,0,.55,10,0,.1,0);lights(s,{p:[-3,5,6],k:2.2,sky:.6});const G=new T.Group();s.add(G);
  const wood=mat("#7a3f22",{roughness:.42,clearcoat:.5});for(const k of[-1,1]){const o=new T.Mesh(new T.RoundedBoxGeometry(.16,.62,.5,4,.05),wood);o.position.set(k*(LX+.09),-1.42,0);G.add(o);const p=new T.Mesh(new T.CylinderGeometry(.045,.045,.34,20),mat("#e8d9b8",{metalness:.8,roughness:.25}));p.rotation.x=PI/2;p.position.set(k*(LX+.09),-1.2,.1);G.add(p)}
  /* лента постоянной толщины: линия, которую видно под любым углом */
  const strip=(w,col,k)=>{const g=new T.BufferGeometry(),P=new T.Float32BufferAttribute(new Float32Array((SG+1)*6),3),I=[];for(let i=0;i<SG;i++){const a=i*2;I.push(a,a+1,a+2,a+2,a+1,a+3)}g.setAttribute("position",P);g.setIndex(I);const m=new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k),side:2,transparent:true}),o=new T.Mesh(g,m);o.frustumCulled=false;G.add(o);return{P,m,w,o,set(f,y,z){for(let i=0;i<=SG;i++){const x=-LX+2*LX*i/SG,v=f(i/SG),d=(f(min(1,(i+1)/SG))-f(max(0,(i-1)/SG)))/(2*LX*2/SG),l=w/hypot(1,d);P.setXYZ(i*2,x+d*l,y+v-l,z);P.setXYZ(i*2+1,x-d*l,y+v+l,z)}P.needsUpdate=true}}};
  const main=strip(.018,"#fff4d8",2.1),W=HUE.map(h=>strip(.013,h,1.35));
  let A=new Float32Array(M),pull=null,t0=0,time=0,own=0,auto=.4,nt=0,p0=.5,grab=0;const YS=-1.2,yy=n=>-.55+n*.28;
  const mode=(p,h)=>Float32Array.from({length:M},(_,i)=>{const n=i+1;return 2*h/(n*n*PI*PI*p*(1-p))*sin(n*PI*p)});
  const word=p=>{const d=abs(p-.5);return d<.045?"Ровно посередине: чётные обертоны молчат, звук мягкий и пустой":p<.13||p>.87?"У самого края: обертонов много, звук резкий и звонкий":d<.2?"Ближе к середине: главный тон громче всех":"Ближе к краю: обертоны слышны всё сильнее"};
  const go=(p,h,quiet)=>{A=mode(p,h);t0=time;p0=p;if(!quiet)FX().str?.(NOTE[nt][1],[...A].map(v=>min(.16,abs(v)*.42)))};
  return{s,c,hw:2.1,hh:2.35,glow:.62,env:.4,air:()=>cl(exp(-(time-t0)*.8)*.6),
    labels:[{v:o=>o.set(0,2.3,0),t:"",live:()=>`Нота<b class="big">${NOTE[nt][0]}</b>`,mid:1,left:0,on:()=>1},...HUE.map((h,i)=>({v:o=>o.set(LX+.2,yy(i)+.07,0),t:i?`×${i+1}`:"тон",mid:1,left:0,on:()=>.35+.65*cl(abs(A[i])*exp(-(time-t0)*(.35+i*.12))*9)}))],
    tick(dt,t){time+=dt;if(!own&&!calm){auto-=dt;if(auto<0){auto=5.5;const p=[.5,.12,.3,.86][round(t/5.5)%4];grab={p,h:0,k:0}}}
      if(grab){grab.k+=dt*1.5;const k=sm(cl(grab.k));pull={p:grab.p,h:.5*k};if(grab.k>1.15){pull=null;go(grab.p,.5,1);grab=0}}
      const e=time-t0,om=TAU*.62,q=i=>A[i]*cos((i+1)*om*e)*exp(-e*(.35+i*.12));const V=Array.from({length:M},(_,i)=>calm&&!pull?A[i]:q(i));
      if(pull){const{p,h}=pull,B=mode(p,h);for(let i=0;i<M;i++)V[i]=B[i];A=B;t0=time;main.set(x=>x<p?h*x/p:h*(1-x)/(1-p),YS,.12)}else main.set(x=>{let y=0;for(let i=0;i<M;i++)y+=V[i]*sin((i+1)*PI*x);return y},YS,.12);
      /* слабые волны показаны крупнее, иначе их не увидеть; цвет говорит о силе */W.forEach((w,i)=>{const g=1.1+i*.9;w.set(x=>max(-.24,min(.24,V[i]*g))*sin((i+1)*PI*x),yy(i),-.1-i*.06);const l=abs(A[i])*exp(-(pull?0:e)*(.35+i*.12));w.m.opacity=.16+.84*cl(l*11)});
      G.rotation.y=calm?.12:.1+sin(t*.3)*.1;G.rotation.x=.02},
    move(e){const p=onPlane(e,c,[0,0,1],.12);if(!p)return;own=1;grab=0;const x=cl((p.x+LX)/(2*LX),.04,.96);if(!pull||pull.own!==1){pull={p:x,h:0,own:1,y:p.y};say("Оттяни струну и отпусти")}pull.p=x;const lim=.95*min(1,3.6*min(x,1-x)+.25);pull.h=max(-.7*lim,min(lim,p.y-pull.y||0))},
    up(){if(!pull||pull.own!==1)return;const{p,h}=pull;pull=null;if(abs(h)<.05)return;go(p,h);say(word(p))},
    tap(e){own=1;grab=0;pull=null;nt=(nt+1)%NOTE.length;go(p0,.42);say(`Нота ${NOTE[nt][0].toLowerCase()}: ${round(NOTE[nt][1])} колебаний в секунду. На экране замедлено в сотни раз`)}}}
};
D3.add([
["string","Музыка","#150c1c;#fff3e6;#ffcf5c","Из чего сложен звук струны","Оттяни нижнюю струну и отпусти","Струна качается сразу многими способами: целиком, половинами, третями. Каждый способ даёт свой тон, вместе они складываются в тембр. Поэтому одна нота на гитаре и на скрипке звучит по-разному. Чем ближе к краю щипок, тем больше высоких обертонов, гитаристы этим пользуются. Верхние волны это части нижней: сложи их и получишь струну. Слабые волны нарисованы крупнее.","music sound phys math science art neuro senses"]
],RUN);
D3.order("hole net flock engine string rain quake snow jam fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
