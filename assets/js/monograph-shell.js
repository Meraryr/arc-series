/* ==========================================================================
   ARC SERIES SHELL: HUD Progress, Series Drawer, Popovers, BibTeX & KaTeX
   ========================================================================== */

(function () {
  'use strict';

  const hudFill = document.getElementById('hud-fill');
  const hudPct = document.getElementById('hud-pct');
  const hudSection = document.getElementById('hud-section');
  const navBtn = document.getElementById('hud-nav-trigger');
  const drawer = document.getElementById('series-drawer');

  function updateScroll() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
    if (hudFill) hudFill.style.width = pct + '%';
    if (hudPct) hudPct.textContent = pct + '%';

    const sections = document.querySelectorAll('[data-hud-label]');
    let current = null;
    const threshold = window.scrollY + 120;
    sections.forEach((sec) => {
      if (sec.offsetTop <= threshold) {
        current = sec;
      }
    });

    if (current) {
      if (hudSection) hudSection.textContent = current.getAttribute('data-hud-label');
      const id = current.getAttribute('id');
      document.querySelectorAll('.toc-list a').forEach((link) => {
        link.classList.toggle('is-current', link.getAttribute('href') === '#' + id);
      });
    }
  }

  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  if (navBtn && drawer) {
    navBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = drawer.classList.toggle('is-open');
      navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!drawer.contains(e.target) && e.target !== navBtn) {
        drawer.classList.remove('is-open');
        navBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Copy BibTeX buttons
  document.querySelectorAll('[data-bibtex-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-bibtex-target');
      const src = document.getElementById(targetId);
      if (!src) return;
      const text = src.textContent.trim();
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
      } catch (_err) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      btn.textContent = 'BibTeX Copied';
      btn.classList.add('is-copied');
      window.setTimeout(() => {
        btn.textContent = orig;
        btn.classList.remove('is-copied');
      }, 2200);
    });
  });

  // Floating Citation & Symbol Definition Popover
  let activeTrigger = null;
  const popover = document.createElement('div');
  popover.className = 'sci-popover';
  popover.setAttribute('role', 'dialog');
  popover.setAttribute('aria-live', 'polite');
  document.body.appendChild(popover);

  function closePopover() {
    popover.classList.remove('is-open');
    if (activeTrigger) {
      activeTrigger.setAttribute('aria-expanded', 'false');
      activeTrigger = null;
    }
  }

  function openPopover(trigger, kicker, bodyHtml, footerHtml) {
    if (activeTrigger === trigger && popover.classList.contains('is-open')) {
      closePopover();
      return;
    }
    if (activeTrigger) activeTrigger.setAttribute('aria-expanded', 'false');
    activeTrigger = trigger;
    trigger.setAttribute('aria-expanded', 'true');

    popover.innerHTML = `
      <div class="popover-head">
        <span>${kicker}</span>
        <button class="popover-close" type="button" aria-label="Close">ESC</button>
      </div>
      <div>${bodyHtml}</div>
      ${footerHtml ? '<div class="popover-meta">' + footerHtml + '</div>' : ''}
    `;

    popover.classList.add('is-open');
    const closeBtn = popover.querySelector('.popover-close');
    if (closeBtn) closeBtn.addEventListener('click', closePopover);

    // Position cleanly inside viewport on both 390px mobile and 1440px desktop
    const rect = trigger.getBoundingClientRect();
    const popRect = popover.getBoundingClientRect();
    const margin = 12;
    let left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(margin, Math.min(window.innerWidth - popRect.width - margin, left));

    let top = rect.bottom + 10;
    if (top + popRect.height > window.innerHeight - margin) {
      top = Math.max(46, rect.top - popRect.height - 10);
    }

    popover.style.left = Math.round(left) + 'px';
    popover.style.top = Math.round(top) + 'px';
  }

  // Bind inline citation buttons [1]-[10]
  document.querySelectorAll('.cite-ref[data-ref]').forEach((btn) => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const num = btn.getAttribute('data-ref');
      const refEl = document.getElementById('ref-' + num);
      if (!refEl) return;
      const doiLink = refEl.querySelector('a');
      const footer = `
        <a href="#ref-${num}" onclick="this.closest('.sci-popover').classList.remove('is-open')">Jump to References</a>
        ${doiLink ? '<a href="' + doiLink.href + '" target="_blank" rel="noopener">Open DOI &#8599;</a>' : '<span>Archived citation</span>'}
      `;
      openPopover(btn, 'Reference [' + num + ']', refEl.innerHTML, footer);
    });
  });

  // Bind tap-to-define equation/physical symbols
  document.querySelectorAll('.sym-def[data-sym-title]').forEach((btn) => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const title = btn.getAttribute('data-sym-title');
      const desc = btn.getAttribute('data-sym-desc');
      const sec = btn.getAttribute('data-sym-sec') || '';
      openPopover(btn, title, desc, sec ? '<span>' + sec + '</span>' : '');
    });
  });

  document.addEventListener('click', (e) => {
    if (popover.classList.contains('is-open') && !popover.contains(e.target) && e.target !== activeTrigger) {
      closePopover();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePopover();
      if (drawer && navBtn) {
        drawer.classList.remove('is-open');
        navBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });

  window.addEventListener('scroll', () => {
    if (popover.classList.contains('is-open')) closePopover();
  }, { passive: true });

  // Render KaTeX equations
  function initKaTeX() {
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false,
        strict: false
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initKaTeX);
  } else {
    initKaTeX();
  }
})();
