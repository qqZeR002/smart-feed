/* Пробка из ничего: кольцевая дорога длиной 230 метров, как в опыте Сугиямы (2008). Машины ведёт модель «разумного водителя» (IDM). */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,many,cam,calm,FX,nf}=K,{PI,sin,cos,abs,min,max,floor,round,exp,sqrt}=Math,TAU=PI*2;
const L=230,V0=9.7,S0=1.8,LEN=4.4,TT=.7,AC=.6,BR=1.5,MAXN=26,NA=160,NR=72,RR=1.66,U=TAU*RR/L;

const ring=(T,a,b)=>{const g=new T.PlaneGeometry(1,1,160,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const w=-(p.getX(i)+.5)*TAU,r=p.getY(i)>0?b:a;p.setXYZ(i,r*cos(w),r*sin(w),0)}return g};

const RUN={
jam(say){const T=K.T,s=new T.Scene(),c=cam(28,0,8.1,6.3,0,0,0);lights(s,{p:[-3,7,3],k:1.5,sky:.55});
  const G=new T.Group();s.add(G);const flat=(o,y=0)=>{o.rotation.x=-PI/2;o.position.y=y;G.add(o);return o};
  flat(new T.Mesh(ring(T,RR-.17,RR+.17),mat("#23273a",{roughness:.8})));const wh=new T.MeshBasicMaterial({color:"#8b93b8"});for(const r of[RR-.155,RR+.155])flat(new T.Mesh(ring(T,r-.007,r+.007),wh),.003);
  /* след внутри кольца: край это сейчас, к центру уходит прошлое, цвет это скорость */
  const D=new Uint8Array(NA*NR*4).map((_,i)=>i%4?0:190),tx=new T.DataTexture(D,NA,NR);tx.magFilter=tx.minFilter=1006;tx.wrapS=tx.wrapT=1000;const u={m:{value:tx},o:{value:0}};let row=0,rt=0;
  flat(new T.Mesh(new T.PlaneGeometry(RR*2-.4,RR*2-.4),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:"varying vec2 P;void main(){P=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`varying vec2 P;uniform sampler2D m;uniform float o;void main(){float r=length(P)/${(RR-.2).toFixed(3)};if(r<.16||r>1.)discard;float a=atan(P.y,P.x)/6.2831853;float k=(1.-r)/.84;vec4 c=texture2D(m,vec2(a,(o-.5)/${NR}.-k*.97));float v=c.r;
vec3 q=mix(vec3(1.5,.16,.1),vec3(1.1,.62,.12),smoothstep(0.,.3,v));q=mix(q,vec3(.06,.34,.42),smoothstep(.25,.62,v));float A=c.a*(1.-k*.72)*smoothstep(.16,.24,r);gl_FragColor=vec4(q,A*mix(.95,.42,smoothstep(.1,.6,v)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})),.004);
  const body=many(new T.RoundedBoxGeometry(LEN*U,.062,.094,3,.022),mat("#ffffff",{roughness:.28,clearcoat:.9,metalness:.15}),MAXN,G),cab=many(new T.RoundedBoxGeometry(LEN*U*.52,.05,.08,3,.02),mat("#10131f",{roughness:.12,clearcoat:1}),MAXN,G);
  const lamp=many(new T.SphereGeometry(.0125,10,8),new T.MeshBasicMaterial({color:"#ffffff"}),MAXN*4,G),pool=many(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:2,vertexShader:"varying vec2 P;varying vec3 C;void main(){P=uv*2.-1.;C=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 P;varying vec3 C;void main(){float d=max(0.,1.-dot(P,P));gl_FragColor=vec4(C*d*d,1.);}"}),MAXN*2,G);
  const M=new T.Matrix4(),q=new T.Quaternion(),qf=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2),q2=new T.Quaternion(),Y=new T.Vector3(0,1,0),E=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),PAL=["#f2f4ff","#7fb4ff","#ffd36b","#b9a4ff","#7fe0c4","#ff9f7a"];
  /* машина: место, скорость, цвет, педаль тормоза */let A=[],acc=0,hold=0,avg=30,state=0,time=0,own=0,said=0,seq=0,since=0;const fill=n=>{A=Array.from({length:n},(_,i)=>({x:i*L/n,v:7,k:seq++,b:0,p:0}))};fill(20);
  const brake=()=>{let j=0,m=-2;A.forEach((a,i)=>{const z=cos(a.x*U/RR-PI/2);if(z>m&&a.v>2){m=z;j=i}});A[j].p=2.2;hold=3;since=0;state=2;return A[j]};
  const step=h=>{const n=A.length,F=A.map((a,i)=>{const b=A[(i+1)%n];let g=(b.x-a.x+L*3)%L-LEN;if(n===1)g=L;g=max(.35,g);const w=S0+max(0,a.v*TT+a.v*(a.v-b.v)/(2*sqrt(AC*BR)));return AC*(1-(a.v/V0)**4-(w/g)**2)});
    A.forEach((a,i)=>{let f=max(-8,F[i]);if(a.p>0){a.p-=h;f=-4.5}a.v=max(0,a.v+f*h);a.x=(a.x+a.v*h)%L;const on=f<-.55||a.v<.6?1:0;a.b+=(on-a.b)*min(1,h*9)})};
  const num=d=>{const n=A.length;if(d>0&&n<MAXN){let j=0,m=0;A.forEach((a,i)=>{const g=(A[(i+1)%n].x-a.x+L)%L;if(g>m){m=g;j=i}});if(m<LEN*2+1.4)return false;A.splice(j+1,0,{x:(A[j].x+m/2)%L,v:min(A[j].v,A[(j+1)%n].v),k:seq++,b:0,p:0});return true}if(d<0&&n>8){A.splice(floor(n/2),1);return true}return false};
  return{s,c,hw:1.95,hh:1.62,glow:.75,env:.35,air:()=>avg/35,labels:[{v:o=>o.set(0,0,-3.02),t:"",live:()=>`Средняя скорость<b class="big">${round(avg)} км/ч</b>`,mid:1,left:0,on:()=>1},{v:o=>o.set(0,0,2.35),t:"",live:()=>`${A.length} ${A.length%10===1&&A.length!==11?"машина":A.length%10>1&&A.length%10<5&&(A.length<10||A.length>20)?"машины":"машин"}`,mid:1,left:0,on:()=>1}],
    tick(dt,t){time+=dt;if(!own&&!said&&time>3.4){said=1;brake();say("Один водитель на секунду притормозил. Смотри, что будет с остальными")}
      let h=dt*1.7;while(h>0){step(min(.05,h));h-=.05}const v=A.reduce((p,a)=>p+a.v,0)/A.length*3.6,lo=min(...A.map(a=>a.v))*3.6;avg+=(v-avg)*(1-exp(-dt*1.5));hold-=dt;
      if(hold<0){since+=dt;if(state!==1&&lo<2&&avg<17&&(A.length>16||since>26)){state=1;hold=6;say("Причины уже нет, а пробка живёт. Красная спираль внутри: пробка ползёт назад, навстречу машинам")}else if(state&&lo>avg*.7){state=0;hold=4;say("Рассосалась: на свободной дороге есть запас, и торможение гаснет само")}}
      /* новая строка следа */rt+=dt;if(rt>.16){rt=0;row=(row+1)%NR;const n=A.length;for(let i=0;i<NA;i++){const x=i/NA*L;let j=0,m=1e9;for(let k=0;k<n;k++){const d=(A[k].x-x+L)%L;if(d<m){m=d;j=k}}const a=A[j],b=A[(j+n-1)%n],g=(a.x-b.x+L)%L||L,w=mix(a.v,b.v,cl(m/g))/V0,o=(row*NA+i)*4;D[o]=cl(w)*255;D[o+3]=255}tx.needsUpdate=true;u.o.value=row+1}
      for(let i=0;i<MAXN;i++){const a=A[i];if(!a){M.makeScale(1e-5,1e-5,1e-5);body.setMatrixAt(i,M);cab.setMatrixAt(i,M);for(let k=0;k<4;k++)lamp.setMatrixAt(i*4+k,M);pool.setMatrixAt(i*2,M);pool.setMatrixAt(i*2+1,M);pool.setColorAt(i*2,C.setRGB(0,0,0));pool.setColorAt(i*2+1,C);body.setColorAt(i,C);lamp.setColorAt(i*4,C);continue}
        const w=a.x/L*TAU,ex=cos(w),ez=-sin(w),tx1=-sin(w),tz=-cos(w),X=ex*RR,Z=ez*RR;q.setFromAxisAngle(Y,w+PI/2);S.set(1,1,1);M.compose(E.set(X,.052,Z),q,S);body.setMatrixAt(i,M);M.compose(E.set(X-tx1*.012,.094,Z-tz*.012),q,S);cab.setMatrixAt(i,M);body.setColorAt(i,a.p>0?C.set("#ffffff"):C.set(PAL[a.k%PAL.length]));
        const hl=LEN*U/2-.004;for(let k=0;k<4;k++){const f=k<2?1:-1,z=k%2?.032:-.032;S.setScalar(k<2?.8:.85+a.b*.35);M.compose(E.set(X+tx1*hl*f+ex*z,.056,Z+tz*hl*f+ez*z),q,S);lamp.setMatrixAt(i*4+k,M);k<2?C.setRGB(2.1,1.95,1.6):C.setRGB(.5+4.5*a.b,.03+.12*a.b,.03+.1*a.b);lamp.setColorAt(i*4+k,C)}
        q2.copy(q).multiply(qf);M.compose(E.set(X+tx1*.235,.006,Z+tz*.235),q2,S.set(.3,.17,1));pool.setMatrixAt(i*2,M);pool.setColorAt(i*2,C.setRGB(.2,.19,.15));M.compose(E.set(X-tx1*.14,.007,Z-tz*.14),q2,S.set(.24,.26,1));pool.setMatrixAt(i*2+1,M);pool.setColorAt(i*2+1,C.setRGB(.85*a.b,.05*a.b,.04*a.b))}
      for(const o of[body,cab,lamp,pool]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
      G.rotation.y=calm?0:sin(t*.17)*.12},
    move(e){own=1;acc+=e.dx*14;while(abs(acc)>=1){const d=acc>0?1:-1;acc-=d;if(num(d)){FX().tap?.();hold=2;const n=A.length;say(n<15?`${n}: просторно, торможение гаснет само. Нажми и проверь`:n<18?`${n}: ещё едут, но запаса почти нет`:`${n}: тесно, хватит одного нажатия на тормоз`)}else if(d>0&&A.length<MAXN){say("Больше не втиснуться, пусть сначала поедут");acc=0}}},up(){},
    tap(){own=1;brake();FX().bad?.();say(A.length<16?"Кто-то притормозил, но места хватает, и волна гаснет":"Кто-то притормозил. Задний тормозит чуть сильнее, следующий ещё сильнее")}}}
};
D3.add([
["jam","Физика","#0b0e1a;#eff2ff;#ff6a55","Пробка из ничего","Нажми, и один водитель притормозит","В 2008 году японские физики попросили 22 водителя ехать по кругу длиной 230 метров с одной скоростью. Скоро пробка появилась сама, без аварий и светофоров. Когда машин много, каждый тормозит чуть позже и чуть сильнее переднего, и торможение растёт. Пробка при этом катится назад. Помогает ровная езда с запасом впереди. Водители здесь смоделированы программой.","phys math psy city tech science cars code"]
],RUN);
D3.order("hole engine snow jam fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
