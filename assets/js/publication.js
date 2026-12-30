// Shared, opt-in interactions for static monographs.
const Publication = (() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = preference.matches;
  const visible = new Set();
  const animations = new Map();
  let frame=0, last=0;
  function schedule() {
    if (!frame && !paused && !document.hidden && visible.size)
      frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if(paused || document.hidden) return;
    if(now-last>=40) {
      const dt=Math.min(.08,(now-last)/1000);
      last=now;
      visible.forEach(node=>animations.get(node)(dt));
    }
    schedule();
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)
      if(isIntersecting) visible.add(target); else visible.delete(target);
    schedule();
  });
  document.addEventListener('visibilitychange',schedule);
  const buttons=document.querySelectorAll('[data-motion]');
  function motion(value) {
    paused=value;
    for(const b of buttons){
      b.title=paused?'Resume motion':'Pause motion';
      b.setAttribute('aria-label',b.title);
      b.textContent=b.closest('.model')?(paused?'▷':'Ⅱ'):b.title;
    }
    schedule();
  }
  buttons.forEach(b=>b.onclick=()=>motion(!paused));
  preference.onchange=()=>motion(preference.matches);
  motion(paused);

  // Wait for horizontal intent on touch. A vertical page scroll must not
  // edit a parameter. During playback a tap is reserved for inspection.
  function scrub(canvas,update,playing=()=>false){
    let origin;
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      origin={x:e.clientX,y:e.clientY,id:e.pointerId,inspect:playing()};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(origin?.id!==e.pointerId)return;
      const dx=Math.abs(e.clientX-origin.x),dy=Math.abs(e.clientY-origin.y);
      if(!origin.moved){
        if(Math.max(dx,dy)<=7)return;
        if(e.pointerType==='touch'&&dy>dx){origin=null;return}
        origin.moved=true;
      }
      update(e);
    });
    canvas.addEventListener('pointerup',e=>{
      if(origin?.id!==e.pointerId)return;
      if(origin.moved||(!origin.inspect&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<=7))update(e);
      origin=null;
    });
    canvas.addEventListener('lostpointercapture',()=>{origin=null});
    canvas.addEventListener('pointercancel',()=>{origin=null});
  }

  function instrument(id,read,apply) {
    const node=document.getElementById(id);
    const defaults=read();
    const url=new URL(location.href);
    if(url.searchParams.get('instrument')===id){
      const state={...defaults};
      for(const key in defaults) {
        const v=url.searchParams.get(key);
        if(v!==null && v.length<32 && v.trim() && Number.isFinite(+v)) state[key]=+v;
      }
      apply(state);
    }
    node.querySelector('[data-reset]').onclick=()=>apply(defaults);
    const copy=node.querySelector('[data-share]');
    copy.onclick=async()=>{
      const link=new URL(location.pathname,location.origin);
      link.hash=id;
      link.search=new URLSearchParams({instrument:id,...read()});
      try {
        await navigator.clipboard.writeText(link.href);
        copy.textContent='Link copied';
        setTimeout(()=>copy.textContent='Copy link',1800);
      } catch { prompt('Copy instrument link',link.href); }
    };
  }
  function inspectors(definitions) {
    document.querySelectorAll('[data-equation]').forEach(plate=>{
      const [description,id,read]=definitions[plate.dataset.equation];
      const panel=document.createElement('details');
      plate.querySelector('.eq-scroll').tabIndex=0;
      panel.innerHTML='<summary>Inspect equation</summary>'+description+'<output></output>';
      if(id) {
        const link=document.createElement('a');
        link.href='#'+id;
        link.textContent='Open instrument ↓';
        panel.append(link);
      }
      const refresh=()=>{
        if(!panel.open || !read) return;
        const output=panel.querySelector('output');
        const text=read();
        if(output.textContent!==text) output.textContent=text;
      };
      panel.ontoggle=refresh;
      if(id) for(const event of ['input','click','pointerdown','pointermove','pulse'])
        document.getElementById(id).addEventListener(event,refresh);
      plate.append(panel);
    });
  }
  // Keep the shared shell's keyboard popovers reachable from their triggers.
  const popover=document.querySelector('.sci-popover');
  if(popover) {
    let origin;
    for(const trigger of document.querySelectorAll('.sym-def,.cite-ref')) {
      trigger.addEventListener('click',e=>{
        if(!popover.classList.contains('is-open')) return;
        origin=trigger;
        popover.setAttribute('aria-label',popover.querySelector('.popover-head span').textContent);
        if(e.detail===0) popover.querySelector('.popover-close').focus({preventScroll:true});
      });
    }
    popover.addEventListener('keydown',e=>{
      if(e.key==='Escape') origin?.focus({preventScroll:true});
    });
    popover.addEventListener('click',e=>{
      if(e.target.closest('.popover-close')) origin?.focus({preventScroll:true});
      if(e.target.closest('a[href^="#ref-"]')) origin?.setAttribute('aria-expanded','false');
    });
  }

  const drawer=document.querySelector('#series-drawer');
  const position=document.querySelector('.reading-position');
  const narrow=matchMedia('(max-width:1100px)');
  function placePosition() {
    if(!position || !drawer) return;
    if(narrow.matches) drawer.prepend(position);
    else document.querySelector('.hud-right').before(position);
  }
  placePosition();
  narrow.addEventListener('change',placePosition);
  if(drawer) drawer.onclick=e=>{
    if(e.target.closest('a')) document.querySelector('#hud-nav-trigger').click();
  };
  document.querySelectorAll('.sci-table').forEach(table=>{
    for(const row of table.tBodies[0].rows)
      Array.from(row.cells).forEach((cell,i)=>cell.dataset.label=table.rows[0].cells[i].textContent);
  });
  return {instrument,inspectors,scrub,get paused(){return paused;},
    animate(node,callback){animations.set(node,callback);observer.observe(node);}
  };
})();

// Preserve links to earlier section IDs and open notes from the reading rail.
function revealScientificNotes() {
  const target=document.getElementById(location.hash.slice(1));
  const panel=target?.closest('details.scientific-notes');
  if(!panel)return;
  panel.open=true;
  if(target===panel)panel.querySelector('summary').focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',revealScientificNotes);
window.addEventListener('load',revealScientificNotes);
document.querySelectorAll('a[href^="#"]').forEach(link=>{
  link.addEventListener('click',()=>{
    if(location.hash===link.hash)revealScientificNotes();
  });
});
