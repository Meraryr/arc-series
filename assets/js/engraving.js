// Small vector studies for the instrument index. Links own the accessible names.
function engraveDirectory(study){
  document.querySelectorAll('.directory svg').forEach((svg,index)=>{
    svg.setAttribute('viewBox','0 0 200 84');
    svg.style.height='clamp(70px,7vw,98px)';
    const add=(name,attrs)=>{
      const element=document.createElementNS(svg.namespaceURI,name);
      for(const k in attrs)element.setAttribute(k,attrs[k]);
      svg.append(element);
    };
    function stroke(fn,stroke,opacity=.7,width=1,n=70){
      const points=Array.from({length:n+1},(_,i)=>fn(i/n).map(x=>x.toFixed(2)).join(','));
      add('path',{d:'M'+points.join('L'),fill:'none',stroke,opacity,'stroke-width':width});
    }
    function core(cx,cy,fill,r=2){
      add('circle',{cx,cy,r:r*2.5,opacity:.14,fill});
      add('circle',{cx,cy,r,fill});
    }
    study(index,stroke,core);
  });
}
