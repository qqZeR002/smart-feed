/* Обложки и «миры» игр. У каждой игры свой оттенок и тональность, обложка нарисована из её же настоящих элементов
   и лежит под углом, как предмет на столе. Всё рисуется кодом, картинок со стороны нет. */
(()=>{
"use strict";
/* тон (0 глубокий, 1 светлый, 2 насыщенный), оттенок, оттенок акцента */
const W={second:[2,38,85],hue:[1,320,200],eyeb:[2,200,70],calm:[2,185,95],kaleido:[0,295,60],blocks:[0,268,75],planets:[0,285,60],queens:[1,60,25],zip:[0,18,50],tango:[1,85,265],arrows:[0,190,150],patches:[1,140,30],sudoku:[1,250,262],cross:[1,80,28],scan:[1,165,30],five:[0,160,90],links:[1,305,300],mahjong:[2,165,85],assoc:[0,20,60],chess:[0,55,75],mate:[0,250,85],checkers:[2,30,85],
 sea:[0,238,60],four:[2,262,85],reversi:[2,158,100],mines:[0,215,40],nono:[1,25,20],water:[0,300,200],fill:[1,115,145],diff:[0,265,60],cipher:[0,230,85],match:[0,45,65],detect:[0,350,40],code:[0,130,85],pipes:[1,220,245],stroke:[1,340,20],futo:[1,190,220],fifteen:[2,48,95],"2048":[1,55,35],
 snake:[0,145,130],memory:[1,285,330],simon:[0,315,190],stroop:[0,10,90],react:[0,130,150],lights:[0,280,90],schulte:[1,205,250],anagram:[1,40,45],change:[0,330,180]};
const V2={price:[0,155,90],google:[1,255,25],people:[0,335,70],films:[0,20,75],height:[1,215,45],peaks:[0,250,60],mass:[1,70,40],speed:[0,205,30],kcal:[1,20,140],popul:[0,275,150],born:[1,300,50],flags:[1,235,25],flagpick:[0,220,85],shape:[0,190,65],caps:[1,45,30],neigh:[0,150,85],area:[1,150,60],emoji:[1,345,60],tf:[0,265,85],fact:[1,95,285],hist:[0,45,75],sci:[0,240,190],riddle:[1,310,60],math:[1,200,30],year:[0,60,70],chrono:[0,300,85],odd:[1,175,25],eng:[0,225,25]};
/* игра вдвоём берёт цвета и обложку у обычной */
const base=id=>id.replace(/^duo-/,"");
const world=id=>{id=base(id);const gt=window.PLAY?.get(id)?.topic,k=gt&&(window.KNOW||[]).find(t=>t.k===gt);const w=W[id]||(k&&[ART.hash(id)%2,k.h,(k.h+150)%360])||(V2[id]||[ART.hash(id)%2,(ART.hash(id)*71)%360,(ART.hash(id)*71+140)%360]);return{t:w[0],h:w[1],p:ART.palette(w[1],[0,1,3][w[0]],w[2])}};
const pal=id=>{const w=world(id);return ART.css(w.p)+`;--ap:${w.p[1]}`+(w.t===1?";--cell:color-mix(in srgb,#fff 78%,var(--g))":"")};
const N="#14181c",r=(x,y,w,h,f,q=6,o="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${o}/>`,c=(x,y,q,f,o="")=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o}/>`,t=(x,y,s,v,f="var(--ct)",w=600)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" font-weight="${w}" text-anchor="middle">${v}</text>`,p=(d,f="none",o="")=>`<path d="${d}" fill="${f}" ${o}/>`;
const A="var(--a)",C="var(--cell)",K="var(--ct)",S="var(--s)";
/* сетка n×n внутри 200×200 */
const g=(n,f,gap=4,pad=8)=>{const s=(200-pad*2-gap*(n-1))/n;let o="";for(let y=0;y<n;y++)for(let x=0;x<n;x++)o+=f(x,y,pad+x*(s+gap),pad+y*(s+gap),s,y*n+x);return o};
const map=(rows,f,gap,pad)=>g(rows.length,(x,y,a,b,s)=>f(rows[y][x],a,b,s,x,y),gap,pad);
const line=(d,w,col=A,o="")=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const mj=f=>PLAY.test.face(f).replace("<svg",'<svg width="40" height="54"');
const D={
 second:()=>c(100,100,84,C)+Array.from({length:12},(_,i)=>`<g transform="rotate(${i*30} 100 100)">${r(97,24,6,i%3?10:20,K,3)}</g>`).join("")+line("M100 100V44",9,A)+c(100,100,9,A),
 hue:()=>g(3,(x,y,a,b,s,i)=>r(a,b,s,s,ART.hex(.74,.15,i*40),14),6,6),
 eyeb:()=>r(4,4,192,192,C,26)+line("M30 160H170",7,K,'opacity=".35"')+line("M30 160L128 62",7,A)+`<path d="M78 160a48 48 0 0 0-14-34" fill="none" stroke="${K}" stroke-width="5"/>`,
 calm:()=>[92,70,48,26].map((q,i)=>c(100,100,q,i===3?A:C,i===3?"":`opacity="${.35+i*.25}"`)).join(""),
 kaleido:()=>Array.from({length:10},(_,i)=>`<g transform="rotate(${i*36} 100 100)">${line("M100 86Q122 60 100 12",11,ART.hex(.75,.15,i*36))}${c(112,44,7,A)}</g>`).join(""),
 sudoku:()=>map(["53..7.","6..195",".98..6","8..6.3","4.8.31","7..2.8"],(v,x,y,s,i,j)=>r(x,y,s,s,i===3&&j===2?A:(i/3^0)+(j/2^0)&1?"color-mix(in srgb,var(--ct) 7%,var(--cell))":C,5)+(v!=="."?t(x+s/2,y+s*.73,19,v):""),2,4),
 cross:()=>map(["......","КОСМОС",".Р..К.",".БОР..",".И..Н.",".ТЕЛО."],(v,x,y,s,i,j)=>v==="."?"":r(x,y,s,s,j===1?A:C,4)+t(x+s/2,y+s*.73,19,v,j===1?N:K),3,2),
 scan:()=>map(["?ЛИСА","МОРЕ.","О?НОС","СЫР?Т","Т.АРК"],(v,x,y,s)=>v==="?"?r(x,y,s,s,A,5)+line(`M${x+9} ${y+12}h${s-18}M${x+9} ${y+19}h${s-24}`,3,N)+p(`M${x+s-6} ${y+s-14}l-7-5v10z`,N):v==="."?r(x,y,s,s,"color-mix(in srgb,var(--ct) 12%,transparent)",5):r(x,y,s,s,C,5)+t(x+s/2,y+s*.7,22,v),3,4),
 five:()=>map(["СЛОВО","ПОЛЕТ","КНИГА","     ","     "],(v,x,y,s,i,j)=>r(x,y,s,s,["01000","00200","22222"][j]?.[i]==="2"?"#3aa76d":["01000","00200"][j]?.[i]==="1"?"#e0b13c":j<2?"color-mix(in srgb,var(--ct) 22%,var(--g))":C,6)+t(x+s/2,y+s*.71,21,v,"#fff"),5,4),
 links:()=>g(4,(x,y,a,b,s)=>r(a,b,s,s*.92,[["#e8c35a","#e8c35a","#e8c35a","#e8c35a"],[C,A,C,C],[C,C,A,C],[A,C,C,A]][y][x],8)+line(`M${a+10} ${b+s/2}h${s-20}`,5,y?K:N,'opacity=".55"'),6,4),
 mahjong:()=>[[10,40,3],[56,40,12],[102,40,24],[148,40,31],[10,104,28],[56,104,6],[102,104,15],[148,104,33],[56,72,21],[102,72,8]].map(([x,y,f],i)=>`<g transform="translate(${x-(i>7?8:0)} ${y-(i>7?16:0)})">${r(-5,6,44,60,"#0a3d2c",7)}${r(-3,3,44,60,"#d9c48f",7)}${r(0,0,44,60,"#fffaf0",7)}<g transform="translate(2 3)">${mj(f)}</g></g>`).join(""),
 assoc:()=>[[-16,22,C,""],[-4,58,C,""],[9,96,A,"♛"]].map(([a,x,f,v])=>`<g transform="rotate(${a} ${x+42} 190)">${r(x,34,84,122,"#0003",12,'transform="translate(-4 5)"')}${r(x,34,84,122,f,12)}${v?p(`M${x+22} 108V78l12 13 8-19 8 19 12-13v30z`,N):line(`M${x+16} 60h40M${x+16} 74h26`,6,K,'opacity=".4"')}</g>`).join(""),
 four:()=>r(0,14,200,172,"color-mix(in oklab,var(--s) 60%,#0b1a4a)",16)+g(6,(x,y,a,b,s)=>y>4?"":c(a+s/2,b+s/2+16,s/2-1,["......","...Y..","..YR..",".YRRY.","YRRYRY"][y][x]==="Y"?A:["......","...Y..","..YR..",".YRRY.","YRRYRY"][y][x]==="R"?"#ee5d50":"#0005"),6,10),
 reversi:()=>map(["......","..WB..",".WBBB.","..WWB.",".B.W..","......"],(v,x,y,s)=>r(x,y,s,s,"color-mix(in oklab,var(--s) 62%,#063)",3)+(v==="."?"":c(x+s/2-1,y+s/2+2,s*.4,v==="W"?"#8d9a93":"#000")+c(x+s/2,y+s/2,s*.4,v==="W"?"#fbfdfb":"#1b2220")),3,3),
 checkers:()=>map([".b.b.b","b.b.b.","......",".w....","w.w.w.",".w.w.w"],(v,x,y,s,i,j)=>r(x,y,s,s,(i+j)%2?"#5b2c1c":"#f1ddc0",0)+(v==="."?"":c(x+s/2-1.5,y+s/2+2.5,s*.39,v==="w"?"#c9b89b":"#120d0b")+c(x+s/2,y+s/2,s*.39,v==="w"?"#fffaf0":"#2d2623")+c(x+s/2,y+s/2,s*.25,"none",`stroke="${v==="w"?"#d8c9ae":"#54494460"}" stroke-width="2"`)),0,4),
 mate:()=>g(6,(x,y,a,b,s)=>r(a,b,s,s,x===3&&y===1?A:(x+y)%2?"color-mix(in oklab,var(--s) 70%,#123)":"#e8edf2",0),0,4)+`<g transform="translate(98 32) scale(.86)">${PLAY.piece(-6)}</g><g transform="translate(34 98) scale(.86)">${PLAY.piece(5)}</g><g transform="translate(130 130) scale(.86)">${PLAY.piece(2)}</g>`,
 mines:()=>map(["112F1","1F211","112..","..1F1","..111"],(v,x,y,s)=>r(x,y,s,s,v==="F"?A:v==="."?"color-mix(in srgb,var(--ct) 7%,var(--g))":C,7)+(v==="F"?line(`M${x+14} ${y+8}v22`,3.5,N)+p(`M${x+14} ${y+8}l14 6-14 7z`,N):v!=="."?t(x+s/2,y+s*.71,20,v,["","#6db7ff","#5fd39a"][+v]):""),4,4),
 nono:()=>map(["0110110","1111111","1111111","0111110","0011100","0001000","0000000"],(v,x,y,s,i)=>r(x,y,s,s,v==="1"?(i<3?A:K):C,4),3,4),
 water:()=>[[ "#ff6b5e","#4aa8ff","#ff6b5e","#ffc94d"],["#4aa8ff","#4aa8ff","#ffc94d"],["#50cf93","#50cf93","#50cf93","#50cf93"],["#ffc94d","#ff6b5e"]].map((l,i)=>{const x=10+i*48;return`<clipPath id="cw${i}"><rect x="${x}" y="12" width="36" height="176" rx="18"/></clipPath><g clip-path="url(#cw${i})">${r(x,0,36,190,"color-mix(in srgb,var(--i) 12%,transparent)",0)}${l.map((f,k)=>r(x,150-k*36,36,38,f,0)).join("")}${r(x+6,12,4,170,"#fff5",2)}</g>`+r(x-3,8,42,8,"color-mix(in srgb,var(--i) 70%,var(--g))",4)}).join(""),
 fill:()=>map(["ЛУСА","АНОК","КИТА","РЕКА"],(v,x,y,s,i,j)=>r(x,y,s,s,["1122","1122","3322","3444"][j][i]==="1"?A:["1122","1122","3322","3444"][j][i]==="2"?C:["1122","1122","3322","3444"][j][i]==="3"?S:C,9)+t(x+s/2,y+s*.7,24,v),5,4),
 cipher:()=>[["З",7],["",12],["А",3],["",7],["И",19],["",4],["Е",11],["",12],["Т",2]].map(([v,n],i)=>{const x=8+(i%3)*63,y=8+(i/3|0)*63;return r(x,y,56,56,v?C:"color-mix(in srgb,var(--ct) 7%,var(--g))",9)+t(x+28,y+33,25,v)+t(x+28,y+49,11,n,A)}).join(""),
 match:()=>["M40 40H100","M30 50V100","M110 50V100","M40 110H100","M30 120V165","M110 120V165","M150 90H190","M170 70V110"].map((d,i)=>line(d,8,i===3?A:"#dcb27a")+(()=>{const[,x,y]=d.match(/M(\d+) (\d+)/);return c(+x,+y,7,"#e4574b")})()).join(""),
 code:()=>[0,1,2,3].map(j=>[0,1,2,3].map(i=>r(8+i*34,10+j*47,29,38,j<3?C:"none",7,j<3?"":`stroke="var(--a)" stroke-width="2.5"`)+t(22.5+i*34,37+j*47,20,["5281","2657","2561",""][j][i]||"")).join("")+[0,1,2,3].map(i=>c(152+(i%2)*20,21+(i/2|0)*18+j*47,6,j<3?([1,3,4][j]>i?A:[2,3,4][j]>i?"#e0b13c":C):C)).join("")).join(""),
 pipes:()=>map(["7-7","|.|","L+J"],(v,x,y,s)=>{const m=x+s/2,n=y+s/2,k=s/2;return r(x,y,s,s,C,10)+line({"7":`M${x} ${n}H${m}V${y+s}`,"-":`M${x} ${n}H${x+s}`,"|":`M${m} ${y}V${y+s}`,"L":`M${m} ${y}V${n}H${x+s}`,"J":`M${m} ${y}V${n}H${x}`,"+":`M${x} ${n}H${x+s}M${m} ${y}V${n}`,".":`M${m} ${n}h.1`}[v],15,A,'stroke-linecap="butt"')},5,4),
 stroke:()=>line("M40 170V80L100 24l60 56v90H40L160 80H40L160 170",9,A)+[[40,170],[40,80],[100,24],[160,80],[160,170]].map(([x,y],i)=>c(x,y,i===4?14:10,K)).join(""),
 futo:()=>g(3,(x,y,a,b,s)=>r(a,b,s,s,x===1&&y===1?A:C,10)+t(a+s/2,b+s*.68,25,["3","","1","","2","","1","3",""][y*3+x],x===1&&y===1?N:K),24,4)+t(69,40,22,"›",A)+t(131,40,22,"›",A)+t(131,108,22,"‹",A),
 fifteen:()=>g(4,(x,y,a,b,s,i)=>i===10?"":r(a+0,b+3,s,s,"#0003",9)+r(a,b,s,s,i<4?A:"#fffdf8",9)+t(a+s/2,b+s*.67,20,[1,2,3,4,5,6,7,8,9,10,0,11,13,14,15,12][i],N),5,6),
 "2048":()=>g(4,(x,y,a,b,s,i)=>{const v=[0,2,4,8,2,16,32,64,0,4,128,256,2,8,512,1024][i];return r(a,b,s,s,!v?"color-mix(in srgb,var(--ct) 7%,transparent)":PLAY.c2048?PLAY.c2048(v)[0]:C,9)+(v?t(a+s/2,b+s*.64,v>999?14:v>99?17:20,v,PLAY.c2048?PLAY.c2048(v)[1]:K):"")},5,4),
 snake:()=>r(0,0,200,200,"color-mix(in srgb,var(--i) 5%,transparent)",16)+line("M30 160H110V100H50V44H140V120",22,"color-mix(in oklab,var(--a) 82%,#fff)")+c(140,120,13,A)+c(136,118,2.6,N)+c(145,118,2.6,N)+c(172,64,11,"#ff6b5e"),
 memory:()=>g(4,(x,y,a,b,s,i)=>r(a,b,s,s,[5,10].includes(i)?A:C,9)+([5,10].includes(i)?p(`M${a+s/2} ${b+8}l4 10 10 4-10 4-4 10-4-10-10-4 10-4z`,N):c(a+s/2,b+s/2,3,S)),5,4),
 simon:()=>["M96 96V10A86 86 0 0 0 10 96z","M104 96V10a86 86 0 0 1 86 86z","M96 104v86a86 86 0 0 1-86-86z","M104 104v86a86 86 0 0 0 86-86z"].map((d,i)=>p(d,["#ef6a6a","#f2c14e","#4cc38a","#5a9bff"][i],i===1?"":'opacity=".55"')).join("")+c(100,100,26,"var(--g)"),
 lights:()=>g(4,(x,y,a,b,s,i)=>r(a,b,s,s,[1,4,5,6,9].includes(i)?A:C,11),6,4),
 schulte:()=>g(5,(x,y,a,b,s,i)=>r(a,b,s,s,i===7?A:C,7)+t(a+s/2,b+s*.68,16,[14,3,22,9,17,6,25,1,12,20,18,8,13,4,24,2,21,10,16,7,11,19,5,23,15][i],i===7?N:K),4,4),
 anagram:()=>{const L=[..."КАТРАЕ"],P=L.map((_,i)=>{const a=i/6*Math.PI*2-Math.PI/2;return[100+Math.cos(a)*66,100+Math.sin(a)*66]}),W=[3,1,0,4];return c(100,100,97,S)+line("M"+W.map(i=>P[i].map(Math.round).join(" ")).join("L"),8,A)+P.map(([x,y],i)=>c(x,y,23,W.includes(i)?K:C)+t(x,y+8.5,24,L[i],W.includes(i)?"var(--g)":K)).join("")},
 sea:()=>g(8,(x,y,a,b,s)=>r(a,b,s,s,"color-mix(in oklab,var(--s) 45%,var(--g))",3),2,2)+r(28,30,69,19,"#cfd9e2",9)+r(128,54,19,94,"#cfd9e2",9)+r(28,128,44,19,"#cfd9e2",9)+[[137,63],[137,88]].map(([x,y])=>c(x,y,12,A,'opacity=".35"')+c(x,y,6,A)).join("")+[[62,88],[88,162],[187,14]].map(([x,y])=>c(x,y,4,"#fff",'opacity=".7"')).join(""),
 blocks:()=>g(8,(x,y,a,b,s,i)=>{const m=["........","..BB....","..BB..R.","......R.","G...RRR.","GG.YYYY.","GGGGYBBB","RRRRRBBB"][y][x];return r(a,b,s,s,m==="."?"color-mix(in srgb,var(--i) 7%,transparent)":{B:"#6fa8ff",R:"#ff7f66",G:"#4fce97",Y:"#ffce54"}[m],4)+(m==="."?"":r(a+2.5,b+2.5,s-5,4,"#fff6",2))},3,2),
 queens:()=>map(["112223","112433","154433","555436","577766","577666"],(v,x,y,s,i,j)=>r(x,y,s+1.5,s+1.5,["","#f2b8a0","#cfe08a","#9cc9f5","#f6d977","#c9b4f3","#9fdcc0","#f3a9c4"][+v],3)+([[1,0],[3,1],[5,2],[0,3],[2,4],[4,5]].some(([a,b])=>a===i&&b===j)?p(`M${x+7} ${y+s-8}l-2-13 6 5 5-9 5 9 6-5-2 13z`,N):""),1.5,3),
 zip:()=>r(0,0,200,200,C,16)+line("M28 28H172V76H28V124H124V172H28",26,A)+[[28,28,1],[172,76,2],[28,124,3],[28,172,4]].map(([x,y,n])=>c(x,y,15,N)+t(x,y+6,17,n,"#fff")).join("")+line("M124 124H172V172",3,K,'opacity=".25" stroke-dasharray="1 9"'),
 tango:()=>map(["S.M.","MS.M",".MS.","S.MS"],(v,x,y,s)=>r(x,y,s,s,C,9)+(v==="S"?c(x+s/2,y+s/2,s*.27,"#f0a227"):v==="M"?p(`M${x+s*.6} ${y+s*.2}a${s*.31} ${s*.31} 0 1 0 ${s*.2} ${s*.4}a${s*.26} ${s*.26} 0 0 1 -${s*.2} -${s*.4}z`,"#4b61c9"):""),5,4),
 arrows:()=>[["M24 40H120",0],["M24 80H70V120",1],["M110 80H176",2],["M176 176V120",3],["M30 170H130",0],["M110 160V112",3]].map(([d,k],i)=>{const e=[...d.matchAll(/([MHV])(\d+)(?: (\d+))?/g)];let x=0,y=0;e.forEach(q=>{if(q[1]==="M"){x=+q[2];y=+q[3]}else q[1]==="H"?x=+q[2]:y=+q[2]});return line(d,9,i===2?A:K)+p({0:`M${x+18} ${y}l-20-13v26z`,1:`M${x} ${y+18}l-13-20h26z`,2:`M${x+18} ${y}l-20-13v26z`,3:`M${x} ${y-18}l-13 20h26z`}[k],i===2?A:K)}).join(""),
 patches:()=>[[4,4,94,62,"#f3b49b",6],[102,4,94,30,"#bcd98a",3],[102,38,62,94,"#9fc9f2",6],[168,38,28,94,"#f2d471",3],[4,70,94,62,"#cdb8f2",6],[4,136,62,60,"#9fdcc0",4],[70,136,126,60,"#f3a9c4",8]].map(([x,y,w,h,f,n])=>r(x,y,w,h,f,9)+t(x+w/2,y+h/2+8,22,n,N)).join(""),
 planets:()=>r(14,0,172,200,"color-mix(in srgb,var(--i) 6%,transparent)",22)+[[62,150,46,"#4f8fe0"],[140,158,34,"#e2b06a"],[128,96,28,"#d8643f"],[60,84,22,"#c9c4bd"],[100,50,15,"#f0d9a8"],[164,112,12,"#c9c4bd"]].map(([x,y,q,f])=>c(x,y,q,f)+c(x-q*.25,y-q*.28,q*.62,"#fff",'opacity=".13"')).join(""),
 stroop:()=>[["СИНИЙ","#ff6b5e"],["КРАСНЫЙ","#ffc94d"],["ЗЕЛЁНЫЙ","#5aa2ff"],["ЖЁЛТЫЙ","#50cf93"]].map(([v,f],i)=>`<text x="4" y="${46+i*46}" font-size="36" font-weight="700" letter-spacing="-1.5" fill="${f}">${v}</text>`).join(""),
 react:()=>[84,62,40,18].map((q,i)=>c(100,100,q,"none",`stroke="${i===2?"var(--a)":"var(--ct)"}" stroke-width="7" opacity="${i===2?1:.35}"`)).join("")+c(100,100,9,A),
 diff:()=>[0,1].map(i=>r(4+i*99,20,93,160,C,12)+c(36+i*99,62,15,A)+p(`M${10+i*99} 168l34-52 20 26 12-15 16 41z`,S)+(i?"":c(76,56,6,K))).join("")+c(175,56,16,"none",`stroke="${A}" stroke-width="4"`),
 change:()=>g(3,(x,y,a,b,s,i)=>r(a,b,s,s,i===4?A:C,12)+[c(a+s/2,b+s/2,13,i===4?N:S),r(a+s/2-12,b+s/2-12,24,24,i===4?N:S,5),p(`M${a+s/2} ${b+s/2-15}l15 27h-30z`,i===4?N:S)][i%3],6,4)
};
/* объёмные фигуры вместо доски */
const FORM={chess:"king",detect:"eye"};
const V={flags:"globe",flagpick:"globe",shape:"terrain",caps:"city",neigh:"globe",area:"globe",price:"coins",google:"net",people:"eye",films:"cone",height:"city",peaks:"terrain",mass:"paw",speed:"road",kcal:"apple",popul:"globe",born:"shell",emoji:"rings",tf:"scale",fact:"bulbs",hist:"column",sci:"atom",riddle:"knot",math:"waves",year:"shell",chrono:"helix",odd:"lattice",eng:"pages"};
const form=id=>FORM[id=base(id)]?FORM[id]:FORM[id]||V[id]||(PLAY.get(id)?.topic?ART.pick(PLAY.get(id).topic,PLAY.get(id).n,id):"rings");
const cover=id=>D[id=base(id)]&&!FORM[id]?`<div class="iso"><svg viewBox="0 0 200 200" font-family="Onest,sans-serif">${D[id]()}</svg></div>`:ART.html(form(id),id);
/* награда за победу: каждый раз другая живая фигура */
const TR=["helix","planet","knot","shell","atom","galaxy","flower","globe","rings","lattice","king","orbital","heart","tree","cone","vinyl"];
const trophy=id=>TR[((PLAY.S.k[id]?.n||0)+ART.hash(id))%TR.length];
Object.assign(PLAY,{trophy,world,pal,cover,form,flat:id=>!!D[id]&&!FORM[id]});
})();
