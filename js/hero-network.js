/* ==========================================================================
   JASS, inc. — FV 案B "Spatial Ad-Network 3D"
   Three.js r187 (local ES module via importmap, no CDN)

   - A Fibonacci point-cloud globe (media / affiliators / consumers) with a
     depth-faded custom shader, sparse outer dust, tilted orbit rings.
   - ~110 brighter "media nodes" (InstancedMesh) are the arc endpoints.
   - Vermilion arcs: CatmullRomCurve3 → TubeGeometry with a travelling
     head/tail shader + a glow sprite riding the head.
   - Three modes reshape the arcs:
       network  : node → node, high great-circle arcs (distribution)
       social   : cascading bursts from one origin + surface ripples
       converge : every arc dives into the JASSNET core
   - Pointer parallax, drag-to-spin with inertia, auto-rotation.
   - prefers-reduced-motion: one composed still frame per mode.
   ========================================================================== */
import * as THREE from 'three';

const root = document.querySelector('[data-fvb]');
if (root) init();

function init() {
  const host = root.querySelector('[data-fvb-gl]');
  const coreLabel = root.querySelector('[data-fvb-core]');
  const modeBtns = Array.from(root.querySelectorAll('[data-fvb-mode]'));
  const capK = root.querySelector('[data-fvb-cap-k]');
  const capT = root.querySelector('[data-fvb-cap-t]');
  const reveal = root.querySelector('[data-fv-reveal]');
  requestAnimationFrame(() => requestAnimationFrame(() => reveal && reveal.classList.add('is-in')));

  const MODES = {
    network: { k: 'DISTRIBUTION', t: '多数のメディアと、数千〜数万フォロワーを持つアフィリエイターを通じて、広告を「広く」「深く」届けます。', mix: 0.06, conv: 0, cam: 9.2, every: 0.16 },
    social: { k: 'SOCIAL DIFFUSION', t: '購入・契約時にSNS口コミが影響する割合は55%。インフルエンサーや生活者の「第三者の声」が拡散の起点になります。', mix: 0.3, conv: 0, cam: 9.0, every: 0.9 },
    converge: { k: 'CONVERSION POINT', t: 'Web申込・来店・本契約——どこを成果にするかを1社ずつ設計し、成果が出た分だけJASSNETで後払い。', mix: 0.12, conv: 1, cam: 8.7, every: 0.12 },
  };

  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reduceMQ.matches;

  /* ---------- Mode UI (works even without WebGL) ---------- */
  let mode = 'network';
  function setMode(m) {
    if (!MODES[m]) return;
    mode = m;
    root.dataset.mode = m;
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fvbMode === m)));
    if (capK) capK.textContent = MODES[m].k;
    if (capT) capT.textContent = MODES[m].t;
    if (gl) gl.onMode(m);
  }
  modeBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.fvbMode)));

  /* ---------- WebGL ---------- */
  let gl = null;
  try { gl = buildScene(); } catch (e) { gl = null; }
  if (gl) setMode(mode);

  function buildScene() {
    const canvas = document.createElement('canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no webgl');
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 9.2);

    const RED = new THREE.Color('#fd6262');
    const RED_HOT = new THREE.Color('#ff8a7a');
    const WHITE = new THREE.Color('#e6e9ef');
    const R = 2.2;

    const world = new THREE.Group();     // positioned in frame (layout)
    const spin = new THREE.Group();      // rotated (auto / drag / parallax)
    world.add(spin);
    scene.add(world);
    spin.rotation.x = 0.32;

    /* --- glow texture (shared) --- */
    const glowTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.18, 'rgba(255,200,190,0.85)');
      grd.addColorStop(0.42, 'rgba(253,98,98,0.28)');
      grd.addColorStop(1, 'rgba(253,98,98,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();

    /* --- point-cloud globe --- */
    const small = Math.min(window.innerWidth, window.innerHeight) < 600;
    const N = small ? 1500 : 2800;
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const jitter = 1 + (Math.random() - 0.5) * 0.02;
      pos[i * 3] = Math.cos(th) * r * R * jitter;
      pos[i * 3 + 1] = y * R * jitter;
      pos[i * 3 + 2] = Math.sin(th) * r * R * jitter;
      seed[i] = Math.random();
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    gGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const gUni = {
      uTime: { value: 0 }, uPR: { value: 1 }, uSize: { value: small ? 3.6 : 4.2 },
      uA: { value: WHITE }, uB: { value: RED }, uMix: { value: 0.06 }, uConv: { value: 0 },
      uWave: { value: new THREE.Vector4(0, 1, 0, -10) },
    };
    const gMat = new THREE.ShaderMaterial({
      uniforms: gUni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        attribute float aSeed;
        uniform float uTime, uPR, uSize, uMix, uConv;
        uniform vec4 uWave; // xyz origin dir, w start time
        varying float vA; varying float vRed;
        void main(){
          vec3 p = position;
          float wobble = sin(uTime * 0.9 + aSeed * 40.0) * 0.012;
          p *= 1.0 + wobble - uConv * 0.06 * (0.5 + 0.5 * sin(aSeed * 30.0 + uTime * 1.4));
          // social ripple: a ring of light running across the surface
          float ang = acos(clamp(dot(normalize(position), normalize(uWave.xyz)), -1.0, 1.0));
          float age = uTime - uWave.w;
          float ring = exp(-pow((ang - age * 0.9) * 9.0, 2.0)) * smoothstep(3.2, 0.0, age);
          p *= 1.0 + ring * 0.05;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vec3 n = normalize(normalMatrix * normalize(position));
          float facing = smoothstep(-0.35, 0.6, n.z);
          float tw = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed) + aSeed * 60.0);
          vA = (0.22 + 0.78 * facing) * (0.6 + 0.4 * tw) + ring * 0.9;
          vRed = step(1.0 - uMix, aSeed) + ring;
          gl_PointSize = uSize * uPR * (1.0 + ring * 1.4) * (8.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uA, uB;
        varying float vA; varying float vRed;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          float a = smoothstep(0.5, 0.0, d);
          vec3 col = mix(uA, uB, clamp(vRed, 0.0, 1.0));
          gl_FragColor = vec4(col * a * vA, a * vA);
        }`,
    });
    const globe = new THREE.Points(gGeo, gMat);
    spin.add(globe);

    /* --- atmosphere rim (gives the cloud a volume) --- */
    const atm = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.03, 64, 48),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uMix: gUni.uMix },
        vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform float uMix; varying vec3 vN; varying vec3 vV;
          void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 3.0);
            vec3 c = mix(vec3(0.62,0.66,0.74), vec3(0.99,0.38,0.38), 0.35 + uMix);
            gl_FragColor = vec4(c * f * 0.55, f * 0.55); }`,
      }),
    );
    spin.add(atm);

    /* --- outer dust --- */
    const D = small ? 260 : 520;
    const dPos = new Float32Array(D * 3);
    for (let i = 0; i < D; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(R * (1.25 + Math.random() * 1.2));
      dPos.set([v.x, v.y, v.z], i * 3);
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0x9aa0aa, size: 0.018, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    spin.add(dust);

    /* --- orbit rings + satellites --- */
    const rings = [];
    const ringDefs = [
      { r: R * 1.22, tilt: [1.2, 0.1, 0.3], speed: 0.22 },
      { r: R * 1.42, tilt: [0.4, 0.9, -0.2], speed: -0.15 },
      { r: R * 1.62, tilt: [1.7, -0.5, 0.6], speed: 0.1 },
    ];
    ringDefs.forEach((d, k) => {
      const pts = [];
      for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * d.r, Math.sin(a) * d.r, 0)); }
      const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: k === 0 ? 0xfd6262 : 0xcfd3da, transparent: true, opacity: k === 0 ? 0.3 : 0.09, depthWrite: false, blending: THREE.AdditiveBlending }));
      const holder = new THREE.Group();
      holder.rotation.set(...d.tilt);
      holder.add(line);
      const sat = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: k === 0 ? 0xfd6262 : 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      sat.scale.setScalar(k === 0 ? 0.22 : 0.14);
      holder.add(sat);
      spin.add(holder);
      rings.push({ holder, sat, d, phase: Math.random() * 6.28, line });
    });

    /* --- media nodes (InstancedMesh) --- */
    const M = small ? 64 : 96;
    const nodeDirs = [];
    for (let i = 0; i < M; i++) nodeDirs.push(new THREE.Vector3().randomDirection());
    const nodeGeo = new THREE.OctahedronGeometry(0.026, 0);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, M);
    const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3();
    const nodeHeat = new Float32Array(M);
    function writeNode(i) {
      const p = nodeDirs[i].clone().multiplyScalar(R * 1.005);
      const s = 1 + nodeHeat[i] * 1.8;
      tmpS.set(s, s, s);
      tmpQ.setFromAxisAngle(nodeDirs[i], i);
      tmpM.compose(p, tmpQ, tmpS);
      nodes.setMatrixAt(i, tmpM);
      const c = WHITE.clone().lerp(RED_HOT, Math.min(1, nodeHeat[i] * 1.2 + (i % 9 === 0 ? 0.6 : 0)));
      nodes.setColorAt(i, c);
    }
    for (let i = 0; i < M; i++) writeNode(i);
    spin.add(nodes);

    /* --- JASSNET core --- */
    const coreUni = { uTime: { value: 0 }, uBoost: { value: 0 } };
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 48, 32),
      new THREE.ShaderMaterial({
        uniforms: coreUni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform float uTime,uBoost; varying vec3 vN; varying vec3 vV;
          void main(){ float f = pow(1.0-max(dot(vN,vV),0.0), 2.2); float pulse = 0.85+0.15*sin(uTime*2.4);
            vec3 c = mix(vec3(1.0,0.36,0.36), vec3(1.0,0.92,0.88), 1.0-f) ;
            float a = (0.35 + f*0.9) * pulse * (0.75 + uBoost*0.6);
            gl_FragColor = vec4(c*a, a); }`,
      }),
    );
    spin.add(core);
    const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfd6262, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }));
    coreGlow.scale.setScalar(1.9);
    spin.add(coreGlow);
    // inner shell lines (latitude) hint the "platform" inside
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.006, 6, 120), new THREE.MeshBasicMaterial({ color: 0xfd6262, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    coreRing.rotation.x = Math.PI / 2.2;
    spin.add(coreRing);

    /* --- ripple rings (social) --- */
    const ripples = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 64), new THREE.MeshBasicMaterial({ color: 0xfd6262, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.visible = false; spin.add(m); ripples.push({ m, t0: -10, dir: new THREE.Vector3() });
    }
    function spawnRipple(dir, t) {
      const rp = ripples.find((x) => t - x.t0 > 2.4) || ripples[0];
      rp.t0 = t; rp.dir.copy(dir);
      rp.m.position.copy(dir).multiplyScalar(R * 1.01);
      rp.m.lookAt(dir.clone().multiplyScalar(R * 3));
      rp.m.visible = true;
    }

    /* --- arcs --- */
    const arcMatBase = {
      vertexShader: `varying float vX; void main(){ vX = uv.x; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float uHead,uLen,uAlpha; uniform vec3 uColor; varying float vX;
        void main(){
          float tail = smoothstep(uHead-uLen, uHead, vX) * step(vX, uHead);
          float trail = step(vX, uHead) * 0.10;
          float hot = smoothstep(uHead-0.04, uHead, vX) * step(vX, uHead);
          float a = (tail*0.9 + trail) * uAlpha;
          vec3 c = mix(uColor, vec3(1.0,0.93,0.9), hot*0.8);
          gl_FragColor = vec4(c*a, a);
        }`,
    };
    const arcs = [];
    const POOL = small ? 22 : 36;
    for (let i = 0; i < POOL; i++) {
      const mat = new THREE.ShaderMaterial({
        ...arcMatBase,
        uniforms: { uHead: { value: 0 }, uLen: { value: 0.4 }, uAlpha: { value: 0 }, uColor: { value: RED.clone() } },
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
      mesh.visible = false;
      const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb4a8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      head.scale.setScalar(0.16); head.visible = false;
      spin.add(mesh); spin.add(head);
      arcs.push({ mesh, head, curve: null, t0: 0, dur: 1, live: false, endNode: -1, kind: '', next: null });
    }
    const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();

    function makeArc(a, b, kind, t, opts = {}) {
      const arc = arcs.find((x) => !x.live);
      if (!arc) return null;
      let pts;
      if (kind === 'core') {
        const side = new THREE.Vector3().crossVectors(a, new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(R * 0.45);
        pts = [a.clone().multiplyScalar(R), a.clone().multiplyScalar(R * 1.18).add(side), a.clone().multiplyScalar(R * 0.55).add(side.multiplyScalar(0.4)), new THREE.Vector3(0, 0, 0)];
      } else {
        const ang = a.angleTo(b);
        const h = kind === 'social' ? 1.08 + ang * 0.12 : 1.12 + ang * 0.28;
        const mid = v1.copy(a).add(b).normalize();
        const q1 = a.clone().lerp(b, 0.25).normalize().multiplyScalar(R * (1 + (h - 1) * 0.75));
        const q2 = mid.clone().multiplyScalar(R * h);
        const q3 = a.clone().lerp(b, 0.75).normalize().multiplyScalar(R * (1 + (h - 1) * 0.75));
        pts = [a.clone().multiplyScalar(R), q1, q2, q3, b.clone().multiplyScalar(R)];
      }
      arc.curve = new THREE.CatmullRomCurve3(pts);
      arc.mesh.geometry.dispose();
      arc.mesh.geometry = new THREE.TubeGeometry(arc.curve, 64, kind === 'core' ? 0.013 : 0.011, 6, false);
      const u = arc.mesh.material.uniforms;
      u.uColor.value.copy(opts.white ? WHITE : RED);
      u.uLen.value = kind === 'social' ? 0.55 : 0.42;
      arc.t0 = t; arc.dur = opts.dur || (kind === 'core' ? 1.7 : 1.5 + a.angleTo(b || a) * 0.35);
      arc.live = true; arc.kind = kind; arc.endNode = opts.endNode ?? -1; arc.next = opts.next || null;
      arc.mesh.visible = true; arc.head.visible = true;
      return arc;
    }
    function randNode() { return Math.floor(Math.random() * M); }
    function nearNodes(i, minA, maxA, count) {
      const out = [];
      const order = nodeDirs.map((d, k) => [k, d.angleTo(nodeDirs[i])]).filter(([, a]) => a > minA && a < maxA).sort(() => Math.random() - 0.5);
      for (const [k] of order) { out.push(k); if (out.length >= count) break; }
      return out;
    }

    let spawnAcc = 0;
    function spawn(t) {
      if (mode === 'network') {
        let a = randNode(), b = randNode(), guard = 0;
        while (nodeDirs[a].angleTo(nodeDirs[b]) < 0.7 && guard++ < 10) b = randNode();
        makeArc(nodeDirs[a], nodeDirs[b], 'net', t, { endNode: b, white: Math.random() < 0.22 });
      } else if (mode === 'social') {
        const o = randNode();
        spawnRipple(nodeDirs[o], t);
        gUni.uWave.value.set(nodeDirs[o].x, nodeDirs[o].y, nodeDirs[o].z, t);
        nodeHeat[o] = 1;
        nearNodes(o, 0.18, 0.75, 5).forEach((k) => {
          makeArc(nodeDirs[o], nodeDirs[k], 'social', t, { endNode: k, dur: 1.0, next: { from: k, depth: 1 } });
        });
      } else {
        const a = randNode();
        nodeHeat[a] = 0.8;
        makeArc(nodeDirs[a], null, 'core', t, { white: Math.random() < 0.15 });
      }
    }
    function burstStill() {
      // reduced motion: a composed still of the current mode
      arcs.forEach((x) => { x.live = false; x.mesh.visible = false; x.head.visible = false; });
      const t = 0;
      const count = mode === 'social' ? 3 : 14;
      for (let i = 0; i < count; i++) spawn(t);
      arcs.forEach((x, k) => {
        if (!x.live) return;
        const u = x.mesh.material.uniforms;
        u.uHead.value = 0.55 + ((k * 37) % 40) / 100;
        u.uLen.value = 0.75;
        u.uAlpha.value = 0.85;
        x.head.position.copy(x.curve.getPointAt(Math.min(1, u.uHead.value)));
      });
    }

    /* --- layout --- */
    let W = 1, H = 1;
    function layout() {
      const r = root.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      gUni.uPR.value = renderer.getPixelRatio();
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const halfW = halfH * camera.aspect;
      if (W >= 1024) {
        // right-hand stage, sphere centred at ~72% width, slightly above centre
        const s = Math.min(1.08, (halfW * 0.62) / (R * 1.45));
        world.scale.setScalar(s);
        world.position.set(halfW * 0.42, -halfH * 0.05, 0);
      } else {
        const s = Math.min((halfW * 0.98) / (R * 1.2), (halfH * 0.5) / (R * 1.2));
        world.scale.setScalar(s);
        world.position.set(halfW * 0.08, -halfH * 0.52, 0);
      }
      camera.updateProjectionMatrix();
    }

    /* --- interaction --- */
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    let drag = null, yawVel = 0, yaw = 0;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
        ptr.ty = (e.clientY / window.innerHeight) * 2 - 1;
      }
      if (drag) {
        const dx = e.clientX - drag.x; drag.x = e.clientX;
        yawVel = dx * 0.0042; yaw += yawVel;
        if (reduced) requestRender();
      }
      wake();
    }, { passive: true });
    canvas.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX };
      root.classList.add('is-dragging');
    });
    window.addEventListener('pointerup', () => { drag = null; root.classList.remove('is-dragging'); });
    window.addEventListener('pointercancel', () => { drag = null; root.classList.remove('is-dragging'); });

    /* --- loop --- */
    let raf = 0, visible = true, last = performance.now(), t = 0;
    let camZ = 9.2;
    const tmpV = new THREE.Vector3();
    function updateCoreLabel() {
      tmpV.set(0, 0, 0); core.localToWorld(tmpV); tmpV.project(camera);
      const x = (tmpV.x * 0.5 + 0.5) * W, y = (-tmpV.y * 0.5 + 0.5) * H;
      if (coreLabel) coreLabel.style.transform = `translate3d(${(x + 26).toFixed(1)}px, ${(y + 18).toFixed(1)}px, 0)`;
    }
    function frame(now) {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!reduced) t += dt;
      const md = MODES[mode];

      // smooth uniforms toward the mode
      gUni.uMix.value += (md.mix - gUni.uMix.value) * 0.05;
      gUni.uConv.value += (md.conv - gUni.uConv.value) * 0.04;
      gUni.uTime.value = t; coreUni.uTime.value = t;
      camZ += (md.cam - camZ) * 0.04;
      camera.position.z = camZ;

      if (!reduced) {
        ptr.x += (ptr.tx - ptr.x) * 0.05; ptr.y += (ptr.ty - ptr.y) * 0.05;
        if (!drag) { yawVel *= 0.94; yaw += yawVel + dt * 0.09; }
        spin.rotation.y = yaw + ptr.x * 0.32;
        spin.rotation.x = 0.32 + ptr.y * 0.18;
        world.rotation.z = ptr.x * -0.04;
      } else {
        spin.rotation.y = yaw + 0.6;
      }

      rings.forEach((r) => {
        r.phase += dt * r.d.speed;
        r.sat.position.set(Math.cos(r.phase) * r.d.r, Math.sin(r.phase) * r.d.r, 0);
      });
      coreRing.rotation.z += dt * 0.4;

      // spawn
      if (!reduced) {
        spawnAcc += dt;
        if (spawnAcc > md.every) { spawnAcc = 0; spawn(t); }
      }

      // arcs
      let coreHits = 0;
      for (const arc of arcs) {
        if (!arc.live || reduced) continue;
        const p = (t - arc.t0) / arc.dur;
        const u = arc.mesh.material.uniforms;
        const head = Math.min(1 + u.uLen.value, p * (1 + u.uLen.value));
        u.uHead.value = head;
        u.uAlpha.value = Math.min(1, p * 6) * (1 - Math.max(0, (p - 0.85) / 0.15));
        if (head <= 1) { arc.head.visible = true; arc.head.position.copy(arc.curve.getPointAt(Math.max(0, head))); }
        else {
          arc.head.visible = false;
          if (!arc.arrived) {
            arc.arrived = true;
            if (arc.endNode >= 0) nodeHeat[arc.endNode] = 1;
            if (arc.kind === 'core') coreHits++;
            if (arc.next && arc.next.depth < 2 && mode === 'social') {
              const from = arc.next.from;
              nearNodes(from, 0.15, 0.55, 2).forEach((k) => makeArc(nodeDirs[from], nodeDirs[k], 'social', t, { endNode: k, dur: 0.9, next: { from: k, depth: arc.next.depth + 1 } }));
            }
          }
        }
        if (p >= 1) { arc.live = false; arc.arrived = false; arc.mesh.visible = false; arc.head.visible = false; }
      }
      coreUni.uBoost.value = Math.min(1.6, coreUni.uBoost.value * 0.94 + coreHits * 0.35 + (mode === 'converge' ? 0.02 : 0));
      coreGlow.scale.setScalar(1.9 + coreUni.uBoost.value * 0.5 + (mode === 'converge' ? 0.5 : 0));

      // ripples
      ripples.forEach((rp) => {
        const age = t - rp.t0;
        if (age > 2.4 || age < 0) { rp.m.visible = false; return; }
        const s = 0.05 + age * 0.55;
        rp.m.scale.setScalar(s);
        rp.m.material.opacity = (1 - age / 2.4) * 0.7;
      });

      // node heat decay
      let dirty = false;
      for (let i = 0; i < M; i++) { if (nodeHeat[i] > 0.001) { nodeHeat[i] *= 0.95; writeNode(i); dirty = true; } }
      if (dirty) { nodes.instanceMatrix.needsUpdate = true; if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true; }

      renderer.render(scene, camera);
      updateCoreLabel();
      root.classList.add('is-gl');
      window.__fvState = { variant: 'B', mode, liveArcs: arcs.filter((a) => a.live).length, t: +t.toFixed(2), drawCalls: renderer.info.render.calls };

      if (!reduced) raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && visible && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function requestRender() { if (!raf && visible) raf = requestAnimationFrame(frame); }

    const io = new IntersectionObserver((en) => {
      visible = en[0].isIntersecting && !document.hidden;
      if (visible) { last = performance.now(); requestRender(); }
    }, { threshold: 0.02 });
    io.observe(root);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) { last = performance.now(); requestRender(); } });
    window.addEventListener('resize', () => { layout(); requestRender(); });
    reduceMQ.addEventListener('change', (e) => {
      reduced = e.matches;
      if (reduced) burstStill();
      last = performance.now(); requestRender();
    });

    layout();
    if (reduced) burstStill();
    requestRender();

    return {
      onMode(m) {
        if (reduced) {
          gUni.uMix.value = MODES[m].mix; gUni.uConv.value = MODES[m].conv; camZ = MODES[m].cam;
          coreUni.uBoost.value = m === 'converge' ? 1.2 : 0;
          burstStill();
          requestRender();
        } else {
          spawnAcc = 10; // immediate first spawn in the new mode
          wake();
        }
      },
    };
  }
}
