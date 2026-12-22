/* Логические игры: спички, судоку, кроссворд, сканворд, «5 букв», «Связи», сапёр, японский кроссворд, переливание.
   Поля строятся на лету и проверяются решателем: у каждой задачи есть решение, угадывать не нужно. */
(function(){
"use strict";
const {rnd,shuffle,h,btn,rows,geo,pick,add,use,isUsed,fresh}=PLAY,FX=new Proxy({},{get:(_,k)=>(...a)=>PLAY.FX[k](...a)});
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const norm=w=>w.toUpperCase().replace(/Ё/g,"Е");
const bar=(...b)=>{const e=h("div","p-bar");e.append(...b);return e};

/* ================= СПИЧКИ ================= */
/* сегменты цифры: 0 верх, 1 левый верх, 2 правый верх, 3 середина, 4 левый низ, 5 правый низ, 6 низ */
const SEG=[[0,1,2,4,5,6],[2,5],[0,2,3,4,6],[0,2,3,5,6],[1,2,3,5],[0,1,3,5,6],[0,1,3,4,5,6],[0,2,5],[0,1,2,3,4,5,6],[0,1,2,3,5,6]].map(a=>a.reduce((m,x)=>m|1<<x,0));
const bits=x=>{let n=0;while(x){n+=x&1;x>>=1}return n};
const OP={"+":3,"−":1};// бит 0 горизонтальная спичка, бит 1 вертикальная
const enc=(a,o,b,c)=>[...String(a)].map(x=>SEG[x]).concat(OP[o],[...String(b)].map(x=>SEG[x]),[...String(c)].map(x=>SEG[x]));
const dist=(p,q)=>{let r=0,a=0;for(let i=0;i<p.length;i++){r+=bits(p[i]&~q[i]);a+=bits(q[i]&~p[i])}return[r,a]};
const eqList={};
function eqs(la,lb,lc){const k=[la,lb,lc].join();if(eqList[k])return eqList[k];const R=l=>l===1?[0,9]:[10,99],out=[];
  for(let a=R(la)[0];a<=R(la)[1];a++)for(let b=R(lb)[0];b<=R(lb)[1];b++)for(const o of["+","−"]){const c=o==="+"?a+b:a-b;if(c<0||String(c).length!==lc)continue;out.push({a,o,b,c,m:enc(a,o,b,c)})}return eqList[k]=out}
const KIND={move1:[1,1],move2:[2,2],take:[1,0],put:[0,1]};
const TXT={move1:"Переложи одну спичку так, чтобы равенство стало верным.",move2:"Переложи две спички так, чтобы равенство стало верным.",take:"Убери одну спичку так, чтобы равенство стало верным.",put:"Добавь одну спичку так, чтобы равенство стало верным.",max:"Переложи одну спичку так, чтобы получилось самое большое трёхзначное число."};
function genMatch(lv){
  const kinds=lv<2?["move1","take"]:lv<4?["move1","put","take","max"]:lv<7?["move1","move2","max"]:["move2","move1","move2"],k=kinds[rnd(kinds.length)];
  const forms=lv<3?[[1,1,1]]:lv<6?[[1,1,1],[1,1,2],[2,1,1]]:[[2,1,2],[1,1,2],[2,1,1],[2,2,2]];
  if(k==="max"){for(let t=0;t<200;t++){const n=100+rnd(900),p=[...String(n)].map(x=>SEG[x]);let best=0;for(let v=999;v>=100;v--){const q=[...String(v)].map(x=>SEG[x]),[r,a]=dist(p,q);if(r===1&&a===1){best=v;break}}
      if(best>n)return{k,p,q:[...String(best)].map(x=>SEG[x]),lay:[3],sig:"max"+n,ans:`Получилось ${best}. Больше одной спичкой не сделать.`}}}
  const [R,A]=KIND[k==="max"?"move1":k];
  for(let t=0;t<400;t++){const f=forms[rnd(forms.length)],a=f[0]===1?rnd(10):10+rnd(f[1]===2?60:90),b=f[1]===1?rnd(10):10+rnd(60),o=rnd(2)?"+":"−",c=f[2]===1?rnd(10):10+rnd(90);
    if((o==="+"?a+b:a-b)===c)continue;const p=enc(a,o,b,c),sol=eqs(...f).filter(e=>{const d=dist(p,e.m);return d[0]===R&&d[1]===A});
    if(sol.length!==1)continue;if(k==="move2"&&eqs(...f).some(e=>{const d=dist(p,e.m);return d[0]===1&&d[1]===1}))continue;
    const s=sol[0];return{k,p,q:s.m,lay:f,sig:k+[a,o,b,c].join(""),ans:`Верное равенство: ${s.a} ${s.o} ${s.b} = ${s.c}.`}}
  return null}
/* рисунок: спички с головками; в ответе убранные показаны пунктиром, новые другим цветом */
function drawMatch(z,sol){const L=46,g=[];let x=8;const m=z.lay.length===1?[["d",z.lay[0]]]:[["d",z.lay[0]],["o",1],["d",z.lay[1]],["e",1],["d",z.lay[2]]];
  const one=(x1,y1,x2,y2,cls)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),ux=dx/l*5,uy=dy/l*5;return`<g class="m ${cls}"><path d="M${x1+ux} ${y1+uy}L${x2-ux} ${y2-uy}"/><circle cx="${x1+ux}" cy="${y1+uy}" r="5"/></g>`};
  const cls=(was,now)=>!sol?(was?"":null):was&&now?"":was?"gone":now?"new":null;let i=0;
  for(const [t,n] of m)for(let k=0;k<n;k++){
    if(t==="e"){g.push(one(x,60,x+34,60,""),one(x,80,x+34,80,""));x+=50;continue}
    const a=z.p[i],b=z.q[i];i++;
    if(t==="o"){const c1=cls(a&1,b&1),c2=cls(a&2,b&2);if(c2!=null)g.push(one(x+17,52,x+17,88,c2));if(c1!=null)g.push(one(x-1,70,x+35,70,c1));x+=50;continue}
    const P=[[x+4,14,x+L-4,14],[x,18,x,66],[x+L,18,x+L,66],[x+4,70,x+L-4,70],[x,74,x,122],[x+L,74,x+L,122],[x+4,126,x+L-4,126]];
    P.forEach((q,s)=>{const c=cls(a&1<<s,b&1<<s);if(c!=null)g.push(one(...q,c))});x+=L+(k<n-1?18:22)}
  return`<svg class="match" viewBox="0 0 ${x-6} 140" role="img" aria-label="Пример из спичек">${g.join("")}</svg>`}
add({id:"match",t:"logic",inline:true,n:"Задачка со спичками",d:"Посмотри на картинку, реши в уме и проверь себя.",
 run(box,end,ctx){let z=ctx.saved||fresh("match",()=>genMatch(ctx.lv),g=>g.sig);if(!z)return end(null);ctx.save(z);
  const pic=h("div","q-img mt"),q=h("h3","q-q",TXT[z.k]),nt=h("p","q-note",z.k==="max"?"Придумай ответ сам, а потом открой решение.":"Знак «=» трогать нельзя. Придумай ответ сам, а потом открой решение."),act=h("div","q-act");
  pic.innerHTML=drawMatch(z,false);
  act.append(btn("q-next","Показать ответ",()=>{pic.innerHTML=drawMatch(z,true);nt.textContent=z.ans+(z.k==="take"?" Пунктиром показана спичка, которую надо убрать.":z.k==="put"?" Другим цветом показана новая спичка.":" Пунктир показывает, откуда взять спичку, а другой цвет, куда её положить.");
    act.innerHTML="";act.append(btn("q-next","Я решил верно",()=>end("Отлично, ты решил",1,{win:true})),btn("q-next ghost","Не решил",()=>end("Ничего, следующая получится",0,{win:false})))}));
  box.append(pic,q,nt,act);return()=>{}}});

/* ================= СУДОКУ ================= */
function sudokuSolve(b,N,bw,bh,limit,order){// считает решения до limit
  const row=Array(N).fill(0),col=Array(N).fill(0),bx=Array(N).fill(0),B=i=>Math.floor(Math.floor(i/N)/bh)*(N/bw)+Math.floor(i%N/bw);
  b=b.slice();for(let i=0;i<N*N;i++)if(b[i]){const m=1<<b[i];row[i/N|0]|=m;col[i%N]|=m;bx[B(i)]|=m}
  let cnt=0,sol=null;const go=()=>{let bi=-1,bm=0,bn=99;for(let i=0;i<N*N;i++)if(!b[i]){const used=row[i/N|0]|col[i%N]|bx[B(i)];let n=0;for(let v=1;v<=N;v++)if(!(used>>v&1))n++;if(n<bn){bn=n;bi=i;bm=used;if(n<2)break}}
    if(bi<0){cnt++;sol=sol||b.slice();return cnt>=limit}if(!bn)return false;
    let vs=[];for(let v=1;v<=N;v++)if(!(bm>>v&1))vs.push(v);if(order)vs=shuffle(vs);
    for(const v of vs){const m=1<<v,r=bi/N|0,c=bi%N,k=B(bi);b[bi]=v;row[r]|=m;col[c]|=m;bx[k]|=m;const stop=go();b[bi]=0;row[r]&=~m;col[c]&=~m;bx[k]&=~m;if(stop)return true}return false};
  go();return{cnt,sol}}
function genSudoku(lv){const N=lv<3?6:9,bw=3,bh=N/3,g=lv<3?[18,14][lv-1]:Math.max(25,44-(lv-3)*3);
  const sol=sudokuSolve(Array(N*N).fill(0),N,bw,bh,1,true).sol,p=sol.slice();let left=N*N;
  for(const i of shuffle([...p.keys()])){if(left<=g)break;const v=p[i];if(!v)continue;p[i]=0;if(sudokuSolve(p,N,bw,bh,2).cnt>1)p[i]=v;else left--}
  return{N,bh,p,sol,cur:p.slice(),notes:{},hints:0}}
add({id:"sudoku",t:"logic",n:"Судоку",d:"Расставь цифры так, чтобы они не повторялись в строках, столбцах и блоках.",
 how:"Заполни пустые клетки. В каждой строке, в каждом столбце и в каждом выделенном блоке любая цифра встречается только один раз. Нажми на клетку, потом на цифру.",
 run(box,end,ctx){const z=ctx.saved||fresh("sudoku",()=>genSudoku(ctx.lv),g=>g.p.join(""));ctx.save(z);const N=z.N;let sel=-1,note=false,over=false;
  const g=h("div","sud n"+N),pad=h("div","p-pad n"+N);g.style.setProperty("--n",N);
  const cells=z.p.map((v,i)=>{const c=btn("sc"+(v?" fix":""),"",()=>{sel=i;draw()});const r=i/N|0,k=i%N;if(k%3===2&&k<N-1)c.classList.add("br");if(r%z.bh===z.bh-1&&r<N-1)c.classList.add("bb");g.append(c);return c});
  const same=(i,j)=>i!==j&&((i/N|0)===(j/N|0)||i%N===j%N||((i/N|0)/z.bh|0)===((j/N|0)/z.bh|0)&&(i%N/3|0)===(j%N/3|0));
  const draw=()=>{cells.forEach((c,i)=>{const v=z.cur[i];c.innerHTML="";if(v)c.textContent=v;else if(z.notes[i]?.length){const n=h("span","nt",z.notes[i].join(" "));c.append(n)}
      c.classList.toggle("sel",i===sel);c.classList.toggle("peer",sel>=0&&same(i,sel));c.classList.toggle("eq",!!v&&sel>=0&&i!==sel&&v===z.cur[sel]);
      c.classList.toggle("bad",!!v&&z.cur.some((w,j)=>w===v&&same(i,j)))});
    [...pad.children].forEach((b,k)=>{const n=z.cur.filter(v=>v===k+1).length;b.classList.toggle("full",n>=N)});nb.setAttribute("aria-pressed",note)};
  const put=v=>{if(over||sel<0||z.p[sel])return;if(note&&v){const a=z.notes[sel]=z.notes[sel]||[];a.includes(v)?a.splice(a.indexOf(v),1):a.push(v);a.sort();z.cur[sel]=0}
    else{z.cur[sel]=z.cur[sel]===v?0:v;if(v&&z.cur[sel])for(const j in z.notes)if(same(+j,sel))z.notes[j]=z.notes[j].filter(x=>x!==v)}
    ctx.save(z);draw();if(z.cur.every((x,i)=>x===z.sol[i])){over=true;setTimeout(()=>end("Судоку решено",null,{win:z.hints<4,text:z.hints?`Подсказок: ${z.hints}.`:"Без единой подсказки."}),500)}};
  for(let v=1;v<=N;v++)pad.append(btn("pk",String(v),()=>put(v)));
  const nb=btn("p-b","Заметки",()=>{note=!note;draw()}),er=btn("p-b","Стереть",()=>{if(sel>=0&&!z.p[sel]){z.cur[sel]=0;delete z.notes[sel];ctx.save(z);draw()}}),
   hb=btn("p-b","Подсказка",()=>{if(over)return;if(sel<0||z.p[sel]||z.cur[sel]===z.sol[sel]){const e=shuffle([...z.cur.keys()].filter(i=>z.cur[i]!==z.sol[i]));sel=e[0]}const n=note;note=false;z.hints++;z.cur[sel]=0;put(z.sol[sel]);note=n;draw()});
  const key=e=>{if(/^[1-9]$/.test(e.key)&&+e.key<=N)put(+e.key);else if(e.key==="Backspace")er.click();else{const d={ArrowUp:-N,ArrowDown:N,ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();sel=cap((sel<0?0:sel)+d,0,N*N-1);draw()}}};
  document.addEventListener("keydown",key);box.append(g,pad,bar(nb,er,hb));draw();return()=>{over=true;document.removeEventListener("keydown",key)}}});

/* ================= КРОССВОРД И СКАНВОРД ================= */
/* words: [{w,c}], первые важнее. Возвращает плотную сетку не шире maxW */
function weave(words,count,maxW,maxH,scan){let best=null;
  for(let t=0;t<70;t++){const M=new Map(),P=[],k=(r,c)=>r*100+c+5050,at=(r,c)=>M.get(k(r,c));let r0=0,r1=0,c0=0,c1=0;const clue=new Map();
    const pad=scan?1:0;
    const fit=(w,r,c,dr,dc)=>{const L=w.length,er=r+dr*(L-1),ec=c+dc*(L-1);
      if(Math.max(r1,er)-Math.min(r0,r-(dr?pad:0))+1>maxH||Math.max(c1,ec)-Math.min(c0,c-(dc?pad:0))+1>maxW)return -1;
      if(at(r-dr,c-dc)||at(er+dr,ec+dc))return -1;let x=0;
      for(let i=0;i<L;i++){const R=r+dr*i,C=c+dc*i,v=at(R,C);if(scan&&clue.has(k(R,C)))return -1;if(v){if(v.ch!==w[i]||v.d===(dr?1:0)||v.x)return -1;x++}else if(at(R+dc,C+dr)||at(R-dc,C-dr))return -1}
      return x};
    const put=(o,r,c,dr,dc,x)=>{const n=P.length;P.push({w:o.w,c:o.c,key:o.key,r,c0:c,dr,dc});for(let i=0;i<o.w.length;i++){const kk=k(r+dr*i,c+dc*i),v=M.get(kk);if(v)v.x=1;else M.set(kk,{ch:o.w[i],d:dr?1:0})}
      if(scan)clue.set(k(r-dr,c-dc),1);r0=Math.min(r0,r-(dr?pad:0));c0=Math.min(c0,c-(dc?pad:0));r1=Math.max(r1,r+dr*(o.w.length-1));c1=Math.max(c1,c+dc*(o.w.length-1))};
    const list=words.slice(0,count*3).map((w,i)=>[i+rnd(count*2.2),w]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter(o=>o.w.length<=maxW-pad);
    const f=list.findIndex(o=>o.w.length>=5);const first=list.splice(Math.max(0,f),1)[0];if(!first)return null;put(first,0,0,0,1,0);
    for(let pass=0;pass<3&&P.length<count;pass++)for(const o of list){if(P.length>=count)break;if(P.some(p=>p.w===o.w||(o.g&&p.key&&p.key.g===o.g)))continue;let bs=-1,b=[];
      for(const p of P)for(let i=0;i<p.w.length;i++)for(let j=0;j<o.w.length;j++)if(p.w[i]===o.w[j]){const dr=p.dc,dc=p.dr,R=p.r+p.dr*i-dr*j,C=p.c0+p.dc*i-dc*j,x=fit(o.w,R,C,dr,dc);
        if(x>0){const area=(Math.max(r1,R+dr*(o.w.length-1))-Math.min(r0,R)+1)*(Math.max(c1,C+dc*(o.w.length-1))-Math.min(c0,C)+1),s=x*30-area*.6+rnd(5)+100;if(s>bs){bs=s;b=[R,C,dr,dc,x]}}}
      if(b.length)put(o,...b)}
    const area=(r1-r0+1)*(c1-c0+1),sc=P.length*12+M.size/area*30;if(!best||sc>best.sc)best={sc,P:P.map(p=>({...p,r:p.r-r0,c0:p.c0-c0})),H:r1-r0+1,W:c1-c0+1};if(best.P.length>=count&&t>25)break}
  return best}
const KB=["ЙЦУКЕНГШЩЗХЪ","ФЫВАПРОЛДЖЭ","ЯЧСМИТЬБЮ"];
function keyboard(on,marks){const w=h("div","kb");KB.forEach((r,i)=>{const e=h("div","kr");[...r].forEach(c=>{const b=btn("kk",c,()=>on(c));if(marks)marks[c]=b;e.append(b)});if(i===2){const b=btn("kk wide","⌫",()=>on("⌫"));b.setAttribute("aria-label","Стереть");e.append(b)}w.append(e)});return w}
const phys=on=>{const f=e=>{if(e.ctrlKey||e.metaKey)return;const c=norm(e.key);if(/^[А-Я]$/.test(c))on(c);else if(e.key==="Backspace")on("⌫");else if(e.key==="Enter")on("⏎")};document.addEventListener("keydown",f);return()=>document.removeEventListener("keydown",f)};
/* подсказка может начинаться с картинки: в клетке видна картинка, под полем картинка и слова */
const PIC=/^(\p{Extended_Pictographic}\uFE0F?|√) /u;
function runCross(box,end,ctx,z,scan){let cur=0,pos=0,over=false,seen=0;const W=z.W,H=z.H,K=(r,c)=>r*W+c,cells=new Map(),ans=new Map(),at=new Map();
  z.P.forEach((p,n)=>{for(let i=0;i<p.w.length;i++){const k=K(p.r+p.dr*i,p.c0+p.dc*i);ans.set(k,p.w[i]);(at.get(k)||at.set(k,[]).get(k)).push([n,i])}});
  const keys=p=>[...p.w].map((_,i)=>K(p.r+p.dr*i,p.c0+p.dc*i)),ok=p=>keys(p).every(k=>z.v[k]===ans.get(k));
  const g=h("div",scan?"cw scan":"cw");g.style.setProperty("--w",W);g.style.setProperty("--r",(W/H).toFixed(3));g.lang="ru";const starts={},cl={};let num=0;
  z.P.map((p,n)=>[K(p.r,p.c0),n]).sort((a,b)=>a[0]-b[0]).forEach(([k])=>{if(!starts[k])starts[k]=++num});
  if(scan)z.P.forEach((p,n)=>{const k=K(p.r-p.dr,p.c0-p.dc);(cl[k]=cl[k]||[]).push(n)});
  for(let r=0;r<H;r++)for(let c=0;c<W;c++){const k=K(r,c);
    if(ans.has(k)){const b=btn("cc","",()=>{const o=at.get(k),same=o.find(x=>x[0]===cur);if(same&&pos===same[1]&&o.length>1){const x=o.find(y=>y[0]!==cur);[cur,pos]=x}else[cur,pos]=same||o[0];draw()});if(!scan&&starts[k])b.append(h("i","",String(starts[k])));b.append(h("b"));cells.set(k,b);g.append(b)}
    else if(cl[k]){const b=h("div","cq"+(cl[k].length>1?" dbl":""));cl[k].sort((x,y)=>z.P[x].dr-z.P[y].dr).forEach(n=>{const p=z.P[n],pic=p.c.match(PIC),q=btn(pic?"em":"",pic?pic[1]:p.c,()=>{cur=n;pos=0;const f=keys(p).findIndex(x=>!z.v[x]);if(f>0)pos=f;draw()});q.dataset.n=n;q.append(h("u","",p.dr?"▼":"▶"));q.setAttribute("aria-label",p.c);b.append(q)});g.append(b)}
    else g.append(h("div","ce"))}
  const clue=h("div","cl"),ct=h("div","ct");const prev=btn("cn","‹",()=>step(-1)),nx=btn("cn","›",()=>step(1));prev.setAttribute("aria-label","Предыдущий вопрос");nx.setAttribute("aria-label","Следующий вопрос");clue.append(prev,ct,nx);
  const step=d=>{const n=z.P.length;for(let i=1;i<=n;i++){const x=(cur+d*i+n*n)%n;if(!ok(z.P[x])){cur=x;break}}pos=Math.max(0,keys(z.P[cur]).findIndex(k=>!z.v[k]));draw()};
  const draw=()=>{const p=z.P[cur],ks=keys(p);cells.forEach((b,k)=>{b.lastChild.textContent=z.v[k]||"";b.classList.toggle("in",ks.includes(k));b.classList.toggle("sel",ks[pos]===k);
      b.classList.toggle("ok",at.get(k).some(([n])=>ok(z.P[n])))});
    g.querySelectorAll("[data-n]").forEach(q=>{q.classList.toggle("on",+q.dataset.n===cur);q.classList.toggle("dn",ok(z.P[q.dataset.n]))});
    const sc=cells.get(ks[pos]),dk=g.closest(".g-box")?.querySelector(".dock");if(sc&&dk&&seen++){const a=sc.getBoundingClientRect(),y=dk.getBoundingClientRect().top;if(a.bottom>y-4||a.top<60)sc.scrollIntoView({block:"center",behavior:"smooth"})}
    ct.innerHTML="";ct.append(h("b","",p.c),h("span","",`${p.w.length} ${PLAY.plural(p.w.length,"буква","буквы","букв")}, ${p.dr?"по вертикали":"по горизонтали"}${scan?"":", № "+starts[K(p.r,p.c0)]}`))};
  const on=c=>{if(over)return;const p=z.P[cur],ks=keys(p),lock=k=>at.get(k).some(([n])=>ok(z.P[n]));
    if(c==="⌫"){if(!z.v[ks[pos]]&&pos>0)pos--;if(!lock(ks[pos]))delete z.v[ks[pos]];ctx.save(z);return draw()}if(c==="⏎")return step(1);
    if(!lock(ks[pos]))z.v[ks[pos]]=c;after()};
  const after=()=>{const p=z.P[cur],ks=keys(p);ctx.save(z);if(z.P.every(ok)){over=true;draw();setTimeout(()=>end(scan?"Сканворд разгадан":"Кроссворд разгадан",null,{win:z.hints<=z.P.length/2,text:`Слов: ${z.P.length}. Подсказок: ${z.hints}.`}),600);return}
    if(ok(p)){FX.clear(z.P.filter(ok).length%6);step(1);return}const f=ks.findIndex((k,i)=>i>pos&&!z.v[k]),e=ks.findIndex(k=>!z.v[k]);if(e<0){FX.bad();g.classList.add("shake");setTimeout(()=>g.classList.remove("shake"),300);pos=Math.min(ks.length-1,pos+1)}else pos=f>=0?f:e;draw()};
  const hb=btn("p-b","Открыть букву",()=>{if(over)return;const ks=keys(z.P[cur]);if(z.v[ks[pos]]===ans.get(ks[pos]))pos=ks.findIndex(k=>z.v[k]!==ans.get(k));if(pos<0)return step(1);z.hints++;z.v[ks[pos]]=ans.get(ks[pos]);after()});
  const wrap=h("div","cwrap"),top=h("div","c-top"),dock=h("div","dock");top.append(h("div","caps",z.th?(z.th.includes(";")?"Темы: ":"Тема: ")+z.th:`Слов на поле: ${z.P.length}`),hb);wrap.append(g);dock.append(clue,keyboard(on));const off=phys(on);box.append(top,wrap,dock);step(0);if(ok(z.P[0]))step(1);else{cur=0;pos=Math.max(0,keys(z.P[0]).findIndex(k=>!z.v[k]));draw()}
  return()=>{over=true;off()}}
const pure=w=>/^[А-Я]{3,9}$/.test(norm(w));
/* темы: сначала простые и всем знакомые, потом сложнее; через раз кроссворд про страны */
async function genCross(lv){const n=Math.min(15,4+lv),T=[];for(const l of await rows("themes")){if(l[0]==="="){const [d,t]=l.slice(1).split("|");T.push({d:+d,t,w:[]})}else{const [w,c]=l.split("|"),o=T[T.length-1];if(pure(w))o.w.push({w:norm(w),c,d:o.d,key:o.t+w})}}
  const left=T.map(t=>({...t,w:t.w.filter(x=>!isUsed("cross",x.key))})).filter(t=>t.w.length>=8).map(t=>[Math.abs(t.d-PLAY.target("cross"))+Math.random()*.9,t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  if(left.length&&lv%3!==0){const t=left[0];let W=t.w;const m=left.find(x=>x!==t&&x.d<=t.d+1);/* большим кроссвордам нужно две темы */const mix=W.length<n*1.5&&m;if(mix)W=W.concat(m.w);
    const g=crossFrom("cross",W,Math.min(n,Math.floor(W.length*.7)),10,lv<6?11:14,false);if(g){g.th=mix?`${t.t}; ${m.t.toLowerCase()}`:t.t;return g}}
  const L=await geo(),by=c=>L.find(x=>x.c===c),items=[];
  for(const x of L){if(pure(x.n)){const nb=(x.nb||[]).map(k=>by(k).n);let c=`Страна, столица которой ${x.cap}`;if(x.cap===x.n)c=`${x.part}: страна и столица называются одинаково`;else if(lv>3&&nb.length>2&&rnd(2))c=`Страна, которая граничит со странами: ${shuffle(nb).slice(0,3).join(", ")}`;items.push({w:norm(x.n),c,d:x.d,g:x.c,key:"n"+x.c})}
    if(pure(x.cap)&&x.cap!==x.n&&!["IL","PS"].includes(x.c))items.push({w:norm(x.cap),c:`Столица страны ${x.n}`,d:x.d+.5,g:x.c,key:"c"+x.c})}
  const g=crossFrom("cross",items,n,10,lv<6?11:14,false);if(g)g.th="Страны и столицы";return g}
async function genScan(lv){const items=(await rows("words")).map(l=>{const [d,w,c]=l.split("|");return{d:+d,w:norm(w),c,key:w}}).filter(x=>x.w.length<9&&(PIC.test(x.c)||x.c.length<25&&x.c.split(/[ -]/).every(q=>q.length<11)));/* вопрос должен помещаться в клетку */
  return crossFrom("scan",items,Math.min(17,5+lv),8,Math.min(15,8+Math.ceil(lv*.7)),true)}
function crossFrom(id,items,n,W,H,scan){const S=pick(id,items,Math.min(n*3,60),x=>x.key);if(S.length<n)return null;
  const mix=shuffle(S).sort((a,b)=>Math.floor(a.d/2)-Math.floor(b.d/2)).map(x=>({...x}));const g=weave(mix,n,W,H,scan);if(!g||g.P.length<4)return null;g.P.forEach(p=>use(id,p.key));g.P.sort((a,b)=>a.r-b.r||a.c0-b.c0);return{P:g.P,W:g.W,H:g.H,v:{},hints:0}}
const crossGame=(id,gen,scan)=>(box,end,ctx)=>{let stop=null,dead=false;const go=z=>{if(dead)return;if(!z){PLAY.exhausted(id);return end(null)}ctx.save(z);box.querySelector(".q-load")?.remove();stop=runCross(box,end,ctx,z,scan)};
  if(ctx.saved)go(ctx.saved);else{box.append(h("p","q-load","Составляю новое поле…"));setTimeout(()=>gen(ctx.lv).then(go).catch(()=>{const p=box.querySelector(".q-load");if(p)p.textContent="Не получилось загрузить слова. Проверь интернет и открой игру ещё раз."}),30)}return()=>{dead=true;stop&&stop()}};
add({id:"cross",t:"logic",n:"Кроссворд",d:"Разгадай слова на одну тему. Сначала 5–6 слов, потом больше и сложнее.",
 how:"Нажми на клетку, прочитай вопрос под полем и впиши слово буквами с клавиатуры. Верное слово станет зелёным. Буква Ё пишется как Е.",run:crossGame("cross",genCross,false)});
add({id:"scan",t:"logic",n:"Сканворд",d:"Вопросы и картинки прямо в клетках. Стрелка показывает, куда писать слово.",
 how:"Нажми на клетку с вопросом. Стрелка показывает, куда писать ответ: вправо или вниз. Полный вопрос всегда виден под полем. Буква Ё пишется как Е.",run:crossGame("scan",genScan,true)});

/* ================= 5 БУКВ ================= */
add({id:"five",t:"logic",n:"5 букв",d:"Отгадай загаданное слово за шесть попыток. Цвета букв подскажут.",
 how:"Напиши любое слово из пяти букв и нажми «Проверить». Зелёная буква стоит на своём месте. Жёлтая есть в слове, но стоит не там. Серой буквы в слове нет.",
 run(box,end,ctx){let over=false,off=()=>{};const start=async()=>{let z=ctx.saved;if(!z){const L=(await rows("five")).flatMap(l=>{const [d,w]=l.split("|");return w.split(" ").map(x=>({d:+d,w:norm(x)}))}).filter(x=>x.w.length===5);const s=pick("five",L,4,x=>x.w)[0];if(!s){PLAY.exhausted("five");return end(null)}use("five",s.w);z={w:s.w,t:[],c:""};ctx.save(z)}
   if(over)return;const g=h("div","wd"),marks={},rowsE=Array.from({length:6},()=>{const r=h("div","wr");for(let i=0;i<5;i++)r.append(h("div","wc"));g.append(r);return r}),msg=h("p","p-msg");
   const judge=t=>{const r=Array(5).fill("no"),left=[...z.w];[...t].forEach((c,i)=>{if(c===z.w[i]){r[i]="ok";left[i]=""}});[...t].forEach((c,i)=>{if(r[i]!=="ok"&&left.includes(c)){r[i]="near";left[left.indexOf(c)]=""}});return r};
   const draw=()=>{rowsE.forEach((r,n)=>{const t=z.t[n]||(n===z.t.length?z.c:""),j=z.t[n]&&judge(t);[...r.children].forEach((c,i)=>{c.textContent=t[i]||"";c.className="wc"+(j?" "+j[i]:t[i]?" in":"")})});
     for(const t of z.t)judge(t).forEach((x,i)=>{const b=marks[t[i]];if(b&&!b.classList.contains("ok")){if(x==="ok"){b.classList.remove("near","no")}if(!(x==="no"&&b.classList.contains("near")))b.classList.add(x)}})};
   const check=()=>{if(over)return;if(z.c.length<5){msg.textContent="Нужно слово ровно из пяти букв.";return}msg.textContent="";z.t.push(z.c);const win=z.c===z.w;z.c="";ctx.save(z);draw();if(win||z.t.length>5){over=true;const F=rows("fivefact").then(L=>L.find(l=>l.startsWith(z.w+"|"))?.split("|")[1]||"",()=>"");setTimeout(()=>F.then(f=>end(win?`Угадано с ${z.t.length}-й попытки`:"Попытки закончились",null,{win,text:`${z.w}. ${f}`})),900)}};
   const on=c=>{if(over)return;if(c==="⏎")return check();if(c==="⌫")z.c=z.c.slice(0,-1);else if(z.c.length<5)z.c+=c;ctx.save(z);draw()};
   off=phys(on);box.append(g,msg,keyboard(on,marks),bar(btn("p-b main","Проверить",check)));draw()};
  start().catch(()=>box.append(h("p","q-load","Слова не загрузились. Проверь интернет.")));return()=>{over=true;off()}}});

/* ================= СВЯЗИ ================= */
const catRows=async()=>(await rows("cats")).map(l=>{const [d,n,w]=l.split("|");return{d:+d,n,w:w.split(",")}});
/* n категорий без общих слов; каждую можно встретить дважды, но с другими словами */
async function pickCats(id,n,size,lv){const C=(await catRows()).flatMap(c=>[0,1].map(p=>({d:c.d+p*.4,n:c.n,all:c.w,w:c.w.slice(p*4,p*4+size),key:c.n+p}))).filter(c=>c.w.length===size&&c.w.every(w=>w.length<14));
  const L=C.filter(c=>!isUsed(id,c.key)).map(c=>[Math.abs(c.d-PLAY.target(id))+Math.random()*1.2,c]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),out=[];
  for(const c of L){if(out.length===n)break;if(out.every(o=>o.n!==c.n&&!o.all.some(w=>c.w.includes(w))&&!c.all.some(w=>o.w.includes(w))))out.push(c)}
  if(out.length<n)return null;out.forEach(c=>use(id,c.key));return out.map(c=>({n:c.n,w:c.w}))}
add({id:"links",t:"logic",n:"Связи",d:"Перед тобой 16 слов. Раздели их на 4 группы по смыслу.",
 how:"Найди четыре слова, которые связаны общей темой, выдели их и нажми «Проверить». Всего групп четыре, лишних слов нет. Ошибиться можно четыре раза.",
 run(box,end,ctx){let over=false;const go=z=>{if(over)return;if(!z){PLAY.exhausted("links");return end(null)}ctx.save(z);let sel=[];const g=h("div","lk"),msg=h("p","p-msg");
   const draw=()=>{g.innerHTML="";z.f.forEach(i=>{const c=h("div","lf c"+i);c.append(h("b","",z.C[i].n),h("span","",z.C[i].w.join(", ")));g.append(c)});
     z.o.filter(w=>!z.f.some(i=>z.C[i].w.includes(w))).forEach(w=>{const b=btn("lw"+(sel.includes(w)?" on":"")+(w.length>9?" sm":""),w,()=>{if(over)return;sel.includes(w)?sel=sel.filter(x=>x!==w):sel.length<4&&sel.push(w);draw()});g.append(b)});
     msg.textContent=msg.dataset.t||`Можно ошибиться ещё ${z.m} ${PLAY.plural(z.m,"раз","раза","раз")}.`};
   const check=()=>{if(over)return;if(sel.length<4){msg.dataset.t="Выбери четыре слова.";draw();return}const i=z.C.findIndex(c=>sel.every(w=>c.w.includes(w)));msg.dataset.t="";
     if(i>=0){FX.clear(z.f.length+1);z.f.push(i);sel=[]}else{FX.bad();z.m--;const near=z.C.some(c=>sel.filter(w=>c.w.includes(w)).length===3);msg.dataset.t=near?`Почти: три слова из одной группы. Осталось ошибок: ${z.m}.`:`Это не группа. Осталось ошибок: ${z.m}.`;g.classList.add("shake");setTimeout(()=>g.classList.remove("shake"),300)}
     ctx.save(z);if(z.f.length===4||z.m<1){over=true;const win=z.m>0;z.C.forEach((_,k)=>z.f.includes(k)||z.f.push(k));sel=[];msg.dataset.t=win?"Все группы найдены.":"Ошибки закончились. Вот верные группы.";draw();chk.replaceWith(btn("p-b main","Итог",()=>end(win?"Все связи найдены":"В этот раз не вышло",null,{win})));return}draw()};
   const chk=btn("p-b main","Проверить",check);box.append(g,msg,bar(btn("p-b","Перемешать",()=>{z.o=shuffle(z.o);draw()}),chk));draw()};
  if(ctx.saved)go(ctx.saved);else pickCats("links",4,4,ctx.lv).then(C=>go(C&&{C,o:shuffle(C.flatMap(c=>c.w)),f:[],m:4})).catch(()=>box.append(h("p","q-load","Слова не загрузились. Проверь интернет.")));return()=>{over=true}}});
PLAY.pickCats=pickCats;PLAY.crossFrom=crossFrom;PLAY.crossGame=crossGame;PLAY.pure=pure;PLAY.norm=norm;

/* ================= САПЁР (без угадывания) ================= */
const nbr=(i,W,H)=>{const r=i/W|0,c=i%W,o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&r+a>=0&&r+a<H&&c+b>=0&&c+b<W)o.push((r+a)*W+c+b);return o};
function genMines(lv){const W=lv<3?7:lv<6?8:9,H=lv<3?8:lv<6?10:12,n=Math.round(W*H*Math.min(.2,.115+lv*.01)),N=W*H,s=(H>>1)*W+(W>>1);
  for(let t=0;t<400;t++){const safe=new Set([s,...nbr(s,W,H)]),m=new Set(shuffle([...Array(N).keys()].filter(i=>!safe.has(i))).slice(0,n)),num=i=>nbr(i,W,H).filter(j=>m.has(j)).length;
    const op=new Set(),fl=new Set(),open=i=>{const q=[i];while(q.length){const x=q.pop();if(op.has(x))continue;op.add(x);if(!num(x))q.push(...nbr(x,W,H).filter(j=>!op.has(j)))}};open(s);let go=true;
    while(go&&op.size<N-n){go=false;const R=[];for(const i of op){const u=nbr(i,W,H).filter(j=>!op.has(j)&&!fl.has(j)),k=num(i)-nbr(i,W,H).filter(j=>fl.has(j)).length;if(!u.length)continue;if(!k){u.forEach(open);go=true;break}if(k===u.length){u.forEach(j=>fl.add(j));go=true;break}R.push([u,k])}
      if(!go)for(const [a,x] of R){for(const [b,y] of R){if(a===b||!a.every(j=>b.includes(j))||a.length===b.length)continue;const d=b.filter(j=>!a.includes(j));if(y===x){d.forEach(open);go=true;break}if(y-x===d.length){d.forEach(j=>fl.add(j));go=true;break}}if(go)break}}
    if(op.size===N-n)return{W,H,m:[...m].sort((a,b)=>a-b),s,op:[],fl:[]}}
  return null}
add({id:"mines",t:"logic",n:"Сапёр",d:"Найди все мины по числам. Поле всегда решается логикой, без угадывания.",
 how:"Число показывает, сколько мин прячется в соседних клетках вокруг него. Открой все клетки без мин. Чтобы отметить мину, включи режим «Флажок» или задержи палец на клетке.",
 run(box,end,ctx){const z=ctx.saved||fresh("mines",()=>genMines(ctx.lv),g=>g.W+":"+g.m.join());ctx.save(z);const {W,H}=z,M=new Set(z.m),num=i=>nbr(i,W,H).filter(j=>M.has(j)).length;let flag=false,over=false,tm;
  const g=h("div","mn");g.style.setProperty("--w",W);const msg=h("p","p-msg");
  const open=i=>{const q=[i];while(q.length){const x=q.pop();if(z.op.includes(x))continue;z.op.push(x);z.fl=z.fl.filter(f=>f!==x);if(!num(x))q.push(...nbr(x,W,H).filter(j=>!z.op.includes(j)))}};
  const mark=i=>{if(over||z.op.includes(i))return;z.fl.includes(i)?z.fl=z.fl.filter(x=>x!==i):z.fl.push(i);ctx.save(z);draw()};
  const tap=i=>{if(over)return;if(z.op.includes(i)){const fs=nbr(i,W,H).filter(j=>z.fl.includes(j)).length;if(fs&&fs===num(i)){for(const j of nbr(i,W,H))if(!z.fl.includes(j)&&!z.op.includes(j)){if(M.has(j))return boom(j);open(j)}}}else if(flag)return mark(i);else if(z.fl.includes(i))return;else if(M.has(i))return boom(i);else{open(i);FX.slide()}
    ctx.save(z);draw();if(z.op.length===W*H-M.size){over=true;setTimeout(()=>end("Все мины найдены",null,{win:true}),500)}};
  const boom=i=>{over=true;FX.bad();draw();M.forEach(j=>{cs[j].className="mc mine"+(j===i?" hit":"");cs[j].textContent="✹"});setTimeout(()=>end("Мина! В этот раз не вышло",null,{win:false,text:"Следующее поле будет другим, той же сложности."}),1300)};
  const cs=Array.from({length:W*H},(_,i)=>{const b=btn("mc","",()=>{if(b.lp){b.lp=0;return}tap(i)});b.onpointerdown=()=>{b.lp=0;tm=setTimeout(()=>{b.lp=1;mark(i)},420)};b.onpointerup=b.onpointerleave=()=>clearTimeout(tm);b.oncontextmenu=e=>{e.preventDefault()};g.append(b);return b});
  const fb=btn("p-b","Флажок",()=>{flag=!flag;draw()});
  const draw=()=>{cs.forEach((b,i)=>{const o=z.op.includes(i),n=o?num(i):0;b.className="mc"+(o?" op n"+n:"")+(z.fl.includes(i)?" fl":"");b.textContent=o?(n||""):z.fl.includes(i)?"⚑":"";b.setAttribute("aria-label",o?`Рядом мин: ${n}`:z.fl.includes(i)?"Флажок":"Закрытая клетка")});fb.setAttribute("aria-pressed",flag);msg.textContent=`Мин на поле: ${M.size}. Флажков: ${z.fl.length}.`};
  if(!z.op.length)open(z.s);box.append(g,msg,bar(fb));draw();return()=>{over=true;clearTimeout(tm)}}});

/* ================= ЯПОНСКИЙ КРОССВОРД ================= */
const runs=a=>{const o=[];let n=0;for(const x of a)x?n++:n&&(o.push(n),n=0);if(n)o.push(n);return o.length?o:[0]};
const lineCache={};const lines=(R,N)=>{const k=N+":"+R;if(lineCache[k])return lineCache[k];const out=[],go=(a,i)=>{if(i===R.length){out.push(a.concat(Array(N-a.length).fill(0)));return}const rest=R.slice(i+1).reduce((s,x)=>s+x+1,0);for(let g=0;a.length+g+R[i]+rest<=N;g++){let b=a.concat(Array(g).fill(0),Array(R[i]).fill(1));if(i<R.length-1)b.push(0);go(b,i+1)}};R[0]===0?out.push(Array(N).fill(0)):go([],0);return lineCache[k]=out};
function nonoOk(R,C,N){const g=Array(N*N).fill(-1);let ch=true;while(ch){ch=false;for(let t=0;t<2;t++)for(let l=0;l<N;l++){const ix=Array.from({length:N},(_,i)=>t?i*N+l:l*N+i),L=lines((t?C:R)[l],N).filter(a=>a.every((x,i)=>g[ix[i]]<0||g[ix[i]]===x));if(!L.length)return false;ix.forEach((k,i)=>{if(g[k]<0&&L.every(a=>a[i]===L[0][i])){g[k]=L[0][i];ch=true}})}}return g.every(x=>x>=0)}
function genNono(lv){const N=lv<3?5:lv<5?7:lv<8?8:10;for(let t=0;t<600;t++){const g=Array(N*N).fill(0),p=.5+Math.random()*.16;for(let r=0;r<N;r++)for(let c=0;c<Math.ceil(N/2);c++){const near=r?g[(r-1)*N+c]:0,v=Math.random()<p+(near?.13:-.08)+(c>N/4?.1:-.1)?1:0;g[r*N+c]=g[r*N+N-1-c]=v}
    if(N>7&&rnd(2))for(let i=0;i<3;i++){const k=rnd(N*N);g[k]=1-g[k]}
    const R=[],C=[];for(let i=0;i<N;i++){R.push(runs(g.slice(i*N,i*N+N)));C.push(runs(Array.from({length:N},(_,r)=>g[r*N+i])))}if([...R,...C].filter(x=>!x[0]).length>1)continue;if(nonoOk(R,C,N))return{N,g,R,C,v:Array(N*N).fill(0)}}return null}
add({id:"nono",t:"logic",n:"Японский кроссворд",d:"Закрась клетки по числам, и появится узор.",
 how:"Числа у строк и столбцов говорят, сколько клеток подряд закрашено. Например, «3 1» значит: три подряд, потом промежуток, потом одна. Нажми один раз, чтобы закрасить клетку, второй раз, чтобы поставить крестик «здесь пусто».",
 run(box,end,ctx){const z=ctx.saved||fresh("nono",()=>genNono(ctx.lv),g=>g.g.join(""));ctx.save(z);const N=z.N;let over=false,brush=null;const g=h("div","nn");g.style.setProperty("--n",N);g.append(h("div"));
  const line=(t,l)=>Array.from({length:N},(_,i)=>z.v[t?i*N+l:l*N+i]===1),C=z.C.map(a=>{const e=h("div","nh");a.forEach(x=>e.append(h("span","",x)));g.append(e);return e}),R=[],cs=[];
  for(let r=0;r<N;r++){const e=h("div","nv");z.R[r].forEach(x=>e.append(h("span","",x)));g.append(e);R.push(e);for(let c=0;c<N;c++){const i=r*N+c,b=h("div","nc");b.dataset.i=i;if(c%5===4&&c<N-1)b.classList.add("br");if(r%5===4&&r<N-1)b.classList.add("bb");g.append(b);cs.push(b)}}
  const draw=()=>{cs.forEach((b,i)=>{b.classList.toggle("on",z.v[i]===1);b.classList.toggle("x",z.v[i]===2)});for(let i=0;i<N;i++){R[i].classList.toggle("dn",runs(line(0,i)).join()===z.R[i].join());C[i].classList.toggle("dn",runs(line(1,i)).join()===z.C[i].join())}};
  const paint=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest(".nc");if(!b||over||brush==null||!g.contains(b))return;if(z.v[b.dataset.i]!==brush){z.v[b.dataset.i]=brush;FX.pick();draw()}};
  g.onpointerdown=e=>{const b=e.target.closest(".nc");if(!b||over)return;e.preventDefault();brush=(z.v[b.dataset.i]+1)%3;paint(e)};g.onpointermove=e=>{if(brush!=null)paint(e)};
  const up=()=>{if(brush==null)return;brush=null;ctx.save(z);if(!over&&[...R,...C].every(e=>e.classList.contains("dn"))){over=true;g.classList.add("won");setTimeout(()=>end("Узор собран",null,{win:true}),1100)}};
  addEventListener("pointerup",up);addEventListener("pointercancel",up);box.append(g,bar(btn("p-b","Очистить поле",()=>{if(over)return;z.v.fill(0);ctx.save(z);draw()}),btn("p-b","Подсказка",()=>{if(over)return;const w=[...z.v.keys()].filter(i=>(z.v[i]===1)!==(z.g[i]===1));if(w.length){const i=w[rnd(w.length)];z.v[i]=z.g[i]?1:2;brush=0;draw();up()}})));draw();
  return()=>{over=true;removeEventListener("pointerup",up);removeEventListener("pointercancel",up)}}});

/* ================= ПЕРЕЛИВАНИЕ ================= */
const COL=["#e5383b","#2f6fed","#ffc21a","#1f9d5a","#8b45d9","#ff8a1f","#19b5c9","#f277b6","#7a4a21","#5c6470"];
const topRun=t=>{let n=0;while(n<t.length&&t[t.length-1-n]===t[t.length-1])n++;return n};
const pour=(T,a,b)=>{const A=T[a],B=T[b];if(a===b||!A.length||B.length>3||(B.length&&B[B.length-1]!==A[A.length-1]))return 0;const n=Math.min(topRun(A),4-B.length);for(let i=0;i<n;i++)B.push(A.pop());return n};
const wdone=T=>T.every(t=>!t.length||t.length===4&&topRun(t)===4);
function waterSolve(T0){const seen=new Set();let bud=20000;const go=(T,d)=>{if(wdone(T))return d;if(--bud<0||d>90)return 0;const k=T.map(t=>t.join("")).sort().join("|");if(seen.has(k))return 0;seen.add(k);const mv=[];
    for(let a=0;a<T.length;a++){const A=T[a];if(!A.length||A.length===4&&topRun(A)===4)continue;let em=false;for(let b=0;b<T.length;b++){if(a===b)continue;const B=T[b];if(!B.length){if(em||topRun(A)===A.length)continue;em=true;mv.push([1,a,b])}else if(B.length<4&&B[B.length-1]===A[A.length-1])mv.push([topRun(A)<=4-B.length?5:0,a,b])}}
    mv.sort((x,y)=>y[0]-x[0]);for(const [,a,b] of mv){const U=T.map(t=>t.slice());pour(U,a,b);const r=go(U,d+1);if(r)return r}return 0};return go(T0,0)}
function genWater(lv){const n=Math.min(10,3+lv);for(let t=0;t<60;t++){const b=shuffle(Array.from({length:n*4},(_,i)=>i%n)),T=Array.from({length:n},(_,i)=>b.slice(i*4,i*4+4));T.push([],[]);if(T.some(x=>x.length&&topRun(x)===4))continue;if(waterSolve(T))return{T,s:T.map(x=>x.slice()),mv:0,un:[]}}return null}
add({id:"water",t:"logic",n:"Переливание",d:"Разлей цвета по колбам так, чтобы в каждой остался только один.",
 how:"Нажми на колбу, из которой льёшь, потом на ту, в которую льёшь. Лить можно в пустую колбу или на такой же цвет, если есть место. Цель: в каждой колбе только один цвет.",
 run(box,end,ctx){const z=ctx.saved||fresh("water",()=>genWater(ctx.lv),g=>g.T.map(t=>t.join("")).join("|"));ctx.save(z);let sel=-1,over=false,busy=false,tm=[];const g=h("div","wt"+(z.T.length>8?" sm":"")),msg=h("p","p-msg"),later=(f,d)=>tm.push(setTimeout(f,d));
  const tubes=z.T.map((_,i)=>{const b=btn("tb2","",()=>tap(i));b.setAttribute("aria-label",`Колба ${i+1}`);g.append(b);return b}),lay=c=>{const e=h("i");e.style.background=COL[c];return e};
  const marks=()=>{tubes.forEach((b,i)=>{const t=z.T[i];b.classList.toggle("sel",i===sel);b.classList.toggle("dn",t.length===4&&topRun(t)===4)});msg.textContent=`Ходов: ${z.mv}`},draw=()=>{tubes.forEach((b,i)=>{b.style.transform="";b.replaceChildren(...z.T[i].map(lay))});marks()};
  /* колба подъезжает к соседней, наклоняется, и цвет перетекает струёй */
  const flow=(a,b,n,c)=>{busy=true;const A=tubes[a],B=tubes[b],ra=A.getBoundingClientRect(),rb=B.getBoundingClientRect(),side=ra.left<=rb.left?-1:1,dx=rb.left-ra.left+side*(rb.width*.72),dy=rb.top-ra.top-rb.height*.42;A.style.zIndex=5;A.style.transition="transform .24s var(--out)";A.classList.remove("sel");A.style.transform=`translate(${dx-(0)}px,${dy}px) rotate(${-side*62}deg)`;
    later(()=>{PLAY.FX.pour();const w=h("u");w.style.cssText=`background:${COL[c]};left:${rb.left-g.getBoundingClientRect().left+rb.width/2-3}px;top:${rb.top-g.getBoundingClientRect().top-10}px;height:${rb.height*(1-.225*(z.T[b].length-n))}px`;g.append(w);[...A.children].slice(-n).forEach(e=>e.style.height=0);for(let k=0;k<n;k++){const e=lay(c);e.style.height=0;B.append(e);requestAnimationFrame(()=>requestAnimationFrame(()=>e.style.height=""))}
      later(()=>{w.remove();A.style.transform="";later(()=>{A.style.zIndex=A.style.transition="";busy=false;draw();if(z.T[b].length===4&&topRun(z.T[b])===4)PLAY.FX.clear(3);if(wdone(z.T)&&!over){over=true;setTimeout(()=>end("Все цвета разлиты",null,{win:true,text:`Ходов: ${z.mv}.`}),600)}},200)},330)},230)};
  const tap=i=>{if(over||busy)return;if(sel<0){if(z.T[i].length)sel=i}else if(sel===i)sel=-1;else{const old=z.T.map(t=>t.slice()),from=sel;if(pour(z.T,sel,i)){z.un.push(old);z.un=z.un.slice(-60);z.mv++;sel=-1;ctx.save(z);flow(from,i,old[from].length-z.T[from].length,z.T[i].at(-1));msg.textContent=`Ходов: ${z.mv}`;return}sel=z.T[i].length?i:-1}marks()};
  box.append(g,msg,bar(btn("p-b","Отменить ход",()=>{if(z.un.length&&!over&&!busy){z.T=z.un.pop();z.mv++;sel=-1;ctx.save(z);draw()}}),btn("p-b","Начать заново",()=>{if(over||busy)return;z.T=z.s.map(t=>t.slice());z.mv=0;z.un=[];sel=-1;ctx.save(z);draw()})));draw();return()=>{over=true;tm.forEach(clearTimeout)}}});

PLAY.test={genMatch,genSudoku,sudokuSolve,genCross,genScan,genMines,genNono,genWater,drawMatch};
})();
