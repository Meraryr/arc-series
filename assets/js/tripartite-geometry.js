// Three finite, orthogonal discs with thickness. For h < 1/sqrt(2)
// their common volume is exactly the cube [-h,h]^3.
(() => {
  const canvas=document.querySelector('#intersection-model');
  const ctx=ArcInk.context(canvas);
  const tau=2*Math.PI, colors=['#e5be7d','#86bcfa','#61d6bc'];
  let yaw=.73, tilt=.57, drag;
  const layers=[0,1,2].map(i=>{
    const sample=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z];
    return Array.from({length:121},(_,k)=>sample(1,k*tau/120,0)
      .map((_,j)=>sample(1,k*tau/120,0)[(j+i)%3]));
  });
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(devicePixelRatio||1,2),R=Math.min(w*.396,h*.385);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,w,h);
    ctx.translate(w/2,h*.49);
    const cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
    function project([x,y,z]){
      const a=x*cs-z*sn,b=x*sn+z*cs;
      const zc=y*st+b*ct,k=R/(1-.14*zc);
      return [k*a,k*(y*ct-b*st),zc];
    }
    function path(points,col,width,fill){
      ctx.beginPath();for(const p of points)ctx.lineTo(p[0],p[1]);
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();
    }
    function dot(x,y,r,col){
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    }
    function glow(x,y,r,col){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col);g.addColorStop(1,'transparent');dot(x,y,r,g);
    }
    glow(0,0,1.18*R,'#5689b837');
    for(let k=0;k<120;k++){
      const a=tau*k/120;
      const tick=r=>[R*r*Math.cos(a),R*r*Math.sin(a)];
      path([tick(1.09),tick(k%5?1.10:1.12)],'#c8dcf661',.7);
    }
    const h0=.215;
    const faces=[];
    layers.forEach((layer,i)=>{
      const offset=(p,r,z)=>project(p.map((v,j)=>r*v+((i+j)%3===2?z:0)));
      const c=colors[i],rim=layer.map(p=>offset(p,1,0));
      path(rim,c+'90',1,c+'0b');
      for(let k=1;k<10;k++)spectralInk(ctx,layer.map(p=>offset(p,k/10,0)),c,.78,.46);
      for(let k=0;k<120;k+=5)path([[0,0],rim[k]],c+'49',.65);
      for(let k=-4;k<=4;k++){
        const edge=layer.map(p=>offset(p,1,h0*k/4));
        const isBoundary=Math.abs(k)===4;
        spectralInk(ctx,edge,c,isBoundary?1.52:.72,isBoundary?.96:.36);
        if(k===4||k===-4)for(let j=0;j<120;j+=3){
          const b=edge[j];dot(b[0],b[1],b[2]>0?1.45:.75,c);
          if(k===4)path([b,offset(layer[j],1,-h0)],c+'38',.6);
        }
      }
      // Show the square where the other two slabs cut each end face of the common cube.
      for(const sign of [-1,1]){
        const face=[[1,1],[-1,1],[-1,-1],[1,-1],[1,1]].map(([x,y])=>
          project([0,1,2].map(j=>[x,y,sign][(i+j)%3]*h0)));
        const depth=face.slice(0,4).reduce((sum,p)=>sum+p[2],0)/4;
        faces.push({face,c,z:depth});
      }
    });
    glow(0,0,.48*R,'#f7c87865');
    for(const {face,c,z} of faces.sort((a,b)=>a.z-b.z)){
      path(face,'#ffebbf',z>0?1.5:.85,c+(z>0?'a5':'28'));
      if(z>0)for(const p of face.slice(0,4))glow(p[0],p[1],7,c+'65');
      for(const [x,y] of face)dot(x,y,2,'#fff5d8');
    }
    ctx.font='italic '+Math.max(15,R*.09)+'px ' + arcSans;ctx.textAlign='center';
    ctx.fillStyle='#fffbe8';ctx.fillText('Γ',0,5);
    ['s','f','a'].forEach((s,i)=>{
      const a=(-.5+2*i/3)*Math.PI;
      ctx.save();
      ctx.translate(1.19*R*Math.cos(a),1.17*R*Math.sin(a)+5);
      ctx.fillStyle=colors[i];ctx.fillText('C',-3,0);
      ctx.scale(.72,.72);ctx.fillText(s,9,5);ctx.restore();
    });
  }
  function rotate(x,y){yaw+=x;tilt=Math.max(-1.45,Math.min(1.45,tilt+y));draw()}
  function reset(){yaw=.73;tilt=.57;draw()}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e};
  canvas.onpointermove=e=>{if(drag){rotate((e.clientX-drag.clientX)*.009,(e.clientY-drag.clientY)*.009);drag=e}};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onkeydown=e=>{
    const v={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];
    if(v||e.key==='Home'){e.preventDefault();v?rotate(...v):reset()}
  };
  document.querySelector('#home-view').onclick=reset;
  Publication.animate(canvas,dt=>{if(!drag){rotate(.075*dt,0)}});
  new ResizeObserver(draw).observe(canvas);window.addEventListener('arc-theme',()=>draw());arcTypeReady.then(()=>draw());draw();
})();
