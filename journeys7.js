/* Угадай на глаз: ты называешь число, потом маленькие планеты падают в большую, плавятся и показывают ответ сами. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,many,cam,canvasTex,calm,FX,nf,seed,band,PLAN}=K,{PI,sin,cos,abs,min,max,floor,round,sqrt,exp,log}=Math,TAU=PI*2;
/* объёмы в кубических километрах: отношение объёмов и есть ответ */
const VOL={"Луна":2.1968e10,"Меркурий":6.083e10,"Земля":1.08321e12,"Нептун":6.254e13,"Сатурн":8.2713e14,"Юпитер":1.43128e15},COL={"Луна":"#a9a6a0","Меркурий":"#b39c8b","Земля":"#3f8bff"};
const ASK=[["Луна","Земля","Сколько Лун войдёт в Землю?","По ширине в Землю помещаются неполные четыре Луны, а по объёму уже полсотни"],["Земля","Юпитер","Сколько Земель войдёт в Юпитер?","Он шире Земли в одиннадцать раз, а по объёму в тысячу с лишним"],["Меркурий","Земля","Сколько Меркуриев войдёт в Землю?","Меркурий чуть больше Луны, хотя это целая планета"],["Земля","Нептун","Сколько Земель войдёт в Нептун?","Нептун всего вчетверо шире Земли"],["Земля","Сатурн","Сколько Земель войдёт в Сатурн?","При этом Сатурн легче воды: средняя плотность у него меньше"]];

const RUN={
fill(say){const T=K.T,s=new T.Scene(),c=cam(28,0,.5,10,0,0,0);lights(s,{p:[-4,5,6],k:2.6,sky:.7});const TX={},tex=n=>TX[n]||(TX[n]=n==="Луна"?canvasTex(512,256,(g,w,h)=>{const r=seed(9);g.fillStyle="#bdbab4";g.fillRect(0,0,w,h);for(let i=0;i<230;i++){const x=r()*w,y=r()*h,q=2+r()*r()*22;g.globalAlpha=.16;g.fillStyle=i%3?"#8d8a86":"#e8e6e1";g.beginPath();g.arc(x,y,q,0,TAU);g.fill()}}):(([,,a,o],i)=>band(a,{...o,n:i+3}))(...(i=>[PLAN[i],i])(PLAN.findIndex(p=>p[0]===n))));
  fetch("know/land.json").then(r=>r.json()).then(L=>{TX["Земля"]=canvasTex(1024,512,(x,w,h)=>{x.fillStyle="#1f63d2";x.fillRect(0,0,w,h);K.shores(x,L,w,h,"#58b368","#1f63d2");x.fillStyle="#eef6fb";x.fillRect(0,h*.93,w,h)});if(st===0)dress()}).catch(()=>{});
  const geo=new T.SphereGeometry(1,64,44),big=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.8,transparent:true})),small=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.8}));s.add(big,small);
  const glass=new T.Mesh(new T.SphereGeometry(1.02,64,44,0,TAU,.42,PI-.42),mat("#9cc4ff",{roughness:.06,clearcoat:1,transparent:true,opacity:.1,depthWrite:false,envMapIntensity:.5})),rim=new T.Mesh(new T.TorusGeometry(1.02*sin(.42),.012,10,60),mat("#eaf4ff",{roughness:.1}));rim.rotation.x=PI/2;rim.position.y=1.02*cos(.42);s.add(glass,rim);
  /* жидкость: шар, срезанный на нужной высоте */
  const NU=40,NV=48,g=new T.BufferGeometry(),P=new T.Float32BufferAttribute(new Float32Array((NU+1)*(NV+1)*3),3),I=[];for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;I.push(a,a+1,b,b,a+1,b+1)}g.setAttribute("position",P);g.setIndex(I);const lm=mat("#3f8bff",{roughness:.2,clearcoat:.8,side:2}),liq=new T.Mesh(g,lm);liq.frustumCulled=false;s.add(liq);
  const BN=80,balls=many(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({roughness:.7}),BN,s);let k=0,st=0,N=49,l=log(10),picked=0,cnt=0,tm=0,vis=0,lev=-1,wob=0,ph=0;const guess=()=>{const v=exp(l);return v<30?round(v):v<100?round(v/5)*5:v<1000?round(v/10)*10:round(v/50)*50};
  /* высота налитого по доле объёма */
  const hgt=f=>{let a=0,b=2;for(let i=0;i<22;i++){const h=(a+b)/2;h*h*(3-h)/4<f?a=h:b=h}return(a+b)/2-1};
  const dress=()=>{const q=ASK[k];big.material.map=tex(q[1]);small.material.map=balls.material.map=tex(q[0]);for(const o of[big,small,balls])o.material.needsUpdate=true;lm.color.set(COL[q[0]]);N=round(VOL[q[1]]/VOL[q[0]])};
  const ask=()=>{st=0;cnt=tm=0;picked=0;l=log(10);dress()};ask();
  const times=r=>r<10?`в ${nf(r,1)} раза`:`в ${nf(round(r),0)} ${K.pl(round(r),"раз","раза","раз")}`;const done=()=>{st=2;const q=ASK[k],a=guess(),r=max(a/N,N/a);(r<1.5?FX().ok:FX().place)?.();say(`${r<1.12?"Точно в цель":r<1.5?"Очень близко":a<N?`Больше, чем кажется: ${times(r)}`:`Меньше, чем кажется: ${times(r)}`}. ${q[3]}. Нажми, будет следующий вопрос`)};
  const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Vector3(),S=new T.Vector3();
  return{s,c,hw:1.5,hh:1.8,glow:.3,env:.5,labels:[{v:o=>o.set(0,1.6,0),t:"",live:()=>`${ASK[k][2]}<b class="big">${st?nf(floor(cnt),0):picked?nf(guess(),0):"?"}</b>`,mid:1,left:0,on:()=>1},{v:o=>o.set(0,-1.2,0),t:"",live:()=>`Твой ответ: ${nf(guess(),0)}`,mid:1,left:0,on:()=>st?1:0}],
    reset(){if(st===2)ask()},
    tick(dt,t){const r=N**(-1/3),rr=calm?0:dt*.25;big.rotation.y+=rr;big.rotation.z=.2;small.rotation.y+=rr*1.6;vis+=((st?1:0)-vis)*(1-exp(-dt*5));big.material.opacity=1-vis;big.visible=vis<.99;big.material.depthWrite=vis<.05;glass.visible=rim.visible=vis>.01;glass.material.opacity=.1*vis;small.visible=st===0;const sp=1.02+r;small.position.set(min(.86*sp,1.36-r),-.7*sp,.45);small.scale.setScalar(r);
      const DUR=calm?.01:min(6,2.4+log(N)*.45),FALL=.5;if(st===1){tm+=dt;const f=cl((tm-FALL)/DUR);cnt=N*(f<.5?2*f*f:1-2*(1-f)**2);if(f>=1){cnt=N;done()}}else if(st===0)cnt=0;
      const f=cnt/N,y=f>0?hgt(f):-1,R=.985;liq.visible=f>0;if(liq.visible&&(abs(y-lev)>1e-4||st===1)){lev=y;const a=Math.acos(cl(-y,-1,1));for(let i=0;i<=NU;i++){const u=i/NU,q=u<.72?u/.72*a:a,d=u<.72?1:1-(u-.72)/.28,x=sin(q)*R*d;for(let j=0;j<=NV;j++){const e=j/NV*TAU,w=st===1&&u>.72?sin(d*11-t*13)*.012*(1-d*.5):0;P.setXYZ(i*(NV+1)+j,cos(e)*x,-cos(q)*R+w,sin(e)*x)}}P.needsUpdate=true;g.computeVertexNormals()}
      /* видно каждую планету, если их мало, иначе поток */
      const B=min(N,BN);for(let i=0;i<BN;i++){let z=1e-5,by=0,bx=0,bz=0;if(st===1&&i<B){const loops=N>BN?3:1,u=(i+.5)/B;for(let n=0;n<loops;n++){const v=(n+u)/loops,t0=v<.5?sqrt(v/2)*DUR:(1-sqrt((1-v)/2))*DUR,a=(tm-t0)/FALL;if(a>0&&a<1.12){by=mix(1.28,max(lev,-1)+r*.2,min(a,1)**2);z=r*cl((1.12-a)/.12)*cl(a*5);bx=sin(i*2.4)*.16*(1-r);bz=cos(i*2.4)*.16*(1-r)}}}M.compose(E.set(bx,by,bz),Q.setFromAxisAngle(S.set(.3,1,.2).normalize(),t*2+i),S.setScalar(z));balls.setMatrixAt(i,M)}balls.visible=st===1;balls.instanceMatrix.needsUpdate=true},
    move(e){if(st)return;picked=1;const o=guess();l=cl(l+e.dx*7.5,0,log(3000));if(guess()!==o){FX().tap?.();say("Отпусти и нажми на планету, чтобы проверить")}},up(){},
    tap(){if(st===1)return;if(st===2){k=(k+1)%ASK.length;ask();say("Веди вбок, выбери число, потом нажми");return}if(!picked){say("Сначала выбери число: веди пальцем вбок");return}st=1;tm=0;lev=-1;FX().pour?.();FX().slide();say("Льём, пока не наполнится доверху")}}}
};

D3.add([
["fill","Космос","#0a0a18;#f3f1ff;#ffcf5c","Угадай на глаз: сколько поместится","Веди вбок, выбери число, потом нажми","Глаз сравнивает ширину, а объём растёт в кубе: шар вдвое шире вмещает в восемь раз больше. Поэтому почти все называют слишком маленькое число. Маленькие планеты здесь плавятся, иначе между шарами остались бы пустоты. Объёмы взяты настоящие.","astro math phys space quiz"]
],RUN);
D3.order(["hole","engine","deep","fill","atoms","wing","orbits","xray","year","people","sand","cradle","speed","light","weeks","earth","gold","gears","life","dna","sizes","pend","core","moon","water","mobius","tess"]);
})();
