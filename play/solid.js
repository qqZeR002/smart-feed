/* Игры с настоящим объёмом: «Поворот в уме» и «Срез». Фигуры собираются программой, поэтому не повторяются.
   Мастерская three.js общая с 3D-сценами (scenes.js), холст у каждой партии свой и закрывается вместе с ней. */
(()=>{
"use strict";
const {h,btn,rnd,shuffle,add,fresh,FX}=PLAY,{PI,sin,cos,abs,min,max,sqrt,hypot,atan2,floor}=Math,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const ease=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2,cl=x=>min(1,max(0,x));
const wait=box=>{const p=h("p","p-msg","Собираю фигуры");box.append(p);return p};
const pips=(n,N)=>{const e=h("div","so-n");for(let i=0;i<N;i++)e.append(h("i",n[i]==null?"":n[i]?"ok":"bad"));return e};

/* ================= ПОВОРОТ В УМЕ ================= */
/* 24 поворота кубика как перестановки осей со знаками */
const ROT=(()=>{const o=[];for(const p of[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]])for(let s=0;s<8;s++){const g=[s&1?-1:1,s&2?-1:1,s&4?-1:1],par=[[0,1,2],[1,2,0],[2,0,1]].some(q=>q.join()===p.join())?1:-1;if(par*g[0]*g[1]*g[2]===1)o.push([p,g])}return o})();
const norm=B=>{const m=[0,1,2].map(k=>min(...B.map(b=>b[k])));return B.map(b=>b.map((v,k)=>v-m[k]).join("")).sort().join(" ")};
const canon=B=>ROT.map(([p,g])=>norm(B.map(b=>p.map((k,i)=>b[k]*g[i])))).sort()[0];
const mirror=B=>B.map(([x,y,z])=>[-x,y,z]);
const D6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],has=(B,c)=>B.some(b=>b[0]===c[0]&&b[1]===c[1]&&b[2]===c[2]);
const links=(B,c)=>D6.filter(d=>has(B,[c[0]+d[0],c[1]+d[1],c[2]+d[2]])).length;
/* фигура растёт змейкой из прямых отрезков: такую легче удержать в голове, чем случайный ком */
function snake(n){for(;;){const B=[[0,0,0]];let d=D6[rnd(6)],run=0;while(B.length<n){const c=B[B.length-1];if(run&&Math.random()<(n<6?.8:run>1?.7:.35)||run>2){const q=D6.filter(e=>e[0]*d[0]+e[1]*d[1]+e[2]*d[2]===0);d=q[rnd(4)];run=0}const e=[c[0]+d[0],c[1]+d[1],c[2]+d[2]];if(has(B,e)||links(B,e)>1)break;B.push(e);run++}
  if(B.length===n&&[0,1,2].every(k=>new Set(B.map(b=>b[k])).size>1))return B}}
/* соседка: один кубик переставлен */
function near(B){for(let i=0;i<60;i++){const k=Math.random()<.5?0:B.length-1,R=B.filter((_,j)=>j!==k),c=R[rnd(R.length)],d=D6[rnd(6)],e=[c[0]+d[0],c[1]+d[1],c[2]+d[2]];if(!has(B,e)&&links(R,e)===1)return[...R,e]}return snake(B.length)}
function genTurn(lv){const n=min(9,5+floor(lv/2)),B=snake(n),c=canon(B),chir=canon(mirror(B))!==c;if(lv>2&&!chir)return null;const O=[],S=new Set([c]),put=x=>{const k=canon(x);if(!S.has(k)){S.add(k);O.push(x)}};
  if(lv>2)put(mirror(B));if(lv>5)put(mirror(near(B)));for(let i=0;i<80&&O.length<3;i++)put(lv<2?snake(n):lv>4&&i%2?mirror(near(B)):near(B));if(O.length<3)return null;return{B,O:O.slice(0,3),c}}

add({id:"turn",t:"logic",n:"Поворот в уме",d:"Одна из четырёх фигур внизу та же самая, только повёрнутая. Найди её.",
 how:"Сверху фигура из кубиков. Внизу четыре похожих, и лишь одна из них та же самая, просто повёрнута. Остальные чуть другие или отражены в зеркале. Покрути её мысленно и нажми. После ответа верхняя фигура сама повернётся и покажет, почему так. Пять раундов, кубиков становится больше.",
 run(box,end,ctx){let R=null,raf=0,dead=0,busy=1,n=-1,G=null,t0=0;const res=[],N=5,ms=wait(box),w=h("div","so"),top=h("div","so-r"),o=h("div","so-o"),pw=h("div");
  D3.K.own().then(x=>{if(dead)return x.free();R=x;ms.remove();x.c.className="so-c";w.append(x.c,top,o);box.append(pw,w);init();next()}).catch(()=>{if(!dead)end(null)});
  let T,K,ob,mt;function init(){K=D3.K;T=K.T;mt=[K.mat("#f1ede4",{roughness:.34,clearcoat:.5}),K.mat("#ff9a3c",{roughness:.34,clearcoat:.5})];ob=new T.RoundedBoxGeometry(.97,.97,.97,3,.09)}
  const quat=()=>{const u=[Math.random(),Math.random()*2*PI,Math.random()*2*PI],a=sqrt(1-u[0]),b=sqrt(u[0]);return new T.Quaternion(a*sin(u[1]),a*cos(u[1]),b*sin(u[2]),b*cos(u[2]))};
  /* ракурс годится, если каждый кубик хоть немного виден и фигура не сложилась в линию */
  const view=(B,ok)=>{let best=null,bs=-1;for(let i=0;i<70;i++){const q=quat();if(ok&&!ok(q))continue;const f=new T.Vector3(0,0,1).applyQuaternion(q.clone().invert()),a=[abs(f.x),abs(f.y),abs(f.z)],m=[0,1,2].map(k=>B.reduce((s,b)=>s+b[k],0)/B.length);let s=min(...a)*2;for(const b of B){let v=0;for(const d of D6){if(d[0]*f.x+d[1]*f.y+d[2]*f.z<.12)continue;let hit=0;for(let t=.55;t<7&&!hit;t+=.2){const p=[0,1,2].map(k=>b[k]+d[k]*.45+f.getComponent(k)*t);if(B.some(c=>c!==b&&[0,1,2].every(k=>abs(c[k]-p[k])<.5)))hit=1}if(!hit)v++}if(!v)s-=1.2;else s+=.12*v}if(s>bs){bs=s;best=q}}return best};
  const scene=(B,q)=>{const s=new T.Scene(),g=new T.Group(),m=[0,1,2].map(k=>(min(...B.map(b=>b[k]))+max(...B.map(b=>b[k])))/2);s.environment=R.env;s.environmentIntensity=.42;K.lights(s,{k:2.9,p:[-3,5,5],sky:.7});const I=new T.InstancedMesh(ob,mt[0],B.length);let r=0;B.forEach((b,i)=>{K.put(I,i,b[0]-m[0],b[1]-m[1],b[2]-m[2]);r=max(r,hypot(b[0]-m[0],b[1]-m[1],b[2]-m[2])+.8)});g.add(I);g.quaternion.copy(q);s.add(g);const c=new T.PerspectiveCamera(24,1,.1,100);return{s,g,I,c,r,q,m,B}};
  const shot=(v,el)=>{const a=w.getBoundingClientRect(),b=el.getBoundingClientRect(),W=b.width,H=b.height;v.c.aspect=W/H;v.c.position.set(0,0,v.r/sin(12*PI/180)/min(1,W/H)*.98);v.c.updateProjectionMatrix();const y=a.height-(b.top-a.top)-H,x=b.left-a.left;R.r.setViewport(x,y,W,H);R.r.setScissor(x,y,W,H);R.r.render(v.s,v.c)};
  function next(){n++;if(n>=N){const k=res.filter(Boolean).length;return end(k===N?"Пять из пяти":k>2?"Хорошо крутишь":"Непросто, правда?",null,{win:k>2,p:k/N,text:`Верно ${k} из ${N}. Учёные заметили: чем больше угол, тем дольше человек думает, будто и правда вращает фигуру в голове.`})}
    const lv=min(10,ctx.lv+(n>3?1:0)),z=fresh("turn",()=>{for(let i=0;i<60;i++){const g=genTurn(lv);if(g)return g}return null},g=>g.c);const q0=view(z.B),ang=q=>2*Math.acos(min(1,abs(q.dot(q0)))),L=shuffle([{B:z.B,ok:1},...z.O.map(B=>({B}))]);
    G={ref:scene(z.B,q0),L:L.map(x=>({...x,v:scene(x.B,view(x.B,x.ok?q=>ang(q)>(lv<3?.7:1.1)&&(lv>2||ang(q)<2.2):0))}))};
    pw.replaceChildren(pips(res,N));o.replaceChildren(...G.L.map((x,i)=>{const b=btn("so-b","",()=>pick(i));b.setAttribute("aria-label","Фигура "+(i+1));x.el=b;return b}));top.textContent="";busy=0;t0=performance.now();G.t=0;if(!raf)raf=requestAnimationFrame(draw)}
  function pick(i){if(busy)return;busy=1;const x=G.L[i],g=G.L.find(y=>y.ok);res[n]=!!x.ok;pw.replaceChildren(pips(res,N));FX[x.ok?"ok":"bad"]();x.el.classList.add(x.ok?"ok":"bad");g.el.classList.add("ok");G.L.forEach(y=>y!==x&&y!==g&&y.el.classList.add("no"));g.v.I.material=G.ref.I.material=mt[1];G.go=performance.now();G.to=g.v.q;const my=G;setTimeout(()=>{if(dead||G!==my)return;const b=btn("act more so-g",n===N-1?"Итог":"Дальше",()=>{G.L.concat({v:G.ref}).forEach(y=>y.v.I.dispose());next()});top.append(b)},calm?300:1500)}
  function draw(now){raf=0;if(dead||!R)return;const W=w.clientWidth,H=w.clientHeight;if(W&&H){if(R.w!==W||R.h!==H){R.w=W;R.h=H;R.r.setSize(W,H,false)}R.r.setScissorTest(false);R.r.setViewport(0,0,W,H);R.r.clear();R.r.setScissorTest(true);R.r.autoClear=false;
      const t=(now-t0)/1000,sw=calm?0:sin(t*.9)*.16,Y=new T.Quaternion().setFromAxisAngle(new T.Vector3(.25,1,0).normalize(),sw),e=G.go?ease(cl((now-G.go)/(calm?1:1400))):0,a=calm?1:min(1,t/.45);
      G.ref.g.quaternion.copy(G.ref.q);if(e)G.ref.g.quaternion.slerp(G.to,e);G.ref.g.quaternion.premultiply(Y);G.ref.g.scale.setScalar(ease(a));shot(G.ref,top);
      G.L.forEach((x,i)=>{x.v.g.quaternion.copy(x.v.q).premultiply(Y);x.v.g.scale.setScalar(ease(cl(calm?1:(t-.08-i*.06)/.45))*(G.go&&!x.ok?1-.16*e:1));shot(x.v,x.el)})}
    raf=requestAnimationFrame(draw)}
  return()=>{dead=1;cancelAnimationFrame(raf);R?.free();R=null}}});

/* ================= СРЕЗ ================= */
/* тела: имя, радиусы верха и низа, высота, число граней */
const SOL=[["куб",.98,.98,1.386,4,1],["цилиндр",.8,.8,1.7,64,1],["конус",0,1,1.75,64,1],["четырёхгранная пирамида",0,1.1,1.6,4,2],["треугольная призма",.95,.95,1.7,3,2],["шестигранная призма",.9,.9,1.5,6,3],["тетраэдр",0,1.12,1.58,3,3],["усечённый конус",.55,1,1.5,64,3],["восьмигранная пирамида",0,1.05,1.7,8,5]];
const ring=(r,y,n)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI+(n===4?PI/4:0);return[r*sin(a),y,r*cos(a)]});
const edges=k=>{const[,a,b,H,n]=SOL[k],u=ring(a,H/2,n),d=ring(b,-H/2,n),E=[];for(let i=0;i<n;i++){const j=(i+1)%n;E.push([d[i],d[j]],[u[i],u[j]],[d[i],u[i]])}return E};
const base=v=>{const a=abs(v[1])>.9?[1,0,0]:[0,1,0],c=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],n=p=>{const l=hypot(...p);return p.map(x=>x/l)},x=n(c(a,v)),y=c(v,x);return[x,y]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/* сечение выпуклого тела: точки пересечения рёбер с плоскостью и их выпуклая оболочка */
function cut(k,v,d){const[X,Y]=base(v),P=[];for(const[a,b]of edges(k)){const s=dot(a,v)-d,t=dot(b,v)-d;if(s===t||s*t>0)continue;const f=s/(s-t),p=a.map((q,i)=>q+(b[i]-q)*f);P.push([dot(p,X),dot(p,Y)])}
  P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=L=>{const q=[];for(const p of L){while(q.length>1&&cr(q[q.length-2],q[q.length-1],p)<=1e-7)q.pop();q.push(p)}q.pop();return q};if(P.length<3)return[];const o=[...half(P),...half(P.slice().reverse())];return o.filter((p,i)=>hypot(p[0]-o[(i+1)%o.length][0],p[1]-o[(i+1)%o.length][1])>1e-4)}
/* форма без учёта размера, поворота и отражения: расстояния от центра по лучам */
function sig(P){let A=0,cx=0,cy=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length],c=p[0]*q[1]-q[0]*p[1];A+=c;cx+=(p[0]+q[0])*c;cy+=(p[1]+q[1])*c});cx/=3*A;cy/=3*A;const s=[];for(let i=0;i<36;i++){const a=i/36*2*PI,dx=cos(a),dy=sin(a);let r=0;P.forEach((p,j)=>{const q=P[(j+1)%P.length],ex=q[0]-p[0],ey=q[1]-p[1],D=dx*ey-dy*ex;if(abs(D)<1e-9)return;const t=((p[0]-cx)*ey-(p[1]-cy)*ex)/D,u=((p[0]-cx)*dy-(p[1]-cy)*dx)/D;if(t>0&&u>=-1e-6&&u<=1+1e-6)r=max(r,t)});s.push(r)}const k=sqrt(abs(A)/2);return{s:s.map(x=>x/k),A:abs(A)/2,c:[cx,cy]}}
const dist=(a,b)=>{let m=9;for(const g of[1,-1])for(let k=0;k<36;k++){let e=0;for(let i=0;i<36;i++)e+=(a[i]-b[((g*i+k)%36+36)%36])**2;m=min(m,sqrt(e/36))}return m};
/* короткие рёбра на глаз не различить, такие сечения не берём */
const clean=(k,P)=>{if(SOL[k][4]>8)return true;const L=P.map((p,i)=>hypot(p[0]-P[(i+1)%P.length][0],p[1]-P[(i+1)%P.length][1])),m=max(...L);return min(...L)>m*.17};
function plane(lv){const y=Math.random()*2*PI,t=lv<2?(Math.random()<.5?0:PI/2):Math.random()*PI/2*(lv<4?.75:1),v=[sin(t)*sin(y),cos(t),sin(t)*cos(y)];if(lv<2&&t){const q=rnd(4)*PI/2+(Math.random()<.4?PI/4:0);v[0]=sin(q);v[2]=cos(q);v[1]=0}return[v,(Math.random()-.5)*(lv<3?.5:1)]}
function one(lv,k){for(let i=0;i<60;i++){const[v,d]=plane(lv),P=cut(k,v,d);if(P.length<3||!clean(k,P))continue;const s=sig(P);if(s.A<.35||s.s.some(x=>!x||x>2.6))continue;return{k,v,d,P,s}}return null}
function genSlice(lv){const ok=SOL.map((_,i)=>i).filter(i=>SOL[i][5]<=lv+1),k=ok[rnd(ok.length)],a=one(lv,k);if(!a)return null;const th=lv<3?.1:lv<6?.09:.07,O=[a];for(let i=0;i<220&&O.length<4;i++){const b=one(max(2,lv),i<120?k:ok[rnd(ok.length)]);if(b&&O.every(x=>dist(x.s.s,b.s.s)>th))O.push(b)}
  if(O.length<4){for(const n of[64,4,3,6]){if(O.length>3)break;const P=ring(1,0,n).map(p=>[p[0],p[2]]),s=sig(P);if(O.every(x=>dist(x.s.s,s.s)>th))O.push({P,s})}}return O.length===4?{a,O}:null}
const draw2=b=>{const [cx,cy]=b.s.c,a=Math.random()*2*PI,Q=b.P.map(([x,y])=>[(x-cx)*cos(a)-(y-cy)*sin(a),(x-cx)*sin(a)+(y-cy)*cos(a)]),X=Q.map(p=>p[0]),Y=Q.map(p=>p[1]),x0=min(...X),y0=min(...Y),W=max(...X)-x0,H=max(...Y)-y0,s=max(W,H)*1.34;return`<svg viewBox="${x0-(s-W)/2} ${y0-(s-H)/2} ${s} ${s}" aria-hidden="true"><path d="M${Q.map(p=>p.map(n=>n.toFixed(3)).join(" ")).join("L")}z"/></svg>`};

add({id:"slice",t:"logic",n:"Срез",d:"Фигуру разрезали наискосок. Какой формы получится срез?",
 how:"Плоскость проходит сквозь фигуру. Представь, что её разрезали и половинки раздвинули: какой контур ты увидишь на срезе? Фигуру можно крутить пальцем. Размер и поворот контура не важны, важна форма. После ответа фигура разрежется сама.",
 run(box,end,ctx){let R=null,raf=0,dead=0,busy=1,n=-1,G=null;const res=[],N=5,ms=wait(box),w=h("div","so sl"),top=h("div","so-r"),o=h("div","so-o"),pw=h("div");let yaw=.6,pit=.35,vy=0,dr=null,go=0;
  D3.K.own().then(x=>{if(dead)return x.free();R=x;ms.remove();x.c.className="so-c";w.append(x.c,top,o);box.append(pw,w);next()}).catch(()=>{if(!dead)end(null)});
  top.onpointerdown=e=>{dr=[e.clientX,e.clientY];top.setPointerCapture(e.pointerId)};top.onpointermove=e=>{if(!dr)return;const dx=e.clientX-dr[0],dy=e.clientY-dr[1];dr=[e.clientX,e.clientY];yaw-=dx*.011;vy=-dx*.011;pit=min(1.35,max(-1.35,pit+dy*.009))};top.onpointerup=top.onpointercancel=()=>dr=null;
  function build(a){const K=D3.K,T=K.T,s=new T.Scene();s.environment=R.env;s.environmentIntensity=.42;const li=K.lights(s,{k:2.7,p:[-3,5,5],sky:.8}),[,ra,rb,H,m]=SOL[a.k],g=new T.CylinderGeometry(ra,rb,H,m,1),V=new T.Vector3(...a.v),hv=[1,-1].map(q=>{const G=new T.Group(),pl=new T.Plane(V.clone().multiplyScalar(q),-a.d*q),mm=K.mat("#efe9dd",{roughness:.4,clearcoat:.4,flatShading:m<9,side:2,clippingPlanes:[pl]});const o=new T.Mesh(g,mm);if(m===4)o.rotation.y=0;G.add(o);s.add(G);return{G,pl,q,mm}});
    const[X,Y]=base(a.v),x=new T.Vector3(...X),y=new T.Vector3(...Y),M=new T.Matrix4().makeBasis(x,y,V),sh=new T.Shape();a.P.forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));const cg=new T.ExtrudeGeometry(sh,{depth:.002,bevelEnabled:false}),cm=new T.MeshStandardMaterial({color:"#ff4f3a",roughness:.55,side:2});hv.forEach(q=>{const c=new T.Mesh(cg,cm);c.applyMatrix4(M);c.position.copy(V).multiplyScalar(a.d+q.q*.0015);q.cap=c;c.visible=false;q.G.add(c)});
    const qd=new T.Mesh(new T.PlaneGeometry(3.1,3.1),new T.MeshBasicMaterial({color:"#ff4f3a",transparent:true,opacity:.3,side:2,depthWrite:false}));qd.applyMatrix4(M);qd.position.copy(V).multiplyScalar(a.d);s.add(qd);return{s,hv,V,qd,li,c:new T.PerspectiveCamera(26,1,.1,60),off(){g.dispose();cg.dispose()}}}
  function next(){n++;if(n>=N){const k=res.filter(Boolean).length;return end(k===N?"Глаз как скальпель":k>2?"Видишь насквозь":"Сечения коварны",null,{win:k>2,p:k/N,text:`Верно ${k} из ${N}. Так врач читает снимки томографа: по плоским срезам восстанавливает объём.`})}
    const lv=min(9,ctx.lv+(n>3?1:0)),z=fresh("slice",()=>{for(let i=0;i<40;i++){const g=genSlice(lv);if(g)return g}return null},g=>g.a.k+g.a.v.concat(g.a.d).map(x=>x.toFixed(1)).join());G?.off();G=build(z.a);go=0;
    /* показываем плоскость под углом, чтобы было видно и её наклон, и саму фигуру */
    yaw=atan2(z.a.v[0],z.a.v[2])+(Math.random()<.5?-1:1)*.95;pit=.42;vy=0;pw.replaceChildren(pips(res,N));top.replaceChildren(h("p","so-t",`${SOL[z.a.k][0][0].toUpperCase()+SOL[z.a.k][0].slice(1)}. Какой будет срез?`));
    const L=shuffle(z.O);o.replaceChildren(...L.map(x=>{const b=btn("so-b","",()=>{if(busy)return;busy=1;const ok=x===z.a;res[n]=ok;pw.replaceChildren(pips(res,N));FX[ok?"ok":"bad"]();b.classList.add(ok?"ok":"bad");L.forEach((y,i)=>{const e=o.children[i];if(y===z.a)e.classList.add("ok");else if(e!==b)e.classList.add("no")});go=performance.now();G.hv.forEach(q=>q.cap.visible=true);const my=G;setTimeout(()=>{if(!dead&&G===my)top.append(btn("act more so-g",n===N-1?"Итог":"Дальше",next))},calm?300:1300)});b.innerHTML=draw2(x);b.setAttribute("aria-label","Контур "+(L.indexOf(x)+1));return b}));busy=0;if(!raf)raf=requestAnimationFrame(draw)}
  let last=0;function draw(now){raf=0;if(dead||!R)return;const dt=min(.05,(now-last)/1000);last=now;const W=top.clientWidth,H=top.clientHeight;if(W&&H){if(R.w!==W||R.h!==H){R.w=W;R.h=H;R.r.setSize(W,H,false)}if(!dr){yaw+=vy;vy*=.93;if(!calm&&!go)yaw+=sin(now/1400)*dt*.12}
      const e=go?ease(cl((now-go)/(calm?1:1100))):0,c=G.c;G.hv.forEach(q=>{const k=q.q*e*.55;q.G.position.copy(G.V).multiplyScalar(k);q.pl.constant=-(G.d0??=-G.hv[0].pl.constant)*q.q-e*.55});/* ближняя половина становится прозрачной и не закрывает срез */if(e){const m=G.hv[0].mm;m.transparent=true;m.depthWrite=false;m.opacity=1-.84*e;G.hv[0].cap.visible=e<.5}G.qd.material.opacity=.3*(1-e);G.qd.visible=e<1;
      /* после разреза камера заглядывает на срез */const v=G.V,ty=atan2(v.x,v.z),r=7.4/min(1,W/H*1.05);let Yw=yaw,Pt=pit;if(go&&!dr&&!G.turned){const d=((ty+.62-yaw+PI)%(2*PI)+2*PI)%(2*PI)-PI;yaw+=d*min(1,dt*2.6);pit+=(.5-pit)*min(1,dt*2.6)}c.aspect=W/H;c.position.set(sin(Yw)*cos(Pt)*r,sin(Pt)*r,cos(Yw)*cos(Pt)*r);c.lookAt(0,-.12,0);c.updateProjectionMatrix();G.li.position.set(sin(Yw-.7)*5,5,cos(Yw-.7)*5);R.r.render(G.s,c)}
    raf=requestAnimationFrame(draw)}
  return()=>{dead=1;cancelAnimationFrame(raf);G?.off();R?.free();R=null}}});
PLAY.test=Object.assign(PLAY.test||{},{genTurn,one,cut,SOL,genSlice,canon,mirror,dist});
})();
