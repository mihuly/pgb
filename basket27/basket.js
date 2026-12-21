/*! AF Basket 2027 — «Что ты забираешь с собой в 2027?»
    40 предметов на холсте → пользователь кладёт 7 в корзину → форма (хук) → обои (фон + слой текста) в двух размерах.

    Подключение (Тильда, блок T123):
      <div id="af-basket"></div>
      <script src="https://cdn.jsdelivr.net/gh/mihuly/pgb@main/basket27/basket.js"></script>

    Настройки: window.AF_BASKET={...} ДО подключения скрипта (перекрывают значения ниже).
    Файлы рядом со скриптом:
      items/01.png … items/40.png   — предметы, PNG с прозрачностью, квадрат ~512px
      bg/01_m.jpg  bg/01_d.jpg      — фоны 1…10 (m — телефон, d — компьютер)
      text/01_m.png text/01_d.png   — слои текста 1…10, PNG с прозрачностью, того же размера, что фон
    Пока файла нет — рисуется заглушка, всё работает.
*/
(function(){
'use strict';
if(window.__afBasket)return;window.__afBasket='1.0';

var SCRIPT=document.currentScript;
var BASE=(SCRIPT&&SCRIPT.src)?SCRIPT.src.replace(/[^\/?#]*([?#].*)?$/,''):'./';

/* ================= НАСТРОЙКИ ================= */
var C={
  mount:'#af-basket',               // куда встраивать
  pick:7,                           // сколько предметов взять
  title:'Что ты забираешь\nс собой в 2027?',
  hint:'Зажми предмет и перенеси в корзину',
  hintDesk:'Перетащи предмет в корзину. Двойной клик — положить или вынуть',
  binLabel:'Моя корзина на 2027',
  btn:'Забираю в 2027',
  full:'Корзина полна. Вынь один предмет, чтобы положить другой',
  resultTitle:'Твоя заставка на 2027',
  saveBtn:'Сохранить',
  againBtn:'Собрать заново',
  saveHint:'Если не сохраняется — зажми картинку и выбери «Сохранить»',
  tabMobile:'Телефон',tabDesk:'Компьютер',

  // цвета и шрифты
  ink:'#191919',accent:'#E53E52',muted:'#8a8a8a',paper:'#F2F2F2',
  bg:'transparent',                 // фон блока; transparent — берётся фон Тильды
  fontPath:BASE+'../af-fonts/',     // PP Neue Montreal / PP Grafier
  height:'100svh',minHeight:560,

  // предметы
  itemPath:BASE+'items/',
  itemMax:{m:76,d:118},             // макс. размер предмета на холсте, px
  lift:2.1,                         // увеличение при зажатии
  hover:1.25,                       // увеличение при наведении (десктоп)
  rot:14,                           // случайный поворот ±, градусы
  binImg:'',                        // картинка корзины (PNG), необязательно

  // обои
  bgCount:10,textCount:10,
  bgPath:BASE+'bg/{n}_{s}.jpg',     // {n} = 01…10, {s} = m | d
  textPath:BASE+'text/{n}_{s}.png',
  sizes:{m:[1290,2796],d:[2560,1440]},
  fileName:'AF-2027-{s}.png',

  // хук формы: function(data){ return Promise } — показать форму и дождаться отправки.
  // data = {items:[{id,name,v}], text:n, bg:n}. Без хука — сразу обои.
  onSubmit:null,

  /* v — номер текста (1…10), за который голосует предмет. e — эмодзи-заглушка, пока нет картинки. */
  items:[
    {id:1, name:'Корни',          v:1, e:'🌳'},
    {id:2, name:'Камень',         v:1, e:'🪨'},
    {id:3, name:'Мост',           v:1, e:'🌉'},
    {id:4, name:'Якорь',          v:1, e:'⚓'},
    {id:5, name:'Огонь',          v:2, e:'🔥'},
    {id:6, name:'Дверь',          v:2, e:'🚪'},
    {id:7, name:'Рюкзак',         v:2, e:'🎒'},
    {id:8, name:'Лестница',       v:2, e:'🪜'},
    {id:9, name:'Зеркало',        v:3, e:'🪞'},
    {id:10,name:'Книга',          v:3, e:'📖'},
    {id:11,name:'Лупа',           v:3, e:'🔍'},
    {id:12,name:'Чистый лист',    v:3, e:'📄'},
    {id:13,name:'Чашка чая',      v:4, e:'🍵'},
    {id:14,name:'Шарф',           v:4, e:'🧣'},
    {id:15,name:'Свеча',          v:4, e:'🕯️'},
    {id:16,name:'Варежки',        v:4, e:'🧤'},
    {id:17,name:'Семя',           v:5, e:'🌰'},
    {id:18,name:'Росток',         v:5, e:'🌱'},
    {id:19,name:'Дерево',         v:5, e:'🌲'},
    {id:20,name:'Яблоко',         v:5, e:'🍎'},
    {id:21,name:'Компас',         v:6, e:'🧭'},
    {id:22,name:'Следы',          v:6, e:'👣'},
    {id:23,name:'Карта',          v:6, e:'🗺️'},
    {id:24,name:'Ботинки',        v:6, e:'🥾'},
    {id:25,name:'Вода',           v:7, e:'💧'},
    {id:26,name:'Ракушка',        v:7, e:'🐚'},
    {id:27,name:'Песочные часы',  v:7, e:'⏳'},
    {id:28,name:'Перо',           v:7, e:'🪶'},
    {id:29,name:'Письмо',         v:8, e:'✉️'},
    {id:30,name:'Клубок',         v:8, e:'🧶'},
    {id:31,name:'Телефон',        v:8, e:'☎️'},
    {id:32,name:'Колокольчик',    v:8, e:'🔔'},
    {id:33,name:'Ключ',           v:9, e:'🔑'},
    {id:34,name:'Воздушный змей', v:9, e:'🪁'},
    {id:35,name:'Лодка',          v:9, e:'⛵'},
    {id:36,name:'Птица',          v:9, e:'🕊️'},
    {id:37,name:'Фонарь',         v:10,e:'🏮'},
    {id:38,name:'Рассвет',        v:10,e:'🌅'},
    {id:39,name:'Звезда',         v:10,e:'⭐'},
    {id:40,name:'Телескоп',       v:10,e:'🔭'}
  ],
  // подписи для заглушек текстов (пока нет PNG)
  textNames:['Опора','Смелость','Правда','Тепло','Рост','Путь','Покой','Связь','Свобода','Свет']
};
var U=window.AF_BASKET||{};for(var k in U)C[k]=U[k];

function start(){
var mount=typeof C.mount==='string'?document.querySelector(C.mount):C.mount;
if(!mount){mount=document.createElement('div');(SCRIPT&&SCRIPT.parentNode?SCRIPT.parentNode:document.body).insertBefore(mount,SCRIPT||null);}

/* ================= СТИЛИ ================= */
var F=C.fontPath;
var css=
"@font-face{font-family:'AFB Montreal';src:url("+F+"PPNeueMontreal-Book.woff2) format('woff2'),url("+F+"PPNeueMontreal-Book.woff) format('woff');font-weight:400;font-display:swap}"+
"@font-face{font-family:'AFB Montreal';src:url("+F+"PPNeueMontreal-Medium.woff2) format('woff2'),url("+F+"PPNeueMontreal-Medium.woff) format('woff');font-weight:500;font-display:swap}"+
"@font-face{font-family:'AFB Grafier';src:url("+F+"PPGrafier-RegularDisplay.woff2) format('woff2'),url("+F+"PPGrafier-RegularDisplay.woff) format('woff');font-display:swap}"+
".afb{--ink:"+C.ink+";--acc:"+C.accent+";--mut:"+C.muted+";--paper:"+C.paper+";position:relative;width:100%;height:"+C.height+";min-height:"+C.minHeight+"px;overflow:hidden;background:"+C.bg+";color:var(--ink);font-family:'AFB Montreal',system-ui,-apple-system,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;box-sizing:border-box}"+
".afb *{box-sizing:border-box}"+
".afb-head{position:absolute;left:0;right:0;top:0;padding:18px 20px 0;text-align:center;pointer-events:none;z-index:2}"+
".afb-title{font-family:'AFB Grafier',Georgia,serif;font-size:clamp(24px,6.2vw,46px);line-height:1.02;white-space:pre-line;margin:0}"+
".afb-hint{font-size:13px;color:var(--mut);margin-top:8px}"+
".afb-field{position:absolute;left:0;right:0}"+
".afb-bin{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;width:min(calc(100% - 20px),620px);border-radius:22px 22px 30px 30px;background:url(\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27%3E%3Cdefs%3E%3ClinearGradient id=%27h%27 x1=%270%27 y1=%270%27 x2=%270%27 y2=%271%27%3E%3Cstop offset=%270%27 stop-color=%27%23b5793f%27/%3E%3Cstop offset=%27.45%27 stop-color=%27%23e9bf86%27/%3E%3Cstop offset=%271%27 stop-color=%27%239a6532%27/%3E%3C/linearGradient%3E%3ClinearGradient id=%27v%27 x1=%270%27 y1=%270%27 x2=%271%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23b5793f%27/%3E%3Cstop offset=%27.45%27 stop-color=%27%23e9bf86%27/%3E%3Cstop offset=%271%27 stop-color=%27%239a6532%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=%2732%27 height=%2732%27 fill=%27%235a3618%27/%3E%3Cg fill=%27url%28%23h%29%27%3E%3Crect x=%27.5%27 y=%27.6%27 width=%2715%27 height=%276.8%27 rx=%273.4%27/%3E%3Crect x=%27.5%27 y=%278.6%27 width=%2715%27 height=%276.8%27 rx=%273.4%27/%3E%3Crect x=%2716.5%27 y=%2716.6%27 width=%2715%27 height=%276.8%27 rx=%273.4%27/%3E%3Crect x=%2716.5%27 y=%2724.6%27 width=%2715%27 height=%276.8%27 rx=%273.4%27/%3E%3C/g%3E%3Cg fill=%27url%28%23v%29%27%3E%3Crect x=%2716.6%27 y=%27.5%27 width=%276.8%27 height=%2715%27 ry=%273.4%27/%3E%3Crect x=%2724.6%27 y=%27.5%27 width=%276.8%27 height=%2715%27 ry=%273.4%27/%3E%3Crect x=%27.6%27 y=%2716.5%27 width=%276.8%27 height=%2715%27 ry=%273.4%27/%3E%3Crect x=%278.6%27 y=%2716.5%27 width=%276.8%27 height=%2715%27 ry=%273.4%27/%3E%3C/g%3E%3C/svg%3E\") 0 0/34px 34px,#5a3618;box-shadow:inset 0 -14px 24px rgba(40,20,5,.45),inset 0 10px 14px rgba(40,20,5,.35),0 10px 28px rgba(60,30,10,.28);padding:22px 12px 12px;transition:box-shadow .2s,filter .2s;z-index:3}"+
".afb-bin:before{content:\"\";position:absolute;left:-3px;right:-3px;top:-3px;height:15px;border-radius:12px;background:repeating-linear-gradient(115deg,#d9a86d 0 5px,#7a4b22 5px 6.5px,#f0c994 6.5px 11px,#7a4b22 11px 12.5px);box-shadow:0 3px 5px rgba(40,20,5,.4),inset 0 -2px 2px rgba(60,30,10,.35),inset 0 2px 2px rgba(255,240,210,.45);pointer-events:none}"+
".afb-bin.over{filter:brightness(1.12);box-shadow:inset 0 -14px 24px rgba(40,20,5,.45),inset 0 10px 14px rgba(40,20,5,.35),0 0 0 3px var(--acc),0 10px 34px rgba(229,62,82,.3)}"+
".afb-bin.shake{animation:afbShake .4s}"+
"@keyframes afbShake{20%,60%{transform:translateX(calc(-50% - 7px))}40%,80%{transform:translateX(calc(-50% + 7px))}}"+
".afb-binimg{position:absolute;inset:0;background:center/contain no-repeat;pointer-events:none;opacity:.9}"+
".afb-binrow{position:relative;display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:500;letter-spacing:.02em;color:#fff3e0;text-shadow:0 1px 2px rgba(30,12,0,.9),0 0 6px rgba(30,12,0,.6);padding:0 6px 8px}"+
".afb-count b{color:#fff;font-size:14px}"+
".afb-slots{position:relative;display:flex;gap:6px;justify-content:space-between}"+
".afb-slot{flex:1;aspect-ratio:1;max-width:72px;border-radius:50%;background:radial-gradient(circle at 50% 40%,rgba(70,40,15,.55),rgba(35,18,5,.75));box-shadow:inset 0 3px 7px rgba(0,0,0,.55),0 1px 0 rgba(255,225,180,.35)}"+
".afb-btn{display:block;width:100%;margin-top:10px;height:48px;border:0;border-radius:24px;background:var(--ink);color:#fff;font:500 16px 'AFB Montreal',system-ui,sans-serif;cursor:pointer;transition:background .2s,opacity .2s,transform .15s}"+
".afb-btn:disabled{background:rgba(40,22,8,.72);color:rgba(255,240,220,.55);cursor:default}"+
".afb-btn:not(:disabled){background:var(--acc)}"+
".afb-btn:not(:disabled):active{transform:scale(.98)}"+
".afb-it{position:absolute;left:0;top:0;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);touch-action:none;-webkit-touch-callout:none;cursor:grab;will-change:transform;transition:transform .45s cubic-bezier(.2,.9,.3,1.15);z-index:5}"+
".afb-it.drag{transition:none;cursor:grabbing;z-index:50}"+
".afb-it.up{z-index:40}"+
".afb-it .afb-im{width:100%;height:100%;transition:transform .22s cubic-bezier(.2,.9,.3,1.3),filter .22s;filter:drop-shadow(0 1px .5px rgba(0,0,0,.38)) drop-shadow(0 2px 2px rgba(0,0,0,.14))}"+
".afb-it.up .afb-im,.afb-it.drag .afb-im{transform:scale(var(--lift));filter:drop-shadow(0 9px 5px rgba(0,0,0,.28))}"+
".afb-it.hov .afb-im{transform:scale(var(--hov));filter:drop-shadow(0 4px 3px rgba(0,0,0,.28))}"+
".afb-it img{width:100%;height:100%;object-fit:contain;pointer-events:none;-webkit-user-drag:none;display:block}"+
".afb-ph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--s)*.8);line-height:1}"+
".afb-tip{position:absolute;left:0;top:0;padding:6px 12px;border-radius:14px;background:var(--ink);color:#fff;font-size:14px;font-weight:500;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,-100%) scale(.9);transition:opacity .15s,transform .15s;z-index:999999}"+
".afb-tip.on{opacity:1;transform:translate(-50%,-100%) scale(1)}"+
".afb-toast{position:absolute;left:50%;bottom:calc(var(--binh) + 22px);transform:translate(-50%,10px);max-width:calc(100% - 40px);padding:10px 16px;border-radius:16px;background:var(--ink);color:#fff;font-size:13px;text-align:center;opacity:0;pointer-events:none;transition:.25s;z-index:999998}"+
".afb-toast.on{opacity:1;transform:translate(-50%,0)}"+
".afb.done .afb-it,.afb.done .afb-tip{visibility:hidden}"+
".afb-res{position:absolute;inset:0;z-index:1000000;display:none;flex-direction:column;align-items:center;padding:18px 16px 16px;background:var(--paper)}"+
".afb-res.on{display:flex;animation:afbIn .5s}"+
"@keyframes afbIn{from{opacity:0}}"+
".afb-res .afb-title{font-size:clamp(22px,5.4vw,38px);margin-bottom:10px}"+
".afb-tabs{display:flex;gap:4px;padding:4px;border-radius:20px;background:rgba(25,25,25,.07);margin-bottom:12px}"+
".afb-tab{border:0;background:none;padding:7px 16px;border-radius:16px;font:500 13px 'AFB Montreal',system-ui,sans-serif;color:var(--mut);cursor:pointer}"+
".afb-tab.on{background:#fff;color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.08)}"+
".afb-prev{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;position:relative}"+
".afb-prev img{max-width:100%;max-height:100%;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.18);-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}"+
".afb-prev.d img{border-radius:8px}"+
".afb-spin{width:34px;height:34px;border-radius:50%;border:3px solid rgba(25,25,25,.12);border-top-color:var(--acc);animation:afbSpin .8s linear infinite}"+
"@keyframes afbSpin{to{transform:rotate(360deg)}}"+
".afb-acts{width:min(100%,420px);margin-top:12px}"+
".afb-res .afb-btn{background:var(--acc)}"+
".afb-ghost{display:block;margin:8px auto 0;border:0;background:none;color:var(--mut);font:400 14px 'AFB Montreal',system-ui,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:3px}"+
".afb-note{font-size:11px;color:var(--mut);text-align:center;margin-top:6px}";
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ================= РАЗМЕТКА ================= */
function el(tag,cls,parent,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(parent)parent.appendChild(e);return e;}
var desk=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
var root=el('div','afb',null);mount.appendChild(root);
var head=el('div','afb-head',root);
el('h2','afb-title',head,C.title);
el('div','afb-hint',head,desk?C.hintDesk:C.hint);
var field=el('div','afb-field',root);
var bin=el('div','afb-bin',root);
if(C.binImg){var bi=el('div','afb-binimg',bin);bi.style.backgroundImage='url('+C.binImg+')';}
var row=el('div','afb-binrow',bin);
el('span','',row,C.binLabel);
var cnt=el('span','afb-count',row);
var slotsBox=el('div','afb-slots',bin),slots=[];
for(var i=0;i<C.pick;i++)slots.push(el('div','afb-slot',slotsBox));
var btn=el('button','afb-btn',bin,C.btn);btn.type='button';btn.disabled=true;
var tip=el('div','afb-tip',root);
var toast=el('div','afb-toast',root);

/* ================= ПРЕДМЕТЫ ================= */
function pad(n){return n<10?'0'+n:''+n;}
function rnd(a,b){return a+Math.random()*(b-a);}
var items=C.items.map(function(d){
  var e=el('div','afb-it',root),im=el('div','afb-im',e);
  e.setAttribute('aria-label',d.name);e.setAttribute('role','button');e.tabIndex=0;
  var src=d.img||(C.itemPath+pad(d.id)+'.png');
  var img=new Image();img.alt=d.name;img.draggable=false;img.decoding='async';
  img.onload=function(){im.innerHTML='';im.appendChild(img);};
  img.onerror=function(){var p=el('div','afb-ph',null,d.e||'•');im.innerHTML='';im.appendChild(p);};
  img.src=src;
  return {d:d,e:e,fx:0,fy:0,r:rnd(-C.rot,C.rot),inBin:false,x:0,y:0};
});
var order=[]; // предметы в корзине, по порядку

/* раскладка: сетка с дрожанием, перемешанная */
function scatter(){
  var R=fieldRect(),n=items.length,ar=R.w/R.h;
  var cols=Math.max(4,Math.round(Math.sqrt(n*ar))),rows=Math.ceil(n/cols);
  var cells=[];for(var r=0;r<rows;r++)for(var c=0;c<cols;c++)cells.push([c,r]);
  cells.sort(function(){return Math.random()-.5;});
  items.forEach(function(it,i){
    var c=cells[i],stag=(c[1]%2)?.25:-.25;
    it.fx=(c[0]+.5+stag+rnd(-.22,.22))/cols;
    it.fy=(c[1]+.5+rnd(-.25,.25))/rows;
    it.fx=Math.min(.97,Math.max(.03,it.fx));it.fy=Math.min(.97,Math.max(.03,it.fy));
  });
}

/* ================= ГЕОМЕТРИЯ ================= */
var S=60,binH=0;
function fieldRect(){var m=S/2+6;return {x:field.offsetLeft+m,y:field.offsetTop+m*.6,w:Math.max(10,field.offsetWidth-2*m),h:Math.max(10,field.offsetHeight-1.2*m)};}
function measure(){
  var W=root.clientWidth,H=root.clientHeight,hh=head.offsetHeight+8;
  binH=bin.offsetHeight;root.style.setProperty('--binh',binH+'px');
  var top=hh,bottom=binH+20,fh=Math.max(120,H-top-bottom);
  field.style.top=top+'px';field.style.height=fh+'px';
  var n=items.length,cell=Math.sqrt((W*fh)/n);
  S=Math.round(Math.min(cell*.8,W<700?C.itemMax.m:C.itemMax.d));
  root.style.setProperty('--s',S+'px');
  root.style.setProperty('--lift',Math.min(C.lift,140/S+.4).toFixed(2));
  root.style.setProperty('--hov',C.hover);
}
function slotPos(i){
  var s=slots[i],rr=root.getBoundingClientRect(),b=s.getBoundingClientRect();
  return {x:b.left-rr.left+b.width/2,y:b.top-rr.top+b.height/2,sc:Math.min(1,(b.width*.92)/S)};
}
function place(it,x,y,sc,r){
  it.x=x;it.y=y;
  it.e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+r+'deg) scale('+sc+')';
}
function layout(){
  var R=fieldRect();
  items.forEach(function(it){
    if(it===drag.it)return;
    if(it.inBin){var p=slotPos(order.indexOf(it));place(it,p.x,p.y,p.sc,0);}
    else place(it,R.x+it.fx*R.w,R.y+it.fy*R.h,1,it.r);
  });
  cnt.innerHTML='<b>'+order.length+'</b> из '+C.pick;
  btn.disabled=order.length!==C.pick;
}

/* ================= ПОДПИСЬ ================= */
var tipT=0,tipFor=null;
function showTip(it,lifted){
  clearTimeout(tipT);tipFor=it;tip.textContent=it.d.name;
  var k=lifted?parseFloat(getComputedStyle(root).getPropertyValue('--lift')):(desk?C.hover:1);
  var sc=it.inBin&&it!==drag.it?slotPos(order.indexOf(it)).sc:1;
  var y=it.y-S*sc*k/2-8,x=it.x,W=root.clientWidth,tw=tip.offsetWidth||80;
  x=Math.max(tw/2+6,Math.min(W-tw/2-6,x));if(y<tip.offsetHeight+4)y=it.y+S*k/2+tip.offsetHeight+8;
  tip.style.left=x+'px';tip.style.top=y+'px';tip.classList.add('on');
}
function hideTip(delay){clearTimeout(tipT);tipT=setTimeout(function(){tip.classList.remove('on');tipFor=null;},delay||0);}

var toastT=0;
function say(t){toast.textContent=t;toast.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){toast.classList.remove('on');},2600);}

/* ================= КОРЗИНА ================= */
function binHit(x,y){var a=root.getBoundingClientRect(),b=bin.getBoundingClientRect();x+=a.left;y+=a.top;return x>b.left-10&&x<b.right+10&&y>b.top-24&&y<b.bottom+10;}
function add(it){if(it.inBin)return true;if(order.length>=C.pick){bin.classList.remove('shake');void bin.offsetWidth;bin.classList.add('shake');say(C.full);return false;}it.inBin=true;order.push(it);vib(12);return true;}
function remove(it,x,y){
  if(!it.inBin)return;it.inBin=false;order.splice(order.indexOf(it),1);
  var R=fieldRect();
  if(x==null){x=R.x+rnd(.15,.85)*R.w;y=R.y+rnd(.5,.92)*R.h;}
  it.fx=clamp((x-R.x)/R.w);it.fy=clamp((y-R.y)/R.h);it.r=rnd(-C.rot,C.rot);
}
function toggle(it){if(it.inBin)remove(it);else add(it);layout();}
function clamp(v){return Math.min(.98,Math.max(.02,v));}
function vib(ms){try{navigator.vibrate&&navigator.vibrate(ms);}catch(e){}}

/* ================= ПЕРЕТАСКИВАНИЕ ================= */
var drag={it:null},lastTap={it:null,t:0},z=10;
function local(e){var a=root.getBoundingClientRect();return {x:e.clientX-a.left,y:e.clientY-a.top};}
items.forEach(function(it){
  var e=it.e;
  e.addEventListener('pointerdown',function(ev){
    if(drag.it||ev.button>0)return;ev.preventDefault();
    try{e.setPointerCapture(ev.pointerId);}catch(_){}
    var p=local(ev);
    drag={it:it,id:ev.pointerId,dx:p.x-it.x,dy:p.y-it.y,sx:p.x,sy:p.y,moved:false,touch:ev.pointerType!=='mouse',was:it.inBin};
    e.classList.remove('hov');e.classList.add('drag','up');e.style.zIndex=++z;
    if(it.inBin){place(it,it.x,it.y,1,0);}
    showTip(it,true);
  });
  e.addEventListener('pointermove',function(ev){
    if(drag.it!==it||ev.pointerId!==drag.id)return;
    var p=local(ev);
    if(!drag.moved&&Math.hypot(p.x-drag.sx,p.y-drag.sy)>6)drag.moved=true;
    if(!drag.moved)return;
    place(it,p.x-drag.dx,p.y-drag.dy,1,0);
    bin.classList.toggle('over',binHit(p.x,p.y));
    showTip(it,true);
  });
  function end(ev){
    if(drag.it!==it)return;
    var p=local(ev),moved=drag.moved;
    e.classList.remove('drag');bin.classList.remove('over');
    drag={it:null};
    if(moved){
      if(binHit(p.x,p.y)){add(it);}
      else if(it.inBin){remove(it,it.x,it.y);}
      else{var R=fieldRect();it.fx=clamp((it.x-R.x)/R.w);it.fy=clamp((it.y-R.y)/R.h);}
      e.classList.remove('up');hideTip(0);
    }else{
      // тап: двойной тап/клик — положить или вынуть; одиночный — показать название
      var now=Date.now();
      if(lastTap.it===it&&now-lastTap.t<380){lastTap={it:null,t:0};toggle(it);e.classList.remove('up');hideTip(0);return;}
      lastTap={it:it,t:now};
      setTimeout(function(){if(drag.it!==it)e.classList.remove('up');},desk?120:900);
      hideTip(desk?120:1200);
    }
    layout();
  }
  e.addEventListener('pointerup',end);
  e.addEventListener('pointercancel',end);
  e.addEventListener('contextmenu',function(ev){ev.preventDefault();});
  if(desk){
    e.addEventListener('pointerenter',function(){if(drag.it)return;e.classList.add('hov');e.style.zIndex=++z;showTip(it,false);});
    e.addEventListener('pointerleave',function(){e.classList.remove('hov');if(!drag.it)hideTip(60);});
  }
  e.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();toggle(it);}});
});

/* ================= РЕЗУЛЬТАТ ================= */
function vote(){
  var t={},best=0,win=[];
  order.forEach(function(it){t[it.d.v]=(t[it.d.v]||0)+1;});
  for(var k in t){if(t[k]>best){best=t[k];win=[+k];}else if(t[k]===best)win.push(+k);}
  return {text:win[Math.random()*win.length|0],bg:1+(Math.random()*C.bgCount|0),votes:t};
}
var result=null;
btn.addEventListener('click',function(){
  if(order.length!==C.pick)return;
  var v=vote();
  result={items:order.map(function(it){return {id:it.d.id,name:it.d.name,v:it.d.v};}),text:v.text,bg:v.bg,votes:v.votes};
  window.AF_BASKET_RESULT=result;
  try{root.dispatchEvent(new CustomEvent('afbasket:submit',{bubbles:true,detail:result}));}catch(e){}
  btn.disabled=true;
  var go=function(){showResult();};
  if(typeof C.onSubmit==='function'){
    var r;try{r=C.onSubmit(result);}catch(e){console.error(e);}
    if(r&&typeof r.then==='function')r.then(go,function(){btn.disabled=false;});else go();
  }else go();
});

var res=el('div','afb-res',root);
el('h2','afb-title',res,C.resultTitle);
var tabs=el('div','afb-tabs',res);
var tabM=el('button','afb-tab on',tabs,C.tabMobile),tabD=el('button','afb-tab',tabs,C.tabDesk);
var prev=el('div','afb-prev',res);
var acts=el('div','afb-acts',res);
var save=el('button','afb-btn',acts,C.saveBtn);
el('div','afb-note',acts,C.saveHint);
var again=el('button','afb-ghost',acts,C.againBtn);
var cur='m',made={};

function showResult(){
  res.classList.add('on');root.classList.add('done');made={};
  cur=(root.clientWidth<700)?'m':'d';
  tabM.classList.toggle('on',cur==='m');tabD.classList.toggle('on',cur==='d');
  render(cur);
}
tabM.onclick=function(){cur='m';tabM.classList.add('on');tabD.classList.remove('on');render('m');};
tabD.onclick=function(){cur='d';tabD.classList.add('on');tabM.classList.remove('on');render('d');};
again.onclick=function(){
  res.classList.remove('on');root.classList.remove('done');
  order.slice().forEach(function(it){remove(it);});
  scatter();layout();
  try{root.dispatchEvent(new CustomEvent('afbasket:reset',{bubbles:true}));}catch(e){}
};

function loadImg(src){return new Promise(function(ok){var i=new Image();i.crossOrigin='anonymous';i.onload=function(){ok(i);};i.onerror=function(){ok(null);};i.src=src;});}
function path(t,n,s){return t.replace('{n}',pad(n)).replace('{s}',s);}

function render(s){
  prev.className='afb-prev'+(s==='d'?' d':'');
  if(made[s]){prev.innerHTML='';prev.appendChild(made[s].img);return;}
  prev.innerHTML='<div class="afb-spin"></div>';
  var W=C.sizes[s][0],H=C.sizes[s][1];
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;var g=cv.getContext('2d');
  Promise.all([
    loadImg(path(C.bgPath,result.bg,s)),
    loadImg(path(C.textPath,result.text,s)),
    document.fonts?document.fonts.load('80px "AFB Grafier"').catch(function(){}):0
  ]).then(function(L){
    if(L[0])cover(g,L[0],W,H);else phBg(g,W,H,result.bg);
    if(L[1])g.drawImage(L[1],0,0,W,H);else phText(g,W,H,result.text);
    cv.toBlob(function(b){
      var url=URL.createObjectURL(b),img=new Image();img.src=url;img.alt=C.resultTitle;
      made[s]={blob:b,url:url,img:img};
      if(cur===s){prev.innerHTML='';prev.appendChild(img);}
    },'image/png');
  });
}
function cover(g,i,W,H){var k=Math.max(W/i.width,H/i.height),w=i.width*k,h=i.height*k;g.drawImage(i,(W-w)/2,(H-h)/2,w,h);}

/* заглушки — пока нет файлов */
function phBg(g,W,H,n){
  var hue=(n*37)%360,gr=g.createLinearGradient(0,0,W*.4,H);
  gr.addColorStop(0,'hsl('+hue+',30%,86%)');gr.addColorStop(1,'hsl('+((hue+40)%360)+',35%,62%)');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.35)';
  for(var i=0;i<60;i++){g.beginPath();g.arc(Math.random()*W,Math.random()*H,Math.random()*Math.min(W,H)*.004+1,0,7);g.fill();}
  g.fillStyle='rgba(25,25,25,.35)';g.font=Math.round(Math.min(W,H)*.03)+'px sans-serif';g.textAlign='right';
  g.fillText('фон '+pad(n),W*.95,H*.97);
}
function phText(g,W,H,n){
  var m=Math.min(W,H),name=C.textNames[n-1]||('Текст '+n);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=C.ink;
  g.font=Math.round(m*.16)+'px "AFB Grafier", Georgia, serif';g.fillText(name,W/2,H*(W<H?.42:.46));
  g.font=Math.round(m*.035)+'px "AFB Montreal", sans-serif';g.fillStyle='rgba(25,25,25,.7)';
  g.fillText('2027 · текст '+pad(n),W/2,H*(W<H?.42:.46)+m*.13);
  g.font=Math.round(m*.026)+'px "AFB Montreal", sans-serif';
  var names=order.map(function(it){return it.d.name;}).join(' · ');
  g.fillText(names,W/2,H*(W<H?.86:.88));
}

save.onclick=function(){
  var m=made[cur];if(!m)return;
  var name=C.fileName.replace('{s}',cur==='m'?'phone':'desktop');
  try{
    var file=new File([m.blob],name,{type:'image/png'});
    if(!desk&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file]}).catch(function(){});return;}
  }catch(e){}
  var a=document.createElement('a');a.href=m.url;a.download=name;document.body.appendChild(a);a.click();a.remove();
};

/* ================= СТАРТ ================= */
function relayout(){measure();layout();}
measure();scatter();layout();
// первый показ — предметы «высыпаются» из центра
items.forEach(function(it,i){it.e.style.transition='none';it.e.style.opacity='0';place(it,root.clientWidth/2,root.clientHeight*.45,.2,0);});
void root.offsetWidth;
items.forEach(function(it,i){setTimeout(function(){it.e.style.transition='';it.e.style.opacity='';layout();},30+i*18);});
var rt=0;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(relayout,120);});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);

window.AF_BASKET_API={reset:function(){again.onclick();},result:function(){return result;},items:items};
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
