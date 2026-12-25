/*! AF Efir v1.1: лежащий заголовок, иллюстрации дрожащей линией и красная точка для лендингов эфиров.
    В Zero Block:
    – текст с классом af-lie: ложится последнее слово, выделенное курсивом (span/em); с классом af-lie-all ложится весь заголовок, строка за строкой;
    – пустой прямоугольник (Shape) с классом af-scene-ИМЯ: внутри появляется иллюстрация.
    ИМЯ: circle (круг), tea (чай), well (колодец), sail (диван под парусом), leak (дырявое ведро).
    Класс af-still рядом: рисунок дрожит, но точка к нему не ходит;
    – картинка логотипа с классом af-logo: из неё выпадает точка.
    Настройки до подключения: window.AF_EFIR={fill:'#fcfcfc',skew:45,squash:.5} */
(()=>{
if(window.AFEfir)return;
const C=Object.assign({fill:'#fcfcfc',ink:'#1c1c1c',red:'#f63e49',fps:8,skew:45,squash:.5,hold:7000,size:14,z:980},window.AF_EFIR);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,NS='http://www.w3.org/2000/svg',TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=x=>x*x*(3-2*x);
let tick=0,bag=null,count=0;

/* ---------- дрожащая линия: контур разбит на точки, 8 раз в секунду они чуть смещаются ---------- */
const rnd=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5;return x-Math.floor(x)-.5};
const wob=(p,seed,a)=>p.map((q,i)=>{const j=i>>1,f=(i&1)/2,s=seed+(tick%4)*17,n=k=>rnd(j+k,s)*(1-f)+rnd(j+1+k,s)*f;return[q[0]+n(0)*a,q[1]+n(500)*a]});
const P=v=>v[0].toFixed(1)+' '+v[1].toFixed(1);
function curve(p,closed){let d='M'+P(p[0]);for(let i=1;i<p.length-1;i++){const a=p[i],b=p[i+1];d+='Q'+P(a)+' '+P([(a[0]+b[0])/2,(a[1]+b[1])/2])}return d+'L'+P(p[p.length-1])+(closed?'Z':'')}
function el(par,tag,at={}){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);par.append(e);return e}
const draw=o=>o.e.setAttribute('d',curve(wob(o.pts,o.seed,o.amp),o.closed));
function line(par,d,at={},amp=1.7){
  const parts=d.match(/M[^M]+/g);if(parts.length>1){const g=el(par,'g');parts.forEach(q=>line(g,q,at,amp));return{e:g}}
  const e=el(par,'path',{class:'af-ln',...at,d}),L=e.getTotalLength(),n=Math.max(3,Math.round(L/9)),pts=[];
  for(let i=0;i<=n;i++){const q=e.getPointAtLength(L*i/n);pts.push([q.x,q.y])}
  const o={e,pts,seed:count++*7+3,amp,closed:/z\s*$/i.test(d)};bag&&bag.push(o);draw(o);return o}
const move=(g,x,y,r=0,cx=0,cy=0)=>g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)} ${cx} ${cy})`);
const F={style:'fill:'+C.fill};

/* ---------- сцены: рисунок в поле 300×230, step(время, живая ли) возвращает место точки ---------- */
const S={
circle(s){const o=line(s,'M0 0L300 200'),N=72;let k=0;
  return(t,live)=>{const c=t%7;k=live&&c>3.2&&c<6.4?Math.min(1,k+.13):Math.max(0,k-(live?.2:.1));
    const e=ease(k),at=u=>{const a=u*TAU+Math.PI*.75,x=135+82*Math.cos(a),y=122+72*Math.sin(a),X=20+u*262,Y=176-u*92+Math.sin(u*TAU*1.25)*20;return[x+(X-x)*e,y+(Y-y)*e]};
    o.pts=[];for(let i=0;i<=N;i++)o.pts.push(at(i/N));return at(live?(c<3.4?(c/1.7)%1:clamp((c-3.4)/2.7)):.1)}},
tea(s){const st=[0,1,2].map(i=>line(s,`M${112+i*28} 82c-14-14 12-22 0-36s10-18 2-30`));
  line(s,'M70 100c0-14 140-14 140 0s-140 14-140 0');line(s,'M70 100c2 44 4 74 22 96 14 10 82 10 96 0 18-22 20-52 22-96');
  line(s,'M208 118c44-8 46 52-10 48');line(s,'M206 127c28-4 28 30-5 28');line(s,'M44 205c50 14 150 14 200 0');
  const g=el(s,'g');line(g,'M128 104c-6-14-22-10-24 6l0 38');line(g,'M88 148l32-2 2 40-34 1z',F);
  return(t,live)=>{const b=live?Math.sin(t*2.6)*5:0;move(g,0,b);
    st.forEach((o,i)=>{o.e.style.opacity=live?clamp((t%6)-i*1.2):.25;o.e.setAttribute('transform',`translate(0 ${(-(t*6+i*5)%8*live).toFixed(1)})`)});return[104,167+b]}},
well(s){line(s,'M84 150V48M88 150V48M216 150V48M212 150V48');line(s,'M66 54L150 14L234 54L66 54');line(s,'M78 76H232');
  const cr=el(s,'g');line(cr,'M232 76v20h16');line(s,'M66 148c0-20 168-20 168 0s-168 20-168 0');
  const id='afw'+count,cp=el(s,'clipPath',{id});el(cp,'path',{d:'M0 0H300V148H234C234 168 66 168 66 148H0Z'});
  const wrap=el(s,'g',{'clip-path':`url(#${id})`}),rope=el(wrap,'line',{class:'af-ln',x1:150,x2:150,y1:76}),b=el(wrap,'g');
  line(b,'M130 0l6 32h28l6-32z',F);line(b,'M130 0c4-24 36-24 40 0');
  line(s,'M66 148l5 66c40 14 118 14 158 0l5-66');line(s,'M69 176c50 14 112 14 162 0');line(s,'M108 164v20M150 167v20M192 164v20M88 186v24M130 190v26M172 190v26M212 186v24');
  return(t,live)=>{const c=live?(1-Math.cos(t*1.25))/2:.12,y=112+c*62;move(b,0,y);rope.setAttribute('y2',y-18);move(cr,0,0,c*720,232,76);return[150,y-3,y>150?0:1]}},
sail(s){const g=el(s,'g');line(g,'M150 128V14');line(g,'M154 20c52 22 58 62 50 92-18-6-34-6-50 0z');
  line(g,'M88 160c-4-40 8-46 62-46s66 6 62 46',F);line(g,'M150 116v42');line(g,'M88 160H212V184H88z',F);
  line(g,'M88 186c-24 4-26-46-8-46 14 0 14 20 12 46M212 186c24 4 26-46 8-46-14 0-14 20-12 46',F);
  const w=[0,1].map(()=>line(s,'M-60 0'+'q15-13 30 0t30 0'.repeat(7)));
  return(t,live)=>{const r=Math.sin(t*1.7)*4*live,y=Math.sin(t*1.7+1)*4*live;move(g,0,y,r,150,180);
    w.forEach((o,i)=>o.e.setAttribute('transform',`translate(${((t*26*(i?1.4:1)*live)%60)*-1+20} ${190+i*16})`));
    const a=r*Math.PI/180;return[150+Math.sin(a)*172,180-Math.cos(a)*172+y]}},
leak(s){line(s,'M84 66c0-16 132-16 132 0s-132 16-132 0');line(s,'M84 66l18 112c20 12 76 12 96 0l18-112');line(s,'M84 64c0-66 132-66 132 0');
  const wat=line(s,'M91 104q10-6 20 0t20 0t20 0t20 0t20 0t18 0');
  const h=[[112,150,-1],[150,166,0],[186,140,1]].map(([x,y,d])=>{line(s,`M${x-4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0-8 0`,{},.7);return line(s,`M${x+d*4} ${y+4}q${d*26} 6 ${d*34} ${212-y}`)});
  line(s,'M50 214q20-6 40 0t40 0t40 0t40 0t40 0');
  return(t,live)=>{const c=live?(t%8)/8:.1,y=c*26;wat.e.setAttribute('transform',`translate(0 ${y})`);
    h.forEach((o,i)=>{const z=o.e.style;z.strokeDasharray='9 6';z.strokeDashoffset=-t*30*live;z.opacity=live?clamp(3.4-c*3.4-i*.3+.3):.35});
    return[150+Math.sin(t)*22*live,97+y+Math.sin(t*3)*2*live]}}
};
window.AFEfir={line,el,draw,move,rnd,ease,collect(f){const o=bag,b=bag=[];f();bag=o;return b},scenes:S};

function start(){
const css=document.createElement('style');css.textContent=`.af-ln{fill:none;stroke:${C.ink};stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.af-svg{display:block;width:100%;height:auto;overflow:hidden}
.af-w{display:inline-block;white-space:nowrap}.af-w b{display:inline-block;font-weight:inherit;transform-origin:50% 84%;transition:transform 1.5s cubic-bezier(.5,0,.25,1)}.af-up .af-w b{transition-duration:.7s}
#af-dot{position:absolute;left:0;top:0;width:${C.size}px;height:${C.size}px;margin:${-C.size/2}px;border-radius:50%;background:${C.red};pointer-events:none;will-change:transform}`;
document.head.append(css);

/* ---------- сцены на странице ---------- */
const scenes=[];document.querySelectorAll('[class*="af-scene-"]').forEach(e=>{
  const n=(e.className.match(/af-scene-([a-z]+)/)||[])[1];if(!S[n])return;
  const s=el(e.querySelector('.tn-atom')||e,'svg',{viewBox:'0 0 300 230',class:'af-svg','aria-hidden':'true'}),c={s,t:0,vis:true};
  bag=c.lines=[];c.step=S[n](s);bag=null;c.pos=c.step(0,0);c.still=e.classList.contains('af-still');c.box=e.closest('.tn-group,.af-card')||e;scenes.push(c)});

/* ---------- заголовок ---------- */
let rest=null,lean=()=>0;const host=document.querySelector('.af-lie,.af-lie-all');
if(host){
  const root=host.querySelector('.tn-atom')||host,ws=[];root.setAttribute('aria-label',root.textContent.replace(/\s+/g,' ').trim());
  const last=[...root.querySelectorAll('span,em')].pop()||root;
  const walk=n=>{if(n.nodeType===3){const f=document.createDocumentFragment();n.data.split(/([ \n\t]+)/).forEach(w=>{
      if(/^[ \n\t]*$/.test(w)){f.append(w);return}const s=document.createElement('span');s.className='af-w';s.setAttribute('aria-hidden','true');
      for(const ch of w){const b=document.createElement('b');b.textContent=ch;s.append(b)}s.tired=last.contains(n);f.append(s);ws.push(s)});n.replaceWith(f)}
    else[...n.childNodes].forEach(walk)};walk(root);
  const end=ws[ws.length-1];let busy=0,k=0;
  const force=()=>{const all=host.classList.contains('af-lie-all'),tops=[...new Set(ws.map(w=>w.offsetTop))].sort((a,b)=>a-b).filter((t,i,a)=>!i||t-a[i-1]>8);
    return w=>all?(tops.length<2?1:tops.reduce((m,t,i)=>w.offsetTop>=t-8?i:m,0)/(tops.length-1)):w.tired?1:0};
  const pose=v=>{k=v;const f=force();ws.forEach(w=>{const g=f(w);[...w.children].forEach((b,i)=>{b.style.transitionDelay=i*.05+'s';const q=v*g;b.style.transform=q?`skewX(${-q*C.skew}deg) scaleY(${1-q*(1-C.squash)})`:''})})};
  const getUp=()=>{if(busy||calm)return;busy=1;host.classList.add('af-up');pose(-.08);setTimeout(()=>{host.classList.remove('af-up');pose(1);setTimeout(()=>busy=0,1900)},1300)};
  lean=()=>Math.max(0,k*force()(end));
  /* лёжа точка отъезжает от слова и опускается на строку */
  rest=()=>{const r=end.lastChild.getBoundingClientRect(),w=end.getBoundingClientRect(),q=lean();return[w.right+C.size*1.05+q*parseFloat(getComputedStyle(end).fontSize)*.2+scrollX,r.bottom-r.height*.16-C.size*(.45-q*(.45-C.squash/2))+scrollY]};
  host.style.cursor='default';AFEfir.pose=()=>pose(k||1);AFEfir.getUp=getUp;
  if(calm)pose(1);else{setTimeout(()=>pose(1),1200);host.addEventListener('pointerenter',getUp);setInterval(()=>scrollY<300&&!document.hidden&&getUp(),11000)}
}

/* ---------- точка ---------- */
if(!rest&&!scenes.length)return;
const dot=document.createElement('div');dot.id='af-dot';dot.setAttribute('aria-hidden','true');dot.style.zIndex=C.z+20;document.body.append(dot);
const logo=document.querySelector('.af-logo'),D={vx:0,vy:0,s:1,k:0},tilt=q=>`skewX(${(-q*C.skew).toFixed(1)}deg) scaleY(${(1-q*(1-C.squash)).toFixed(3)})`;let hover=null,cur=null,last=null,at=0,prev=0,acc=0,T=0;
scenes.forEach(c=>{c.box.addEventListener('pointerenter',()=>hover=c);c.box.addEventListener('pointerleave',()=>hover===c&&(hover=null))});
const pt=(s,x,y)=>{const r=s.getBoundingClientRect();return[r.left+scrollX+x*r.width/300,r.top+scrollY+y*r.height/230]};
function pick(now){
  if(rest&&scrollY<innerHeight*.35)return null;
  const seen=[];scenes.forEach(c=>{const r=c.s.getBoundingClientRect();c.m=Math.abs((r.top+r.bottom)/2-innerHeight/2);c.vis=r.bottom>-50&&r.top<innerHeight+50&&r.width>0;if(!c.still&&r.width&&r.bottom>90&&r.top<innerHeight-60)seen.push(c)});
  if(hover&&seen.includes(hover))return hover;if(!seen.length)return last;
  const best=Math.min(...seen.map(c=>c.m)),row=seen.filter(c=>c.m<best+20);
  if(!row.includes(last)||now-at>C.hold){at=now;return row[(row.indexOf(last)+1)%row.length]}return last}
function step(dt){tick++;T+=dt;scenes.forEach(c=>{if(!c.vis)return;const on=c===cur;if(on)c.t+=dt;c.pos=c.step(c.t,on?1:0);c.lines.forEach(draw)});AFEfir.tick&&AFEfir.tick(T,dt)}
function frame(now){
  const dt=Math.min(.05,(now-prev)/1000||.016);prev=now;acc+=dt;
  const c=pick(now);if(c!==cur){cur=last=c;if(c)c.t=0}
  if(acc>1/C.fps){step(acc);acc=0}
  let q;if(T<.9&&!cur&&logo){const r=logo.getBoundingClientRect();q=[r.right-r.height/2+scrollX,r.top+r.height/2+scrollY]}else q=cur?pt(cur.s,cur.pos[0],cur.pos[1]):rest?rest():pt(scenes[0].s,150,110);
  if(T>2.2)dot.style.zIndex=C.z;
  if(D.x===undefined){D.x=q[0];D.y=q[1]}
  for(let i=0;i<2;i++){const e=dt/2;D.vx+=((q[0]-D.x)*70-D.vx*13)*e;D.vy+=((q[1]-D.y)*70-D.vy*13)*e;D.x+=D.vx*e;D.y+=D.vy*e}
  D.s+=((cur&&cur.pos[2]===0?0:1)-D.s)*.25;
  D.k+=((cur||T<.9?0:lean())-D.k)*Math.min(1,dt*3.5);
  dot.style.transform=`translate(${D.x.toFixed(1)}px,${D.y.toFixed(1)}px) scale(${D.s.toFixed(2)}) ${tilt(D.k)}`;requestAnimationFrame(frame)}
step(0);
if(calm){const q=rest?rest():pt(scenes[0].s,...scenes[0].pos);dot.style.transform=`translate(${q[0]}px,${q[1]}px) ${tilt(lean())}`}else requestAnimationFrame(frame);
}
const go=()=>(document.fonts?document.fonts.ready:Promise.resolve()).then(start);
document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go();
})();
