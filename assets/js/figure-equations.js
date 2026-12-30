// One transient inspector per publication. Use the paper's TeX where available.
// Reduced examples and diagnostic definitions are labelled separately.
(() => {
  const $=s=>document.querySelector(s);
  const tex=key=>{
    const plate=$('[data-equation="'+key+'"] .eq-scroll');
    return plate.querySelector('annotation')?.textContent || plate.textContent.replaceAll('$$','');
  };
  const raw=String.raw;
  const joint=()=>tex('joint');
  const water=()=>['Published · Spectral landscape',[tex('maximum'),raw`T=1/f,\quad N=f\,(0.05\,\mathrm{s})`],
    'The peak maximizes the reported score. The phase guide shows N cycles in 50 ms at the cursor frequency.'];
  const scale=()=>{
    const locked=$('#fig3-lock-disp').getAttribute('aria-pressed')==='true';
    return ['Live · '+(locked?'Equal dispersion':'Relative scaling'),[tex(locked?'fixed':'ratio')],
      locked?'At equal dispersion, doubling length divides frequency by four.':
      'At matched mode indices, frequency scales with dispersion and inverse length squared.'];
  };
  function operator(){
    const tab=$('[data-fig1-tab][aria-pressed=true]').dataset.fig1Tab;
    if(tab==='R')return ['Live · Relation matrix',[tex('relations'),raw`M_0+\delta M=(M_0+\delta M)^\top`],
      'The perturbation changes pairwise couplings while keeping the matrix symmetric.'];
    if(tab==='S')return ['Live · Eigenbasis',tex('basis').split('\\qquad').slice(0,2).map(s=>s.trim().replace(/,$/,'')),
      'The orthogonal axes follow the eigenvectors. Ellipsoid radii are √(λᵢ/λ₃).'];
    const regime=$('#fig1-regime-readout').textContent.split(' ')[0];
    return ['Conceptual · '+regime,[tex(regime.toLowerCase()).split('\\implies')[0]],
      'The illustration uses ±0.14 as the edges of the near-zero band.'];
  }
  const figures=[
    ['#hero-operator-canvas',()=>['Conceptual · ARC composition',[tex('arc')],
      'Read from right to left. Construct relations, decompose the spectrum, then classify the regime.']],
    ['#fig1-regime-canvas',operator],
    ['#eq6-dispersion-canvas',()=>['Live · Dispersion crossover',tex('crossover').split(/,\s*\\qquad/),
      'Where the branches meet, increasing D lowers the crossover frequency.']],
    ['#eq2-ladder-canvas',()=>['Live · Frequency ladder',[tex('ladder').split(', \\qquad')[0],raw`f_n=\omega_n/(2\pi)`],
      'Doubling the mode index divides its frequency by four.']],
    ['#fig2-landscape-canvas, #fig-2 .native-plate',water],
    ['#fig3-scaling-canvas',scale],
    ['#fig3-reticle-canvas',()=>['Live · Relative phase rate',[scale()[1][0],raw`f_2/f_1=\omega_2^*/\omega_1^*`],
      'The hands compare rates on a shared playback clock. Dispersion changes rate at fixed length.']],
    ['#intersection-model',()=>['Conceptual · Joint constraints',[joint()],
      'The center represents states that satisfy all three constraints together.']],
    ['#intersection canvas',()=>['Live example · Admissible states',[joint(),raw`u\le K,\quad 30\le f\le 70`,raw`|fu/20-1|\le\varepsilon`],
      'The probe must pass all three tests. Frequency is in hertz.']],
    ['#rank canvas',()=>['Live example · Compatibility',[raw`v=1,\quad v(1+\beta w)=1+b`,raw`\beta w=b,\quad |w|\le1`],
      'For β > 0, w = b/β must lie in [−1, 1]. At β = 0, only b = 0 admits solutions.']],
    ['#bandwidth canvas',()=>['Live example · Spectral migration',[raw`K=0.90-0.54\alpha`,raw`f_{\min}=\max(30,20(1-\varepsilon)/K)`,tex('score').split('\\qquad').pop()],
      'The allowed band shrinks once the cutoff passes 30 Hz. The gold curve shows J on the plot. Gold marks maxima on the surface.']],
    ['#descent canvas',()=>['Live example · Projected descent',tex('step').split(/,\\quad /),
      'Each state takes a gradient step of size η, then projects back into the box.']],
    ['#gap-history',()=>['Live example · Maximum gap',[raw`\max_{i=1,\ldots,6}\big[\Phi(z_{i,n})-\Phi(z^*)\big]`],
      'At step n, compare the six states with the constrained minimum. The vertical scale is logarithmic.']],
    ['#source-1 .ii-pan',()=>['Published · Constraint architecture',[joint()],
      'Only the overlap of the structural, spectral and scaling sets remains admissible.']],
    ['#source-2 .ii-pan',()=>['Published · Spectral narrowing',[raw`\Sigma_2\subseteq\Sigma_1`,raw`\operatorname{diam}\Sigma_2\le\operatorname{diam}\Sigma_1`],
      'A nested frequency set cannot widen. The curve shows the reported bandwidth.']],
    ['#source-3 .ii-pan',()=>['Published · Convergence',tex('flow').split(/,\\qquad/),
      'This identity describes continuous gradient flow. The six-path instrument uses discrete projection.']]
  ];
  const card=document.createElement('div');
  card.id='figure-equation';
  card.hidden=true;
  card.setAttribute('role','tooltip');
  card.innerHTML='<strong></strong><div class="stage-math"></div><span></span>';
  document.body.append(card);
  // The renderers own the numbers. Reuse their formatted outputs, including
  // the exact reference tick, current projected step and shared phase ratio.
  const text=selector=>$(selector).textContent.trim();
  function reading(el){
    const root=el.closest('.instrument-plate');
    if(!root||el.classList.contains('native-plate'))return '';
    const value=name=>root.querySelector('[name="'+name+'"]').value;
    const metrics=[...root.querySelectorAll('.metric-v')].map(m=>m.textContent);
    switch(root.id){
      case 'fig-1':
        if($('[data-fig1-tab=G][aria-pressed=true]'))return text('#fig1-a-val');
        return text('#fig1-perturb-val')+' · '+($('[data-fig1-tab=R][aria-pressed=true]')?
          'Trace '+text('#fig1-telemetry span:nth-child(2) strong'):
          'θ = '+text('#fig1-telemetry span:first-child strong'));
      case 'calc-eq2-eq6':
        return text('#eq6-d-val')+' · '+(el.id==='eq2-ladder-canvas'?
          'n = 1 · '+el.dataset.firstMode:
          'Crossover '+text('#eq6-fcross'));
      case 'fig-2':return text('#fig2-readout')+' · '+(1000/Number($('#frequency').value)).toFixed(2)+' ms · Reported peaks 40–50 Hz';
      case 'fig-3':return 'D₂/D₁ = '+text('#fig3-reldisp-val').split(' · ')[0]+
        ' · f₂/f₁ = '+text('#fig3-ratio-val')+' · '+text('#fig3-f-val');
      case 'intersection':return 'K = '+value('K')+' · ε = '+value('e')+' · '+text('#intersection-status');
      case 'rank':return 'β = '+value('beta')+' · b = '+value('b')+' · '+text('#rank-status');
      case 'bandwidth':return 'α = '+value('alpha')+' · ε = '+value('e')+' · Width '+metrics[1];
      case 'descent':return 'g = '+value('g')+' · η = '+value('eta')+' · '+text('#gap-now').replace(' · ',' · Gap ');
    }
    return '';
  }
  const live=document.createElement('div');
  live.className='equation-value';
  card.append(live);
  function sync(){
    if(!active)return;
    if(active.id==='fig1-regime-canvas' && operator()[0]!==card.firstChild.textContent){
      show(active,operator);
      return;
    }
    const next=reading(active);
    if(live.textContent!==next)live.textContent=next;
  }
  const watch=new MutationObserver(sync);
  const hover=matchMedia('(hover:hover) and (pointer:fine)');
  let active, timer, down;
  function hide(){
    clearTimeout(timer);
    watch.disconnect();
    card.hidden=true;
    if(active){
      const ids=active.getAttribute('aria-describedby').split(' ').filter(id=>id!==card.id);
      if(ids.length)active.setAttribute('aria-describedby',ids.join(' '));
      else active.removeAttribute('aria-describedby');
    }
    active=null;
  }
  function leave(){
    clearTimeout(timer);
    timer=setTimeout(hide,200);
  }
  function show(el,content,y){
    hide();
    const [title,lines,note]=content();
    card.firstChild.textContent=title;
    card.querySelector(':scope > span').textContent=note;
    const math=card.querySelector('.stage-math');
    math.replaceChildren();
    for(const line of lines){
      const row=document.createElement('div');
      if(window.katex)katex.render(line.includes('\\frac')?'\\displaystyle '+line:line,row,{throwOnError:false});
      else row.textContent=line;
      math.append(row);
    }
    active=el;
    sync();
    const root=el.closest('.instrument-plate');
    if(root)watch.observe(root,{subtree:true,childList:true,characterData:true});
    card.hidden=false;
    const r=el.getBoundingClientRect(), h=card.offsetHeight, w=card.offsetWidth;
    const top=($('.hud-bar')?.getBoundingClientRect().bottom||0)+10;
    const lower=innerHeight-h-10;
    // Prefer unused space outside the plot. Keep the touched point exposed.
    const above=r.top-h-8, below=r.bottom+8;
    const fallback=(y??(r.top+r.bottom)/2)> (top+innerHeight)/2 ? top : lower;
    card.style.top=(above>=top?above:below<=lower?below:Math.max(top,fallback))+'px';
    card.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+(r.width-w)/2))+'px';
    el.setAttribute('aria-describedby',((el.getAttribute('aria-describedby')||'')+' '+card.id).trim());
  }
  for(const [selector,content] of figures)for(const el of document.querySelectorAll(selector)){
    if(!el.hasAttribute('tabindex'))el.tabIndex=0;
    function offer(e){
      if(e.pointerType!=='mouse'||!hover.matches||e.buttons)return;
      clearTimeout(timer);
      if(active!==el)timer=setTimeout(()=>show(el,content,e.clientY),280);
    }
    el.addEventListener('pointerenter',offer);
    // Scrolling can bring a figure under an already stationary pointer.
    el.addEventListener('pointermove',e=>{if(!active&&!down)offer(e)});
    el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&hover.matches)leave()});
    el.addEventListener('pointerdown',e=>{
      down={el,x:e.clientX,y:e.clientY,id:e.pointerId,toggle:active===el&&e.pointerType==='touch'};
      hide();
    });
    el.addEventListener('pointermove',e=>{
      if(down&&Math.hypot(down.x-e.clientX,down.y-e.clientY)>7)down=null;
    });
    el.addEventListener('pointerup',e=>{
      if(down?.el===el&&down.id===e.pointerId&&!down.toggle&&Math.hypot(down.x-e.clientX,down.y-e.clientY)<=7)
        show(el,content,e.clientY);
      down=null;
    });
    el.addEventListener('focus',()=>{if(!down&&el.matches(':focus-visible'))show(el,content)});
    el.addEventListener('blur',()=>{if(active===el)hide()});
    el.addEventListener('keydown',e=>{
      if(e.key==='?')active===el?hide():show(el,content);
    });
  }
  card.onclick=hide;
  card.onpointerenter=()=>clearTimeout(timer);
  card.onpointerleave=e=>{if(e.pointerType==='mouse')leave()};
  document.addEventListener('pointerdown',e=>{if(!card.contains(e.target)&&!active?.contains(e.target))hide()},true);
  document.addEventListener('pointercancel',()=>{down=null;hide()},true);
  document.addEventListener('pointerup',()=>{down=null});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  window.addEventListener('scroll',hide);
  window.addEventListener('resize',hide);
})();
