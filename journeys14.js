/* Стая без вожака: у каждой птицы три простых правила (модель Рейнольдса), узор получается сам. Палец становится ястребом. */
(function(){
"use strict";
const K=D3.K,{cl,mix,cam,many,onPlane,calm,FX}=K,{PI,sin,cos,abs,min,max,floor,exp,hypot,sqrt,random}=Math,N=640,CS=.42,GX=14,GY=16,GZ=12;

const RUN={
flock(say){const T=K.T,s=new T.Scene(),c=cam(34,0,0,9,0,0,0),G=new T.Group();s.add(G);
  /* закатное небо, солнце и холмы: одна плоскость */
  const sky=new T.Mesh(new T.PlaneGeometry(60,30),new T.ShaderMaterial({depthWrite:false,vertexShader:"varying vec2 P;void main(){P=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 P;float n(float x){return sin(x*.9)*.22+sin(x*2.3+1.)*.1+sin(x*5.1+2.)*.035;}
void main(){float y=P.y;vec3 a=vec3(.105,.062,.2),b=vec3(.52,.13,.27),d=vec3(1.05,.37,.16),e=vec3(1.25,.72,.3);vec3 k=mix(e,d,smoothstep(-2.6,-.6,y));k=mix(k,b,smoothstep(-1.2,2.4,y));k=mix(k,a,smoothstep(1.2,6.4,y));
float r=length(P-vec2(.9,-1.75));k+=vec3(1.,.62,.3)*exp(-r*1.1)*.75;k=mix(k,vec3(2.3,1.7,1.),smoothstep(.62,.585,r));
float h1=-2.35+n(P.x*.8),h2=-2.95+n(P.x*.6+4.)*1.2;k=mix(k,vec3(.24,.075,.15),smoothstep(h1+.03,h1-.03,y));k=mix(k,vec3(.034,.018,.06),smoothstep(h2+.03,h2-.03,y));gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.position.z=-3.2;s.add(sky);
  /* птица: тело и два крыла, крыльями машет видеокарта */
  const geo=()=>{const g=new T.BufferGeometry(),V=[0,0,.5,.07,0,-.1,-.07,0,-.1, .07,0,-.1,0,0,-.5,-.07,0,-.1, 0,0,.2,.85,0,-.12,0,0,-.16, 0,0,.2,0,0,-.16,-.85,0,-.12];g.setAttribute("position",new T.Float32BufferAttribute(new Float32Array(V),3));return g};
  const bird=n=>many(geo(),new T.ShaderMaterial({side:2,uniforms:{t:{value:0}},vertexShader:"uniform float t;varying float L;void main(){vec3 p=position;float f=sin(t*(13.+instanceColor.g*5.)+instanceColor.r*40.)*(.35+.65*instanceColor.b);p.y+=abs(p.x)*f*.75;L=abs(p.x)*f;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}",fragmentShader:"varying float L;void main(){gl_FragColor=vec4(vec3(.035,.018,.05)+vec3(.24,.1,.08)*max(0.,L),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"}),n,G),B=bird(N),H=bird(1);
  const X=new Float32Array(N*3),V=new Float32Array(N*3),R=new Float32Array(N),W=Float32Array.from({length:N*2},(_,i)=>i%2?random()*3.4-1.2:random()*3.4-1.7),C=new T.Color(),M=new T.Matrix4(),head=new Int32Array(GX*GY*GZ),nxt=new Int32Array(N);
  for(let i=0;i<N;i++){const a=random()*6.28,r=sqrt(random())*1.1;X[i*3]=cos(a)*r-.3;X[i*3+1]=sin(a)*r*.7+.7;X[i*3+2]=(random()-.5)*1.2;V[i*3]=1.2+random()*.3;V[i*3+1]=(random()-.5)*.6;V[i*3+2]=(random()-.5)*.6;B.setColorAt(i,C.setRGB(random(),random(),.6+.4*random()))}H.setColorAt(0,C.setRGB(.2,-1.6,.5));
  let off=0,haw=null,hv=[1,0,0],hp=[-4,2.6,0],hunt=0,time=0,own=0,auto=5,scare=0,told=0;const RULE=["Все три правила работают: не толкайся, лети как соседи, держись рядом","Без правила «держись рядом» стая расходится по всему небу","Без правила «лети как соседи» стая превращается в рой комаров","Без правила «не толкайся» птицы сбиваются в плотный ком"];
  const cell=i=>min(GX-1,max(0,floor(X[i*3]/CS+GX/2)))+GX*(min(GY-1,max(0,floor(X[i*3+1]/CS+GY/2)))+GY*min(GZ-1,max(0,floor(X[i*3+2]/CS+GZ/2))));
  const place=(o,i,x,y,z,vx,vy,vz,k,roll)=>{const l=hypot(vx,vy,vz)||1;vx/=l;vy/=l;vz/=l;let rx=vz,rz=-vx,q=hypot(rx,rz)||1;rx/=q;rz/=q;let ux=vy*rz,uy=vz*rx-vx*rz,uz=-vy*rx;/* крен в поворот */const cr=cos(roll),sr=sin(roll),ax=rx*cr+ux*sr,ay=uy*sr,az=rz*cr+uz*sr;ux=ux*cr-rx*sr;uy=uy*cr;uz=uz*cr-rz*sr;M.set(ax*k,ux*k,vx*k,x,ay*k,uy*k,vy*k,y,az*k,uz*k,vz*k,z,0,0,0,1);o.setMatrixAt(i,M)};
  const step=dt=>{head.fill(-1);for(let i=0;i<N;i++){const k=cell(i);nxt[i]=head[k];head[k]=i}
    const wA=off===2?0:off===1?.5:3.2,wC=off===1?-.5:off===3?3.4:.75,wS=off===3?.07:1;const hx=hp[0],hy=hp[1],hz=hp[2];let fear=0;
    /* мягкая точка, вокруг которой стая гуляет по небу */const tx=sin(time*.31)*.5,ty=.75+sin(time*.43+1)*.55,tz=cos(time*.37)*.5;
    for(let i=0;i<N;i++){const o=i*3,x=X[o],y=X[o+1],z=X[o+2];let n=0,mx=0,my=0,mz=0,vx=0,vy=0,vz=0,sx=0,sy=0,sz=0;const gx=min(GX-1,max(0,floor(x/CS+GX/2))),gy=min(GY-1,max(0,floor(y/CS+GY/2))),gz=min(GZ-1,max(0,floor(z/CS+GZ/2)));
      for(let a=max(0,gx-1);a<=min(GX-1,gx+1);a++)for(let b=max(0,gy-1);b<=min(GY-1,gy+1);b++)for(let e=max(0,gz-1);e<=min(GZ-1,gz+1);e++){let j=head[a+GX*(b+GY*e)],lim=9;while(j>=0&&lim-->0){if(j!==i){const p=j*3,dx=X[p]-x,dy=X[p+1]-y,dz=X[p+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<CS*CS){n++;mx+=dx;my+=dy;mz+=dz;vx+=V[p];vy+=V[p+1];vz+=V[p+2];if(d<.055){const q=(1-d/.055)/sqrt(d+1e-5);sx-=dx*q;sy-=dy*q;sz-=dz*q}}}j=nxt[j]}}
      let ax=0,ay=0,az=0;if(n){const q=1/n;ax+=(vx*q-V[o])*wA+mx*q*wC*2.6+sx*wS*5;ay+=(vy*q-V[o+1])*wA+my*q*wC*2.6+sy*wS*5;az+=(vz*q-V[o+2])*wA+mz*q*wC*2.6+sz*wS*5}
      const lone=off===1,cx=(lone?W[i*2]:tx)-x,cy=(lone?W[i*2+1]:ty)-y,cz=tz-z,cd=hypot(cx,cy,cz),pull=off===1?1.1:(off===3?1.1:.3)+max(0,cd-1.1)*1.2;ax+=cx*pull;ay+=cy*pull*1.15;az+=cz*pull*1.3;
      if(off===2){ax+=(random()-.5)*26;ay+=(random()-.5)*26;az+=(random()-.5)*26}
      if(hunt>0){const dx=x-hx,dy=y-hy,dz=z-hz,d=hypot(dx,dy,dz);if(d<1.15){const q=(1-d/1.15)**1.2*30/(d+.08);ax+=dx*q;ay+=dy*q;az+=dz*q;fear++}}
      /* у края неба поворачивают заранее, по тому, где окажутся через полсекунды */const xl=off===1?1.55:1.1,fx=x+V[o]*.5,fy=y+V[o+1]*.5,fz=z+V[o+2]*.5;const qx=fx/xl,qy=(fy-.45)/1.55,qr=hypot(qx,qy);if(qr>1){const k=(qr-1)*14/qr;ax-=qx*k*xl;ay-=qy*k*1.55}if(abs(fz)>1)az-=(fz-(fz>0?1:-1))*9;const A=hypot(ax,ay,az),mA=hunt>0?17:11;if(A>mA){ax*=mA/A;ay*=mA/A;az*=mA/A}
      let ux=V[o]+ax*dt,uy=V[o+1]+ay*dt,uz=V[o+2]+az*dt;const v=hypot(ux,uy,uz)||1e-3,w=min(hunt>0?2.9:2,max(.85,v)),k=w/v;ux*=k;uy*=k;uz*=k;/* поперечное ускорение наклоняет птицу */const side=(ax*uz-az*ux)/w;R[i]+=(max(-1.1,min(1.1,side*.16))-R[i])*min(1,dt*6);V[o]=ux;V[o+1]=uy;V[o+2]=uz;X[o]=x+ux*dt;X[o+1]=y+uy*dt;X[o+2]=z+uz*dt;place(B,i,X[o],X[o+1],X[o+2],ux,uy,uz,.105,R[i])}
    scare+=(fear/N-scare)*min(1,dt*5);B.instanceMatrix.needsUpdate=true};
  return{s,c,hw:1.8,hh:2.3,glow:.32,env:0,air:()=>cl(scare*3+.15),
    tick(dt,t){time+=dt;B.material.uniforms.t.value=time;H.material.uniforms.t.value=time*.45;
      /* ястреб: за пальцем, а пока человек смотрит, изредка пролетает сам */
      let g=null;if(haw)g=haw;else if(!own&&!calm){auto-=dt;if(auto<0){const k=(-auto)/2.6;if(k>1)auto=7;else g=[mix(-3.4,3.4,k),mix(2.2,-.2,sin(k*PI)),mix(1,-.6,k)]}}
      if(g){if(hunt<=0&&!haw){hp=[...g];hunt=.01}hunt=min(1,hunt+dt*4);const k=1-exp(-dt*(haw?11:30));for(let i=0;i<3;i++){const d=(g[i]-hp[i])*k;hv[i]+=(d/max(dt,.004)-hv[i])*min(1,dt*9);hp[i]+=d}}else if(hunt>0){hunt=max(0,hunt-dt*1.6);hp[0]+=hv[0]*dt+dt*1.4;hp[1]+=dt*2.6}
      const hs=.46*min(1,hunt*3);place(H,0,hp[0],hp[1],hp[2],hypot(...hv)>.05?hv[0]:1,hv[1]*.5,hv[2],hs+1e-4,.75);H.instanceMatrix.needsUpdate=true;
      let h=min(dt,.05);step(h);if(haw&&scare>.12&&!told){told=1;say("Каждая птица уворачивается сама, а волна бежит по всей стае")}},
    move(e){own=1;const p=onPlane(e,c,[0,0,1],0);if(!p)return;if(!haw){hp=[p.x,p.y,0];hv=[1,0,0];hunt=.3;told=0;FX().slide?.()}haw=[max(-2.3,min(2.3,p.x)),max(-1.7,min(3.2,p.y)),0]},
    up(){haw=null},
    tap(){own=1;haw=null;off=(off+1)%4;FX().tap?.();say(RULE[off])}}}
};
D3.add([
["flock","Природа","#160d26;#fff0e4;#ffb469","Стая без вожака","Веди пальцем: ты ястреб. Нажми, и одно правило исчезнет","В стае скворцов никто не командует. Каждая птица следит за несколькими соседями, примерно за шестью или семью, и держится трёх правил: не сталкиваться, лететь туда же, не отставать. Из этого сами складываются живые облака. Ястребу трудно выбрать одну цель, когда движется всё сразу. По тем же правилам рисуют толпы и стаи в кино.","bio vet psy ai math science code film movies nature"]
],RUN);
D3.order("hole net flock engine snow jam fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
