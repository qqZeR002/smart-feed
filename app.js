/* Умная лента: познавательная лента в стиле TikTok.
   Карточки берутся из feed.json (его обновляет GitHub Actions), подбор и профиль хранятся на телефоне. */
{
const TOPICS={
  ai:{n:"Нейросети",c:"#00463c",k:"#e6f5c8",a:"#ff6f59"},
  tech:{n:"Технологии",c:"#12355b",k:"#cfe6ff",a:"#ffb648"},
  science:{n:"Наука",c:"#3b2a6b",k:"#e4dcff",a:"#7ee0c3"},
  space:{n:"Космос",c:"#0d1b3d",k:"#d9e4ff",a:"#ffd166"},
  brain:{n:"Мозг и обучение",c:"#6b1d3f",k:"#ffd9e8",a:"#9be7ff"},
  history:{n:"История",c:"#6a3b0c",k:"#ffe7c7",a:"#9fd4ff"},
  books:{n:"Книги",c:"#4b2e1e",k:"#ffe9d6",a:"#7fd1ff"},
  code:{n:"Программирование",c:"#1f3a2a",k:"#d6ffd9",a:"#ff9f68"},
  save:{n:"Экономия денег",c:"#2b3a12",k:"#eef7c8",a:"#ff7aa2"},
  earn:{n:"Как зарабатывать",c:"#5a2a12",k:"#ffe2cf",a:"#8fe3b0"},
  startup:{n:"Стартапы",c:"#123f52",k:"#d3f1ff",a:"#ffcf5c"},
  psy:{n:"Психология",c:"#4a2550",k:"#f3dcff",a:"#ffe08a"},
  health:{n:"Здоровье",c:"#0f4a4a",k:"#d2fbf7",a:"#ff8a6b"},
  english:{n:"Английский",c:"#7a1f2b",k:"#ffe1e4",a:"#8fd3ff"},
  fun:{n:"Смешные видео",c:"#5b2a86",k:"#fff0b8",a:"#7ee0c3"},
  comedy:{n:"Стендап и юмористы",c:"#7a2a52",k:"#ffd9ec",a:"#ffd166"},
  mukbang:{n:"Мукбанг и еда-шоу",c:"#7a3a12",k:"#ffe6cc",a:"#9be7ff"},
  cooking:{n:"Рецепты",c:"#6b2a12",k:"#ffe0cc",a:"#7ee0c3"},
  food:{n:"Правильное питание",c:"#3f5a12",k:"#efffcc",a:"#ff8a6b"},
  fitness:{n:"Фитнес и тело",c:"#12483a",k:"#d2fff0",a:"#ffb648"},
  sport:{n:"Спорт",c:"#1d4d2a",k:"#d8ffd9",a:"#ffb648"},
  cars:{n:"Авто",c:"#2e2e38",k:"#e6e6f5",a:"#ff6f59"},
  gaming:{n:"Видеоигры",c:"#2a1f5e",k:"#e2dcff",a:"#7ee0c3"},
  film:{n:"Кино и сериалы",c:"#2a2a5e",k:"#e2e2ff",a:"#ff6f59"},
  music:{n:"Музыка",c:"#4a1f5e",k:"#f5dcff",a:"#ffd166"},
  travel:{n:"Путешествия",c:"#0f4560",k:"#d6f3ff",a:"#ff9f68"},
  invest:{n:"Инвестиции",c:"#14402e",k:"#d9ffe9",a:"#ffcf5c"}
};
/* большие темы знаний: список в know/topics.js, карточки в know/<ключ>.json. Цвета считаются из оттенка h */
const KNOW=window.KNOW||[],KN=new Set(KNOW.map(t=>t.k));
for(const t of KNOW)TOPICS[t.k]={n:t.n,h:t.h,c:`hsl(${t.h} 55% 22%)`,k:`hsl(${t.h} 90% 91%)`,a:`hsl(${(t.h+150)%360} 85% 68%)`};
/* оттенок (0–360) нужен карте знаний; цвета карточек берутся из готовых палитр, см. ART.look */
const HUE={ai:255,tech:232,science:290,space:272,brain:350,history:55,books:72,code:155,save:112,earn:38,startup:200,psy:322,health:182,english:18,fun:300,comedy:342,mukbang:46,cooking:28,food:130,fitness:165,sport:146,cars:242,gaming:284,film:264,music:310,travel:212,invest:160};
const hueOf=k=>{const t=TOPICS[k];if(HUE[k]!=null)return HUE[k];if(t?.h!=null)return HUE[k]=+t.h;return HUE[k]=(ART.hash(k)*137)%360};
const palOf=k=>ART.look(k),cssOf=k=>ART.css(palOf(TOPICS[k]?k:"science"));
/* фигура по содержанию карточки; если такая недавно была в ленте, берётся другая фигура темы */
const lastForms=[],formMemo=new Map();
const formOf=it=>formMemo.get(it.id)||ART.about(it.title+" "+(it.hook||""),(it.tags||[]).join(" "))||ART.pick(it.topic,TOPICS[it.topic]?.n,it.id);
/* группы тем для знакомства */
const GROUPS=[["Знания",["ai","tech","science","space","brain","history","psy","health","code","books","english"]],
  ["Деньги и карьера",["earn","save","invest","startup"]],
  ["Юмор и отдых",["fun","comedy","film","gaming","music","travel"]],
  ["Еда и тело",["mukbang","cooking","food","fitness","sport","cars"]]];
{const g=new Map();for(const t of KNOW)(g.get(t.g)||g.set(t.g,[]).get(t.g)).push(t.k);GROUPS.splice(1,0,...g)}
const KIND={game:"Мини-игра",video:"Видео",news:"Новость",article:"Мини-статья",fact:"Факт",quiz:"Квиз",book:"Книга"};
const LEVELS=["Новичок","Немного разбираюсь","Профи"];
const FORMATS=["Видео","Свежие новости","Объяснения и статьи","Короткие факты","Квизы","Книги"];
const FMT_KIND={"Видео":["video"],"Свежие новости":["news"],"Объяснения и статьи":["article"],"Короткие факты":["fact"],"Квизы":["quiz"],"Книги":["book"]};

/* ---------- утилиты ---------- */
const $=i=>document.getElementById(i);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okUrl=u=>typeof u==="string"&&/^https:\/\//.test(u);
const okVid=v=>typeof v==="string"&&/^[\w-]{6,20}$/.test(v);
const hash=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const fmtDate=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||"");if(!m)return"";return new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString("ru-RU",{day:"numeric",month:"long"})};
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const ICON={
 cap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.500 2.500 9.200 12 14l9.500-4.800z"/><path d="M6.500 11.500v4.700c1.500 1.700 3.300 2.500 5.500 2.500s4-.8 5.500-2.500v-4.700M21.500 9.500v5.500"/></svg>',
 like:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20.3S3.6 15.6 3.6 9.4A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.4 2.6c0 6.2-8.4 10.9-8.4 10.9z"/></svg>',
 save:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6.2 5.4a2 2 0 0 1 2-2h7.600a2 2 0 0 1 2 2v15.200l-5.8-4.2-5.8 4.200z"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
 stop:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
 on:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>',
 etc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>',
 down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10l5 5 5-5"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 feed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect class="f" x="4.6" y="6.8" width="14.8" height="13.6" rx="3.2"/><path d="M7.4 3.600h9.2" stroke-linecap="round"/></svg>',
 look:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle class="f" cx="10.8" cy="10.8" r="6.6"/><path d="M15.8 15.800l4.6 4.6"/></svg>',
 play2:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect class="f" x="3.6" y="3.6" width="7.2" height="7.2" rx="2"/><circle class="f" cx="16.8" cy="7.2" r="3.7"/><path class="f" d="M7.2 13.500l3.9 6.900H3.300z"/><rect class="f" x="13.2" y="13.4" width="7.2" height="7.2" rx="2"/></svg>',
 shelf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path class="f" d="M6.2 5.400a2 2 0 0 1 2-2h7.600a2 2 0 0 1 2 2v15.200L12 16.400l-5.8 4.200z"/></svg>',
 me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle class="f" cx="12" cy="8" r="4.2"/><path class="f" d="M4.2 20.400c.9-4 4-6 7.8-6s6.9 2 7.8 6z" stroke-linejoin="round"/></svg>',
 info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.600M7.600 7.600L12 3.400l4.400 4.200M6.400 11.400H6a2 2 0 0 0-2 2v5.200a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5.200a2 2 0 0 0-2-2h-.4"/></svg>',
 off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
};
function toast(t){const e=$("toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),2600)}

/* ---------- профиль (резюме) и состояние ---------- */
const DEF={done:false,chW:{},topics:[],who:"",about:"",goals:"",books:"",level:"",formats:[],interests:[],score:{},tagW:{},likes:{},saves:{},liked:[],disliked:[]};
let P=Object.assign({},DEF,LS.get("sf.profile",{}));
let ALL=[],updated="",seen=new Set(LS.get("sf.seen",[])),filter="for",order=[],shown=0,soundOn=LS.get("sf.sound",true);
const save=()=>LS.set("sf.profile",P);
const topicsOn=()=>P.topics.length?P.topics:Object.keys(TOPICS);

/* ---------- алгоритм рекомендаций ----------
   оценка = интерес к теме (выбор + лайки + время чтения)
          + интерес к тегам (лайки/«не интересно»)
          + совпадения с ключевыми словами из резюме
          + любимые форматы; свежее и непросмотренное выше. */
function score(it){
  let v=(P.score[it.topic]||0)+(P.topics.includes(it.topic)?3:0);
  for(const t of it.tags||[])v+=(P.tagW[t.toLowerCase()]||0)*.7;
  if(P.interests.length){const txt=(it.title+" "+(it.body||"")+" "+(it.tags||[]).join(" ")).toLowerCase();let m=0;for(const w of P.interests){if(INTRE[w]){if(INTRE[w].test(txt))m++;continue}const k=String(w).toLowerCase().slice(0,6);if(k.length>3&&txt.includes(k))m++}v+=Math.min(4,m*1.5)}
  for(const f of P.formats)if((FMT_KIND[f]||[]).includes(it.kind))v+=1.5;
  // любимые авторы и похожие на них (всё считается только на этом устройстве)
  const ch=it.source_title;if(ch&&P.chW){const w=P.chW[ch];if(w!=null)v+=Math.max(-6,Math.min(8,w))*.9;else v+=simAuthor(ch)}
  v+=wishBoost(it);
  if(P.disliked.some(d=>d.id===it.id))v-=100;
  return v;
}
/* «похожие авторы»: у каналов, которые ты не видел, ищем общие темы и теги с твоими любимыми каналами */
let chTags=null;const simCache=new Map();
function simAuthor(ch){
  const fav=Object.entries(P.chW||{}).filter(([,w])=>w>=2).map(([c])=>c);if(!fav.length)return 0;
  const key=ch+"|"+fav.length;if(simCache.has(key))return simCache.get(key);
  if(!chTags){chTags=new Map();for(const x of ALL){if(!x.source_title)continue;let t=chTags.get(x.source_title);if(!t)chTags.set(x.source_title,t=new Set());t.add("#"+x.topic);for(const g of x.tags||[])t.add(g.toLowerCase())}}
  const me=chTags.get(ch);let best=0;
  if(me)for(const f of fav){const o=chTags.get(f);if(!o)continue;let c=0;for(const t of me)if(o.has(t))c++;best=Math.max(best,c/Math.max(3,Math.min(me.size,o.size)))}
  const r=Math.min(3,best*4);simCache.set(key,r);return r;
}
let sPos=new Map();
function arrange(list){
  // add: когда карточка попала в ленту (старый, но только что добавленный ролик идёт вместе со свежими)
  const day=t=>Math.floor((t||0)/864e5);
  list.sort((a,b)=>(seen.has(a.id)-seen.has(b.id))||(day(b.add||b.ts)-day(a.add||a.ts))||(score(b)-score(a))||((b.ts||0)-(a.ts||0)));
  const out=[],used=new Set();
  const ids=new Set(list.map(x=>x.id));
  for(const it of list){if(used.has(it.id)||(it.related&&ids.has(it.related)&&!used.has(it.related)))continue;
    // серия: связанные карточки подряд (книга → применение → квиз; новость → квиз по ней)
    const grp=it.series?list.filter(x=>x.series===it.series&&x.topic===it.topic):[it,...list.filter(x=>x.related===it.id)];
    grp.sort((x,y)=>((x.kind==="quiz")-(y.kind==="quiz"))||((y.ts||0)-(x.ts||0)));
    grp.forEach((x,i)=>{if(used.has(x.id))return;used.add(x.id);if(it.series&&grp.length>1)sPos.set(x.id,`${x.series} · ${i+1} из ${grp.length}`);out.push(x)});
  }
  return out;
}
const inT=(it,k)=>it.topic===k||(k==="books"&&!!it.book_title)||(k==="english"&&((it.kind==="video"&&(it.lang||"en")!=="ru"&&it.topic!=="fun")||!!it.en));
/* ---------- поиск (на устройстве) и вишлист ---------- */
let sq="";
const SYN=[[/антропик|anthropic|клод|claude/,"anthropic|антропик|claude|клод|амоде"],[/амоде|amodei|дарио/,"амоде|amodei|anthropic"],[/\bсео\b|\bceo\b|гендир|глав[аы]|основател/,"ceo|глава|основател|гендиректор|сео"],
 [/openai|опенаи|чатгпт|chatgpt|альтман|altman/,"openai|chatgpt|gpt|альтман|altman"],[/маск|musk|tesla|тесла|spacex/,"маск|musk|tesla|spacex|тесл"],[/интервью|подкаст|interview|podcast/,"интервью|подкаст|разговор|interview|podcast|беседа"],
 [/космос|space|nasa|наса/,"космос|космич|nasa|вселен|планет|звёзд|space"],[/деньг|финанс|money/,"деньг|финанс|доход|бюджет|инвест|money"]];
const QSTOP=new Set("про как что это для или где когда видео ролик статья статьи ролики видосы покажи найди хочу the and about with".split(" "));
function qTerms(q){q=q.toLowerCase();const ws=(q.match(/[a-zа-яё0-9]{2,}/gi)||[]).filter(w=>!QSTOP.has(w));const groups=ws.map(w=>{const st=w.length>5?w.slice(0,w.length-2):w;return new RegExp(st.replace(/[^a-zа-яё0-9]/gi,""),"i")});
  for(const[re,alt]of SYN)if(re.test(q))groups.push(new RegExp(alt,"i"));for(const[n]of INTS)if(INTRE[n].test(" "+q+" "))groups.push(INTRE[n]);return groups}
function searchScore(it,G){if(!G.length)return 0;const T=(it.title||"")+" "+(it.en_title||""),B=(it.body||"")+" "+(it.more||"")+" "+(it.hook||""),X=(it.tags||[]).join(" ")+" "+(it.source_title||"")+" "+(TOPICS[it.topic]?.n||"");
  let v=0,hit=0,strong=0,hasStrong=0;for(const g of G){const weak=WEAK.test(g.source);if(!weak)hasStrong=1;let h=0;if(g.test(T)){v+=3;h=1}if(g.test(X)){v+=2;h=1}if(g.test(B)){v+=1;h=1}hit+=h;if(h&&!weak)strong++}
  if(hasStrong&&!strong)return 0;return hit>=Math.min(2,G.length)?v+hit*2:0}
const WEAK=/^(интерв|подка|разгов|ceo|глав|сео|ролик|видео|стат|новост)/;
function searchList(q){const G=qTerms(q);return ALL.filter(it=>!P.disliked.some(d=>d.id===it.id)).map(it=>[searchScore(it,G),it]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
const wishG=new Map();
function wishBoost(it){if(!P.wish?.length)return 0;let v=0;for(const w of P.wish){if(!w||typeof w.q!=="string")continue;let G=wishG.get(w.q);if(!G)wishG.set(w.q,G=qTerms(w.q));if(searchScore(it,G)>=6)v+=4}return Math.min(8,v)}
function pass(it){const on=topicsOn();if(P.disliked.some(d=>d.id===it.id))return false;if(filter==="saved")return !!P.saves[it.id];return !seen.has(it.id)&&(filter==="for"?(it.topic==="fun"||on.some(k=>k!=="english"&&inT(it,k))||(on.includes("english")&&it.topic==="english")):inT(it,filter))}
const plain=new Set();
function buildOrder(){
  sPos=new Map();
  if(filter==="search")return withVideos(searchList(sq).slice(0,120));
  if(filter==="games")return games(20);
  if(filter==="session")return APP.session()?.list||[];
  const on=new Set(topicsOn());
  let pool=ALL.filter(it=>!it.day&&pass(it));
  if(filter!=="for")return sprinkle(withVideos(arrange(pool)),[]);
  const fun=arrange(pool.filter(it=>it.topic==="fun"));pool=pool.filter(it=>it.topic!=="fun");
  // «Для тебя»: блоки по 3 карточки одной темы, темы по интересу; каждая 5-я тема смежная, для кругозора
  const by={};for(const it of pool)(by[it.topic]??=[]).push(it);
  const qs=Object.keys(by).sort((a,b)=>score({topic:b})-score({topic:a})).map(k=>arrange(by[k]));
  // соседние темы: по одной карточке из каждой по кругу, чтобы кругозор был шире
  const oth=new Map();for(const it of arrange(ALL.filter(it=>!on.has(it.topic)&&!seen.has(it.id)&&!P.disliked.some(d=>d.id===it.id))))(oth.get(it.topic)||oth.set(it.topic,[]).get(it.topic)).push(it);
  const oq=[...oth.values()].map(q=>[Math.random()-(KN.has(q[0].topic)?.5:0),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),other=[];while(oq.some(q=>q.length))for(const q of oq)if(q.length)other.push(q.shift());
  const often=P.knowV?5:2;// пока человек не выбрал новые темы, знакомим с ними чаще
  const out=[];let round=0;
  while(qs.some(q=>q.length)){
    for(const q of qs){
      if(!q.length)continue;let n=0;
      while(q.length&&(n<3||(q[0].series&&q[0].series===out[out.length-1]?.series)||q[0].related===out[out.length-1]?.id)){out.push(q.shift());n++}
      if(++round%often===0&&other.length)out.push(other.shift());
    }
  }
  /* «Угадай» встречается каждые 6–7 карточек с самого начала, темы не повторяются подряд */
  const gs=[],gt=new Set();for(const it of arrange(ALL.filter(x=>APP.guess(x.id)&&!seen.has(x.id)&&!x.day&&!P.disliked.some(d=>d.id===x.id))).map(x=>[score(x)+Math.random()*3+(on.has(x.topic)?2:0),x]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])){if(gs.length>13)break;if(gt.has(it.topic))continue;gt.add(it.topic);gs.push(it)}
  /* шкала и выбор из ответов по очереди */
  {const a=gs.filter(x=>APP.guess(x.id).r),b=gs.filter(x=>!APP.guess(x.id).r);gs.length=0;while(a.length||b.length){if(b.length)gs.push(b.shift());if(a.length)gs.push(a.shift())}}
  const gi=new Set(gs.map(x=>x.id)),res=sprinkle(withVideos(out.filter(x=>!gi.has(x.id))),fun);gs.forEach((x,i)=>res.splice(Math.min(res.length,2+i*7),0,x));APP.recalls().forEach((r,i)=>res.splice(5+i*8,0,r));const today=ALL.find(x=>x.id===dayId(new Date()));
  if(today&&!seen.has(today.id))res.splice(1,0,today);
  if(P.done&&KNOW.length&&!P.knowV)res.splice(2,0,{id:"know-new",kind:"knownew",topic:"science"});
  /* два вопроса рядом утомляют: между ними не меньше трёх обычных карточек, лишние показываются как простые статьи */
  plain.clear();let far=9;for(const x of res){if(x.kind==="recall")far=0;else if(APP.guess(x.id)){if(far<4)plain.add(x.id);else far=0}far++}
  /* 3D-модели в ленту не подмешиваем: они лежат в «Обзоре» и открываются из статьи. Исключения: «Глазами другого» и «Машина времени», она каждый раз открывается на другом годе и поэтому возвращается */
  const eyes=D3.list.find(x=>x.scene==="sight");if(eyes&&!seen.has(eyes.id))res.splice(Math.min(res.length,4),0,eyes);
  const past=D3.list.find(x=>x.scene==="time");if(past)res.splice(Math.min(res.length,9),0,past);
  return res;
}
/* разбавляем: лёгкий ролик примерно каждые 6 карточек, мини-игра или квиз примерно каждые 5 */
let gameN=0;
const gameCard=g=>({id:"g-"+g.id+"-"+(gameN++),kind:"game",topic:"fun",game:g.id,title:g.n});
const games=n=>{const nx=PLAY.seq();return Array.from({length:n},()=>gameCard(nx()))};
const LOAD={article:2,book:1.6,news:1.4,fact:1.2,quiz:.6};
function sprinkle(list,fun){
  const out=[],nx=window.PLAY&&PLAY.seq(),br=window.PLAY&&PLAY.breaths(),used=new Set();let k=0,w=2,b=0;
  for(const it of list){out.push(it);k++;
    if(k%6===0&&fun.length)out.push(fun.shift());
    /* пауза приходит не по счёту карточек, а по нагрузке: после двух-трёх статей раньше, после роликов позже.
       Каждая вторая пауза это передышка на полминуты, остальные обычные игры и квизы */
    w+=it.kind==="video"?(it.short?.7:1.3):LOAD[it.kind]||1;
    if(w>=6.5&&nx&&filter!=="saved"){w=0;
      if(b++%2===0){out.push(gameCard(br()));continue}
      // квиз или кроссворд по теме карточек, которые только что были на экране; через раз обычная игра
      const t=KN.has(filter)?filter:out.slice(-5).reverse().find(x=>KN.has(x.topic))?.topic,tg=t&&(KN.has(filter)||b%4===2)?PLAY.byTopic(t).find(g=>!used.has(g.id)):null;
      if(tg)used.add(tg.id);out.push(gameCard(tg||nx()))}
  }
  return out.concat(fun);
}
/* ролик минимум каждые 3 карточки (если ролики есть); серии не разрываем */
function withVideos(list){
  const all=list.filter(x=>x.kind==="video"&&!x.series&&x.topic!=="fun"),rest=list.filter(x=>!all.includes(x)),out=[];let gap=0;
  // видео: и короткие, и длинные
  const sh=all.filter(x=>x.short),lo=all.filter(x=>!x.short),vids=[];let n=0;
  // короткие и длинные поровну, русские ролики вперемешку с иностранными
  const ru=a=>a.filter(x=>x.lang==="ru"),en=a=>a.filter(x=>x.lang!=="ru"),mix=(a,b)=>{const o=[];while(a.length||b.length){if(a.length)o.push(a.shift());if(b.length)o.push(b.shift())}return o};
  const S=mix(ru(sh),en(sh)),L=mix(ru(lo),en(lo));
  while(S.length||L.length){vids.push((n++%2===1&&L.length)||!S.length?L.shift():S.shift())}
  for(const it of rest){
    if(gap>=2&&vids.length&&!(it.series&&it.series===out[out.length-1]?.series)){out.push(vids.shift());gap=0}
    out.push(it);gap=it.kind==="video"?0:gap+1;
  }
  return out.concat(vids);
}

/* ---------- отрисовка ---------- */
function actions(it,T){
  return `<div class="acts">
   <button class="act" data-a="like" aria-pressed="${!!P.likes[it.id]}">${ICON.like}Интересно</button>
   <button class="act" data-a="nope">Не интересно</button>
   <button class="act" data-a="save" aria-pressed="${!!P.saves[it.id]}">${ICON.save}${it.kind==="book"?"Хочу прочитать":"Сохранить"}</button>
   ${it.kind!=="video"&&"speechSynthesis" in window?`<button class="act" data-a="listen">${ICON.play}Слушать</button>`:""}
   ${filter!==it.topic?`<button class="act" data-a="topic">Лента «${esc(T.n)}»</button>`:""}
   <button class="act" data-a="share">${ICON.share}Поделиться</button>
  </div>`;
}
/* английский текст: предложения и трудные слова кликабельны, перевод готовит Claude заранее (без внешних сервисов) */
function enText(it){
  const gl=new Map((it.gloss||[]).map(([w,r])=>[w.toLowerCase(),r]));
  const words=s=>esc(s).replace(/[A-Za-z][A-Za-z'-]*/g,w=>gl.has(w.toLowerCase())?`<b class="gw" data-ru="${esc(gl.get(w.toLowerCase()))}">${w}</b>`:w);
  if(Array.isArray(it.pairs)&&it.pairs.length)return `<p class="en">${it.pairs.map(([en,ru])=>`<span class="sn" data-ru="${esc(ru)}">${words(en)}</span>`).join(" ")}</p>`;
  return `<p class="en">${words(it.en)}</p>`;
}
const hook=it=>it.hook?`<p class="hook">${esc(it.hook)}</p>`:"";
/* разный дизайн текстовых карточек: соседние никогда не совпадают */
const coverAt=new Map();let paletteNo=0;
/* название на обложке: самое длинное слово должно влезть в строку */
const coverSize=t=>{const w=Math.max(...String(t).split(/[\s-]+/).map(x=>x.length));return Math.min(21,Math.max(6,88/w),t.length>40?13:t.length>16?16:21)};
/* самое длинное слово заголовка должно помещаться в строку */
const fitW=t=>{const w=Math.max(...String(t).split(/[\s-]+/).map(x=>x.length));return w>13?` style="--fit:${Math.floor(570/w*Math.min(1.25,innerWidth/390))}px"`:""};
const readLabel=(it,en)=>{const n=+it.long||2;return en||!it.long?"Читать":`Читать, ${n} ${PLAY.plural(n,"минута","минуты","минут")}`};
/* под карточкой одно действие словами, закладка и «Ещё»; всё остальное лежит в шторке */
const ib=(a,ic,lb,pr,o="")=>`<button class="ia" data-a="${a}" aria-label="${lb}" title="${lb}"${pr!=null?` aria-pressed="${pr}"`:""}${o}>${ic}</button>`;
const tail=it=>`${ib("save",ICON.save,"Сохранить",!!P.saves[it.id])}${ib("etc",ICON.etc,"Ещё")}${ib("like",ICON.like,"Интересно",!!P.likes[it.id]," hidden")}${ib("nope",ICON.x,"Не интересно",null," hidden")}`;
const barHTML=(it,go)=>`<div class="bar">${go}${tail(it)}</div>`;
function etc(it,card){const n=document.createElement("div"),L=[["like",P.likes[it.id]?"Больше не отмечать":"Интересно, показывай такое чаще",ICON.like],["nope","Не интересно",ICON.x],...(it.kind!=="video"&&it.kind!=="quiz"&&"speechSynthesis" in window?[["listen",card.querySelector('[data-a="listen"]')?.dataset.on?"Остановить чтение":"Слушать",ICON.on]]:[]),...(it.kind==="quiz"?[]:[["share","Отправить картинкой",ICON.share]]),["topic",`Лента «${esc(TOPICS[it.topic]?.n||"")}»`,ICON.look]];
  n.className="etc";n.innerHTML=L.map(([a,t,ic])=>`<button data-e="${a}">${ic}<span>${t}</span></button>`).join("");const close=PLAY.sheet(document.body,n,card.getAttribute("style"));
  n.onclick=e=>{const a=e.target.closest("[data-e]")?.dataset.e;if(!a)return;close();if(a==="share")APP.share(it);else if(a==="topic")setFilter(it.topic);else if(a==="listen")listen(it);else card.querySelector(`[data-a="${a}"]`)?.click()}}
function cardHTML(it){
  const T=TOPICS[it.topic]||TOPICS.ai;
  const meta=[esc(T.n),it.kind==="video"?(it.short?"Короткое видео":"Полное видео, надолго"):"",sPos.get(it.id)?esc("Серия: "+sPos.get(it.id)):"",esc(KIND[it.kind]||""),fmtDate(it.date),esc(it.source_title||"")].filter(Boolean).map(x=>`<span>${x}</span>`).join("");
  const vocab=Array.isArray(it.vocab)&&it.vocab.length?`<div class="vocab">${it.vocab.map(v=>`<span><b>${esc(v.en)}</b> — ${esc(v.ru)}</span>`).join("")}</div>`:"";
  const more=it.more?`<details><summary>${it.reveal==="Показать ответ"?"Показать ответ":"Подробнее"}</summary><p>${esc(it.more)}</p>${okUrl(it.source_url)&&it.kind!=="video"?`<p class="meta">Источник: ${esc(it.source_title||"")}</p>`:""}</details>`:"";
  if(it.kind==="knownew")return knowNewHTML(it);
  if(it.kind==="scene")return D3.html(it);
  if(it.kind==="recall"){paletteNo++;return APP.recallHTML(it,cssOf(it.topic))};
  if(it.kind==="game"){const g=PLAY.get(it.game);paletteNo++;return PLAY.cardHTML(it,g?.topic&&TOPICS[g.topic]?cssOf(g.topic):PLAY.pal(it.game),esc)}
  if(it.kind==="video"&&okVid(it.video_id)){
    const yt=!it.platform,th=yt?`background-image:url(https://i.ytimg.com/vi/${esc(it.video_id)}/hqdefault.jpg)`:"";
    return `<article class="card vid tt" data-id="${esc(it.id)}" data-t="${esc(it.topic)}" style="${cssOf(it.topic)}">${MATTER.html(it.topic,it.id)}
    <div class="vbox${it.short?" tall":""}" data-v="${esc(it.video_id)}" data-p="${esc(it.platform||"yt")}" data-l="${esc(it.lang||"en")}"><div class="ph" style="${th}"><button data-a="playv" aria-label="Смотреть">${ICON.play}</button></div><div class="sub" hidden></div></div>
    <div class="under"><button class="cap" data-a="desc" aria-label="Описание: ${esc(it.title)}"><b>${esc(it.title)}</b><span class="meta"><span>${esc(it.source_title||"")}</span></span></button></div>
    <div class="seekw"><input type="range" class="seek" min="0" max="1000" value="0" aria-label="Перемотка видео"><span class="tm">0:00</span></div>
    ${barHTML(it,`<button class="go" data-a="desc">О чём это</button>`)}
    <div class="dsc" hidden><div class="sh-in"><button class="ib sh-x" data-a="undesc" aria-label="Закрыть">${ICON.x}</button>
    <h2>${esc(it.title)}</h2><div class="meta">${meta}</div>${hook(it)}<p>${esc(it.body)}</p>${vocab}${more}${actions(it,T)}</div></div></article>`;
  }
  const quiz=it.kind==="quiz"&&Array.isArray(it.options),en=filter==="english"&&!!it.en&&!quiz,/* обложку одной книги дважды подряд не показываем: у второй карточки живая фигура */book=it.kind==="book"&&it.book_title&&!(paletteNo-(coverAt.get(it.book_title)??-99)<14&&coverAt.get(it.book_title)!==paletteNo);if(book)coverAt.set(it.book_title,paletteNo);
  const n=paletteNo++,mark=it.day?"В этот день":book?"Книга":"";
  const bet=!quiz&&!en&&!it.day&&!book&&!okVid(it.video_id)&&!plain.has(it.id)?APP.guess(it.id):null,yr=it.day&&/^\d{3,4} год$/.test(it.day)?it.day.slice(0,-4):"",hk=it.hook?APP.hookHTML(it.hook):null;
  return `<article class="card story${bet?" bet":""}${book?" bookc":""}${quiz?" quizc":""}${hk?.num&&!bet?" hasnum":""}${(it.hook||"").length>58?" longh":""}" data-id="${esc(it.id)}" data-t="${esc(it.topic)}" data-n="${n}"${en?' data-en="1"':""} style="${cssOf(it.topic)}">
  ${MATTER.html(it.topic,it.id)}<div class="art">${okVid(it.video_id)?`<div class="vbox inart" data-v="${esc(it.video_id)}" data-l="${esc(it.lang||"ru")}"><div class="ph"><button data-a="playv" aria-label="Смотреть видео">${ICON.play}</button><span class="vl">Видео по теме</span></div><div class="sub" hidden></div></div>`:book?`<div class="cover" style="--fs:${coverSize(it.book_title)}cqh"><span>${esc(it.author)}</span><b>${esc(it.book_title)}</b><span>${esc(it.year||"")}</span></div>`:""}</div>
  <div class="txt"><div class="head">${mark?`<p class="k">${mark}</p>`:""}
  ${yr?`<p class="year">${yr}</p>`:""}${bet?`<p class="hk2">${APP.wordsHTML(bet.q)}</p><div class="gs" data-gs="${esc(it.id)}"></div>`:it.hook?`<p class="hk2"${fitW(it.hook)}>${hk.html}</p>`:""}<h2 ${quiz||it.day?"":'data-a="open"'}>${esc(it.day?it.body:en?it.en_title||it.title:it.title)}</h2></div>
  ${quiz?`<div class="opts">${it.options.slice(0,4).map((o,i)=>`<button class="opt" data-q="${i}">${esc(o)}</button>`).join("")}</div><p class="qa" hidden></p>`
  :en?`<div class="tb"><button class="act" data-a="tr">Перевод на русский</button><div class="lang-en">${enText(it)}<p class="meta">Нажми на предложение, чтобы увидеть перевод. Подчёркнутые слова переводятся по нажатию.</p></div><div class="lang-ru" hidden><p><b>${esc(it.title)}</b></p><p>${esc(it.body)}</p>${it.more?`<p>${esc(it.more)}</p>`:""}</div>${vocab}</div>`
  :`<div class="tb"></div>`}
  ${barHTML(it,quiz?"":it.day?`<button class="go" data-a="topic">Ещё по теме</button>`:`<button class="go" data-a="open">${readLabel(it,en)}</button>`)}</div></article>`;
}
/* один раз показываем новые темы: человек сам включает нужные */
function knowNewHTML(it){const g=new Map();for(const t of KNOW)(g.get(t.g)||g.set(t.g,[]).get(t.g)).push(t);
  return `<article class="card end know" data-id="${it.id}" style="overflow:auto;justify-content:safe center;padding-top:76px;-webkit-mask:linear-gradient(transparent 48px,#000 72px);mask:linear-gradient(transparent 48px,#000 72px)"><h2>Новые темы: ${KNOW.length}</h2><p>Отметь, что тебе интересно. Эти темы станут чаще попадаться в ленте, у каждой есть свои квизы.</p>
  ${[...g].map(([n,l])=>`<p class="sub grp">${esc(n)}</p><div class="pick">${l.map(t=>`<button class="chip" data-a="knowpick" data-k="${t.k}" aria-pressed="${P.topics.includes(t.k)}">${esc(t.n)}</button>`).join("")}</div>`).join("")}
  <button class="btn" data-a="knowok">Готово</button></article>`}
function endHTML(){
  if(filter==="search"){const n=order.length;
    return `<article class="card end" id="endCard"><h2>${n?"Это всё, что нашлось":"Пока ничего не нашёл"}</h2><p>По запросу «${esc(sq)}» ${n?`нашлось ${n}`:"в ленте пока нет карточек"}. Я добавил запрос в твой вишлист: как только похожие ролики и статьи появятся, они встанут в ленту «Для тебя» повыше.</p>
    ${(P.wish||[]).length?`<p class="meta">Вишлист: ${(P.wish||[]).map(w=>"«"+esc(w.q)+"»").join(", ")}</p>`:""}<button class="btn" data-a="home">В ленту</button><button class="btn ghost" data-a="clrwish">Очистить вишлист</button></article>`}
  if(filter==="session")return `<article class="card end" id="endCard">${APP.sessionEnd()}</article>`;
  const nm=filter==="saved";
  const next="";
  if(!nm)return `<article class="card end" id="endCard"><h2>Ты посмотрел всё новое</h2><p>Уже прочитанное я не повторяю. Свежая порция приходит раз в день, утром. Можно заглянуть в другие ленты сверху.</p><button class="btn" data-a="reload">Проверить новое</button><button class="btn ghost" data-a="games">Поиграть в игры и квизы</button></article>`;
  return `<article class="card end" id="endCard"><h2>${nm?"Это всё сохранённое":"Ты посмотрел всё свежее"}</h2>
  <p>${nm?"Сохраняй карточки кнопкой «Сохранить», и они появятся здесь.":`Лента обновляется сама раз в день, утром. А пока загляни в другие ленты сверху или поиграй.`}</p>
  <button class="btn" data-a="reload">Проверить новое</button>${nm?"":`<button class="btn ghost" data-a="games">Поиграть в игры и квизы</button>`}</article>`;
}
let byId=new Map();
const PAGE=10;
function render(){
  order=buildOrder();byId=new Map(ALL.map(x=>[x.id,x]));shown=0;
  $("feed").innerHTML=endHTML();more();$("feed").scrollTop=0;
}
/* последний экран: вернуть обычную верхнюю панель */
const endIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){ART.focus(null);D3.focus(null);APP.deckClose();if(activeCard?.classList.contains("exp"))collapse(activeCard);leave();if(filter==="session"){APP.sessionCard("");e.target.innerHTML=APP.sessionEnd()}topMode(e.target)}},{threshold:.6});
/* бесконечная лента без повторов: когда в своих темах всё просмотрено, добираем непросмотренное из соседних тем.
   Уже прочитанное не повторяем. Новое приходит раз в день. */
function refill(){
  if(filter==="saved"||filter==="search"||filter==="session")return;
  if(filter==="games"){order=order.concat(games(20));return}
  const inOrder=new Set(order.map(x=>x.id));
  const extra=ALL.filter(it=>!inOrder.has(it.id)&&!seen.has(it.id)&&!P.disliked.some(d=>d.id===it.id))
    .sort((a,b)=>score(b)-score(a)).slice(0,30).map(x=>Object.assign({},x,{nb:1}));
  order=order.concat(sprinkle(withVideos(extra),[]));
}
function more(){
  const end=$("endCard");if(!end)return;
  if(shown>=order.length)refill();
  const chunk=order.slice(shown,shown+PAGE);shown+=chunk.length;
  end.insertAdjacentHTML("beforebegin",chunk.map(cardHTML).join(""));
  endIO.observe(end);APP.hydrate();
  document.querySelectorAll("#feed .card[data-id]:not([data-o])").forEach(c=>{c.dataset.o=1;io.observe(c)});
}
/* сверху только название ленты; нажатие открывает список */
let FEEDS=[];
function chips(){
  const ks=(P.topics.length?P.topics:Object.keys(TOPICS)).filter(k=>TOPICS[k]).slice().sort((a,b)=>score({topic:b})-score({topic:a})).slice(0,10);
  if(TOPICS[filter]&&!ks.includes(filter))ks.unshift(filter);
  FEEDS=[["for","Для тебя"],["session",filter==="session"?APP.sessionTab():"Сеанс на время"],...(filter==="search"?[["search","Поиск: "+sq.slice(0,24)]]:filter==="saved"?[["saved","Сохранённое"]]:filter==="games"?[["games","Игры подряд"]]:[]),...ks.map(k=>[k,TOPICS[k].n])];
  $("chips").innerHTML=`<button class="tab" aria-haspopup="dialog" aria-label="Выбрать ленту"><span${filter==="session"?' data-f="session"':""}>${esc(FEEDS.find(x=>x[0]===filter)?.[1]||"Для тебя")}</span>${ICON.down}</button>`;
}
const cards=()=>[...document.querySelectorAll("#feed .card")];
const cur=()=>Math.round($("feed").scrollTop/Math.max(1,$("feed").clientHeight));

/* ---------- видео: официальный плеер YouTube прямо в карточке ---------- */
let ytReady=null;const players=new Map();
function loadYT(){
  if(ytReady)return ytReady;
  ytReady=new Promise(res=>{window.onYouTubeIframeAPIReady=res;const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>res();document.head.appendChild(s)});
  return ytReady;
}
/* preload=true: заранее готовим плеер следующего ролика (без воспроизведения), чтобы он стартовал мгновенно */
async function startVideo(card,preload=false){
  const box=card.querySelector(".vbox");if(!box)return;
  if(players.has(card)){if(preload)return;const p=players.get(card);try{wantSound()?p.unMute():p.mute();p.playVideo();if(wantSound())ensurePlaying(card,p)}catch{}return}
  // Rutube и Vimeo: их официальные плееры (со своей перемоткой)
  if(box.dataset.p==="rutube"||box.dataset.p==="vimeo"||box.dataset.p==="tiktok"){
    if(preload||!box.querySelector(".ph"))return;
    const v=box.dataset.v,snd=wantSound();
    const src=box.dataset.p==="tiktok"?(/^\d{8,22}$/.test(v)?`https://www.tiktok.com/player/v1/${v}?autoplay=1&rel=0&description=0&music_info=0${snd?"":"&force_muted=1"}`:""):box.dataset.p==="rutube"?(/^[0-9a-f]{32}$/.test(v)?`https://rutube.ru/play/embed/${v}?autoplay=1${snd?"":"&mute=1"}`:""):(/^\d{5,12}$/.test(v)?`https://player.vimeo.com/video/${v}?autoplay=1&playsinline=1&title=0&byline=0&portrait=0${snd?"":"&muted=1"}`:"");
    if(!src)return;const f=document.createElement("iframe");f.src=src;f.allow="autoplay; fullscreen; picture-in-picture";f.allowFullscreen=true;f.title="Видео";
    box.querySelector(".ph").replaceWith(f);card.classList.add("ext");return}
  await loadYT();if(!window.YT?.Player){ytReady=null;box.querySelector(".ph").innerHTML='<p>Видео не загрузилось. Проверь интернет.</p>';return}
  const foreign=box.dataset.l!=="ru",subs=foreign?await loadSubs(box.dataset.v):null;
  if(players.has(card)||!box.querySelector(".ph"))return;
  const host=document.createElement("div");box.querySelector(".ph").replaceWith(host);
  // свои русские субтитры, если перевод готов; иначе включаем русские субтитры YouTube
  const cc=foreign&&!subs?{cc_load_policy:1,cc_lang_pref:"ru",hl:"ru"}:{cc_load_policy:0,hl:"ru"};
  const p=new YT.Player(host,{host:"https://www.youtube-nocookie.com",videoId:box.dataset.v,playerVars:{playsinline:1,rel:0,modestbranding:1,iv_load_policy:3,autoplay:preload?0:1,mute:wantSound()?0:1,...cc},
    events:{onReady:e=>{try{wantSound()?e.target.unMute():e.target.mute();if(activeCard===card){e.target.playVideo();if(wantSound())ensurePlaying(card,e.target)}else e.target.cueVideoById?.(box.dataset.v)}catch{}},
            onStateChange:e=>{if(e.data===1&&cc.cc_load_policy===1&&!p._cc){p._cc=1;ruCaptions(p)}if(e.data===0){const nx=card.nextElementSibling;nx&&$("feed").scrollTo({top:nx.offsetTop,behavior:"smooth"})}}}});
  players.set(card,p);
  if(subs)subTimers.set(card,setInterval(()=>{if(activeCard!==card)return;let t=0;try{t=p.getCurrentTime?.()||0}catch{}
    const el=box.querySelector(".sub"),ln=subs.find(l=>t>=l[0]&&t<l[1]);if(!el)return;el.hidden=!ln;if(ln&&el.textContent!==ln[2])el.textContent=ln[2]},200));
}
/* стандартные субтитры YouTube: русская дорожка, а если её нет — автоперевод на русский; шрифт поменьше */
function ruCaptions(p){
  try{p.loadModule?.("captions");p.loadModule?.("cc")}catch{}
  setTimeout(()=>{try{
    const list=p.getOption("captions","tracklist")||[],ru=list.find(x=>/^ru/.test(x.languageCode));
    if(ru)p.setOption("captions","track",{languageCode:ru.languageCode});
    else{const src=list.find(x=>/^en/.test(x.languageCode))||list[0];if(src)p.setOption("captions","track",{languageCode:src.languageCode,translationLanguage:{languageCode:"ru",languageName:"Русский"}})}
    p.setOption("captions","fontSize",2);
  }catch{}},800);
}
const subCache=new Map(),subTimers=new Map();
async function loadSubs(v){
  if(subCache.has(v))return subCache.get(v);
  let s=null;try{const r=await fetch("subs/"+encodeURIComponent(v)+".json",{cache:"force-cache"});if(r.ok){const j=await r.json();if(Array.isArray(j.lines))s=j.lines.filter(l=>Array.isArray(l)&&l.length>=3).map(l=>[+l[0],+l[1],String(l[2]).slice(0,160)])}}catch{}
  subCache.set(v,s);return s;
}
/* своя полоса перемотки: у Shorts в YouTube её нет */
const fmtT=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
let seeking=false;
setInterval(()=>{if(seeking||!activeCard)return;const p=players.get(activeCard),r=activeCard.querySelector(".seek");if(!p||!r)return;
  try{const d=p.getDuration?.()||0,t=p.getCurrentTime?.()||0;if(d>0){r.value=Math.round(t/d*1000);r.style.setProperty("--v",t/d*100+"%");activeCard.querySelector(".tm").textContent=fmtT(t)+" / "+fmtT(d)}}catch{}},300);
$("feed").addEventListener("input",e=>{const r=e.target.closest(".seek");if(!r)return;seeking=true;r.style.setProperty("--v",r.value/10+"%");const card=r.closest(".card"),p=players.get(card);
  try{const d=p?.getDuration?.()||0;if(d>0){card.querySelector(".tm").textContent=fmtT(d*r.value/1000)+" / "+fmtT(d)}}catch{}});
$("feed").addEventListener("change",e=>{const r=e.target.closest(".seek");if(!r)return;const card=r.closest(".card"),p=players.get(card);
  try{const d=p?.getDuration?.()||0;if(d>0){p.seekTo(d*r.value/1000,true);p.playVideo()}}catch{}seeking=false});
function pauseVideo(card){const p=players.get(card);try{p?.pauseVideo()}catch{}
  // чужой плеер нельзя поставить на паузу снаружи — просто убираем его, при возврате он загрузится заново
  const f=card.querySelector(".vbox[data-p=rutube] iframe,.vbox[data-p=vimeo] iframe,.vbox[data-p=tiktok] iframe");if(f)f.replaceWith(Object.assign(document.createElement("div"),{className:"ph",innerHTML:`<button data-a="playv" aria-label="Смотреть">${ICON.play}</button>`}))}
function prunePlayers(){const list=cards(),c=cur();for(const [card,p] of players){const i=list.indexOf(card);if(i<0||Math.abs(i-c)>2){try{p.destroy()}catch{}players.delete(card);clearInterval(subTimers.get(card));subTimers.delete(card);const box=card.querySelector(".vbox");if(box&&!box.querySelector(".ph"))box.innerHTML=`<div class="ph"><button data-a="playv" aria-label="Смотреть">${ICON.play}</button></div><div class="sub" hidden></div>`}}}
/* звук: включён по умолчанию; браузер разрешает звук только после первого касания страницы */
let touched=!!navigator.userActivation?.hasBeenActive;
const wantSound=()=>soundOn&&(touched||!!navigator.userActivation?.hasBeenActive);
function onFirstTouch(){if(touched)return;touched=true;const p=players.get(activeCard);if(p&&soundOn){try{p.unMute();p.playVideo()}catch{}}}
for(const ev of["pointerdown","keydown","touchend"])addEventListener(ev,onFirstTouch,{capture:true,passive:true});
function ensurePlaying(card,p){setTimeout(()=>{try{if(activeCard===card&&p.getPlayerState?.()!==1&&!p.isMuted?.()){p.mute();p.playVideo();toast("Коснись экрана, и я включу звук")}}catch{}},1600)}
function drawSnd(){const b=$("snd");b.innerHTML=soundOn?ICON.on:ICON.off;b.setAttribute("aria-label",soundOn?"Выключить звук":"Включить звук")}
$("snd").onclick=()=>{soundOn=!soundOn;LS.set("sf.sound",soundOn);drawSnd();for(const p of players.values()){try{soundOn?p.unMute():p.mute()}catch{}}toast(soundOn?"Звук включён":"Звук выключен")};

/* ---------- что сейчас на экране: время чтения, автоплей, подгрузка ---------- */
let activeCard=null,dwell=null;
function leave(){if(!dwell)return;const sec=(Date.now()-dwell.t)/1000,it=byId.get(dwell.id),d0=dwell;dwell=null;if(!it)return;APP.learned(it,sec);
  /* сколько реально посмотрел: учитываем и долю, и абсолютное время (10 минут часового видео — сильный сигнал).
     Каждую карточку засчитываем ОДИН раз: повторные просмотры и ролик, крутящийся по кругу, ленту не меняют. */
  const done=new Set(LS.get("sf.credited",[]));if(done.has(it.id))return;
  let dv=0;
  try{const p=d0.card&&players.get(d0.card);if(p&&p.getDuration){const d=p.getDuration()||0,t=Math.min(p.getCurrentTime()||0,sec+2);
    if(d>0){const fr=t/d,m=t/60;
      if(d<=180)dv=fr>=.8?1.2:fr>=.5?.6:(t<4?-.4:0);                 // короткое: по доле
      else dv=t<8?-.3:m<1?0:Math.min(2,.4+Math.log2(1+m)*.45);         // длинное: по минутам, с затуханием (1 мин≈.85, 10 мин≈2)
    }}}catch{}
  if(!dv&&it.kind!=="video"&&sec>10)dv=Math.min(.6,sec/60);              // текст: дочитал — небольшой плюс
  if(!dv)return;
  done.add(it.id);LS.set("sf.credited",[...done].slice(-4000));
  P.score[it.topic]=(P.score[it.topic]||0)+dv*.5;
  for(const g of it.tags||[]){const k=g.toLowerCase();P.tagW[k]=(P.tagW[k]||0)+dv*.3}
  if(it.kind==="video"&&it.source_title){P.chW=P.chW||{};P.chW[it.source_title]=(P.chW[it.source_title]||0)+dv;simCache.clear()}
  save()}
const io=new IntersectionObserver(es=>{
  for(const e of es){if(!e.isIntersecting)continue;const card=e.target,id=card.dataset.id;
    if(activeCard&&activeCard!==card){pauseVideo(activeCard);stopSpeech()}
    if(activeCard&&activeCard!==card&&activeCard.classList.contains("exp"))collapse(activeCard);
    if(activeCard!==card)APP.deckClose();activeCard=card;topMode(card);ART.focus(card);D3.focus(card);APP.enter(card);leave();APP.seenCard(card);if(!card.dataset.dy){card.dataset.dy=1;day("c")}dwell={id,t:Date.now(),card};if(filter==="session")APP.sessionCard(id);if(card.dataset.g)PLAY.shown(card.dataset.g);else if(!id.startsWith("rc-"))seen.add(id);clearTimeout(io.t);io.t=setTimeout(()=>LS.set("sf.seen",[...seen].slice(-6000)),800);
    if(card.classList.contains("vid"))startVideo(card);
    // фоновая подготовка: только ближайший следующий ролик, чтобы не тратить трафик и батарею
    const list=cards(),i=list.indexOf(card),nx=list.slice(i+1,i+3).find(c=>c.classList.contains("vid"));
    if(nx)setTimeout(()=>{if(activeCard===card)startVideo(nx,true)},1200);
    prunePlayers();PLAY.sweep();for(const c of list.slice(i,i+3)){D3.warm(c);if(c.classList.contains("qcard"))PLAY.mount(c);const v=c.querySelector("canvas.live");if(c!==card){if(v)ART.still(v);APP.prep(c)}}
    if(cards().length-cards().indexOf(card)<=4)more();
  }
},{threshold:.6});

/* ---------- действия ---------- */
function bump(it,d){P.score[it.topic]=(P.score[it.topic]||0)+d;if(it.source_title){P.chW=P.chW||{};P.chW[it.source_title]=(P.chW[it.source_title]||0)+d*2;simCache.clear()}for(const t of it.tags||[]){const k=t.toLowerCase();P.tagW[k]=(P.tagW[k]||0)+d}}
$("feed").addEventListener("click",e=>{
  const w=e.target.closest(".gw,.sn");
  if(w){const card=w.closest(".card");card.querySelectorAll(".tip").forEach(x=>x.remove());
    const tip=document.createElement("span");tip.className="tip";tip.textContent=w.dataset.ru;w.after(tip);return}
  if(e.target.closest(".card.exp .tb")&&!e.target.closest('[data-a="tr"]'))return;
  const op=e.target.closest('[data-a="open"]');if(op&&!e.target.closest("a,summary,.gw,.sn,[data-deeper]")){const it0=byId.get(op.closest(".card")?.dataset.id);if(it0){openReader(it0);return}}
  const b=e.target.closest("button");if(!b||b.closest(".qz"))return;
  const card=b.closest(".card"),it=byId.get(card?.dataset.id),a=b.dataset.a;
  if(a==="reload")return loadFeed(true);
  if(a==="game"){openGame(card.dataset.g,card.getAttribute("style"));return}
  if(a==="pickgame"){openGame(e.target.closest("[data-g]").dataset.g,card.getAttribute("style"));return}
  if(a==="knowpick"){const k=b.dataset.k,on=!P.topics.includes(k);P.topics=on?[...P.topics,k]:P.topics.filter(x=>x!==k);b.setAttribute("aria-pressed",on);save();return}
  if(a==="knowok"){P.knowV=1;save();setFilter("for");toast("Готово, лента собрана заново");return}
  if(a==="games"){go("games");return}
  if(a==="session"){APP.sessionStart();return}
  if(a==="home"){setFilter("for");return}
  if(a==="clrwish"){P.wish=[];save();toast("Вишлист очищен");return}
  if(!it)return;
  if(a==="tr"){const en=card.querySelector(".lang-en"),ru=card.querySelector(".lang-ru");const show=ru.hidden;ru.hidden=!show;en.hidden=show;b.textContent=show?"Показать оригинал":"Перевод на русский";return}
  if(a==="read"||a==="open"){openReader(it);return}
  if(a==="deeper"){if(!LS.get("sf.wtoken","")){toast("Подключи вишлист в профиле, и я напишу подробную статью");return}
    const d=LS.get("sf.deeper",[]);if(!d.includes(it.id)){d.push(it.id);LS.set("sf.deeper",d.slice(-300));wishSend("подробнее: "+it.id+" — "+it.title)}
    b.textContent="Подробно будет завтра";toast("Напишу подробную статью к утру");return}
  if(a==="desc"){const sh=card.querySelector(".dsc");if(sh)sh.hidden=false;return}
  if(a==="undesc"){const sh=card.querySelector(".dsc");if(sh)sh.hidden=true;return}
  if(a==="playv"){soundOn=true;drawSnd();startVideo(card);return}
  if(a==="like"){const on=!P.likes[it.id];if(on)P.likes[it.id]=1;else delete P.likes[it.id];bump(it,on?1:-1);
    P.liked=P.liked.filter(x=>x.id!==it.id);if(on){P.liked.push({id:it.id,t:it.title.slice(0,90),topic:it.topic});P.liked=P.liked.slice(-60)}
    card.querySelectorAll('[data-a="like"]').forEach(x=>x.setAttribute("aria-pressed",on));save();if(on)toast("Покажу больше похожего")}
  if(a==="nope"){bump(it,-1.5);P.disliked.push({id:it.id,t:it.title.slice(0,90),topic:it.topic});P.disliked=P.disliked.slice(-200);save();toast("Понял, такого будет меньше");
    pauseVideo(card);const nx=card.nextElementSibling;card.style.transition="opacity .3s";card.style.opacity=0;setTimeout(()=>{players.get(card)?.destroy?.();players.delete(card);card.remove();nx&&$("feed").scrollTo({top:nx.offsetTop})},300);return}
  if(a==="save"){const on=!P.saves[it.id];if(on)P.saves[it.id]=1;else delete P.saves[it.id];card.querySelectorAll('[data-a="save"]').forEach(x=>x.setAttribute("aria-pressed",on));save();if(on)toast("Сохранено, лежит в профиле")}
  if(a==="etc"){etc(it,card);return}
  if(a==="share"){APP.share(it);return}
  if(a==="listen")listen(it,b);
  if(a==="topic"){setFilter(it.topic);return}
  if(b.dataset.q!=null&&!card.dataset.done){
    card.dataset.done=1;const ok=+b.dataset.q===it.answer;
    card.querySelectorAll(".opt").forEach((o,i)=>{if(i===it.answer)o.classList.add("ok");else if(o===b)o.classList.add("bad")});
    PLAY.slip({q:it.title,o:it.options,a:it.answer,x:it.more},ok);const qa=card.querySelector(".qa");qa.hidden=false;qa.textContent=(ok?"Верно! ":"Не совсем. ")+(it.more||"");card.scrollTo({top:card.scrollHeight,behavior:"smooth"});
    bump(it,.3);save();
  }
});
/* подробная статья на несколько экранов: грузится отдельным файлом только при открытии */
/* полная статья разворачивается прямо в карточке: картинка сворачивается, текст листается внутри, «Свернуть» возвращает как было */
/* одна выноска на статью: предложение с одним заметным числом, само число крупно */
function pullNum(L){if(L.short)return null;let b=null;for(const x of L.sections||[])for(const p of x.p||[])for(const s of p.split(/(?<=[.!?])\s+(?=[А-ЯЁ«A-Z\d])/)){const m=[...s.matchAll(/(?<![\wа-яё.,-])\d+(?:[\s\u00a0]\d{3})*(?:,\d+)?(?:\s?%|\s(?:раз|тысяч|миллион|миллиард|градус|километр|метр|минут|час|лет|тонн|рубл|доллар)[а-яё]*)?(?![\wа-яё-])/g)];
    if(m.length!==1||s.length<34||s.length>150)continue;const n=m[0][0].replace(/[\s\u00a0]+(?=[а-яё])[а-яё]+$/,""),v=(/%/.test(n)?3:0)+(m[0][0]!==n?2:0)+(s.length<110?1:0)-(/^(19|20)\d\d$/.test(n)?9:0)-(n.length<2?2:0);if(v>1&&(!b||v>b.v))b={v,n,s,p}}return b}
async function openReader(it,card,text){card=card||[...document.querySelectorAll("#feed .card")].find(c=>c.dataset.id===it.id);if(!card)return;
  const tb=card.querySelector(".tb");if(!tb)return;
  if(card.classList.contains("exp")){collapse(card);return}
  if(card.dataset.en){expand(card);return}
  let L=null;if(it.long){try{const r=await fetch("longreads/"+encodeURIComponent(it.id)+".json");if(r.ok)L=await r.json()}catch{}}
  if(!L)L={sections:[{p:[it.body,it.more].filter(Boolean)}],takeaways:(it.vocab||[]).map(v=>v.en+" — "+v.ru),sources:it.source_title?[it.source_title]:[],short:1};
  if(!text&&LS.get("sf.read","text")==="deck"&&!it.reveal){APP.deck(it,L,card);return}
  const pn=pullNum(L);tb.dataset.short=tb.innerHTML;
  tb.innerHTML=`${L.lead?`<p class="lead">${esc(L.lead)}</p>`:""}${(L.sections||[]).map((x,n,all)=>`<section${n===all.length-1&&n?' class="fin"':""}>${x.h?`<h3>${esc(x.h)}</h3>`:""}${(x.p||[]).map(p=>`<p>${esc(p)}</p>${p===pn?.p?`<aside class="pn"><b>${esc(pn.n)}</b><span>${esc(pn.s)}</span></aside>`:""}`).join("")}</section>`).join("")}
    ${L.takeaways?.length?`<div class="tk"><b>Главное</b><ul>${L.takeaways.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:""}
    ${!L.short&&it.vocab?.length?`<div class="vocab">${it.vocab.map(v=>`<span><b>${esc(v.en)}</b> — ${esc(v.ru)}</span>`).join("")}</div>`:""}
    ${L.sources?.length?`<p class="meta">Источник: ${L.sources.map(esc).join("; ")}</p>`:""}
    ${L.short?`<button class="act" data-deeper="${esc(it.id)}">${LS.get("sf.deeper",[]).includes(it.id)?"Подробная статья будет завтра":"Хочу подробную статью"}</button>`:""}
${APP.nextHTML(it)}`;
  watchArt(tb);
  expand(card)}
function expand(card){card.classList.add("exp");$("hint").hidden=true;const m=card.querySelector(".go[data-a=open]");if(m)m.textContent="Закрыть";
  if(!$("prog")){const b=document.createElement("div");b.id="prog";b.className="prog";$("v-feed").append(b)}card.onscroll=()=>{const h=card.scrollHeight-card.clientHeight;$("prog").style.transform=`scaleX(${h>0?Math.min(1,card.scrollTop/h):0})`;const f=card.querySelector(".tk");if(f&&!f.dataset.x&&f.getBoundingClientRect().top<innerHeight*.8){f.dataset.x=1;APP.readDone(byId.get(card.dataset.id),f)}};
  card.scrollTop=0;card.querySelector(".txt").scrollTop=0;topMode(card)}
const hexOf=s=>{s=s.trim();return s[0]==="#"?s:"#"+(s.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(x=>Math.round(+x).toString(16).padStart(2,"0")).join("")};
/* сверху справа тема открытой карточки, у роликов ещё и звук; во время чтения панель уходит */
function topMode(card){document.querySelector(".top").classList.toggle("away",card.classList.contains("exp")||card.classList.contains("dk"));
  const k=card.dataset.t,b=$("tnow"),v=!!card.querySelector(".vbox"),A=$("app").style,cs=getComputedStyle(card);for(const p of["--g","--i"])A.setProperty(p,cs.getPropertyValue(p));document.querySelector('meta[name="theme-color"]').content=hexOf(cs.getPropertyValue("--g"));b.dataset.t=k||"";b.textContent=k&&k!==filter?TOPICS[k]?.n||"":"";$("snd").hidden=!v}
function collapse(card){const tb=card.querySelector(".tb");if(tb?.dataset.short!=null){tb.innerHTML=tb.dataset.short;delete tb.dataset.short}
  card.classList.remove("exp");card.onscroll=null;if($("prog"))$("prog").style.transform="scaleX(0)";const it=byId.get(card.dataset.id),m=card.querySelector(".go[data-a=open]");if(m&&it)m.innerHTML=readLabel(it,card.dataset.en);card.scrollTop=0;card.querySelector(".txt").scrollTop=0;if(card===activeCard)topMode(card)}
document.addEventListener("click",e=>{
  const dp=e.target.closest("[data-deeper]");if(dp){const id=dp.dataset.deeper,it=byId.get(id);if(!LS.get("sf.wtoken","")){toast("Подключи вишлист в профиле, и я напишу подробную статью");return}
    const d=LS.get("sf.deeper",[]);if(!d.includes(id)){d.push(id);LS.set("sf.deeper",d.slice(-300));wishSend("подробнее: "+id+" — "+(it?.title||""))}dp.textContent="Подробная статья будет завтра";toast("Напишу подробную статью к утру")}});
/* вишлист у Claude: запрос уходит задачей (issue) в ЗАКРЫТОЕ хранилище, ключ лежит только на устройстве */
const WREPO="https://api.github.com/repos/qqZeR002/smart-feed-wishes";
const wh=()=>({"Authorization":"Bearer "+LS.get("sf.wtoken",""),"Accept":"application/vnd.github+json"});
async function wishPing(){try{const r=await fetch(WREPO,{headers:wh()});return r.ok}catch{return false}}
async function wishSend(q){if(!LS.get("sf.wtoken",""))return;const sent=LS.get("sf.wsent",[]);if(sent.includes(q.toLowerCase()))return;
  try{const r=await fetch(WREPO+"/issues",{method:"POST",headers:{...wh(),"Content-Type":"application/json"},body:JSON.stringify({title:q.slice(0,120),body:"Запрос из поиска Умной ленты."})});
    if(r.ok){sent.push(q.toLowerCase());LS.set("sf.wsent",sent.slice(-200))}}catch{}}
function doSearch(q){q=q.trim().slice(0,80);if(!q)return;sq=q;filter="search";
  P.wish=(P.wish||[]).filter(w=>w.q.toLowerCase()!==q.toLowerCase());P.wish.unshift({q,t:Date.now()});P.wish=P.wish.slice(0,20).map(({q,t})=>({q,t}));save();wishSend(q);
  setFilter("search");const n=order.length;toast(n?`Нашлось: ${n}`:"Пока ничего, добавил в вишлист")}
$("chips").addEventListener("click",()=>{const n=document.createElement("div");n.className="etc feeds";n.innerHTML=`<h2>Что показывать</h2>${FEEDS.map(([k,t])=>`<button data-f="${k}" aria-pressed="${filter===k}"><span>${esc(t)}</span></button>`).join("")}<button data-f="*"><span>Все темы</span></button>`;const close=PLAY.sheet(document.body,n,activeCard?.getAttribute("style")||"");
  n.onclick=e=>{const f=e.target.closest("[data-f]")?.dataset.f;if(!f)return;close();if(f==="*")return go("explore");if(f==="session"&&filter!=="session")return APP.sessionStart();if(filter===f){$("feed").scrollTo({top:0,behavior:"smooth"});return}setFilter(f)}});
$("tnow").onclick=()=>{const k=$("tnow").dataset.t;if(k&&k!==filter)setFilter(k)};
addEventListener("keydown",e=>{if($("onb").classList.contains("on")||$("game").classList.contains("on")||view!=="feed"||/TEXTAREA|INPUT/.test(e.target.tagName))return;const f=$("feed");if(e.key==="ArrowDown"){e.preventDefault();f.scrollTo({top:(cur()+1)*f.clientHeight,behavior:"smooth"})}if(e.key==="ArrowUp"){e.preventDefault();f.scrollTo({top:Math.max(0,cur()-1)*f.clientHeight,behavior:"smooth"})}});
if(LS.get("sf.seen",[]).length>3)$("hint").hidden=true;$("feed").addEventListener("scroll",()=>{$("hint").style.opacity=0},{once:true,passive:true});


/* «Слушать»: озвучка карточки голосом телефона */
let speaking=null;
function stopSpeech(){if(!speaking)return;speechSynthesis.cancel();speaking.innerHTML=speaking.classList.contains("ia")?ICON.on:ICON.play+"Слушать";speaking=null}
function listen(it,btn){
  if(speaking===btn){stopSpeech();return}stopSpeech();
  const text=[it.title,it.kind==="quiz"?(it.options||[]).map((o,i)=>`Вариант ${i+1}: ${o}.`).join(" "):it.body,it.kind==="quiz"?"":it.more].filter(Boolean).join(". ");
  const u=new SpeechSynthesisUtterance(text);u.lang="ru-RU";const v=speechSynthesis.getVoices().find(v=>/^ru/i.test(v.lang));if(v)u.voice=v;
  u.onend=()=>{if(speaking===btn)stopSpeech()};speaking=btn;btn.innerHTML=ICON.stop+(btn.classList.contains("ia")?"":"Стоп");speechSynthesis.speak(u);
}

/* ---------- знакомство и резюме ---------- */
/* словарь интересов: название, по каким словам узнать, к каким темам относится */
const INTS=[
["нейросети и ИИ","нейросет|нейронк|(^|[^а-яё])ии([^а-яё]|$)|искусствен|chatgpt|gpt|claude|\\bai\\b|машинн|llm","ai"],
["ChatGPT и чат-боты","chatgpt|gpt|чат-?бот|claude|gemini","ai"],
["будущее технологий","технолог|гаджет|будущ|робот","tech"],
["гаджеты","гаджет|смартфон|айфон|iphone|apple|ноутбук","tech"],
["программирование","программ|кодин|(^|[^а-яё])код|разработ|python|javascript|айти|\\bit\\b","code"],
["дизайн","дизайн|figma|интерфейс","code"],
["наука","наук|научпоп|учён|физик|хими|биолог","science"],
["физика","физик|квант","science"],
["космос","космос|космич|вселен|планет|nasa|марс|звёзд|звезд","space"],
["мозг и мышление","мозг|мышлен|нейробиол|память|сознан","brain"],
["психология","психолог|эмоци|отношен|самооцен|тревог","psy"],
["продуктивность и привычки","продуктивн|привычк|дисциплин|мотивац|тайм-?менедж|атомн","psy"],
["история","истори|войн|древн|импери|цивилизац","history"],
["книги","книг|чита|автор|литератур|роман","books"],
["саморазвитие","саморазвит|развива|навык|учиться|научиться","books"],
["заработок","зараб|доход|деньг|финанс|зарплат","earn"],
["фриланс","фриланс|подработ|удалён|удален","earn"],
["карьера","карьер|работ|професси|собеседов","earn"],
["свой бизнес","бизнес|предприним|своё дело|свое дело|компани","startup"],
["стартапы","стартап|проект|запуст|продукт|инвестор","startup"],
["маркетинг","маркетинг|реклам|продаж|smm|бренд","startup"],
["инвестиции","инвест|акци|биржа|облигац|трейд|портфел","invest"],
["криптовалюта","крипт|биткоин|bitcoin|блокчейн","invest"],
["экономия и бюджет","эконом|бюджет|сбереж|траты|кэшбэк","save"],
["английский язык","англ|english|язык","english"],
["путешествия","путешеств|страны|туриз|поездк|travel|отпуск","travel"],
["спорт","спорт|футбол|баскетбол|хоккей|теннис|ufc|мма|бокс|нба|nba","sport"],
["фитнес и тренировки","фитнес|трениров|качалк|(^|[^а-яё])зал([^а-яё]|$)|(^|[^а-яё])бег|мышц|йог","fitness"],
["здоровье","здоров|(^|[^а-яё])сон|медицин|долголет|врач","health"],
["правильное питание","питани|(^|[^а-яё])пп([^а-яё]|$)|диет|калори|белок|похуд","food"],
["рецепты и готовка","рецепт|готов|кухн|блюд|выпечк","cooking"],
["мукбанг","мукбанг|mukbang|едят|обжор","mukbang"],
["юмор и мемы","юмор|смешн|мем|приколы|ржак","fun"],
["стендап","стендап|stand-?up|комик|комеди","comedy"],
["кино и сериалы","кино|фильм|сериал|режисс|netflix","film"],
["музыка","музык|песн|рэп|(^|[^а-яё])рок([^а-яё]|$)|гитар|концерт","music"],
["игры","(^|[^а-яё])игр|гейм|game|playstation|xbox|steam|киберспорт","gaming"],
["машины","машин|авто|тачк|tesla|двигател","cars"],
];
const INTRE={};for(const[n,r]of INTS)INTRE[n]=new RegExp(r,"i");
function findInts(text){const t=" "+text.toLowerCase()+" ";return INTS.filter(([n,r])=>INTRE[n].test(t)).map(x=>x[0])}
function suggestInts(){const have=new Set(draft.interests);return INTS.filter(([n,,t])=>draft.topics.includes(t)&&!have.has(n)).map(x=>x[0]).slice(0,16)}
let step=0,draft=null;
const N=6;
function startOnb(at=0){draft=JSON.parse(JSON.stringify(P));step=at;$("onb").classList.add("on");drawOnb()}
function dots(){return `<div class="dots">${Array.from({length:N},(_,i)=>`<i class="${i<=step?"on":""}"></i>`).join("")}</div>`}
const obCount=()=>{const n=draft.topics.length;return n?`Дальше · ${n} ${PLAY.plural(n,"тема","темы","тем")}`:"Выбери темы"};
/* живая фигура меняется вместе с последней выбранной темой */
function obArt(k){const e=$("obA");if(!e)return;k=k||draft.topics.at(-1)||"space";e.style.cssText=cssOf(k);e.innerHTML=MATTER.html(k,k)}
function drawOnb(){
  const skip=!P.done&&(step===1&&!draft.who&&!draft.about||step===2&&!draft.goals&&!draft.books),back='<button class="btn ghost" id="obB">Назад</button>',next=`<button class="btn" id="obN">${skip?"Пропустить":"Дальше"}</button>`;let h="";
  if(step===0)h=`${dots()}<div class="ob-a" id="obA"></div><h1>Что хочешь узнавать?</h1><p class="sub">Отметь хотя бы три темы, и лента соберётся под тебя. Потом она учится сама: по лайкам и по тому, что ты досматриваешь.</p>
   ${GROUPS.map(([g,ks])=>`<p class="sub grp">${g}</p><div class="pick">${ks.filter(k=>TOPICS[k]).map(k=>`<button class="chip" data-t="${k}" aria-pressed="${draft.topics.includes(k)}">${esc(TOPICS[k].n)}</button>`).join("")}</div>`).join("")}
   <div class="row stick">${P.done?"":`<button class="btn ghost" id="obQ">Сразу в ленту</button>`}<button class="btn" id="obN" ${draft.topics.length?"":"disabled"}>${obCount()}</button></div>`;
  if(step===1)h=`${dots()}<h1>Кто ты?</h1><p class="sub">Можно коротко или пропустить. Чем занимаешься: учёба, работа, проекты?</p>
   <textarea id="who" placeholder="Например: студент, учусь на программиста, подрабатываю дизайном">${esc(draft.who)}</textarea>
   <p class="sub">Чем увлекаешься и что тебе сейчас интересно?</p>
   <textarea id="about" placeholder="Например: нейросети, спорт, хочу разобраться в инвестициях">${esc(draft.about)}</textarea>
   <div class="row">${back}${next}</div>`;
  if(step===2)h=`${dots()}<h1>Куда двигаешься?</h1><p class="sub">Что хочешь делать в будущем, чему научиться, чего добиться?</p>
   <textarea id="goals" placeholder="Например: запустить свой проект с ИИ, начать зарабатывать на фрилансе">${esc(draft.goals)}</textarea>
   <p class="sub">Какие книги, авторы или блогеры тебе по душе? Или какую книгу хотел бы прочитать?</p>
   <textarea id="books" placeholder="Например: «Атомные привычки», Талеб, научпоп про космос">${esc(draft.books)}</textarea>
   <div class="row">${back}${next}</div>`;
  if(step===3)h=`${dots()}<h1>Как подавать?</h1><p class="sub">Насколько ты в теме?</p><div class="pick">${LEVELS.map(l=>`<button class="chip" data-l="${l.toLowerCase()}" aria-pressed="${draft.level===l.toLowerCase()}">${l}</button>`).join("")}</div>
   <p class="sub">Что показывать чаще? Можно несколько.</p>
   <div class="pick">${FORMATS.map(f=>`<button class="chip" data-m="${f}" aria-pressed="${draft.formats.includes(f)}">${f}</button>`).join("")}</div>
   <div class="row">${back}${next}</div>`;
  if(step===4){
    if(!draft.interests.length){const f=findInts([draft.about,draft.goals,draft.books,draft.who].join(" "));const fromT=draft.topics.filter(k=>!INTS.some(([n,,t])=>t===k&&f.includes(n))).map(k=>TOPICS[k].n.toLowerCase());draft.interests=[...new Set([...f,...fromT])].slice(0,16)}
    const sug=suggestInts();
    h=`${dots()}<h1>Ключевые интересы</h1><p class="sub">Собрал главные темы из твоих ответов. Нажми на лишнее, чтобы убрать.</p>
    <div class="pick" id="ints">${draft.interests.map((x,i)=>`<button class="chip" data-x="${i}" aria-pressed="true">${esc(x)} ✕</button>`).join("")}</div>
    ${sug.length?`<p class="sub">Можно добавить ещё:</p><div class="pick">${sug.map(x=>`<button class="chip" data-ai="${esc(x)}" aria-pressed="false">+ ${esc(x)}</button>`).join("")}</div>`:""}
    <input type="text" id="addInt" placeholder="Добавить интерес и нажать Enter">
    <div class="row">${back}<button class="btn" id="obN">Готово</button></div>`;
  }
  if(step===5){
    const R=draft.done?draft:P;
    h=`${dots()}<h1>Твоё резюме</h1><div class="resume">
      ${R.who?`<p><b>Кто ты:</b> ${esc(R.who)}</p>`:""}${R.about?`<p><b>Увлечения:</b> ${esc(R.about)}</p>`:""}${R.goals?`<p><b>Цели:</b> ${esc(R.goals)}</p>`:""}${R.books?`<p><b>Книги:</b> ${esc(R.books)}</p>`:""}
      <p><b>Темы:</b> ${esc(R.topics.map(k=>TOPICS[k]?.n).filter(Boolean).join(", ")||"все")}</p>
      ${R.interests.length?`<p><b>Ключевые интересы:</b> ${esc(R.interests.join(", "))}</p>`:""}
      ${R.liked.length?`<p><b>Последние лайки:</b> ${esc(R.liked.slice(-5).map(x=>x.t).join("; "))}</p>`:""}
    </div>
    <p class="sub">Лента подбирает карточки по этому резюме и учится на лайках, «Не интересно» и на том, что ты досматриваешь. Резюме хранится только на этом телефоне.</p>
    <div class="row"><button class="btn" id="obGo">В ленту</button></div>
    <button class="btn ghost" id="obRe">Пройти знакомство заново</button>
    <details class="wkey" id="wkey"${LS.get("sf.wtoken","")?" open":""}><summary>Для владельца: ключ вишлиста</summary>${LS.get("sf.wtoken","")?`<p class="sub"><b>Ключ подключён.</b></p>`:""}
      <p class="sub">Вставь ключ доступа к закрытому хранилищу вишлиста. Он хранится только на этом устройстве. Тогда каждое утро Claude будет искать ролики и статьи по твоим запросам из поиска.</p>
      <input type="password" id="wtok" placeholder="github_pat_…" autocomplete="off" value="${LS.get("sf.wtoken","")?"••••••••":""}">
      <div class="row"><button class="btn" id="wsave">Сохранить ключ</button><button class="btn ghost" id="wdel">Удалить ключ</button></div></details>`;
  }
  $("ob").innerHTML=h;$("onb").scrollTop=0;obArt();
  for(const t of $("ob").querySelectorAll("textarea"))t.addEventListener("input",()=>{if(!P.done)$("obN").textContent=[...$("ob").querySelectorAll("textarea")].some(x=>x.value.trim())?"Дальше":"Пропустить"});
  $("obQ")&&($("obQ").onclick=()=>{draft.interests=[];finish();$("onb").classList.remove("on");go("feed");chips();render()});
  $("obB")&&($("obB").onclick=()=>{readOnb();step--;drawOnb()});
  $("obN")&&($("obN").onclick=()=>{readOnb();step++;if(step===5)finish();drawOnb()});
  $("wsave")&&($("wsave").onclick=async()=>{const v=$("wtok").value.trim();if(!/^(github_pat_|ghp_)[\w]{20,}$/.test(v)){toast("Это не похоже на ключ GitHub");return}
    LS.set("sf.wtoken",v);const ok=await wishPing();toast(ok?"Ключ работает, вишлист подключён":"Ключ сохранён, но хранилище не ответило. Проверь ключ")});
  $("wdel")&&($("wdel").onclick=()=>{localStorage.removeItem("sf.wtoken");$("wtok").value="";toast("Ключ удалён")});
  $("obGo")&&($("obGo").onclick=()=>{$("onb").classList.remove("on");ART.focus(null);go("feed");chips();render()});
  $("obRe")&&($("obRe").onclick=()=>{draft=JSON.parse(JSON.stringify(P));draft.interests=[];step=0;drawOnb()});
  $("obCopy")&&($("obCopy").onclick=async()=>{const R=P;const txt=JSON.stringify({topics:R.topics,who:R.who,about:R.about,goals:R.goals,books:R.books,level:R.level,formats:R.formats,interests:R.interests,liked:R.liked.slice(-20).map(x=>x.t)},null,1);
    try{await navigator.clipboard.writeText(txt);toast("Резюме скопировано")}catch{toast("Не удалось скопировать")}});
  const ai=$("addInt");if(ai)ai.onkeydown=e=>{if(e.key==="Enter"&&ai.value.trim()){draft.interests.push(ai.value.trim().slice(0,40));drawOnb();$("addInt").focus()}};
}
function readOnb(){for(const k of["who","about","goals","books"])if($(k))draft[k]=$(k).value.trim().slice(0,600)}
$("ob").addEventListener("click",e=>{
  const b=e.target.closest(".chip");if(!b)return;
  if(b.dataset.t){const k=b.dataset.t,i=draft.topics.indexOf(k);i<0?draft.topics.push(k):draft.topics.splice(i,1);b.setAttribute("aria-pressed",i<0);$("obN").disabled=!draft.topics.length;$("obN").textContent=obCount();if(i<0)obArt(k)}
  if(b.dataset.l){draft.level=b.dataset.l;drawOnb()}
  if(b.dataset.m){const k=b.dataset.m,i=draft.formats.indexOf(k);i<0?draft.formats.push(k):draft.formats.splice(i,1);b.setAttribute("aria-pressed",i<0)}
  if(b.dataset.x!=null){draft.interests.splice(+b.dataset.x,1);drawOnb()}
  if(b.dataset.ai){draft.interests.push(b.dataset.ai);drawOnb()}
});
function finish(){
  draft.done=true;
  P=Object.assign({},draft,{likes:P.likes,saves:P.saves,score:P.score,tagW:P.tagW,liked:P.liked,disliked:P.disliked});
  for(const k of P.topics)P.score[k]=Math.max(P.score[k]||0,0);
  save();filter="for";
}

/* ---------- разделы приложения: лента, обзор, игры, полка, профиль ---------- */
let view="feed";
const NAV=[["feed","Лента","feed"],["explore","Обзор","look"],["learn","Тренажёр","cap"],["games","Игры","play2"],["me","Профиль","me"]];
function drawNav(){$("nav").innerHTML=NAV.map(([k,n,i])=>`<button data-v="${k}" aria-label="${n}"${view===k||view==="shelf"&&k==="me"?' aria-current="page"':""}>${ICON[i]}<span>${n}</span></button>`).join("")}
$("nav").addEventListener("click",e=>{const b=e.target.closest("[data-v]");if(!b)return;if(b.dataset.v===view){if(view==="feed"){if(filter!=="for")setFilter("for");else $("feed").scrollTo({top:0,behavior:"smooth"})}else $("v-"+view).scrollTo({top:0,behavior:"smooth"});return}go(b.dataset.v)});
function go(v){view=v;for(const k of["feed","explore","learn","games","shelf","me"])$("v-"+k).classList.toggle("on",k===v);drawNav();
  if(v==="feed"){if(activeCard?.isConnected){topMode(activeCard);ART.focus(activeCard);D3.focus(activeCard);if(activeCard.classList.contains("vid"))startVideo(activeCard)}return}
  D3.focus(null);
  leave();stopSpeech();if(activeCard)pauseVideo(activeCard);ART.focus(null);for(const k of["--g","--i"])$("app").style.removeProperty(k);bar();
  ({explore:drawExplore,learn:()=>LEARN.hub($("v-learn")),games:()=>PLAY.hub($("v-games"),{esc,topics:TOPICS,palOf,feed:()=>setFilter("games")}),shelf:drawShelf,me:drawMe})[v]()}
function setFilter(f,id){filter=f;chips();if(KN.has(f)&&!KP.has(f))loadPack(f).then(()=>{addKnow();if(filter===f)render()});render();if(id){const c=()=>[...document.querySelectorAll("#feed .card")].find(c=>c.dataset.id===id);let g=0;while(!c()&&shown<order.length&&g++<60)more();const e=c();if(e)$("feed").scrollTop=e.offsetTop}if(view!=="feed")go("feed")}
/* обложки плиток рисуем, только когда они попали на экран */
const tileIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){tileIO.unobserve(e.target);requestAnimationFrame(()=>ART.draw(e.target,3,1))}},{rootMargin:"120px"});
const watchArt=el=>el.querySelectorAll("canvas.live").forEach(c=>tileIO.observe(c));
function drawExplore(){
  const n={};for(const it of ALL)if(!seen.has(it.id))n[it.topic]=(n[it.topic]||0)+1;
  const wish=(P.wish||[]).slice(0,6),cnt=k=>n[k]?`${n[k]} ${PLAY.plural(n[k],"новая","новые","новых")}`:"Всё просмотрено";
  $("v-explore").innerHTML=`<h1>Обзор</h1><div class="find">${ICON.look}<input type="search" id="sq" placeholder="Тема, человек, вопрос" enterkeyhint="search" autocomplete="off"><button id="sgo">Найти</button></div>${APP.radioHTML()}${D3.row()}
  ${wish.length?`<div class="wl">${wish.map(w=>`<button class="pill" data-w="${esc(w.q)}">${esc(w.q)}</button>`).join("")}</div>`:""}
  ${GROUPS.map(([g,ks])=>{const L=ks.filter(k=>TOPICS[k]);return L.length?`<h2>${esc(g)}</h2><div class="tiles">${L.map(k=>`<button class="tile" data-t="${k}" style="${cssOf(k)}">${MATTER.html(k,k)}<b>${esc(TOPICS[k].n)}</b><span>${cnt(k)}</span>${P.topics.includes(k)?'<i class="on" title="В твоей ленте"></i>':""}</button>`).join("")}</div>`:""}).join("")}`;
  watchArt($("v-explore"))}
$("v-explore").addEventListener("click",e=>{const t=e.target.closest("[data-t]"),w=e.target.closest("[data-w]");if(t)setFilter(t.dataset.t);else if(w)doSearch(w.dataset.w);else if(e.target.closest("#sgo"))doSearch($("sq").value)});
$("v-explore").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="sq")doSearch(e.target.value)});
let shelfTab="saved";
function rowHTML(it){const v=it.kind==="video"&&okVid(it.video_id)&&!it.platform;
  return `<button class="rw" data-id="${esc(it.id)}"><span class="th" style="${cssOf(it.topic)}${v?`;background-image:url(https://i.ytimg.com/vi/${esc(it.video_id)}/mqdefault.jpg)`:""}">${v?"":MATTER.html(it.topic,it.id)}</span><span><b>${esc(it.book_title||it.title)}</b><small>${esc(TOPICS[it.topic]?.n||"")} · ${esc(KIND[it.kind]||"")}</small></span></button>`}
function drawShelf(){
  const L={saved:ALL.filter(x=>P.saves[x.id]&&x.kind!=="book"),books:ALL.filter(x=>P.saves[x.id]&&x.kind==="book"),liked:ALL.filter(x=>P.likes[x.id]),finds:{length:APP.findsN()}},E={saved:["Здесь будет сохранённое","Нажми на закладку под карточкой, и она останется на полке."],books:["Список к прочтению пуст","Сохрани карточку книги, и она появится здесь."],liked:["Пока ничего не отмечено","Сердечко под карточкой говорит ленте, чего показывать больше."]};
  $("v-shelf").innerHTML=`<button class="toback" data-back>${ICON.back}Профиль</button><h1>Полка</h1><div class="wl" style="margin:0 0 16px">${[["saved","Сохранённое"],["books","Книги"],["liked","Понравилось"],["finds","Находки"]].map(([k,n])=>`<button class="pill" data-s="${k}" aria-pressed="${shelfTab===k}">${n}${L[k].length?" "+L[k].length:""}</button>`).join("")}</div>
  ${shelfTab==="finds"?APP.cabHTML():L[shelfTab].length?`<div class="rows">${L[shelfTab].slice(0,200).map(rowHTML).join("")}</div>`:`<div class="empty"><b>${E[shelfTab][0]}</b><span>${E[shelfTab][1]}</span><button class="btn" data-home>Открыть ленту</button></div>`}`;watchArt($("v-shelf"))}
$("v-shelf").addEventListener("click",e=>{const s=e.target.closest("[data-s]"),r=e.target.closest("[data-id]");if(e.target.closest("[data-back]"))go("me");else if(s){shelfTab=s.dataset.s;drawShelf()}else if(e.target.closest("[data-home]"))setFilter("for");else if(r){const it=byId.get(r.dataset.id)||ALL.find(x=>x.id===r.dataset.id);if(it)openOne(it)}});
/* открыть одну карточку: лента её темы, начиная с неё */
function openOne(it){filter=TOPICS[it.topic]?it.topic:"for";chips();order=[it,...buildOrder().filter(x=>x.id!==it.id)];byId=new Map(ALL.map(x=>[x.id,x]));shown=0;$("feed").innerHTML=endHTML();more();$("feed").scrollTop=0;go("feed")}
/* дневник: сколько карточек и заданий за день, хранится только на устройстве */
const dkey=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function day(k,n=1){const D=LS.get("sf.days",{}),t=dkey();(D[t]??={})[k]=(D[t][k]||0)+n;const ks=Object.keys(D).sort();while(ks.length>400)delete D[ks.shift()];LS.set("sf.days",D)}
window.sfDay=day;
function streak(D){let n=0,d=new Date();if(!D[dkey(d)])d.setDate(d.getDate()-1);while(D[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n}
function drawMe(){
  const D=LS.get("sf.days",{}),st=streak(D),W=18,T=new Date(),start=new Date(T);start.setDate(T.getDate()-((T.getDay()+6)%7)-(W-1)*7);let cal="";
  for(let i=0;i<W*7;i++){const d=new Date(start);d.setDate(start.getDate()+i);const x=D[dkey(d)],v=x?(x.c||0)+(x.g||0)*3+(x.l||0):0;cal+=`<i${d>T?' class="no"':v?` data-l="${v>30?3:v>10?2:1}"`:""}></i>`}
  const K=Object.values(PLAY.S.k),games=K.reduce((s,k)=>s+(k.n||0),0),tp=Object.keys(TOPICS).map(k=>[k,P.score[k]||0]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=tp[0]?.[1]||1,F=x=>x.toLocaleString("ru-RU"),pl=PLAY.plural;
  $("v-me").innerHTML=`<h1>Профиль</h1><div class="menu shelfm">${[["saved","Сохранённое",Object.keys(P.saves).length],["liked","Понравилось",Object.keys(P.likes).length],["finds","Находки",APP.findsN()]].map(([k,t,c])=>`<button data-sh="${k}">${t}<small>${c||""}</small></button>`).join("")}</div><div class="stats"><div class="stat"><b>${st}</b><span>${pl(st,"день","дня","дней")} подряд</span></div><div class="stat"><b>${F(seen.size)}</b><span>${pl(seen.size,"карточка","карточки","карточек")} изучено</span></div><div class="stat"><b>${F(games)}</b><span>${pl(games,"игра","игры","игр")} сыграно</span></div></div>
  <div class="mecol">${APP.weekHTML()}${APP.mapHTML()}${APP.todayHTML()}<h2>Активность</h2><div class="panel"><div class="cal">${cal}</div><div class="cap2"><span>Последние ${W} недель</span><span>Чем ярче, тем больше</span></div></div>
  ${tp.length?`<h2>Чем ты живёшь</h2><div class="panel bars">${tp.map(([k,v])=>`<div class="br" style="${cssOf(k)};--w:${Math.max(6,v/mx*100)}%"><span>${esc(TOPICS[k].n)}</span><small>${Math.round(v/mx*100)}%</small><i></i></div>`).join("")}</div>`:""}
  ${PLAY.S.miss.length?`<h2>Разбор ошибок</h2><button class="redo" data-m="redo"><b>${PLAY.S.miss.length} ${pl(PLAY.S.miss.length,"вопрос","вопроса","вопросов")}</b><span>Ты ошибся в них раньше. Ответишь верно, и вопрос исчезнет.</span></button>`:""}<h2>Настройки</h2><div class="menu"><button data-m="topics">Темы и интересы<small>${P.topics.length||"все"}</small></button><button data-m="resume">Моё резюме и вишлист</button><button data-music>Музыка в ленте<small>Подборки</small></button><button data-m="snd">Звук роликов<small>${soundOn?"Включён":"Выключен"}</small></button><button data-m="look">Оформление<small>${LOOK[LS.get("sf.look","dark")]}</small></button><button data-m="big">Размер текста<small>${LS.get("sf.big",0)?"Крупный":"Обычный"}</small></button><button data-m="read">Как открывать статьи<small>${LS.get("sf.read","text")==="deck"?"Экранами":"Одним текстом"}</small></button><button data-m="fx">Звуки и вибрация в играх<small>${LS.get("sf.fx",true)?"Включены":"Выключены"}</small></button></div></div>`;
  /* заголовок и всё под ним держатся вместе, когда на широком экране две колонки */
  let sec;const mc=$("v-me").querySelector(".mecol");for(const e of[...mc.children]){if(e.tagName==="H2"){sec=document.createElement("section");e.before(sec)}sec.append(e)}
  watchArt($("v-me"));requestAnimationFrame(APP.mapDraw)}
$("v-me").addEventListener("click",e=>{const rw=e.target.closest("[data-id]"),m=e.target.closest("[data-m]")?.dataset.m;const sh=e.target.closest("[data-sh]")?.dataset.sh;if(sh){shelfTab=sh;go("shelf");$("v-shelf").scrollTop=0;return}if(rw){const it=byId.get(rw.dataset.id);if(it)openOne(it);return}if(!m)return;if(m==="redo")openGame("redo");if(m==="map")APP.mapOpen();if(m==="week")APP.weekOpen();if(m==="today")APP.todayAll(e.target);if(m==="topics")startOnb(0);if(m==="resume")startOnb(5);if(m==="snd"){$("snd").click();drawMe()}if(m==="look"){const o=Object.keys(LOOK);LS.set("sf.look",o[(o.indexOf(LS.get("sf.look","dark"))+1)%o.length]);look();drawMe()}if(m==="big"){LS.set("sf.big",LS.get("sf.big",0)?0:1);bigText();drawMe()}if(m==="read"){LS.set("sf.read",LS.get("sf.read","text")==="deck"?"text":"deck");drawMe()}if(m==="fx"){LS.set("sf.fx",!LS.get("sf.fx",true));drawMe()}});

/* ---------- загрузка ленты ---------- */
/* карточки больших тем: сначала выбранные темы, остальные тихо подгружаются потом, чтобы лента открывалась быстро */
const KP=new Map();
const knowItems=()=>{const o=[];for(const l of KP.values())o.push(...l);return o};
async function loadPack(k){if(KP.has(k))return;try{const r=await fetch("know/"+k+".json");if(!r.ok)return;const d=await r.json();KP.set(k,(d.items||[]).filter(x=>x&&x.id&&x.title).map(x=>({translated:true,topic:k,...x})))}catch{}}
const loadKnow=ks=>Promise.race([Promise.all(ks.map(loadPack)),new Promise(r=>setTimeout(r,2500))]);
function addKnow(){const have=new Set(ALL.map(x=>x.id)),n=knowItems().filter(x=>!have.has(x.id));if(!n.length)return;ALL=ALL.concat(n);for(const x of n)byId.set(x.id,x);chTags=null;simCache.clear()}
async function restKnow(){const ks=KNOW.map(t=>t.k).filter(k=>!KP.has(k));while(ks.length)await Promise.all(ks.splice(0,4).map(loadPack));
  addKnow();if(view==="explore")drawExplore();APP.closed();if(filter==="for"){const dom=new Set(cards().map(c=>c.dataset.id));order=buildOrder().filter(x=>!dom.has(x.id));shown=0}}
/* «В этот день»: одно событие на каждую дату, файл месяца собирает scripts/build_know.py */
const pad2=n=>String(n).padStart(2,"0");
const dayId=d=>`day-${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
/* первым идёт сегодняшний день, за ним те, что человек сохранил раньше */
async function dayItems(){const ids=[...new Set([dayId(new Date()),...Object.keys(P.saves).filter(k=>/^day-\d{4}-\d\d-\d\d$/.test(k)&&P.saves[k])])],months={};
  const get=m=>months[m]??=fetch(`know/days/${m}.json`).then(r=>r.ok?r.json():{}).catch(()=>({}));
  return(await Promise.all(ids.map(async id=>{const [,y,m,d]=id.split("-"),x=(await get(m))[d];
    return x&&TOPICS[x.topic]&&{id,kind:"article",topic:x.topic,hook:x.hook,title:x.hook,body:x.body,day:/\D/.test(x.y)?x.y:x.y+" год",date:`${y}-${m}-${d}`,tags:["в этот день"],translated:true}}))).filter(Boolean)}
async function loadFeed(manual){
  try{
    const r=await fetch("feed.json?t="+Date.now(),{cache:"no-store"});const d=await r.json();
    const items=(d.items||[]).filter(x=>x&&x.id&&x.title&&x.topic&&x.translated!==false);
    const before=new Set(ALL.map(x=>x.id)),fresh=items.filter(x=>!before.has(x.id)).length;
    // статьи, которые переписали заново (rev), один раз возвращаем в ленту, даже если старая версия прочитана
    const rv=LS.get("sf.rev",0),nr=+d.rev||0;
    if(nr>rv){for(const it of items)if((+it.rev||0)>rv)seen.delete(it.id);LS.set("sf.seen",[...seen].slice(-6000));LS.set("sf.rev",nr)}
    if(!KP.size)await loadKnow(topicsOn().filter(k=>KN.has(k)).slice(0,12));
    await Promise.race([APP.guessReady,new Promise(r=>setTimeout(r,1500))]);
    ALL=items.concat(knowItems(),await dayItems());chTags=null;simCache.clear();updated=d.updated||"";
    if(!before.size||manual){chips();render();if(manual)toast(fresh?`Новых карточек: ${fresh}`:"Пока ничего нового")}
    else if(fresh){order=buildOrder().filter(x=>!document.querySelector(`.card[data-id="${CSS.escape(x.id)}"]`));shown=0;toast(`Свежее: ${fresh} новых карточек`)}
  }catch(e){if(!ALL.length)$("feed").innerHTML='<article class="card end"><h2>Нет связи</h2><p>Не получилось загрузить ленту. Проверь интернет и открой приложение снова.</p><button class="btn" data-a="reload">Повторить</button></article>'}
}
/* то, чем пользуется extra.js */
const byCard=id=>cards().find(c=>c.dataset.id===id);
window.APP={media:()=>({c:view==="feed"?activeCard:null,p:players.get(activeCard),on:soundOn}),formOf,guess:()=>null,hookHTML:t=>({html:esc(t),num:0}),wordsHTML:esc,recallHTML:()=>"",recalls:()=>[],hydrate(){},prep(){},enter(){},seenCard(){},deck(it,L,card){openReader(it,card,1)},deckClose(){},cabHTML:()=>"",findsN:()=>0,
  item:id=>byId.get(id)||ALL.find(x=>x.id===id),filter:()=>filter,open:(it,card)=>openReader(it,card),openText:(it,card)=>openReader(it,card,1),
  /* поставить карточку следующей: вставляем сразу после той, что на экране */
  putNext(x){if(!activeCard?.isConnected)return;const e=byCard(x.id);if(e===activeCard||e&&e===activeCard.nextElementSibling)return;if(e){if(cards().indexOf(e)<cards().indexOf(activeCard))return void activeCard.after(e);io.unobserve(e);e.remove()}
    order=order.slice(0,shown).concat(order.slice(shown).filter(y=>y.id!==x.id));activeCard.insertAdjacentHTML("afterend",cardHTML(x));const c=activeCard.nextElementSibling;c.dataset.o=1;io.observe(c);APP.hydrate();APP.prep(c);if(c.classList.contains("qcard"))PLAY.mount(c)},
  advance(){const n=activeCard?.nextElementSibling;if(view!=="feed")go("feed");n&&$("feed").scrollTo({top:n.offsetTop,behavior:"smooth"})},
  /* что ждёт после игры */
  tease(){if(view!=="feed")return null;let n=activeCard?.nextElementSibling;if(!n||n.dataset.g)return null;const it=byId.get(n.dataset.id);if(!it||!(it.hook||it.title))return null;return{hook:!plain.has(it.id)&&APP.guess(it.id)?.q||it.hook||it.title,css:n.getAttribute("style")||""}},
  tone:topMode,
  reading(card,on){document.querySelector(".top").classList.toggle("away",on);if(!on&&card===activeCard)topMode(card)},
  readDone(){},finished(it){if(LS.get("sf.fin",[]).includes(it.id))return;LS.set("sf.fin",[...LS.get("sf.fin",[]),it.id].slice(-3000));P.score[it.topic]=(P.score[it.topic]||0)+.5;save()},nextHTML:()=>"",radioHTML:()=>"",day,keep:id=>{P.saves[id]=1;save()},closed(){if(view==="me"){const y=$("v-me").scrollTop;drawMe();$("v-me").scrollTop=y}},learned(){},session(){},sessionTab:()=>"Сеанс",sessionStart(){},sessionCard(){},sessionEnd:()=>"",weekHTML:()=>"",mapHTML:()=>"",todayHTML:()=>"",mapDraw(){},
  esc,LS,TOPICS,GROUPS,ICON,hueOf,palOf,cssOf,seen,dkey,toast,rowHTML,watchArt,setFilter,gameCard,listen,all:()=>ALL,openOne,leave,
  fresh:()=>{const f=filter;filter="for";const o=buildOrder();filter=f;return o}};
/* светлый вид, тёмный или как в телефоне. Цвета обоих видов уже лежат в карточках, look.css выбирает нужные */
const LOOK={dark:"Тёмное",light:"Светлое",auto:"Как в телефоне"},dark=matchMedia("(prefers-color-scheme:dark)");
function look(){const m=LS.get("sf.look","dark"),d=m==="dark"||m==="auto"&&dark.matches;document.documentElement.dataset.look=d?"dark":"light";if(view==="feed"&&activeCard?.isConnected)topMode(activeCard);else bar();document.querySelectorAll("canvas.live").forEach(ART.recolor)}
function bar(){document.querySelector('meta[name="theme-color"]').content=hexOf(getComputedStyle(document.documentElement).getPropertyValue("--base"))}
dark.addEventListener("change",look);look();
const bigText=()=>document.documentElement.classList.toggle("bigt",!!LS.get("sf.big",0));bigText();
const boot=()=>{drawSnd();drawNav();chips();loadFeed().then(()=>setTimeout(restKnow,1500))};
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",boot,{once:true}):boot();
setTimeout(()=>loadYT(),2000);
/* один раз пересобрать старые «интересы» (раньше туда попадали случайные слова) */
if(Array.isArray(P.wish))P.wish=P.wish.filter(w=>w&&typeof w.q==="string").map(({q,t})=>({q,t}));
if(P.intV!==2){const f=findInts([P.about,P.goals,P.books,P.who].join(" "));P.interests=[...new Set([...f,...P.interests.filter(x=>INTRE[x])])].slice(0,16);P.intV=2;save()}
if(!P.done)startOnb(0);
setInterval(()=>{if(document.visibilityState==="visible")loadFeed()},30*60e3);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"){leave();stopSpeech()}});
if("serviceWorker" in navigator){
  /* вышла новая версия — тихо перезагрузить один раз, чтобы не нужно было жать Cmd+Shift+R */
  const had=!!navigator.serviceWorker.controller;let reloaded=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!reloaded){reloaded=true;location.reload()}});
  navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{});
}
}
