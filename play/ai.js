/* Правила шахмат и русских шашек и компьютерный соперник.
   Соперник не идёт по сценарию: он перебирает ходы из текущей позиции и выбирает лучший (альфа-бета).
   Файл работает и на странице (правила), и в отдельном потоке (расчёт хода), чтобы лента не тормозила. */
(function(root){
"use strict";
/* ---------------- ШАХМАТЫ: доска 0x88, белые > 0 ---------------- */
const P=1,N=2,B=3,R=4,Q=5,K=6;
const VAL=[0,100,320,330,500,900,0];
const DN=[-33,-31,-18,-14,14,18,31,33],DB=[-17,-15,15,17],DR=[-16,-1,1,16],DK=[...DB,...DR];
const PST={1:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
2:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
3:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
4:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
5:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
6:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
7:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
const L=" PNBRQK";
/* s: {b:Int8Array(128), t:1|-1 чей ход, c:права рокировки (1 KQ kq 8), e:поле на проходе или -1, h:счётчик 50 ходов} */
function cFrom(fen){const [bd,t,c,e,h]=fen.split(" "),b=new Int8Array(128);let r=0,f=0;for(const x of bd){if(x==="/"){r++;f=0}else if(/\d/.test(x))f+=+x;else{const v=L.indexOf(x.toUpperCase());b[r*16+f++]=x===x.toUpperCase()?v:-v}}
  return{b,t:t==="w"?1:-1,c:(c.includes("K")?1:0)|(c.includes("Q")?2:0)|(c.includes("k")?4:0)|(c.includes("q")?8:0),e:e==="-"||!e?-1:(8-+e[1])*16+e.charCodeAt(0)-97,h:+h||0}}
function cFen(s){let o="";for(let r=0;r<8;r++){let n=0;for(let f=0;f<8;f++){const v=s.b[r*16+f];if(!v){n++;continue}if(n){o+=n;n=0}o+=v>0?L[v]:L[-v].toLowerCase()}if(n)o+=n;if(r<7)o+="/"}
  return`${o} ${s.t>0?"w":"b"} ${[..."KQkq"].filter((_,i)=>s.c>>i&1).join("")||"-"} ${s.e<0?"-":"abcdefgh"[s.e&15]+(8-(s.e>>4))} ${s.h}`}
function att(b,q,by){// бьёт ли сторона by поле q
  const d=by*16;for(const x of[q+d-1,q+d+1])if(!(x&136)&&b[x]===by*P)return true;
  for(const x of DN)if(!(q+x&136)&&b[q+x]===by*N)return true;for(const x of DK)if(!(q+x&136)&&b[q+x]===by*K)return true;
  for(const x of DB){let p=q+x;while(!(p&136)){const v=b[p];if(v){if(v===by*B||v===by*Q)return true;break}p+=x}}
  for(const x of DR){let p=q+x;while(!(p&136)){const v=b[p];if(v){if(v===by*R||v===by*Q)return true;break}p+=x}}return false}
const king=(b,t)=>{for(let i=0;i<120;i++)if(!(i&136)&&b[i]===t*K)return i;return -1};
/* ход: {f,t,p:превращение, v:взятая фигура, x:спец (1 на проходе, 2 рокировка, 3 двойной шаг)} */
function pseudo(s,caps){const{b,t}=s,o=[];const ad=(f,to,x)=>{const v=b[to];if(caps&&!v&&x!==1)return;o.push({f,t:to,p:0,v,x:x||0})};
  for(let i=0;i<120;i++){if(i&136){i+=7;continue}const v=b[i]*t;if(v<=0)continue;
    if(v===P){const u=-16*t,last=t>0?0:7,to=i+u;const pr=(x,q)=>{if((x>>4)===last){for(const k of[Q,N,R,B])o.push({f:i,t:x,p:k,v:q,x:0})}else o.push({f:i,t:x,p:0,v:q,x:0})};
      if(!b[to]&&(!caps||(to>>4)===last)){pr(to,0);if(!caps&&(i>>4)===(t>0?6:1)&&!b[to+u])o.push({f:i,t:to+u,p:0,v:0,x:3})}
      for(const c of[to-1,to+1])if(!(c&136)){if(b[c]*t<0)pr(c,b[c]);else if(c===s.e)o.push({f:i,t:c,p:0,v:-t*P,x:1})}}
    else if(v===N||v===K){for(const d of v===N?DN:DK){const to=i+d;if(!(to&136)&&b[to]*t<=0)ad(i,to)}
      if(v===K&&!caps){const h=t>0?116:4,m=t>0?0:2;if(i===h&&!att(b,h,-t)){if(s.c>>m&1&&!b[h+1]&&!b[h+2]&&b[h+3]===t*R&&!att(b,h+1,-t))o.push({f:h,t:h+2,p:0,v:0,x:2});if(s.c>>m+1&1&&!b[h-1]&&!b[h-2]&&!b[h-3]&&b[h-4]===t*R&&!att(b,h-1,-t))o.push({f:h,t:h-2,p:0,v:0,x:2})}}}
    else for(const d of v===B?DB:v===R?DR:DK){let to=i+d;while(!(to&136)){if(b[to]*t>0)break;ad(i,to);if(b[to])break;to+=d}}}
  return o}
const CR={112:2,119:1,116:3,0:8,7:4,4:12};
function cMake(s,m){const b=s.b,u={c:s.c,e:s.e,h:s.h},v=b[m.f];b[m.t]=m.p?s.t*m.p:v;b[m.f]=0;if(m.x===1)b[m.t+16*s.t]=0;if(m.x===2){const r=m.t>m.f;b[r?m.t-1:m.t+1]=s.t*R;b[r?m.t+1:m.t-2]=0}
  s.c&=~((CR[m.f]||0)|(CR[m.t]||0));s.e=m.x===3?(m.f+m.t)/2:-1;s.h=m.v||v===s.t*P?0:s.h+1;s.t=-s.t;return u}
function cUndo(s,m,u){const b=s.b;s.t=-s.t;b[m.f]=m.p?s.t*P:b[m.t];b[m.t]=m.x===1?0:m.v;if(m.x===1)b[m.t+16*s.t]=-s.t*P;if(m.x===2){const r=m.t>m.f;b[r?m.t+1:m.t-2]=s.t*R;b[r?m.t-1:m.t+1]=0}s.c=u.c;s.e=u.e;s.h=u.h}
const inCheck=(s,t=s.t)=>att(s.b,king(s.b,t),-t);
function cMoves(s){return pseudo(s).filter(m=>{const t=s.t,u=cMake(s,m),ok=!att(s.b,king(s.b,t),-t);cUndo(s,m,u);return ok})}
function cEval(s){let v=0,mat=0;const b=s.b;let kw=0,kb=0,bw=0,bb=0;for(let i=0;i<120;i++){if(i&136){i+=7;continue}const x=b[i];if(!x)continue;const a=x>0?x:-x,sq=(i>>4)*8+(i&7);if(a===K){x>0?kw=sq:kb=sq^56;continue}if(a!==P)mat+=VAL[a];if(a===B)x>0?bw++:bb++;v+=x>0?VAL[a]+PST[a][sq]:-(VAL[a]+PST[a][sq^56])}
  const kt=PST[mat<2600?7:6];v+=kt[kw]-kt[kb]+(bw>1?30:0)-(bb>1?30:0);return v*s.t}
const cKey=s=>s.b.join("")+s.t+s.c+s.e;

/* ---------------- РУССКИЕ ШАШКИ: 64 поля, белые снизу > 0, дамка ±2 ---------------- */
const dStart=()=>{const b=Array(64).fill(0);for(let i=0;i<64;i++){const r=i>>3;if((r+(i&7))%2){if(r<3)b[i]=-1;if(r>4)b[i]=1}}return{b,t:1}};
const DD=[[-1,-1],[-1,1],[1,-1],[1,1]];
function dCaps(b,t){const out=[];
  const go=(r,c,k,path,eaten,orig)=>{let any=false;for(const[dr,dc]of DD){let y=r+dr,x=c+dc;if(k)while(y>=0&&y<8&&x>=0&&x<8&&!b[y*8+x]){y+=dr;x+=dc}
      if(y<0||y>7||x<0||x>7)continue;const q=y*8+x;if(b[q]*t>=0||eaten.includes(q))continue;let yy=y+dr,xx=x+dc;const land=[];while(yy>=0&&yy<8&&xx>=0&&xx<8&&!b[yy*8+xx]){land.push([yy,xx]);if(!k)break;yy+=dr;xx+=dc}
      if(!land.length)continue;const E=[...eaten,q];
      const cont=land.filter(([a,z])=>k&&more(a,z,true,E));// дамка обязана встать туда, откуда бьёт дальше
      for(const[a,z]of cont.length?cont:land){any=true;const kk=k||a===(t>0?0:7);go(a,z,kk,[...path,a*8+z],E,orig)}}
    if(!any&&eaten.length)out.push({p:path,e:eaten,k})};
  const more=(r,c,k,E)=>{for(const[dr,dc]of DD){let y=r+dr,x=c+dc;if(k)while(y>=0&&y<8&&x>=0&&x<8&&!b[y*8+x]){y+=dr;x+=dc}if(y<0||y>7||x<0||x>7)continue;const q=y*8+x;if(b[q]*t>=0||E.includes(q))continue;const yy=y+dr,xx=x+dc;if(yy>=0&&yy<8&&xx>=0&&xx<8&&!b[yy*8+xx])return true}return false};
  for(let i=0;i<64;i++)if(b[i]*t>0){const v=b[i];b[i]=0;go(i>>3,i&7,Math.abs(v)===2,[i],[],i);b[i]=v}return out}
function dMoves(s){const{b,t}=s,c=dCaps(b,t);if(c.length)return c;const o=[];for(let i=0;i<64;i++){const v=b[i]*t;if(v<=0)continue;const r=i>>3,f=i&7;for(const[dr,dc]of DD){if(v===1&&dr!==-t)continue;let y=r+dr,x=f+dc;while(y>=0&&y<8&&x>=0&&x<8&&!b[y*8+x]){o.push({p:[i,y*8+x],e:[],k:v===2||y===(t>0?0:7)});if(v===1)break;y+=dr;x+=dc}}}return o}
function dMake(s,m){const b=s.b.slice(),a=m.p[0];b[a]=0;m.e.forEach(q=>b[q]=0);b[m.p[m.p.length-1]]=s.t*(m.k?2:1);return{b,t:-s.t}}
function dEval(s){let v=0,n=0;for(let i=0;i<64;i++){const x=s.b[i];if(!x)continue;n++;const r=i>>3,f=i&7;if(x===1)v+=100+(7-r)*3+(r===7?6:0)+(f>1&&f<6?3:0);else if(x===-1)v-=100+r*3+(r===0?6:0)+(f>1&&f<6?3:0);else v+=x>0?310+(r===7-f?14:0):-310-(r===7-f?14:0)}return v*s.t}

/* ---------------- поиск ---------------- */
let stopAt=0,nodes=0;const T0=()=>Date.now();const tick=()=>{if((++nodes&1023)===0&&T0()>stopAt)throw"time"};
function cQ(s,a,b,d){tick();const e=cEval(s);if(e>=b)return e;if(e>a)a=e;if(d<-6)return e;const M=pseudo(s,true).sort((x,y)=>Math.abs(y.v)*10-Math.abs(s.b[y.f])-Math.abs(x.v)*10+Math.abs(s.b[x.f]));
  for(const m of M){const t=s.t,u=cMake(s,m);let v=-1e9;const ok=!att(s.b,king(s.b,t),-t);try{if(ok)v=-cQ(s,-b,-a,d-1)}finally{cUndo(s,m,u)}if(!ok)continue;if(v>=b)return v;if(v>a)a=v}return a}
const TT=new Map();
function cS(s,d,a,b,ply){tick();const chk=inCheck(s);if(chk&&ply<12)d++;if(d<=0)return cQ(s,a,b,0);if(s.h>=100)return 0;
  const k=cKey(s),h=TT.get(k);if(h&&h.d>=d&&ply>0){if(h.g===0||(h.g>0&&h.v>=b)||(h.g<0&&h.v<=a))return h.v}
  const M=pseudo(s);for(const m of M)m.o=h&&h.m===m.f*128+m.t?1e6:m.v?Math.abs(m.v)*100-Math.abs(s.b[m.f])+1e3:m.p?900:0;M.sort((x,y)=>y.o-x.o);let best=-1e9,bm=0,n=0,a0=a;
  for(const m of M){const t=s.t,u=cMake(s,m);let v;const ok=!att(s.b,king(s.b,t),-t);try{if(ok)v=n===0?-cS(s,d-1,-b,-a,ply+1):(v=-cS(s,d-1,-a-1,-a,ply+1),v>a&&v<b?-cS(s,d-1,-b,-a,ply+1):v)}finally{cUndo(s,m,u)}if(!ok)continue;n++;if(v>best){best=v;bm=m.f*128+m.t}if(v>a)a=v;if(a>=b)break}
  if(!n)return chk?-1e5+ply:0;if(TT.size>3e5)TT.clear();TT.set(k,{d,v:best,g:best>=b?1:best<=a0?-1:0,m:bm});return best}
function dS(s,d,a,b){tick();const M=dMoves(s);if(!M.length)return-1e5-d;if(d<=0&&!M[0].e.length)return dEval(s);if(d<-8)return dEval(s);M.sort((x,y)=>y.e.length-x.e.length);let best=-1e9;for(const m of M){const v=-dS(dMake(s,m),d-1,-b,-a);if(v>best)best=v;if(v>a)a=v;if(a>=b)break}return best}
/* сила: глубина и время растут с уровнем, а доля случайных ошибок падает */
const POW=lv=>({d:[1,1,2,2,3,3,4,5,6,8,10][Math.min(10,lv-1)],ms:Math.min(2200,250+lv*170),noise:[160,110,80,55,38,25,16,10,6,3,2][Math.min(10,lv-1)],slip:[.3,.2,.13,.08,.05,.02][lv-1]||0});
function think(game,st,lv,hist){const p=POW(lv);if(game==="checkers")p.d=[1,2,3,4,5,6,8,9,10,12,14][Math.min(10,lv-1)];const ch=game==="chess",s=ch?cFrom(st):st;let M=ch?cMoves(s):dMoves(s);if(!M.length)return null;if(M.length===1)return M[0];M=M.map(m=>[Math.random(),m]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);if(Math.random()<p.slip)return M[0];
  stopAt=T0()+p.ms;nodes=0;TT.clear();const seen=new Set(hist||[]);const nz=M.map(()=>Math.random()*p.noise);let last=null;
  for(let d=1;d<=p.d;d++){try{const r=[];for(let i=0;i<M.length;i++){const m=M[i];let v;if(ch){const u=cMake(s,m);try{v=seen.has(cKey(s))?0:-cS(s,d-1,-1e9,1e9,1)}finally{cUndo(s,m,u)}}else{const n=dMake(s,m);v=-dS(n,d-1,-1e9,1e9);if(seen.has(n.b.join("")+n.t))v*=.5}r.push([v+nz[i],i,v])}
      r.sort((a,b)=>b[0]-a[0]);last=r;if(r[0][2]>9e4)break}catch(e){if(e!=="time")throw e;break}}
  return last?M[last[0][1]]:M[0]}
root.Rules={chess:{from:cFrom,fen:cFen,moves:cMoves,make:cMake,undo:cUndo,check:inCheck,key:cKey,start:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0"},checkers:{start:dStart,moves:dMoves,make:dMake},think};
if(typeof window==="undefined"&&typeof importScripts==="function")root.onmessage=e=>{const{id,game,st,lv,hist}=e.data;root.postMessage({id,m:think(game,st,lv,hist)})};
})(typeof self!=="undefined"?self:globalThis);
