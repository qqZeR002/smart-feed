/* Мини-игры на экране: рисунок для карточки, квиз внутри карточки, полноэкранное окно, итог с подстройкой сложности. */
(function(){
"use strict";
const {h,btn,G,rnd,shuffle}=PLAY;
/* ---------- рисунки карточек, цвета из палитры ---------- */
const S="var(--s)",A="var(--a)",I="var(--i)",W="#fff",D="#0003",N="#15171c";
const tx=(x,y,t,s,f=N,w=700)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" font-weight="${w}" text-anchor="middle" font-family="'Golos Text',Inter,sans-serif">${t}</text>`;
const rc=(x,y,w,hh,f,r=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${f}"/>`;
const grid=(n,x,y,s,g,f)=>{let o="";for(let r=0;r<n;r++)for(let c=0;c<n;c++)o+=f(r,c,x+c*(s+g),y+r*(s+g),s);return o};
const ART={
 sudoku:()=>rc(108,48,200,200,D,18)+rc(100,40,200,200,W,18)+grid(3,112,52,54,7,(r,c,x,y,s)=>{const v="5·3·7·1·9"[r*3+c],k=r===1&&c===1;return rc(x,y,s,s,k?A:S,8)+(v==="·"?"":tx(x+s/2,y+39,v,34))}),
 cross:()=>{const w=[["Т","И","Г","Р"],[1,-1,"ИГРА"]];let o="";[..."КОСМОС"].forEach((c,i)=>o+=rc(62+i*47,118,44,44,W,7)+tx(84+i*47,149,c,26));[..."РАКЕТА"].forEach((c,i)=>{if(i!==2)o+=rc(62,118+(i-2)*47,44,44,i%2?S:A,7)+tx(84,149+(i-2)*47,c,26)});[..."ЛУНА"].forEach((c,i)=>o+=i===1?"":"");return o},
 scan:()=>grid(4,96,44,49,5,(r,c,x,y,s)=>{const m=["q🦊ЛИ","qСЛО","ИНОq","qМИР"][r],a=[...m][c];return a==="q"?rc(x,y,s,s,A,7)+`<path d="M${x+32} ${y+18}l9 7-9 7z" fill="${N}"/><path d="M${x+9} ${y+16}h18M${x+9} ${y+25}h14M${x+9} ${y+34}h18" stroke="${N}" stroke-width="4"/>`:rc(x,y,s,s,W,7)+tx(x+s/2,y+35,a,27)}),
 mahjong:()=>[[118,112,3,S],[196,112,12,S],[274,112,21,S],[156,52,31,W],[236,60,27,W]].map(([x,y,f,c])=>rc(x-36,y-34+8,78,104,D,12)+rc(x-39,y-37,78,104,c===S?"#efe7d2":W,12)+`<g transform="translate(${x-30} ${y-33}) scale(1.5 1.75)">${PLAY.test.face(f).replace("<svg",'<svg width="40" height="54" overflow="visible"')}</g>`).join(""),
 assoc:()=>[[-14,52,S,"Марс"],[0,140,W,"Венера"],[14,228,A,"Планеты"]].map(([r,x,c,t],i)=>`<g transform="rotate(${r} ${x+55} 230)">${rc(x+5,56,120,168,D,16)}${rc(x,50,120,168,c,16)}${tx(x+60,i===2?150:142,t,i===2?25:28)}${i===2?`<path d="M${x+40} 106v-26l11 11 9-15 9 15 11-11v26z" fill="${N}"/>`:""}</g>`).join(""),
 chess:()=>grid(4,92,36,54,0,(r,c,x,y,s)=>rc(x,y,s,s,(r+c)%2?S:W,0))+`<g transform="translate(140 80) scale(2.75)" style="--pf:${N};--ps:${N}">${PLAY.piece(-2)}</g>`,
 mate:()=>grid(4,92,36,54,0,(r,c,x,y,s)=>rc(x,y,s,s,r===1&&c===2?A:(r+c)%2?S:W,0))+`<g transform="translate(140 80) scale(2.75)">${PLAY.piece(-6)}</g>`,
 checkers:()=>grid(4,92,36,54,0,(r,c,x,y,s)=>rc(x,y,s,s,(r+c)%2?S:W,0)+((r+c)%2&&r!==1?`<circle cx="${x+27}" cy="${y+27}" r="20" fill="${r?W:N}" stroke="${N}" stroke-width="3"/><circle cx="${x+27}" cy="${y+27}" r="11" fill="none" stroke="${r?N:W}" stroke-width="3"/>`:"")),
 five:()=>[..."КНИГА"].map((c,i)=>rc(42+i*65,104,58,68,[W,A,W,S,W][i],12)+tx(71+i*65,152,c,38)).join(""),
 links:()=>grid(4,60,52,0,0,(r,c)=>rc(60+c*72,48+r*50,66,44,[W,S,A,I][(r*3+c*(c%2?3:1))%4],10)),
 mines:()=>grid(4,98,38,48,6,(r,c,x,y,s)=>{const v=["1  2","12F2"," 3**","1F3*"][r][c]||" ";return rc(x,y,s,s,v===" "?S:v==="F"||v==="*"?A:W,8)+(v==="F"?`<path d="M${x+18} ${y+10}v28M${x+18} ${y+11}l18 8-18 8" stroke="${N}" stroke-width="4" fill="${N}"/>`:v>"0"&&v<"9"?tx(x+s/2,y+34,v,28,["","#1f4fb8","#1b7a4b","#c8322b"][v]):"")}),
 nono:()=>grid(7,108,40,24,4,(r,c,x,y,s)=>rc(x,y,s,s,["0100010","0111110","1101011","1111111","1011101","0100010","1100011"][r][c]==="1"?A:W,4)),
 water:()=>[[A,S,A,W],[S,W,S,A],[W,A],[S]].map((t,i)=>`<path d="M${70+i*70} 46v142a24 24 0 0 0 48 0V46" fill="none" stroke="${I}" stroke-width="6"/>`+t.map((c,k)=>rc(76+i*70,166-k*34,36,k?34:38,c,k?0:14)).join("")).join(""),
 fill:()=>grid(4,98,38,48,6,(r,c,x,y,s)=>rc(x,y,s,s,["1122","1122","3333","3333"][r][c]==="1"?A:["1122","1122","3333","3333"][r][c]==="2"?S:W,9)+tx(x+s/2,y+34,"ЛУСЛАННОКАРТАКНИ"[r*4+c],27)),
 diff:()=>[[34,W],[208,W]].map(([x,c],i)=>rc(x+5,57,158,170,D,18)+rc(x,50,158,170,c,18)+`<circle cx="${x+46}" cy="98" r="22" fill="${A}"/><path d="M${x+16} 200l44-62 34 42 20-24 30 44z" fill="${S}"/>`+(i?`<circle cx="${x+122}" cy="88" r="13" fill="${N}"/>`:"")).join("")+`<circle cx="330" cy="88" r="26" fill="none" stroke="${A}" stroke-width="7"/>`,
 anagram:()=>[..."ЕКРТОА"].map((c,i)=>rc(28+i*58,i%2?84:62,52,58,[W,S,A][i%3],10)+tx(54+i*58,(i%2?84:62)+42,c,34)).join("")+[..."РАКЕТА"].map((c,i)=>rc(48+i*52,178,46,46,i<3?W:"none",9)+`<rect x="${48+i*52}" y="178" width="46" height="46" rx="9" fill="none" stroke="${I}" stroke-width="3" stroke-dasharray="6 6"/>`+(i<3?tx(71+i*52,212,c,28):"")).join(""),
 2048:()=>grid(4,98,38,48,6,(r,c,x,y,s)=>{const v=[2,"",4,2,"",8,16,4,2,64,32,"",4,512,1024,8][r*4+c];return rc(x,y,s,s,!v?D:v>100?A:v>8?S:W,8)+(v?tx(x+s/2,y+(v>999?31:33),v,v>999?18:v>99?22:27):"")}),
 cipher:()=>[["З",7],["",12],["А",3],["",7],["И",19]].map(([c,n],i)=>rc(42+i*65,92,58,82,c?W:S,12)+tx(71+i*65,138,c,34)+tx(71+i*65,165,n,17)).join(""),
};
const pic=g=>ART[g.id]?`<svg class="pic" viewBox="0 0 400 280" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${ART[g.id]()}</svg>`:`<div class="gem"><span>${g.e||"🎮"}</span></div>`;

/* ---------- запуск и итог ---------- */
function start(g,box,{again,back,other}){
  let stop=null,dead=false;box.innerHTML="";PLAY.rest(g.id);
  const ctx={lv:PLAY.level(g.id),saved:PLAY.saved(g.id),save:v=>PLAY.save(g.id,v)};
  const end=(title,v,o={})=>{if(dead)return;dead=true;stop&&stop();if(title==null)return again(PLAY.get("math"));
    const p=o.p??(o.win?1:o.win===false?0:.5),win=o.win??p>=.5,ch=PLAY.done(g.id,p),rec=window.gameBest&&v!=null?gameBest(g.id,v):{};box.innerHTML="";const r=h("div","g-res"+(win?" win":""));
    r.append(h("div","g-big",title));if(rec.rec)r.append(h("p","g-rec","Новый рекорд!"));if(o.text)r.append(h("p","",o.text));
    if(o.best>2)r.append(h("p","",`Лучшая серия: ${o.best} подряд.`));
    if(o.miss?.length){const d=h("div","g-miss");d.append(h("b","","Запомни верные ответы"));o.miss.slice(0,4).forEach(([q,a])=>{const e=h("p","");e.append(h("span","",q+" "),h("strong","",a));d.append(e)});r.append(d)}
    const lv=h("p","g-lv",ch>0?`Уровень вырос до ${PLAY.level(g.id)}.`:ch<0?"В следующий раз дам чуть полегче.":PLAY.level(g.id)===PLAY.top(g.id)?`Уровень ${PLAY.level(g.id)}, это высший.`:`Уровень ${PLAY.level(g.id)}.`);
    const how=h("div","g-how"),ask=h("span","","Как тебе сложность?");how.append(ask);[["Легко",1],["В самый раз",0],["Сложно",-1]].forEach(([t,d])=>how.append(btn("g-hb",t,e=>{if(d)PLAY.move(g.id,d);how.innerHTML="";how.append(h("span","",d>0?"Понял, следующее задание будет сложнее.":d<0?"Понял, следующее задание будет легче.":"Отлично, так и продолжим."))})));
    r.append(lv,how,btn("q-next",g.t==="quiz"?"Ещё раунд":"Следующее задание",()=>again(g)));if(other)r.append(btn("q-next ghost","Другая игра",other));if(back)r.append(btn("q-next ghost","Вернуться в ленту",back));box.append(r)};
  stop=g.run(box,end,ctx)||null;return()=>{dead=true;stop&&stop()}}

/* ---------- игра прямо в карточке ---------- */
const live=new Map();
PLAY.mount=function(card){const box=card.querySelector(".qz");if(!box||live.has(card))return;let id=card.dataset.g;const go=g=>{live.get(card)?.();if(g.id!==id){id=g.id;card.querySelector(".qn").textContent=g.n}live.set(card,start(g,box,{again:go}))};go(PLAY.get(id))};
PLAY.sweep=()=>{for(const [c,s] of live)if(!c.isConnected){s();live.delete(c)}};
PLAY.cardHTML=function(it,pal,esc){const g=PLAY.get(it.game);if(!g)return"";const st=PLAY.S.k[g.id],sv=PLAY.saved(g.id),lv=PLAY.level(g.id);
  if(g.inline)return`<article class="card story qcard" data-id="${esc(it.id)}" data-g="${esc(g.id)}" style="${pal}"><div class="qtop"><b class="qn">${esc(g.n)}</b><span>Уровень ${lv}</span></div><div class="qz"></div></article>`;
  return`<article class="card story gamecard" data-id="${esc(it.id)}" data-g="${esc(g.id)}" style="${pal}"><div class="art">${pic(g)}</div><div class="txt"><div class="head"><div class="meta"><b>Мини-игра</b><span>Уровень ${lv}${st?.n?`, сыграно ${st.n}`:""}</span></div><h2>${esc(g.n)}</h2><p>${esc(g.d)}</p></div><div class="bar"><button class="act more" data-a="game">${sv?"Продолжить":"Играть"}</button></div></div></article>`};

/* ---------- список всех игр: выбрать любую самому ---------- */
const GROUPS=[["Логика и доски",g=>g.t==="logic"&&!g.topic],["Что больше, дороже, раньше",g=>g.vs],["Квизы",g=>g.t==="quiz"&&!g.vs&&!g.topic],["Быстрые игры",g=>g.t==="fun"],["Квизы по темам",g=>g.topic&&g.t==="quiz"&&g.main]],LEAD=["chess","checkers","sea","four","reversi","cross","scan","sudoku","mahjong","assoc","mate"];
PLAY.listHTML=(pal,esc)=>{const pos=g=>{const i=LEAD.indexOf(g.id);return i<0?99:i};
  return`<article class="card story glist" data-id="g-list" style="${pal}"><h2>Все игры</h2><p>Выбери любую или листай дальше, там игры идут вперемешку.</p>${GROUPS.map(([n,f])=>`<h3>${n}</h3><div class="gl">${G.filter(f).sort((a,b)=>pos(a)-pos(b)).map(g=>`<button data-a="pickgame" data-g="${esc(g.id)}"><b>${esc(g.n)}</b><small>${PLAY.saved(g.id)&&!g.inline?"Продолжить":"Уровень "+PLAY.level(g.id)}</small></button>`).join("")}</div>`).join("")}</article>`};

PLAY.hub=(el,o)=>{el.innerHTML='<h1>Игры</h1>'+PLAY.listHTML('',o.esc);el.onclick=e=>{const b=e.target.closest('[data-g]');if(b)openGame(b.dataset.g)}};
/* ---------- полноэкранное окно ---------- */
let stopGame=null;
window.openGame=function(id,style){
  const ov=document.getElementById("game");let g=PLAY.get(id);if(!g)return;if(style)ov.style.cssText=style;
  const close=()=>{stopGame&&stopGame();stopGame=null;ov.classList.remove("on");ov.innerHTML="";document.querySelectorAll(`.gamecard[data-g="${g.id}"] .act.more`).forEach(b=>b.textContent=PLAY.saved(g.id)?"Продолжить":"Играть")};
  const open=x=>{g=x;stopGame&&stopGame();ov.innerHTML="";const top=h("div","g-top"),t=h("div","g-title");t.append(h("b","",g.n),h("span","",`Уровень ${PLAY.level(g.id)}`));const sv=PLAY.saved(g.id);
    top.append(t);if(sv&&!["chess","checkers"].includes(g.id)){let sure=0;const b=btn("g-x","Другое поле",()=>{if(!sure){sure=1;b.textContent="Точно сменить?";setTimeout(()=>{sure=0;b.textContent="Другое поле"},3000);return}PLAY.done(g.id,0);open(g)});top.append(b)}
    top.append(btn("g-x","Закрыть",close));const how=h("details","g-rule"),sm=h("summary","","Как играть");how.append(sm,h("p","",g.how||g.d));how.open=!(PLAY.S.k[g.id]?.n>1);const box=h("div","g-box");ov.append(top,how,box);ov.classList.add("on");ov.scrollTop=0;
    stopGame=start(g,box,{again:open,back:close,other:()=>{const nx=PLAY.seq();let y;do y=nx();while(y.inline||y.id===g.id);PLAY.shown(y.id);open(y)}})};
  open(g)};
})();
