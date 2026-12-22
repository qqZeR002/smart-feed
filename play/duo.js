/* Игры вдвоём на одном телефоне (шахматы, шашки, четыре в ряд, реверси) и разбор ошибок из квизов.
   Телефон лежит между игроками, поэтому верхняя панель повёрнута к тому, кто сидит напротив. */
(function(){
"use strict";
const {h,btn,add,S,store,shuffle}=PLAY,FX=PLAY.FX,Ch=Rules.chess,Dr=Rules.checkers,{F4,RV}=PLAY.boards;
const clock=s=>`${s/60|0}:${String(s%60).padStart(2,"0")}`;
/* одинаковый договор для всех досок: ход это путь по клеткам p, первый игрок 1, второй -1 */
const GAMES={
 chess:{n:"Шахматы",cls:"bd",who:["Белые","Чёрные"],cells:Array.from({length:64},(_,n)=>(n>>3)*16+(n&7)),start:()=>Ch.start,turn:s=>Ch.from(s).t,moves:s=>Ch.moves(Ch.from(s)).map(m=>({p:[m.f,m.t],m})),make:(s,o)=>{const c=Ch.from(s);Ch.make(c,o.m);return Ch.fen(c)},
  over:(s,H)=>{const c=Ch.from(s),k=x=>x.split(" ").slice(0,4).join(" ");if(!Ch.moves(c).length)return Ch.check(c)?[-c.t,"Мат"]:[0,"Пат, ходов нет"];if(c.h>=100)return[0,"50 ходов без взятий"];if(H.filter(x=>k(x)===k(s)).length>=2)return[0,"Позиция повторилась три раза"];const m=[];for(let i=0;i<120;i++)if(!(i&136)&&c.b[i]&&Math.abs(c.b[i])<6)m.push(Math.abs(c.b[i]));return!m.length||m.length===1&&(m[0]===2||m[0]===3)?[0,"Фигур для мата не хватает"]:null},
  note:s=>{const c=Ch.from(s);return Ch.check(c)?"Шах! Защити короля":""},
  cell:(b,i,s,z)=>{const c=z._c||(z._c=Ch.from(s)),v=c.b[i];b.className="bq"+(((i>>4)+(i&7))%2?" dk":"");b.innerHTML=v?v<0&&z.face?PLAY.piece(v).replace(/(<svg[^>]*>)(.*)(<\/svg>)/,'$1<g transform="rotate(180 22.500 22.500)">$2</g>$3'):PLAY.piece(v):"";b.classList.toggle("chk",v===c.t*6&&Ch.check(c));return v},
  eat:(s,o)=>!!o.m.v,face:1},
 checkers:{n:"Шашки",cls:"bd dr",who:["Белые","Чёрные"],cells:[...Array(64).keys()],start:Dr.start,turn:s=>s.t,moves:s=>Dr.moves(s),make:(s,o)=>Dr.make(s,o),
  over:(s,H)=>{if(!Dr.moves(s).length)return[-s.t,"Ходов не осталось"];const k=x=>x.b.join()+x.t;return H.filter(x=>k(x)===k(s)).length>=2?[0,"Позиция повторилась три раза"]:null},
  note:s=>Dr.moves(s)[0]?.e.length?"Нужно бить":"",
  cell:(b,i,s,z,path,C)=>{let v=s.b[i];if(path.length>1){if(i===path[0])v=0;if(i===path.at(-1))v=s.b[path[0]]}const M=path.length?[]:Dr.moves(s);b.className="bq"+(((i>>3)+(i&7))%2?" dk":"")+(M[0]?.e.length&&M.some(m=>m.p[0]===i)?" can":"");b.innerHTML=v?`<i class="ds ${v>0?"w":"b"}${Math.abs(v)>1?" k":""}${path.length>1&&C[0]?.e.slice(0,path.length-1).includes(i)?" gone":""}">${Math.abs(v)>1?"♛":""}</i>`:"";return v},
  eat:(s,o)=>o.e.length},
 four:{n:"Четыре в ряд",cls:"f4",who:["Жёлтые","Красные"],cells:[...Array(42).keys()],key:i=>i%7,start:()=>({s:Array(42).fill(0),t:1}),turn:s=>s.t,moves:s=>F4.moves(s.s).map(c=>({p:[c]})),make:(s,o)=>({s:F4.make(s.s,o.p[0],s.t),t:-s.t}),
  over:s=>{const l=F4.line(s.s);return l?[s.s[l[0]],"Четыре подряд"]:s.s.every(Boolean)?[0,"Свободных мест нет"]:null},cell:(b,i,s,z)=>{const v=s.s[i],l=F4.line(s.s);b.className="dq"+(v?v>0?" p1":" p2":"")+(l?.includes(i)?" win":"");return v}},
 reversi:{n:"Реверси",cls:"rv",who:["Чёрные","Белые"],cells:[...Array(64).keys()],start:()=>{const s=Array(64).fill(0);s[27]=s[36]=-1;s[28]=s[35]=1;return{s,t:1}},turn:s=>s.t,moves:s=>RV.moves(s.s,s.t).map(i=>({p:[i]})),
  make:(s,o)=>{const n=RV.make(s.s,o.p[0],s.t);return{s:n,t:RV.moves(n,-s.t).length?-s.t:s.t,skip:!RV.moves(n,-s.t).length}},
  over:s=>{if(RV.moves(s.s,1).length||RV.moves(s.s,-1).length)return null;const a=s.s.filter(x=>x>0).length,b=s.s.filter(x=>x<0).length;return[Math.sign(a-b),`${a} : ${b}`]},
  note:s=>s.skip?"Сопернику некуда ходить, ходи ещё раз":"",score:(s,t)=>s.s.filter(x=>x===t).length,
  cell:(b,i,s,z,path,C,old)=>{const v=s.s[i],o=old?.s[i];b.className="dq"+(v?v>0?" p1":" p2":"")+(v&&o===-v?" fl":"")+(!v&&C.some(m=>m.p[0]===i)?" can":"");return v}}
};
const LIM=[0,300,600];
const run=id=>(box,end,ctx)=>{const E=GAMES[id],key=E.key||(i=>i),R=(S.duo=S.duo||{})[id]=S.duo[id]||[0,0];
  const fresh=(l=0)=>({s:E.start(),un:[],last:null,face:!!E.face,lim:l,c:[0,0]});let z=ctx.saved||fresh(),path=[],over=null,prev=null,mv=null,prom=null;
  const g=h("div",E.cls),cs=E.cells.map(i=>{const b=btn("","",()=>tap(i));g.append(b);return b}),at=i=>cs[E.cells.indexOf(i)];
  const side=k=>{const e=h("div","du-p"+(k?" up":"")),d=h("i","du-d d"+k),n=h("div"),b=h("b","",E.who[k]),s=h("span"),c=h("em");n.append(b,s);e.append(d,n,c);return{e,s,c}},A=side(0),B=side(1);
  const save=()=>{const {_c,...x}=z;ctx.save(x)};
  const time=()=>[A,B].forEach((p,k)=>{const v=z.lim?Math.max(0,z.lim-z.c[k]):z.c[k];p.c.textContent=clock(v);p.c.classList.toggle("low",!!z.lim&&v<30)});
  const draw=()=>{delete z._c;const t=E.turn(z.s),M=over?[]:E.moves(z.s),C=path.length?M.filter(m=>path.every((x,k)=>m.p[k]===x)):M,to=new Map(path.length?C.map(m=>[m.p[path.length],m]):[]);
    cs.forEach((b,n)=>{const i=E.cells[n],v=E.cell(b,i,z.s,z,path,C,prev);b.classList.toggle("sel",path.length>0&&i===path.at(-1));b.classList.toggle("last",!!z.last&&z.last.includes(i));const m=to.get(i);if(m)b.classList.add(E.eat?.(z.s,m)&&v?"hit":"to");b.setAttribute("aria-label",`Клетка ${n+1}${v?", "+E.who[v>0?0:1]:""}`)});
    if(mv){PLAY.glide(at(mv.at(-1)).firstElementChild,mv.map(at));mv=null}
    [A,B].forEach((p,k)=>{const sg=k?-1:1,on=!over&&t===sg;p.e.classList.toggle("on",on);p.e.classList.toggle("won",!!over&&over[0]===sg);p.s.textContent=over?over[0]===sg?"Победа! "+over[1]:over[0]?"В следующий раз повезёт":"Ничья. "+over[1]:on?E.note?.(z.s)||"Твой ход":E.score?`Фишек: ${E.score(z.s,sg)}`:"Ждёт";if(E.score&&on&&!z.s.skip)p.s.textContent=`Твой ход. Фишек: ${E.score(z.s,sg)}`});
    time();un.disabled=!z.un.length||!!over;ck.hidden=z.un.length>0;ck.textContent=z.lim?`Часы: ${z.lim/60} мин`:"Часы: без лимита";sc.textContent=`Счёт ${R[0]} : ${R[1]}`;nw.textContent=over?"Ещё партия":"Начать заново";nw.classList.toggle("main",!!over);nw.style.order=over?-1:0};
  const fin=o=>{over=o;if(o[0])R[o[0]>0?0:1]++;delete S.sv["duo-"+id];store();FX.win();window.sfDay&&sfDay("g");draw()};
  const go=o=>{prev=z.s;E.eat?.(z.s,o)?FX.clear(1):FX.place();if(E.face||id==="checkers")mv=path.length>2?path.slice(-2):o.p;z.un.push([z.s,z.last]);z.un=z.un.slice(-60);z.s=E.make(z.s,o);z.last=id==="four"?[z.s.s.findIndex((v,i)=>v&&!prev.s[i])]:o.p.length>1?[o.p[0],o.p.at(-1)]:o.p;path=[];save();const r=E.over(z.s,z.un.map(x=>x[0]));if(r)fin(r);else draw()};
  const tap=c=>{if(over||prom)return;const k=key(c),M=E.moves(z.s),n=(path.length?M.filter(m=>path.every((x,j)=>m.p[j]===x)):M).filter(m=>m.p[path.length]===k),full=n.filter(m=>m.p.length===path.length+1);
    if(n.length&&(path.length||M[0].p.length===1||n[0].p.length>1)){path.push(k);if(full.length>1){const t=E.turn(z.s);prom=h("div","prom"+(t<0&&z.face?" up":""));prom.append(h("span","","Превратить в"));full.forEach(m=>{const b=btn("bq","",()=>{prom.remove();prom=null;go(m)});b.innerHTML=PLAY.piece(t*m.m.p);prom.append(b)});g.after(prom);return}if(full.length)return go(full[0]);return draw()}
    if(path.length>1)return;path=M.some(m=>m.p[0]===k)&&path[0]!==k?[k]:[];draw()};
  const un=btn("p-b","Вернуть ход",()=>{if(over||prom||!z.un.length)return;[z.s,z.last]=z.un.pop();path=[];prev=null;save();draw()}),
   ck=btn("p-b","",()=>{z.lim=LIM[(LIM.indexOf(z.lim)+1)%3];save();draw()}),sc=h("span","du-s"),
   tn=btn("p-b","Сидим рядом",()=>{z.face=!z.face;box.classList.toggle("face",z.face);tn.textContent=z.face?"Сидим рядом":"Сидим напротив";save();draw()});
  let sure=0;const nw=btn("p-b","",()=>{if(!over&&z.un.length&&!sure){sure=1;nw.textContent="Точно заново?";setTimeout(()=>{sure=0;if(!over)nw.textContent="Начать заново"},3000);return}sure=0;prom?.remove();prom=null;const f=z.face,l=z.lim;z=fresh(l);z.face=f;over=null;path=[];prev=null;save();draw()});
  if(ctx.saved==null){z.face=true}box.classList.add("duo");box.classList.toggle("face",z.face);tn.textContent=z.face?"Сидим рядом":"Сидим напротив";
  const bar=h("div","p-bar");bar.append(un,tn,ck,nw);box.append(B.e,g,A.e,sc,bar);draw();
  const tm=setInterval(()=>{if(over||document.hidden||!z.un.length||document.querySelector(".gameov .sh-w"))return;const k=E.turn(z.s)>0?0:1;z.c[k]++;if(z.lim&&z.c[k]>=z.lim)return fin([k?1:-1,"Время вышло"]);if(z.c[k]%5===0)save();time()},1000);
  return()=>{clearInterval(tm);box.classList.remove("duo","face")}};
const HOW={chess:"Обычные шахматы на одном телефоне.",checkers:"Русские шашки на одном телефоне. Бить обязательно, и назад тоже.",four:"Бросайте фишки в столбцы по очереди. Побеждает тот, кто первым соберёт четыре подряд.",reversi:"Зажимай чужие фишки между своими, и они станут твоими. В конце побеждает тот, у кого фишек больше."};
for(const id in GAMES)add({id:"duo-"+id,like:id,duo:1,topic:"_duo",t:"logic",n:GAMES[id].n+" вдвоём",d:"Играйте с другом на одном телефоне.",how:HOW[id]+" Положите телефон между собой: верхняя панель повёрнута к сопернику. Если сидите рядом, нажмите «Сидим рядом». Часы можно включить до первого хода. Счёт партий сохраняется.",run:run(id)});

/* ================= РАЗБОР ОШИБОК: только по желанию, сам в ленту не попадает ================= */
S.miss=S.miss||[];
PLAY.slip=(it,right)=>{if(it.order||it.img||it.oi||!it.o||!it.x)return;const i=S.miss.findIndex(m=>m.q===it.q);if(right){if(i>=0&&it.redo)S.miss.splice(i,1)}else if(i<0){S.miss.push({q:it.q,o:it.o,a:it.a,x:it.x});S.miss=S.miss.slice(-80)}store()};
const def={id:"redo",make:async()=>shuffle(S.miss).slice(0,8).map(m=>{const r=m.o[m.a],o=shuffle(m.o);return{q:m.q,o,a:o.indexOf(r),x:m.x,key:m.q,redo:1}})};
add({id:"redo",topic:"_redo",flat:1,t:"quiz",inline:true,n:"Разбор ошибок",d:"Вопросы, на которых ты ошибся.",run:(box,end,ctx)=>{if(S.miss.length)return PLAY.runQuiz(def,box,end,ctx);box.append(h("p","q-load","Ошибок не осталось. Новые вопросы появятся здесь, если где-то промахнёшься."))}});
})();
