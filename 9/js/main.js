/* ==========================================================================
   JASS, inc. — Variant 09 v2 / Spatial Swiss Kinetic
   Vanilla JS · no dependencies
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
     Header — polarity, progress glyph, active nav
     ------------------------------------------------------------------ */
  const header = $('.site-header');
  const darkZones = $$('main [data-theme="dark"], .site-footer');
  const progressValue = $('[data-progress]');
  const progressFill = $('[data-progress-fill]');
  const navLinks = $$('[data-nav]');
  const navTargets = navLinks.map((a) => document.getElementById(a.dataset.nav));
  let menuOpen = false;

  function updateHeader() {
    if (!header) return;
    const max = doc.scrollHeight - window.innerHeight;
    const p = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    if (progressValue) progressValue.textContent = String(Math.round(p * 100)).padStart(3, '0');
    if (progressFill) progressFill.style.transform = `scaleX(${p.toFixed(4)})`;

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

    const inertTargets = [$('main'), $('.site-footer'), $('.skip-link'), $('.wordmark'), $('.primary-nav'), $('.header-contact')].filter(Boolean);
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
      // force reflow so the clip-path transition runs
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

    menu.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (link) close(false);
    });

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
     Hero — atmosphere plate fade-in on decode
     ------------------------------------------------------------------ */
  function initHeroMedia() {
    const hero = $('.hero');
    const img = hero && $('.hero__bg', hero);
    if (!img) return;
    const ready = () => hero.classList.add('is-media-ready');
    if (img.complete && img.naturalWidth > 0) ready();
    else img.addEventListener('load', ready, { once: true });
  }

  /* ------------------------------------------------------------------
     Hero — 3D depth stage
     · Canvas: true perspective projection (world x,y,z → screen) of an
       architectural wireframe hall + a twisting vermilion ribbon that
       travels from deep space toward the viewer through the conversion
       gates (Web申込 → 来店 → 本契約) to ≈ 2× RETURN.
     · CSS stage: restrained camera tilt (fine pointer only, ±2.5deg),
       scroll dolly along Z, counter-parallax on the front copy.
     ------------------------------------------------------------------ */
  function initHero3D() {
    const hero = $('.hero');
    const canvas = hero && $('.hero__canvas', hero);
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const depth = $('[data-hero-depth]', hero);
    const fronts = $$('[data-hero-front]', hero);

    const LIGHT = '250,250,252';
    const SIG = [253, 98, 98];
    // `m`: label anchor on narrow screens, where the gates sit close together
    const GATES = [
      { t: 0.46, label: 'Web申込', m: 'below' },
      { t: 0.65, label: '来店', m: 'above' },
      { t: 0.82, label: '本契約', m: 'right' },
    ];
    const FLOOR = 2.6;      // world y of the floor plane (y grows downward)
    const CEIL = -4.4;
    const HALL = 8.5;       // half width of the hall
    const FAR = 72;
    const PIVOT = 22;       // the camera orbits around this depth
    const NEAR = 0.5;

    let W = 1, H = 1, DPR = 1, f = 1, cx = 0, cy = 0, mobile = false;
    let rib = [], branches = [];
    let scrollP = 0, inView = true, raf = 0, fontReady = false;
    const start = performance.now();
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    const cam = { yaw: 0, pitch: 0, z: 0, cy: 0, sy: 0, cp: 0, sp: 0 };
    let lastDepth = '', lastFront = '';

    const tiltOK = () => fineMQ.matches && !reduced;

    function layout() {
      W = Math.max(1, canvas.offsetWidth);
      H = Math.max(1, canvas.offsetHeight);
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      mobile = W < 768;
      f = mobile ? W * 0.98 : Math.min(W * 0.62, H * 1.2);
      cx = W * (mobile ? 0.5 : 0.52);
      cy = H * 0.4;

      const sx = mobile ? 0.5 : 1;   // narrow screens: compress the scene laterally
      const P = (x, y, z) => [x * sx, y, z];
      rib = mobile
        ? [[-1.2, -1.6, 40], [-4.5, 3.2, 18], [4.2, 0.8, 8.5], [2.2, -1.4, 5.6]]   // closer → wider spread
        : [P(-6.5, -1.6, 62), P(-2.0, -3.8, 34), P(7.6, 1.3, 16), P(5.0, -1.05, 8.2)];
      const ends = [
        P(-9.5, 1.9, 9), P(-6.5, -3.6, 12), P(-2.2, 2.3, 7.4), P(2.4, -4.0, 10), P(9.2, 2.1, 11.5),
      ];
      branches = ends.map((e, i) => {
        const s = rib[0];
        const m1 = [s[0] + (e[0] - s[0]) * 0.3 + (i % 2 ? 1.2 : -1.2) * sx, s[1] + (e[1] - s[1]) * 0.15, s[2] + (e[2] - s[2]) * 0.38];
        const m2 = [s[0] + (e[0] - s[0]) * 0.78, s[1] + (e[1] - s[1]) * 0.85, s[2] + (e[2] - s[2]) * 0.74];
        return [s, m1, m2, e];
      });
    }

    const bez = (P, t) => {
      const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      return [
        a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0],
        a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1],
        a * P[0][2] + b * P[1][2] + c * P[2][2] + d * P[3][2],
      ];
    };

    // world → camera space (orbit around PIVOT, then dolly)
    function toCam(p) {
      const x = p[0], y = p[1], z = p[2] - PIVOT;
      const x1 = x * cam.cy + z * cam.sy;
      const z1 = -x * cam.sy + z * cam.cy;
      const y1 = y * cam.cp - z1 * cam.sp;
      const z2 = y * cam.sp + z1 * cam.cp;
      return [x1, y1, z2 + PIVOT - cam.z];
    }
    const proj = (c) => [cx + (c[0] * f) / c[2], cy + (c[1] * f) / c[2], f / c[2]];
    const project = (p) => { const c = toCam(p); return c[2] > NEAR ? proj(c) : null; };

    // near-plane clipped 3D segment
    function seg(a, b) {
      let A = toCam(a), B = toCam(b);
      if (A[2] <= NEAR && B[2] <= NEAR) return false;
      if (A[2] <= NEAR || B[2] <= NEAR) {
        const t = (NEAR - A[2]) / (B[2] - A[2]);
        const C = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, NEAR];
        if (A[2] <= NEAR) A = C; else B = C;
      }
      const p = proj(A), q = proj(B);
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(q[0], q[1]);
      return true;
    }
    const fade = (z) => clamp(1.15 - (z - cam.z) / FAR, 0, 1);

    function drawHall(ease) {
      ctx.lineWidth = 1;
      // floor — longitudinal lines, split into depth bands so they fade into the distance
      const bands = [2, 8, 16, 26, 38, 52, FAR];
      for (let b = 0; b < bands.length - 1; b++) {
        const z0 = bands[b], z1 = bands[b + 1];
        const a = 0.085 * fade((z0 + z1) / 2) * ease;
        if (a < 0.004) continue;
        ctx.strokeStyle = `rgba(${LIGHT},${a.toFixed(3)})`;
        ctx.beginPath();
        for (let x = -HALL; x <= HALL + 0.01; x += HALL / 5) {
          seg([x, FLOOR, z0], [x, FLOOR, z1]);
        }
        // ceiling edges of the hall
        seg([-HALL, CEIL, z0], [-HALL, CEIL, z1]);
        seg([HALL, CEIL, z0], [HALL, CEIL, z1]);
        ctx.stroke();
      }
      // floor — transverse lines
      for (let z = 4; z <= FAR - 4; z += 4) {
        const a = 0.075 * fade(z) * ease;
        if (a < 0.004) continue;
        ctx.strokeStyle = `rgba(${LIGHT},${a.toFixed(3)})`;
        ctx.beginPath();
        seg([-HALL, FLOOR, z], [HALL, FLOOR, z]);
        ctx.stroke();
      }
      // portal frames — the architecture the ribbon flows through
      for (let z = 12; z <= FAR - 6; z += 10) {
        const a = 0.12 * fade(z) * ease;
        if (a < 0.004) continue;
        ctx.strokeStyle = `rgba(${LIGHT},${a.toFixed(3)})`;
        ctx.beginPath();
        seg([-HALL, CEIL, z], [HALL, CEIL, z]);
        seg([-HALL, CEIL, z], [-HALL, FLOOR, z]);
        seg([HALL, CEIL, z], [HALL, FLOOR, z]);
        ctx.stroke();
      }
      // floor nodes
      for (let z = 8; z <= FAR - 8; z += 8) {
        const a = 0.32 * fade(z) * ease;
        if (a < 0.01) continue;
        ctx.fillStyle = `rgba(${LIGHT},${a.toFixed(3)})`;
        for (let x = -HALL; x <= HALL + 0.01; x += HALL / 5) {
          const p = project([x, FLOOR, z]);
          if (!p) continue;
          const r = clamp(p[2] * 0.03, 0.8, 2.2);
          ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
        }
      }
    }

    function drawBranches(t, drawn) {
      ctx.lineWidth = 1;
      branches.forEach((B, i) => {
        const steps = 48;
        const upto = Math.round(steps * clamp(drawn * 1.3 - i * 0.05, 0, 1));
        if (upto < 1) return;
        ctx.strokeStyle = `rgba(${LIGHT},0.16)`;
        ctx.beginPath();
        let prev = bez(B, 0);
        for (let s = 1; s <= upto; s++) {
          const cur = bez(B, s / steps);
          seg(prev, cur);
          prev = cur;
        }
        ctx.stroke();
        if (!reduced && drawn >= 1) {
          const p = project(bez(B, (t * 0.06 + i * 0.21) % 1));
          if (p) {
            const r = clamp(p[2] * 0.035, 1, 2.4);
            ctx.fillStyle = `rgba(${LIGHT},0.7)`;
            ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
          }
        }
      });
    }

    function drawRibbon(t, drawn) {
      const N = 96;
      const upto = Math.round(N * clamp(drawn, 0, 1));
      const W0 = 0.2;
      let prevL = null, prevR = null;
      for (let s = 0; s <= upto; s++) {
        const u = s / N;
        const c = bez(rib, u);
        const tw = 0.5 + u * 2.6;                      // twist along the path
        const ox = Math.sin(tw) * W0, oy = Math.cos(tw) * W0;
        const L = project([c[0] - ox, c[1] - oy, c[2]]);
        const R = project([c[0] + ox, c[1] + oy, c[2]]);
        if (L && R && prevL && prevR) {
          const shade = 0.5 + 0.5 * Math.abs(Math.cos(tw));   // matte: lit face vs edge-on
          const k = 0.42 + 0.58 * shade;
          ctx.fillStyle = `rgb(${Math.round(SIG[0] * k)},${Math.round(SIG[1] * k)},${Math.round(SIG[2] * k)})`;
          ctx.beginPath();
          ctx.moveTo(prevL[0], prevL[1]);
          ctx.lineTo(prevR[0], prevR[1]);
          ctx.lineTo(R[0], R[1]);
          ctx.lineTo(L[0], L[1]);
          ctx.closePath();
          ctx.fill();
        }
        prevL = L; prevR = R;
      }

      // light points travelling toward the viewer
      if (!reduced && drawn >= 1) {
        for (let k = 0; k < 3; k++) {
          const u = (t * 0.075 + k / 3) % 1;
          const p = project(bez(rib, u));
          if (!p) continue;
          const r = clamp(p[2] * 0.05, 1.4, 4.5);
          ctx.fillStyle = `rgba(${LIGHT},0.95)`;
          ctx.fillRect(p[0] - r, p[1] - r, r * 2, r * 2);
        }
      }
      if (drawn < 1) return;

      // conversion gates — small 3D portals around the ribbon
      const font = (px, w) => `${w} ${px}px Inter, "Noto Sans JP", sans-serif`;
      GATES.forEach((g) => {
        const c = bez(rib, g.t);
        const s = 0.62;
        const z0 = c[2], z1 = c[2] + 0.5;
        const sq = (z) => [[c[0] - s, c[1] - s, z], [c[0] + s, c[1] - s, z], [c[0] + s, c[1] + s, z], [c[0] - s, c[1] + s, z]];
        const F = sq(z0), Bk = sq(z1);
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${SIG.join(',')},0.5)`;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) { seg(Bk[i], Bk[(i + 1) % 4]); seg(F[i], Bk[i]); }
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(${SIG.join(',')},1)`;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) seg(F[i], F[(i + 1) % 4]);
        ctx.stroke();
        const tr = project(F[1]);
        if (tr && fontReady) {
          ctx.font = font(mobile ? 10 : 11, 500);
          ctx.fillStyle = `rgba(${LIGHT},0.78)`;
          const ctr = project(c);
          if (mobile && ctr) {
            const half = Math.abs(tr[1] - ctr[1]);
            if (g.m === 'below') { ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(g.label, ctr[0], ctr[1] + half + 6); }
            else if (g.m === 'above') { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(g.label, ctr[0], ctr[1] - half - 6); }
            else { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(g.label, tr[0] + 6, ctr[1]); }
          } else {
            ctx.textAlign = 'left';
            ctx.textBaseline = 'bottom';
            ctx.fillText(g.label, tr[0] + 6, tr[1] - 2);
          }
          ctx.textAlign = 'left';
        }
      });

      const e = project(rib[3]);
      if (e) {
        const r = clamp(e[2] * 0.06, 4, 9);
        ctx.fillStyle = `rgb(${SIG.join(',')})`;
        ctx.fillRect(e[0] - r, e[1] - r, r * 2, r * 2);
        if (fontReady) {
          ctx.font = font(mobile ? 11 : 12, 600);
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          ctx.fillText('≈ 2× RETURN', e[0] + r, e[1] - r - (mobile ? 16 : 24));
          ctx.textAlign = 'left';
        }
      }
    }

    function draw(now) {
      const t = (now - start) / 1000;
      const k = reduced ? 1 : 0.075;
      ptr.x = lerp(ptr.x, ptr.tx, k);
      ptr.y = lerp(ptr.y, ptr.ty, k);

      cam.yaw = ptr.x * 0.055;              // ≈ ±3.2deg
      cam.pitch = -ptr.y * 0.035;           // ≈ ±2deg
      cam.z = reduced ? 0 : scrollP * 9;    // scroll dolly into the hall
      cam.cy = Math.cos(cam.yaw); cam.sy = Math.sin(cam.yaw);
      cam.cp = Math.cos(cam.pitch); cam.sp = Math.sin(cam.pitch);

      const intro = reduced ? 1 : clamp(t / 2.6, 0, 1);
      const ease = 1 - Math.pow(1 - intro, 3);

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = clamp(1 - scrollP * 0.85, 0, 1);
      drawHall(ease);
      drawBranches(t, ease);
      drawRibbon(t, clamp(ease * 1.25 - 0.1, 0, 1));
      ctx.restore();

      // CSS stage: camera tilt + Z dolly (back), counter-parallax (front)
      if (depth) {
        const d = reduced ? '' :
          `translate3d(0, ${(scrollP * H * 0.12).toFixed(1)}px, ${(scrollP * 170).toFixed(1)}px) ` +
          `rotateX(${(-ptr.y * 2).toFixed(3)}deg) rotateY(${(ptr.x * 2.5).toFixed(3)}deg)`;
        if (d !== lastDepth) { depth.style.transform = d; lastDepth = d; }
      }
      const fr = reduced ? '' : `translate3d(${(-ptr.x * 7).toFixed(2)}px, ${(-ptr.y * 4).toFixed(2)}px, 0)`;
      if (fr !== lastFront) { fronts.forEach((el) => { el.style.transform = fr; }); lastFront = fr; }
    }

    const shouldRun = () => !reduced && inView && !document.hidden;
    function frame(now) {
      raf = 0;
      draw(now);
      if (shouldRun()) raf = requestAnimationFrame(frame);
    }
    const kick = () => {
      if (reduced) { draw(performance.now()); return; }
      if (!raf && shouldRun()) raf = requestAnimationFrame(frame);
    };

    layout();
    kick();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { fontReady = true; layout(); if (reduced) draw(performance.now()); else kick(); });
    } else {
      fontReady = true;
    }

    const relayout = () => { layout(); if (reduced) draw(performance.now()); };
    if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(canvas);
    else window.addEventListener('resize', relayout);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        kick();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', kick);

    hero.addEventListener('pointermove', (e) => {
      if (!tiltOK() || e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      ptr.tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ptr.ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      kick();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; });

    scrollSubs.push(() => {
      const s = clamp(window.scrollY / Math.max(1, H), 0, 1);
      if (s !== scrollP) { scrollP = s; if (reduced) return; kick(); }
    });

    reduceMQ.addEventListener('change', () => {
      ptr.tx = ptr.ty = ptr.x = ptr.y = 0;
      lastDepth = lastFront = null;
      kick();
    });
  }

  /* ------------------------------------------------------------------
     Reveal choreography (line masks + fade-ups)
     ------------------------------------------------------------------ */
  function initReveals() {
    const els = $$('[data-reveal]');
    const extra = $$('.sim');

    els.forEach((el) => {
      if (el.dataset.reveal !== 'mask') return;
      const base = el.closest('.hero') ? 260 : 0;
      $$('.line > span', el).forEach((s, i) => s.style.setProperty('--d', String(base + i * 95)));
    });
    $$('.index-rows, .merits').forEach((list) => {
      Array.from(list.children).forEach((li, i) => li.style.setProperty('--d', String((i % 5) * 70)));
    });

    const all = els.concat(extra);
    if (reduced || !('IntersectionObserver' in window)) {
      all.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    all.forEach((el) => io.observe(el));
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
    const walk = (node, target) => {
      node.childNodes.forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE) {
          for (const c of n.textContent) {
            const s = document.createElement('span');
            s.className = 'ch';
            s.textContent = c;
            target.appendChild(s);
            chars.push(s);
          }
        } else if (n.nodeType === Node.ELEMENT_NODE) {
          const clone = n.cloneNode(false);
          target.appendChild(clone);
          walk(n, clone);
        }
      });
    };
    walk(p, vis);
    p.textContent = '';
    p.append(sr, vis);

    let lit = 0;
    scrollSubs.push(() => {
      const r = p.getBoundingClientRect();
      const vh = window.innerHeight;
      const prog = clamp((vh * 0.9 - r.top) / (r.height + vh * 0.4), 0, 1);
      const n = Math.round(prog * chars.length);
      if (n === lit) return;
      if (n > lit) for (let i = lit; i < n; i++) chars[i].classList.add('is-lit');
      else for (let i = n; i < lit; i++) chars[i].classList.remove('is-lit');
      lit = n;
    });
  }

  /* ------------------------------------------------------------------
     Services — horizontal stage
     · Pinned (≥1024px, min-height 600px, motion OK): sticky 100svh stage;
       vertical scroll drives the track sideways with a short dwell on
       each panel; panels tilt (rotateY), scale and recede in Z by their
       distance from centre; the photo counter-drifts inside its frame.
     · Otherwise: native scroll-snap carousel with prev / next.
     Quick-jump tabs, ← / → / Home / End and Tab-focus all navigate.
     ------------------------------------------------------------------ */
  let cursorRefresh = null;

  function initGallery() {
    const root = $('[data-hscroll]');
    if (!root) return;
    const viewport = $('[data-hs-viewport]', root);
    const track = $('[data-hs-track]', root);
    const panels = $$('.panel', root);
    const n = panels.length;
    if (!viewport || !track || n < 2) return;
    const imgs = panels.map((p) => $('.panel__img', p));
    const titles = panels.map((p) => ($('.panel__title', p) || {}).textContent || '');
    const tabs = $$('[data-hs-tab]', root);
    const prevBtn = $('[data-hs-prev]', root);
    const nextBtn = $('[data-hs-next]', root);
    const fill = $('[data-hs-fill]', root);
    const countEl = $('[data-hs-current]', root);
    const status = $('[data-hs-status]', root);
    const pinMQ = window.matchMedia('(min-width: 1024px) and (min-height: 600px)');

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
      if (countEl) countEl.textContent = fmt(i);
      if (prevBtn) prevBtn.setAttribute('aria-disabled', String(i === 0));
      if (nextBtn) nextBtn.setAttribute('aria-disabled', String(i === n - 1));
    }
    const announce = (i) => { if (status) status.textContent = `${i + 1} / ${n}：${titles[i]}`; };
    const setFill = (pos) => { if (fill) fill.style.transform = `scaleX(${((pos + 1) / n).toFixed(4)})`; };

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
    // dwell: each panel holds briefly at centre before the next slide begins
    const dwell = (p) => {
      const fpos = p * (n - 1);
      const i = Math.min(Math.floor(fpos), n - 2);
      const u = clamp((fpos - i - 0.14) / 0.72, 0, 1);
      return i + u * u * (3 - 2 * u);
    };

    function renderPinned() {
      track.style.transform = `translate3d(${(-cur * step).toFixed(2)}px, 0, 0)`;
      for (let k = 0; k < n; k++) {
        const d = k - cur;                       // > 0: waiting on the right
        const c = clamp(d, -1.3, 1.3);
        const a = Math.abs(c);
        const p = panels[k];
        if (a < 0.0005) {
          p.style.transform = '';
          p.style.opacity = '';
        } else {
          p.style.transform = `translate3d(0, 0, ${(-a * 190).toFixed(1)}px) rotateY(${(c * 17).toFixed(2)}deg) scale(${(1 - a * 0.05).toFixed(4)})`;
          p.style.opacity = (1 - clamp(a - 0.45, 0, 1) * 0.5).toFixed(3);
        }
        if (imgs[k]) imgs[k].style.transform = `translate3d(${(-c * 4.5).toFixed(2)}%, 0, 0) scale(1.1)`;
      }
      setFill(cur);
      setActive(Math.round(cur));
    }

    function tick() {
      raf = 0;
      const diff = target - cur;
      cur = Math.abs(diff) < 0.0008 ? target : cur + diff * 0.17;
      renderPinned();
      if (cur !== target) raf = requestAnimationFrame(tick);
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    function onScroll() {
      if (!pinned) return;
      viewport.scrollLeft = 0;                    // focus can never scroll the clipped stage
      target = dwell(progress());
      kick();
    }
    scrollSubs.push(onScroll);

    /* ---------- carousel mode ---------- */
    const panelLeft = (i) => panels[i].offsetLeft - panels[0].offsetLeft;
    let cTick = false;
    viewport.addEventListener('scroll', () => {
      if (pinned || cTick) return;
      cTick = true;
      requestAnimationFrame(() => {
        cTick = false;
        const x = viewport.scrollLeft;
        let best = 0, bd = Infinity;
        for (let i = 0; i < n; i++) {
          const dd = Math.abs(panelLeft(i) - x);
          if (dd < bd) { bd = dd; best = i; }
        }
        const maxX = viewport.scrollWidth - viewport.clientWidth;
        if (x >= maxX - 2) best = n - 1;          // last panel can't reach the snap start
        setActive(best);
        setFill(best);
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

    // Tab key into an off-stage panel brings that panel to the centre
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
      panels.forEach((p) => { p.style.transform = ''; p.style.opacity = ''; });
      imgs.forEach((im) => { if (im) im.style.transform = ''; });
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
        // only pin when the tallest panel fits its stage without clipping
        const clipped = track.offsetHeight > viewport.clientHeight + 2 || panels.some((p) => {
          const inner = p.firstElementChild;
          return inner && inner.scrollHeight > inner.clientHeight + 2;
        });
        if (clipped) {
          unpin();
        } else {
          target = cur = dwell(progress());
          renderPinned();
          return;
        }
      } else if (pinned) {
        unpin();
      }
      active = -1;
      setActive(keep);
      setFill(keep);
      viewport.scrollLeft = panelLeft(keep);
    }

    let rT = 0;
    const reapply = () => { clearTimeout(rT); rT = setTimeout(apply, 140); };
    window.addEventListener('resize', reapply);
    pinMQ.addEventListener('change', apply);
    reduceMQ.addEventListener('change', apply);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => apply());
    setActive(0);
    setFill(0);
    apply();
  }

  /* ------------------------------------------------------------------
     Performance model — 3D gate corridor: restrained hover tilt
     ------------------------------------------------------------------ */
  function initGate3D() {
    const sim = $('[data-sim]');
    const box = $('[data-gate3d]');
    const scene = $('[data-gate3d-scene]');
    if (!sim || !box || !scene || !fineMQ.matches) return;
    const reset = () => {
      scene.style.setProperty('--tilt-x', '0deg');
      scene.style.setProperty('--tilt-y', '0deg');
    };
    sim.addEventListener('pointermove', (e) => {
      if (reduced || e.pointerType !== 'mouse') return;
      const r = box.getBoundingClientRect();
      const nx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      const ny = clamp((e.clientY - (r.top + r.height / 2)) / 320, -1, 1);
      scene.style.setProperty('--tilt-x', `${(nx * 7).toFixed(2)}deg`);
      scene.style.setProperty('--tilt-y', `${(-ny * 4).toFixed(2)}deg`);
    }, { passive: true });
    sim.addEventListener('pointerleave', reset);
    reduceMQ.addEventListener('change', reset);
  }

  /* ------------------------------------------------------------------
     Scroll-linked depth — JS fallback for browsers without CSS
     scroll-driven animations (Manifesto layers + Market ribbon)
     ------------------------------------------------------------------ */
  function initDepthFallback() {
    const sda = !!(window.CSS && CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)'));
    if (sda) return;
    const wrap = $('[data-depth-scene]');
    const ghost = $('[data-depth-back]');
    const front = $('[data-depth-front]');
    const ribbon = $('[data-ribbon]');
    const la = $('[data-ribbon-line="a"]');
    const lb = $('[data-ribbon-line="b"]');
    const prog = (el) => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -vh * 0.25 || r.top > vh * 1.25) return null;   // far off-screen: skip work
      return clamp((vh - r.top) / (vh + r.height), 0, 1);
    };
    const clear = () => [ghost, front, la, lb].forEach((el) => { if (el) el.style.transform = ''; });
    scrollSubs.push(() => {
      if (reduced) { clear(); return; }
      if (wrap && ghost && front) {
        const p = prog(wrap);
        if (p !== null) {
          const sh = window.innerWidth >= 768 ? 72 : 36;
          ghost.style.transform = `translate3d(${lerp(8, -8, p).toFixed(2)}%, ${lerp(-14, 14, p).toFixed(2)}%, 0)`;
          front.style.transform = `translate3d(0, ${lerp(sh, -sh, p).toFixed(1)}px, 0)`;
        }
      }
      if (ribbon && la && lb) {
        const p = prog(ribbon);
        if (p !== null) {
          la.style.transform = `translate3d(${lerp(0, -22, p).toFixed(3)}%, 0, 0)`;
          lb.style.transform = `translate3d(${lerp(-22, 0, p).toFixed(3)}%, 0, 0)`;
        }
      }
    });
  }

  /* ------------------------------------------------------------------
     Performance model — conversion gate selector
     ------------------------------------------------------------------ */
  function initSim() {
    const sim = $('[data-sim]');
    if (!sim) return;
    const out = $('[data-sim-readout]', sim);
    const COPY = {
      web: {
        label: 'Web申込',
        text: 'Webでの申し込み完了を成果として計上します。費用が発生するのは、申し込み1件ごとの後払いのみです。',
      },
      visit: {
        label: '来店',
        text: '店舗への来店を成果として計上します。来店1件ごとの後払いで、実店舗への送客に連動して費用が発生します。',
      },
      contract: {
        label: '本契約',
        text: '本契約の成立を成果として計上します。契約1件ごとの後払いで、売上に直結した成果にのみ費用が発生します。',
      },
    };
    const SUFFIX = '成果地点は取り組みながら変更でき、広告費の約2倍の売上リターンを目指して調整します。';

    const render = (gate) => {
      const c = COPY[gate];
      if (!c) return;
      sim.dataset.gate = gate;
      if (out) {
        out.textContent = '';
        const b = document.createElement('b');
        b.textContent = `成果地点：${c.label}`;
        out.append(b, document.createTextNode(` — ${c.text}${SUFFIX}`));
      }
    };

    // initial content without announcing
    if (out) {
      out.setAttribute('aria-live', 'off');
      const checked = $('input[name="gate"]:checked', sim);
      render(checked ? checked.value : 'web');
      requestAnimationFrame(() => out.setAttribute('aria-live', 'polite'));
    }

    $$('input[name="gate"]', sim).forEach((input) => {
      input.addEventListener('change', () => { if (input.checked) render(input.value); });
    });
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
      if (i < 55) {
        s.className = 'is-on';
        s.style.setProperty('--k', String(i));
      }
      frag.appendChild(s);
    }
    grid.appendChild(frag);
  }

  /* ------------------------------------------------------------------
     Contact — honest mailto draft + copy builder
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
        topic: v('topic'),
        about: v('about'),
        company: v('company'),
        name: v('name'),
        email: v('email'),
        tel: v('tel'),
        message: v('message'),
        consent: fd.get('consent') !== null,
      };
    };

    const subjectOf = (d) => {
      const head = d.topic ? d.topic.replace(/（.*?）/g, '') : 'ご相談';
      const who = [d.company, d.name ? `${d.name} 様` : ''].filter(Boolean).join(' ');
      return `【お問い合わせ】${head}${who ? ` / ${who}` : ''}`;
    };

    const bodyOf = (d) => [
      '株式会社JASS 御中',
      '',
      `■ ご相談種別：${d.topic || '（未選択）'}`,
      `■ 関連する事業：${d.about || '指定なし'}`,
      `■ 会社名・媒体名：${d.company || '—'}`,
      `■ お名前：${d.name || '（未入力）'}`,
      `■ メールアドレス：${d.email || '（未入力）'}`,
      `■ 電話番号：${d.tel || '—'}`,
      '',
      '■ ご相談内容：',
      d.message || '（未入力）',
      '',
      '――',
      'プライバシーポリシーに同意のうえ送信します。',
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

      ['topic', 'name', 'email', 'message', 'consent'].forEach((n) => setError(n, ''));
      errs.forEach(([n, m]) => setError(n, m));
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
      const n = e.target && e.target.name;
      if (n) {
        const holder = $(`[data-error-for="${n}"]`, form);
        if (holder && holder.textContent) setError(n, '');
      }
      updatePreview();
    });
    form.addEventListener('change', updatePreview);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const invalid = validate();
      if (invalid) {
        setStatus('error', '入力内容をご確認ください。未入力または形式に誤りのある項目があります。');
        invalid.focus();
        return;
      }
      const d = read();
      const url = `mailto:${TO}?subject=${encodeURIComponent(subjectOf(d))}&body=${encodeURIComponent(bodyOf(d))}`;
      const tooLong = url.length > 1900;
      window.location.href = url;
      setStatus('info',
        '<strong>メールソフトでの下書き作成を開始しました。この時点では、まだ送信されていません。</strong><br>' +
        'メールソフトの画面で内容をご確認のうえ、送信してください。' +
        (tooLong ? '<br>※ ご相談内容が長いため、一部のメールソフトでは本文が途中で切れる場合があります。「問い合わせ内容をコピー」もご利用ください。' : '') +
        '<br>メールソフトが起動しない場合は、文面をコピーして contact@jass-inc.com 宛にお送りいただくか、050-1721-5801 までお電話ください。');
    });

    const copyText = async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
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
        const text = fullText(read());
        let ok = false;
        try { ok = await copyText(text); } catch (_) { ok = false; }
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

    // Prefill from service / model links
    $$('[data-topic]').forEach((link) => {
      link.addEventListener('click', () => {
        const key = link.dataset.topic;
        const radio = $(`input[name="topic"][data-topic-key="${key}"]`, form);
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
    cursorRefresh = (target) => { if (current === target) set(target); };
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function boot() {
    initCells();
    initMenu();
    initHeroMedia();
    initHero3D();
    initScrub();
    initGallery();
    initSim();
    initGate3D();
    initDepthFallback();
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
