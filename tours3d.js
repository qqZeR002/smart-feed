/* Маршруты: несколько 3D-сцен подряд, у каждого шага своя фраза, которая связывает его с прошлым. */
(function(){
"use strict";
const T=[
{id:"scale",n:"От атома до Вселенной",list:[["atoms","Начнём с самого мелкого: из чего ты сделан"],["dna","Атомы складываются в нить, где записан весь ты"],["heart","Клетки по этой записи строят сердце"],["core","Теперь вниз: что под ногами у всех живущих"],["sizes","Земля велика, пока рядом нет Юпитера"],["light","До Луны свет летит чуть больше секунды"],["year","И всё это уместилось в один год. Людям достались последние минуты"]]},
{id:"tech",n:"Как это работает",list:[["gears","С зубцов начинается почти любая машина"],["engine","Тот же поворот вала, только толкает его огонь"],["quake","Дом тоже машина, и у неё есть свой ритм"],["wing","Мотор разгоняет, а поднимает крыло"],["xray","Техника, которая помещается в кармане"],["eye","Глаз тоже прибор: линза, экран и настройка резкости"],["net","И программа, которая сама научилась видеть"]]},
{id:"laws",n:"Законы на ощупь",list:[["cradle","Удар пролетает насквозь, а шары в середине стоят"],["pend","Длина нити решает, кто качается чаще"],["water","Качнулась вода, и волна ушла дальше без неё"],["string","Волна может жить и на одной струне"],["sand","Звук тоже волна, и песок её рисует"],["jam","Волна бывает даже из машин"],["flock","И из птиц, хотя ими никто не командует"],["snow","А здесь порядок строит себя сам, молекула за молекулой"]]},
{id:"sky",n:"Небо над тобой",list:[["earth","Где сейчас день, а где ночь"],["rain","Почему радуга круглая и где искать её конец"],["moon","Почему Луна худеет и полнеет"],["speed","Кажется, что ты сидишь на месте"],["orbits","Запусти планету и не дай ей упасть"],["hole","Место, откуда не возвращается даже свет"]]},
{id:"us",n:"Мы и планета",list:[["people","Где живут самые большие толпы людей"],["herd","В толпе болезнь идёт от соседа к соседу"],["life","Сколько весят все люди рядом с деревьями"],["gold","Всё золото, которое люди добыли за историю"],["erode","А саму землю всё время режет вода"],["deep","Место, где людей почти не бывало"],["weeks","И сколько времени есть у одного человека"]]},
{id:"math",n:"Математика руками",list:[["fourier","Любой рисунок это сумма кругов"],["sunf","Один угол, и вырастает подсолнух"],["mobius","Лента, у которой одна сторона"],["fill","Почему глаз ошибается с объёмом"],["tess","Куб, которому мало трёх измерений"]]}
];
const get=()=>{try{return JSON.parse(localStorage.getItem("sf.tours"))||[]}catch(e){return[]}};
const seen=t=>{const b=D3.been();return t.list.filter(q=>b.includes(q[0])).length};
D3.toursHTML=()=>{const D=get();return`<h2>Маршруты в 3D</h2><div class="trs">${T.map(t=>{const n=seen(t),done=D.includes(t.id),L=t.list;return`<button class="tr" data-tour="${t.id}"><span class="tr-p">${[0,1,2].map(i=>`<i style="background-image:url(img/d3/${L[i][0]}.webp)"></i>`).join("")}</span><b>${t.n}</b><small>${done?"Пройден":n?`Открыто ${n} из ${L.length}`:`${L.length} ${L.length<5?"остановки":"остановок"}`}</small></button>`}).join("")}</div>`};
function start(id,at){const t=T.find(x=>x.id===id);if(!t)return;
  t.end=()=>{const D=get();if(!D.includes(id)){D.push(id);try{localStorage.setItem("sf.tours",JSON.stringify(D))}catch(e){}}PLAY.FX.win();
    const kn=D3.known?.()||{},ask=t.list.map(q=>q[0]).filter(s=>kn[s]!==1),n=document.createElement("div");n.className="rul";
    const h=document.createElement("h2");h.textContent=`${t.n}: пройдено`;const p=document.createElement("p");p.textContent=ask.length?`Проверь, что осталось в голове. Вопросов без верного ответа: ${ask.length}.`:"На все вопросы маршрута ты уже ответил верно.";n.append(h,p);
    const css=document.querySelector(".d3ov").getAttribute("style"),B=(txt,fn,c="q-next")=>{const b=document.createElement("button");b.className=c;b.textContent=txt;b.onclick=fn;n.append(b)};let close;
    if(ask.length)B("Ответить на вопросы",()=>{close();quiz(ask)});
    const nx=T.find(x=>!D.includes(x.id));if(nx)B(`Дальше: ${nx.n}`,()=>{close();start(nx.id)},ask.length?"q-next ghost":"q-next");B("Закрыть",()=>{close();D3.shut()},"q-next ghost");close=PLAY.sheet(document.body,n,css)};
  D3.tour(t,at||0)}
/* вопросы маршрута одним листом, у каждого маленькая картинка своей сцены */
const quiz=L=>{const n=document.createElement("div");n.className="rul d3-why";const h=document.createElement("h2");h.textContent="Что осталось в голове";n.append(h);for(const id of L){const q=D3.quiz(id);if(!q)continue;const s=q.querySelector("small");s.textContent=D3.by(id).title;n.append(q)}PLAY.sheet(document.body,n,document.querySelector(".d3ov").getAttribute("style"))};
const refresh=()=>{const e=document.querySelector(".trs");if(e){const d=document.createElement("div");d.innerHTML=D3.toursHTML();e.replaceWith(d.querySelector(".trs"))}const b=D3.been(),k=D3.known();document.querySelectorAll(".d3b").forEach(x=>{const i=x.dataset.d3full;x.classList.toggle("was",b.includes(i));x.classList.toggle("got",k[i]===1)})};
document.addEventListener("click",e=>{const b=e.target.closest("[data-tour]");if(b)start(b.dataset.tour);});addEventListener("d3shut",refresh);
D3.tours=T;
})();
