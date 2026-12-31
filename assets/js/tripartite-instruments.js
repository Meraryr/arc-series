(() => {
  'use strict';
  const {intersection,rank,spectrum,descent,clamp}=Tripartite;
  const gold='#e5be7d',blue='#94c4ff',teal='#65d1b4',red='#ec8972',ivory='#f6f1e6';
  const states={}, summaries={};
  const series=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const fmt=x=>x.toFixed(2);
  function graph(c,x0,x1,y0,y1,xt,yt,xLabel,yLabel){
    const w=c.clientWidth,h=c.clientHeight-(c.closest('#intersection,#rank')?92:0),d=Math.min(devicePixelRatio||1,2);
    c.width=Math.round(w*d);c.height=Math.round(c.clientHeight*d);
    const g=ArcInk.context(c);g.scale(d,d);
    const L=40,T=35,W=w-L-24,H=h-80;
    const X=v=>L+(v-x0)/(x1-x0)*W,Y=v=>T+H-(v-y0)/(y1-y0)*H;
    const text=(s,x,y,col,align='center')=>{
      g.fillStyle=col;g.font='11px ' + arcMono;g.textAlign=align;g.fillText(s,x,y);
    };
    function path(points,color,width=1,fill=false,dash=[]){
      g.beginPath();g.setLineDash(dash);
      for(const [x,y] of points)g.lineTo(X(x),Y(y));
      if(fill){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.lineWidth=width;g.stroke()}
      g.setLineDash([]);
    }
    function dot(x,y,col,r=4){
      g.beginPath();g.arc(X(x),Y(y),r,0,Math.PI*2);
      g.fillStyle=col;g.shadowColor=col;g.shadowBlur=10;g.fill();g.shadowBlur=0;
    }
    for(const x of xt){path([[x,y0],[x,y1]],'#ffffff1a');text(x,X(x),T+H+17,'#bfccdd')}
    for(const y of yt){path([[x0,y],[x1,y]],'#ffffff1a');text(y,L-6,Y(y)+4,'#bfccdd','right')}
    text(xLabel,L+W/2,h-6,ivory);text(yLabel,L,19,ivory,'left');
    if(c.closest('#descent'))text('STEP '+document.getElementById('descent-n').value+' / 24',L+W,19,gold,'right');
    c.toData=(x,y)=>[x0+clamp((x-L)/W,0,1)*(x1-x0),y1-clamp((y-T)/H,0,1)*(y1-y0)];
    g.save();g.beginPath();g.rect(c.closest("#bandwidth")?0:L-2,T-2,c.closest("#bandwidth")?w:W+4,H+4);g.clip();
    return {path,dot,X,Y,text,rect:(a,b,c,d,color)=>path([[a,b],[a,d],[c,d],[c,b]],color,1,true)};
  }

  // Parallel projection. Every section is sampled directly from the same
  // teaching model as the flat plot. Only the sheet of ink has perspective.
  function relief(c,id,s){
    const g=ArcInk.context(c),w=c.clientWidth,h=c.clientHeight;
    const gain=id==='intersection',ranked=id==='rank';
    const depth=gain?s.f/60-1/3:ranked?(s.b+.6)/1.2:s.alpha;
    const xName=gain?'Gain u':ranked?'Coordinate w':'Frequency (Hz)';
    const zName=gain?'f · 20 → 80 Hz':ranked?'b · −0.6 → 0.6':'α · 0 → 1';
    const height=gain?'|fu/20 − 1|':ranked?'βw − b':'Concentration J';
    const P=(x,z,v)=>[w*(.22+.66*x-.14*z),h*((ranked?.32:.51)+.10*x+.23*z-.37*v)];
    function stroke(points,col,l=1,fill=false){
      g.beginPath();for(const p of points)g.lineTo(...p);
      g.strokeStyle=col;g.lineWidth=l;g.stroke();
      if(fill){g.fillStyle=fill;g.fill()}
    }
    function label(t,x,y,col=ivory,align='left'){
      g.fillStyle=col;g.textAlign=align;g.font='11px ' + arcMono;g.fillText(t,x,y);
    }
    function section(z){
      if(gain){
        const f=20+60*z,lo=20*(1-s.e)/f,hi=Math.min(s.K,20*(1+s.e)/f);
        return {lo,hi,empty:f<30-1e-8||f>70+1e-8||lo>hi+1e-10,
          point:u=>P((u-.1)/.9,z,Math.abs(f*u/20-1)*2.48)};
      }
      if(ranked)return {lo:-1,hi:1,point:x=>P((x+1)/2,z,(s.beta*x-(1.2*z-.6))*.36)};
      const a=spectrum(z,s.e);
      return {...a,hi:70,point:f=>P((f-30)/40,z,(a.score(f)-.5)*2)};
    }
    // Reset the flat chart's clip and transform before switching projections.
    g.restore();
    g.save();g.setTransform(c.width/w,0,0,c.height/h,0,0);
    g.clearRect(0,0,w,h);
    label(height,12,21,teal);label(zName,w-12,21,blue,'right');
    for(let j=0;j<=16;j++){
      const u=j/16;
      stroke([P(u,0,0),P(u,1,0)],blue+'42');
      stroke([P(0,u,0),P(1,u,0)],blue+'42');
    }
    // Gold marks exact zero residuals or the maximizing frequencies.
    const count=60;
    for(let j=0;j<=count;j++){
      const z=j/count,a=section(z);
      if(gain){
        const f=20+60*z;
        for(const sign of [-1,1]){
          const end=Math.min(1,(20+sign*8)/f);
          stroke(series(24,t=>a.point(20/f+(end-20/f)*t)),blue+'48',.85);
        }
      }
      if(a.empty)continue;
      const pts=series(80,t=>a.point(a.lo+t*(a.hi-a.lo)));
      stroke(pts,teal+'94',.8);
      if(j%4===0)stroke(pts,blue+'93',1.25);
      const roots=gain?[20/(20+60*z)]:ranked?[(1.2*z-.6)/s.beta]:a.peaks;
      for(const x of roots)if(x>=a.lo&&x<=a.hi){
        const [X,Y]=a.point(x);g.fillStyle=gold;g.fillRect(X-1.2,Y-1.2,2.4,2.4);
      }
    }
    if(gain){
      for(const d of [-s.e,0,s.e]){
        const lo=Math.max(30,20*(1+d)/s.K);
        if(lo<=70)stroke(series(60,t=>{
          const f=lo+t*(70-lo);
          return section((f-20)/60).point(20*(1+d)/f);
        }),d?teal:gold,2);
      }
    }
    if(ranked){
      const limit=Math.min(1,.6/(s.beta||1e-10));
      stroke(series(60,t=>{
        const x=(2*t-1)*limit;
        return P((x+1)/2,(s.beta*x+.6)/1.2,0);
      }),gold,2);
    }
    const a=section(depth);
    stroke([P(0,depth,0),P(1,depth,0)],blue,1.8);
    if(gain){
      const valid=!a.empty&&s.u>=a.lo-1e-10&&s.u<=a.hi+1e-10;
      g.beginPath();g.arc(...P((s.u-.1)/.9,depth,0),4,0,Math.PI*2);
      g.fillStyle=valid?gold:red;g.fill();
      if(a.empty)label('No admissible gain here',w/2,47,red,'center');
    }
    if(!a.empty){
      const pts=series(128,t=>a.point(a.lo+t*(a.hi-a.lo)));
      g.shadowColor=teal;g.shadowBlur=10;
      stroke(pts,ivory,2.6);
      if(ranked&&!s.beta&&!s.b)stroke(pts,gold,3);
      const marks=gain?[s.u]:ranked?(rank(s.beta,s.b).ok&&s.beta?[s.b/s.beta]:[]):a.peaks;
      for(const x of marks)if(x>=a.lo-1e-9&&x<=a.hi+1e-9){
        g.beginPath();g.arc(...a.point(x),5,0,2*Math.PI);g.fillStyle=gold;g.fill();
      }
    }
    g.shadowBlur=0;
    const limits=gain?['0.1','1']:ranked?['−1','1']:['30','70'];
    limits.forEach((t,j)=>label(t,...P(j,1,-.13),blue,'center'));
    label(xName,w/2,h-34,ivory,'center');
    label(gain?'Gold · ideal scaling and valid probe':ranked?'Gold · compatible states':'Gold · maxima across α',w/2,h-12,gold,'center');
    g.restore();
  }

  function mount(id,render,presets,probe){
    const root=document.getElementById(id),c=root.querySelector('canvas');
    const fields=Array.from(root.querySelectorAll('input'));
    const read=()=>Object.fromEntries(fields.map(a=>[a.name,+a.value]));
    const actions=root.querySelectorAll('[data-action]');
    let spatial=false,changeView;
    if(id!=='descent'){
      const toggle=document.createElement('button');
      toggle.className='ctrl-btn';
      toggle.type='button';
      toggle.textContent='View surface';
      const legend=root.querySelector('.plot-legend');
      const plot=document.createElement('span');
      plot.append(...legend.childNodes);
      const note=document.createElement('span');
      note.hidden=true;
      note.textContent={
        intersection:'Height · absolute scaling error to 0.4. Teal · allowed states. Blue line · probe frequency.',
        rank:'Height · mismatch at v = 1. Ivory · selected offset. Gold · zero mismatch.',
        bandwidth:'Height · J inside the allowed band. Ivory · selected α. Blue · projection at J = 0.5.'
      }[id];
      legend.append(plot,note,document.createElement('br'),toggle);
      const parameter={intersection:'f',rank:'b',bandwidth:'α'}[id];
      note.append(' Drag horizontally to vary '+parameter+'.');
      changeView=value=>{
        spatial=value;
        plot.hidden=spatial;
        note.hidden=!spatial;
        toggle.textContent=spatial?'Return to plot':'View surface';
      };
      toggle.onclick=()=>{changeView(!spatial);draw()};
    }
    function draw(){
      for(const input of fields)input.previousElementSibling.querySelector('output').textContent=input.value;
      const [values,summary]=render(c,read());
      if(spatial)relief(c,id,read());
      root.querySelectorAll('.metric-v').forEach((el,i)=>el.textContent=values[i]);
      const status=root.querySelector('[role=status]');
      if(status.textContent!==summary)status.textContent=summary;
      summaries[id]=values.join(' · ')+' · '+summary;
    }
    function set(s){
      for(const a of fields)if(Number.isFinite(s[a.name]))a.value=s[a.name];
      draw();
      root.dispatchEvent(new Event('input',{bubbles:true}));
    }
    states[id]={set,read};
    actions.forEach((btn,i)=>btn.onclick=()=>{
      if(id==='descent'&&i!==0)stop();
      if(typeof presets[i]==='function')presets[i](read(),btn);else set(presets[i]);
    });
    fields.forEach(a=>a.oninput=()=>{if(id==='descent')stop();draw()});
    if(probe||changeView){
      function update(e){
        const r=c.getBoundingClientRect();
        if(spatial){
          const t=clamp((e.clientX-r.left)/r.width,0,1);
          const field=fields.find(a=>a.name===({intersection:'f',rank:'b',bandwidth:'alpha'})[id]);
          field.value=+field.min+t*(field.max-field.min);
          field.dispatchEvent(new Event('input',{bubbles:true}));
          return;
        }
        if(probe)set(probe(...c.toData(e.clientX-r.left,e.clientY-r.top),read()));
      }
      Publication.scrub(c,e=>{
        if(id==='descent')stop();
        update(e);
      },()=>spatial||id==='descent'&&playing);
    }
    Publication.instrument(id,()=>changeView?{...read(),surface:Number(spatial)}:read(),s=>{
      if(id==='descent')stop();
      if(changeView)changeView(s.surface===1);
      set(s);
    });
    new ResizeObserver(draw).observe(c);window.addEventListener('arc-theme',()=>draw());arcTypeReady.then(()=>draw());draw();
  }

  // A one-dimensional readout of the very same slice, with its original x scale.
  function rail(c,map,low,high,probe,from,to,caption,note,color){
    const g=ArcInk.context(c),y=c.clientHeight-39;
    g.restore();
    g.fillStyle='#080f19';g.fillRect(0,y-51,c.clientWidth,90);
    g.textAlign='left';g.font='11px ' + arcMono;g.fillStyle=ivory;
    g.fillText(caption,12,y-26);
    g.textAlign='right';g.fillStyle=color;g.fillText(note,c.clientWidth-12,y-26);
    const x0=map(from),x1=map(to);
    for(let j=0;j<=48;j++){
      const x=x0+(x1-x0)*j/48;
      g.fillStyle=j%6?'#344454':'#8aa1bf';
      g.fillRect(x,y-(j%6?4:8),1,j%6?8:16);
    }
    if(high>=low){
      const l=map(low),r=map(high),glow=g.createLinearGradient(0,y-13,0,y+13);
      glow.addColorStop(0,color+'08');glow.addColorStop(.5,color);glow.addColorStop(1,color+'08');
      g.fillStyle=glow;g.fillRect(l,y-13,r-l,26);
      g.fillStyle=color;
      for(const x of [l,r])g.fillRect(x-1,y-10,2,20);
    }
    if(probe!=null){
      g.fillStyle=ivory;g.fillRect(map(probe)-1,y-13,2,26);
    }
    g.fillStyle=ivory;g.textAlign='center';
    for(const x of [from,to])g.fillText(x,map(x),y+28);
  }

  mount('intersection',(c,{K,e,u,f})=>{
    const {path,rect,dot,X}=graph(c,.1,1,20,80,[.1,.25,.5,.75,1],[20,30,40,50,60,70,80],'Normalized gain u','Frequency (Hz)');
    const a=intersection(K,e);
    rect(.1,30,1,70,blue+'1a');rect(.1,20,K,80,gold+'12');
    for(const y of [30,70])path([[.1,y],[1,y]],blue,1.3,false,[6,4]);
    const curve=(s,lo=20,hi=80,cap=1)=>series(220,t=>{
      const y=lo+t*(hi-lo);return [Math.min(cap,20*(1+s*e)/y),y];
    });
    // Cross-sections of the scaling constraint, clipped by both other bounds.
    for(let j=0;j<=28;j++){
      const freq=30+40*j/28,l=20*(1-e)/freq,r=Math.min(K,20*(1+e)/freq);
      if(l<=r)path([[l,freq],[r,freq]],teal+'92',1.2);
    }
    for(let j=-4;j<=4;j++){
      if(!a.empty)path(curve(j/4,Math.max(30,20*(1+e*j/4)/K),70,K).filter(q=>q[1]<=70),teal+'80',.8);
    }
    if(!a.empty){
      const loop=[...curve(-1,a.lo,70,K),...curve(1,a.lo,70,K).reverse()];
      path(loop,teal+'55',1,true);path([...loop,loop[0]],ivory,2.6);
      if(!a.width)dot(K,70,ivory);
    }
    for(const sign of [-1,1])path(curve(sign,20,80,2),teal,1.6);
    path([[K,20],[K,80]],gold,2);
    const fails=[];
    if(u>K)fails.push('gain');
    if(f<30||f>70)fails.push('frequency');
    if(Math.abs(f*u/20-1)>e+1e-10)fails.push('scale');
    path([[.1,f],[u,f],[u,20]],ivory+'a0',1,false,[2,4]);dot(u,f,fails.length?red:ivory,5);
    const low=20*(1-e)/f,high=Math.min(K,20*(1+e)/f);
    const valid=f>=30&&f<=70&&high>=low;
    if(valid)path([[low,f],[high,f]],gold,3);
    rail(c,X,low,valid?high:-1,u,.1,1,'u at '+fmt(f)+' Hz',valid?low.toFixed(3)+' – '+high.toFixed(3):'No solution',gold);
    return [a.empty?['N/A','N/A','Empty']:[a.lo,70,a.width].map(v=>fmt(v)+' Hz'),
      'Probe · '+(fails.length?'Outside · fails '+fails.join(' + '):'Admissible · all three constraints hold')];
  },[{K:.62,e:.15,u:.45,f:45},{K:.15,e:.15},{e:0,K:.6,u:.5,f:40}],(u,f)=>({u,f}));

  mount('rank',(c,{beta,b})=>{
    const a=rank(beta,b);
    const {path,rect,dot,X}=graph(c,-1.2,1.2,0,2,[-1,-.5,0,.5,1],[0,.5,1,1.5,2],'Free coordinate w','Shared coordinate v');
    rect(-1,0,1,2,blue+'12');
    // Signed mismatch at v=1. Whiskers connect the two actual constraint curves.
    for(let j=0;j<=58;j++){
      const w=-1+2*j/58,limit=Math.min(3,(1+b)/(1+beta*w));
      path([[w,1],[w,limit]],(limit>=1?teal:red)+'92',1.45);
    }
    path([[-1.2,1],[1.2,1]],blue,2);
    path(series(240,t=>{const w=t*2-1;return [w,Math.min(3,(1+b)/(1+beta*w))]}),teal,2.3,false,[8,4]);
    if(a.ok&&beta){
      path([[a.w,0],[a.w,1]],gold,1.2,false,[3,4]);
      dot(a.w,1,gold,7);dot(a.w,1,ivory,3);
    }
    if(a.ok&&!beta)path([[-1,1],[1,1]],gold,4);
    rail(c,X,a.ok?(beta?a.w:-1):1,a.ok?(beta?a.w:1):-1,null,-1,1,
      'At v = 1',!a.ok?'Empty':beta?'Point  w = '+fmt(a.w):'Segment  [−1, 1]',gold);
    return [[a.k,!a.ok?'Empty':beta?'Point':'Segment',a.dim??'N/A'],
      !a.ok?'No joint state · |b| exceeds β.':beta?'Unique intersection · w = '+fmt(a.w):'Every w from −1 to 1 survives.'];
  },[{beta:0,b:0},{beta:.65,b:.24},{beta:0,b:.32}],(_,v)=>({b:v-1}));

  mount('bandwidth',(c,{alpha,e})=>{
    const a=spectrum(alpha,e);
    const {path,rect,dot,X,Y,text}=graph(c,10,80,.5,1,[10,20,30,40,50,60,70,80],[],'Trial frequency (Hz)','Concentration J');
    // The gain/scale boundary can move below the fixed 30 Hz floor.
    // Mark it independently even when the joint interval is unchanged.
    const cutoff=20*(1-e)/a.K;
    const guide=document.querySelector('#bandwidth-guide');
    guide.textContent='Tolerance sets a cutoff of '+fmt(cutoff)+' Hz. '+(cutoff<=30?
      'The 30 Hz limit keeps the blue band fixed. Select Tight, then move tolerance to change its width.':
      'This sets the left edge of the blue band. Raising tolerance widens it toward 30 Hz.');
    const band=ArcInk.context(c).createLinearGradient(X(a.lo),0,X(70),0);
    band.addColorStop(0,blue+'50');band.addColorStop(.5,blue+'20');band.addColorStop(1,blue+'43');
    rect(a.lo,.755,70,1,band);
    path([[cutoff,.755],[cutoff,1]],teal,2,false,[3,3]);
    dot(cutoff,.76,teal,4);
    for(const x of [30,70])path([[x,.755],[x,1]],blue,1.4,false,[5,4]);
    const J=v=>.755+(v-.5)*.49;
    for(const v of [.5,.75,1]){
      path([[10,J(v)],[80,J(v)]],'#ffffff23');
      text(v,X(10)-5,Y(J(v))+(v===1?9:2),'#cad7e2','right');
    }
    const arc=(lo,hi)=>series(300,t=>{const f=lo+(hi-lo)*t;return [f,J(a.score(f))]});
    // Fill only the admissible portion beneath the actual objective.
    const ink=ArcInk.context(c).createLinearGradient(0,Y(.755),0,Y(1));
    ink.addColorStop(0,'#edc18203');ink.addColorStop(1,'#edc1829a');
    path([[a.lo,.755],...arc(a.lo,70),[70,.755]],ink,1,true);
    for(const f of a.peaks)path([[f,.755],[f,J(a.max)]],gold,1.2,false,[2,3]);
    path(arc(10,80),'#8493a4',1.4,false,[4,4]);path(arc(a.lo,70),gold,2.5);
    for(const f of a.peaks)dot(f,J(a.max),ivory,5);
    // Every horizontal slice uses the same exact gain bound as the score plot.
    const y=t=>.675-.155*t;
    const edge=t=>spectrum(t,e).lo;
    const envelope=series(120,t=>[edge(t),y(t)]);
    path([...envelope,[70,y(1)],[70,y(0)]],blue+'35',1,true);
    for(let j=1;j<10;j++){
      const u=j/10;
      path([[edge(u),y(u)],[70,y(u)]],blue+'44',.75);
    }
    // At each tightening level, emphasize the part of the initial interval still allowed.
    for(let j=0;j<=40;j++){
      const f=30+j;
      const last=Math.min(1,(.9-20*(1-e)/f)/.54);
      path([[f,y(0)],[f,y(last)]],blue+'48',.8);
    }
    const maximum=series(100,t=>[spectrum(t,e).peaks[0],y(t)]);
    path(maximum.slice(0,51),gold,2);path([[62,y(.5)],...maximum.slice(51)],gold,2);
    for(const f of a.peaks)path([[f,y(alpha)],[f,.755]],gold+'89',1,false,[2,4]);
    path(envelope,blue,1.6);
    path([[70,y(0)],[70,y(1)]],blue,1.5);
    path(series(120,t=>[20*(1-e)/spectrum(t,e).K,y(t)]),teal,1.6,false,[3,3]);
    const row=y(alpha);
    path([[a.lo,row],[70,row]],blue+'55',12);
    path([[a.lo,row],[70,row]],ivory,2);
    dot(a.lo,row,ivory,4);dot(70,row,ivory,4);
    dot(cutoff,row,teal,3);
    for(const f of a.peaks)dot(f,row,gold,4);
    path([[a.lo,row],[a.lo,1]],blue,1.3,false,[3,3]);
    text('α 0',X(10)-5,Y(y(0))+4,ivory,'right');
    text('α 1',X(10)-5,Y(y(1))+4,ivory,'right');
    text('Allowed   '+fmt(a.lo)+'–70 Hz',10,Y(.718),blue,'left');
    text(fmt(a.width)+' Hz',X(80),Y(.718),ivory,'right');

    return [[a.K.toFixed(4),fmt(a.width)+' Hz',a.peaks.map(fmt).join(' / ')],
      'Scale floor '+fmt(cutoff)+' Hz · Allowed · '+fmt(a.lo)+'–70 Hz · '+(a.peaks.length===2?'Tied maxima':'One maximum')+' · J = '+a.max.toFixed(4)];
  },[{alpha:0},{alpha:.5,e:.15},{alpha:1},({alpha,e})=>{
    states.intersection.set({K:spectrum(alpha,e).K,e});
    document.querySelector('#intersection input').focus();
  }]);

  const sweep=document.getElementById('sweep-band');
  let sweeping=false,progress=0;
  function stopSweep(){
    sweeping=false;
    sweep.textContent=Publication.paused?'Advance α':'Sweep α';
  }
  sweep.onclick=()=>{
    if(sweeping)return stopSweep();
    const a=states.bandwidth.read().alpha;
    if(Publication.paused){
      states.bandwidth.set({alpha:a>=1?0:Math.min(1,a+.1)});
      return;
    }
    progress=0;sweeping=true;sweep.textContent='Stop sweep';
    states.bandwidth.set({alpha:0});
  };
  document.querySelectorAll('#bandwidth input').forEach(el=>el.addEventListener('input',stopSweep));
  document.querySelectorAll('#bandwidth [data-action],#bandwidth [data-reset],[data-motion]')
    .forEach(el=>el.addEventListener('click',stopSweep));
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>setTimeout(stopSweep,0));
  stopSweep();
  Publication.animate(document.querySelector('#bandwidth canvas'),dt=>{
    if(!sweeping)return;
    progress=Math.min(1,progress+dt/8);
    // Spend more of the sweep where the gain bound becomes active.
    const a=Math.round(100*(1-(1-progress)**2))/100;
    if(a!==states.bandwidth.read().alpha)states.bandwidth.set({alpha:a});
    if(a===1)stopSweep();
  });

  let playing=false,elapsed=0;
  const play=document.querySelector('#descent [data-action="0"]');
  function stop(){playing=false;elapsed=0;play.textContent=Publication.paused?'Next step':'Play steps'}
  // Same six projected paths as the state plot. Draw the maximum objective
  // gap on a logarithmic scale so late steps stay distinguishable.
  function gapHistory(paths,n) {
    const gaps=paths[0].points.map((_,k)=>Math.max(0,...paths.map(r=>r.phi(r.points[k])-r.phi(r.best))));
    const lower=Math.max(-30,Math.min(-8,Math.floor(Math.log10(gaps[24]||1e-30))));
    const x=k=>37+k*12;
    const y=v=>7+47*(1-Math.log10(Math.max(v,10**lower)))/(1-lower);
    const points=gaps.map((v,k)=>x(k)+','+y(v));
    const svg=document.querySelector('#gap-history');
    const value=gaps[n].toExponential(2);
    document.querySelector('#gap-now').textContent='Step '+n+' · '+value;
    svg.setAttribute('aria-label','Step '+n+' of 24. Maximum objective gap '+value+'. Logarithmic scale, lower display limit 1e'+lower+'.');
    const pieces=[];
    for(const power of [1,Math.floor((1+lower)/2),lower]){
      const level=y(10**power);
      pieces.push('<path d="M37 '+level+'H325" stroke="#ffffff24"/>',
        '<text x="32" y="'+(level+3)+'" text-anchor="end">1e'+power+'</text>');
    }
    for(const k of [0,6,12,18,24])
      pieces.push('<text x="'+x(k)+'" y="72" text-anchor="middle">'+k+'</text>');
    pieces.push('<polyline fill="none" points="'+points.join(' ')+'" stroke="#92afcc" opacity=".6" stroke-dasharray="3 3"/>',
      '<polyline fill="none" points="'+points.slice(0,n+1).join(' ')+'" stroke="'+gold+'" stroke-width="2"/>',
      '<path d="M'+x(n)+' 5V57" stroke="'+gold+'" opacity=".65"/>',
      '<circle cx="'+x(n)+'" cy="'+y(gaps[n])+'" r="4" fill="'+gold+'"/>');
    svg.innerHTML='<g style="font-family:var(--font-mono)" font-size="10" fill="#bfcbd6">'+pieces.join('')+'</g>';
    const guide=document.querySelector('#descent-guide');
    guide.textContent=n===0?'These are the six starting points after projection. Move Iteration to follow them toward the diamond.':
      gaps[n]===0?'All six paths have reached the minimum to numerical precision. The log plot places zero at its lower edge.':
      'At step '+n+', the largest gap is '+value+'. '+(gaps[n]<.00001?
        'The paths nearly overlap. Follow the gold dot to see the remaining error.':
        'Follow the gold dot down as the six paths approach the minimum.');
  }
  const starts=[[-1.5,-.9],[-.6,.64],[.2,-.59],[1.2,.85],[-.9,.2],[.88,-.7]];
  mount('descent',(c,{g,eta,n})=>{
    const {path,rect,dot,X,Y,text}=graph(c,-1.65,1.65,-1,1,[-1.5,-1,-.5,0,.5,1,1.5],[-1,-.5,0,.5,1],'State x','State y');
    const runs=starts.map(s=>descent(g,eta,n,s)),[x,y]=runs[0].best;
    rect(-1,-.75,1,.75,teal+'12');
    // Nested exact level sets Phi = r²/2, including the part outside the box.
    for(let j=42;j>=1;j--){
      const r=j*.08;
      const level=series(112,t=>[g+r*Math.cos(t*2*Math.PI),.25+r*Math.sin(t*2*Math.PI)/Math.SQRT2]);
      path(level,j<7?'#efbd7616':j<15?'#60d7bc0e':'#719fe705',1,true);
      path(level,j%4?'#8abaf52e':'#8abaf562',j%4?.72:1.1);
    }
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12;
      path([[g,.25],[g+3.4*Math.cos(a),.25+3.4*Math.sin(a)/Math.SQRT2]],'#9bcaff27',.8);
    }
    path([[-1,-.75],[1,-.75],[1,.75],[-1,.75],[-1,-.75]],teal,1.7);
    const colors=[gold,blue,teal,red,'#baa4ee',ivory];
    const diamond=[[x-.115,y],[x,y+.10],[x+.115,y],[x,y-.10],[x-.115,y]];
    runs.forEach(({points},i)=>{
      const color=colors[i];
      path([starts[i],points[0]],color,1.3,false,[2,3]);
      dot(...points[0],color,2.5);
      for(let j=1;j<=n;j++){
        const segment=[points[j-1],points[j]];
        const recent=n-j<2;
        path(segment,color+(recent?'45':'19'),recent?8:5);
        path(segment,color+(recent?'ff':'af'),recent?2.8:1.8);
        const A=segment[0],B=segment[1];
        const dx=X(B[0])-X(A[0]),dy=Y(B[1])-Y(A[1]),len=Math.hypot(dx,dy);
        if(len>25){
          const ctx=ArcInk.context(c);
          ctx.save();ctx.translate(X(A[0])+dx*.58,Y(A[1])+dy*.58);ctx.rotate(Math.atan2(dy,dx));
          ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-4,-4);ctx.lineTo(-4,4);ctx.fill();ctx.restore();
        }
        if(j<n)dot(...points[j],color,1.8);
      }
    });
    if(g!==x) path([[g,.25],[x,y]],gold,1.4,false,[4,4]);
    path([[g-.065,.25],[g+.065,.25]],ivory,2);path([[g,.19],[g,.31]],ivory,2);
    runs.forEach(({points},i)=>{
      const p=points[n];
      dot(...p,'#0b101a',7);dot(...p,colors[i],5.5);
    });
    path(diamond,gold,2.2);
    // Draw all cores last so a neighboring halo cannot hide a state.
    for(const {points} of runs)dot(...points[n],ivory,2.2);
    // Keep the label above the feasible box so it never masks an iterate.
    path([[x,y+.1],[x,.79]],gold,1,false,[2,4]);
    text('MINIMUM',X(x),Y(.83),gold);

    // Iterations can be closer than a pixel near the constrained minimum.
    // Keep a separate iteration ruler rather than enlarging the displacements.
    gapHistory(starts.map(s=>descent(g,eta,24,s)),n);
    for(let k=0;k<=24;k++)dot(-1.49+k*2.98/24,-.91,k<=n?gold:'#596778',k===n?3.5:1.4);
    const gap=Math.max(...runs.map(r=>r.gap));
    return [[fmt(x),fmt(y),gap.toExponential(2)],'Step '+n+' · '+(Math.abs(g)>1?'Wall active · target outside':'Target feasible')+' · minimum Φ = '+runs[0].phi([x,y]).toFixed(4)];
  },[()=>{
    if(playing)return stop();
    if(Publication.paused){states.descent.set({n:(states.descent.read().n+1)%25});return}
    states.descent.set({n:0});playing=true;play.textContent='Stop steps';
  },{g:1.4,n:3},{eta:.1,n:4}],g=>({g}));
  function labelPlay(){if(Publication.paused)stop();if(!playing)play.textContent=Publication.paused?'Next step':'Play steps'}
  document.querySelectorAll('[data-motion]').forEach(b=>b.addEventListener('click',labelPlay));
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>setTimeout(labelPlay,0));
  labelPlay();
  Publication.animate(document.querySelector('#descent canvas'),dt=>{
    if(!playing)return;
    elapsed+=dt;
    if(elapsed<(states.descent.read().n<5?.76:.31))return;
    elapsed=0;
    const n=states.descent.read().n+1;
    states.descent.set({n});if(n>=24)stop();
  });

  const inspect=(text,id)=>[text,id,()=>summaries[id]];
  Publication.inspectors({
    structure:inspect('K is a maximum gain. A norm bound limits output relative to input. Here the illustrative gain is u.','intersection'),
    energy:inspect('Square the leading magnitude and divide by total squared magnitude. J is dimensionless and undefined for an all-zero spectrum. Ties retain all maximizing frequencies.','bandwidth'),
    spectral:inspect('The dominant frequency must lie between the selected limits. θ denotes the model parameters. The slice uses a 30–70 Hz window.','intersection'),
    scaling:inspect('D has units of length squared per time. The product of f and a₀²/D is dimensionless. The tolerance ε measures the allowed mismatch.','intersection'),
    joint:inspect('The same state must satisfy every constraint. Pairwise overlap alone does not guarantee a shared state.','intersection'),
    product:inspect('The first term follows the frequency gradient. The second depends on variation of diffusion time. In the normalized example, v represents frequency and 1 + βw represents the time factor.','rank'),
    rankLaw:inspect('Count independent gradients at a compatible regular point. Sharing a variable does not by itself determine the rank.','rank'),
    band:inspect('For a nonempty bounded frequency set, its diameter is its upper limit minus its lower limit. Nested sets can keep the same width.','bandwidth'),
    cost:inspect('Use f in Hz. The two quadratic branches compete as α moves from zero to one. Their clipped minima supply the candidates.','bandwidth'),
    score:inspect('An illustrative diagonal spectrum has entries 1 and λ₂. Maximizing concentration is equivalent here to minimizing q.','bandwidth'),
    flow:inspect('The chain rule gives this descent identity for the unprojected continuous flow. The example instead uses a discrete projection.','descent'),
    step:inspect('η is the step size. Move along the negative gradient (g − x, 0.5 − 2y), then project the updated point to the rectangle.','descent'),
    ratio:['At fixed diffusion coefficient and scaling constant, the characteristic rate varies inversely with squared length.'],
    arc:['Read right to left. Relations precede spectral decomposition and regime classification. See Paper I for the original interfaces.']
  });

  // Small schematic keys for the four different constructions.
  document.querySelectorAll('.directory svg').forEach((svg,i)=>{
    const line=(points,color,width=1)=>{
      const el=document.createElementNS('http://www.w3.org/2000/svg','polyline');
      el.setAttribute('points',points.map(p=>p.join(',')).join(' '));
      el.setAttribute('fill','none');el.setAttribute('stroke',color);
      el.setAttribute('stroke-width',width);svg.append(el);
    };
    if(i===0){
      for(let k=0;k<3;k++)for(let r=0;r<4;r++){
        const a=k*Math.PI/3;
        line(series(96,t=>{const u=(39-r*3)*Math.cos(t*Math.PI*2),v=15*Math.sin(t*Math.PI*2);
          return [98+u*Math.cos(a)-v*Math.sin(a),31+.77*(u*Math.sin(a)+v*Math.cos(a))]}),[gold,blue,teal][k],.75);
      }
    }else for(let k=0;k<12;k++){
      line(series(96,t=>{
        const u=t*2-1;
        if(i===1)return [40+120*t,31+(k-5.5)*u*4.8];
        if(i===2)return [15+170*t,55-43*Math.exp(-((u-.052*(k-5.5))**2)*11)];
        return [106+Math.cos(k*1.91)*78*(1-t),30+Math.sin(k*1.91)*29*(1-t)**2];
      }),[gold,blue,teal][Math.floor(k/4)],.95);
    }
  });
})();

// Zoom the source pixels without deriving coordinates or synthetic data.
document.querySelectorAll('.ii-source').forEach(panel=>{
  const slider=panel.querySelector('input'), view=panel.querySelector('.ii-pan');
  const img=view.querySelector('img');
  slider.oninput=()=>{
    const ratio=100*slider.value/(parseFloat(img.style.width)||100);
    const center=(view.scrollLeft+view.clientWidth/2)*ratio;
    const middle=(view.scrollTop+view.clientHeight/2)*ratio;
    img.style.width=100*slider.value+'%';
    view.scrollLeft=center-view.clientWidth/2;
    view.scrollTop=middle-view.clientHeight/2;
    panel.querySelector('output').value=slider.value+'×';
    slider.setAttribute('aria-valuetext',slider.value+' times');
  };
});
