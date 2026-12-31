// The mapping applies only to chart strokes, text, backgrounds and gradient stops.
// Image pixels, coordinates, domains, opacities and instrument data remain native.
const ArcInk=(()=>{
 const light=()=>document.documentElement.dataset.theme==='light';
 const cache=new Map(), contexts=new WeakMap();
 function ink(value){
  if(!light()||typeof value!=='string')return value;
  if(cache.has(value))return cache.get(value);
  let channels;
  if(/^#[\da-f]{6}([\da-f]{2})?$/i.test(value)){
    channels=value.slice(1).match(/../g).map(c=>parseInt(c,16));
    if(channels.length===4)channels[3]/=255;
  }else if(/^rgba?\(/.test(value))channels=value.match(/[-+]?[.\d]+(?:e[-+]?\d+)?/gi).map(Number);
  if(!channels)return value;
  const [r,g,b,a=1]=channels;
  let rgb;
  if(Math.max(r,g,b)<66)rgb='255,255,255';
  else if(Math.max(r,g,b)<100)rgb='211,230,233';
  else if(r>g+30&&g>b+27)rgb=g>150?'143,94,21':'167,62,40';
  else if(r>g+45)rgb='169,65,41';
  else if(g>r+35&&g>b)rgb='5,111,94';
  else if(b>g+32&&r>g)rgb='107,78,142';
  else if(b>r+35)rgb='39,94,154';
  else if(b>g+30)rgb='107,78,142';
  else rgb='32,51,58';
  const out='rgba('+rgb+','+a+')';
  if(cache.size<1200)cache.set(value,out);
  return out;
 }
 function context(canvas){
  if(contexts.has(canvas))return contexts.get(canvas);
  const raw=canvas.getContext('2d'),methods=new Map();
  const proxy=new Proxy(raw,{
    get(c,k){
      if(typeof c[k]!=='function')return c[k];
      if(!methods.has(k)){
       const fn=c[k].bind(c);
       methods.set(k,k==='createLinearGradient'||k==='createRadialGradient'?(...args)=>{
         const gradient=fn(...args),add=gradient.addColorStop.bind(gradient);
         gradient.addColorStop=(n,col)=>add(n,ink(col));
         return gradient;
       }:fn);
      }
      return methods.get(k);
    },
    set(c,k,v){
      if(k==='globalCompositeOperation'&&v==='lighter'&&light())v='source-over';
      c[k]=k==='fillStyle'||k==='strokeStyle'||k==='shadowColor'?ink(v):v;
      return true;
    }
  });
  contexts.set(canvas,proxy);return proxy;
 }
 return {light,context};
})();

// Apply the saved preference before first paint. Only an explicit Obsidian preference overrides white.
(()=>{
 const key='arc-series:white-background',root=document.documentElement;
 let saved=true;
 try{saved=localStorage.getItem(key)!=='no'}catch{}
 if(!saved)delete root.dataset.theme;
 function update(light){
   const button=document.getElementById('appearance');
   if(light)root.dataset.theme='light';else delete root.dataset.theme;
   button.setAttribute('aria-pressed',String(light));
   button.title=light?'Switch to Obsidian':'Switch to white';
   button.querySelector('span').textContent=light?'Obsidian':'White';
 }
 window.addEventListener('DOMContentLoaded',()=>{
   update(saved);
   document.getElementById('appearance').addEventListener('click',()=>{
     const light=!ArcInk.light();
     update(light);
     try{localStorage.setItem(key,light?'yes':'no')}catch{}
     window.dispatchEvent(new Event('arc-theme'));
   });
   window.addEventListener('pageshow',e=>{
     if(!e.persisted)return;
     try{
       const light=localStorage.getItem(key)!=='no';
       if(light!==ArcInk.light()){update(light);window.dispatchEvent(new Event('arc-theme'))}
     }catch{}
   });
 });
})();
