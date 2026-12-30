// Small-screen feedback for native range inputs. Read the completed render
// after the instrument's input handler. Never intercept or synthesize gestures.
(() => {
  const panel=document.createElement('div');
  panel.className='touch-result';
  panel.hidden=true;
  panel.setAttribute('aria-hidden','true');
  const preview=document.createElement('canvas'), label=document.createElement('div');
  panel.append(preview,label);
  document.body.append(panel);
  let active,timer,holding=false;
  function close(){
    clearTimeout(timer);
    active=null;holding=false;
    panel.hidden=true;
  }
  function release(){
    holding=false;
    clearTimeout(timer);
    timer=setTimeout(close,1100);
  }
  function update(input){
    const root=input.closest('.instrument-plate');
    const text=q=>root.querySelector(q).textContent.trim();
    const metrics=[...root.querySelectorAll('.metric-v')].map(v=>v.textContent);
    const field=id=>+root.querySelector('#'+id).value;
    let chart=root.querySelector('canvas'), message;
    switch(root.id){
      case 'fig-1':
        message=root.querySelector('[data-fig1-tab=R][aria-pressed=true]') ?
          'Trace · '+text('#fig1-telemetry span:nth-child(2) strong') : text('#fig1-regime-readout');
        break;
      case 'calc-eq2-eq6':
        message='Crossover · '+text('#eq6-fcross')+' · '+text('#eq6-lcross');
        break;
      case 'fig-2': {
        const f=+input.value;
        message=f.toFixed(1)+' Hz · '+(f>=40&&f<=50?'Inside 40–50 Hz':f<40?'Below 40–50 Hz':'Above 40–50 Hz');
        break;
      }
      case 'fig-3':
        chart=root.querySelector('#fig3-reticle-canvas');
        message='f₂/f₁ = '+text('#fig3-ratio-val')+' · '+text('#fig3-f-val');
        break;
      case 'intersection':
        message=input.name==='K'||input.name==='e' ?
          (metrics[2]==='Empty'?'No admitted frequencies':'Band · '+metrics[0]+' to '+metrics[1]) :
          text('#intersection-status');
        break;
      case 'rank':
        message=text('#rank-status');break;
      case 'bandwidth':
        message='Cutoff '+(20*(1-field('bandwidth-e'))/(.9-.54*field('bandwidth-alpha'))).toFixed(2)+' Hz · Width '+metrics[1];
        break;
      case 'descent':
        message=input.name==='g'?'Minimum ('+metrics[0]+', '+metrics[1]+') · '+(Math.abs(+input.value)>1?'On wall':'Feasible'):
          'Max. gap · '+text('#gap-now');
        break;
      default:return;
    }
    const r=input.getBoundingClientRect(), plot=chart.getBoundingClientRect();
    const top=Math.max(0,document.querySelector('.hud-bar')?.getBoundingClientRect().bottom||0);
    const bottom=innerHeight;
    const above=r.top-top-46, below=bottom-r.bottom-40;
    const up=above>=220 || above>=below;
    const space=up?above:below;
    if(space<62){panel.hidden=true;return}
    const visible=Math.max(0,Math.min(bottom,plot.bottom)-Math.max(top,plot.top));
    preview.hidden=visible>plot.height*.55 || space<180;
    label.textContent=message;
    panel.hidden=false;
    if(!preview.hidden){
      const h=Math.min(210,space-64,plot.height, (panel.clientWidth-16)*chart.height/chart.width);
      preview.style.height=h+'px';
      const scale=Math.min(1,h*Math.min(2,devicePixelRatio)/chart.height);
      const w=Math.round(chart.width*scale),height=Math.round(chart.height*scale);
      if(preview.width!==w || preview.height!==height){preview.width=w;preview.height=height}
      const ctx=preview.getContext('2d');
      ctx.clearRect(0,0,w,height);
      ctx.drawImage(chart,0,0,w,height);
    }
    panel.style.top=(up?r.top-38-panel.offsetHeight:r.bottom+34)+'px';
  }
  // The viewport scheduler sleeps when a plot leaves the screen. A deliberate
  // playback tap must bring that plot back into view, including in step mode.
  const playback='#fig1-pulse-btn,#scan-frequency,[data-fig2-control],#sweep-band,#descent [data-action="0"]';
  document.addEventListener('click',e=>{
    const button=e.target.closest(playback);
    if(!button || !e.isTrusted || innerWidth>820 || button.textContent.startsWith('Stop'))return;
    const plot=button.closest('.instrument-plate').querySelector('canvas');
    const r=plot.getBoundingClientRect();
    const top=(document.querySelector('.hud-bar')?.getBoundingClientRect().bottom||0)+8;
    if(Math.min(innerHeight,r.bottom)-Math.max(top,r.top)<.55*r.height){
      const dy=Math.max(r.top-top,button.getBoundingClientRect().bottom-innerHeight+12);
      window.scrollBy({top:dy,behavior:'instant'});
    }
  },true);
  document.addEventListener('pointerdown',e=>{
    close();
    if(e.pointerType==='mouse'||innerWidth>820||!e.target.matches('.instrument-plate input[type=range]:enabled'))return;
    active=e.target;holding=true;
    update(active);
  },true);
  document.addEventListener('input',e=>{
    if(e.target===active)update(active);
  });
  document.addEventListener('pointerup',release,true);
  for(const event of ['pointercancel','resize','blur'])window.addEventListener(event,close);
  document.addEventListener('keydown',close);
  window.addEventListener('scroll',()=>{if(!holding)close()},{passive:true});
})();
