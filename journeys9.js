/* Рисунок из кругов: любую замкнутую линию можно сложить из вращающихся кругов (ряд Фурье). Рисует человек, считает программа. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,many,cam,onPlane,calm,FX}=K,{PI,sin,cos,abs,min,max,floor,hypot,atan2,exp}=Math,TAU=PI*2,N=256,CN=[60,3,8,20];
/* кошка по точкам, сглаженная */
const CAT=[[-.62,1.02],[-.38,.72],[0,.8],[.38,.72],[.62,1.02],[.7,.45],[.62,.02],[.36,-.2],[.62,-.62],[.7,-1.02],[1.02,-1],[1.22,-.62],[1.1,-.18],[1.26,-.14],[1.42,-.66],[1.12,-1.2],[.4,-1.24],[-.4,-1.24],[-.74,-1.1],[-.62,-.6],[-.4,-.2],[-.66,.05],[-.72,.45]].map(([x,y])=>[x-.16,y+.06]);
const smooth=P=>{const o=[],n=P.length;for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<14;k++){const t=k/14,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)])}}return o};
/* равные шаги вдоль замкнутой линии */
const even=P=>{const n=P.length,L=[0];for(let i=0;i<n;i++)L.push(L[i]+hypot(P[(i+1)%n][0]-P[i][0],P[(i+1)%n][1]-P[i][1]));const o=[];let j=0;for(let i=0;i<N;i++){const d=i/N*L[n];while(j<n-1&&L[j+1]<d)j++;const f=(d-L[j])/max(1e-6,L[j+1]-L[j]),a=P[j],b=P[(j+1)%n];o.push([mix(a[0],b[0],f),mix(a[1],b[1],f)])}return o};
/* разложение на круги: частота, радиус, начальный угол */
const dft=P=>{const o=[];for(let k=-N/2;k<N/2;k++){let x=0,y=0;for(let i=0;i<N;i++){const a=-TAU*k*i/N,c=cos(a),s=sin(a);x+=P[i][0]*c-P[i][1]*s;y+=P[i][0]*s+P[i][1]*c}o.push({k,r:hypot(x,y)/N,a:atan2(y,x)})}const z=o.find(q=>q.k===0);return[z,...o.filter(q=>q.k).sort((a,b)=>b.r-a.r)]};

const RUN={
fourier(say){const T=K.T,s=new T.Scene(),c=cam(28,0,0,10,0,0,0);lights(s,{p:[-3,5,7],k:2.4,sky:.8});const MX=60,G=new T.Group();s.add(G);
  const ring=many(new T.TorusGeometry(1,.012,6,52),new T.MeshBasicMaterial({color:"#8fa6ff",transparent:true,opacity:.42,depthWrite:false}),MX,G),arm=many(new T.BoxGeometry(1,1,1),mat("#f3f0ff",{roughness:.3}),MX,G),knob=many(new T.SphereGeometry(1,16,12),mat("#ff7a4d",{roughness:.3,clearcoat:.6}),MX,G),pen=new T.Mesh(new T.SphereGeometry(.05,20,16),new T.MeshBasicMaterial({color:new T.Color(4,2.4,.8)}));G.add(pen);
  const TR=720,u={z:{value:1}},g=new T.BufferGeometry(),P=new T.Float32BufferAttribute(new Float32Array(TR*3),3),Q=new T.Float32BufferAttribute(new Float32Array(TR*4),4);g.setAttribute("position",P);g.setAttribute("q",Q);const tr=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:"attribute vec4 q;uniform float z;varying vec4 C;void main(){C=q;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.,z*.052/-p.z);gl_Position=projectionMatrix*p;}",fragmentShader:"varying vec4 C;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.||C.a<.01)discard;gl_FragColor=vec4(C.rgb,C.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"}));tr.frustumCulled=false;G.add(tr);
  let F=[],n=MX,m=0,ph=0,cur=[],raw=null,lx=0,drawn=0,turn=0;const M=new T.Matrix4(),q=new T.Quaternion(),X=new T.Vector3(0,0,1),V=new T.Vector3(),S=new T.Vector3();
  const curve=()=>{cur=[];const L=min(n,F.length-1);for(let j=0;j<TR;j++){let x=F[0].r*cos(F[0].a),y=F[0].r*sin(F[0].a);for(let i=1;i<=L;i++){const a=F[i].a+TAU*F[i].k*j/TR;x+=F[i].r*cos(a);y+=F[i].r*sin(a)}cur.push([x,y])}};
  const load=A=>{F=dft(even(A));curve();ph=0;lx=0};load(smooth(CAT));ph=.6;
  return{s,c,hw:1.75,hh:1.75,glow:.5,env:.4,size(w,h){u.z.value=h/Math.tan(28*PI/360)*.5},
    tick(dt,t){turn+=((raw?0:calm?.12:.3+sin(t*.35)*.22)-turn)*(1-exp(-dt*4));G.rotation.set(-turn*.7,turn,0);
      if(raw){ring.visible=arm.visible=knob.visible=pen.visible=false;const L=raw.length;for(let j=0;j<TR;j++){const f=j/TR*(L-1),i=floor(f),a=raw[i],b=raw[min(L-1,i+1)];if(L>1){P.setXYZ(j,mix(a[0],b[0],f-i),mix(a[1],b[1],f-i),0);Q.setXYZW(j,1.6,1.1,.4,1)}else Q.setXYZW(j,0,0,0,0)}P.needsUpdate=Q.needsUpdate=true;return}
      ring.visible=arm.visible=knob.visible=pen.visible=true;ph+=dt/(calm?14:9);const h=ph%1,L=min(n,F.length-1);let x=F[0].r*cos(F[0].a),y=F[0].r*sin(F[0].a);
      /* каждый следующий круг стоит чуть выше предыдущего */
      for(let i=0;i<MX;i++){if(i>=L){M.makeScale(1e-5,1e-5,1e-5);ring.setMatrixAt(i,M);arm.setMatrixAt(i,M);knob.setMatrixAt(i,M);continue}const f=F[i+1],a=f.a+TAU*f.k*h,z=.62*(1-exp(-i*.16)),nx=x+f.r*cos(a),ny=y+f.r*sin(a),w=max(.006,.026*exp(-i*.12));M.makeScale(f.r,f.r,1).setPosition(x,y,z);ring.setMatrixAt(i,M);M.compose(V.set((x+nx)/2,(y+ny)/2,z),q.setFromAxisAngle(X,a),S.set(f.r,w,w));arm.setMatrixAt(i,M);M.makeScale(w*1.5,w*1.5,w*1.5).setPosition(x,y,z);knob.setMatrixAt(i,M);x=nx;y=ny}
      for(const o of[ring,arm,knob])o.instanceMatrix.needsUpdate=true;const Z=.62*(1-exp(-L*.16));pen.position.set(x,y,Z);for(let j=0;j<TR;j++){let d=h-j/TR;const seen=ph>=1||d>=0||(!drawn&&ph<1);if(d<0)d+=1;const k=seen?max(.28,1-d*1.3):0;P.setXYZ(j,cur[j][0],cur[j][1],Z);Q.setXYZW(j,1.7*k,.95*k+.1*(1-k),.35*k+.5*(1-k),seen?k:0)}P.needsUpdate=Q.needsUpdate=true},
    move(e){const p=onPlane(e,c,[0,0,1],0);if(!p)return;if(!raw){raw=[];G.rotation.set(0,0,0);turn=0;say("Рисуй, не отрывая палец. Линия замкнётся сама")}const a=raw[raw.length-1];if(!a||hypot(p.x-a[0],p.y-a[1])>.012)raw.push([cl(p.x,-1.6,1.6),cl(p.y,-1.9,1.9)])},
    up(no){if(!raw)return;const r=raw;raw=null;let l=0;for(let i=1;i<r.length;i++)l+=hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);if(no||l<.9||r.length<8){if(!no)say("Слишком коротко. Нарисуй фигуру побольше");return}drawn=1;m=0;n=CN[0];load(r);FX().ok();say("Твой рисунок повторяют 60 кругов. Нажми, чтобы оставить только три")},
    tap(){m=(m+1)%CN.length;n=CN[m];curve();ph=max(ph,1);FX().tap?.();say(n===60?"60 кругов: видно почти каждую мелочь":n===3?"Всего три самых больших круга: осталась только общая форма":n===8?"Восемь кругов: рисунок уже узнаётся":"Двадцать кругов: появляются острые места")}}}
};

D3.add([
["fourier","Математика","#0d0b1c;#f1eeff;#ff9a4d","Круги нарисуют что угодно","Нарисуй пальцем любую фигуру","Любую замкнутую линию можно сложить из кругов, которые крутятся с разной скоростью: это придумал Жозеф Фурье в начале XIX века. Большие круги задают общую форму, маленькие добавляют мелочи. На той же идее держится сжатие картинок JPEG и музыки MP3: самые мелкие составляющие просто выбрасывают.","math code tech music phys art"]
],RUN);
D3.order("hole engine fourier deep wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
