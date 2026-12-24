/* Аэродинамическая труба. Поток вокруг крыла считается точно: профиль Жуковского и условие, что с острой задней кромки воздух сходит плавно.
   Срыв потока показан упрощённо: подъёмная сила падает, а за крылом сходят вихри. */
(function(){
"use strict";
const K=D3.K,{cl,mix,sm,mat,lights,shade,cam,calm,FX,nf}=K,{PI,sin,cos,abs,min,max,floor,round,sqrt,hypot,exp,random,atan2,asin}=Math,TAU=PI*2;
const DOT="varying vec4 C;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;gl_FragColor=vec4(C.rgb,C.a*(1.-d*.6));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}";

const RUN={
wing(say){const T=K.T,s=new T.Scene(),c=cam(28,-2.6,1.5,9,.1,0,0);lights(s,{p:[-3,6,6],k:3,sky:.75});
  const U=1.55,SC=.82,EX=.11,HH=.13,COLS=58,ROWS=84,N=COLS*ROWS,X0=-3.7,X1=3.9,Y=2.35;
  /* профиль: окружность переходит в крыло */
  const foil=h=>{const mx=-EX,R=hypot(1-mx,h),a=[];for(let i=0;i<160;i++){const t=-asin(h/R)+i/160*TAU,x=mx+R*cos(t),y=h+R*sin(t),d=x*x+y*y;a.push([(x+x/d)*SC,(y-y/d)*SC])}return a};
  const sh=new T.Shape();foil(HH).forEach((p,i)=>sh[i?"lineTo":"moveTo"](p[0],p[1]));const DP=2.2,W=shade(new T.Mesh(new T.ExtrudeGeometry(sh,{depth:DP,bevelEnabled:false,curveSegments:4}),[mat("#ff6a3d",{roughness:.35}),mat("#e9edf4",{roughness:.28,metalness:.35,clearcoat:.6})]));W.position.z=-DP/2;const roll=new T.Group(),tilt=new T.Group();roll.add(W);roll.position.z=-DP/2-.02;tilt.add(roll);s.add(tilt);
  /* стрелка подъёмной силы */
  const ar=new T.Group(),am=new T.MeshBasicMaterial({color:new T.Color(1.7,1.25,.3)}),stem=new T.Mesh(new T.CylinderGeometry(.035,.035,1,16),am),tip=new T.Mesh(new T.CylinderGeometry(0,.11,.24,24),am);ar.add(stem,tip);ar.position.set(-.35,.1,.06);s.add(ar);
  const P=new Float32Array(N*3),Q=new Float32Array(N*4),g=new T.BufferGeometry(),ap=new T.Float32BufferAttribute(P,3),aq=new T.Float32BufferAttribute(Q,4);g.setAttribute("position",ap);g.setAttribute("q",aq);const u={z:{value:1}},pt=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:"attribute vec4 q;uniform float z;varying vec4 C;void main(){C=q;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.,z*(q.a>.7?.05:.04)/-p.z);gl_Position=projectionMatrix*p;}",fragmentShader:DOT}));pt.frustumCulled=false;s.add(pt);const px=ap.array,qq=aq.array,ST=(X1-X0)/COLS;
  const age=new Float32Array(COLS),row=j=>{const f=(j+.5)/ROWS*2-1;return Y*(.55*f+.45*f*f*f)};for(let i=0;i<COLS;i++){age[i]=i*ST;for(let j=0;j<ROWS;j++){const k=(i*ROWS+j)*3;px[k]=X0+i*ST;px[k+1]=row(j);px[k+2]=.03}}
  let A=6,to=6,fl=0,fg=0,stall=0,tm=0,sd=0,n0=0,used=0,wide=0;const V=[];
  const lift=(a,k)=>{const l=.1*a+.35*k,m=1.55;return stall>0?mix(min(l,m),.85*Math.sign(l||1)*min(1,abs(l)),stall):l},kg=(a=A,k=cos(fl*PI))=>round(.5*1.225*69.4**2*lift(a,k)/9.81/10)*10;
  /* скорость воздуха в точке: сначала из картинки в плоскость круга, потом обратно */
  const o=[0,0];let ca=1,sa=0,h=HH,R2=1,Gm=0,Rr=1;const prep=()=>{const a=A*PI/180;ca=cos(a);sa=sin(a);h=HH*cos(fl*PI);Rr=hypot(1+EX,h);R2=Rr*Rr;Gm=2*Rr*sin(a+asin(h/Rr))*mix(1,.5,stall)};
  const vel=(x,y)=>{x/=SC;y/=SC;const zx=x*ca-y*sa,zy=x*sa+y*ca;/* корень из z*z-4 */const a=zx*zx-zy*zy-4,b=2*zx*zy,r=hypot(a,b);let p=sqrt(max(0,(r+a)/2)),q=sqrt(max(0,(r-a)/2));if(b<0)q=-q;if(p*zx+q*zy<0){p=-p;q=-q}const X=(zx+p)/2,Yy=(zy+q)/2,mx=X+EX,my=Yy-h,d=mx*mx+my*my;if(d<R2*.985)return 0;
    /* dw/dζ */const ix=(mx*mx-my*my)/(d*d),iy=-2*mx*my/(d*d);let wx=ca-R2*(ca*ix-sa*iy),wy=-sa-R2*(ca*iy+sa*ix);wx+=Gm*my/d;wy+=Gm*mx/d;
    /* делим на dz/dζ = 1-1/ζ² */const e=X*X+Yy*Yy,jx=1-(X*X-Yy*Yy)/(e*e),jy=2*X*Yy/(e*e),jj=max(.02,jx*jx+jy*jy),ux=(wx*jx+wy*jy)/jj,uy=-(wy*jx-wx*jy)/jj;
    o[0]=cl(ux*ca+uy*sa,-3,3);o[1]=cl(-ux*sa+uy*ca,-3,3);return 1};
  const C=[[.05,.32,1],[.36,.5,.74],[1.25,.42,.04]],tell=()=>{const i=fg>.5,w=kg(to,i?-1:1);say(to>15.5?`Угол ${round(to)}°: срыв. Воздух оторвался от крыла, и подъёмная сила упала`:w<=0?`Угол ${round(to)}°: крыло больше не держит самолёт`:`Угол ${round(to)}°. Метр крыла держит около ${nf(w,0)} кг на 250 км/ч${i?", хотя крыло вверх ногами":""}`)};
  return{s,c,hw:2.25,hh:2.2,glow:.35,size(w,H){u.z.value=H/Math.tan(28*PI/360)*.5},labels:[{v:v=>v.set(-.35,max(.55,.3+lift(A,cos(fl*PI))*.95+.34),.06),t:"",live:()=>`Метр крыла держит<b>${nf(max(0,kg()),0)} кг</b>`,mid:1,up:1,left:0,on:()=>1}],
    tick(dt,t){tm+=dt;/* пока никто не трогает, угол сам медленно ходит */if(!used&&!calm)to=6+sin(tm*.55)*5;A+=(to-A)*(1-exp(-dt*7));fl+=(fg-fl)*(1-exp(-dt*3.2));stall+=((A>15.5?1:0)-stall)*(1-exp(-dt*3));prep();tilt.rotation.z=-A*PI/180;roll.rotation.x=fl*PI;
      const L=lift(A,cos(fl*PI))*.95;ar.scale.y=1;stem.scale.y=max(.01,abs(L));stem.position.y=L/2;tip.position.y=L+Math.sign(L)*.1;tip.rotation.x=L<0?PI:0;tip.scale.setScalar(cl(abs(L)*4));
      /* вихри срыва */if(stall>.15){sd-=dt;if(sd<0){sd=.34;n0++;const a=A*PI/180,e=n0%2;V.push(e?{x:1.6*cos(a),y:-1.6*sin(a),g:1}:{x:-.7,y:.55*sin(a)+.38,g:-1})}}for(const v of V){v.x+=U*.55*dt;v.y+=.03*dt}while(V.length&&(V[0].x>X1+1||V.length>14))V.shift();
      const du=U*dt;for(let i=0;i<COLS;i++){age[i]+=du;let born=0;if(age[i]>=X1-X0){age[i]-=X1-X0;born=1}const f=cl(age[i]*1.6)*cl((X1-X0-age[i])*1.6),hi=i%7===0;for(let j=0;j<ROWS;j++){const n=i*ROWS+j,k=n*3,m=n*4;if(born){px[k]=X0+age[i];px[k+1]=row(j)}let x=px[k],y=px[k+1];const ok=vel(x,y);if(!ok){/* крыло наехало на частицу: до следующего круга её не видно */qq[m+3]=0;continue}let a=o[0],b=o[1];
          if(V.length)for(const v of V){const dx=x-v.x,dy=y-v.y,d=dx*dx+dy*dy;if(d<2.2){const w=v.g*stall*.62*exp(-d*1.6)/(d+.12)*sqrt(d+.02)*1.5;a+=dy*w;b-=dx*w}}
          px[k]=x+a*du;px[k+1]=y+b*du;const q=hypot(a,b),z=cl((q-.62)/.34),z2=cl((q-1.04)/.34),e=f*cl((Y*1.05-abs(y))*2.5);for(let r=0;r<3;r++)qq[m+r]=mix(mix(C[0][r],C[1][r],z),C[2][r],z2)*(hi?1.7:.85);qq[m+3]=e*(hi?1:.6)}}
      ap.needsUpdate=aq.needsUpdate=true},
    move(e){used=1;const q=round(to);to=cl(to+e.dx*22,-6,22);if(round(to)!==q){tell();if(round(to)===16)FX().bad()}},up(){},tap(){fg=fg?0:1;used=1;if(fg)to=12;FX().slide();setTimeout(()=>say(fg?"Крыло вверх ногами всё равно держит, если наклонить его сильнее. Поэтому самолёты умеют летать на спине":"Крыло вернулось. Веди вбок и меняй угол"),60)}}}
};

D3.add([
["wing","Физика","#070b14;#eef4ff;#ff8a3d","Почему самолёт не падает","Веди вбок и наклоняй крыло","Крыло отклоняет воздух вниз, а воздух толкает крыло вверх. Следи за яркими полосками: сверху воздух не догоняет нижний, а обгоняет его. Значит, популярное объяснение про «верхний путь длиннее, поэтому воздух спешит» неверно. Если наклонить крыло больше чем градусов на пятнадцать, поток отрывается: это сваливание.","phys engin transport tech"]
],RUN);
D3.order(["hole","engine","atoms","wing","orbits","xray","year","people","sand","cradle","speed","light","weeks","earth","gold","gears","life","dna","sizes","pend","core","moon","water","mobius","tess"]);
})();
