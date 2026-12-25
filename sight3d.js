(function(){
"use strict";
const K=D3.K,{cl,mix,sm,calm,FX}=K,{PI,sin,cos,abs,min,max,sqrt,exp,random,floor}=Math,TAU=PI*2,S=SIGHT;
const rnd=s=>()=>{s=s*16807%2147483647;return(s-1)/2147483646};
const POSE={
 dog:[[-.05,.62,2.35],[.02,.2,.25],"day",[.1,.05,-.35]],
 bee:[[.40,1.10,1.14],[.415,.96,.74],"day",[.0,-.01,-.06]],
 cat:[[-.1,.55,2.2],[.05,.72,-1.2],"night",[.1,.12,-.3]],
 eagle:[[-.55,2.05,2.6],[.26,.05,-.9],"day",[.06,-.04,-.25],[.5,.5]],
 mouse:[[.30,.72,-.52],[.42,.68,-1.3],"day",[.03,.02,-.16]],
 horse:[[.55,1.5,2.0],[.42,.72,.72],"day",[-.12,-.05,-.2]],
 shark:[[.1,.7,2.3],[.1,.62,-.6],"day",[-.12,0,-.35]],
 doub:[[-.05,1.25,2.2],[.1,.95,-1.3],"day",[.1,0,-.2]],
 kera:[[-.05,1.38,2.0],[.12,1.45,-1.8],"eve",[.12,.03,-.2]],
 snow:[[0,1.3,2.4],[.05,1.1,-1.5],"day",[.1,0,-.2]],
 "cat+dog":[[.05,.58,2.3],[.0,.6,-1.2],"night",[-.1,.08,-.3]],
 octo:[[-.1,1.0,2.4],[.12,.72,-.4],"day",[.16,0,-.25]],
 baby:[[0,1.25,.35],[0,2.05,-.25],"day",[.05,.05,.02]],
 deut:[[.62,1.34,1.75],[.40,.8,.72],"day",[-.12,-.04,-.12]],
 prot:[[.2,1.3,1.75],[.42,.8,.72],"day",[.14,-.04,-.12]],
 trit:[[-.05,1.25,2.45],[.05,.72,-1.2],"day",[.12,0,-.25]],
 mono:[[0,1.3,2.5],[0,.95,-1.4],"day",[.08,0,-.25]],
 myop:[[-.1,1.35,2.3],[.1,1.4,-1.8],"eve",[.14,.03,-.2]],
 asti:[[.15,1.35,2.3],[.05,1.45,-1.8],"eve",[-.14,.03,-.2]],
 cata:[[.05,1.3,2.35],[-.05,1.15,-1.8],"day",[-.08,0,-.25]],
 glau:[[0,1.25,2.6],[.06,.85,-1.0],"day",[.1,0,-.2]],
 macu:[[.45,1.4,1.0],[.86,1.5,-2.1],"day",[.05,0,-.25]],
 diab:[[.1,1.3,2.5],[0,.9,-1.2],"day",[-.12,0,-.2]],
 rp:[[0,1.3,2.5],[0,.95,-1.2],"day",[.1,0,-.2]],
 hemi:[[0,1.25,2.5],[.05,.85,-1.0],"day",[.08,0,-.2]],
 migr:[[0,1.25,2.45],[0,.95,-1.2],"day",[.06,0,-.2]]};
const ORDER="dog bee macu cat myop cat+dog eagle kera mouse deut snow octo doub baby cata horse migr glau trit asti shark prot hemi mono rp diab".split(" ");

function room(){
  const T=K.T,w=new T.Scene(),R0=rnd(7),mats=[],texs=[];
  const M=(color,uv=.1,o={},petal)=>{const m=K.mat(color,{roughness:.7,...o});m.onBeforeCompile=petal?s=>{s.uniforms.uvR={value:uv};s.vertexShader="varying float vPt;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvPt=position.y;");s.fragmentShader="uniform float uvR;varying float vPt;\n"+s.fragmentShader.replace("#include <dithering_fragment>","#include <dithering_fragment>\ngl_FragColor.a=uvR*mix(.05,1.,smoothstep(.052,.062,vPt))*dot(outgoingLight,vec3(.333))/max(dot(diffuseColor.rgb,vec3(.333)),.03);")}:s=>{s.uniforms.uvR={value:uv};s.fragmentShader="uniform float uvR;\n"+s.fragmentShader.replace("#include <dithering_fragment>","#include <dithering_fragment>\ngl_FragColor.a=uvR*dot(outgoingLight,vec3(.333))/max(dot(diffuseColor.rgb,vec3(.333)),.03);")};m.customProgramCacheKey=()=>petal?"sg-p":"sg";mats.push(m);return m};
  const glow=(c,k)=>{const m=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)});mats.push(m);return m};
  const tex=(W,H,f,rx,ry)=>{const t=K.canvasTex(W,H,f);if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}texs.push(t);return t};
  const add=(g,m,x=0,y=0,z=0,p=w,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;p.add(o);return o};
  const box=(x,y,z,r=.03)=>new T.RoundedBoxGeometry(x,y,z,4,min(r,x/2.01,y/2.01,z/2.01)),cyl=(a,b,h,n=32)=>new T.CylinderGeometry(a,b,h,n),sph=(r,a=40,b=28)=>new T.SphereGeometry(r,a,b);
  const grp=(x,y,z,ry=0)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;w.add(g);return g};

  const wood=tex(1024,1024,(g,W,H)=>{const r=rnd(3);for(let i=0;i<8;i++){const x=i*W/8;let y=-r()*400;while(y<H){const l=340+r()*380,t=.86+r()*.28;g.fillStyle=`rgb(${190*t|0},${136*t|0},${88*t|0})`;g.fillRect(x,y,W/8,l);g.save();g.beginPath();g.rect(x,y,W/8,l);g.clip();for(let k=0;k<26;k++){g.strokeStyle=`rgba(80,40,14,${.04+r()*.1})`;g.lineWidth=.6+r()*2;const a=x+r()*W/8;g.beginPath();g.moveTo(a,y);g.bezierCurveTo(a+r()*18-9,y+l*.3,a+r()*18-9,y+l*.7,a+r()*10-5,y+l);g.stroke()}g.restore();g.strokeStyle="rgba(50,24,8,.55)";g.lineWidth=2;g.strokeRect(x,y,W/8,l);y+=l}}},3,3);
  add(new T.PlaneGeometry(8,7),M("#ffffff",.06,{map:wood,roughness:.46,clearcoat:.25,clearcoatRoughness:.5}),0,0,.6,w,0).rotation.x=-PI/2;

  const wallM=M("#efe0c8",.16,{roughness:.95}),WX=-.42,WY=1.52,WW=1.12,WH=1.24;
  const wall=new T.Shape();wall.moveTo(-4,0);wall.lineTo(4,0);wall.lineTo(4,2.7);wall.lineTo(-4,2.7);wall.lineTo(-4,0);const ho=new T.Path();ho.moveTo(WX-WW/2,WY-WH/2);ho.lineTo(WX-WW/2,WY+WH/2);ho.lineTo(WX+WW/2,WY+WH/2);ho.lineTo(WX+WW/2,WY-WH/2);ho.lineTo(WX-WW/2,WY-WH/2);wall.holes.push(ho);
  add(new T.ExtrudeGeometry(wall,{depth:.22,bevelEnabled:false}),wallM,0,0,-2.42);
  const side=M("#c9d3bf",.14,{roughness:.95});for(const k of[-1,1])add(new T.PlaneGeometry(7,2.7),side,k*3.4,1.35,.6,w,0).rotation.y=-k*PI/2;
  const ceil=add(new T.PlaneGeometry(8,7),M("#fbf5ea",.2,{roughness:1}),0,2.7,.6,w,0);ceil.rotation.x=PI/2;
  add(box(8,.12,.03,.01),M("#fffaf0",.2),0,.06,-2.185);
  const fr=M("#fffdf7",.24,{roughness:.4});for(const[x,y,a,b]of[[0,WH/2,WW+.12,.07],[0,-WH/2,WW+.12,.07],[-WW/2,0,.07,WH],[WW/2,0,.07,WH],[0,0,.045,WH],[0,.18,WW,.04]])add(box(a,b,.1,.012),fr,WX+x,WY+y,-2.2);
  add(box(WW+.3,.045,.26,.015),fr,WX,WY-WH/2-.05,-2.1);

  const sky=tex(1024,1024,(g,W,H)=>{const r=rnd(11),q=g.createLinearGradient(0,0,0,H*.7);q.addColorStop(0,"#5fa8ea");q.addColorStop(1,"#d8eefc");g.fillStyle=q;g.fillRect(0,0,W,H);g.filter="blur(10px)";for(let i=0;i<26;i++){g.fillStyle=`rgba(255,255,255,${.35+r()*.4})`;g.beginPath();g.ellipse(r()*W,120+r()*260,50+r()*90,16+r()*24,0,0,TAU);g.fill()}g.filter="none";for(let k=0;k<3;k++){const b=H*(.56+k*.1);for(let i=0;i<70;i++){const h=100+k*10+r()*20,l=34+k*8+r()*12;g.fillStyle=`hsl(${h} ${34+k*8}% ${l-k*7}%)`;g.beginPath();g.arc(r()*W,b+r()*40,34+r()*50,0,TAU);g.fill()}g.fillStyle=`hsl(104 42% ${36-k*6}%)`;g.fillRect(0,b+30,W,H)}});
  const skyM=new T.ShaderMaterial({uniforms:{t:{value:sky},k:{value:new T.Vector3(1,1,1)},u:{value:.8}},vertexShader:"varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform sampler2D t;uniform vec3 k;uniform float u;varying vec2 U;void main(){vec3 c=texture2D(t,U).rgb*k;gl_FragColor=vec4(c,u*c.b*step(c.g,c.b));}"});mats.push(skyM);const sk=new T.Mesh(new T.PlaneGeometry(9,6),skyM);sk.position.set(WX,1.5,-5.6);w.add(sk);

  const cur=k=>{const g=new T.PlaneGeometry(.52,1.72,60,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=(.86-y)/1.72;p.setZ(i,sin(x*58+k)*.034*(.6+d*.6)+sin(x*23)*.015);p.setX(i,x*(1-.16*sin(d*PI)))}g.computeVertexNormals();const m=add(g,M("#e9b84f",.12,{roughness:.9,side:2}),WX+k*(WW/2+.2),1.46,-2.06);return m};cur(-1);cur(1);
  const bar=add(cyl(.016,.016,2),M("#7a4a26",.05,{roughness:.4}),WX,2.33,-2.06);bar.rotation.z=PI/2;

  const chart=tex(512,720,(g,W,H)=>{g.fillStyle="#fffdf6";g.fillRect(0,0,W,H);g.fillStyle="#14120f";g.textAlign="center";g.textBaseline="middle";[["Ш Б",150,130],["М Н К",104,280],["Ы М Б Ш",74,398],["Б Ы Н К М",52,490],["И Н Ш М К",38,560],["Н Ш Ы И К Б",28,616],["Ш И Н Б К Ы",20,660]].forEach(([t,s,y])=>{g.font=`700 ${s}px Onest,Arial,sans-serif`;g.fillText(t,W/2,y)})});
  add(box(.5,.7,.03,.008),M("#2b2520",.05),.93,1.62,-2.18);add(new T.PlaneGeometry(.46,.655),M("#ffffff",.2,{map:chart,roughness:.8}),.93,1.62,-2.162,w,0);
  const art=tex(256,256,(g,W,H)=>{g.fillStyle="#f3e7d2";g.fillRect(0,0,W,H);g.fillStyle="#d2452f";g.beginPath();g.arc(96,104,62,0,TAU);g.fill();g.fillStyle="#1e5b8f";g.fillRect(120,120,96,96);g.fillStyle="#efb52c";g.beginPath();g.moveTo(40,226);g.lineTo(120,226);g.lineTo(80,156);g.fill()});for(const[x,y,s]of[[-1.9,1.7,.56]]){add(box(s+.05,s+.05,.03,.008),M("#6d4a2f",.05),x,y,-2.18);add(new T.PlaneGeometry(s,s),M("#ffffff",.1,{map:art,roughness:.8}),x,y,-2.162,w,0)}

  const sofa=grp(-.12,0,-1.42),sf=M("#2f7f86",.08,{roughness:.92,sheen:.6,sheenRoughness:.6}),sf2=M("#378d94",.08,{roughness:.92,sheen:.6,sheenRoughness:.6});
  add(box(1.86,.26,.82,.08),sf,0,.24,0,sofa);add(box(1.86,.62,.24,.1),sf,0,.52,-.32,sofa);for(const k of[-1,1]){add(box(.22,.5,.84,.1),sf,k*.95,.36,0,sofa);add(box(.76,.17,.64,.07),sf2,k*.41,.43,.07,sofa)}for(const x of[-.85,.85])for(const z of[-.3,.32])add(cyl(.026,.018,.13,16),M("#5a3518",.04),x,.065,z,sofa);
  const pil=(x,c,r)=>{const o=add(box(.36,.36,.13,.065),M(c,.1,{roughness:.95}),x,.67,-.12,sofa);o.rotation.set(-.28,0,r)};pil(-.62,"#e2622f",.16);pil(-.3,"#f1dfc0",-.12);

  const rug=tex(512,512,(g,W,H)=>{const r=rnd(5);g.fillStyle="#59914a";g.fillRect(0,0,W,H);for(let i=0;i<9000;i++){g.strokeStyle=`rgba(${60+r()*60|0},${120+r()*60|0},${50+r()*40|0},.5)`;const x=r()*W,y=r()*H;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*8-4,y+r()*8-4);g.stroke()}},2,2);
  const rg=add(cyl(1.02,1.04,.03,96),M("#ffffff",.05,{map:rug,roughness:1,bumpMap:rug,bumpScale:2}),.02,.016,.15);rg.castShadow=false;
  const ball=add(sph(.13,48,32),M("#d93026",.05,{roughness:.36,clearcoat:.5}),.1,.16,.42);
  const bone=grp(-.3,.075,.62,.5),bm=M("#2c62d8",.12,{roughness:.4,clearcoat:.5});const bb=add(cyl(.026,.026,.18,20),bm,0,0,0,bone);bb.rotation.z=PI/2;for(const x of[-.1,.1])for(const z of[-.026,.026])add(sph(.036,24,16),bm,x,0,z,bone);
  const cube=grp(-.42,.03,.05,.4);[["#f0b91f",0,0],["#d93026",.13,.02],["#3a78d6",.06,0]].forEach(([c,x,z],i)=>{const o=add(box(.11,.11,.11,.014),M(c,.08,{roughness:.5}),x,i===2?.168:.056,z,cube);o.rotation.y=i*.3});

  const tb=grp(.42,0,.72),tm=M("#a9693a",.05,{roughness:.42,clearcoat:.4});add(cyl(.36,.35,.035,64),tm,0,.62,0,tb);add(cyl(.028,.028,.6,20),tm,0,.31,0,tb);add(cyl(.2,.22,.03,48),tm,0,.046,0,tb);
  const bowl=grp(.545,.64,.86);const bl=add(new T.SphereGeometry(.13,48,20,0,TAU,PI*.56,PI*.44),M("#f7f2e8",.2,{roughness:.25,clearcoat:.8,side:2}),0,.105,0,bowl);bl.scale.y=.8;
  const ag=sph(.043,32,24);{const p=ag.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=sqrt(x*x+z*z)/.043;p.setY(i,y*(.9)+(y>0?-.012*exp(-r*r*9):.008*exp(-r*r*9)));const k=1+.1*y/.043;p.setX(i,x*k);p.setZ(i,z*k)}ag.computeVertexNormals()}
  [["#c22a20",-.05,.075,.03],["#5f8f2a",.045,.075,.045],["#c22a20",.055,.075,-.04],["#5f8f2a",-.04,.078,-.05],["#c22a20",.0,.13,.01],["#5f8f2a",.012,.075,.085]].forEach(([c,x,y,z],i)=>{const o=add(ag,M(c,.05,{roughness:.32,clearcoat:.6}),x,y,z,bowl);o.rotation.set(i*.4,i,i*.3);const s=add(cyl(.0022,.003,.03,8),M("#4b2d12",.03),0,.044,0,o);s.rotation.z=.2});
  const vase=grp(.33,.64,.64);const vg=[[.05,0],[.062,.05],[.058,.11],[.036,.16],[.032,.185],[.04,.2]];for(let i=0;i<vg.length-1;i++)add(new T.CylinderGeometry(vg[i+1][0],vg[i][0],vg[i+1][1]-vg[i][1],40,1,i!==0),M("#3d6fb0",.12,{roughness:.2,clearcoat:.9,side:2}),0,(vg[i][1]+vg[i+1][1])/2,0,vase);
  const pg=new T.PlaneGeometry(.03,.09,6,14);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+.045,k=y/.09,wd=sqrt(max(0,sin(PI*min(1,k*.86+.1))))*1.05;p.setXYZ(i,x*wd,y+.012,-.5*k*k*.03+abs(x)*.25)}pg.computeVertexNormals()}
  const pm=M("#f6b813",.62,{roughness:.6,side:2},1),cm=M("#3a1c0c",.03,{roughness:.95}),st=M("#4d7f34",.04,{roughness:.7}),FL=[];
  [[0,.42,.03,.25,0],[-.09,.35,.05,.5,.5],[.085,.37,.06,.45,-.55],[-.04,.31,.11,.75,.2],[.05,.29,.1,.85,-.3],[-.13,.27,-.01,.5,1.1]].forEach(([x,y,z,tx,tz],fi)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.set(tx+.15,0,tz);vase.add(g);const n=13,I=K.many(pg,pm,n*2,g),o=new T.Object3D();I.castShadow=true;for(let i=0;i<n*2;i++){const l=i>=n?1:0;o.rotation.set(0,0,0);o.rotation.order="ZXY";o.rotation.z=(i+l*.5)/n*TAU+R0()*.1;o.rotation.x=.12+l*.16;o.position.z=-l*.004;const k=.92+R0()*.16-l*.06;o.scale.set(k,k,k);o.updateMatrix();I.setMatrixAt(i,o.matrix)}const c=add(sph(.021,24,18),cm,0,0,.004,g);c.scale.z=.8;
    const a=new T.Vector3(x*.15,.05,z*.15),b=new T.Vector3(x*.4,y*.62,z*.4),e=new T.Vector3(x,y,z);class Q extends T.Curve{getPoint(t,q=new T.Vector3()){return q.set(0,0,0).addScaledVector(a,(1-t)*(1-t)).addScaledVector(b,2*t*(1-t)).addScaledVector(e,t*t)}}add(new T.TubeGeometry(new Q(),16,.0036,8),st,0,0,0,vase);FL.push(g)});

  const lp=grp(1.5,0,-1.55),lm=M("#33261c",.04,{roughness:.35,metalness:.5});add(cyl(.17,.18,.03,48),lm,0,.015,0,lp);add(cyl(.013,.013,1.5,16),lm,0,.76,0,lp);const shd=glow("#ffd9a0",1);const sh0=add(new T.CylinderGeometry(.13,.22,.27,48,1,true),shd,0,1.6,0,lp,0);sh0.material.side=2;const bulb=glow("#ffdca8",1);add(sph(.04,20,14),bulb,0,1.55,0,lp,0);
  const lampL=new T.PointLight(0xffb36b,0,7,1.8);lampL.position.set(1.5,1.55,-1.4);w.add(lampL);

  const gl=[],gb=glow("#ffc46a",1),GC=["#ffc46a","#ff7a5a","#7ad0ff","#ffc46a","#9be07a"].map(c=>glow(c,1)),wire=M("#2d3a2a",.04);for(let k=0;k<3;k++){const x0=-2.1+k*1.4,L=1.4,f=t=>[x0+L*t,2.42-.26*4*t*(1-t),-2.12];class Q extends T.Curve{getPoint(t,q=new T.Vector3()){return q.set(...f(t))}}add(new T.TubeGeometry(new Q(),30,.004,6),wire,0,0,0,w,0);for(let i=0;i<9;i++){const p=f((i+.5)/9),c=GC[(i+k)%5];const o=add(sph(.02,16,12),c,p[0],p[1]-.03,p[2]+.01,w,0);gl.push(o)}}
  const garL=new T.PointLight(0xffa860,0,5,1.8);garL.position.set(-.1,2.1,-1.7);w.add(garL);

  const sh=grp(2.3,0,-1.9),sw=M("#b98552",.05,{roughness:.6});for(const x of[-.5,.5])add(box(.035,1.9,.34,.008),sw,x,.95,0,sh);for(let i=0;i<5;i++)add(box(1,.03,.34,.008),sw,0,.12+i*.42,0,sh);const BC=["#c23b2c","#2e6da8","#e3ad2f","#3f8d57","#7b4a94","#f0e4cc","#d9782d","#28434f"].map(c=>M(c,.08,{roughness:.75}));for(let i=0;i<4;i++){let x=-.46;while(x<.42){const a=.026+R0()*.034,h=.22+R0()*.12;if(R0()>.1)add(box(a,h,.22,.006),BC[R0()*8|0],x+a/2,.135+i*.42+h/2,.02,sh);x+=a+.003}}
  const pt=grp(-1.42,0,-1.5);add(cyl(.17,.12,.3,40),M("#c9643c",.05,{roughness:.8}),0,.15,0,pt);const lf=new T.PlaneGeometry(.17,.42,8,16);{const p=lf.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.21,k=y/.42;p.setXYZ(i,p.getX(i)*sqrt(max(0,sin(PI*min(1,k*.95+.03)))),y,-k*k*.16+abs(p.getX(i))*.35)}lf.computeVertexNormals()}const lfI=K.many(lf,M("#3f7d35",.05,{roughness:.5,side:2,clearcoat:.2}),34,pt);lfI.castShadow=true;{const o=new T.Object3D();o.rotation.order="YXZ";for(let i=0;i<34;i++){const k=i/34;o.rotation.set(1.15-k*.95+R0()*.2,i*2.4,0);o.position.set(0,.34+k*.85,0);o.scale.setScalar(1.12-k*.35);o.updateMatrix();lfI.setMatrixAt(i,o.matrix)}add(cyl(.012,.02,.95,12),st,0,.72,0,pt)}

  const cat=grp(.42,.515,-1.3,-.25),cf=M("#d98238",.12,{roughness:.95,sheen:.8,sheenRoughness:.5}),cw=M("#fbeedd",.18,{roughness:.95}),ck=M("#1d120b",.03,{roughness:.15,clearcoat:1});
  const bd=add(sph(.13),cf,0,.13,0,cat);bd.scale.set(.92,1.12,1);const ch=add(sph(.085),cf,0,.19,.055,cat);ch.scale.set(.95,1.25,.85);const bib=add(sph(.06),cw,0,.165,.088,cat);bib.scale.set(.85,1.2,.75);for(const k of[-1,1]){const l=add(new T.CapsuleGeometry(.028,.13,8,16),cf,k*.042,.085,.115,cat);l.rotation.x=.08;const q=add(sph(.032,24,16),cw,k*.042,.022,.135,cat);q.scale.set(1,.65,1.25);const h=add(sph(.07,28,20),cf,k*.085,.06,.03,cat);h.scale.set(.75,.85,1.25)}
  const hd=new T.Group();hd.position.set(0,.335,.075);cat.add(hd);const hs=add(sph(.093),cf,0,0,0,hd);hs.scale.set(1.08,.93,.92);for(const k of[-1,1]){const e=add(new T.CylinderGeometry(.004,.036,.07,20),cf,k*.058,.088,-.005,hd);e.rotation.z=-k*.3;const c=add(sph(.03,24,16),cw,k*.021,-.028,.074,hd);c.scale.set(1,.78,.8);const y=add(sph(.0175,24,16),ck,k*.037,.012,.078,hd);y.scale.z=.6;y.name="eye"}const ns=add(sph(.0095,16,12),M("#c4626a",.08),0,-.012,.098,hd);ns.scale.set(1.2,.8,.7);
  const whisk=M("#fffaf0",.2);for(const k of[-1,1])for(let i=0;i<3;i++){const q=add(cyl(.0009,.0009,.09,5),whisk,k*.075,-.026+i*.008,.075,hd,0);q.rotation.z=PI/2+k*(i-1)*.18}
  const tl=[];for(let i=0;i<14;i++){const o=add(sph(.026-i*.0006,16,12),i>11?cw:cf,0,0,0,cat);tl.push(o)}

  const ms=grp(.28,.0,-.92,-.4),mf=M("#8d8680",.14,{roughness:.9}),mp=M("#d99a94",.12);const mb=add(sph(.032,28,20),mf,0,.027,0,ms);mb.scale.set(.85,.85,1.3);const mh=add(sph(.02,24,16),mf,0,.032,.042,ms);mh.scale.z=1.25;for(const k of[-1,1]){const e=add(sph(.0125,20,14),mp,k*.015,.05,.034,ms);e.scale.z=.35;add(sph(.0032,10,8),ck,k*.0095,.038,.058,ms)}add(sph(.0035,10,8),mp,0,.03,.068,ms);class MT extends T.Curve{getPoint(t,q=new T.Vector3()){return q.set(sin(t*4)*.022,.012,-.04-t*.09)}}add(new T.TubeGeometry(new MT(),20,.0025,6),mp,0,0,0,ms);const chs=add(new T.CylinderGeometry(.05,.05,.035,3),M("#f2c230",.1,{roughness:.6}),.17,.018,-.88);chs.rotation.y=.4;

  const mb2=grp(0,2.68,-.2),MO=[];const hoop=add(new T.TorusGeometry(.24,.008,10,60),M("#fff7ea",.2),0,-.34,0,mb2);hoop.rotation.x=PI/2;add(cyl(.003,.003,.34,6),wire,0,-.17,0,mb2,0);const star=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.036:.078,a=i*PI/5+PI/2;star[i?"lineTo":"moveTo"](cos(a)*r,sin(a)*r)}const sg=new T.ExtrudeGeometry(star,{depth:.022,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:3});[["#e8433a",0],["#f3bf2b",1],["#3a78d6",2],["#3fa45c",3],["#f3bf2b",4],["#e8433a",5]].forEach(([c,i])=>{const a=i*TAU/6,l=.16+i%2*.08,p=new T.Group();p.position.set(cos(a)*.24,-.34,sin(a)*.24);mb2.add(p);add(cyl(.0018,.0018,l,5),wire,0,-l/2,0,p,0);const o=add(i%2?sph(.055,28,20):sg,M(c,.1,{roughness:.45,clearcoat:.3}),0,-l-.05,0,p);MO.push(o)});

  const by=grp(.5,1.15,.95),bf=M("#f0a818",.1,{roughness:.9}),bk=M("#1a120c",.03,{roughness:.7});add(sph(.0105,20,14),bf,0,0,.008,by);const ab=add(sph(.0115,20,14),bk,0,-.002,-.012,by);ab.scale.z=1.5;for(const z of[-.007,-.017]){const r=add(new T.TorusGeometry(.0098,.0022,8,24),bf,0,-.002,z,by)}add(sph(.0075,16,12),bk,0,0,.02,by);const wg=M("#ffffff",.3,{transparent:true,opacity:.45,roughness:.2,side:2}),WG=[-1,1].map(k=>{const q=new T.Group();q.position.set(k*.005,.009,0);by.add(q);const m=add(new T.SphereGeometry(.013,16,10),wg,k*.013,0,-.004,q,0);m.scale.set(1,.06,.55);return q});

  const bt=tex(128,128,(g,W)=>{const q=g.createRadialGradient(W/2,W/2,0,W/2,W/2,W/2);for(let i=0;i<=10;i++){const k=i/10,v=255-150*Math.pow(1-k,1.7)|0;q.addColorStop(k,`rgb(${v},${v},${v+(255-v)*.12|0})`)}g.fillStyle=q;g.fillRect(0,0,W,W)}),bz=new T.MeshBasicMaterial({map:bt,blending:4,transparent:true,premultipliedAlpha:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mats.push(bz);
  const dark=(x,y,z,a,b,ry=0,p=w)=>{const o=new T.Mesh(new T.PlaneGeometry(a,b),bz);o.rotation.set(-PI/2,0,ry);o.position.set(x,y,z);p.add(o)};
  dark(.1,.034,.42,.34,.34);dark(.1,.0345,.42,.2,.2);dark(-.3,.034,.62,.36,.2,.5);dark(-.36,.034,.06,.42,.28,.4);dark(.42,.034,.72,.8,.8);dark(-.12,.002,-1.38,2.5,1.3);dark(-.12,.003,-1.42,2.2,1);dark(1.5,.002,-1.55,.6,.6);dark(-1.42,.002,-1.5,.7,.7);dark(2.3,.002,-1.85,1.5,.8);dark(.28,.002,-.92,.12,.16);dark(.17,.002,-.88,.16,.14);dark(.545,.6385,.86,.36,.36);dark(.33,.6385,.64,.26,.26);dark(.42,.518,-1.28,.42,.42);
  const sun=new T.DirectionalLight(0xffe6bd,4);sun.position.set(-2.6,4.3,-6.2);sun.target.position.set(.35,0,.35);w.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;sun.shadow.bias=-.0004;sun.shadow.normalBias=.018;{const c=sun.shadow.camera;c.left=c.bottom=-2.7;c.right=c.top=2.7;c.near=1;c.far=14}
  const fill=new T.DirectionalLight(0xfff2e0,.9);fill.position.set(2.2,3.6,5);fill.target.position.set(0,.6,-.6);w.add(fill,fill.target);fill.castShadow=true;fill.shadow.mapSize.set(1024,1024);fill.shadow.radius=8;fill.shadow.bias=-.0006;fill.shadow.normalBias=.03;{const c=fill.shadow.camera;c.left=c.bottom=-3;c.right=c.top=3;c.near=.5;c.far=14}
  const hemi=new T.HemisphereLight(0xffffff,0x9a7450,.75);w.add(hemi);
  sun.shadow.autoUpdate=fill.shadow.autoUpdate=false;
  const MODE={day:{sun:[0xffe6bd,5],fill:.85,hemi:.7,env:.38,sky:[1.9,1.95,2.05],lamp:0,shade:.75,bulb:.9,gar:.95},eve:{sun:[0xff9a5e,.0],fill:.10,hemi:.13,env:.07,sky:[.10,.12,.26],lamp:5,shade:2.6,bulb:14,gar:9},night:{sun:[0x9fc0ff,1.1],fill:.03,hemi:.05,env:.03,sky:[.12,.17,.32],lamp:0,shade:.02,bulb:.02,gar:.02}};
  const colr=[shd,bulb,...GC].map(m=>[m,m.color.clone()]);let env0=1;
  const light=k=>{const q=MODE[k];sun.color.set(q.sun[0]);sun.intensity=q.sun[1];fill.intensity=q.fill;hemi.intensity=q.hemi;env0=q.env;w.environmentIntensity=q.env;skyM.uniforms.k.value.set(...q.sky);skyM.uniforms.u.value=k==="day"?.8:.2;lampL.intensity=q.lamp;garL.intensity=k==="eve"?1.6:0;colr.forEach(([m,c],i)=>m.color.copy(c).multiplyScalar(i===0?q.shade:i===1?q.bulb:q.gar));sun.shadow.needsUpdate=fill.shadow.needsUpdate=true};
  const tick=(t,id)=>{const a=calm?0:t;tl.forEach((o,i)=>{const k=i/13,sw=sin(a*1.3-k*2)*.05*k;o.position.set(-.1-k*.1+sw,.035+k*k*.16,-.06+sin(k*2.4)*.09)});hd.rotation.set(sin(a*.5)*.06,sin(a*.37)*.35+.1,sin(a*.6)*.05);bd.scale.y=1.12+sin(a*2)*.012;const bnk=(a%4.3)<.13&&a>1;hd.children.forEach(o=>{if(o.name==="eye")o.scale.y=bnk?.12:1});
    FL.forEach((f,i)=>{f.rotation.y=sin(a*.9+i)*.05});mb2.rotation.y=a*.22;MO.forEach((o,i)=>o.rotation.y=a*.5+i);
    by.visible=id!=="bee"&&id!=="mouse";by.position.set(.4+sin(a*.8)*.2,1.17+sin(a*1.7)*.05,.8+cos(a*.8)*.16);by.rotation.y=a*.8+PI/2;WG.forEach((q,k)=>q.rotation.z=(k?1:-1)*(.2+sin(a*60)*.6));
    ms.position.x=.28+sin(a*.7)*.02;ms.visible=id!=="mouse";cat.visible=id!=="cat"};
  light("day");
  return{w,light,tick,free(){w.traverse(o=>o.geometry?.dispose());mats.forEach(m=>m.dispose());texs.forEach(t=>t.dispose());sun.shadow.map?.dispose();fill.shadow.map?.dispose()}}}

function stage(outer){
  const T=K.T,rm=room(),kt=S.kit(T,4),c=new T.PerspectiveCamera(58,1,.012,30);c.at=[0,1,0];const a=new T.Vector3(),b=new T.Vector3();let v=null,ps=null,tp=0,lit="",W=0,H=0;
  const st={room:rm,kit:kt,c,get v(){return v},
    set(x,p){v=x;ps=POSE[x.id];tp=0;kt.use(x,p);const g=ps[4]||[.5,.56];kt.u.gz.value.set(...g);if(ps[2]!==lit){lit=ps[2];rm.light(lit)}},
    size(w,h,css){W=w;H=h;kt.size(w,h,css);c.fov=w/h>1?50:62;c.aspect=w/h;c.updateProjectionMatrix()},
    tick(dt,t){tp+=dt;const k=calm?.5:sm(min(1,tp/7)),d=ps[3];b.set(...ps[1]);a.set(ps[0][0]+d[0]*k,ps[0][1]+d[1]*k,ps[0][2]+d[2]*k);const e=calm?0:1;a.x+=sin(t*.6)*.008*e;a.y+=sin(t*.9)*.006*e;if(v.id==="bee"){a.x+=sin(t*2.1)*.014*e;a.y+=sin(t*2.9)*.012*e}c.position.copy(a);c.lookAt(b);rm.tick(t,v.id);kt.u.tm.value=S.has(v,17)?(tp+4)%20:t},
    draw(R,env){const to=R.getRenderTarget(),au=R.shadowMap.enabled;R.shadowMap.enabled=true;rm.w.environment=env;R.setRenderTarget(kt.src);R.setClearAlpha(1);R.clear();R.render(rm.w,c);kt.blur(R);R.shadowMap.enabled=au;R.setRenderTarget(to)},
    free(){rm.free();kt.free()}};
  st.set(S.by("dog"));return st}

const CAM=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.4-2h5.8l1.4 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.4"/></svg>`;
const button=()=>`<button class="sg-go" data-sight aria-label="Включить камеру и посмотреть вокруг">${CAM}Включить камеру</button>`;
const RUN={
sight(say){const T=K.T,s=new T.Scene(),st=stage(),{kit:kt,c}=st,q=new T.Mesh(new T.PlaneGeometry(2,2),kt.see);q.frustumCulled=false;s.add(q);
  let i=0,t0=0,own=0,held=0,sp=1,bl=0,next=-1,told="";const cur=()=>S.by(ORDER[i]);
  q.onBeforeRender=R=>{st.draw(R,s.environment)};
  const tell=()=>{const x=cur().t;if(x!==told){told=x;say(x)}},show=k=>{i=(k+ORDER.length)%ORDER.length;st.set(cur());t0=0;told="";tell()};
  return{s,c,fly:1,up_:0,env:.4,
    labels:[{v:o=>o.set(0,.66,.5).unproject(c),t:"",mid:1,left:0,live:()=>{const v=cur();return v.mix?`${v.real?"Смесь":"Выдуманная смесь"}<b class="big">${v.n}</b>`:v.g==="a"||v.id==="baby"?`Глазами<b class="big">${v.of}</b>`:`Зрение человека<b class="big">${v.n}</b>`},on:()=>sp<.75&&bl<.5?1:0}],
    size(w,h){st.size(w,h,D3.canvas()?.clientWidth||w)},
    reset(){own=0;held=0;next=-1;bl=0;sp=1;show(i);if(calm){sp=.5;t0=9}S.now=()=>cur().id;S.goto=id=>{show(max(0,ORDER.indexOf(id)));own=2;held=1;sp=0;bl=0}},
    tick(dt,t){t0+=dt;
      if(next>=0){bl=min(1,bl+dt*7);if(bl>=1){show(next);next=-1;sp=own?sp:1}}else if(bl>0)bl=max(0,bl-dt*4.5);
      if(!held&&!calm&&next<0){const go=sm((t0-.75)/1);if(!own)sp=1-go;else sp+=((own===2?sp:0)-sp)*(1-exp(-dt*4));if(!own&&t0>(cur().k===17?9:6.2))next=(i+1)%ORDER.length}
      kt.u.split.value=sp<.002?0:sp;kt.u.lid.value=sm(bl);st.tick(dt,t)},
    move(e){if(!held){held=1;own=2;if(sp<.02||sp>.98)sp=(e.nx+1)/2-e.dx;say("Слева видишь ты, справа видно то же самое другими глазами")}sp=cl(sp+e.dx,.0,1)},
    up(){held=0},
    tap(){own=1;FX().tap?.();next=(i+1)%ORDER.length},
    dispose(){st.free()}}}
};
D3.add([["sight","Зрение","#140f0c;#fff4e6;#ffc46a","Та же комната чужими глазами","Смотри: сначала твой взгляд, потом чужой","Глаз не фотографирует мир, он выбирает. Собаке хватает двух цветных датчиков из наших трёх, пчела видит ультрафиолет, кошка меняет чёткость на ночное зрение. При болезнях глаз картинка тоже меняется совсем не так, как рисуют в кино. Комната здесь одна и та же, меняется только расчёт того, что доходит до зрителя. Нажми «Включить камеру», и то же самое случится с твоей комнатой.","bio med neuro senses animals evo health"]],RUN);
D3.list.unshift(D3.list.pop());
const h0=D3.html;D3.html=it=>{const x=h0(it);return it.scene==="sight"?x.replace("<span>Живая модель</span>","<span>Живая модель и камера</span>").replace(/<div class="bar">/,m=>button()+m).replace(/class="(act more|go)" data-d3why/,'class="act" data-d3why'):x};
const arm=ov=>{const b=ov.querySelector(".bar");if(b&&ov.querySelector('.d3[data-d3="sight"]')&&!ov.querySelector("[data-sight]")){b.insertAdjacentHTML("beforebegin",button());b.querySelector("[data-d3why]")?.classList.remove("more")}};
const seek=new MutationObserver(()=>{const ov=document.querySelector("body>.d3ov");if(!ov)return;seek.disconnect();arm(ov);new MutationObserver(()=>arm(ov)).observe(ov,{childList:true})});seek.observe(document.body,{childList:true});
Object.assign(S,{stage,POSE,ORDER,CAM});
})();
