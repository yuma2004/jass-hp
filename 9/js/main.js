/* ==========================================================================
   JASS, inc. — Variant 09 v3 / Swiss Kinetic Editorial (definitive)
   Vanilla JS · zero dependencies (Hero 3D lives in js/hero3d.js, Three.js ES module)
   ========================================================================== */
(() => {
  'use strict';

  window.__jassReady = true;

  const doc = document.documentElement;
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  let reduced = reduceMQ.matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const params = new URLSearchParams(window.location.search);

  /* ------------------------------------------------------------------
     Shared rAF-throttled scroll / resize bus
     ------------------------------------------------------------------ */
  const scrollSubs = [];
  let ticking = false;
  const flush = () => { ticking = false; scrollSubs.forEach((fn) => fn()); };
  const requestFlush = () => { if (!ticking) { ticking = true; requestAnimationFrame(flush); } };
  window.addEventListener('scroll', requestFlush, { passive: true });
  window.addEventListener('resize', requestFlush);

  /* ------------------------------------------------------------------
     Header — polarity + active nav
     ------------------------------------------------------------------ */
  const header = $('.site-header');
  const darkZones = $$('main [data-theme="dark"], .site-footer');
  const navLinks = $$('[data-nav]');
  const navTargets = navLinks.map((a) => document.getElementById(a.dataset.nav));
  let menuOpen = false;

  function updateHeader() {
    if (!header) return;
    if (menuOpen) { header.dataset.theme = 'menu'; return; }
    const probe = 30;
    let dark = false;
    for (const zone of darkZones) {
      const r = zone.getBoundingClientRect();
      if (r.top <= probe && r.bottom >= probe) { dark = true; break; }
    }
    header.dataset.theme = dark ? 'dark' : 'light';
    header.classList.toggle('is-scrolled', window.scrollY > 8);

    const line = window.innerHeight * 0.4;
    let active = -1;
    navTargets.forEach((sec, i) => {
      if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) active = i;
    });
    navLinks.forEach((a, i) => {
      const on = i === active;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  scrollSubs.push(updateHeader);

  /* ------------------------------------------------------------------
     Full-screen vermilion menu takeover
     ------------------------------------------------------------------ */
  function initMenu() {
    const menu = $('#menu');
    const toggle = $('[data-menu-toggle]');
    const label = $('[data-menu-label]');
    if (!menu || !toggle) return;
    const inertTargets = [$('main'), $('.site-footer'), $('.skip-link'), $('.wordmark'), $('.primary-nav'), $('.header-contact'), $('.header-login')].filter(Boolean);
    let lastFocus = null;
    let hideTimer = 0;
    $$('.menu__nav li > a', menu).forEach((a, i) => a.style.setProperty('--i', String(i)));
    const focusables = () => [toggle, ...$$('a[href], button:not([disabled])', menu)];

    function open() {
      if (menuOpen) return;
      menuOpen = true;
      clearTimeout(hideTimer);
      lastFocus = document.activeElement;
      menu.hidden = false;
      void menu.offsetWidth;
      menu.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'メニューを閉じる');
      if (label) label.textContent = 'Close';
      doc.classList.add('menu-open');
      inertTargets.forEach((el) => { el.inert = true; });
      updateHeader();
      window.setTimeout(() => {
        const first = $('.menu__nav a', menu);
        if (first && menuOpen) first.focus({ preventScroll: true });
      }, reduced ? 0 : 320);
    }
    function close(restore = true) {
      if (!menuOpen) return;
      menuOpen = false;
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.removeAttribute('aria-label');
      if (label) label.textContent = 'Menu';
      doc.classList.remove('menu-open');
      inertTargets.forEach((el) => { el.inert = false; });
      hideTimer = window.setTimeout(() => { if (!menuOpen) menu.hidden = true; }, reduced ? 0 : 820);
      updateHeader();
      if (restore && lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
    }
    toggle.addEventListener('click', () => (menuOpen ? close() : open()));
    menu.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) close(false); });
    document.addEventListener('keydown', (e) => {
      if (!menuOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {
        const list = focusables();
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------
     Reveal choreography (line masks + fade-ups)
     ------------------------------------------------------------------ */
  function initReveals() {
    const els = $$('[data-reveal]');
    els.forEach((el) => {
      if (el.dataset.reveal !== 'mask') return;
      $$('.line > span', el).forEach((s, i) => s.style.setProperty('--d', String(i * 95)));
    });
    $$('.mk__rows, .merits, .dilemma').forEach((list) => {
      Array.from(list.children).forEach((li, i) => li.style.setProperty('--d', String((i % 5) * 70)));
    });
    if (reduced || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------
     Manifesto statement — scroll-scrubbed ink
     ------------------------------------------------------------------ */
  function initScrub() {
    const p = $('[data-scrub]');
    if (!p || reduced) return;
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = p.textContent;
    const vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    const chars = [];
    for (const c of p.textContent) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      vis.appendChild(s);
      chars.push(s);
    }
    p.textContent = '';
    p.append(sr, vis);
    let lit = 0;
    scrollSubs.push(() => {
      const r = p.getBoundingClientRect();
      const vh = window.innerHeight;
      const prog = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.35), 0, 1);
      const n = Math.round(prog * chars.length);
      if (n === lit) return;
      if (n > lit) for (let i = lit; i < n; i++) chars[i].classList.add('is-lit');
      else for (let i = n; i < lit; i++) chars[i].classList.remove('is-lit');
      lit = n;
    });
  }

  /* ------------------------------------------------------------------
     Manifesto 1 : 2× bars — JS fallback for browsers without
     CSS scroll-driven animations
     ------------------------------------------------------------------ */
  function initRatioFallback() {
    const sda = !!(window.CSS && CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)'));
    const wrap = $('[data-ratio]');
    if (sda || !wrap) return;
    const bars = $$('[data-ratio-bar]', wrap);
    const figs = $$('.ratio__v', wrap);
    scrollSubs.push(() => {
      if (reduced) { bars.forEach((b) => { b.style.width = ''; }); figs.forEach((f) => { f.style.opacity = ''; }); return; }
      const r = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) return;
      bars.forEach((b, i) => {
        const p = clamp((vh - r.top) / (vh * 0.75) - 0.15 - i * 0.1, 0, 1);
        const e = 1 - Math.pow(1 - p, 3);
        b.style.width = `calc(var(--to) * ${e.toFixed(4)})`;
      });
      const fp = clamp((vh - r.top) / (vh * 0.6) - 0.2, 0, 1);
      figs.forEach((f) => { f.style.opacity = fp.toFixed(3); });
    });
  }

  /* ------------------------------------------------------------------
     Services — flat horizontal stage
     · Pinned (≥1024px, tall enough, motion OK): sticky 100svh stage;
       vertical scroll drives the track sideways with a short dwell.
       Cards are never rotated — depth comes from the photo drifting
       inside its frame, a clip on change, and a vermilion light line that
       runs across the boundary to the next business.
     · Otherwise: native scroll-snap carousel with prev / next.
     ------------------------------------------------------------------ */
  function initGallery() {
    const root = $('[data-hscroll]');
    if (!root) return;
    const stage = $('[data-hs-stage]', root);
    const viewport = $('[data-hs-viewport]', root);
    const track = $('[data-hs-track]', root);
    const panels = $$('.panel', root);
    const n = panels.length;
    if (!viewport || !track || n < 2) return;
    const imgs = panels.map((p) => $('.panel__img', p));
    const frames = panels.map((p) => $('.panel__frame', p));
    const titles = panels.map((p) => ($('.panel__title', p) || {}).textContent || '');
    const tabs = $$('[data-hs-tab]', root);
    const prevBtn = $('[data-hs-prev]', root);
    const nextBtn = $('[data-hs-next]', root);
    const fill = $('[data-hs-fill]', root);
    const countEl = $('[data-hs-current]', root);
    const status = $('[data-hs-status]', root);
    const ray = $('[data-hs-ray]', root);
    const pinMQ = window.matchMedia('(min-width: 1024px) and (min-height: 640px)');

    let pinned = false;
    let step = 1, len = 1;
    let cur = 0, target = 0, raf = 0;
    let active = -1;
    const fmt = (i) => String(i + 1).padStart(2, '0');

    function setActive(i) {
      i = clamp(i, 0, n - 1);
      if (i === active) return;
      active = i;
      tabs.forEach((t, k) => { if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      panels.forEach((p, k) => { if (k === i) p.setAttribute('data-active', ''); else p.removeAttribute('data-active'); });
      if (countEl) countEl.textContent = fmt(i);
      if (prevBtn) prevBtn.setAttribute('aria-disabled', String(i === 0));
      if (nextBtn) nextBtn.setAttribute('aria-disabled', String(i === n - 1));
    }
    const announce = (i) => { if (status) status.textContent = `${i + 1} / ${n}：${titles[i]}`; };
    const setFill = (pos) => { if (fill) fill.style.transform = `scaleX(${((pos + 1) / n).toFixed(4)})`; };

    function placeRay() {
      if (!ray || !stage) return;
      const s = stage.getBoundingClientRect();
      const p = panels[0].getBoundingClientRect();
      ray.style.setProperty('--ray-top', `${(p.top - s.top).toFixed(1)}px`);
    }
    // the light runs left → right across the boundary while the track moves
    function setRay(pos) {
      if (!ray || reduced) return;
      const u = pos - Math.floor(pos);
      const moving = u > 0.002 && u < 0.998;
      ray.style.setProperty('--ray-u', moving ? u.toFixed(4) : '0');
      ray.style.setProperty('--ray-o', moving ? Math.sin(Math.PI * u).toFixed(3) : '0');
      panels.forEach((p, k) => {
        const a = clamp(1 - Math.abs(k - pos), 0, 1);
        p.style.setProperty('--beam', a.toFixed(3));
      });
    }

    /* ---------- pinned mode ---------- */
    function measure() {
      root.style.setProperty('--hs-vw', `${viewport.clientWidth}px`);
      step = panels[1].offsetLeft - panels[0].offsetLeft || 1;
      const travel = step * (n - 1);
      const vh = window.innerHeight;
      root.style.setProperty('--hs-h', `${Math.round(vh + Math.max(vh * 0.6, travel * 0.95))}px`);
      len = Math.max(1, root.offsetHeight - vh);
    }
    const progress = () => clamp(-root.getBoundingClientRect().top / len, 0, 1);
    const dwell = (p) => {
      const fpos = p * (n - 1);
      const i = Math.min(Math.floor(fpos), n - 2);
      const u = clamp((fpos - i - 0.14) / 0.72, 0, 1);
      return i + u * u * (3 - 2 * u);
    };

    function renderPinned() {
      track.style.transform = `translate3d(${(-cur * step).toFixed(2)}px, 0, 0)`;
      for (let k = 0; k < n; k++) {
        const d = k - cur;                         // > 0: waiting on the right
        const c = clamp(d, -1, 1);
        const a = Math.abs(c);
        // photo drifts against the travel, inside a fixed, flat frame
        if (imgs[k]) imgs[k].style.transform = `translate3d(${(-c * 7).toFixed(2)}%, 0, 0) scale(1.14)`;
        // clip on change: the incoming photo opens from its leading edge
        if (frames[k]) {
          const cl = (a * 26).toFixed(2);
          frames[k].style.clipPath = a < 0.001 ? '' : (d > 0 ? `inset(0 0 0 ${cl}%)` : `inset(0 ${cl}% 0 0)`);
        }
      }
      setFill(cur);
      setActive(Math.round(cur));
      setRay(cur);
    }

    function tick() {
      raf = 0;
      const diff = target - cur;
      cur = Math.abs(diff) < 0.0008 ? target : cur + diff * 0.16;
      renderPinned();
      if (cur !== target) raf = requestAnimationFrame(tick);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    scrollSubs.push(() => {
      if (!pinned) return;
      viewport.scrollLeft = 0;
      target = dwell(progress());
      kick();
    });

    /* ---------- carousel mode ---------- */
    const panelLeft = (i) => panels[i].offsetLeft - panels[0].offsetLeft;
    let cTick = false;
    viewport.addEventListener('scroll', () => {
      if (pinned || cTick) return;
      cTick = true;
      requestAnimationFrame(() => {
        cTick = false;
        const x = viewport.scrollLeft;
        const s = (panelLeft(1) - panelLeft(0)) || 1;
        const maxX = viewport.scrollWidth - viewport.clientWidth;
        let best = clamp(Math.round(x / s), 0, n - 1);
        if (x >= maxX - 2) best = n - 1;
        setActive(best);
        setFill(best);
        setRay(clamp(x / s, 0, n - 1));
      });
    }, { passive: true });

    /* ---------- navigation ---------- */
    function goTo(i, opts = {}) {
      i = clamp(i, 0, n - 1);
      if (pinned) {
        const top = root.getBoundingClientRect().top + window.scrollY + (i / (n - 1)) * len;
        if (opts.instant) {
          window.scrollTo({ top, behavior: 'instant' });
          target = cur = i;
          renderPinned();
        } else {
          window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
        }
      } else {
        viewport.scrollTo({ left: panelLeft(i), behavior: (reduced || opts.instant) ? 'instant' : 'smooth' });
        setActive(i);
        setFill(i);
      }
      if (opts.announce) announce(i);
    }
    tabs.forEach((t, k) => t.addEventListener('click', () => goTo(k, { announce: true })));
    if (prevBtn) prevBtn.addEventListener('click', () => { if (active > 0) goTo(active - 1, { announce: true }); });
    if (nextBtn) nextBtn.addEventListener('click', () => { if (active < n - 1) goTo(active + 1, { announce: true }); });
    root.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const keys = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity };
      if (!(e.key in keys)) return;
      if (e.target.closest('input, textarea, select')) return;
      e.preventDefault();
      const d = keys[e.key];
      const next = clamp(Number.isFinite(d) ? active + d : (d > 0 ? n - 1 : 0), 0, n - 1);
      goTo(next, { announce: true });
      const onTab = e.target.closest('[data-hs-tab]');
      if (onTab && tabs[next]) tabs[next].focus({ preventScroll: true });
    });
    panels.forEach((p, k) => {
      p.addEventListener('focusin', () => {
        if (pinned) {
          viewport.scrollLeft = 0;
          if (Math.round(cur) !== k || cur !== target) goTo(k, { instant: true });
        }
      });
    });

    /* ---------- mode switching ---------- */
    function clearInline() {
      track.style.transform = '';
      imgs.forEach((im) => { if (im) im.style.transform = ''; });
      frames.forEach((f) => { if (f) f.style.clipPath = ''; });
    }
    function unpin() {
      pinned = false;
      root.classList.remove('is-pinned');
      root.style.removeProperty('--hs-h');
      clearInline();
    }
    function apply() {
      const keep = Math.max(0, active);
      if (pinMQ.matches && !reduced) {
        root.classList.add('is-pinned');
        pinned = true;
        measure();
        // pin only when every panel's copy fits its stage without clipping
        const clipped = panels.some((p) => {
          const body = $('.panel__body', p);
          return body && body.scrollHeight > body.clientHeight + 2;
        }) || track.offsetHeight > viewport.clientHeight + 2;
        if (!clipped) {
          target = cur = dwell(progress());
          renderPinned();
          placeRay();
          return;
        }
        unpin();
      } else if (pinned) {
        unpin();
      }
      active = -1;
      setActive(keep);
      setFill(keep);
      viewport.scrollLeft = panelLeft(keep);
      placeRay();
      setRay(keep);
    }
    root.__gallery = { get pinned() { return pinned; }, get cur() { return cur; }, goTo };
    let rT = 0;
    window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(apply, 140); });
    pinMQ.addEventListener('change', apply);
    reduceMQ.addEventListener('change', apply);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => apply());
    window.addEventListener('load', () => apply(), { once: true });
    setActive(0);
    setFill(0);
    apply();
  }

  /* ------------------------------------------------------------------
     Performance model — conversion-gate drag funnel (Canvas 2D)
     表示 → クリック → Web申込 → 来店 → 本契約. Fine particles flow through
     the funnel; the vermilion gate sits on the chosen conversion point.
     Only particles that pass the gate turn into a ¥ signal and land —
     everything before it flows through or drops off at zero cost.
     ------------------------------------------------------------------ */
  const GATES = { web: 2, visit: 3, contract: 4 };
  const GATE_KEYS = ['web', 'visit', 'contract'];

  function initFunnel(onGate) {
    const sim = $('[data-sim]');
    const wrap = sim && $('[data-funnel-wrap]', sim);
    const cv = wrap && $('[data-funnel]', wrap);
    const stat = (window.__funnel = { ok: false, frames: 0, gate: 'web', paid: 0 });
    if (!cv || !cv.getContext) return { set() {} };
    const ctx = cv.getContext('2d');
    if (!ctx) return { set() {} };

    const INK = '20,20,22';
    const SIG = '#fd6262';
    const SIG_INK = '#c93434';
    let W = 1, H = 1, DPR = 1, padL = 16, padR = 16;
    let gateIdx = GATES[(sim.dataset.gate || 'web')] || 2;
    let gateX = 0, gateTarget = 0, dragging = false;
    let parts = [];
    let raf = 0, inView = false, last = 0, spawnAcc = 0;
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const DROP = [0, 0.42, 0.46, 0.4, 0.38];   // drop-off probability before reaching each stage (concept only)

    const colW = () => (W - padL - padR) / 5;
    const stageX = (i) => padL + (i + 0.5) * colW();
    const cy = () => H * 0.47;
    const band = (x) => {
      const u = clamp((x - padL) / (W - padL - padR), 0, 1);
      return lerp(H * 0.34, H * 0.07, Math.pow(u, 0.8));
    };
    const landY = () => H - 18;

    function layout() {
      const r = cv.getBoundingClientRect();
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      padL = 0; padR = 0;
      gateTarget = stageX(gateIdx);
      if (!gateX || reduced) gateX = gateTarget;
    }

    function spawn(x) {
      let drop = 5;
      for (let s = 1; s < 5; s++) { if (rnd() < DROP[s]) { drop = s; break; } }
      parts.push({
        x: x == null ? -4 : x,
        lane: (rnd() * 2 - 1) * (0.25 + 0.75 * Math.sqrt(rnd())),
        sp: 0.55 + rnd() * 0.6,
        drop,
        st: 0,          // 0 flow · 1 drop-off · 2 paid (¥)
        y: 0, vy: 0, a: 1, age: 0,
      });
    }

    function step(dt) {
      const sp = W / 640;
      const dropX = (s) => stageX(s) - colW() * 0.5;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.st === 0) {
          p.x += p.sp * sp * dt * 60;
          p.y = cy() + p.lane * band(p.x);
          if (p.drop < 5 && p.x >= dropX(p.drop) && p.x < gateX) { p.st = 1; p.vy = 0.2 + rnd() * 0.4; }
          else if (p.x >= gateX) { p.st = 2; p.vy = -0.8 - rnd() * 0.6; stat.paid++; }
        } else if (p.st === 1) {
          p.x += p.sp * sp * dt * 30;
          p.vy += 0.06 * dt * 60;
          p.y += p.vy * dt * 60;
          p.a -= 0.025 * dt * 60;
        } else {
          p.x += (0.6 + p.sp * 0.4) * sp * dt * 60;
          p.vy += 0.11 * dt * 60;
          p.y += p.vy * dt * 60;
          if (p.y >= landY()) { p.y = landY(); p.vy = 0; p.age += dt; }
          if (p.age > 0.9) p.a -= 0.03 * dt * 60;
        }
        if (p.a <= 0 || p.x > W + 12) parts.splice(i, 1);
      }
    }

    function drawStatic() {
      // stage guides + funnel walls
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${INK},0.1)`;
      ctx.beginPath();
      for (let s = 1; s < 5; s++) { const x = padL + s * colW(); ctx.moveTo(x, 10); ctx.lineTo(x, H - 30); }
      ctx.stroke();
      ctx.strokeStyle = `rgba(${INK},0.28)`;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 6) { const y = cy() - band(x) - 6; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
      ctx.beginPath();
      for (let x = 0; x <= W; x += 6) { const y = cy() + band(x) + 6; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
      // landing line for paid signals
      ctx.strokeStyle = `rgba(${INK},0.5)`;
      ctx.beginPath();
      ctx.moveTo(gateX, landY() + 7);
      ctx.lineTo(W, landY() + 7);
      ctx.stroke();
      // zero-cost zone before the gate
      ctx.fillStyle = `rgba(${INK},0.035)`;
      ctx.fillRect(0, 0, gateX, H);
    }

    function drawGate() {
      const top = cy() - band(gateX) - 22;
      const bot = cy() + band(gateX) + 22;
      ctx.fillStyle = SIG;
      ctx.fillRect(gateX - 3, top, 6, bot - top);
      ctx.strokeStyle = `rgb(${INK})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(gateX - 3.5, top - 0.5, 7, bot - top + 1);
      // handle
      ctx.fillStyle = `rgb(${INK})`;
      ctx.fillRect(gateX - 9, top - 12, 18, 12);
      ctx.fillStyle = SIG;
      ctx.fillRect(gateX - 5, top - 8, 10, 4);
      // label (≥12px)
      ctx.font = '600 12px Inter, "Noto Sans JP", sans-serif';
      ctx.textBaseline = 'bottom';
      const label = '成果地点';
      const tw = ctx.measureText(label).width;
      let lx = gateX - tw / 2;
      lx = clamp(lx, 4, W - tw - 4);
      ctx.fillStyle = `rgb(${INK})`;
      ctx.fillText(label, lx, top - 16);
    }

    function drawParts() {
      for (const p of parts) {
        if (p.st === 2) {
          ctx.globalAlpha = clamp(p.a, 0, 1);
          ctx.fillStyle = SIG_INK;
          ctx.font = '700 13px Inter, "Noto Sans JP", sans-serif';
          ctx.textBaseline = 'middle';
          ctx.textAlign = 'center';
          ctx.fillText('¥', p.x, p.y);
        } else {
          ctx.globalAlpha = clamp(p.a, 0, 1) * (p.st === 1 ? 0.35 : 0.62);
          ctx.fillStyle = `rgb(${INK})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      drawStatic();
      drawParts();
      drawGate();
      stat.frames++;
    }

    // reduced motion: a clear static diagram, redrawn on change
    function drawReduced() {
      seed = 11;
      parts = [];
      for (let i = 0; i < 260; i++) {
        spawn(rnd() * W);
        const p = parts[parts.length - 1];
        p.y = cy() + p.lane * band(p.x);
        const dropX = p.drop < 5 ? stageX(p.drop) - colW() * 0.5 : Infinity;
        if (p.x >= dropX && p.x < gateX) { parts.pop(); continue; }
        if (p.x >= gateX) {
          if (p.drop < 5 && dropX < gateX) { parts.pop(); continue; }
          p.st = 2; p.y = landY() - (rnd() < 0.5 ? 0 : 16);
        }
      }
      draw();
    }

    const run = () => !reduced && inView && !document.hidden;
    function frame(now) {
      raf = 0;
      if (!run()) { last = 0; return; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!dragging) gateX = lerp(gateX, gateTarget, 1 - Math.pow(0.001, dt));
      spawnAcc += dt * (W / 640) * 70;
      while (spawnAcc > 1) { spawn(); spawnAcc -= 1; }
      if (parts.length > 520) parts.splice(0, parts.length - 520);
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (reduced) { drawReduced(); return; } if (!raf && run()) raf = requestAnimationFrame(frame); };

    function prewarm() {
      // fill the funnel so the first visible frame is already alive
      for (let i = 0; i < 360; i++) { spawnAcc += (1 / 60) * (W / 640) * 70; while (spawnAcc > 1) { spawn(); spawnAcc -= 1; } step(1 / 60); }
    }

    /* --- interaction: drag the gate, or click a stage --- */
    const nearestGate = (x) => {
      let best = 2, bd = Infinity;
      for (let s = 2; s <= 4; s++) { const d = Math.abs(stageX(s) - x); if (d < bd) { bd = d; best = s; } }
      return best;
    };
    const localX = (e) => e.clientX - cv.getBoundingClientRect().left;
    let downX = 0, moved = false;
    cv.addEventListener('pointerdown', (e) => {
      const x = localX(e);
      downX = x; moved = false;
      if (Math.abs(x - gateX) < 28) {
        dragging = true;
        wrap.classList.add('is-dragging');
        try { cv.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
      }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const x = localX(e);
      if (Math.abs(x - downX) > 3) moved = true;
      gateX = clamp(x, stageX(2) - colW() * 0.35, stageX(4) + colW() * 0.35);
      if (reduced) drawReduced();
    });
    const release = (e) => {
      const x = localX(e);
      if (dragging) {
        dragging = false;
        wrap.classList.remove('is-dragging');
        onGate(GATE_KEYS[nearestGate(gateX) - 2], true);
        return;
      }
      if (Math.abs(x - downX) < 6) onGate(GATE_KEYS[nearestGate(x) - 2], true);
    };
    cv.addEventListener('pointerup', release);
    cv.addEventListener('pointercancel', () => { dragging = false; wrap.classList.remove('is-dragging'); });

    let rT = 0;
    const relayout = () => { layout(); if (reduced) drawReduced(); };
    if ('ResizeObserver' in window) new ResizeObserver(() => { clearTimeout(rT); rT = setTimeout(relayout, 60); }).observe(cv);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { inView = en[0].isIntersecting; kick(); }, { rootMargin: '120px 0px' }).observe(cv);
    } else { inView = true; }
    document.addEventListener('visibilitychange', kick);
    reduceMQ.addEventListener('change', () => { layout(); kick(); });

    layout();
    if (reduced) drawReduced(); else { prewarm(); draw(); }
    stat.ok = true;
    kick();

    return {
      set(key) {
        gateIdx = GATES[key] || 2;
        stat.gate = key;
        gateTarget = stageX(gateIdx);
        if (reduced) { gateX = gateTarget; drawReduced(); }
      },
    };
  }

  /* ------------------------------------------------------------------
     Performance model — gate selector (radios ↔ funnel ↔ lanes)
     ------------------------------------------------------------------ */
  function initSim() {
    const sim = $('[data-sim]');
    if (!sim) return;
    const out = $('[data-sim-readout]', sim);
    const radios = $$('input[name="gate"]', sim);
    const COPY = {
      web: { label: 'Web申込', text: 'Webでの申し込み完了を成果として計上。費用は申し込み1件ごとの後払いです。' },
      visit: { label: '来店', text: '店舗への来店を成果として計上。来店1件ごとの後払いで、実店舗への送客に連動します。' },
      contract: { label: '本契約', text: '本契約の成立を成果として計上。費用は契約1件ごとの後払いです。' },
    };
    let funnel = { set() {} };
    const render = (gate) => {
      const c = COPY[gate];
      if (!c) return;
      sim.dataset.gate = gate;
      sim.style.setProperty('--pos', `${GATES[gate] * 20}%`);
      funnel.set(gate);
      if (out) {
        out.textContent = '';
        const b = document.createElement('b');
        b.textContent = `成果地点：${c.label}`;
        out.append(b, document.createTextNode(` — ${c.text}`));
      }
    };
    const choose = (gate, fromCanvas) => {
      const r = radios.find((x) => x.value === gate);
      if (r && !r.checked) { r.checked = true; }
      render(gate);
      if (fromCanvas && r && document.activeElement && document.activeElement.closest('[data-funnel-wrap]')) r.focus({ preventScroll: true });
    };
    funnel = initFunnel(choose);
    if (out) {
      out.setAttribute('aria-live', 'off');
      const checked = radios.find((x) => x.checked);
      render(checked ? checked.value : 'web');
      requestAnimationFrame(() => out.setAttribute('aria-live', 'polite'));
    }
    radios.forEach((input) => input.addEventListener('change', () => { if (input.checked) render(input.value); }));
  }

  /* ------------------------------------------------------------------
     Hero — conversion-point console (Web申込 / 来店 / 本契約)
     Owns the selection: sets hero[data-gate] (drives the HTML poster),
     updates the readout, and tells hero3d.js via a "jass:herogate" event.
     3D plate clicks come back through the same radio inputs.
     ------------------------------------------------------------------ */
  function initHeroConsole() {
    const hero = $('.hero');
    const con = hero && $('[data-hero-console]', hero);
    if (!con) return;
    const radios = $$('input[name="hero-gate"]', con);
    const out = $('[data-hero-readout]', con);
    const COPY = {
      web: { label: 'Web申込（STEP 02）', text: 'LPからの申込完了ごとに後払い。STEP 01 の掲載・閲覧・クリックは広告費 ¥0（通過のみ）。' },
      visit: { label: '来店（STEP 03）', text: '予約後の来店確認ごとに後払い。STEP 01〜02 の掲載・申込までは広告費 ¥0（通過のみ）。' },
      contract: { label: '本契約（STEP 04）', text: '本契約の成立ごとに後払い。STEP 01〜03 の掲載・申込・来店までは広告費 ¥0（通過のみ）。' },
    };
    const render = (gate) => {
      const c = COPY[gate];
      if (!c) return;
      hero.dataset.gate = gate;
      if (out) {
        out.textContent = '';
        const b = document.createElement('b');
        b.textContent = `成果地点：${c.label}`;
        out.append(b, document.createTextNode(c.text));
      }
      hero.dispatchEvent(new CustomEvent('jass:herogate', { detail: { gate } }));
    };
    radios.forEach((r) => r.addEventListener('change', () => { if (r.checked) render(r.value); }));
    const checked = radios.find((r) => r.checked);
    if (out) out.setAttribute('aria-live', 'off');
    render(checked ? checked.value : 'web');
    if (out) requestAnimationFrame(() => out.setAttribute('aria-live', 'polite'));
  }

  /* ------------------------------------------------------------------
     Market — 55 / 100 cells
     ------------------------------------------------------------------ */
  function initCells() {
    const grid = $('[data-cells]');
    if (!grid) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 100; i++) {
      const s = document.createElement('span');
      if (i < 55) { s.className = 'is-on'; s.style.setProperty('--k', String(i)); }
      frag.appendChild(s);
    }
    grid.appendChild(frag);
  }

  /* ------------------------------------------------------------------
     Contact — honest mailto draft + copy builder (never claims "sent")
     ------------------------------------------------------------------ */
  function initContact() {
    const form = $('[data-contact-form]');
    if (!form) return;
    const status = $('[data-form-status]', form);
    const previewText = $('[data-preview-text]', form);
    const copyBtn = $('[data-action="copy"]', form);
    const TO = 'contact@jass-inc.com';
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const read = () => {
      const fd = new FormData(form);
      const v = (k) => String(fd.get(k) || '').trim();
      return {
        topic: v('topic'), about: v('about'), company: v('company'), name: v('name'),
        email: v('email'), tel: v('tel'), message: v('message'), consent: fd.get('consent') !== null,
      };
    };
    const subjectOf = (d) => {
      const head = d.topic ? d.topic.replace(/（.*?）/g, '') : 'ご相談';
      const who = [d.company, d.name ? `${d.name} 様` : ''].filter(Boolean).join(' ');
      return `【お問い合わせ】${head}${who ? ` / ${who}` : ''}`;
    };
    const bodyOf = (d) => [
      '株式会社JASS 御中', '',
      `■ ご相談種別：${d.topic || '（未選択）'}`,
      `■ 関連する事業：${d.about || '指定なし'}`,
      `■ 会社名・媒体名：${d.company || '—'}`,
      `■ お名前：${d.name || '（未入力）'}`,
      `■ メールアドレス：${d.email || '（未入力）'}`,
      `■ 電話番号：${d.tel || '—'}`, '',
      '■ ご相談内容：', d.message || '（未入力）', '',
      '――', 'プライバシーポリシーに同意のうえ送信します。',
    ].join('\n');
    const fullText = (d) => `宛先：${TO}\n件名：${subjectOf(d)}\n\n${bodyOf(d)}`;
    const updatePreview = () => { if (previewText) previewText.textContent = fullText(read()); };

    const setError = (name, msg) => {
      const holder = $(`[data-error-for="${name}"]`, form);
      if (holder) holder.textContent = msg || '';
      if (name === 'topic') {
        const fs = $('.form__group--radio', form);
        if (fs) { if (msg) fs.setAttribute('aria-invalid', 'true'); else fs.removeAttribute('aria-invalid'); }
        return;
      }
      const field = form.elements[name];
      if (field && field.setAttribute) {
        if (msg) field.setAttribute('aria-invalid', 'true');
        else field.removeAttribute('aria-invalid');
      }
    };
    const validate = () => {
      const d = read();
      const errs = [];
      if (!d.topic) errs.push(['topic', 'ご相談種別を選択してください。']);
      if (!d.name) errs.push(['name', 'お名前を入力してください。']);
      if (!d.email) errs.push(['email', 'メールアドレスを入力してください。']);
      else if (!EMAIL_RE.test(d.email)) errs.push(['email', 'メールアドレスの形式をご確認ください（例：name@example.com）。']);
      if (!d.message) errs.push(['message', 'ご相談内容を入力してください。']);
      if (!d.consent) errs.push(['consent', 'プライバシーポリシーへの同意が必要です。']);
      ['topic', 'name', 'email', 'message', 'consent'].forEach((k) => setError(k, ''));
      errs.forEach(([k, m]) => setError(k, m));
      if (!errs.length) return null;
      const firstName = errs[0][0];
      return firstName === 'topic' ? $('input[name="topic"]', form) : form.elements[firstName];
    };
    const setStatus = (state, html) => {
      if (!status) return;
      status.dataset.state = state;
      status.innerHTML = html;
    };

    form.addEventListener('input', (e) => {
      const k = e.target && e.target.name;
      if (k) {
        const holder = $(`[data-error-for="${k}"]`, form);
        if (holder && holder.textContent) setError(k, '');
      }
      updatePreview();
    });
    form.addEventListener('change', updatePreview);

    /* Delivery mode
       · data-endpoint="" (default, static preview): no backend exists, so the
         primary button opens a mailer draft — never a fake "sent" message.
       · data-endpoint="https://…": real in-site submission via fetch POST.
         "送信が完了しました" is shown only after an HTTP 2xx response. */
    const endpoint = String(form.dataset.endpoint || '').trim();
    const submitBtn = $('[data-action="submit"]', form);
    const submitLabel = $('[data-submit-label]', form);
    const submitIcon = $('[data-submit-icon]', form);
    const how = $('[data-form-how]', form);
    if (endpoint) {
      if (submitLabel) submitLabel.textContent = 'この内容で送信する';
      if (submitIcon) submitIcon.textContent = '→';
      if (submitBtn) submitBtn.dataset.cursor = 'SEND';
      if (how) how.textContent = '送信ボタンを押すと、入力内容が株式会社JASSへ送信されます。送信完了の表示が出るまで、画面を閉じずにお待ちください。うまく送信できない場合は、文面のコピーやお電話もご利用いただけます。';
    }

    const openMailer = (d) => {
      const url = `mailto:${TO}?subject=${encodeURIComponent(subjectOf(d))}&body=${encodeURIComponent(bodyOf(d))}`;
      const tooLong = url.length > 1900;
      window.location.href = url;
      setStatus('info',
        '<strong>メールソフトでの下書き作成を開始しました。この時点では、まだ送信されていません。</strong><br>' +
        'メールソフトの画面で内容をご確認のうえ、送信してください。' +
        (tooLong ? '<br>※ ご相談内容が長いため、一部のメールソフトでは本文が途中で切れる場合があります。「問い合わせ内容をコピー」もご利用ください。' : ''));
    };

    let sending = false;
    const postToEndpoint = async (d) => {
      sending = true;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.setAttribute('aria-busy', 'true'); }
      setStatus('info', '<strong>送信しています…</strong> 画面を閉じずにお待ちください。');
      const ctrl = 'AbortController' in window ? new AbortController() : null;
      const timer = ctrl ? window.setTimeout(() => ctrl.abort(), 15000) : 0;
      let ok = false;
      let code = 0;
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            topic: d.topic, about: d.about, company: d.company, name: d.name,
            email: d.email, tel: d.tel, message: d.message, consent: d.consent,
            subject: subjectOf(d), page: window.location.href,
          }),
          signal: ctrl ? ctrl.signal : undefined,
        });
        code = res.status;
        ok = res.status >= 200 && res.status < 300;
      } catch (_) {
        ok = false;
      } finally {
        window.clearTimeout(timer);
        sending = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.removeAttribute('aria-busy'); }
      }
      if (ok) {
        setStatus('success',
          '<strong>送信が完了しました。お問い合わせありがとうございます。</strong><br>' +
          '内容を確認のうえ、担当者よりご連絡いたします。');
        form.reset();
        updatePreview();
      } else {
        setStatus('error',
          `<strong>送信できませんでした${code ? `（エラー ${code}）` : ''}。</strong>内容はまだ届いていません。<br>` +
          'お手数ですが、もう一度お試しいただくか、「問い合わせ内容をコピー」して contact@jass-inc.com 宛にお送りいただくか、お電話（050-1721-5801）でご連絡ください。');
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (sending) return;
      const invalid = validate();
      if (invalid) {
        setStatus('error', '入力内容をご確認ください。未入力または形式に誤りのある項目があります。');
        invalid.focus();
        return;
      }
      const d = read();
      if (endpoint) postToEndpoint(d);
      else openMailer(d);
    });

    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      ta.remove();
      return ok;
    };
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const invalid = validate();
        if (invalid) {
          setStatus('error', '入力内容をご確認ください。未入力または形式に誤りのある項目があります。');
          invalid.focus();
          return;
        }
        let ok = false;
        try { ok = await copyText(fullText(read())); } catch (_) { ok = false; }
        if (ok) {
          setStatus('info', '<strong>問い合わせ文面をクリップボードにコピーしました。</strong><br>メールに貼り付け、contact@jass-inc.com 宛に送信してください（まだ送信はされていません）。');
        } else {
          const details = $('.form__preview', form);
          if (details) details.open = true;
          setStatus('error', 'コピーできませんでした。お手数ですが、下記のプレビュー文面を選択してコピーしてください。');
          if (previewText) previewText.focus();
        }
      });
    }

    // Prefill from service / model / hero links
    $$('[data-topic]').forEach((link) => {
      link.addEventListener('click', () => {
        const radio = $(`input[name="topic"][data-topic-key="${link.dataset.topic}"]`, form);
        if (radio) { radio.checked = true; setError('topic', ''); }
        const sel = form.elements.about;
        if (sel && link.dataset.about) sel.value = link.dataset.about;
        updatePreview();
      });
    });
    updatePreview();
  }

  /* ------------------------------------------------------------------
     Custom cursor indicator (fine pointer only)
     ------------------------------------------------------------------ */
  function initCursor() {
    if (!fineMQ.matches || reduced) return;
    const el = $('.cursor');
    if (!el) return;
    const label = $('.cursor__label', el);
    doc.classList.add('has-cursor');
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0, current = null;
    const loop = () => {
      x = lerp(x, tx, 0.24);
      y = lerp(y, ty, 0.24);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = (Math.abs(x - tx) > 0.1 || Math.abs(y - ty) > 0.1) ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!el.classList.contains('is-ready')) { x = tx; y = ty; el.classList.add('is-ready'); }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    const INTERACTIVE = '[data-cursor], a[href], button, label, summary, select';
    const set = (t) => {
      current = t;
      if (t && t.dataset && t.dataset.cursor) {
        label.textContent = t.dataset.cursor;
        el.classList.add('is-label');
        el.classList.remove('is-hover');
      } else if (t) {
        el.classList.remove('is-label');
        el.classList.add('is-hover');
      } else {
        el.classList.remove('is-label', 'is-hover');
      }
    };
    document.addEventListener('pointerover', (e) => {
      const t = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      if (t !== current) set(t);
    });
    document.documentElement.addEventListener('pointerleave', () => el.classList.remove('is-ready'));
    window.addEventListener('pointerdown', () => el.classList.add('is-down'));
    window.addEventListener('pointerup', () => el.classList.remove('is-down'));
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function boot() {
    initCells();
    initMenu();
    initHeroConsole();

    initScrub();
    initRatioFallback();
    initGallery();
    initSim();
    initContact();
    initCursor();
    initReveals();
    updateHeader();
    flush();
  }
  reduceMQ.addEventListener('change', (e) => { reduced = e.matches; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
