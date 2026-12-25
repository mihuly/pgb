/*! AF Basket 2027 — «Что ты забираешь с собой в 2027?»
    43 предмета на холсте → пользователь кладёт 7 в корзину → форма (хук) → обои (фон + слой текста) в двух размерах.

    Подключение (Тильда, блок T123):
      <div id="af-basket"></div>
      <script src="https://cdn.jsdelivr.net/gh/mihuly/pgb@main/basket27/basket.js"></script>

    Настройки: window.AF_BASKET={...} ДО подключения скрипта (перекрывают значения ниже).
    Файлы рядом со скриптом:
      items/01-название.webp …      — предметы, WebP/PNG с прозрачностью, 512×512 (имя файла — поле f у предмета)
      bg/01_m.jpg  bg/01_d.jpg      — фоны 1…10 (m — телефон, d — компьютер)
      text/01_m.png text/01_d.png   — слои текста 1…10, PNG с прозрачностью, того же размера, что фон
    Пока файла нет — рисуется заглушка, всё работает.
*/
(function(){
'use strict';
if(window.__afBasket)return;window.__afBasket='1.1';

var SCRIPT=document.currentScript;
var BASE=(SCRIPT&&SCRIPT.src)?SCRIPT.src.replace(/[^\/?#]*([?#].*)?$/,''):'./';

/* ================= НАСТРОЙКИ ================= */
var C={
  mount:'#af-basket',               // куда встраивать
  pick:7,                           // сколько предметов взять
  title:'Что ты <b>забираешь<br>с собой</b> в 2027?',   // <b> — Medium, остальное Thin
  hint:'Зажми предмет и перенеси в корзину',
  hintDesk:'Перетащи предмет в корзину. Двойной клик — положить или вынуть',
  binLabel:'Моя корзина на 2027',
  btn:'Забираю в 2027',
  full:'Корзина полна. Вынь один предмет, чтобы положить другой',
  resultTitle:'Твоя <b>заставка</b> на 2027',
  saveBtn:'Сохранить',
  againBtn:'Собрать заново',
  saveHint:'Если не сохраняется — зажми картинку и выбери «Сохранить»',
  tabMobile:'Телефон',tabDesk:'Компьютер',

  // цвета и шрифты
  ink:'#FFFFFF',accent:'#E53E52',muted:'#FFFFFF',paper:'#4C8DD6',dark:'#191919',
  bg:'#4C8DD6',                     // фон блока; transparent — берётся фон Тильды
  // живой фон: шум Перлина, плавно перетекает между цветами (от светлого к тёмному)
  flow:{on:true,colors:['#E3E6EE','#B6D7F5','#7DAEE6','#4C8DD6','#2470C8'],speed:.06,scale:1.6,res:56,contrast:1.15},
  fontPath:BASE+'../af-fonts/',     // PP Neue Montreal / PP Grafier
  height:'100svh',minHeight:560,

  // предметы
  itemPath:BASE+'items/',
  itemMax:{m:76,d:118},             // макс. размер предмета на холсте, px
  lift:2.1,                         // увеличение при зажатии
  hover:1.25,                       // увеличение при наведении (десктоп)
  rot:14,                           // случайный поворот ±, градусы
  binImg:BASE+'basket.webp',        // картинка корзины (прозрачный фон); '' — простая панель
  binRatio:1200/309,                // пропорции картинки корзины
  binFace:{l:.09,r:.12,t:.24,b:.05}, // область плетения под ячейки, доли от картинки

  // обои
  // фон обоев: белый + светлый/основной/тёмный оттенок одного цвета бренда, выбирается случайно
  wallPalettes:[
    ['#F3D3E0','#C5507F','#7D2C4D'],   // Vintage Berry
    ['#BFDDF8','#4C8DD6','#1565C0'],   // Ocean Deep
    ['#C7E3CF','#5FA57B','#00693E']    // Dark Emerald
  ],
  wallContrast:1.25,
  // фраза на обоях: [в скобках] — Medium, остальное Thin
  textMode:'code',                  // 'code' — пишет скрипт; 'png' — слои text/NN_s.png
  textColor:'#FFFFFF',textShadow:'rgba(20,30,50,.28)',textTint:.55, // textTint — затемнение фона под белой фразой тёмным тоном палитры
  lineHeight:.95,textY:{m:.46,d:.47},
  wallList:true,                    // список выбранных предметов внизу обоев (лёд может его слегка перекрывать)
  wallSnow:{m:46,d:70},             // снежинки на обоях (как AF Snow); false — без них
  textBox:{m:[.08,.3,.92,.6],d:[.22,.3,.78,.65]}, // для режима png: где лежит текст (доли кадра)
  texts:[                          // 10 фраз Аллы по порядку групп; [в скобках] — Medium
    "Возможно [всё]",
    "Бог меня [любит]",
    "Свобода идти [своим] путём",
    "Пока ты жив – [всё можно] изменить",
    "Играю в [свою собственную] жизнь",
    "Я [главный герой] своей жизни",
    "Я человек простой, [мне нужно] только самое лучшее",
    "Я у себя [есть]",
    "Со мной всё [в порядке]",
    "Ты [больше], чем ты думаешь"
  ],
  textCount:10,
  textPath:BASE+'text/{n}_{s}.png',
  sizes:{m:[1290,2796],d:[2560,1440]},
  fileName:'AF-2027-{s}.png',
  frostPath:BASE+'frost/{s}{n}.webp', // изморозь на стекле (прозрачный центр), {n} — случайный вариант 1…frostCount; '' — без неё
  frostCount:3,
  frostOpacity:.75,
  frostAbove:false,                 // false — изморозь под наклейками (наклейки снаружи стекла); true — поверх всего
  // наклейки: все 7 предметов, случайно; edge — тяга к краям (меньше = сильнее), size — сторона в долях ширины
  stickers:{max:7,out:.15,m:{size:.27,edge:.18},d:{size:.12,edge:.16}},

  // хук формы: function(data){ return Promise } — показать форму и дождаться отправки.
  // data = {items:[{id,name,v}], text:n, bg:n}. Без хука — сразу обои.
  onSubmit:null,

  // форма GetCourse перед обоями: src и id — из кода виджета. null — без формы.
  // Обои открываются, когда форма отправлена, одним из трёх способов:
  //  1) GetCourse показал сообщение об успехе внутри виджета (форма сжалась);
  //  2) GetCourse вернул человека на эту же страницу с меткой ?korzina=ok — выбор восстановится;
  //  3) в сообщении об успехе есть <script>parent.postMessage('afbasket:ok','*')</script>
  form:{src:'https://school.allafilina.com/pl/lite/widget/script?id=1708175',id:'3c06fde5f49e0f2e6aa0d9a7dd31748ee9bc5d99'},
  formFail:'Форма не загрузилась. Проверь интернет и попробуй ещё раз',
  formBg:'#D9E1EC',                 // фон окна формы: серый с синевой
  returnKey:'korzina',              // имя метки в адресе возврата

  /* v — номер фразы (1…10), за которую голосует предмет. f — файл в items/. e — эмодзи-заглушка, если файл не загрузился. */
  items:[
    /* 1. Возможно всё */
    {id:1, name:"Билет в один конец", v:1, f:'01-билет-в-один-конец.webp', e:'🎫'},
    {id:2, name:"Ключ от нового дома", v:1, f:'02-ключ-от-нового-дома.webp', e:'🔑'},
    {id:3, name:"Карта мира", v:1, f:'03-карта-мира.webp', e:'🗺️'},
    {id:4, name:"Неоткрытая дверь", v:1, f:'04-неоткрытая-дверь.webp', e:'🚪'},
    /* 2. Бог меня любит */
    {id:5, name:"Звезда", v:2, f:'05-звезда.webp', e:'⭐'},
    {id:6, name:"Цветы без повода", v:2, f:'06-цветы-без-повода.webp', e:'💐'},
    {id:7, name:"Любовь к себе", v:2, f:'07-любовь-к-себе.webp', e:'💗'},
    {id:8, name:"Письмо с добрыми словами", v:2, f:'08-письмо-с-добрыми-словами.webp', e:'💌'},
    /* 3. Свобода идти своим путём */
    {id:9, name:"Билет на самолёт", v:3, f:'09-билет-на-самолет.webp', e:'✈️'},
    {id:10, name:"Компас", v:3, f:'10-компас.webp', e:'🧭'},
    {id:11, name:"Свободный календарь", v:3, f:'11-свободный-календарь.webp', e:'📅'},
    {id:12, name:"Дорожный рюкзак", v:3, f:'12-дорожный-рюкзак.webp', e:'🎒'},
    /* 4. Пока ты жив — всё можно изменить */
    {id:13, name:"Чистый ежедневник", v:4, f:'13-чистый-ежедневник.webp', e:'📓'},
    {id:14, name:"Новая причёска", v:4, f:'14-новая-прическа.webp', e:'💇'},
    {id:15, name:"Росток", v:4, f:'15-росток.webp', e:'🌱'},
    {id:16, name:"Надежда", v:4, f:'16-надежда.webp', e:'🕊️'},
    /* 5. Играю в свою собственную жизнь */
    {id:17, name:"Игральный кубик", v:5, f:'17-игральный-кубик.webp', e:'🎲'},
    {id:18, name:"Театральная маска", v:5, f:'18-театральная-маска.webp', e:'🎭'},
    {id:19, name:"Настольная игра", v:5, f:'19-настольная-игра.webp', e:'♟️'},
    {id:20, name:"Микрофон", v:5, f:'20-микрофон.webp', e:'🎤'},
    {id:21, name:"Краски и кисти", v:5, f:'21-краски-и-кисти.webp', e:'🎨'},
    /* 6. Я главный герой своей жизни */
    {id:22, name:"Кубок победителя", v:6, f:'22-кубок-победителя.webp', e:'🏆'},
    {id:23, name:"Щит и меч", v:6, f:'23-щит-и-меч.webp', e:'⚔️'},
    {id:24, name:"Красная дорожка", v:6, f:'24-красная-дорожка.webp', e:'🎬'},
    {id:25, name:"Медаль", v:6, f:'25-медаль.webp', e:'🏅'},
    /* 7. Я человек простой, мне нужно только самое лучшее */
    {id:26, name:"Нет компромиссам", v:7, f:'26-нет-компромиссам.webp', e:'💎'},
    {id:27, name:"Баланс работы и жизни", v:7, f:'27-баланс-работы-и-жизни.webp', e:'⚖️'},
    {id:28, name:"Коробка любимых сладостей", v:7, f:'28-коробка-любимых-сладостей.webp', e:'🍫'},
    {id:29, name:"Завтрак с видом на океан", v:7, f:'29-завтрак-с-видом-на-океан.webp', e:'🥐'},
    /* 8. Я у себя есть */
    {id:30, name:"Любимая книга", v:8, f:'30-любимая-книга.webp', e:'📖'},
    {id:31, name:"Мягкий плед", v:8, f:'31-мягкий-плед.webp', e:'🛋️'},
    {id:32, name:"Объятия", v:8, f:'32-объятия.webp', e:'🤗'},
    {id:33, name:"Дневник героя", v:8, f:'33-дневник-героя.webp', e:'📔'},
    {id:34, name:"День наедине с собой", v:8, f:'34-день-наедине-с-собой.webp', e:'🧘'},
    {id:35, name:"Зеркало", v:8, f:'35-зеркало.webp', e:'🪞'},
    /* 9. Со мной всё в порядке */
    {id:36, name:"Выходной без планов", v:9, f:'36-выходной-без-планов.webp', e:'🛌'},
    {id:37, name:"Тёплый семейный ужин", v:9, f:'37-теплый-семейный-ужин.webp', e:'🍲'},
    {id:38, name:"День без телефона", v:9, f:'38-день-без-телефона.webp', e:'📵'},
    {id:39, name:"Букет полевых цветов", v:9, f:'39-букет-полевых-цветов.webp', e:'🌼'},
    /* 10. Ты больше, чем ты думаешь */
    {id:40, name:"Величие", v:10, f:'40-величие.webp', e:'🏔️'},
    {id:41, name:"Путешествия", v:10, f:'41-путешествия.webp', e:'🌍'},
    {id:42, name:"Осознанность", v:10, f:'42-осознанность.webp', e:'🔭'},
    {id:43, name:"Жизнь без иллюзий", v:10, f:'43-жизнь-без-иллюзий.webp', e:'👓'}
  ],
  // фразы Аллы — подписи для заглушек текстов (пока нет PNG); номер = v у предметов
  textNames:["Возможно всё","Бог меня любит","Свобода идти своим путём","Пока ты жив — всё можно изменить","Играю в свою собственную жизнь","Я главный герой своей жизни","Я человек простой, мне нужно только самое лучшее","Я у себя есть","Со мной всё в порядке","Ты больше, чем ты думаешь"]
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
"@font-face{font-family:'AFB Montreal';src:url("+F+"PPNeueMontreal-Thin.woff2) format('woff2'),url("+F+"PPNeueMontreal-Thin.woff) format('woff');font-weight:100;font-display:swap}"+
"@font-face{font-family:'AFB Grafier';src:url("+F+"PPGrafier-RegularDisplay.woff2) format('woff2'),url("+F+"PPGrafier-RegularDisplay.woff) format('woff');font-display:swap}"+
".afb{--dk:"+C.dark+";--ink:"+C.ink+";--acc:"+C.accent+";--mut:"+C.muted+";--paper:"+C.paper+";position:relative;width:100%;height:"+C.height+";min-height:"+C.minHeight+"px;overflow:hidden;background:"+C.bg+";color:var(--ink);font-family:'AFB Montreal',system-ui,-apple-system,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;box-sizing:border-box}"+
".afb *{box-sizing:border-box}"+
".afb-head{position:absolute;left:0;right:0;top:0;padding:18px 20px 0;text-align:center;pointer-events:none;z-index:2}"+
".afb-title{font-family:'AFB Montreal',system-ui,sans-serif;font-weight:100;font-size:clamp(28px,7.4vw,54px);line-height:1;letter-spacing:-.02em;margin:0}"+
".afb-title b{font-weight:500}"+
".afb-cap{text-transform:uppercase;letter-spacing:.08em;font-weight:400}"+
".afb-hint{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin-top:8px}"+
".afb-field{position:absolute;left:0;right:0}"+
".afb-bin{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;width:min(calc(100% - 20px),620px);border-radius:24px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(0,0,0,.25);padding:16px 12px 12px;transition:box-shadow .2s,background .2s;z-index:3;overflow:hidden}"+
".afb-bin:before{content:\"\";position:absolute;inset:0;background:url(\"data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2728%27 height=%2728%27%3E%3Cg fill=%27none%27 stroke=%27%23ffffff%27 stroke-width=%271%27%3E%3Crect x=%271%27 y=%271.5%27 width=%2712%27 height=%274.5%27 rx=%272.25%27/%3E%3Crect x=%271%27 y=%278%27 width=%2712%27 height=%274.5%27 rx=%272.25%27/%3E%3Crect x=%2715%27 y=%2715.5%27 width=%2712%27 height=%274.5%27 rx=%272.25%27/%3E%3Crect x=%2715%27 y=%2722%27 width=%2712%27 height=%274.5%27 rx=%272.25%27/%3E%3Crect x=%2715.5%27 y=%271%27 width=%274.5%27 height=%2712%27 rx=%272.25%27/%3E%3Crect x=%2722%27 y=%271%27 width=%274.5%27 height=%2712%27 rx=%272.25%27/%3E%3Crect x=%271.5%27 y=%2715%27 width=%274.5%27 height=%2712%27 rx=%272.25%27/%3E%3Crect x=%278%27 y=%2715%27 width=%274.5%27 height=%2712%27 rx=%272.25%27/%3E%3C/g%3E%3C/svg%3E\") 0 0/40px 40px;opacity:.06;-webkit-mask:linear-gradient(#000,transparent 85%);mask:linear-gradient(#000,transparent 85%);pointer-events:none}"+
".afb-bin>*{position:relative}"+
".afb-bin.over{box-shadow:0 0 0 2px var(--acc),0 10px 30px rgba(229,62,82,.25);background:rgba(255,255,255,.1)}"+
".afb-bin.shake{animation:afbShake .4s}"+
"@keyframes afbShake{20%,60%{transform:translateX(calc(-50% - 7px))}40%,80%{transform:translateX(calc(-50% + 7px))}}"+
".afb-binimg{position:absolute;inset:0;background:center/contain no-repeat;pointer-events:none;opacity:.9}"+
".afb-binrow{display:flex;justify-content:space-between;align-items:center;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);padding:0 4px 8px}"+
".afb-count b{color:var(--ink);font-weight:400}"+
".afb-slots{position:relative;display:flex;gap:6px;justify-content:space-between}"+
".afb-slot{flex:1;aspect-ratio:1;max-width:72px;border-radius:50%;background:rgba(0,0,0,.22);box-shadow:inset 0 2px 4px rgba(0,0,0,.35)}"+
".afb-btn{display:block;width:100%;margin-top:10px;height:48px;border:0;border-radius:24px;background:var(--acc);color:#fff;font:400 14px 'AFB Montreal',system-ui,sans-serif;text-transform:uppercase;letter-spacing:.1em;cursor:pointer;transition:background .2s,opacity .2s,transform .15s}"+
".afb-btn:disabled{background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35);color:rgba(255,255,255,.6);cursor:default}"+
".afb-bin.img{background:none;border:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;padding:0;overflow:visible}"+
".afb-bin.img:before{display:none}"+
".afb-bin.img.over{background:none;box-shadow:none}"+
".afb-bin.img.over .afb-basket{filter:drop-shadow(0 0 0 transparent) drop-shadow(0 0 14px rgba(229,62,82,.75))}"+
".afb-bin.img .afb-binrow{text-shadow:none}"+
".afb-basket{position:relative;width:100%;background:center/100% 100% no-repeat;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35));transition:filter .2s}"+
".afb-basket .afb-slots{position:absolute;align-items:center}"+
".afb-basket .afb-slot{background:rgba(40,40,40,.16);box-shadow:inset 0 2px 5px rgba(0,0,0,.3),0 0 0 2px rgba(255,255,255,.55)}"+
".afb-slot{transition:background .25s,box-shadow .25s}"+
".afb-basket .afb-slot.full{background:rgba(238,242,248,.96);box-shadow:inset 0 1px 4px rgba(13,60,120,.3),0 0 0 2px #fff}"+
".afb-btn:not(:disabled){background:var(--acc)}"+
".afb-btn:not(:disabled):active{transform:scale(.98)}"+
".afb-it{position:absolute;left:0;top:0;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);touch-action:none;-webkit-touch-callout:none;cursor:grab;will-change:transform;transition:transform .45s cubic-bezier(.2,.9,.3,1.15);z-index:5}"+
".afb-it.drag{transition:none;cursor:grabbing;z-index:50}"+
".afb-it.up{z-index:40}"+
".afb-it .afb-im{width:100%;height:100%;transition:transform .22s cubic-bezier(.2,.9,.3,1.3),filter .22s;filter:drop-shadow(0 1px .5px rgba(0,0,0,.55)) drop-shadow(0 2px 2px rgba(0,0,0,.3))}"+
".afb-it.up .afb-im,.afb-it.drag .afb-im{transform:scale(var(--lift));filter:drop-shadow(0 9px 5px rgba(0,0,0,.5))}"+
".afb-it.hov .afb-im{transform:scale(var(--hov));filter:drop-shadow(0 4px 3px rgba(0,0,0,.45))}"+
".afb-it img{width:100%;height:100%;object-fit:contain;pointer-events:none;-webkit-user-drag:none;display:block}"+
".afb-ph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:calc(var(--s)*.8);line-height:1}"+
".afb-tip{position:absolute;left:0;top:0;padding:6px 12px;border-radius:14px;background:var(--ink);color:var(--dk);font-size:12px;font-weight:400;text-transform:uppercase;letter-spacing:.08em;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,-100%) scale(.9);transition:opacity .15s,transform .15s;z-index:999999}"+
".afb-tip.on{opacity:1;transform:translate(-50%,-100%) scale(1)}"+
".afb-toast{position:absolute;left:50%;bottom:calc(var(--binh) + 22px);transform:translate(-50%,10px);max-width:calc(100% - 40px);padding:10px 16px;border-radius:16px;background:var(--ink);color:var(--dk);font-size:13px;text-align:center;opacity:0;pointer-events:none;transition:.25s;z-index:999998;text-transform:uppercase;letter-spacing:.06em;font-size:11px;line-height:1.4}"+
".afb-toast.on{opacity:1;transform:translate(-50%,0)}"+
".afb.done .afb-it,.afb.done .afb-tip,.afb.done .afb-head,.afb.done .afb-bin{visibility:hidden}"+
".afb-flow{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}"+
".afb-head .afb-title{text-shadow:0 1px 3px rgba(13,60,120,.45),0 0 14px rgba(13,60,120,.45)}"+
".afb-res{position:absolute;inset:0;z-index:1000000;display:none;flex-direction:column;align-items:center;padding:18px 16px 16px;background:transparent}"+
".afb-res.on{display:flex;animation:afbIn .5s}"+
"@keyframes afbIn{from{opacity:0}}"+
".afb-res .afb-title{font-size:clamp(22px,5.4vw,38px);margin-bottom:10px}"+
".afb-tabs{display:flex;gap:4px;padding:4px;border-radius:20px;background:rgba(255,255,255,.07);margin-bottom:12px}"+
".afb-tab{border:0;background:none;padding:7px 16px;border-radius:16px;font:400 11px 'AFB Montreal',system-ui,sans-serif;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);cursor:pointer}"+
".afb-tab.on{background:rgba(255,255,255,.14);color:var(--ink)}"+
".afb-prev{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;position:relative}"+
".afb-prev img{max-width:100%;max-height:100%;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.45);-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}"+
".afb-prev.d img{border-radius:8px}"+
".afb-spin{width:34px;height:34px;border-radius:50%;border:3px solid rgba(255,255,255,.15);border-top-color:var(--acc);animation:afbSpin .8s linear infinite}"+
"@keyframes afbSpin{to{transform:rotate(360deg)}}"+
".afb-acts{width:min(100%,420px);margin-top:12px}"+
".afb-res .afb-btn{background:var(--acc)}"+
".afb-ghost{display:block;margin:8px auto 0;border:0;background:none;color:var(--mut);font:400 11px 'AFB Montreal',system-ui,sans-serif;text-transform:uppercase;letter-spacing:.08em;cursor:pointer;text-decoration:underline;text-underline-offset:3px}"+
".afb-note{font-size:10px;text-transform:uppercase;letter-spacing:.06em;line-height:1.4;color:var(--mut);text-align:center;margin-top:6px}"+
".afb-form{position:absolute;inset:0;z-index:1000001;display:none;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:16px;background:rgba(13,60,120,.45)}"+
".afb-form.on{display:flex;animation:afbIn .3s}"+
".afb-card{position:relative;width:min(100%,480px);margin:auto;padding:44px 12px 16px;border-radius:24px;background:"+C.formBg+";box-shadow:0 10px 40px rgba(13,60,120,.35)}"+
".afb-x{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;background:none;color:var(--dk);font:400 26px/44px system-ui,sans-serif;cursor:pointer}"+
".afb-gc{position:relative;z-index:1}"+
".afb-card .afb-spin{position:absolute;left:50%;top:50%;margin:-17px;border-color:rgba(25,25,25,.12);border-top-color:var(--acc)}"+
".afb-card.ready .afb-spin{display:none}.afb-card:not(.ready){min-height:320px}";
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ================= РАЗМЕТКА ================= */
function el(tag,cls,parent,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(parent)parent.appendChild(e);return e;}
var desk=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
var root=el('div','afb',null);mount.appendChild(root);
var head=el('div','afb-head',root);
el('h2','afb-title',head).innerHTML=C.title;
el('div','afb-hint',head,desk?C.hintDesk:C.hint);
var flowCv=C.flow&&C.flow.on?el('canvas','afb-flow',root):null;
var field=el('div','afb-field',root);
var bin=el('div','afb-bin',root);
var row=el('div','afb-binrow',bin);
el('span','',row,C.binLabel);
var cnt=el('span','afb-count',row);
var bsk=null;
if(C.binImg){bin.classList.add('img');bsk=el('div','afb-basket',null);bsk.style.backgroundImage='url("'+C.binImg+'")';bsk.style.aspectRatio=C.binRatio;}
if(bsk)bin.appendChild(bsk);
var slotsBox=el('div','afb-slots',bsk||bin),slots=[];
if(bsk){var fc=C.binFace;slotsBox.style.cssText='left:'+fc.l*100+'%;right:'+fc.r*100+'%;top:'+fc.t*100+'%;bottom:'+fc.b*100+'%';}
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
  var src=d.img||(C.itemPath+encodeURIComponent(d.f||(pad(d.id)+'.png')));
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
  slots.forEach(function(sl,i){sl.classList.toggle('full',i<order.length);});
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
  return {text:win[Math.random()*win.length|0],votes:t};
}
var result=null;
btn.addEventListener('click',function(){
  if(order.length!==C.pick)return;
  var v=vote();
  result={items:order.map(function(it){return {id:it.d.id,name:it.d.name,v:it.d.v};}),text:v.text,votes:v.votes};
  window.AF_BASKET_RESULT=result;
  try{root.dispatchEvent(new CustomEvent('afbasket:submit',{bubbles:true,detail:result}));}catch(e){}
  btn.disabled=true;
  var go=function(){showResult();};
  if(typeof C.onSubmit!=='function'&&C.form)askForm().then(go,function(){btn.disabled=order.length!==C.pick;});
  else if(typeof C.onSubmit==='function'){
    var r;try{r=C.onSubmit(result);}catch(e){console.error(e);}
    if(r&&typeof r.then==='function')r.then(go,function(){btn.disabled=false;});else go();
  }else go();
});

/* ---------- форма GetCourse ---------- */
var STORE='afbasket2027',gate=null,passed=false;
function saveChoice(){try{localStorage.setItem(STORE,JSON.stringify({at:Date.now(),ids:result.items.map(function(i){return i.id;}),text:result.text,votes:result.votes}));}catch(e){}}
function askForm(){
  if(passed)return Promise.resolve();   // «Собрать заново» — второй раз форму не просим
  saveChoice();                          // GetCourse может увести страницу — выбор вернём по метке
  return new Promise(function(ok,no){
    if(!gate)gate=buildGate();
    gate.ok=function(){passed=true;gate.box.classList.remove('on');ok();};
    gate.no=function(){gate.box.classList.remove('on');no();};
    gate.box.classList.add('on');
  });
}
function buildGate(){
  var G={box:el('div','afb-form',root)},card=el('div','afb-card',G.box),x=el('button','afb-x',card,'×'),max=0,low=0,timer;
  x.type='button';x.setAttribute('aria-label','Закрыть');
  el('div','afb-spin',card);
  var hold=el('div','afb-gc',card),origin=new URL(C.form.src).origin,sc=document.createElement('script');
  function off(){clearTimeout(timer);window.removeEventListener('message',onMsg);}
  function done(){off();G.ok();}
  function fail(){off();G.no();G.box.remove();gate=null;say(C.formFail);}
  function onMsg(e){
    var fr=hold.querySelector('iframe');
    if(e.origin!==origin||!fr||e.source!==fr.contentWindow)return;
    if(e.data==='afbasket:ok')return done();
    var h=e.data&&e.data.uniqName===C.form.id?+e.data.height:0;
    if(!h)return;
    clearTimeout(timer);card.classList.add('ready');
    // после отправки GetCourse прячет поля и показывает короткое сообщение: высота падает и держится
    if(max>300&&h<max*.6){if(++low>=2)done();}else{low=0;max=Math.max(max,h);}
  }
  window.addEventListener('message',onMsg);
  x.onclick=function(){G.no();};
  G.box.addEventListener('click',function(e){if(e.target===G.box)G.no();});
  // виджет сам ждёт DOMContentLoaded, а он уже прошёл — запускаем его же событием
  sc.id=C.form.id;sc.src=C.form.src;
  sc.onload=function(){document.dispatchEvent(new CustomEvent('StartWidget'+C.form.id));};
  sc.onerror=fail;timer=setTimeout(fail,20000);
  hold.appendChild(sc);
  return G;
}
function comeBack(){                     // вернулись из GetCourse с меткой ?korzina=ok
  var u,d;try{u=new URL(location.href);if(u.searchParams.get(C.returnKey)!=='ok')return false;d=JSON.parse(localStorage.getItem(STORE));}catch(e){return false;}
  u.searchParams.delete(C.returnKey);try{history.replaceState(history.state,'',u);}catch(e){}
  if(!d||!d.ids||Date.now()-d.at>864e5)return false;
  var back=d.ids.map(function(id){return items.filter(function(it){return it.d.id===id;})[0];}).filter(Boolean);
  if(back.length!==C.pick)return false;
  back.forEach(add);layout();
  result={items:back.map(function(it){return {id:it.d.id,name:it.d.name,v:it.d.v};}),text:d.text,votes:d.votes};
  window.AF_BASKET_RESULT=result;passed=true;showResult();
  return true;
}

var res=el('div','afb-res',root);
el('h2','afb-title',res).innerHTML=C.resultTitle;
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
  if(result.seed==null){result.seed=Math.random()*200;result.pal=C.wallPalettes[Math.random()*C.wallPalettes.length|0];}
  var fonts=document.fonts?Promise.all([document.fonts.load('100 80px "AFB Montreal"'),document.fonts.load('500 80px "AFB Montreal"')]).catch(function(){}):0;
  Promise.all([
    C.textMode==='png'?loadImg(path(C.textPath,result.text,s)):null,
    fonts
  ]).then(function(L){
    noiseBg(g,W,H);
    if(C.textTint){ // мягкое пятно тёмного тона под фразой — чтобы белый читался
      var port=W<H,cx=W/2,cy=H*C.textY[port?'m':'d'],rx=W*(port?.62:.42),ry=H*(port?.24:.36),c=hex(result.pal[2]);
      g.save();g.translate(cx,cy);g.scale(1,ry/rx);
      var rg=g.createRadialGradient(0,0,0,0,0,rx);
      rg.addColorStop(0,'rgba('+c+','+C.textTint+')');rg.addColorStop(.6,'rgba('+c+','+C.textTint*.55+')');rg.addColorStop(1,'rgba('+c+',0)');
      g.fillStyle=rg;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore();
    }
    var box;
    if(L[0]){g.drawImage(L[0],0,0,W,H);box=C.textBox[s].map(function(v,i){return v*(i%2?H:W);});}
    else box=drawPhrase(g,W,H,C.texts[result.text-1]||C.textNames[result.text-1]||'');
    var boxes=[box];
    if(C.wallList)boxes.push(drawList(g,W,H));
    result.box=result.box||{};result.box[s]=boxes;
    return C.frostAbove?0:frost(g,W,H,s);
  }).then(function(){
    if(C.wallSnow)snowFlakes(g,W,H,result.box[s]);
  }).then(function(){
    return stickers(g,W,H,s);
  }).then(function(){
    return C.frostAbove?frost(g,W,H,s):0;
  }).then(function(){
    cv.toBlob(function(b){
      var url=URL.createObjectURL(b),img=new Image();img.src=url;img.alt=C.resultTitle;
      made[s]={blob:b,url:url,img:img};
      if(cur===s){prev.innerHTML='';prev.appendChild(img);}
    },'image/png');
  });
}

/* ---------- фон обоев: нежный шум Перлина, белый + оттенки одного цвета бренда ---------- */
function noiseBg(g,W,H){
  var pal=result.pal,cs=['#FFFFFF'].concat(pal).map(hex),lut=new Uint8ClampedArray(256*3),i,j;
  for(i=0;i<256;i++){var t=i/255*(cs.length-1),k=Math.min(cs.length-2,t|0),f=t-k;for(j=0;j<3;j++)lut[i*3+j]=cs[k][j]+(cs[k+1][j]-cs[k][j])*f;}
  var nz=perlin(Math.floor(result.seed*1000)),gw=72,gh=Math.max(8,Math.round(gw*H/W)),sc=1.7/gw,z=result.seed;
  var sm=document.createElement('canvas');sm.width=gw;sm.height=gh;var a=sm.getContext('2d'),img=a.createImageData(gw,gh),d=img.data,p=0;
  for(var y=0;y<gh;y++)for(var x=0;x<gw;x++){
    var nx=x*sc,ny=y*sc,wx=nz(nx*.7,ny*.7,z),wy=nz(nx*.7+5.2,ny*.7+1.3,z);
    var n=nz(nx+wx*1.4,ny+wy*1.4,z+3)*.75+nz(nx*2+3,ny*2+7,z+5)*.25;
    var v=Math.max(0,Math.min(255,(n*C.wallContrast*.5+.5)*255|0))*3;
    d[p++]=lut[v];d[p++]=lut[v+1];d[p++]=lut[v+2];d[p++]=255;
  }
  a.putImageData(img,0,0);
  // мягкое увеличение в два шага — без лесенки
  var md=document.createElement('canvas');md.width=gw*6;md.height=gh*6;var b=md.getContext('2d');
  b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high';b.drawImage(sm,0,0,md.width,md.height);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(md,0,0,W,H);
  // лёгкое зерно — убирает полосы на градиентах
  var gt=document.createElement('canvas');gt.width=gt.height=128;var c=gt.getContext('2d'),gi=c.createImageData(128,128);
  for(i=0;i<gi.data.length;i+=4){var r=Math.random()*255|0;gi.data[i]=gi.data[i+1]=gi.data[i+2]=r;gi.data[i+3]=10;}
  c.putImageData(gi,0,0);g.fillStyle=g.createPattern(gt,'repeat');g.fillRect(0,0,W,H);
}
function hex(c){c=c.replace('#','');return [parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)];}

/* ---------- фраза: [в скобках] — Medium, остальное Thin; межстрочный 110% ---------- */
function drawPhrase(g,W,H,txt){
  var port=W<H,m=Math.min(W,H),maxW=W*(port?.78:.6),words=[],bold=false,cw=null;
  // неразрывные пробелы: перед тире и после однобуквенных слов
  txt=txt.replace(/ ([–—])/g,'\u00a0$1').replace(/(^| |\[)([А-Яа-яЁё]) /g,'$1$2\u00a0');
  // слова из сегментов: одно слово может быть частично Medium (напр. «[больше],»)
  for(var i=0;i<txt.length;i++){
    var ch=txt[i];
    if(ch==='['){bold=true;continue;}if(ch===']'){bold=false;continue;}
    if(ch===' '){cw=null;continue;}
    if(!cw){cw={segs:[]};words.push(cw);}
    var sg=cw.segs[cw.segs.length-1];
    if(sg&&sg.b===bold)sg.t+=ch;else cw.segs.push({t:ch,b:bold});
  }
  function font(b,fs){return (b?'500 ':'100 ')+Math.round(fs)+'px "AFB Montreal", sans-serif';}
  function lay(fs){
    g.font=font(false,fs);var sp=g.measureText(' ').width,lines=[],cur=[],w0=0;
    words.forEach(function(w){
      w.w=0;w.segs.forEach(function(sg){g.font=font(sg.b,fs);sg.w=g.measureText(sg.t).width;w.w+=sg.w;});
      var add=(cur.length?sp:0)+w.w;
      if(cur.length&&w0+add>maxW){lines.push({ws:cur,w:w0});cur=[w];w0=w.w;}else{cur.push(w);w0+=add;}
    });
    if(cur.length)lines.push({ws:cur,w:w0});return {lines:lines,sp:sp};
  }
  var fs=m*(port?.12:.13),L;
  for(;fs>m*.03;fs*=.94){L=lay(fs);if(L.lines.length<=(port?6:4)&&L.lines.every(function(l){return l.w<=maxW;}))break;}
  var lh=fs*C.lineHeight,cy=H*C.textY[port?'m':'d'],y0=cy-(L.lines.length-1)*lh/2,mw=0;
  g.textBaseline='middle';g.textAlign='left';g.fillStyle=C.textColor;
  g.save();if(C.textShadow){g.shadowColor=C.textShadow;g.shadowBlur=fs*.25;g.shadowOffsetY=fs*.03;}
  L.lines.forEach(function(l,i){
    var x=(W-l.w)/2,y=y0+i*lh;mw=Math.max(mw,l.w);
    l.ws.forEach(function(w){w.segs.forEach(function(sg){g.font=font(sg.b,fs);g.fillText(sg.t,x,y);x+=sg.w;});x+=L.sp;});
  });
  g.restore();
  return [(W-mw)/2,y0-lh/2,(W+mw)/2,y0+(L.lines.length-.5)*lh];
}

/* ---------- наклейки: все 7, случайно, тяготеют к краям, не налезают на фразу ---------- */
function pickStickers(){
  if(!result.stick){
    var win=order.filter(function(it){return it.d.v===result.text;}),rest=order.filter(function(it){return it.d.v!==result.text;});
    shuffle(win);shuffle(rest);
    var items=win.concat(rest).slice(0,Math.min(order.length,C.stickers.max));
    result.stick={items:items,rot:items.map(function(){return rnd(-14,14);}),k:items.map(function(){return rnd(.85,1.15);}),pos:{}};
  }
  return result.stick;
}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
function placeStickers(W,H,s,st){
  if(st.pos[s])return st.pos[s];
  var cfg=C.stickers[s],boxes=result.box[s],m=Math.min(W,H),pad=m*.03,placed=[];
  st.items.forEach(function(it,i){
    var r=W*cfg.size*st.k[i]*.42,cands=[],tot=0;
    for(var tries=0;tries<500;tries++){
      var o=r*C.stickers.out,x=rnd(-o,W+o),y=rnd(-o,H+o);
      // не на фразу
      if(boxes.some(function(box){var nx=Math.max(box[0]-pad,Math.min(x,box[2]+pad)),ny=Math.max(box[1]-pad,Math.min(y,box[3]+pad));return Math.hypot(x-nx,y-ny)<r+pad;}))continue;
      // не друг на друга
      if(placed.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<(p[2]+r)*.9;}))continue;
      var edge=Math.max(0,Math.min(x,W-x,y,H-y)),w=Math.exp(-edge/(m*cfg.edge));
      cands.push([x,y,w]);tot+=w;
    }
    var pick=null;
    if(cands.length){var t=Math.random()*tot;for(var c=0;c<cands.length;c++){t-=cands[c][2];if(t<=0){pick=cands[c];break;}}pick=pick||cands[cands.length-1];}
    else pick=[rnd(0,W),Math.random()<.5?rnd(0,H*.12):rnd(H*.88,H)];
    placed.push([pick[0],pick[1],r]);
  });
  return st.pos[s]=placed;
}
function stickers(g,W,H,s){
  var cfg=C.stickers[s];if(!cfg)return Promise.resolve();
  var st=pickStickers(),pos=placeStickers(W,H,s,st);
  return Promise.all(st.items.map(function(it){return loadImg(it.d.img||(C.itemPath+encodeURIComponent(it.d.f||(pad(it.d.id)+'.png'))));})).then(function(imgs){
    imgs.forEach(function(im,i){
      if(!im)return;
      var size=W*cfg.size*st.k[i],st2=sticker(im,size);
      g.save();g.translate(pos[i][0],pos[i][1]);g.rotate(st.rot[i]*Math.PI/180);
      g.shadowColor='rgba(10,30,60,.28)';g.shadowBlur=size*.05;g.shadowOffsetY=size*.025;
      g.drawImage(st2,-st2.width/2,-st2.height/2);
      g.restore();
    });
    // стекло: лёгкий диагональный блик по всему кадру
    var gr=g.createLinearGradient(0,0,W,H);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.42,'rgba(255,255,255,0)');
    gr.addColorStop(.5,'rgba(255,255,255,.09)');gr.addColorStop(.56,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
  });
}

/* ---------- список выбранного внизу обоев ---------- */
function drawList(g,W,H){
  var port=W<H,m=Math.min(W,H),fs=Math.round(m*(port?.026:.019)),maxW=W*(port?.82:.6);
  g.save();g.font='400 '+fs+'px "AFB Montreal", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#FFFFFF';
  if('letterSpacing' in g)g.letterSpacing=Math.round(fs*.08)+'px';
  var lines=wrap(g,order.map(function(it){return it.d.name.toUpperCase();}).join(' · '),maxW),lh=fs*1.55,yb=H*(port?.87:.85),y0=yb-(lines.length-1)*lh;
  g.shadowColor='rgba(20,30,50,.45)';g.shadowBlur=fs*.5;
  var mw=0;lines.forEach(function(l,i){mw=Math.max(mw,g.measureText(l).width);g.fillText(l,W/2,y0+i*lh);});
  g.restore();
  return [(W-mw)/2,y0-lh/2,(W+mw)/2,yb+lh/2];
}
function wrap(g,t,maxW){var w=t.split(' '),out=[],cur='';w.forEach(function(x){var tt=cur?cur+' '+x:x;if(g.measureText(tt).width>maxW&&cur){out.push(cur);cur=x;}else cur=tt;});if(cur)out.push(cur);return out;}

/* ---------- снежинки AF Snow: уникальные шестилучевые, белые с лёгкой тенью ---------- */
function snowFlakes(g,W,H,boxes){
  var n=C.wallSnow[W<H?'m':'d'],m=Math.min(W,H);
  for(var i=0;i<n;i++){
    var R=m*rnd(.008,.024),x=rnd(0,W),y=rnd(0,H);
    if(boxes.some(function(b){return x>b[0]-R&&x<b[2]+R&&y>b[1]-R&&y<b[3]+R;}))continue;
    flake(g,x,y,R,rnd(0,Math.PI),rnd(.55,.95));
  }
}
function flake(g,x,y,R,rot,alpha){
  var arm=[],br=1+(Math.random()*3|0),lw=Math.max(1.4,R*rnd(.06,.13)),main=R*rnd(.72,1);arm.push([0,0,main,0]);
  for(var i=0;i<br;i++){
    var p=main*rnd(.22,.82),L=R*rnd(.14,.42)*(1-p/R*.55),a=Math.random()<.6?Math.PI/3:rnd(.6,1.1),cx=Math.cos(a)*L,sy=Math.sin(a)*L;
    arm.push([p,0,p+cx,sy],[p,0,p+cx,-sy]);
  }
  var hexr=Math.random()<.4?R*rnd(.1,.26):0,tip=Math.random()<.35,ring=!hexr&&Math.random()<.2?R*rnd(.2,.4):0;
  function pass(col,w){
    g.save();g.translate(x,y);g.rotate(rot);g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.lineCap='round';
    for(var k=0;k<6;k++){
      g.beginPath();for(var j=0;j<arm.length;j++){var s2=arm[j];g.moveTo(s2[0],s2[1]);g.lineTo(s2[2],s2[3]);}g.stroke();
      if(tip){g.beginPath();g.arc(main,0,w*1.15,0,7);g.fill();}
      g.rotate(Math.PI/3);
    }
    if(hexr){g.beginPath();for(k=0;k<6;k++){var an=k*Math.PI/3;g.lineTo(Math.cos(an)*hexr,Math.sin(an)*hexr);}g.closePath();g.fill();}
    if(ring){g.beginPath();g.arc(0,0,ring,0,7);g.stroke();}
    g.restore();
  }
  g.save();g.globalAlpha=alpha;pass('rgba(120,145,185,.45)',lw+R*.08);pass('#ffffff',lw);g.restore();
}
/* вырубка наклейки: белая обводка по контуру предмета + глянец */
function sticker(im,size){
  var r=Math.round(size*.035),pad=r*2,n=Math.round(size);
  var sil=document.createElement('canvas');sil.width=sil.height=n;var a=sil.getContext('2d');
  a.drawImage(im,0,0,n,n);a.globalCompositeOperation='source-in';a.fillStyle='#fff';a.fillRect(0,0,n,n);
  var c=document.createElement('canvas');c.width=c.height=n+pad*2;var b=c.getContext('2d');
  for(var k=0;k<24;k++){var an=k/24*Math.PI*2;b.drawImage(sil,pad+Math.cos(an)*r,pad+Math.sin(an)*r);}
  b.drawImage(sil,pad,pad);
  b.drawImage(im,pad,pad,n,n);
  b.globalCompositeOperation='source-atop';
  var gl=b.createLinearGradient(0,0,c.width,c.height);
  gl.addColorStop(0,'rgba(255,255,255,.22)');gl.addColorStop(.35,'rgba(255,255,255,0)');gl.addColorStop(1,'rgba(255,255,255,0)');
  b.fillStyle=gl;b.fillRect(0,0,c.width,c.height);
  return c;
}
function frost(g,W,H,s){
  if(!C.frostPath)return Promise.resolve();
  if(!result.frost)result.frost=1+(Math.random()*C.frostCount|0);
  return loadImg(C.frostPath.replace('{s}',s).replace('{n}',result.frost)).then(function(f){if(f){g.save();g.globalAlpha=C.frostOpacity;cover(g,f,W,H);g.restore();}});
}
function cover(g,i,W,H){var k=Math.max(W/i.width,H/i.height),w=i.width*k,h=i.height*k;g.drawImage(i,(W-w)/2,(H-h)/2,w,h);}

save.onclick=function(){
  var m=made[cur];if(!m)return;
  var name=C.fileName.replace('{s}',cur==='m'?'phone':'desktop');
  try{
    var file=new File([m.blob],name,{type:'image/png'});
    if(!desk&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file]}).catch(function(){});return;}
  }catch(e){}
  var a=document.createElement('a');a.href=m.url;a.download=name;document.body.appendChild(a);a.click();a.remove();
};


/* 3D-шум Перлина с зерном seed */
function perlin(seed){
  var P=new Uint8Array(512),q=[],i,st=seed||1;function r(){st=(st*16807)%2147483647;return st/2147483647;}
  for(i=0;i<256;i++)q[i]=i;for(i=255;i>0;i--){var j=r()*(i+1)|0,x=q[i];q[i]=q[j];q[j]=x;}for(i=0;i<512;i++)P[i]=q[i&255];
  function fd(t){return t*t*t*(t*(t*6-15)+10);}
  function gr(hh,x,y,z){hh&=15;var u=hh<8?x:y,v=hh<4?y:(hh===12||hh===14?x:z);return((hh&1)?-u:u)+((hh&2)?-v:v);}
  function lp(a,b,t){return a+t*(b-a);}
  return function(x,y,z){
    var X=Math.floor(x)&255,Y=Math.floor(y)&255,Z=Math.floor(z)&255;x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);
    var u=fd(x),v=fd(y),ww=fd(z),A=P[X]+Y,AA=P[A]+Z,AB=P[A+1]+Z,B=P[X+1]+Y,BA=P[B]+Z,BB=P[B+1]+Z;
    return lp(lp(lp(gr(P[AA],x,y,z),gr(P[BA],x-1,y,z),u),lp(gr(P[AB],x,y-1,z),gr(P[BB],x-1,y-1,z),u),v),
              lp(lp(gr(P[AA+1],x,y,z-1),gr(P[BA+1],x-1,y,z-1),u),lp(gr(P[AB+1],x,y-1,z-1),gr(P[BB+1],x-1,y-1,z-1),u),v),ww);
  };
}

/* ================= ЖИВОЙ ФОН (шум Перлина) ================= */
function startFlow(){
  if(!flowCv)return;
  var F=C.flow,g=flowCv.getContext('2d'),w=F.res,h=w,img,lut=new Uint8ClampedArray(256*3);
  // палитра → таблица 256 цветов
  var cs=F.colors.map(function(c){c=c.replace('#','');return [parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)];});
  for(var i=0;i<256;i++){var t=i/255*(cs.length-1),k=Math.min(cs.length-2,t|0),f=t-k;for(var j=0;j<3;j++)lut[i*3+j]=cs[k][j]+(cs[k+1][j]-cs[k][j])*f;}
  var noise=perlin(Math.random()*65536|0);
  function size(){var W=root.clientWidth||1,H=root.clientHeight||1;w=F.res;h=Math.max(8,Math.round(w*H/W));flowCv.width=w;flowCv.height=h;img=g.createImageData(w,h);}
  size();window.addEventListener('resize',size);
  var t0=performance.now(),vis=true,last=0;
  function frame(now){
    var t=(now-t0)/1000*F.speed,d=img.data,sc=F.scale/w,p=0;
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      var nx=x*sc,ny=y*sc;
      // искажение координат шумом — мягкие текучие формы
      var wx=noise(nx*.7,ny*.7,t*.6),wy=noise(nx*.7+5.2,ny*.7+1.3,t*.6);
      var n=noise(nx+wx*1.4,ny+wy*1.4,t)*.75+noise(nx*2+3,ny*2+7,t*1.3)*.25;
      var v=Math.max(0,Math.min(255,(n*F.contrast*.5+.5)*255|0))*3;
      d[p++]=lut[v];d[p++]=lut[v+1];d[p++]=lut[v+2];d[p++]=255;
    }
    g.putImageData(img,0,0);
  }
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(now){if(vis&&now-last>40){last=now;frame(now);}if(!still)requestAnimationFrame(loop);}
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(root);
  frame(t0+12000);requestAnimationFrame(loop);
}

/* ================= СТАРТ ================= */
function relayout(){measure();layout();}
startFlow();
measure();scatter();layout();
// первый показ — предметы «высыпаются» из центра
items.forEach(function(it,i){it.e.style.transition='none';it.e.style.opacity='0';place(it,root.clientWidth/2,root.clientHeight*.45,.2,0);});
void root.offsetWidth;
items.forEach(function(it,i){setTimeout(function(){it.e.style.transition='';it.e.style.opacity='';layout();},30+i*18);});
var rt=0;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(relayout,120);});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
if(C.form)comeBack();

window.AF_BASKET_API={rerender:function(){made={};if(result){result.stick=null;result.box=null;}render(cur);},reset:function(){again.onclick();},result:function(){return result;},items:items};
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
