/* Эпидемия на площади: каждый больной заражает в среднем троих из тех, кто рядом. Меняется только доля защищённых. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,cam,many,calm,FX}=K,{PI,sin,cos,abs,min,max,round,sqrt,hypot,exp,random}=Math,N=640,R=2.35,NEAR=.36,R0=3,SICK=1.5;

const RUN={
herd(say){const T=K.T,s=new T.Scene(),c=cam(30,0,6.2,7.6,0,0,0);lights(s,{p:[-4,8,3],k:2.5,sky:.8,sh:3});const G=new T.Group();s.add(G);
  const disc=K.shade(new T.Mesh(new T.CylinderGeometry(R+.16,R+.22,.16,96),mat("#ef9d86",{roughness:.8})),0,1);disc.position.y=-.08;G.add(disc);
  const B=K.shade(many(new T.CylinderGeometry(.045,.062,.2,9),mat("#ffffff",{roughness:.45}),N,G)),H=K.shade(many(new T.SphereGeometry(.054,10,8),mat("#ffffff",{roughness:.4}),N,G)),RG=many(new T.TorusGeometry(.1,.012,4,20),new T.MeshBasicMaterial({color:"#ffffff"}),N,G);
  const X=new Float32Array(N),Z=new Float32Array(N),PR=new Float32Array(N),HOP=new Float32Array(N),ST=new Uint8Array(N),TM=new Float32Array(N),HE=new Float32Array(N),NB=[],CL=Array.from({length:N},()=>new T.Color());
  /* люди стоят почти равномерно, но не по линейке; кто защищён, решает случай */
  for(let i=0;i<N;i++){const r=sqrt((i+.5)/N)*R,a=i*2.399963;X[i]=cos(a)*r+(random()-.5)*.05;Z[i]=sin(a)*r+(random()-.5)*.05;HE[i]=.88+random()*.24}
  const ord=Array.from({length:N},(_,i)=>i);for(let i=N-1;i>0;i--){const j=random()*(i+1)|0;[ord[i],ord[j]]=[ord[j],ord[i]]}ord.forEach((p,i)=>PR[p]=(i+.5)/N);
  for(let i=0;i<N;i++){const L=[];for(let j=0;j<N;j++)if(j!==i&&hypot(X[i]-X[j],Z[i]-Z[j])<NEAR)L.push(j);NB.push(L)}
  const C={s:new T.Color("#ffffff"),v:new T.Color("#16b7a4"),i:new T.Color("#ff2d3f"),r:new T.Color("#8d7fa0"),d:new T.Color("#ef9d86")},o=new T.Object3D(),col=new T.Color();
  let v=0,goal=0,own=0,sick=0,live=0,Q=[],time=0,wait=1.4,step=0,over=0,yaw=0,lastN=0,told="",shown=-1;const TRY=[0,.3,.6];
  const tell=t=>{if(t!==told){told=t;say(t)}},free=()=>N-round(v*N);
  const heal=()=>{ST.fill(0);Q=[];sick=live=0;over=0};
  const infect=(i,g)=>{if(ST[i]||PR[i]<v)return;ST[i]=1;TM[i]=time;HOP[i]=1;sick++;live++;const L=NB[i],p=R0/L.length;for(const j of L)if(random()<p)Q.push([time+.25+random()*SICK*.8,j,g+1]);if(time-lastN>.07){lastN=time;FX().note(330*Math.pow(2,min(g,14)/12),.028,.25)}};
  const start=(x,z)=>{let b=-1,d=9;for(let i=0;i<N;i++){if(PR[i]<v||ST[i])continue;const q=hypot(X[i]-x,Z[i]-z);if(q<d){d=q;b=i}}if(b>=0){infect(b,0);/* первый больной точно успевает с кем-то встретиться */for(const j of NB[b].slice(0,3))Q.push([time+.3+random()*.5,j,1])}};
  const end=()=>{over=1;wait=3.4;const f=sick/max(1,free());tell(f<.25?"Вспышка погасла сама и не дошла до многих, у кого защиты нет":f<.8?"Болезнь обошла часть людей: защищённые соседи встали у неё на пути":v<.05?"Защиты нет ни у кого, и болезнь прошла почти по всем":"Защищённых мало: почти все остальные заболели")};
  const paint=()=>{let rc=0;for(let i=0;i<N;i++){const st=ST[i],pv=PR[i]<v,h=HOP[i],y=sin(min(1,h)*PI)*.2*(h>0?1:0),k=HE[i];col.copy(st===1?C.i:st===2?C.r:pv?C.v:C.s);CL[i].lerp(col,calm?1:.2);o.rotation.set(0,0,0);o.scale.set(1,k,1);o.position.set(X[i],.095*k+y,Z[i]);o.updateMatrix();B.setMatrixAt(i,o.matrix);o.scale.setScalar(1);o.position.y=.235*k+y;o.updateMatrix();H.setMatrixAt(i,o.matrix);B.setColorAt(i,CL[i]);H.setColorAt(i,CL[i]);
      const a=st===1?cl((time-TM[i])/.7):1;if(a<1){o.position.y=.02;o.rotation.x=PI/2;o.scale.setScalar(.3+a*2.4);o.updateMatrix();RG.setMatrixAt(rc,o.matrix);RG.setColorAt(rc++,col.copy(C.i).lerp(C.d,a))}}RG.count=rc;for(const m of[B,H,RG]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}};
  const all=()=>{start(0,0);let n=0;while((Q.length||live)&&n++<400){time+=.1;run(.1)}end();HOP.fill(0)};
  const run=dt=>{for(let k=Q.length-1;k>=0;k--)if(Q[k][0]<=time){const[,j,g]=Q[k];Q.splice(k,1);infect(j,g)}for(let i=0;i<N;i++){if(HOP[i]>0)HOP[i]=max(0,HOP[i]-dt*2.6);if(ST[i]===1&&time-TM[i]>SICK){ST[i]=2;live--}}if(sick&&!live&&!Q.length&&!over)end()};
  return{s,c,hw:2.55,hh:2.3,env:.55,air:()=>cl(live/60),
    labels:[{v:o=>o.set(-1.25,1.95,-1.4),t:"",live:()=>`Защищены<b class="big">${round(v*100)}%</b>`,mid:1,left:0,on:()=>1},{v:o=>o.set(1.25,1.95,-1.4),t:"",live:()=>`Заболели<b class="big">${sick}</b>`,mid:1,left:0,on:()=>1}],
    reset(){own=0;v=goal=0;step=0;wait=1.4;told="";heal();if(calm){v=goal=.4;all()}},
    tick(dt,t){time+=dt;if(abs(goal-v)>.0005){v+=(goal-v)*(1-exp(-dt*9));if(abs(goal-v)<.004)v=goal}
      if(!sick&&wait>0&&own!==2){wait-=dt;if(wait<=0)start(0,0)}else if(over&&!own&&!calm){wait-=dt;if(wait<=0){step=(step+1)%TRY.length;heal();goal=TRY[step];wait=1.3}}
      run(dt);G.rotation.y=calm?0:sin(t*.16)*.35;paint()},
    move(e){if(own!==2){own=2;heal();tell("Бирюзовые защищены: заразиться и передать дальше они не могут")}goal=v=cl(v+e.dx*.9,0,.95);const p=round(v*20);if(p!==shown){shown=p;FX().tap()}},
    up(){if(own===2){own=1;heal();wait=.35}},
    tap(e){own=1;const p=K.onPlane(e,c,[0,1,0],.1);if(!p)return;G.worldToLocal(p);heal();wait=0;start(p.x,p.z);tell("Один человек заболел. Смотри, как далеко уйдёт")}}}
};
D3.add([
["herd","Здоровье","#ffd9cc;#2b1626;#d81f3c","Когда вспышка гаснет сама","Веди вбок: меняй долю защищённых. Нажми, и кто-то заболеет","Каждый больной здесь заражает в среднем троих соседей. Пока защищённых мало, вспышка находит всё новых людей. Когда их достаточно, больному некого заразить, и она гаснет, не дойдя до многих, кто сам не защищён. Чем заразнее болезнь, тем больше нужно защищённых: для кори, где один больной заражает 12–18 человек, это около 95%. Модель простая: люди стоят на месте, а защита полная.","med health bio micro stats sci science pharma socio immun virus"]
],RUN);
D3.order("hole net flock erode engine sunf herd string rain quake snow jam fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
