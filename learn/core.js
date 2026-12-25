/* Тренажёр, общая часть без экрана: формулы, разбор текста тем, проверка ответов.
   Этот же файл использует scripts/check_learn.mjs, поэтому здесь нет обращений к странице. */
(function(W){
"use strict";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);

/* ---------- формулы: $x^2$, $3/4$, ${a+b}/{c}$, $√{x+1}$, $2 1/3$, $log_2 8$, $vec(a)$, $sys{x+y=5 ; x−y=1}$ ---------- */
const FN=/^(sin|cos|tg|ctg|arcsin|arccos|arctg|arcctg|log|lg|ln|lim|max|min|НОД|НОК)(?![a-zа-яё])/i;
function tex(src){
  const s=src.trim();let i=0;
  const mo=(c,x="")=>`<mo${x}>${esc(c)}</mo>`,row=a=>a.length===1?a[0]:`<mrow>${a.join("")}</mrow>`;
  function group(end){const out=[];
    while(i<s.length&&s[i]!==end){
      if(s[i]===" "){i++;continue}
      let a=script(atom());
      while(s[i]==="/"){i++;const b=script(atom());a=`<mfrac>${a}${b}</mfrac>`}
      out.push(a)}
    if(end)i++;return row(out.length?out:["<mrow></mrow>"])}
  function script(a){let up,dn;
    while(s[i]==="^"||s[i]==="_"){const c=s[i++];if(c==="^")up=atom(1);else dn=atom(1)}
    return up&&dn?`<msubsup>${a}${dn}${up}</msubsup>`:up?`<msup>${a}${up}</msup>`:dn?`<msub>${a}${dn}</msub>`:a}
  function atom(sc){
    const r=s.slice(i);let m;
    if(m=r.match(/^\d+(?: \d{3}(?!\d))*(?:,\d+(?:\(\d+\))?)?/)){i+=m[0].length;return`<mn>${m[0].replace(/ /g,"&#8239;")}</mn>`}
    if(s[i]==="{"){i++;return group("}")}
    if(s[i]==="("){i++;return`<mrow>${mo("(",' stretchy="true"')}${group(")")}${mo(")",' stretchy="true"')}</mrow>`}
    if(s[i]==="√"){i++;if(s[i]==="["){i++;const n=group("]");return`<mroot>${atom(1)}${n}</mroot>`}return`<msqrt>${atom(1)}</msqrt>`}
    if(r.startsWith("sys{")){i+=4;const e=s.indexOf("}",i),p=s.slice(i,e).split(";");i=e+1;return`<mrow>${mo("{",' stretchy="true"')}<mtable columnalign="left">${p.map(x=>`<mtr><mtd>${tex(x).replace(/<\/?math[^>]*>/g,"")}</mtd></mtr>`).join("")}</mtable></mrow>`}
    if(r.startsWith("vec(")){const e=s.indexOf(")",i),x=s.slice(i+4,e);i=e+1;return`<mover><mi mathvariant="normal">${esc(x)}</mi><mo>→</mo></mover>`}
    if(m=r.match(FN)){i+=m[0].length;return`<mi class="fn" mathvariant="normal">${m[0]}</mi>`}
    if(m=r.match(/^[а-яё][а-яё.]*/i)){i+=m[0].length;return`<mtext>${esc(m[0])}</mtext>`}
    if(m=r.match(/^[a-zα-ωΔΣΩπ]/i)){i++;let x=m[0];while(s[i]==="'"){x+="′";i++}return`<mi mathvariant="normal">${esc(x)}</mi>`}
    const c=s[i++];
    if(c==="-"||c==="−")return mo("−",sc||!/[\dа-яa-z)}°²]\s*$/i.test(s.slice(0,i-1))?' form="prefix" lspace="0" rspace="0"':"");
    if(c==="°"||c==="%"||c==="∣"||c==="′")return mo(c,' lspace="0" rspace="0" stretchy="false"');
    if(c==="*")return mo("·");
    if(c==="<"&&s[i]==="="){i++;return mo("≤")}if(c===">"&&s[i]==="="){i++;return mo("≥")}
    return mo(c)}
  const o=[];while(i<s.length)o.push(group());
  return`<math>${row(o)}</math>`}

/* программа в обратных кавычках, ⏎ это новая строка */
function code(s){const t=s.replace(/⏎/g,"\n").split(/("[^"\n]*"|'[^'\n]*'|#[^\n]*)/).map((p,i)=>i%2?`<i class="${p[0]==="#"?"cc":"cs"}">${esc(p)}</i>`:esc(p).replace(/\b(for|in|while|if|elif|else|def|return|and|or|not|True|False|None|break|continue|import|from)\b/g,'<b>$1</b>')).join("");return t.includes("\n")?`<code class="cd">${t}</code>`:`<code>${t}</code>`}
/* текст: `код`, **важно**, [[термин]] или [[термин|как в тексте]], $формула$, ударение большой буквой внутри слова: вОды */
/* длинная формула делится по знаку равенства, чтобы на телефоне перейти на новую строку */
function texl(x){if(x.length<18)return tex(x);let d=0,k=-1;for(let i=1;i<x.length-1;i++){if(x[i]==="("||x[i]==="{")d++;else if(x[i]===")"||x[i]==="}")d--;else if(!d&&"=→⇄≈".includes(x[i])&&(k<0||Math.abs(i-x.length/2)<Math.abs(k-x.length/2)))k=i}return k<0?tex(x):`<span class="fl">${tex(x.slice(0,k))}<wbr>${tex(x.slice(k))}</span>`}
function rich(t){t=String(t);if(t.includes("`"))return t.split(/(`[^`]+`)/).map(p=>p[0]==="`"&&p.length>1?code(p.slice(1,-1)):rich(p)).join("");return t.split(/(\$[^$]+\$)/).map(p=>p[0]==="$"&&p.length>2?texl(p.slice(1,-1)):
  esc(p).replace(/(\d) (?=\d{3}(?!\d))/g,"$1\u00a0").replace(/(\d) (?=(?:г|кг|м|л|мл|см|мм|км|мкм|°C|дптр|кДж|Дж|Н|с|ч|лет)(?![а-яёa-z]))/gi,"$1\u00a0").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[\[(.+?)(?:\|(.+?))?\]\]/g,(m,a,b)=>`<button type="button" class="tm" data-tm="${a}">${b||a}</button>`).replace(/([а-яё])([АЕИОУЫЭЮЯ])(?![А-ЯЁ])/g,(m,a,b)=>a+b.toLowerCase()+"\u0301")).join("").replace(/(<math(?:(?!<\/math>)[^])*<\/math>)(<\/span>)?([.,;:!?)»]+)/g,(m,a,b,c)=>`<span class="fp">${a}${c}</span>${b||""}`)}
const plain=t=>String(t).replace(/`/g,"").replace(/⏎/g,"; ").replace(/\$/g,"").replace(/\*\*/g,"").replace(/\[\[(.+?)(?:\|(.+?))?\]\]/g,(m,a,b)=>b||a);

/* ---------- числа, как их пишет человек: 1,5  1.5  3/4  2 1/3  −7  12 000 ---------- */
function num(t){if(typeof t==="number")return t;
  let s=String(t).trim().replace(/[−–—]/g,"-").replace(/\./g,",").replace(/\u202f|\u00a0/g," ").replace(/\s+/g," ").replace(/^(-?) /,"$1");
  let m;const f=x=>parseFloat(x.replace(/ /g,"").replace(",","."));
  if(m=s.match(/^(-?)(\d+) (\d+) ?\/ ?(\d+)$/))return+m[4]?(m[1]?-1:1)*(+m[2]+m[3]/m[4]):NaN;
  if(m=s.match(/^(-?\d+(?:,\d+)?) ?\/ ?(\d+(?:,\d+)?)$/))return f(m[2])?f(m[1])/f(m[2]):NaN;
  if(/^-?\d{1,3}( \d{3})+(,\d+)?$/.test(s)||/^-?\d+(,\d+)?$/.test(s))return f(s);
  return NaN}
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
const same=(a,b,tol=0)=>Math.abs(a-b)<=Math.max(tol,1e-9*Math.max(1,Math.abs(b)));
/* красивое число в формуле */
const fmt=(v,d=6)=>{const r=Math.round(v*10**d)/10**d;let[a,b]=String(Math.abs(r)).split(".");if(a.length>4)a=a.replace(/\B(?=(\d{3})+$)/g," ");return(r<0?"−":"")+a+(b?","+b:"")};
/* дробь: сокращает и выделяет целую часть */
const frac=(n,d,mixed=true)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;n/=g;d/=g;const s=n<0?"−":"";n=Math.abs(n);if(d===1)return s+n;if(mixed&&n>d)return`${s}${Math.floor(n/d)} ${n%d}/${d}`;return`${s}${n}/${d}`};
const word=s=>String(s).toLowerCase().replace(/ё/g,"е").replace(/[’‘ʼ`´]/g,"'").replace(/[−–—]/g,"-").replace(/[.!?»«"“”]/g,"").replace(/\s+/g," ").replace(/ ?([,;:+*/=()-]) ?/g,"$1").trim();

/* проверка ответа. Возвращает {ok, note, why} */
function check(q,v){
  const T=q.t;
  if(T==="n"){const x=num(v);if(isNaN(x))return{ok:false,bad:true};
    for(const a of q.a)if(same(x,num(a),q.tol)){let note="";const m=String(v).replace(/−/g,"-").match(/(\d+) ?\/ ?(\d+)$/);if(m&&gcd(+m[1],+m[2])>1)note="Верно, но дробь ещё можно сократить.";return q.irr&&note?{ok:false,why:"Значение верное, но здесь просят несократимую дробь. Сократи её до конца."}:{ok:true,note}}
    const w=(q.bad||[]).find(b=>same(x,num(b[0]),q.tol));let why=w&&w[1];
    if(!why){const a=num(q.a[0]);if(a&&same(x,-a))why="Число верное, но знак потерян: проверь минус.";else if(a&&[10,100,1000,.1,.01,.001].some(k=>same(x,a*k)))why="Цифры верные, но запятая или единицы сдвинуты: ошибка в 10, 100 или 1000 раз.";else if(String(v).includes(",")&&Math.abs(x-a)<.06*Math.abs(a)&&!q.tol)why="Почти: похоже, ты округлил. Здесь нужен точный ответ, можно дробью."}
    return{ok:false,why}}
  if(T==="k"){const r=q.f.map((f,i)=>{const x=num(v[i]);return!isNaN(x)&&f.a.some(a=>same(x,num(a),q.tol))});let ok=r.every(Boolean);if(!ok&&q.any){const s=v.map(num).sort((a,b)=>a-b),t=q.f.map(f=>num(f.a[0])).sort((a,b)=>a-b);ok=s.every((x,i)=>same(x,t[i]))}return{ok,each:ok?r.map(()=>true):r}}
  if(T==="w"){const x=word(v);if(q.a.some(a=>word(a)===x))return{ok:true};const w=(q.bad||[]).find(b=>word(b[0])===x);return{ok:false,why:w&&w[1]}}
  if(T==="c"){const o=q.o[v];return{ok:!!o.ok,why:o.why}}
  if(T==="m"){const r=q.o.map((o,i)=>!!o.ok===v.includes(i));return{ok:r.every(Boolean),each:r}}
  if(T==="o")return{ok:v.every((x,i)=>q.o[x]===q.o[i]),each:v.map((x,i)=>q.o[x]===q.o[i])};
  if(T==="t"){const r=q.p.map((p,i)=>!!p.ok===v.includes(i));return{ok:r.every(Boolean),each:r}}
  if(T==="g"||T==="b"||T==="p")return{ok:v.every(Boolean),each:v};
  if(T==="e"){return{ok:!!q.o[v].ok,why:q.o[v].ok?"":"В этой строке всё верно."+(q.o.some(o=>o.x.includes("$"))?" Проверяй каждый переход: что изменилось по сравнению с прошлой строкой?":"")}}
  return{ok:false}}

/* ---------- текст темы ---------- */
const cut=s=>s.split(" | ").map(x=>x.trim());
function parseTask(line){
  const m=line.match(/^([1-3?]) ([a-z]) (.+)$/);if(!m)throw Error("непонятное задание: "+line.slice(0,70));
  const d=m[1]==="?"?0:+m[1],t=m[2];let[body,sol]=m[3].split(/ >> /);
  const P=cut(body),q={t,d,q:P[0],key:P[0]+"¦"+(P[1]||""),s:sol?sol.split(" // ").map(x=>x.trim()):[]},R=P.slice(1);
  const wh=x=>{const[a,b]=x.split(" # ");return[a.trim(),b?.trim()]};
  if(t==="c")q.o=R.map((x,i)=>{const[a,b]=wh(x);return{x:a,ok:i===0,why:b}});
  else if(t==="m")q.o=R.map(x=>({x:x.slice(1).trim(),ok:x[0]==="+"}));
  else if(t==="n"){q.a=R[0].split(" ; ");for(const x of R.slice(1)){if(x.startsWith("ед ")){q.u=x.slice(3)}else if(x.startsWith("± "))q.tol=num(x.slice(2));else if(x==="несокр")q.irr=1;else(q.bad??=[]).push(wh(x))}}
  else if(t==="w"){q.a=R[0].split(" ; ");q.bad=R.slice(1).map(wh)}
  else if(t==="k"){q.f=[];for(const x of R){if(x==="любой порядок"){q.any=1;continue}const[l,a]=x.split(" :: ");q.f.push({l,a:a.split(" ; ")})}}
  else if(t==="o")q.o=R;
  else if(t==="p")q.p=R.map(x=>x.split(" :: "));
  else if(t==="b")q.b=R.map(x=>{const[n,l]=x.split(" :: ");return{n,l:l.split(" ; ").map(y=>y.trim())}});
  else if(t==="g"){q.g=R[0]||P[0];if(!R[0])q.q="Вставь пропущенное"}
  else if(t==="t"){q.p=[];(R[0]).split(/(\[[^\]]+\])/).forEach(x=>{if(!x)return;if(x[0]==="[")q.p.push({x:x.slice(1,-1),ok:1});else x.split(/(\s+)/).forEach(y=>{if(y)q.p.push(/^\s+$/.test(y)?{sp:1,x:" "}:{x:y})})});q.p=q.p.filter(p=>p.x)}
  else if(t==="e")q.o=R.map(x=>x[0]==="*"?{x:x.slice(1).split(" ^^ ")[0].trim(),ok:1,fix:x.split(" ^^ ")[1]}:{x});
  else throw Error("неизвестный вид задания "+t);
  return q}
function parse(txt){
  const T={sc:[],terms:{},rules:[],tasks:[],gens:[],banks:[],need:[],src:[],prob:[]};let S=null,ex=null,bank=null,mode="";
  for(let raw of txt.split("\n")){const l=raw.trim();if(!l||l.startsWith("//"))continue;
    const c=l[0],r=l.slice(2).trim();
    if(l.startsWith("--- ")){mode=l.slice(4);bank=null;continue}
    if(mode==="термины"&&l.startsWith("src:")){T.src.push(l.slice(4).trim());continue}
    if(mode==="задачи"){
      if(l.startsWith("ген ")){T.gens.push(...l.slice(4).split(/\s+/));continue}
      T.tasks.push(parseTask(l));continue}
    if(mode.startsWith("банк= ")){if(!bank){const[a,...c]=cut(mode.slice(6));T.banks.push(bank={q:a,c,w:[]})}const m=l.match(/^([1-3]) ([1-5]) (.+?)(?: : (.+))?$/);if(!m||+m[2]>bank.c.length)throw Error("банк: "+l);bank.w.push({d:+m[1],i:m[2]-1,g:m[3],why:m[4]||""});continue}
    if(mode.startsWith("банк")){if(!bank)T.banks.push(bank={q:mode.slice(5),w:[]});const m=l.match(/^([1-3]) (.+?)(?: : (.+))?$/);if(!m)throw Error("банк: "+l);bank.w.push({d:+m[1],g:m[2],why:m[3]||""});continue}
    if(mode==="разбор"||c==="*"&&l[1]===" "){ /* задача с полным разбором */
      if(c==="*"&&l[1]===" "){ex={k:"ex",q:r,st:[],a:""};if(mode==="разбор")T.prob.push(ex);else{if(!S)throw Error("пример вне экрана");S.b.push(ex)}continue}}
    if(c==="+"&&l[1]===" "&&ex){const[a,b]=r.split(" // ");ex.st.push({x:a,w:b||""});continue}
    if(c==="="&&l[1]==="="&&ex){ex.a=l.slice(2).trim();ex=null;continue}
    if(c==="@"){T.hook=r;continue}
    if(l.startsWith("need:")){T.need=l.slice(5).split(",").map(x=>x.trim()).filter(Boolean);continue}
    if(l.startsWith("src:")){T.src.push(l.slice(4).trim());continue}
    if(c==="="&&l[1]===" "){const[a,b]=r.split(" | ");T.terms[a.toLowerCase()]={n:a,d:b};continue}
    if(c==="&"){S={h:r,b:[]};T.sc.push(S);ex=null;continue}
    if(!S)throw Error("текст до первого экрана: "+l.slice(0,60));ex=null;
    if(c==="!"){S.b.push({k:"rule",x:r});T.rules.push(r);continue}
    if(c==="-"&&l[1]===" "){const p=S.b[S.b.length-1];p?.k==="ul"?p.l.push(r):S.b.push({k:"ul",l:[r]});continue}
    if(c==="~"){const[a,cap]=r.split(" | "),[n,...g]=a.split(" ");S.b.push({k:"lab",n,g:Object.fromEntries(g.map(x=>{const j=x.indexOf("=");return j<0?[x,1]:[x.slice(0,j),x.slice(j+1)]})),cap});continue}
    if(c==="#"){S.b.push({k:"tab",r:[...(S.b[S.b.length-1]?.k==="tab"?S.b.pop().r:[]),r.split(" | ")]});continue}
    if(c==="?"){S.b.push({k:"ask",q:parseTask(l)});continue}
    if(c===":"){const x=raw.slice(raw.indexOf(":")+2).trimEnd(),p=S.b[S.b.length-1];p?.k==="code"?p.x+="⏎"+x:S.b.push({k:"code",x});continue}
    if(c==="»"){S.b.push({k:"mis",x:r});continue}
    S.b.push({k:"p",x:l})}
  return T}

/* план: предметы, разделы, темы */
function parsePlan(txt){const L=[];let s,sec;
  for(const raw of txt.split("\n")){const l=raw.trim();if(!l||l.startsWith("//"))continue;
    if(l[0]==="@"){const[id,n,pal,d,cl]=cut(l.slice(1).trim());L.push(s={id,n,pal,d,cl,sec:[],t:[]});continue}
    if(l[0]==="&"){s.sec.push(sec={n:l.slice(1).trim(),t:[]});continue}
    const m=l.match(/^([+·]) (.+)$/);if(!m)throw Error("план: "+l);const[id,n,c,h]=cut(m[2]);const t={id:s.id+"/"+id,k:id,n,c:+c,h:h||"",on:m[1]==="+",s,sec};sec.t.push(t);s.t.push(t)}
  return L}

/* ---------- случайности ---------- */
const rnd=n=>Math.floor(Math.random()*n),r=(a,b)=>a+rnd(b-a+1),of=a=>a[rnd(a.length)],shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const GEN={};
const mk={
  /* число: вопрос, ответ, шаги, {u единица, bad типичные ошибки} */
  n:(q,a,s,o={})=>({t:"n",q,a:[].concat(a).map(x=>String(typeof x==="number"?+x.toFixed(9):x)),s,...o,bad:(o.bad||[]).filter(b=>!isNaN(num(b[0]))&&!same(num(b[0]),num([].concat(a)[0]))).map(b=>[String(b[0]),b[1]])}),
  c:(q,ok,w,s)=>{const seen=new Set([ok]),o=[{x:ok,ok:true}];for(const y of w){const[a,b]=Array.isArray(y)?y:[y];if(!seen.has(a)&&o.length<4){seen.add(a);o.push({x:a,ok:false,why:b})}}return{t:"c",q,o,s}},
  k:(q,f,s,o={})=>({t:"k",q,f:f.map(([l,a])=>({l,a:[].concat(a).map(x=>String(typeof x==="number"?+x.toFixed(9):x))})),s,...o})};
/* задание из генератора: берёт функцию своей сложности */
function make(name,d){const g=GEN[name];if(!g)throw Error("нет генератора "+name);const f=Array.isArray(g)?g[Math.min(d,g.length)-1]||g[g.length-1]:g;const q=f(d);q.d=d;q.gen=name;q.key=q.key||plain(q.q)+"¦"+JSON.stringify(q.a||q.f||q.o?.map(x=>x.x));return q}
/* несколько слов из банка одним заданием */
function fromBank(b,d,skip,n=b.c?6:5){let L=b.w.filter(w=>w.d===d&&!skip(w.g));if(L.length<n)L=L.concat(shuffle(b.w.filter(w=>w.d!==d&&!skip(w.g))));if(L.length<n)L=shuffle(b.w);else L=shuffle(L.slice(0,Math.max(n,L.filter(w=>w.d===d).length)));L=L.slice(0,n);return{t:"g",d,q:b.q,g:L.map(w=>w.g).join("\n"),why:L.map(w=>w.why),keys:L.map(w=>w.g),key:L.map(w=>w.g).join(),s:[],bank:b}}
const plural=(n,a,b,c)=>{n=Math.abs(n)%100;const x=n%10;return n>10&&n<20?c:x===1?a:x>1&&x<5?b:c};

W.LC={esc,tex,rich,code,plain,num,gcd,lcm:(a,b)=>a/gcd(a,b)*b,same,fmt,frac,word,check,parse,parseTask,parsePlan,rnd,r,of,shuffle,GEN,mk,make,fromBank,plural};
})(typeof window==="undefined"?globalThis:window);
