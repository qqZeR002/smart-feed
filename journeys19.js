/* Горы и реки. Дождь стекает по самым крутым спускам, ручьи складываются в реки, и чем больше воды и круче склон, тем быстрее уходит дно.
   Так считают рельеф геологи (закон мощности потока). Ни одна долина не нарисована заранее. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,cam,many,put,calm,FX}=K,{PI,sin,cos,abs,min,max,round,sqrt,hypot,floor,exp}=Math,TAU=PI*2,N=132,S=3.3,H=1.5,SPD=.09,CRP=.25;
/* гладкий шум, одинаковый при каждом запуске */
const hash=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const noise=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
const fbm=(x,y)=>{let s=0,a=.5;for(let i=0;i<5;i++){s+=a*noise(x,y);x=x*2.03+7.1;y=y*2.03+3.7;a*=.5}return s};
/* слои породы снизу вверх: цвет и мягкость */
const LAY=[["#5a3a4a",.5],["#8a4038",1.2],["#b5573a",.35],["#d98a4e",1.3],["#e9b878",.4],["#c06a48",1.2],["#efcf9a",.35],["#b98a62",1.1],["#d9b98c",.8]];
const tilt=(x,y)=>.05*(x/N-.5)+.035*sin(x/N*5+y/N*2);
const soft=(h,x,y)=>LAY[cl(floor((h+tilt(x,y))*LAY.length),0,LAY.length-1)][1];

const RUN={
erode(say){const T=K.T,s=new T.Scene(),c=cam(30,0,5.2,8.2,0,.35,0),sun=lights(s,{p:[-5,4.2,2.5],k:3.1,sky:.55,sh:2.7}),G=new T.Group();s.add(G);
  const Z=new Float32Array(N*N),F=new Float32Array(N*N),V=new Float32Array(N*N);let vol=1,gone=0;
  const base=()=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/(N-1),y=j/(N-1),r=1-abs(2*fbm(x*2.2+3.1,y*2.2+1.7)-1);Z[j*N+i]=cl(.2+.52*(1-y)+.34*(r-.62)+.2*(fbm(x*5+9,y*5)-.5),.09,1)}F.fill(0);V.fill(1);vol=Z.reduce((a,b)=>a+b-.05,0);gone=0};base();
  /* поверхность и срезы по бокам одной сеткой: цвет слоёв считается по высоте */
  const g=new T.BufferGeometry(),P=new Float32Array((N*N+N*8)*3),Q=new Float32Array((N*N+N*8)*3),W=new Float32Array((N*N+N*8)*2),I=[],wx=i=>(i/(N-1)-.5)*S;
  for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i;I.push(a,a+N,a+1,a+1,a+N,a+N+1)}
  const EDGE=[[i=>(N-1)*N+i,[0,0,1]],[i=>N-1-i,[0,0,-1]],[i=>(N-1-i)*N+N-1,[1,0,0]],[i=>i*N,[-1,0,0]]];
  EDGE.forEach(([,n],e)=>{for(let i=0;i<N;i++){const a=N*N+(e*N+i)*2;for(const k of[0,1])Q.set(n,(a+k)*3);if(i<N-1)I.push(a,a+1,a+2,a+2,a+1,a+3)}});
  g.setAttribute("position",new T.BufferAttribute(P,3));g.setAttribute("normal",new T.BufferAttribute(Q,3));g.setAttribute("wet",new T.BufferAttribute(W,2));g.setIndex(I);
  const pal=K.canvasTex(4,256,(q,w,h)=>{const n=LAY.length;LAY.forEach(([k],i)=>{q.fillStyle=k;q.fillRect(0,h-(i+1)*h/n,w,h/n+1);q.fillStyle="rgba(255,240,210,.16)";q.fillRect(0,h-(i+.62)*h/n,w,3);q.fillStyle="rgba(40,10,20,.18)";q.fillRect(0,h-(i+.3)*h/n,w,4)})});
  const m=mat("#ffffff",{roughness:.88});m.onBeforeCompile=q=>{q.uniforms.pal={value:pal};
    q.vertexShader=q.vertexShader.replace("#include <common>","#include <common>\nattribute vec2 wet;varying vec2 vWet;varying vec3 vP;varying float vUp;").replace("#include <begin_vertex>","#include <begin_vertex>\nvWet=wet;vP=position;vUp=normal.y;");
    q.fragmentShader=q.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D pal;varying vec2 vWet;varying vec3 vP;varying float vUp;").replace("#include <color_fragment>",`#include <color_fragment>
      float u=vP.x/${S.toFixed(2)}+.5,v=vP.z/${S.toFixed(2)}+.5,h=vP.y/${H.toFixed(2)}+.05*(u-.5)+.035*sin(u*5.+v*2.);
      vec3 rock=texture2D(pal,vec2(.5,clamp(h,.004,.996))).rgb;float flat_=smoothstep(.7,.93,vUp);
      vec3 grass=mix(vec3(.10,.24,.07),vec3(.24,.36,.10),smoothstep(.15,.6,h));grass=mix(grass,vec3(.9,.93,1.),smoothstep(.86,.95,h));
      float riv=smoothstep(.22,.6,vWet.x);diffuseColor.rgb=mix(rock,grass,flat_*vWet.y*.92);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.26,.52),riv);`)
      .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,smoothstep(.22,.6,vWet.x));")};
  const land=K.shade(new T.Mesh(g,m));land.frustumCulled=false;G.add(land);
  const skin=()=>{const k=S/(N-1)*2/H;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*N+i,h=Z[a],l=Z[a-(i>0)],r=Z[a+(i<N-1)],d=Z[a-(j>0?N:0)],b=Z[a+(j<N-1?N:0)],nx=l-r,nz=d-b,q=1/hypot(nx,k,nz);P[a*3]=wx(i);P[a*3+1]=h*H;P[a*3+2]=wx(j);Q[a*3]=nx*q;Q[a*3+1]=k*q;Q[a*3+2]=nz*q;W[a*2]=cl(sqrt(max(0,max(F[a],.55*max(F[a-(i>0)],F[a+(i<N-1)],F[a-(j>0?N:0)],F[a+(j<N-1?N:0)]))-45))*.036);W[a*2+1]=V[a]}
    EDGE.forEach(([f],e)=>{for(let i=0;i<N;i++){const a=(N*N+(e*N+i)*2),b=f(i);for(const k of[0,1]){P[(a+k)*3]=P[b*3];P[(a+k)*3+1]=k?0:P[b*3+1];P[(a+k)*3+2]=P[b*3+2]}W[a*2]=W[b*2]*.0}});for(const k of["position","normal","wet"])g.attributes[k].needsUpdate=true};
  /* куда течёт вода: из каждой клетки к самому низкому соседу. Идём от устья вверх, поэтому шаг устойчив при любой скорости */
  const RC=new Int32Array(N*N),D1=new Float32Array(N*N),HD=new Int32Array(N*N),NX=new Int32Array(N*N),ST=new Int32Array(N*N),A=new Float32Array(N*N),OF=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],LOW=.07;
  const step=(dt,cx,cy,k)=>{HD.fill(-1);let n=0;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*N+i,edge=!i||!j||i===N-1||j===N-1;let best=0,r=-1,d=1,mn=9;for(let q=0;q<8;q++){const x=i+OF[q][0],y=j+OF[q][1];if(x<0||y<0||x>=N||y>=N)continue;const b=y*N+x,l=q<4?1:1.4142,g=(Z[a]-Z[b])/l;if(Z[b]<mn)mn=Z[b];if(g>best){best=g;r=b;d=l}}
      /* край земли это обрыв, ямы заполняются до порога */if(edge&&(r<0||best<.012)){r=-1}else if(r<0){Z[a]=mn+1e-4;r=-1}
      RC[a]=r;D1[a]=d;A[a]=1;if(k>.02){const q=((i-cx)**2+(j-cy)**2)/230;if(q<4)A[a]+=k*34*exp(-q)}if(r>=0){NX[a]=HD[r];HD[r]=a}else ST[n++]=a}
    for(let p=0;p<n;p++)for(let c=HD[ST[p]];c>=0;c=NX[c])ST[n++]=c;
    for(let p=n-1;p>=0;p--){const a=ST[p],r=RC[a];if(r>=0)A[r]+=A[a]}
    for(let p=0;p<n;p++){const a=ST[p],i=a%N,j=(a/N)|0,r=RC[a],edge=!i||!j||i===N-1||j===N-1;if(r<0&&!edge)continue;const f=(r<0?cl((A[a]-60)/200):1)*dt*SPD*sqrt(A[a])*soft(Z[a],i,j)/D1[a],to=r<0?LOW:Z[r],h=(Z[a]+f*to)/(1+f),e=Z[a]-h;if(e>0){Z[a]=h;gone+=e;V[a]=max(0,V[a]-e*22)}}
    /* склоны осыпаются */for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const a=j*N+i;Z[a]+=((Z[a-1]+Z[a+1]+Z[a-N]+Z[a+N])/4-Z[a])*min(.5,dt*CRP)}
    const s=1-exp(-dt*4);for(let a=0;a<N*N;a++){F[a]+=(A[a]-F[a])*s;V[a]+=(1-V[a])*dt*.035}};
  /* туча и дождь под пальцем */
  const CL=new T.Group(),cm=mat("#ffffff",{roughness:1,transparent:true,opacity:0});[[0,0,0,.2],[.2,-.02,.04,.15],[-.21,-.02,.03,.16],[.07,.08,-.04,.16],[-.09,.06,.06,.15],[.33,-.05,0,.1],[-.34,-.05,0,.1]].forEach(([x,y,z,r])=>{const o=new T.Mesh(new T.SphereGeometry(r,20,14),cm);o.position.set(x,y,z);o.scale.y=.72;CL.add(o)});s.add(CL);
  const RD=70,rn=many(new T.CylinderGeometry(.004,.004,.11,4),new T.MeshBasicMaterial({color:"#cfe9ff",transparent:true,opacity:0}),RD,s);
  let rain=0,own=0,rx=0,rz=-.6,ry=.8,tm=0,ups=[],st="",tk=0,skip=0;const hAt=(x,z)=>{const i=cl(round((x/S+.5)*(N-1)),0,N-1),j=cl(round((z/S+.5)*(N-1)),0,N-1);return Z[j*N+i]};
  const hit=e=>{let y=.5*H,p=null;for(let n=0;n<6;n++){p=K.onPlane(e,c,[0,1,0],y);if(!p)return null;G.worldToLocal(p.setY(0));p.x=cl(p.x,-S*.48,S*.48);p.z=cl(p.z,-S*.48,S*.48);y=mix(y,hAt(p.x,p.z)*H,.7)}return p};
  const tell=t=>{if(t!==st){st=t;say(t)}};
  const gx=()=>(rx/S+.5)*(N-1),gz=()=>(rz/S+.5)*(N-1),age=()=>{for(let i=0;i<260;i++)step(.05,0,0,0)};
  if(calm){age();skin()}
  return{s,c,hw:2.4,hh:2.3,up_:.07,env:.5,air:()=>own?rain:.35,
    labels:[{v:o=>o.set(0,2.95,0),t:"",live:()=>`Вода унесла<b class="big">${round(cl(gone/vol)*100)}%</b>`,mid:1,left:0,on:()=>1}],
    reset(){base();own=0;rain=0;tm=0;ups=[];st="";if(calm)age();skin()},
    tick(dt,t){tm+=dt;const act=own||tm<40;if(!calm||rain>.05||ups.length){if(!(skip^=1)){step(dt*2*(act?1:.12),gx(),gz(),rain);skin()}
        for(const u of ups){u.k+=dt/1.6;const d=(sm(cl(u.k))-sm(cl(u.o)))*.5;u.o=u.k;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const r=hypot(i-u.x,j-u.y)/24;if(r<1){const w=(1-r*r)**2*(.72+.56*fbm(i*.11+u.s,j*.11));const a=j*N+i,h=min(1,Z[a]+d*w);vol+=h-Z[a];Z[a]=h}}}ups=ups.filter(u=>u.k<1)}
      const k=1-exp(-dt*6);rain+=((own===2?1:0)-rain)*k;cm.opacity=.93*rain;rn.material.opacity=.7*rain;CL.visible=rn.visible=rain>.02;
      const a=calm?.5:.5+sin(t*.13)*.42;G.rotation.y=a;const wv=new T.Vector3(rx,0,rz).applyAxisAngle(new T.Vector3(0,1,0),a);ry+=(hAt(rx,rz)*H+.85-ry)*k;CL.position.set(wv.x,ry,wv.z);
      if(rain>.02){for(let i=0;i<RD;i++){const q=(hash(i,1)+t*(1.5+hash(i,4)*.5))%1,b=hash(i,2)*TAU,r=sqrt(hash(i,3))*.34;put(rn,i,wv.x+cos(b)*r,ry-.1-q*.75,wv.z+sin(b)*r*.8)}rn.instanceMatrix.needsUpdate=true}
      if(tm>6&&!own)tell("Ручьи нашли низкие места, углубили их и собрали ещё больше воды");if(own&&(tk+=rain*dt)>4)tell("Твёрдые слои держатся уступами, мягкие уходят быстрее")},
    down(e){const p=hit(e);if(p){rx=p.x;rz=p.z}},
    move(e){const p=hit(e);if(!p)return;if(own!==2)tell("Где льёт сильнее, там вода быстрее вырезает долину");own=2;rx=p.x;rz=p.z},
    up(){if(own===2)own=1},
    tap(e){const p=hit(e);if(!p)return;own=own||1;ups.push({x:(p.x/S+.5)*(N-1),y:(p.z/S+.5)*(N-1),k:0,o:0,s:Math.random()*50});FX().place();tell("Земля поднялась. Чем круче склон, тем быстрее его разрушает вода")}}}
};
D3.add([
["erode","Земля","#cfe3ea;#1c2a30;#c2512f","Вода вырезает горы","Веди пальцем: льёшь дождь. Нажми, и вырастет гора","Капля катится вниз, срывает крупинки грунта и бросает их там, где замедлится. Одна капля почти ничего не меняет, но все они стекают в одни и те же низкие места. Так ручей сам углубляет своё русло и отнимает воду у соседей. Река Колорадо прорезала Большой каньон на глубину до 1,8 километра. Здесь путь воды считается заново для каждого клочка земли, а время ускорено.","geo geol climate weather phys ocean energy"]
],RUN);
D3.order("hole net flock erode engine sunf string rain quake snow jam fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
