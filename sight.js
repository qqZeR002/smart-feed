(function(){
"use strict";
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const D=[.367322,.860646,-.227968,.280085,.672501,.047413,-.01182,.04294,.968881],P=[.152286,1.052583,-.204868,.114503,.786281,.099216,-.003882,-.048116,1.051998],Z=[1.255528,-.076749,-.178779,-.078411,.930809,.147602,.004733,.691367,.3039];
const pct=a=>v=>a[Math.min(a.length-1,Math.floor(v*a.length))],sharp=c=>15.2/c;
const CVD="Цвета пересчитаны по модели Мачадо, Оливейры и Фернандеса (2009). Она описывает, как меняется сигнал колбочек. Ползунок меняет силу нарушения.";
const FIELD="Размер пятен задан в градусах поля зрения. Веди пальцем: так двигается взгляд, и пятно едет вместе с ним.";
const V=[
{id:"dog",g:"a",n:"Собака",of:"собаки",k:1,m:D,s:sharp(8),
 cam:"Найди рядом что-то красное и что-то зелёное: собака их почти не отличит",
 t:"Красный мяч на зелёной траве почти сливается с ней. Синий и жёлтый видны хорошо",
 more:"У собаки два типа колбочек, у большинства людей три. Красный, оранжевый и зелёный для неё похожи, а синий и жёлтый различаются. Мелкие детали она видит примерно вчетверо хуже человека, зато лучше замечает движение.",
 how:"Цвет посчитан как у человека без зелёных колбочек: пики собачьих колбочек, 429 и 555 нм, близки к этому случаю. Резкость соответствует 20/75."},
{id:"bee",g:"a",n:"Пчела",of:"пчелы",k:2,
 cam:"Наведи на красное, оно почти почернеет. А ультрафиолет камера не ловит",
 t:"Для неё на лепестках нарисована мишень: ультрафиолет показывает, где нектар",
 more:"Пчела видит ультрафиолет, синий и зелёный, а красный для неё почти чёрный. Каждый глаз собран из 5-6 тысяч маленьких глазков, поэтому картинка очень грубая.",
 how:"Одна ячейка здесь занимает полтора градуса. Самой сетки пчела не видит. Цвета условные, ведь для ультрафиолета у нас нет цвета. В 3D-комнате он есть, а камера телефона его не ловит, поэтому узоры на настоящих цветах не появятся."},
{id:"cat",g:"a",n:"Кошка",of:"кошки",k:3,m:D,s:sharp(4),night:1,
 cam:"Выключи свет: в темноте кошка разглядит то, что для тебя уже пропало",
 t:"Ночью кошке хватает примерно в шесть раз меньше света, чем тебе",
 more:"За сетчаткой у кошки есть отражающий слой, он возвращает свет обратно, поэтому глаза и светятся в темноте. Цена за ночное зрение: днём она видит заметно менее чётко, чем человек, и слабее различает цвета.",
 how:"Тёмная картинка осветляется не больше чем в шесть раз. Чтобы заметить разницу, выключи свет в комнате. Камера сама подсвечивает темноту, поэтому в жизни разница больше."},
{id:"eagle",g:"a",n:"Орёл",of:"орла",k:4,gaze:1,
 cam:"Веди пальцем. Издалека орёл видит то, к чему тебе пришлось бы подойти",
 t:"Мышь на другом конце комнаты видна ему так, будто она вдвое ближе",
 more:"Клинохвостый орёл различает около 140 полосок на один градус, человек около 60. Поэтому деталь, которую ты видишь с одного метра, орёл заметит с двух с лишним.",
 how:"Экран не может стать чётче, чем он есть, поэтому середина взгляда увеличена в 2,3 раза. Настоящий орёл видит всё сразу, без лупы. Веди пальцем, чтобы перевести взгляд."},
{id:"mouse",g:"a",n:"Мышь",of:"мыши",k:5,s:sharp(.5),
 t:"Мир мыши это огромные размытые пятна. Она больше доверяет усам и носу",
 more:"Мышь различает около половины полоски на градус, это примерно в сто раз хуже человека. Её колбочки ловят зелёный и ультрафиолет, а красного света она почти не замечает.",
 how:"Размытие посчитано для экрана на расстоянии вытянутой руки. Ультрафиолет есть только в 3D-комнате, камера его не ловит."},
{id:"octo",g:"a",n:"Осьминог",of:"осьминога",k:6,
 t:"Он меняет цвет под окружение, хотя сам цветов, похоже, не различает",
 more:"У осьминога один тип светочувствительных клеток, поэтому сравнивать цвета ему нечем. Зато он видит поляризацию света, которую мы не замечаем. Как он при этом подбирает цвет кожи, до конца не ясно.",
 how:"Цвет убран, яркость смещена к синему и зелёному. Поляризацию камера не записывает, поэтому показать её нельзя."},
{id:"baby",g:"p",n:"Младенец",of:"младенца",k:7,s:sharp(1),
 t:"В первые недели человек видит пятна света и крупные контуры",
 more:"Новорождённый различает примерно одну полоску на градус, взрослый намного больше. Контраст тоже нужен сильный, а цвета едва заметны. Резкость растёт примерно на одну полоску в месяц.",
 how:"Размытие соответствует резкости 20/600, контраст и насыщенность снижены на глаз."},
{id:"deut",g:"p",n:"Не видит зелёный",of:"дейтеранопа",k:1,m:D,sl:[1,pct(["Немного","Заметно","Сильно","Полностью"])],
 cam:"Наведи на фрукты, одежду или светофор: красный и зелёный сойдутся",
 t:"Красные и зелёные яблоки становятся почти одного цвета",
 more:"Такое зрение называют дейтеранопией: не работают колбочки для зелёного. Вместе со слабыми формами красно-зелёные нарушения есть примерно у 8% мужчин и 0,4% женщин европейского происхождения.",how:CVD},
{id:"prot",g:"p",n:"Не видит красный",of:"протанопа",k:1,m:P,sl:[1,pct(["Немного","Заметно","Сильно","Полностью"])],
 cam:"Наведи на что-то красное: оно не только сменит цвет, но и потемнеет",
 t:"Красный темнеет: стоп-сигнал для такого человека тусклее, чем для тебя",
 more:"При протанопии не работают колбочки для красного. Красный не только путается с зелёным, он ещё и выглядит темнее. Полная форма бывает примерно у одного мужчины из ста.",how:CVD},
{id:"trit",g:"p",n:"Не видит синий",of:"тританопа",k:1,m:Z,sl:[1,pct(["Немного","Заметно","Сильно","Полностью"])],
 cam:"Наведи на что-то жёлтое и синее: жёлтый порозовеет, синий позеленеет",
 t:"Синий уходит в зелёный, а жёлтый становится розоватым",
 more:"При тританопии не работают колбочки для синего. Это редкость: меньше одного человека на десять тысяч. У мужчин и женщин встречается одинаково часто.",how:CVD+" Для синего это грубое приближение, так пишут и сами авторы."},
{id:"mono",g:"p",n:"Без цвета",of:"человека с ахроматопсией",k:8,s:sharp(3),
 t:"Обычный день слепит, а мир похож на чёрно-белое кино",
 more:"При ахроматопсии не работают все три вида колбочек, остаются палочки, а они сделаны для сумерек. Поэтому нет цвета, мало деталей, а дневной свет причиняет неудобство. Встречается примерно у одного человека из 30 тысяч.",
 how:"Резкость соответствует 20/200, яркость посчитана по чувствительности палочек, засветка подобрана на глаз."},
{id:"myop",g:"p",n:"Близорукость",of:"близорукого без очков",k:9,eve:1,sl:[.5,v=>`−${(1+v*7).toLocaleString("ru-RU",{maximumFractionDigits:1})} дптр`],
 cam:"Наведи на огни вдали: каждый превратится в светлый круг",
 t:"Без очков каждая лампочка вдали превращается в светлый круг",
 more:"При близорукости глаз собирает лучи чуть раньше сетчатки, и точка вдали становится кружком. Вблизи такой человек видит хорошо, поэтому и подносит телефон к лицу.",
 how:"Размер кружка посчитан по формуле: диоптрии умножить на ширину зрачка, взято 4 мм. Камера не знает расстояний, поэтому близкие вещи тоже размыты, хотя в жизни они были бы чёткими."},
{id:"asti",g:"p",n:"Астигматизм",of:"человека с астигматизмом",k:10,eve:1,sl:[.45,v=>`${(.5+v*4.5).toLocaleString("ru-RU",{maximumFractionDigits:1})} дптр`],
 cam:"Наведи на лампу или вывеску: огни и буквы вытянутся в одну сторону",
 t:"Огни вытягиваются в полоски, а буквы двоятся в одну сторону",
 more:"Роговица изогнута неравномерно, больше похожа на мяч для регби, чем на футбольный. Поэтому лучи в одном направлении сходятся в точку, а в другом нет, и всё размывается вдоль одной линии.",
 how:"Размытие считается так же, как при близорукости, только вдоль одной оси. У каждого человека наклон свой, здесь взят один."},
{id:"cata",g:"p",n:"Катаракта",of:"человека с катарактой",k:11,sl:[.6,pct(["Начало","Заметная","Сильная","Очень сильная"])],
 cam:"Наведи на окно или лампу: свет расплывётся, а цвета пожелтеют",
 t:"Будто смотришь через мутное жёлтое стекло, а свет окна расплывается",
 more:"Катаракта это помутнение хрусталика. Цвета блёкнут и желтеют, вокруг ламп появляются ореолы, в темноте видно хуже. Чаще всего она приходит с возрастом. Мутный хрусталик заменяют искусственным, и зрение обычно возвращается.",
 how:"Показаны признаки, которые перечисляет Национальный институт глаза США: муть, блёклые цвета, ореолы. Сила подобрана на глаз."},
{id:"glau",g:"p",n:"Глаукома",of:"человека с глаукомой",k:12,gaze:1,sl:[.55,pct(["Ранняя","Средняя","Поздняя","Очень поздняя"])],
 cam:"Чёрной трубы нет, куски картинки просто пропадают. Веди пальцем, это взгляд",
 t:"Чёрной трубы нет: куски картинки просто расплываются и пропадают",
 more:"В исследовании 2013 года 50 пациентам показали картинки, и никто не выбрал чёрный туннель. Чаще всего выбирали размытые пятна. Каждый четвёртый вообще ничего не замечал, хотя поле зрения уже пострадало. Поэтому глаукому ищут на осмотре, а не ждут симптомов.",how:FIELD+" Форма пятен у каждого своя, здесь одна из возможных."},
{id:"macu",g:"p",n:"Пятно в центре",of:"человека с макулодистрофией",k:13,gaze:1,sl:[.5,pct(["Ранняя","Средняя","Поздняя","Очень поздняя"])],
 cam:"Попробуй прочитать надпись. Веди пальцем, пятно всегда там, куда смотришь",
 t:"Пропадает именно то, на что смотришь: лицо, буква, стрелка часов",
 more:"При возрастной макулярной дегенерации страдает центр сетчатки, самое чёткое место глаза. Прямые линии могут стать волнистыми, а по краям всё видно как раньше.",how:FIELD},
{id:"diab",g:"p",n:"Диабет",of:"человека с диабетической ретинопатией",k:14,gaze:1,sl:[.55,pct(["Начало","Заметная","Сильная","Очень сильная"])],
 t:"Тёмные пятна плавают перед глазами и отстают от взгляда",
 more:"При диабете могут повредиться сосуды сетчатки, и кровь попадает внутрь глаза. Человек видит пятна, нити и размытые участки. В начале признаков обычно нет, поэтому при диабете глаза проверяют регулярно.",how:FIELD+" Рисунок пятен придуман программой."},
{id:"rp",g:"p",n:"Узкий туннель",of:"человека с пигментным ретинитом",k:15,gaze:1,sl:[.65,v=>`Поле около ${Math.round(56-v*46)}°`],
 cam:"Веди пальцем и попробуй найти в комнате дверь через это окно",
 t:"Остаётся маленькое окно. Чтобы увидеть комнату, её приходится обводить взглядом",
 more:"При пигментном ретините сначала слабеет ночное зрение, потом сужаются края. Это наследственная болезнь, она бывает примерно у одного человека на несколько тысяч.",how:FIELD+" По краям на самом деле не чернота, там просто ничего нет. Показать «ничего» на экране нельзя."},
{id:"hemi",g:"p",n:"Половина мира",of:"человека после инсульта",k:16,gaze:1,
 t:"Правой половины нет у обоих глаз, и многие сами этого не замечают",
 more:"Глаза здоровы, повреждён участок мозга, который собирает картинку. В одном небольшом исследовании после инсульта о потере половины поля зрения не знали 7 человек из 16. Кто-то не доедает половину тарелки и не понимает почему.",how:FIELD+" Мозг не рисует на месте потери серый цвет, это условность экрана."},
{id:"migr",g:"p",n:"Аура мигрени",of:"человека с аурой мигрени",k:17,gaze:1,
 t:"Из точки вырастает мерцающий зигзаг и медленно уползает к краю",
 more:"Перед приступом мигрени у части людей по зрительной коре проходит волна, и человек видит зубчатую дугу. Обычно это длится от 5 до 60 минут. Глаза при этом ни при чём: зигзаг виден и с закрытыми.",
 how:"Здесь дуга вырастает за 20 секунд, в жизни в десятки раз медленнее. Мерцание сделано слабым и редким."}
];
const by=id=>V.find(v=>v.id===id);

const HEAD=`precision highp float;varying vec2 U;`,VS="varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}";
const VSF=`varying vec2 U;varying float av;uniform sampler2D c3;void main(){U=uv;float a=0.;for(int i=0;i<5;i++)for(int j=0;j<5;j++)a+=dot(texture2D(c3,vec2(float(i)*.2+.1,float(j)*.2+.1)).rgb,vec3(.2126,.7152,.0722));av=a/25.;gl_Position=vec4(position.xy,0.,1.);}`;
const SEE=`uniform sampler2D t,c1,c2,c3;uniform vec2 r,gz;uniform float q,deg,k,s,sg,tm,split,lid,calm,film;uniform mat3 m;varying float av;
const float GA=2.399963;
float h1(vec2 v){vec3 p=fract(vec3(v.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 v){return ns(v)*.55+ns(v*2.1+7.)*.3+ns(v*4.3+3.)*.15;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec4 pickc(vec2 u,float e){u=clamp(u,.001,.999);if(e<3.)return texture2D(t,u);if(e<9.)return mix(texture2D(t,u),texture2D(c1,u),(e-3.)/6.);if(e<34.)return texture2D(c1,u);if(e<60.)return mix(texture2D(c1,u),texture2D(c2,u),(e-34.)/26.);return texture2D(c2,u);}
vec4 soft(vec2 u,float css){float d=css*q;if(d<.45)return texture2D(t,u);vec4 a=vec4(0.);float w=0.;for(int i=0;i<30;i++){float f=(float(i)+.5)/30.,R=sqrt(f)*2.1,an=float(i)*GA,g=exp(-R*R*.5);a+=min(pickc(u+vec2(cos(an),sin(an))*R*d/r,d*1.15),vec4(2.2))*g;w+=g;}return a/w;}
vec3 spot(vec2 u,vec2 ax,float A,float B){float d=max(A,B)*q;vec3 a=vec3(0.);float w=0.;for(int i=0;i<56;i++){float f=(float(i)+.5)/56.,R=sqrt(f),an=float(i)*GA;vec2 o=vec2(cos(an)*A,sin(an)*B)*R*q;o=vec2(o.x*ax.x-o.y*ax.y,o.x*ax.y+o.y*ax.x);vec3 c=pickc(u+o/r,d*.24).rgb;float g=1.+smoothstep(.7,1.4,lum(c))*2.;a+=c*g;w+=g;}return a/w;}
vec3 bee(vec4 c){float L=c.g*.86+c.r*.1,M=c.b,W=c.a;return L*vec3(.62,.78,.08)+M*vec3(.02,.3,.88)+W*vec3(.82,.1,.86);}
vec4 hexc(vec2 p){vec2 z=vec2(1.,1.7320508),a=mod(p,z)-z*.5,b=mod(p-z*.5,z)-z*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;return vec4(g,p-g);}
vec3 see(vec2 u){vec2 px=(u-gz)*r/q,d=px/deg;float e=length(d);vec3 c;
 if(k<.5)return texture2D(t,u).rgb;
 if(k<1.5){c=soft(u,sg).rgb;return max(mix(c,m*c,s),0.);}
 if(k<2.5){float z=1.5*deg*q;vec4 x=hexc(u*r/z);vec2 o=x.zw*z/r;vec4 a=texture2D(c1,o)*.4;for(int i=0;i<6;i++){float an=float(i)*1.0471976;a+=texture2D(c1,o+vec2(cos(an),sin(an))*z*.3/r)*.1;}float ed=max(abs(x.x),dot(abs(x.xy),vec2(.5,.8660254)));return bee(a)*mix(1.06,.62,smoothstep(.36,.5,ed));}
 if(k<3.5){c=soft(u,sg).rgb;float g=clamp(.3/max(av,.004),1.,6.);c=max(m*c,0.);c=mix(vec3(lum(c)),c,.62)*g;return mix(c,c/(1.+max(lum(c)-.8,0.)),step(1.2,g));}
 if(k<4.5){float R=min(r.x,r.y)/q*.31,b=smoothstep(R,R*.9,length(px));vec2 v=mix(u,gz+(u-gz)/2.33,b);c=texture2D(t,v).rgb;vec2 o=1.3/r;vec3 n=(texture2D(t,v+vec2(o.x,0.)).rgb+texture2D(t,v-vec2(o.x,0.)).rgb+texture2D(t,v+vec2(0.,o.y)).rgb+texture2D(t,v-vec2(0.,o.y)).rgb)*.25;c=max(c+(c-n)*.8*b,0.);c=max(mix(vec3(lum(c)),c,1.18),0.);float ring=smoothstep(R*.965,R*.985,length(px))*smoothstep(R*1.02,R*1.0,length(px));c*=1.-.28*smoothstep(R*1.35,R,length(px))*(1.-b);return mix(c,vec3(1.),ring*.55);}
 if(k<5.5){vec4 a=soft(u,sg);float g=a.g*.78+a.b*.18+a.r*.03;return g*vec3(.86,1.,.84)+a.a*vec3(.5,.22,.85)*.8;}
 if(k<6.5){return vec3(dot(texture2D(t,u).rgb,vec3(.05,.55,.4)));}
 if(k<7.5){c=soft(u,sg).rgb;c=mix(vec3(lum(c)),c,.5);return mix(vec3(lum(texture2D(c3,vec2(.5)).rgb)),c,.8);}
 if(k<8.5){float g=dot(soft(u,sg).rgb,vec3(.03,.62,.35)),b=dot(texture2D(c2,u).rgb,vec3(.03,.62,.35)),w=dot(texture2D(c3,u).rgb,vec3(.03,.62,.35));float e2=clamp(.36/max(av,.02),1.,2.);return vec3((g*.95+b*.22+w*.2)*e2);}
 if(k<9.5){float R=(1.+s*7.)*.1146*deg;return spot(u,vec2(1.,0.),R,R);}
 if(k<10.5){float R=(.5+s*4.5)*.1146*deg;return spot(u,vec2(.829,.559),R*1.5,max(.35,R*.1));}
 if(k<11.5){c=soft(u,.8+s*4.6).rgb;vec3 w2=texture2D(c2,u).rgb,w3=texture2D(c3,u).rgb;c=mix(c,w3,.12+.42*s);c+=max(w2-.55,0.)*s*.8+max(w3-.4,0.)*s*.6;c=mix(vec3(lum(c)),c,1.-.35*s);return c*mix(vec3(1.),vec3(1.,.84,.5),s);}
 vec3 w2=texture2D(c2,u).rgb,w3=texture2D(c3,u).rgb;
 if(k<12.5){float n=fb(d*vec2(.13,.17)+vec2(4.2,1.7)),b=smoothstep(4.,17.,e)*.62+smoothstep(0.,6.,d.y)*.12;float x=smoothstep(0.,.17,n+b-mix(1.16,.52,s));vec3 f=mix(w2,w3,.6);f=mix(vec3(lum(f)),f,.75);return mix(texture2D(t,u).rgb,f,x);}
 if(k<13.5){float R=3.5+10.*s,f=exp(-e*e/(R*R*1.6));vec2 w=vec2(ns(d*.32+3.)-.5,ns(d*.32+19.)-.5)*f*(1.5+3.*s)*deg*q/r*2.;c=texture2D(t,u+w).rgb;float x=smoothstep(R,R*.35,e+(ns(d*.5)-.5)*R*.35);vec3 g=mix(vec3(lum(w3)),w3,.3)*.34;return mix(mix(c,texture2D(c1,u+w).rgb,smoothstep(R*1.3,R*.8,e)),g,x*(.7+.28*s));}
 if(k<14.5){float a=calm>.5?0.:tm;vec2 fl=d+vec2(sin(a*.31)*1.4,sin(a*.23+1.)*1.8);float bl=smoothstep(.70-.13*s,.86-.13*s,fb(fl*.2+11.)),pt=smoothstep(.62-.12*s,.8-.12*s,fb(d*.09+5.));vec2 z=fl*.16;z+=vec2(ns(fl*.22+2.),ns(fl*.22+8.))*1.6;float th=smoothstep(.035,.0,abs(ns(z)-.5))*smoothstep(.5,.66,ns(fl*.08+1.));c=mix(texture2D(t,u).rgb,w2,pt*.92);return c*(1.-th*.55*s)*mix(vec3(1.),vec3(.1,.045,.035),bl*.94);}
 if(k<15.5){float R=mix(28.,5.,s),x=smoothstep(R*.86,R*1.22,e+(ns(d*.25)-.5)*R*.16);c=texture2D(t,u).rgb;float l=lum(c);c*=mix(1.,l/(l+.05),.55+.4*s);return mix(c,w3*.035+vec3(.004,.004,.005),x);}
 if(k<16.5){float x=smoothstep(-.4,1.1,d.x+(ns(vec2(d.y*.2,1.))-.5)*1.2);vec3 f=mix(vec3(lum(w3)),w3,.25)*.42;return mix(texture2D(t,u).rgb,f,x);}
 float ph=fract(tm/20.),R=mix(.8,25.,pow(ph,1.25));vec2 o=d-vec2(-1.2,.6);float rho=length(o),an=atan(o.y,o.x),fa=smoothstep(0.,.05,ph)*smoothstep(1.,.88,ph);
 float win=smoothstep(.5,1.1,abs(an));
 float N=15.,x=an*N/3.14159265,tri=abs(fract(x)*2.-1.),wd=.55+R*.085,z=rho-R-(tri-.5)*wd*1.1,hole=smoothstep(R,R-wd*2.2,rho)*smoothstep(R-wd*7.-3.,R-wd*3.,rho)*win*fa;
 c=mix(texture2D(t,u).rgb,mix(w2,w3,.5),hole*.95);
 for(int i=0;i<3;i++){float y=abs(z+float(i)*wd*.8),l=smoothstep(wd*.3,wd*.14,y)*win*fa,sh=calm>.5?.5:.5+.5*sin(tm*8.+floor(x)*2.1+float(i)*1.7);vec3 cc=mix(vec3(.03),vec3(1.05),sh);cc=mix(cc,.5+.5*cos(6.2831*(fract(x*.23+float(i)*.21)+vec3(0.,.33,.67))),.38);c=mix(c,cc,l*(.8-.2*float(i)));}
 return c;}
void main(){vec2 u=U;float sx=U.x-split;vec3 c=sx<0.?texture2D(t,u).rgb:see(u);
 if(split>.002&&split<.998){float w=abs(sx)*r.x/q;c=mix(c,vec3(1.3),smoothstep(1.4,.5,w));c*=1.-.25*smoothstep(12.,0.,w)*step(1.4,w);}
 if(film>.5){vec2 v=U-.5;c*=1.-dot(v,v)*.5;}
 if(lid>.001){float x=U.x*2.-1.,H=(1.-lid)*1.15,y=U.y*2.-1.,E=H*(1.-x*x*.3*lid)-abs(y+.05*lid);c=mix(vec3(.012,.006,.006),c,smoothstep(-.02,.1*lid+.01,E));}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/200.;}`;
const LOAD=`uniform sampler2D t;uniform vec4 f;void main(){vec2 u=(U-.5)*f.xy+.5;if(f.z>.5)u.x=1.-u.x;vec3 c=texture2D(t,u).rgb;c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*(1.+1.6*smoothstep(.86,1.,l)),0.);}`;
const BLUR=`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,U)*.227;c+=(texture2D(t,U+d*1.385)+texture2D(t,U-d*1.385))*.316;c+=(texture2D(t,U+d*3.231)+texture2D(t,U-d*3.231))*.0703;gl_FragColor=min(c,vec4(8.));}`;
const COPY=`uniform sampler2D t;uniform vec2 d;void main(){gl_FragColor=min((texture2D(t,U+d)+texture2D(t,U-d)+texture2D(t,U+vec2(d.x,-d.y))+texture2D(t,U+vec2(-d.x,d.y)))*.25,vec4(8.));}`;

function kit(T,ms){
  const val=x=>({value:x}),rt=(n)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:n||0,depthBuffer:!!n}),mk=(u,f,vs)=>new T.ShaderMaterial({uniforms:u,vertexShader:vs||VS,fragmentShader:f,depthTest:false,depthWrite:false,blending:T.NoBlending});
  const s=new T.Scene(),c=new T.PerspectiveCamera(),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;s.add(quad);
  const src=rt(ms),B=[4,16,64].map(k=>({k,a:rt(),b:rt()})),load=mk({t:val(null),f:val(null)},HEAD+LOAD),blur=mk({t:val(null),d:val(new T.Vector2())},HEAD+BLUR),copy=mk({t:val(null),d:val(new T.Vector2())},HEAD+COPY);
  const fv=[1,1,0,0];load.uniforms.f.value=fv;
  const u={t:val(src.texture),c1:val(B[0].a.texture),c2:val(B[1].a.texture),c3:val(B[2].a.texture),r:val(new T.Vector2(1,1)),gz:val(new T.Vector2(.5,.55)),q:val(1),deg:val(9.75),k:val(0),s:val(1),sg:val(0),tm:val(0),split:val(0),lid:val(0),calm:val(calm?1:0),film:val(0),m:val([1,0,0,0,1,0,0,0,1])};
  const see=mk(u,HEAD+SEE,VSF);let w=0,h=0;
  const pass=(R,m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(s,c)};
  return{u,see,src,
    size(W,H,css){if(W!==w||H!==h){w=W;h=H;src.setSize(W,H);for(const x of B){const a=Math.max(2,Math.round(W/x.k)),b=Math.max(2,Math.round(H/x.k));x.a.setSize(a,b);x.b.setSize(a,b)}u.r.value.set(W,H)}u.q.value=W/css;u.deg.value=Math.max(9.75,Math.min(css,H/W*css)/40)},
    use(v,x=1){u.k.value=v.k;u.s.value=x;u.sg.value=v.s||0;const m=v.m||[1,0,0,0,1,0,0,0,1];u.m.value=[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]},
    load(R,tex,tw,th,mir){const a=w/h,b=tw/th;fv[0]=a<b?a/b:1;fv[1]=a<b?1:b/a;fv[2]=mir?1:0;load.uniforms.t.value=tex;pass(R,load,src)},
    blur(R){let from=src.texture,fw=w,fh=h;for(const x of B){copy.uniforms.t.value=from;copy.uniforms.d.value.set(1/fw,1/fh);pass(R,copy,x.a);for(let i=0;i<(x.k===4?1:2);i++){blur.uniforms.t.value=x.a.texture;blur.uniforms.d.value.set(1/x.a.width,0);pass(R,blur,x.b);blur.uniforms.t.value=x.b.texture;blur.uniforms.d.value.set(0,1/x.a.height);pass(R,blur,x.a)}from=x.a.texture;fw=x.a.width;fh=x.a.height}},
    show(R){pass(R,see,null)},
    free(){src.dispose();B.forEach(x=>{x.a.dispose();x.b.dispose()});[load,blur,copy,see].forEach(x=>x.dispose());quad.geometry.dispose()}}}
window.SIGHT={V,by,kit,calm};
})();
