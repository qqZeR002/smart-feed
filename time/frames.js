(function(){
"use strict";
const {min,max,floor,round,abs,sin}=Math,cl=(x,a,b)=>min(b,max(a,x));
const FS=`uniform sampler2D a,b;uniform float k,ar,z;uniform vec2 o;varying vec2 U;
vec3 L(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
void main(){const float A=540./1170.;vec2 q=U-.5;if(ar>A)q.y*=A/ar;else q.x*=ar/A;q=q*z+o+.5;q.y=1.-q.y;
vec3 y=L(mix(texture2D(a,q).rgb,texture2D(b,q).rgb,k));vec3 w=min(y/1.22,vec3(.985));vec3 M=2.51-2.43*w,N=.03-.59*w;gl_FragColor=vec4((sqrt(N*N+.56*M*w)-N)/(2.*M)/.82,1.);}`;
const files=new Map();
const file=k=>{let f=files.get(k);if(f)return f;f={n:0,b:null,post:null};files.set(k,f);
  fetch(`time/f/${k}.webp`).then(r=>r.blob()).then(b=>createImageBitmap(b)).then(b=>{f.post=b}).catch(()=>{});
  f.go=fetch(`time/f/${k}.bin`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const d=new DataView(b),n=d.getUint32(0,true);f.o=Array.from({length:n+1},(_,i)=>d.getUint32(4+4*i,true));f.b=b;f.n=n}).catch(()=>{setTimeout(()=>files.delete(k),3000)});return f};
const make=k=>(T,{quad,VS})=>{
  let f=file(k);const v=x=>({value:x}),u={a:v(null),b:v(null),k:v(0),ar:v(1),z:v(1),o:v(new T.Vector2())},m=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,depthTest:false,depthWrite:false}),s=new T.Scene(),c=new T.PerspectiveCamera(),q=quad(m,s),rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});
  const bm=new Map(),tx=new Map();let busy=0,at=0,dead=0,post=null,no=0;
  const tex=b=>{const t=new T.CanvasTexture(b);t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=1006;t.needsUpdate=true;return t};
  const pump=()=>{if(dead||!f.n)return;const W=9;for(const[i,b]of bm)if(abs(i-at)>W+3){b.close?.();bm.delete(i)}
    for(let d=0;d<=W&&busy<4;d++)for(const i of d?[round(at)+d,round(at)-d]:[round(at)]){if(i<0||i>=f.n||bm.has(i)||busy>=4)continue;bm.set(i,0);busy++;createImageBitmap(new Blob([new Uint8Array(f.b,f.o[i],f.o[i+1]-f.o[i])],{type:"image/avif"})).then(b=>{busy--;if(dead){b.close?.();return}bm.set(i,b);pump()},()=>{busy--;bm.delete(i)})}};
  const got=i=>{let t=tx.get(i);if(t){t.no=no;return t}const b=bm.get(i);if(!b)return null;t=tex(b);t.no=no;tx.set(i,t);if(tx.size>6){let o=null;for(const[j,x]of tx)if(j!==i&&(!o||x.no<o[1].no))o=[j,x];o[1].dispose();tx.delete(o[0])}return t};
  const near=i=>{for(let d=0;d<14;d++){const t=got(i-d)||got(i+d);if(t)return t}return null};
  return{draw(R,{u:p,t,yaw,pit,w,h}){no++;if(!files.has(k))f=file(k);
      const n=f.n||60;at=cl(p*(n-1)+sin(t*.42)*1.6,0,n-1);pump();const i=floor(at),j=min(n-1,i+1);let A=got(i),B=got(j),K=at-i;if(k==="merger"){K=cl((K-.42)/.16,0,1)}if(!A||!B){A=B=near(round(at));K=0}
      if(!A){if(f.post&&!post)post=tex(f.post);if(!post){R.setRenderTarget(rt);R.setClearColor(0,1);R.clear();R.setClearColor(0,0);return rt.texture}A=B=post}
      if(rt.width!==w||rt.height!==h)rt.setSize(w,h);u.a.value=A;u.b.value=B;u.k.value=K;u.ar.value=w/h;u.z.value=.955+.012*sin(t*.23);u.o.value.set(.006*sin(t*.31),.006*sin(t*.19+1.));R.setRenderTarget(rt);R.render(s,c);return rt.texture},
    ready:()=>bm.size>0,
    dispose(){dead=1;bm.forEach(b=>b&&b.close?.());tx.forEach(t=>t.dispose());post?.dispose();rt.dispose();m.dispose();q.geometry.dispose()}}};
window.TIME=window.TIME||{eras:{}};TIME.eras=TIME.eras||{};
for(const k of["bang","first","deep","hole","galaxy","sun","jupiter","theia","impact","ring","young","mars","merger","venus","saturn","kilo","crab","lava","rain","vent","cell","cell1","strom","air","haze","snow","thaw","hit","edi","anom","devon","dimet","dunk","fish","ortho","pang","shore","swamp","tik","traps","trilo","ammon","ash","bloom","coelo","mouse","ples","ptero","rex","saur","trik","cave","mammo","megal","savan","whale","giza","greek","henge","rome","villa","wall","basil","carav","castle","town","vik","city","fabr","moon","start","train","war","bagd","mong","mosa","plane","pomp"])TIME.eras[k]={film:1,make:make(k),load:()=>file(k),yaw:0,pit:0,lim:[-1,1],glow:.12,scale:1};
})();
