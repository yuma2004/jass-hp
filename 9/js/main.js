/* ==========================================================================
   JASS, inc. — Variant 09 v3 / Swiss Kinetic Editorial (definitive)
   Vanilla JS · zero dependencies · raw WebGL2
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
     Hero — raw WebGL2 fragment shader
     An obsidian architectural room; a frosted-glass / obsidian prism floats
     in it. One vermilion beam enters and leaves as TWO amplified beams
     (1 → 2). Fresnel rim light, floor reflection, caustics, film grain.
     Pointer moves only the light source and the refraction angle; scroll
     dollies the camera into the light. The photograph stays underneath as
     poster + fallback (no WebGL2, reduced motion, context loss).
     ------------------------------------------------------------------ */
  const HERO_VS = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

  const HERO_FS = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uRo;
uniform vec3 uTa;
uniform float uFoc;
uniform vec3 uP;
uniform mat3 uPR;
uniform vec3 uA;
uniform vec3 uE;
uniform vec3 uX;
uniform vec3 uH1;
uniform vec3 uH2;
uniform float uIn;
out vec4 fragColor;

const vec3 SIG = vec3(0.98, 0.122, 0.122);   // #fd6262 in linear light
const vec3 HOT = vec3(1.0, 0.78, 0.72);
const vec3 ROOM = vec3(7.5, 4.0, 12.0);       // half extents of the hall (x, ceiling, back)
const float FLOOR = -1.25;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float sdPrism(vec3 p) {
  p = uPR * (p - uP);
  vec3 q = abs(p);
  float d = max(q.z - 0.95, max(q.x * 0.866025 + p.y * 0.5, -p.y) - 0.45);
  return d - 0.012;
}

vec3 prismNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float h = 0.0015;
  return normalize(k.xyy * sdPrism(p + k.xyy * h) + k.yyx * sdPrism(p + k.yyx * h) +
                   k.yxy * sdPrism(p + k.yxy * h) + k.xxx * sdPrism(p + k.xxx * h));
}

// distance from a ray to a segment, and the ray parameter of the closest point
vec2 raySeg(vec3 ro, vec3 rd, vec3 a, vec3 b) {
  vec3 ba = b - a, w0 = ro - a;
  float bb = dot(rd, ba), cc = dot(ba, ba), dd = dot(rd, w0), ee = dot(ba, w0);
  float den = max(cc - bb * bb, 1e-5);
  float s = clamp((ee - bb * dd) / den, 0.0, 1.0);
  vec3 q = a + ba * s;
  float t = max(dot(q - ro, rd), 0.0);
  return vec2(length(ro + rd * t - q), t);
}

vec3 beam(vec3 ro, vec3 rd, float maxT, vec3 a, vec3 b, float I, float w) {
  vec2 r = raySeg(ro, rd, a, b);
  float vis = 1.0 - smoothstep(maxT - 0.05, maxT + 0.05, r.y);
  float d = r.x;
  float core = exp(-d * d / (0.0009 * w * w));
  float halo = 0.03 * w / (d * d * 6.0 + 0.03 * w);
  return vis * I * (SIG * (core * 1.6 + halo * 0.55) + HOT * core * core * 1.3);
}

vec3 beams(vec3 ro, vec3 rd, float maxT, float w) {
  vec3 c = beam(ro, rd, maxT, uA, uE, 0.5 * uIn, w);
  c += beam(ro, rd, maxT, uX, uH1, 1.0 * uIn, w * 1.15);
  c += beam(ro, rd, maxT, uX, uH2, 1.0 * uIn, w * 1.15);
  return c;
}

float segDist(vec3 p, vec3 a, vec3 b) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

float caustic(vec2 p, float t) {
  float c = 0.0;
  vec2 q = p;
  for (int i = 0; i < 3; i++) {
    q += vec2(sin(q.y * 1.7 + t * 0.9), cos(q.x * 1.9 - t * 0.7)) * 0.42;
    c += abs(sin(q.x * 2.2) * sin(q.y * 2.4));
    q = mat2(0.8, -0.6, 0.6, 0.8) * q * 1.45;
    t *= 1.21;
  }
  return pow(clamp(1.0 - c * 0.62, 0.0, 1.0), 4.0);
}

// interior of an axis aligned hall seen from inside
float roomHit(vec3 ro, vec3 rd, out vec3 n) {
  vec3 lo = vec3(-ROOM.x, FLOOR, -ROOM.z);
  vec3 hi = vec3(ROOM.x, ROOM.y, 8.0);
  vec3 tx = (mix(lo, hi, step(0.0, rd)) - ro) / rd;
  float t = min(tx.x, min(tx.y, tx.z));
  if (t == tx.x) n = vec3(-sign(rd.x), 0.0, 0.0);
  else if (t == tx.y) n = vec3(0.0, -sign(rd.y), 0.0);
  else n = vec3(0.0, 0.0, -sign(rd.z));
  return t;
}

vec3 surface(vec3 p, vec3 n, vec3 rd) {
  // near-black obsidian architecture
  float seams = 0.0;
  if (abs(n.z) > 0.5) seams = smoothstep(0.03, 0.0, abs(fract(p.x / 1.6) - 0.5) - 0.47);
  if (abs(n.x) > 0.5) seams = smoothstep(0.03, 0.0, abs(fract(p.z / 1.6) - 0.5) - 0.47);
  if (n.y > 0.5) seams = 0.4 * smoothstep(0.02, 0.0, abs(fract(p.z / 2.4) - 0.5) - 0.485);
  vec3 alb = vec3(0.018, 0.019, 0.022) * (1.0 - seams * 0.45);
  // cool skylight from above-left reveals the volumes very faintly
  float sky = 0.05 + 0.08 * clamp(0.5 + 0.5 * dot(n, normalize(vec3(-0.3, 1.0, 0.4))), 0.0, 1.0);
  sky *= smoothstep(-ROOM.z, -2.0, p.z) * 0.6 + 0.4;
  vec3 col = alb * sky * vec3(0.85, 0.9, 1.0);
  // irradiance from the beams (soft line lights)
  float e = 0.0;
  e += 0.35 * uIn / (1.0 + 2.2 * pow(segDist(p, uA, uE), 2.0));
  e += 0.9 * uIn / (1.0 + 1.6 * pow(segDist(p, uX, uH1), 2.0));
  e += 0.9 * uIn / (1.0 + 1.6 * pow(segDist(p, uX, uH2), 2.0));
  col += alb * SIG * e * 9.0;
  // splashes where the two beams land, with caustic texture
  float d1 = length(p - uH1), d2 = length(p - uH2);
  vec2 cp = (abs(n.y) > 0.5) ? p.xz : ((abs(n.x) > 0.5) ? p.zy : p.xy);
  float ca = caustic(cp * 2.2, uTime * 0.55);
  col += SIG * uIn * (exp(-d1 * d1 * 9.0) * 2.4 + exp(-d1 * d1 * 0.9) * (0.08 + ca * 0.55));
  col += SIG * uIn * (exp(-d2 * d2 * 9.0) * 2.4 + exp(-d2 * d2 * 0.9) * (0.08 + ca * 0.55));
  // focused caustic pool under the prism
  if (n.y > 0.5) {
    vec2 c0 = (uX.xz + vec2(0.9, 0.15));
    float r = length((p.xz - c0) * vec2(0.6, 1.0));
    col += SIG * uIn * caustic(p.xz * 3.1 + 1.7, uTime * 0.7) * exp(-r * r * 2.4) * 0.9;
    col += SIG * uIn * exp(-r * r * 3.0) * 0.05;
  }
  return col;
}

vec3 traceRoom(vec3 ro, vec3 rd, float w, bool reflections) {
  vec3 n;
  float t = roomHit(ro, rd, n);
  vec3 p = ro + rd * t;
  vec3 col = surface(p, n, rd);
  if (reflections && n.y > 0.5) {
    // polished floor: fresnel-weighted reflection of the light
    vec3 rr = reflect(rd, n);
    float f = 0.04 + 0.96 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
    vec2 jit = (vec2(hash12(p.xz * 91.0), hash12(p.zx * 57.0)) - 0.5) * 0.02;
    col += beams(p + n * 0.002, normalize(rr + vec3(jit.x, 0.0, jit.y)), 40.0, w * 2.6) * (0.06 + f * 0.35);
  }
  col += beams(ro, rd, t, w);
  return col;
}

vec2 sphere(vec3 ro, vec3 rd, float r) {
  float b = dot(ro, rd);
  float c = dot(ro, ro) - r * r;
  float h = b * b - c;
  if (h < 0.0) return vec2(-1.0);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = (2.0 * frag - uRes) / uRes.y;

  vec3 ro = uRo;
  vec3 fw = normalize(uTa - ro);
  vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(rt, fw);
  vec3 rd = normalize(uv.x * rt + uv.y * up + uFoc * fw);

  // prism (sphere-bounded sphere tracing)
  float tP = -1.0;
  vec2 bs = sphere(ro - uP, rd, 1.6);
  if (bs.y > 0.0) {
    float t = max(bs.x, 0.0);
    for (int i = 0; i < 56; i++) {
      float d = sdPrism(ro + rd * t);
      if (d < 0.0012) { tP = t; break; }
      t += d;
      if (t > bs.y) break;
    }
  }

  vec3 col;
  if (tP > 0.0) {
    vec3 p = ro + rd * tP;
    vec3 n = prismNormal(p);
    // frosting: micro-perturbed normal
    vec3 fz = vec3(hash12(frag + 3.1), hash12(frag + 7.7), hash12(frag + 1.3)) - 0.5;
    vec3 nf = normalize(n + fz * 0.08);
    float ndv = max(dot(nf, -rd), 0.0);
    float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);

    // transmission (dark smoked glass) — the inner beam glows through the frost
    vec3 tr = refract(rd, nf, 1.0 / 1.5);
    if (dot(tr, tr) < 0.01) tr = reflect(rd, nf);
    vec3 trans = traceRoom(p - n * 0.01, tr, 3.0, false) * vec3(0.42, 0.44, 0.5);
    vec2 inner = raySeg(p - n * 0.01, tr, uE, uX);
    trans += uIn * (SIG * (0.22 / (inner.x * inner.x * 30.0 + 0.22)) * 1.3 + HOT * exp(-inner.x * inner.x * 260.0) * 0.8);

    // reflection
    vec3 refl = traceRoom(p + n * 0.01, reflect(rd, n), 1.2, false);

    col = mix(trans, refl, fres);

    // fresnel rim light, tinted by the nearby vermilion light
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    float near = 1.0 / (1.0 + 3.0 * min(segDist(p, uX, uH1), min(segDist(p, uX, uH2), segDist(p, uA, uE))));
    col += rim * (SIG * near * 1.6 + vec3(0.65, 0.7, 0.8) * 0.14) * uIn;
    // cool key specular from above
    vec3 L = normalize(vec3(-0.4, 1.0, 0.35));
    col += pow(max(dot(reflect(rd, n), L), 0.0), 80.0) * vec3(0.9, 0.95, 1.0) * 0.55;
    // volumetric light in front of the prism
    col += beams(ro, rd, tP, 1.0);
  } else {
    col = traceRoom(ro, rd, 1.0, true);
  }

  // atmospheric veil
  col += SIG * 0.006 * uIn;
  // filmic tonemap, vignette, grain
  col = 1.0 - exp(-col * 1.35);
  col = pow(col, vec3(1.0 / 2.2));
  vec2 q = frag / uRes;
  col *= 0.55 + 0.45 * pow(16.0 * q.x * q.y * (1.0 - q.x) * (1.0 - q.y), 0.22);
  col += (hash12(frag + fract(uTime * 7.31) * 113.0) - 0.5) * 0.035;
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

  function initHeroGL() {
    const hero = $('.hero');
    const canvas = hero && $('[data-hero-gl]', hero);
    const stat = (window.__heroGL = { ok: false, frames: 0, errors: [], scale: 1 });
    if (!canvas) return;
    if (reduced) { stat.errors.push('reduced-motion: poster only'); return; }

    let gl = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: false, antialias: false, depth: false, stencil: false,
        premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance',
      });
    } catch (_) { gl = null; }
    if (!gl) { stat.errors.push('webgl2 unavailable'); return; }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        stat.errors.push(gl.getShaderInfoLog(s) || 'shader compile failed');
        gl.deleteShader(s);
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, HERO_VS);
    const fs = compile(gl.FRAGMENT_SHADER, HERO_FS);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      stat.errors.push(gl.getProgramInfoLog(prog) || 'link failed');
      return;
    }
    gl.useProgram(prog);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const U = {};
    ['uRes', 'uTime', 'uRo', 'uTa', 'uFoc', 'uP', 'uPR', 'uA', 'uE', 'uX', 'uH1', 'uH2', 'uIn']
      .forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });

    /* --- small vector helpers --- */
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
    const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const mulM = (m, v) => [
      m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
      m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
      m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
    ];
    const matMul = (a, b) => {
      const r = new Array(9);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
      }
      return r;
    };
    const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
    const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
    const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
    const ROOM = { x: 7.5, y: 4.0, z: 12.0, floor: -1.25 };
    const roomHit = (o, d) => {
      let t = Infinity;
      const cand = [
        d[0] > 0 ? (ROOM.x - o[0]) / d[0] : (-ROOM.x - o[0]) / d[0],
        d[1] > 0 ? (ROOM.y - o[1]) / d[1] : (ROOM.floor - o[1]) / d[1],
        d[2] > 0 ? (8 - o[2]) / d[2] : (-ROOM.z - o[2]) / d[2],
      ];
      cand.forEach((c) => { if (c > 0 && c < t) t = c; });
      return add(o, scl(d, t * 0.999));
    };

    const lockQ = params.has('glq');
    let W = 1, H = 1, portrait = false, scale = lockQ ? 1 : 1;
    let raf = 0, inView = true, started = false, live = false, t0 = 0, lost = false;
    let scrollP = 0;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    let frameTimes = [], lastNow = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * scale;
      W = Math.max(1, Math.round(canvas.clientWidth * dpr));
      H = Math.max(1, Math.round(canvas.clientHeight * dpr));
      portrait = canvas.clientWidth / Math.max(1, canvas.clientHeight) < 1;
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      gl.viewport(0, 0, W, H);
    }

    function render(now) {
      const t = (now - t0) / 1000;
      ptr.x = lerp(ptr.x, ptr.tx, 0.06);
      ptr.y = lerp(ptr.y, ptr.ty, 0.06);
      const k = portrait ? 1 : 0;

      // scene layout: prism right-of-centre on wide screens, upper-centre on portrait
      const P = [lerp(2.15, 0.15, k), lerp(0.3, 0.8, k), lerp(-3.5, -3.9, k)];
      const ay = -0.62 + Math.sin(t * 0.13) * 0.07 + ptr.x * 0.04;
      const R = matMul(rotY(ay), matMul(rotX(0.1 + Math.sin(t * 0.1) * 0.03), rotZ(0.03)));
      // world→local = transpose(R); column-major upload of R^T == row-major R
      const PR = new Float32Array(R);
      const E = add(P, mulM(R, [-0.433, 0.15, 0.08]));
      const X = add(P, mulM(R, [0.47, 0.08, -0.05]));
      // incoming beam: pointer y raises / lowers the light source, x swings it in depth
      const inDir = nrm(add(mulM(R, [-1, 0.06, 0]), [0, 0.1 + ptr.y * 0.22, ptr.x * 0.28]));
      const A = add(E, scl(inDir, 16));
      // refraction: bend toward the base, then split 1 → 2; pointer x widens the split
      const spread = 0.17 + ptr.x * 0.07 + Math.sin(t * 0.2) * 0.015;
      const base = mulM(R, [1, -0.2 - ptr.y * 0.05, 0]);
      const d1 = nrm(mulM(rotZ(spread * 0.55), base));
      const d2 = nrm(mulM(rotZ(-spread), base));
      const H1 = roomHit(X, nrm(add(d1, [0, 0, -0.12])));
      const H2 = roomHit(X, nrm(add(d2, [0, 0, 0.1])));

      // camera: scroll dollies toward the prism, into the light
      const dolly = reduced ? 0 : scrollP;
      const ro0 = [lerp(-0.4, 0.0, k), lerp(0.45, 0.2, k), lerp(3.4, 4.2, k)];
      const ta0 = [lerp(0.7, 0.15, k), lerp(0.0, -0.55, k), -3.6];
      const ro = add(ro0, scl(nrm(add(P, scl(ro0, -1))), dolly * 2.4));
      const ta = [ta0[0] + ptr.x * 0.05, ta0[1] + ptr.y * 0.03, ta0[2]];

      const intro = clamp(t / 1.6, 0, 1);
      gl.uniform2f(U.uRes, W, H);
      gl.uniform1f(U.uTime, t);
      gl.uniform3fv(U.uRo, ro);
      gl.uniform3fv(U.uTa, ta);
      gl.uniform1f(U.uFoc, portrait ? 1.55 : 1.75);
      gl.uniform3fv(U.uP, P);
      gl.uniformMatrix3fv(U.uPR, false, PR);
      gl.uniform3fv(U.uA, A);
      gl.uniform3fv(U.uE, E);
      gl.uniform3fv(U.uX, X);
      gl.uniform3fv(U.uH1, H1);
      gl.uniform3fv(U.uH2, H2);
      gl.uniform1f(U.uIn, (0.25 + 0.75 * (1 - Math.pow(1 - intro, 3))) * (1 - dolly * 0.35));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      stat.frames++;

      if (!live) {
        const err = gl.getError();
        if (err !== gl.NO_ERROR) { stat.errors.push(`gl error ${err}`); stop(); return; }
        live = true;
        stat.ok = true;
        // let the first frame land, then cross-fade over the poster
        requestAnimationFrame(() => hero.classList.add('is-gl-live'));
      }

      // adaptive resolution: keep it smooth on modest GPUs
      if (!lockQ && lastNow) {
        frameTimes.push(now - lastNow);
        if (frameTimes.length >= 40) {
          const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
          frameTimes = [];
          if (avg > 26 && scale > 0.5) { scale = Math.max(0.5, scale * 0.8); stat.scale = scale; resize(); }
          else if (avg < 15 && scale < 1) { scale = Math.min(1, scale * 1.15); stat.scale = scale; resize(); }
        }
      }
      lastNow = now;
    }

    const shouldRun = () => started && !lost && !reduced && inView && !document.hidden;
    function frame(now) {
      raf = 0;
      if (!shouldRun()) { lastNow = 0; return; }
      render(now);
      raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && shouldRun()) raf = requestAnimationFrame(frame); };
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      hero.classList.remove('is-gl-live');
    }

    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; stat.errors.push('context lost'); stop(); });

    if ('ResizeObserver' in window) new ResizeObserver(() => { resize(); }).observe(canvas);
    else window.addEventListener('resize', resize);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => { inView = entries[0].isIntersecting; if (inView) kick(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', () => { lastNow = 0; kick(); });
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !fineMQ.matches) return;
      const r = hero.getBoundingClientRect();
      ptr.tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ptr.ty = clamp(((e.clientY - r.top) / r.height - 0.5) * -2, -1, 1);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; });
    scrollSubs.push(() => {
      const h = hero.offsetHeight || 1;
      scrollP = clamp(window.scrollY / h, 0, 1);
    });
    reduceMQ.addEventListener('change', () => { if (reduced) stop(); else kick(); });

    // start after the poster + H1 have painted (never competes with LCP)
    const start = () => {
      if (started) return;
      started = true;
      t0 = performance.now();
      resize();
      kick();
    };
    const later = () => {
      const go = () => requestAnimationFrame(() => requestAnimationFrame(start));
      if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 700 });
      else window.setTimeout(go, 200);
    };
    if (document.readyState === 'complete') later();
    else window.addEventListener('load', later, { once: true });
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
        (tooLong ? '<br>※ ご相談内容が長いため、一部のメールソフトでは本文が途中で切れる場合があります。「問い合わせ内容をコピー」もご利用ください。' : ''));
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
    initHeroGL();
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
