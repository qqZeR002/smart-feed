/* Свечение и переходы для 3D-сцен. Свечение считается на четверти размера, переход рисует прошлый кадр поверх нового и раскрывает его линзой. */
(function(){
"use strict";
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,VS="varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}";
let k=null,old=null,tr=0;
function kit(T){if(k)return k;const quad=new T.Mesh(new T.PlaneGeometry(2,2)),s=new T.Scene(),c=new T.PerspectiveCamera();quad.frustumCulled=false;s.add(quad);
  const M=(u,f,o={})=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false,...o}),v=x=>({value:x});
  const rt=(ms)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:ms,depthBuffer:!!ms});
  k={T,s,c,quad,A:rt(4),B:[rt(0),rt(0)],C:[rt(0),rt(0)],w:0,h:0,
   pick:M({t:v(null)},"uniform sampler2D t;varying vec2 U;void main(){vec4 c=texture2D(t,U);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c.rgb,vec3(6.))*smoothstep(.55,1.1,l),1.);}"),
   blur:M({t:v(null),d:v(new T.Vector2())},"uniform sampler2D t;uniform vec2 d;varying vec2 U;void main(){vec3 c=texture2D(t,U).rgb*.227;c+=(texture2D(t,U+d*1.385).rgb+texture2D(t,U-d*1.385).rgb)*.316;c+=(texture2D(t,U+d*3.231).rgb+texture2D(t,U-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}"),
   mix:M({t:v(null),a:v(null),b:v(null),g:v(.5),n:v(0)},`uniform sampler2D t,a,b;uniform float g,n;varying vec2 U;void main(){vec4 c=texture2D(t,U);vec3 w=(texture2D(a,U).rgb*.55+texture2D(b,U).rgb*.75)*g;gl_FragColor=vec4(c.rgb+w,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float q=fract(52.9829189*fract(dot(gl_FragCoord.xy+n,vec2(.06711056,.00583715))));gl_FragColor.rgb+=(q-.5)*.022*c.a;gl_FragColor.a=clamp(max(c.a,max(w.r,max(w.g,w.b))*1.1),0.,1.);gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(gl_FragColor.a));}`,{transparent:true,blending:T.NoBlending}),
   wipe:M({t:v(null),p:v(0),r:v(1)},`uniform sampler2D t;uniform float p,r;varying vec2 U;float h(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 q=(U-vec2(.5,.65))*vec2(1.,r);float d=length(q)+(n(U*vec2(5.,5.*r)+p*2.)-.5)*.16*(1.-p),R=p*(length(vec2(.5,.65*r))+.32)-.1,e=d-R;if(e<0.)discard;
    float z=exp(-e*9.);vec2 o=normalize(q+1e-4)/vec2(1.,r)*z*-.13,s=o*.22;vec3 c=vec3(texture2D(t,U+o-s).r,texture2D(t,U+o).g,texture2D(t,U+o+s).b);c+=z*z*z*.35;gl_FragColor=vec4(c,1.);}`)};
  return k}
D3.fx((R,cur,dt)=>{const o=cur.o,T=D3.K.T,g=o.glow;
  if(!g||cur.weak){R.setRenderTarget(null);R.render(o.s,o.c)}
  else{const K=kit(T),w=R.domElement.width,h=R.domElement.height;if(K.w!==w||K.h!==h){K.w=w;K.h=h;K.A.setSize(w,h);K.B.forEach(x=>x.setSize(w>>2,h>>2));K.C.forEach(x=>x.setSize(w>>4,h>>4))}
    const pass=(m,to)=>{K.quad.material=m;R.setRenderTarget(to);R.render(K.s,K.c)};R.setRenderTarget(K.A);R.setClearAlpha(0);R.clear();R.render(o.s,o.c);
    K.pick.uniforms.t.value=K.A.texture;pass(K.pick,K.B[0]);const bl=(X,src,n)=>{const u=K.blur.uniforms;u.t.value=src;for(let i=0;i<n;i++){u.d.value.set(1/X[0].width,0);pass(K.blur,X[1]);u.t.value=X[1].texture;u.d.value.set(0,1/X[0].height);pass(K.blur,X[0]);u.t.value=X[0].texture}};
    K.blur.uniforms.t.value=K.B[0].texture;/* первый проход читает и пишет в разные текстуры */bl(K.B,K.B[0].texture,1);bl(K.C,K.B[0].texture,2);
    const u=K.mix.uniforms;u.t.value=K.A.texture;u.a.value=K.B[0].texture;u.b.value=K.C[0].texture;u.g.value=g;u.n.value=calm?0:cur.f%64;pass(K.mix,null)}
  if(old&&tr<1){tr=Math.min(1,tr+dt/.95);const K=kit(T),u=K.wipe.uniforms;u.t.value=old;const e=tr;u.p.value=e*e*(3-2*e);u.r.value=cur.h/cur.w;K.quad.material=K.wipe;const a=R.autoClear;R.autoClear=false;R.render(K.s,K.c);R.autoClear=a;if(tr>=1){old.dispose();old=null}}
},(R,cur)=>{/* уходим со сцены: запоминаем последний кадр */
  if(calm)return;const T=D3.K.T,c=R.domElement,x=document.createElement("canvas"),q=Math.min(1,900/c.height);x.width=c.width*q|0;x.height=c.height*q|0;const g=x.getContext("2d");g.fillStyle=cur.bg;g.fillRect(0,0,x.width,x.height);g.drawImage(c,0,0,x.width,x.height);old?.dispose();old=new T.CanvasTexture(x);tr=0},()=>{old?.dispose();old=null});
})();
