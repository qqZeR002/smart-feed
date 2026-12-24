/* Радуга: луч внутри капли считается по закону Снеллиуса, дуга в небе стоит под настоящими углами. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,many,cam,rod,calm,FX,nf}=K,{PI,sin,cos,asin,abs,min,max,round,exp,hypot,sqrt}=Math,DEG=180/PI;
const COL=["#ff2a1f","#ff8a1a","#ffe21f","#2fe05a","#22c8ff","#3f6bff","#a04bff"],R0=1.12;
/* путь луча: вошёл, отразился от задней стенки, вышел. b это высота входа в долях радиуса */
const path=(b,n)=>{const i=asin(b),r=asin(b/n),a0=PI-i,p0=[cos(a0)*R0,sin(a0)*R0];/* на каждой хорде точка на окружности сдвигается на 180 минус 2r */const a1=a0-(PI-2*r),a2=a1-(PI-2*r),p1=[cos(a1)*R0,sin(a1)*R0],p2=[cos(a2)*R0,sin(a2)*R0],D=4*r-2*i;/* угол между лучом Солнца и лучом в глаз */return{p0,p1,p2,D,dir:[-cos(D),-sin(D)]}};

const RUN={
rain(say){const T=K.T,s=new T.Scene(),c=cam(30,0,0,10,0,0,0);lights(s,{p:[-4,4,6],k:1.6,sky:.5});const G=new T.Group();s.add(G);
  const glass=new T.Mesh(new T.SphereGeometry(R0,72,48),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"varying vec3 N,E;void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;E=-p.xyz;gl_Position=projectionMatrix*p;}",fragmentShader:"varying vec3 N,E;void main(){vec3 n=normalize(N),v=normalize(E);float f=pow(1.-max(dot(n,v),0.),2.6),s=pow(max(dot(reflect(-v,n),normalize(vec3(-.5,.7,.6))),0.),60.);gl_FragColor=vec4(mix(vec3(.25,.5,.75),vec3(.75,.92,1.),f)+s*1.6,.1+f*.62+s);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"}));G.add(glass);
  const beam=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:2,vertexShader:"varying vec3 C;void main(){C=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 C;void main(){float A=min(1.,max(C.r,max(C.g,C.b)));if(A<.004)discard;gl_FragColor=vec4(C/A,A);}"}),BG=34,ln=many(new T.CylinderGeometry(1,1,1,8,1,true),beam(),7*4+BG*4,G),C=new T.Color();
  /* небо: угол от точки против Солнца решает, какого цвета капля */
  const u={h:{value:.35},a:{value:0},r:{value:1}},sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,vertexShader:"varying vec2 P;void main(){P=position.xy;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`varying vec2 P;uniform float h,a,r;
vec3 hue(float t){return clamp(vec3(smoothstep(.62,.3,t)+smoothstep(.8,1.,t)*.55,smoothstep(.06,.36,t)*smoothstep(.82,.5,t),smoothstep(.45,.74,t)),0.,1.);}
float hill(float x){return .8*sin(x*.05+1.)+.5*sin(x*.13);}
void main(){vec2 q=vec2(P.x*r,P.y-.2)*88.;float y=q.y+13.,H=h*57.29578;float d=length(vec2(q.x,y+H));vec3 top=mix(vec3(.13,.17,.27),vec3(.2,.32,.5),smoothstep(5.,45.,H)),low=mix(vec3(.72,.46,.36),vec3(.46,.6,.7),smoothstep(3.,28.,H));vec3 k=mix(low,top,smoothstep(0.,58.,y));
float in1=smoothstep(42.6,39.,d)*.13;float t=(42.4-d)/1.9;float w=smoothstep(-.15,.12,t)*smoothstep(1.25,.85,t);float t2=(d-50.4)/3.2;float w2=smoothstep(-.1,.15,t2)*smoothstep(1.2,.85,t2);
float dark=smoothstep(42.3,43.4,d)*smoothstep(51.,49.6,d);k*=1.-dark*.2;k+=in1*vec3(.8,.85,.9);float up=smoothstep(-.5,3.,y);k=mix(k,hue(clamp(t,0.,1.))*1.15+k*.22,w*.78*up);k=mix(k,hue(clamp(t2,0.,1.))+k*.4,w2*.26*up);
float g=y-hill(q.x);vec3 gr=mix(vec3(.17,.26,.15),vec3(.05,.1,.07),smoothstep(-1.,-34.,g))*(.65+H*.012);k=mix(gr,k,smoothstep(-.25,.25,g));
/* тень человека всегда смотрит в центр дуги */float fy=-30.,hy=-H;if(hy<-1.&&hy>fy){float v=(y-fy)/(hy-fy);float wd=mix(1.4,.5,v)*(v>.86?1.35:1.);if(v>0.&&v<1.02)k*=1.-.5*smoothstep(wd,wd*.6,abs(q.x));}
/* человек со спины */vec2 m=vec2(q.x,y+30.)*1.5;float bd=min(length(vec2(m.x,m.y-11.6))-1.75,max(abs(m.x)-(1.9-abs(m.y-5.)*.09),abs(m.y-4.6)-5.));k=mix(vec3(.03,.035,.05),k,smoothstep(-.2,.2,bd));
gl_FragColor=vec4(k,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sky.frustumCulled=false;sky.renderOrder=9;s.add(sky);
  let b=.86,goal=.86,mode=0,own=0,time=0,A=0;const N=k=>1.331+(1.344-1.331)*k*3.2/6;
  const draw=()=>{let q=0;const seg=(p,r,w,col,k)=>{rod(ln,q,[p[0],p[1],0],[r[0],r[1],0],w);ln.setColorAt(q++,C.set(col).multiplyScalar(k))};
    /* бледный веер всех входов: у края лучи сгущаются */for(let i=0;i<BG;i++){const v=.03+.96*i/(BG-1),o=path(v,1.333),e=[o.p2[0]+o.dir[0]*4.6,o.p2[1]+o.dir[1]*4.6];seg([-4.4,o.p0[1]],o.p0,.0035,"#cfe4ff",.13);seg(o.p0,o.p1,.003,"#cfe4ff",.09);seg(o.p1,o.p2,.003,"#cfe4ff",.09);seg(o.p2,e,.004,"#cfe4ff",.2)}
    for(let i=0;i<7;i++){const o=path(b,N(i)),e=[o.p2[0]+o.dir[0]*4.4,o.p2[1]+o.dir[1]*4.4];seg([-4.4,o.p0[1]],o.p0,.02,"#ffffff",i?0:1.7);seg(o.p0,o.p1,.011,COL[i],.8);seg(o.p1,o.p2,.011,COL[i],.8);seg(o.p2,e,.017,COL[i],1.5)}ln.instanceMatrix.needsUpdate=true;ln.instanceColor.needsUpdate=true};
  const ang=(v=b)=>path(v,1.333).D*DEG,cap=()=>{const d=ang(goal);return abs(goal-.86)<.05?`Луч вышел под углом ${nf(d,0)}°. Рядом выходит больше всего света, поэтому радуга стоит именно здесь`:`Луч выходит под углом ${nf(d,0)}°. Веди вверх и вниз: дальше 42° ему не уйти`};
  const sun=()=>{const H=round(u.h.value*DEG);return H>=42?`Солнце на ${H}°: радуга ушла под горизонт. Вот почему её не бывает летом в полдень`:H<9?`Солнце у горизонта: радуга почти полукругом`:`Солнце на ${H}°: над землёй видна верхушка дуги высотой ${42-H}°`};
  return{s,c,hw:1.9,hh:2.1,glow:.55,env:.2,size(w,h){u.r.value=w/h},labels:[{v:o=>o.set(-1.5,b*R0+.16,0),t:"Луч Солнца",mid:1,left:0,on:()=>(1-A)*.9},{v:o=>o.set(0,-1.52,0),t:"",live:()=>`Угол к лучу<b class="big">${nf(ang(),0)}°</b>`,mid:1,left:0,on:()=>1-A},{v:o=>o.set(0,2.05,0),t:"",live:()=>`Высота Солнца<b class="big">${round(u.h.value*DEG)}°</b>`,mid:1,left:0,on:()=>A}],
    tick(dt,t){time+=dt;A+=((mode?1:0)-A)*(1-exp(-dt*5));if(abs(A-mode)<.004)A=mode;u.a.value=A;sky.visible=A>0;G.visible=A<1;
      if(!own&&!calm&&!mode)goal=.62+.34*sin(time*.6+.8);b+=(goal-b)*(1-exp(-dt*9));if(G.visible){draw();G.rotation.y=calm?.25:.22+sin(t*.35)*.2;G.rotation.x=.06}},
    move(e){own=1;if(mode){const o=round(u.h.value*DEG);u.h.value=cl(u.h.value+(e.dy+e.dx*.5)*-.9,.02,.96);const n=round(u.h.value*DEG);if(n!==o){if(n%3===0)FX().tap?.();say(sun())}}else{const o=round(b*24);goal=cl(goal-e.dy*1.3+e.dx*.4,.02,.985);if(round(goal*24)!==o)say(cap())}},up(){},
    tap(){own=1;mode=mode?0:1;FX().slide?.();say(mode?`А так это видно с земли. ${sun()}`:"Снова одна капля. "+cap())}}}
};
D3.add([
["rain","Физика","#0c1626;#eef6ff;#ffcf5c","Почему радуга стоит дугой","Веди вверх и вниз, потом нажми: увидишь небо","Луч входит в каплю, отражается от задней стенки и выходит назад. Каждый цвет преломляется чуть по-своему, и чаще всего свет выходит под углом 42 градуса. Капли, которые видны под этим углом, лежат на круге вокруг тени твоей головы, поэтому радуга круглая, а земля закрывает низ. У каждого человека радуга своя. Веер цветов внутри капли нарисован шире настоящего, углы в небе настоящие.","phys space science nature climate geo math photo"]
],RUN);
D3.order("hole net flock engine rain snow jam fourier deep heart wing atoms fill sand eye orbits xray year people cradle light weeks gold gears speed life dna sizes pend core moon water mobius earth tess".split(" "));
})();
