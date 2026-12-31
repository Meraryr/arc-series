// Paper III v1.0 · printed summaries and explicit calculations only.
(()=>{
const $=s=>document.querySelector(s), tau=2*Math.PI, {sin,cos,abs,sqrt}=Math;
const gold='#edc182',blue='#8abaf5',teal='#6ecfba',white='#f6ecda',rust='#e38871',dim='#aab6c7';
const colors=[teal,blue,gold,rust,'#c2a8e8'],five=[0,1,2,3,4];
function surface(el){
  const c=ArcInk.context(el);
  function draw(t){
    const w=el.clientWidth,h=el.clientHeight,d=Math.min(3,devicePixelRatio);
    if(!w||!h)return;
    if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){
      el.width=Math.round(w*d);el.height=Math.round(h*d);
    }
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
    function line(points,color,width=1){
      c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    function dot(x,y,r,color,glow=0){
      c.shadowBlur=glow*d;c.shadowColor=color;c.fillStyle=color;
      c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.shadowBlur=0;
    }
    function text(s,x,y,color=dim,align='left',size=11){
      c.textAlign=align;c.font=size+'px "Space Mono",ui-monospace,SFMono-Regular,Menlo,monospace';c.fillStyle=color;c.fillText(s,x,y);
    }
    function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
    function ring(x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=1;c.stroke()}
    t({w,h,c,line,dot,text,rect,ring});
  }
  return draw;
}
const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const card=$('#figure-equation'),hover=matchMedia('(hover:hover) and (pointer:fine)');
let current,delay;
function hide(){
  clearTimeout(delay);
  if(current){
    current.setAttribute('aria-describedby',current.dataset.desc);
    current.closest('figure')?.querySelector('[data-eq]').setAttribute('aria-expanded','false');
  }
  current=null;card.hidden=true;
}
function inspect(el,title,formula,note,getValue){
  el.dataset.desc=el.getAttribute('aria-describedby')||'';
  const button=el.closest('figure')?.querySelector('[data-eq]');
  function sync(){if(current===el)card.lastElementChild.textContent=getValue()}
  function show(){
    hide();current=el;card.firstChild.textContent=title;
    katex.render(formula,card.children[1],{displayMode:false});
    card.children[2].textContent=note;sync();card.hidden=false;
    el.setAttribute('aria-describedby',(el.dataset.desc+' figure-equation').trim());
    button?.setAttribute('aria-expanded','true');
    const r=el.getBoundingClientRect(),a=card.offsetHeight,top=$('.hud-bar').getBoundingClientRect().bottom+8;
    card.style.left=Math.max(10,Math.min(innerWidth-10-card.offsetWidth,r.left+(r.width-card.offsetWidth)/2))+'px';
    card.style.top=Math.max(top,r.top-a-9>=top?r.top-a-9:Math.min(innerHeight-a-10,r.bottom+8))+'px';
  }
  let start;
  el.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY,current===el];hide()});
  el.addEventListener('pointercancel',()=>{start=null});
  el.addEventListener('pointerup',e=>{
    if(start&&!start[2]&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)<7)show();
    start=null;
  });
  function offer(e){
    if(el.id!=='organelle'&&hover.matches&&e.pointerType==='mouse'&&!e.buttons&&current!==el){
      clearTimeout(delay);delay=setTimeout(show,220);
    }
  }
  el.addEventListener('pointermove',e=>{
    if(start&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>7)start=null;
  });
  el.addEventListener('pointerenter',offer);
  el.addEventListener('pointermove',offer);
  el.addEventListener('pointerleave',e=>{clearTimeout(delay);if(hover.matches&&e.pointerType==='mouse'&&current===el)hide()});
  el.addEventListener('focus',()=>{if(!start&&el.matches(':focus-visible'))show()});
  el.addEventListener('blur',()=>{if(current===el)hide()});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='?')current===el?hide():show()});
  if(button)button.onclick=()=>current===el?hide():show();
  return sync;
}
document.addEventListener('pointerdown',e=>{if(e.target!==current&&!e.target.closest('[data-eq]'))hide()},true);
window.addEventListener('scroll',hide,{passive:true});
window.addEventListener('resize',hide);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});

// Lamellar profiles after Jans Fig. 6 and Picard Fig. 2. Coordinates are schematic.
// A single rigid view transform acts AFTER the curved body is constructed.
const hero=$('#organelle'),paint=surface(hero);
const homeYaw=.39,homeRoll=.59;
let isolated=false,orbit=0,settle=0;
let yaw=homeYaw,roll=homeRoll,elapsed=0;
const degrees=a=>Math.round(Math.atan2(sin(a),cos(a))*360/tau);
const syncHero=inspect(hero,'View geometry · Membrane rotation',
 String.raw`p'=R_y(\theta)R_x(\phi)\,p`,
 'The same rotation applies to both membranes and every crista. Local changes in spacing are illustrative.',
 ()=> 'Yaw '+degrees(yaw)+'° · Roll '+degrees(roll)+'°');
const radius=u=>sqrt(Math.max(0,1-u**4))*(.91+.06*sin(6*u));
const wall=.854;
// Schematic blend of lamellar profiles, not a segmentation. Each entry
// gives the axial position, signed reach (two mouths when zero), tilt,
// and half-width. A blind ridge closes to one point inside the matrix.
const sheets=[
 [-.842, .53,-.23,.42],[-.706,-.83,.12,.52],[-.546,0,-.05,.49],
 [-.412,0,.17,.58],[-.279,.61,.38,.43],[-.124,0,.24,.56],
 [.039,-.81,-.15,.61],[.186,-.56,-.27,.39],[.324,0,-.08,.52],
 [.49,.78,.05,.59],[.643,0,.24,.49],[.799,-.57,.41,.4]
].map(([u,reach,tilt,width],i)=>{
  const mouth=reach?[0]:[0,36];
  const mesh=sample(24,s=>{
    const a=tau*s;
    return sample(36,t=>{
      const f=reach?abs(reach):1,dir=reach<0?-1:1;
      const v=dir*(1-2*t*f);
      const start=1-Math.exp(-11*t*t*4);
      const end=reach?sqrt(Math.max(0,1-t**5)):1-Math.exp(-44*(1-t)**2);
      const neck=.063+.02*cos(i*3+t);
      const flare=start*end;
      const halfWidth=neck*(reach?end:1)+width*flare*(.91+.09*sin(8*t+i));
      const drift=start*(reach?1:end);
      const z=halfWidth*sin(a)+.064*sin(t*5+i)*drift;
      const y=v*sqrt(wall*wall-z*z);
      const angle=tilt+.16*drift*sin(t*4.1+i*.64);
      const Y=y*cos(angle)-z*sin(angle),Z=z*cos(angle)+y*sin(angle);
      // Neighboring folds share a smooth bend, with local differences at the ridge.
      const bend=.061*sin(3.8*u+3.1*Y+1.4*Z)+.02*sin(6.1*Y-2*u+Z);
      const thick=(.012+.012*start)*(reach?end:1);
      const x=u+bend+.014*drift*sin(7*t+i+3*z)+thick*cos(a);
      return [x,Y,Z];
    });
  });
  return {mesh,mouth,col:[1,4,7,10].includes(i)?blue:teal};
});
// Local, staggered approach and separation. No travelling excitation,
// prescribed biological period, junction fusion or internal angular motion.
function approach(t,offset,duration){
 const q=(t-offset+29)%29/duration;
 return q<1?sin(Math.PI*q)**2:0;
}
function shift(i,t){
 const pair=Math.floor(i/2);
 const d=approach(t,[12,-1,6,19,1,15][pair],5+pair%3)
       +.61*approach(t,[0,10,20,4,16,-2][pair],6);
 return (i%2?-1:1)*.006*d;
}
function organelle(){
 paint(({w,h,c,line,ring})=>{
   const m=Math.min(w,h*1.15);
   c.translate(w/2,h*.475);
   for(let i=0;i<3;i++)ring(0,0,m*(.27+i*.056),'#96bade1c');
   for(let i=0;i<80;i++){
     const a=i*tau/80,r=m*.382;
     line([[cos(a)*r,sin(a)*r],[cos(a)*(r-(i%5?3:8)),sin(a)*(r-(i%5?3:8))]],'#deb57553');
   }
   c.rotate(-.44);
   const cs=cos(yaw),sn=sin(yaw),ca=cos(roll),sa=sin(roll);
   function project(u,v,d){
     const x=.456*u,r=.224*radius(u),y=r*v+.046*cos(4*u),z=r*d;
     const b=y*sa+z*ca;
     return [m*(x*cs+b*sn),m*(y*ca-z*sa),(b*cs-x*sn)/.32];
   }
   const radial=c.createRadialGradient(0,0,0,0,0,m*.49);
   radial.addColorStop(0,'#22515e65');radial.addColorStop(.7,'#15395338');radial.addColorStop(1,'#12233800');
   c.fillStyle=radial;c.fillRect(-m,-m,2*m,2*m);
   const shell=(u,a,r=1)=>project(u,r*cos(a),r*sin(a));
   // Camera-facing halves determine ink density only.
   function envelope(front){
     const side=(front===(cs>=0)?0:Math.PI)-roll;
     for(let j=1;j<48;j++){
       const u=-cos(j*Math.PI/48),major=j%4===0;
       const path=sample(36,t=>shell(u,side+Math.PI*t));
       spectralInk(c,path,front?gold:blue,major?1.08:.74,
         (front?(major?.31:.135):.48)+.30*abs(u)**5,6);
     }
     for(let i=0;i<32;i++){
       const a=i*tau/32,depth=sin(a+roll)*cs;
       if((depth>=0)!==front)continue;
       spectralInk(c,sample(80,t=>shell(-cos(Math.PI*t),a)),front?gold:blue,
         .86,front?.14+.43*(1-depth)**2:.43,8);
     }
   }
   if(!isolated)envelope(false);
   // Keep a section of inner boundary membrane around each opening.
   // The first contour reuses the junction vertices exactly.
   function collar(row){
     const cx=(row[0][0]+row[12][0])/2;
     const angle=Math.atan2(row[0][2],row[0][1]);
     const rings=sample(isolated?9:3,t=>row.map(([u,y,z],j)=>{
       const a=tau*j/24;
       const theta=Math.atan2(z,y);
       const gap=Math.atan2(sin(theta-angle),cos(theta-angle));
       const phi=theta+t*(Math.sign(gap)*(isolated?.54:.23)*abs(sin(a))-gap);
       return shell(u+t*(cx+(isolated?.17:.046)*cos(a)-u),phi,wall);
     }));
     for(const path of rings)spectralInk(c,path,isolated?blue:teal,.82,isolated?.68:.41,4);
     for(let j=0;j<24;j+=isolated?1:3)spectralInk(c,rings.map(r=>r[j]),isolated?blue:teal,.85,.56,3);
   }
   if(isolated){
     const [x,y]=project(.039,-.12,0);
     c.scale(1.73,1.73);c.translate(-x,-y);
   }
   const layers=sheets.map(({mesh,col,mouth},i)=>{
     if(isolated&&i!==6)return null;
     const dx=shift(i,elapsed);
     const local=mesh.map(row=>row.map(([u,y,z],k)=>{
       const v=(k-18)/18;
       return [u+dx*(.32+.68*v*v),y,z];
     }));
     const rows=local.map(row=>row.map(p=>project(...p)));
     return {col,mouth,local,rows,depth:rows[0][18][2]};
   }).filter(Boolean);
   layers.sort((a,b)=>a.depth-b.depth);
   for(const {col,rows,local,mouth} of layers){
     const patch=k=>collar(local.map(r=>r[k]));
     for(const k of mouth)if(rows[0][k][2]<0)patch(k);
     // Composite the front of each thin sheet over the more distant sheets.
     // This keeps the axial view from summing a dozen transparent grids.
     const facingFactor=-sn;
     const outline=rows[6].concat(rows[18].slice().reverse());
     c.beginPath();
     for(const [x,y] of outline)c.lineTo(x,y);
     c.closePath();
     c.fillStyle='rgba(9,24,33,'+(.18+.70*abs(sn))+')';c.fill();
     // Soft depth cue across the face, retaining the spectral line drawing.
     const near=rows[6][18][2]>rows[18][18][2]?6:18;
     const far=24-near;
     const tint=c.createLinearGradient(...rows[far][18].slice(0,2),...rows[near][18].slice(0,2));
     tint.addColorStop(0,col+'0d');tint.addColorStop(.68,col+'46');tint.addColorStop(1,col+'17');
     c.fillStyle=tint;c.fill();
     const [x,y]=rows[0][18],r=m*.113;
     const wash=c.createRadialGradient(x,y,0,x,y,r);
     wash.addColorStop(0,col+'24');wash.addColorStop(1,col+'00');
     c.fillStyle=wash;c.fillRect(x-r,y-r,2*r,2*r);
     const cross=k=>rows.map(row=>row[k]);
     for(let k=2;k<36;k+=3)spectralInk(c,cross(k),col,.84,.52,4);
     rows.slice(0,-1).forEach((row,k)=>{
       const rim=k===6||k===18;
       const facing=facingFactor*cos(k*tau/24);
       if(!isolated&&!rim&&k%2)return;
       spectralInk(c,row,col,rim?1.53:.86,rim?.99:.58+.25*facing,6);
     });
     for(const k of mouth){
       if(rows[0][k][2]>=0)patch(k);
       if(isolated)line(cross(k),gold,1.65);
       spectralInk(c,cross(k),isolated?white:teal,.88,.86,4);
     }
   }
   if(isolated)return;
   for(let j=0;j<16;j++){
     const a=tau*j/16;
     spectralInk(c,sample(72,t=>shell(-cos(t*Math.PI),a,wall)),teal,.76,.28,6);
   }
   envelope(true);
   for(const a of [-roll,Math.PI-roll]){
     for(const [r,col,width] of [[1,gold,1.35],[wall,teal,1.05]]){
       const edge=sample(120,t=>shell(-cos(t*Math.PI),a,r));
       c.globalAlpha=.18+.82*abs(cs);
       line(edge,col+'30',4);
       line(edge,col,width);c.globalAlpha=1;
     }
   }
 });syncHero();
}
// Each instrument owns its playback state. No accumulated catch-up after scrolling.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function motion(canvas,advance,onPlay=()=>{}){
  const panel=canvas.closest('figure,.model'),btn=panel.querySelector('[data-run]');
  let playing=false,visible=false,request=0,last=null;
  function frame(now){
    request=0;
    if(last===null)last=now;
    if(now-last>=1000/30-1){
      const dt=Math.min(.1,(now-last)/1000);
      last=now;advance(dt);
    }
    schedule();
  }
  function schedule(){
    if(!playing||!visible||document.hidden){
      cancelAnimationFrame(request);request=0;last=null;
    }else if(!request)request=requestAnimationFrame(frame);
  }
  function set(run,ended=false){
    playing=run;
    if(canvas===hero){
      btn.title=run?'Pause motion':'Resume motion';
      btn.setAttribute('aria-label',btn.title);
    }else btn.textContent=run?'Pause':ended?'Replay':'Play';
    const result=panel.querySelector('.result');
    if(result)result.setAttribute('aria-live',playing?'off':'polite');
    schedule();
  }
  btn.onclick=()=>{if(!playing)onPlay();set(!playing)};
  reduced.addEventListener('change',()=>{if(reduced.matches)set(false)});
  document.addEventListener('visibilitychange',schedule);
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.25;schedule();
  },{threshold:[0,.25]}).observe(canvas);
  set(!reduced.matches);
  return set;
}
let origin;
hero.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  origin={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,roll};
  hero.setPointerCapture(e.pointerId);
});
hero.addEventListener('pointermove',e=>{
  if(origin?.id!==e.pointerId)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
  if(Math.hypot(dx,dy)<5&&!origin.drag)return;
  origin.drag=true;
  yaw=origin.yaw+dx*.009;roll=origin.roll+dy*.01;
  organelle();
});
function release(e){
  if(e.pointerId!==origin?.id)return;
  settle=2;origin=null;
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])hero.addEventListener(event,release);
const fold=$('#fold');
let savedView;
function setFold(on){
  if(on)savedView=[yaw,roll];
  isolated=on;
  [yaw,roll]=on?[.58,.91]:savedView||[homeYaw,homeRoll];
  fold.textContent=on?'Whole view':'One fold';
  hero.closest('.model').classList.toggle('isolated',on);
  $('#view-note').textContent=on?'Gold opening · Blue inner boundary membrane':'Drag to rotate · Tap for math';
  settle=2;organelle();
}
fold.onclick=()=>setFold(!isolated);
$('#home').onclick=()=>{savedView=null;orbit=elapsed=0;setFold(false)};
hero.onkeydown=e=>{
  settle=2;
  if(e.key==='Home')return $('#home').click();
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.2:.2;
  else roll+=e.key==='ArrowUp'?-.14:.14;
  organelle();
};
new ResizeObserver(organelle).observe(hero);window.addEventListener('arc-theme',()=>organelle());
motion(hero,dt=>{
  if(origin)return;
  elapsed=(elapsed+dt)%29;
  // A bounded change of camera angle, shared by shell and attached folds.
  settle=Math.max(0,settle-dt);
  const next=orbit+dt*.32*Math.max(0,1-settle);
  yaw+=.26*(sin(next)-sin(orbit));
  roll+=.24*(sin(next*.72)-sin(orbit*.72));
  orbit=next;
  organelle();
});

const slowdown=40;
const tours={
  genome:[0,1875,9],
  kinetics:[0,1,8],
  mode:[1,5,8]
};
// Repaint annotations from the existing state, without calling refresh or advancing time.
const annotationFonts = document.fonts && Promise.all([
  document.fonts.load('400 12px "Space Mono"', '42 Hz · −'),
  document.fonts.load('700 12px "Space Mono"'),
  document.fonts.load('400 16px "Space Grotesk"'),
  document.fonts.load('500 32px "Space Grotesk"')
]).then(() => document.fonts.ready).catch(() => undefined);
function lab(id,formula,note,model,draw){
  const root=$('#'+id+'-lab'),el=root.querySelector('canvas'),input=root.querySelector('input');
  const result=root.querySelector('.result'),paint=surface(el),key=input.name;
  let state,time=0,elapsed=0,reference=0,manual=false;
  const sync=inspect(el,root.querySelector('.prov-badge').textContent,formula,note,
    ()=>id==='length'?'42 / '+state.ratio.toFixed(2)+'² = '+state.f.toFixed(2)+' Hz · '+(state.f/slowdown).toFixed(2)+' cycles/s on screen':
      root.querySelector('output').textContent+' · '+result.textContent);
  const render=()=>paint(ctx=>draw(ctx,state,time));
  function refresh(){
    state=model(+input.value);state.control=+input.value;state.reference=reference;
    root.querySelector('output').textContent=input.value+input.dataset.unit;
    result.textContent=state.summary;render();sync();
  }
  const tour=tours[id];
  const driven=!!tour||id==='drift';
  const initial=input.value;
  let clock=+input.value;
  function takeControl(){
    if(driven){manual=true;play(false)}
  }
  const play=motion(el,dt=>{
    if(tour){
      elapsed+=dt;
      const [start,end,duration]=tour;
      const u=Math.min(1,elapsed/duration);
      if(id==='mode')input.value=1+Math.min(4,Math.floor(u*5));
      else if(id==='kinetics')input.value=u<.65?u/.65:1-(u-.65)/.35*(1-Number(initial));
      else input.value=start+u*(end-start);
      if(u===1){play(false,true);manual=true}
      if(+input.value!==state.control)refresh();
    }else if(id==='drift'){
      // 20 s is a whole number of turns for every printed frequency.
      clock=(clock+dt/slowdown)%20;
      input.value=clock.toFixed(3);refresh();
    }else{
      // Integrate phase so changing the rate never jumps the oscillator.
      reference=(reference+dt*42/slowdown)%1;state.reference=reference;
      time=(time+dt*(id==='length'?state.f/slowdown:1/4))%1;
      render();
    }
  },()=>{
    if(tour&&manual){elapsed=0;manual=false}
    if(id==='drift')clock=+input.value;
  });
  function apply(values,reset=true){
    takeControl();input.value=values[key];
    if(reset)time=reference=0;
    refresh();
  }
  input.addEventListener('pointerdown',takeControl);
  input.oninput=()=>{takeControl();refresh()};
  root.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>apply({[key]:b.dataset.set},false));
  Publication.instrument(root.id,()=>({[key]:+input.value}),apply);
  if (annotationFonts) annotationFonts.then(render);
  refresh();new ResizeObserver(render).observe(el);window.addEventListener('arc-theme',()=>render());

}
const tex=String.raw;
lab('phase',tex`R=\left|\tfrac15\sum_{j=0}^4 e^{ij\delta}\right|`,
 'Each trace advances by δ. The dots show phases, the chords join pairs and the gold vector has length R.',
 lag=>{
   const a=lag*tau/360;
   const re=five.reduce((s,j)=>s+cos(j*a),0)/5,im=five.reduce((s,j)=>s+sin(j*a),0)/5;
   return {a,re,im,summary:'R = '+Math.hypot(re,im).toFixed(3)+' · Mean amplitude '+(100*Math.hypot(re,im)).toFixed(1)+'%'};
 },({w,h,text,line,dot,ring},s,time)=>{
   const x0=43,end=w*.54,step=(h-84)/6;
   const cx=w*.775,cy=h*.48,r=Math.min(w*.178,h*.316);
   const points=five.map(i=>[cx+r*cos(tau*time+i*s.a),cy-r*sin(tau*time+i*s.a)]);
   ring(cx,cy,r,'#aabae070');
   ring(cx,cy,r/2,'#aabae025');
   line([[cx-r,cy],[cx+r,cy]],'#ffffff27');
   for(const i of five){
     for(let j=0;j<i;j++)line([points[i],points[j]],'#8abaf555');
     line([[cx,cy],points[i]],colors[i]+'92');
     dot(...points[i],3.8,colors[i],8);
   }
   const tip=[cx+r*(s.re*cos(tau*time)-s.im*sin(tau*time)),
              cy-r*(s.re*sin(tau*time)+s.im*cos(tau*time))];
   line([[cx,cy],tip],gold,2.6);dot(...tip,4,white,9);
   text('Mean vector',cx,cy+r+27,gold,'center');
   text('CHANNELS',13,23);text('1 turn / 4 s',w-16,23,gold,'right');
   for(let i=0;i<6;i++){
     const y=48+i*step+(i===5?22:0),color=i===5?gold:colors[i];
     text(i===5?'Mean':'0'+(i+1),10,y+4,color);
     line([[x0,y],[end,y]],'#ffffff29');
     const curve=sample(150,u=>{
       const a=tau*(time+u-1);
       return [x0+u*(end-x0),y-step*.43*(i===5?s.re*sin(a)+s.im*cos(a):sin(a+i*s.a))];
     });
     for(let j=0;j<curve.length;j+=2)line([[curve[j][0],y],curve[j]],color+'43');
     line(curve,color,i===5?2.6:1.5);
     dot(...curve.at(-1),3.7,color,9);
   }
   text('Earlier',x0,h-13);text('Now',end,h-13,white,'right');
 });
const classifications=[
 'mtDNA periodicity · Elongated geometry, spectral decoupling',
 'Compartment kinetics · Spherical geometry, propagating modes',
 'Oscillatory coherence · Layered geometry, cross-cellular coherence'
];
const scales=document.querySelectorAll('.scale-row button');
scales.forEach((b,i)=>b.onclick=()=>{
  scales.forEach(item=>item.setAttribute('aria-pressed',String(item===b)));
  $('#classification').textContent='FREE · '+classifications[i];
});
scales[0].click();
document.querySelectorAll('.source3').forEach(host=>{
  const frame=host.querySelector('.plate3'),img=frame.querySelector('img');
  let raster,original=false;
  function update(){
    if(!host.open||!img.naturalWidth)return;
    if(!raster){
      raster=PublishedFigures.raster(img,host.id);
      if(raster===img)return;
      raster.setAttribute('role','img');raster.setAttribute('aria-label',img.alt);
      frame.append(raster);
    }
    raster.hidden=original;img.hidden=!original;
  }
  PublishedFigures.switcher(host,frame,on=>{original=on;update()});
  host.addEventListener('toggle',update);img.addEventListener('load',update);
});
const periods=[312,625,938];
lab('genome',tex`\theta_P(x)=2\pi\,\frac{x\bmod P}{P}`,
 'The remainder gives the distance in bp since the last complete cycle of period P.',
 x=>({x,summary:'Remainders · '+periods.map(p=>x%p).join(' / ')+' bp'}),
 ({w,h,c,line,text,ring,dot},s)=>{
   const L=19,R=w-82,X=x=>L+(R-L)*x/3750;
   const zoom=w>500?30:23;
   const cx=(R+w)/2;
   text('Distance · bp',L,24);text('Phase',cx,24,gold,'center');
   periods.forEach((p,i)=>{
     const y=h*(.235+i*.268),col=colors[i],amp=h*.066;
     text(p+' bp',L,y-amp-7,col);
     line([[L,y],[R,y]],'#ffffff30');
     for(let j=0;j*p<=3750;j++)line([[X(j*p),y-amp],[X(j*p),y+amp]],col+'36');
     // Orthographic winding: sin gives the same ordinate as the phase dial.
     // Behind the cursor, show the radial projection onto the distance axis.
     for(let j=0;j<=130;j++){
       const x=s.x*j/130,t=tau*x/p;
       line([[X(x),y],[X(x),y-amp*sin(t)]],col+'49',1);
     }
     for(let j=1;j<=5;j++){
       spectralInk(c,sample(300,u=>{
         const t=tau*3750*u/p;
         return [X(u*3750),y-amp*(1-.105*j)*sin(t),cos(t)];
       }),col,1,.45,4);
     }
     const wave=sample(600,u=>[X(u*3750),y-amp*sin(tau*3750*u/p)]);
     line(wave,col+'84',1.4);
     line(sample(320,u=>[X(u*s.x),y-amp*sin(tau*s.x*u/p)]),col,1.9);

     const a=tau*s.x/p;
     ring(cx,y,zoom,col+'85');
     const turn=tau*(s.x%p)/p;
     line(sample(64,u=>[cx+(zoom+4)*cos(turn*u),y-(zoom+4)*sin(turn*u)]),col,2);
     text((s.x%p)+' bp',cx,y+zoom+18,col,'center',10);
     const tip=[cx+zoom*cos(a),y-zoom*sin(a)];
     c.setLineDash([2,4]);
     line([[X(s.x),y-amp*sin(a)],tip],col+'7a');c.setLineDash([]);
     line([[cx,y],tip],col,2);dot(...tip,3.4,col,7);
     dot(X(s.x),y-amp*sin(a),4,white,10);
   });
   line([[X(s.x),39],[X(s.x),h-35]],gold,1.3);
   [0,1875,3750].forEach(x=>text(x,X(x),h-14,dim,'center'));
 });
lab('kinetics',tex`\Delta f=\max(1,7-5c)\;\mathrm{Hz}`,
 'The limits are 42.8 Hz ± Δf. The dotted line marks the fitted score. The gold slice follows your selection.',
 score=>{
   const half=Math.max(1,7-5*score);
   return {score,half,summary:'±'+half.toFixed(2)+' Hz · '+(42.8-half).toFixed(2)+'–'+(42.8+half).toFixed(2)+' Hz'};
 },({w,h,c,text,line,dot,rect},s)=>{
   const X=v=>44+(w-69)*v,Y=f=>41+(h-110)*(51-f)/16;
   text('Frequency · Hz',12,21);text('c = '+s.score.toFixed(3),w-16,21,gold,'right');
   for(let f of [36,39,42.8,46,49]){
     line([[X(0),Y(f)],[X(1),Y(f)]],'#ffffff22');
     text(f,36,Y(f)+4,dim,'right');
   }
   c.beginPath();
   for(const [v,f] of [[0,49.8],[1,44.8],[1,40.8],[0,35.8]])c.lineTo(X(v),Y(f));
   c.closePath();c.fillStyle='#6aafdc26';c.fill();c.strokeStyle=blue;c.stroke();
   // Section the exact window at evenly spaced coherence scores. The
   // ellipses are display depth, spanning exactly the printed bounds.
   for(let j=0;j<=30;j++){
     const v=j/30,dx=Math.min(12,w*.026),half=Math.max(1,7-5*v);
     spectralInk(c,sample(72,u=>[X(v)+dx*sin(tau*u),Y(42.8+half*cos(tau*u)),sin(tau*u)]),
       v<=s.score?teal:blue,1.1,v<=s.score?.8:.34);
   }
   for(let j=-4;j<=4;j++)
     line([[X(0),Y(42.8+7*j/5)],[X(1),Y(42.8+2*j/5)]],blue+'47');
   c.setLineDash([3,5]);line([[X(.506),Y(51)],[X(.506),Y(35)]],white);
   line([[X(0),Y(42.8)],[X(1),Y(42.8)]],teal);c.setLineDash([]);
   const x=X(s.score),top=Y(42.8+s.half),bottom=Y(42.8-s.half);
   const rad=Math.min(15,w*.037);
   c.beginPath();c.ellipse(x,(top+bottom)/2,rad,(bottom-top)/2,0,0,tau);
   c.fillStyle='#edc1824d';c.fill();c.strokeStyle=gold;c.lineWidth=1.6;c.stroke();
   for(const [v,y] of [[42.8+s.half,top],[42.8-s.half,bottom]]){
     text(v.toFixed(2),x+(s.score>.58?-9:9),y+(y===top?-7:15),white,s.score>.58?'right':'left');
   }
   line([[x,top],[x,bottom]],gold,2);
   [top,bottom].forEach(y=>dot(x,y,4.5,gold,10));dot(x,Y(42.8),3.3,white);
   [0,.25,.5,.75,1].forEach(v=>text(v,X(v),h-43,dim,'center'));
   text('Composite coherence',w/2,h-15,white,'center');
 });
const spectrum=[4.370,.532,.097,.001,0],loadings=[.492,.471,.446,.494,.350];
const trace=spectrum.reduce((a,b)=>a+b,0);
lab('mode',tex`S_k=\frac{\sum_{i=1}^k\lambda_i}{\mathrm{tr}(C)}`,
 'The denominator is 5. Column heights show first-mode coefficients. Each loop shows cumulative trace through one more mode. The strip shows the retained fraction.',
 k=>{
   const fraction=spectrum.slice(0,k).reduce((a,b)=>a+b,0)/trace;
   return {k,fraction,summary:'λ'+k+' = '+spectrum[k-1].toFixed(3)+' · Retained '+(fraction*100).toFixed(2)+'%'};
 },({w,h,c,text,line,dot,rect},s)=>{
   const L=15,R=w-15,W=R-L,d=W/5,B=h*.31;
   text('First-mode coefficients',L,22,dim);
   line([[L,B],[R,B]],'#ffffff50');
   five.forEach(i=>{
     const x=L+(i+.5)*d,col=i===4?gold:teal,y=B-loadings[i]*h*.39;
     // A ruled column ends at the printed coefficient, common zero baseline.
     const r=.31*d;
     for(let j=0;j<13;j++){
       const z=j/12;
       line(sample(42,t=>[x+r*cos(t*tau),B+(y-B)*z+3*sin(t*tau)]),col+(j===12?'ff':'62'),j===12?1.7:.8);
     }
     for(let j=0;j<12;j++){
       const a=j*tau/12;
       spectralInk(c,sample(40,t=>[x+r*cos(a+t*2),B+(y-B)*t+3*sin(a+t*2),sin(a+t*2)]),col,1,.8);
     }
     text(loadings[i].toFixed(3),x,y-8,col,'center');
     text(['PM','ER',w<450?'Endo':'Endosome','Golgi','Mito'][i],x,B+18,white,'center');
   });
   // Five cumulative sums. Each winding ends at exactly S_j.
   const cx=w*.26,cy=h*.55,r=Math.min(w*.20,h*.116);
   let sum=0;
   five.forEach(j=>{
     sum+=spectrum[j]/trace;
     const layer=(j-2)*h*.039;
     const orbit=t=>[cx+r*sin(t*tau),cy+layer-r*.42*cos(t*tau),-cos(t*tau)];
     line(sample(100,orbit),'#6982a04f',1);
     if(j>=s.k)return;
     const col=[gold,teal,blue,rust,white][j];
     for(let k=0;k<6;k++){
       spectralInk(c,sample(128,t=>{
         const [x,y,z]=orbit(t*sum);return [x,y+k,z];
       }),col,1.1,k===0?1:.75,8);
     }
     dot(...orbit(sum).slice(0,2),2.6,col,6);
   });
   text('k = '+s.k,w*.54,cy-43,white);
   text('Trace retained',w*.54,cy-21,dim);
   text((100*s.fraction).toFixed(2)+'%',w*.54,cy+6,gold,'left',w<340?19:23);
   text((s.fraction*trace).toFixed(3)+' / 5',w*.54,cy+27,white);
   const y=h*.719;
   rect(L,y,W,6,'#354455');rect(L,y,W*s.fraction,6,gold);
   five.forEach(i=>{
     const x=L+(i+.5)*d;
     const col=i<s.k?gold:dim;
     if(i===s.k-1)rect(x-.47*d,h*.744,.94*d,h*.211,'#efc07a23');
     text('λ'+(i+1),x,h*.80,col,'center');
     text(spectrum[i].toFixed(3),x,h*.86,col,'center');
     text((spectrum[i]*20).toFixed(2)+'%',x,h*.927,col,'center',w<345?10:11);
   });
 });
lab('length',tex`f=42\left(L_0/L\right)^2\,\mathrm{Hz}`,
 'The fixed ends set a half-wave. Gold follows the selected frequency. The dotted wave stays at 42 Hz. Both use 1/40 speed.',
 delta=>{
   const ratio=1+delta/100,f=42/ratio**2;
   return {ratio,f,summary:f.toFixed(2)+' Hz · '+(f/42).toFixed(2)+'× reference rate · '+(f<38.33?'Below':f>47.27?'Above':'Inside')+' window'};
 },({w,h,c,text,line,dot,rect},s,phase)=>{
   const mid=w/2,Y=h*.32,W=w*.69*s.ratio,X=mid-W/2;
   text('L / L₀ = '+s.ratio.toFixed(2),16,25,gold,'left',13);
   text('1/40 speed',w-16,25,dim,'right');
   const shape=(u,a)=>[X+u*W,Y-sin(Math.PI*u)*h*.158*a];
   const wave=a=>sample(84,u=>shape(u,a));
   for(let j=-4;j<=4;j++)line(wave(j/4),abs(j)===4?'#8abaf584':'#8abaf526');
   // Sections of the fixed-end envelope and the instantaneous displacement.
   for(let j=1;j<25;j++){
     const u=j/25;
     const H=sin(Math.PI*u)*h*.158;
     spectralInk(c,sample(40,q=>[X+u*W+H*.15*sin(tau*q),Y-H*cos(tau*q),sin(tau*q)]),blue,1,.49,5);
   }
   const a=cos(tau*phase);
   for(let j=1;j<13;j++)line(wave(a*j/13),gold+'55',1);
   c.beginPath();
   for(const [x,y] of wave(a))c.lineTo(x,y);
   c.closePath();c.fillStyle='#edc18225';c.fill();
   c.setLineDash([3,4]);
   line(wave(cos(tau*s.reference)),teal,2);
   c.setLineDash([]);
   line(wave(a),gold,2.3);
   dot(...shape(.5,a),4.7,white,10);
   for(const x of [X,X+W]){
     line([[x,Y-26],[x,Y+26]],teal,2);dot(x,Y,4,white,10);
   }
   text('··· 42 Hz',mid-13,h*.55,teal,'right');
   text('━ '+s.f.toFixed(2)+' Hz',mid+6,h*.55,gold);
   const y=h*.765,x=f=>24+(w-48)*(f-25)/45;
   for(let j=0;j<75;j++){
     const f=25+.6*j;
     const height=Math.abs(f-s.f)<.6?20:6;
     rect(x(f),y-height,1,height*2,f>=38.33&&f<=47.27?teal:'#465972');
   }
   rect(x(38.33),y-20,x(47.27)-x(38.33),40,'#61c2aa40');
   line([[24,y],[w-24,y]],dim);
   for(let i=30;i<=70;i+=10){line([[x(i),y-4],[x(i),y+4]],dim);text(i,x(i),y+34,dim,'center')}
   line([[x(s.f),y-29],[x(s.f),y+18]],gold,2);dot(x(s.f),y,5,gold,12);
   text('Kinetic interval · 38.33–47.27 Hz',mid,h-15,teal,'center');
 });
lab('drift',tex`\theta_i=2\pi f_i t,\quad\Delta f_i=f_i-42.8`,
 'Phase drift is Δfᵢ × t turns. Dots mark the 42.8 Hz reference.',
 t=>({t,summary:'Water '+(-1.45*t).toFixed(2)+' turns · Domain ≈ '+(-.8*t).toFixed(2)+' turns'}),
 ({w,h,c,text,line,dot,ring},s)=>{
   const left=w<480?79:112,right=w-81,mid=w-37;
   const r=Math.min(24,h*.057),amp=r*.79;
   text('1/40 speed',12,23,dim);text('··· 42.8 Hz',right,23,white,'right');
   text('Phase',mid,23,dim,'center');
   const routes=['mtDNA','Kinetics','Tissue','Domain','Water'];
   [42.8,42.8,42.8,42,41.35].forEach((f,i)=>{
     const a=tau*f*s.t,y=34+(i+.5)*(h-52)/5,col=[teal,blue,gold,rust,colors[4]][i];
     text(routes[i],12,y-3,col);text(f+' Hz',12,y+13,dim);
     line([[left,y],[right,y]],'#ffffff2d');
     // A fixed time window, ending at the current model time. The endpoint
     // and the hand share exactly the same vertical projection.
     const trace=hz=>sample(150,u=>[left+u*(right-left),y-amp*cos(tau*hz*(s.t+(u-1)*.05))]);
     // Amplitude projection, with a separate signed phase-offset arc.
     for(let j=0;j<=96;j++){
       const u=j/96,t=tau*f*(s.t+(u-1)*.05),x=left+u*(right-left);
       line([[x,y],[x,y-amp*cos(t)]],col+'60',1);
     }
     for(let k=1;k<5;k++){
       spectralInk(c,sample(100,u=>{
         const t=tau*f*(s.t+(u-1)*.05);
         return [left+u*(right-left),y-(1-.18*k)*amp*cos(t),sin(t)];
       }),col,.95,.58);
     }
     const refAngle=tau*42.8*s.t,delta=tau*((f-42.8)*s.t%1);
     if(delta)line(sample(80,u=>[mid+(amp+5)*sin(refAngle+u*delta),y-(amp+5)*cos(refAngle+u*delta)]),col,2.5);
     for(let k=0;k<24;k++){
       const angle=tau*k/24;
       line([amp+8,amp+(k%6?10:13)].map(q=>[mid+q*sin(angle),y-q*cos(angle)]),col+'a0');
     }
     if(i<3){
       const next=34+3*(h-52)/5;
       if(!i){
         line([[left-6,34],[left-6,next-4]],teal+'85',1.2);
         text('Equal phase',left,next-5,teal,'left',10);
       }
     }
     if(i===3)line([[12,y-(h-52)/10],[w-12,y-(h-52)/10]],'#edc18242');
     if(f!==42.8){
       const base=trace(42.8),drifting=trace(f);
       // Shade the actual instantaneous projection difference at fixed times.
       for(let k=0;k<150;k++){
         const [x,y]=base[k],b=drifting[k][1];
         line([[x,y],[x,b]],col+'87',1.6);
       }
       text(((f-42.8)*s.t).toFixed(2)+' turns',left,y+amp+15,col,'left',10);
       c.setLineDash([3,4]);line(base,'#f6ecda96',1.4);c.setLineDash([]);
     }
     line(trace(f),col,1.9);
     const endY=y-amp*cos(a);
     dot(right,endY,3.1,col,6);
     ring(mid,y,amp,col+'8c');
     const tip=[mid+sin(a)*amp,endY];
     line([[right,endY],tip],col+'58');
     line([[mid,y],tip],col,2);dot(...tip,3.6,col,8);
     dot(mid,y,1.8,white);
     if(f!==42.8){
       const ref=tau*42.8*s.t;
       dot(mid+sin(ref)*(amp+5),y-cos(ref)*(amp+5),2.1,white);
     }
   });
 });
engraveDirectory((i,path,core)=>{
  if(i===0)periods.forEach((p,j)=>{
    for(let m=-3;m<=3;m++)path(t=>[8+184*t,42+(25+m)*sin(t*tau*1875/p)],colors[j],m?.26:1,m?.8:1.65,180);
  });
  if(i===1)for(let j=0;j<=22;j++){
    const u=j/22;
    path(t=>[18+164*u+10*cos(t*tau),42+4.6*(7-5*u)*sin(t*tau)],j===11?gold:teal,j===11?1:.58,j===11?2:1);
  }
  if(i===2){
    let sum=0;
    five.forEach(j=>{
      sum+=spectrum[j]/trace;
      for(let m=0;m<4;m++)path(t=>[100+61*sin(t*tau*sum),18+11*j+m-12*cos(t*tau*sum)],j?colors[j]:gold,m?.5:1);
    });
  }
  if(i===3)for(let j=0;j<28;j++){
    const a=j*tau/28;
    path(t=>[9+182*t+8*cos(a)*sin(Math.PI*t),42+32*sin(a)*sin(Math.PI*t)],j<14?gold:blue,.6);
  }
  if(i===4)[42.8,42.8,42.8,42,41.35].forEach((f,j)=>{
    const x=20+j*40,a=tau*(f-42.8)*.34;
    for(let k=1;k<=4;k++)path(t=>[x+k*4.6*cos(t*tau),42+k*4.6*sin(t*tau)],colors[j],k===4?1:.42);
    path(t=>[x+t*17*sin(a),42-t*17*cos(a)],colors[j],1,2);
    core(x+17*sin(a),42-17*cos(a),white);
  });
});

})();
