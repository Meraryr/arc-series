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
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='?')show()});
  if(button)button.onclick=()=>current===el?hide():show();
  return sync;
}
document.addEventListener('pointerdown',e=>{if(e.target!==current&&!e.target.closest('[data-eq]'))hide()},true);
window.addEventListener('scroll',hide,{passive:true});
window.addEventListener('resize',hide);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});

const hero=$('#architecture'),paint=surface(hero);
let angle=.34,cycle=0,tilt=0,spin=0,ramp=1;
const tex=String.raw;
inspect(hero,'Conceptual · State and possibility',tex`X_{s+1}(t+\Delta t)\in A_{s+1}(t;\Delta t)`,
 'The gold aperture marks a condition. Teal branches show alternatives. One highlighted route illustrates membership.',
 ()=> 'Illustrative geometry · no selection law');
function architecture(){
 paint(({c,w,h,ring,line,dot})=>{
   const r=Math.min(w*.45,h*.445),x=w/2,y=h*.485;
   const wash=c.createRadialGradient(x,y,0,x,y,r);
   wash.addColorStop(0,'#eab56633');wash.addColorStop(.55,'#417ca51f');wash.addColorStop(1,'#10182700');
   c.fillStyle=wash;c.fillRect(0,0,w,h);
   for(const f of [.48,.79,1])ring(x,y,r*f,'#98c6e024');
   for(let j=0;j<96;j++){
     const a=j*tau/96;
     line([1,j%8?.991:.957].map(k=>[x+r*k*cos(a),y+r*k*sin(a)]),j%8?'#a6c6e051':'#ecc37caa');
   }
   // Rotate an axial bundle and its aperture together, then project by depth.
   const yaw=.43*sin(angle),lean=-.66+.19*cos(angle)+tilt;
   function P(a,b,d){
     const X=a*cos(yaw)+d*sin(yaw),Z=d*cos(yaw)-a*sin(yaw),k=r/(1-.16*Z);
     return [x+k*(X*cos(lean)-b*sin(lean)),y+k*(X*sin(lean)+b*cos(lean)),Z*1.6];
   }
   const ink=(f,col,l,alpha)=>spectralInk(c,sample(64,f),col,l,alpha,8);
   function gate(front){
     for(let j=0;j<21;j++){
       const b=j/21*tau;
       ink(t=>{
         const a=(front?0:Math.PI)+Math.PI*t;
         const R=.48+.085*cos(b+3*a+spin);
         return P(.118*sin(b+3*a+spin),R*cos(a),R*sin(a));
       },j%5?gold:white,j%5?.78:1.16,.79);
     }
   }
   gate(false);
   for(let j=0;j<40;j++){
     ink(t=>{
       const a=j*tau/40+3.7*t+spin;
       const R=.052+.31*sin(Math.PI*t)**1.4*(.88+.12*cos(5*a));
       return P(.89*(t-1),R*cos(a),R*sin(a));
     },j%4?blue:white,j%4?.92:1.28,.9);
   }
   const selected=Math.floor(cycle*3);
   for(let b=0;b<3;b++){
     const col=b===selected?gold:teal;
     const route=(t,j)=>{
       const a=b*tau/3+spin+.62*t,phase=j*tau/22+4*t+spin;
       const d=.535*t*t*(3-2*t),R=.036*(1-t)+.103*sin(Math.PI*t);
       return P(t*.7,d*cos(a)+R*cos(phase),d*sin(a)+R*sin(phase));
     };
     for(let j=0;j<22;j++)ink(t=>route(t,j),col,b===selected?1.12:.91,.86);
     const [u,v]=route(1,0);
     dot(u,v,b===selected?4:2.6,col,9);
     if(b===selected){
       const t=cycle*3-b;
       dot(...route(t,0).slice(0,2),3.3,white,9);
     }
   }
   gate(true);dot(...P(0,0,0).slice(0,2),4,white,10);
 });
}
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

// Playback reveals discrete comparisons. Only n traverses a numerical model.
function lab(id,formula,note,names,summary,draw){
 const root=$('#'+id+'-lab'),el=root.querySelector('canvas'),input=root.querySelector('input');
 const min=+input.min,max=+input.max,render=surface(el),status=root.querySelector('.result');
 let progress=0;
 const sync=inspect(el,$('a[href="#'+id+'"]')?.lastChild.textContent||id,formula,note,()=>status.textContent);
 function refresh(){
   const j=+input.value;
   root.querySelector('output').textContent=names?names[j]:j;
   input.setAttribute('aria-valuetext',names?names[j]:String(j));
   root.querySelectorAll('[data-set]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.set)===j));
   const message=summary(j);
   if(status.textContent!==message)status.textContent=message;
   render(g=>draw(g,j,progress));sync();
 }
 function start(){progress=0;input.value=min;refresh()}
 if(reduced.matches)progress=1;
 const run=motion(el,dt=>{
   progress+=dt/(names?3.4:.155);
   if(progress>=1){
     if(+input.value===max){progress=1;run(false,true)}
     else{input.stepUp();progress=0}
   }
   refresh();
 },()=>{if(+input.value===max)start()});
 function choose(step){
   run(false);input.value=step;progress=1;refresh();
 }
 input.oninput=()=>choose(input.value);
 root.querySelectorAll('[data-set]').forEach(btn=>btn.onclick=()=>choose(btn.dataset.set));
 if(id==='access'){
   run(false);progress=1;
   $('#guide').onclick=()=>{start();run(true)};
 }
 Publication.scrub(el,e=>{
   const box=el.getBoundingClientRect();
   choose(Math.round(min+(max-min)*(e.clientX-box.left)/box.width));
 },()=>true);
 Publication.instrument(id+'-lab',()=>({step:+input.value}),s=>choose(s.step));
 arcTypeReady.then(()=>render(g=>draw(g,+input.value,progress)));
 new ResizeObserver(refresh).observe(el);window.addEventListener('arc-theme',()=>refresh());refresh();
}

const windows=['Immediate','1 hour','6 hours','24 hours'];
const timing=[
 'Spikes per burst increased. AP5 abolished the early increase.',
 'Synaptic-marker colocalization measured in a separate preparation.',
 'Patterned vs no field · 96 up, 17 down. Sine vs no field · 0 met criterion.',
 'No later burst difference detected. Exact recovery remains unresolved.'
];
lab('timing',tex`\tau_s\in\{0,1,6,24\}\,\mathrm{h}`,
 'Selected post-exposure observation windows. Zero denotes immediate measurement. The early RNA window is separate.',windows,j=>timing[j],
 ({w,h,c,text,line,dot,rect},j,p)=>{
   const X=i=>w*(.16+.226*i),top=64;
   const x=X(j);
   const beam=c.createLinearGradient(x-29,0,x+29,0);
   beam.addColorStop(0,'#edc18200');beam.addColorStop(.5,'#edc18232');beam.addColorStop(1,'#edc18200');
   rect(x-29,28,58,h-90,beam);
   text('AFTER EXPOSURE',14,19,dim);
   ['0 h','1 h','6 h','24 h'].forEach((s,i)=>{
     text(s,X(i),48,i===j?gold:dim,'center',13);
     line([[X(i),top],[X(i),h-62]],i===j?gold:'#9ec6ff38');
   });
   const rows=[['Spikes per burst',[0,2,3]],['Evoked · immediate',[0]],['Synaptic markers',[1]],['RNA · 6 h comparison',[2]]];
   rows.forEach(([label,events],k)=>{
     const y=top+36+k*(h-166)/3,col=colors[k];
     rect(10,y-34,151,17,'#0e1620');
     text(label,14,y-22,col);
     line([[16,y],[w-16,y]],col+'43');
     for(const i of events){
       for(let m=1;m<=6;m++){
         line(sample(50,t=>[X(i)+m*2.8*cos(t*tau),y+12*sin(t*tau)]),col+(i===j?'cf':'67'),.82);
       }
       dot(X(i),y,i===j?4:2.4,i===j?white:col,6);
     }
   });
   line([[x,top],[x,top+(h-top-62)*p]],white,1.6);
   text(['Early response','Marker assay','RNA contrast','Later comparison'][j],14,h-29,gold);
   text('Observation windows · ordinal spacing',14,h-10,dim,'left',10);
 });
lab('coupling',tex`\frac{\sigma_n^2}{\sigma_1^2}=\frac1n,\quad\frac{\sigma_n}{\sigma_1}=\frac1{\sqrt n}`,
 'Normalized idealization of the approximate inverse variance scaling in §3.2.',null,
 n=>'n = '+n+' · variance '+(100/n).toFixed(2)+'% · SD '+(100/Math.sqrt(n)).toFixed(2)+'% of one site',
 ({w,h,c,text,line,dot,ring},n)=>{
   const L=w*.25,R=w*.75,y=h*.315,r=Math.min(w*.189,h*.174);
   text('Coupled size',L,25,blue,'center');text('Relative SD',R,25,teal,'center');
   // Equal-area spiral packing conveys count without assigning edge topology.
   for(let j=0;j<n;j++){
     const a=j*2.39996323,d=r* Math.sqrt(j/n),s=Math.min(13,.68*r/Math.sqrt(n));
     const x=L+d*cos(a),v=y+d*sin(a);
     ring(x,v,s,blue);dot(x,v,s*.65,j===n-1?gold:blue+'86',3);
   }
   const radius=r/Math.sqrt(n);
   ring(R,y,r,'#84c6e550');
   const grad=c.createRadialGradient(R,y,0,R,y,radius);
   grad.addColorStop(0,'#65cdb934');grad.addColorStop(1,'#65cdb9c9');
   dot(R,y,radius,grad);ring(R,y,radius,teal);
   line([[R,y],[R+radius,y]],white,1.7);
   text('n = '+n,L,h*.55,gold,'center',14);
   text((1/Math.sqrt(n)).toFixed(3)+' ×',R,h*.55,teal,'center',14);
   const X=k=>39+(w-60)*(k-1)/63,Y=k=>h-39-h*.245/k;
   text('Variance / single site',14,h*.615,dim);
   for(const f of [1,.5,0]){
     const v=h-39-h*.245*f;
     line([[39,v],[w-21,v]],'#9ebdd939');text(f,30,v+3,dim,'right');
   }
   for(let k=1;k<=64;k++)line([[X(k),Y(k)],[X(k),h-39]],k<=n?teal+'aa':blue+'47',1.4);
   line(sample(180,t=>[X(1+63*t),Y(1+63*t)]),gold,1.7);
   dot(X(n),Y(n),4.5,white,9);
   for(const k of [1,16,32,48,64])text(k,X(k),h-18,dim,'center');
 });
const pairs=[[-.078,.824],[.726,.052]];
lab('tracking',tex`\Delta E=E_{\rm after}-E_{\rm before}`,'Difference of reported mean enrichment indices. No time course is fitted.',
 ['Before','After','Compare'],j=>j===2?'Change · new +'+(pairs[0][1]-pairs[0][0]).toFixed(3)+' · departed '+(pairs[1][1]-pairs[1][0]).toFixed(3):
 'New site '+pairs[0][j].toFixed(3)+' · departed site '+pairs[1][j].toFixed(3),
 ({w,h,c,text,line,dot},j,p)=>{
   const x=v=>23+(w-46)*(v+.2)/1.2;
   text('ENRICHMENT INDEX',15,24,dim);
   for(let m=-1;m<=5;m++){
     const u=m/5;
     line([[x(u),49],[x(u),h-51]],m?'#759ac63b':blue);
     text(u,x(u),h-31,dim,'center');
   }
   pairs.forEach(([a,b],i)=>{
     const y=h*(i?.688:.33),col=i?rust:teal;
     text(i?'Departed site':'Newly occupied site',14,y-58,col,'left',13);
     const u=x(a),v=x(b);
     const mesh=c.createLinearGradient(u,0,v,0);
     mesh.addColorStop(0,blue+'96');mesh.addColorStop(1,col);
     if(j!==0){
       for(let k=0;k<23;k++){
         const phase=tau*k/23;
         line(sample(90,t=>[u+(v-u)*t,y+27*sin(Math.PI*t)*cos(phase+t*4.2)]),mesh,.64);
       }
       line([[u,y],[v,y]],col,1.5);
       if(j===2)line([[u,y+39],[u+(v-u)*p,y+39]],gold,2);
     }
     for(const [k,value] of [a,b].entries()){
       if(!j&&k)continue;
       const color=k?col:blue;
       dot(x(value),y,5,color,9);
       text(value.toFixed(3),x(value),y-18,color,'center',12);
     }
     if(j===2)text((b>a?'+':'')+(b-a).toFixed(3),w-15,y-58,gold,'right',14);
   });
   text('Blue · before     Teal / clay · after',w/2,h-9,dim,'center',10);
 });
const examples=[
 {allowed:'ABC',mass:[50,30,20],seen:'A',note:'A occurs. B and C remain possible.'},
 {allowed:'ABC',mass:[15,65,20],seen:'B',note:'Probabilities change. Membership stays fixed.'},
 {allowed:'AB',mass:[30,70,0],seen:'B',note:'The revised prediction excludes C.'},
 {allowed:'AB',mass:[30,70,0],seen:'C',note:'Observing C contradicts the same prediction.'}
];
lab('access',tex`X_{s+1}(t+\Delta t)\in A_{s+1}(t;\Delta t)`,
 'Membership is the hypothesis under test. A counterexample violates it. The set does not select a member.',
 ['Baseline','Reweight','Restrict','Challenge'],j=>{
   const {allowed,seen,note}=examples[j];
   return seen+(allowed.includes(seen)?' ∈ ':' ∉ ')+'{'+[...allowed].join(', ')+'} · '+note;
 },({w,h,c,line,text,dot,ring,rect},j,p)=>{
   const {allowed,mass,seen}=examples[j];
   const center=h*.43,B=w*.62;
   text('STATE',11,24,dim);text('SET',B,24,dim,'center');text('MASS',w-12,24,dim,'right');
   for(let m=0;m<18;m++){
     const a=m*tau/18;
     line(sample(80,t=>[w*.245+w*.071*sin(t*tau)*cos(a),center+h*.26*cos(t*tau)+sin(a)*12*sin(t*tau)]),gold+'84',.85);
   }
   for(let i=0;i<3;i++){
     const name='ABC'[i],ok=allowed.includes(name),selected=name===seen;
     const y=center+(i-1)*h*.26,col=ok?teal:rust;
     const route=(t,a)=>[w*(.076+.544*t),center+(y-center)*t*t*(3-2*t)+sin(Math.PI*t)*cos(a+4*t)*20*sin(tau*(t-.33)),sin(a+t*4)];
     if(ok){
       for(let m=0;m<19;m++)spectralInk(c,sample(80,t=>route(t,m*tau/19)),teal,.98,.85);
       if(selected)line(sample(60,t=>route(t*p,0)),white,2);
     }else{
       c.setLineDash([3,5]);line(sample(70,t=>route(t,0)),rust+'99');c.setLineDash([]);
     }
     dot(B,y,15,'#09111c');ring(B,y,15,col);
     text(name,B,y+5,col,'center',15);
     if(selected){
       const d=26;
       line([[B,y-d],[B+d,y],[B,y+d],[B-d,y],[B,y-d]],ok?gold:rust,2.2);
     }
     const len=w*.21;
     rect(w*.75,y+7,len,4,'#263747');rect(w*.75,y+7,len*mass[i]/100,4,col);
     text(mass[i]+'%',w*.96,y-4,col,'right',14);
   }
   dot(w*.076,center,5,white,9);
   text('◇  Observed '+seen,15,h-40,gold,'left',13);
   text(allowed.includes(seen)?'Inside set':'Outside set',w-15,h-40,allowed.includes(seen)?teal:rust,'right',13);
   text('Fixed input · fixed horizon Δt',w/2,h-14,dim,'center');
 });

engraveDirectory((i,path,core)=>{
 if(i===0)for(let j=0;j<4;j++){
   const x=29+j*47;
   path(t=>[x,8+68*t],colors[j],.8);
   for(let k=1;k<=7;k++)path(t=>[x+2.5*k*cos(tau*t),[29,53,36,60][j]+13*sin(tau*t)],colors[j],.7);
 }
 if(i===1)for(let j=1;j<=22;j++){
   const r=35/Math.sqrt(j);
   path(t=>[18+j*7.5+r*.32*cos(t*tau),42+r*sin(t*tau)],j%5?teal:gold,.8);
 }
 if(i===2)for(let j=0;j<2;j++){
   const y=j?61:24;
   for(let m=0;m<16;m++)path(t=>[15+170*t,y+16*sin(t*Math.PI)*cos(t*4+m*tau/16)],j?rust:teal,.78);
   core(j?15:185,y,white);
 }
 if(i===3)for(let j=-1;j<=1;j++){
   for(let m=-4;m<=4;m++)path(t=>[12+166*t,42+32*j*t*t*(3-2*t)+2*m*sin(t*tau)],j?teal:gold,.74);
   core(178,42+32*j,white);
 }
});
})();
