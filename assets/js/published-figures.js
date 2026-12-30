// Display-only transfer for the reviewed monochrome plates. Never read plot
// coordinates or infer series membership from the intensity of an ink pixel.
const PublishedFigures = (() => {
  const cache = new WeakMap();
  function ramp(stops) {
    return Array.from({length:256}, (_,i) => {
      const j = Math.max(1, stops.findIndex(s => i <= s[0]));
      const [a,...low] = stops[j-1], [b,...high] = stops[j];
      return low.map((v,k) => Math.round(v+(high[k]-v)*(i-a)/(b-a)));
    });
  }
  const ink = ramp([[0,10,15,22],[20,31,55,79],[85,98,162,210],
    [160,151,209,231],[224,222,233,232],[255,255,245,218]]);
  const margin = ramp([[0,102,169,193],[27,10,15,22],[95,144,180,205],
    [176,221,225,222],[255,255,245,218]]);
  // Inclusive bounds of light paper on navy pages, in native source pixels.
  const plates = {
    'source-1': [[399,413,911,748],[1025,413,1538,748],[1652,413,2164,748]],
    'source-2': [[369,240,2333,1155]],
    'source-3': [[315,240,2279,1155]]
  };
  function raster(img,id) {
    if (cache.has(img)) return cache.get(img);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    ctx.drawImage(img,0,0);
    let pixels;
    try { pixels = ctx.getImageData(0,0,c.width,c.height); }
    catch { return img; } // Restricted canvas access leaves the source usable.
    const d = pixels.data, boxes = plates[id];
    for(let y=0,i=0;y<c.height;y++) {
      const row = boxes?.filter(b => y>=b[1] && y<=b[3]);
      for(let x=0;x<c.width;x++,i+=4) {
        const l = (54*d[i]+183*d[i+1]+19*d[i+2]+128)>>8;
        let paper = !row;
        if(row) for(const b of row) {
          if(x>=b[0] && x<=b[2]) {
            // Rounded corners of the three architecture cards.
            paper = id!=='source-1' ||
              Math.max(0,b[0]+17-x,x-b[2]+17)**2 +
              Math.max(0,b[1]+17-y,y-b[3]+17)**2 <= 17**2;
            break;
          }
        }
        const rgb = paper ? ink[255-l] : margin[l];
        d[i]=rgb[0]; d[i+1]=rgb[1]; d[i+2]=rgb[2];
      }
    }
    ctx.putImageData(pixels,0,0);
    cache.set(img,c);
    return c;
  }

  function switcher(host,before,onChange) {
    const bar=document.createElement('div');
    bar.className='plate-mode';
    const label=document.createElement('span'), button=document.createElement('button');
    button.type='button';
    button.className='ctrl-btn';
    button.textContent='Original Figure';
    button.setAttribute('aria-controls',host.id);
    function set(original) {
      label.textContent=original?'Published colors':'Observatory colors';
      button.setAttribute('aria-pressed',String(original));
      host.classList.toggle('original-plate',original);
    }
    set(false);
    button.onclick=()=>{
      const original=button.getAttribute('aria-pressed')==='false';
      set(original);
      onChange(original);
    };
    bar.append(label,button);
    before.before(bar);
    if(host.id!=='fig-2'){
      const sync=()=>{if(host.classList.contains('original-plate')!==ArcInk.light())button.click()};
      sync();
      window.addEventListener('arc-theme',sync);
    }
    return bar;
  }

  document.querySelectorAll('.ii-source').forEach(panel=>{
    const view=panel.querySelector('.ii-pan'), img=view.querySelector('img');
    let plate, bar;
    function update() {
      if(!panel.open) {
        plate?.remove();
        cache.delete(img);
        plate=null;
        return;
      }
      if(plate || !img.naturalWidth) return;
      plate=raster(img,panel.id);
      if(plate===img) { plate=null; return; }
      plate.setAttribute('aria-hidden','true');
      plate.style.width=img.style.width;
      view.append(plate);
      bar ??= switcher(panel,view,()=>{});
    }
    panel.querySelector('input').addEventListener('input',e=>{
      if(plate) plate.style.width=100*e.target.value+'%';
    });
    panel.addEventListener('toggle',update);
    img.addEventListener('load',update);
    if(location.hash==='#'+panel.id) panel.open=true;
    update();
  });
  return {raster,switcher};
})();
