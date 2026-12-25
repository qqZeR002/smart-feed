/* 3D-сцены в ленте: настоящие объёмные предметы, которые можно крутить, тянуть и отпускать.
   Библиотека three.js (vendor/three.js) грузится, только когда рядом появляется первая сцена.
   Рисует один общий холст: он переезжает в карточку, которая на экране, у остальных лежит готовый кадр img/d3/<id>.webp. */
(function(){
"use strict";
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,MUTE=new Proxy({},{get:()=>()=>{}}),FX=()=>localStorage.getItem("sf.sound")==="false"?MUTE:window.PLAY.FX,{PI,sin,cos,abs,min,max,floor,round,sqrt,hypot}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t);return t*t*(3-2*t)},nf=(v,d=1)=>v.toLocaleString("ru-RU",{maximumFractionDigits:d,minimumFractionDigits:d});
const pl=(n,a,b,c)=>window.PLAY.plural(n,a,b,c);
let T=null;

/* ---------- мастерская: свет, материалы, повторяющиеся детали ---------- */
const mat=(color,o={})=>new T.MeshPhysicalMaterial({color,roughness:.42,metalness:0,...o});
function lights(s,{k=2.6,p=[3,6,5],sh=0,sky=.5}={}){const d=new T.DirectionalLight(0xffffff,k);d.position.set(...p);if(sh){d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.radius=6;d.shadow.bias=-.0006;d.shadow.normalBias=.03;const c=d.shadow.camera;c.left=c.bottom=-sh;c.right=c.top=sh;c.near=.5;c.far=30}s.add(d,new T.HemisphereLight(0xffffff,0x443344,sky));return d}
function floor3(s,y,o=.28){const m=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:o}));m.rotation.x=-PI/2;m.position.y=y;m.receiveShadow=true;s.add(m)}
const shade=(o,c=1,r=1)=>{o.castShadow=!!c;o.receiveShadow=!!r;return o};
/* много одинаковых деталей одним вызовом */
function many(geo,m,n,s){const o=new T.InstancedMesh(geo,m,n);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;s.add(o);return o}
let _m,_q,_v,_s,_up,_d;
const put=(o,i,x,y,z,k=1)=>{_m.makeScale(k,k,k).setPosition(x,y,z);o.setMatrixAt(i,_m)};
/* палочка от точки a до точки b */
const rod=(o,i,a,b,r=1)=>{_d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=_d.length()||1e-4;_q.setFromUnitVectors(_up,_d.divideScalar(l));_m.compose(_v.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),_q,_s.set(r,l,r));o.setMatrixAt(i,_m)};
const cam=(f,x,y,z,lx=0,ly=0,lz=0)=>{const c=new T.PerspectiveCamera(f,1,.1,100);c.position.set(x,y,z);c.at=[lx,ly,lz];c.lookAt(lx,ly,lz);return c};
/* камера вокруг сцены: палец крутит, после отпускания плавно докручивается */
function orbit(c,{yaw=0,pitch=.2,r=10,at=[0,0,0],lim=[-.2,1.2],auto=0,free=1}={}){const o={yaw,pitch,r,vy:0,vp:0,drag:0,tick(dt){if(!o.drag){o.yaw+=o.vy*dt+auto*(calm?0:1)*dt;o.pitch=cl(o.pitch+o.vp*dt,...lim);const k=Math.exp(-dt*2.6);o.vy*=k;o.vp*=k}c.position.set(at[0]+o.r*sin(o.yaw)*cos(o.pitch),at[1]+o.r*sin(o.pitch),at[2]+o.r*cos(o.yaw)*cos(o.pitch));c.lookAt(...at)},
  move(e){o.drag=1;o.yaw-=e.dx*3.2;o.pitch=cl(o.pitch+e.dy*2.4*free,...lim);o.vy=-e.vx*3.2;o.vp=e.vy*2.4*free},up(){o.drag=0}};return o}
const HIT=(e,c,o)=>{const r=new T.Raycaster();r.setFromCamera(new T.Vector2(e.nx,e.ny),c);return r.intersectObject(o,true)[0]};
const onPlane=(e,c,n,k)=>{const r=new T.Raycaster();r.setFromCamera(new T.Vector2(e.nx,e.ny),c);return r.ray.intersectPlane(new T.Plane(new T.Vector3(...n),-k),new T.Vector3())};
const canvasTex=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t};

/* берега на плоской карте */
function shores(g,L,W,H,land,sea){for(const r of L){g.fillStyle=r[0]?sea:land;/* берег, который переходит через 180-й меридиан, рисуем без разрыва и повторяем с другого края */let pole=0;for(let i=2;i<r.length;i+=2)if(r[i]<-80)pole=1;for(const k of pole?[0]:[-360,0,360]){g.beginPath();let q=r[1];for(let i=1;i<r.length;i+=2){if(pole)q=r[i];else q+=((r[i]-q+540)%360+360)%360-180;g.lineTo((q+k+180)/360*W,(90-r[i+1])/180*H)}g.fill()}}}

/* ---------- сцены ----------
   Каждая возвращает {s, c, tick(dt,t), down, move, up, tap} и сообщает say(текст), когда есть что сказать. */
const RUN={
/* маятник Ньютона */
cradle(say){const s=new T.Scene(),c=cam(26,2.9,1.5,11.6,0,.35,0),N=5,R=.52,L=3.1,top=2.35;lights(s,{sh:6,p:[3,8,5],k:2.8});floor3(s,-1.62,.3);
  const steel=mat("#ffffff",{metalness:1,roughness:.06}),dark=mat("#8a6a45",{roughness:.35,clearcoat:.6}),B=shade(many(new T.SphereGeometry(R,48,32),steel,N,s)),W=shade(many(new T.CylinderGeometry(.012,.012,1,6),mat("#5b5148"),N*2,s),0,0);
  const bar=new T.CylinderGeometry(.07,.07,1,16),F=shade(many(bar,dark,10,s)),X=3.3,Z=1.25,y0=-1.62;let k=0;for(const z of[-Z,Z]){rod(F,k++,[-X,top,z],[X,top,z]);for(const x of[-X,X])rod(F,k++,[x,top,z],[x,y0,z])}for(const x of[-X,X]){rod(F,k++,[x,y0+.07,-Z],[x,y0+.07,Z]);rod(F,k++,[x,top,-Z],[x,top,Z])}
  const a=new Float32Array(N),w=new Float32Array(N);let hold=null,n0=1,last=0,hits=0;const base=i=>(i-2)*R*2.004;
  const step=dt=>{for(let i=0;i<N;i++){if(hold&&(hold.side<0?i<=hold.i:i>=hold.i)){w[i]=0;a[i]+=(hold.a-a[i])*min(1,dt*22);continue}w[i]+=(-9.8/L*2.2*sin(a[i])-w[i]*.035)*dt;a[i]+=w[i]*dt}
    if(!hold)for(let p=0;p<N;p++){for(let i=0;i<N-1;i++)if(a[i]>=a[i+1]&&w[i]>w[i+1]){const q=w[i]-w[i+1],m=(a[i]+a[i+1])/2;[w[i],w[i+1]]=[w[i+1],w[i]];if(a[i]>a[i+1])a[i]=a[i+1]=m;if(q>.45&&performance.now()-last>140){last=performance.now();hits++;FX().steel(min(1,q));if(hits===2)say(`Поднято: ${n0}. С другой стороны ${n0===1?"вылетает ровно один":"вылетает ровно "+n0}. Импульс проходит сквозь ряд, а средние шары почти стоят.`)}}}
    else for(let i=0;i<N-1;i++)if(a[i]>a[i+1]){if(hold.side<0)a[i+1]=a[i];else a[i]=a[i+1]}};
  if(!calm){a[0]=-.62}else a[0]=-.4;
  return{s,c,hw:3.75,env:1,tick(dt){for(let i=0;i<8;i++)step(dt/8);for(let i=0;i<N;i++){const x=base(i)+sin(a[i])*L,y=top-cos(a[i])*L;put(B,i,x,y,0);rod(W,i*2,[base(i),top,-Z],[x,y+R*.4,0]);rod(W,i*2+1,[base(i),top,Z],[x,y+R*.4,0])}B.instanceMatrix.needsUpdate=W.instanceMatrix.needsUpdate=true},
    down(e){const p=onPlane(e,c,[0,0,1],0);if(!p)return;let b=0,bd=9;for(let i=0;i<N;i++){const d=hypot(base(i)+sin(a[i])*L-p.x,(top-cos(a[i])*L-p.y)*.5);if(d<bd){bd=d;b=i}}hold={i:b,side:0,a:a[b],x:p.x}},
    move(e){if(!hold)return;const p=onPlane(e,c,[0,0,1],0);if(!p)return;const d=p.x-hold.x;if(!hold.side){if(abs(d)<.06)return;hold.side=d<0?-1:1;n0=hold.side<0?hold.i+1:N-hold.i;if(n0===N){hold.i=hold.side<0?3:1;n0=4}w.fill(0)}hold.a=cl(Math.asin(cl((p.x-base(hold.i))/L,-.86,.86)),hold.side<0?-1.05:0,hold.side<0?0:1.05);say(`Поднято: ${n0}. Отпускай`)},up(){hold=null;hits=0}}},

/* волна маятников */
pend(say){const s=new T.Scene(),c=cam(32,0,0,10),o=orbit(c,{yaw:.62,pitch:.12,r:13.5,at:[0,.55,0],lim:[-.15,.75]}),N=17,P=36,K=20,top=3.1;lights(s,{k:2.4,p:[4,7,6]});
  const B=many(new T.SphereGeometry(.27,40,28),mat("#ffffff",{roughness:.16,clearcoat:1}),N,s),W=many(new T.CylinderGeometry(.009,.009,1,5),mat("#cfc6ff",{emissive:"#6a5fae",emissiveIntensity:.5}),N,s),bar=new T.Mesh(new T.CylinderGeometry(.06,.06,N*.46+.6,20),mat("#efeaff",{roughness:.3}));bar.rotation.x=PI/2;bar.position.y=top;s.add(bar);
  const col=new T.Color();for(let i=0;i<N;i++)B.setColorAt(i,col.setHSL((.72+i/N*.5)%1,.86,.6));let t=calm?0:7,sec=-1,song=0;const lit=new Float32Array(N),was=new Float32Array(N),SC=[0,2,4,7,9],hue=i=>col.setHSL((.72+i/N*.5)%1,.86,.6);
  return{s,c,hw:3.9,glow:.6,orb:o,tick(dt){t+=calm?0:dt;o.tick(dt);for(let i=0;i<N;i++){const f=(K+i)/P,L=5.1*(K/(K+i))**2,a=.62*cos(TAU*f*t),z=(i-(N-1)/2)*.46,x=sin(a)*L,y=top-cos(a)*L;/* после нажатия каждый маятник звучит, когда проходит низ слева направо */if(song&&was[i]<0&&a>=0){lit[i]=1;FX().note(196*2**((SC[i%5]+12*floor(i/5))/12),.035,.7)}was[i]=a;if(lit[i]>0){lit[i]=max(0,lit[i]-dt*3);hue(i).multiplyScalar(1+lit[i]*2.2);B.setColorAt(i,col);B.instanceColor.needsUpdate=true}put(B,i,x,y,z,1+lit[i]*.22);rod(W,i,[0,top,z],[x,y,z])}B.instanceMatrix.needsUpdate=W.instanceMatrix.needsUpdate=true;
     const r=Math.ceil(P-t%P);if(r!==sec){sec=r;const h=r>P/2?r-P/2:r;if(h<=3&&r<=3)say("Сейчас снова встанут в ряд");else say(r>P/2+1?"Никто ими не управляет: чем короче нить, тем чаще качается":`До общего ряда ${r} ${pl(r,"секунда","секунды","секунд")}`)}},
    move:o.move,up:o.up,tap(){t=0;song=1;FX().ok();say("Все отпущены разом, и теперь каждый звучит. Слушай, как аккорд рассыпается и собирается снова")},reset(){song=0}}},

/* чёрная дыра: лучи света считаются по кривизне пространства */
hole(say){const s=new T.Scene(),c=cam(45,0,0,1),u={r:{value:new T.Vector2(1,1)},t:{value:0},p:{value:.13},y:{value:0},q:{value:.16}};
  const m=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:"void main(){gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`precision highp float;uniform vec2 r;uniform float t,p,y,q;
  float h(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  /* рисунок диска крутится по-разному на разной высоте: два слоя по очереди сменяют друг друга, иначе он закрутится в кашу */
  float gas(float R,float an,float w){float g=0.;for(int i=0;i<2;i++){float q=fract(t/26.+float(i)*.5),a=an-(q-.5)*26.*w;vec2 s=vec2(cos(a),sin(a))*R;g+=(1.-abs(q*2.-1.))*(.5*n(s*1.5+float(i)*9.)+.38*n(s*3.7+4.)+.2*n(s*8.));}return g+.3*n(vec2(R*5.,3.))+.16*n(vec2(R*15.,1.));}
  vec3 sky(vec3 d){vec3 c=vec3(0.);for(int i=0;i<2;i++){vec3 g=d*(34.+float(i)*38.),f=floor(g);vec3 l=fract(g)-.5;float k=h(f.xy+f.z*17.3);float s=smoothstep(.32,.0,length(l))*step(.955,k);c+=s*mix(vec3(.55,.7,1.),vec3(1.,.8,.6),h(f.yz+3.))*(.35+.65*h(f.zx));}return c;}
  void main(){vec2 v=(gl_FragCoord.xy*2.-r)/r.x;v.y-=.30*r.y/r.x;float cr=cos(q),sr=sin(q);v=mat2(cr,-sr,sr,cr)*v;
   float D=15.5;vec3 o=vec3(D*cos(p)*sin(y),D*sin(p),D*cos(p)*cos(y)),f=normalize(-o),R=normalize(cross(f,vec3(0,1,0))),U=cross(R,f),d=normalize(f*2.05+R*v.x+U*v.y),x=o,A=vec3(0.);vec3 L=cross(x,d);float h2=dot(L,L),T=1.;bool in_=false;int cr_=0;
   for(int i=0;i<190;i++){float l=length(x);if(l<1.02){in_=true;break;}if(l>19.&&dot(x,d)>0.)break;float e=clamp((l-.95)*.105,.016,.9);vec3 a=-1.5*h2*x/pow(l,5.);vec3 nd=d+a*e,nx=x+nd*e;
    if(x.y*nx.y<0.&&cr_++<2){float k=x.y/(x.y-nx.y);vec3 z=mix(x,nx,k);float R0=length(z.xz);if(R0>2.7&&R0<8.2){float w=1.9*pow(R0,-1.5),an=atan(z.z,z.x);float g=gas(R0,an,w);float den=smoothstep(2.7,3.3,R0)*smoothstep(8.2,4.6,R0);
      vec3 vel=normalize(vec3(-z.z,0.,z.x))*sqrt(.5/(R0-1.));float dop=1./(1.+dot(vel,normalize(d))*1.);dop=pow(clamp(dop,.35,2.4),2.6);float b=pow(3./R0,1.7);
      vec3 c=mix(vec3(1.,.28,.06),vec3(1.,.86,.66),clamp(b*dop*.75,0.,1.));A+=T*c*den*g*b*dop*2.3;T*=1.-.62*den*clamp(g*1.3,0.,1.);}}
    d=nd;x=nx;}
   if(!in_)A+=T*sky(normalize(d));A=A/(1.+A*.55);A=pow(A,vec3(.86));gl_FragColor=vec4(A,1.);}`});
  const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);let vp=0,drag=0,st="";
  return{s,c,raw:1,scale:.62,size(w,h){u.r.value.set(w,h)},tick(dt,t){if(!calm)u.t.value+=dt;if(!drag){u.p.value=cl(u.p.value+vp*dt,.02,1.45);vp*=Math.exp(-dt*3)}u.y.value+=calm?0:dt*.03;const z=u.p.value>.95?"up":u.p.value<.3?"edge":"mid";if(z!==st){st=z;say(z==="edge"?"Дуга над дырой это задняя часть диска. Её свет обогнул дыру сверху":z==="up"?"Теперь ты сверху. Чёрный круг в середине шире самой дыры в 2,6 раза":"Диск раскрывается. Сторона, что летит к тебе, ярче")}},
    move(e){drag=1;u.p.value=cl(u.p.value+(e.dx+e.dy)*1.7,.02,1.45);vp=(e.vx+e.vy)*1.7},up(){drag=0}}},

/* шестерёнки */
gears(say){const s=new T.Scene(),c=cam(30,-.7,-1.6,15.2,1.05,2.3,0);lights(s,{sh:7,p:[-4,5,9],k:2.7,sky:1.1});const wall=new T.Mesh(new T.PlaneGeometry(50,50),new T.ShadowMaterial({opacity:.34}));wall.position.z=-.55;wall.receiveShadow=true;s.add(wall);
  const M=.2,mk=(n,col,holes)=>{const r=n*M/2,A=M*.92,h=new T.Shape(),st=TAU/n;for(let i=0;i<n;i++){const a=i*st,P=[[r-A*1.12,-.31],[r-A*.2,-.26],[r+A*.92,-.12],[r+A*.92,.12],[r-A*.2,.26],[r-A*1.12,.31]];P.forEach(([R,f],j)=>{const x=cos(a+f*st)*R,y=sin(a+f*st)*R;i||j?h.lineTo(x,y):h.moveTo(x,y)})}
    const hole=(x,y,q)=>{const p=new T.Path();p.absarc(x,y,q,0,TAU,true);h.holes.push(p)};hole(0,0,.17);for(let i=0;i<holes;i++){const a=i*TAU/holes,q=r*.52;hole(cos(a)*q,sin(a)*q,r*.215)}
    const g=new T.ExtrudeGeometry(h,{depth:.42,bevelEnabled:true,bevelSize:.028,bevelThickness:.035,bevelSegments:3,curveSegments:28});g.translate(0,0,-.21);const o=shade(new T.Mesh(g,mat(col,{roughness:.34,clearcoat:.7,clearcoatRoughness:.25}))),G=new T.Group();const pin=shade(new T.Mesh(new T.CylinderGeometry(.15,.15,.8,28),mat("#2a120b",{roughness:.3,metalness:.4})));pin.rotation.x=PI/2;G.add(o,pin);s.add(G);G.r=r;G.n=n;G.w=o;return G};
  const A=mk(32,"#fff3e2",6),B=mk(16,"#ffcf3f",5),C=mk(8,"#241019",0),D=mk(24,"#ff9c7d",6);const pos=(g,p,f)=>g.position.set(p.position.x+cos(f)*(p.r+g.r),p.position.y+sin(f)*(p.r+g.r),0);
  A.position.set(-.55,.1,0);const fB=.72,fC=1.98,fD=-1.12;pos(B,A,fB);pos(C,B,fC);pos(D,A,fD);let th=0,v=calm?0:.55,g=null,la=0,to=0,tc=0,ls="";
  const mesh=(p,tp,q,f)=>f+PI+PI/q.n-(tp-f)*p.n/q.n;
  return{s,c,hw:3.5,hh:3.6,tick(dt){if(!g){th+=v*dt;v+=((calm?0:.55*(v<0?-1:1))-v)*min(1,dt*.7)}const b=mesh(A,th,B,fB);A.rotation.z=th;B.rotation.z=b;C.rotation.z=mesh(B,b,C,fC);D.rotation.z=mesh(A,th,D,fD);const turns=abs(th)/TAU,tx=`Большая: ${nf(turns)} оборота. Чёрная: ${nf(turns*4)}`;if(tx!==ls){ls=tx;if(tc!==floor(turns*4)){tc=floor(turns*4);if(g)FX().tap()}say(turns>1.5?tx+". В 4 раза быстрее, зато в 4 раза слабее":tx)}},
    down(e){const p=onPlane(e,c,[0,0,1],.2);if(!p)return;let bg=null,bd=9;for(const x of[A,B,C,D]){const d=hypot(p.x-x.position.x,p.y-x.position.y)/x.r;if(d<bd){bd=d;bg=x}}if(bd<1.35){g=bg;la=Math.atan2(p.y-g.position.y,p.x-g.position.x)}},
    move(e){if(!g)return;const p=onPlane(e,c,[0,0,1],.2);if(!p)return;const a=Math.atan2(p.y-g.position.y,p.x-g.position.x);let d=a-la;d=Math.atan2(sin(d),cos(d));la=a;const k=(g===A?1:g===B?-.5:g===C?.25:-.75);th+=d*k;v=mix(v,d*k/max(.008,e.dt),.35);v=cl(v,-9,9)},up(){g=null}}},

/* спираль ДНК */
dna(say){const s=new T.Scene(),c=cam(30,0,0,17),o=orbit(c,{yaw:0,pitch:.1,r:17,at:[0,0,0],lim:[-.6,.6]});lights(s,{k:2.5,p:[4,6,8],sky:1});const root=new T.Group();root.rotation.z=.2;s.add(root);
  const N=26,H=.4,R=1.28,sg=[mat("#ff4f79",{roughness:.22,clearcoat:1}),mat("#3b2bd6",{roughness:.22,clearcoat:1})],BB=sg.map(m=>many(new T.SphereGeometry(.235,28,20),m,N,root)),LK=sg.map(m=>many(new T.CylinderGeometry(.12,.12,1,14),m,N-1,root)),RG=many(new T.CylinderGeometry(.115,.115,1,18),mat("#ffffff",{roughness:.3,clearcoat:.8}),N*2,root);
  const C4=["#ffb51f","#19b8a6","#ff7a3d","#7a5cff"].map(x=>new T.Color(x)),SEQ=Array.from({length:N},(_,i)=>[0,2,3,1,2,0,1,3][(i*5+floor(i/3))%8]);SEQ.forEach((b,i)=>{RG.setColorAt(i*2,C4[b]);RG.setColorAt(i*2+1,C4[b^1])});
  let open=0,goal=0,t=0,di=0;
  return{s,c,hw:2.5,hh:3.9,orb:o,tick(dt){t+=calm?0:dt;o.tick(dt);root.rotation.y+=calm?0:dt*.35*(1-min(1,open*1.5)*.85);if(abs(goal-open)>.0005)open+=(goal-open)*(1-Math.exp(-dt*1.9));let an=0;const P=[[],[]];for(let i=0;i<N;i++){const f=sm(open*(N+7)/7-(N-1-i)/7);an+=.6*(1-f*.5);const e=di+Math.atan2(sin(an-di),cos(an-di))*(1-min(1,f*1.6)),y=(i-(N-1)/2)*H,sp=f*f*(.6+.024*max(0,i-6))+(calm?0:sin(t*1.6+i*.4)*.05*f),x=cos(e)*R,z=sin(e)*R,X=cos(di)*sp,Z=sin(di)*sp,a=[x+X,y,z+Z],b=[-x-X,y,-z-Z];P[0].push(a);P[1].push(b);put(BB[0],i,...a);put(BB[1],i,...b);
     const ma=[a[0]-x*.96,y,a[2]-z*.96],mb=[b[0]+x*.96,y,b[2]+z*.96];rod(RG,i*2,a,ma);rod(RG,i*2+1,b,mb)}
     for(let j=0;j<2;j++){for(let i=0;i<N-1;i++)rod(LK[j],i,P[j][i],P[j][i+1]);BB[j].instanceMatrix.needsUpdate=LK[j].instanceMatrix.needsUpdate=true}RG.instanceMatrix.needsUpdate=true},
    move:o.move,up:o.up,tap(){goal=goal?0:.62;if(goal)di=root.rotation.y-o.yaw;FX().slide();say(goal?"Нити разошлись. К каждой половине можно достроить вторую: жёлтая ждёт бирюзовую, оранжевая ждёт фиолетовую":"Половины сошлись обратно: каждая ступенька подходит только к своей паре")}}},

/* Земля прямо сейчас */
earth(say){const s=new T.Scene(),c=cam(30,0,0,8.6),R=1.72,W=2048,H=1024;let tex=canvasTex(W,H,g=>{g.fillStyle="#000";g.fillRect(0,0,W,H)});
  fetch("know/land.json").then(r=>r.json()).then(L=>{const n=canvasTex(W,H,g=>{g.fillStyle="#000";g.fillRect(0,0,W,H);shores(g,L,W,H,"#fff","#000")});n.colorSpace="";u.m.value=n;tex.dispose()}).catch(()=>{});
  const now=new Date(),d0=(now-Date.UTC(now.getUTCFullYear(),0,1))/864e5,B=TAU*(d0-81)/364,eot=9.87*sin(2*B)-7.53*cos(B)-1.5*sin(B),dec=23.44*sin(TAU*(284+d0+1)/365)*PI/180,h=now.getUTCHours()+now.getUTCMinutes()/60,sl=-(h-12+eot/60)*15*PI/180;
  const dir=(la,lo)=>new T.Vector3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo)),u={m:{value:tex},sun:{value:dir(dec,sl)}};
  const V="varying vec3 N,P;varying vec2 U;void main(){N=normalize(normal);U=uv;vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}";
  const g=new T.Group(),E=new T.Mesh(new T.SphereGeometry(R,96,64),new T.ShaderMaterial({uniforms:u,vertexShader:V.replace("P=p.xyz;","P=normalize(normalMatrix*normal);"),fragmentShader:`uniform sampler2D m;uniform vec3 sun;varying vec3 N,P;varying vec2 U;
   void main(){vec2 k=vec2(300.,150.);float row=floor(U.y*k.y),la=(row+.5)/k.y;float nx=max(6.,floor(k.x*sin(la*3.14159)));vec2 cell=vec2(fract(U.x*nx)-.5,fract(U.y*k.y)-.5);vec2 cu=vec2((floor(U.x*nx)+.5)/nx,la);float L=smoothstep(.35,.6,textureLod(m,cu,0.).r);
   float dotr=length(cell),aa=fwidth(dotr);float dd=smoothstep(.44+aa,.44-aa,dotr)*L;float s=dot(normalize(N),sun),day=smoothstep(-.1,.14,s);float land=smoothstep(.4,.6,texture2D(m,U).r);
   vec3 sea=mix(vec3(.006,.012,.035),vec3(.012,.085,.36),day),gr=mix(vec3(.012,.022,.06),vec3(.02,.17,.34),day);vec3 c=mix(sea,gr,land*.75);c=mix(c,mix(vec3(.10,.13,.32),vec3(.86,1.,.62),day),dd);float tw=exp(-pow(s*9.,2.));c+=vec3(1.,.42,.12)*tw*.34*(.4+dd);
   float f=pow(1.-max(0.,P.z),2.6);c+=mix(vec3(.05,.10,.28),vec3(.30,.66,1.),day)*f*.95;gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`}));
  const at=new T.Mesh(new T.SphereGeometry(R*1.16,64,48),new T.ShaderMaterial({uniforms:u,side:1,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:"varying vec3 N,P;void main(){N=normalize(normal);P=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform vec3 sun;varying vec3 N,P;void main(){float f=pow(clamp(-P.z*1.75,0.,1.),4.);float d=smoothstep(-.35,.5,dot(normalize(N),sun));gl_FragColor=vec4(mix(vec3(.05,.1,.3),vec3(.25,.6,1.),d)*f*.9,1.);}"}));
  const pin=new T.Mesh(new T.SphereGeometry(.045,20,14),new T.MeshBasicMaterial({color:"#ff5d3a"})),halo=new T.Mesh(new T.TorusGeometry(.1,.012,10,40),new T.MeshBasicMaterial({color:"#ff5d3a"}));pin.visible=halo.visible=false;g.add(E,at,pin,halo);s.add(g);
  const lon0=cl(-now.getTimezoneOffset()/4,-180,180)*PI/180;let yaw=-PI/2-lon0,pit=.62,vy=0,vp=0,drag=0,z=0;const say0=()=>say("Граница дня и ночи посчитана на эту минуту");say0();
  return{s,c,hw:1.95,tick(dt,t){if(!drag){yaw+=(vy+(calm||pin.visible?0:.045))*dt;pit=cl(pit+vp*dt,-1.2,1.2);const k=Math.exp(-dt*2.4);vy*=k;vp*=k}g.rotation.set(pit,yaw,0,"XYZ");halo.scale.setScalar(1+.35*(calm?0:abs(sin(t*2.2))))},
    move(e){drag=1;yaw+=e.dx*3;pit=cl(pit+e.dy*2.4,-1.2,1.2);vy=e.vx*3;vp=e.vy*2.4},up(){drag=0},
    tap(e){const x=HIT(e,c,E);if(!x)return;const p=E.worldToLocal(x.point.clone()).normalize();pin.position.copy(p).multiplyScalar(R*1.005);halo.position.copy(pin.position);halo.lookAt(E.localToWorld(p.clone().multiplyScalar(9)));pin.visible=halo.visible=true;const lo=Math.atan2(-p.z,p.x),hh=(12+(lo-sl)/PI*12+48)%24,m=floor(hh*60),up=p.dot(u.sun.value);FX().pick?.();say(`Здесь по солнцу ${floor(m/60)}:${String(m%60).padStart(2,"0")}, ${up>.1?"день":up>-.1?hh<12?"рассвет":"закат":"ночь"}`)}}},

/* фазы Луны */
moon(say){const s=new T.Scene(),c=cam(30,0,0,9.4),W=768,H=384,hm=new Float32Array(W*H),R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(4242);
  /* шум без повторяющегося узора */
  const RN=Float32Array.from({length:4096},R),hs=(x,y,z)=>RN[(x*73+y*157+z*311)&4095],nq=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);return mix(mix(mix(hs(i,j,k),hs(i+1,j,k),a),mix(hs(i,j+1,k),hs(i+1,j+1,k),a),b),mix(mix(hs(i,j,k+1),hs(i+1,j,k+1),a),mix(hs(i,j+1,k+1),hs(i+1,j+1,k+1),a),b),c)};
  const alb=new Float32Array(W*H),sx=new Float32Array(W*H*3);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const la=PI/2-(y+.5)/H*PI,lo=(x/W)*TAU-PI,i=y*W+x,X=cos(la)*cos(lo),Y=sin(la),Z=-cos(la)*sin(lo);sx[i*3]=X;sx[i*3+1]=Y;sx[i*3+2]=Z;const f=nq(X*4+9,Y*4+9,Z*4+9),q=nq(X*11+20,Y*11+20,Z*11+20),v=nq(X*1.7+5,Y*1.7+5,Z*1.7+5)*.62+f*.28+q*.12;alb[i]=mix(.88,.46,sm((v-.5)*5.5))-.09*(q-.5)-.1*(nq(X*30+50,Y*30+50,Z*30+50)-.5)}
  for(let k=0;k<330;k++){const la=Math.asin(R()*2-1),lo=R()*TAU-PI,q=.012+.13*R()**5,cx=cos(la)*cos(lo),cy=sin(la),cz=-cos(la)*sin(lo),y0=max(0,floor((PI/2-la-q*1.7)/PI*H)),y1=min(H-1,Math.ceil((PI/2-la+q*1.7)/PI*H)),fresh=R()<.07;
    for(let y=y0;y<=y1;y++)for(let x=0;x<W;x++){const i=y*W+x,d=Math.acos(cl(cx*sx[i*3]+cy*sx[i*3+1]+cz*sx[i*3+2],-1,1))/q;if(d>1.7)continue;const f=d<.85?-.9+.35*(d/.85)**2:d<1.05?mix(-.55,.55,(d-.85)/.2):.55*(1-(d-1.05)/.65);hm[i]+=f*q*1.5;if(fresh&&d<1.6)alb[i]=min(1,alb[i]+.16*(1.6-d))}}
  const im=(f,srgb)=>{const t=canvasTex(W,H,g=>{const d=g.createImageData(W,H);for(let i=0;i<W*H;i++){const v=f(i)*255;d.data[i*4]=v;d.data[i*4+1]=v*.985;d.data[i*4+2]=v*.955;d.data[i*4+3]=255}g.putImageData(d,0,0)});if(!srgb)t.colorSpace="";return t};
  const M=new T.Mesh(new T.SphereGeometry(1.62,96,64),new T.MeshStandardMaterial({map:im(i=>alb[i],1),bumpMap:im(i=>cl(.55+hm[i]*2.6)),bumpScale:3.8,roughness:1,metalness:0,envMapIntensity:.02}));s.add(M);
  const sun=new T.DirectionalLight(0xfff4e2,4.2);s.add(sun);
  /* вид сверху: Солнце вверху, Луна идёт вокруг Земли */
  const ins=new T.Group();ins.position.set(-1.36,1.66,0);ins.scale.setScalar(.36);s.add(ins);const orb=new T.Mesh(new T.TorusGeometry(1,.008,8,90),new T.MeshBasicMaterial({color:"#6f747d"})),ea=new T.Mesh(new T.SphereGeometry(.17,32,24),new T.MeshBasicMaterial({color:"#4f8dff"})),mo=new T.Mesh(new T.SphereGeometry(.12,28,20),new T.ShaderMaterial({vertexShader:"varying vec3 N;void main(){N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 N;void main(){float s=smoothstep(-.06,.06,N.y);gl_FragColor=vec4(mix(vec3(.2,.21,.24),vec3(1.,.95,.86),s),1.);}"}));const su=new T.Mesh(new T.SphereGeometry(.2,24,16),new T.MeshBasicMaterial({color:"#ffc23d"}));su.position.y=1.75;ins.add(orb,ea,mo,su);
  const SYN=29.530588,today=((Date.now()-Date.UTC(2000,0,6,18,14))/864e5%SYN+SYN)%SYN;let a=today,v=0,drag=0,ls="",moved=0;
  const name=x=>{const k=x/SYN;return k<.02||k>.98?"Новолуние":k<.23?"Растущий серп":k<.27?"Первая четверть":k<.48?"Растущая Луна":k<.52?"Полнолуние":k<.73?"Убывающая Луна":k<.77?"Последняя четверть":"Убывающий серп"};
  return{s,c,hw:1.9,env:.03,tick(dt,t){if(!drag){a=(a+v*dt+SYN)%SYN;v*=Math.exp(-dt*2.2);if(abs(v)<.02)v=0}const p=a/SYN*TAU;sun.position.set(sin(p)*10,1.1,-cos(p)*10);M.rotation.set(.1,-PI/2+(calm?0:sin(t*.35)*.05),0);mo.position.set(sin(p),cos(p),0);
     const lit=round((1-cos(p))*50),tx=`${moved?"":"Сегодня: "}${moved?name(a):name(a).toLowerCase()}, освещено ${lit}%`;if(tx!==ls){ls=tx;say(tx)}},
    move(e){drag=1;moved=1;a=(a+e.dx*13+SYN*2)%SYN;v=e.vx*13},up(){drag=0},tap(){a=today;v=0;moved=0;FX().tap()}}},

/* жидкий металл */
water(say){const s=new T.Scene(),c=cam(34,0,0,10),o=orbit(c,{yaw:.5,pitch:.62,r:12.5,at:[0,0,0],lim:[.3,1.2]}),N=112,S=8,g=new T.PlaneGeometry(S,S,N-1,N-1);g.rotateX(-PI/2);lights(s,{k:1.6,p:[-3,6,-4],sky:.3});
  const m=mat("#8f7bff",{metalness:1,roughness:.12,iridescence:1,iridescenceIOR:1.9,iridescenceThicknessRange:[180,620]}),W=new T.Mesh(g,m);s.add(W);const P=g.attributes.position,Q=g.attributes.normal;let h=new Float32Array(N*N),p=new Float32Array(N*N);const mask=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const e=min(x,y,N-1-x,N-1-y);mask[y*N+x]=e<9?.93+.07*(e/9):.9965}
  const F=many(new T.SphereGeometry(.17,28,20),mat("#ffd166",{roughness:.2,clearcoat:1}),9,s),fp=Array.from({length:9},(_,i)=>[(i-4)*.72,(i-4)*.18]);
  const drop=(x,z,a=.5,r=3.2)=>{const X=(x/S+.5)*(N-1),Z=(z/S+.5)*(N-1);for(let j=max(1,floor(Z-r*2.4));j<min(N-1,Z+r*2.4);j++)for(let i=max(1,floor(X-r*2.4));i<min(N-1,X+r*2.4);i++){const d=((i-X)**2+(j-Z)**2)/r/r;h[j*N+i]-=a*Math.exp(-d)}};
  let ac=0,nx=.4,k=0,dr=null;const step=()=>{for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;p[i]=(2*h[i]-p[i]+.2*(h[i-1]+h[i+1]+h[i-N]+h[i+N]-4*h[i]))*mask[i]}[h,p]=[p,h]};
  return{s,c,hw:4.3,env:1,orb:o,tick(dt){o.tick(dt);nx-=calm?0:dt;if(nx<0){nx=1.5;drop((Math.random()-.5)*6,(Math.random()-.5)*6,.72,3.6)}ac=min(ac+dt,.05);while(ac>1/110){step();ac-=1/110}
     const A=P.array,B=Q.array,q=S/(N-1)*2;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,j=i*3;A[j+1]=max(-.6,h[i]);const X=h[y*N+min(N-1,x+1)]-h[y*N+max(0,x-1)],Z=h[min(N-1,y+1)*N+x]-h[max(0,y-1)*N+x],l=1/sqrt(X*X+Z*Z+q*q);B[j]=-X*l;B[j+1]=q*l;B[j+2]=-Z*l}P.needsUpdate=Q.needsUpdate=true;
     fp.forEach(([x,z],i)=>{const X=round((x/S+.5)*(N-1)),Z=round((z/S+.5)*(N-1));put(F,i,x,h[Z*N+X]+.07,z)});F.instanceMatrix.needsUpdate=true},
    down(e){dr=onPlane(e,c,[0,1,0],0);if(dr&&abs(dr.x)<S/2&&abs(dr.z)<S/2){drop(dr.x,dr.z,.62);FX().tap();k++;say(k>1?"Волны проходят друг сквозь друга и бегут дальше как ни в чём не бывало":"Смотри на жёлтые шарики: волна убегает, а они качаются на месте")}else dr=null},
    move(e){if(!dr)return o.move(e);const q=onPlane(e,c,[0,1,0],0);if(q&&hypot(q.x-dr.x,q.z-dr.z)>.28&&abs(q.x)<S/2&&abs(q.z)<S/2){drop(q.x,q.z,.26,2.4);dr=q}},up(){dr=null;o.up()}}},

/* лента Мёбиуса */
mobius(say){const s=new T.Scene(),c=cam(30,0,0,13),o=orbit(c,{yaw:.35,pitch:.62,r:13.5,at:[0,-.1,0],lim:[.18,1.35],auto:.05});lights(s,{k:2.6,p:[3,8,6],sh:5,sky:1});floor3(s,-1.62,.2);
  const R=2.05,w=.78,pt=(a,v,n=0)=>{const h=a/2,r=R+v*cos(h);const x=cos(a),z=sin(a);/* нормаль к ленте */const nx=-sin(h)*x,ny=cos(h),nz_=-sin(h)*z;return[r*x+nx*n,v*sin(h)+ny*n,r*z+nz_*n]};
  const A=240,q=.05,pos=[],idx=[],prof=[[-w,q],[w,q],[w,-q],[-w,-q]];for(let i=0;i<=A;i++)for(let k=0;k<4;k++){const[a,b]=[prof[k],prof[(k+1)%4]];pos.push(...pt(i/A*TAU,a[0],a[1]),...pt(i/A*TAU,b[0],b[1]))}
  for(let i=0;i<A;i++)for(let k=0;k<4;k++){const a=i*8+k*2,b=a+8;idx.push(a,a+1,b,a+1,b+1,b)}const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(pos),3));g.setIndex(idx);g.computeVertexNormals();s.add(shade(new T.Mesh(g,mat("#fffaf0",{side:2,roughness:.32,clearcoat:.5}))));
  const D=220,dots=shade(many(new T.SphereGeometry(.085,16,12),mat("#ff3d2e",{roughness:.3,clearcoat:.6}),D,s),0,0),ball=shade(new T.Mesh(new T.SphereGeometry(.27,40,28),mat("#141210",{roughness:.12,clearcoat:1})));s.add(ball);let a=calm?PI*2.6:.6,v=0,hd=0,mx=a,st=-1;
  const at=(x,n)=>pt(x,0,n);/* после полного круга нормаль сама окажется с другой стороны */
  return{s,c,hw:2.8,orb:o,tick(dt){o.tick(dt);if(!hd){v+=((calm?0:.85)-v)*min(1,dt*2);a+=v*dt}if(a<0)a=0;mx=max(mx,a);if(a>TAU*2+1.2&&!hd){a=0;mx=0;st=-1}ball.position.set(...at(a,q+.27));for(let i=0;i<D;i++){const x=i/D*TAU*2;put(dots,i,...at(x,q+.02),x<mx?1:.0001)}dots.instanceMatrix.needsUpdate=true;
     const z=a<TAU*.9?0:a<TAU*1.9?1:2;if(z!==st){st=z;say(["Шарик едет прямо и красит дорогу. Край он не пересекает","Полный круг, а шарик под тем же местом, с изнанки","Два круга, и он дома. Закрашено всё: сторона у ленты одна"][z]);if(z)FX().ok()}},
    down(e){hd=HIT(e,c,ball)||(()=>{const p=ball.position.clone().project(c);return hypot(p.x-e.nx,(p.y-e.ny)*1.6)<.3})()?1:0},move(e){if(hd){a+=e.dx*4;v=e.vx*2}else o.move(e)},up(){hd=0;o.up()},tap(){a=mx=0;st=-1}}},

/* четырёхмерный куб */
tess(say){const s=new T.Scene(),c=cam(30,0,0,13);lights(s,{sh:5,p:[3,7,6],k:2.7,sky:1.1});floor3(s,-3.0,.16);const V=Array.from({length:16},(_,i)=>[0,1,2,3].map(b=>i>>b&1?1:-1)),E=[];for(let i=0;i<16;i++)for(let b=0;b<4;b++)if(!(i>>b&1))E.push([i,i|1<<b,b]);
  const J=shade(many(new T.SphereGeometry(.15,28,20),mat("#cfc4f4",{roughness:.15,clearcoat:1}),16,s)),L=shade(many(new T.CylinderGeometry(.055,.055,1,14),mat("#ffffff",{roughness:.25,clearcoat:.7}),32,s)),K=["#cfc4f4","#cfc4f4","#cfc4f4","#ff4a1c"].map(x=>new T.Color(x));E.forEach((e,i)=>L.setColorAt(i,K[e[2]]));
  let xw=calm?.5:0,yw=0,xz=.5,yz=.32,vx=0,vy=0,drag=0,all=0,st=0;const rot=(p,a,b,t)=>{const x=p[a],y=p[b];p[a]=x*cos(t)-y*sin(t);p[b]=x*sin(t)+y*cos(t)};say("Оранжевые рёбра идут в четвёртое измерение");
  return{s,c,hw:2.65,hh:2.9,tick(dt){if(!drag){xw+=(vx+(calm?0:.42))*dt;yw+=vy*dt;const k=Math.exp(-dt*1.8);vx*=k;vy*=k}xz+=calm?0:dt*.12;const P=V.map(v=>{const p=v.slice();rot(p,0,3,xw);rot(p,1,3,yw);const k=2.55/(3.1-p[3]);const q=[p[0]*k,p[1]*k,p[2]*k];rot(q,0,2,xz);rot(q,1,2,yz);q.push(k);return q});P.forEach((p,i)=>put(J,i,p[0],p[1],p[2],.55+p[3]*.5));E.forEach(([a,b],i)=>rod(L,i,P[a],P[b],.5+(P[a][3]+P[b][3])*.28));J.instanceMatrix.needsUpdate=L.instanceMatrix.needsUpdate=true;
     if(drag){all+=dt;if(all>1.2&&!st){st=1;say("Внутренний и внешний куб одинаковые. Меньший просто дальше от тебя в четвёртом измерении")}}},
    move(e){drag=1;xw+=e.dx*2.6;yw+=e.dy*2.6;vx=e.vx*2.6;vy=e.vy*2.6},up(){drag=0}}}
};

/* ---------- что написано на карточке ---------- */
/* id: тема, фон/текст/акцент, заголовок, что делать, объяснение, темы для чтения */
const L=[
["hole","Космос","#050406;#fff1e2;#ff9a4d","Свет огибает чёрную дыру","Веди вбок, чтобы облететь","Рядом с дырой пространство изогнуто так сильно, что лучи идут по дуге. Поэтому видна даже та часть раскалённого диска, которая спрятана за ней. Луч каждой точки на этом экране посчитан отдельно, форма получается сама.","space phys stars relat"],
["cradle","Физика","#1c1612;#f6ecde;#f0a070","Сколько шаров поднял, столько и вылетит","Потяни крайний шар и отпусти","При ударе сохраняются и импульс, и энергия. Один быстрый шар вместо двух медленных сохранил бы импульс, но не энергию. Поэтому ряд каждый раз «считает» правильно.","phys lab geom"],
["earth","Планета","#060a16;#eef5ff;#ff7a5a","Где на Земле сейчас ночь","Крути Землю, нажми на любое место","Граница дня и ночи наклонена, потому что наклонена ось Земли, примерно на 23,4 градуса. Летом Северный полюс всё время на светлой стороне, зимой всё время на тёмной.","geo geol space climate travel weather polar"],
["gears","Инженерия","#5c2313;#fff1e2;#ffd257","Маленькая крутится вчетверо быстрее","Крути любую шестерёнку","У большой 32 зуба, у чёрной 8. За один оборот большой мимо проходят 32 зуба, и маленькой приходится обернуться четыре раза. Во сколько раз выиграл в скорости, во столько же проиграл в силе. Так работают передачи велосипеда.","tech phys robot invent mater"],
["dna","Генетика","#2a1022;#fbeaf0;#ff8fb0","Из одной половины собирается вторая","Крути спираль, нажми, чтобы расстегнуть","Букв всего четыре, и каждая подходит только к своей паре. Поэтому, расстегнув молнию ДНК, клетка по каждой половине достраивает недостающую и получает две одинаковые молекулы.","gene bio evo micro bioch organ immun"],
["pend","Физика","#15102e;#f3efff;#ff9ad2","Маятники танцуют без дирижёра","Нажми, и каждый зазвучит","Время качания зависит от длины нити. Здесь длины подобраны так, что за 36 секунд первый маятник качнётся 20 раз, второй 21, третий 22 и так далее. Узоры возникают сами, а в конце все встречаются.","phys math music sound musicth"],
["moon","Космос","#0d0f13;#f4f1ea;#ffcf87","Почему Луна меняет форму","Веди вбок, меняй день месяца","Солнце всегда освещает ровно половину Луны. Меняется только то, какую часть этой половины видно с Земли. Тень Земли тут ни при чём: она падает на Луну только во время затмения.","space solar rocket"],
["water","Физика","#140d2c;#f4eeff;#ffd166","Волна бежит, а вода остаётся","Нажимай и рисуй пальцем","Волна переносит энергию, а не саму жидкость. Каждая точка поверхности лишь поднимается и опускается, передавая движение соседней. Так же идут звук и сейсмическая волна.","phys ocean lab sound"],
["mobius","Математика","#2b1f0a;#fbf0d8;#f6c94a","У этой ленты одна сторона","Крути ленту, толкай шарик","Возьми полоску бумаги, поверни конец на пол-оборота и склей. Изнанка станет продолжением лица. Разрежь её вдоль посередине, и вместо двух колец получится одно длинное.","math logic design geom gamet"],
["tess","Математика","#1a1434;#f0ebff;#ff9a72","Тень четырёхмерного куба","Веди пальцем и вращай","Тень куба на стене плоская, но по ней можно догадаться об объёме. Здесь то же самое на ступень выше: это объёмная тень фигуры, у которой 16 вершин, 32 ребра и 8 одинаковых кубов вместо граней.","math logic design geom relat"]
].map(make);
function make([id,tag,p,title,how,why,rel,steps]){const[g,i,a]=p.split(";");return{id:"d3-"+id,kind:"scene",scene:id,topic:rel.split(" ")[0],tag,css:`--g:${g};--i:${i};--a:${a};--s:${i}`,title,how,why,rel:rel.split(" "),steps}}
const by=id=>L.find(x=>x.scene===id||x.id===id);

/* ---------- один холст на всех ---------- */
let R=null,cv=null,env=null,load=null,dead=false,cur=null,raf=0,last=0,slow=0,fr=0,ratio=min(2,devicePixelRatio||1);const pool=new Map();
const boot=()=>load||(load=new Promise((ok,no)=>{const e=document.createElement("script");e.src="vendor/three.js";e.onload=ok;e.onerror=()=>{load=null;no()};document.head.append(e)}).then(()=>{T=window.THREE;_m=new T.Matrix4();_q=new T.Quaternion();_v=new T.Vector3();_s=new T.Vector3();_d=new T.Vector3();_up=new T.Vector3(0,1,0);
  cv=document.createElement("canvas");cv.className="d3c";cv.setAttribute("aria-hidden","true");R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:"high-performance"});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;R.setClearColor(0,0);
  const g=new T.PMREMGenerator(R);env=g.fromScene(new T.RoomEnvironment(),.03).texture;g.dispose();cv.addEventListener("webglcontextlost",e=>{e.preventDefault();stop();cv.style.opacity=0});cv.addEventListener("webglcontextrestored",()=>{pool.clear();const c=cur;cur=null;if(c)focus(c.box)})}).catch(e=>{dead=true;console.warn("3D",e?.message||"")}));
const fit=()=>{const {box,o}=cur,w=box.clientWidth,h=box.clientHeight;if(!w||!h||cur.w===w&&cur.h===h&&cur.q===ratio)return;Object.assign(cur,{w,h,q:ratio});const k=min(ratio,2)*(o.scale||1);R.setPixelRatio(k);R.setSize(w,h,false);o.size?.(floor(w*k),floor(h*k));const c=o.c;c.aspect=w/h;if(o.fly)c.setViewOffset(w,h,0,h*(o.up_??.15),w,h);else if(!o.raw){/* предмет вписан по ширине (hw) и высоте (hh) и стоит над текстом */const k=Math.tan(c.fov*PI/360),D=max(o.hw/(k*c.aspect),(o.hh||o.hw)/(k*.62));if(o.orb)o.orb.r=D;else{const a=new T.Vector3(...c.at),d=c.position.clone().sub(a).normalize();c.position.copy(a).addScaledVector(d,D);c.lookAt(a)}c.setViewOffset(w,h,0,h*(o.up_??.15),w,h)}c.updateProjectionMatrix()};
/* экран на 120 герц: рисуем через кадр. Полминуты без касаний: тоже вдвое реже, батарея дороже */
let touched=0;addEventListener("pointerdown",()=>touched=performance.now(),{capture:true,passive:true});
function frame(n){raf=0;if(!cur||!cur.box.isConnected||document.hidden)return;if(cur.f>5&&n-last<(n-touched>3e4&&cur.t>30?25:11)){raf=requestAnimationFrame(frame);return}const ms=n-last,dt=cl(ms/1000,.001,.05);last=n;fit();cur.t+=dt;if(cur.steps)ride(dt);cur.o.tick(dt,cur.t,cur.p);D3.snd?.frame(cur,dt);FXP?FXP(R,cur,dt):R.render(cur.o.s,cur.o.c);if(cur.o.labels)tags();if(cur.f++===1){cur.box.classList.add("on");mark(cur.id)}
  if(cur.f>20&&ms<200&&!(n-touched>3e4&&cur.t>30)&&(slow+=ms,++fr===45)){pace(slow/45);slow=fr=0}raf=requestAnimationFrame(frame)}
/* телефон не успевает: снижаем чёткость, плавность важнее. Если быстрее не стало, значит кадры режет сам телефон (энергосбережение), и чёткость возвращаем */
let lim=25,was=null,weak=0;
const undo=()=>{if(was){ratio=was.ratio;if(cur)cur.weak=was.weak;was=null}};
function pace(a){if(was){if(a>was.a*.92&&a<40){undo();lim=a*1.2}else{if(cur.weak&&!was.weak)weak++;was=null}}else if(a>lim&&(ratio>1||!cur.weak)){was={a,ratio,weak:cur.weak};if(ratio>1)ratio=max(1,ratio-.5);else cur.weak=1}}
function stop(){cancelAnimationFrame(raf);raf=0}
const free=k=>{const x=pool.get(k);x.s.traverse(m=>{m.geometry?.dispose();for(const q of[].concat(m.material||[])){q.map?.dispose?.();q.bumpMap?.dispose?.();q.dispose?.()}});x.dispose?.();pool.delete(k)};
function build(id){let o=pool.get(id);if(o)return o;let fn=()=>{};o=RUN[id](t=>fn(t));o.set=f=>fn=f;if(!o.raw){o.s.environment=env;o.s.environmentIntensity=o.env??.45}for(const k of[...pool.keys()])if(pool.size>3&&k!==cur?.id)free(k);pool.set(id,o);return o}
const box=e=>e?.classList?.contains("d3")?e:e?.querySelector?.(".d3");
function focus(e){const b=box(e);if(cur&&cur.box!==b){stop();undo();slow=fr=0;if(b&&KEEP&&cur.f>2&&b.parentElement===ov&&cur.was===ov){FXP(R,cur,0);KEEP(R,cur)}else DROP?.();cur.box.classList.remove("on");cur.o.up?.();D3.snd?.leave();cur=null}if(!b||dead||cur&&raf)return;boot().then(()=>{if(dead||want!==b||!b.isConnected)return;const id=b.dataset.d3;const o=build(id);
   const it=by(id);cur={was:b.parentElement,id,box:b,o,t:0,f:0,p:0,goal:0,st:-1,weak:weak>1,steps:it.steps||null,it};D3.snd?.enter(cur);o.reset?.();b.querySelectorAll(".d3-l").forEach(x=>x.remove());for(const l of o.labels||[])l.e=l.tx=null;/* первые секунды на карточке написано, что делать руками, потом сцена рассказывает, что происходит */const at=performance.now(),out=()=>{const x=cur?.box===b&&b.parentElement.querySelector(".d3-say");if(x&&o.msg&&x.textContent!==o.msg)x.textContent=o.msg};o.set(t=>{o.msg=t;if(!b.parentElement)return;if(cur?.o===o)D3.snd?.said(t);if(b.parentElement.classList.contains("used")||performance.now()-at>3600)out()});setTimeout(out,3700);cur.bg=getComputedStyle(b.parentElement).getPropertyValue("--g").trim();R.setClearColor(cur.bg,1);cv.style.opacity="";b.append(cv);stop();last=performance.now();raf=requestAnimationFrame(frame)});}
let want=null;const F=e=>{want=box(e)||null;focus(e)};
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&cur&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}});
/* следующая карточка со сценой: библиотека грузится заранее, в тишине */
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:2500}):f=>setTimeout(f,300);
const warm=e=>{const b=box(e);if(!b||dead||pool.has(b.dataset.d3))return;setTimeout(()=>boot().then(()=>idle(()=>{if(dead||!b.isConnected||pool.has(b.dataset.d3))return;const o=build(b.dataset.d3);try{R.compileAsync?.(o.s,o.c)}catch(e){}})),400)};

/* ---------- главы: палец ведёт время сцены ---------- */
function ride(dt){const n=cur.steps.length-1;cur.p+=(cur.goal-cur.p)*(1-Math.exp(-dt*(cur.hold?14:3.6)));if(abs(cur.goal-cur.p)<.0004)cur.p=cur.goal;const i=round(cl(cur.p,0,n)),h=cur.box.parentElement;if(i!==cur.st){const dir=i>=cur.st?1:-1,first=cur.st<0;cur.st=i;const[t,x]=cur.steps[i],a=h.querySelector(".hk2"),b=h.querySelector(".d3-say");if(a.textContent!==t||!first){a.textContent=t;b.textContent=x;if(!first){FX().slide();D3.snd?.chapter(t,x);if(!calm&&window.Motion)[a,b].forEach((e,k)=>Motion.animate(e,{opacity:[0,1],y:[dir*22,0]},{type:"spring",stiffness:220,damping:26,delay:k*.05}))}}
   h.querySelectorAll(".d3-n i").forEach((e,k)=>e.classList.toggle("on",k===i));if(i===n&&!first){A().day("s3x")}}
  h.querySelector(".d3-n")?.style.setProperty("--p",cl(cur.p/n))}
const jump=k=>{if(cur?.steps)cur.goal=cl(k,0,cur.steps.length-1)};
/* подписи, привязанные к точкам в объёме */
function tags(){const v=_v,{box:b,o,w,h}=cur;/* подпись не заезжает под заголовок */if(cur.f%20===1||!cur.ty){const e=b.parentElement.querySelector(".hk2");cur.ty=e?e.getBoundingClientRect().top-b.getBoundingClientRect().top-14:h}for(const l of o.labels){const k=cl(l.on(cur.p,cur.t));if(!l.e){if(k<=0)continue;l.e=document.createElement("span");l.e.className="d3-l"+(l.mid?" mid":"")+(l.up?" up":"");l.e.innerHTML=l.t;b.append(l.e)}if(l.live&&k>0){const x=l.live();if(x!==l.tx)l.e.innerHTML=l.tx=x}const p=typeof l.v==="function"?l.v(v):v.copy(l.v);p.project(o.c);const x=(p.x+1)/2*w,y=(1-p.y)/2*h,lf=l.left??x>w*.6;l.e.style.opacity=k*cl((cur.ty-y)/16);l.e.classList.toggle("lf",lf);l.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}}
let FXP=null,KEEP=null,DROP=null;

/* ---------- палец ---------- */
{let g=null;const ev=(e,b)=>{const r=b.getBoundingClientRect();return{nx:(e.clientX-r.left)/r.width*2-1,ny:1-(e.clientY-r.top)/r.height*2,w:r.width,h:r.height}};
 addEventListener("pointerdown",e=>{const b=e.target.closest?.(".d3");if(!b||!cur||cur.box!==b||g||e.button)return;g={id:e.pointerId,b,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,t0:e.timeStamp,vx:0,vy:0,mv:0};cur.o.down?.(ev(e,b))});
 addEventListener("pointermove",e=>{if(!g||e.pointerId!==g.id||!cur)return;const q=ev(e,g.b),dt=max(.001,(e.timeStamp-g.t)/1000),dx=(e.clientX-g.x)/q.w,dy=(e.clientY-g.y)/q.w;g.mv+=abs(e.clientX-g.x)+abs(e.clientY-g.y);if(g.mv<5)return;g.vx=mix(g.vx,dx/dt,.4);g.vy=mix(g.vy,dy/dt,.4);g.x=e.clientX;g.y=e.clientY;g.t=e.timeStamp;g.b.parentElement.classList.add("used");if(cur.steps&&!cur.o.own){cur.hold=1;cur.goal=cl(cur.goal-dx*1.5,-.12,cur.steps.length-.88)}
  else cur.o.move?.({...q,dx,dy,vx:cl(g.vx,-4,4),vy:cl(g.vy,-4,4),dt})});
 const up=e=>{if(!g||e.pointerId!==g.id)return;const q=g;g=null;if(!cur)return;if(cur.steps&&!cur.o.own&&cur.hold){cur.hold=0;const v=q.vx,k=cur.goal;jump(abs(v)>.35?(v<0?Math.ceil(k-.05):floor(k+.05)):round(k))}cur.o.up?.(e.type==="pointercancel");/* на весь экран: взмах вверх или вниз листает сцены, как ленту. В сценах, где палец занят, взмах начинают с текста */const sy=e.clientY-q.y0,sx=e.clientX-q.x0,hh=q.b.clientHeight;if(e.type==="pointerup"&&ov?.classList.contains("on")&&abs(sy)>70&&abs(sy)>abs(sx)*2&&(cur.steps&&!cur.o.own||q.y0>hh*.6)){return go(sy<0?1:-1)}
  if(e.type==="pointerup"&&q.mv<8&&e.timeStamp-q.t0<450){q.b.parentElement.classList.add("used");const z=ev(e,q.b);if(cur.o.tap?.(z)!==true&&cur.steps)jump(round(cur.goal)+(z.nx<-.35?-1:1))}};addEventListener("pointerup",up);addEventListener("pointercancel",up)}

/* ---------- карточка, полный экран, раздел ---------- */
const stage=it=>`<div class="d3" data-d3="${it.scene}" style="background-image:url(img/d3/${it.scene}.webp)" role="img" aria-label="${it.title}. ${it.how}"></div>`;
const nav=it=>it.steps?`<div class="d3-n" style="--k:${it.steps.length-1}" role="slider" tabindex="0" aria-label="Главы">${it.steps.map((x,i)=>`<i data-d3s="${i}"></i>`).join("")}</div>`:"";
const html=it=>`<article class="card scn" data-id="${it.id}" style="${it.css}">${stage(it)}<div class="d3-t"><div class="meta"><b>${it.tag}</b><span>${it.steps?"Путешествие":"Живая модель"}</span></div><p class="hk2">${it.title}</p><p class="d3-say" aria-live="polite">${it.how}</p>${nav(it)}
  <div class="bar"><button class="go" data-d3why="${it.scene}">Почему так</button>${D3.voiceBtn?.()||""}<button class="ia" data-d3full="${it.scene}" aria-label="На весь экран" title="На весь экран"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg></button></div></div></article>`;
const A=()=>window.APP;
const read=it=>{const a=A().all();for(const k of it.rel){const x=a.filter(y=>y.topic===k&&y.hook&&y.kind!=="video"&&y.kind!=="quiz"&&!A().seen.has(y.id))[0];if(x)return x}return null};
function why(it){D3.snd?.why(it);it=it.now?{...it,...it.now}:it;const {h,btn}=PLAY,n=h("div","rul d3-why");n.append(h("h2","",it.title));if(it.parts)for(const[a,b]of it.parts)n.append(h("h3","",a),h("p","",b));else n.append(h("p","",it.why));const q=D3.quiz?.(it.scene);if(q)n.append(q);const x=read(it);let c;if(x){const b=btn("dk-n","",()=>{c();shut();A().putNext(x);A().advance()});b.style.cssText=ART.css(A().palOf(x.topic));b.append(h("small","","Почитать рядом по теме"),h("b","",x.hook));n.append(b)}c=PLAY.sheet(document.body,n,it.css)}
let ov=null,back=null;
/* маршрут: несколько сцен подряд, связанных одной мыслью (tours3d.js) */
let tour=null,here=null;const go=d=>{const S=tour?tour.list.map(q=>by(q[0])):L,i=S.indexOf(by(here))+d;if(tour&&i>=S.length)return tour.end();if(tour&&i<0)return;full(S[(i+S.length)%S.length].scene,1)};
function full(id,keep){if(!keep)tour=null;here=id;const it=by(id),S=tour?tour.list.map(q=>by(q[0])):L,i=S.indexOf(it),how=tour?`${tour.list[i][1].replace(/[.]$/,"")}. ${it.how}`:it.how;if(!ov){ov=document.createElement("section");ov.className="d3ov";ov.setAttribute("aria-label","3D-сцена");document.body.append(ov);ov.addEventListener("click",e=>{const b=e.target.closest("[data-d3x],[data-d3go]");if(!b)return;if(b.dataset.d3go)go(+b.dataset.d3go);else shut()});ov.addEventListener("click",e=>{if(e.target.closest("[data-d3shot]"))A().share3d()})}
  if(!ov.classList.contains("on"))back=cur?.box||null;ov.style.cssText=it.css;const ar=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  ov.innerHTML=`${stage(it)}<div class="d3-top"><button class="ib" data-d3x aria-label="Закрыть">${ar("M6 6l12 12M18 6L6 18")}</button><span>${tour?`${tour.n}, `:""}${i+1} из ${S.length}</span><button class="ib" data-d3shot aria-label="Отправить картинкой" title="Отправить картинкой">${A().ICON.share}</button></div><div class="d3-t"><p class="hk2">${it.title}</p><p class="d3-say" aria-live="polite">${how}</p>${nav(it)}<div class="bar"><button class="act more" data-d3why="${it.scene}">Почему так</button>${D3.voiceBtn?.()||""}<button class="ia" data-d3snd aria-label="Звук" title="Звук">${document.getElementById("snd")?.innerHTML||""}</button><button class="ia" data-d3go="-1" aria-label="Предыдущая">${ar("M14 6l-6 6 6 6")}</button><button class="ia" data-d3go="1" aria-label="Следующая">${ar("M10 6l6 6-6 6")}</button></div></div>`;
  ov.classList.add("on");F(ov);A().day("s3")}
/* кадр сцены для картинки: рисуем заново и копируем в ту же секунду, пока видеокарта его не стёрла */
function shot(){if(!cur)return null;FXP?FXP(R,cur,.001):R.render(cur.o.s,cur.o.c);const h=cv.height*cl((cur.ty||cur.h)/cur.h,.3,1),c=document.createElement("canvas");c.width=cv.width;c.height=h;c.getContext("2d").drawImage(cv,0,0);return{c,it:cur.it,say:cur.o.msg||cur.it.how,big:[...cur.box.querySelectorAll(".d3-l .big")].filter(e=>e.parentElement.style.opacity>.5).map(e=>[e.parentElement.firstChild.textContent,e.textContent])[0]}}
function shut(){tour=null;if(!ov?.classList.contains("on"))return;ov.classList.remove("on");dispatchEvent(new Event("d3shut"));const b=back;back=null;F(b?.isConnected?b:null)}
document.addEventListener("click",e=>{const sp=e.target.closest(".d3-n");if(sp&&cur){const r=sp.getBoundingClientRect();return jump(round((e.clientX-r.left)/r.width*(cur.steps.length-1)))}const w=e.target.closest("[data-d3why]"),f=e.target.closest("[data-d3full]");if(w)why(by(w.dataset.d3why));else if(f)full(f.dataset.d3full)});
addEventListener("keydown",e=>{if(!ov?.classList.contains("on")||document.querySelector(".sh-w"))return;if(e.key==="Escape")shut();if(cur?.steps&&/^Arrow(Left|Right)$/.test(e.key)){const k=cur.goal+(e.key==="ArrowRight"?1:-1);if(k>=0&&k<cur.steps.length)return jump(k)}if(e.key==="ArrowRight"||e.key==="ArrowLeft"){go(e.key==="ArrowRight"?1:-1)}});
/* что уже открывал: в «Обзоре» видно, сколько ещё впереди */
const been=()=>{try{return JSON.parse(localStorage.getItem("sf.d3"))||[]}catch(e){return[]}},mark=id=>{const b=been();if(!b.includes(id)){b.push(id);try{localStorage.setItem("sf.d3",JSON.stringify(b))}catch(e){}}};
const row=()=>{const b=been(),kn=D3.known?.()||{},ok=L.filter(x=>kn[x.scene]===1).length,n=L.filter(x=>b.includes(x.scene)).length;return`<h2>Живые 3D-модели</h2>${n?`<p class="lede">${n===L.length?`Открыты все ${n}`:`Открыто ${n} из ${L.length}`}${ok?`, верных ответов ${ok}`:""}</p>`:""}<div class="d3row">${[...L].sort((x,y)=>b.includes(x.scene)-b.includes(y.scene)).map(it=>`<button class="d3b${b.includes(it.scene)?" was":""}${kn[it.scene]===1?" got":""}" data-d3full="${it.scene}" style="${it.css};background-image:url(img/d3/${it.scene}.webp)"><b>${it.title}</b></button>`).join("")}</div>${D3.toursHTML?.()||""}`};
/* сцена к статье: сначала по словам в тексте, потом по теме; уже виденные не предлагаем */
const HINT={herd:/эпидеми|пандеми|вакцин|прививк|коллективн\S* иммунитет|вспышк\S* (кори|грипп|болезн)/,erode:/каньон|эрози|русл[оа]|размыва|долин[аыу] рек|горы разруш/,sunf:/подсолнух|золот\S* угл|золот\S* сечени|фибоначчи|филлотаксис|соцвети/,string:/струн|обертон|тембр|гитар|рояль|пианино/,quake:/землетряс|сейсм|небоскр[её]б|резонанс/,rain:/радуг|преломлени|спектр/,flock:/стая|стаи|стаей|скворц|перел[её]т\S* птиц|муравь|самоорганиз/,net:/нейросет|нейронн\S* сет|машинн\S* обучен|распознаван/,jam:/пробк\S* на дорог|дорожн\S* движени|в пробк|трафик/,snow:/снежинк|снегопад|кристалл\S* льда/,hole:/ч[её]рн\S* дыр/,engine:/внутреннего сгорания|поршн|бензинов/,earth:/часов\S* пояс|полярн\S* ноч/,core:/мантии|ядр\S* земли|земн\S* кор|землетряс/,dna:/днк|crispr/,gears:/шестер|зубчат/,pend:/маятник/,moon:/затмени|полнолуни|луны/,sizes:/юпитер|сатурн|нептун/,atoms:/атом[аоы]?[^н]/,people:/мегаполис|урбаниз|население/,gold:/золот[оа] |слитк/,life:/биомасс/,tess:/четыр[её]хмерн|четв[её]рт\S* измерен/,water:/цунами|интерференц/,xray:/смартфон/,light:/скорост\S* света|аполлон/,orbits:/экзопланет|орбит|гравитаци|кеплер/,sand:/резонанс|частот\S* звук/,heart:/сердц|пульс|кровообращ/,fourier:/фурье|jpeg|mp3|сжати[ея] (данных|звука|картин)/,eye:/близорук|сетчатк|хрусталик|зрени[ея]/,deep:/марианск|глубоководн|на дне океана|батискаф|титаник/,wing:/подъ[её]мн\S* сил|аэродинам|самол[её]т/,speed:/реликтов|вращени\S* земли|млечн\S* пут/,year:/больш\S* взрыв|возраст вселенной|динозавр/,weeks:/тайм-менеджмент|прокрастинац|на что уходит время/};
const sceneFor=it=>{const s=A().seen,t=`${it.title} ${it.hook||""} ${(it.tags||[]).join(" ")}`.toLowerCase(),b=(it.body||"").toLowerCase();let best=null,m=.95;for(const x of L){const r=HINT[x.scene],q=(r?(r.test(t)?6:r.test(b)?3:0):0)+(x.rel[0]===it.topic?2:x.rel.includes(it.topic)?1:0)-(s.has(x.id)?3:0)+(ART.hash(it.id+x.scene)%90)/100;if(q>m){m=q;best=x}}return best};
/* новые сцены живут в отдельном файле и берут отсюда общую мастерскую */
/* отдельный холст для игр: свой свет, закрывается вместе с партией */
const own=()=>boot().then(()=>{if(dead)throw 0;const c=document.createElement("canvas"),r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.toneMapping=T.NeutralToneMapping;r.setClearColor(0,0);r.setPixelRatio(min(2,devicePixelRatio||1));r.localClippingEnabled=true;const g=new T.PMREMGenerator(r),e=g.fromScene(new T.RoomEnvironment(),.03).texture;g.dispose();return{r,c,env:e,free(){e.dispose();r.dispose();r.forceContextLoss()}}});
const K={own,get T(){return T},get R(){return R},mat,lights,floor3,shade,many,put,rod,cam,orbit,HIT,onPlane,canvasTex,shores,cl,mix,sm,nf,pl,calm,FX};
window.D3={shot,shut,been:()=>been(),tour(t,i=0){tour=t;full(t.list[i][0],1)},near:sceneFor,K,canvas:()=>cv,add(defs,run){L.push(...defs.map(make));Object.assign(RUN,run)},order(ids){L.sort((a,b)=>ids.indexOf(a.scene)-ids.indexOf(b.scene))},fx:(f,keep,drop)=>{FXP=f;KEEP=keep;DROP=drop},jump,html,focus:F,warm,list:L,full,row,by};
})();
