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

// Keep theme choices within one collection, including when previews share a host.
(()=>{
 const site=new URL('../../',document.currentScript.src).pathname;
 const key='arc-series:white-background:'+site,root=document.documentElement;
 function readLight(){
   try{return localStorage.getItem(key)!=='no'}catch{return true}
 }
 function remember(light){
   try{localStorage.setItem(key,light?'yes':'no')}catch{}
 }
 // A direct light link selects white once. Reloads respect later toggle changes.
 const url=new URL(location.href);
 const openWhite=url.searchParams.get('theme')==='light';
 if(openWhite){
   remember(true);
   url.searchParams.delete('theme');
   try{history.replaceState(history.state,'',url.href)}catch{}
 }
 const lightAtStart=openWhite||readLight();
 if(!lightAtStart)delete root.dataset.theme;
 function update(light){
   const button=document.getElementById('appearance');
   if(light)root.dataset.theme='light';else delete root.dataset.theme;
   button.title=light?'Switch to Obsidian':'Switch to white';
   button.setAttribute('aria-label',button.title);
   button.querySelector('span').textContent=light?'Obsidian':'White';
 }
 function sync(){
   const light=readLight();
   if(light!==ArcInk.light()){
     update(light);
     window.dispatchEvent(new Event('arc-theme'));
   }
 }
 window.addEventListener('DOMContentLoaded',()=>{
   update(lightAtStart);
   document.getElementById('appearance').addEventListener('click',()=>{
     const light=!ArcInk.light();
     update(light);
     remember(light);
     window.dispatchEvent(new Event('arc-theme'));
   });
   window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()});
   window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 });
})();

// Canvas font syntax cannot resolve CSS variables.
const arcMono = '"Space Mono",ui-monospace,SFMono-Regular,Menlo,monospace';
const arcSans = '"Space Grotesk",system-ui,-apple-system,BlinkMacSystemFont,sans-serif';
// Repaint annotations from the existing state, without calling refresh or advancing time.
const arcTypeReady = document.fonts ? Promise.all([
  document.fonts.load('400 12px "Space Mono"', '42 Hz · −'),
  document.fonts.load('700 12px "Space Mono"'),
  document.fonts.load('400 16px "Space Grotesk"'),
  document.fonts.load('500 32px "Space Grotesk"')
]).then(() => document.fonts.ready).catch(() => undefined) : Promise.resolve();
