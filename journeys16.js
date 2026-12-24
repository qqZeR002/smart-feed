/* Землетрясение и дома: у каждого дома своя частота. Каждый дом это колебание с затуханием, период считается по правилу «примерно десятая доля секунды на этаж». */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,many,cam,floor3,calm,FX,nf}=K,{PI,sin,cos,abs,min,max,floor,round,exp,log,hypot}=Math,TAU=PI*2;
/* этажи, место, ширина */
const B=[[3,-1.5,.5],[8,-.86,.42],[15,-.2,.42],[25,.5,.44],[40,1.3,.5]].map(([n,x,w])=>({n,x,w,T:n*.1,/* зримость размаха: чтобы низкий и высокий дом были заметны одинаково */g:{3:1.7,8:1.35,15:1.4,25:1.9,40:2.5}[n],u:0,v:0,pk:0,m:0})),FH=.066,TOT=B.reduce((a,b)=>a+b.n,0),G0=-1.55;
const fl=n=>`${n} ${n%10===1&&n%100!==11?"этаж":n%10>1&&n%10<5&&(n%100<10||n%100>20)?"этажа":"этажей"}`;

const RUN={
quake(say){const T=K.T,s=new T.Scene(),c=cam(28,1.5,1.1,10,0,-.15,0);lights(s,{p:[-4,6,5],k:2.2,sky:.75,sh:4});for(const b of B){b.u=b.v=b.pk=b.m=0}
  const W=new T.Group();s.add(W);const plate=new T.Mesh(new T.RoundedBoxGeometry(4,.16,1.15,4,.05),mat("#6b4a3c",{roughness:.9}));plate.position.y=G0-.08;plate.receiveShadow=true;W.add(plate);const grass=new T.Mesh(new T.RoundedBoxGeometry(4.01,.03,1.16,3,.012),mat("#6f9a5a",{roughness:.95}));grass.position.y=G0-.002;grass.receiveShadow=true;W.add(grass);
  const slab=many(new T.BoxGeometry(1,FH*.34,1),mat("#f4efe6",{roughness:.55}),TOT+5,W),glass=many(new T.BoxGeometry(1,FH*.7,1),mat("#ffffff",{roughness:.14,metalness:.1,clearcoat:.7}),TOT,W),ball=many(new T.SphereGeometry(1,24,18),mat("#ffc23d",{metalness:.85,roughness:.22}),5,W);slab.castShadow=glass.castShadow=true;glass.receiveShadow=true;
  const M=new T.Matrix4(),C=new T.Color(),cool=new T.Color("#4f86b8"),hot=new T.Color("#ff3b1f"),warm=new T.Color("#ffb03a");
  let P=.3,goal=.3,ph=0,own=0,time=0,damp=0,hold=0,last=-1,gx=0,amp=0;const per=()=>.25*Math.pow(20,P);
  const near=()=>B.reduce((a,b)=>abs(log(b.T/per()))<abs(log(a.T/per()))?b:a);
  const tell=()=>{const p=.25*Math.pow(20,goal),b=B.reduce((a,q)=>abs(log(q.T/p))<abs(log(a.T/p))?q:a),r=abs(log(b.T/p));say(r<.16?(damp?`Качается дом в ${fl(b.n)}, но груз внутри гасит размах`:`Попал в такт: дом в ${fl(b.n)} раскачивается сильнее всех, остальные почти стоят`):"Между частотами: ни один дом не попадает в такт")};
  return{s,c,hw:2.05,hh:1.95,glow:.3,env:.55,air:()=>cl(max(...B.map(b=>b.pk))*2.2+.15),
    labels:[{v:o=>o.set(-.75,1.42,0),t:"",live:()=>`Один толчок за<b class="big">${nf(per(),1)} с</b>`,mid:1,left:0,on:()=>1},...B.map(b=>({v:o=>o.set(b.x,G0-.32,.6),t:`${b.n} эт.`,mid:1,left:0,on:()=>.85}))],
    tick(dt,t){time+=dt;if(!own){/* пока человек смотрит, частота сама идёт от быстрой к медленной */goal=calm?.6:.5+.46*sin(time*.24-1.1);hold-=dt;const b=near();if(!calm&&b.n!==last&&hold<0&&b.pk>.16){last=b.n;hold=3;tell()}}
      P+=(goal-P)*(1-exp(-dt*7));const w=TAU/per();amp+=(1-amp)*min(1,dt*.8);let h=min(dt,.05);const n=max(1,Math.ceil(h/.004)),q=h/n;
      for(let k=0;k<n;k++){ph+=w*q;const acc=cos(ph)*w*.055*amp;for(const b of B){const o=TAU/b.T,z=damp?.16:.032;b.v+=(-2*z*o*b.v-o*o*b.u-acc*b.g)*q;b.u+=b.v*q}}
      gx=calm?0:sin(ph)*.035*amp*min(1,.4+per()*.4);W.position.x=gx;let i=0;B.forEach((b,j)=>{const H=b.n*FH,lim=H*.3+.05,u=max(-lim,min(lim,b.u)),r=abs(u)/(H*.3+.05);b.pk=max(r,b.pk*exp(-dt*1.4));C.copy(cool).lerp(warm,sm(cl(b.pk*2.2))).lerp(hot,sm(cl(b.pk*2.2-.9)));
        for(let f=0;f<b.n;f++){const e=(f+.5)/b.n,x=b.x+u*Math.pow(e,1.35),y=G0+FH*(f+.5);M.makeScale(b.w*.93,1,b.w*.93).setPosition(x,y,0);glass.setMatrixAt(i,M);const lum=.75+.35*(((f*7+j*3)%5)/4);glass.setColorAt(i,cT.copy(C).multiplyScalar(lum));M.makeScale(b.w,1,b.w).setPosition(b.x+u*Math.pow(f/b.n,1.35),G0+FH*f+FH*.1,0);slab.setMatrixAt(i,M);i++}
        M.makeScale(b.w,1,b.w).setPosition(b.x+u,G0+H+FH*.1,0);slab.setMatrixAt(TOT+j,M);b.m+=(-u*1.5-b.m)*(1-exp(-dt*9));const br=damp?.055+.05*(b.n/40):1e-5;M.makeScale(br,br,br).setPosition(b.x+u+max(-b.w*.4,min(b.w*.4,b.m)),G0+H+.05+br,0);ball.setMatrixAt(j,M)});
      for(const o of[slab,glass,ball])o.instanceMatrix.needsUpdate=true;glass.instanceColor.needsUpdate=true},
    move(e){own=1;const o=round(goal*26);goal=cl(goal+e.dx*.95);if(round(goal*26)!==o){FX().tap?.();tell()}},up(no){if(no)return;/* отпустил рядом с частотой дома: попадаем точно в такт */const p=.25*Math.pow(20,goal),b=B.reduce((a,q)=>abs(log(q.T/p))<abs(log(a.T/p))?q:a);if(abs(log(b.T/p))<.26){goal=log(b.T/.25)/log(20);tell()}},
    tap(){own=1;damp=damp?0:1;FX().steel?.(.7);say(damp?"На крыши встали тяжёлые шары. Шар отстаёт от дома, тянет его назад и гасит размах":"Шары убрали: дома снова раскачиваются в полную силу")}}}
};
const cT={copy(c){this.c=this.c||new K.T.Color();return this.c.copy(c)}};
D3.add([
["quake","Инженерия","#e9e2d6;#1d1713;#d9421f","Землетрясение выбирает дома","Веди вбок: толчки станут быстрее или медленнее","Каждый дом качается в своём ритме: чем он выше, тем медленнее. Если толчки совпали с этим ритмом, размах растёт с каждым разом, это резонанс. В Мехико в 1985 году сильнее всего пострадали дома средней высоты, потому что мягкий грунт качал город раз в две секунды. В небоскрёбе Тайбэй 101 висит шар в 660 тонн: он тянет башню назад. Размах домов здесь увеличен, чтобы его было видно.","tech geol phys archi geo mater math invent"]
],RUN);
D3.order("hole net flock engine rain quake snow jam fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
