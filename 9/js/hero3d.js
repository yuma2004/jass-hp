/* ==========================================================================
   JASS, inc. — Variant 09 v6 / Hero "Interactive 3D Conversion Flow Stage"
   Three.js r187 (local ES modules, no CDN)

   What the 3D says, before a word is read:
   - Four concrete media plates recede into depth like a funnel:
       STEP 01 MEDIA & SNS → STEP 02 LP & WEB申込 → STEP 03 VISIT / 来店
       → STEP 04 CONTRACT / 本契約
     Each plate face is a crisp CanvasTexture drawn from real advertising UI
     structure (article / SNS post, LP + form + tracking tag, booking
     calendar + check-in, contract + approval). No brands, no KPIs.
   - The advertiser chooses the conversion point (Web申込 / 来店 / 本契約) in
     the hero console, or by clicking a plate. The chosen plate rises toward
     the viewer (Z), turns front-facing and a vermilion 3D frame locks on
     with "ここが成果地点（1件ごとに後払い）". Plates before it settle into a
     calm dark tone with "広告費 ¥0（通過のみ）". A vermilion light path runs
     from STEP 01 to the chosen plate and lands on it.

   Engineering discipline (kept from v5):
   - Never blocks LCP: imports Three.js after load + idle; an HTML/CSS poster
     of the same flow is visible until the first frame, then cross-fades.
   - Independent visibility flags (content-visibility, IntersectionObserver,
     document.hidden, webglcontextlost) stop and resume rendering reliably.
   - RoomEnvironment scene disposed right after PMREM baking.
   - Tap detection with a movement threshold (scrolling never selects).
   - prefers-reduced-motion: a single settled frame per state, zero loop.
   ========================================================================== */

const hero = document.querySelector('.hero');
const canvas = hero && hero.querySelector('[data-hero-gl]');
const zoneEl = hero && hero.querySelector('[data-hero-zone]');
const focusEl = hero && hero.querySelector('[data-hero-focus]');
const focusIdxEl = hero && hero.querySelector('[data-hero-focus-idx]');
const focusNameEl = hero && hero.querySelector('[data-hero-focus-name]');
const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

const stat = (window.__hero3d = {
  ok: false,
  frames: 0,
  errors: [],
  cards: 0,
  running: false,
  mode: 'poster',
  dpr: 1,
  hoveredIndex: -1,
  gate: 'web',
  gateIndex: 1,
  pathT: 0,
  lockT: 0,
  focus: [],
  cardZ: [],
  screen: [],
});

const hasWebGL2 = () => {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch (_) {
    return false;
  }
};

if (!canvas) {
  stat.errors.push('no canvas');
} else if (!hasWebGL2()) {
  stat.errors.push('webgl2 unavailable: poster only');
} else {
  const later = () => {
    const go = () => {
      boot().catch((err) => {
        stat.errors.push(String((err && err.message) || err));
      });
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 700 });
    else window.setTimeout(go, 140);
  };
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
}

/* ==========================================================================
   Content model — the four concrete steps
   ========================================================================== */
const STEPS = [
  { key: 'media', idx: '01', en: 'MEDIA & SNS', ja: 'メディア・SNSで知る', measure: '掲載・閲覧・クリック', hover: 'MEDIA & SNS — 広告費 ¥0' },
  { key: 'web', idx: '02', en: 'LP & WEB申込', ja: 'LPから申し込む', measure: '申込完了', hover: 'LP & WEB申込' },
  { key: 'visit', idx: '03', en: 'VISIT / 来店', ja: '予約して来店する', measure: '来店確認', hover: 'VISIT / 来店' },
  { key: 'contract', idx: '04', en: 'CONTRACT / 本契約', ja: '契約が成立する', measure: '契約成立', hover: 'CONTRACT / 本契約' },
];
const GATE_INDEX = { web: 1, visit: 2, contract: 3 };

/* Card geometry (world units) and texture resolution */
const CW = 1.9;
const CH = 2.45;
const TW = 1024;
const TH = 1320;

/* Palette (measured JASS colours) */
const COL = {
  bg: '#151619',
  panel: '#1e1f23',
  ink: '#fafafc',
  muted: '#a4a8b0',
  dim: '#6b7079',
  sig: '#fd6262',
  sigInk: '#c93434',
  paper: '#f1f2f5',
  paperInk: '#141416',
  paperMuted: '#3f4349',
  bar: '#c3c6cd',
};
const EN = '"Inter", "Noto Sans JP", sans-serif';
const JP = '"Noto Sans JP", "Inter", sans-serif';
const MONO = 'ui-monospace, "SFMono-Regular", Consolas, "Noto Sans JP", monospace';
const F = (w, s, fam = JP) => `${w} ${s}px ${fam}`;

/* Every Japanese glyph drawn into textures — preloaded before drawing */
const TEXTURE_TEXT = [
  STEPS.map((s) => s.en + s.ja + s.measure).join(''),
  '計測ポイント費用¥0記事広告毎日の家事がラクになる。話題のアイテムを実際に試してみた続きを読む',
  'インフルエンサー投稿実際に使ってみた正直レビュー。気になった方はプロフィールのリンクからどうぞ。いいねコメントシェア',
  'ランディングページはじめての方へ、特別なご案内。今すぐ申し込む申込フォームお名前メールアドレス',
  'アフィリエイト計測タグ計測中申込完了ページで成果を自動計測',
  '予約カレンダー日月火水木金土時間帯予約済選択中来店確認チェックイン完了連携予約データを同期し、重複予約を防止',
  'ご契約内容の確認プランお申込者契約日ご署名成約成果発生成果承認後払い確定完了承認済件ごと',
  '広告費（通過のみ）ここが成果地点（1件ごとに後払い）',
].join('');

/* ==========================================================================
   Canvas drawing helpers (Swiss: 0 radius, hairlines, vermilion signal)
   ========================================================================== */
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function txt(ctx, s, x, y, font, color, align = 'left', ls = 0) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  const hasLS = 'letterSpacing' in ctx;
  if (hasLS) ctx.letterSpacing = `${ls}px`;
  ctx.fillText(s, x, y);
  if (hasLS) ctx.letterSpacing = '0px';
}
function wrapTxt(ctx, s, x, y, maxW, lh, font, color) {
  ctx.font = font;
  const lines = [];
  let line = '';
  for (const ch of s) {
    const t = line + ch;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = ch;
    } else line = t;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => txt(ctx, l, x, y + i * lh, font, color));
  return lines.length;
}
function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function frameRect(ctx, x, y, w, h, color, lw = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw);
}
function hatch(ctx, x, y, w, h, color, step = 16) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let i = -h; i < w; i += step) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + h);
    ctx.lineTo(x + i + h, y);
    ctx.stroke();
  }
  ctx.restore();
}
function bars(ctx, x, y, widths, h, gap, color) {
  widths.forEach((w, i) => box(ctx, x, y + i * (h + gap), w, h, color));
}
function check(ctx, x, y, s, color, lw) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.52);
  ctx.lineTo(x + s * 0.38, y + s * 0.88);
  ctx.lineTo(x + s, y + s * 0.12);
  ctx.stroke();
}

function drawCardBase(ctx, step) {
  box(ctx, 0, 0, TW, TH, COL.bg);
  // faint architectural grid
  ctx.fillStyle = 'rgba(250,250,252,0.035)';
  for (let x = 64; x < TW; x += 64) ctx.fillRect(x, 0, 1, TH);
  for (let y = 64; y < TH; y += 64) ctx.fillRect(0, y, TW, 1);
  // header
  txt(ctx, `STEP ${step.idx}`, 64, 98, F(600, 30, EN), COL.sig, 'left', 4);
  txt(ctx, `${step.idx} / 04`, 960, 98, F(500, 28, EN), COL.muted, 'right', 2);
  txt(ctx, step.en, 64, 184, F(600, 62, EN), COL.ink, 'left', -1);
  txt(ctx, step.ja, 64, 240, F(500, 32), COL.muted);
  box(ctx, 64, 268, 896, 3, 'rgba(250,250,252,0.62)');
  // footer
  box(ctx, 64, 1196, 896, 2, 'rgba(250,250,252,0.18)');
  txt(ctx, '計測ポイント', 64, 1254, F(500, 26), COL.muted);
  txt(ctx, step.measure, 960, 1256, F(700, 32), COL.ink, 'right');
  // outer hairline
  frameRect(ctx, 0, 0, TW, TH, 'rgba(250,250,252,0.22)', 4);
}

function drawMedia(ctx, step) {
  drawCardBase(ctx, step);
  // 費用 ¥0 tag
  frameRect(ctx, 752, 134, 208, 64, COL.sig, 4);
  txt(ctx, '費用 ¥0', 856, 179, F(700, 32), COL.sig, 'center');

  // Editorial article (paper)
  box(ctx, 64, 300, 896, 430, COL.paper);
  box(ctx, 96, 332, 300, 366, '#d9dbe0');
  hatch(ctx, 96, 332, 300, 366, '#c6c9d0', 18);
  box(ctx, 176, 430, 140, 196, COL.sig);
  box(ctx, 156, 626, 180, 22, COL.paperInk);
  txt(ctx, '記事広告', 428, 362, F(700, 24), COL.sigInk);
  box(ctx, 540, 336, 52, 32, COL.paperInk);
  txt(ctx, 'PR', 566, 361, F(600, 20, EN), COL.paper, 'center');
  wrapTxt(ctx, '毎日の家事がラクになる。話題のアイテムを実際に試してみた', 428, 418, 500, 48, F(700, 34), COL.paperInk);
  bars(ctx, 428, 564, [500, 460, 480, 300], 14, 22, COL.bar);
  txt(ctx, '続きを読む →', 428, 712, F(700, 24), COL.paperInk);

  // SNS post (dark)
  box(ctx, 64, 760, 896, 410, COL.panel);
  frameRect(ctx, 64, 760, 896, 410, 'rgba(250,250,252,0.16)', 2);
  box(ctx, 96, 792, 76, 76, COL.sig);
  box(ctx, 118, 814, 32, 32, COL.paperInk);
  txt(ctx, 'インフルエンサー', 196, 824, F(700, 30), COL.ink);
  txt(ctx, '@creator ・ SNS投稿', 196, 862, F(500, 24), COL.muted);
  box(ctx, 846, 796, 82, 44, COL.sig);
  txt(ctx, '#PR', 887, 827, F(700, 24, EN), COL.paperInk, 'center');
  wrapTxt(ctx, '実際に使ってみた正直レビュー。気になった方はプロフィールのリンクからどうぞ。', 96, 932, 520, 44, F(500, 28), COL.ink);
  box(ctx, 650, 896, 278, 200, '#2a2b30');
  hatch(ctx, 650, 896, 278, 200, 'rgba(250,250,252,0.08)', 16);
  ctx.fillStyle = COL.sig;
  ctx.beginPath();
  ctx.arc(789, 996, 54, 0, Math.PI * 2);
  ctx.fill();
  // actions
  const ay = 1138;
  ctx.strokeStyle = COL.muted;
  ctx.lineWidth = 3;
  ctx.beginPath(); // heart
  ctx.moveTo(110, ay - 8);
  ctx.bezierCurveTo(96, ay - 26, 120, ay - 36, 110, ay - 22);
  ctx.bezierCurveTo(100, ay - 36, 124, ay - 26, 110, ay - 8);
  ctx.stroke();
  txt(ctx, 'いいね', 130, ay - 4, F(500, 24), COL.muted);
  frameRect(ctx, 262, ay - 30, 30, 24, COL.muted, 3);
  txt(ctx, 'コメント', 304, ay - 4, F(500, 24), COL.muted);
  ctx.beginPath(); // share arrow
  ctx.moveTo(470, ay - 6);
  ctx.lineTo(494, ay - 30);
  ctx.moveTo(480, ay - 30);
  ctx.lineTo(494, ay - 30);
  ctx.lineTo(494, ay - 16);
  ctx.stroke();
  txt(ctx, 'シェア', 506, ay - 4, F(500, 24), COL.muted);
}

function drawLP(ctx, step) {
  drawCardBase(ctx, step);
  // Browser frame
  box(ctx, 64, 300, 896, 560, COL.paper);
  box(ctx, 64, 300, 896, 52, '#dfe1e6');
  for (let i = 0; i < 3; i++) box(ctx, 88 + i * 26, 318, 16, 16, 'rgba(20,20,22,0.4)');
  box(ctx, 176, 312, 600, 28, '#fafafc');
  txt(ctx, 'LP — ランディングページ', 192, 334, F(500, 20), COL.paperMuted);
  txt(ctx, 'はじめての方へ、', 96, 420, F(700, 40), COL.paperInk);
  txt(ctx, '特別なご案内。', 96, 472, F(700, 40), COL.paperInk);
  bars(ctx, 96, 502, [400, 330], 14, 18, COL.bar);
  box(ctx, 560, 380, 368, 186, '#d9dbe0');
  hatch(ctx, 560, 380, 368, 186, '#c6c9d0', 18);
  box(ctx, 690, 420, 108, 120, COL.sig);
  // CTA
  box(ctx, 96, 596, 832, 86, COL.sig);
  txt(ctx, '今すぐ申し込む  →', 512, 652, F(700, 34), COL.paperInk, 'center');
  // Form
  txt(ctx, '申込フォーム', 96, 736, F(700, 24), COL.paperMuted);
  frameRect(ctx, 96, 752, 400, 72, COL.paperInk, 3);
  txt(ctx, 'お名前', 116, 798, F(500, 24), COL.dim);
  frameRect(ctx, 520, 752, 408, 72, COL.paperInk, 3);
  txt(ctx, 'メールアドレス', 540, 798, F(500, 24), COL.dim);

  // Tracking tag
  box(ctx, 64, 890, 896, 280, '#0d0e10');
  frameRect(ctx, 64, 890, 896, 280, 'rgba(250,250,252,0.2)', 2);
  txt(ctx, 'アフィリエイト計測タグ', 96, 942, F(700, 26), COL.ink);
  ctx.fillStyle = COL.sig;
  ctx.fillRect(782, 922, 14, 14);
  txt(ctx, '計測中', 928, 942, F(600, 24), COL.sig, 'right');
  txt(ctx, '<!-- 申込完了ページ -->', 96, 1004, F(500, 26, MONO), COL.dim);
  txt(ctx, '<script', 96, 1048, F(600, 26, MONO), COL.sig);
  ctx.font = F(600, 26, MONO);
  const sw = ctx.measureText('<script ').width;
  txt(ctx, 'src="https://…/tag.js">', 96 + sw, 1048, F(500, 26, MONO), '#c7cbd3');
  txt(ctx, '</script>', 96, 1092, F(600, 26, MONO), COL.sig);
  txt(ctx, '→ 申込完了ページで成果を自動計測', 96, 1146, F(600, 24), COL.ink);
}

function drawVisit(ctx, step) {
  drawCardBase(ctx, step);
  // Calendar
  box(ctx, 64, 300, 896, 500, COL.paper);
  txt(ctx, '予約カレンダー', 96, 352, F(700, 30), COL.paperInk);
  txt(ctx, '‹   ›', 928, 352, F(600, 30, EN), COL.paperInk, 'right');
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  const cw = 832 / 7;
  days.forEach((d, i) => txt(ctx, d, 96 + cw * i + cw / 2, 404, F(500, 22), COL.dim, 'center'));
  const booked = new Set([5, 9, 12, 16, 19, 23, 26, 30]);
  const offset = 3;
  for (let n = 1; n <= 31; n++) {
    const k = n + offset - 1;
    const col = k % 7;
    const row = Math.floor(k / 7);
    const x = 96 + col * cw;
    const y = 422 + row * 74;
    if (n === 20) {
      box(ctx, x + 6, y + 4, cw - 12, 62, COL.sig);
      txt(ctx, String(n), x + cw / 2, y + 46, F(600, 26, EN), COL.paperInk, 'center');
    } else if (booked.has(n)) {
      box(ctx, x + 6, y + 4, cw - 12, 62, COL.paperInk);
      txt(ctx, String(n), x + cw / 2, y + 46, F(500, 26, EN), COL.paper, 'center');
    } else {
      txt(ctx, String(n), x + cw / 2, y + 46, F(500, 26, EN), COL.paperInk, 'center');
    }
  }
  // Time slots
  box(ctx, 64, 828, 520, 222, COL.panel);
  frameRect(ctx, 64, 828, 520, 222, 'rgba(250,250,252,0.16)', 2);
  txt(ctx, '時間帯', 96, 872, F(700, 24), COL.muted);
  const slots = [['10:00', '予約済', COL.muted], ['11:30', '選択中', COL.sig], ['14:00', '予約済', COL.muted]];
  slots.forEach(([t, s, c], i) => {
    const y = 922 + i * 50;
    txt(ctx, t, 96, y, F(600, 28, EN), COL.ink);
    txt(ctx, s, 552, y, F(600, 24), c, 'right');
    if (i < 2) box(ctx, 96, y + 16, 456, 1, 'rgba(250,250,252,0.14)');
  });
  // Check-in
  box(ctx, 604, 828, 356, 222, COL.sig);
  check(ctx, 636, 858, 64, COL.paperInk, 10);
  txt(ctx, '来店確認', 636, 978, F(700, 34), COL.paperInk);
  txt(ctx, 'チェックイン完了', 636, 1020, F(500, 24), COL.paperInk);
  // HOT PEPPER BEAUTY sync
  box(ctx, 64, 1074, 896, 98, '#1a1b1f');
  frameRect(ctx, 64, 1074, 896, 98, 'rgba(250,250,252,0.3)', 2);
  txt(ctx, 'HOT PEPPER BEAUTY 連携', 96, 1114, F(700, 26), COL.ink);
  txt(ctx, '予約データを同期し、重複予約を防止', 96, 1152, F(500, 22), COL.muted);
  // sync arrows
  ctx.strokeStyle = COL.sig;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(810, 1106);
  ctx.lineTo(900, 1106);
  ctx.lineTo(884, 1094);
  ctx.moveTo(900, 1138);
  ctx.lineTo(810, 1138);
  ctx.lineTo(826, 1150);
  ctx.stroke();
}

function drawContract(ctx, step) {
  drawCardBase(ctx, step);
  // Document
  box(ctx, 64, 300, 896, 560, COL.paper);
  txt(ctx, 'ご契約内容の確認', 96, 358, F(700, 34), COL.paperInk);
  const rows = ['プラン', 'お申込者', '契約日'];
  rows.forEach((r, i) => {
    const y = 404 + i * 62;
    box(ctx, 96, y, 832, 1, 'rgba(20,20,22,0.2)');
    txt(ctx, r, 96, y + 42, F(500, 22), COL.dim);
    box(ctx, 300, y + 24, [340, 260, 200][i], 16, COL.bar);
  });
  box(ctx, 96, 590, 832, 1, 'rgba(20,20,22,0.2)');
  txt(ctx, 'ご署名', 96, 640, F(500, 22), COL.dim);
  ctx.strokeStyle = COL.paperInk;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(120, 760);
  ctx.bezierCurveTo(170, 660, 220, 790, 260, 720);
  ctx.bezierCurveTo(300, 650, 330, 780, 380, 730);
  ctx.bezierCurveTo(420, 690, 470, 740, 540, 700);
  ctx.stroke();
  ctx.lineCap = 'butt';
  box(ctx, 96, 800, 520, 2, COL.paperInk);
  // stamp
  ctx.save();
  ctx.translate(790, 708);
  ctx.rotate(-0.12);
  frameRect(ctx, -96, -96, 192, 192, COL.sigInk, 8);
  txt(ctx, '成約', 0, 22, F(700, 64), COL.sigInk, 'center');
  txt(ctx, 'CONTRACT', 0, 70, F(600, 20, EN), COL.sigInk, 'center', 3);
  ctx.restore();

  // Approval stepper
  box(ctx, 64, 890, 896, 280, COL.panel);
  frameRect(ctx, 64, 890, 896, 280, 'rgba(250,250,252,0.16)', 2);
  box(ctx, 111, 950, 2, 150, 'rgba(250,250,252,0.3)');
  const st = [
    ['成果発生', '完了', false],
    ['成果承認', '承認済', false],
    ['後払い確定', '¥ 1件ごと', true],
  ];
  st.forEach(([a, b, on], i) => {
    const y = 948 + i * 76;
    box(ctx, 96, y - 30, 32, 32, on ? COL.sig : COL.ink);
    if (!on) check(ctx, 102, y - 24, 20, COL.paperInk, 4);
    txt(ctx, a, 152, y, F(700, 30), on ? COL.sig : COL.ink);
    txt(ctx, b, 928, y, F(600, 26), on ? COL.sig : COL.muted, 'right');
  });
}

const DRAW = [drawMedia, drawLP, drawVisit, drawContract];

function drawPassBadge() {
  const c = makeCanvas(1024, 150);
  const ctx = c.getContext('2d');
  box(ctx, 0, 0, 1024, 150, '#222327');
  frameRect(ctx, 0, 0, 1024, 150, 'rgba(250,250,252,0.4)', 4);
  box(ctx, 52, 59, 32, 32, COL.muted);
  txt(ctx, '広告費 ¥0（通過のみ）', 112, 96, F(700, 50), COL.ink);
  return c;
}
function drawGateLabel() {
  const c = makeCanvas(1024, 210);
  const ctx = c.getContext('2d');
  box(ctx, 0, 0, 1024, 210, COL.sig);
  txt(ctx, 'CONVERSION POINT', 48, 62, F(600, 28, EN), COL.paperInk, 'left', 5);
  txt(ctx, 'ここが成果地点（1件ごとに後払い）', 48, 160, F(700, 52), COL.paperInk);
  return c;
}

/* ==========================================================================
   Boot
   ========================================================================== */
async function ensureFonts() {
  if (!document.fonts || !document.fonts.load) return;
  const loads = [400, 500, 700].map((w) => document.fonts.load(`${w} 32px "Noto Sans JP"`, TEXTURE_TEXT));
  [500, 600].forEach((w) => loads.push(document.fonts.load(`${w} 32px "Inter"`, 'STEP 0123456789 MEDIA & SNS LP WEB VISIT CONTRACT / PR # @ ¥ :')));
  await Promise.race([
    Promise.allSettled(loads),
    new Promise((r) => window.setTimeout(r, 2500)),
  ]);
}

async function boot() {
  const [THREE, { RoomEnvironment }] = await Promise.all([
    import('three'),
    import('./vendor/RoomEnvironment.js'),
    ensureFonts(),
  ]);

  let reduced = reduceMQ.matches;
  const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
  const isCoarse = () => window.matchMedia('(pointer: coarse)').matches;
  let mobile = isMobile();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x111215, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111215);
  scene.fog = new THREE.Fog(0x111215, 14, 30);

  /* Studio environment for the plates' metallic edges (disposed after bake) */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.55;
  envScene.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 80);
  camera.position.set(0, 0, 14);

  const key = new THREE.DirectionalLight(0xfff5ec, 1.6);
  key.position.set(-4, 7, 10);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xfd6262, 2.2);
  rim.position.set(8, 3, -6);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xdce4ff, 0x161214, 0.5));

  const stage = new THREE.Group();
  scene.add(stage);

  /* Floor grid receding into the dark */
  const gridPts = [];
  for (let i = -16; i <= 16; i += 1.6) gridPts.push(i, -3.1, -14, i, -3.1, 6);
  for (let z = -14; z <= 6; z += 1.6) gridPts.push(-16, -3.1, z, 16, -3.1, z);
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3));
  const grid = new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05 }));
  stage.add(grid);

  /* ---------------- Plates ---------------- */
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const texFrom = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    return t;
  };

  const bezel = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.32, metalness: 0.7 });
  const slabGeo = new THREE.BoxGeometry(CW + 0.06, CH + 0.06, 0.07);
  const slabEdges = new THREE.EdgesGeometry(slabGeo);
  const faceGeo = new THREE.PlaneGeometry(CW, CH);
  const passTex = texFrom(drawPassBadge());
  const BADGE_W = CW * 0.92;
  const BADGE_H = BADGE_W * (150 / 1024);
  const badgeGeo = new THREE.PlaneGeometry(BADGE_W, BADGE_H);

  const cards = [];
  const hitMeshes = [];
  STEPS.forEach((step, i) => {
    const c = makeCanvas(TW, TH);
    DRAW[i](c.getContext('2d'), step);
    const group = new THREE.Group();
    const slab = new THREE.Mesh(slabGeo, bezel);
    group.add(slab);
    const faceMat = new THREE.MeshBasicMaterial({ map: texFrom(c), toneMapped: false, fog: false, transparent: true });
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.z = 0.037;
    face.userData.cardIndex = i;
    group.add(face);
    hitMeshes.push(face);
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xfafafc, transparent: true, opacity: 0.22 });
    group.add(new THREE.LineSegments(slabEdges, edgeMat));
    const badgeMat = new THREE.MeshBasicMaterial({ map: passTex, toneMapped: false, fog: false, transparent: true, opacity: 0 });
    const badge = new THREE.Mesh(badgeGeo, badgeMat);
    badge.position.set(CW / 2 - BADGE_W / 2, -CH / 2 - 0.12 - BADGE_H / 2, 0.04);
    group.add(badge);
    stage.add(group);
    cards.push({
      i,
      group,
      faceMat,
      edgeMat,
      badgeMat,
      base: null,
      focusPose: null,
      // animated state
      pos: new THREE.Vector3(),
      rot: new THREE.Euler(),
      scale: 1,
      tone: 1,
      alpha: 1,
      badge: 0,
      hover: 0,
      phase: i * 1.37 + 0.4,
    });
  });
  stat.cards = cards.length;

  /* ---------------- Lock-on indicator (vermilion 3D frame + label) ---------------- */
  const sigMat = new THREE.MeshBasicMaterial({ color: 0xfd6262, toneMapped: false, fog: false, transparent: true });
  const lock = new THREE.Group();
  const FX = CW / 2 + 0.075;
  const FY = CH / 2 + 0.075;
  const T = 0.034;
  const bar = (w, h) => new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), sigMat);
  const frameBars = [bar(FX * 2 + T, T), bar(FX * 2 + T, T), bar(T, FY * 2 + T), bar(T, FY * 2 + T)];
  frameBars[0].position.set(0, FY, 0.03);
  frameBars[1].position.set(0, -FY, 0.03);
  frameBars[2].position.set(-FX, 0, 0.03);
  frameBars[3].position.set(FX, 0, 0.03);
  const frameG = new THREE.Group();
  frameBars.forEach((b) => frameG.add(b));
  lock.add(frameG);
  // corner brackets (converge = "lock on")
  const corners = [];
  const L = 0.3;
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
    const g = new THREE.Group();
    const h = bar(L, 0.05);
    h.position.set(-sx * (L / 2 - 0.025), 0, 0);
    const v = bar(0.05, L);
    v.position.set(0, -sy * (L / 2 - 0.025), 0);
    g.add(h, v);
    g.userData.s = [sx, sy];
    lock.add(g);
    corners.push(g);
  });
  const labelTex = texFrom(drawGateLabel());
  const LABEL_W = CW * 1.12;
  const LABEL_H = LABEL_W * (210 / 1024);
  const labelMat = new THREE.MeshBasicMaterial({ map: labelTex, toneMapped: false, fog: false, transparent: true });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(LABEL_W, LABEL_H), labelMat);
  label.position.set(-FX - T / 2 + LABEL_W / 2, FY + 0.1 + LABEL_H / 2, 0.05);
  lock.add(label);

  /* ---------------- Light path (rail + vermilion run) ---------------- */
  const railMat = new THREE.MeshBasicMaterial({ color: 0xfafafc, transparent: true, opacity: 0.16, toneMapped: false, fog: false });
  const runMat = new THREE.MeshBasicMaterial({ color: 0xfd6262, toneMapped: false, fog: false });
  let rail = null;
  let run = null;
  let runCurve = null;
  const RUN_SEG = 180;
  const RUN_RAD = 8;
  const headGeo = new THREE.SphereGeometry(0.07, 16, 16);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xffd9d9, toneMapped: false, fog: false });
  const head = new THREE.Mesh(headGeo, headMat);
  stage.add(head);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xff8a84, toneMapped: false, fog: false });
  const pulses = Array.from({ length: 4 }, (_, k) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), pulseMat);
    stage.add(m);
    return { m, off: k / 4 };
  });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfd6262, transparent: true, opacity: 0, toneMapped: false, fog: false, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 48), ringMat);
  stage.add(ring);
  const srcMat = new THREE.MeshBasicMaterial({ color: 0xfd6262, toneMapped: false, fog: false });
  const src = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), srcMat);
  stage.add(src);

  /* ---------------- Layout (deck receding into depth) ---------------- */
  const LAYOUTS = {
    desktop: {
      step: new THREE.Vector3(2.2, 0.36, -1.3),
      rot: new THREE.Euler(0.03, -0.3, 0),
      focusZ: 2.7,
      pull: 0.84,
      lift: 0.16,
      fov: 30,
    },
    mobile: {
      step: new THREE.Vector3(1.3, 0.5, -1.75),
      rot: new THREE.Euler(0.04, -0.34, 0),
      focusZ: 2.9,
      pull: 0.62,
      lift: 0.2,
      fov: 34,
    },
  };
  let lay = LAYOUTS.desktop;
  let gateIdx = GATE_INDEX[hero.dataset.gate] || 1;

  const dummy = new THREE.Object3D();
  function poseOf(i, focused) {
    const b = cards[i].base;
    if (!focused) return { pos: b.pos.clone(), rot: b.rot.clone(), scale: 1 };
    const pos = new THREE.Vector3(b.pos.x * lay.pull - 0.1, b.pos.y + lay.lift, lay.focusZ);
    return { pos, rot: new THREE.Euler(0, -0.06, 0), scale: 1.08 };
  }

  function computeBases() {
    cards.forEach((c, i) => {
      const k = i - 1.5;
      c.base = {
        pos: new THREE.Vector3(lay.step.x * k, lay.step.y * k, lay.step.z * k),
        rot: lay.rot.clone(),
      };
    });
  }

  function stateOf(i) {
    if (i === gateIdx) return 'gate';
    return i < gateIdx ? 'pass' : 'after';
  }

  function railPoint(pose, yOff, zOff) {
    dummy.position.copy(pose.pos);
    dummy.rotation.copy(pose.rot);
    dummy.scale.setScalar(pose.scale);
    dummy.updateMatrix();
    return new THREE.Vector3(0, yOff, zOff).applyMatrix4(dummy.matrix);
  }

  function rebuildPaths() {
    const poses = cards.map((_, i) => poseOf(i, i === gateIdx));
    const under = -CH / 2 - 0.12 - BADGE_H - 0.2;
    const start = railPoint(poses[0], under, 0.25).add(new THREE.Vector3(-CW * 0.75, -0.05, 0.35));
    const allPts = [start];
    poses.forEach((p) => allPts.push(railPoint(p, under, 0.2)));
    const runPts = [start];
    for (let i = 0; i < gateIdx; i++) runPts.push(railPoint(poses[i], under, 0.2));
    const g = poses[gateIdx];
    const gBottom = railPoint(g, -FY - 0.02, 0.06);
    const gApproach = railPoint(g, -FY - 0.55, 0.3);
    runPts.push(gApproach, gBottom);

    if (rail) { stage.remove(rail); rail.geometry.dispose(); }
    if (run) { stage.remove(run); run.geometry.dispose(); }
    const railCurve = new THREE.CatmullRomCurve3(allPts, false, 'centripetal');
    rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 160, 0.008, 6, false), railMat);
    stage.add(rail);
    runCurve = new THREE.CatmullRomCurve3(runPts, false, 'centripetal');
    run = new THREE.Mesh(new THREE.TubeGeometry(runCurve, RUN_SEG, 0.022, RUN_RAD, false), runMat);
    stage.add(run);
    src.position.copy(start);
  }

  /* ---------------- Gate state + animation clock ---------------- */
  let elapsed = 0;
  let gateT0 = -10; // when the current gate was chosen (elapsed seconds)
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
  const easeIO = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  function attachLock() {
    const g = cards[gateIdx].group;
    if (lock.parent !== g) {
      if (lock.parent) lock.parent.remove(lock);
      g.add(lock);
    }
  }

  function setGate(key, instant) {
    const idx = GATE_INDEX[key];
    if (!idx) return;
    const changed = idx !== gateIdx;
    gateIdx = idx;
    stat.gate = key;
    stat.gateIndex = idx;
    attachLock();
    rebuildPaths();
    if (instant || reduced) gateT0 = -10;
    else if (changed || gateT0 < 0) gateT0 = elapsed;
    requestRender();
  }

  /* ---------------- Sizing: fit the stage into the hero zone ---------------- */
  let dprCap = mobile || isCoarse() ? 1.5 : 1.75;
  let dpr = Math.min(window.devicePixelRatio || 1, dprCap);
  let width = 1;
  let height = 1;
  let camDist = 14;
  const lookTarget = new THREE.Vector3();
  const fitCam = new THREE.PerspectiveCamera();
  const _v = new THREE.Vector3();

  function stageCornerPoints() {
    const pts = [];
    const add = (pose, xs, ys) => {
      dummy.position.copy(pose.pos);
      dummy.rotation.copy(pose.rot);
      dummy.scale.setScalar(pose.scale);
      dummy.updateMatrix();
      xs.forEach((x) => ys.forEach((y) => pts.push(new THREE.Vector3(x, y, 0).applyMatrix4(dummy.matrix))));
    };
    const top = CH / 2 + 0.1 + LABEL_H + 0.06;
    const bottom = -CH / 2 - 0.12 - BADGE_H - 0.3;
    cards.forEach((_, i) => {
      add(poseOf(i, false), [-CW / 2 - 0.2, CW / 2 + 0.2], [bottom, top * 0.75]);
      add(poseOf(i, true), [-CW / 2 - 0.12, CW / 2 + 0.12], [-CH / 2 - 0.4, top]);
    });
    // light source on the left of STEP 01
    pts.push(railPoint(poseOf(0, false), bottom, 0.2).add(new THREE.Vector3(-CW * 0.8, 0, 0.35)));
    return pts;
  }

  function applyLayout() {
    mobile = isMobile();
    lay = mobile ? LAYOUTS.mobile : LAYOUTS.desktop;
    computeBases();
    dprCap = mobile || isCoarse() ? 1.5 : 1.75;
    dpr = Math.min(window.devicePixelRatio || 1, dprCap);

    const hr = hero.getBoundingClientRect();
    width = Math.max(1, Math.round(hr.width));
    height = Math.max(1, Math.round(hr.height));
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    stat.dpr = dpr;

    // zone rect relative to the hero
    let zx = width * 0.7, zy = height * 0.4, zw = width * 0.5, zh = height * 0.6;
    if (zoneEl) {
      const zr = zoneEl.getBoundingClientRect();
      if (zr.width > 10 && zr.height > 10) {
        zx = zr.left - hr.left + zr.width / 2;
        zy = zr.top - hr.top + zr.height / 2;
        zw = zr.width;
        zh = zr.height;
      }
    }

    // iterate camera distance until the projected stage fits the zone
    camera.fov = lay.fov;
    fitCam.fov = lay.fov;
    fitCam.aspect = width / height;
    fitCam.near = 0.5;
    fitCam.far = 80;
    fitCam.updateProjectionMatrix();
    const pts = stageCornerPoints();
    let d = 14;
    let box2 = null;
    for (let it = 0; it < 6; it++) {
      fitCam.position.set(0, 0, d);
      fitCam.lookAt(0, 0, 0);
      fitCam.updateMatrixWorld();
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of pts) {
        _v.copy(p).project(fitCam);
        const px = (_v.x + 1) * 0.5 * width;
        const py = (1 - _v.y) * 0.5 * height;
        minX = Math.min(minX, px); maxX = Math.max(maxX, px);
        minY = Math.min(minY, py); maxY = Math.max(maxY, py);
      }
      box2 = { minX, maxX, minY, maxY };
      const k = Math.max((maxX - minX) / (zw * 0.96), (maxY - minY) / (zh * 0.96));
      if (Math.abs(k - 1) < 0.01) break;
      d *= k;
    }
    camDist = d;
    const bcx = (box2.minX + box2.maxX) / 2;
    const bcy = (box2.minY + box2.maxY) / 2;
    camera.aspect = width / height;
    camera.setViewOffset(width, height, bcx - zx, bcy - zy, width, height);
    camera.updateProjectionMatrix();
    scene.fog.near = d + 3;
    scene.fog.far = d + 22;
    rebuildPaths();
    attachLock();
  }

  /* ---------------- Pointer, raycast, scroll ---------------- */
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(9, 9);
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, inside: false };
  let hoveredIdx = -1;
  let downPos = null;

  const updatePointer = (e) => {
    const r = hero.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
    pointer.tx = Math.max(-1, Math.min(1, nx));
    pointer.ty = Math.max(-1, Math.min(1, ny));
    pointer.inside = nx >= -1 && nx <= 1 && ny >= -1 && ny <= 1;
    pointerNDC.set(nx, ny);
  };
  window.addEventListener('pointermove', (e) => {
    updatePointer(e);
    if (reduced) {
      // still mode: hover feedback without a loop
      const h = pickCard();
      if (h !== hoveredIdx) {
        hoveredIdx = h;
        stat.hoveredIndex = h;
        setFocusLabel(h);
        hero.classList.toggle('is-card-hover', h >= 1);
      }
    }
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    pointer.inside = false;
    pointer.tx = 0;
    pointer.ty = 0;
    pointerNDC.set(9, 9);
  });

  const uiTarget = (t) => t && t.closest && t.closest('a, button, input, label, select, textarea, [data-hero-console]');

  function pickCard() {
    if (!liveShown) return -1;
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    return hits.length ? hits[0].object.userData.cardIndex : -1;
  }

  hero.addEventListener('pointerdown', (e) => {
    downPos = uiTarget(e.target) ? null : { x: e.clientX, y: e.clientY };
  }, { passive: true });

  let tapBoost = 0;
  hero.addEventListener('pointerup', (e) => {
    if (!downPos) return;
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    downPos = null;
    if (dist > 10) return; // scroll drag, not a tap
    if (uiTarget(e.target)) return;
    updatePointer(e);
    const idx = pickCard();
    if (idx >= 1) {
      const keyName = STEPS[idx].key;
      const input = hero.querySelector(`input[name="hero-gate"][value="${keyName}"]`);
      if (input && !input.checked) {
        input.checked = true;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (input) {
        gateT0 = reduced ? -10 : elapsed; // replay the run on the same gate
        requestRender();
      }
    } else if (idx === 0) {
      tapBoost = 1;
    }
  }, { passive: true });

  const getScrollProgress = () => {
    const h = hero.offsetHeight || window.innerHeight || 1;
    return Math.max(0, Math.min(1.2, window.scrollY / h));
  };

  function setFocusLabel(idx) {
    if (!focusEl || !focusIdxEl || !focusNameEl) return;
    if (idx >= 0 && STEPS[idx]) {
      focusIdxEl.textContent = `STEP ${STEPS[idx].idx}`;
      focusNameEl.textContent = idx >= 1 ? `${STEPS[idx].hover} — クリックで成果地点に` : STEPS[idx].hover;
      focusEl.classList.add('is-active');
    } else {
      focusEl.classList.remove('is-active');
    }
  }

  /* ---------------- Gates: visibility & context ---------------- */
  let cvVisible = true;
  let ioVisible = true;
  let tabVisible = !document.hidden;
  let contextLost = false;
  let liveShown = false;
  let raf = 0;
  let lastTs = 0;
  let slowFrames = 0;
  let smoothAvgMs = 16.6;

  const canRun = () => cvVisible && ioVisible && tabVisible && !contextLost && !reduced;

  function showCanvasOnce() {
    if (liveShown || contextLost) return;
    liveShown = true;
    hero.classList.add('is-gl-live');
  }

  /* ---------------- Frame ---------------- */
  const _q = new THREE.Quaternion();
  const _qt = new THREE.Quaternion();
  const _e = new THREE.Euler();

  function renderFrame(t, dt, snap) {
    const lerpK = snap ? 1 : 1 - Math.exp(-dt * 4.5);
    pointer.x += (pointer.tx - pointer.x) * lerpK;
    pointer.y += (pointer.ty - pointer.y) * lerpK;
    tapBoost = Math.max(0, tapBoost - dt * 1.6);
    const sc = snap ? 0 : getScrollProgress();

    // camera: gentle parallax around the fitted framing
    const px = reduced ? 0 : pointer.x;
    const py = reduced ? 0 : pointer.y;
    camera.position.set(px * camDist * 0.045, py * camDist * 0.03 - sc * 0.6, camDist - sc * 1.2);
    lookTarget.set(0, -sc * 0.35, 0);
    camera.lookAt(lookTarget);

    // hover (fine pointer, live mode)
    if (!reduced && pointer.inside && !mobile) {
      const h = pickCard();
      if (h !== hoveredIdx) {
        hoveredIdx = h;
        stat.hoveredIndex = h;
        setFocusLabel(h);
        hero.classList.toggle('is-card-hover', h >= 1);
      }
    } else if (!reduced && hoveredIdx !== -1) {
      hoveredIdx = -1;
      stat.hoveredIndex = -1;
      setFocusLabel(-1);
      hero.classList.remove('is-card-hover');
    }

    const since = gateT0 < 0 ? 99 : t - gateT0;
    const k = snap ? 1 : 1 - Math.exp(-dt * 5.2);
    stat.focus = [];
    stat.cardZ = [];

    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const st = stateOf(i);
      const pose = poseOf(i, st === 'gate');
      // pose lerp
      c.pos.lerp(pose.pos, k);
      _q.setFromEuler(c.rot);
      _qt.setFromEuler(pose.rot);
      _q.slerp(_qt, k);
      c.rot.setFromQuaternion(_q);
      c.scale += (pose.scale - c.scale) * k;
      const tone = st === 'gate' ? 1 : st === 'pass' ? 0.5 : 0.3;
      const alpha = st === 'after' ? 0.55 : 1;
      c.tone += (tone - c.tone) * k;
      c.alpha += (alpha - c.alpha) * k;
      c.badge += ((st === 'pass' ? 1 : 0) - c.badge) * k;
      c.hover += ((i === hoveredIdx && i >= 1 && st !== 'gate' ? 1 : 0) - c.hover) * (snap ? 1 : 1 - Math.exp(-dt * 8));

      const bob = reduced ? 0 : Math.sin(t * 0.7 + c.phase) * 0.035;
      c.group.position.set(c.pos.x, c.pos.y + bob, c.pos.z + c.hover * 0.22 + (i === 0 ? tapBoost * 0.25 : 0));
      _e.set(c.rot.x - (reduced ? 0 : py * 0.03), c.rot.y + (reduced ? 0 : px * 0.05), c.rot.z);
      c.group.rotation.copy(_e);
      c.group.scale.setScalar(c.scale);

      const tv = c.tone + c.hover * 0.25;
      c.faceMat.color.setRGB(tv, tv, tv);
      c.faceMat.opacity = c.alpha;
      c.edgeMat.opacity = (st === 'after' ? 0.12 : 0.24) + c.hover * 0.4;
      c.edgeMat.color.setHex(c.hover > 0.3 ? 0xfd6262 : 0xfafafc);
      c.badgeMat.opacity = c.badge;
      stat.focus.push(+c.tone.toFixed(2));
      stat.cardZ.push(+c.group.position.z.toFixed(2));
      if (stat.frames % 10 === 0 || snap) {
        c.group.updateMatrixWorld();
        _v.set(0, 0, 0.04).applyMatrix4(c.group.matrixWorld).project(camera);
        const hr = hero.getBoundingClientRect();
        stat.screen[i] = { x: Math.round(hr.left + (_v.x + 1) * 0.5 * width), y: Math.round(hr.top + (1 - _v.y) * 0.5 * height) };
      }
    }

    // lock-on: corners converge, frame + label fade in
    const lockT = snap ? 1 : ease((since - 0.18) / 0.55);
    stat.lockT = +lockT.toFixed(3);
    const spread = (1 - lockT) * 0.9;
    corners.forEach((g) => {
      const [sx, sy] = g.userData.s;
      g.position.set(sx * (FX + 0.1 + spread), sy * (FY + 0.1 + spread), 0.04);
    });
    const pathT = snap ? 1 : easeIO((since - 0.05) / 1.0);
    stat.pathT = +pathT.toFixed(3);
    const landed = pathT >= 1;
    sigMat.opacity = Math.min(1, lockT * 1.1);
    frameG.scale.setScalar(1 + (1 - lockT) * 0.08);
    labelMat.opacity = ease((since - 0.5) / 0.4) * (snap ? 0 : 1) + (snap ? 1 : 0);

    // vermilion run: draw progressively from STEP 01 to the gate
    if (run && runCurve) {
      const total = RUN_SEG * RUN_RAD * 6;
      const segs = Math.max(0, Math.floor(RUN_SEG * pathT));
      run.geometry.setDrawRange(0, Math.min(total, segs * RUN_RAD * 6));
      runCurve.getPointAt(Math.max(0.0001, Math.min(1, pathT)), _v);
      head.position.copy(_v);
      head.visible = pathT > 0.001 && !landed;
      // impact ring on landing
      const ip = (since - 1.05) / 0.75;
      if (!snap && ip > 0 && ip < 1) {
        runCurve.getPointAt(1, _v);
        ring.position.copy(_v);
        ring.quaternion.copy(camera.quaternion);
        ring.scale.setScalar(1 + ip * 4.5);
        ringMat.opacity = (1 - ip) * 0.9;
      } else {
        ringMat.opacity = 0;
      }
      // traffic pulses once landed
      pulses.forEach((p) => {
        p.m.visible = landed && !reduced;
        if (!p.m.visible) return;
        const u = (p.off + t * 0.22) % 1;
        runCurve.getPointAt(u, _v);
        p.m.position.copy(_v);
      });
    }
    src.rotation.set(t * 0.6, t * 0.8, 0);

    renderer.render(scene, camera);
    stat.frames++;
    showCanvasOnce();
  }

  function loop(ts) {
    if (!canRun()) {
      raf = 0;
      stat.running = false;
      return;
    }
    raf = window.requestAnimationFrame(loop);
    const rawDt = lastTs ? ts - lastTs : 16.6;
    lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, rawDt / 1000));
    elapsed += dt;

    // adaptive DPR (down under sustained load, back up when smooth)
    smoothAvgMs = smoothAvgMs * 0.92 + Math.min(60, rawDt) * 0.08;
    if (stat.frames > 30 && stat.frames % 45 === 0) {
      if (smoothAvgMs > 28 && dpr > 1.0) {
        slowFrames++;
        if (slowFrames >= 2) {
          dpr = Math.max(1.0, +(dpr - 0.25).toFixed(2));
          renderer.setPixelRatio(dpr);
          stat.dpr = dpr;
          slowFrames = 0;
        }
      } else if (smoothAvgMs < 17.5 && dpr < dprCap) {
        dpr = Math.min(dprCap, +(dpr + 0.25).toFixed(2));
        renderer.setPixelRatio(dpr);
        stat.dpr = dpr;
      } else {
        slowFrames = 0;
      }
    }
    renderFrame(elapsed, dt, false);
  }

  function renderStill() {
    if (contextLost) return;
    if (cvVisible && ioVisible && tabVisible) renderFrame(elapsed, 0.016, true);
  }

  function requestRender() {
    if (reduced) renderStill();
    else syncRunState();
  }

  function syncRunState() {
    if (contextLost) {
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      stat.running = false;
      return;
    }
    if (reduced) {
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      stat.running = false;
      stat.mode = 'still';
      renderStill();
      return;
    }
    if (canRun()) {
      stat.mode = 'live';
      if (!raf) {
        lastTs = 0;
        stat.running = true;
        raf = window.requestAnimationFrame(loop);
      }
    } else if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
      stat.running = false;
    }
  }

  /* Visibility & lifecycle hooks (each tracks its own flag) */
  hero.addEventListener('contentvisibilityautostatechange', (e) => {
    cvVisible = !e.skipped;
    syncRunState();
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        ioVisible = !!(entries[0] && entries[0].isIntersecting);
        syncRunState();
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(hero);
  }
  document.addEventListener('visibilitychange', () => {
    tabVisible = !document.hidden;
    syncRunState();
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    liveShown = false;
    hero.classList.remove('is-gl-live');
    syncRunState();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    applyLayout();
    syncRunState();
  });
  const onReduceChange = (e) => {
    reduced = e.matches;
    if (reduced) gateT0 = -10;
    syncRunState();
  };
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', onReduceChange);

  // the hero console (main.js) owns the selection; we follow it
  hero.addEventListener('jass:herogate', (e) => {
    setGate(e.detail && e.detail.gate, false);
  });

  let resizeTimer = 0;
  const relayout = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      applyLayout();
      if (reduced) renderStill();
    }, 120);
  };
  window.addEventListener('resize', relayout);
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(hero);

  /* Kickoff — start fully settled on the current gate (no run on first paint) */
  applyLayout();
  stat.gate = Object.keys(GATE_INDEX).find((kk) => GATE_INDEX[kk] === gateIdx) || 'web';
  stat.gateIndex = gateIdx;
  attachLock();
  stat.ok = true;
  renderFrame(0, 0.016, true);
  if (!reduced) gateT0 = 0.0; // play the light run once on entry
  window.__hero3dApi = { setGate, applyLayout };
  syncRunState();
}
