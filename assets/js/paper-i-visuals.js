/* ==========================================================================
   PAPER I V3 INTERACTIVE OBSERVATORY INSTRUMENTS
   "Obsidian and gold for identity. ARC colors for information. Motion for understanding."
   Strict Epistemic & IP Discipline:
     - LIVE CALCULATION: 3x3 Jacobi symmetric eigensolver (disclosed illustrative
       matrix M_0 + delta*E), Dispersion Crossover Eqs. (2) & (6), Full Prop. 7
       Eqs. (8) & (9) with omega = 2*pi*f reconciliation.
     - PUBLISHED RESULT: Digitized Paper I Fig. 2 curves (Zenodo 10.5281/zenodo.19079394,
       +/-0.015 raster precision; J proprietary & undisclosed per Secs. 2 & 8);
       35/50 Hz animation explicitly labeled as a replay of reported Prop. 6 results.
     - CONCEPTUAL VISUALIZATION: Hero observatory graphic & 2D stop-band mode mesh.
   ========================================================================== */

(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setupHiDPICanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(220, Math.round(rect.width));
    const h = Math.max(165, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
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

  /* ========================================================================
     0. LIVING HERO OPERATOR OBSERVATORY (Near Title, Before Abstract)
        CONCEPTUAL VISUALIZATION: R (Relations) -> S (Spectrum) -> G (Geometry)
     ======================================================================== */
  const heroCanvas = document.getElementById('hero-operator-canvas');
  let heroT = 0;
  let heroPointerX = 0.5;

  function drawHeroObservatory() {
    if (!heroCanvas) return;
    const { ctx, w, h } = setupHiDPICanvas(heroCanvas);
    ctx.clearRect(0, 0, w, h);

    const compact = w < 540;
    const stages = [
      { x: w * 0.18, y: h * 0.50, sym: 'R', sub: 'Relations' },
      { x: w * 0.50, y: h * 0.50, sym: 'S', sub: 'Spectrum' },
      { x: w * 0.82, y: h * 0.50, sym: 'G', sub: 'Geometry' }
    ];
    const rad = compact ? Math.min(w * 0.145, h * 0.31) : Math.min(w * 0.115, h * 0.35);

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

    // Connecting luminous composition flow lines R -> S -> G
    for (let i = 0; i < 2; i++) {
      const x1 = stages[i].x + rad * 1.14;
      const x2 = stages[i + 1].x - rad * 1.14;
      const y = h * 0.50;
      const grad = ctx.createLinearGradient(x1, y, x2, y);
      grad.addColorStop(0, 'rgba(225, 187, 123, 0.24)');
      grad.addColorStop(0.5, 'rgba(225, 187, 123, 0.68)');
      grad.addColorStop(1, 'rgba(225, 187, 123, 0.24)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.35;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();

      // Traveling signal pulse bead
      const u = ((heroT * 0.32 + i * 0.5) % 1);
      const px = x1 + (x2 - x1) * u;
      ctx.fillStyle = '#fff0d7';
      ctx.beginPath(); ctx.arc(px, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // Stage 1: R Relational Coupling Graph
    {
      const cx = stages[0].x, cy = stages[0].y;
      const nodes = [0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2 + heroT * 0.18 + (heroPointerX - 0.5) * 0.4;
        return [cx + Math.cos(a) * rad * 0.86, cy + Math.sin(a) * rad * 0.86];
      });
      ctx.strokeStyle = 'rgba(225, 187, 123, 0.40)';
      ctx.lineWidth = 1.15;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          ctx.beginPath();
          ctx.moveTo(nodes[i][0], nodes[i][1]);
          ctx.lineTo(nodes[j][0], nodes[j][1]);
          ctx.stroke();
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
      const yawH = heroT * 0.42 + (heroPointerX - 0.5) * 0.9;
      const axes = [
        { v: [Math.cos(yawH), 0.22, Math.sin(yawH)], c: '#e1bb7b' },
        { v: [-Math.sin(yawH), 0.18, Math.cos(yawH)], c: '#68b89e' },
        { v: [0.12 * Math.sin(yawH), -0.96, 0.15], c: '#fff0d7' }
      ];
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
        ctx.strokeStyle = rg.c;
        ctx.lineWidth = i === 1 ? 2.0 : 1.5;
        ctx.setLineDash(rg.dash);
        ctx.beginPath();
        ctx.arc(cx, cy, rg.r + Math.sin(heroT * 1.6 + i) * 1.8, 0, Math.PI * 2);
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

  if (heroCanvas) {
    heroCanvas.addEventListener('pointermove', (e) => {
      const r = heroCanvas.getBoundingClientRect();
      heroPointerX = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    });
  }

  /* ========================================================================
     INSTRUMENT 1 (FIGURE 1):
       Single Disclosed 3x3 Symmetric Matrix Example Carried Through R -> S -> G
       - R (LIVE CALCULATION): 3-Node Coupling Graph + Real-Time Symmetric Matrix M
       - S (LIVE CALCULATION): Real 3x3 Jacobi Eigensolver + Depth-Cued 3D Basis
         + Exact Numerical Principal Subspace Angle arccos(|v_3 . v_3'|)
       - G (CONCEPTUAL VISUALIZATION): Luminous 2D Stop-Band Mode Field (Eqs. 3-5)
     ======================================================================== */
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
  let fig1A = 0.0;
  let waveTime = 0;
  const ripples = [];

  function classifySign(a) {
    if (a < -0.14) return { name: 'BOUND', color: '#d16e5a', short: 'A(ω) < 0 · Confined evanescent core' };
    if (a > 0.14) return { name: 'FREE', color: '#68b89e', short: 'A(ω) > 0 · Propagating wavefronts' };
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
      ctx.font = '10px "IBM Plex Mono", monospace';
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
      fig1Telemetry.innerHTML =
        '<span>Symmetry: <strong>max|M<sub>ij</sub> &minus; M<sub>ji</sub>| = 0.000</strong></span>' +
        '<span>Trace: <strong>' + (M[0][0] + M[1][1] + M[2][2]).toFixed(3) + '</strong></span>' +
        '<span>Perturbation: <strong>||&delta;M||<sub>F</sub> = ' + effDelta.toFixed(2) + '</strong></span>';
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
      fig1Telemetry.innerHTML =
        '<span>Principal angle &theta;: <strong>' + thetaDeg.toFixed(2) + '&deg;</strong></span>' +
        '<span>Orthogonality max<sub>i&ne;j</sub>|v<sub>i</sub>&middot;v<sub>j</sub>|: <strong>' + eig.residual.toExponential(1) + '</strong></span>' +
        '<span>Spectrum &lambda;: <strong>[' + eig.values.map((v) => v.toFixed(2)).join(', ') + ']</strong></span>';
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
      if (fig1A < -0.14) {
        const kDecay = 1.8 + Math.abs(fig1A) * 3.8;
        z = Math.exp(-kDecay * r * r) * Math.cos(3.2 * r - waveTime * 0.8);
      } else if (fig1A > 0.14) {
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
        if (fig1A < -0.14) {
          z += 0.9 * Math.exp(-age * 1.5 - dr * dr * 12) * Math.cos(8 * dr - age * 4);
        } else if (fig1A > 0.14) {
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

    if (aValLabel) aValLabel.textContent = 'A(ω) = ' + (fig1A >= 0 ? '+' : '') + fig1A.toFixed(2);
    if (fig1Readout) {
      fig1Readout.textContent = reg.name + ' · ' + (fig1A < -0.14 ? 'A(ω) < 0' : fig1A > 0.14 ? 'A(ω) > 0' : 'A(ω) ≈ 0');
      fig1Readout.style.color = reg.color;
      fig1Readout.style.borderColor = reg.color;
    }
    if (fig1Telemetry) {
      fig1Telemetry.innerHTML =
        '<span>Illustrative Regime: <strong style="color:' + reg.color + ';">' + reg.name + '</strong></span>' +
        '<span>Sign Condition: <strong>' + reg.short + '</strong></span>' +
        '<span>Active Probes: <strong>' + ripples.length + '</strong></span>';
    }
  }

  function renderFig1() {
    if (!fig1Canvas) return;
    const { ctx, w, h } = setupHiDPICanvas(fig1Canvas);
    ctx.clearRect(0, 0, w, h);

    const effDelta = Math.min(0.65, deltaMag + pulseEnergy * 0.35);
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
      badgeText: 'LIVE CALCULATION · STAGE R · DISCLOSED 3x3 SYMMETRIC EXAMPLE',
      hint: 'Adjust ‖δM‖_F below to perturb symmetric coupling weights',
      detail: '<strong>Stage R (Relation Construction):</strong> Displays a disclosed illustrative symmetric positive-definite 3&times;3 matrix <em>M = M<sup>T</sup></em>. Adjusting the perturbation slider modifies the off-diagonal and diagonal couplings symmetrically and carries the exact same matrix into Stage S. <em>Proprietary domain construction procedures for R remain undisclosed (Secs. 1.1 &amp; 8).</em>'
    },
    S: {
      badgeClass: 'prov-badge is-live',
      badgeText: 'LIVE CALCULATION · STAGE S · LIVE 3x3 SYMMETRIC JACOBI EIGENSOLVER',
      hint: 'Drag directly on sphere to orbit computed orthonormal eigenbasis',
      detail: '<strong>Stage S (Spectral Decomposition):</strong> Runs a live iterative 3&times;3 symmetric Jacobi eigensolver on <em>M<sub>0</sub></em> and <em>M<sub>0</sub> + &delta;M</em>, displaying ordered eigenvalues, off-diagonal orthogonality residual (<em>max<sub>i&ne;j</sub>|v<sub>i</sub>&middot;v<sub>j</sub>|</em>), and numerical principal subspace angle <em>&theta; = arccos(|v<sub>3</sub>&middot;v<sub>3</sub>&prime;|)</em>.'
    },
    G: {
      badgeClass: 'prov-badge is-conceptual',
      badgeText: 'CONCEPTUAL VISUALIZATION · STAGE G · STOP-BAND EQS. (3)-(5)',
      hint: 'Tap anywhere on the 2D wavefield to inject a probe ripple',
      detail: '<strong>Stage G (Geometric Classification):</strong> Illustrative animation showing the qualitative physical interpretations of Eqs. (3)&ndash;(5): evanescent confinement (BOUND), critical transition sensitivity (THRESHOLD), and wavefront propagation (FREE). <em>Not an executed ARC output; proprietary classification algorithms for G remain undisclosed (Secs. 1.3 &amp; 8).</em>'
    }
  };

  function setFig1Tab(tab) {
    fig1Tab = tab;
    const cfg = stageCopy[tab];
    fig1Tabs.forEach((b) => b.setAttribute('aria-selected', b.getAttribute('data-fig1-tab') === tab ? 'true' : 'false'));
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
      deltaMag = parseFloat(perturbSlider.value);
      renderFig1();
    });
  }
  if (pulseBtn) {
    pulseBtn.addEventListener('click', () => {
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
      } else if (fig1Tab === 'G') {
        const r = fig1Canvas.getBoundingClientRect();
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

  function renderDispersionInstrument() {
    if (!dSlider) return;
    const logD = parseFloat(dSlider.value);
    const D = Math.pow(10, logD);
    const kCross = C_L_IAPWS / D;
    const wCross = (C_L_IAPWS * C_L_IAPWS) / D;
    const fCross = wCross / (2 * Math.PI);
    const lCross = (2 * Math.PI) / kCross;

    if (dReadout) dReadout.textContent = 'D = ' + fmtSci(D, 'm^2/s');
    if (kCrossOut) kCrossOut.textContent = fmtSci(kCross, 'm^-1');
    if (fCrossOut) fCrossOut.textContent = fmtSci(fCross, 'Hz');
    if (wCrossOut) wCrossOut.textContent = fmtSci(wCross, 'rad/s');
    if (lamCrossOut) lamCrossOut.textContent = fmtSci(lCross, 'm');
    if (eq6HeaderReadout) eq6HeaderReadout.textContent = 'k_cross = ' + fmtSci(kCross, 'm^-1') + ' · c_L = 1421.6 m/s';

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
        ctx.fillStyle = '#887c6b';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('10^' + lk, x, padT + ph + 14);
      }
      for (let lf = 8; lf <= 15; lf += compact ? 2 : 1) {
        const y = yF(lf);
        ctx.beginPath(); ctx.moveTo(padL, y + 0.5); ctx.lineTo(w - padR, y + 0.5); ctx.stroke();
        ctx.fillStyle = '#887c6b';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('10^' + lf, padL - 6, y + 3.5);
      }

      ctx.save();
      ctx.beginPath(); ctx.rect(padL, padT, pw, ph); ctx.clip();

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

      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#68b89e';
      ctx.textAlign = 'left';
      ctx.fillText('Linear: ω = c_L k', padL + 8, padT + 15);
      ctx.fillStyle = '#e1bb7b';
      ctx.textAlign = 'right';
      ctx.fillText('Quadratic: ω = D k²', w - padR - 6, padT + 15);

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
      const { ctx, w, h } = setupHiDPICanvas(ladderCanvas);
      ctx.clearRect(0, 0, w, h);

      const padL = 44, padR = 54, padT = 30, padB = 26;
      const ph = h - padT - padB;
      ctx.strokeStyle = 'rgba(225, 187, 123, 0.16)';
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.stroke();

      ctx.fillStyle = '#e1bb7b';
      ctx.font = '10.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('Eq. (2) Rydberg Ladder (1/n²)', 14, 16);

      [1, 2, 3, 4, 5].forEach((n) => {
        const y = padT + ph * (1 - Math.pow(1 / (n * n), 0.55));
        const clr = n === 1 ? '#e1bb7b' : n === 2 ? '#fff0d7' : '#68b89e';
        ctx.strokeStyle = clr;
        ctx.lineWidth = n === 1 ? 2.5 : 1.6;
        ctx.beginPath(); ctx.moveTo(padL + 4, y); ctx.lineTo(w - padR - 4, y); ctx.stroke();

        ctx.fillStyle = '#b5a894';
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('n=' + n, padL - 6, y + 3.5);

        ctx.fillStyle = clr;
        ctx.textAlign = 'left';
        ctx.fillText('1/' + (n * n), w - padR + 4, y + 3.5);
      });

      ctx.fillStyle = '#887c6b';
      ctx.font = '9.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ω_n = (D / a₀²) · (1 / n²)', w / 2, h - 8);
    }
  }

  if (dSlider) {
    dSlider.value = Math.log10(NU_IAPWS).toFixed(3);
    dSlider.addEventListener('input', renderDispersionInstrument);
    const resetBtn = document.getElementById('eq6-reset-nu');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        dSlider.value = Math.log10(NU_IAPWS).toFixed(3);
        renderDispersionInstrument();
      });
    }
  }
  if (dispCanvas && dSlider) {
    let draggingDisp = false;
    function scrubDisp(clientX) {
      const r = dispCanvas.getBoundingClientRect();
      const padL = r.width < 420 ? 48 : 54;
      const u = Math.max(0, Math.min(1, (clientX - r.left - padL) / Math.max(1, r.width - padL - 16)));
      const targetD = C_L_IAPWS / Math.pow(10, 6.0 + u * 6.0);
      dSlider.value = Math.max(-8, Math.min(-4, Math.log10(targetD))).toFixed(3);
      renderDispersionInstrument();
    }
    dispCanvas.addEventListener('pointerdown', (e) => { draggingDisp = true; dispCanvas.setPointerCapture(e.pointerId); scrubDisp(e.clientX); });
    dispCanvas.addEventListener('pointermove', (e) => { if (draggingDisp) scrubDisp(e.clientX); });
    dispCanvas.addEventListener('pointerup', () => { draggingDisp = false; });
    dispCanvas.addEventListener('pointercancel', () => { draggingDisp = false; });
  }

  /* ========================================================================
     INSTRUMENT 3 (FIGURE 2): PUBLISHED RESULT
       Digitized curves from published Paper I Fig. 2 (+/-0.015 raster precision).
       Internal scoring function J(f; D, L, T) is proprietary & undisclosed.
       35/50 Hz animation explicitly labeled as a replay of reported Prop. 6 results.
     ======================================================================== */
  const FIG2_PUBLISHED_POINTS = [
    [1,   0.040, 0.015, 0.002],
    [5,   0.078, 0.036, 0.006],
    [10,  0.155, 0.095, 0.024],
    [15,  0.275, 0.195, 0.072],
    [20,  0.440, 0.355, 0.168],
    [25,  0.640, 0.575, 0.355],
    [30,  0.835, 0.785, 0.600],
    [35,  0.962, 0.925, 0.815],
    [39,  0.996, 0.958, 0.902],
    [41,  1.000, 0.960, 0.912],
    [43,  0.992, 0.946, 0.908],
    [45,  0.968, 0.912, 0.888],
    [50,  0.860, 0.772, 0.768],
    [55,  0.725, 0.618, 0.612],
    [60,  0.575, 0.462, 0.445],
    [65,  0.432, 0.328, 0.305],
    [70,  0.302, 0.212, 0.188],
    [75,  0.198, 0.125, 0.105],
    [80,  0.122, 0.070, 0.055],
    [85,  0.072, 0.036, 0.024],
    [90,  0.040, 0.018, 0.010],
    [100, 0.012, 0.004, 0.002],
    [115, 0.002, 0.000, 0.000],
    [130, 0.000, 0.000, 0.000],
    [200, 0.000, 0.000, 0.000]
  ];

  function interpPublished(f, colIdx) {
    if (f <= 1) return FIG2_PUBLISHED_POINTS[0][colIdx];
    if (f >= 200) return 0;
    for (let i = 0; i < FIG2_PUBLISHED_POINTS.length - 1; i++) {
      const p0 = FIG2_PUBLISHED_POINTS[i], p1 = FIG2_PUBLISHED_POINTS[i + 1];
      if (f >= p0[0] && f <= p1[0]) {
        return p0[colIdx] + ((f - p0[0]) / (p1[0] - p0[0])) * (p1[colIdx] - p0[colIdx]);
      }
    }
    return 0;
  }

  const fig2Canvas = document.getElementById('fig2-landscape-canvas');
  const fig2Readout = document.getElementById('fig2-readout');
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

  function drawFig2() {
    if (!fig2Canvas) return;
    const { ctx, w, h } = setupHiDPICanvas(fig2Canvas);
    ctx.clearRect(0, 0, w, h);

    const compact = w < 460;
    const padL = compact ? 42 : 50;
    const padR = 16;
    const padT = 28;
    const padB = 46;
    const pw = w - padL - padR;
    const ph = h - padT - padB;

    const fMin = fig2State.zoom === 'band' ? 20 : 1;
    const fMax = fig2State.zoom === 'band' ? 65 : 200;
    const xOf = (f) => padL + ((f - fMin) / (fMax - fMin)) * pw;
    const yOf = (v) => padT + ph * (1 - v);

    // Subtle grid
    ctx.strokeStyle = 'rgba(225, 187, 123, 0.09)';
    ctx.lineWidth = 1;
    [0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach((v) => {
      const y = yOf(v);
      ctx.beginPath(); ctx.moveTo(padL, y + 0.5); ctx.lineTo(w - padR, y + 0.5); ctx.stroke();
      ctx.fillStyle = '#887c6b';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(v.toFixed(1), padL - 7, y + 3.5);
    });

    const xTicks = fig2State.zoom === 'band'
      ? [20, 25, 30, 35, 40, 45, 50, 55, 60, 65]
      : (compact ? [25, 50, 100, 150, 200] : [25, 50, 75, 100, 125, 150, 175, 200]);

    xTicks.forEach((f) => {
      const x = xOf(f);
      ctx.beginPath(); ctx.moveTo(x + 0.5, padT); ctx.lineTo(x + 0.5, padT + ph); ctx.stroke();
      ctx.fillStyle = '#887c6b';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(f), x, padT + ph + 15);
    });

    if (fig2State.zoom === 'band') {
      const x25 = xOf(25), x50 = xOf(50);
      ctx.save();
      ctx.strokeStyle = 'rgba(104, 184, 158, 0.50)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x25, padT + 8); ctx.lineTo(x25, padT + 3); ctx.lineTo(x50, padT + 3); ctx.lineTo(x50, padT + 8); ctx.stroke();
      ctx.fillStyle = 'rgba(104, 184, 158, 0.88)';
      ctx.font = '9.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Prop. 5: 25-50 Hz', (x25 + x50) / 2, padT - 6);
      ctx.restore();
    }

    if (fig2State.band) {
      const x40 = xOf(40), x50 = xOf(50);
      ctx.fillStyle = 'rgba(225, 187, 123, 0.14)';
      ctx.fillRect(x40, padT, x50 - x40, ph);
      ctx.fillStyle = 'rgba(225, 187, 123, 0.85)';
      ctx.font = '9.5px "IBM Plex Mono", monospace';
      ctx.textAlign = fig2State.zoom === 'band' ? 'center' : 'left';
      ctx.fillText('40-50 Hz', fig2State.zoom === 'band' ? (x40 + x50) / 2 : x50 + 5, padT + ph - 8);
    }

    // Luminous ~41 Hz attractor column
    const xAttr = xOf(41);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 240, 215, 0.55)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(xAttr + 0.5, padT); ctx.lineTo(xAttr + 0.5, padT + ph); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#fff0d7';
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('~41 Hz attractor', xAttr + 7, padT + 15);

    function plotCurve(colIdx, color, dash, width, fillGrad) {
      ctx.save();
      ctx.beginPath();
      const step = fig2State.zoom === 'band' ? 0.5 : 1;
      for (let f = fMin; f <= fMax + 0.001; f += step) {
        const fc = Math.min(fMax, f);
        const x = xOf(fc), y = yOf(interpPublished(fc, colIdx));
        if (f === fMin) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      if (fillGrad) {
        ctx.save();
        ctx.lineTo(xOf(fMax), padT + ph);
        ctx.lineTo(xOf(fMin), padT + ph);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, padT, 0, padT + ph);
        g.addColorStop(0, 'rgba(225, 187, 123, 0.18)');
        g.addColorStop(1, 'rgba(225, 187, 123, 0.00)');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.restore();
    }

    if (fig2State.kinematic) plotCurve(1, '#e1bb7b', [], 2.4, true);
    if (fig2State.cluster) plotCurve(2, '#fff0d7', [2, 3.5], 1.75, false);
    if (fig2State.single) plotCurve(3, '#68b89e', [6, 4], 1.9, false);

    // 1D Reported Attractor Direction Rail
    const railY = padT + ph + 26;
    ctx.strokeStyle = 'rgba(225, 187, 123, 0.28)';
    ctx.beginPath(); ctx.moveTo(padL, railY); ctx.lineTo(w - padR, railY); ctx.stroke();
    (fig2State.zoom === 'band' ? [26, 33, 49, 57] : [22, 33, 55, 72]).forEach((af) => {
      if (af < fMin + 2 || af > fMax - 2) return;
      const ax = xOf(af), dir = af < 41 ? 1 : -1;
      ctx.strokeStyle = 'rgba(225, 187, 123, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(ax - 4 * dir, railY - 3); ctx.lineTo(ax, railY); ctx.lineTo(ax - 4 * dir, railY + 3); ctx.stroke();
    });
    ctx.fillStyle = '#e1bb7b';
    ctx.beginPath(); ctx.arc(xAttr, railY, 3, 0, Math.PI * 2); ctx.fill();

    // Replay of reported Prop. 6 control convergence
    fig2State.probes.forEach((pr) => {
      const curF = pr.startFreq + (41 - pr.startFreq) * pr.progress;
      if (curF < fMin || curF > fMax) return;
      const sx = xOf(Math.max(fMin, Math.min(fMax, pr.startFreq)));
      const cx = xOf(curF);
      const cy = yOf(interpPublished(curF, 1));
      const trailY = pr.startFreq < 41 ? padT + 30 : padT + 44;

      ctx.save();
      ctx.strokeStyle = '#d16e5a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, trailY); ctx.lineTo(cx, trailY); ctx.stroke();
      ctx.fillStyle = '#d16e5a';
      ctx.beginPath(); ctx.arc(sx, trailY, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff0d7';
      ctx.strokeStyle = '#d16e5a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Vernier Crosshair
    const vf = Math.max(fMin, Math.min(fMax, fig2State.vernierFreq));
    const vx = xOf(vf);
    ctx.save();
    ctx.strokeStyle = 'rgba(225, 187, 123, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(vx + 0.5, padT); ctx.lineTo(vx + 0.5, padT + ph); ctx.stroke();
    [[fig2State.kinematic, 1, '#e1bb7b'], [fig2State.cluster, 2, '#fff0d7'], [fig2State.single, 3, '#68b89e']].forEach(([on, col, clr]) => {
      if (!on) return;
      ctx.fillStyle = clr;
      ctx.beginPath(); ctx.arc(vx, yOf(interpPublished(vf, col)), 4.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    if (fig2Readout) fig2Readout.textContent = 'Vernier: ' + vf.toFixed(1) + ' Hz (±0.015 digitized)';
    if (fig2Telemetry) {
      fig2Telemetry.innerHTML =
        '<span>f = <strong>' + vf.toFixed(1) + ' Hz</strong></span>' +
        '<span>Kin: <strong style="color:#e1bb7b;">' + interpPublished(vf, 1).toFixed(2) + '</strong></span>' +
        '<span>Clus: <strong>' + interpPublished(vf, 2).toFixed(2) + '</strong></span>' +
        '<span>S-Mol: <strong style="color:#68b89e;">' + interpPublished(vf, 3).toFixed(2) + '</strong></span>';
    }

    ctx.strokeStyle = 'rgba(225, 187, 123, 0.34)';
    ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(w - padR, padT + ph); ctx.stroke();

    ctx.fillStyle = '#b5a894';
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Frequency f (Hz) · Reported convergence toward ~41 Hz', padL + pw / 2, h - 4);

    ctx.save();
    ctx.translate(12, padT + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Normalized Support', 0, 0);
    ctx.restore();
  }

  fig2ZoomTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      fig2State.zoom = tab.getAttribute('data-fig2-zoom');
      fig2ZoomTabs.forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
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
      const spec = btn.getAttribute('data-fig2-control');
      const freqs = spec === 'both' ? [35, 50] : [parseFloat(spec)];
      fig2State.probes = freqs.map((sf) => ({ startFreq: sf, progress: 0 }));
      if (reducedMotion) {
        fig2State.probes.forEach((p) => { p.progress = 1; });
        drawFig2();
        return;
      }
      const t0 = performance.now();
      function step(now) {
        const p = Math.min(1, (now - t0) / 1050);
        const eased = 1 - Math.pow(1 - p, 3);
        fig2State.probes.forEach((pr) => { pr.progress = eased; });
        drawFig2();
        if (p < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    });
  });

  if (fig2Canvas) {
    let scrubbing2 = false;
    function mv2(clientX) {
      const r = fig2Canvas.getBoundingClientRect();
      const padL = r.width < 460 ? 42 : 50;
      const u = Math.max(0, Math.min(1, (clientX - r.left - padL) / Math.max(1, r.width - padL - 16)));
      const fMin = fig2State.zoom === 'band' ? 20 : 1;
      const fMax = fig2State.zoom === 'band' ? 65 : 200;
      fig2State.vernierFreq = fMin + u * (fMax - fMin);
      drawFig2();
    }
    fig2Canvas.addEventListener('pointerdown', (e) => { scrubbing2 = true; fig2Canvas.setPointerCapture(e.pointerId); mv2(e.clientX); });
    fig2Canvas.addEventListener('pointermove', (e) => { if (scrubbing2 || e.pointerType === 'mouse') mv2(e.clientX); });
    fig2Canvas.addEventListener('pointerup', () => { scrubbing2 = false; });
    fig2Canvas.addEventListener('pointercancel', () => { scrubbing2 = false; });
  }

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
  const A0_REF_M = 1e-4;  // Upper Del Giudice boundary (11 decades above 10^-15 m)

  let fig3Mode = 'relative'; // 'relative' (Eq. 8 & 9 explorer) | 'decades' (12-decade log-log)
  let relLenRatio = 1.0;     // a_{0,2} / a_{0,1}
  let relDispRatio = 1.0;    // D_2 / D_1
  let dispLocked = false;
  let currentLogA0 = -4.0;

  function classifyScale(logA) {
    if (logA <= -13.5) return { label: 'Nuclear Scale (ALICE 2025)', color: '#fff0d7' };
    if (logA <= -9.5) return { label: 'Atomic / Sub-Nanometer', color: '#e1bb7b' };
    if (logA <= -7.0) return { label: 'Molecular / Nanoscale', color: '#e1bb7b' };
    if (logA <= -4.0) return { label: 'Del Giudice Interval (10^-7..10^-4 m)', color: '#68b89e' };
    return { label: 'Macroscopic Mesoscale', color: '#b5a894' };
  }

  function drawFig3() {
    // Active ratio & frequencies from Eq. (8):
    // f_2 / f_1 = omega_2 / omega_1 = (D_2 / D_1) * (a_{0,1} / a_{0,2})^2
    const activeD = dispLocked ? 1.0 : relDispRatio;
    let ratio, f2Hz, w2Rad, activeLogA, scaleInfo;

    if (fig3Mode === 'relative') {
      ratio = activeD * Math.pow(1 / relLenRatio, 2);
      f2Hz = F1_REF_HZ * ratio;
      w2Rad = 2 * Math.PI * f2Hz;
      activeLogA = Math.log10(A0_REF_M * relLenRatio);
      scaleInfo = {
        label: dispLocked ? 'Eq. (9) Constant Dispersion (D2 = D1)' : 'Eq. (8) Full Scaling (D2/D1 = ' + activeD.toFixed(2) + 'x)',
        color: Math.abs(relLenRatio - 1) < 0.02 && Math.abs(activeD - 1) < 0.02 ? '#68b89e' : '#e1bb7b'
      };
    } else {
      const a0 = Math.pow(10, currentLogA0);
      ratio = activeD * Math.pow(A0_REF_M / a0, 2);
      f2Hz = F1_REF_HZ * ratio;
      w2Rad = 2 * Math.PI * f2Hz;
      activeLogA = currentLogA0;
      scaleInfo = classifyScale(currentLogA0);
    }

    // Left Pane: either Relative Inverse-Square Curve OR 12-Decade Log-Log Curve
    if (fig3Canvas) {
      const { ctx, w, h } = setupHiDPICanvas(fig3Canvas);
      ctx.clearRect(0, 0, w, h);
      const compact = w < 440;
      const padL = compact ? 50 : 56;
      const padR = 16;
      const padT = 26;
      const padB = 36;
      const pw = w - padL - padR;
      const ph = h - padT - padB;

      if (fig3Mode === 'relative') {
        // Plot f_2 / f_1 vs relative length a_{0,2}/a_{0,1} in [0.4, 3.0] (linear x, log y for clean 4x..0.1x visibility)
        const minX = 0.4, maxX = 3.0;
        const minLY = -1.2, maxLY = 1.2; // 0.06x to 16x
        const xOf = (r) => padL + ((r - minX) / (maxX - minX)) * pw;
        const yOf = (val) => padT + ph * (1 - (Math.log10(Math.max(1e-3, val)) - minLY) / (maxLY - minLY));

        ctx.strokeStyle = 'rgba(225, 187, 123, 0.09)';
        ctx.lineWidth = 1;
        [0.5, 1.0, 1.5, 2.0, 2.5, 3.0].forEach((rx) => {
          const x = xOf(rx);
          ctx.beginPath(); ctx.moveTo(x + 0.5, padT); ctx.lineTo(x + 0.5, padT + ph); ctx.stroke();
          ctx.fillStyle = '#887c6b';
          ctx.font = '10px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(rx.toFixed(1) + 'x', x, padT + ph + 14);
        });
        [0.1, 0.25, 1, 4, 10].forEach((ry) => {
          const y = yOf(ry);
          ctx.beginPath(); ctx.moveTo(padL, y + 0.5); ctx.lineTo(w - padR, y + 0.5); ctx.stroke();
          ctx.fillStyle = '#887c6b';
          ctx.font = '10px "IBM Plex Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(ry + 'x', padL - 6, y + 3.5);
        });

        ctx.save();
        ctx.beginPath(); ctx.rect(padL, padT, pw, ph); ctx.clip();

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

        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#68b89e';
        ctx.textAlign = 'right';
        ctx.fillText('Dashed: Eq. (9) D₂ = D₁', w - padR - 6, padT + 14);
        ctx.fillStyle = '#b5a894';
        ctx.textAlign = 'center';
        ctx.fillText('Relative length a₀,₂ / a₀,₁', padL + pw / 2, h - 6);

        ctx.save();
        ctx.translate(12, padT + ph / 2);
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
          ctx.fillStyle = '#887c6b';
          ctx.font = '10px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('10^' + d, x, padT + ph + 14);
        });
        [0, 6, 12, 18, 24].forEach((d) => {
          const y = yL(d);
          ctx.beginPath(); ctx.moveTo(padL, y + 0.5); ctx.lineTo(w - padR, y + 0.5); ctx.stroke();
          ctx.fillStyle = '#887c6b';
          ctx.font = '10px "IBM Plex Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText('10^' + d, padL - 6, y + 3.5);
        });

        const dg1 = xL(-7), dg2 = xL(-4);
        ctx.fillStyle = 'rgba(104, 184, 158, 0.13)';
        ctx.fillRect(dg1, padT, dg2 - dg1, ph);
        ctx.fillStyle = 'rgba(104, 184, 158, 0.88)';
        ctx.font = '9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Del Giudice', (dg1 + dg2) / 2, padT + 13);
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
        ctx.fillText('Nuclear (ALICE)', xL(-15) + 8, yL(logYOf(-15)) + 12);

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
        ctx.font = '10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Characteristic length a_0 (m)', padL + pw / 2, h - 6);

        ctx.save();
        ctx.translate(12, padT + ph / 2);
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

      const frac = ((activeLogA % 1) + 1) % 1;
      for (let i = 0; i < 4; i++) {
        const t = (i + frac) / 4;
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

      // Standing-wave ring whose radial scale visibly expands/contracts with relative length
      const visualScale = fig3Mode === 'relative'
        ? Math.max(0.28, Math.min(0.92, 0.52 * Math.sqrt(relLenRatio)))
        : 0.58;
      const lobes = fig3Mode === 'relative' ? Math.max(3, Math.min(10, Math.round(4 * Math.sqrt(Math.max(0.25, ratio))))) : (currentLogA0 < -11 ? 8 : currentLogA0 < -7 ? 6 : 4);
      const ringR = maxR * visualScale;

      ctx.beginPath();
      ctx.strokeStyle = scaleInfo.color;
      ctx.lineWidth = 2.0;
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        const r = ringR + 5.5 * Math.sin(lobes * a + waveTime * 1.8);
        const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = scaleInfo.color;
      ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#e1bb7b';
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(fig3Mode === 'relative'
        ? 'LENGTH ' + relLenRatio.toFixed(2) + 'x · FREQ ' + ratio.toFixed(2) + 'x'
        : 'APERTURE · 10^' + currentLogA0.toFixed(1) + ' m', cx, 16);

      ctx.fillStyle = scaleInfo.color;
      ctx.fillText(scaleInfo.label, cx, h - 10);
    }

    if (relLenVal) relLenVal.textContent = relLenRatio.toFixed(2) + 'x';
    if (relDispVal) relDispVal.textContent = activeD.toFixed(2) + 'x';
    if (fig3A0Out) fig3A0Out.textContent = fmtSci(Math.pow(10, currentLogA0), 'm');
    if (fig3FOut) fig3FOut.textContent = fmtFreq(f2Hz);
    if (fig3WOut) fig3WOut.textContent = w2Rad >= 0.1 && w2Rad < 1e4 ? w2Rad.toFixed(1) + ' rad/s' : fmtSci(w2Rad, 'rad/s');
    if (fig3RatioOut) fig3RatioOut.textContent = ratio >= 0.01 && ratio < 1e4 ? ratio.toFixed(2) + 'x' : fmtSci(ratio, 'x');
    if (fig3NoteOut) {
      fig3NoteOut.textContent = fig3Mode === 'relative'
        ? '2π cancels in Eq. (8)–(9) ratio'
        : (currentLogA0 + 15).toFixed(1) + ' decades above nuclear';
    }
    if (fig3Readout) {
      fig3Readout.textContent = 'f₂/f₁ = ω₂/ω₁ = ' + (ratio >= 0.01 && ratio < 1e4 ? ratio.toFixed(2) + 'x' : fmtSci(ratio, 'x')) + ' → ' + fmtFreq(f2Hz);
    }
  }

  function setFig3Mode(mode) {
    fig3Mode = mode;
    fig3ModeTabs.forEach((t) => t.setAttribute('aria-selected', t.getAttribute('data-fig3-mode') === mode ? 'true' : 'false'));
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
    let dragging3 = false;
    function scrubFig3(clientX) {
      const r = fig3Canvas.getBoundingClientRect();
      const padL = r.width < 440 ? 50 : 56;
      const u = Math.max(0, Math.min(1, (clientX - r.left - padL) / Math.max(1, r.width - padL - 16)));
      if (fig3Mode === 'relative') {
        relLenRatio = Math.max(0.4, Math.min(3.0, 0.4 + u * 2.6));
        if (relLenSlider) relLenSlider.value = relLenRatio.toFixed(2);
      } else {
        currentLogA0 = Math.max(-15, Math.min(-3, -15.5 + u * 13.0));
        if (a0Slider) a0Slider.value = currentLogA0.toFixed(1);
        fig3PresetBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      }
      drawFig3();
    }
    fig3Canvas.addEventListener('pointerdown', (e) => { dragging3 = true; fig3Canvas.setPointerCapture(e.pointerId); scrubFig3(e.clientX); });
    fig3Canvas.addEventListener('pointermove', (e) => { if (dragging3) scrubFig3(e.clientX); });
    fig3Canvas.addEventListener('pointerup', () => { dragging3 = false; });
    fig3Canvas.addEventListener('pointercancel', () => { dragging3 = false; });
  }

  // Unified gentle observatory animation loop
  function renderAll() {
    drawHeroObservatory();
    renderFig1();
    renderDispersionInstrument();
    drawFig2();
    drawFig3();
  }

  let lastFrame = 0;
  function tick(ts) {
    if (ts - lastFrame > 32) {
      waveTime += 0.032;
      heroT += 0.025;
      if (!dragging3D && fig1Tab === 'S') {
        yaw += 0.0042;
      }
      if (pulseEnergy > 0.002) {
        pulseEnergy *= 0.93;
      } else {
        pulseEnergy = 0;
      }
      drawHeroObservatory();
      renderFig1();
      if (reticleCanvas) drawFig3();
      lastFrame = ts;
    }
    window.requestAnimationFrame(tick);
  }

  window.addEventListener('resize', renderAll, { passive: true });
  function init() {
    setFig1Tab('S');
    setFig3Mode('relative');
    renderAll();
    if (!reducedMotion) window.requestAnimationFrame(tick);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
