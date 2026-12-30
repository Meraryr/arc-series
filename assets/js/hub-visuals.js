(() => {
  'use strict';
  const $=q=>document.querySelector(q);
  const canvas=$('#hub-hero-canvas'),ctx=ArcInk.context(canvas);
  const tau=2*Math.PI,{sin,cos}=Math;
  const inks=['#ebc282','#7bd6c1','#88bdf2','#e58c74','#c6a6ea'];
  const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i*tau/n));
  // Each paper has one closed centerline. The surrounding strands are a
  // wireframe sleeve swept along it. The geometry is a collection emblem.
  const curves=inks.map((color,i)=>{
    const mesh=sample(144,t=>{
      const a=.80*sin(t)+i*tau/5-Math.PI/2;
      const r=.48+.32*cos(t);
      const z=.17*sin(2*t)+.09*cos(t);
      const dx=-.32*sin(t),dy=.80*r*cos(t),length=Math.hypot(dx,dy);
      return sample(20,v=>{
        const phi=v+2*t;
        const l=.083*cos(phi),R=r-l*dy/length,D=l*dx/length;
        return [R*cos(a)-D*sin(a),R*sin(a)+D*cos(a),z+.081*sin(phi)];
      });
    });
    return {color,mesh};
  });
  let turn=0,tilt=.34,drag,drift=0;
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2.5);
    if(!w||!h)return;
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    ctx.translate(w/2,h/2);
    const R=.512*Math.min(w,h);
    const glow=ctx.createRadialGradient(0,0,0,0,0,R);
    glow.addColorStop(0,'#edbb7133');glow.addColorStop(.21,'#739fb01f');glow.addColorStop(1,'#3d669900');
    ctx.fillStyle=glow;ctx.fillRect(-R,-R,2*R,2*R);
    for(const r of [.27,.61,.91]){
      ctx.beginPath();ctx.arc(0,0,R*r,0,tau);
      ctx.strokeStyle='#adc4e024';ctx.lineWidth=.8;ctx.stroke();
    }
    for(let i=0;i<100;i++){
      const t=i*tau/100,r=i%5?.898:.874;
      ctx.strokeStyle=i%5?'#95b4da40':'#e7bd7877';
      ctx.beginPath();ctx.moveTo(.91*R*cos(t),.91*R*sin(t));ctx.lineTo(r*R*cos(t),r*R*sin(t));ctx.stroke();
    }
    const a=turn+drift,b=tilt+.17*sin(2*drift);
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
    function project([x,y,z]){
      const u=x*ca-y*sa,v=x*sa+y*ca,depth=v*sb+z*cb,k=R/(1-.17*depth);
      return [k*u,k*(v*cb-z*sb),depth*1.6];
    }
    // Sort short sections in camera space so each crossing has a near side.
    const pieces=[];
    curves.forEach(({color,mesh})=>{
      const rows=mesh.map(row=>row.map(project));
      for(let j=0;j<144;j+=8)pieces.push({rows,color,j,z:rows[j+4][0][2]});
    });
    pieces.sort((a,b)=>a.z-b.z);
    for(const {rows,color,j} of pieces){
      for(let k=j;k<j+8;k+=4)spectralInk(ctx,rows[k],color,.8,.43,5);
      for(let i=0;i<20;i++){
        const edge=i%5===0;
        const points=[];
        for(let k=j;k<=j+8;k++)points.push(rows[k][i]);
        spectralInk(ctx,points,color,edge?1.28:.74,edge?.99:.71,8);
      }
    }
  }
  const card=$('#curve'),button=$('#geometry');
  function inspect(show){
    card.hidden=!show;
    button.textContent=show?'Close geometry':'Inspect geometry';
    button.setAttribute('aria-expanded',String(show));
  }
  button.onclick=()=>inspect(card.hidden);
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn,tilt};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<7)return;
    if(!drag.moved)inspect(false);
    drag.moved=true;
    turn=drag.turn+dx*.009;tilt=drag.tilt+dy*.009;draw();
  };
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(event,e=>{
      if(drag?.id!==e.pointerId)return;
      if(!drag.moved&&event==='pointerup')inspect(card.hidden);
      drag=null;
    });
  }
  $('#home').onclick=()=>{turn=drift=0;tilt=.34;inspect(false);draw()};
  canvas.onkeydown=e=>{
    if(e.key==='Home')$('#home').click();
    else if(e.key==='Enter'||e.key===' ')inspect(card.hidden);
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft')turn+=e.key==='ArrowRight'?.16:-.16;
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')tilt+=e.key==='ArrowUp'?-.16:.16;
    else return;
    e.preventDefault();draw();
  };
  new ResizeObserver(draw).observe(canvas);window.addEventListener('arc-theme',()=>draw());
  Publication.animate(canvas,dt=>{if(!drag){drift+=dt*tau/72;draw()}});
  const drawer=$('#series-drawer'),trigger=$('#hud-nav-trigger');
  drawer.onclick=e=>{if(e.target.closest('a'))trigger.click()};
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    inspect(false);
    if(drawer.classList.contains('is-open')){trigger.click();trigger.focus()}
  });
  const steps=Array.from(document.querySelectorAll('.steps button'));
  const articles=document.querySelectorAll('#arch-detail-panel article');
  function select(i){
    steps.forEach((btn,k)=>{
      btn.setAttribute('aria-pressed',String(i===k));
      articles[k].hidden=i!==k;
    });
  }
  steps.forEach((btn,i)=>{
    btn.onclick=()=>select(i);
    btn.onkeydown=e=>{
      const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
      if(!dir)return;
      e.preventDefault();
      const j=(i+dir+steps.length)%steps.length;
      select(j);steps[j].focus();
    };
  });
})();
