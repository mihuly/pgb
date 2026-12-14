/*! AF Snow v1 — уникальные снежинки + сугробы на элементах. Настройки: window.AF_SNOW={...} до подключения. */
(function(){
function init(){
if(window.__afSnow)return;window.__afSnow=1;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;

var mob=innerWidth<768;
var C={
  count:mob?40:80,          // количество снежинок
  size:[4,10],              // диаметр, px
  fall:[.35,1.1],           // скорость падения
  wind:.12,                 // ветер (+ вправо, − влево)
  maxPile:mob?8:12,         // макс. высота сугроба, px
  col:3,                    // шаг «сетки» сугроба, px
  melt:.0012,               // таяние
  minW:36,                  // мин. ширина элемента-«крыши»
  maxWRatio:.92,            // элементы шире 92% экрана игнорируются (фоны)
  targets:'.snow-catch,.t-btn,.t-submit,img.t-img,'+
          '.tn-elem[data-elem-type="image"],.tn-elem[data-elem-type="button"],.tn-elem[data-elem-type="shape"]',
  exclude:'.snow-off,.snow-off *',
  snow:'#ffffff',
  shade:'rgba(120,145,185,.45)', // контур — чтобы снег читался на белом фоне
  z:9990
};
var U=window.AF_SNOW||{};for(var k in U)C[k]=U[k];

var cv=document.createElement('canvas');
cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:'+C.z;
document.body.appendChild(cv);
var ctx=cv.getContext('2d'),W,H,D=Math.min(window.devicePixelRatio||1,2);
function resize(){W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;}
resize();addEventListener('resize',resize);

function rnd(a,b){return a+Math.random()*(b-a);}

/* ---------- генератор уникальной снежинки (перерисовывается при каждом респауне) ---------- */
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

/* ---------- снежинки ---------- */
var F=[];
function spawn(f,first){
  f.s=rnd(C.size[0],C.size[1]);
  f.x=rnd(-20,W+20);f.y=first?rnd(-H,H):rnd(-40,-10);
  f.vy=rnd(C.fall[0],C.fall[1])*(.55+.6*f.s/C.size[1]);
  f.ph=rnd(0,6.28);f.fr=rnd(.008,.03);f.amp=rnd(.15,.6);
  f.r=rnd(0,6.28);f.vr=rnd(-.03,.03);f.o=rnd(.7,1);
  if(!f.c){f.c=document.createElement('canvas');f.c.width=f.c.height=SP;}
  drawSprite(f.c); // каждая новая снежинка — новая форма
}
for(var i=0;i<C.count;i++){var f={};spawn(f,1);F.push(f);}

/* ---------- «крыши» для сугробов ---------- */
var T=new Map(),vis=new Set();
var io=new IntersectionObserver(function(es){
  es.forEach(function(e){var o=T.get(e.target);if(o)e.isIntersecting?vis.add(o):vis.delete(o);});
},{rootMargin:'150px 0px'});
function scan(){
  document.querySelectorAll(C.targets).forEach(function(el){
    if(T.has(el)||el.matches(C.exclude))return;
    if(el.parentElement&&el.parentElement.closest(C.targets))return; // только внешний элемент
    var o={el:el,c:null,n:0,ok:true,br:0,chk:Math.random()*30|0};T.set(el,o);io.observe(el);
  });
}
scan();
var mt;new MutationObserver(function(){clearTimeout(mt);mt=setTimeout(scan,600);})
  .observe(document.body,{childList:true,subtree:true});

function styleCheck(o){ // скрытые/анимируемые элементы Тильды не держат снег
  var cs=getComputedStyle(o.el);
  o.ok=cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>.5;
  o.br=Math.max(parseFloat(cs.borderTopLeftRadius)||0,parseFloat(cs.borderTopRightRadius)||0);
}

/* ---------- мышь: сдувает снежинки и стряхивает сугробы ---------- */
var mx=-999,my=-999,pmx=-999,crumbs=[];
addEventListener('mousemove',function(e){pmx=mx;mx=e.clientX;my=e.clientY;},{passive:true});
document.addEventListener('mouseleave',function(){mx=my=-999;});

/* ---------- цикл ---------- */
var last=0,t=0,A=[];
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden){last=now;return;}
  var dt=Math.min(3,(now-last)/16.67||1);last=now;t+=dt;
  ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);

  // актуальные прямоугольники видимых элементов
  A.length=0;
  vis.forEach(function(o){
    if(--o.chk<=0){o.chk=30;styleCheck(o);}
    if(!o.ok)return;
    var r=o.el.getBoundingClientRect();
    if(r.width<C.minW||r.width>W*C.maxWRatio||r.height<4||r.top<-20||r.top>H+20)return;
    var ins=Math.min(o.br*.55,r.width*.25),L=r.left+ins,w=r.width-ins*2,n=Math.max(2,Math.ceil(w/C.col));
    if(o.n!==n){var nc=new Float32Array(n);if(o.c)for(var i=0;i<n;i++)nc[i]=o.c[Math.floor(i*o.n/n)];o.c=nc;o.n=n;}
    o.L=L;o.R=L+w;o.top=r.top;o.cw=w/n;A.push(o);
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
    for(var j=0;j<A.length;j++){
      var o=A[j];if(f.x<o.L||f.x>=o.R)continue;
      var ci=(f.x-o.L)/o.cw|0,s=o.top-o.c[ci];
      if(f.y>=s&&f.y-s<f.vy*dt+8){
        var a=f.s*.16;o.c[ci]+=a;
        if(ci>0)o.c[ci-1]+=a*.5;if(ci<o.n-1)o.c[ci+1]+=a*.5;
        hit=true;break;
      }
    }
    if(hit||f.y>H+20||f.x<-40||f.x>W+40){spawn(f);continue;}
    ctx.setTransform(D,0,0,D,f.x*D,f.y*D);ctx.rotate(f.r);ctx.globalAlpha=f.o;
    ctx.drawImage(f.c,-f.s/2,-f.s/2,f.s,f.s);
  }
  ctx.globalAlpha=1;ctx.setTransform(D,0,0,D,0,0);

  // сугробы: осыпание, таяние, стряхивание, отрисовка
  for(j=0;j<A.length;j++){
    o=A[j];var c=o.c,n=o.n,k=1.1,mxh=0;
    for(i=0;i<n-1;i++){
      var df=c[i]-c[i+1];
      if(df>k){var m=(df-k)*.5;c[i]-=m;c[i+1]+=m;}else if(df<-k){m=(-df-k)*.5;c[i+1]-=m;c[i]+=m;}
    }
    c[0]*=.96;c[n-1]*=.96;
    if(mx>=o.L&&mx<=o.R&&my>o.top-C.maxPile-8&&my<o.top+6&&Math.abs(mx-pmx)>1){
      var mc=(mx-o.L)/o.cw|0;
      for(var q=Math.max(0,mc-4);q<Math.min(n,mc+5);q++){
        if(c[q]>1.5&&crumbs.length<120)crumbs.push({x:o.L+q*o.cw,y:o.top-c[q],vx:rnd(-1.2,1.2)+(mx-pmx)*.15,vy:rnd(-1.6,-.3),l:1,s:rnd(1,2.2)});
        c[q]*=.55;
      }
    }
    for(i=0;i<n;i++){var h=c[i]-C.melt*dt;c[i]=h<0?0:h>C.maxPile?C.maxPile:h;if(c[i]>mxh)mxh=c[i];}
    if(mxh<.3)continue;
    for(var pass=0;pass<2;pass++){
      var oy=pass?0:1.3;ctx.fillStyle=pass?C.snow:C.shade;
      ctx.beginPath();ctx.moveTo(o.L,o.top+oy);
      var px=o.L,py=o.top-c[0]+oy;ctx.lineTo(px,py);
      for(i=1;i<n;i++){var nx=o.L+i*o.cw,ny=o.top-c[i]+oy;ctx.quadraticCurveTo(px,py,(px+nx)/2,(py+ny)/2);px=nx;py=ny;}
      ctx.lineTo(o.R,py);ctx.lineTo(o.R,o.top+oy);ctx.closePath();ctx.fill();
    }
  }

  // стряхнутые крошки
  ctx.fillStyle=C.snow;
  for(i=crumbs.length-1;i>=0;i--){
    var b=crumbs[i];b.vy+=.12*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=.012*dt;
    if(b.l<=0||b.y>H){crumbs.splice(i,1);continue;}
    ctx.globalAlpha=b.l;ctx.beginPath();ctx.arc(b.x,b.y,b.s,0,7);ctx.fill();
  }
  ctx.globalAlpha=1;
}
requestAnimationFrame(frame);
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
