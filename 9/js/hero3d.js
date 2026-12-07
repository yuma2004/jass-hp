/* ==========================================================================
   JASS, inc. — Variant 09 v5 / Hero "Spatial Editorial Media Showcase"
   Three.js r187 (local ES modules, no CDN)

   Designed specifically for a modern digital advertising & performance
   marketing agency:
   - 7 curved architectural 3D media monoliths displaying JASS's editorial
     creative & business visuals (high-anisotropy sRGB textures inside thin
     metallic-obsidian & vermilion-accented frames).
   - A luminous vermilion (#fd6262) 3D flow spline weaving through the panels
     with traveling conversion light pulses — symbolizing media -> audience
     -> conversion flow without cluttering the scene with text labels.
   - Smooth pointer-driven 3D camera parallax + subtle Raycaster hover focus
     (hovered panel glides forward in Z and illuminates its vermilion edge).
   - Scroll gently fans and glides the showcase in depth.

   Engineering discipline:
   - Never blocks LCP: dynamically imports Three.js after load + idle.
   - Independent visibility flags (content-visibility, IntersectionObserver,
     document.hidden, webglcontextlost) so off-screen rendering stops cleanly
     and resumes reliably, including after context restore.
   - Disposes RoomEnvironment scene cleanly after PMREM baking.
   - Respects prefers-reduced-motion with a single settled, zero-loop frame.
   ========================================================================== */

const hero = document.querySelector('.hero');
const canvas = hero && hero.querySelector('[data-hero-gl]');
const focusEl = hero && hero.querySelector('[data-hero-focus]');
const focusIdxEl = hero && hero.querySelector('[data-hero-focus-idx]');
const focusNameEl = hero && hero.querySelector('[data-hero-focus-name]');
const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

const stat = (window.__hero3d = {
  ok: false,
  frames: 0,
  errors: [],
  panels: 0,
  running: false,
  mode: 'poster',
  dpr: 1,
  hoveredIndex: -1,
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

/* Curated editorial media plates representing JASS's advertising & growth craft */
const PLATES = [
  {
    src: 'assets/media-campaign-720.webp',
    fallback: 'assets/media-campaign.jpg',
    w: 2.05,
    h: 2.74,
    idx: '01',
    name: 'Brand Campaign',
    accent: true,
    desktop: { x: 2.25, y: 0.45, z: 0.85, ry: -0.26, rx: 0.03, rz: -0.012, s: 1.0 },
    mobile:  { x: 0.0,  y: 2.05, z: 0.75, ry: -0.06, rx: 0.04, rz: 0.0,    s: 0.78 },
  },
  {
    src: 'assets/service-jassnet-720.webp',
    fallback: 'assets/service-jassnet.png',
    w: 2.55,
    h: 1.91,
    idx: '02',
    name: 'JASSNET — ASP',
    accent: true,
    desktop: { x: 4.85, y: 1.5,  z: -0.35, ry: -0.44, rx: 0.04, rz: 0.018, s: 1.0 },
    mobile:  { x: 1.85, y: 2.35, z: -0.35, ry: -0.36, rx: 0.03, rz: 0.015, s: 0.72 },
  },
  {
    src: 'assets/media-social-720.webp',
    fallback: 'assets/media-social.jpg',
    w: 2.0,
    h: 2.66,
    idx: '03',
    name: 'JASS Palette — SNS',
    accent: false,
    desktop: { x: 4.65, y: -1.35, z: 0.2,  ry: -0.38, rx: -0.04, rz: -0.01, s: 1.0 },
    mobile:  { x: -1.85, y: 2.25, z: -0.3, ry: 0.34,  rx: 0.03,  rz: -0.015, s: 0.72 },
  },
  {
    src: 'assets/media-growth-720.webp',
    fallback: 'assets/media-growth.jpg',
    w: 2.65,
    h: 1.98,
    idx: '04',
    name: 'Conversion Growth',
    accent: true,
    desktop: { x: -0.15, y: 2.15, z: -1.55, ry: 0.1,  rx: 0.06, rz: 0.008, s: 1.0 },
    mobile:  { x: 0.0,   y: 3.75, z: -1.65, ry: 0.03, rx: 0.07, rz: 0.0,   s: 0.76 },
  },
  {
    src: 'assets/service-digital-720.webp',
    fallback: 'assets/service-digital.png',
    w: 2.4,
    h: 1.8,
    idx: '05',
    name: 'LP & System',
    accent: false,
    desktop: { x: 2.15, y: -2.2,  z: -0.95, ry: -0.2, rx: -0.06, rz: 0.012, s: 1.0 },
    mobile:  { x: -1.65, y: 0.75, z: -1.45, ry: 0.28, rx: -0.02, rz: -0.01, s: 0.68 },
  },
  {
    src: 'assets/service-palette-720.webp',
    fallback: 'assets/service-palette.png',
    w: 2.4,
    h: 1.8,
    idx: '06',
    name: 'Optical Reach',
    accent: false,
    desktop: { x: 6.75, y: -0.05, z: -1.85, ry: -0.56, rx: 0.0,  rz: 0.0,  s: 1.0 },
    mobile:  { x: 1.65, y: 0.75,  z: -1.45, ry: -0.28, rx: -0.02, rz: 0.01, s: 0.68 },
  },
  {
    src: 'assets/service-commerce-720.webp',
    fallback: 'assets/service-commerce.png',
    w: 2.3,
    h: 1.72,
    idx: '07',
    name: 'Commerce & Advisory',
    accent: false,
    desktop: { x: -2.9, y: 1.75,  z: -2.95, ry: 0.32,  rx: 0.05, rz: -0.018, s: 1.0 },
    mobile:  { x: 0.0,  y: -0.65, z: -2.8,  ry: -0.04, rx: -0.04, rz: 0.0,   s: 0.64 },
  },
];

async function boot() {
  const [THREE, { RoomEnvironment }] = await Promise.all([
    import('three'),
    import('./vendor/RoomEnvironment.js'),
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
  renderer.toneMappingExposure = 1.04;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111215);
  scene.fog = new THREE.FogExp2(0x111215, 0.042);

  /* Studio environment map (properly disposed after baking) */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.65;
  envScene.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 60);
  camera.position.set(0, 0.15, 11.4);

  /* Architectural gallery lighting */
  const key = new THREE.DirectionalLight(0xfff5ec, 1.85);
  key.position.set(-4, 7, 10);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xfd6262, 2.8);
  rim.position.set(8, 3, -6);
  scene.add(rim);

  const coolFill = new THREE.HemisphereLight(0xdce4ff, 0x161214, 0.55);
  scene.add(coolFill);

  const pointerLight = new THREE.PointLight(0xfd6262, 1.8, 12, 1.8);
  pointerLight.position.set(2.5, 0.5, 4.5);
  scene.add(pointerLight);

  /* Root gallery group (orbits softly with pointer + scroll) */
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  /* Subtle architectural floor grid receding into darkness */
  const gridGroup = new THREE.Group();
  const gridMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.045,
  });
  const gridPts = [];
  const gHalf = 14;
  const gStep = 1.75;
  for (let i = -gHalf; i <= gHalf; i += gStep) {
    gridPts.push(i, -3.55, -10, i, -3.55, 6);
  }
  for (let z = -10; z <= 6; z += gStep) {
    gridPts.push(-gHalf, -3.55, z, gHalf, -3.55, z);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3));
  gridGroup.add(new THREE.LineSegments(gridGeo, gridMat));
  stageGroup.add(gridGroup);

  /* Shared frame & glass materials */
  const bezelDark = new THREE.MeshPhysicalMaterial({
    color: 0x18191d,
    roughness: 0.28,
    metalness: 0.65,
    clearcoat: 0.8,
    clearcoatRoughness: 0.16,
  });
  const glassSheenMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.0,
    transparent: true,
    opacity: 0.075,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });

  /* Load editorial textures with high anisotropy for razor-sharp angled reading */
  const loader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loadTex = (src, fallback) =>
    new Promise((resolve) => {
      const configure = (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;
        resolve(tex);
      };
      loader.load(
        src,
        configure,
        undefined,
        () => loader.load(fallback, configure, undefined, () => resolve(null))
      );
    });

  const textures = await Promise.all(PLATES.map((p) => loadTex(p.src, p.fallback)));

  /* Build 3D editorial media monoliths */
  const panels = [];
  const hitMeshes = [];

  PLATES.forEach((cfg, idx) => {
    const group = new THREE.Group();
    const depth = 0.085;
    const pad = 0.055;

    // 1. Dark metallic architectural monolith slab
    const slabGeo = new THREE.BoxGeometry(cfg.w + pad * 2, cfg.h + pad * 2, depth);
    const slab = new THREE.Mesh(slabGeo, bezelDark);
    group.add(slab);

    // 2. Editorial photography face (sharp, unwashed sRGB with subtle PBR response)
    const tex = textures[idx];
    const faceMat = new THREE.MeshStandardMaterial({
      map: tex || null,
      color: tex ? 0xffffff : 0x24262c,
      roughness: 0.42,
      metalness: 0.04,
      emissive: tex ? 0x111113 : 0x000000,
      emissiveMap: tex || null,
      emissiveIntensity: 0.22,
    });
    const faceGeo = new THREE.PlaneGeometry(cfg.w, cfg.h);
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.position.z = depth * 0.5 + 0.004;
    face.userData.panelIndex = idx;
    group.add(face);
    hitMeshes.push(face);

    // 3. Subtle studio glass coating over the photo
    const sheen = new THREE.Mesh(faceGeo, glassSheenMat);
    sheen.position.z = depth * 0.5 + 0.009;
    group.add(sheen);

    // 4. Precision hairline edge frame (illuminates vermilion on hover or accent plates)
    const edgeGeo = new THREE.EdgesGeometry(slabGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: cfg.accent ? 0xfd6262 : 0xfafafc,
      transparent: true,
      opacity: cfg.accent ? 0.55 : 0.2,
    });
    const edge = new THREE.LineSegments(edgeGeo, edgeMat);
    group.add(edge);

    // 5. Top vermilion signal bar on featured plates
    const barGeo = new THREE.PlaneGeometry(cfg.w + pad * 2, 0.028);
    const barMat = new THREE.MeshBasicMaterial({
      color: 0xfd6262,
      transparent: true,
      opacity: cfg.accent ? 0.92 : 0.0,
    });
    const topBar = new THREE.Mesh(barGeo, barMat);
    topBar.position.set(0, (cfg.h + pad * 2) * 0.5 + 0.014, depth * 0.5 + 0.005);
    group.add(topBar);

    stageGroup.add(group);
    panels.push({
      idx,
      cfg,
      group,
      edgeMat,
      barMat,
      faceMat,
      hoverAmt: 0,
      phase: idx * 0.93 + 0.4,
      base: mobile ? cfg.mobile : cfg.desktop,
    });
  });
  stat.panels = panels.length;

  /* ---------------- Vermilion 3D Conversion Flow Spline ----------------
     A razor-clean sweeping vermilion arc weaving smoothly behind the showcase
     plates with subtle traveling light pulses (no awkward sharp kinks). */
  const flowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.6, 1.55, -3.4),
    new THREE.Vector3(-0.4, 2.05, -2.0),
    new THREE.Vector3(2.8,  0.55, -0.55),
    new THREE.Vector3(5.6, -0.55, -0.95),
    new THREE.Vector3(8.2,  0.65, -2.4),
  ]);
  const tubeGeo = new THREE.TubeGeometry(flowCurve, 120, 0.015, 8, false);
  const tubeMat = new THREE.MeshBasicMaterial({
    color: 0xfd6262,
    transparent: true,
    opacity: 0.62,
  });
  const flowTube = new THREE.Mesh(tubeGeo, tubeMat);
  stageGroup.add(flowTube);

  // Subtle secondary hairline parallel orbit
  const haloCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.8, -1.6, -2.5),
    new THREE.Vector3(0.4, -1.9, -1.1),
    new THREE.Vector3(3.6, -1.25, 0.35),
    new THREE.Vector3(5.9, 1.55, -1.4),
  ]);
  const haloGeo = new THREE.TubeGeometry(haloCurve, 90, 0.008, 6, false);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfafafc,
    transparent: true,
    opacity: 0.16,
  });
  stageGroup.add(new THREE.Mesh(haloGeo, haloMat));

  // Traveling vermilion energy pulses along the main curve
  const PULSE_N = 6;
  const pulseGeo = new THREE.SphereGeometry(0.055, 12, 12);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xff8078 });
  const pulses = Array.from({ length: PULSE_N }, (_, i) => {
    const m = new THREE.Mesh(pulseGeo, pulseMat);
    stageGroup.add(m);
    return { mesh: m, offset: i / PULSE_N };
  });

  /* Subtle ambient depth particles (restrained, architectural dust) */
  const DUST_N = mobile ? 55 : 110;
  const dustPos = new Float32Array(DUST_N * 3);
  for (let i = 0; i < DUST_N; i++) {
    const t = (i * 0.6180339887) % 1;
    const t2 = ((i * 0.3819660113) + 0.17) % 1;
    const t3 = ((i * 0.7548776662) + 0.41) % 1;
    dustPos[i * 3] = (t - 0.35) * 16;
    dustPos[i * 3 + 1] = (t2 - 0.5) * 9;
    dustPos[i * 3 + 2] = (t3 - 0.5) * 8 - 1.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xfafafc,
    size: 0.035,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  stageGroup.add(dust);

  /* ---------------- Sizing & Responsive Framing ---------------- */
  let dprCap = mobile || isCoarse() ? 1.5 : 1.75;
  let dpr = Math.min(window.devicePixelRatio || 1, dprCap);
  let width = 1;
  let height = 1;

  function applyLayout() {
    mobile = isMobile();
    dprCap = mobile || isCoarse() ? 1.5 : 1.75;
    dpr = Math.min(window.devicePixelRatio || 1, dprCap);

    const rect = hero.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    camera.aspect = width / height;
    camera.fov = mobile ? 42 : width < 1100 ? 37 : 33;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    stat.dpr = dpr;

    panels.forEach((p) => {
      p.base = mobile ? p.cfg.mobile : p.cfg.desktop;
      const sc = p.base.s || 1.0;
      p.group.scale.set(sc, sc, sc);
    });
    flowTube.visible = !mobile;
  }

  /* ---------------- Pointer, Raycaster & Scroll ---------------- */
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
    pointerNDC.set(pointer.tx, pointer.ty);
  };

  window.addEventListener('pointermove', updatePointer, { passive: true });
  hero.addEventListener('pointerleave', () => {
    pointer.inside = false;
    pointer.tx = 0;
    pointer.ty = 0;
    pointerNDC.set(9, 9);
  });

  // Tap/click detection with movement threshold so mobile scrolling never triggers
  hero.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  }, { passive: true });

  let pulseBoost = 0;
  hero.addEventListener('pointerup', (e) => {
    if (!downPos) return;
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    downPos = null;
    if (dist > 10) return; // ignore scroll drags
    if (e.target && e.target.closest('a, button')) return;
    pulseBoost = 1.0;
  }, { passive: true });

  const getScrollProgress = () => {
    const h = hero.offsetHeight || window.innerHeight || 1;
    return Math.max(0, Math.min(1.2, window.scrollY / h));
  };

  /* ---------------- Focus Readout UI ---------------- */
  function setFocusLabel(idx) {
    if (!focusEl || !focusIdxEl || !focusNameEl) return;
    if (idx >= 0 && PLATES[idx]) {
      focusIdxEl.textContent = PLATES[idx].idx;
      focusNameEl.textContent = PLATES[idx].name;
      focusEl.classList.add('is-active');
    } else {
      focusEl.classList.remove('is-active');
    }
  }

  /* ---------------- Independent Visibility & Context Gates ---------------- */
  let cvVisible = true;
  let ioVisible = true;
  let tabVisible = !document.hidden;
  let contextLost = false;
  let liveShown = false;
  let raf = 0;
  let lastTs = 0;
  let elapsed = 0;
  let slowFrames = 0;
  let smoothAvgMs = 16.6;

  const canRun = () => cvVisible && ioVisible && tabVisible && !contextLost && !reduced;

  function showCanvasOnce() {
    if (liveShown || contextLost) return;
    liveShown = true;
    hero.classList.add('is-gl-live');
  }

  const _tmpVec = new THREE.Vector3();

  function renderFrame(t, dt) {
    // Smooth pointer inertia
    const lerpK = 1 - Math.exp(-dt * 4.5);
    pointer.x += (pointer.tx - pointer.x) * lerpK;
    pointer.y += (pointer.ty - pointer.y) * lerpK;
    pulseBoost = Math.max(0, pulseBoost - dt * 1.4);

    const sc = getScrollProgress();

    // Gentle camera orbital parallax + scroll depth glide
    const baseZ = mobile ? 12.6 : 11.2;
    const camX = (mobile ? 0 : -0.55) + pointer.x * (mobile ? 0.25 : 0.72);
    const camY = (mobile ? 0.35 : 0.1) + pointer.y * (mobile ? 0.2 : 0.46) - sc * 0.9;
    const camZ = baseZ - sc * 1.65;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(mobile ? 0 : 1.1, mobile ? 0.55 : 0.05 - sc * 0.45, -0.35);

    // Move warm vermilion point light gently with pointer
    pointerLight.position.set(
      (mobile ? 0 : 1.8) + pointer.x * 3.2,
      (mobile ? 1.4 : 0.4) + pointer.y * 2.2,
      4.2
    );
    pointerLight.intensity = 1.7 + pulseBoost * 1.6;

    // Raycast hover focus on desktop fine pointers
    if (!reduced && !mobile && pointer.inside) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const nextHover = hits.length ? hits[0].object.userData.panelIndex : -1;
      if (nextHover !== hoveredIdx) {
        hoveredIdx = nextHover;
        stat.hoveredIndex = hoveredIdx;
        setFocusLabel(hoveredIdx);
      }
    } else if (hoveredIdx !== -1) {
      hoveredIdx = -1;
      stat.hoveredIndex = -1;
      setFocusLabel(-1);
    }

    // Update each 3D editorial panel
    const hLerp = 1 - Math.exp(-dt * 7.5);
    for (let i = 0; i < panels.length; i++) {
      const p = panels[i];
      const targetH = i === hoveredIdx ? 1 : 0;
      p.hoverAmt += (targetH - p.hoverAmt) * hLerp;

      const bobY = reduced ? 0 : Math.sin(t * 0.65 + p.phase) * 0.085;
      const bobX = reduced ? 0 : Math.cos(t * 0.45 + p.phase) * 0.045;
      const fanX = sc * (p.base.x >= 1.5 ? 1.15 : -0.65) * (0.4 + i * 0.08);
      const fanZ = -sc * 0.6;

      p.group.position.set(
        p.base.x + bobX + fanX,
        p.base.y + bobY + sc * 0.55,
        p.base.z + fanZ + p.hoverAmt * 0.55 + pulseBoost * 0.22
      );
      p.group.rotation.set(
        p.base.rx + (reduced ? 0 : Math.sin(t * 0.4 + p.phase) * 0.015) - pointer.y * 0.04,
        p.base.ry + (reduced ? 0 : Math.cos(t * 0.35 + p.phase) * 0.025) + pointer.x * 0.075 - p.hoverAmt * (p.base.ry * 0.45),
        p.base.rz
      );

      // Edge & vermilion top bar feedback
      const baseEdge = p.cfg.accent ? 0.52 : 0.2;
      p.edgeMat.opacity = baseEdge + p.hoverAmt * 0.48;
      if (p.hoverAmt > 0.05) {
        p.edgeMat.color.setHex(0xfd6262);
      } else {
        p.edgeMat.color.setHex(p.cfg.accent ? 0xfd6262 : 0xfafafc);
      }
      p.barMat.opacity = p.cfg.accent ? 0.92 : p.hoverAmt * 0.95;
      p.faceMat.emissiveIntensity = 0.2 + p.hoverAmt * 0.14;
    }

    // Traveling pulses along the conversion flow spline
    for (let i = 0; i < pulses.length; i++) {
      const pu = pulses[i];
      const u = (pu.offset + t * (0.065 + pulseBoost * 0.06)) % 1;
      flowCurve.getPointAt(u, _tmpVec);
      pu.mesh.position.copy(_tmpVec);
      pu.mesh.visible = !mobile;
    }

    dust.rotation.y = t * 0.018;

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

    // Gentle adaptive DPR (scales down under sustained load, recovers cleanly at 60Hz <= 17.5ms)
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

    renderFrame(elapsed, dt);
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
      if (cvVisible && ioVisible && tabVisible) {
        renderFrame(0.6, 0.016);
      }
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
    syncRunState();
  };
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', onReduceChange);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      applyLayout();
      if (reduced && !contextLost) renderFrame(0.6, 0.016);
    }, 120);
  });

  /* Kickoff */
  applyLayout();
  stat.ok = true;
  renderFrame(0.6, 0.016);
  syncRunState();
}
