/* ==========================================================================
   JASS, inc. — Variant 09 / Swiss Kinetic Editorial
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
     Hero — atmosphere plate: fade-in on decode + restrained parallax
     ------------------------------------------------------------------ */
  function initHeroMedia() {
    const hero = $('.hero');
    const img = hero && $('.hero__bg', hero);
    const plate = hero && $('[data-hero-plate]', hero);
    if (!img || !plate) return;

    const ready = () => hero.classList.add('is-media-ready');
    if (img.complete && img.naturalWidth > 0) ready();
    else img.addEventListener('load', ready, { once: true });

    // The plate drifts down at 12% of scroll speed. It is 112% tall, so the
    // drift (≤ 0.1 × hero height) never exposes an edge in the visible part.
    let last = null;
    const update = () => {
      const H = hero.offsetHeight || 1;
      const y = window.scrollY;
      if (y > H * 1.05 && last !== null) return; // hero off-screen: no work
      const shift = reduced ? 0 : Math.round(clamp(y, 0, H) * 0.1 * 10) / 10;
      if (shift === last) return;
      last = shift;
      plate.style.setProperty('--hero-par', `${shift}px`);
    };
    scrollSubs.push(update);
    reduceMQ.addEventListener('change', () => { last = null; update(); });
    update();
  }

  /* ------------------------------------------------------------------
     Hero — kinetic grid + conversion branch lines (Canvas 2D)
     ------------------------------------------------------------------ */
  function initHeroCanvas() {
    const hero = $('.hero');
    const canvas = hero && $('.hero__canvas', hero);
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const LIGHT = '250,250,252';
    const SIGNAL = '253,98,98';
    const GATES = [
      { t: 0.5, label: 'Web申込' },
      { t: 0.7, label: '来店' },
      { t: 0.88, label: '本契約' },
    ];

    let W = 0, H = 0, DPR = 1, mobile = false, margin = 40;
    let cols = [], rows = [], branches = [], origin = { x: 0, y: 0 };
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, a: 0, ta: 0 };
    let scrollP = 0;
    let inView = true;
    let raf = 0;
    const start = performance.now();
    let fontReady = false;

    function layout() {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      mobile = W < 768;
      margin = W >= 1200 ? 40 : W >= 768 ? 32 : 20;
      const gutter = W >= 768 ? 20 : 14;
      const n = mobile ? 6 : 12;
      const cw = (W - margin * 2 - gutter * (n - 1)) / n;
      cols = [];
      for (let i = 0; i < n; i++) cols.push(margin + i * (cw + gutter));
      cols.push(W - margin);

      const rowsN = mobile ? 10 : 8;
      rows = [];
      for (let i = 1; i < rowsN; i++) rows.push((H * i) / rowsN);

      // Keep the accent branch + labels clear of the DOM copy:
      // the fan starts just below the intro text and opens toward the title.
      const heroRect = hero.getBoundingClientRect();
      const topEl = $('.hero__top', hero);
      const titleEl = $('.hero__title', hero);
      const introBottom = topEl ? topEl.getBoundingClientRect().bottom - heroRect.top : H * 0.14;
      const titleTop = titleEl ? titleEl.getBoundingClientRect().top - heroRect.top : H * 0.5;
      const top = clamp(introBottom + (mobile ? 56 : 44), H * 0.12, H * 0.4);
      const low = Math.max(top + 120, H * (mobile ? 0.66 : 0.68));
      origin = { x: margin, y: clamp(H * 0.46, top + 60, Math.max(top + 60, titleTop - 24)) };
      const count = mobile ? 6 : 7;
      branches = Array.from({ length: count }, (_, i) => ({
        ey: top + ((low - top) * i) / (count - 1),
        accent: i === 0,
        seed: i * 1.7 + 0.4,
      }));
    }

    const bez = (p0, p1, p2, p3, t) => {
      const u = 1 - t;
      return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
    };

    function pathFor(b, bend) {
      const x0 = origin.x, y0 = origin.y;
      const x3 = W - margin, y3 = b.ey + bend;
      const dx = x3 - x0;
      return [x0, y0, x0 + dx * 0.38, y0, x0 + dx * 0.55, y3, x3, y3];
    }
    const pointAt = (P, t) => [bez(P[0], P[2], P[4], P[6], t), bez(P[1], P[3], P[5], P[7], t)];

    function draw(now) {
      const t = (now - start) / 1000;
      ptr.x = lerp(ptr.x, ptr.tx, 0.08);
      ptr.y = lerp(ptr.y, ptr.ty, 0.08);
      ptr.a = lerp(ptr.a, ptr.ta, 0.05);

      ctx.clearRect(0, 0, W, H);
      const intro = reduced ? 1 : clamp(t / 2.4, 0, 1);
      const ease = 1 - Math.pow(1 - intro, 3);
      const oy = -scrollP * H * 0.16;
      const py = ptr.y - oy;

      ctx.save();
      ctx.translate(0, oy);
      ctx.globalAlpha = 1 - scrollP * 0.75;

      // Swiss column + row lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${LIGHT},0.055)`;
      ctx.beginPath();
      for (const x of cols) {
        const xx = Math.round(x) + 0.5;
        ctx.moveTo(xx, 0);
        ctx.lineTo(xx, H * ease);
      }
      for (const y of rows) {
        const yy = Math.round(y) + 0.5;
        ctx.moveTo(0, yy);
        ctx.lineTo(W * ease, yy);
      }
      ctx.stroke();

      // Intersections — square nodes that lean toward the pointer
      for (const x of cols) {
        for (const y of rows) {
          const dx = ptr.x - x, dy = py - y;
          const d = Math.sqrt(dx * dx + dy * dy);
          const inf = ptr.a * Math.max(0, 1 - d / 240);
          const nx = x + dx * inf * 0.14;
          const ny = y + dy * inf * 0.14;
          const r = 1 + inf * 2.4;
          ctx.fillStyle = inf > 0.38
            ? `rgba(${SIGNAL},${(0.55 + inf * 0.45).toFixed(3)})`
            : `rgba(${LIGHT},${((0.2 + inf * 0.5) * ease).toFixed(3)})`;
          ctx.fillRect(nx - r, ny - r, r * 2, r * 2);
        }
      }

      // Branching outcome lines
      const SEG = 72;
      branches.forEach((b, i) => {
        const near = ptr.a * clamp(1 - Math.abs(py - b.ey) / (H * 0.32), 0, 1);
        const drift = reduced ? 0 : Math.sin(t * 0.55 + b.seed) * 3;
        const bend = (py - b.ey) * 0.14 * near + drift;
        const P = pathFor(b, bend);
        const drawn = clamp(ease * 1.45 - i * 0.06, 0, 1);
        if (drawn <= 0) return;

        ctx.beginPath();
        const steps = Math.max(1, Math.round(SEG * drawn));
        for (let s = 0; s <= steps; s++) {
          const [x, y] = pointAt(P, s / SEG);
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        if (b.accent) {
          ctx.strokeStyle = `rgba(${SIGNAL},0.95)`;
          ctx.lineWidth = 1.5;
        } else {
          ctx.strokeStyle = `rgba(${LIGHT},${(0.13 + near * 0.22).toFixed(3)})`;
          ctx.lineWidth = 1;
        }
        ctx.stroke();

        // travelling pulse
        if (!reduced && drawn >= 1) {
          const pt = (t * (b.accent ? 0.11 : 0.075) + i * 0.137) % 1;
          const [x, y] = pointAt(P, pt);
          const r = b.accent ? 2.5 : 1.5;
          ctx.fillStyle = b.accent ? `rgba(${SIGNAL},1)` : `rgba(${LIGHT},0.65)`;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }

        // conversion gates on the accent line
        if (b.accent && drawn >= 1) {
          ctx.font = `500 11px Inter, "Noto Sans JP", sans-serif`;
          ctx.textBaseline = 'top';
          GATES.forEach((g) => {
            const [x, y] = pointAt(P, g.t);
            ctx.fillStyle = '#141416';
            ctx.fillRect(x - 4, y - 4, 8, 8);
            ctx.strokeStyle = `rgba(${SIGNAL},1)`;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x - 4, y - 4, 8, 8);
            if (!mobile && fontReady) {
              ctx.fillStyle = `rgba(${LIGHT},0.62)`;
              ctx.fillText(g.label, x + 9, y + 7);
            }
          });
          const [ex, ey] = pointAt(P, 1);
          ctx.fillStyle = `rgba(${SIGNAL},1)`;
          ctx.fillRect(ex - 5, ey - 5, 10, 10);
          if (fontReady) {
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            ctx.fillStyle = `rgba(${SIGNAL},1)`;
            ctx.font = `500 12px Inter, "Noto Sans JP", sans-serif`;
            ctx.fillText('≈ 2× RETURN', ex - 2, ey - 12);
            ctx.textAlign = 'left';
          }
        }
      });

      // origin node
      if (ease > 0.2) {
        ctx.fillStyle = `rgba(${LIGHT},0.85)`;
        ctx.fillRect(origin.x - 3, origin.y - 3, 6, 6);
      }
      ctx.restore();
    }

    function frame(now) {
      raf = 0;
      draw(now);
      if (shouldRun()) raf = requestAnimationFrame(frame);
    }
    const shouldRun = () => !reduced && inView && !document.hidden;
    const kick = () => {
      if (reduced) { draw(performance.now()); return; }
      if (!raf && shouldRun()) raf = requestAnimationFrame(frame);
    };

    layout();
    kick();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { fontReady = true; layout(); kick(); if (reduced) draw(performance.now()); });
    } else {
      fontReady = true;
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => { layout(); if (reduced) draw(performance.now()); }).observe(canvas);
    } else {
      window.addEventListener('resize', () => { layout(); if (reduced) draw(performance.now()); });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        kick();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', kick);

    hero.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      ptr.tx = e.clientX - r.left;
      ptr.ty = e.clientY - r.top;
      if (ptr.ta === 0) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
      ptr.ta = 1;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { ptr.ta = 0; });

    scrollSubs.push(() => {
      scrollP = clamp(window.scrollY / Math.max(1, H), 0, 1);
    });

    reduceMQ.addEventListener('change', () => kick());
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
     Services — ruled rows, drawers, floating preview
     ------------------------------------------------------------------ */
  let cursorRefresh = null;

  function initServices() {
    const items = $$('.svc');
    if (!items.length) return;
    const triggers = items.map((it) => $('.svc__trigger', it));

    items.forEach((item, i) => {
      const btn = triggers[i];
      const panel = $('.svc__drawer', item);
      const set = (open) => {
        item.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
        btn.dataset.cursor = open ? 'CLOSE' : 'OPEN';
        if (panel) panel.inert = !open;
      };
      set(item.classList.contains('is-open'));
      btn.addEventListener('click', () => {
        set(!item.classList.contains('is-open'));
        if (cursorRefresh) cursorRefresh(btn);
      });
      btn.addEventListener('keydown', (e) => {
        let next = -1;
        if (e.key === 'ArrowDown') next = (i + 1) % triggers.length;
        else if (e.key === 'ArrowUp') next = (i - 1 + triggers.length) % triggers.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = triggers.length - 1;
        if (next > -1) { e.preventDefault(); triggers[next].focus(); }
      });
    });

    // Floating preview (desktop fine pointer only)
    const preview = $('[data-svc-preview]');
    if (!preview || !fineMQ.matches) return;
    const cards = $$('[data-preview]', preview);
    let px = 0, py = 0, tx = 0, ty = 0, raf = 0, visible = false;
    let W = preview.offsetWidth || 340;
    window.addEventListener('resize', () => { W = preview.offsetWidth || W; }, { passive: true });

    const loop = () => {
      const k = reduced ? 1 : 0.16;
      px = lerp(px, tx, k);
      py = lerp(py, ty, k);
      preview.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      if (visible || Math.abs(px - tx) > 0.5 || Math.abs(py - ty) > 0.5) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const setPos = (e, idx, snap) => {
      const h = (cards[idx] && cards[idx].offsetHeight) || 220;
      let x = e.clientX + 52;
      if (x + W > window.innerWidth - 16) x = e.clientX - W - 52;
      const y = clamp(e.clientY - h / 2, 76, window.innerHeight - h - 16);
      tx = x; ty = y;
      if (snap) { px = x; py = y; }
    };

    triggers.forEach((btn, i) => {
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        cards.forEach((c, j) => c.classList.toggle('is-active', j === i));
        setPos(e, i, !visible);
        visible = true;
        preview.classList.add('is-visible');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      btn.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        setPos(e, i, false);
        if (!raf) raf = requestAnimationFrame(loop);
      });
      btn.addEventListener('pointerleave', () => {
        visible = false;
        preview.classList.remove('is-visible');
      });
    });
    window.addEventListener('scroll', () => {
      if (visible) { visible = false; preview.classList.remove('is-visible'); }
    }, { passive: true });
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
    initHeroCanvas();
    initScrub();
    initServices();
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
