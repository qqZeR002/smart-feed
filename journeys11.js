/* Снежинка: растёт из водяного пара по правилам клеточной модели Рейтера (2005). Влажность меняет палец, лёд её запоминает. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,many,cam,calm,FX}=K,{PI,sin,cos,abs,min,max,floor,round,exp,sqrt}=Math,R=120,W=2*R+1;
/* у снежинки 12 одинаковых долек: считаем одну, остальные отражения */
const key=(q,r)=>{const a=abs(q),b=abs(r),c=abs(q+r),m=max(a,b,c);return m*1000+min(a,b,c)};
let GR=null;const grid=()=>{if(GR)return GR;const id=new Map(),C=[];for(let m=0;m<=R;m++)for(let k=0;k<=m>>1;k++){id.set(m*1000+k,C.length);C.push([k,m-k])}
  const n=C.length,nb=new Int32Array(n*6);C.forEach(([q,r],i)=>[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]].forEach(([a,b],j)=>{const v=id.get(key(q+a,r+b));nb[i*6+j]=v===undefined?-1:v}));
  const map=new Int32Array(W*W);for(let r=-R;r<=R;r++)for(let q=-R;q<=R;q++){const v=id.get(key(q,r));map[(r+R)*W+q+R]=v===undefined?-1:v}
  return GR={n,nb,map,far:Float32Array.from(C,([k,l])=>k+l)}};

const RUN={
snow(say){const T=K.T,s=new T.Scene(),c=cam(28,0,0,10,0,0,0),{n,nb,map,far}=grid(),S=new Float32Array(n),U=new Float32Array(n),Z=new Uint8Array(n),wet=new Uint8Array(n),D=new Uint8Array(W*W*4),tx=new T.DataTexture(D,W,W);tx.magFilter=tx.minFilter=1006;
  let w=.7,goal=.7,rad=0,age=0,done=0,own=0,seed=Math.random()*9,tilt=.5,yaw=0,ty=-.62,fresh=1,mark=2,zo=2.6;
  const B=()=>.36+.2*w;const reset=()=>{S.fill(B());S[0]=1;Z.fill(0);Z[0]=1;wet.fill(0);rad=0;age=0;done=0;fresh=1};reset();
  const step=()=>{const b=B(),g=.028*(.05**w);for(let i=0;i<n;i++){let z=S[i]>=1;for(let j=0;!z&&j<6;j++){const k=nb[i*6+j];if(k>=0&&S[k]>=1)z=true}Z[i]=z?1:0;U[i]=z?0:S[i]}
    for(let i=0;i<n;i++){let a=0;for(let j=0;j<6;j++){const k=nb[i*6+j];a+=k<0?b:U[k]}const v=U[i]+.5*(a/6-U[i]);if(Z[i]){const o=S[i];S[i]+=v+g;if(o<1&&S[i]>=1){wet[i]=round(w*255);if(far[i]>rad)rad=far[i]}}else S[i]=far[i]===R?b:v}};
  const paint=()=>{for(let i=0;i<W*W;i++){const k=map[i],o=i*4;if(k<0||!Z[k]){D[o]=0;continue}const v=S[k];D[o]=v>=1?120+135*(1-exp(-(v-1)*.55)):120*v;D[o+1]=v>=1?wet[k]:round(w*255);D[o+3]=255}tx.needsUpdate=true};
  /* слои льда один над другим: у толстого места видно больше слоёв */
  const G=new T.Group();s.add(G);const u={m:{value:tx},t:{value:0},f:{value:0}},LV=7,SZ=3.9,ge=new T.PlaneGeometry(SZ,SZ);
  const vs="varying vec2 P;varying vec3 E;varying mat3 N;void main(){P=position.xy;vec4 p=modelViewMatrix*vec4(position,1.);E=-p.xyz;N=mat3(modelViewMatrix);gl_Position=projectionMatrix*p;}",
  fs=`varying vec2 P;varying vec3 E;varying mat3 N;uniform sampler2D m;uniform float l,t,f;
vec4 at(vec2 p){p*=${(R*2/SZ*1.02).toFixed(3)};float r=p.y/.8660254,q=p.x-r*.5;return texture2D(m,(vec2(q,r)+${R}.5)/${W}.);}
void main(){vec4 a=at(P);float h=a.r;float cut=mix(.3,.93,l*l);if(h<cut)discard;float e=.022;vec2 g=vec2(at(P+vec2(e,0.)).r-at(P-vec2(e,0.)).r,at(P+vec2(0.,e)).r-at(P-vec2(0.,e)).r);
vec3 n=normalize(N*normalize(vec3(-g*1.5,1.)));vec3 v=normalize(E);if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);
float fr=pow(1.-max(dot(n,v),0.),3.);float sky=smoothstep(-.3,.9,r.y+r.x*.25);float sun=pow(max(dot(r,normalize(vec3(-.45,.75,.6))),0.),42.);float sun2=pow(max(dot(r,normalize(vec3(.8,.1,.6))),0.),18.);
vec3 dry=vec3(.98,.62,.95),wetc=vec3(.33,.80,1.);vec3 ice=mix(dry,wetc,smoothstep(.1,.85,a.g));float edge=1.-smoothstep(cut,cut+.16,h);
vec3 col=ice*(.05+.34*sky)+vec3(.85,.95,1.)*(sun*1.8+edge*(.12+.5*sky)+fr*.5)+ice*sun2*.8+ice*f*.35;
float A=mix(.3,.2,l)+edge*.5+sun*.5;gl_FragColor=vec4(col,min(A,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
  for(let i=0;i<LV;i++){const o=new T.Mesh(ge,new T.ShaderMaterial({uniforms:{...u,l:{value:i/(LV-1)}},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:2}));o.position.z=i*.015;o.renderOrder=i;G.add(o)}
  /* редкий снег вокруг */const F=46,fl=many(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:"#cfe6ff",transparent:true,opacity:.5,depthWrite:false}),F,s),M=new T.Matrix4(),X=Array.from({length:F},(_,i)=>[sin(i*12.9)*3.4,(i/F*2-1)*4.6,-1.5-(i%7)*.7,.012+.02*((i*37)%10)/10,.12+.2*((i*53)%10)/10]);
  const word=()=>w<.25?"сухой воздух, растёт плотная пластинка":w<.6?"влажность средняя, лучи широкие":"влажно, на лучах много веточек";
  return{s,c,hw:1.95,hh:2.15,glow:.42,env:0,labels:[{v:o=>o.set(0,-2.28,0),t:"",live:()=>`Влажность<b class="big">${round(20+w*75)}%</b>`,mid:1,left:0,on:()=>1}],
    tick(dt,t){{const f=rad/R/.9,b=B();if(!own)goal=(f*5.2+seed)%1<.42?.95:.42;if(!calm)w+=(goal-w)*(1-exp(-dt*7));/* пара вокруг стало больше или меньше */const k=B()/b;if(abs(k-1)>1e-4)for(let i=0;i<n;i++)if(!Z[i])S[i]*=k}age+=dt;u.f.value*=exp(-dt*1.6);
      if(!done){const want=calm?R*.9:min(R*.9,14+age*(own?5.4:7.5));let k=calm?4000:30;while(rad<want&&k-->0){if(calm){const o=B();w=((rad/R/.9*5.2+seed)%1<.42&&!own)?.95:own?goal:.42;const q=B()/o;if(q!==1)for(let i=0;i<n;i++)if(!Z[i])S[i]*=q}step()}if(calm||fresh||--mark<0){paint();mark=1;fresh=0}if(rad>=R*.9){done=1;paint();u.f.value=1;if(!calm)FX().clear?.(3);say(own?"Готова. Кольца цвета показывают, какой была влажность, пока рос лёд. Нажми и вырасти другую":"Готова. Нажми и вырасти свою, влажность меняй пальцем")}}
      yaw+=calm?0:dt*.12;/* маленький кристалл показан крупнее */zo+=((R*.9/max(16,rad))**.55-zo)*(calm?1:1-exp(-dt*3));G.scale.setScalar(zo);G.rotation.set(ty+(calm?0:sin(t*.6)*.1),calm?0:sin(t*.43)*.28,yaw);
      for(let i=0;i<F;i++){const q=X[i];q[1]-=calm?0:dt*q[4];if(q[1]<-4.8)q[1]=4.8;M.makeScale(q[3],q[3],q[3]).setPosition(q[0]+(calm?0:sin(t*.5+i)*.2),q[1],q[2]);fl.setMatrixAt(i,M)}fl.instanceMatrix.needsUpdate=true},
    move(e){own=1;const o=round(goal*15);goal=cl(goal+e.dx*1.15);ty=cl(ty-e.dy*.8,-1.15,-.05);if(round(goal*15)!==o){FX().tap?.();const q=w;w=goal;say(done?"Эта уже выросла. Нажми, и начнётся новая":`Влажность ${round(20+goal*75)}%: ${word()}`);w=q}},up(){},
    tap(){reset();own=1;FX().ok?.();say("Новая снежинка. Веди пальцем влево и вправо: лёд запомнит каждую перемену")}}}
};
D3.add([
["snow","Физика","#071420;#eef8ff;#6fd3ff","Вырасти свою снежинку","Веди пальцем: влажность меняет узор","Снежинка растёт не из капли, а из водяного пара: молекулы садятся на лёд и держатся углом в 120 градусов, поэтому лучей шесть. Острые концы ближе к влажному воздуху, они растут быстрее и ветвятся. Все шесть лучей летят в одном и том же воздухе, оттого и похожи. Здесь работает упрощённая модель роста, а настоящая форма зависит ещё и от температуры.","phys chem geo climate math ai science art"]
],RUN);
D3.order("hole engine snow fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
