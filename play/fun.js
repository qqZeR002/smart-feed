/* Необычные игры: детектив, филворд, «найди отличия», эмодзи, шифровка, мат в один ход. */
(function(){
"use strict";
const {rnd,shuffle,h,btn,add,use,isUsed,fresh,rows,pick}=PLAY;
const bar=(...b)=>{const e=h("div","p-bar");e.append(...b);return e};const norm=w=>w.toUpperCase().replace(/Ё/g,"Е");
const load=(box,e)=>{box.append(h("p","q-load",e||"Не получилось загрузить. Проверь интернет и открой игру ещё раз."))};

/* ================= ДЕТЕКТИВ ================= */
const WHO=[["Повар","👨‍🍳"],["Садовник","👨‍🌾"],["Доктор","👨‍⚕️"],["Художник","👨‍🎨"],["Профессор","👨‍🏫"],["Музыкант","👨‍🎤"],["Пилот","👨‍✈️"],["Механик","👨‍🔧"]];
const LOC=["на кухне","в саду","в библиотеке","в гараже","на чердаке","в подвале","на балконе","в столовой"],OBJ=["зонт","фонарь","ключ","блокнот","перстень","шарф","компас","портфель"];
const CASE=[["Ночью из особняка пропала картина.","Картину украли, когда вор был"],["На вилле исчез рубиновый кулон.","Кулон исчез, когда вор был"],["Кто-то съел праздничный торт до гостей.","Следы крема нашли там, где был виновник:"],["Из сейфа пропала старинная карта.","Карту вынесли, когда вор был"],["В музее подменили древнюю вазу.","Вазу подменили, когда вор был"],["С яхты пропал судовой журнал.","Журнал взяли, когда вор был"]];
const perms=n=>{const o=[],go=(a,l)=>{if(!l.length)return o.push(a);l.forEach((x,i)=>go([...a,x],l.filter((_,j)=>j!==i)))};go([],[...Array(n).keys()]);return o};
function genCase(lv){const n=lv<3?3:lv<6?4:5,two=lv>1,P=perms(n),W=shuffle(WHO).slice(0,n),L=shuffle(LOC).slice(0,n),O=shuffle(OBJ).slice(0,n),cs=CASE[rnd(CASE.length)];
  const lp=P[rnd(P.length)],op=P[rnd(P.length)],all=[];for(const a of P)for(const b of two?P:[lp])all.push([a,b]);const g=rnd(n),byObj=two&&rnd(2)===0;
  const T=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=W[i][0];
    if(lp[i]===j){if(lv<3)T.push([3,`${p} был ${L[j]}.`,s=>s[0][i]===j,i])}else T.push([2,`${p} не был ${L[j]}.`,s=>s[0][i]!==j,-1]);
    if(two){if(op[i]===j)T.push([lv<5?2:0,`${p} держал в руках ${O[j]}.`,s=>s[1][i]===j,i]);else T.push([1,`${p} не держал в руках ${O[j]}.`,s=>s[1][i]!==j,-1]);
      const i2=lp.indexOf(j);T.push([5,`Тот, кто был ${L[j]}, держал в руках ${O[op[i2]]}.`,s=>s[1][s[0].indexOf(j)]===op[i2],-1])}
    if(j<n-1&&lp[i]===j){const k=(j+1+rnd(n-1))%n;if(k!==j&&i!==g){const q=shuffle([j,k]);T.push([4,`${p} был либо ${L[q[0]]}, либо ${L[q[1]]}.`,s=>s[0][i]===j||s[0][i]===k,-1])}}}
  let S=all;const culprit=s=>byObj?s[1].indexOf(op[g]):s[0].indexOf(lp[g]),one=S=>S.every(s=>culprit(s)===g),C=[];
  const bag=T.filter(t=>t[0]>0).map(t=>[t[0]+Math.random()*(lv<3?4:9),t]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  for(const t of bag){if(one(S))break;const N=S.filter(t[2]);if(N.length<S.length){S=N;C.push(t)}}if(!one(S))return null;
  // лишние улики убираем, чтобы каждая была нужна
  for(const t of C.slice()){const R=C.filter(x=>x!==t);if(one(all.filter(s=>R.every(x=>x[2](s)))))C.splice(C.indexOf(t),1)}
  /* чем выше уровень, тем длиннее цепочка улик */
  const need=lv<2?2:lv<3?3:lv<6?4:lv<9?5:6;if(C.length<need||C.length>need+3)return null;
  return{intro:cs[0],W,cl:shuffle(C.map(t=>t[1])),last:byObj?`У виновника в руках был предмет: ${O[op[g]]}.`:`${cs[1]} ${L[lp[g]]}.`,g,two,tab:W.map((w,i)=>`${w[0]}: ${L[lp[i]]}${two?`, в руках ${O[op[i]]}`:""}`)}}
add({id:"detect",t:"logic",inline:true,n:"Детектив",d:"Прочитай улики и вычисли виновного.",run(box,end,ctx){const z=ctx.saved||fresh("detect",()=>{for(let i=0;i<160;i++){const c=genCase(ctx.lv);if(c)return c}return null},g=>g.cl.join()+g.last);if(!z)return end(null);ctx.save(z);
  const b=h("div","dt");b.append(h("p","dt-i",z.intro+" Все улики правдивы. "+(z.two?"Все были в разных местах, и у каждого был свой предмет.":"Все были в разных местах.")));const ol=h("ul","dt-c");[...z.cl,z.last].forEach((c,i)=>{const li=h("li",i===z.cl.length?"key":"",c);ol.append(li)});b.append(ol,h("h3","q-q","Кто виновник?"));
  const w=h("div","q-opts two");let lock=false;z.W.forEach((p,i)=>{const e=btn("q-opt sus","",()=>{if(lock)return;lock=true;const ok=i===z.g;e.classList.add(ok?"ok":"bad");w.children[z.g].classList.add("ok");w.classList.add("lock");const f=h("div","q-fb "+(ok?"ok":"bad"));f.append(h("b","",ok?"Дело раскрыто!":`Нет, это ${z.W[z.g][0].toLowerCase()}`),h("p","","Вот как всё было. "+z.tab.join("; ")+"."),btn("q-next","Итог",()=>end(ok?"Дело раскрыто":"Виновник ушёл",null,{win:ok})));b.append(f);f.scrollIntoView({block:"nearest",behavior:"smooth"})});e.append(h("span","em",p[1]),h("span","",p[0]));w.append(e)});b.append(w);box.append(b);return()=>{}}});

/* ================= ФИЛВОРД ================= */
/* случайный путь через все клетки режем на слова: поле заполнено целиком */
function snake(N){const nb=i=>{const r=i/N|0,c=i%N,o=[];if(r)o.push(i-N);if(r<N-1)o.push(i+N);if(c)o.push(i-1);if(c<N-1)o.push(i+1);return o};let P=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)P.push(r*N+(r%2?N-1-c:c));
  for(let k=0;k<N*N*30;k++){if(rnd(2))P.reverse();const e=P[P.length-1],q=nb(e).filter(x=>x!==P[P.length-2]),t=q[rnd(q.length)],i=P.indexOf(t);P=P.slice(0,i+1).concat(P.slice(i+1).reverse())}return P}
const cut=(L,left,lens)=>{if(!left)return[];for(const x of lens(left)){const r=cut(L,left-x.w.length,l=>lens(l).filter(y=>y!==x));if(r)return[x,...r]}return null};
async function genFill(lv){const N=lv<2?4:lv<5?5:lv<8?6:7,I=(await rows("words")).map(l=>{const [d,w,c]=l.split("|");return{d:+d,w:norm(w),c}}).filter(x=>x.w.length>2&&x.w.length<9&&/^[А-Я]+$/.test(x.w));
  const S=pick("fill",I,Math.min(60,N*N),x=>x.w);if(S.length<8)return null;for(let k=0;k<200;k++){const B=shuffle(S).slice(0,24).sort((a,b)=>b.w.length-a.w.length+(Math.random()-.5)*4);let left=N*N;const C=[];let bud=3000;
    const go=(i,left)=>{if(!left)return true;if(--bud<0)return false;for(let j=i;j<B.length;j++)if(B[j].w.length<=left&&(left-B[j].w.length===0||left-B[j].w.length>2)){C.push(B[j]);if(go(j+1,left-B[j].w.length))return true;C.pop()}return false};
    if(!go(0,left))continue;const P=snake(N),g=Array(N*N),W=[];let i=0;for(const x of shuffle(C)){const p=P.slice(i,i+=x.w.length);p.forEach((q,m)=>g[q]=x.w[m]);W.push({w:x.w,c:x.c,p})}W.forEach(x=>use("fill",x.w));return{N,g,W,f:[],hint:0}}return null}
add({id:"fill",t:"logic",n:"Филворд",d:"Найди все слова на поле из букв. Каждая буква входит ровно в одно слово.",
 how:"Веди пальцем по соседним буквам, чтобы собрать слово. Слово может поворачивать вверх, вниз, вправо и влево, но не по диагонали. Под полем есть подсказки к словам. Когда найдёшь все, поле закрасится целиком.",
 run(box,end,ctx){let over=false,off=()=>{};const go=z=>{if(over)return;box.querySelector(".q-load")?.remove();if(!z){PLAY.exhausted("fill");return end(null)}ctx.save(z);const N=z.N,g=h("div","fw"),msg=h("p","p-msg"),cl=h("ul","fw-c");g.style.setProperty("--n",N);let path=null;
   const cs=z.g.map((c,i)=>{const b=h("div","fc",c);b.dataset.i=i;g.append(b);return b});
   const draw=()=>{cs.forEach((b,i)=>{const k=z.f.findIndex(n=>z.W[n].p.includes(i));b.className="fc"+(k>=0?" c"+z.f[k]%6:"")+(path&&path.includes(i)?" on":"")});cl.innerHTML="";z.W.forEach((x,n)=>{const f=z.f.includes(n);cl.append(h("li",f?"dn":"",f?x.w:`${x.c} (${x.w.length})`))});if(path)msg.textContent=path.map(i=>z.g[i]).join("");};
   const at=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest(".fc");return b&&g.contains(b)?+b.dataset.i:-1},adj=(a,b)=>Math.abs((a/N|0)-(b/N|0))+Math.abs(a%N-b%N)===1,free=i=>!z.f.some(n=>z.W[n].p.includes(i));
   const fin=()=>{if(!path)return;const w=path.map(i=>z.g[i]).join(""),rv=[...w].reverse().join(""),set=path.slice().sort().join(),n=z.W.findIndex((x,k)=>!z.f.includes(k)&&(x.w===w||x.w===rv)&&x.p.slice().sort().join()===set),any=z.W.some((x,k)=>!z.f.includes(k)&&(x.w===w||x.w===rv));const len=path.length;path=null;
     if(n>=0){z.f.push(n);PLAY.FX.clear(z.f.length-1);ctx.save(z);msg.textContent=`Есть: ${z.W[n].w}. Осталось слов: ${z.W.length-z.f.length}.`}else msg.textContent=len<2?"Веди пальцем от буквы к букве.":any?`Слово ${w} есть, но на поле оно лежит по-другому.`:`Слова ${w} здесь нет.`;draw();if(z.f.length===z.W.length){over=true;setTimeout(()=>end("Все слова найдены",null,{win:z.hint<z.W.length/2,text:`Слов: ${z.W.length}. Подсказок: ${z.hint}.`}),900)}};
   g.onpointerdown=e=>{const i=at(e);if(over||i<0||!free(i))return;e.preventDefault();path=[i];draw()};
   g.onpointermove=e=>{if(!path)return;const i=at(e);if(i<0||i===path[path.length-1])return;if(path.length>1&&i===path[path.length-2]){path.pop();return draw()}if(!path.includes(i)&&free(i)&&adj(i,path[path.length-1])){path.push(i);draw()}};
   addEventListener("pointerup",fin);addEventListener("pointercancel",fin);off=()=>{removeEventListener("pointerup",fin);removeEventListener("pointercancel",fin)};
   box.append(g,msg,cl,bar(btn("p-b","Показать первую букву",()=>{if(over)return;const L=z.W.filter((_,k)=>!z.f.includes(k)),x=L[z.hint%L.length];z.hint++;ctx.save(z);const b=cs[x.p[0]];b.classList.add("tip");msg.textContent=`С этой буквы начинается слово: ${x.c}.`;setTimeout(()=>b.classList.remove("tip"),2500)})));draw();msg.textContent=`Слов на поле: ${z.W.length}.`};
  if(ctx.saved)go(ctx.saved);else{box.append(h("p","q-load","Составляю поле…"));genFill(ctx.lv).then(go).catch(()=>{box.innerHTML="";load(box)})}return()=>{over=true;off()}}});

/* ================= НАЙДИ ОТЛИЧИЯ ================= */
/* сцены и предметы нарисованы в more.js: у предмета есть вид k, цвет c, место, размер s и поворот r */
function genDiff(lv){const S=PLAY.scenes,sc=rnd(S.length),K=S[sc].it.length,cols=lv<3?4:5,rowsN=lv<3?3:4,k=Math.min(8,2+lv),A=[],base=(lv<3?1.32:1.08);for(let r=0;r<rowsN;r++)for(let c=0;c<cols;c++)A.push({k:rnd(K),c:rnd(S[sc].col.length),x:(c+.5+(Math.random()-.5)*.24)/cols*100,y:(r+.5+(Math.random()-.5)*.2)/rowsN*100,s:base*(.86+Math.random()*.24),r:rnd(30)-15});
  const B=A.map(a=>({...a})),D=shuffle([...A.keys()]).slice(0,k),n=S[sc].col.length;for(const i of D){const b=B[i],t=rnd(lv<3?3:lv<5?4:5);if(t===0)b.x0=1;else if(t===1)b.k=(b.k+1+rnd(K-1))%K;else if(t===2)b.c=(b.c+1+rnd(n-1))%n;else if(t===3)b.s*=b.s>base*.98?.62:1.4;else b.r+=b.r>0?-80:80}
  return{v:2,sc,A,B,D,f:[],m:0}}
add({id:"diff",t:"logic",n:"Найди отличия",d:"Две почти одинаковые картинки. Найди всё, что на них отличается.",
 how:"Сравни верхнюю и нижнюю картинки. Предмет мог исчезнуть, замениться другим, сменить цвет, стать больше или меньше, повернуться. Нажимай на отличия на любой из двух картинок.",
 run(box,end,ctx){const z=ctx.saved?.v===2?ctx.saved:fresh("diff",()=>genDiff(ctx.lv),g=>g.sc+g.A.map(a=>a.k+""+a.c+(a.x|0)).join("")+g.D.join()),SC=PLAY.scenes[z.sc],bg=SC.back(rnd);ctx.save(z);let over=false;const msg=h("p","p-msg"),wrap=h("div","df"),mk=S=>{const e=h("div","dp");const id="dg"+rnd(1e9);e.innerHTML=`<svg viewBox="0 116 360 288" preserveAspectRatio="none"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${SC.bg[0]}"/><stop offset="1" stop-color="${SC.bg[1]}"/></linearGradient></defs><rect y="0" width="360" height="520" fill="url(#${id})"/><g opacity=".62">${bg}</g>${S.map(a=>a.x0?"":`<g transform="translate(${a.x*3.6} ${116+a.y*2.88}) rotate(${a.r}) scale(${a.s})">${SC.it[a.k](SC.col[a.c])}</g>`).join("")}</svg>`;
    e.onclick=ev=>{if(over)return;const r=e.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*100,y=(ev.clientY-r.top)/r.height*100;let bi=-1,bd=1e9;z.A.forEach((a,i)=>{const d=Math.hypot(a.x-x,(a.y-y)*r.height/r.width);if(d<bd){bd=d;bi=i}});if(bd<14&&z.D.includes(bi)){if(!z.f.includes(bi)){z.f.push(bi);PLAY.FX.clear(z.f.length-1)}}else{z.m++;PLAY.FX.bad();e.classList.add("shake");setTimeout(()=>e.classList.remove("shake"),300)}ctx.save(z);draw()};return e},a=mk(z.A),b=mk(z.B);
  const draw=()=>{wrap.querySelectorAll(".ring").forEach(x=>x.remove());z.f.forEach(i=>[a,b].forEach(e=>{const r=h("i","ring");r.style.left=z.A[i].x+"%";r.style.top=z.A[i].y+"%";e.append(r)}));msg.textContent=`Найдено ${z.f.length} из ${z.D.length}. Промахов: ${z.m}.`;if(z.f.length===z.D.length&&!over){over=true;setTimeout(()=>end("Все отличия найдены",null,{win:true,text:`Промахов: ${z.m}.`}),800)}};
  wrap.append(a,b);box.append(wrap,msg,bar(btn("p-b","Подсказка",()=>{if(over)return;const i=z.D.find(x=>!z.f.includes(x));z.m++;z.f.push(i);ctx.save(z);draw()})));draw();return()=>{over=true}}});

/* ================= ШИФРОВКА ================= */
const KB=["ЙЦУКЕНГШЩЗХЪ","ФЫВАПРОЛДЖЭ","ЯЧСМИТЬБЮ"];
add({id:"cipher",t:"logic",n:"Шифровка",d:"Каждая буква заменена числом. Разгадай известную фразу.",
 how:"Одинаковым числам соответствуют одинаковые буквы. Часть букв уже открыта. Нажми на клетку и выбери букву: она появится везде, где стоит то же число. Буква Ё здесь пишется как Е.",
 run(box,end,ctx){let over=false,off=()=>{};const go=z=>{if(over)return;if(!z){PLAY.exhausted("cipher");return end(null)}ctx.save(z);const L=[...new Set([...z.t].filter(c=>c!==" "))];let sel=L.find(c=>!z.v[c]);const g=h("div","cf"),msg=h("p","p-msg"),kb=h("div","kb"),K={};
   const draw=()=>{g.innerHTML="";z.t.split(" ").forEach(w=>{const e=h("div","cw2");[...w].forEach(c=>{const b=btn("cl2"+(c===sel?" sel":"")+(z.o.includes(c)?" fix":z.v[c]?z.v[c]===c&&z.ok.includes(c)?" ok":"":""),"",()=>{if(!z.o.includes(c)){sel=c;draw()}});b.append(h("b","",z.v[c]||""),h("i","",z.n[c]));e.append(b)});g.append(e)});for(const c in K)K[c].classList.toggle("no",Object.values(z.v).includes(c))};
   const put=c=>{if(over||!sel||z.o.includes(sel))return;if(c==="⌫"){delete z.v[sel]}else{for(const k in z.v)if(z.v[k]===c&&!z.o.includes(k))delete z.v[k];if(z.o.some(k=>z.v[k]===c)){msg.textContent=`Буква ${c} уже открыта в другом месте.`;return}z.v[sel]=c;const i=L.indexOf(sel);sel=[...L.slice(i+1),...L.slice(0,i)].find(x=>!z.v[x])||sel;msg.textContent=""}ctx.save(z);draw();
     if(L.every(x=>z.v[x])){if(L.every(x=>z.v[x]===x)){over=true;setTimeout(()=>end("Фраза разгадана",null,{win:z.h<4,text:`«${z.src}». ${z.x}`}),700)}else msg.textContent="Все клетки заполнены, но где-то ошибка. Проверь слова, которые звучат странно."}};
   KB.forEach((r,i)=>{const e=h("div","kr");[...r].forEach(c=>e.append(K[c]=btn("kk",c,()=>put(c))));if(i===2)e.append(btn("kk wide","⌫",()=>put("⌫")));kb.append(e)});
   const f=e=>{const c=norm(e.key);if(/^[А-Я]$/.test(c))put(c);else if(e.key==="Backspace")put("⌫")};document.addEventListener("keydown",f);off=()=>document.removeEventListener("keydown",f);
   box.append(g,msg,kb,bar(btn("p-b","Открыть букву",()=>{if(over)return;const c=z.v[sel]===sel||!sel?L.find(x=>z.v[x]!==x):sel;if(!c)return;z.h++;sel=c;for(const k in z.v)if(z.v[k]===c)delete z.v[k];z.o.push(c);z.v[c]=c;z.o.pop();z.ok.push(c);sel=c;const i=L.find(x=>!z.v[x]);ctx.save(z);if(i)sel=i;draw();if(L.every(x=>z.v[x]===x)){over=true;setTimeout(()=>end("Фраза разгадана",null,{win:false,text:`«${z.src}». ${z.x}`}),700)}})));draw()};
  if(ctx.saved)go(ctx.saved);else rows("phrases").then(R=>{const p=pick("cipher",R.map(l=>{const [d,s,x]=l.split("|");return{d:+d,s,x}}),4,x=>x.s)[0];if(!p)return go(null);use("cipher",p.s);const t=norm(p.s),L=shuffle([...new Set([...t].filter(c=>c!==" "))]),n={},ns=shuffle([...Array(33).keys()]);L.forEach((c,i)=>n[c]=ns[i]+1);const o=L.slice(0,Math.max(1,Math.round(L.length*Math.max(.14,.52-ctx.lv*.06)))),v={};o.forEach(c=>v[c]=c);
    go({t,src:p.s[0]+p.s.slice(1).toLowerCase(),x:p.x,n,o,v,ok:[],h:0})}).catch(()=>load(box));return()=>{over=true;off()}}});

/* ================= ШАХМАТНЫЕ ЗАДАЧИ: мат в один, а с шестого уровня и в два хода ================= */
add({id:"mate",t:"logic",n:"Шахматные задачи",d:"Найди ход, который ведёт к мату. Сначала мат в один ход, потом в два.",
 how:"Нажми на фигуру, потом на клетку, куда она пойдёт. Мат значит, что король под ударом, уйти или закрыться он не может. В задачах на два хода сначала найди первый ход, компьютер ответит, и ты поставишь мат. Верный первый ход всегда один.",
 run(box,end,ctx){let over=false;const C=Rules.chess;const go=z=>{if(over)return;if(!z){PLAY.exhausted("mate");return end(null)}ctx.save(z);const msg=h("p","p-msg"),g=h("div","bd"),cap=h("div","caps"),ft=h("div","p-bar");let s,me,sel=-1,done=false,busy=false,step=0,two=false,last=null;box.append(cap,g,msg,ft);
   const id=q=>(8-+q[1])*16+q.charCodeAt(0)-97,name=i=>"abcdefgh"[i&7]+(8-(i>>4));const cells=Array.from({length:64},()=>{const b=btn("bq","",()=>tap(+b.dataset.i));g.append(b);return b});
   const mates=()=>C.moves(s).filter(m=>{const u=C.make(s,m),x=C.check(s)&&!C.moves(s).length;C.undo(s,m,u);return x});
   const isKey=m=>m.f===id(z.L[z.i][2])&&m.t===id(z.L[z.i][2].slice(2));
   const show=()=>{const [d,f]=z.L[z.i];s=C.from(f);me=s.t;two=d>3;step=0;sel=-1;done=busy=false;last=null;ft.innerHTML="";ft.append(btn("p-b","Показать решение",()=>{if(!done&&!busy)fail("")}));cap.textContent=`Задача ${z.i+1} из ${z.L.length}. Ход ${me>0?"белых":"чёрных"}, мат в ${two?"два хода":"один ход"}.`;msg.textContent=two?"Найди первый ход. Он только один.":"Поставь мат одним ходом.";draw()};
   const draw=()=>{const M=sel>=0?C.moves(s).filter(m=>m.f===sel):[];cells.forEach((b,n)=>{const r=me>0?n>>3:7-(n>>3),f=me>0?n&7:7-(n&7),i=r*16+f,v=s.b[i];b.dataset.i=i;b.className="bq"+((r+f)%2?" dk":"")+(i===sel?" sel":"")+(last&&last.includes(i)?" last":"");b.innerHTML=v?PLAY.piece(v):"";const m=M.find(x=>x.t===i);if(m)b.classList.add(m.v?"hit":"to")})};
   const make=m=>{C.make(s,m);last=[m.f,m.t];sel=-1;draw()};
   const next=()=>{z.i++;ctx.save(z);if(z.i>=z.L.length){over=true;end(`Решено ${z.ok} из ${z.L.length}`,z.ok,{win:z.ok>=2,p:z.ok/z.L.length})}else show()};
   const finish=t=>{done=true;busy=false;msg.textContent=t;ft.innerHTML="";ft.append(btn("p-b main",z.i+1<z.L.length?"Следующая задача":"Итог",next))};
   /* ответ соперника: тот, после которого мат найти труднее всего */
   const reply=()=>{const R=C.moves(s).map(m=>{const u=C.make(s,m),n=mates().length;C.undo(s,m,u);return[n+Math.random()*.5,m]}).sort((a,b)=>a[0]-b[0]);make(R[0][1])};
   const later=(f,ms)=>setTimeout(()=>{if(!over)f()},ms);
   const fail=t=>{busy=true;sel=-1;ft.innerHTML="";const m1=step?mates()[0]:C.moves(s).find(m=>two?isKey(m):isKey(m)&&mates().some(x=>x.f===m.f&&x.t===m.t&&x.p===m.p)),say=`${t}Верный ход: с ${name(m1.f)} на ${name(m1.t)}.`;
     msg.textContent=say;make(m1);if(!two||step)return finish(say+" Королю некуда уйти.");later(()=>{reply();later(()=>{const m=mates()[0];make(m);finish(`${say} Как бы соперник ни ответил, дальше мат. Здесь это ход с ${name(m.f)} на ${name(m.t)}.`)},900)},900)};
   const tap=i=>{if(done||busy||over)return;const c=C.moves(s).filter(m=>m.f===sel&&m.t===i);if(!c.length){sel=s.b[i]*s.t>0&&i!==sel?i:-1;return draw()}
     if(two&&!step){const m=c.find(isKey);if(!m)return fail("Так мат в два хода не получится. ");busy=true;make(m);msg.textContent="Верно! Соперник отвечает…";later(()=>{reply();step=1;busy=false;msg.textContent="А теперь поставь мат."},700);return}
     const M=mates(),m=c.find(m=>M.some(x=>x.f===m.f&&x.t===m.t&&x.p===m.p));if(m){make(m);z.ok++;finish("Мат! Верно.")}else fail("Это не мат. ")};
   show()};
  if(ctx.saved&&ctx.saved.v===2)go(ctx.saved);else rows("mate").then(R=>{/* в одном наборе стараемся не повторять фигуру, которая решает */
   const P=pick("mate",R.map(l=>{const [d,f,m,q]=l.split("|");return{d:+d,f,m,q}}),9,x=>x.f),L=[];if(P.length<3)return go(null);for(let k=0;k<3;k++){const T=P.slice(Math.floor(k*P.length/3),Math.floor((k+1)*P.length/3));L.push(T.find(x=>!L.some(y=>y.q===x.q))||T[0])}
   L.forEach(x=>use("mate",x.f));go({v:2,L:L.map(x=>[x.d,x.f,x.m]),i:0,ok:0})}).catch(()=>load(box));return()=>{over=true}}});
/* ================= СОБЕРИ СЛОВО ================= */
add({id:"anagram",t:"fun",n:"Собери слово",d:"Буквы перепутались. Собери из них слова по подсказкам.",
 how:"Прочитай подсказку и нажимай на буквы по порядку, чтобы получилось слово. Нажми на собранное слово, чтобы убрать последнюю букву. Всего пять слов.",
 run(box,end,ctx){let over=false;rows("words").then(R=>{const P=pick("anagram",R.map(l=>{const [d,w,c]=l.split("|");return{d:+d,w:norm(w),c}}).filter(x=>x.w.length>3),5,x=>x.w);if(over)return;if(!P.length){PLAY.exhausted("anagram");return end(null)}let i=0,ok=0;const cap=h("div","caps"),q=h("h3","q-q"),ans=btn("an-w","",()=>{const b=cur.pop();if(b){b.disabled=false;draw()}}),pool=h("div","g-letters"),msg=h("p","p-msg");let cur=[],W;
   const draw=()=>{ans.textContent=cur.map(b=>b.textContent).join("")+"·".repeat(W.w.length-cur.length)};
   const next=()=>{i++;i<P.length?show():(over=true,end(`Собрано слов: ${ok} из ${P.length}`,null,{win:ok>2,p:ok/P.length}))};
   const show=()=>{W=P[i];use("anagram",W.w);cur=[];cap.textContent=`Слово ${i+1} из ${P.length}`;q.textContent=W.c;q.classList.toggle("emo-q",!/[а-яё0-9]/i.test(W.c));msg.textContent="";pool.innerHTML="";let m=shuffle([...W.w]);for(let k=0;k<9&&m.join("")===W.w;k++)m=shuffle(m);m.forEach(c=>{const b=btn("g-cell let",c,()=>{if(over)return;b.disabled=true;cur.push(b);draw();if(cur.length===W.w.length){if(ans.textContent===W.w){ok++;ans.classList.add("ok");setTimeout(()=>{ans.classList.remove("ok");next()},700)}else{ans.classList.add("shake");msg.textContent="Пока не то слово. Убери буквы и попробуй иначе.";setTimeout(()=>ans.classList.remove("shake"),300)}}});pool.append(b)});draw()};
   box.append(cap,q,ans,pool,msg,bar(btn("p-b","Показать слово",()=>{if(over||ans.classList.contains("ok"))return;msg.textContent=`Это слово: ${W.w}.`;pool.querySelectorAll("button").forEach(b=>b.disabled=true);over=true;setTimeout(()=>{over=false;next()},1600)})));show()}).catch(()=>load(box));return()=>{over=true}}});
Object.assign(PLAY.test=PLAY.test||{},{genCase,genFill,genDiff});
})();
