/* ==========================================================================
   JASS, inc. — FV 案C "Light Prism Billboard 3D"
   Three.js r187 (local ES modules via importmap, no CDN)

   A trivision billboard: N vertical triangular louvers. Each louver carries
   a vertical slice of three posters (one per prism face). Turning every
   louver 120° — staggered left→right with a little overshoot — swaps the
   poster in a mechanical wave, with real glossy shading (RoomEnvironment)
   and a key light so the facets darken as they turn.

   Posters are drawn on <canvas> (Swiss poster typography, brand colours,
   verified facts only: 約2倍は「目標」, 55% SNS口コミ, HOT PEPPER BEAUTY連携).
   Controls: autoplay with progress, 3 face buttons, click-to-advance,
   pointer parallax + a local "touch ripple" across the slats.
   prefers-reduced-motion: no autoplay, faces switch instantly.
   ========================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const root = document.querySelector('[data-fvc]');

const INK = '#141416', SIGNAL = '#fd6262', PAPER = '#fafafc', MIST = '#eceef2';
const F_TIGHT = '"Inter Tight", "Inter", sans-serif';
const F_JP = '"Noto Sans JP", "Hiragino Sans", sans-serif';
const F_MIN = '"Shippori Mincho B1", "Shippori Mincho", serif';

const FACES = [
  { cap: '<b>JASSNET — 成果報酬型ASP</b>　かけた広告費の約2倍の売上リターン（目標）に向けて、成果地点を1社ずつ設計。', live: 'JASSNET 成果報酬型ASP' },
  { cap: '<b>JASS Palette — SNS・インフルエンサー拡散</b>　購入・契約時にSNS口コミが影響する割合は55%。第三者の声で届ける。', live: 'JASS Palette SNS・インフルエンサー拡散' },
  { cap: '<b>JASS Digital Marketing — LP制作・予約システム連携</b>　HOT PEPPER BEAUTYとのデータ連携で予約の重複を防止。', live: 'JASS Digital Marketing LP制作・予約システム連携' },
];

async function init() {
  const stage = root.querySelector('[data-fvc-stage]');
  const btns = Array.from(root.querySelectorAll('[data-fvc-face]'));
  const playBtn = root.querySelector('[data-fvc-play]');
  const cap = root.querySelector('[data-fvc-cap]');
  const reveal = root.querySelector('[data-fv-reveal]');
  requestAnimationFrame(() => requestAnimationFrame(() => reveal && reveal.classList.add('is-in')));

  // Caption is visual; a separate live region speaks only on user action.
  if (cap) cap.removeAttribute('aria-live');
  const live = document.createElement('p');
  live.className = 'sr-only'; live.setAttribute('aria-live', 'polite');
  root.appendChild(live);

  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reduceMQ.matches;
  let face = 0;
  let playing = !reduced;
  let hover = false, focusIn = false;
  const DWELL = 5200;
  let tStart = performance.now();

  let board = null;

  function syncUI(user) {
    btns.forEach((b, k) => { b.setAttribute('aria-pressed', String(k === face)); b.style.removeProperty('--p'); });
    if (cap) cap.innerHTML = FACES[face].cap;
    if (user) live.textContent = FACES[face].live;
  }
  function goTo(k, user) {
    k = ((k % 3) + 3) % 3;
    const diff = (k - face + 3) % 3;
    if (diff === 0 && !user) return;
    face = k;
    if (board && diff) board.turn(diff);
    syncUI(user);
    tStart = performance.now();
  }
  function setPlaying(on) {
    playing = on;
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', String(on));
      playBtn.setAttribute('aria-label', on ? '自動切替を一時停止' : '自動切替を再開');
      playBtn.textContent = on ? 'II' : '▶';
    }
    tStart = performance.now();
    btns.forEach((b) => b.style.removeProperty('--p'));
    if (board) board.wake();
  }
  btns.forEach((b) => b.addEventListener('click', () => goTo(+b.dataset.fvcFace, true)));
  if (playBtn) playBtn.addEventListener('click', () => setPlaying(!playing));
  stage.addEventListener('click', () => goTo(face + 1, true));
  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  stage.addEventListener('pointerleave', () => { hover = false; tStart = performance.now() - DWELL * 0.4; });
  const ctrl = root.querySelector('.fvc__board');
  ctrl.addEventListener('focusin', () => { focusIn = true; });
  ctrl.addEventListener('focusout', () => { focusIn = false; });
  setPlaying(playing);
  syncUI(false);

  // Autoplay ticker (independent of WebGL so the UI still cycles without it)
  function autoTick(now) {
    if (playing && !reduced && !hover && !focusIn && !document.hidden) {
      const p = Math.min(1, (now - tStart) / DWELL);
      btns[face].style.setProperty('--p', p.toFixed(4));
      if (p >= 1) goTo(face + 1, false);
    } else {
      tStart = now - (btns[face].style.getPropertyValue('--p') || 0) * DWELL;
    }
  }

  try {
    await loadFonts();
    board = buildBoard(stage, () => face, autoTick, () => reduced);
    root.classList.add('is-gl');
  } catch (e) {
    board = null;
    // Fallback: UI cycles captions only
    const loop = (now) => { autoTick(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  reduceMQ.addEventListener('change', (e) => {
    reduced = e.matches;
    if (reduced) setPlaying(false);
    if (board) board.snap();
  });
}

async function loadFonts() {
  if (!document.fonts || !document.fonts.load) return;
  const specs = [
    `800 100px ${F_TIGHT}`, `700 100px ${F_TIGHT}`, `600 100px ${F_TIGHT}`,
    `700 100px ${F_JP}`, `800 100px ${F_MIN}`,
  ];
  const sample = '広告費成果JASSNET Palette 1→2×約目標55%購入契約時SNS口コミ影響割合第三者声届予約LP制作HOT PEPPER BEAUTY連携重複防止一貫対応拡散';
  await Promise.race([
    Promise.all(specs.map((s) => document.fonts.load(s, sample).catch(() => null))),
    new Promise((r) => setTimeout(r, 3500)),
  ]);
}

/* -------------------------------------------------------------------------
   Posters (canvas 2D) — W:H = 1.2
   ------------------------------------------------------------------------- */
const PW = 2048, PH = Math.round(2048 / 1.2);

function fit(ctx, text, font, size, maxW) {
  let s = size;
  ctx.font = font.replace('{s}', s);
  while (ctx.measureText(text).width > maxW && s > 10) { s -= 4; ctx.font = font.replace('{s}', s); }
  return s;
}
function posterBase(bg) {
  const c = document.createElement('canvas'); c.width = PW; c.height = PH;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, PW, PH);
  g.textBaseline = 'alphabetic';
  return [c, g];
}
const M = 112;

function poster1() {
  const [c, g] = posterBase(SIGNAL);
  // header
  g.fillStyle = INK;
  g.font = `800 176px ${F_TIGHT}`; g.fillText('JASSNET', M - 8, M + 150);
  g.font = `700 92px ${F_JP}`; g.fillText('成果報酬型ASP', M, M + 290);
  g.font = `700 52px ${F_TIGHT}`; g.textAlign = 'right'; g.fillText('01 / 03', PW - M, M + 56); g.textAlign = 'left';
  g.font = `600 52px ${F_TIGHT}`; g.textAlign = 'right'; g.fillText('Performance-based Advertising', PW - M, M + 140); g.textAlign = 'left';
  // giant ratio — measured so "1 → 約2×" always fits the poster
  const base = 1270;
  let F = 880, w1, w2, yw, total;
  const measure = () => {
    g.font = `800 ${F}px ${F_TIGHT}`; w1 = g.measureText('1').width; w2 = g.measureText('2×').width;
    g.font = `700 ${Math.round(F * 0.17)}px ${F_JP}`; yw = g.measureText('約').width;
    total = w1 + F * 0.5 + yw + 10 + w2;
  };
  measure();
  while (total > PW - 2 * M + 30 && F > 300) { F -= 20; measure(); }
  g.font = `800 ${F}px ${F_TIGHT}`;
  g.fillText('1', M - 30, base);
  const ax = M - 30 + w1 + F * 0.03, ay = base - F * 0.375, aw = F * 0.34;
  g.fillRect(ax, ay - F * 0.016, aw, F * 0.032);
  g.beginPath(); g.moveTo(ax + aw, ay - F * 0.09); g.lineTo(ax + aw + F * 0.11, ay); g.lineTo(ax + aw, ay + F * 0.09); g.closePath(); g.fill();
  const yx = ax + aw + F * 0.15;
  g.font = `700 ${Math.round(F * 0.17)}px ${F_JP}`; g.fillText('約', yx, base - 40);
  g.font = `800 ${F}px ${F_TIGHT}`;
  g.fillText('2×', yx + yw + 10, base);
  // 目標 tag (ink box, vermilion text)
  const tx = Math.min(PW - M - 330, yx + yw + 10 + w2 - 330), ty = base - F * 0.86;
  g.fillStyle = INK; g.fillRect(tx, ty, 330, 150);
  g.fillStyle = SIGNAL; g.font = `700 104px ${F_JP}`; g.fillText('目標', tx + 61, ty + 113);
  // footer
  g.fillStyle = INK; g.fillRect(M, 1372, PW - 2 * M, 8);
  const s = fit(g, 'かけた広告費の約2倍の売上リターンを目標に。', `700 {s}px ${F_JP}`, 96, PW - 2 * M);
  g.font = `700 ${s}px ${F_JP}`; g.fillText('かけた広告費の約2倍の売上リターンを目標に。', M, 1500);
  g.font = `700 60px ${F_JP}`; g.fillText('成果地点（Web申込・来店・本契約）を1社ずつ設計', M, 1600);
  return c;
}

function poster2() {
  const [c, g] = posterBase(INK);
  // ripples (diffusion)
  const cx = PW - 470, cy = 540;
  for (let i = 1; i <= 7; i++) {
    g.beginPath(); g.arc(cx, cy, i * 58, 0, Math.PI * 2);
    g.strokeStyle = `rgba(253,98,98,${(1 - i / 8) * 0.9})`; g.lineWidth = 10 - i; g.stroke();
  }
  g.fillStyle = SIGNAL; g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 2); g.fill();
  [[-1.9, 300], [-0.6, 380], [0.5, 330], [-2.6, 420], [3.0, 450]].forEach(([a, r]) => {
    g.fillStyle = PAPER; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 16, 0, Math.PI * 2); g.fill();
  });
  // header
  g.fillStyle = PAPER;
  g.font = `800 164px ${F_TIGHT}`; g.fillText('JASS Palette', M - 6, M + 146);
  g.fillStyle = SIGNAL; g.font = `700 92px ${F_JP}`; g.fillText('SNS・インフルエンサー拡散', M, M + 288);
  g.fillStyle = PAPER; g.font = `700 52px ${F_TIGHT}`; g.textAlign = 'right'; g.fillText('02 / 03', PW - M, M + 56); g.textAlign = 'left';
  // 55% + label, measured to fit
  const base = 1250, LS = 82;
  const lines = ['購入・契約時に', 'SNS口コミが', '影響する割合'];
  g.font = `700 ${LS}px ${F_JP}`;
  const lw = Math.max(...lines.map((t) => g.measureText(t).width));
  let F = 720, w;
  do { g.font = `800 ${F}px ${F_TIGHT}`; w = g.measureText('55%').width; if (w + 50 + lw > PW - 2 * M + 30) F -= 16; else break; } while (F > 300);
  g.fillStyle = SIGNAL; g.fillText('55%', M - 30, base);
  g.fillStyle = PAPER; g.font = `700 ${LS}px ${F_JP}`;
  const lx = M - 30 + w + 50;
  lines.forEach((t, i) => g.fillText(t, lx, base - 250 + i * 112));
  // footer
  g.fillStyle = 'rgba(250,250,252,0.35)'; g.fillRect(M, 1372, PW - 2 * M, 4);
  g.fillStyle = PAPER; g.font = `800 150px ${F_MIN}`; g.fillText('第三者の声で、届ける。', M, 1580);
  return c;
}

function poster3() {
  const [c, g] = posterBase(MIST);
  // measure the "LP → 予約" row first so the LP wireframe never collides with it
  let F = 640, lpW, yyW, rowW;
  const WF = 360; // wireframe width
  const measure = () => {
    g.font = `800 ${F}px ${F_TIGHT}`; lpW = g.measureText('LP').width;
    g.font = `800 ${Math.round(F * 0.56)}px ${F_MIN}`; yyW = g.measureText('予約').width;
    rowW = lpW - 40 + F * 0.36 + yyW;
  };
  measure();
  while (rowW + 70 + WF > PW - 2 * M && F > 300) { F -= 16; measure(); }
  // LP wireframe (right, abstract)
  const fx = PW - M - WF, fy = 430, fw = WF, fh = 880;
  g.fillStyle = PAPER; g.fillRect(fx, fy, fw, fh);
  g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(fx, fy, fw, fh);
  g.fillStyle = INK; g.fillRect(fx + 32, fy + 36, 120, 20);
  g.fillStyle = '#c9ccd2'; g.fillRect(fx + 32, fy + 96, fw - 64, 280);
  g.fillStyle = INK; g.fillRect(fx + 32, fy + 410, fw - 90, 34); g.fillRect(fx + 32, fy + 462, fw - 150, 34);
  g.fillStyle = SIGNAL; g.fillRect(fx + 32, fy + 560, fw - 64, 104);
  g.fillStyle = INK; g.font = `700 54px ${F_JP}`; g.textAlign = 'center'; g.fillText('予約する', fx + fw / 2, fy + 630); g.textAlign = 'left';
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
    g.fillStyle = (r === 1 && k === 2) ? SIGNAL : '#9aa0aa';
    g.fillRect(fx + 32 + k * 76, fy + 712 + r * 48, 56, 28);
  }
  // header
  g.fillStyle = INK;
  const hs = fit(g, 'JASS Digital Marketing', `800 {s}px ${F_TIGHT}`, 150, PW - 2 * M - 300);
  g.font = `800 ${hs}px ${F_TIGHT}`; g.fillText('JASS Digital Marketing', M - 6, M + 136);
  g.font = `700 88px ${F_JP}`; g.fillText('LP制作・予約システム開発', M, M + 270);
  g.font = `700 52px ${F_TIGHT}`; g.textAlign = 'right'; g.fillText('03 / 03', PW - M, M + 56); g.textAlign = 'left';
  // LP → 予約
  const base = 1180;
  g.font = `800 ${F}px ${F_TIGHT}`; g.fillText('LP', M - 30, base);
  g.fillStyle = SIGNAL;
  const ax = M - 30 + lpW + F * 0.02, ay = base - F * 0.39, aw = F * 0.2;
  g.fillRect(ax, ay - F * 0.022, aw, F * 0.044);
  g.beginPath(); g.moveTo(ax + aw, ay - F * 0.1); g.lineTo(ax + aw + F * 0.12, ay); g.lineTo(ax + aw, ay + F * 0.1); g.closePath(); g.fill();
  g.fillStyle = INK; g.font = `800 ${Math.round(F * 0.56)}px ${F_MIN}`; g.fillText('予約', ax + aw + F * 0.16, base - F * 0.09);
  // footer
  g.fillStyle = INK; g.fillRect(M, 1372, PW - 2 * M, 8);
  const s = fit(g, 'HOT PEPPER BEAUTY連携で、予約の重複を防止。', `700 {s}px ${F_JP}`, 90, PW - 2 * M);
  g.font = `700 ${s}px ${F_JP}`; g.fillText('HOT PEPPER BEAUTY連携で、予約の重複を防止。', M, 1500);
  g.font = `700 60px ${F_JP}`; g.fillText('LP・タグ埋め込み・ASP出稿まで一貫対応', M, 1600);
  return c;
}

/* -------------------------------------------------------------------------
   Billboard
   ------------------------------------------------------------------------- */
function buildBoard(stage, getFace, autoTick, isReduced) {
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no webgl');
  renderer.setClearColor(0xffffff, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  stage.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-4, 5, 6);
  scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));

  const small = stage.clientWidth < 600;
  const N = small ? 9 : 14;
  const BW = 4.8, BH = BW / 1.2;
  const s = BW / N;
  const apo = s / (2 * Math.sqrt(3));

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const texes = [poster1(), poster2(), poster3()].map((cv) => {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, maxAniso);
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  });
  // Poster faces are unlit (true brand colour); facet shading + a passing glint
  // are computed per louver in the loop (see shadeLouver) for full control.
  const faceMat = (t) => new THREE.MeshBasicMaterial({ map: t });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.6, side: THREE.DoubleSide });

  const boardG = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.add(boardG);
  scene.add(tilt);

  // louvers
  const louvers = [];
  for (let i = 0; i < N; i++) {
    const geo = new THREE.BufferGeometry();
    const P = [], NRM = [], UV = [], IDX = [];
    const u0 = i / N, u1 = (i + 1) / N;
    const hw = (s * 0.992) / 2;
    for (let k = 0; k < 3; k++) {
      const th = (k * 2 * Math.PI) / 3;
      const n = [Math.sin(th), 0, Math.cos(th)];
      const t = [Math.cos(th), 0, -Math.sin(th)];
      const c = [n[0] * apo, 0, n[2] * apo];
      const base = P.length / 3;
      const L = [c[0] - t[0] * hw, c[2] - t[2] * hw], Rr = [c[0] + t[0] * hw, c[2] + t[2] * hw];
      P.push(L[0], -BH / 2, L[1], Rr[0], -BH / 2, Rr[1], Rr[0], BH / 2, Rr[1], L[0], BH / 2, L[1]);
      for (let q = 0; q < 4; q++) NRM.push(...n);
      UV.push(u0, 0, u1, 0, u1, 1, u0, 1);
      IDX.push(base, base + 1, base + 2, base, base + 2, base + 3);
      geo.addGroup(k * 6, 6, k);
    }
    // caps (top/bottom triangles); corners = shared edges of faces
    const corners = [0, 1, 2].map((k) => {
      const th = (k * 2 * Math.PI) / 3; const t = [Math.cos(th), -Math.sin(th)]; const n = [Math.sin(th), Math.cos(th)];
      return [n[0] * apo + t[0] * (s / 2), n[1] * apo + t[1] * (s / 2)];
    });
    [[BH / 2, 1], [-BH / 2, -1]].forEach(([y, dir]) => {
      const b = P.length / 3;
      corners.forEach(([x, z]) => { P.push(x, y, z); NRM.push(0, dir, 0); UV.push(0, 0); });
      if (dir > 0) IDX.push(b, b + 2, b + 1); else IDX.push(b, b + 1, b + 2);
    });
    geo.addGroup(18, 6, 3);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(NRM, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    geo.setIndex(IDX);
    const mats = texes.map(faceMat);
    const mesh = new THREE.Mesh(geo, [...mats, capMat]);
    mesh.position.x = -BW / 2 + s * (i + 0.5);
    mesh.position.z = -apo; // front face flush with the bezel plane
    boardG.add(mesh);
    louvers.push({ mesh, mats, from: 0, to: 0, t0: 0, dur: 1, angle: 0 });
  }

  // bezel + back
  const ink = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.55, metalness: 0.0, envMapIntensity: 0.12 });
  const fr = 0.11, depth = apo * 2 + 0.24;
  const addBox = (w, h, d, x, y, z, m = ink) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); boardG.add(b); return b; };
  addBox(BW + fr * 2, fr, depth, 0, BH / 2 + fr / 2, -apo);
  addBox(BW + fr * 2, fr, depth, 0, -BH / 2 - fr / 2, -apo);
  addBox(fr, BH, depth, -BW / 2 - fr / 2, 0, -apo);
  addBox(fr, BH, depth, BW / 2 + fr / 2, 0, -apo);
  addBox(BW, BH, 0.04, 0, 0, -apo * 2 - 0.12);
  // vermilion LED strip under the bezel
  const led = addBox(BW * 0.98, 0.022, 0.02, 0, -BH / 2 - fr - 0.012, -apo + depth / 2 - 0.02, new THREE.MeshBasicMaterial({ color: 0xfd6262 }));
  void led;
  // stand
  addBox(0.12, 1.2, 0.12, -BW * 0.28, -BH / 2 - fr - 0.6, -apo - 0.1);
  addBox(0.12, 1.2, 0.12, BW * 0.28, -BH / 2 - fr - 0.6, -apo - 0.1);

  // soft contact shadow
  const shTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 32, 0, 128, 32, 128);
    grd.addColorStop(0, 'rgba(20,20,22,0.34)'); grd.addColorStop(0.6, 'rgba(20,20,22,0.08)'); grd.addColorStop(1, 'rgba(20,20,22,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 64);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(BW * 1.5, BW * 0.38), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -BH / 2 - fr - 1.2, -apo);
  boardG.add(shadow);

  boardG.rotation.y = -0.2;

  /* --- layout / camera fit --- */
  let W = 1, H = 1;
  function layout() {
    W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // fit the board + stand (approx. BW*1.12 × (BH + 1.5)) into the view
    const needH = BH + 1.55, needW = BW * 1.1;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const distH = (needH / 2) / Math.tan(vFov / 2);
    const distW = (needW / 2) / (Math.tan(vFov / 2) * camera.aspect);
    const dist = Math.max(distH, distW) * 1.04;
    camera.position.set(0.6, 0.9, dist);
    camera.lookAt(0, -0.55, 0);
    camera.updateProjectionMatrix();
  }

  /* --- turning --- */
  let step = 0; // accumulated 120° steps
  const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const back = (x) => { const c1 = 1.25, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  function turn(diff) {
    step += diff;
    const to = -step * (2 * Math.PI / 3);
    const now = performance.now() / 1000;
    louvers.forEach((l, i) => {
      l.from = l.angle; l.to = to;
      if (isReduced()) { l.angle = to; l.from = to; l.t0 = 0; l.dur = 0; }
      else { l.t0 = now + i * (small ? 0.07 : 0.055); l.dur = 0.95 + diff * 0.25; }
    });
    wake();
  }

  /* --- pointer --- */
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, lx: -99, hov: 0, thov: 0 };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
    ptr.ty = (e.clientY / window.innerHeight) * 2 - 1;
    const r = stage.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    ptr.thov = inside ? 1 : 0;
    if (inside) ptr.lx = ((e.clientX - r.left) / r.width) * N - 0.5;
    wake();
  }, { passive: true });

  /* --- facet shading (key light from upper-left front, glint from the right) --- */
  const LX = -0.34, LZ = 0.94, GX = 0.82, GZ = 0.57;
  function shadeLouver(l, rot) {
    const base = rot + boardG.rotation.y + tilt.rotation.y;
    const turning = l.dur > 0 ? 1 : 0;
    for (let k = 0; k < 3; k++) {
      const phi = (k * 2 * Math.PI) / 3 + base;
      const sx = Math.sin(phi), cz = Math.cos(phi);
      const d = Math.max(0, sx * LX + cz * LZ);
      const gl = Math.pow(Math.max(0, sx * GX + cz * GZ), 18) * 0.42 * turning;
      const v = 0.34 + 0.68 * d + gl;
      l.mats[k].color.setScalar(Math.min(1.35, v));
    }
  }

  /* --- loop --- */
  let raf = 0, visible = true;
  function frame(nowMs) {
    raf = 0;
    if (!visible) return;
    autoTick(nowMs);
    const now = nowMs / 1000;
    const red = isReduced();
    let moving = false;
    if (!red) {
      ptr.x += (ptr.tx - ptr.x) * 0.06; ptr.y += (ptr.ty - ptr.y) * 0.06;
      ptr.hov += (ptr.thov - ptr.hov) * 0.08;
      tilt.rotation.y = ptr.x * 0.12;
      tilt.rotation.x = ptr.y * 0.05;
      if (Math.abs(ptr.tx - ptr.x) > 0.001 || Math.abs(ptr.thov - ptr.hov) > 0.002) moving = true;
    }
    louvers.forEach((l, i) => {
      if (l.dur > 0) {
        const p = (now - l.t0) / l.dur;
        if (p <= 0) { l.angle = l.from; moving = true; }
        else if (p < 1) { l.angle = l.from + (l.to - l.from) * back(easeIO(p) * 0.35 + p * 0.65); moving = true; }
        else { l.angle = l.to; l.dur = 0; }
      }
      const d = i - ptr.lx;
      const hv = red ? 0 : Math.exp(-(d * d) / 2.2) * 0.16 * ptr.hov;
      l.mesh.rotation.y = l.angle + hv;
      shadeLouver(l, l.angle + hv);
      const lift = l.dur > 0 ? Math.sin(Math.min(1, Math.max(0, (now - l.t0) / l.dur)) * Math.PI) * 0.12 : 0;
      l.mesh.position.z = -apo + lift;
    });
    renderer.render(scene, camera);
    window.__fvState = { variant: 'C', face: getFace(), step, angle0: +louvers[0].angle.toFixed(3), angleN: +louvers[N - 1].angle.toFixed(3), louvers: N };
    // keep running for autoplay progress / motion; idle otherwise
    const auto = !red;
    if (moving || auto) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting && !document.hidden; if (visible) wake(); }, { threshold: 0.02 });
  io.observe(stage);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) wake(); });
  window.addEventListener('resize', () => { layout(); wake(); });

  layout();
  wake();

  return {
    turn,
    wake,
    snap() { louvers.forEach((l) => { l.angle = l.to; l.from = l.to; l.dur = 0; }); wake(); },
  };
}

if (root) init();
