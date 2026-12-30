/* ==========================================================================
   PAPER I V3 INTERACTIVE OBSERVATORY INSTRUMENTS
   "Obsidian and gold for identity. ARC colors for information. Motion for understanding."
   Strict Epistemic & IP Discipline:
     - LIVE CALCULATION: 3x3 Jacobi symmetric eigensolver (disclosed illustrative
       matrix M_0 + delta*E), Dispersion Crossover Eqs. (2) & (6), Full Prop. 7
       Eqs. (8) & (9) with omega = 2*pi*f reconciliation.
     - PUBLISHED RESULT: Original PDF raster with a frequency cursor.
       35/50 Hz animation explicitly labeled as a replay of reported Prop. 6 results.
     - CONCEPTUAL VISUALIZATION: Hero observatory graphic & 2D stop-band mode mesh.
   ========================================================================== */

(function () {
  'use strict';

  function setupHiDPICanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(220, Math.round(rect.width));
    const h = Math.max(165, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = ArcInk.context(canvas);
    // Start every instrument frame with the same paint state across tabs and resets.
    if (canvas.classList.contains("plot-canvas")) {ctx.restore();ctx.save();ctx.beginPath();}
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function setTelemetry(node,markup) {
    if(node.dataset.last===markup) return;
    node.dataset.last=markup;
    node.innerHTML=markup;
  }

  function fmtSci(val, unit) {
    if (!isFinite(val) || val === 0) return '0' + (unit ? ' ' + unit : '');
    const exp = Math.floor(Math.log10(Math.abs(val)));
    const mant = val / Math.pow(10, exp);
    return mant.toFixed(2) + ' x 10^' + exp + (unit ? ' ' + unit : '');
  }

  function fmtFreq(val) {
    if (!isFinite(val)) return '0 Hz';
    if (val >= 0.05 && val < 1e4) return val.toFixed(2) + ' Hz';
    return fmtSci(val, 'Hz');
  }

  /* ========================================================================
     EXACT 3x3 JACOBI SYMMETRIC EIGENSOLVER (Disclosed Numerical Math)
     Returns sorted eigenvalues lambda[0] <= lambda[1] <= lambda[2],
     orthonormal column eigenvectors vecs[0..2], and orthogonality residual.
     ======================================================================== */
  function jacobiEigen3x3(mat) {
    const A = [
      [mat[0][0], mat[0][1], mat[0][2]],
      [mat[1][0], mat[1][1], mat[1][2]],
      [mat[2][0], mat[2][1], mat[2][2]]
    ];
    const V = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1]
    ];

    for (let iter = 0; iter < 30; iter++) {
      let p = 0, q = 1;
      let maxOff = Math.abs(A[0][1]);
      if (Math.abs(A[0][2]) > maxOff) { p = 0; q = 2; maxOff = Math.abs(A[0][2]); }
      if (Math.abs(A[1][2]) > maxOff) { p = 1; q = 2; maxOff = Math.abs(A[1][2]); }
      if (maxOff < 1e-13) break;

      const diff = A[q][q] - A[p][p];
      let t;
      if (Math.abs(A[p][q]) < 1e-15 * Math.abs(diff)) {
        t = A[p][q] / diff;
      } else {
        const phi = diff / (2 * A[p][q]);
        t = 1 / (Math.abs(phi) + Math.sqrt(phi * phi + 1));
        if (phi < 0) t = -t;
      }
      const c = 1 / Math.sqrt(1 + t * t);
      const s = t * c;
      const tau = s / (1 + c);
      const apq = A[p][q];

      A[p][q] = 0;
      A[q][p] = 0;
      A[p][p] -= t * apq;
      A[q][q] += t * apq;

      for (let r = 0; r < 3; r++) {
        if (r !== p && r !== q) {
          const arp = A[r][p];
          const arq = A[r][q];
          A[r][p] = arp - s * (arq + tau * arp);
          A[p][r] = A[r][p];
          A[r][q] = arq + s * (arp - tau * arq);
          A[q][r] = A[r][q];
        }
      }
      for (let r = 0; r < 3; r++) {
        const vrp = V[r][p];
        const vrq = V[r][q];
        V[r][p] = vrp - s * (vrq + tau * vrp);
        V[r][q] = vrq + s * (vrp - tau * vrq);
      }
    }

    // Collect eigenpairs & sort ascending: lambda_1 <= lambda_2 <= lambda_3
    const pairs = [0, 1, 2].map((idx) => ({
      val: A[idx][idx],
      vec: [V[0][idx], V[1][idx], V[2][idx]]
    }));
    pairs.sort((a, b) => a.val - b.val);

    // Compute exact orthogonality residual max_{i != j} |v_i . v_j|
    const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const residual = Math.max(
      Math.abs(dot(pairs[0].vec, pairs[1].vec)),
      Math.abs(dot(pairs[0].vec, pairs[2].vec)),
      Math.abs(dot(pairs[1].vec, pairs[2].vec))
    );

    return {
      values: pairs.map((p) => p.val),
      vectors: pairs.map((p) => p.vec),
      residual
    };
  }

  function alignVectorSign(refVec, vec) {
    const d = refVec[0] * vec[0] + refVec[1] * vec[1] + refVec[2] * vec[2];
    return d < 0 ? [-vec[0], -vec[1], -vec[2]] : vec;
  }

  const pipeline = document.getElementById('pipeline');
  let pipelineTime = 0;
  let pipelineX = 0.5;

  function drawPipeline() {
    if (!pipeline) return;
    const { ctx, w, h } = setupHiDPICanvas(pipeline);
    ctx.clearRect(0, 0, w, h);

    const compact = w < 540;
    const spacing = compact ? w * .35 : w * .32;
    const stages = [
      { x: w / 2 - spacing, y: h * 0.50, sym: 'R', sub: 'Relations' },
      { x: w * 0.50, y: h * 0.50, sym: 'S', sub: 'Spectrum' },
      { x: w / 2 + spacing, y: h * 0.50, sym: 'G', sub: 'Geometry' }
    ];
    // Reserve a shaft, arrowhead and breathing room for the moving rings.
    const rad = compact ? Math.min((spacing - 26) / 2, h * .31) : Math.min(w * .115, h * .35);

    // Subtle precision coordinate grid
    ctx.strokeStyle = 'rgba(225, 187, 123, 0.08)';
    ctx.lineWidth = 1;
    const step = compact ? 32 : 44;
    for (let x = step; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke();
    }

    // Subtle radial optical backlight behind each operator stage
    stages.forEach((st) => {
      const hGlow = ctx.createRadialGradient(st.x, st.y, 4, st.x, st.y, rad * 1.45);
      hGlow.addColorStop(0, 'rgba(225, 187, 123, 0.12)');
      hGlow.addColorStop(1, 'rgba(225, 187, 123, 0)');
      ctx.fillStyle = hGlow;
      ctx.beginPath(); ctx.arc(st.x, st.y, rad * 1.45, 0, Math.PI * 2); ctx.fill();
    });

    // Composition order only. A broad highlight moves along each fixed
    // arrow in sequence. Both directions stay legible with motion paused.
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const center = (stages[i].x + stages[i + 1].x) / 2;
      const half = Math.min((spacing - 2 * rad - 10) / 2, compact ? 16 : 42);
      const start = center - half, end = center + half, y = h / 2;
      const head = compact ? 4 : 6;
      const phase = (pipelineTime / 4.8 - i * .5) * Math.PI * 2;
      const gold = ctx.createLinearGradient(start, y, end, y);
      for (const t of [0, .5, 1]) {
        const light = Math.max(0, Math.cos(phase - t * 1.25)) ** 3;
        gold.addColorStop(t, 'rgb(' + (194 + 58 * light) + ',' +
          (155 + 70 * light) + ',' + (99 + 68 * light) + ')');
      }
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(start, y); ctx.lineTo(end, y);
      ctx.moveTo(end - head, y - head); ctx.lineTo(end, y);
      ctx.lineTo(end - head, y + head);
      ctx.stroke();
    }
    ctx.restore();

    // Stage 1: R Relational Coupling Graph
    {
      const cx = stages[0].x, cy = stages[0].y;
      const nodes = [0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2 + pipelineTime * 0.18 + (pipelineX - 0.5) * 0.4;
        const z=.48*Math.sin(2*a+pipelineTime*.24);
        const r=rad*(.8+.19*z);
        return [cx+r*Math.cos(a),cy+r*Math.sin(a),z];
      });
      ctx.strokeStyle = 'rgba(225, 187, 123, 0.40)';
      ctx.lineWidth = 1.15;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          ctx.beginPath();
          const [x,y,z]=nodes[i],[u,v,d]=nodes[j];
          const tint=ctx.createLinearGradient(x,y,u,v);
          tint.addColorStop(0,'#efc381');tint.addColorStop(.5,'#80a6cc');tint.addColorStop(1,'#efc381');
          // A bundle is a single edge, anchored to the same pair throughout.
          for(let m=-2;m<=2;m++){
            ctx.beginPath();ctx.moveTo(x,y);
            ctx.quadraticCurveTo((x+u)/2+(v-y)*m*.055,(y+v)/2-(u-x)*m*.055,u,v);
            ctx.globalAlpha=m?.2:.78+.2*(z+d);ctx.strokeStyle=tint;ctx.lineWidth=m?.72:1.2;ctx.stroke();
          }
          ctx.globalAlpha=1;

        }
      }
      nodes.forEach((n, idx) => {
        ctx.fillStyle = idx === 0 ? '#fff0d7' : '#e1bb7b';
        ctx.beginPath(); ctx.arc(n[0], n[1], idx === 0 ? 4.0 : 3.0, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Stage 2: S Orthogonal Eigenbasis Tripod
    {
      const cx = stages[1].x, cy = stages[1].y;
      ctx.strokeStyle = 'rgba(225, 187, 123, 0.34)';
      ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      const yawH = pipelineTime * 0.42 + (pipelineX - 0.5) * 0.9;
      const tilt=.56+.17*Math.sin(.38*pipelineTime);
      const axes=['#efc381','#71d6bf','#fff0d7'].map((c,i)=>({
        c,v:rot3D([[1,0,0],[0,0,1],[0,-1,0]][i],yawH,tilt)
      }));
      axes.forEach(({v,c},i)=>{
        const other=axes[(i+1)%3].v;
        for(let j=1;j<=5;j++){
          const points=Array.from({length:65},(_,k)=>{
            const p=v.map((q,l)=>q*Math.cos(k*Math.PI/32)+other[l]*Math.sin(k*Math.PI/32));
            return [cx+rad*j*.176*p[0],cy+rad*j*.176*p[1],p[2]];
          });
          spectralInk(ctx,points,c,j===5?1.2:.7,j===5?.87:.4,5);
        }
      });
      axes.forEach((ax) => {
        const tx = cx + ax.v[0] * rad * 0.88;
        const ty = cy + ax.v[1] * rad * 0.88;
        ctx.strokeStyle = ax.c;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = ax.c;
        ctx.beginPath(); ctx.arc(tx, ty, 3.6, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Stage 3: G Conceptual Regime Schematic (BOUND / THRESHOLD / FREE)
    {
      const cx = stages[2].x, cy = stages[2].y;
      const rings = [
        { r: rad * 0.96, c: 'rgba(104, 184, 158, 0.85)', dash: [] },
        { r: rad * 0.66, c: 'rgba(225, 187, 123, 0.92)', dash: [4, 4] },
        { r: rad * 0.36, c: 'rgba(209, 110, 90, 0.90)', dash: [] }
      ];
      rings.forEach((rg, i) => {
        ctx.save();
        const radius=rg.r;
        for(let j=0;j<10;j++){
          const a=j*Math.PI/10+pipelineTime*(i%2?-.23:.2);
          const points=Array.from({length:65},(_,k)=>{
            const t=k*Math.PI/32,x=radius*Math.cos(t),y=radius*.73*Math.sin(t);
            return [cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a),Math.sin(t)];
          });
          spectralInk(ctx,points,rg.c,.85,.65,6);
        }
        ctx.strokeStyle = rg.c;
        ctx.lineWidth = i === 1 ? 2.0 : 1.5;
        ctx.setLineDash(rg.dash);
        ctx.beginPath();
        ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = '#e1bb7b';
      ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill();
    }

    // Minimal metallic labels
    stages.forEach((st) => {
      ctx.fillStyle = '#e1bb7b';
      ctx.font = (compact ? '10px' : '11px') + ' "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(st.sym + ' · ' + st.sub, st.x, h - 12);
    });
  }

  function setPipelineView(value) {
    pipelineX=Math.max(0,Math.min(1,value));
    drawPipeline();
  }
  pipeline.parentElement.onpointermove=e=>{
    if(e.target.closest('#stage-equation'))return;
    const r=pipeline.getBoundingClientRect();
    setPipelineView((e.clientX-r.left)/r.width);
  };
  pipeline.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return;
    e.preventDefault();
    setPipelineView(e.key==='Home'?.5:pipelineX+(e.key==='ArrowLeft'?-.1:.1));
  };

  // Read the same TeX used by the three operator sections.
  const stageMap=pipeline.parentElement;
  const stageButtons=[...stageMap.querySelectorAll('[data-stage]')];
  const stageCard=document.getElementById('stage-equation');
  const stagesInfo=[
    ['1.1 · Relation construction','The state X determines a symmetric matrix of pairwise relations.'],
    ['1.2 · Spectral decomposition','The matrix yields eigenvalues λ, eigenvectors V and spectral coordinates C.'],
    ['1.3 · Geometric classification','The spectrum determines the regime Γ.']
  ];
  let selectedStage=null, pinned=false, dismissal;
  function closeStage(){
    clearTimeout(dismissal);
    stageCard.hidden=true;
    selectedStage?.setAttribute('aria-expanded','false');
    selectedStage?.removeAttribute('aria-describedby');
    selectedStage=null;
    pinned=false;
  }
  function placeStage(){
    if(!selectedStage)return;
    const r=stageMap.getBoundingClientRect(), b=selectedStage.getBoundingClientRect();
    const center=b.left+b.width/2-r.left;
    const left=Math.max(0,Math.min(r.width-stageCard.offsetWidth,center-stageCard.offsetWidth/2));
    stageCard.style.left=left+'px';
    stageCard.style.setProperty('--tip',(center-left)+'px');
    const above=r.bottom+stageCard.offsetHeight+10>innerHeight &&
      r.top>stageCard.offsetHeight+85;
    stageCard.classList.toggle('above',above);
  }
  function showStage(button,hold){
    closeStage();
    selectedStage=button;
    pinned=hold;
    const [title,description]=stagesInfo[stageButtons.indexOf(button)];
    const source=document.querySelector('[data-equation="'+button.dataset.stage+'"] .eq-scroll');
    const tex=source.querySelector('annotation')?.textContent || source.textContent.replaceAll('$$','');
    const math=stageCard.querySelector('.stage-math');
    math.replaceChildren();
    // Split the long regime set onto a second line for small screens.
    const lines=tex.replace(String.raw`\Gamma \in`,String.raw`\Gamma|\Gamma \in`).split('|');
    for(const line of lines){
      const row=document.createElement('div');
      if(window.katex)katex.render(line,row,{throwOnError:false});
      else row.textContent=line;
      math.append(row);
    }
    stageCard.querySelector('strong').textContent=title;
    stageCard.querySelector('.stage-description').textContent=description;
    button.setAttribute('aria-expanded','true');
    stageCard.hidden=false;
    button.setAttribute('aria-describedby',stageCard.id);
    placeStage();
  }
  function leaveStage(){
    clearTimeout(dismissal);
    if(!pinned) dismissal=setTimeout(closeStage,220);
  }
  function dismissStage(){
    const origin=selectedStage;
    if(stageCard.contains(document.activeElement))origin?.focus({preventScroll:true});
    closeStage();
  }
  stageButtons.forEach(button=>{
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-controls',stageCard.id);
    button.onpointerenter=e=>{
      if(e.pointerType==='mouse' && matchMedia('(hover:hover)').matches)showStage(button,false);
    };
    button.onpointerleave=leaveStage;
    button.onfocus=()=>{if(button.matches(':focus-visible'))showStage(button,false)};
    button.onclick=e=>pinned&&selectedStage===button?closeStage():showStage(button,e.detail===0||!matchMedia('(hover:hover)').matches);
  });
  stageCard.onpointerenter=()=>clearTimeout(dismissal);
  stageCard.onpointerleave=leaveStage;
  stageCard.querySelector('button').onclick=dismissStage;
  stageMap.addEventListener('focusout',e=>{
    if(e.relatedTarget&&!stageMap.contains(e.relatedTarget))closeStage();
  });
  document.addEventListener('pointerdown',e=>{
    if(!stageMap.contains(e.target))closeStage();
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissStage()});
  new ResizeObserver(placeStage).observe(stageMap);

  // Conceptual surface. Camera changes never enter the scientific models.
  const heroCanvas = document.getElementById('hero-operator-canvas');
  let heroT = 0, elevation = .59, drag = null;
  const tau = 2 * Math.PI;
  const {sin, cos} = Math;
  function drawHeroObservatory() {
    const {ctx:c,w,h} = setupHiDPICanvas(heroCanvas);
    c.clearRect(0,0,w,h);
    const scale = Math.min(w/3.7,h/2.82);
    c.save();
    c.translate(w/2,h*.51);
    c.scale(scale,scale);
    const line = (a,b,color,width=1) => {
      c.strokeStyle=color;
      c.lineWidth=width/scale;
      c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
    };
    function dot(x,y,r,color) {
      c.fillStyle=color;
      c.beginPath(); c.arc(x,y,r/scale,0,tau); c.fill();
    }
    function flare(x,y,n,rgb) {
      const g=c.createRadialGradient(x,y,0,x,y,n/scale);
      for (const [offset,alpha] of [[0,1],[.12,.55],[.38,.14],[1,0]])
        g.addColorStop(offset,'rgba('+rgb+','+alpha+')');
      dot(x,y,n,g);
      dot(x,y,1.7,'#fffbe9');
    }
    for(let i=-6;i<=6;i++){
      line([i*.24,-1.1],[i*.24,1.1],'#91c0f010',.65);
      line([-1.5,i*.24],[1.5,i*.24],'#91c0f010',.65);
    }
    for(let i=0;i<180;i++){
      const a=i*tau/180, r=i%15?1.265:1.31;
      line([1.24*cos(a),1.24*sin(a)],[r*cos(a),r*sin(a)],i%15?'#9bb5d154':'#f6cb86aa',.8);
    }
    for (const [rx,ry,angle] of [[1.21,1.21,0],[1.64,.42,-.32],[1.48,.77,.48],[1.38,.54,-.98]]) {
      c.beginPath(); c.ellipse(0,0,rx,ry,angle,0,tau);
      c.strokeStyle=angle?'#d8b57c66':'#9fb9d049';c.lineWidth=.75/scale;c.stroke();
    }
    const blue='113,183,255', gold='255,199,115';
    for(const [x,y,label,rgb] of [[-1.55,.51,'ℛ',gold],[.37,-1.21,'𝒮',blue],[1.36,.66,'𝒢',gold]]) {
      c.setLineDash([4/scale,5/scale]);
      line([-x,-y],[x,y],'rgba('+rgb+',.45)');
      c.setLineDash([]);
      flare(x,y,17,rgb);
      c.fillStyle='rgb('+rgb+')';
      c.font='italic '+ Math.max(.12,15/scale)+'px serif';
      c.fillText(label,x+.05,y-.04);
    }
    c.rotate(-.32);
    c.globalCompositeOperation='lighter';
    // A corrugated torus with elliptical meridians, projected in three dimensions.
    function project(u,v) {
      const a=u+heroT, t=1.5*u+.35;
      const r=.89+.49*cos(v)*cos(t)-.28*sin(v)*sin(t);
      const z=.49*cos(v)*sin(t)+.28*sin(v)*cos(t)+.24*sin(2*u+.35);
      const x=r*cos(a), y=r*sin(a);
      return [x,y*sin(elevation)-z*cos(elevation),y*cos(elevation)+z*sin(elevation)];
    }
    function strand(m,idx,count,steps) {
      const u=tau*idx/count;
      const rgb=m ? (cos(3*u+.4)>.04?gold:blue) : (idx<count/2?gold:blue);
      const points=[];
      for(let j=0;j<=steps;j++){
        const t=tau*j/steps;
        const [x,y,d]=m?project(u,t):project(t,u);
        const k=1/(1-.082*d);
        points.push([x*k,y*k,d]);
      }
      spectralInk(c,points,'rgb('+rgb+')',(idx%9?.78:1.24)/scale,
        idx%9?(m?.42:.29):.75,12);
    }
    for(let i=0;i<126;i++) strand(true,i,126,60);
    for(let i=0;i<72;i++) strand(false,i,72,168);
    flare(0,0,29,gold);
    c.restore();
  }
  function home() {heroT=0; elevation=.59; drawHeroObservatory();}
  document.querySelector('#home-view').onclick=home;
  heroCanvas.onpointerdown=e=>{
    heroCanvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY];
  };
  heroCanvas.onlostpointercapture=()=>drag=null;
  heroCanvas.onpointermove=e=>{
    if (!drag) return;
    heroT+=(e.clientX-drag[0])*.009;
    elevation+=(e.clientY-drag[1])*.009;
    drag=[e.clientX,e.clientY];
    drawHeroObservatory();
  };
  heroCanvas.onkeydown=e=>{
    if(e.key==='Home') home();
    else if(e.key.startsWith('Arrow')){
      heroT+=(e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0);
      elevation+=(e.key==='ArrowUp'?-.12:e.key==='ArrowDown'?.12:0);
      drawHeroObservatory();
    } else return;
    e.preventDefault();
  };

  /* ========================================================================
     INSTRUMENT 1 (FIGURE 1):
       Single Disclosed 3x3 Symmetric Matrix Example Carried Through R -> S -> G
       - R (LIVE CALCULATION): 3-Node Coupling Graph + Real-Time Symmetric Matrix M
       - S (LIVE CALCULATION): Real 3x3 Jacobi Eigensolver + Depth-Cued 3D Basis
         + Exact Numerical Principal Subspace Angle arccos(|v_3 . v_3'|)
       - G (CONCEPTUAL VISUALIZATION): Luminous 2D Stop-Band Mode Field (Eqs. 3-5)
     ======================================================================== */
  // Navigation glyphs are schematics, excluded from the accessible data views.
  const glyphs=document.querySelectorAll('.directory svg');
  const palette=['#e3bc79','#88baff','#75cdbc','#ee9278'];
  function stroke(index,points,opacity=1,width=1,color=palette[index]) {
    const p=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    p.setAttribute('points',points.join(' '));
    p.setAttribute('stroke',color);
    p.setAttribute('stroke-width',width);
    p.setAttribute('opacity',opacity);
    p.setAttribute('fill','none');
    glyphs[index].append(p);
  }
  const curve=fn=>Array.from({length:121},(_,i)=>fn(i/120));
  for(let j=0;j<12;j++){
    const a=j*tau/24;
    stroke(0,curve(t=>[100+49*cos(t*tau)*cos(a)-19*sin(t*tau)*sin(a),
      30+25*cos(t*tau)*sin(a)+12*sin(t*tau)*cos(a)]),.7,.85);
    stroke(1,curve(t=>[26+148*t,54-48*t**(1+j*.21)]),j===0||j===11?1:.23,j===0||j===11?1.6:.7,palette[1]);
    stroke(2,curve(t=>[20+160*t,54-(48-j)*Math.exp(-((t-.42-j*.015)**2)/(.016+j*.001))]),.89-j*.05,1.1);
    stroke(3,curve(t=>[25+150*t,7+47*(1-1/(1+9*t)**(.7+j*.11))]),j===4?1:.39,j===4?2:.8);
  }
  stroke(0,[[27,48],[173,12]],.8);

  stroke(1,[[26,39],[174,22]],1,1.3,palette[0]);
  stroke(1,[[100,5],[100,55]],.48);
  stroke(2,[[87,4],[87,55]],.6);
  for(let i=0;i<6;i++){
    const t=i*.17;
    stroke(3,[[25+150*t,7+47*(1-1/(1+9*t)**1.14)],[25+150*t,55]],.65);
  }

  // Disclosed illustrative symmetric positive-definite 3x3 example matrix M_0
  const M0 = [
    [1.45, 0.38, 0.14],
    [0.38, 0.92, 0.26],
    [0.14, 0.26, 0.58]
  ];
  // Symmetric unit-Frobenius-norm perturbation direction E (||E||_F = 1.000)
  const E_RAW = [
    [0.18, 0.42, -0.35],
    [0.42, -0.24, 0.31],
    [-0.35, 0.31, 0.12]
  ];
  const E_NORM = Math.sqrt(E_RAW.flat().reduce((acc, x) => acc + x * x, 0));
  const E_UNIT = E_RAW.map((row) => row.map((x) => x / E_NORM));

  const BASE_EIG = jacobiEigen3x3(M0);

  function buildPerturbedMatrix(delta) {
    return [0, 1, 2].map((i) =>
      [0, 1, 2].map((j) => M0[i][j] + delta * E_UNIT[i][j])
    );
  }

  const fig1Canvas = document.getElementById('fig1-regime-canvas');
  const fig1Tabs = document.querySelectorAll('[data-fig1-tab]');
  const fig1Badge = document.getElementById('fig1-prov-badge');
  const fig1Readout = document.getElementById('fig1-regime-readout');
  const fig1Telemetry = document.getElementById('fig1-telemetry');
  const fig1Hint = document.getElementById('fig1-hint');
  const fig1StageDetail = document.getElementById('fig1-stage-detail');
  const fig1MatrixControls = document.getElementById('fig1-matrix-controls');
  const fig1FieldControls = document.getElementById('fig1-field-controls');

  const perturbSlider = document.getElementById('fig1-perturb-slider');
  const perturbVal = document.getElementById('fig1-perturb-val');
  const pulseBtn = document.getElementById('fig1-pulse-btn');
  const aSlider = document.getElementById('fig1-a-slider');
  const aValLabel = document.getElementById('fig1-a-val');
  const regimePresetBtns = document.querySelectorAll('[data-regime-preset]');

  let fig1Tab = 'S'; // 'R' | 'S' | 'G'
  let yaw = 0.64;
  let pitch = 0.34;
  let dragging3D = false;
  let dragLastX = 0;
  let dragLastY = 0;
  let deltaMag = 0.25; // ||delta M||_F in [0, 0.65]
  let pulseEnergy = 0;
  const currentDelta=()=>Math.min(0.65, deltaMag + pulseEnergy * 0.35);
  let fig1A = 0.0;
  let waveTime = 0;
  const ripples = [];

  const illustrativeBand = 0.14;
  function classifySign(a) {
    if (a < -illustrativeBand) return { name: 'BOUND', color: '#d16e5a', short: 'A(ω) < 0 · Confined evanescent core' };
    if (a > illustrativeBand) return { name: 'FREE', color: '#68b89e', short: 'A(ω) > 0 · Propagating wavefronts' };
    return { name: 'THRESHOLD', color: '#e1bb7b', short: 'A(ω) ≈ 0 · Transition sensitivity' };
  }

  function rot3D(v, yAng, pAng) {
    const cy = Math.cos(yAng), sy = Math.sin(yAng);
    const cp = Math.cos(pAng), sp = Math.sin(pAng);
    const x1 = v[0] * cy + v[2] * sy;
    const z1 = -v[0] * sy + v[2] * cy;
    return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
  }

  function drawFig1Relations(ctx, w, h, M, effDelta) {
    const compact = w < 520;
    const graphCx = compact ? w * 0.50 : w * 0.30;
    const graphCy = compact ? h * 0.33 : h * 0.52;
    const graphR = compact ? Math.min(w * 0.20, h * 0.20) : Math.min(w * 0.14, h * 0.31);

    const nodes = [
      { id: 'x1', x: graphCx, y: graphCy - graphR, diag: M[0][0] },
      { id: 'x2', x: graphCx - graphR * 0.92, y: graphCy + graphR * 0.68, diag: M[1][1] },
      { id: 'x3', x: graphCx + graphR * 0.92, y: graphCy + graphR * 0.68, diag: M[2][2] }
    ];

    const edges = [
      [0, 1, M[0][1]],
      [0, 2, M[0][2]],
      [1, 2, M[1][2]]
    ];

    // Luminous coupling edges
    edges.forEach(([i, j, wgt]) => {
      const a = nodes[i], b = nodes[j];
      const mag = Math.min(1, Math.abs(wgt) * 1.45);
      ctx.save();
      ctx.strokeStyle = wgt >= 0
        ? `rgba(225, 187, 123, ${(0.25 + 0.65 * mag).toFixed(2)})`
        : `rgba(209, 110, 90, ${(0.35 + 0.55 * mag).toFixed(2)})`;
      ctx.lineWidth = 1.2 + mag * 3.2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      ctx.fillStyle = '#0b0a08';
      ctx.fillRect(mx - 20, my - 8, 40, 15);
      ctx.fillStyle = '#fff0d7';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(wgt.toFixed(2), mx, my + 3);
      ctx.restore();
    });

    // Nodes with radial luminous halo
    nodes.forEach((n) => {
      const nr = 10 + Math.max(0, n.diag) * 4.2;
      const glow = ctx.createRadialGradient(n.x, n.y, 2, n.x, n.y, nr * 1.9);
      glow.addColorStop(0, 'rgba(225, 187, 123, 0.35)');
      glow.addColorStop(1, 'rgba(225, 187, 123, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(n.x, n.y, nr * 1.9, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#141210';
      ctx.strokeStyle = '#e1bb7b';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(n.x, n.y, nr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#fff0d7';
      ctx.font = '10.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(n.id, n.x, n.y + 3.5);
    });

    // Live Symmetric 3x3 Matrix Plate
    const matCx = compact ? w * 0.50 : w * 0.72;
    const matCy = compact ? h * 0.76 : h * 0.52;
    const cellW = compact ? 58 : 66;
    const cellH = compact ? 24 : 28;
    const halfW = cellW * 1.5 + 10;
    const halfH = cellH * 1.5 + 6;

    // Matrix title
    ctx.fillStyle = '#e1bb7b';
    ctx.font = '10.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('M = M^T (disclosed 3x3 example)', matCx, matCy - halfH - 10);

    // Metallic brackets
    ctx.strokeStyle = 'rgba(225, 187, 123, 0.65)';
    ctx.lineWidth = 1.4;
    // Left bracket
    ctx.beginPath();
    ctx.moveTo(matCx - halfW + 8, matCy - halfH);
    ctx.lineTo(matCx - halfW, matCy - halfH);
    ctx.lineTo(matCx - halfW, matCy + halfH);
    ctx.lineTo(matCx - halfW + 8, matCy + halfH);
    ctx.stroke();
    // Right bracket
    ctx.beginPath();
    ctx.moveTo(matCx + halfW - 8, matCy - halfH);
    ctx.lineTo(matCx + halfW, matCy - halfH);
    ctx.lineTo(matCx + halfW, matCy + halfH);
    ctx.lineTo(matCx + halfW - 8, matCy + halfH);
    ctx.stroke();

    ctx.font = (compact ? '11.5px' : '12.5px') + ' "IBM Plex Mono", monospace';
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const vx = matCx + (j - 1) * cellW;
        const vy = matCy + (i - 1) * cellH + 4;
        const deltaEntry = Math.abs(M[i][j] - M0[i][j]);
        ctx.fillStyle = i === j ? '#fff0d7' : (deltaEntry > 0.04 ? '#e1bb7b' : '#b5a894');
        ctx.textAlign = 'center';
        ctx.fillText(M[i][j].toFixed(2), vx, vy);
      }
    }

    if (fig1Readout) {
      fig1Readout.textContent = '‖δM‖_F = ' + effDelta.toFixed(2) + ' · M = Mᵀ';
      fig1Readout.style.color = '#e1bb7b';
      fig1Readout.style.borderColor = 'rgba(225, 187, 123, 0.45)';
    }
    if (fig1Telemetry) {
      setTelemetry(fig1Telemetry,
        '<span>Symmetry: <strong>max|M<sub>ij</sub> &minus; M<sub>ji</sub>| = 0.000</strong></span>' +
        '<span>Trace: <strong>' + (M[0][0] + M[1][1] + M[2][2]).toFixed(3) + '</strong></span>' +
        '<span>Perturbation: <strong>||&delta;M||<sub>F</sub> = ' + effDelta.toFixed(2) + '</strong></span>');
    }
  }

  function drawFig1Spectrum(ctx, w, h, eig, effDelta) {
    const compact = w < 520;
    const cx = compact ? w * 0.50 : w * 0.42;
    const cy = h * 0.52;
    const R = Math.min(w * (compact ? 0.39 : 0.32), h * 0.39);

    // Fine precision background coordinate grid
    ctx.strokeStyle = 'rgba(225, 187, 123, 0.055)';
    ctx.lineWidth = 1;
    const gStep = compact ? 28 : 34;
    for (let x = gStep; x < w; x += gStep) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke();
    }
    for (let y = gStep; y < h; y += gStep) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke();
    }

    // Subtle radial optical backlight behind sphere
    const bgGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, R * 1.48);
    bgGlow.addColorStop(0, 'rgba(225, 187, 123, 0.14)');
    bgGlow.addColorStop(0.55, 'rgba(225, 187, 123, 0.04)');
    bgGlow.addColorStop(1, 'rgba(225, 187, 123, 0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.48, 0, Math.PI * 2); ctx.fill();

    const proj = (pt) => {
      const r = rot3D(pt, yaw, pitch);
      const persp = 3.2 / (3.2 - r[2] * 0.72);
      return { x: cx + r[0] * R * persp, y: cy - r[1] * R * persp, z: r[2] };
    };

    // Depth-cued wireframe unit sphere
    for (let ring = 0; ring < 3; ring++) {
      for (let i = 0; i < 64; i++) {
        const a0 = (i / 64) * Math.PI * 2;
        const a1 = ((i + 1) / 64) * Math.PI * 2;
        const pt0 = ring === 0 ? [Math.cos(a0), 0, Math.sin(a0)]
          : ring === 1 ? [Math.cos(a0), Math.sin(a0), 0]
          : [0, Math.cos(a0), Math.sin(a0)];
        const pt1 = ring === 0 ? [Math.cos(a1), 0, Math.sin(a1)]
          : ring === 1 ? [Math.cos(a1), Math.sin(a1), 0]
          : [0, Math.cos(a1), Math.sin(a1)];
        const p0 = proj(pt0);
        const p1 = proj(pt1);
        const zAvg = (p0.z + p1.z) * 0.5;
        const alpha = 0.09 + 0.22 * ((zAvg + 1) * 0.5);
        ctx.strokeStyle = `rgba(225, 187, 123, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.05;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
    }

    // Great circles in the computed basis show the three invariant eigenplanes.
    for(let i=0;i<3;i++){
      const u=eig.vectors[i],v=eig.vectors[(i+1)%3];
      const plane=Array.from({length:121},(_,k)=>{
        const a=k*Math.PI/60;
        const q=proj(u.map((x,j)=>x*cos(a)+v[j]*sin(a)));
        return [q.x,q.y,q.z];
      });
      spectralInk(ctx,plane,['#85b9ec','#72cfba','#eac384'][i],1.4,.68);
    }
    // Align perturbed eigenvectors to base eigenvectors (remove +/- sign flip)
    const vBase = BASE_EIG.vectors; // sorted ascending: vBase[2] is dominant mode
    const vPert = [0, 1, 2].map((k) => alignVectorSign(vBase[k], eig.vectors[k]));

    // Numerical principal subspace angle between dominant eigenvectors v_3(M_0) and v_3(M_delta)
    const dotDom = Math.max(-1, Math.min(1,
      vBase[2][0] * vPert[2][0] + vBase[2][1] * vPert[2][1] + vBase[2][2] * vPert[2][2]
    ));
    const thetaRad = Math.acos(Math.abs(dotDom));
    const thetaDeg = (thetaRad * 180) / Math.PI;

    const origin = proj([0, 0, 0]);
    const colors = ['#fff0d7', '#68b89e', '#e1bb7b']; // v1 (min), v2 (mid), v3 (dominant)
    const halos = ['rgba(255, 240, 215, 0.34)', 'rgba(104, 184, 158, 0.38)', 'rgba(225, 187, 123, 0.42)'];
    const labels = ['v₁', 'v₂', 'v₃'];

    // Unit ball transformed by the PSD square root, normalized by spectral radius.
    const axes=vPert.map((v,k)=>v.map(x=>x*Math.sqrt(Math.max(0,eig.values[k]/eig.values[2]))));
    const onSurface=(u,v)=>{
      const a=cos(u)*sin(v),b=sin(u)*sin(v),d=cos(v);
      const q=proj(axes[0].map((x,j)=>a*x+b*axes[1][j]+d*axes[2][j]));
      return [q.x,q.y,q.z];
    };
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(let j=0;j<36;j++){
      spectralInk(ctx,Array.from({length:65},(_,k)=>onSurface(j*tau/36,k*tau/128)),
        j%6?'#77bafb':'#ffe3a0',j%6?.86:1.32,j%6?.51:.85);
    }
    for(let j=1;j<27;j++)
      spectralInk(ctx,Array.from({length:81},(_,k)=>onSurface(k*tau/80,j*Math.PI/27)),
        j%3?'#69cebb':'#f1c488',1,.58);
    ctx.restore();
    // Draw right-angle square between vBase[2] and vBase[1]
    const sq = 0.16;
    const pA = proj([vBase[2][0] * sq, vBase[2][1] * sq, vBase[2][2] * sq]);
    const pB = proj([(vBase[2][0] + vBase[1][0]) * sq, (vBase[2][1] + vBase[1][1]) * sq, (vBase[2][2] + vBase[1][2]) * sq]);
    const pC = proj([vBase[1][0] * sq, vBase[1][1] * sq, vBase[1][2] * sq]);
    ctx.strokeStyle = 'rgba(225, 187, 123, 0.58)';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y); ctx.lineTo(pC.x, pC.y); ctx.stroke();

    // Draw base orthonormal basis (solid luminous) + iteratively solved perturbed basis (dashed terracotta)
    for (let k = 0; k < 3; k++) {
      const tip = proj(vBase[k]);
      const depthAlpha = 0.72 + 0.28 * ((tip.z + 1) * 0.5);
      ctx.save();
      ctx.globalAlpha = depthAlpha;
      ctx.strokeStyle = colors[k];
      ctx.lineWidth = k === 2 ? 2.8 : 2.0;
      ctx.beginPath(); ctx.moveTo(origin.x, origin.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();

      // Subtle optical halo at eigenvector tip
      const tipGlow = ctx.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, k === 2 ? 15 : 11);
      tipGlow.addColorStop(0, halos[k]);
      tipGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = tipGlow;
      ctx.beginPath(); ctx.arc(tip.x, tip.y, k === 2 ? 15 : 11, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = colors[k];
      ctx.beginPath(); ctx.arc(tip.x, tip.y, k === 2 ? 5.0 : 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.font = '11.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(labels[k], tip.x + 8, tip.y + 4);
      ctx.restore();

      if (effDelta > 0.005) {
        const pTip = proj(vPert[k]);
        ctx.save();
        ctx.strokeStyle = k === 2 ? '#d16e5a' : 'rgba(209, 110, 90, 0.62)';
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = k === 2 ? 2.3 : 1.45;
        ctx.beginPath(); ctx.moveTo(origin.x, origin.y); ctx.lineTo(pTip.x, pTip.y); ctx.stroke();
        ctx.setLineDash([]);
        if (k === 2) {
          const pGlow = ctx.createRadialGradient(pTip.x, pTip.y, 1, pTip.x, pTip.y, 14);
          pGlow.addColorStop(0, 'rgba(209, 110, 90, 0.45)');
          pGlow.addColorStop(1, 'rgba(209, 110, 90, 0)');
          ctx.fillStyle = pGlow;
          ctx.beginPath(); ctx.arc(pTip.x, pTip.y, 14, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#d16e5a';
        ctx.beginPath(); ctx.arc(pTip.x, pTip.y, k === 2 ? 4.6 : 2.9, 0, Math.PI * 2); ctx.fill();
        if (k === 2) {
          ctx.fillStyle = '#fff0d7';
          ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.fillText('v₃′', pTip.x + 8, pTip.y - 5);
        }
        ctx.restore();
      }
    }

    // Center pivot dot
    ctx.fillStyle = '#e1bb7b';
    ctx.beginPath(); ctx.arc(origin.x, origin.y, 3.0, 0, Math.PI * 2); ctx.fill();

    // Glowing subspace-angle arc between vBase[2] and vPert[2]
    if (thetaRad > 0.015) {
      ctx.save();
      ctx.strokeStyle = '#fff0d7';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const bx = vBase[2][0] * (1 - u) + vPert[2][0] * u;
        const by = vBase[2][1] * (1 - u) + vPert[2][1] * u;
        const bz = vBase[2][2] * (1 - u) + vPert[2][2] * u;
        const nrm = Math.hypot(bx, by, bz) || 1;
        const p = proj([(bx / nrm) * 0.58, (by / nrm) * 0.58, (bz / nrm) * 0.58]);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Right-side ordered eigenvalue spectrum readout (on wide canvas)
    if (!compact) {
      const sx = w * 0.74;
      ctx.fillStyle = '#e1bb7b';
      ctx.font = '10.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('COMPUTED SPECTRUM', sx, 42);
      for (let k = 2; k >= 0; k--) {
        const rowY = 74 + (2 - k) * 48;
        const val = eig.values[k];
        const barW = Math.max(8, Math.min(126, (val / 2.2) * 126));
        ctx.fillStyle = '#e8dfd0';
        ctx.fillText('λ' + ['₁', '₂', '₃'][k] + ' = ' + val.toFixed(3), sx, rowY);
        ctx.fillStyle = 'rgba(225, 187, 123, 0.16)';
        ctx.fillRect(sx, rowY + 7, 126, 6);
        ctx.fillStyle = colors[k];
        ctx.fillRect(sx, rowY + 7, barW, 6);
      }
      ctx.fillStyle = '#9c907f';
      ctx.fillText('Live symmetric Jacobi', sx, h - 22);
    }

    if (fig1Readout) {
      fig1Readout.textContent = 'θ(v₃, v₃′) = ' + thetaDeg.toFixed(2) + '° (' + thetaRad.toFixed(3) + ' rad)';
      fig1Readout.style.color = '#e1bb7b';
      fig1Readout.style.borderColor = 'rgba(225, 187, 123, 0.45)';
    }
    if (fig1Telemetry) {
      setTelemetry(fig1Telemetry,
        '<span>Principal angle &theta;: <strong>' + thetaDeg.toFixed(2) + '&deg;</strong></span>' +
        '<span>Orthogonality max<sub>i&ne;j</sub>|v<sub>i</sub>&middot;v<sub>j</sub>|: <strong>' + eig.residual.toExponential(1) + '</strong></span>' +
        '<span>Spectrum &lambda;: <strong>[' + eig.values.map((v) => v.toFixed(2)).join(', ') + ']</strong></span>');
    }
  }

  function drawFig1GeometryField(ctx, w, h) {
    const reg = classifySign(fig1A);
    const cols = w < 440 ? 22 : 30;
    const rows = w < 440 ? 15 : 20;
    const padX = w * 0.10;
    const spanX = w - padX * 2;
    const baseY = h * 0.58;
    const tiltY = h * 0.24;
    const amp = h * 0.19;

    // Soft regime-tinted radial optical illumination
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.52, 10, w * 0.5, h * 0.52, Math.min(w, h) * 0.58);
    if (reg.name === 'FREE') {
      halo.addColorStop(0, 'rgba(104, 184, 158, 0.12)');
    } else if (reg.name === 'BOUND') {
      halo.addColorStop(0, 'rgba(209, 110, 90, 0.14)');
    } else {
      halo.addColorStop(0, 'rgba(225, 187, 123, 0.13)');
    }
    halo.addColorStop(1, 'rgba(11, 10, 8, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    function fieldZ(u, v) {
      const r = Math.hypot(u, v);
      let z = 0;
      if (reg.name === 'BOUND') {
        const kDecay = 1.8 + Math.abs(fig1A) * 3.8;
        z = Math.exp(-kDecay * r * r) * Math.cos(3.2 * r - waveTime * 0.8);
      } else if (reg.name === 'FREE') {
        const kWave = 5.5 + fig1A * 6.5;
        z = 0.72 * Math.sin(kWave * r - waveTime * 3.2) / (1 + 0.35 * r);
      } else {
        z = 0.65 * Math.cos(4.6 * u) * Math.cos(4.6 * v) * Math.sin(waveTime * 2.1)
          + 0.32 * Math.sin(7.2 * r - waveTime * 1.4) * Math.exp(-0.4 * r);
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const age = waveTime - rp.t0;
        if (age > 6.5) { ripples.splice(i, 1); continue; }
        const dr = Math.hypot(u - rp.u, v - rp.v);
        if (reg.name === 'BOUND') {
          z += 0.9 * Math.exp(-age * 1.5 - dr * dr * 12) * Math.cos(8 * dr - age * 4);
        } else if (reg.name === 'FREE') {
          const front = Math.abs(dr - age * 0.55);
          z += 0.85 * Math.exp(-age * 0.45 - front * front * 28) * Math.cos(14 * (dr - age * 0.55));
        } else {
          z += 1.05 * Math.exp(-age * 0.38 - dr * 1.1) * Math.sin(10 * dr - age * 5.2);
        }
      }
      return z;
    }

    function iso(u, v, z) {
      return [
        w * 0.5 + (u * 0.55 - v * 0.36) * spanX * 0.72,
        baseY + (u * 0.25 + v * 0.44) * tiltY - z * amp
      ];
    }

    for (let j = 0; j < rows; j++) {
      const v = -1 + (2 * j) / (rows - 1);
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const u = -1 + (2 * i) / (cols - 1);
        const [x, y] = iso(u, v, fieldZ(u, v));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const alpha = 0.20 + 0.66 * (j / (rows - 1));
      ctx.strokeStyle = reg.name === 'FREE'
        ? `rgba(104, 184, 158, ${alpha.toFixed(2)})`
        : reg.name === 'BOUND'
        ? `rgba(209, 110, 90, ${alpha.toFixed(2)})`
        : `rgba(225, 187, 123, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    for (let i = 0; i < cols; i += 2) {
      const u = -1 + (2 * i) / (cols - 1);
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        const v = -1 + (2 * j) / (rows - 1);
        const [x, y] = iso(u, v, fieldZ(u, v));
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255, 240, 215, 0.11)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Preserve the conceptual field within the threshold zone and mark
    // the exact response position, including changes within the same regime.
    const axis=v=>24+(w-48)*(v+1)/2;
    ctx.fillStyle='#526071';ctx.fillRect(24,h-18,w-48,2);
    ctx.fillStyle='#e1bb7b75';ctx.fillRect(axis(-illustrativeBand),h-22,axis(illustrativeBand)-axis(-illustrativeBand),10);
    ctx.fillStyle=reg.color;ctx.beginPath();ctx.arc(axis(fig1A),h-17,5,0,Math.PI*2);ctx.fill();
    ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText('−',12,h-13);ctx.fillText('+',w-12,h-13);
    if (aValLabel) aValLabel.textContent = 'A(ω) = ' + (fig1A >= 0 ? '+' : '') + fig1A.toFixed(2);
    if (fig1Readout) {
      fig1Readout.textContent = reg.name + ' · ' + (reg.name === 'BOUND' ? 'A(ω) < 0' : reg.name === 'FREE' ? 'A(ω) > 0' : 'A(ω) ≈ 0');
      fig1Readout.style.color = reg.color;
      fig1Readout.style.borderColor = reg.color;
    }
    if (fig1Telemetry) {
      setTelemetry(fig1Telemetry,
        '<span>Illustrative Regime: <strong style="color:' + reg.color + ';">' + reg.name + '</strong></span>' +
        '<span>Sign Condition: <strong>' + reg.short + '</strong></span>' +
        '<span>Active Probes: <strong>' + ripples.length + '</strong></span>');
    }
  }

  function renderFig1() {
    if (!fig1Canvas) return;
    const { ctx, w, h } = setupHiDPICanvas(fig1Canvas);
    ctx.clearRect(0, 0, w, h);

    const effDelta = currentDelta();
    if (perturbVal) perturbVal.textContent = '‖δM‖_F = ' + effDelta.toFixed(2);

    const M = buildPerturbedMatrix(effDelta);
    const eig = jacobiEigen3x3(M);

    if (fig1Tab === 'R') {
      drawFig1Relations(ctx, w, h, M, effDelta);
    } else if (fig1Tab === 'S') {
      drawFig1Spectrum(ctx, w, h, eig, effDelta);
    } else {
      drawFig1GeometryField(ctx, w, h);
    }
  }

  const stageCopy = {
    R: {
      badgeClass: 'prov-badge is-live',
      badgeText: 'Live · R · Example matrix',
      hint: 'Adjust ‖δM‖_F below to perturb symmetric coupling weights',
      detail: '<strong>R · Relation construction.</strong> The slider changes diagonal and pairwise couplings while preserving symmetry, <em>M = M<sup>T</sup></em>. Stage S uses this same positive-definite example.'
    },
    S: {
      badgeClass: 'prov-badge is-live',
      badgeText: 'Live · S · 3×3 Jacobi solver',
      hint: 'Drag or use arrow keys to orbit the basis',
      detail: '<strong>Stage S (Spectral Decomposition):</strong> Runs a live iterative 3&times;3 symmetric Jacobi eigensolver on <em>M<sub>0</sub></em> and <em>M<sub>0</sub> + &delta;M</em>, displaying ordered eigenvalues, off-diagonal orthogonality residual (<em>max<sub>i&ne;j</sub>|v<sub>i</sub>&middot;v<sub>j</sub>|</em>), and numerical principal subspace angle <em>&theta; = arccos(|v<sub>3</sub>&middot;v<sub>3</sub>&prime;|)</em>.'
    },
    G: {
      badgeClass: 'prov-badge is-conceptual',
      badgeText: 'Conceptual · G · Eqs. 3–5',
      hint: 'Tap or press Enter to add a probe',
      detail: '<strong>G · Geometric classification.</strong> The animation illustrates evanescent confinement (BOUND), sensitivity near the transition (THRESHOLD) and wave propagation (FREE).'
    }
  };

  function setFig1Tab(tab) {
    fig1Tab = tab;
    const cfg = stageCopy[tab];
    fig1Tabs.forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-fig1-tab') === tab ? 'true' : 'false'));
    if (fig1Badge) {
      fig1Badge.className = cfg.badgeClass;
      fig1Badge.innerHTML = '<span class="prov-glyph" aria-hidden="true"></span>' + cfg.badgeText;
    }
    if (fig1Hint) fig1Hint.textContent = cfg.hint;
    if (fig1StageDetail) fig1StageDetail.innerHTML = cfg.detail;
    if (fig1MatrixControls) fig1MatrixControls.style.display = tab === 'G' ? 'none' : '';
    if (fig1FieldControls) fig1FieldControls.style.display = tab === 'G' ? '' : 'none';
    if (fig1Canvas) {
      fig1Canvas.classList.toggle('is-orbit', tab === 'S');
      fig1Canvas.classList.toggle('is-interactive', tab === 'G');
    }
    renderFig1();
  }

  fig1Tabs.forEach((b) => b.addEventListener('click', () => setFig1Tab(b.getAttribute('data-fig1-tab'))));

  if (perturbSlider) {
    perturbSlider.addEventListener('input', () => {
      pulseEnergy=0;
      deltaMag = parseFloat(perturbSlider.value);
      renderFig1();
    });
  }
  if (pulseBtn) {
    pulseBtn.addEventListener('click', () => {
      if(Publication.paused) {
        setRange(perturbSlider,Math.min(.65,deltaMag+.35));
        return;
      }
      pulseEnergy = 1.0;
      renderFig1();
    });
  }
  if (aSlider) {
    aSlider.addEventListener('input', () => {
      fig1A = parseFloat(aSlider.value);
      regimePresetBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      renderFig1();
    });
  }
  regimePresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      fig1A = parseFloat(btn.getAttribute('data-regime-preset'));
      if (aSlider) aSlider.value = String(fig1A);
      regimePresetBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      renderFig1();
    });
  });

  if (fig1Canvas) {
    fig1Canvas.addEventListener('pointerdown', (e) => {
      if (fig1Tab === 'S') {
        dragging3D = true;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        fig1Canvas.setPointerCapture(e.pointerId);
      }
    });
    fig1Canvas.addEventListener('click', (e) => {
      if (fig1Tab === 'G') {
        const r = fig1Canvas.getBoundingClientRect();
        if(ripples.length>=6) ripples.shift();
        ripples.push({
          u: Math.max(-0.85, Math.min(0.85, ((e.clientX - r.left) / r.width) * 2 - 1)),
          v: Math.max(-0.85, Math.min(0.85, ((e.clientY - r.top) / r.height) * 2 - 1)),
          t0: waveTime
        });
        renderFig1();
      }
    });
    fig1Canvas.addEventListener('pointermove', (e) => {
      if (!dragging3D || fig1Tab !== 'S') return;
      yaw += (e.clientX - dragLastX) * 0.011;
      pitch = Math.max(-1.15, Math.min(1.15, pitch + (e.clientY - dragLastY) * 0.009));
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      renderFig1();
    });
    fig1Canvas.addEventListener('pointerup', () => { dragging3D = false; });
    fig1Canvas.addEventListener('pointercancel', () => { dragging3D = false; });
  }

  /* ========================================================================
     INSTRUMENT 2 (EQS. 2 & 6): LIVE CALCULATION
       Linear Acoustic vs. Quadratic Dispersion Phase Plane + Rydberg 1/n^2 Ladder
       Explicitly reconciles angular frequency omega = 2*pi*f and ordinary f
     ======================================================================== */
  const dispCanvas = document.getElementById('eq6-dispersion-canvas');
  const ladderCanvas = document.getElementById('eq2-ladder-canvas');
  const dSlider = document.getElementById('eq6-d-slider');
  const dReadout = document.getElementById('eq6-d-val');
  const kCrossOut = document.getElementById('eq6-kcross');
  const fCrossOut = document.getElementById('eq6-fcross');
  const wCrossOut = document.getElementById('eq6-wcross');
  const lamCrossOut = document.getElementById('eq6-lcross');
  const eq6HeaderReadout = document.getElementById('eq6-header-readout');

  const C_L_IAPWS = 1421.6;
  const NU_IAPWS = 1.567e-6;

  // Snap the reference tick to the published input, preserving keyboard steps.
  const referenceTick=Math.log10(NU_IAPWS).toFixed(3);
  function selectedD(){
    return +dSlider.value===+referenceTick ? NU_IAPWS : 10**Number(dSlider.value);
  }
  function renderDispersionInstrument() {
    if (!dSlider) return;
    const D = selectedD();
    const kCross = C_L_IAPWS / D;
    const wCross = (C_L_IAPWS * C_L_IAPWS) / D;
    const fCross = wCross / (2 * Math.PI);
    const lCross = (2 * Math.PI) / kCross;

    dReadout.textContent='D = '+D.toExponential(3)+' m²/s';
    dSlider.setAttribute('aria-valuetext',dReadout.textContent);
    if (kCrossOut) kCrossOut.textContent = fmtSci(kCross, 'm⁻¹');
    if (fCrossOut) fCrossOut.textContent = fmtSci(fCross, 'Hz');
    if (wCrossOut) wCrossOut.textContent = fmtSci(wCross, 'rad/s');
    if (lamCrossOut) lamCrossOut.textContent = fmtSci(lCross, 'm');
    if (eq6HeaderReadout) eq6HeaderReadout.textContent = 'k cross = ' + fmtSci(kCross, 'm⁻¹') + ' · cₗ = 1421.6 m/s';

    if (dispCanvas) {
      const { ctx, w, h } = setupHiDPICanvas(dispCanvas);
      ctx.clearRect(0, 0, w, h);

      const compact = w < 420;
      const padL = compact ? 60 : 58;
      const padR = 16;
      const padT = 26;
      const padB = 36;
      const pw = w - padL - padR;
      const ph = h - padT - padB;

      const minLogK = 6.0, maxLogK = 12.0;
      const minLogF = 8.0, maxLogF = 15.0;
      const xK = (lk) => padL + ((lk - minLogK) / (maxLogK - minLogK)) * pw;
      const yF = (lf) => padT + ph * (1 - (lf - minLogF) / (maxLogF - minLogF));

      const logKc = Math.log10(kCross);
      const logFc = Math.log10(fCross);

      const xcClamped = Math.max(padL, Math.min(w - padR, xK(logKc)));
      const regGrad = ctx.createLinearGradient(xcClamped, padT, w - padR, padT);
      regGrad.addColorStop(0, 'rgba(225, 187, 123, 0.14)');
      regGrad.addColorStop(1, 'rgba(225, 187, 123, 0.03)');
      ctx.fillStyle = regGrad;
      ctx.fillRect(xcClamped, padT, w - padR - xcClamped, ph);

      ctx.strokeStyle = 'rgba(225, 187, 123, 0.09)';
      ctx.lineWidth = 1;
      for (let lk = 6; lk <= 12; lk += compact ? 2 : 1) {
        const x = xK(lk);
        ctx.beginPath(); ctx.moveTo(x + 0.5, padT); ctx.lineTo(x + 0.5, padT + ph); ctx.stroke();
        ctx.fillStyle = '#acbaca';
        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('10^' + lk, Math.min(x,w-18), padT + ph + 14);
      }
      for (let lf = 8; lf <= 15; lf += compact ? 2 : 1) {
        const y = yF(lf);
        ctx.beginPath(); ctx.moveTo(padL, y + 0.5); ctx.lineTo(w - padR, y + 0.5); ctx.stroke();
        ctx.fillStyle = '#acbaca';
        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('10^' + lf, padL - 6, y + 3.5);
      }

      ctx.save();
      ctx.beginPath(); ctx.rect(padL, padT, pw, ph); ctx.clip();

      // The selectable D family. Equal log steps in D give parallel branches.
      for(let j=0;j<=32;j++){
        const ld=-8+j/8;
        ctx.strokeStyle=Math.abs(ld-Math.log10(D))<.5?'#efc27e70':'#96beed44';
        ctx.lineWidth=.85;ctx.beginPath();
        for(const lk of [6,12])ctx.lineTo(xK(lk),yF(ld-Math.log10(tau)+2*lk));
        ctx.stroke();

      }
      // The vertical span is log10(D k / c_L), with its sign encoded by color.
      const linear=lk=>yF(Math.log10(C_L_IAPWS/tau)+lk);
      const quadratic=lk=>yF(Math.log10(D/tau)+2*lk);
      for(let j=0;j<64;j++){
        const lk=6+j*6/64,x=xK(lk),a=linear(lk),b=quadratic(lk);
        const col=lk<logKc?'#68b89e':'#efc27e';
        ctx.fillStyle=col+'24';ctx.fillRect(x,a,pw/64,b-a);
        ctx.strokeStyle=col+'70';ctx.lineWidth=.8;
        ctx.beginPath();ctx.moveTo(x,a);ctx.lineTo(x,b);ctx.stroke();
      }
      ctx.shadowColor='#6adfc3';ctx.shadowBlur=6;
      // Linear branch f = c_L k / (2 pi)
      ctx.strokeStyle = '#68b89e';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const lk = minLogK + (i / 70) * (maxLogK - minLogK);
        const lf = Math.log10(C_L_IAPWS / (2 * Math.PI)) + lk;
        const x = xK(lk), y = yF(lf);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.shadowColor="#dbaf77";
      // Quadratic branch f = D k^2 / (2 pi)
      ctx.strokeStyle = '#e1bb7b';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      for (let i = 0; i <= 70; i++) {
        const lk = minLogK + (i / 70) * (maxLogK - minLogK);
        const lf = Math.log10(D / (2 * Math.PI)) + 2 * lk;
        const x = xK(lk), y = yF(lf);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.shadowBlur=0;
      // Luminous halo at intersection (k_cross, f_cross)
      const ix = xK(logKc), iy = yF(logFc);
      const glow = ctx.createRadialGradient(ix, iy, 2, ix, iy, 22);
      glow.addColorStop(0, 'rgba(225, 187, 123, 0.45)');
      glow.addColorStop(1, 'rgba(225, 187, 123, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(ix, iy, 22, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = 'rgba(255, 240, 215, 0.48)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ix, padT + ph); ctx.lineTo(ix, iy); ctx.lineTo(padL, iy); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fff0d7';
      ctx.strokeStyle = '#e1bb7b';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(ix, iy, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = 'rgba(225, 187, 123, 0.34)';
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(w - padR, padT + ph); ctx.stroke();

      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillStyle='#090f16ea';
      ctx.fillRect(padL+3,padT+2,114,17);
      ctx.fillRect(w-padR-135,padT+(compact?19:2),135,17);
      ctx.fillStyle = '#68b89e';
      ctx.textAlign = 'left';
      ctx.fillText('Linear · ω = cₗ k', padL + 8, padT + 15);
      ctx.fillStyle = '#e1bb7b';
      ctx.textAlign = 'right';
      ctx.fillText('Quadratic · ω = D k²', w - padR - 6, compact?padT+32:padT+15);

      ctx.fillStyle = '#b5a894';
      ctx.textAlign = 'center';
      ctx.fillText('Wavenumber k (m⁻¹)', padL + pw / 2, h - 6);

      ctx.save();
      ctx.translate(11, padT + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('f = ω / 2π (Hz)', 0, 0);
      ctx.restore();
    }

    if (ladderCanvas) {
      const rungs=[1,2,3,4,5].map(n=>fmtFreq(D/(tau*1e-8*n*n)));
      ladderCanvas.dataset.firstMode=rungs[0];
      ladderCanvas.setAttribute('aria-label','Frequency ladder at 100 micrometres, modes 1 through 5. '+rungs.join(', '));
      const { ctx, w, h } = setupHiDPICanvas(ladderCanvas);
      ctx.clearRect(0, 0, w, h);

      const padL = 39, padR = 91, padT = 48, padB = 32;
      const ph = h - padT - padB;
      ctx.strokeStyle = 'rgba(225, 187, 123, 0.16)';
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.stroke();

      ctx.fillStyle = '#e1bb7b';
      ctx.font = '10.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Relative · 1/n²', 12, 16);
      ctx.fillText('Hz · log', w-67, 16);
      // Retain the normalized ladder and show all five absolute positions
      // on a common log axis spanning the entire dispersion range.
      const rail=w-48, absolute=f=>padT+ph*(3.3-Math.log10(f))/5.7;
      for(const k of [-2,-1,0,1,2,3]){
        const y=absolute(10**k);
        ctx.strokeStyle='#526071';
        ctx.beginPath();ctx.moveTo(rail-7,y);ctx.lineTo(rail+7,y);ctx.stroke();
        ctx.fillStyle='#acbaca';
        ctx.fillText(String(10**k),rail+10,y+3);
      }

      [1, 2, 3, 4, 5].forEach((n) => {
        const y = padT + ph * (Math.log(n)/Math.log(5));
        const clr = n === 1 ? '#e1bb7b' : n === 2 ? '#fff0d7' : '#68b89e';
        ctx.strokeStyle = clr;
        ctx.lineWidth = n === 1 ? 2.5 : 1.6;
        ctx.beginPath(); ctx.moveTo(padL + 4, y); ctx.lineTo(w - padR - 4, y); ctx.stroke();

        ctx.fillStyle = '#b5a894';
        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('n=' + n, padL - 6, y + 3.5);

        ctx.fillStyle = clr;
        ctx.textAlign = 'center';
        ctx.fillText(rungs[n-1],(padL+w-padR)/2,y-6,w-padL-padR);
        const target=absolute(D/(tau*1e-8*n*n));
        ctx.save();
        ctx.strokeStyle=clr+'72';ctx.lineWidth=1.2;
        ctx.beginPath();ctx.moveTo(w-padR-5,y);
        ctx.bezierCurveTo(w-padR+14,y,rail-28,target,rail-10,target);ctx.stroke();
        ctx.restore();
        ctx.beginPath();ctx.moveTo(rail-10,target);ctx.lineTo(rail+6,target);ctx.stroke();
        ctx.beginPath();ctx.arc(rail,target,2.5,0,2*Math.PI);ctx.fill();
        ctx.textAlign = 'left';
        ctx.fillText('1/' + (n * n), w - padR + 4, y + 3.5);
      });

      ctx.fillStyle = '#acbaca';
      ctx.font = '9.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ω_n = (D / a₀²) · (1 / n²)', w / 2, h - 8);
    }
  }

  if (dSlider) {
    dSlider.value = referenceTick;
    dSlider.addEventListener('input', renderDispersionInstrument);
    const resetBtn = document.getElementById('eq6-reset-nu');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        dSlider.value = referenceTick;
        renderDispersionInstrument();
      });
    }
  }
  if (dispCanvas && dSlider) {
    function scrubDisp(clientX) {
      const r = dispCanvas.getBoundingClientRect();
      const padL = r.width < 420 ? 60 : 58;
      const u = Math.max(0, Math.min(1, (clientX - r.left - padL) / Math.max(1, r.width - padL - 16)));
      const targetD = C_L_IAPWS / Math.pow(10, 6.0 + u * 6.0);
      dSlider.value = Math.max(-8, Math.min(-4, Math.log10(targetD))).toFixed(3);
      renderDispersionInstrument();
    }
    Publication.scrub(dispCanvas,e=>scrubDisp(e.clientX));
  }

  /* ========================================================================
     INSTRUMENT 3 (FIGURE 2): PUBLISHED RESULT
       Inspection only. Original page 7 JPEG, PDF image object 142.
     ======================================================================== */
  const fig2Canvas = document.getElementById('fig2-landscape-canvas');
  const fig2Telemetry = document.getElementById('fig2-telemetry');
  const fig2ZoomTabs = document.querySelectorAll('[data-fig2-zoom]');

  const fig2State = {
    kinematic: true,
    cluster: true,
    single: true,
    band: true,
    zoom: 'full',
    vernierFreq: 41.0,
    probes: []
  };

  const scanButton=document.getElementById('scan-frequency');
  let scanning=false,scanPosition=0;
  function updateScanLabel(){
    if(Publication.paused)scanning=false;
    fig2Canvas.dataset.scanning=String(scanning);
    scanButton.textContent=Publication.paused?'Step +1 Hz':scanning?'Stop scan':'Scan range';
  }
  function stopScan(){scanning=false;updateScanLabel()}
  const sourceFigure = FigureInspector({
    canvas: fig2Canvas, source: document.getElementById('figure-source').href,
    frame: [177,17,438,260],
    plot: {top:39,bottom:250,ticks:[249,211,172,133,94,55]},
    pixelX: f => 205.5 + 2*f,
    setup: setupHiDPICanvas
  });

  function drawFig2() {
    sourceFigure.draw(fig2State);
    for (const label of document.querySelectorAll('[data-profile-key]'))
      label.hidden = !fig2State[label.dataset.profileKey];
  }
  sourceFigure.load(drawFig2);
  const paperFigure = document.getElementById('fig-2');
  const nativePlate = new Image();
  nativePlate.className='native-plate';
  nativePlate.src=document.getElementById('figure-source').href;
  nativePlate.alt='Published Figure 2 with its original caption. All three water spectra peak around 40–50 Hz.';
  paperFigure.querySelector('.plot-stage').before(nativePlate);
  const figureMode = PublishedFigures.switcher(paperFigure,nativePlate,original=>{
    stopScan();
    if(!original) drawFig2();
  });
  paperFigure.querySelector("[data-reset]").addEventListener("click",()=>{
    if(paperFigure.classList.contains("original-plate")) figureMode.querySelector("button").click();
  });

  fig2ZoomTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      stopScan();
      fig2State.zoom = tab.getAttribute('data-fig2-zoom');
      fig2ZoomTabs.forEach((t) => t.setAttribute('aria-pressed', t === tab ? 'true' : 'false'));
      drawFig2();
    });
  });

  document.querySelectorAll('[data-fig2-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-fig2-toggle');
      fig2State[k] = !fig2State[k];
      btn.setAttribute('aria-pressed', fig2State[k] ? 'true' : 'false');
      drawFig2();
    });
  });

  document.querySelectorAll('[data-fig2-control]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopScan();
      const spec = btn.getAttribute('data-fig2-control');
      const freqs = spec === 'both' ? [35, 50] : [parseFloat(spec)];
      fig2State.probes = freqs.map((sf) => ({ startFreq: sf, progress: 0 }));
      if (Publication.paused) fig2State.probes.forEach(p=>p.progress=1);
      drawFig2();
    });
  });

  /* ========================================================================
     INSTRUMENT 4 (FIGURE 3): LIVE CALCULATION
       Full Proposition 7 Eq. (8) & Eq. (9) Scale-Bridge Telescope
       f_2 / f_1 = omega_2 / omega_1 = (D_2 / D_1) * (a_{0,1} / a_{0,2})^2
       - Explicit omega = 2*pi*f reconciliation (2*pi cancels in ratio Eqs. 8-9)
       - Adjustable relative length a_{0,2}/a_{0,1} (2x, 0.5x, Reset) +
         adjustable relative dispersion D_2/D_1 (with Eq. 9 D_2=D_1 lock)
       - Synchronized 12-Decade Map & Powers-of-Ten Geometric Scale Reticle
     ======================================================================== */
  const fig3Canvas = document.getElementById('fig3-scaling-canvas');
  const reticleCanvas = document.getElementById('fig3-reticle-canvas');
  const fig3ModeTabs = document.querySelectorAll('[data-fig3-mode]');
  const fig3RelControls = document.getElementById('fig3-rel-controls');
  const fig3DecadeControls = document.getElementById('fig3-decade-controls');
  const fig3Readout = document.getElementById('fig3-readout');

  const relLenSlider = document.getElementById('fig3-rellen-slider');
  const relLenVal = document.getElementById('fig3-rellen-val');
  const relDispSlider = document.getElementById('fig3-reldisp-slider');
  const relDispVal = document.getElementById('fig3-reldisp-val');
  const lockDispBtn = document.getElementById('fig3-lock-disp');

  const a0Slider = document.getElementById('fig3-a0-slider');
  const fig3A0Out = document.getElementById('fig3-a0-val');
  const fig3PresetBtns = document.querySelectorAll('[data-a0-preset]');

  const fig3FOut = document.getElementById('fig3-f-val');
  const fig3WOut = document.getElementById('fig3-w-val');
  const fig3RatioOut = document.getElementById('fig3-ratio-val');
  const fig3NoteOut = document.getElementById('fig3-band-val');

  const F1_REF_HZ = 42.0; // Paper I Fig. 3 aqueous coherence reference (~42 Hz)
  const A0_REF_M = 1e-4;  // Illustrative upper anchor (11 decades above 10^-15 m)

  let fig3Mode = 'relative'; // 'relative' (Eq. 8 & 9 explorer) | 'decades' (12-decade log-log)
  let relLenRatio = 1.0;     // a_{0,2} / a_{0,1}
  let relDispRatio = 1.0;    // D_2 / D_1
  let dispLocked = false;
  let currentLogA0 = -4.0;

  function classifyScale(logA) {
    if (logA <= -13.5) return { label: 'Nuclear length · extrapolated', color: '#fff0d7' };
    if (logA <= -9.5) return { label: 'Atomic / Sub-Nanometer', color: '#e1bb7b' };
    if (logA < -7.0) return { label: 'Molecular / Nanoscale', color: '#e1bb7b' };
    if (logA <= -4.0) return { label: 'Paper I comparison (10^-7..10^-4 m)', color: '#68b89e' };
    return { label: 'Macroscopic Mesoscale', color: '#b5a894' };
  }

  function drawFig3(animateOnly=false,dt=0) {
    // Active ratio & frequencies from Eq. (8):
    // f_2 / f_1 = omega_2 / omega_1 = (D_2 / D_1) * (a_{0,1} / a_{0,2})^2
    const activeD = dispLocked ? 1.0 : relDispRatio;
    let ratio, f2Hz, w2Rad, scaleInfo;

    if (fig3Mode === 'relative') {
      ratio = activeD * Math.pow(1 / relLenRatio, 2);
      f2Hz = F1_REF_HZ * ratio;
      w2Rad = 2 * Math.PI * f2Hz;
      scaleInfo = {
        label: dispLocked ? 'Eq. (9) Constant Dispersion (D2 = D1)' : 'Eq. (8) Full Scaling (D2/D1 = ' + activeD.toFixed(2) + 'x)',
        color: Math.abs(relLenRatio - 1) < 0.02 && Math.abs(activeD - 1) < 0.02 ? '#68b89e' : '#e1bb7b'
      };
    } else {
      const a0 = Math.pow(10, currentLogA0);
      ratio = activeD * Math.pow(A0_REF_M / a0, 2);
      f2Hz = F1_REF_HZ * ratio;
      w2Rad = 2 * Math.PI * f2Hz;
      scaleInfo = classifyScale(currentLogA0);
    }

    // Left Pane: either Relative Inverse-Square Curve OR 12-Decade Log-Log Curve
    if (!animateOnly && fig3Canvas) {
      const { ctx, w, h } = setupHiDPICanvas(fig3Canvas);
      ctx.clearRect(0, 0, w, h);
      const compact = w < 440;
      const padL = compact ? 60 : 62;
      const padR = 16;
      const padT = 26;
      const padB = 36;
      const pw = w - padL - padR;
      const ph = h - padT - padB;

      if (fig3Mode === 'relative') {
        // Plot f_2 / f_1 vs relative length a_{0,2}/a_{0,1} in [0.4, 3.0] (linear x, log y for clean 4x..0.1x visibility)
        const minX = 0.4, maxX = 3.0;
        const minLY = -1.7, maxLY = 1.6; // 0.02x to 40x
        const xOf = (r) => padL + ((r - minX) / (maxX - minX)) * pw;
        const yOf = (val) => padT + ph * (1 - (Math.log10(Math.max(1e-3, val)) - minLY) / (maxLY - minLY));

        ctx.strokeStyle = 'rgba(225, 187, 123, 0.09)';
        ctx.lineWidth = 1;
        [0.5, 1.0, 1.5, 2.0, 2.5, 3.0].forEach((rx) => {
          const x = xOf(rx);
          ctx.beginPath(); ctx.moveTo(x + 0.5, padT); ctx.lineTo(x + 0.5, padT + ph); ctx.stroke();
          ctx.fillStyle = '#acbaca';
          ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(rx.toFixed(1) + 'x', x, padT + ph + 14);
        });
        [0.1, 0.25, 1, 4, 10].forEach((ry) => {
          const y = yOf(ry);
          ctx.beginPath(); ctx.moveTo(padL, y + 0.5); ctx.lineTo(w - padR, y + 0.5); ctx.stroke();
          ctx.fillStyle = '#acbaca';
          ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(ry + 'x', padL - 6, y + 3.5);
        });

        ctx.save();
        ctx.beginPath(); ctx.rect(padL, padT, pw, ph); ctx.clip();

        // Inverse-square foliation across the entire relative D control.
        for(let j=0;j<=28;j++){
          const d=2**(j/7-2);
          ctx.beginPath();
          for(let k=0;k<=95;k++){
            const r=minX+(maxX-minX)*k/95;
            ctx.lineTo(xOf(r),yOf(d/(r*r)));
          }
          ctx.strokeStyle=Math.abs(Math.log2(activeD/d))<.45?'#74cfb993':'#87bdf446';
          ctx.lineWidth=.86;ctx.stroke();
        }
        ctx.beginPath();ctx.moveTo(xOf(relLenRatio),yOf(.25/relLenRatio**2));
        ctx.lineTo(xOf(relLenRatio),yOf(4/relLenRatio**2));
        ctx.strokeStyle='#efc27e';ctx.lineWidth=2;ctx.stroke();
        // The shaded interval follows the selected length relative to unity.
        const extent=xOf(relLenRatio)-xOf(1);
        const wash=ctx.createLinearGradient(xOf(1),0,xOf(relLenRatio),0);
        wash.addColorStop(0,'#69d3ba08');wash.addColorStop(1,'#edbd7448');
        ctx.fillStyle=wash;ctx.fillRect(xOf(1),padT,extent,ph);
        for(let j=0;j<=40;j++){
          const r=minX+(maxX-minX)*j/40;
          ctx.strokeStyle='#83baf665';ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(xOf(r),yOf(1/(r*r)));ctx.lineTo(xOf(r),yOf(activeD/(r*r)));ctx.stroke();
        }
        // Constant-dispersion reference curve D2 = D1 (dashed)
        ctx.strokeStyle = 'rgba(104, 184, 158, 0.48)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const r = minX + (i / 80) * (maxX - minX);
          const x = xOf(r), y = yOf(1 / (r * r));
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Active curve with D2 / D1
        ctx.strokeStyle = '#e1bb7b';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const r = minX + (i / 80) * (maxX - minX);
          const x = xOf(r), y = yOf(activeD / (r * r));
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Reference anchor (1.0x, 1.0x)
        ctx.fillStyle = '#68b89e';
        ctx.beginPath(); ctx.arc(xOf(1), yOf(1), 4.2, 0, Math.PI * 2); ctx.fill();

        // Active point with radial glow
        const px = xOf(relLenRatio);
        const py = yOf(ratio);
        const glow = ctx.createRadialGradient(px, py, 2, px, py, 20);
        glow.addColorStop(0, 'rgba(225, 187, 123, 0.45)');
        glow.addColorStop(1, 'rgba(225, 187, 123, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(px, py, 20, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = 'rgba(225, 187, 123, 0.48)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(px, padT + ph); ctx.lineTo(px, py); ctx.lineTo(padL, py); ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#e1bb7b';
        ctx.strokeStyle = '#fff0d7';
        ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.arc(px, py, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = 'rgba(225, 187, 123, 0.34)';
        ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(w - padR, padT + ph); ctx.stroke();

        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#68b89e';
        ctx.textAlign = 'right';
        ctx.fillText('D₂/D₁ ¼–4 · dashed = 1', w - padR - 6, padT - 8);
        ctx.fillStyle = '#b5a894';
        ctx.textAlign = 'center';
        ctx.fillText('Relative length a₀,₂ / a₀,₁', padL + pw / 2, h - 6);

        ctx.save();
        ctx.translate(9, padT + ph / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Ratio f₂/f₁ = ω₂/ω₁', 0, 0);
        ctx.restore();
      } else {
        // 12-Decade Log-Log Map (10^-15 to 10^-3 m)
        const minLogX = -15.5, maxLogX = -2.5;
        const minLogY = -2, maxLogY = 26;
        const xL = (lx) => padL + ((lx - minLogX) / (maxLogX - minLogX)) * pw;
        const yL = (ly) => padT + ph * (1 - (ly - minLogY) / (maxLogY - minLogY));
        const logFRef = Math.log10(F1_REF_HZ * activeD);

        ctx.strokeStyle = 'rgba(225, 187, 123, 0.09)';
        ctx.lineWidth = 1;
        (compact ? [-15, -11, -7, -3] : [-15, -13, -11, -9, -7, -5, -3]).forEach((d) => {
          const x = xL(d);
          ctx.beginPath(); ctx.moveTo(x + 0.5, padT); ctx.lineTo(x + 0.5, padT + ph); ctx.stroke();
          ctx.fillStyle = '#acbaca';
          ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('10^' + d, x, padT + ph + 14);
        });
        [0, 6, 12, 18, 24].forEach((d) => {
          const y = yL(d);
          ctx.beginPath(); ctx.moveTo(padL, y + 0.5); ctx.lineTo(w - padR, y + 0.5); ctx.stroke();
          ctx.fillStyle = '#acbaca';
          ctx.font = '11px "IBM Plex Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText('10^' + d, padL - 6, y + 3.5);
        });

        const dg1 = xL(-7), dg2 = xL(-4);
        ctx.fillStyle = 'rgba(104, 184, 158, 0.13)';
        ctx.fillRect(dg1, padT, dg2 - dg1, ph);
        ctx.fillStyle = 'rgba(104, 184, 158, 0.88)';
        ctx.font = '9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Comparison', (dg1 + dg2) / 2, padT + 13);
        ctx.fillText('10^-7..10^-4 m', (dg1 + dg2) / 2, padT + 24);

        const logYOf = (logA) => logFRef + 2 * (-4 - logA);
        ctx.strokeStyle = '#e1bb7b';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(xL(-15), yL(logYOf(-15))); ctx.lineTo(xL(-3), yL(logYOf(-3))); ctx.stroke();

        ctx.fillStyle = '#fff0d7';
        ctx.beginPath(); ctx.arc(xL(-15), yL(logYOf(-15)), 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8dfd0';
        ctx.font = '9.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('Extrapolation', xL(-15) + 8, yL(logYOf(-15)) + 12);

        ctx.fillStyle = '#68b89e';
        ctx.beginPath(); ctx.arc(xL(-4), yL(logYOf(-4)), 4.5, 0, Math.PI * 2); ctx.fill();

        const px = xL(currentLogA0);
        const py = yL(logYOf(currentLogA0));
        ctx.save();
        ctx.strokeStyle = 'rgba(225, 187, 123, 0.48)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(px, padT + ph); ctx.lineTo(px, py); ctx.lineTo(padL, py); ctx.stroke();
        ctx.restore();

        ctx.fillStyle = scaleInfo.color;
        ctx.strokeStyle = '#fff0d7';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = 'rgba(225, 187, 123, 0.34)';
        ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(w - padR, padT + ph); ctx.stroke();

        ctx.fillStyle = '#b5a894';
        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Characteristic length a_0 (m)', padL + pw / 2, h - 6);

        ctx.save();
        ctx.translate(9, padT + ph / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Scaled f* (Hz)', 0, 0);
        ctx.restore();
      }
    }

    // Right Pane: Synchronized Luminous Geometric Aperture Reticle
    if (reticleCanvas) {
      const { ctx, w, h } = setupHiDPICanvas(reticleCanvas);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5, cy = h * 0.52;
      const maxR = Math.min(w, h) * 0.37;

      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 1.15);
      glow.addColorStop(0, 'rgba(225, 187, 123, 0.12)');
      glow.addColorStop(1, 'rgba(11, 10, 8, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, maxR * 1.15, 0, Math.PI * 2); ctx.fill();

      for (let i = 1; i <= 4; i++) {
        const t = i / 4;
        const r = Math.max(6, t * maxR);
        ctx.strokeStyle = `rgba(225, 187, 123, ${(0.36 * (1 - t) + 0.08).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(225, 187, 123, 0.16)';
      ctx.beginPath();
      ctx.moveTo(cx - maxR - 10, cy); ctx.lineTo(cx + maxR + 10, cy);
      ctx.moveTo(cx, cy - maxR - 10); ctx.lineTo(cx, cy + maxR + 10);
      ctx.stroke();

      // Length controls only the aperture. The outer arc is a logarithmic
      // frequency scale, independent of elapsed phase even with motion paused.
      const tau=2*Math.PI;
      const relative=fig3Mode==='relative';
      const ringR=maxR*(relative ? .30*relLenRatio : .18+.72*(currentLogA0+15)/12);
      const gold='#efc37e', blue='#8ebfff', teal='#6dd7bf';
      const arc=(r,a,b,color,width)=>{
        ctx.strokeStyle=color;ctx.lineWidth=width;
        ctx.beginPath();ctx.arc(cx,cy,r,a,b);ctx.stroke();
      };
      const point=(r,a,color,size)=>{
        const x=cx+r*Math.cos(a), y=cy+r*Math.sin(a);
        ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,tau);ctx.fill();
      };
      const glowRing=ctx.createRadialGradient(cx,cy,0,cx,cy,ringR);
      glowRing.addColorStop(0,'#6dd7bf03');
      glowRing.addColorStop(1,'#6dd7bf35');
      ctx.fillStyle=glowRing;ctx.beginPath();ctx.arc(cx,cy,ringR,0,tau);ctx.fill();
      ctx.save();
      ctx.shadowBlur=9;ctx.shadowColor=teal;
      arc(ringR,0,tau,teal,2);
      ctx.restore();
      // Common playback time for both phases. Cap only the shared clock,
      // so the phase velocity ratio is exactly f2/f1 at every setting.
      const rate=.32/Math.max(1,ratio/3);
      if(dt){
        referencePhase=(referencePhase+tau*rate*dt)%tau;
        samplePhase=(samplePhase+tau*rate*ratio*dt)%tau;
      }
      // Project a rotating wire sphere into the length aperture. Its longitude
      // follows the selected phase, while the silhouette depends only on length.
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(let j=0;j<18;j++){
        const angle=samplePhase+j*tau/18;
        const meridian=Array.from({length:49},(_,k)=>{
          const t=k*Math.PI/48;
          return [cx+ringR*sin(t)*cos(angle),cy+ringR*cos(t),sin(t)*sin(angle)];
        });
        spectralInk(ctx,meridian,j===0?gold:teal,j===0?2:1,j===0?.98:.61);
      }
      for(let j=1;j<12;j++){
        const v=j*Math.PI/12;
        ctx.strokeStyle='#75dad04f';ctx.lineWidth=.8;
        ctx.beginPath();ctx.moveTo(cx-ringR*sin(v),cy+ringR*cos(v));
        ctx.lineTo(cx+ringR*sin(v),cy+ringR*cos(v));ctx.stroke();
      }
      ctx.restore();
      function phasor(r,phase,color){
        const angle=phase-Math.PI/2;
        for(let j=0;j<22;j++){
          ctx.save();ctx.globalAlpha=.68*(1-j/22);
          arc(r,angle-(j+1)*.064,angle-j*.064,color,4-j*.14);ctx.restore();
        }
        ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1.5;
        ctx.beginPath();ctx.moveTo(cx,cy);
        ctx.lineTo(cx+r*Math.cos(angle),cy+r*Math.sin(angle));ctx.stroke();
        ctx.shadowColor=color;ctx.shadowBlur=10;
        point(r,angle,color,4.5);point(r,angle,'#fffbe9',1.8);
        ctx.restore();
      }
      phasor(maxR*.94,samplePhase,gold);
      phasor(maxR*.63,referencePhase,blue);
      point(0,0,'#fff3d7',2.8);
      const angleFor=log=>relative ? -tau/4+log*tau*.25 : -tau*.62+(log+3)*tau*.74/26;
      const r=maxR*1.055;
      const min=relative?-1.6:-3,max=relative?1.6:23;
      arc(r,angleFor(min),angleFor(max),'#65717f88',2);
      for(const k of relative?[-1.5,-1,-.5,0,.5,1,1.5]:[-3,0,3,6,9,12,15,18,21]){
        point(r,angleFor(k),'#9db2c5',k===0?3:1.6);
      }
      const end=angleFor(Math.log10(ratio)),unity=angleFor(0);
      arc(r,Math.min(end,unity),Math.max(end,unity),gold,3);
      ctx.save();ctx.shadowBlur=10;ctx.shadowColor=gold;
      point(r,end,gold,4.5);ctx.restore();
      ctx.font='11px "IBM Plex Mono", monospace';ctx.textAlign='center';
      ctx.fillStyle=teal;
      ctx.fillText(relative ? 'LENGTH  '+relLenRatio.toFixed(2)+'×' : 'LENGTH  10^'+currentLogA0.toFixed(1)+' m',cx,15);
      const label=ratio<.01||ratio>=1000?ratio.toExponential(2):ratio.toFixed(2);
      ctx.fillStyle=blue;ctx.fillText('f₁  1×',cx-w*.23,h-10);
      ctx.fillStyle=gold;ctx.fillText('f₂  '+label+'×',cx+w*.19,h-10,w*.57);
    }

    if (animateOnly) return;
    if (relLenVal) relLenVal.textContent = relLenRatio.toFixed(2) + 'x';
    if (relDispVal) relDispVal.textContent = dispLocked ? '1.00× · Locked · Tap Lock D₂ = D₁ to release' : activeD.toFixed(2) + 'x';
    if (fig3A0Out) fig3A0Out.textContent = fmtSci(Math.pow(10, currentLogA0), 'm');
    if (fig3FOut) fig3FOut.textContent = fmtFreq(f2Hz);
    if (fig3WOut) fig3WOut.textContent = w2Rad >= 0.1 && w2Rad < 1e4 ? w2Rad.toFixed(1) + ' rad/s' : fmtSci(w2Rad, 'rad/s');
    if (fig3RatioOut) fig3RatioOut.textContent = ratio >= 0.01 && ratio < 1e4 ? ratio.toFixed(2) + 'x' : fmtSci(ratio, 'x');
    if (fig3NoteOut) {
      fig3NoteOut.textContent = fig3Mode === 'relative'
        ? '2π cancels in Eq. (8)–(9) ratio'
        : scaleInfo.label+' · '+(currentLogA0 + 15).toFixed(1) + ' decades above nuclear';
    }
    if (fig3Readout) {
      fig3Readout.textContent = 'D₂/D₁ = '+activeD.toFixed(2)+' · f₂/f₁ = ω₂/ω₁ = ' + (ratio >= 0.01 && ratio < 1e4 ? ratio.toFixed(2) + 'x' : fmtSci(ratio, 'x')) + ' → ' + fmtFreq(f2Hz);
    }
  }

  function setFig3Mode(mode) {
    fig3Mode = mode;
    fig3ModeTabs.forEach((t) => t.setAttribute('aria-pressed', t.getAttribute('data-fig3-mode') === mode ? 'true' : 'false'));
    if (fig3RelControls) fig3RelControls.style.display = mode === 'relative' ? '' : 'none';
    if (fig3DecadeControls) fig3DecadeControls.style.display = mode === 'decades' ? '' : 'none';
    drawFig3();
  }

  fig3ModeTabs.forEach((t) => t.addEventListener('click', () => setFig3Mode(t.getAttribute('data-fig3-mode'))));

  if (relLenSlider) {
    relLenSlider.addEventListener('input', () => {
      relLenRatio = parseFloat(relLenSlider.value);
      drawFig3();
    });
  }
  if (relDispSlider) {
    relDispSlider.addEventListener('input', () => {
      dispLocked = false;
      if (lockDispBtn) lockDispBtn.setAttribute('aria-pressed', 'false');
      relDispRatio = parseFloat(relDispSlider.value);
      drawFig3();
    });
  }
  if (lockDispBtn) {
    lockDispBtn.addEventListener('click', () => {
      dispLocked = !dispLocked;
      if (dispLocked) {
        relDispRatio = 1.0;
        if (relDispSlider) relDispSlider.value = '1.00';
      }
      if (relDispSlider) relDispSlider.disabled = dispLocked;
      lockDispBtn.setAttribute('aria-pressed', dispLocked ? 'true' : 'false');
      drawFig3();
    });
  }

  document.querySelectorAll('[data-rellen-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.getAttribute('data-rellen-action');
      if (act === 'double') relLenRatio = Math.min(3.0, +(relLenRatio * 2).toFixed(2));
      else if (act === 'half') relLenRatio = Math.max(0.4, +(relLenRatio * 0.5).toFixed(2));
      else {
        relLenRatio = 1.0;
        relDispRatio = 1.0;
        dispLocked = false;
        if (relDispSlider) {
          relDispSlider.value = '1.00';
          relDispSlider.disabled = false;
        }
        if (lockDispBtn) lockDispBtn.setAttribute('aria-pressed', 'false');
      }
      if (relLenSlider) relLenSlider.value = String(relLenRatio);
      drawFig3();
    });
  });

  if (a0Slider) {
    a0Slider.addEventListener('input', () => {
      currentLogA0 = parseFloat(a0Slider.value);
      fig3PresetBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      drawFig3();
    });
  }
  fig3PresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentLogA0 = parseFloat(btn.getAttribute('data-a0-preset'));
      if (a0Slider) a0Slider.value = String(currentLogA0);
      fig3PresetBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      drawFig3();
    });
  });

  if (fig3Canvas) {
    function scrubFig3(clientX) {
      const r = fig3Canvas.getBoundingClientRect();
      const padL = r.width < 440 ? 60 : 62;
      const u = Math.max(0, Math.min(1, (clientX - r.left - padL) / Math.max(1, r.width - padL - 16)));
      if (fig3Mode === 'relative') {
        relLenRatio = Math.max(0.4, Math.min(3.0, 0.4 + u * 2.6));
        relLenSlider.value = relLenRatio.toFixed(2); relLenRatio=+relLenSlider.value;
      } else {
        currentLogA0 = Math.max(-15, Math.min(-3, -15.5 + u * 13.0));
        a0Slider.value = currentLogA0.toFixed(1); currentLogA0=+a0Slider.value;
        fig3PresetBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      }
      drawFig3();
    }
    Publication.scrub(fig3Canvas,e=>scrubFig3(e.clientX));
  }

  // Keep transient animation phases out of reproducible parameter links.
  function setRange(input,value) {
    input.value=value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }

  function init() {
    setFig1Tab('S');
    setFig3Mode('relative');
    const vernier=document.getElementById('frequency');
    updateScanLabel();
    document.querySelectorAll('[data-motion]').forEach(btn=>btn.addEventListener('click',updateScanLabel));
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>setTimeout(updateScanLabel,0));
    scanButton.onclick=()=>{
      if(scanning)return stopScan();
      fig2State.probes=[];
      const lo=+vernier.min,hi=+vernier.max;
      scanning=!Publication.paused;
      scanPosition=scanning?lo:(+vernier.value>=hi?lo:Math.min(hi,+vernier.value+1));
      fig2State.vernierFreq=scanPosition;
      updateScanLabel();
      drawFig2();
    };
    vernier.oninput=()=>{
      stopScan();
      fig2State.probes=[];
      fig2State.vernierFreq=+vernier.value;
      drawFig2();
    };
    fig1Canvas.onkeydown=e=>{
      if(fig1Tab==='S' && e.key.startsWith('Arrow')){
        yaw+=e.key==='ArrowLeft'?-.1:e.key==='ArrowRight'?.1:0;
        pitch+=e.key==='ArrowUp'?-.1:e.key==='ArrowDown'?.1:0;
      } else if(fig1Tab==='G' && ['Enter',' '].includes(e.key)){
        if(ripples.length>=6) ripples.shift();
        ripples.push({u:0,v:0,t0:waveTime});
      } else return;
      e.preventDefault();
      renderFig1();
    };

    Publication.instrument('fig-1',()=>({
      stage:'SRG'.indexOf(fig1Tab),delta:deltaMag,response:fig1A
    }),s=>{
      pulseEnergy=0;
      waveTime=0;
      ripples.length=0;
      yaw=.64; pitch=.34;
      setRange(perturbSlider,s.delta);
      setRange(aSlider,s.response);
      regimePresetBtns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.regimePreset===fig1A));
      setFig1Tab('SRG'[s.stage]||'S');
    });
    Publication.instrument('calc-eq2-eq6',()=>({logD:+dSlider.value}),s=>setRange(dSlider,s.logD));
    const toggles=[...document.querySelectorAll('[data-fig2-toggle]')];
    Publication.instrument('fig-2',()=>({
      zoom:+(fig2State.zoom==='band'),hz:fig2State.vernierFreq,
      ...Object.fromEntries(toggles.map(b=>[b.dataset.fig2Toggle,+fig2State[b.dataset.fig2Toggle]]))
    }),s=>{
      fig2State.probes=[];
      toggles.forEach(b=>{
        const key=b.dataset.fig2Toggle;
        fig2State[key]=!!s[key];
        b.setAttribute('aria-pressed',!!s[key]);
      });
      fig2State.vernierFreq=s.hz;
      fig2ZoomTabs[s.zoom===1?1:0].click();
    });
    Publication.instrument('fig-3',()=>({
      map:+(fig3Mode==='decades'),length:relLenRatio,dispersion:relDispRatio,
      lock:+dispLocked,logA:currentLogA0
    }),s=>{
      referencePhase=samplePhase=0;
      relDispSlider.disabled=false;
      setRange(relLenSlider,s.length);
      setRange(relDispSlider,s.dispersion);
      if(s.lock) lockDispBtn.click();
      setRange(a0Slider,s.logA);
      fig3PresetBtns.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.a0Preset===currentLogA0));
      setFig3Mode(s.map?'decades':'relative');
    });

    const matrix=()=>jacobiEigen3x3(buildPerturbedMatrix(currentDelta()));
    const spectrum=()=> 'δ = '+currentDelta().toFixed(2)+' · λ = ['+matrix().values.map(x=>x.toFixed(5)).join(', ')+']';
    const field=()=> 'Illustration · normalized response '+fig1A+' · '+classifySign(fig1A).name;
    const scale=()=>fig3Readout.textContent;
    const dispersion=selectedD;
    Publication.inspectors({
      arc:['Read from right to left. ℛ constructs relations, 𝒮 decomposes them and 𝒢 assigns a regime.','fig-1'],
      flow:['X is the input state. M holds relations. λ, V and C describe its spectrum. Γ is a category.','fig-1'],
      relations:['The example has n = 3. δ is the Frobenius norm of a symmetric, dimensionless perturbation.','fig-1',()=>buildPerturbedMatrix(currentDelta()).map(row=>row.map(x=>x.toFixed(3)).join('  ')).join(' / ')],
      spectrum:['λ lists eigenvalues in ascending order. Columns of V are unit eigenvectors. C denotes spectral coordinates.','fig-1',spectrum],
      basis:['Λ places eigenvalues on the diagonal. The dot product tests pairwise orthogonality.','fig-1',()=> 'Maximum absolute off-diagonal dot product = '+matrix().residual.toExponential(3)],
      geometry:['Γ labels a regime. The field uses an independent illustrative input. No mapping from the example spectrum to Γ is inferred.','fig-1',field],
      stability:['K bounds sensitivity in the stated norms. The example measures one dominant direction and cannot establish a global bound.','fig-1',spectrum],
      ladder:['D in m²/s divided by a₀² in m² gives rad/s. At 100 µm, doubling the mode index quarters the frequency.','calc-eq2-eq6',()=> 'n = 1 · '+fmtFreq(dispersion()/(tau*1e-8))],
      bound:['Negative A corresponds to confinement. The slider varies a normalized illustration.','fig-1',field],
      free:['Positive A corresponds to propagation. The mesh shows qualitative behavior.','fig-1',field],
      threshold:['Near zero the response is sensitive to perturbations. This schematic visualizes near zero as |A| ≤ 0.14 on a normalized scale.','fig-1',field],
      crossover:['Equate cₗk and Dk² for k > 0. Dividing angular frequency by 2π gives ordinary frequency.','calc-eq2-eq6',()=>dReadout.textContent+' · '+kCrossOut.textContent+' · '+fCrossOut.textContent],
      objective:['D selects dispersion, L is length, T is temperature and f is frequency. The published scores are normalized.','fig-2'],
      maximum:['f* maximizes support J. The cursor locates a frequency on the original image. No numerical scores are available.','fig-2',()=>document.getElementById("fig2-readout").textContent+" · "+fig2Telemetry.innerText],
      constants:['ρ is mass density, c is sound speed and ν is kinematic viscosity. The crossover uses c and takes ν as the default D.','calc-eq2-eq6',()=>dReadout.textContent],
      ratio:['Both ratios are dimensionless. At equal mode index the factors 2π and n² cancel.','fig-3',scale],
      fixed:['Set D₂/D₁ to unity for Eq. (9). Its inverse-square factor is exact under that assumption.','fig-3',()=>relDispRatio===1?scale():'Unequal dispersion · use Eq. (8)'],
      profile:['For r in metres and c in m/s, A has units s²/m² and C has units s²/m. This C differs from the spectral coordinates in Section 1.']
    });

    renderAll();
    Publication.animate(pipeline,dt=>{pipelineTime+=dt*.78;drawPipeline();});
    Publication.animate(heroCanvas,dt=>{
      if(!drag){heroT+=dt*.095;drawHeroObservatory();}
    });
    Publication.animate(fig1Canvas,dt=>{
      if(fig1Tab==='R' && !pulseEnergy) return;
      waveTime+=dt;
      if(!dragging3D && fig1Tab==='S') yaw+=dt*.13;
      const pulseActive=pulseEnergy>0;
      pulseEnergy=pulseEnergy>.002?pulseEnergy*Math.exp(-dt*2.25):0;
      if(pulseActive) fig1Canvas.dispatchEvent(new Event('pulse',{bubbles:true}));
      renderFig1();
    });
    Publication.animate(fig2Canvas,dt=>{
      if(scanning){
        const hi=+vernier.max;
        scanPosition=Math.min(hi,scanPosition+dt*(hi-(+vernier.min))/12);
        fig2State.vernierFreq=scanPosition;
        if(scanPosition===hi)stopScan();
        drawFig2();
        return;
      }
      if(!fig2State.probes.some(p=>p.progress<1)) return;
      fig2State.probes.forEach(p=>p.progress=Math.min(1,p.progress+dt/1.05));
      drawFig2();
    });
    Publication.animate(reticleCanvas,dt=>{drawFig3(true,dt);});
    window.addEventListener('resize',renderAll);
    window.addEventListener('arc-theme',renderAll);
  }
  let referencePhase=0, samplePhase=0;
  function renderAll(){
    drawPipeline();
    drawHeroObservatory();
    renderFig1();
    renderDispersionInstrument();
    drawFig2();
    drawFig3();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
