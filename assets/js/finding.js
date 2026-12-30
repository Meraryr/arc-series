// A guide drives the same native inputs as a reader. No second numerical model.
(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const specs=[
    ['fig-1','fig1-perturb-slider',[0,.25,.65],[
      'Start with the reference matrix. The two dominant directions coincide.',
      'Increase the perturbation and follow the angle between the dominant eigenvectors.',
      'Compare the new direction with the reference. The three eigenvectors remain orthogonal.'
    ]],
    ['bandwidth','bandwidth-alpha',[0,.5,1],[
      'At fixed tolerance, the first peak wins inside the 30–70 Hz band.',
      'The two maxima tie at 38 and 62 Hz in this illustrative model.',
      'Tightening raises the lower limit. The admissible band contracts around the higher peak.'
    ]],
    ['mode-lab','modes',[1,2,5],[
      'One mode accounts for 87.4% of the correlation trace across five compartments.',
      'The second mode brings the retained share to 98.04%. The first-mode coefficients stay fixed.',
      'All five eigenvalues recover the full trace. This share describes correlation structure.'
    ]]
  ];
  const spec=specs.find(([id])=>document.getElementById(id));
  if(!spec)return;
  const [id,key,values,notes]=spec,root=document.getElementById(id),input=document.getElementById(key);
  const row=document.createElement('div');
  row.className='finding';
  row.innerHTML='<button class="ctrl-btn" type="button">Explore the Finding</button><span aria-live="polite" aria-atomic="true"></span>';
  const button=row.firstChild,copy=row.lastChild;
  root.querySelector('.plot-stage').before(row);
  const stage=root.querySelector('canvas');
  let index=-1,elapsed=0,request=0,last=0,paused=false,visible=false;
  const manual=()=>reduced.matches||Publication.paused;
  function write(el,value){
    if(+el.value===value&&el!==input)return;
    el.value=value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function step(k){
    index=k;elapsed=0;
    write(input,values[k]);
    copy.textContent=(k+1)+' / 3 · '+notes[k];
  }
  function update(){
    cancelAnimationFrame(request);last=0;
    const idle=index<0||index===2;
    button.textContent=idle?'Explore the Finding':manual()?'Next step':paused?'Resume guide':'Pause guide';
    if(!idle&&!paused&&!manual()&&visible&&!document.hidden)request=requestAnimationFrame(frame);
  }
  function frame(now){
    elapsed+=last?Math.min(100,now-last):0;last=now;
    if(elapsed>=4400){step(index+1);update();return}
    // Continuous controls use their real step precision. Mode count stays integral.
    if(key!=='modes'&&elapsed>2800){
      const u=(elapsed-2800)/1600;
      const value=+(values[index]+(values[index+1]-values[index])*u*u*(3-2*u)).toFixed(2);
      if(value!==+input.value)write(input,value);
      if(copy.textContent.startsWith((index+1)+' /'))copy.textContent=key==='bandwidth'?'Follow the moving cutoff at fixed tolerance.':'Watch the dominant direction turn as the matrix changes.';
    }
    request=requestAnimationFrame(frame);
  }
  button.onclick=()=>{
    if(index<0||index===2){
      if(id==='fig-1')root.querySelector('[data-fig1-tab="S"]').click();
      if(id==='bandwidth')write(document.getElementById('bandwidth-e'),.15);
      paused=false;step(0);
    }else if(manual()){paused=false;step(index+1)}
    else paused=!paused;
    update();
  };
  function cancel(e){
    if(e.type==='keydown'&&(!e.target.matches('input')||!e.key.match(/^(Arrow|Home|End|Page)/)))return;
    if(e.target===stage&&id!=='bandwidth')return;
    if(index<0||row.contains(e.target)||e.target.closest('[data-eq],[data-motion],[data-share]'))return;
    if(e.type==='input'&&!e.isTrusted)return;
    // Avoid shifting the slider away from a finger during manual takeover.
    const held=row.offsetHeight;
    index=-1;copy.textContent='';update();
    if(e.type==='pointerdown'){
      row.style.minHeight=held+'px';
      const release=()=>{row.style.minHeight='';window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release)};
      window.addEventListener('pointerup',release);
      window.addEventListener('pointercancel',release);
    }
  }
  for(const type of ['keydown','pointerdown','input','click'])root.addEventListener(type,cancel,true);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',()=>setTimeout(update,0));
  document.querySelectorAll('[data-motion]').forEach(b=>b.addEventListener('click',update));
  new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.2;update()},{threshold:[0,.2]}).observe(stage);
})();

// Opt-in parameter sweeps keep all companion controls at the reader's settings.
(()=>{
  for(const [key,name] of [['eq6-d-slider','dispersion'],['intersection-K','gain limit'],['rank-beta','independence β']]){
    const field=document.getElementById(key);
    if(!field)continue;
    const root=field.closest('figure'),stage=root.querySelector('.plot-stage');
    const button=document.createElement('button');
    button.type='button';button.className='ctrl-btn trace-control';
    button.setAttribute('aria-controls',key);
    stage.before(button);
    let active=false,u=0,writing=false;
    function label(){
      button.textContent=(Publication.paused?'Step ':active?'Stop ':'Sweep ')+name;
    }
    function stop(){active=false;label()}
    function change(){
      writing=true;
      field.value=Number(field.min)+u*(field.max-field.min);
      field.dispatchEvent(new Event('input',{bubbles:true}));
      writing=false;
    }
    button.onclick=()=>{
      if(active)return stop();
      if(Publication.paused){
        u=(field.value-field.min)/(field.max-field.min);
        u=u>=1?0:Math.min(1,u+.1);
      }else{active=true;u=0}
      change();label();
    };
    for(const type of ['input','pointerdown','click']){
      root.addEventListener(type,e=>{
        if(!writing&&e.target!==button&&e.target.closest('input,button,canvas'))stop();
      },true);
    }
    document.querySelectorAll('[data-motion]').forEach(b=>b.addEventListener('click',stop));
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>setTimeout(stop,0));
    Publication.animate(stage,dt=>{
      if(!active)return;
      u=Math.min(1,u+dt/8);
      change();
      if(u===1)stop();
    });
    label();
  }
})();
