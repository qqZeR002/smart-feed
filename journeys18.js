/* Подсолнух: семечко номер n стоит под углом n·A на расстоянии √n от середины. Весь узор задаёт одно число A. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,cam,many,calm,FX}=K,{PI,sin,cos,abs,min,max,round,sqrt,hypot,floor}=Math,TAU=PI*2,N=560,GA=137.5078,R=1.42,DOT=R/sqrt(N);
const f1=v=>v.toFixed(1).replace(".",",");
/* углы, на которых узор щёлкает и видно лучи */
const STOP=[[90,"Четверть круга: семечки встали крестом"],[120,"Треть круга: три луча, а между ними пусто"],[135,"Три восьмых круга: восемь лучей"],[GA,"Золотой угол: щелей нет, места хватило всем"],[144,"Две пятых круга: пять лучей, как у звезды"],[180,"Полкруга: все семечки выстроились в одну линию"]];

const ARM=["#ffc93a","#d8402f","#1fa59a"];

const RUN={
sunf(say){const T=K.T,s=new T.Scene(),c=cam(28,0,-3.4,9.4,0,0,0);lights(s,{p:[-3,4,7],k:2.1,sky:.35});const G=new T.Group();s.add(G);
  const back=new T.Mesh(new T.SphereGeometry(1,48,24),mat("#4a2a14",{roughness:.8}));back.scale.set(R*1.03,R*1.03,.3);back.position.z=-.12;G.add(back);
  const petal=new T.SphereGeometry(1,20,14);petal.scale(.13,.46,.03);const PT=many(petal,mat("#ffffff",{roughness:.5,clearcoat:.2}),55,G),o=new T.Object3D(),col=new T.Color(),c2=new T.Color();
  for(let i=0;i<55;i++){const back=i>=21,n=back?34:21,k=back?i-21:i,a=k/n*TAU+(back?.05:0),r=R+(back?.36:.27);o.position.set(-sin(a)*r,cos(a)*r,back?-.16:-.06);o.rotation.set(0,0,a);o.rotateX(back?.12:.34);o.scale.set(back?1.05:.95,back?1.2:1,1);o.updateMatrix();PT.setMatrixAt(i,o.matrix);PT.setColorAt(i,col.set(back?"#e88200":"#ffb400").offsetHSL(sin(i*7)*.008,0,sin(i*13)*.03))}
  const seed=new T.SphereGeometry(1,14,10);seed.scale(.86,1,.8);const S=many(seed,mat("#ffffff",{roughness:.34,clearcoat:.7}),N,G);
  let A=calm?GA:120,goal=calm?GA:120,snap=-1,own=0,grow=0,arms=0,lit=0,free=0,ck=0,full=0,time=0,told="",born=0,last=0;
  const X=new Float32Array(N),Y=new Float32Array(N);
  /* доля круга, закрытая семечками: 900 пробных точек */
  const Q=Array.from({length:900},(_,i)=>{const r=sqrt((i+.5)/900)*R*.985,a=i*2.7182818;return[cos(a)*r,sin(a)*r]});
  const cover=()=>{let k=0;const d=DOT*DOT*1.3;for(const[x,y]of Q)for(let i=0;i<N;i++){const u=X[i]-x,v=Y[i]-y;if(u*u+v*v<d){k++;break}}return k/Q.length};
  const tell=t=>{if(t!==told){told=t;say(t)}};
  const at=v=>STOP.findIndex(q=>abs(q[0]-v)<.45);
  const word=()=>{const i=at(goal);tell(i>=0?STOP[i][1]:abs(goal-GA)<2?"Промах меньше двух градусов, а щели уже видны":"Угол другой, и семечки сбились в спирали со щелями")};
  return{s,c,hw:2.12,hh:2.6,glow:.1,env:.55,air:()=>cl(abs(goal-A)*.4),
    labels:[{v:o=>o.set(0,2.78,0),t:"",live:()=>`Поворот<b class="big">${f1(A)}°</b>`,mid:1,left:0,on:()=>1},{v:o=>o.set(0,-2.32,0),t:"",live:()=>arms?`<b>${arms}</b> ${arms===21?"спираль":"спирали"}`:`Занято <b>${round(full*100)}%</b>`,mid:1,left:0,on:()=>1}],
    reset(){own=0;arms=0;told="";if(!calm){A=goal=120;time=0}},
    tick(dt,t){time+=dt;if(!own&&!calm&&time>1.6)goal=120+(GA-120)*sm(cl((time-1.6)/4.2));
      A+=(goal-A)*(1-Math.exp(-dt*(own?9:20)));if(abs(goal-A)<.0004)A=goal;if(!calm)grow=(grow+dt*.55)%1;lit+=((arms?1:0)-lit)*(1-Math.exp(-dt*5));
      const w=A/360,ar=arms||21;
      for(let i=0;i<N;i++){/* семечки рождаются в середине и отодвигают старшие к краю; первое встаёт на место последнего, поэтому поворачиваем весь круг */
        const n=i+grow,r=sqrt(n/N)*R,a=(n*w%1)*TAU,x=cos(a)*r,y=sin(a)*r,e=r/R;X[i]=x;Y[i]=y;
        const k=DOT*.92*min(1,n*.6+.15)*(n>N-1?max(.01,N-n):1);o.position.set(x,y,.34*(1-e*e)-.02);o.rotation.set(0,0,a-PI/2);o.scale.setScalar(k);o.updateMatrix();S.setMatrixAt(i,o.matrix);
        col.setHSL(mix(.24,.075,sm(cl(e*1.5))),mix(.5,.72,e),mix(.34,.2,sm(cl(e*1.5)))+(e>.8?(e-.8)*.9:0));if(lit>.01){const q=(i+born)%ar;c2.set(ARM[ar%3?q%2:q%3]);col.lerp(c2,lit)}S.setColorAt(i,col)}
      if(!calm&&grow<last){born=(born+ar-1)%ar}last=grow;
      S.instanceMatrix.needsUpdate=true;S.instanceColor.needsUpdate=true;ck-=dt;if(ck<0){ck=.16;full=cover()}
      G.rotation.y=calm?0:sin(t*.4)*.12;if(!own&&time>6.2&&!calm)tell(STOP[3][1])},
    move(e){if(!own){own=1;free=goal=A}if(arms)arms=0;free=cl(free+e.dx*24,90,180);const i=at(free);goal=i>=0?STOP[i][0]:free;if(i!==snap){if(i>=0){i===3?FX().ok():FX().pick()}snap=i}word()},
    tap(){own=1;goal=free=GA;snap=3;arms=arms===21?34:arms===34?0:21;FX().ok();tell(arms===21?"21 спираль закручена в одну сторону. Нажми ещё":arms===34?"А в другую сторону 34. Это соседние числа Фибоначчи":STOP[3][1])}}}
};
D3.add([
["sunf","Природа и математика","#10357d;#fff6dc;#ffc21f","Одно число рисует подсолнух","Веди вбок: меняй угол между семечками","Каждое новое семечко появляется в середине и повёрнуто от прошлого на один и тот же угол. Если угол это простая доля круга, семечки встают лучами и место пропадает. При угле около 137,5° щелей не остаётся. Растение ничего не считает: новый зачаток возникает там, где соседи меньше всего его подавляют, и угол выходит сам. Поэтому в подсолнухах так часто насчитывают 34 и 55 спиралей.","plants bio math evo art science food"]
],RUN);
D3.order("hole net flock engine sunf string rain quake snow jam fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
