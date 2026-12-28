/* ==========================================================================
   SERIES HUB VISUALS: Ambient Coordinate Wavefield & Cross-Paper Map
   ========================================================================== */

(function () {
  'use strict';

  // 1. Subtle technical eigenmode background canvas in hero
  const bgCanvas = document.getElementById('hub-hero-canvas');
  if (bgCanvas && bgCanvas.getContext) {
    const ctx = bgCanvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;
    let t = 0;

    function resize() {
      const rect = bgCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      bgCanvas.width = Math.max(1, Math.round(rect.width * dpr));
      bgCanvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(rect.width, rect.height);
    }

    function draw(w, h) {
      ctx.clearRect(0, 0, w, h);

      // Subtle architectural coordinate grid
      ctx.strokeStyle = 'rgba(225, 187, 123, 0.09)';
      ctx.lineWidth = 1;
      const stepX = w < 600 ? 48 : 72;
      const stepY = 48;
      for (let x = stepX; x < w; x += stepX) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
      }
      for (let y = stepY; y < h; y += stepY) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
      }

      // Three harmonic eigenmode envelopes (n = 1, 2, 3)
      const modes = [
        { n: 1, amp: h * 0.14, color: 'rgba(225, 187, 123, 0.42)', speed: 0.35 },
        { n: 2, amp: h * 0.08, color: 'rgba(104, 184, 158, 0.30)', speed: -0.25 },
        { n: 3, amp: h * 0.05, color: 'rgba(255, 240, 215, 0.22)', speed: 0.18 }
      ];
      const baseY = h * 0.58;

      modes.forEach((m) => {
        ctx.beginPath();
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 1.25;
        for (let x = 0; x <= w; x += 4) {
          const u = x / Math.max(1, w);
          const env = Math.sin(Math.PI * u);
          const y = baseY - env * m.amp * Math.sin(Math.PI * m.n * u * 2.2 + t * m.speed);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    }

    function tick() {
      t += 0.012;
      const rect = bgCanvas.getBoundingClientRect();
      draw(rect.width, rect.height);
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();
    if (!reduced) {
      rafId = window.requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !reduced && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    });
  }

  // 2. Interactive Cross-Paper Architecture Inspector
  const details = {
    'paper-i': {
      title: 'Paper I: A Spectral Operator for Cross-Scale Regime Classification',
      role: 'Mathematical Foundation · Operator Definition (A = G &#8728; S &#8728; R)',
      regime: 'THRESHOLD / Dominant 40&ndash;50 Hz band (Prop. 5: 25&ndash;50 Hz) · ~41 Hz attractor',
      tagClass: 'tag-threshold',
      feeds: 'Supplies the composite spectral operator A = G &#8728; S &#8728; R, self-adjoint eigendecomposition guarantees, stop-band regime criteria (FREE, BOUND, THRESHOLD), and the Proposition 7 inverse-square scaling law (f* = D / a<sub>0</sub><sup>2</sup>) used throughout Papers II, III, and IV.',
      boundary: 'Computational and theoretical. Internal construction of R, classification algorithm G, and water objective J(f; D, L, T) are proprietary and undisclosed per Section 8.',
      doi: 'https://zenodo.org/records/19079394',
      doiText: '10.5281/zenodo.19079394',
      pageHref: './arc-operator/',
      pageLabel: 'Open Interactive Monograph'
    },
    'paper-ii': {
      title: 'Paper II: Tripartite Constraint Architecture',
      role: 'Constraint Geometry · Compact Admissible Regime (&Gamma; = C<sub>s</sub> &cap; C<sub>f</sub> &cap; C<sub>a</sub>)',
      regime: 'ANALYTICAL + COMPUTED · Dim. reduction 18 &rarr; 16 (k = 2) · Bandwidth 42.1 &rarr; 5.2 Hz',
      tagClass: 'tag-derived',
      feeds: 'Proves that structural (C<sub>s</sub>), spectral (C<sub>f</sub>), and scaling (C<sub>a</sub>) constraints intersect in a closed, convex, bounded regime &Gamma; with reduced dimensionality, monotonic spectral narrowing under structural tightening, and attractor convergence. Defines pathological escape across boundary &part;&Gamma;.',
      boundary: 'Analytical derivations and R<sup>20</sup> computational evaluations (n = 5,000 samples; 50 trajectories). Experimental bioelectric verification across spatial scales is required.',
      doi: 'https://zenodo.org/records/19631245',
      doiText: '10.5281/zenodo.19631245',
      pageHref: null,
      pageLabel: 'Interactive Monograph in Preparation'
    },
    'paper-iii': {
      title: 'Paper III: Mitochondrial Spectral Encoding',
      role: 'Subcellular Instantiation · Regime Restoration Mechanism',
      regime: 'FREE across molecular (0.924), subcellular (0.881), tissue (0.918) · ~42 Hz five-way convergence',
      tagClass: 'tag-free',
      feeds: 'Applies Paper I Proposition 7 to mitochondrial membrane-domain length scales (a<sub>0</sub> &sim; 10<sup>&minus;6</sup> m) and instantiates the regime-restoration mechanism anticipated in Paper II. Connects mtDNA periodicity (NC_012920.1), five-compartment kinetic coherence (42.8 &plusmn; 4.47 Hz), and dominant eigenmode loading (87.4% structural energy).',
      boundary: 'Computational and analytical. Application of ARC to symbolic mtDNA sequences is noted as an extrapolation requiring independent confirmation.',
      doi: 'https://zenodo.org/records/19663793',
      doiText: '10.5281/zenodo.19663793',
      pageHref: null,
      pageLabel: 'Interactive Monograph in Preparation'
    },
    'paper-iv': {
      title: 'Paper IV: Cross-Scale Regime Architecture in Microbiome-Associated Genetic Variants',
      role: 'Empirical Application · Phenome-Wide Host-Microbiome Dataset (PNAS 2022)',
      regime: 'FUSED THRESHOLD (conf 0.630, stability 0.9996) · 3 Bound subsystems + 1 Free propagator',
      tagClass: 'tag-threshold',
      feeds: 'Applies ARC to 15 encoded relational findings from published UK Biobank MAV data across four biological scales. Separates three Bound regulatory patterns from a sole Free propagator (<em>Lachnospiraceae</em>, conf 0.813), yielding fused Threshold criticality with 35 cross-scale bridges and one organism-to-tissue geometry phase transition.',
      boundary: 'Computational analysis of published findings packets; does not constitute independent physical measurement of MAV-microbiome dynamics. Motivates Paper IV-B.',
      doi: 'https://zenodo.org/records/20128668',
      doiText: '10.5281/zenodo.20128668',
      pageHref: null,
      pageLabel: 'Interactive Monograph in Preparation'
    },
    'paper-ivb': {
      title: 'Paper IV-B: Cross-Scale Transition Dynamics',
      role: 'Prospective Dynamic Interpretation · State-Dependent Accessibility Model',
      regime: 'FORMAL SYNTHESIS · Z<sub>s</sub>(t) &rarr; Admissibility &Theta;<sub>s</sub> &rarr; Accessible Set A<sub>s+1</sub>(t; &Delta;t)',
      tagClass: 'tag-derived',
      feeds: 'Translates Paper IV static Threshold architecture into a testable dynamic research program. Compares source-reported experiments across neural plasticity, connexin coupling, planarian regeneration, bacterial tracking, cardiac partial recovery, and a nonliving boundary comparison to separate admissibility, accessibility, realization, and falsification criteria.',
      boundary: 'Comparative analytical framework and prospective test program; does not experimentally validate MAV dynamics or assert a shared molecular mechanism across systems.',
      doi: 'https://zenodo.org/records/23021634',
      doiText: '10.5281/zenodo.23021634',
      pageHref: null,
      pageLabel: 'Interactive Monograph in Preparation'
    }
  };

  const panel = document.getElementById('arch-detail-panel');
  const buttons = document.querySelectorAll('.arch-node');

  function renderArch(key) {
    const d = details[key];
    if (!d || !panel) return;
    buttons.forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-arch') === key ? 'true' : 'false');
    });

    const ctaHtml = d.pageHref
      ? `<a class="util-pill is-primary" href="${d.pageHref}">${d.pageLabel} &rarr;</a>`
      : `<span class="tag tag-published">${d.pageLabel}</span>`;

    panel.innerHTML = `
      <div class="plate-kicker">
        <span>${d.role}</span>
        <span class="tag ${d.tagClass}">${d.regime}</span>
      </div>
      <h3 style="margin:0 0 10px;font-family:var(--font-serif);font-size:20px;color:var(--ivory);">${d.title}</h3>
      <p style="margin:0 0 10px;font-family:var(--font-sans);font-size:14px;color:var(--ink);">${d.feeds}</p>
      <p style="margin:0 0 14px;font-family:var(--font-sans);font-size:13px;color:var(--ink-muted);"><strong style="color:var(--gold);font-family:var(--font-mono);font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Epistemic Boundary:</strong> ${d.boundary}</p>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
        ${ctaHtml}
        <a class="doi-badge" href="${d.doi}" target="_blank" rel="noopener">Zenodo DOI: ${d.doiText} &#8599;</a>
      </div>
    `;
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => renderArch(btn.getAttribute('data-arch')));
  });

  if (buttons.length > 0) {
    renderArch('paper-i');
  }
})();
