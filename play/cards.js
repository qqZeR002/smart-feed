/* Маджонг (снимать пары) и пасьянс по ассоциациям. Каждый расклад новый и точно решается. */
(function(){
"use strict";
const {rnd,shuffle,h,btn,add,use,isUsed,fresh}=PLAY;
const bar=(...b)=>{const e=h("div","p-bar");e.append(...b);return e};

/* ================= МАДЖОНГ ================= */
/* координаты в половинках кости; z слой */
const over=(a,b)=>Math.abs(a.x-b.x)<2&&Math.abs(a.y-b.y)<2;
const free=(T,t)=>{let l=false,r=false;for(const o of T){if(o===t||o.off)continue;if(o.z===t.z+1&&over(o,t))return false;if(o.z===t.z&&Math.abs(o.y-t.y)<2){if(o.x===t.x-2)l=true;if(o.x===t.x+2)r=true}}return!(l&&r)};
function layout(lv){const W=Math.min(8,4+Math.ceil(lv/2)),H=Math.min(9,4+Math.floor(lv/2)),max=Math.min(110,22+lv*8);
  const T=[],add=(x,y,z)=>{if(!T.some(t=>t.z===z&&over(t,{x,y})))T.push({x,y,z})};
  const hole=.05+Math.random()*.15;for(let r=0;r<H;r++)for(let c=0;c<W/2;c++)if(Math.random()>hole){add(c*2,r*2,0);add((W-1-c)*2,r*2,0)}
  for(let z=1;z<Math.min(5,2+Math.floor(lv/2))&&T.length<max;z++){const o=z%2,sh=o&&rnd(2)?1:0;for(let r=0;r<H-z;r++)for(let c=0;c<W/2;c++){const x=c*2+sh,y=r*2+z,mx=(W-1)*2-x;
      const sup=q=>T.some(t=>t.z===z-1&&over(t,q));if(T.length>=max||x<z-1||x>mx||Math.random()<.2)continue;if(sup({x,y})&&sup({x:mx,y})){if(mx-x>=2){add(x,y,z);add(mx,y,z)}else if(mx===x)add(x,y,z)}}}
  if(T.length%2){const top=T.filter(t=>!T.some(o=>o.z===t.z+1&&over(o,t)));const t=top[rnd(top.length)];T.splice(T.indexOf(t),1)}return T}
/* фигуры: число говорит, сколько костей лежит стопкой в этом месте */
const FIG={
"Мост":["22222222","1......1","13333331","1......1","22222222"],
"Крест":["..1221..","..1331..","12344321","12344321","..1331..","..1221.."],
"Башни":["33....33","33222233",".222222.",".222222.","33222233","33....33"],
"Бабочка":["22....22","23211232","13344331","13344331","23211232","22....22"],
"Песочные часы":["33333333",".222222.","..2332..","..2332..",".222222.","33333333"],
"Пирамида":["11111111","12222221","12333321","12344321","12344321","12333321","12222221","11111111"],
"Паук":["2.1221.2","22133122",".234432.",".234432.",".234432.","22133122","2.1221.2"],
"Корабль":["...22...","..2332..",".233332.","...33...","44444444",".444444.","..3333.."],
"Ворота":["34433443","32222223","32....23","33....33","33....33","32....23","32222223","34433443"],
"Черепаха":["2..44..2","22344322",".345543.","23455432","23455432",".345543.","22344322","2..22..2"],
"Крепость":["44322344","43222234","22333322","22355322","22355322","22333322","43222234","44322344"],
"Корона":["4..44..4","43.44.34","43344334","43333334","22444422","23444432","33333333","33333333"],
"Цветок":["..3333..",".343343.","34433443","33455433","33455433","34433443",".343343.","..3333.."],
"Дракон":["55....55","54433445","23344332","23455432",".345543.","23455432","23344332","54433445","22....22"],
"Гора":["11111111","12222221","12333321","12344321","13455431","13455431","12344321","12333321","12222221","11111111"],
"Лабиринт":["55555555","5......5","5.4444.5","5.4..4.5","5.4..4.5","5.4..4.5","5.4444.5","5......5","55555555"]};
const FS=Object.entries(FIG).map(([n,g])=>({n,g,c:[...g.join("")].reduce((a,x)=>a+(+x||0),0)})).sort((a,b)=>a.c-b.c);
function figure(lv){const want=Math.min(FS[FS.length-1].c,26+lv*9),F=FS.slice().sort((a,b)=>Math.abs(a.c-want)-Math.abs(b.c-want)).slice(0,3),f=F[rnd(3)],T=[];f.g.forEach((r,y)=>[...r].forEach((k,x)=>{for(let z=0;z<+k;z++)T.push({x:x*2,y:y*2,z})}));T.n=f.n;return T}
/* раздаём знаки в порядке, обратном разбору: значит, решение есть всегда */
function deal(T,faces){for(let k=0;k<80;k++){const L=T.map(t=>({x:t.x,y:t.y,z:t.z,r:t})),f=shuffle(faces);let i=0,ok=true;while(L.length){const F=shuffle(L.filter(t=>free(L,t)));if(F.length<2){ok=false;break}const [a,b]=F;a.r.f=b.r.f=f[i++];L.splice(L.indexOf(a),1);L.splice(L.indexOf(b),1)}if(ok)return true}return false}
function genMj(lv){for(let k=0;k<60;k++){const T=lv<4?layout(lv):figure(lv);if(T.length<16)continue;const n=T.length/2,kinds=shuffle([...Array(34).keys()]).slice(0,Math.min(34,Math.max(8,Math.ceil(n/(lv<8?1.6:lv<14?2:2.4))))),F=Array.from({length:n},(_,i)=>kinds[i%kinds.length]);if(deal(T,F))return{T:T.slice(),nm:T.n,un:[],sh:lv<9?3:lv<15?2:1,hint:0}}return null}
const CN="一二三四五六七八九",WD="東南西北中發";
const DOT=[[[1,1]],[[1,.4],[1,1.6]],[[.4,.4],[1,1],[1.6,1.6]],[[.5,.4],[1.5,.4],[.5,1.6],[1.5,1.6]],[[.4,.4],[1.6,.4],[1,1],[.4,1.6],[1.6,1.6]],[[.5,.3],[1.5,.3],[.5,1],[1.5,1],[.5,1.7],[1.5,1.7]],[[.3,.25],[1,.5],[1.7,.75],[.5,1.2],[1.5,1.2],[.5,1.75],[1.5,1.75]],[[.5,.2],[1.5,.2],[.5,.73],[1.5,.73],[.5,1.27],[1.5,1.27],[.5,1.8],[1.5,1.8]],[[.3,.3],[1,.3],[1.7,.3],[.3,1],[1,1],[1.7,1],[.3,1.7],[1,1.7],[1.7,1.7]]];
const C3=["#1b7a4b","#c8322b","#1f4fb8"];
function face(f){let g="";if(f<9)g=DOT[f].map(([x,y],i)=>{const r=f===0?14:f<4?7:5.4;return`<circle cx="${6+x*14}" cy="${8+y*19}" r="${r}" fill="${C3[(i+f)%3]}"/><circle cx="${6+x*14}" cy="${8+y*19}" r="${r*.42}" fill="#fff"/>`}).join("");
  else if(f<18)g=f===9?`<path d="M20 10c9 2 12 11 6 19l-6 16-6-16c-6-8-3-17 6-19z" fill="${C3[0]}"/><circle cx="20" cy="21" r="5" fill="${C3[1]}"/>`:DOT[f-9].map(([x,y],i)=>`<rect x="${3.4+x*14}" y="${(f<12?-2:1.5)+y*19}" width="5.2" height="${f<12?20:13}" rx="2.6" fill="${C3[(i+(f>13?1:0))%4===1?1:0]}"/>`).join("");
  else if(f<27)g=`<text x="20" y="25" font-size="21" fill="#1f4fb8">${CN[f-18]}</text><text x="20" y="48" font-size="21" fill="#c8322b">萬</text>`;
  else if(f<33)g=`<text x="20" y="39" font-size="31" fill="${f===31?C3[1]:f===32?C3[0]:"#1c2430"}">${WD[f-27]}</text>`;else g=`<rect x="8" y="9" width="24" height="36" rx="3" fill="none" stroke="${C3[2]}" stroke-width="4"/>`;
  return`<svg viewBox="0 0 40 54" text-anchor="middle" font-family="'Songti SC','Noto Serif CJK SC','Noto Sans CJK SC',serif" font-weight="700">${g}</svg>`}
add({id:"mahjong",t:"logic",n:"Маджонг",d:"Снимай одинаковые кости парами, пока не разберёшь всю горку.",
 how:"Найди две одинаковые кости и нажми на них по очереди: они исчезнут. Взять можно только свободную кость: на ней ничего не лежит, и слева или справа от неё пусто. Свободные кости светлые.",
 run(box,end,ctx){const z=ctx.saved||fresh("mahjong",()=>genMj(ctx.lv),g=>g.T.map(t=>[t.x,t.y,t.z,t.f].join()).join(";"));ctx.save(z);let sel=null,fin=false,hi=[];
  const X=Math.max(...z.T.map(t=>t.x))+2,Y=Math.max(...z.T.map(t=>t.y))+2,Z=Math.max(...z.T.map(t=>t.z)),g=h("div","mj"),msg=h("p","p-msg");
  const size=()=>{const w=Math.min(box.clientWidth-32,500),u=Math.min(w/(X/2+Z*.1),56,Math.max(230,innerHeight*.58)/(Y/2*1.33));g.style.setProperty("--u",u+"px");g.style.width=u*(X/2+Z*.1)+"px";g.style.height=u*1.33*Y/2+Z*u*.12+6+"px"};
  const els=z.T.map(t=>{const b=btn("mt","",()=>tap(t));b.innerHTML=face(t.f);b.style.zIndex=t.z*400+t.y*12+t.x;b.style.left=`calc(var(--u)*${t.x/2+t.z*.1})`;b.style.top=`calc(var(--u)*${t.y/2*1.33+(Z-t.z)*.12})`;g.append(b);return b});
  const pairs=()=>{const F=z.T.filter(t=>!t.off&&free(z.T,t)),o=[];F.forEach((a,i)=>F.slice(i+1).forEach(b=>a.f===b.f&&o.push([a,b])));return o};
  const draw=()=>{z.T.forEach((t,i)=>{const b=els[i];b.classList.toggle("off",!!t.off);const f=!t.off&&free(z.T,t);b.classList.toggle("lock",!f);b.classList.toggle("sel",t===sel);b.classList.toggle("hint",hi.includes(t));b.disabled=!!t.off});
    const l=z.T.filter(t=>!t.off).length,p=pairs().length;msg.textContent=l?p?`Осталось костей: ${l}. Доступных пар: ${p}.`:`Свободных пар нет. ${z.sh?"Нажми «Перемешать».":"Отмени несколько ходов и попробуй иначе."}`:"";sb.textContent=`Перемешать (${z.sh})`;sb.disabled=!z.sh};
  const tap=t=>{if(fin||t.off)return;hi=[];if(!free(z.T,t)){const b=els[z.T.indexOf(t)];b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),300);return}
    if(sel===t)sel=null;else if(sel&&sel.f===t.f){z.un.push([z.T.indexOf(sel),z.T.indexOf(t)]);sel.off=t.off=1;PLAY.FX.clear(Math.floor(z.un.length/4)%6);sel=null;ctx.save(z)}else sel=t;draw();if(z.T.every(x=>x.off)){fin=true;setTimeout(()=>end("Горка разобрана",null,{win:true,text:z.hint?`Подсказок: ${z.hint}.`:"Без подсказок."}),500)}};
  const sb=btn("p-b","Перемешать",()=>{if(fin||!z.sh)return;const L=z.T.filter(t=>!t.off),f=[];const c={};L.forEach(t=>c[t.f]=(c[t.f]||0)+1);for(const k in c)for(let i=0;i<c[k]/2;i++)f.push(+k);if(!deal(L,f))return;z.sh--;z.un=[];sel=null;L.forEach(t=>els[z.T.indexOf(t)].innerHTML=face(t.f));ctx.save(z);draw()});
  size();addEventListener("resize",size);if(z.nm)box.append(h("div","caps","Фигура: "+z.nm));box.append(g,msg,bar(btn("p-b","Отменить",()=>{const u=z.un.pop();if(!u||fin)return;u.forEach(i=>z.T[i].off=0);sel=null;ctx.save(z);draw()}),btn("p-b","Подсказка",()=>{const p=pairs();if(p.length&&!fin){hi=p[0];z.hint++;sel=null;draw()}}),sb));draw();return()=>{fin=true;removeEventListener("resize",size)}}});

/* ================= ПАСЬЯНС ПО АССОЦИАЦИЯМ ================= */
/* карта: {c: номер категории, w: слово} или {c, k:1} карта категории. Ход: from {t:столбец,n:сколько} | "w" (открытая карта колоды) */
const run=col=>{let n=0;if(col.length&&col[col.length-1].k)return 1;for(let i=col.length-1;i>=0;i--){if(!col[i].up||(n&&(col[i].c!==col[col.length-1].c||col[i].k)))break;n++}return n};
const fits=(z,card,slot)=>slot==null?card.k:slot===card.c&&!card.k;
const canCol=(card,col)=>!col.length||(col[col.length-1].c===card.c&&!col[col.length-1].k);
function flip(z){z.t.forEach(c=>{if(c.length)c[c.length-1].up=1})}
function toSlot(z,i,card){if(z.sl[i]==null)z.sl[i]={c:card.c,g:0};else z.sl[i].g++;if(z.sl[i].g===z.C[card.c].w.length){z.sl[i]=null;z.dn.push(card.c)}}
/* простой игрок: проверяет, что расклад сходится, и считает, сколько ходов нужно */
function autoplay(z0){const z=JSON.parse(JSON.stringify(z0));let mv=0,idle=0;
  while(mv<600){if(z.dn.length===z.C.length)return mv;let did=false;
    const put=(card)=>{let i=z.sl.findIndex(s=>s&&s.c===card.c&&!card.k);if(i<0&&card.k)i=z.sl.findIndex(s=>!s);if(i<0)return false;toSlot(z,i,card);return true};
    for(const col of z.t){while(col.length&&put(col[col.length-1])){col.pop();flip(z);mv++;did=true}}
    while(z.w.length&&put(z.w[z.w.length-1])){z.w.pop();mv++;did=true}
    if(did){idle=0;continue}
    for(let a=0;a<z.t.length&&!did;a++){const A=z.t[a],n=run(A);if(!n)continue;const cd=A[A.length-n];for(let b=0;b<z.t.length;b++){if(a===b)continue;const B=z.t[b];if(B.length?canCol(cd,B)&&A.length>=n:A.length>n&&rnd(3)===0){B.push(...A.splice(A.length-n));flip(z);mv++;did=true;break}}}
    if(did&&idle<60){idle++;continue}
    if(z.w.length){const cd=z.w[z.w.length-1],b=z.t.findIndex(c=>c.length?canCol(cd,c):rnd(4)===0);if(b>=0){z.t[b].push(z.w.pop());z.t[b][z.t[b].length-1].up=1;mv++;idle=0;continue}}
    if(z.s.length)z.w.push(z.s.pop());else if(z.w.length){z.s=z.w.reverse();z.w=[]}else if(!did)return 0;mv++;if(++idle>140)return 0}
  return 0}
async function genSol(lv){const n=Math.min(8,3+lv),size=lv<3?4:lv<6?5:6,CC=await PLAY.pickCats("assoc",n,Math.min(4,size),lv);if(!CC)return null;
  for(let k=0;k<300;k++){const cards=shuffle(CC.flatMap((c,i)=>[{c:i,k:1},...c.w.map(w=>({c:i,w}))])),cols=n<5?4:5,t=Array.from({length:cols},()=>[]);let i=0;const deep=Math.min(5,2+Math.floor(lv/3));
    for(let c=0;c<cols;c++)for(let j=0;j<Math.min(deep,1+c%deep+(lv>4?1:0));j++)if(i<cards.length)t[c].push(cards[i++]);
    const z={C:CC,t,s:cards.slice(i),w:[],sl:Array(n<5?3:4).fill(null),dn:[]};flip(z);let best=0;for(let q=0;q<14;q++){const m=autoplay(z);if(m&&(!best||m<best))best=m}
    if(best&&(best<130||k>200))return{...z,lim:Math.round(best*Math.max(1.5,2.1-lv*.05))+8,mv:0,un:[],st:JSON.stringify({t:z.t,s:z.s})}}
  return null}
add({id:"assoc",t:"logic",n:"Пасьянс по ассоциациям",d:"Собери слова к их категориям, пока не закончились ходы.",
 how:"Карта с короной это категория. Положи её в пустую рамку сверху, а потом собери к ней все подходящие по смыслу слова. В столбцах слова одной темы можно складывать друг на друга. Нажми на карту, потом на место, куда её положить. Колода справа открывает новые карты.",
 run(box,end,ctx){let fin=false;const go=z=>{if(fin)return;if(!z){PLAY.exhausted("assoc");return end(null)}ctx.save(z);let sel=null;const g=h("div","as"),msg=h("p","p-msg");
   /* длинное слово печатаем мельче, чтобы оно не рвалось посередине */
   const size=t=>Math.max(9,Math.min(15,((Math.min(innerWidth,520)-30)/z.t.length-14)/(Math.max(...t.split(/[ -]/).map(x=>x.length))*.66)))+"px";
   const snap=()=>{z.un.push(JSON.stringify({t:z.t,s:z.s,w:z.w,sl:z.sl,dn:z.dn}));z.un=z.un.slice(-12)};
   const src=()=>sel==="w"?z.w.slice(-1):sel?z.t[sel.t].slice(-sel.n):[];
   const take=()=>{const c=src();if(sel==="w")z.w.pop();else z.t[sel.t].splice(-sel.n);sel=null;return c};
   const step=()=>{z.mv++;flip(z);sel=null;ctx.save(z);draw();if(z.dn.length===z.C.length){fin=true;setTimeout(()=>end("Пасьянс сошёлся",null,{win:true,text:`Ходов: ${z.mv} из ${z.lim}.`}),500)}
     else if(z.mv>=z.lim){fin=true;const over=h("div","as-over");over.append(h("b","","Ходы закончились"),h("p","","Этот расклад точно сходится. Попробуешь ещё раз?"),btn("p-b main","Начать расклад заново",()=>{const o=JSON.parse(z.st);Object.assign(z,{t:o.t,s:o.s,w:[],sl:z.sl.map(()=>null),dn:[],mv:0,un:[]});fin=false;ctx.save(z);over.remove();draw()}),btn("p-b","Закончить",()=>end("Ходы закончились",null,{win:false})));g.after(over)}};
   const nope=e=>{e.classList.add("shake");setTimeout(()=>e.classList.remove("shake"),300);sel=null;setTimeout(draw,310)};
   const toS=(i,e)=>{if(fin)return;if(!sel)return;const c=src(),s=z.sl[i];if(c.every(x=>s?x.c===s.c&&!x.k:x.k)&&(s||c.length===1)){snap();take().reverse().forEach(x=>toSlot(z,i,x));step()}else nope(e)};
   const toC=(i,e)=>{if(fin)return;const col=z.t[i];if(sel&&!(sel.t===i)){if(canCol(src()[0],col)){snap();const c=take();c.forEach(x=>x.up=1);col.push(...c);step()}else{if(col.length){sel={t:i,n:run(col)};draw()}else nope(e)}}else if(sel)sel=null,draw();else if(col.length){sel={t:i,n:run(col)};draw()}};
   const card=(c,cls)=>{const e=h("div","ac"+(cls||"")+(c.up===0||c.hid?" back":c.k?" cat":""));if(!c.hid){if(c.k)e.append(h("i","","♛"));{const t=c.k?z.C[c.c].n:c.w,s=h("span","",t);s.style.fontSize=size(t);e.append(s)};if(c.k)e.append(h("small","",`слов: ${z.C[c.c].w.length}`))}return e};
   const draw=()=>{g.innerHTML="";const top=h("div","as-top"),slots=h("div","as-sl");z.sl.forEach((s,i)=>{const b=btn("as-s"+(s?" has":""),"",()=>toS(i,b));if(s){b.append(h("b","",z.C[s.c].n),h("small","",`${s.g} из ${z.C[s.c].w.length}`))}else b.append(h("small","","Место для категории"));slots.append(b)});
     const dk=h("div","as-dk"),st=btn("as-st","",()=>{if(fin||(!z.s.length&&!z.w.length))return;snap();if(z.s.length){const c=z.s.pop();c.up=1;z.w.push(c)}else{z.s=z.w.reverse();z.w=[]}step()});st.setAttribute("aria-label","Открыть карту из колоды");st.append(z.s.length?card({hid:1}):h("div","ac empty","↻"),h("small","",z.s.length?`в колоде ${z.s.length}`:"ещё раз"));
     const ws=btn("as-st"+(sel==="w"?" sel":""),"",()=>{if(fin||!z.w.length)return;sel=sel==="w"?null:"w";draw()});ws.append(z.w.length?card(z.w[z.w.length-1]):h("div","ac empty",""),h("small","","открыта"));dk.append(ws,st);top.append(slots,dk);
     const tb=h("div","as-t");tb.style.setProperty("--c",z.t.length);z.t.forEach((col,i)=>{const b=btn("as-c","",()=>toC(i,b));b.setAttribute("aria-label",`Столбец ${i+1}`);if(!col.length)b.append(h("div","ac empty",""));col.forEach((c,j)=>{const e=card(c.up?c:{hid:1},sel&&sel.t===i&&j>=col.length-sel.n?" sel":"");if(j<col.length-1)e.classList.add(c.up?"half":"slim");b.append(e)});tb.append(b)});
     g.append(top,tb);msg.textContent=`Осталось ходов: ${z.lim-z.mv}. Собрано категорий: ${z.dn.length} из ${z.C.length}.`};
   box.append(g,msg,bar(btn("p-b","Отменить ход",()=>{if(fin||!z.un.length)return;Object.assign(z,JSON.parse(z.un.pop()));sel=null;ctx.save(z);draw()})));draw()};
  if(ctx.saved)go(ctx.saved);else genSol(ctx.lv).then(go).catch(()=>box.append(h("p","q-load","Слова не загрузились. Проверь интернет.")));return()=>{fin=true}}});
Object.assign(PLAY.test=PLAY.test||{},{genMj,genSol,face,free});
})();
