// Paper IV · April 2026. Display and gesture helpers follow the approved Paper III template.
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
      c.shadowBlur=glow*d;c.shadowColor=glow?color:"transparent";c.fillStyle=color;
      c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.shadowBlur=0;
    }
    function text(s,x,y,color=dim,align='left',size=11){
      c.textAlign=align;c.font=size+'px ' + arcMono;c.fillStyle=color;c.fillText(s,x,y);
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
    if(el.id!=='architecture'&&hover.matches&&e.pointerType==='mouse'&&!e.buttons&&current!==el){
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

const hero=$('#architecture'),paint=surface(hero);
let angle=.34,cycle=0,tilt=0,spin=0,ramp=1;
inspect(hero,'Conceptual · Regime architecture',String.raw`\mathcal A=\mathcal G\circ\mathcal S\circ\mathcal R`,
  'Closed paths represent BOUND patterns. The teal path represents FREE. The center marks the fused THRESHOLD classification.',()=> '15 findings · 4 scales · 35 bridges');
function architecture(){
  paint(({w,h,c,line,dot,ring})=>{
    c.save();
    const m=Math.min(w,h*1.09);
    c.translate(w/2,h*.485);
    for(const r of [.282,.38,.417])ring(0,0,r*m,'#a0b9db27');
    for(let j=0;j<120;j++){
      const t=j*tau/120,r=.417*m;
      line([[r*cos(t),r*sin(t)],[(r-(j%5?3:9))*cos(t),(r-(j%5?3:9))*sin(t)]],j%5?'#e5bb792e':'#e5bb7991',.75);
    }
    const yaw=tilt+.36*sin(spin),ca=cos(angle),sa=sin(angle),cx=cos(yaw),sx=sin(yaw);
    function xyz(x,y,z){
      const u=x*ca-y*sa,v=x*sa+y*ca,d=z*cx+v*sx;
      const k=m/(1-.48*d);
      return [k*u,k*(v*cx-z*sx),d];
    }
    c.globalCompositeOperation='lighter';
    // Three bundles of closed paths. Illumination travels along the path parameter.
    for(let j=0;j<3;j++){
      const a=j*tau/3-Math.PI/2,col=[gold,rust,blue][j];
      function loop(u,b){
        const t=tau*u,r=.167+.048*cos(b+3*t);
        const x=.189+r*cos(t),y=(.142+.033*sin(b+3*t))*sin(t);
        return xyz(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),.105*sin(2*t)+.042*sin(b+3*t));
      }
      for(let i=0;i<21;i++){
        const b=i*tau/21;
        c.globalAlpha=i%5===0?.6:.24;
        line(sample(124,u=>loop(u,b)),col,.85);
      }
      for(let i=0;i<40;i++){
        c.globalAlpha=.21;
        line(sample(20,v=>loop(i/40,v*tau)),col,.7);
      }
      const loc=cycle+j/3;
      for(let i=0;i<10;i++){
        c.globalAlpha=(10-i)*.09;
        line(sample(8,u=>loop(loc-.011*(i+u),0)),white,2.2);
      }
      const p=loop(loc,0);
      c.globalAlpha=1;dot(p[0],p[1],3.1,white,10);
    }
    // One open field passing through the center.
    const field=(u,b)=>{
      const x=(u-.5)*.96;
      return xyz(x,.115*sin(x*9)+.032*sin(b+x*19),.12*sin(x*8)+.028*cos(b+x*19));
    };
    for(let j=0;j<18;j++){
      c.globalAlpha=j%4?.26:.72;
      line(sample(140,u=>field(u,tau*j/18)),teal,.95);
    }
    for(let j=0;j<3;j++){
      const u=(cycle+j/3)%1,p=field(u,0);
      c.globalAlpha=Math.min(1,8*u,8*(1-u));dot(p[0],p[1],3,teal,14);
    }
    c.globalAlpha=1;
    const g=c.createRadialGradient(0,0,0,0,0,.14*m);
    g.addColorStop(0,'#ffe4acdc');g.addColorStop(.3,'#d5925038');g.addColorStop(1,'#d5925000');
    dot(0,0,.14*m,g);ring(0,0,m*.052,gold);dot(0,0,4,white,12);
    c.restore();
  });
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
  set.active=()=>playing;
  return set;
}
let origin;
hero.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  origin={id:e.pointerId,x:e.clientX,y:e.clientY,angle,tilt};
  hero.setPointerCapture(e.pointerId);
});
hero.addEventListener('pointermove',e=>{
  if(origin?.id!==e.pointerId)return;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
  if(Math.hypot(dx,dy)<5&&!origin.drag)return;
  origin.drag=true;
  angle=origin.angle+dx*.015;tilt=origin.tilt+dy*.012;
  architecture();
});
function release(e){
  if(e.pointerId!==origin?.id)return;
  if(origin.drag)ramp=0;
  origin=null;
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])hero.addEventListener(event,release);
$('#home').onclick=()=>{angle=.34;cycle=tilt=spin=ramp=0;architecture()};
hero.onkeydown=e=>{
  if(e.key==='Home')return $('#home').click();
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();ramp=0;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowLeft'?-.2:.2;
  else tilt+=e.key==='ArrowUp'?-.14:.14;
  architecture();
};
new ResizeObserver(architecture).observe(hero);window.addEventListener('arc-theme',()=>architecture());
motion(hero,dt=>{
  if(!origin){
    ramp=Math.min(1,ramp+dt/1.8);
    const eased=ramp*ramp*(3-2*ramp);
    angle+=dt*eased*tau/68;spin+=dt*eased*tau/32;
  }
  cycle=(cycle+dt/9)%1;architecture();
});

// Markowitz et al., Table 2, in printed order. Variant index, allele,
// short label, BioVU OR, UK Biobank OR, phenotype label.
const ids=['rs11751024','rs9357092','rs3749147','rs8176645','rs3758348'];
const rows=[
 [0,'A','Psoriasis',1.67,1.32,'Psoriasis'],
 [0,'C','Celiac',2.89,1.68,'Celiac disease'],
 [0,'C','T1D · renal',3.78,1.88,'Type 1 diabetes with renal manifestations'],
 [0,'C','T1D · eye',3.16,1.80,'Type 1 diabetes with ophthalmic manifestations'],
 [0,'C','MS',1.92,1.40,'Multiple sclerosis'],
 [1,'G','MS',1.79,1.36,'Multiple sclerosis'],
 [2,'A','Gout group',1.52,1.11,'Gout and other crystal arthropathies'],
 [2,'A','Gout',1.45,1.14,'Gout'],
 [3,'A','Acute PHD',1.95,1.30,'Acute pulmonary heart disease'],
 [3,'A','PHD',1.36,1.30,'Pulmonary heart disease'],
 [3,'A','DVT',1.65,1.46,'Deep vein thrombosis'],
 [3,'A','Embolism',1.60,1.27,'Other venous embolism and thrombosis'],
 [4,'C','DVT',1.64,1.39,'Deep vein thrombosis']
];
const patterns=[
 ['Triadic loop','BOUND','Self-stabilizing loop'],
 ['Lachnospiraceae','FREE','Field-based regulation'],
 ['rs11751024','BOUND','Heart–Liver–Gut axis'],
 ['PD-1 / TCR','BOUND','Immune phase gating'],
 ['Fused system','THRESHOLD','15 findings across four scales']
];
const tex=String.raw;
// Optional narrated steps reuse the instrument clock, including its viewport gate.
const finding=[
  'The triadic loop is BOUND. Four findings yield two bridges.',
  'Lachnospiraceae alone is FREE. Follow the open teal path.',
  'The Heart–Liver–Gut pattern is BOUND even with open-line geometry.',
  'The immune pattern completes the three BOUND classifications.',
  'Together, 15 findings return THRESHOLD. Dimension rises to 9 while spectral share falls below all four individual runs.'
];
const dimension=i=>i===4?'9':'3–4';
function lab(name,formula,note,read,draw,steps){
  const root=$('#'+name+'-lab'),el=root.querySelector('canvas'),input=root.querySelector('input');
  const output=root.querySelector('output'),result=root.querySelector('.result'),paint=surface(el);
  const total=+input.max,key=input.name;
  let i=0,progress=0,ended=false,guiding=false;
  const living=name==='patterns'||name==='fusion';
  const scene={time:0,turn:0,fuse:0,focus:[1,0,0,0,0]};
  let sequence=true,drag=null;
  function pose(k){
    scene.fuse=k*(i===4)+(1-k)*scene.fuse;
    scene.focus=scene.focus.map((v,j)=>k*(j===i)+(1-k)*v);
  }
  const guide=root.querySelector('[data-guide]'),caption=root.querySelector('.guide-copy');
  function narrate(){
    if(!guide)return;
    guide.textContent=guiding?'Restart guide':'Explore the Finding';
    root.querySelector('[data-step]').textContent=guiding?'Step '+(i+1)+' of '+total:'';
    caption.hidden=!guiding;
    caption.textContent=guiding?steps[i]:'';
  }
  const sync=inspect(el,root.querySelector('.prov-badge').textContent,formula,note,()=>result.textContent);
  const render=()=>paint(g=>draw(g,i,progress,scene));
  function refresh(){
    i=+input.value-1;
    if(living && (reduced.matches||!play.active()))pose(1);
    output.textContent=(i+1)+' / '+total;
    result.textContent=read(i);
    input.setAttribute('aria-valuetext',result.textContent);
    narrate();
    sync();render();
  }
  const play=motion(el,dt=>{
    if(living){
      scene.time+=dt;
      pose(1-Math.exp(-dt*1.9));
      if(!sequence){render();return}
    }
    progress+=dt/(guiding?4.6:total>10?1.35:3.1);
    if(progress<1){render();return}
    if(i===total-1){progress=1;ended=true;
      if(living&&!reduced.matches)sequence=false;
      else play(false,true);
      render();
      if(guiding){
        guiding=false;
        guide.textContent='Explore the Finding';
        root.querySelector('[data-step]').textContent='Complete';

      }
      return}
    progress=0;input.value=i+2;refresh();
  },()=>{
    if(living&&!sequence)return;
    if(ended||i===total-1&&progress===1){input.value=1;refresh()}
    if(ended||progress>=1)progress=0;
    ended=false;
  });
  if(guide)guide.onclick=()=>{
    sequence=true;guiding=true;ended=false;progress=0;input.value=1;play(true);refresh();
  };
  const stop=()=>{
    guiding=false;narrate();
    if(living)sequence=false;
    if(!living||reduced.matches)play(false);
    progress=1;ended=false;render();
  };
  if(living){
    // Horizontal drags orbit the display. Vertical gestures remain native scroll.
    el.addEventListener('pointerdown',e=>{
      if(e.isPrimary)drag={x:e.clientX,y:e.clientY,angle:scene.turn};
    });
    el.addEventListener('pointermove',e=>{
      if(!drag||!e.isPrimary)return;
      const dx=e.clientX-drag.x;
      if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;
      if(!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);
      scene.turn=drag.angle+dx*5/el.clientWidth;
      render();
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      el.addEventListener(event,()=>{drag=null});
    el.addEventListener('keydown',e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();scene.turn+=e.key==='ArrowLeft'?-.24:.24;render();
      }
    });

  }
  function apply(state){stop();input.value=state[key];refresh()}
  input.onpointerdown=stop;
  input.oninput=()=>apply({[key]:input.value});
  root.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>apply({[key]:b.dataset.set}));
  Publication.instrument(root.id,()=>({[key]:+input.value}),apply);
  if(reduced.matches)progress=1;
  if(living)root.querySelector('[data-reset]').addEventListener('click',()=>{
    sequence=true;scene.time=scene.turn=progress=0;pose(1);render();
  });
  arcTypeReady.then(render);
  refresh();new ResizeObserver(render).observe(el);window.addEventListener('arc-theme',()=>render());
}
lab('variants',tex`d(v)=\sum_{j=1}^{13}\mathbf{1}[v_j=v]`,
 'Count the table rows for the selected variant. ',
 i=>{
   const count=rows.filter(r=>r[0]===i).length;
   return ids[i]+' · '+count+' of 13 rows · '+(100*count/13).toFixed(1)+'%';
 },({w,h,c,text,line,dot,rect,ring},i,progress)=>{
   const L=w<500?91:w*.29,R=w<500?w-113:w*.66;
   text('VARIANT',L-5,24,dim,'right');text('ALLELE / TRAIT',R+9,24);
   const y=j=>48+(h-81)*j/12,anchor=k=>58+k*(h-105)/4;
   rows.forEach(([k,a,label],j)=>{
     const col=colors[k],active=k===i;
     const point=u=>[L+(R-L)*u,anchor(k)+(y(j)-anchor(k))*u*u*(3-2*u)];
     // One anchored ribbon per row. The filaments have no separate endpoints.
     const width=active?7:3;
     for(let m=-4;m<=4;m++){
       if(!active&&m%2)continue;
       const ribbon=sample(58,t=>{
         const [x,v]=point(t);
         return [x,v+width*m/4*sin(t*Math.PI)*(.7+.3*cos(t*tau+j))];
       });
       line(ribbon,col+(active?(m?'75':'ff'):(m?'32':'87')),m?.85:1.5);
     }
     if(active){
       const head=Math.min(1,1.25*progress);
       const light=c.createLinearGradient(L,0,R,0);
       light.addColorStop(Math.max(0,head-.35),col+'00');light.addColorStop(head,white);
       line(sample(48,t=>point(t*head)),light,1.7);
       dot(...point(head),3.4,white,8);
       rect(R+5,y(j)-10,w-R-5,20,col+'17');
     }
     dot(R,y(j),2.8,col);
     text(a+'  '+label,R+8,y(j)+4,active?col:dim,'left',w<380?10:11);
   });
   five.forEach(k=>{
     const col=k===i?colors[k]:dim;
     if(k===i){
       const n=rows.filter(r=>r[0]===k).length;
       for(let m=0;m<n;m++)ring(L,anchor(k),9+m*2.8,col+'ae');
       text(n+' / 13',L-12,anchor(k)+21,col,'right',10);
     }
     dot(L,anchor(k),k===i?5:3,col,k===i?9:0);
     text(ids[k],L-11,anchor(k)+4,col,'right',w<500?11:14);
   });
 });
$('#compare').onclick=()=>{
  const k=+$('#variant').value-1;
  const input=$('#pair');
  input.value=rows.findIndex(r=>r[0]===k)+1;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  $('#odds-lab').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  input.focus({preventScroll:true});
};
const contrast=i=>Math.log(rows[i][3]/rows[i][4]);
lab('odds',tex`\Delta=\ln(\mathrm{OR}_{B}/\mathrm{OR}_{UK})`,
 'The segment shows the log contrast between cohorts.',
 i=>{
   const [k,a,,b,u,label]=rows[i];
   return ids[k]+' ('+a+') · '+label+' · '+b.toFixed(2)+' / '+u.toFixed(2)+' · Δ = '+contrast(i).toFixed(3);
 },({w,h,c,text,line,dot,rect},i,progress)=>{
   const L=w<490?94:150,R=w-20,x=v=>L+(R-L)*Math.log2(v)/2,y=j=>55+(h-119)*j/12;
   const [, , ,B,U]=rows[i];
   text('UK '+U.toFixed(2),10,21,blue);
   text('Δ '+contrast(i).toFixed(3),w/2,21,white,'center');
   text('BioVU '+B.toFixed(2),w-10,21,gold,'right');
   // Both vertical guides share the original log axis.
   for(const [v,col] of [[U,blue],[B,gold]]){
     line([[x(v),30],[x(v),y(i)]],col+'ad',1.1);
     line([[x(v)-4,30],[x(v)+4,30]],col,2);
   }
   for(const v of [1,1.5,2,3,4]){
     line([[x(v),36],[x(v),h-46]],'#cee1f126');text(v,x(v),h-28,dim,'center');
   }
   text('Odds ratio · log scale',w/2,h-9,dim,'center');
   rows.forEach(([,a,label,b,u],j)=>{
     if(i===j)rect(0,y(j)-12,w,24,'#c5975024');
     text(label+' '+a,L-9,y(j)+4,i===j?white:dim,'right',w<450?10:12);
     const tint=c.createLinearGradient(x(u),0,x(b),0);
     tint.addColorStop(0,blue);tint.addColorStop(1,gold);
     // Constant thickness across rows. Only horizontal extent encodes contrast.
     for(let m=-3;m<=3;m++){
       c.globalAlpha=m?(i===j?.55:.22):.95;
       line(sample(32,t=>[x(u)+(x(b)-x(u))*t,y(j)+m*1.65*sin(t*Math.PI)]),tint,m?1:1.6);
     }
     c.globalAlpha=1;
     if(i===j)line([[x(u),y(j)],[x(u)+(x(b)-x(u))*progress,y(j)]],gold,3);
     for(const [v,col] of [[b,gold],[u,blue]])dot(x(v),y(j),i===j?5:3,i===j?col:col+'bd',i===j?8:0);
   });
 });
// Paper IV §2.3, Tables 1–2 and Figure 2. Each line is a separate run.
const runs=[
  {n:4,b:2,e:.480,confidence:.729,geometry:'Clusters',stability:.995,scales:3},
  {n:4,b:3,e:.386,confidence:.813,geometry:'Clusters',stability:.9995,scales:2},
  {n:3,b:0,e:.552,confidence:.773,geometry:'Open line',stability:.969,scales:2},
  {n:4,b:1,e:.426,confidence:.751,geometry:'Clusters',stability:.999,scales:3},
  {n:15,b:35,e:.277,confidence:.630,geometry:'Open line',stability:.9996,scales:4}
];
const runLabel=i=>i===4?'Fused':'P'+(i+1);
function compareRun(){
  const input=$('#run');
  input.value=$('#pattern').value;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  $('#fusion-lab [data-run]').focus({preventScroll:true});
  $('#fusion-lab').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
}
$('#compare-run').onclick=()=>{
  $('#pattern').dispatchEvent(new Event('input'));
  compareRun();
};
lab('fusion',tex`D_B=\frac{B}{N},\quad N>0`,
 'B counts bridges and N counts findings. Each bar shows the reported leading spectral share.',
 i=>{
   const {n,b,e}=runs[i];
   return runLabel(i)+' · '+b+' / '+n+' = '+(b/n).toFixed(3)+' bridges per finding · d '+dimension(i)+' · E = '+e.toFixed(3);
 },cascadeScene);
lab('patterns',tex`\Gamma=(\mathcal G\circ\mathcal S\circ\mathcal R)(X)`,
 'Each result comes from a separate ARC V9.2 run.',
 i=>{
   const r=runs[i];
   return runLabel(i)+' · '+patterns[i][1]+' '+r.confidence.toFixed(3)+' · '+r.geometry+' · Stability '+r.stability+' · '+r.scales+' scales · '+r.b+' bridges · d '+dimension(i)+' · E '+r.e.toFixed(3);
 },
 architectureScene,finding);
// Camera-space strokes are split into depth bands. The display clock and blend
// affect only projection and lighting, never the selected ARC record.
function optics({c,line,dot}){
  function bloom(x,y,r,color,intensity){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.globalAlpha=intensity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;
  }
  function filament(points,color,light,width=1){
    // Third coordinate is normalized depth, positive toward the observer.
    for(let a=0;a<points.length-1;a+=8){
      const z=points[Math.min(a+4,points.length-1)][2];
      c.globalAlpha=Math.min(1,light*(.59+.38*z));
      line(points.slice(a,a+9),color,width*(.88+.26*z));
    }
    c.globalAlpha=1;
  }
  function shell(x,y,r,t,color,intensity,core=false){
    bloom(x,y,1.65*r,color,.19*intensity);
    const yaw=t*.62,tilt=.58+.49*sin(t*.46);
    const ca=cos(yaw),sa=sin(yaw),cb=cos(tilt),sb=sin(tilt);
    const count=core?28:19;
    for(let j=0;j<count;j++){
      const v=tau*j/count;
      const curve=sample(80,u=>{
        const a=tau*u,b=v+.55*sin(3*a+t);
        const radius=core?.69+.31*cos(3*a+v+t):.88+.12*cos(4*a+v+t);
        const X=radius*cos(a),Y=radius*sin(a)*cos(b),Z=radius*sin(a)*sin(b);
        const h=X*ca+Z*sa,k=Z*ca-X*sa,z=Y*sb+k*cb;
        const scale=r/(1-.15*z);
        return [x+scale*h,y+scale*(Y*cb-k*sb),z];
      });
      filament(curve,j%6?color:white,intensity*(j%6?.79:.58),j%6?.91:1.22);
    }
    bloom(x,y,r*.31,color,.68*intensity);
    dot(x,y,1.6+intensity,white,7);
  }
  return {bloom,filament,shell};
}
function architectureScene(g,i,p,{time:t,turn,fuse:f,focus}){
  const {w,h,c,text,ring,line}=g,{shell,bloom,filament}=optics(g);
  const x=w/2,y=(h-94)*.502,R=Math.min(w*.312,(h-113)*.318);
  const phase=t*.76+turn;
  const col=i===4?gold:i===1?teal:rust;
  for(const k of [.52,1,1.39])ring(x,y,k*R,'#a3c6e51a');
  line([[0,y],[w,y]],'#aed1f112');line([[x,8],[x,2*y]],'#aed1f112');
  c.save();c.globalCompositeOperation='lighter';
  bloom(x,y,R*1.6,blue,.045+f*.055);
  const core=R*(.14+.455*f);
  // An open phase ribbon wraps behind and in front of the gold volume.
  const layer=(front)=>{
    for(let k=-7;k<=7;k++){
      const wave=sample(112,u=>{
        const l=2*u-1,angle=phase*1.55-6.6*l+k*.105;
        const env=Math.exp(-7*l*l);
        const z=cos(angle);
        const v=(.22+.10*focus[1]+f*.34*env)*sin(angle)+k*.009*cos(5*l+phase);
        return [x+l*w*.51,y+R*v/(1-.14*z),z];
      });
      if((wave[56][2]>0)===front)
        filament(wave,k===0?'#afffe5':teal,(k===0?.97:.50)*(.52+.48*focus[1]+.3*f),k===0?1.9:1);
    }
  };
  layer(false);
  // Concentric braided envelope appears only in the fused composition.
  if(f>.005){
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      filament(sample(112,u=>{
        const b=u*tau,twist=3*b+a+phase;
        const r=R*f*(.78+.17*cos(twist));
        return [x+r*cos(b),y+r*sin(b),sin(twist)];
      }),j%3?gold:blue,.48*f,1.1);
    }
  }
  shell(x,y,core,phase*1.7,gold,.68+.32*f,true);
  layer(true);
  const labels=[];
  [0,2,3].forEach((j,k)=>{
    const a=k*tau/3+f*1.047+.12*sin(phase*.56)+.22*sin(turn);
    const z=sin(a+phase*.5),d=R*(1+.07*f)/(1-.06*z);
    const X=x+d*sin(a),Y=y-d*cos(a);
    const r=R*(.34+.10*focus[j]-.075*f)*(1+.09*z);
    shell(X,Y,r,phase+j*2,rust,.55+.45*focus[j]+.28*f);
    labels.push([j,X,Y,r]);
  });
  c.restore();
  for(const [j,X,Y,r] of labels){
    const yy=j===2?Y+r+15:Y-r-7;
    text('P'+(j+1),X,Math.max(16,Math.min(h-102,yy)),i===j?white:rust,'center',12);
  }
  text('P2 · FREE',14,23,teal,'left',11);
  text(patterns[i][0]+' · '+patterns[i][1],x,h-77,col,'center',w<340?13:16);
  line([[16,h-60],[w-16,h-60]],'#efcc8b34');
  const r=runs[i];
  [r.b,dimension(i),r.e.toFixed(3)].forEach((v,k)=>{
    const X=w*(k+.5)/3;
    text(['Bridges',i===4?'Dimension':'d range','Share E'][k],X,h-40,dim,'center');
    text(String(v),X,h-15,[blue,white,gold][k],'center',18);
  });
}

function cascadeScene(g,i,p,{time,turn,fuse}){
  const {w,h,c,text,line,rect,ring}=g,{filament,bloom}=optics(g);
  const {n,b}=runs[i],mid=w/2,y=h*.283,span=w*.364;
  const t=time*.83+turn,r=Math.min(w*.177,h*.15)*(.72+.28*fuse);
  const color=j=>j===4?gold:j===1?teal:rust;
  text(n+' findings',15,25,color(i),'left',13);
  text(b+' bridges',w-15,25,blue,'right',13);
  c.save();c.globalCompositeOperation='lighter';
  // Each strand is a tally. The apertures carry no node or scale identities.
  for(const sign of [-1,1]){
    const x=mid+span*sign;
    bloom(x,y,1.35*r,blue,.13);
    for(let j=0;j<4;j++){
      const radius=r*(1+.052*j);
      filament(sample(96,u=>[x+radius*.37*cos(u*tau),y+radius*sin(u*tau),cos(u*tau)]),
        j?blue:gold,j?.44:1,1.1);
    }
  }
  bloom(mid,y,r*1.55,gold,.23*fuse);
  for(let j=0;j<b;j++){
    const v=tau*j/b;
    const strand=sample(112,u=>{
      const a=v+t+u*(3.1+fuse*3.9+.6*sin(t)),z=cos(a);
      const rad=r*(1-(.72-.21*fuse)*sin(Math.PI*u));
      return [mid+(2*u-1)*span+rad*.37*z,
        y+rad*sin(a)+.35*r*sin(tau*u)*sin(t*.8),z];
    });
    filament(strand,blue,b>4?.82:1,b>4?1.18:2.7);
    const at=Math.floor(94*(.5+.5*sin(t*1.7+v)));
    filament(strand.slice(at,at+18),j%4?teal:white,.88,1.6);
  }
  c.restore();
  if(!b)text('No bridges',mid,y+4,dim,'center',13);
  text(runLabel(i)+' · '+patterns[i][1],15,h*.519,color(i));
  text((i===4?'Dimension ':'d range ')+dimension(i),w-15,h*.519,white,'right');
  line([[15,h*.55],[w-15,h*.55]],'#efcc8b34');
  text('Spectral share E',15,h*.60,white);
  text('B/N = '+(b/n).toFixed(3),w-15,h*.60,blue,'right');
  const start=62,end=w-72;
  runs.forEach((r,j)=>{
    const Y=h*(.658+j*.071),bar=(end-start)*r.e/.6;
    if(j===i)rect(6,Y-14,w-12,28,'#e3bd7614');
    text(runLabel(j),15,Y+4,j===i?white:dim);
    rect(start,Y-3,end-start,6,'#27333e');
    rect(start,Y-3,bar,6,color(j)+(j===i?'ff':'90'));
    if(j===i)ring(start+bar,Y,5,white);
    text(r.e.toFixed(3),w-15,Y+4,j===i?color(j):dim,'right',12);
  });
  text('0',start,h-7,dim,'center');text('0.6',end,h-7,dim,'center');
}
// Example only. Start by distributing edges over low-degree vertices.
// Then exchange one edge per step to concentrate links in the first group.
const nodes=Array.from({length:15},(_,i)=>i);
const group=i=>Math.floor(i/4);
const pairs=nodes.flatMap(i=>nodes.filter(j=>j>i&&group(i)!==group(j)).map(j=>[i,j]));
function degree(edges){
  const d=nodes.map(()=>0);
  for(const [a,b] of edges){d[a]++;d[b]++}
  return d;
}
function layouts(){
  let edges=[];
  for(let n=0;n<35;n++){
    const d=degree(edges);
    const score=([a,b])=>d[a]+d[b];
    edges.push(pairs.filter(p=>!edges.includes(p)).sort((a,b)=>score(a)-score(b))[0]);
  }
  const all=[edges];
  for(let n=1;n<=15;n++){
    const d=degree(edges);
    const next=pairs.find(p=>!edges.includes(p));
    const score=([a,b])=>d[a]+d[b];
    const drop=edges.filter(p=>p[0]>=4).sort((a,b)=>score(a)-score(b))[0];
    edges=edges.filter(p=>p!==drop).concat([next]);
    all.push(edges);
  }
  return all.map(edges=>({edges,d:degree(edges)}));
}
const examples=layouts();
lab('bridges',tex`\bar d=\frac{2|E|}{|V|}=\frac{70}{15}`,
 'Each undirected link contributes two ends.',
 i=>'35 links · Mean degree 4.67 · Maximum '+Math.max(...examples[i].d)+' · Minimum '+Math.min(...examples[i].d),
 ({w,h,text,line,dot,ring},i,progress)=>{
   const {edges,d}=examples[i],hub=d.indexOf(Math.max(...d));
   const cx=w/2,cy=h*.48,r=Math.min(w*.39,h*.35);
   const point=k=>{
     const t=tau*(k+.5)/15-Math.PI/2;
     return [cx+r*cos(t),cy+r*sin(t)];
   };
   text('15 VERTICES',14,24);text('35 LINKS',w-14,24,dim,'right');
   for(let j=0;j<4;j++){
     line(sample(40,v=>{
       const t=(4*j+.09+v*((j===3?3:4)-.18))/15*tau-Math.PI/2;
       return [cx+(r+16)*cos(t),cy+(r+16)*sin(t)];
     }),colors[j]+'ae',2);
   }
   for(const [a,b] of edges){
     const [x,y]=point(a),[u,v]=point(b),on=a===hub||b===hub;
     const arc=t=>[(1-t)**2*x+2*t*(1-t)*cx+t*t*u,(1-t)**2*y+2*t*(1-t)*cy+t*t*v];
     line(sample(36,arc),on?gold+'bd':'#8abaf543',on?1.55:1);
     if(on)dot(...arc(a===hub?progress:1-progress),2,gold,4);
   }
   nodes.forEach(k=>{
     const q=point(k);
     dot(...q,3+d[k]*.6,k===hub?white:colors[group(k)],k===hub?12:0);
     if(k===hub)ring(...q,13,gold);
   });
   text('Highlighted degree  '+d[hub],cx,h-14,gold,'center');
 });
engraveDirectory((i,path,core)=>{
  if(i<2)rows.forEach(([k,,,b,u],j)=>{
    const y=7+j*5.8;
    if(i===0){
      const a=10+k*16;
      path(t=>[16+166*t,a+(y-a)*t*t*(3-2*t)],colors[k],.91,1.35);
      core(16,a,colors[k],2.7);core(182,y,colors[k],1.8);
    }else{
      const x=v=>6+94*Math.log2(v);
      path(t=>[x(u)+(x(b)-x(u))*t,y],dim,.74,1.3,1);
      core(x(u),y,blue);core(x(b),y,gold);
    }
  });
  if(i===2){
    for(let j=0;j<9;j++)path(t=>[6+188*t,42+14*sin(t*tau*1.5+j*.15)],teal,.6);
    for(const [x,y,r,col] of [[100,21,18,rust],[51,58,19,rust],[149,58,19,rust],[100,54,11,gold]]){
      for(let j=0;j<10;j++){
        const a=j*Math.PI/10;
        path(t=>[x+r*(cos(a)*sin(t*tau)+.5*sin(a)*cos(t*tau)),y+r*(sin(a)*sin(t*tau)-.5*cos(a)*cos(t*tau))],col,.68,.9);
      }
    }
  }
  if(i===3)runs.forEach(({e},j)=>{
    const x=17+41*j;
    for(let m=-4;m<=4;m++)path(t=>[x+14*cos(t*tau),42+56*e*sin(t*tau)+m*cos(t*tau)],j===4?gold:j===1?teal:rust,.59);
    core(x,42-56*e,white);
  });
});

// Source graphics are native-size rasters. Transfer colors along each
// antialiased ink ramp without moving pixels or extracting numerical data.
const paper=[18,40,76],obsidian=[11,16,22];
const inks=[
  [[39,120,62],[110,207,186]],[[180,60,40],[227,136,113]],
  [[180,120,20],[237,193,130]],[[212,175,55],[246,206,144]],
  [[232,238,248],[230,234,239]],[[255,255,255],[246,236,218]]
];
function transfer(img){
  const view=document.createElement('canvas');
  view.width=img.naturalWidth;view.height=img.naturalHeight;
  view.setAttribute('role','img');view.setAttribute('aria-label',img.alt);
  const ctx=view.getContext('2d');
  ctx.drawImage(img,0,0);
  const frame=ctx.getImageData(0,0,view.width,view.height),px=frame.data;
  const cache=new Map();
  for(let i=0;i<px.length;i+=4){
    const key=(px[i]<<16)|(px[i+1]<<8)|px[i+2];
    if(!cache.has(key)){
      let best=Infinity,color;
      for(const [ink,target] of inks){
        const d=ink.map((v,j)=>v-paper[j]);
        const t=Math.max(0,Math.min(1,d.reduce((a,v,j)=>a+v*(px[i+j]-paper[j]),0)/d.reduce((a,v)=>a+v*v,0)));
        const err=d.reduce((a,v,j)=>a+(px[i+j]-paper[j]-t*v)**2,0);
        if(err<best){best=err;color=target.map((v,j)=>obsidian[j]+t*(v-obsidian[j]))}
      }
      cache.set(key,color);
    }
    px.set(cache.get(key),i);
  }
  ctx.putImageData(frame,0,0);
  return view;
}
document.querySelectorAll('.source4').forEach(host=>{
  const frame=host.querySelector('.original4'),img=frame.querySelector('img');
  let original=false,view;
  function update(){
    if(!host.open||!img.naturalWidth)return;
    if(!view){
      try{view=transfer(img)}catch{return}
      frame.append(view);
    }
    img.hidden=!original;view.hidden=original;
  }
  PublishedFigures.switcher(host,frame,v=>{original=v;update()});
  host.addEventListener('toggle',update);img.addEventListener('load',update);
});
})();
