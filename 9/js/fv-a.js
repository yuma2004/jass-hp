/* ==========================================================================
   JASS, inc. — FV 案A "Kinetic Editorial Campaign Stage"
   Vanilla JS, no dependencies. CSS 3D does the rendering; this file only
   drives: pointer tilt (smoothed), velocity-linked micro motion, the
   4-domain rail (auto-advance with progress, pauses on hover/focus/hidden),
   and the vermilion focus reticle that tracks the projected active frame.
   ========================================================================== */
(() => {
  'use strict';
  const root = document.querySelector('[data-fva]');
  if (!root) return;

  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reduceMQ.matches;
  const stage = root.querySelector('[data-fva-stage]');
  const space = root.querySelector('[data-fva-space]');
  const frames = Array.from(root.querySelectorAll('[data-fva-frame]'));
  const tabs = Array.from(root.querySelectorAll('[data-fva-tab]'));
  const reticle = root.querySelector('[data-fva-reticle]');
  const reticleLabel = root.querySelector('[data-fva-reticle-label]');
  const chapter = root.querySelector('[data-fva-chapter]');
  const chN = root.querySelector('[data-fva-chapter-n]');
  const chT = root.querySelector('[data-fva-chapter-t]');
  const chD = root.querySelector('[data-fva-chapter-d]');
  const live = root.querySelector('[data-fva-live]');
  const bg = root.querySelector('.fva__bg');

  const DOMAINS = [
    { n: '01', t: 'ASP / JASSNET', d: '成果報酬型広告（アフィリエイトASP）。広告主とメディア・アフィリエイターをつなぎます。', live: '01 ASP事業 JASSNET：成果報酬型広告プラットフォーム' },
    { n: '02', t: 'SNS / Palette', d: 'インフルエンサーを活用し、第三者の視点で商品・サービスを届ける固定報酬型の拡散支援。', live: '02 インフルエンサー事業 JASS Palette：SNS拡散' },
    { n: '03', t: 'LP & System', d: 'LP制作からタグ埋め込み・ASP出稿、予約システム開発まで一貫対応。', live: '03 LP制作・システム開発 JASS Digital Marketing' },
    { n: '04', t: 'Commerce', d: '家庭用換気扇フィルターやフェムケア商品のEC販売、顧問・コンサルティング。', live: '04 商品卸売・EC販売／コンサルティング' },
  ];
  // Where each frame sits in depth when it is the hero, and how the others fall back.
  const FOCUS_Z = 150;
  const DWELL = 5200;

  let active = 0;
  let autoplay = !reduced;
  let paused = false;
  let visible = true;
  let tStart = performance.now();

  /* ---------- Reveal ---------- */
  const reveal = root.querySelector('[data-fv-reveal]');
  requestAnimationFrame(() => requestAnimationFrame(() => reveal && reveal.classList.add('is-in')));

  /* ---------- Domain switching ---------- */
  function setActive(i, user = false) {
    i = (i + frames.length) % frames.length;
    const changed = i !== active;
    active = i;
    frames.forEach((f, k) => {
      const on = k === i;
      f.classList.toggle('is-on', on);
      f.style.setProperty('--lift', on ? FOCUS_Z + 'px' : '0px');
      f.style.setProperty('--sc', on ? '1.06' : '0.97');
      f.style.zIndex = on ? 5 : '';
    });
    tabs.forEach((t, k) => {
      t.setAttribute('aria-pressed', String(k === i));
      t.style.removeProperty('--p');
    });
    const d = DOMAINS[i];
    if (reticleLabel) reticleLabel.textContent = `NOW — ${d.n} ${d.t}`;
    if (chapter && changed && !reduced) {
      chapter.classList.add('is-swap');
      setTimeout(() => {
        chN.textContent = d.n; chT.textContent = d.t; chD.textContent = d.d;
        chapter.classList.remove('is-swap');
      }, 260);
    } else if (chapter) {
      chN.textContent = d.n; chT.textContent = d.t; chD.textContent = d.d;
    }
    if (live && user) live.textContent = d.live;
    tStart = performance.now();
    if (user) autoplay = false; // a deliberate choice stops the reel
    kick();
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => setActive(+t.dataset.fvaTab, true));
    t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setActive(+t.dataset.fvaTab, false); paused = true; });
    t.addEventListener('pointerleave', () => { paused = false; tStart = performance.now(); });
    t.addEventListener('focus', () => { paused = true; });
    t.addEventListener('blur', () => { paused = false; });
  });
  frames.forEach((f) => {
    f.addEventListener('click', () => setActive(+f.dataset.fvaFrame, true));
  });

  /* ---------- Pointer tilt + velocity ---------- */
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, lastX: 0, lastT: 0 };
  let vel = 0;
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const w = window.innerWidth, h = window.innerHeight;
    ptr.tx = (e.clientX / w) * 2 - 1;
    ptr.ty = (e.clientY / h) * 2 - 1;
    const now = performance.now();
    const dt = Math.max(8, now - ptr.lastT);
    const v = (e.clientX - ptr.lastX) / dt; // px/ms
    ptr.lastX = e.clientX; ptr.lastT = now;
    vel = Math.max(-2.5, Math.min(2.5, vel * 0.6 + v * 0.4));
    kick();
  }, { passive: true });

  // Scroll velocity: frames spread slightly in depth as the page moves.
  let lastY = window.scrollY, sVel = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    sVel = Math.max(-60, Math.min(60, y - lastY));
    lastY = y;
    kick();
  }, { passive: true });

  /* ---------- Reticle placement ---------- */
  const ret = { x: 0, y: 0, w: 0, h: 0, init: false };
  function placeReticle(immediate) {
    const f = frames[active];
    if (!f || !reticle) return;
    const card = f.firstElementChild;
    const r = card.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const tx = r.left - s.left, ty = r.top - s.top;
    if (!ret.init || immediate) { ret.x = tx; ret.y = ty; ret.w = r.width; ret.h = r.height; ret.init = true; }
    else {
      const k = 0.14;
      ret.x += (tx - ret.x) * k; ret.y += (ty - ret.y) * k;
      ret.w += (r.width - ret.w) * k; ret.h += (r.height - ret.h) * k;
    }
    reticle.style.transform = `translate3d(${ret.x.toFixed(1)}px, ${ret.y.toFixed(1)}px, 0)`;
    reticle.style.width = ret.w.toFixed(1) + 'px';
    reticle.style.height = ret.h.toFixed(1) + 'px';
    // key light follows the focus
    if (bg) {
      const rb = root.getBoundingClientRect();
      bg.style.setProperty('--gx', (((r.left + r.width / 2) - rb.left) / rb.width * 100).toFixed(2));
      bg.style.setProperty('--gy', (((r.top + r.height / 2) - rb.top) / rb.height * 100).toFixed(2));
    }
    return Math.abs(tx - ret.x) + Math.abs(ty - ret.y) + Math.abs(r.width - ret.w);
  }

  /* ---------- Loop ---------- */
  let raf = 0;
  let settleUntil = 0;
  function kick() {
    settleUntil = performance.now() + 1600;
    if (!raf && visible) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (!visible) return;

    if (!reduced) {
      ptr.x += (ptr.tx - ptr.x) * 0.06;
      ptr.y += (ptr.ty - ptr.y) * 0.06;
      vel *= 0.92;
      sVel *= 0.88;
      space.style.setProperty('--ry', (-9 + ptr.x * 9).toFixed(3) + 'deg');
      space.style.setProperty('--rx', (5 - ptr.y * 6).toFixed(3) + 'deg');
      space.style.setProperty('--rz', (vel * 0.6).toFixed(3) + 'deg');
      frames.forEach((f, k) => {
        const depth = (k + 1) * 0.6;
        f.style.setProperty('--px', (ptr.x * 10 * depth - vel * 6 * depth).toFixed(2));
        f.style.setProperty('--py', (ptr.y * 6 * depth + sVel * 0.35 * depth).toFixed(2));
        f.style.setProperty('--mx', ptr.x.toFixed(3));
        f.style.setProperty('--my', ptr.y.toFixed(3));
      });
    }

    const drift = placeReticle(reduced);

    // Autoplay progress on the active tab
    if (autoplay && !paused && !reduced) {
      const p = Math.min(1, (now - tStart) / DWELL);
      tabs[active].style.setProperty('--p', p.toFixed(4));
      if (p >= 1) setActive(active + 1, false);
    }

    const busy = !reduced && (autoplay && !paused || now < settleUntil || Math.abs(ptr.tx - ptr.x) > 0.001 || Math.abs(vel) > 0.01 || drift > 0.5);
    if (busy) raf = requestAnimationFrame(tick);
  }

  // Run only while the FV is on screen / tab visible.
  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting && !document.hidden;
    if (visible) { tStart = performance.now(); kick(); }
  }, { threshold: 0.05 });
  io.observe(root);
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    if (visible) { tStart = performance.now(); kick(); }
  });
  window.addEventListener('resize', () => { ret.init = false; kick(); });

  reduceMQ.addEventListener('change', (e) => {
    reduced = e.matches;
    if (reduced) {
      autoplay = false;
      space.style.removeProperty('--rx'); space.style.removeProperty('--ry'); space.style.removeProperty('--rz');
      tabs.forEach((t) => t.style.removeProperty('--p'));
    }
    ret.init = false; kick();
  });

  if (reduced) {
    space.style.setProperty('--ry', '-9deg');
    space.style.setProperty('--rx', '5deg');
  }
  setActive(0, false);
  // Images change layout once decoded — re-snap the reticle.
  root.querySelectorAll('img').forEach((img) => { if (!img.complete) img.addEventListener('load', () => { ret.init = false; kick(); }, { once: true }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { ret.init = false; kick(); });
})();
