// Source-image inspection. Pixel geometry locates the horizontal axis only.
// A future numerical data source must provide its own evidence and renderer.
const FigureInspector = ({canvas, source, plot, frame, pixelX, setup}) => {
  const image = new Image();
  let bounds, failed = false;
  function draw(state) {
    const {ctx, w, h} = setup(canvas);
    ctx.clearRect(0, 0, w, h);
    const band = state.zoom === 'band';
    const [lo, hi] = band ? [20, 65] : [1, 200];
    const cursor = document.getElementById('frequency');
    cursor.min = lo;
    cursor.max = hi;
    cursor.value = state.vernierFreq;
    const hz = state.vernierFreq = +cursor.value;
    const readout = document.getElementById('fig2-readout');
    readout.textContent = 'Cursor · ' + hz.toFixed(1) + ' Hz';
    const status = document.getElementById('fig2-telemetry');
    const replay = state.probes.map(p => p.startFreq).join(' + ');
    canvas.dataset.replaying=String(state.probes.some(p=>p.progress<1));
    const text = !image.naturalWidth ? (failed ? 'Source image unavailable' : 'Loading figure…') :
      (replay ? 'Illustrative replay · '+replay+' → ~41 Hz' : 'Original plot · 3 models · 1–200 Hz');
    if(status.textContent!==text) status.textContent=text;
    if(!image.naturalWidth) return;
    const gold='#e5be7d',teal='#70d6c2',blue='#95bfff',ink='#f4eedf';
    function label(s,x,y,color,align='left',size=12){
      ctx.fillStyle=color;ctx.textAlign=align;ctx.font=size+'px ' + arcMono;ctx.fillText(s,x,y);
    }
    function line(x,y,u,v,color,width=1){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
    }
    function marker(x,y,color,r=4){
      ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=9;
      ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();ctx.shadowBlur=0;
    }
    // Keep the chart at or below its native size. Focus changes the vector axis only.
    const wide=w>=730, pane=wide?Math.min(w*.48,456):w;
    const [sx,sy,sw,sh]=frame,scale=Math.min(1,(pane-24)/sw,(wide?h-42:h-293)/sh);
    const x=(pane-sw*scale)/2,y=wide?(h-sh*scale)/2:12;
    const at=f=>x+(pixelX(f)-sx)*scale;
    const top=y+(plot.top-sy)*scale,bottom=y+(plot.bottom-sy)*scale;
    ctx.drawImage(ArcInk.light() ? image : PublishedFigures.raster(image),sx,sy,sw,sh,x,y,sw*scale,sh*scale);
    if(state.band){
      ctx.fillStyle='#69e3c92b';ctx.fillRect(at(40),top,at(50)-at(40),bottom-top);
    }
    // The curtain selects horizontal position only. No vertical data sampling.
    const cx=at(hz),width=Math.min(45,(at(200)-at(1))*.15);
    const beam=ctx.createLinearGradient(cx-width,0,cx+width,0);
    beam.addColorStop(0,'#ecc58200');beam.addColorStop(.5,'#ecc58237');beam.addColorStop(1,'#ecc58200');
    ctx.fillStyle=beam;ctx.fillRect(at(1),top,at(200)-at(1),bottom-top);
    line(cx,top,cx,bottom,gold,1.4);
    marker(at(hz),top,gold,3);
    const left=(wide?pane:0)+19,right=w-19,base=wide?(h-266)/2:h-276;
    const axis=f=>left+(right-left)*(f-lo)/(hi-lo);
    bounds={at,left,right,base,wide,pane,lo,hi};
    const inPeak=hz>=40&&hz<=50, broad=hz>=25&&hz<=50;
    const distance=hz<40?40-hz:hz-50;
    label(hz.toFixed(1)+' Hz',left,base+16,gold,'left',17);
    label(inPeak?'In peak region':distance.toFixed(1)+' Hz '+(hz<40?'below':'above')+' peak band',
      right,base+16,inPeak?teal:ink,'right',w<360?10:12);
    const rows=[[25,50,blue,'Proposition 5',broad],[40,50,teal,'Published peaks',inPeak]];
    rows.forEach(([a,b,color,title,active],i)=>{
      const t=base+32+i*46;
      label(title,left,t+9,active?ink:'#aab9c8');
      label(a+'–'+b+' Hz',right,t+9,color,'right');
      const cx=axis(hz);
      line(left,t+23,right,t+23,'#52728c',1);
      const spacing=band?1:5;
      for(let f=Math.ceil(lo/spacing)*spacing;f<=hi;f+=spacing){
        const H=f%(5*spacing)?3:6;
        line(axis(f),t+23-H,axis(f),t+23+H,'#8abaf56a');
      }
      if(i===0||state.band){
        const l=axis(a),r=axis(b);
        const shade=ctx.createLinearGradient(0,t+13,0,t+33);
        shade.addColorStop(0,color+'18');shade.addColorStop(.5,color+(active?'dc':'8a'));shade.addColorStop(1,color+'18');
        ctx.fillStyle=shade;ctx.fillRect(l,t+13,r-l,20);
        for(const X of [l,r])line(X,t+14,X,t+32,color,1.5);
        const edge=hz<a?l:hz>b?r:cx;
        if(edge!==cx){
          line(edge,t+23,cx,t+23,gold+'52',6);
          line(edge,t+23,cx,t+23,gold,1.25);
        }
      }
      marker(cx,t+23,gold);
    });
    const ruler=base+122;
    for(const f of band?[20,30,40,50,60,65]:[1,50,100,150,200]){
      line(axis(f),ruler-6,axis(f),ruler,'#92aaca');
      label(f,axis(f),ruler+15,'#bacbde','center',11);
    }
    // Reciprocal-time scale, kept separate from the published vertical axis.
    const period=f=>base+255-51*Math.log(hi/f)/Math.log(hi/lo);
    ctx.fillStyle='#101d2a';ctx.fillRect(left,base+202,right-left,56);
    for(let j=0;j<=72;j++){
      const f=lo+(hi-lo)*j/72;
      line(axis(f),period(f),axis(f),base+258,f<=hz?'#75cdbb70':'#6887a652',1.4);
    }
    if(state.band){
      ctx.fillStyle='#72e1c329';ctx.fillRect(axis(40),base+202,axis(50)-axis(40),56);
    }
    ctx.beginPath();
    for(let j=0;j<=400;j++){
      const f=lo+(hi-lo)*j/400;
      ctx.lineTo(axis(f),period(f));
    }
    ctx.strokeStyle=teal;ctx.lineWidth=1.6;ctx.stroke();
    line(axis(hz),base+202,axis(hz),base+258,gold,1.3);
    marker(axis(hz),period(hz),gold,4);
    label('T = 1/f · log scale',left+3,base+272,ink,'left',10);
    label((1000/hz).toFixed(2)+' ms',right,base+272,gold,'right');
    if(replay){
      const rail=f=>left+12+(right-left-24)*(f-30)/25;
      for(const f of [35,41,50])label(f+' Hz',rail(f),base+164,ink,'center',11);
      for(const p of state.probes){
        const color=p.startFreq===35?teal:blue;
        const f=p.startFreq+(41-p.startFreq)*p.progress;
        const t=base+(p.startFreq===35?178:187);
        line(rail(p.startFreq),t,rail(41),t,color+'55',2);
        line(rail(p.startFreq),t,rail(f),t,color,2);
        marker(rail(f),t,color);
      }
    }else{
      // Unit phase at the selected frequency. No amplitudes from the raster.
      label('Phase · 50 ms',left,base+156,ink);
      label((hz*.05).toFixed(3)+' turns',right,base+156,gold,'right');
      for(let j=0;j<11;j++){
        ctx.beginPath();
        for(let k=0;k<=400;k++){
          const u=k/400,a=2*Math.PI*.05*hz*u;
          ctx.lineTo(left+(right-left)*u,base+179+(j-5)*.98*Math.cos(a)+13*Math.sin(a));
        }
        ctx.lineWidth=j===5?1.9:.85;ctx.strokeStyle=j===5?gold:teal+'85';ctx.stroke();
      }
    }
  }
  canvas.dataset.source=source;
  function inspect(e){
    if(!bounds)return;
    const {at,left,right,base,wide,pane,lo,hi}=bounds;
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const chart=wide?x<pane:y<base;
    const t=chart?(x-at(lo))/(at(hi)-at(lo)):(x-left)/(right-left);
    const input=document.getElementById('frequency');
    input.value=lo+Math.max(0,Math.min(1,t))*(hi-lo);
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  const playing=()=>canvas.dataset.scanning==='true'||canvas.dataset.replaying==='true';
  Publication.scrub(canvas,inspect,playing);
  // Touch WebKit can synthesize a mouse move at the tap after scrolling.
  // Only a captured drag or a hover-capable pointer may scrub the axis.
  const hover=matchMedia('(hover: hover) and (pointer: fine)');
  canvas.addEventListener('pointermove',e=>{
    if(!e.buttons && !playing() && e.pointerType==='mouse' && hover.matches)inspect(e);
  });
  return {draw,load(refresh) {
    image.onload=refresh;
    image.onerror=()=>{failed=true;refresh();};
    image.src=source;
  }};
};
