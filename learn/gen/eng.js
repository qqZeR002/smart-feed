/* Английский: глаголы и предложения, из которых собираются задания */
(function(){
"use strict";
const{GEN,mk,r,of,shuffle}=LC;
/* начальная, he/she, прошедшее, третья форма, ing, перевод */
const IRR=[["go","goes","went","gone","going","идти"],["see","sees","saw","seen","seeing","видеть"],["take","takes","took","taken","taking","брать"],["give","gives","gave","given","giving","давать"],["write","writes","wrote","written","writing","писать"],["eat","eats","ate","eaten","eating","есть"],["drink","drinks","drank","drunk","drinking","пить"],["swim","swims","swam","swum","swimming","плавать"],["sing","sings","sang","sung","singing","петь"],["begin","begins","began","begun","beginning","начинать"],["come","comes","came","come","coming","приходить"],["run","runs","ran","run","running","бежать"],["become","becomes","became","become","becoming","становиться"],["buy","buys","bought","bought","buying","покупать"],["bring","brings","brought","brought","bringing","приносить"],["think","thinks","thought","thought","thinking","думать"],["teach","teaches","taught","taught","teaching","учить кого-то"],["catch","catches","caught","caught","catching","ловить"],["find","finds","found","found","finding","находить"],["have","has","had","had","having","иметь"],["make","makes","made","made","making","делать, создавать"],["do","does","did","done","doing","делать"],["say","says","said","said","saying","говорить"],["tell","tells","told","told","telling","рассказывать"],["sell","sells","sold","sold","selling","продавать"],["leave","leaves","left","left","leaving","уходить, оставлять"],["meet","meets","met","met","meeting","встречать"],["feel","feels","felt","felt","feeling","чувствовать"],["keep","keeps","kept","kept","keeping","хранить"],["sleep","sleeps","slept","slept","sleeping","спать"],["build","builds","built","built","building","строить"],["send","sends","sent","sent","sending","посылать"],["spend","spends","spent","spent","spending","тратить"],["lose","loses","lost","lost","losing","терять"],["win","wins","won","won","winning","побеждать"],["pay","pays","paid","paid","paying","платить"],["put","puts","put","put","putting","класть"],["cut","cuts","cut","cut","cutting","резать"],["cost","costs","cost","cost","costing","стоить"],["let","lets","let","let","letting","позволять"],["read","reads","read","read","reading","читать"],["break","breaks","broke","broken","breaking","ломать"],["speak","speaks","spoke","spoken","speaking","разговаривать"],["choose","chooses","chose","chosen","choosing","выбирать"],["steal","steals","stole","stolen","stealing","красть"],["know","knows","knew","known","knowing","знать"],["grow","grows","grew","grown","growing","расти"],["fly","flies","flew","flown","flying","летать"],["throw","throws","threw","thrown","throwing","бросать"],["draw","draws","drew","drawn","drawing","рисовать"],["drive","drives","drove","driven","driving","водить машину"],["ride","rides","rode","ridden","riding","ездить верхом"],["forget","forgets","forgot","forgotten","forgetting","забывать"],["get","gets","got","got","getting","получать"],["fall","falls","fell","fallen","falling","падать"],["understand","understands","understood","understood","understanding","понимать"],["hear","hears","heard","heard","hearing","слышать"],["wear","wears","wore","worn","wearing","носить одежду"],["show","shows","showed","shown","showing","показывать"],["learn","learns","learned","learned","learning","учить что-то"]].filter(v=>!["learn","show"].includes(v[0]));
/* глагол с дополнением: формы, дополнение, перевод действия */
const ACT=[["play","plays","played","played","playing","chess","играть в шахматы"],["read","reads","read","read","reading","a book","читать книгу"],["write","writes","wrote","written","writing","a letter","писать письмо"],["cook","cooks","cooked","cooked","cooking","dinner","готовить ужин"],["watch","watches","watched","watched","watching","a film","смотреть фильм"],["clean","cleans","cleaned","cleaned","cleaning","the room","убирать комнату"],["do","does","did","done","doing","homework","делать уроки"],["wash","washes","washed","washed","washing","the car","мыть машину"],["drink","drinks","drank","drunk","drinking","tea","пить чай"],["draw","draws","drew","drawn","drawing","a map","рисовать карту"],["study","studies","studied","studied","studying","English","изучать английский"],["make","makes","made","made","making","breakfast","готовить завтрак"]];
/* подлежащее: слово, лицо (1, 3 или 2 как you/they), am/is/are */
const WHO=[["I",1,"am"],["You",2,"are"],["He",3,"is"],["She",3,"is"],["We",2,"are"],["They",2,"are"],["My brother",3,"is"],["Kate and Tom",2,"are"],["My friends",2,"are"],["Anna",3,"is"]];
window.ENG={IRR,ACT,WHO};
const lc=s=>/^(I|Kate|Anna)/.test(s)?s:s[0].toLowerCase()+s.slice(1),W=(q,a,s,bad=[])=>({t:"w",q,a:[].concat(a),bad,s});
const third="После he, she, it в Present Simple к глаголу добавляется s.";
const PL=["at home","in the park","at school","happy","tired","ready","very busy"];
GEN["en.be"]=[
 ()=>{const w=of(WHO),p=of(PL);return mk.c(`${w[0]} ___ ${p}.`,w[2],["am","is","are"].filter(x=>x!==w[2]).map(x=>[x,x==="am"?"Am дружит только с I.":x==="is"?"Is для одного: he, she, it.":"Are для you, we, they."]),[`${w[0]}: ${w[1]===1?"I am":w[1]===3?"один человек или предмет, is":"несколько или you, are"}.`])},
 ()=>{const w=of(WHO),p=of(PL),t=r(0,1),ok=t?(w[1]===2?"were":"was"):"will be";return mk.c(`${w[0]} ___ ${p} ${t?"yesterday":"tomorrow"}.`,ok,["was","were","will be",w[2]].filter(x=>x!==ok).slice(0,3),[t?"Yesterday это прошлое: was для одного, were для нескольких и you.":"Tomorrow это будущее: will be для всех."])},
 ()=>{const w=of(WHO),p=of(PL),t=r(0,2);if(t===0)return W(`Сделай вопрос: ${w[0]} ${w[2]} ${p}.`,`${w[2]} ${lc(w[0])} ${p}`,["Глагол be сам встаёт вперёд, помощник не нужен.",`${w[2][0].toUpperCase()+w[2].slice(1)} ${lc(w[0])} ${p}?`],[[`do ${lc(w[0])} ${p}`,"С be слово do не нужно."]]);if(t===1){const n={am:[],is:["isn't"],are:["aren't"]}[w[2]];return W(`Сделай отрицание: ${w[0]} ${w[2]} ${p}.`,[`${w[0]} ${w[2]} not ${p}`,...n.map(x=>`${w[0]} ${x} ${p}`),...(w[2]==="am"?[`I'm not ${p}`]:[])],["Not ставим сразу после be.",`${w[0]} ${w[2]} not ${p}.`])}const x=w[1]===2?"were":"was";return W(`Перенеси во вчера: ${w[0]} ${w[2]} ${p}.`,[`${w[0]} ${x} ${p}`,`${w[0]} ${x} ${p} yesterday`],[`${w[0]}: ${x}.`,`${w[0]} ${x} ${p} yesterday.`])}];
GEN["en.pres"]=[
 ()=>{const w=of(WHO),v=of(ACT),s=w[1]===3;return mk.c(`${w[0]} ___ ${v[5]} every day.`,s?v[1]:v[0],[[s?v[0]:v[1],s?third:"Окончание s только после he, she, it."],v[4]],[s?third:"После I, you, we, they глагол без окончания."])},
 ()=>{const w=of(WHO),v=of(ACT),c=r(0,1),mc=of(["now","at the moment","right now"]),ms=of(["every day","on Sundays","twice a week"]),S=w[1]===3?v[1]:v[0],C=`${w[2]} ${v[4]}`;return mk.c(`${w[0]} ___ ${v[5]} ${c?mc:ms}.`,c?C:S,[[c?S:C,c?`«${mc}»: действие идёт прямо сейчас.`:`«${ms}»: это привычка, а не один момент.`],w[1]===3?v[0]:v[1],v[4]],[c?"Прямо сейчас: Present Continuous, be и глагол с ing.":"Регулярно: Present Simple.",`${w[0]} ${c?C:S} ${v[5]} ${c?mc:ms}.`])},
 ()=>{const w=of(WHO),v=of(ACT),d=w[1]===3?"does":"do",S=w[1]===3?v[1]:v[0];return r(0,1)?W(`Сделай вопрос: ${w[0]} ${S} ${v[5]} every day.`,`${d} ${lc(w[0])} ${v[0]} ${v[5]} every day`,[`Нужен помощник ${d}.`,w[1]===3?`Окончание ушло к помощнику: ${v[0]}, а не ${v[1]}.`:"Глагол остаётся в начальной форме.",`${d[0].toUpperCase()+d.slice(1)} ${lc(w[0])} ${v[0]} ${v[5]} every day?`],w[1]===3?[[`does ${lc(w[0])} ${v[1]} ${v[5]} every day`,"S уже забрал does, глагол остаётся чистым."]]:[]):W(`Сделай отрицание: ${w[0]} ${S} ${v[5]}.`,[`${w[0]} ${d} not ${v[0]} ${v[5]}`,`${w[0]} ${d}n't ${v[0]} ${v[5]}`],[`Помощник ${d} и not, глагол без окончания.`,`${w[0]} ${d}n't ${v[0]} ${v[5]}.`],w[1]===3?[[`${w[0]} doesn't ${v[1]} ${v[5]}`,"S уже забрал does."]]:[])}];
const reg=v=>v[0]+(v[0].endsWith("e")?"d":"ed");
GEN["en.past"]=[
 ()=>{const v=of(IRR.filter(v=>v[0]!==v[2]));return mk.c(`${v[0]} (${v[5]}) во второй форме, Past Simple:`,v[2],[[reg(v),"Этот глагол неправильный, ed к нему не добавляют."],v[3]===v[2]?v[1]:[v[3],"Это третья форма."],v[4]],[`${v[0]}, ${v[2]}, ${v[3]}`])},
 ()=>{const w=of(WHO),v=of(ACT.filter(v=>v[0]!==v[2])),t=r(0,1),m=of(["yesterday","last week","two days ago"]);return t?mk.c(`${w[0]} ___ ${v[5]} ${m}.`,v[2],[w[1]===3?v[1]:v[0],"did "+v[2],w[2]+" "+v[4]],[`«${m}» это законченное прошлое.`,`${w[0]} ${v[2]} ${v[5]} ${m}.`]):mk.c(`${w[0]} didn't ___ ${v[5]} ${m}.`,v[0],[[v[2],"Прошлое уже показал did, глагол в начальной форме."],v[4]],["После didn't начальная форма."])},
 ()=>{if(r(0,1)){const v=of(IRR.filter(v=>v[0]!==v[2]));return r(0,1)?W(`Напиши вторую форму глагола ${v[0]} (${v[5]}).`,v[2],[`${v[0]}, ${v[2]}, ${v[3]}`],[[reg(v),"Глагол неправильный."]]):W(`Напиши третью форму глагола ${v[0]} (${v[5]}).`,v[0]==="get"?["got","gotten"]:v[3],[`${v[0]}, ${v[2]}, ${v[3]}`],[[reg(v),"Глагол неправильный."]].concat(v[2]!==v[3]?[[v[2],"Это вторая форма."]]:[]))}const w=of(WHO),v=of(ACT.filter(v=>v[0]!==v[2]));return W(`Сделай вопрос: ${w[0]} ${v[2]} ${v[5]} yesterday.`,`did ${lc(w[0])} ${v[0]} ${v[5]} yesterday`,["Помощник did встаёт вперёд.",`Глагол возвращается в начальную форму: ${v[0]}.`,`Did ${lc(w[0])} ${v[0]} ${v[5]} yesterday?`],[[`did ${lc(w[0])} ${v[2]} ${v[5]} yesterday`,"Прошлое уже показал did, глагол в начальной форме."]])}];
GEN["en.perf"]=[
 ()=>{const w=of(WHO),v=of(ACT),h=w[1]===3?"has":"have";return mk.c(`${w[0]} ___ already ${v[3]} ${v[5]}.`,h,[[h==="has"?"have":"has","Has для he, she, it, have для остальных."],w[2],"did"],[`${w[0]} ${h}: третья форма ${v[3]} и помощник have.`])},
 ()=>{const w=of(WHO),v=of(ACT.filter(v=>v[0]!==v[2])),h=w[1]===3?"has":"have",p=r(0,1),m=p?of(["just","already"]):of(["yesterday","last Monday","two hours ago"]);return p?mk.c(`${w[0]} (${m}) ___ ${v[5]}. Важен результат сейчас.`,`${h} ${m} ${v[3]}`,[v[2],`${h} ${m} ${v[4]}`,`${w[2]} ${m} ${v[3]}`],[`«${m}» и результат сейчас: Present Perfect.`]):mk.c(`${w[0]} ___ ${v[5]} ${m}.`,v[2],[[`${h} ${v[3]}`,`«${m}»: время названо, оно закончилось. Нужен Past Simple.`],w[1]===3?v[1]:v[0]],["Названо законченное время: Past Simple."])},
 ()=>{const w=of(WHO),h=w[1]===3?"has":"have";if(r(0,1)){const n=r(2,9),y=r(2005,2022),f=r(0,1);return mk.c(`${w[0]} ${h} lived here ___ ${f?n+" years":y}.`,f?"for":"since",[[f?"since":"for",f?"Это длина: сколько. Нужно for.":"Это точка начала: с какого. Нужно since."],"from","in"],["For и длина, since и точка начала."])}const v=of(ACT);return W(`Скажи, что это ещё не сделано: ${w[0]} ${h} already ${v[3]} ${v[5]}.`,[`${w[0]} ${h}n't ${v[3]} ${v[5]} yet`,`${w[0]} ${h} not ${v[3]} ${v[5]} yet`],["Already в отрицании меняется на yet и уходит в конец.",`${w[0]} ${h}n't ${v[3]} ${v[5]} yet.`])}];
/* пассив: дополнение, число, формы, кто, перевод */
const PS=[["The letter",0,"write","writes","wrote","written","Anna"],["The windows",1,"clean","cleans","cleaned","cleaned","my brother"],["The cake",0,"make","makes","made","made","Kate"],["The songs",1,"sing","sings","sang","sung","Tom"],["The house",0,"build","builds","built","built","his father"],["The fish",0,"eat","eats","ate","eaten","the cat"],["The tickets",1,"buy","buys","bought","bought","my sister"],["The car",0,"wash","washes","washed","washed","Nick"],["The books",1,"take","takes","took","taken","the teacher"],["The film",0,"watch","watches","watched","watched","our class"]];
window.ENG.PS=PS;
GEN["en.pass"]=[
 ()=>{const p=of(PS),t=r(0,2),b=[p[1]?"are":"is",p[1]?"were":"was","will be"],m=["every week","yesterday","tomorrow"];return mk.c(`${p[0]} ___ ${p[5]} ${m[t]}.`,b[t],[b[(t+1)%3],b[(t+2)%3],p[1]?(t===1?"was":"is"):(t===1?"were":"are")],[`${m[t]}: be в нужном времени и третья форма.`,`${p[0]} ${b[t]} ${p[5]} ${m[t]}.`])},
 ()=>{const p=of(PS),be=p[1]?"were":"was",act=r(0,1),A=p[6][0].toUpperCase()+p[6].slice(1),o=p[0][0].toLowerCase()+p[0].slice(1);return act?mk.c(`${A} ___ ${o} yesterday.`,p[4],[[`${/class|cat|sister|brother|father|teacher|Anna|Kate|Tom|Nick/.test(p[6])?"was":"were"} ${p[5]}`,"Он сам это сделал: пассив не нужен."],p[2]],["Подлежащее само действует: обычное прошедшее."]):mk.c(`${p[0]} ___ by ${p[6]} yesterday.`,`${be} ${p[5]}`,[[p[4]===p[5]?p[3]:p[4],"Действие делают с предметом: нужен be и третья форма."],`${be} ${p[2]}`,`did ${p[2]}`],["By показывает, кто сделал: это пассив.",`${p[0]} ${be} ${p[5]} by ${p[6]} yesterday.`])},
 ()=>{const p=of(PS),be=p[1]?"were":"was",A=p[6][0].toUpperCase()+p[6].slice(1),o=p[0][0].toLowerCase()+p[0].slice(1);return W(`Переверни в пассив: ${A} ${p[4]} ${o}.`,[`${p[0]} ${be} ${p[5]} by ${p[6]}`,`${p[0]} ${be} ${p[5]}`],[`Дополнение выходит вперёд: ${p[0]}.`,`Прошедшее время переходит в be: ${be}, глагол в третью форму: ${p[5]}.`,`${p[0]} ${be} ${p[5]} by ${p[6]}.`])}];
/* условия: действие, V2, V3, конец; следствие */
const CD=[["it rains","it rained","it had rained","we","stay","stayed","at home"],["I have time","I had time","I had had time","I","call","called","you"],["she studies","she studied","she had studied","she","pass","passed","the exam"],["they hurry","they hurried","they had hurried","they","catch","caught","the train"],["you ask him","you asked him","you had asked him","he","help","helped","you"],["we win","we won","we had won","we","be","been","happy"],["he comes","he came","he had come","we","play","played","chess"]];
GEN["en.cond"]=[
 ()=>{const c=of(CD);return r(0,1)?mk.c(`If ${c[0]}, ${c[3]} ___ ${c[4]} ${c[6]}.`,"will",["would","would have","did"],["Возможно на самом деле: первый тип, will во второй части."]):mk.c(`If ___, ${c[3]} will ${c[4]} ${c[6]}.`,c[0],[[c[0].replace(/^(\w+) (.*)$/,(m,a,b)=>`${a} will ${b==="rains"?"rain":b==="have time"?"have time":b==="studies"?"study":b==="comes"?"come":b}`),"После if слово will не ставят."],c[1]],["После if настоящее время, хотя речь о будущем."])},
 ()=>{const c=of(CD),t=r(0,1);return t?mk.c(`If ${c[1]}, ${c[3]} ___ ${c[4]} ${c[6]}.`,"would",["will","would have","had"],["Воображаем: второй тип, If и прошедшее, потом would."]):mk.c(`If ${c[0]}, ${c[3]} will ${c[4]} ${c[6]}. Какой это тип?`,"первый: может случиться",["второй: воображаем","третий: уже не изменить","нулевой: всегда так"],["If и настоящее, потом will."])},
 ()=>{const c=of(CD);return r(0,1)?mk.c(`If ${c[2]}, ${c[3]} ___ ${c[6]}.`,`would have ${c[5]}`,[[`would ${c[4]}`,"Это второй тип, а здесь had и третья форма: прошлое не изменить."],`will ${c[4]}`,`had ${c[5]}`],["If и had с третьей формой: третий тип.","Во второй части would have и третья форма."]):mk.c(`${c[3]==="I"?"I":c[3][0].toUpperCase()+c[3].slice(1)} would have ${c[5]} ${c[6]} if ___.`,c[2],[c[1],c[0]],["Would have: третий тип, после if нужно had и третья форма."])}];
})();

/* вторая часть: остальные темы грамматики и словарь по темам */
(function(){
"use strict";
const{GEN,mk,r,of,shuffle}=LC,{ACT,WHO,IRR}=ENG;
const lc=s=>/^(I|Kate|Anna)/.test(s)?s:s[0].toLowerCase()+s.slice(1),W=(q,a,s,bad=[])=>({t:"w",q,a:[].concat(a),bad,s}),cap=s=>s[0].toUpperCase()+s.slice(1);
/* n разных элементов, пары */
const some=(L,n)=>shuffle(L.slice()).slice(0,n),pair=(q,L,s)=>{const p=some(L,4);return{t:"p",q,key:q+p.map(x=>x[0]).sort().join(),p,s}};
const others=(L,x,f,n=3)=>some(L.filter(y=>f(y)!==f(x)),n).map(y=>f(y));

const PLU=[["child","children","ребёнок"],["man","men","мужчина"],["woman","women","женщина"],["tooth","teeth","зуб"],["foot","feet","ступня"],["mouse","mice","мышь"],["goose","geese","гусь"],["sheep","sheep","овца"],["fish","fish","рыба"],["person","people","человек"],["city","cities","город"],["baby","babies","малыш"],["boy","boys","мальчик"],["box","boxes","коробка"],["bus","buses","автобус"],["knife","knives","нож"],["leaf","leaves","лист"],["wolf","wolves","волк"],["potato","potatoes","картофелина"],["photo","photos","фото"],["watch","watches","часы"],["key","keys","ключ"],["shelf","shelves","полка"],["story","stories","рассказ"]];
const naive=w=>w+"s",PRO=[["I","me","my","mine"],["you","you","your","yours"],["he","him","his","his"],["she","her","her","hers"],["we","us","our","ours"],["they","them","their","theirs"]];
const whyP=(a,b)=>b===a?"Это слово в обоих числах одинаково.":/ies$/.test(b)?"Согласная и y: y меняется на ies.":/ves$/.test(b)?"f превращается в ves.":/es$/.test(b)&&/(x|s|ch|sh|o)$/.test(a)?"После x, s, ch, sh и у части слов на o добавляем es.":b===a+"s"?"Обычное правило: просто s.":"Форма особая, её запоминают.";
GEN["en.plural"]=[
 ()=>{const x=of(PLU);return mk.c(`One ${x[0]} (${x[2]}), two ___`,x[1],[naive(x[0]),x[0]+"es",x[0].replace(/y$|fe?$/,"")+"ies",x[0]].filter(y=>y!==x[1]).slice(0,3).map(y=>[y,whyP(x[0],x[1])]),[whyP(x[0],x[1])])},
 ()=>{const p=of(PRO.filter(p=>p[0]!=="you")),t=r(0,2);return t===0?mk.c(`Look at ___ (${p[0]}).`,p[1],[[p[0],"После предлога нужна форма me, him, her, us, them."],p[2]===p[1]?p[3]:p[2]],["После глагола и предлога: кого? кому?"]):t===1?mk.c(`This is ___ (${p[0]}) house.`,p[2],[p[2]===p[3]?p[0]:[p[3],"Эта форма стоит без существительного."],p[1]===p[2]?p[0]:p[1]],["Перед предметом: my, his, her, our, their."]):mk.c(`This bike is ___ (${p[0]}).`,p[3],[p[2]===p[3]?p[0]:[p[2],"После этой формы нужен предмет, а его здесь нет."],p[1]],["Предмет не назван: mine, his, hers, ours, theirs."])},
 ()=>{if(r(0,1)){const x=of(PLU);return W(`Напиши множественное число: ${x[0]} (${x[2]}).`,x[1],[whyP(x[0],x[1])],naive(x[0])===x[1]?[]:[[naive(x[0]),whyP(x[0],x[1])]])}const c=of([["water",0],["money",0],["friends",1],["books",1],["time",0],["apples",1],["sugar",0],["people",1]]),f=r(0,1);return f?mk.c(`How ___ ${c[0]}?`,c[1]?"many":"much",[[c[1]?"much":"many","Much для того, что нельзя сосчитать, many для множественного числа."],"lot"],[c[1]?"Можно сосчитать: many.":"Нельзя сосчитать: much."]):mk.c(`I have ___ ${c[0]}, not enough.`,c[1]?"few":"little",[[c[1]?"little":"few","Few с предметами, которые считают, little с веществом."],"many"],[c[1]?"Считаем: few.":"Не считаем: little."])}];

const ADJ=[["big","bigger","the biggest","большой"],["hot","hotter","the hottest","горячий"],["thin","thinner","the thinnest","тонкий"],["happy","happier","the happiest","счастливый"],["easy","easier","the easiest","лёгкий"],["funny","funnier","the funniest","смешной"],["tall","taller","the tallest","высокий"],["old","older","the oldest","старый"],["nice","nicer","the nicest","милый"],["large","larger","the largest","крупный"],["good","better","the best","хороший"],["bad","worse","the worst","плохой"],["far","further","the furthest","далёкий"],["beautiful","more beautiful","the most beautiful","красивый"],["interesting","more interesting","the most interesting","интересный"],["dangerous","more dangerous","the most dangerous","опасный"],["expensive","more expensive","the most expensive","дорогой"],["important","more important","the most important","важный"],["cold","colder","the coldest","холодный"],["busy","busier","the busiest","занятой"],["difficult","more difficult","the most difficult","трудный"]];
const whyA=a=>({good:"Особая форма: good, better, the best.",bad:"Особая форма: bad, worse, the worst.",far:"Особая форма: far, further, the furthest."})[a[0]]||(/^more/.test(a[1])?"Длинное слово: more и the most.":/ier$/.test(a[1])?"y меняется на i: ier, iest.":a[1].length===a[0].length+3?"Короткая гласная и одна согласная: согласная удваивается.":"Короткое слово: er и est.");
const badA=a=>{const e=a[0].endsWith("e")?a[0]+"r":a[0]+"er";return[e===a[1]?"more "+a[0]:e,"more "+a[1].replace("more ","")].filter(x=>x!==a[1])};
const TWO=["My room","This task","The red car","Our street","Her dog"],T2=["yours","that one","the blue one","theirs","mine"];
GEN["en.adj"]=[
 ()=>{const a=of(ADJ),s=r(0,1);return mk.c(s?`Самый ${a[3]}:`:`${a[0]} (${a[3]}), сравнительная степень:`,s?a[2]:a[1],s?[a[1],"the most "+a[0],"the "+a[0]+"est"].filter(x=>x!==a[2]):badA(a).map(x=>[x,whyA(a)]),[whyA(a)])},
 ()=>{const a=of(ADJ),t=r(0,2);return t===0?mk.c(`It is ___ (${a[0]}) than that.`,a[1],[[a[0],"Than просит сравнительную степень."],a[2],...badA(a)],["Than: сравниваем двоих. "+whyA(a)]):t===1?mk.c(`It is ___ (${a[0]}) in the world.`,a[2],[[a[1],"Сравниваем со всеми, а не с одним."],a[0]],["Со всеми в мире: превосходная степень."]):mk.c(`It is not as ___ (${a[0]}) as you think.`,a[0],[[a[1],"Между as и as ставят обычную форму."],a[2]],["As … as: обычная форма."])},
 ()=>{const a=of(ADJ);return r(0,1)?W(`Напиши сравнительную степень: ${a[0]} (${a[3]}).`,a[0]==="far"?["further","farther"]:a[1],[whyA(a)],badA(a).filter(x=>x!==a[1]&&x!=="farther").map(x=>[x,whyA(a)])):W(`Напиши превосходную степень вместе с the: ${a[0]} (${a[3]}).`,a[0]==="far"?["the furthest","the farthest"]:a[2],[whyA(a)],[[a[2].replace("the ",""),"Не забудь the."]])}];

const tag=(w,neg,past)=>{const p={I:"I",You:"you",He:"he",She:"she",We:"we",They:"they","My brother":"he",Anna:"she"}[w[0]]||"they",b=past?"did":w[1]===3?"does":"do";return`${neg?b:b+"n't"} ${p}?`};
GEN["en.quest"]=[
 ()=>{const w=of(WHO),v=of(ACT),s=w[1]===3,k=r(0,2);return k===0?mk.c(`___ ${lc(w[0])} ${v[0]} ${v[5]} every day?`,s?"Does":"Do",[[s?"Do":"Does",s?"Он, она: does.":"Does только для he, she, it."],cap(w[2]),"Did"],["Обычное действие: do или does."]):k===1?mk.c(`___ ${lc(w[0])} ${v[4]} ${v[5]} now?`,cap(w[2]),[s?"Does":"Do","Did",w[2]==="is"?"Are":"Is"],["Глагол с ing: вперёд выходит am, is, are."]):mk.c(`___ ${lc(w[0])} ${v[0]} ${v[5]} yesterday?`,"Did",[s?"Does":"Do",cap(w[2]),w[1]===2?"Were":"Was"],["Yesterday: did, а глагол в первой форме."])},
 ()=>{const w=of(WHO),v=of(ACT.filter(v=>v[0]!==v[2])),q=of([["When","вчера в пять"],["Why","потому что надо"],["Where","дома"]]);return r(0,1)?{t:"o",q:`Собери вопрос (${q[1]}):`,key:q[0]+w[0]+v[0],o:[q[0],"did",lc(w[0]),v[0],v[5]+"?"],s:["Вопросительное слово, помощник, кто, глагол, остальное."]}:mk.c(`Who ___ ${v[5]} yesterday?`,v[2],[["did "+v[0],"Спрашиваем о том, КТО сделал: помощник не нужен."],v[0],"does "+v[0]],["Вопрос к подлежащему: порядок обычный, без did."])},
 ()=>{const w=of(WHO.filter(w=>w[0]!=="I")),v=of(ACT.filter(v=>v[0]!==v[2])),n=r(0,1),p=r(0,1),d=p?"didn't":w[1]===3?"doesn't":"don't",S=n?`${w[0]} ${d} ${v[0]} ${v[5]}`:`${w[0]} ${p?v[2]:w[1]===3?v[1]:v[0]} ${v[5]}`,ok=tag(w,n,p);return mk.c(`${S}, ___`,ok,[[tag(w,!n,p),"Знак меняется: да, потом нет; нет, потом да."],[tag(w,n,!p),"Время в хвостике должно совпасть."],"isn't it?"],[n?"В основе «нет», значит, хвостик «да».":"В основе «да», значит, хвостик «нет»."])}];

const LONG=[["the phone rang","зазвонил телефон"],["it started to rain","начался дождь"],["the light went out","погас свет"],["Tom came in","вошёл Том"],["I saw a bear","я увидел медведя"],["the bell rang","прозвенел звонок"]],was=w=>w[1]===2?"were":"was";
GEN["en.pcont"]=[
 ()=>{const w=of(WHO),v=of(ACT),t=of(["at 5 yesterday","at that moment","all evening"]);return mk.c(`${w[0]} ___ ${v[4]} ${v[5]} ${t}.`,was(w),[was(w)==="was"?"were":"was",w[2],"did"],["Процесс в прошлом: was с одним, were с многими и you."])},
 ()=>{const w=of(WHO),v=of(ACT.filter(v=>v[0]!==v[2])),l=of(LONG),t=r(0,1);return t?mk.c(`${w[0]} ___ ${v[5]} when ${l[0]}.`,`${was(w)} ${v[4]}`,[[v[2],"Действие уже шло, когда случилось другое."],`${w[2]} ${v[4]}`,"has "+v[3]],["Длинное действие, в которое ворвалось короткое."]):mk.c(`While ${lc(w[0])} ${was(w)} ${v[4]} ${v[5]}, ___.`,l[0],l[0]==="the phone rang"?["the phone was ringing for a second","the phone rings"]:["it is over","the phone rings"],["Короткое событие: Past Simple."])},
 ()=>{const w=of(WHO),v=of(ACT),l=of(LONG),q=r(0,1);return q?W(`Сделай вопрос: ${w[0]} ${was(w)} ${v[4]} ${v[5]} at 6.`,`${was(w)} ${lc(w[0])} ${v[4]} ${v[5]} at 6`,["Was или were выходит вперёд."],[[`did ${lc(w[0])} ${v[4]} ${v[5]} at 6`,"С ing помощник did не нужен."]]):W(`Поставь глагол: ${w[0]} (${v[0]}) ${v[5]} when ${l[0]}. Напиши только глагол, два слова.`,`${was(w)} ${v[4]}`,["Процесс в прошлом: was или were и ing."],[[v[2],"Действие было в процессе: нужен Continuous."]])}];
GEN["en.pperf"]=[
 ()=>{const w=of(WHO),v=of(ACT),l=of(LONG);return mk.c(`${w[0]} ___ already ${v[3]} ${v[5]} before ${l[0]}.`,"had",["has","have",was(w)],["Раньше другого прошлого: had для всех лиц."])},
 ()=>{const w=of(WHO),v=of(ACT.filter(v=>v[0]!==v[2])),l=of(LONG),f=r(0,1);return f?mk.c(`When ${l[0]}, ${lc(w[0])} ___ ${v[5]} (уже закончил).`,`had ${v[3]}`,[[`${was(w)} ${v[4]}`,"Так сказали бы, если действие ещё шло."],["has "+v[3],"Has связывает с настоящим, а здесь всё в прошлом."],v[2]],["Закончилось раньше: had и третья форма."]):mk.c(`After ${lc(w[0])} ${"had "+v[3]} ${v[5]}, Tom ___ home.`,"went",["had gone","goes","was going"],["Следующее событие в прошлом: Past Simple."])},
 ()=>{const w=of(WHO),v=of(ACT.filter(v=>v[0]!==v[2])),l=of(LONG);return r(0,1)?W(`Поставь глагол: ${w[0]} (${v[0]}) ${v[5]} before ${l[0]}. Два слова.`,`had ${v[3]}`,[`Третья форма: ${v[3]}.`],[[`had ${v[2]}`,"После had третья форма."],[`has ${v[3]}`,"В прошлом только had."]]):W(`Сделай отрицание: ${w[0]} had ${v[3]} ${v[5]}.`,[`${w[0]} had not ${v[3]} ${v[5]}`,`${w[0]} hadn't ${v[3]} ${v[5]}`],["Not после had."],[[`${w[0]} didn't have ${v[3]} ${v[5]}`,"Had здесь помощник, did не нужен."]])}];
GEN["en.pfc"]=[
 ()=>{const w=of(WHO),v=of(ACT),n=r(2,6),h=w[1]===3?"has":"have";return mk.c(`${w[0]} ___ ${v[4]} ${v[5]} for ${n} hours (и ещё не закончил).`,`${h} been`,[`${h==="has"?"have":"has"} been`,[w[2],"Есть «for», действие тянется из прошлого: нужен Perfect Continuous."],h],["Началось раньше и идёт до сих пор."])},
 ()=>{const w=of(WHO),v=of(ACT.filter(v=>!["make","do","drink"].includes(v[0]))),h=w[1]===3?"has":"have",t=r(0,2),n=r(2,5);return t===0?mk.c(`${w[0]} ___ ${v[5]} for ${n} hours when I came yesterday.`,`had been ${v[4]}`,[`${h} been ${v[4]}`,[`${was(w)} ${v[4]}`,"Есть срок до момента в прошлом: had been."],"will have been "+v[4]],["Срок до точки в прошлом."]):t===1?mk.c(`By 6 o'clock ${lc(w[0])} ___ ${v[5]} for ${n} hours (сегодня вечером).`,`will have been ${v[4]}`,[`had been ${v[4]}`,`will be ${v[4]} been`,`${h} been ${v[4]}`],["Срок до точки в будущем."]):mk.c(`Look, ${lc(w[0])} ${w[2]} tired. ${w[0]} ___ all day.`,`${h} been working`,[`${h} worked been`,"had been working",`${w[2]} work`],["Виден след длинного действия: Present Perfect Continuous."])},
 ()=>{const w=of(WHO),h=w[1]===3?"has":"have",x=of([["know","known","знать"],["be","been","быть"],["like","liked","любить"],["have","had","иметь"]]);if(r(0,1))return mk.c(`${w[0]} ___ ${x[0]==="be"?"here":x[0]==="like"?"jazz":x[0]==="have"?"this phone":"Tom"} since 2020.`,`${h} ${x[1]}`,[[`${h} been ${x[0]==="be"?"being":x[0]==="like"?"liking":x[0]==="have"?"having":"knowing"}`,"Глаголы состояния не любят ing."],[w[2]+" "+x[0],"Есть since, начало в прошлом: нужен Perfect."]],["Состояние, а не действие: Present Perfect без ing."]);const v=of(ACT),n=r(2,9);return W(`Поставь глагол: ${w[0]} (${v[0]}) ${v[5]} for ${n} hours and still ${w[2]}. Три слова.`,`${h} been ${v[4]}`,["Have или has, been, глагол с ing."],[[`${w[2]} ${v[4]}`,"Срок «for» просит have been."],[`${h} ${v[3]}`,"Действие ещё идёт: подчеркни процесс, been и ing."]])}];

const RS=[["I am tired","he was tired"],["I like jazz","he liked jazz"],["I will call","he would call"],["I can swim","he could swim"],["I have lost my key","he had lost his key"],["I am reading","he was reading"],["I live in Brest","he lived in Brest"],["I saw a wolf","he had seen a wolf"],["I may be late","he might be late"],["I must go","he had to go"],["I don't know","he didn't know"],["I won't come","he wouldn't come"]];
const TW=[["today","that day"],["tomorrow","the next day"],["yesterday","the day before"],["now","then"],["here","there"],["this","that"],["ago","before"],["next week","the following week"]];
GEN["en.report"]=[
 ()=>{const t=r(0,1);if(t){const x=of(TW);return mk.c(`Прямая речь: ${x[0]}. В косвенной:`,x[1],others(TW,x,y=>y[1]),["Слово сдвигается вместе с точкой рассказа."])}const x=of(RS);return mk.c(`Tom said: «${x[0]}». Tom said that ___`,x[1],others(RS,x,y=>y[1],2),["Время уходит на шаг в прошлое, а I становится he."])},
 ()=>{const v=of(ACT),k=r(0,2);return k===0?mk.c(`«Do you ${v[0]} ${v[5]}?» She asked me ___`,`if I ${v[2]} ${v[5]}`,[[`did I ${v[0]} ${v[5]}`,"В косвенном вопросе порядок слов как в обычном предложении."],`that I ${v[2]} ${v[5]}`,`do I ${v[0]} ${v[5]}`],["Вопрос на да и нет: if или whether."]):k===1?mk.c(`«${cap(v[0])} ${v[5]}!» She told me ___`,`to ${v[0]} ${v[5]}`,[`${v[0]} ${v[5]}`,`that ${v[0]} ${v[5]}`,`${v[4]} ${v[5]}`],["Приказ и просьба: to и глагол."]):mk.c(`«Don't ${v[0]} ${v[5]}!» He asked me ___`,`not to ${v[0]} ${v[5]}`,[`to don't ${v[0]} ${v[5]}`,`not ${v[0]} ${v[5]}`,`to not ${v[4]} ${v[5]}`],["Запрет: not to и глагол."])},
 ()=>{const x=of(RS);if(r(0,1))return W(`Закончи: Tom said: «${x[0]}». Tom said that …`,x[1],["Шаг в прошлое и смена лица."],[[x[0].replace(/^I /,"he "),"Время должно сдвинуться на шаг назад."]]);const q=of([["Where do you live?","where I lived"],["What is your name?","what my name was"],["When will you come?","when I would come"],["Where is the station?","where the station was"],["What are you doing?","what I was doing"]]);return W(`«${q[0]}» He asked me …`,q[1],["Порядок обычный: сначала кто, потом глагол. Время на шаг назад."])}];

const GI=[["enjoy","ing"],["finish","ing"],["avoid","ing"],["mind","ing"],["keep","ing"],["suggest","ing"],["give up","ing"],["can't help","ing"],["look forward to","ing"],["be good at","ing"],["practise","ing"],["imagine","ing"],["want","to"],["decide","to"],["hope","to"],["promise","to"],["agree","to"],["plan","to"],["learn","to"],["refuse","to"],["would like","to"],["manage","to"],["offer","to"],["seem","to"],["can","0"],["must","0"],["should","0"],["let me","0"],["make him","0"]];
const NG=["ing","to","0"],nm=(v,k)=>k==="ing"?v[4]:k==="to"?"to "+v[0]:v[0],GW={ing:"После этого слова нужен глагол с ing.",to:"После этого слова нужен глагол с to.","0":"После этого слова глагол стоит голым, без to."};
GEN["en.ger"]=[
 ()=>{const g=of(GI),v=of(ACT);return mk.c(`${g[0]} ___ ${v[5]}`,nm(v,g[1]),NG.filter(k=>k!==g[1]).map(k=>[nm(v,k),GW[g[1]]]),[GW[g[1]]])},
 ()=>{const p=of([["I'm interested in","ing"],["She left without","ing"],["Thank you for","ing"],["It is easy","to"],["I have nothing","to"],["He was the first","to"],["Before","ing"],["My hobby is","ing"],["It's worth","ing"],["I'm too tired","to"],["You had better","0"]]),v=of(ACT);return mk.c(`${p[0]} ___ ${v[5]}${p[0]==="Before"?", wash your hands":""}.`,nm(v,p[1]),NG.filter(k=>k!==p[1]).map(k=>[nm(v,k),GW[p[1]]]),[p[1]==="ing"?"После предлога и таких оборотов: ing.":GW[p[1]]])},
 ()=>{const c=of([["Я перестал курить.","I stopped smoking",["I stopped to smoke","Это значит: остановился, чтобы покурить."]],["Я остановился, чтобы покурить.","I stopped to smoke",["I stopped smoking","Это значит: бросил курить."]],["Не забудь запереть дверь.","Remember to lock the door",["Remember locking the door","Так вспоминают о том, что уже сделано."]],["Я помню, как запирал дверь.","I remember locking the door",["I remember to lock the door","Это значит: не забываю запереть."]],["Он изо всех сил старался открыть окно.","He tried to open the window",["He tried opening the window","Это значит: попробовал открыть, вдруг поможет."]],["Попробуй добавить соли.","Try adding salt",["Try to add salt","Это значит: постарайся, приложи усилие."]]]);return r(0,1)?mk.c(`Как сказать: «${c[0]}»`,c[1],[c[2]],["С ing: само действие. С to: цель или то, что ещё впереди."]):(()=>{const g=of(GI.filter(g=>g[1]!=="0")),v=of(ACT);return W(`Поставь глагол в нужную форму: ${g[0]} (${v[0]}) ${v[5]}. Напиши только глагол.`,nm(v,g[1]),[GW[g[1]]],[[nm(v,g[1]==="to"?"ing":"to"),GW[g[1]]]])})()}];

const REL=[["The man","who","lives next door","is a pilot","человек"],["The book","which","I bought","is great","предмет"],["The girl","whose","brother you know","won the race","чей"],["The city","where","I was born","is old","место"],["The day","when","we met","was sunny","время"],["The dog","which","barks at night","is ours","животное"],["The teacher","who","helped me","moved away","человек"],["The house","whose","roof is red","is for sale","чей"],["The café","where","we eat","is cheap","место"],["The year","when","it happened","was 1969","время"],["The film","which","we saw","was long","предмет"],["The people","who","work here","are kind","человек"]];
GEN["en.rel"]=[
 ()=>{const x=of(REL);return mk.c(`${x[0]} ___ ${x[2]} ${x[3]}.`,x[1],["who","which","whose","where","when"].filter(y=>y!==x[1]&&!(x[1]==="when"&&y==="which")&&!(x[4]==="животное"&&y==="who")).slice(0,3),[`Слово «${x[0]}» это ${x[4]}: ${x[1]}.`])},
 ()=>{const x=of(REL.filter(x=>x[1]==="who"||x[1]==="which")),sub=!/^(I|we) /.test(x[2]);return mk.c(`${x[0]} ${x[1]} ${x[2]} ${x[3]}. Можно ли убрать «${x[1]}»?`,sub?"нельзя":"можно",[[sub?"можно":"нельзя",sub?"Тогда у глагола не останется подлежащего.":"Кто действует, уже сказано после него."]],[sub?`«${x[1]}» само подлежащее, сразу за ним глагол.`:"После него стоит своё подлежащее, поэтому слово можно опустить."])},
 ()=>{const x=of([["This is Tom.","He plays chess.","This is Tom, who plays chess","who"],["I have a friend.","His dad is a pilot.","I have a friend whose dad is a pilot","whose"],["This is the park.","We met there.","This is the park where we met","where"],["I found the key.","I lost it.",["I found the key which I lost","I found the key that I lost","I found the key I lost"],"which"],["She is the doctor.","She helped me.",["She is the doctor who helped me","She is the doctor that helped me"],"who"]]);return W(`Соедини в одно предложение: ${x[0]} ${x[1]}`,x[2],[`Нужно слово ${x[3]}, а второе местоимение исчезает.`])}];

const PH=[["get up","вставать"],["give up","бросать, сдаваться"],["look for","искать"],["look after","присматривать"],["turn on","включать"],["turn off","выключать"],["put on","надевать"],["take off","снимать; взлетать"],["find out","выяснять"],["go on","продолжать"],["come back","возвращаться"],["grow up","взрослеть"],["run out of","остаться без"],["pick up","поднимать; забирать"],["throw away","выбрасывать"],["wake up","просыпаться"],["get on with","ладить с"],["put off","откладывать"],["break down","сломаться (о машине)"],["look forward to","ждать с нетерпением"],["carry out","выполнять"],["set off","отправиться в путь"],["fill in","заполнять"],["make up","выдумывать; мириться"]];
const PS2=[["I ___ my keys everywhere, but they are lost.","looked for","look for"],["It's dark. ___ the light, please.","turn on","turn on"],["Our car ___ on the way, so we walked.","broke down","break down"],["The plane ___ at noon.","took off","take off"],["Don't ___, try again!","give up","give up"],["Please ___ this form.","fill in","fill in"],["We have ___ milk. Go to the shop.","run out of","run out of"],["Who will ___ the cat while we're away?","look after","look after"],["It's cold, ___ your coat.","put on","put on"],["I want to ___ who did it.","find out","find out"],["They ___ the meeting until Friday.","put off","put off"],["I ___ in a small village.","grew up","grow up"]];
GEN["en.phras"]=[
 ()=>{const x=of(PH),b=r(0,1);return b?mk.c(`${x[0]}:`,x[1],others(PH,x,y=>y[1]),[`${x[0]}: ${x[1]}`]):mk.c(`Как сказать «${x[1]}»?`,x[0],others(PH,x,y=>y[0]),[`${x[0]}: ${x[1]}`])},
 ()=>r(0,1)?pair("Соедини глагол и перевод.",PH,["Частица меняет смысл целиком, поэтому учи парой."]):(()=>{const x=of(PS2);return mk.c(x[0],x[1],others(PS2,x,y=>y[1]),[`${x[2]}: ${PH.find(p=>p[0]===x[2])?.[1]||""}`])})(),
 ()=>{const x=of(PH.filter(p=>!["run out of","get on with","make up"].includes(p[0])));const y=of(PS2);return r(0,1)?W(`Напиши фразовый глагол: ${x[1]}. Начни с ${x[0].split(" ")[0]}.`,x[0],[`${x[0]}: ${x[1]}`]):mk.c(y[0],y[1],others(PS2,y,z=>z[1]),[`${y[2]}: ${PH.find(p=>p[0]===y[2])?.[1]||""}`])}];

const WF=[["happy","happiness","счастье","n"],["kind","kindness","доброта","n"],["teach","teacher","учитель","n"],["act","actor","актёр","n"],["move","movement","движение","n"],["decide","decision","решение","n"],["inform","information","информация","n"],["friend","friendship","дружба","n"],["free","freedom","свобода","n"],["able","ability","способность","n"],["invent","invention","изобретение","n"],["science","scientist","учёный","n"],["danger","dangerous","опасный","a"],["care","careful","осторожный","a"],["use","useless","бесполезный","a"],["read","readable","читаемый","a"],["sun","sunny","солнечный","a"],["nation","national","национальный","a"],["quick","quickly","быстро","d"],["easy","easily","легко","d"],["good","well","хорошо","d"],["possible","impossible","невозможный","p"],["legal","illegal","незаконный","p"],["regular","irregular","неправильный","p"],["honest","dishonest","нечестный","p"],["lucky","unlucky","невезучий","p"],["understand","misunderstand","понять неверно","p"],["write","rewrite","переписать","p"],["wide","widen","расширять","v"],["modern","modernize","обновлять","v"]],KN={n:"существительное",a:"прилагательное",d:"наречие",p:"слово с приставкой",v:"глагол"};
GEN["en.wordf"]=[
 ()=>{const x=of(WF);return mk.c(`${x[0]}, а как будет «${x[2]}»?`,x[1],[x[0]+"ness",x[0]+"ly",x[0]+"ful","un"+x[0],x[0]+"ment"].filter(y=>y!==x[1]&&!(y==="usely")).slice(r(0,1)).slice(0,3),[`${x[0]}, ${x[1]}: ${KN[x[3]]}.`])},
 ()=>{const x=of([["He drives very ___ (careful).","carefully","careful","После глагола (как?) нужно наречие."],["Her ___ (kind) surprised me.","kindness","kindly","Подлежащее: нужно существительное."],["It was a ___ (danger) road.","dangerous","danger","Перед существительным: прилагательное."],["The museum has a new ___ (exhibit).","exhibition","exhibitor","Что есть в музее? Выставка."],["It is ___ (possible) to live without water.","impossible","possibly","По смыслу нужно «нет»: im."],["We made the right ___ (decide).","decision","decided","После артикля и прилагательного: существительное."],["She sings ___ (good).","well","goodly","Good, а наречие well."],["He wants to be a ___ (science).","scientist","scientific","Кем? Учёным."],["This knife is ___ (use), it can't cut.","useless","useful","Не режет: бесполезный, less."],["My ___ (move) were slow.","movements","moves of","Подлежащее во множественном числе."]]);return mk.c(x[0],x[1],[x[2]],[x[3]])},
 ()=>{const x=of(WF);return r(0,1)?W(`Образуй ${KN[x[3]]} от ${x[0]}: «${x[2]}».`,x[1],[`${x[0]}, ${x[1]}`]):mk.c(`Какая это часть речи: ${x[1]} (${x[2]})?`,x[3]==="p"?(["misunderstand","rewrite"].includes(x[1])?"глагол":"прилагательное"):KN[x[3]],["существительное","прилагательное","наречие","глагол"].filter(k=>k!==(x[3]==="p"?(["misunderstand","rewrite"].includes(x[1])?"глагол":"прилагательное"):KN[x[3]])),["Смотри на хвост слова."])}];

/* словарь: слово, перевод, пример */
const V=s=>s.trim().split("\n").map(l=>l.split(" | ").map(x=>x.trim()));
const VOC={
"Семья":V(`parents | родители | My parents work a lot.
grandmother | бабушка | My grandmother bakes the best bread.
sibling | брат или сестра | Do you have any siblings?
twins | близнецы | The twins look the same.
nephew | племянник | My nephew is two.
niece | племянница | My niece draws well.
cousin | двоюродный брат, сестра | We visit our cousins in summer.
husband | муж | Her husband cooks dinner.
wife | жена | His wife is a doctor.
relative | родственник | All our relatives came.
generation | поколение | Three generations live here.
to get married | пожениться | They got married in May.`),
"Дом":V(`kitchen | кухня | We talk in the kitchen.
stairs | лестница | Don't run on the stairs.
curtain | штора | Open the curtains, please.
pillow | подушка | This pillow is too soft.
fridge | холодильник | The milk is in the fridge.
to tidy up | убираться | Tidy up your room!
to do the dishes | мыть посуду | It's your turn to do the dishes.
upstairs | наверху | My room is upstairs.
furniture | мебель | The furniture is new.
neighbour | сосед | Our neighbour has a parrot.
to share | делить | I share a room with my brother.
cosy | уютный | What a cosy flat!`),
"Школа":V(`timetable | расписание | Check the timetable.
subject | предмет | My favourite subject is biology.
break | перемена | We play during the break.
to revise | повторять материал | I must revise for the test.
to pass an exam | сдать экзамен | She passed the exam.
to fail | провалить | He failed the first time.
mark | отметка | I got a good mark.
essay | сочинение | Write an essay of 200 words.
to cheat | списывать | Never cheat in tests.
to skip classes | прогуливать | He skipped classes twice.
pupil | ученик | There are 25 pupils in my class.
knowledge | знание | Knowledge is power.`),
"Город":V(`crossroads | перекрёсток | Turn left at the crossroads.
pavement | тротуар | Stay on the pavement.
traffic jam | пробка | We were in a traffic jam for an hour.
bridge | мост | Go over the bridge.
crowded | многолюдный | The square was crowded.
town hall | ратуша | The town hall is very old.
to go straight on | идти прямо | Go straight on and turn right.
opposite | напротив | The bank is opposite the park.
corner | угол | It's round the corner.
bus stop | остановка | I'll wait at the bus stop.
sights | достопримечательности | We saw all the sights.
suburb | пригород | They live in a quiet suburb.`),
"Поездка":V(`luggage | багаж | Your luggage is too heavy.
departure | отправление | Departure is at 7.40.
arrival | прибытие | Our arrival was late.
boarding pass | посадочный талон | Show your boarding pass.
customs | таможня | We went through customs.
delay | задержка | There is a two-hour delay.
return ticket | билет туда и обратно | A return ticket, please.
single ticket | билет в одну сторону | A single ticket costs less.
to book | бронировать | We booked a room.
abroad | за границей | Have you ever been abroad?
journey | поездка | The journey took six hours.
to miss the train | опоздать на поезд | We missed the train!`),
"Природа":V(`waterfall | водопад | The waterfall is 80 metres high.
shore | берег моря | We walked along the shore.
valley | долина | A river runs through the valley.
to hike | ходить в поход | We hiked for three days.
tent | палатка | Put up the tent before dark.
view | вид | What a view!
wildlife | дикая природа | The park protects wildlife.
to explore | исследовать | Let's explore the island.
campfire | костёр | We sang by the campfire.
path | тропа | Follow the path.
weather forecast | прогноз погоды | The weather forecast was wrong.
breathtaking | захватывающий дух | The view is breathtaking.`),
"Наука":V(`research | исследование | The research took ten years.
experiment | опыт | Repeat the experiment.
evidence | доказательства | There is no evidence.
to discover | открывать | Curie discovered radium.
to invent | изобретать | Who invented the telephone?
theory | теория | The theory explains it well.
cure | лекарство | They are looking for a cure.
to measure | измерять | Measure the temperature.
gravity | сила тяжести | Gravity keeps us on Earth.
species | вид живых существ | This species is rare.
laboratory | лаборатория | She works in a laboratory.
to prove | доказать | Prove it!`),
"Техника":V(`device | устройство | This device saves energy.
screen | экран | Clean the screen.
to download | скачивать | Download the file.
password | пароль | Never share your password.
to charge | заряжать | Charge your phone.
battery | аккумулятор | The battery is low.
software | программы | The software is free.
wireless | беспроводной | Wireless headphones are handy.
to update | обновлять | Update the app.
artificial intelligence | искусственный интеллект | Artificial intelligence can make mistakes.
to rely on | полагаться на | Don't rely on one source.
data | данные | The data is safe.`),
"Экология":V(`pollution | загрязнение | Air pollution is growing.
to recycle | перерабатывать | We recycle paper.
waste | отходы | Plastic waste harms animals.
climate change | изменение климата | Climate change affects us all.
renewable energy | возобновляемая энергия | Wind is renewable energy.
endangered | под угрозой исчезновения | The bison was endangered.
to protect | защищать | Protect the forests.
flood | наводнение | The flood destroyed the bridge.
drought | засуха | The drought lasted a year.
to reduce | сокращать | Reduce, reuse, recycle.
environment | окружающая среда | It's bad for the environment.
solar panel | солнечная батарея | We have solar panels on the roof.`),
"Работа":V(`employer | работодатель | The employer pays the wages.
employee | сотрудник | The firm has 90 employees.
to apply for a job | подать заявку на работу | She applied for a job.
interview | собеседование | The interview went well.
salary | оклад | The salary is good.
experience | опыт работы | No experience needed.
skill | навык | Typing is a useful skill.
to retire | выйти на пенсию | He retired at 65.
to be fired | быть уволенным | He was fired.
part-time | неполный день | I have a part-time job.
deadline | крайний срок | The deadline is Friday.
colleague | коллега | My colleagues are friendly.`),
"Деньги":V(`to earn | зарабатывать | She earns a lot.
to save | копить | I'm saving for a bike.
to spend | тратить | Don't spend it all.
to borrow | взять в долг | Can I borrow a pen?
to lend | дать в долг | Can you lend me a pen?
to afford | позволить себе | I can't afford it.
cash | наличные | Do you pay in cash?
change | сдача | Keep the change.
discount | скидка | Is there a discount?
bill | счёт | The bill, please.
tax | налог | Taxes pay for schools.
debt | долг | He is in debt.`),
"Характер":V(`reliable | надёжный | A reliable friend never lies.
stubborn | упрямый | He's as stubborn as a mule.
curious | любопытный | Curious people learn fast.
generous | щедрый | She is generous with her time.
shy | застенчивый | I was a shy child.
polite | вежливый | Be polite to everyone.
ambitious | целеустремлённый | An ambitious plan.
lazy | ленивый | I'm too lazy to cook.
hard-working | трудолюбивый | A hard-working student.
patient | терпеливый | Teachers must be patient.
confident | уверенный в себе | Speak in a confident voice.
sociable | общительный | He is sociable and funny.`)};
ENG.VOC=VOC;ENG.PH=PH;ENG.ADJ=ADJ;ENG.WF=WF;ENG.RS=RS;ENG.GI=GI;
for(const[k,G]of Object.entries({"en.vlife":["Семья","Дом","Школа"],"en.vtrav":["Город","Поездка","Природа"],"en.vtech":["Наука","Техника","Экология"],"en.vwork":["Работа","Деньги","Характер"]})){const L=G.flatMap(g=>VOC[g]);GEN[k]=[
 ()=>{const x=of(L);return r(0,1)?mk.c(`${x[0]}:`,x[1],others(L,x,y=>y[1]),[x[2]]):pair("Соедини слово и перевод.",L.map(x=>[x[0],x[1]]),["Проговори каждую пару вслух."])},
 ()=>{const x=of(L.filter(x=>x[2].toLowerCase().includes(x[0].replace(/^to /,"")))),w=x[0].replace(/^to /,"");return mk.c(x[2].replace(new RegExp(w,"i"),"___")+` (${x[1]})`,w,others(L,x,y=>y[0].replace(/^to /,"")),[x[2]])},
 ()=>{const x=of(L);return W(`Напиши по-английски: ${x[1]}.`+(/^to /.test(x[0])?" Начни с to.":` Первая буква ${x[0][0]}.`),x[0],[x[2]])}]}
})();
