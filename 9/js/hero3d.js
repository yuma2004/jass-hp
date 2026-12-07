/* ==========================================================================
   JASS, inc. — Variant 09 v4 / Hero "Branching Sculpture Field"
   Three.js r187 (local ES modules, no CDN) · MeshPhysicalMaterial PBR

   18–24 large chamfered sculpture modules (3-axis crosses, flat crosses,
   1 → 2 Y-branches, grooved connectors) in JASS obsidian / chalk ceramic /
   vermilion float around an attractor, collide as spheres, spin with inertia.
   The pointer is a force repulsor (a swept sphere along the view ray), a
   click / tap fires a shockwave, scroll dollies + orbits the camera.

   Loading never competes with LCP: this file is tiny; Three.js is imported
   dynamically after `load` + idle. Poster stays until the first frame lands.
   Reduced motion: one settled, composed still frame — no loop.
   Off-screen (content-visibility skip / IntersectionObserver) or hidden tab:
   physics + rendering fully stop.
   ========================================================================== */

const hero = document.querySelector('.hero');
const canvas = hero && hero.querySelector('[data-hero-gl]');
const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const stat = (window.__hero3d = {
  ok: false, frames: 0, steps: 0, errors: [], bodies: 0,
  running: false, mode: 'poster', dpr: 1,
});

const hasWebGL2 = () => {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch (_) { return false; }
};

if (!canvas) {
  stat.errors.push('no canvas');
} else if (!hasWebGL2()) {
  stat.errors.push('webgl2 unavailable: poster only');
} else {
  const later = () => {
    const go = () => { boot().catch((err) => { stat.errors.push(String(err && err.message || err)); }); };
    if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 900 });
    else window.setTimeout(go, 200);
  };
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
}

/* Deterministic PRNG so the composition (and the screenshots) are stable */
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function boot() {
  const [THREE, { RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
    import('three'),
    import('./vendor/RoomEnvironment.js'),
    import('./vendor/RoundedBoxGeometry.js'),
  ]);

  let reduced = reduceMQ.matches;
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const tablet = !mobile && window.matchMedia('(max-width: 1023px)').matches;
  const COUNT = mobile ? 13 : tablet ? 18 : 22;
  const DPR_CAP = mobile || coarse ? 1.5 : 1.75;
  const rand = mulberry32(20240601);
  const R = (a, b) => a + (b - a) * rand();

  /* ---------------- Renderer ---------------- */
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, alpha: false, powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x141416, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  // r187 folded PCFSoftShadowMap into PCFShadowMap (Vogel-disk PCF, soft via shadow.radius)
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x141416);
  scene.fog = new THREE.Fog(0x141416, 14, 30);

  /* Studio softbox reflections */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.035);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.78;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 80);

  /* Key + vermilion rim + cool fill + pointer glow */
  const key = new THREE.DirectionalLight(0xfff4ea, 2.3);
  key.position.set(-6, 9, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  const sc = key.shadow.camera;
  sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.near = 1; sc.far = 40;
  scene.add(key, key.target);

  const rim = new THREE.DirectionalLight(0xfd6262, 4.2);
  rim.position.set(9, 5, -9);
  scene.add(rim, rim.target);
  const rim2 = new THREE.DirectionalLight(0xff8a7a, 1.4);
  rim2.position.set(-10, -4, -6);
  scene.add(rim2, rim2.target);
  const fill = new THREE.HemisphereLight(0xdfe6ff, 0x140c0c, 0.35);
  scene.add(fill);
  const glow = new THREE.PointLight(0xff6a5c, 0, 9, 1.6);
  scene.add(glow);

  /* ---------------- Materials (JASS 3-colour PBR) ---------------- */
  const M = {
    obsGloss: new THREE.MeshPhysicalMaterial({ color: 0x141416, roughness: 0.2, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.1, specularIntensity: 0.9 }),
    obsSatin: new THREE.MeshPhysicalMaterial({ color: 0x1c1e24, roughness: 0.52, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.1, sheen: 0.25, sheenColor: 0x2a2e38, sheenRoughness: 0.6 }),
    chalk: new THREE.MeshPhysicalMaterial({ color: 0xf2f3f7, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.12 }),
    chalkB: new THREE.MeshPhysicalMaterial({ color: 0xd6d9e0, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.12 }),
    verm: new THREE.MeshPhysicalMaterial({ color: 0xfd6262, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.08 }),
    vermB: new THREE.MeshPhysicalMaterial({ color: 0xe84646, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.08 }),
  };
  // accent inlay for each family (ring / hub / button)
  const ACCENT = { obs: M.verm, chalk: M.obsGloss, verm: M.chalk };

  /* ---------------- Geometry kit ---------------- */
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _s = new THREE.Vector3(1, 1, 1);
  function merge(parts) {
    const pos = []; const nor = [];
    parts.forEach(({ geo, pos: p = [0, 0, 0], rot = [0, 0, 0] }) => {
      const g = (geo.index ? geo.toNonIndexed() : geo.clone());
      _q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
      _m.compose(new THREE.Vector3(p[0], p[1], p[2]), _q, _s);
      g.applyMatrix4(_m);
      pos.push(...g.attributes.position.array);
      nor.push(...g.attributes.normal.array);
      g.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    out.computeBoundingSphere();
    return out;
  }
  const L = 2.3; // arm span
  const T = 0.62; // bar thickness
  const CH = 0.17; // chamfer radius
  const SEG = mobile ? 3 : 4;
  const bar = (len, t = T) => new RoundedBoxGeometry(len, t, t, SEG, CH);

  // 1. 3-axis cross connector (six arms) — the "掛け合わせ" node
  const gCross3 = merge([
    { geo: bar(L) }, { geo: bar(L), rot: [0, 0, Math.PI / 2] }, { geo: bar(L), rot: [0, Math.PI / 2, 0] },
  ]);
  const gHub3 = new RoundedBoxGeometry(T * 1.28, T * 1.28, T * 1.28, SEG, CH * 1.1);
  // 2. Flat chamfered cross (Lusion-like plus, thicker) + inlaid centre button
  const gCross2 = merge([
    { geo: new RoundedBoxGeometry(L, T * 1.05, T * 1.05, SEG, CH) },
    { geo: new RoundedBoxGeometry(L, T * 1.05, T * 1.05, SEG, CH), rot: [0, 0, Math.PI / 2] },
  ]);
  const gButton = new THREE.CylinderGeometry(T * 0.3, T * 0.3, T * 1.05 + 0.05, 40, 1);
  gButton.rotateX(Math.PI / 2);
  // 3. Y-branch: one stem splits into two (1 → 2×)
  const arm = L * 0.52;
  const spread = 0.66; // rad from vertical
  const gYBranch = merge([
    { geo: bar(arm + T * 0.4), pos: [0, -arm / 2, 0], rot: [0, 0, Math.PI / 2] },
    { geo: bar(arm + T * 0.4), pos: [Math.sin(spread) * arm / 2, Math.cos(spread) * arm / 2, 0], rot: [0, 0, Math.PI / 2 - spread] },
    { geo: bar(arm + T * 0.4), pos: [-Math.sin(spread) * arm / 2, Math.cos(spread) * arm / 2, 0], rot: [0, 0, Math.PI / 2 + spread] },
    { geo: new RoundedBoxGeometry(T * 1.2, T * 1.2, T * 1.2, SEG, CH * 1.1), rot: [0, 0, Math.PI / 4] },
  ]);
  const gStemRing = new THREE.TorusGeometry(T * 0.56, 0.07, 16, 56);
  gStemRing.rotateX(Math.PI / 2);
  gStemRing.translate(0, -arm * 0.62, 0);
  // 4. Chamfered cylinder connector with a precise central groove (lathe)
  const cr = 0.62; const ch = 0.82; const c = 0.12; const gw = 0.07; const gd = 0.08;
  const prof = [
    [0.0001, -ch], [cr - c, -ch], [cr, -ch + c], [cr, -gw * 2], [cr - gd, -gw], [cr - gd, gw], [cr, gw * 2],
    [cr, ch - c], [cr - c, ch], [cr * 0.42, ch], [cr * 0.36, ch - 0.06], [0.0001, ch - 0.06],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const gConnector = new THREE.LatheGeometry(prof, mobile ? 40 : 56);
  const gConnRing = new THREE.TorusGeometry(cr - gd * 0.4, 0.045, 12, 64);
  gConnRing.rotateX(Math.PI / 2);

  const SHAPES = [
    { key: 'cross2', geo: gCross2, acc: gButton, rad: L * 0.5, w: 0.3 },
    { key: 'cross3', geo: gCross3, acc: gHub3, rad: L * 0.5, w: 0.24 },
    { key: 'ybranch', geo: gYBranch, acc: gStemRing, rad: arm + T * 0.25, w: 0.26 },
    { key: 'connector', geo: gConnector, acc: gConnRing, rad: Math.hypot(cr, ch), w: 0.2 },
  ];
  const pickShape = () => {
    let r = rand(); for (const s of SHAPES) { if ((r -= s.w) <= 0) return s; } return SHAPES[0];
  };

  /* colour mix ≈ 45% obsidian · 30% chalk · 25% vermilion */
  const nObs = Math.round(COUNT * 0.45); const nChalk = Math.round(COUNT * 0.3);
  const fams = [];
  for (let i = 0; i < COUNT; i++) fams.push(i < nObs ? 'obs' : i < nObs + nChalk ? 'chalk' : 'verm');
  for (let i = fams.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [fams[i], fams[j]] = [fams[j], fams[i]]; }

  /* ---------------- Bodies ---------------- */
  const group = new THREE.Group();
  scene.add(group);
  const bodies = [];
  for (let i = 0; i < COUNT; i++) {
    const shape = i < 4 ? SHAPES[[0, 2, 1, 2][i]] : pickShape();
    const fam = fams[i];
    const mat = fam === 'obs' ? (rand() < 0.55 ? M.obsGloss : M.obsSatin)
      : fam === 'chalk' ? (rand() < 0.6 ? M.chalk : M.chalkB)
        : (rand() < 0.6 ? M.verm : M.vermB);
    // a few hero-scale pieces up front for presence, the rest varied
    const s = i < 3 ? R(1.42, 1.62) : R(0.78, 1.28) * (mobile ? 0.98 : 1);
    const mesh = new THREE.Mesh(shape.geo, mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    const acc = new THREE.Mesh(shape.acc, ACCENT[fam]);
    acc.castShadow = false; acc.receiveShadow = true;
    mesh.add(acc);
    mesh.scale.setScalar(s);
    group.add(mesh);
    const r = shape.rad * s * 0.9;
    bodies.push({
      mesh, r, m: r * r * r, im: 1 / (r * r * r),
      p: new THREE.Vector3(), v: new THREE.Vector3(),
      q: new THREE.Quaternion().setFromEuler(new THREE.Euler(R(0, 6.28), R(0, 6.28), R(0, 6.28))),
      w: new THREE.Vector3(R(-0.4, 0.4), R(-0.4, 0.4), R(-0.4, 0.4)),
      w0: new THREE.Vector3(R(-0.18, 0.18), R(-0.22, 0.22), R(-0.12, 0.12)),
      ph: R(0, 6.28), f: R(0.25, 0.55),
    });
  }
  stat.bodies = bodies.length;

  /* ---------------- Layout (desktop: centre-right / mobile: top-centre) ---------------- */
  const lay = {
    W: 1, H: 1, aspect: 1, dist: 18, halfH: 4, halfW: 4,
    center: new THREE.Vector3(), // attractor
    k: new THREE.Vector3(1, 1, 1), // anisotropic spring
    ex: null, // text exclusion box in world units {x1, y1} (bodies kept right of x1 OR above y1)
    portrait: false,
  };
  const FOV = 30;
  const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  function layout() {
    const r = hero.getBoundingClientRect();
    const W = Math.max(1, r.width); const H = Math.max(1, r.height);
    lay.W = W; lay.H = H; lay.aspect = W / H;
    lay.portrait = lay.aspect < 0.95;
    // world half-height visible at z=0
    lay.halfH = lay.portrait ? Math.max(4.6, 2.8 / lay.aspect) : 4.7;
    lay.halfW = lay.halfH * lay.aspect;
    lay.dist = lay.halfH / tanH;
    // attractor in NDC → world (z = 0 plane)
    const ndc = lay.portrait ? [0.02, 0.44] : [Math.min(0.26, 0.03 + 0.1 * lay.aspect), 0.12];
    lay.center.set(ndc[0] * lay.halfW, ndc[1] * lay.halfH, 0);
    lay.k.set(lay.portrait ? 2.6 : 1.7, lay.portrait ? 2.2 : 2.4, 2.8);
    // the copy block becomes a soft no-go zone for the sculptures
    const body = hero.querySelector('.hero__body');
    if (body) {
      const b = body.getBoundingClientRect();
      const title = hero.querySelector('.hero__title');
      const tr = title ? title.getBoundingClientRect() : b;
      const right = lay.portrait ? W : Math.min(W, Math.max(tr.right, b.left + b.width * 0.7) + 24);
      lay.ex = {
        x1: ((right - r.left) / W * 2 - 1) * lay.halfW,
        y1: -(((b.top - r.top) - 28) / H * 2 - 1) * lay.halfH,
      };
    }
    // depth haze only behind the cluster, never on the front pieces
    scene.fog.near = lay.dist + 0.5;
    scene.fog.far = lay.dist + 15;
    camera.aspect = lay.aspect;
    camera.fov = FOV;
    camera.updateProjectionMatrix();
    key.target.position.copy(lay.center);
    rim.target.position.copy(lay.center);
    rim2.target.position.copy(lay.center);
    key.position.set(lay.center.x - 7, lay.center.y + 9, 11);
  }

  function seed(scattered) {
    bodies.forEach((b, i) => {
      const u = rand() * 2 - 1; const th = rand() * Math.PI * 2; const s = Math.sqrt(1 - u * u);
      const dist = scattered ? R(9, 15) : R(0.5, 3.4);
      b.p.set(s * Math.cos(th), u, s * Math.sin(th)).multiplyScalar(dist).add(lay.center);
      if (i < 3 && !scattered) b.p.z += 1.2; // big pieces forward
      b.v.set(0, 0, 0);
    });
  }

  /* ---------------- Physics ---------------- */
  const ptr = {
    active: false, ndc: new THREE.Vector2(), world: new THREE.Vector3(), prev: new THREE.Vector3(),
    vel: new THREE.Vector3(), r: mobile ? 0.62 : 0.78, energy: 0, last: 0,
  };
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const tmp = new THREE.Vector3(); const tmp2 = new THREE.Vector3(); const tmp3 = new THREE.Vector3();
  const dq = new THREE.Quaternion();
  const MAXV = 12;
  let simT = 0;

  function step(dt, live) {
    simT += dt;
    const n = bodies.length;
    // forces
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      tmp.subVectors(b.p, lay.center);
      b.v.x -= tmp.x * lay.k.x * dt;
      b.v.y -= tmp.y * lay.k.y * dt;
      b.v.z -= tmp.z * lay.k.z * dt;
      if (live) { // organic float
        b.v.x += Math.sin(simT * b.f + b.ph) * 0.22 * dt;
        b.v.y += Math.cos(simT * b.f * 1.13 + b.ph) * 0.26 * dt;
      }
      // copy-block exclusion (soft): push right, or up, whichever is shallower
      if (lay.ex) {
        const dx = lay.ex.x1 - (b.p.x - b.r * 0.6);
        const dy = lay.ex.y1 - (b.p.y - b.r * 0.6);
        if (dx > 0 && dy > 0) {
          const kx = lay.portrait ? 0 : dx; const ky = dy;
          if (!lay.portrait && dx < dy * 1.4) b.v.x += Math.min(kx, 3) * 9 * dt;
          else b.v.y += Math.min(ky, 3) * 9 * dt;
        }
      }
      // pointer repulsor: sphere swept along the view ray (hits every depth layer)
      if (ptr.active) {
        tmp2.subVectors(b.p, ray.ray.origin);
        const along = tmp2.dot(ray.ray.direction);
        tmp3.copy(ray.ray.direction).multiplyScalar(along).add(ray.ray.origin); // closest point on ray
        tmp.subVectors(b.p, tmp3);
        const d = tmp.length();
        const reach = ptr.r + b.r;
        if (d < reach && d > 1e-4) {
          const pen = reach - d;
          tmp.multiplyScalar(1 / d);
          const push = (pen * 20 + ptr.energy * 2.5) * dt;
          b.v.addScaledVector(tmp, push * (1.3 / Math.cbrt(b.m)));
          b.v.addScaledVector(ptr.vel, 2.2 * dt * (pen / reach));
          tmp2.crossVectors(tmp, ptr.vel);
          b.w.addScaledVector(tmp2, -2.4 * dt / b.r);
        }
      }
      // damping
      const lin = Math.exp(-1.55 * dt);
      b.v.multiplyScalar(lin);
      const sp = b.v.length();
      if (sp > MAXV) b.v.multiplyScalar(MAXV / sp);
      // angular: decay toward a slow idle spin
      const ang = Math.exp(-1.1 * dt);
      b.w.x = b.w0.x + (b.w.x - b.w0.x) * ang;
      b.w.y = b.w0.y + (b.w.y - b.w0.y) * ang;
      b.w.z = b.w0.z + (b.w.z - b.w0.z) * ang;
    }
    // sphere–sphere collisions (impulse + positional correction + spin transfer)
    for (let i = 0; i < n; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < n; j++) {
        const b = bodies[j];
        tmp.subVectors(b.p, a.p);
        const d2 = tmp.lengthSq();
        const min = a.r + b.r;
        if (d2 >= min * min) continue;
        const d = Math.sqrt(d2) || 1e-4;
        tmp.multiplyScalar(1 / d);
        const pen = min - d;
        const wsum = a.im + b.im;
        const corr = (pen * 0.82) / wsum;
        a.p.addScaledVector(tmp, -corr * a.im);
        b.p.addScaledVector(tmp, corr * b.im);
        tmp2.subVectors(b.v, a.v);
        const vn = tmp2.dot(tmp);
        if (vn < 0) {
          const J = (-(1 + 0.32) * vn) / wsum;
          a.v.addScaledVector(tmp, -J * a.im);
          b.v.addScaledVector(tmp, J * b.im);
          // tangential slip → spin (rolling-ish organic tumble)
          tmp3.copy(tmp2).addScaledVector(tmp, -vn);
          tmp2.crossVectors(tmp, tmp3);
          a.w.addScaledVector(tmp2, -0.35 / a.r);
          b.w.addScaledVector(tmp2, -0.35 / b.r);
        }
      }
    }
    // integrate
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      b.p.addScaledVector(b.v, dt);
      const wl = b.w.length();
      if (wl > 6) { b.w.multiplyScalar(6 / wl); }
      if (wl > 1e-5) {
        dq.setFromAxisAngle(tmp.copy(b.w).multiplyScalar(1 / wl), Math.min(wl, 6) * dt);
        b.q.premultiply(dq).normalize();
      }
    }
    stat.steps++;
  }

  function sync() {
    for (const b of bodies) { b.mesh.position.copy(b.p); b.mesh.quaternion.copy(b.q); }
  }

  /* shockwave: bodies bloom outward, then the attractor regathers them */
  function pulse(origin, strength = 1) {
    for (const b of bodies) {
      tmp.subVectors(b.p, origin);
      const d = Math.max(0.6, tmp.length());
      tmp.multiplyScalar(1 / d);
      tmp.z += 0.35 * (b.p.z >= origin.z ? 1 : -1);
      const imp = strength * 15 * Math.exp(-d / 4.2) / Math.cbrt(b.m);
      b.v.addScaledVector(tmp.normalize(), imp);
      b.w.x += (rand() - 0.5) * 5 * strength; b.w.y += (rand() - 0.5) * 5 * strength; b.w.z += (rand() - 0.5) * 3 * strength;
    }
    flash = 1;
  }

  /* ---------------- Camera (scroll dolly + orbit) ---------------- */
  let scrollP = 0; let scrollS = 0;
  const look = new THREE.Vector3();
  function placeCamera(p) {
    const yaw = -p * 0.42; const pitch = p * 0.16;
    const D = lay.dist * (1 - p * 0.3);
    camera.position.set(Math.sin(yaw) * D, Math.sin(pitch) * D, Math.cos(yaw) * Math.cos(pitch) * D);
    camera.position.addScaledVector(lay.center, p * 0.55);
    look.copy(lay.center).multiplyScalar(p * 0.75);
    camera.lookAt(look);
  }

  /* ---------------- Resize ---------------- */
  let W = 0; let H = 0; let dprScale = 1;
  function resize() {
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP) * dprScale;
    if (w !== W || h !== H || renderer.getPixelRatio() !== dpr) {
      W = w; H = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      stat.dpr = dpr;
    }
    layout();
  }

  /* ---------------- Input ---------------- */
  function setPointer(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ptr.ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ptr.active = true; ptr.last = performance.now();
    kick();
  }
  const interactiveTarget = (t) => t instanceof Element && t.closest('a, button, input, textarea, select, label');
  hero.addEventListener('pointermove', (e) => setPointer(e.clientX, e.clientY), { passive: true });
  hero.addEventListener('pointerleave', () => { ptr.active = false; }, { passive: true });
  hero.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); }, { passive: true });
  hero.addEventListener('touchend', () => { ptr.active = false; }, { passive: true });
  hero.addEventListener('pointerdown', (e) => {
    if (reduced || interactiveTarget(e.target)) return;
    setPointer(e.clientX, e.clientY);
    updateRay();
    const hit = ray.ray.intersectPlane(plane, tmp2) ? tmp2.clone() : lay.center.clone();
    pulse(hit, 1);
  }, { passive: true });

  function updateRay() {
    ray.setFromCamera(ptr.ndc, camera);
  }

  /* ---------------- Loop control ---------------- */
  let raf = 0; let started = false; let inView = true; let lastT = 0; let acc = 0; let flash = 0;
  let frameTimes = []; let liveShown = false;
  const shouldRun = () => started && !reduced && inView && !document.hidden;

  function render() {
    placeCamera(scrollS);
    sync();
    renderer.render(scene, camera);
    stat.frames++;
    if (!liveShown) {
      liveShown = true;
      stat.ok = true;
      requestAnimationFrame(() => hero.classList.add('is-gl-live'));
    }
  }

  function frame(now) {
    raf = 0;
    if (!shouldRun()) { stat.running = false; lastT = 0; return; }
    stat.running = true;
    const dt = lastT ? Math.min((now - lastT) / 1000, 1 / 20) : 1 / 60;
    lastT = now;
    // pointer → ray, velocity, energy
    if (ptr.active && now - ptr.last > 2400) ptr.active = false;
    if (ptr.active) {
      updateRay();
      if (ray.ray.intersectPlane(plane, ptr.world)) {
        ptr.vel.subVectors(ptr.world, ptr.prev).multiplyScalar(1 / Math.max(dt, 1 / 120));
        if (ptr.vel.length() > 28) ptr.vel.setLength(28);
        ptr.prev.copy(ptr.world);
        ptr.energy = Math.min(1, ptr.energy * 0.9 + ptr.vel.length() * 0.012);
      }
    } else {
      ptr.vel.multiplyScalar(0.8); ptr.energy *= 0.9;
    }
    glow.position.copy(ptr.world).setZ(2.2);
    glow.intensity = (ptr.active ? 7 + ptr.energy * 26 : 0) + flash * 90;
    flash *= 0.9;
    // fixed-step physics
    acc += dt;
    const h = 1 / 120;
    let k = 0;
    while (acc >= h && k < 6) { step(h, true); acc -= h; k++; }
    if (k === 6) acc = 0;
    scrollS += (scrollP - scrollS) * Math.min(1, dt * 6);
    render();

    // adaptive resolution
    frameTimes.push(dt * 1000);
    if (frameTimes.length >= 50) {
      const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      frameTimes = [];
      if (avg > 24 && dprScale > 0.6) { dprScale = Math.max(0.6, dprScale * 0.85); resize(); }
      else if (avg < 15 && dprScale < 1) { dprScale = Math.min(1, dprScale * 1.1); resize(); }
    }
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && shouldRun()) raf = requestAnimationFrame(frame); }
  function halt() { if (raf) cancelAnimationFrame(raf); raf = 0; lastT = 0; stat.running = false; }

  function renderStill() {
    // reduced motion: settle the field offline, render exactly one composed frame
    seed(false);
    for (let i = 0; i < 1100; i++) step(1 / 120, false);
    scrollS = 0;
    render();
    stat.mode = 'still';
  }

  /* visibility: content-visibility auto state → IntersectionObserver fallback → tab visibility */
  const onVis = (visible) => { inView = visible; if (visible) kick(); else halt(); };
  if ('ContentVisibilityAutoStateChangeEvent' in window) {
    hero.addEventListener('contentvisibilityautostatechange', (e) => onVis(!e.skipped));
  }
  if ('IntersectionObserver' in window) {
    // also used where content-visibility is supported: the skip margin is generous,
    // this one stops the loop as soon as the hero is truly out of view
    new IntersectionObserver((entries) => onVis(entries[entries.length - 1].isIntersecting)).observe(hero);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else kick(); });

  const onScroll = () => { scrollP = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight || 1))); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('ResizeObserver' in window) new ResizeObserver(() => { resize(); if (reduced && started) render(); }).observe(canvas);
  else window.addEventListener('resize', resize);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); halt(); stat.errors.push('context lost'); hero.classList.remove('is-gl-live');
  });

  reduceMQ.addEventListener('change', (e) => {
    reduced = e.matches;
    if (reduced) { halt(); renderStill(); } else { stat.mode = 'live'; kick(); }
  });

  /* test / QA hooks (read-only snapshots) */
  stat.positions = () => bodies.map((b) => [+b.p.x.toFixed(3), +b.p.y.toFixed(3), +b.p.z.toFixed(3)]);
  stat.center = () => lay.center.toArray().map((v) => +v.toFixed(3));
  stat.project = () => bodies.map((b) => {
    const v = b.p.clone().project(camera);
    return [+(((v.x + 1) / 2) * lay.W).toFixed(1), +(((1 - v.y) / 2) * lay.H).toFixed(1), +b.r.toFixed(2)];
  });

  /* go */
  resize();
  placeCamera(0);
  // compile shaders up front so the first visible frame doesn't hitch
  if (renderer.compileAsync) { try { await renderer.compileAsync(scene, camera); } catch (_) { /* fall through */ } }
  started = true;
  if (reduced) {
    renderStill();
  } else {
    stat.mode = 'live';
    seed(true);
    // a short head start so the first frame already reads as a gathering swarm
    for (let i = 0; i < 70; i++) step(1 / 120, true);
    kick();
  }
}
