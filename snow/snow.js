/*! AF Snow v2 — уникальные снежинки + сугробы по контуру кнопок, картинок (по прозрачности) и букв крупного текста.
    Настройки: window.AF_SNOW={...} до подключения скрипта. */
(function(){
function init(){
if(window.__afSnow)return;window.__afSnow='v2.2';
try{console.info('%c❄ AF Snow v2.2','color:#7aa7e0');}catch(e){}
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;

var mob=innerWidth<768;
var C={
  count:mob?40:80,        // количество снежинок
  size:[4,10],            // диаметр снежинки, px
  fall:[.35,1.1],         // скорость падения
  wind:.12,               // ветер: + вправо, − влево
  maxPile:mob?8:12,       // макс. высота сугроба, px
  textPile:.16,           // макс. сугроб на тексте = доля от размера шрифта
  slope:.6,               // картинки/текст: на склонах круче этого сугроб не растёт
  btnSlope:.3,            // кнопки: сугроб только на плоской части, со скруглений сползает
  dust:.2,                // тонкая присыпка на крутых склонах (доля от maxPile)
  dustSlope:2.5,          // круче этого — совсем голо
  col:3,                  // шаг сетки сугроба, px
  melt:.0012,             // таяние
  minW:36,                // мин. ширина кнопки/картинки
  maxWRatio:.92,          // кнопки/картинки шире 92% экрана игнорируются (фоны)
  textMin:28,             // текст мельче этого размера шрифта игнорируется
  maxChars:400,           // лимит букв на один текстовый элемент
  buttons:'.t-btn,.t-submit,.tn-elem[data-elem-type="button"]',
  images:'img.t-img,.tn-elem[data-elem-type="image"],.tn-elem[data-elem-type="vector"]',
  texts:'',               // текст по умолчанию выключен; включайте классом snow-text
  textClass:'.snow-text', // снег по верху букв
  extra:'.snow-catch',    // снег по рамке элемента
  exclude:'.snow-off,.snow-off *',
  snow:'#ffffff',
  shade:'rgba(120,145,185,.45)',
  z:9990
};
var U=window.AF_SNOW||{};for(var k in U)C[k]=U[k];
var SEL=[C.buttons,C.images,C.texts,C.textClass,C.extra].filter(Boolean).join(',');

var cv=document.createElement('canvas');
cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:'+C.z;
document.body.appendChild(cv);
var ctx=cv.getContext('2d'),W,H,D=Math.min(window.devicePixelRatio||1,2);
function resize(){W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;}
resize();addEventListener('resize',resize);
function rnd(a,b){return a+Math.random()*(b-a);}
function bad(v){return v!==v;} // NaN

/* ================= уникальные снежинки ================= */
var SP=48;
function drawSprite(c){
  var g=c.getContext('2d');g.clearRect(0,0,SP,SP);
  var R=SP/2-3,arm=[],br=1+(Math.random()*3|0),lw=Math.max(1.4,R*rnd(.06,.13));
  var main=R*rnd(.72,1);arm.push([0,0,main,0]);
  for(var i=0;i<br;i++){
    var p=main*rnd(.22,.82),L=R*rnd(.14,.42)*(1-p/R*.55),
        a=Math.random()<.6?Math.PI/3:rnd(.6,1.1),cx=Math.cos(a)*L,sy=Math.sin(a)*L;
    arm.push([p,0,p+cx,sy],[p,0,p+cx,-sy]);
  }
  var hex=Math.random()<.4?R*rnd(.1,.26):0,tip=Math.random()<.35,ring=!hex&&Math.random()<.2?R*rnd(.2,.4):0;
  function pass(col,w){
    g.save();g.translate(SP/2,SP/2);g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.lineCap='round';
    for(var k=0;k<6;k++){
      g.beginPath();for(var j=0;j<arm.length;j++){var s=arm[j];g.moveTo(s[0],s[1]);g.lineTo(s[2],s[3]);}g.stroke();
      if(tip){g.beginPath();g.arc(main,0,w*1.15,0,7);g.fill();}
      g.rotate(Math.PI/3);
    }
    if(hex){g.beginPath();for(k=0;k<6;k++){var an=k*Math.PI/3;g.lineTo(Math.cos(an)*hex,Math.sin(an)*hex);}g.closePath();g.fill();}
    if(ring){g.beginPath();g.arc(0,0,ring,0,7);g.stroke();}
    g.restore();
  }
  pass(C.shade,lw+2.2);pass(C.snow,lw);
}
var F=[];
function spawn(f,first){
  f.s=rnd(C.size[0],C.size[1]);
  f.x=rnd(-20,W+20);f.y=first?rnd(-H,H):rnd(-40,-10);
  f.vy=rnd(C.fall[0],C.fall[1])*(.55+.6*f.s/C.size[1]);
  f.ph=rnd(0,6.28);f.fr=rnd(.008,.03);f.amp=rnd(.15,.6);
  f.r=rnd(0,6.28);f.vr=rnd(-.03,.03);f.o=rnd(.7,1);
  if(!f.c){f.c=document.createElement('canvas');f.c.width=f.c.height=SP;}
  drawSprite(f.c);
}
for(var i=0;i<C.count;i++){var f={};spawn(f,1);F.push(f);}

/* ================= поверхности (крыши) =================
   Поверхность = ряд колонок шириной ~col px в локальных координатах элемента:
   off[i] — y верхней кромки (NaN = здесь не за что зацепиться), c[i] — высота снега, cap[i] — предел по наклону. */
function mkSurf(x,w,fn,maxH,box){
  var SL=box?C.btnSlope:C.slope,DU=box?0:C.dust;
  var n=Math.max(2,Math.ceil(w/C.col)),cw=w/n,s={x:x,n:n,cw:cw,off:new Float32Array(n),c:new Float32Array(n),cap:new Float32Array(n),edge:new Uint8Array(n)};
  for(var i=0;i<n;i++)s.off[i]=fn(x+i*cw,x+(i+1)*cw);
  for(i=0;i<n;i++){
    var o=s.off[i];if(bad(o))continue;
    var a=i>0?s.off[i-1]:NaN,b=i<n-1?s.off[i+1]:NaN;
    var cl=cw*3;s.edge[i]=(bad(a)||bad(b)||Math.abs(a-o)>cl||Math.abs(b-o)>cl)?1:0;
    var sl=0;if(!bad(a)&&!bad(b))sl=Math.abs(b-a)/(2*cw);else if(!bad(a))sl=Math.abs(o-a)/cw;else if(!bad(b))sl=Math.abs(b-o)/cw;
    s.cap[i]=Math.max(maxH*Math.max(0,1-sl/SL),sl<C.dustSlope?maxH*DU:0);
  }
  return s;
}

/* --- кнопки и прочие боксы: учитываем скругление --- */
function buildBox(o,r){
  var a=o.el.querySelector('.tn-atom')||o.el,ar=a.getBoundingClientRect();
  if(ar.width<C.minW||ar.width>W*C.maxWRatio||ar.height<4)return;
  var cs=getComputedStyle(a),
      rad=Math.min(Math.max(parseFloat(cs.borderTopLeftRadius)||0,parseFloat(cs.borderTopRightRadius)||0),ar.height/2,ar.width/2),
      x0=ar.left-r.left,y0=ar.top-r.top,w=ar.width;
  o.S.push(mkSurf(x0,w,function(xa,xb){
    var x=(xa+xb)/2,d=Math.max(0,rad-(x-x0),rad-(x0+w-x));
    return y0+(d>0?rad-Math.sqrt(Math.max(0,rad*rad-d*d)):0);
  },C.maxPile,1));
}

/* --- картинки: верхний контур по альфа-каналу (PNG/SVG с прозрачностью) --- */
var AL={};
function loadAlpha(src){
  AL[src]='load';
  var im=new Image();if(!/^data:/.test(src))im.crossOrigin='anonymous';
  im.onload=function(){
    try{
      var nw=im.naturalWidth||300,nh=im.naturalHeight||300,n=Math.min(400,nw),h=Math.min(800,Math.max(1,Math.round(n*nh/nw)));
      var c=document.createElement('canvas');c.width=n;c.height=h;var g=c.getContext('2d');g.drawImage(im,0,0,n,h);
      var d=g.getImageData(0,0,n,h).data,top=new Float32Array(n);
      for(var x=0;x<n;x++){top[x]=NaN;for(var y=0;y<h;y++)if(d[(y*n+x)*4+3]>110){top[x]=y/h;break;}}
      AL[src]={n:n,top:top};
    }catch(e){AL[src]='fail';}
    redo('img');
  };
  im.onerror=function(){AL[src]='fail';redo('img');};
  im.src=src;
}
function buildImg(o,r){
  var im=o.el.tagName==='IMG'?o.el:o.el.querySelector('img'),src;
  if(!im){ // inline <svg> — растеризуем сам код
    im=o.el.tagName.toLowerCase()==='svg'?o.el:o.el.querySelector('svg');
    if(!im)return buildBox(o,r);
    if(!o.svgSrc){
      var cl=im.cloneNode(true),br=im.getBoundingClientRect();
      if(!cl.getAttribute('xmlns'))cl.setAttribute('xmlns','http://www.w3.org/2000/svg');
      if(!cl.getAttribute('width')){cl.setAttribute('width',Math.round(br.width));cl.setAttribute('height',Math.round(br.height));}
      o.svgSrc='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(cl));
    }
    src=o.svgSrc;
  }else src=im.getAttribute('data-original')||im.currentSrc||im.src;
  if(!src)return buildBox(o,r);
  var a=AL[src];
  if(!a){loadAlpha(src);return;}
  if(a==='load')return;
  if(a==='fail')return buildBox(o,r); // нет CORS — падаем на прямоугольник
  var ir=im.getBoundingClientRect();
  if(ir.width<C.minW||ir.width>W*C.maxWRatio)return;
  var x0=ir.left-r.left,y0=ir.top-r.top,w=ir.width,h=ir.height;
  o.S.push(mkSurf(x0,w,function(xa,xb){
    var best=NaN,i0=Math.max(0,((xa-x0)/w*a.n)|0),i1=Math.min(a.n-1,((xb-x0)/w*a.n)|0);
    for(var i=i0;i<=i1;i++){var t=a.top[i];if(!bad(t)&&!(best<=t))best=t;}
    return bad(best)?NaN:y0+best*h;
  },C.maxPile));
}

/* --- текст: верх каждой буквы --- */
var gc=document.createElement('canvas'),gx=gc.getContext('2d',{willReadFrequently:true}),G={};
function glyph(ch,font,w,h){
  var key=font+'\u0001'+ch;if(G[key])return G[key];
  var cw=Math.max(1,Math.ceil(w)+2),chh=Math.max(1,Math.ceil(h)+2);
  gc.width=cw;gc.height=chh;gx.font=font;gx.textBaseline='alphabetic';gx.fillStyle='#000';
  var m=gx.measureText(ch),asc=m.fontBoundingBoxAscent||h*.8;
  gx.fillText(ch,0,asc);
  var d=gx.getImageData(0,0,cw,chh).data,t=new Float32Array(cw);
  for(var x=0;x<cw;x++){t[x]=NaN;for(var y=0;y<chh;y++)if(d[(y*cw+x)*4+3]>110){t[x]=y;break;}}
  return G[key]=t;
}
function buildText(o,r){
  var tw=document.createTreeWalker(o.el,NodeFilter.SHOW_TEXT,null),nd,rg=document.createRange(),chars=[],cnt=0;
  while((nd=tw.nextNode())&&cnt<C.maxChars){
    var pe=nd.parentElement;if(!pe)continue;
    var cs=getComputedStyle(pe),fs=parseFloat(cs.fontSize);
    if(!(fs>=C.textMin)||cs.visibility==='hidden')continue;
    var font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily,tt=cs.textTransform,s=nd.data;
    for(var i=0;i<s.length&&cnt<C.maxChars;i++){
      var ch=s[i],cc=ch.charCodeAt(0);
      if(/\s/.test(ch)||(cc>=0xD800&&cc<=0xDFFF))continue;
      rg.setStart(nd,i);rg.setEnd(nd,i+1);
      var rs=rg.getClientRects();if(!rs.length)continue;var cr=rs[0];if(cr.width<1)continue;
      if(tt==='uppercase')ch=ch.toUpperCase();else if(tt==='lowercase')ch=ch.toLowerCase();
      chars.push({x:cr.left-r.left,y:cr.top-r.top,w:cr.width,h:cr.height,fs:fs,t:glyph(ch,font,cr.width,cr.height)});cnt++;
    }
  }
  chars.sort(function(a,b){return a.y-b.y||a.x-b.x;});
  var lines=[];
  chars.forEach(function(c){var L=lines[lines.length-1];if(L&&Math.abs(L.y-c.y)<c.h*.4)L.cs.push(c);else lines.push({y:c.y,cs:[c]});});
  lines.forEach(function(L){
    var x0=1e9,x1=-1e9,fs=0,cs=L.cs;
    cs.forEach(function(c){x0=Math.min(x0,c.x);x1=Math.max(x1,c.x+c.w);fs=Math.max(fs,c.fs);});
    o.S.push(mkSurf(x0,x1-x0,function(xa,xb){
      var best=NaN;
      for(var j=0;j<cs.length;j++){
        var c=cs[j];if(xb<=c.x||xa>=c.x+c.t.length)continue;
        var p0=Math.max(0,Math.floor(xa-c.x)),p1=Math.min(c.t.length-1,Math.ceil(xb-c.x));
        for(var p=p0;p<=p1;p++){var v=c.t[p];if(!bad(v)){v+=c.y;if(!(best<=v))best=v;}}
      }
      return best;
    },Math.min(C.maxPile,fs*C.textPile)));
  });
}

/* ================= учёт элементов ================= */
var T=new Map(),vis=new Set();
var io=new IntersectionObserver(function(es){
  es.forEach(function(e){var o=T.get(e.target);if(o)e.isIntersecting?vis.add(o):vis.delete(o);});
},{rootMargin:'150px 0px'});
function kindOf(el){
  if((C.textClass&&el.matches(C.textClass))||(C.texts&&el.matches(C.texts)))return 'text';
  if(C.images&&el.matches(C.images))return 'img';
  return 'box';
}
function scan(){
  document.querySelectorAll(SEL).forEach(function(el){
    if(T.has(el)||el.matches(C.exclude))return;
    if(el.parentElement&&el.parentElement.closest(SEL))return;
    var o={el:el,k:kindOf(el),S:[],ow:-1,oh:-1,dirty:1,ok:1,chk:Math.random()*30|0};
    T.set(el,o);io.observe(el);
  });
}
function redo(kind){T.forEach(function(o){if(!kind||o.k===kind)o.dirty=1;});}
scan();
var mt;new MutationObserver(function(){clearTimeout(mt);mt=setTimeout(scan,600);})
  .observe(document.body,{childList:true,subtree:true});
if(document.fonts){document.fonts.ready.then(function(){G={};redo('text');});
  document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',function(){G={};redo('text');});}

function build(o,r){
  o.S=[];o.bw=r.width||1;o.bh=r.height||1;
  if(o.k==='text')buildText(o,r);else if(o.k==='img')buildImg(o,r);else buildBox(o,r);
}

/* ================= мышь ================= */
var mx=-999,my=-999,pmx=-999,crumbs=[];
addEventListener('mousemove',function(e){pmx=mx;mx=e.clientX;my=e.clientY;},{passive:true});
document.addEventListener('mouseleave',function(){mx=my=-999;});

/* ================= отрисовка сугроба ================= */
function drawRuns(o,s,oy){
  var n=s.n,i=0;
  while(i<n){
    while(i<n&&!(s.c[i]>.15&&!bad(s.off[i])))i++;
    if(i>=n)break;
    var j=i;while(j<n&&s.c[j]>.15&&!bad(s.off[j]))j++;
    var X=function(k){return o.L+(s.x+(k+.5)*s.cw)*o.sx;},
        B=function(k){return o.Tp+s.off[k]*o.sy+oy;},
        Tt=function(k){return o.Tp+(s.off[k]*o.sy-s.c[k])+oy;};
    ctx.beginPath();
    ctx.moveTo(o.L+(s.x+i*s.cw)*o.sx,B(i));
    var px=X(i),py=Tt(i);ctx.lineTo(px,py);
    for(var k=i+1;k<j;k++){var nx=X(k),ny=Tt(k);ctx.quadraticCurveTo(px,py,(px+nx)/2,(py+ny)/2);px=nx;py=ny;}
    ctx.lineTo(px,py);ctx.lineTo(o.L+(s.x+j*s.cw)*o.sx,B(j-1));
    for(k=j-1;k>=i;k--)ctx.lineTo(X(k),B(k));
    ctx.closePath();ctx.fill();
    i=j;
  }
}

/* ================= цикл ================= */
var last=0,t=0,A=[];
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden){last=now;return;}
  var dt=Math.min(3,(now-last)/16.67||1);last=now;t+=dt;
  ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);

  A.length=0;
  vis.forEach(function(o){
    if(--o.chk<=0){o.chk=30;var cs=getComputedStyle(o.el);o.ok=cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>.5;}
    if(!o.ok)return;
    var r=o.el.getBoundingClientRect();
    if(r.width<1||r.bottom<-30||r.top>H+30)return;
    var ow=o.el.offsetWidth,oh=o.el.offsetHeight;
    if(o.dirty||ow!==o.ow||oh!==o.oh){o.dirty=0;o.ow=ow;o.oh=oh;build(o,r);}
    if(!o.S.length)return;
    o.L=r.left;o.Tp=r.top;o.sx=r.width/o.bw;o.sy=r.height/o.bh;A.push(o);
  });

  // снежинки
  for(var i=0;i<F.length;i++){
    var f=F[i];
    f.y+=f.vy*dt;
    f.x+=(Math.sin(t*f.fr+f.ph)*f.amp+C.wind)*dt;
    f.r+=f.vr*dt;
    var dx=f.x-mx,dy=f.y-my,d2=dx*dx+dy*dy;
    if(d2<3600){var d=Math.sqrt(d2)||1,p=(60-d)/60*2.2*dt;f.x+=dx/d*p;f.y+=dy/d*p*.5;}
    var hit=false;
    for(var j=0;j<A.length&&!hit;j++){
      var o=A[j];
      for(var q=0;q<o.S.length;q++){
        var s=o.S[q],lx=(f.x-o.L)/o.sx-s.x;
        if(lx<0||lx>=s.n*s.cw)continue;
        var ci=lx/s.cw|0,of=s.off[ci];if(bad(of))continue;
        var sy=o.Tp+of*o.sy-s.c[ci];
        if(f.y>=sy&&f.y-sy<f.vy*dt+8){
          var a=f.s*.16;s.c[ci]+=a;
          if(ci>0&&!bad(s.off[ci-1]))s.c[ci-1]+=a*.5;
          if(ci<s.n-1&&!bad(s.off[ci+1]))s.c[ci+1]+=a*.5;
          hit=true;break;
        }
      }
    }
    if(hit||f.y>H+20||f.x<-40||f.x>W+40){spawn(f);continue;}
    ctx.setTransform(D,0,0,D,f.x*D,f.y*D);ctx.rotate(f.r);ctx.globalAlpha=f.o;
    ctx.drawImage(f.c,-f.s/2,-f.s/2,f.s,f.s);
  }
  ctx.globalAlpha=1;ctx.setTransform(D,0,0,D,0,0);

  // сугробы
  for(j=0;j<A.length;j++){
    o=A[j];
    for(q=0;q<o.S.length;q++){
      s=o.S[q];var c=s.c,n=s.n,off=s.off,kk=1.1,any=false;
      // осыпание
      for(i=0;i<n-1;i++){
        var a0=off[i],b0=off[i+1];if(bad(a0)||bad(b0)||Math.abs(a0-b0)>s.cw*3)continue;
        var df=c[i]-c[i+1]; // снег «липкий»: выравнивается толщина слоя, он повторяет форму
        if(df>kk){var m=Math.min(c[i],(df-kk)*.5);c[i]-=m;c[i+1]+=m;}
        else if(df<-kk){m=Math.min(c[i+1],(-df-kk)*.5);c[i+1]-=m;c[i]+=m;}
      }
      // стряхивание мышью
      if(Math.abs(mx-pmx)>1){
        var lx=(mx-o.L)/o.sx-s.x;
        if(lx>=0&&lx<n*s.cw){
          var mc=lx/s.cw|0;
          if(!bad(off[mc])&&Math.abs(my-(o.Tp+off[mc]*o.sy))<C.maxPile+8){
            for(var z=Math.max(0,mc-4);z<Math.min(n,mc+5);z++){
              if(c[z]>1.5&&crumbs.length<120)crumbs.push({x:o.L+(s.x+z*s.cw)*o.sx,y:o.Tp+off[z]*o.sy-c[z],vx:rnd(-1.2,1.2)+(mx-pmx)*.15,vy:rnd(-1.6,-.3),l:1,s:rnd(1,2.2)});
              c[z]*=.55;
            }
          }
        }
      }
      for(i=0;i<n;i++){
        if(bad(off[i])){c[i]=0;continue;}
        if(s.edge[i])c[i]*=.96;
        var h=c[i]-C.melt*dt;c[i]=h<0?0:h>s.cap[i]?s.cap[i]:h;
        if(c[i]>.15)any=true;
      }
      if(DBG){ctx.strokeStyle='rgba(255,40,40,.9)';ctx.lineWidth=1;ctx.beginPath();var pen=false;
        for(i=0;i<n;i++){if(bad(off[i])){pen=false;continue;}var xx=o.L+(s.x+(i+.5)*s.cw)*o.sx,yy=o.Tp+off[i]*o.sy;pen?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);pen=true;}
        ctx.stroke();}
      if(!any)continue;
      ctx.fillStyle=C.shade;drawRuns(o,s,1.3);
      ctx.fillStyle=C.snow;drawRuns(o,s,0);
    }
  }

  // крошки
  ctx.fillStyle=C.snow;
  for(i=crumbs.length-1;i>=0;i--){
    var b=crumbs[i];b.vy+=.12*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=.012*dt;
    if(b.l<=0||b.y>H){crumbs.splice(i,1);continue;}
    ctx.globalAlpha=b.l;ctx.beginPath();ctx.arc(b.x,b.y,b.s,0,7);ctx.fill();
  }
  ctx.globalAlpha=1;
}
var DBG=false;
window.AFSnow={
  version:'v2.2',
  debug:function(on){
    DBG=on!==false;
    var rows=[];
    T.forEach(function(o){
      var im=o.k==='img'&&(o.el.tagName==='IMG'?o.el:o.el.querySelector('img')),src=im&&(im.getAttribute('data-original')||im.currentSrc||im.src);
      var st=o.k!=='img'?'':!im?(o.svgSrc?'inline svg: '+(typeof AL[o.svgSrc]==='object'?'контур':AL[o.svgSrc]):'нет img → рамка'):
        (typeof AL[src]==='object'?'контур по прозрачности':AL[src]==='fail'?'нет доступа (CORS) → рамка':AL[src]||'не загружено');
      rows.push({тип:o.k,видим:vis.has(o),показан:o.ok,поверхностей:o.S.length,картинка:st,элемент:o.el});
    });
    console.table(rows);
    return DBG?'Отладка включена: красные линии — где снег может лежать. Выключить: AFSnow.debug(false)':'Отладка выключена';
  }
};
requestAnimationFrame(frame);
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
