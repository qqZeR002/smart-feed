/* Необычные игры: детектив, филворд, «найди отличия», эмодзи, шифровка, мат в один ход. */
(function(){
"use strict";
const {rnd,shuffle,h,btn,add,use,isUsed,fresh,rows,pick}=PLAY;
const bar=(...b)=>{const e=h("div","p-bar");e.append(...b);return e};const norm=w=>w.toUpperCase().replace(/Ё/g,"Е");
const load=(box,e)=>{box.append(h("p","q-load",e||"Не получилось загрузить. Проверь интернет и открой игру ещё раз."))};

/* ================= ДЕТЕКТИВ ================= */
/* портреты и предметы рисуем сами: k кожа, h волосы, c одежда, a деталь */
const face=(k,h,c,x)=>`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 64c1-13 11-18 24-18s23 5 24 18z" fill="${c}"/><path d="M26 38h12v10c0 3-12 3-12 0z" fill="${k}"/><ellipse cx="32" cy="28" rx="12.500" ry="14.500" fill="${k}"/>${x.replace(/HH/g,h)}<circle cx="27" cy="29" r="1.500" fill="#221c1a"/><circle cx="37" cy="29" r="1.500" fill="#221c1a"/><path d="M28 36c2.500 2 5.500 2 8 0" fill="none" stroke="#221c1a" stroke-width="1.500" stroke-linecap="round"/></svg>`;
const hair='<path d="M19 28c-2-14 6-18 13-18s15 4 13 18c-2-6-4-9-7-10-5 2-10 2-14 1-3 2-4 5-5 9z" fill="HH"/>';
const PIC={"Повар":face("#f0c6a0","#5b3a24","#f4f1ea",'<path d="M19 22h26v-6c7-3 4-13-4-11-3-6-15-6-18 0-8-2-11 8-4 11z" fill="#fff"/><path d="M19 22h26v-3H19z" fill="#d8d4ca"/><path d="M28 47l4 5 4-5" fill="#d5483f"/>'),
 "Садовник":face("#d99f74","#6b4a2a","#4f8a52",'<ellipse cx="32" cy="19" rx="22" ry="4.500" fill="#e2b75c"/><path d="M20 19c0-13 24-13 24 0z" fill="#efc970"/><path d="M20 18.500h24v-3H20.500z" fill="#4f8a52"/><path d="M22 47v17M42 47v17" stroke="#34613a" stroke-width="4"/>'),
 "Доктор":face("#f3d0b0","#3a3f4a","#fbfcfd",hair+'<path d="M25 47c0 9 14 9 14 0" fill="none" stroke="#3f7fc4" stroke-width="2.500"/><circle cx="39" cy="54" r="3" fill="#3f7fc4"/>'),
 "Художник":face("#e8b88f","#a14a2a","#7a4bb0",'<path d="M19 28v-9h26v9c-1-4-2-6-4-8H23c-2 2-3 4-4 8z" fill="HH"/><path d="M15 17c1-10 26-14 34-3 2 5-8 7-17 7s-18 0-17-4z" fill="#d5483f"/><circle cx="33" cy="7" r="2" fill="#d5483f"/>'),
 "Профессор":face("#f0cdb0","#dcdfe3","#7b5a3c",'<path d="M18 31c-4-6-2-14 3-16-1 6-1 10-3 16zM46 31c4-6 2-14-3-16 1 6 1 10 3 16z" fill="HH"/><g fill="none" stroke="#221c1a" stroke-width="1.700"><circle cx="27" cy="29" r="4.600"/><circle cx="37" cy="29" r="4.600"/></g><path d="M27 48l5 3 5-3v6l-5-3-5 3z" fill="#d5483f"/>'),
 "Музыкант":face("#b87a52","#191a20","#23262f",'<path d="M18 40c-4-18 2-31 14-31s18 13 14 31c-2-8-1-14-4-20-5 2-15 2-20 0-3 6-2 12-4 20z" fill="HH"/><path d="M17 29v-3c0-19 30-19 30 0v3" fill="none" stroke="#e9b53c" stroke-width="3"/><rect x="14" y="26" width="6" height="10" rx="3" fill="#e9b53c"/><rect x="44" y="26" width="6" height="10" rx="3" fill="#e9b53c"/>'),
 "Пилот":face("#e6b48c","#4b3424","#23406e",'<path d="M17 18c2-10 28-10 30 0l-2 4H19z" fill="#23406e"/><path d="M19 22h26c-3 4-23 4-26 0z" fill="#101a2c"/><path d="M27 14l5 3 5-3-5-1.500z" fill="#efc970"/><path d="M29 47h6l-3 12z" fill="#101a2c"/>'),
 "Механик":face("#d8a27c","#4b3424","#e07a2c",'<path d="M19 21c0-15 26-15 26 0z" fill="#3a6ea8"/><path d="M36 21h16c0-4-6-5-10-5z" fill="#2c5685"/><path d="M23 47v17M41 47v17" stroke="#a9541a" stroke-width="4"/>')};
const WHO=Object.keys(PIC).map(n=>[n]);
const sg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PL=[["Кухня","M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 12h2M19 12h2M9 6.500c-1-1 1-2 0-3M13 6.500c-1-1 1-2 0-3"],["Сад","M12 21v-8M12 15l-3.500-2.500M12 13a5 5 0 0 1-4.500-7.500A4.700 4.700 0 0 1 16.500 5 5 5 0 0 1 12 13zM6 21h12"],["Библиотека","M5 4h4v16H5zM9 6h4v14H9zM13.500 7.500l3.700-1 3.600 12.700-3.800 1z"],["Гараж","M4 17v-4l2-5h12l2 5v4zM4 13h16M6 17v2M18 17v2M7.500 15h1M15.500 15h1"],["Чердак","M3 13L12 4l9 9M6 11v9h12v-9M10 20v-5h4v5"],["Подвал","M4 5h4v4h4v4h4v4h4v3M4 20h7M7.500 12v5M5.500 15l2 2 2-2"],["Балкон","M4 13h16M5 13v7M9 13v7M12 13v7M15 13v7M19 13v7M4 20h16M8 13V6a4 4 0 0 1 8 0v7"],["Столовая","M7 3v6M4.500 3v4a2.500 2.500 0 0 0 5 0V3M7 9.500V21M17 21v-7h-3c0-6 1-10 3-11z"]];
const TH=[["Зонт","M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 12v6.500a2.300 2.300 0 0 0 4.600 0"],["Фонарь","M9 3h6v5l2 3v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8l2-3zM9 8h6M12 13v3"],["Ключ","M11.500 12.500L20 4M17 7l2.500 2.500M14 10l2 2M8 12a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],["Блокнот","M7 3h11v18H7zM5 7h4M5 12h4M5 17h4M12 8h3"],["Перстень","M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 3h6l2 3-5 3.500L7 6z"],["Шарф","M6 5c4 3 8 3 12 0v4c-4 3-8 3-12 0zM9 11l-2 9h5l1-8M8 17h4"],["Компас","M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.500 8.500l-2 5-5 2 2-5z"],["Портфель","M3 8h18v12H3zM9 8V5h6v3M3 13h18M12 12v3"]];
const LOC=["на кухне","в саду","в библиотеке","в гараже","на чердаке","в подвале","на балконе","в столовой"],OBJ=["зонт","фонарь","ключ","блокнот","перстень","шарф","компас","портфель"];
const CASE=[["Ночью из особняка пропала картина.","Картину украли, когда вор был"],["На вилле исчез рубиновый кулон.","Кулон исчез, когда вор был"],["Кто-то съел праздничный торт до гостей.","Следы крема нашли там, где был виновник:"],["Из сейфа пропала старинная карта.","Карту вынесли, когда вор был"],["В музее подменили древнюю вазу.","Вазу подменили, когда вор был"],["С яхты пропал судовой журнал.","Журнал взяли, когда вор был"]];
const perms=n=>{const o=[],go=(a,l)=>{if(!l.length)return o.push(a);l.forEach((x,i)=>go([...a,x],l.filter((_,j)=>j!==i)))};go([],[...Array(n).keys()]);return o};
function genCase(lv){const n=lv<3?3:lv<6?4:5,two=lv>1,P=perms(n),W=shuffle(WHO).slice(0,n),Li=shuffle([...LOC.keys()]).slice(0,n),Oi=shuffle([...OBJ.keys()]).slice(0,n),L=Li.map(i=>LOC[i]),O=Oi.map(i=>OBJ[i]),cs=CASE[rnd(CASE.length)];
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
  return{intro:cs[0],Li,Oi,W,cl:shuffle(C.map(t=>t[1])),last:byObj?`У виновника в руках был предмет: ${O[op[g]]}.`:`${cs[1]} ${L[lp[g]]}.`,g,two,tab:W.map((w,i)=>`${w[0]}: ${L[lp[i]]}${two?`, в руках ${O[op[i]]}`:""}`)}}
add({id:"detect",t:"logic",n:"Детектив",d:"Прочитай улики, заполни записную книжку и назови виновного.",
 how:"Все улики правдивы. Каждый подозреваемый был в своём месте, и у каждого свой предмет. Отмечай в таблице, что уже знаешь: первое нажатие ставит крестик, второе галочку. Галочка сама вычёркивает остальные клетки в строке и столбце. Использованную улику можно зачеркнуть нажатием. Когда всё сойдётся, обвини виновного: попытка одна.",
 run(box,end,ctx){const sv=ctx.saved,z=sv&&sv.Li?sv:fresh("detect",()=>{for(let i=0;i<160;i++){const c=genCase(ctx.lv);if(c)return c}return null},g=>g.cl.join()+g.last);if(!z)return end(null);const n=z.W.length,T=z.two?2:1,FX=PLAY.FX;z.m=z.m||Array(n*n*T).fill(0);z.x=z.x||[];ctx.save(z);let over=false;
  const b=h("div","dt");b.append(h("p","dt-i",z.intro+(z.two?" Все были в разных местах, и у каждого свой предмет.":" Все были в разных местах.")));
  /* записная книжка: строки это люди, столбцы это места и предметы */
  const g=h("div","dt-g");g.style.setProperty("--n",n*T);g.classList.toggle("two",T>1);g.append(h("i"));const at=(t,r,c)=>t*n*n+r*n+c,cell=[];
  for(let t=0;t<T;t++)(t?z.Oi:z.Li).forEach((k,c)=>{const e=h("div","dt-h"+(t&&!c?" sp":"")),[nm,d]=(t?TH:PL)[k];e.innerHTML=sg(`<path d="${d}"/>`);e.append(h("span","",nm));g.append(e)});
  z.W.forEach((w,r)=>{const e=h("div","dt-w");e.innerHTML=PIC[w[0]]||"";e.append(h("span","",w[0]));g.append(e);for(let t=0;t<T;t++)for(let c=0;c<n;c++){const i=at(t,r,c),x=btn("dt-m"+(t&&!c?" sp":""),"",()=>{if(over)return;const v=z.m[i]=(z.m[i]+1)%3;FX[v===2?"ok":"tap"]();draw();ctx.save(z)});cell[i]=x;x.setAttribute("aria-label",`${w[0]}, ${(t?TH:PL)[(t?z.Oi:z.Li)[c]][0]}`);g.append(x)}});
  /* крестики, которые следуют из галочек, считаем на лету: сняв галочку, человек получает поле обратно */
  const draw=()=>{for(let t=0;t<T;t++)for(let r=0;r<n;r++)for(let c=0;c<n;c++){const i=at(t,r,c),v=z.m[i];let au=false;if(v!==2)for(let k=0;k<n;k++)if(k!==c&&z.m[at(t,r,k)]===2||k!==r&&z.m[at(t,k,c)]===2)au=true;cell[i].classList.toggle("yes",v===2);cell[i].classList.toggle("no",v===1||au);cell[i].classList.toggle("au",au&&v!==1)}};
  const ol=h("div","dt-c");[...z.cl,z.last].forEach((c,i)=>{const e=btn("dt-l"+(i===z.cl.length?" key":"")+(z.x.includes(i)?" x":""),c,()=>{const k=z.x.indexOf(i);k<0?z.x.push(i):z.x.splice(k,1);e.classList.toggle("x",k<0);FX.tap();ctx.save(z)});ol.append(e)});
  b.append(ol,g);const w=h("div","dt-s");let sel=-1;
  const go=btn("q-next","Выбери виновного",()=>{if(over||sel<0)return;over=true;const ok=sel===z.g;FX[ok?"win":"bad"]();w.classList.add("lock");w.children[z.g].classList.add("ok");if(!ok)w.children[sel].classList.add("bad");go.remove();const f=h("div","q-fb "+(ok?"ok":"bad"));f.append(h("b","",ok?"Дело раскрыто!":`Нет, это ${z.W[z.g][0].toLowerCase()}`),h("p","","Вот как всё было. "+z.tab.join("; ")+"."),btn("q-next","Итог",()=>end(ok?"Дело раскрыто":"Виновник ушёл",null,{win:ok})));b.append(f);f.scrollIntoView({block:"nearest",behavior:"smooth"})});go.disabled=true;
  z.W.forEach((p,i)=>{const e=btn("dt-p","",()=>{if(over)return;sel=i;[...w.children].forEach((x,k)=>x.setAttribute("aria-pressed",k===i));go.disabled=false;go.textContent="Обвинить: "+p[0].toLowerCase()});e.innerHTML=PIC[p[0]]||"";e.append(h("span","",p[0]));w.append(e)});
  b.append(h("h3","dt-q","Кто виновник?"),w,go);box.append(b);draw();return()=>{over=true}}});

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
/* буквы лежат по кругу: слово проводят пальцем от буквы к букве или набирают нажатиями; с ростом уровня на круге появляются лишние буквы */
add({id:"anagram",t:"fun",n:"Собери слово",d:"Проведи пальцем по буквам на круге и собери слово по подсказке.",
 how:"Прочитай подсказку. Проведи пальцем от буквы к букве, чтобы получилось слово, или нажимай на буквы по очереди. Чтобы убрать последнюю букву, нажми на неё ещё раз. С 5 уровня на круге появляются лишние буквы. Всего пять слов.",
 run(box,end,ctx){let over=false,off=()=>{};const start=async()=>{
   let z=ctx.saved;if(!z){const P=pick("anagram",(await rows("words")).map(l=>{const [d,w,c]=l.split("|");return{d:+d,w:norm(w),c}}).filter(x=>x.w.length>3&&x.w.length<11&&!/[^А-Я]/.test(x.w)),5,x=>x.w);z={P,i:0,r:[],h:0}}
   if(over)return;const {P}=z;if(!P.length){PLAY.exhausted("anagram");return end(null)}
   const extra=ctx.lv>=8?2:ctx.lv>=5?1:0;
   const dots=h("div","wl-d"),q=h("h3","q-q"),slots=h("div","wl-s"),wheel=h("div","wl-w"),msg=h("p","p-msg");let W,L,cur,N,drag=null,busy=false,hint;
   const NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg"),line=document.createElementNS(NS,"polyline");svg.setAttribute("viewBox","0 0 100 100");svg.append(line);
   const mix=btn("wl-m","",()=>{if(busy)return;cur=[];const p=shuffle(N.map((_,i)=>i));N.forEach((n,i)=>n.k=p[i]);place();draw();FX.slide()});mix.setAttribute("aria-label","Перемешать буквы");mix.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>';
   const place=()=>N.forEach(n=>{const a=n.k/N.length*Math.PI*2-Math.PI/2;n.x=50+Math.cos(a)*36;n.y=50+Math.sin(a)*36;n.e.style.left=n.x+"%";n.e.style.top=n.y+"%"});
   const draw=pt=>{dots.replaceChildren(...P.map((_,i)=>h("i",i<z.i?(z.r[i]?"ok":"no"):i===z.i?"on":"")));N.forEach(n=>n.e.classList.toggle("on",cur.includes(n)));
     [...slots.children].forEach((s,i)=>{const c=cur[i]?.c,g=!c&&i<hint;s.textContent=c||(g?W.w[i]:"");s.className=c?"f":g?"g":""});
     line.setAttribute("points",[...cur.map(n=>`${n.x},${n.y}`),...(pt&&cur.length&&cur.length<L?[pt.join()]:[])].join(" "))};
   const next=()=>{z.i++;busy=false;if(z.i<P.length){ctx.save(z);show()}else{over=true;const ok=z.r.filter(Boolean).length;end(`Собрано слов: ${ok} из ${P.length}`,null,{win:ok>2,p:Math.max(0,(ok-z.h*.25)/P.length)})}};
   const solve=good=>{busy=true;z.r[z.i]=good;[...slots.children].forEach((s,i)=>{s.textContent=W.w[i];s.className=good?"ok":"g";s.style.animationDelay=i*55+"ms"});good?FX.win():FX.lose();msg.textContent=good?["Верно!","Точно!","Отлично!"][rnd(3)]:`Это слово: ${W.w}.`;cur=[];line.setAttribute("points","");N.forEach(n=>n.e.classList.remove("on"));setTimeout(()=>{if(!over)next()},good?1100:1900)};
   const check=()=>{if(cur.map(n=>n.c).join("")===W.w)return solve(true);busy=true;slots.classList.add("shake");FX.lose();msg.textContent="Не то слово. Попробуй другой порядок.";setTimeout(()=>{slots.classList.remove("shake");busy=false;cur=[];if(!over)draw()},420)};
   const push=n=>{if(cur.length>=L||cur.includes(n))return false;cur.push(n);FX.pick();return true};
   const pt=e=>{const r=wheel.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};
   const hit=([x,y],r)=>N.find(n=>Math.hypot(n.x-x,n.y-y)<r);
   const show=()=>{W=P[z.i];L=W.w.length;use("anagram",W.w);cur=[];hint=0;msg.textContent="";q.textContent=W.c;q.classList.toggle("emo-q",!/[а-яё0-9]/i.test(W.c));q.classList.toggle("long",W.c.length>34);
     slots.style.setProperty("--n",L);slots.replaceChildren(...[...W.w].map(()=>h("span")));const bad="АОЕИНТСРВЛКМДПУ",add=shuffle([...bad].filter(c=>!W.w.includes(c))).slice(0,Math.min(extra,10-L));let m;for(let k=0;k<9;k++){m=shuffle([...W.w,...add]);if(m.join("")!==W.w)break}
     N?.forEach(n=>n.e.remove());N=m.map((c,k)=>({c,k,e:h("span","wl-l",c)}));wheel.classList.toggle("many",N.length>8);wheel.append(...N.map(n=>n.e));place();draw()};
   wheel.append(svg,mix);
   wheel.onpointerdown=e=>{if(busy||over||e.target.closest("button"))return;e.preventDefault();const n=hit(pt(e),11);if(!n)return;drag={mv:false};if(cur.at(-1)===n){cur.pop();FX.slide()}else push(n);draw()};
   const mv=e=>{if(!drag||busy||over)return;const p=pt(e),n=hit(p,8.5);if(n&&n!==cur.at(-1)){if(cur.at(-2)===n){cur.pop();drag.mv=true}else if(push(n))drag.mv=true}draw(p)};
   const up=()=>{if(!drag||busy||over)return drag=null;const m=drag.mv;drag=null;if(cur.length===L)return check();if(m){if(cur.length>1)msg.textContent=`В слове букв: ${L}. Веди дальше, не отпуская палец.`;cur=[]}draw()};
   const key=e=>{if(busy||over||e.ctrlKey||e.metaKey)return;const c=norm(e.key);if(e.key==="Backspace"){cur.pop();draw()}else if(/^[А-Я]$/.test(c)){const n=N.find(n=>n.c===c&&!cur.includes(n));if(n){push(n);draw();if(cur.length===L)check()}}};
   const ev={pointermove:mv,pointerup:up,pointercancel:()=>{drag=null;cur=[];draw()}};for(const k in ev)addEventListener(k,ev[k]);document.addEventListener("keydown",key);off=()=>{for(const k in ev)removeEventListener(k,ev[k]);document.removeEventListener("keydown",key)};
   box.classList.add("wheelg");box.append(dots,q,slots,msg,wheel,bar(btn("p-b","Открыть букву",()=>{if(busy||over)return;if(hint<L-1){hint++;z.h++;cur=[];FX.pick();draw()}}),btn("p-b","Показать слово",()=>{if(!busy&&!over)solve(false)})));show()};
  start().catch(()=>load(box));return()=>{over=true;off()}}});
Object.assign(PLAY.test=PLAY.test||{},{genCase,genFill,genDiff});
})();
