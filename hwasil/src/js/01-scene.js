(function () {
  'use strict';
  var T = window.THREE;
  var $ = function (s) { return document.querySelector(s); };
  if (!T) {
    $('#intro').innerHTML = '<div class="card"><h1>불러오지 못했어요</h1><p>인터넷 연결을 확인하고 다시 열어 주세요.</p></div>';
    return;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261102);
  const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function sanitize(t) {
    let out = '';
    for (const ch of Array.from(String(t))) {
      const c = ch.codePointAt(0);
      if (c < 32 || c === 127 || (c >= 0x200b && c <= 0x200f) || (c >= 0x2028 && c <= 0x202e) || (c >= 0x2060 && c <= 0x206f) || c === 0xfeff) continue;
      out += ch;
    }
    return out.trim();
  }

  /* ---------- renderer / scene ---------- */
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (e) {
    $('#intro').innerHTML = '<div class="card"><h1>3D를 켜지 못했어요</h1><p>이 기기의 브라우저가 WebGL을 지원하지 않는 것 같아요.</p></div>';
    return;
  }
  const QV = store('hw-q') === 'lo' ? 'lo' : store('hw-q') === 'mid' ? 'mid' : 'hi', MID = QV === 'mid';   /* three steps: high, middle (same picture, lighter: fewer glow points, no fireworks, a lower drawing scale), low */
  const HI = QV !== 'lo';                     /* graphics quality: high (shadows, more grass, butterflies...) or low */
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MID ? 1.5 : HI ? 2 : 1.5));
  renderer.shadowMap.enabled = HI; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.setSize(window.innerWidth, window.innerHeight);
  $('#stage').appendChild(renderer.domElement); if (QV !== 'lo') $('#stage').classList.add('grade');   /* a film-like grade over the whole picture: calmer colours, a touch warmer, a little more contrast */
  const cv = renderer.domElement;
  const scene = new T.Scene();
  const FOG_COL = 0xe4dac4;
  scene.background = new T.Color(FOG_COL);
  scene.fog = new T.Fog(FOG_COL, 95, 330);
  const SUN = new T.Vector3(-0.5, 0.62, -0.6).normalize();       /* direction towards the sun */
  const sky = new T.Mesh(new T.SphereGeometry(350, 24, 14), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new T.Color(0x6fb3ea) }, mid: { value: new T.Color(0xc4e4f6) }, bot: { value: new T.Color(0xf8eed8) }, sunDir: { value: SUN }, glowCol: { value: new T.Color(1.0, 0.88, 0.62) } },
    vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 glowCol; varying vec3 vP; void main() { vec3 d = normalize(vP); float h = d.y; vec3 c = mix(bot, mid, smoothstep(-0.02, 0.14, h)); c = mix(c, top, smoothstep(0.12, 0.7, h)); float s = max(dot(d, normalize(sunDir)), 0.0); c += glowCol * (pow(s, 6.0) * 0.28 + pow(s, 80.0) * 0.5); gl_FragColor = vec4(c, 1.0); }'
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; sky.userData.noShadow = true; scene.add(sky);
  /* time of day and weather are shared state: ATM is updated every frame (see updateAtmosphere); other parts register hooks to follow it */
  const ATM = { t: 0.27, night: 0, rain: 0, snow: 0, fog: 0, cloud: 0, weather: 'clear' };
  const atmHooks = [], winMats = []; let beamMat = null;
  const anim = [];                       /* per-frame animations: fn(dt, t) */
  const SKYO = [];                       /* things in the sky or far out at sea: hidden while I am under water */
  const dotTexEarly = (function () { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();
  const starsMesh = (function () {
    const n = 650, a = new Float32Array(n * 3); let sd = 11;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const th = r() * 6.2832, y = 0.06 + r() * 0.94, q = Math.sqrt(1 - y * y); a[i * 3] = Math.cos(th) * q * 330; a[i * 3 + 1] = y * 330; a[i * 3 + 2] = Math.sin(th) * q * 330; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const m = new T.Points(g, new T.PointsMaterial({ size: 3.2, sizeAttenuation: false, map: dotTexEarly, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    m.renderOrder = -9; m.frustumCulled = false; m.userData.noShadow = true; m.visible = false; sky.add(m); return m;
  })();
  const moonSprite = (function () {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,245,1)'); g.addColorStop(0.28, 'rgba(250,250,235,1)'); g.addColorStop(0.34, 'rgba(220,230,255,0.45)'); g.addColorStop(1, 'rgba(180,200,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const m = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, opacity: 0 }));
    m.scale.set(46, 46, 1); m.position.set(0.45, 0.7, 0.5).normalize().multiplyScalar(320); m.renderOrder = -9; m.userData.noShadow = true; m.visible = false; sky.add(m); return m;
  })();
  /* night sky shows: shooting stars now and then, and every few minutes (by the clock, so everybody sees the same one) an aurora or a meteor shower */
  const skyFx = (function () {
    const auroraMat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { time: { value: 0 }, k: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float time; uniform float k; varying vec2 vUv; void main() { float u = vUv.x, v = vUv.y; float w = sin(u * 18.0 + time * 0.35) * 0.5 + sin(u * 41.0 - time * 0.55) * 0.3 + sin(u * 7.0 + time * 0.2) * 0.4; float edge = 0.2 + 0.1 * w; float band = smoothstep(edge, edge + 0.07, v) * (1.0 - smoothstep(edge + 0.1, 0.95, v)); float rays = 0.55 + 0.45 * sin(u * 120.0 + w * 3.0 + time * 0.8); vec3 c = mix(vec3(0.15, 1.0, 0.55), vec3(0.2, 0.8, 1.0), smoothstep(0.25, 0.6, v)); c = mix(c, vec3(0.72, 0.32, 0.95), smoothstep(0.6, 0.95, v)); float fu = smoothstep(0.0, 0.14, u) * (1.0 - smoothstep(0.86, 1.0, u)); gl_FragColor = vec4(c, band * rays * fu * k * 0.85); }'
    });
    const aurora = new T.Mesh(new T.CylinderGeometry(320, 320, 300, 64, 1, true, Math.PI - 1.9, 3.8), auroraMat);
    aurora.position.y = 150; aurora.renderOrder = -8; aurora.frustumCulled = false; aurora.userData.noShadow = true; aurora.visible = false; sky.add(aurora);
    const sc = document.createElement('canvas'); sc.width = 128; sc.height = 8; const sq = sc.getContext('2d'), sg = sq.createLinearGradient(0, 0, 128, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.7, 'rgba(210,230,255,0.55)'); sg.addColorStop(1, 'rgba(255,255,255,1)'); sq.fillStyle = sg; sq.fillRect(0, 2, 128, 4);
    const streak = new T.CanvasTexture(sc), pool = [], seeds = { n: 7 };
    const rnd = () => (seeds.n = (seeds.n * 16807 + Math.random() * 1000) % 2147483647) / 2147483647;
    for (let i = 0; i < 8; i++) {
      const m = new T.Mesh(new T.PlaneGeometry(46, 2.4), new T.MeshBasicMaterial({ map: streak, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide }));
      m.renderOrder = -8; m.frustumCulled = false; m.visible = false; m.userData = { noShadow: true, life: 0, t: 0, d: new T.Vector3() }; sky.add(m); pool.push(m);
    }
    const P = new T.Vector3(), F = new T.Vector3(), R = new T.Vector3(), U = new T.Vector3(), D = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), MX = new T.Matrix4(), UP = new T.Vector3(0, 1, 0);
    function launch() {
      const m = pool.find(q => !q.visible); if (!m) return;
      const az = rnd() * 6.2832, el = 0.35 + rnd() * 0.95, c = Math.cos(el);
      P.set(Math.sin(az) * c, Math.sin(el), Math.cos(az) * c).multiplyScalar(300);
      F.copy(P).normalize(); R.crossVectors(UP, F).normalize(); U.crossVectors(F, R).normalize();
      const a = 0.35 + rnd() * 0.5, side = rnd() > 0.5 ? 1 : -1; D.copy(R).multiplyScalar(Math.cos(a) * side).addScaledVector(U, -Math.sin(a)).normalize();
      Z.copy(F).negate(); Y.crossVectors(Z, D).normalize(); MX.makeBasis(D, Y, Z); m.setRotationFromMatrix(MX);
      m.userData.p0 = P.clone(); m.userData.d.copy(D); m.userData.t = 0; m.userData.life = 0.7 + rnd() * 0.5; m.userData.sp = 190 + rnd() * 120; m.position.copy(P); m.material.opacity = 0; m.visible = true;
    }
    let next = 8, evSlot = -1, evKind = 'none', evEnv = 0;
    function clockEvent() {
      if (window.__hwSkyEv) return { kind: window.__hwSkyEv, env: 1, slot: -2 };
      const T0 = Date.now() / 1000 / 300, s = Math.floor(T0), u = T0 - s; let h = Math.imul(s, 2654435761) >>> 0; h = (h ^ (h >>> 13)) >>> 0; h = Math.imul(h, 1274126177) >>> 0;
      const k = h % 100; return { kind: k < 30 ? 'aurora' : k < 50 ? 'shower' : 'none', env: Math.min(1, u / 0.08, (1 - u) / 0.08), slot: s };
    }
    anim.push((dt, t) => {
      const off = window.__skyFxOff, vis = ATM.night * ATM.night * (1 - ATM.cloud * 0.8), ev = clockEvent();
      if (off || vis < 0.05) { aurora.visible = false; for (let i = 0; i < pool.length; i++) pool[i].visible = false; evSlot = ev.slot; return; }
      if (ev.slot !== evSlot) { evSlot = ev.slot; evKind = ev.kind; if (evKind !== 'none' && ATM.night > 0.6 && typeof toast === 'function' && typeof started !== 'undefined' && started) toast(evKind === 'aurora' ? '🌌 밤하늘에 오로라가 나타났어요. 올려다보세요!' : '🌠 유성우가 시작됐어요. 하늘을 올려다보세요!', 5000); }
      const au = ev.kind === 'aurora' ? ev.env * vis : 0; aurora.visible = au > 0.01; auroraMat.uniforms.k.value = au; auroraMat.uniforms.time.value = t;
      next -= dt; if (next <= 0) { launch(); next = ev.kind === 'shower' ? 0.25 + Math.random() * 0.7 : (9 + Math.random() * 20) / Math.max(0.3, vis); if (ev.kind === 'shower') next /= Math.max(0.4, ev.env); }
      for (let i = 0; i < pool.length; i++) {
        const m = pool[i]; if (!m.visible) continue; const q = m.userData; q.t += dt; const u = q.t / q.life;
        if (u >= 1) { m.visible = false; continue; }
        m.position.copy(q.p0).addScaledVector(q.d, q.sp * q.t); m.material.opacity = Math.min(1, u * 8, (1 - u) * 2.2) * vis;
      }
    });
    return { aurora: aurora };
  })();
  const camera = new T.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 1, 400);
  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h; camera.fov = w / h < 1 ? 64 : 52; camera.updateProjectionMatrix();
    if (pad.open) fitPad();
    if (watch.open) fitWatch();
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  const toonGrad = new T.DataTexture(new Uint8Array([104, 150, 200, 236, 255]), 5, 1, T.LuminanceFormat);   /* five soft steps of shade: rounder, less cut-out */
  toonGrad.minFilter = toonGrad.magFilter = T.NearestFilter; toonGrad.generateMipmaps = false; toonGrad.needsUpdate = true;
  /* every painted surface gets a hand-made grain: broad blotches and a fine tooth, fixed to the object so it never swims (off on the low setting) */
  const GRAIN = QV !== 'lo', grainFn = sh => {
    sh.vertexShader = 'varying vec3 vGw;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGw = position;');
    sh.fragmentShader = 'varying vec3 vGw;\nfloat gh(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\nfloat gn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(gh(i), gh(i + vec3(1.0, 0.0, 0.0)), f.x), mix(gh(i + vec3(0.0, 1.0, 0.0)), gh(i + vec3(1.0, 1.0, 0.0)), f.x), f.y), mix(mix(gh(i + vec3(0.0, 0.0, 1.0)), gh(i + vec3(1.0, 0.0, 1.0)), f.x), mix(gh(i + vec3(0.0, 1.0, 1.0)), gh(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity );\ndiffuseColor.rgb *= 0.86 + 0.18 * gn(vGw * 0.9) + 0.12 * gn(vGw * vec3(6.0, 2.2, 6.0));');
  };
  const WARM_TINT = new T.Color(0xd8b890), clayFn = sh => { grainFn(sh); sh.fragmentShader = sh.fragmentShader.replace('0.86 + 0.18 * gn(vGw * 0.9) + 0.12 * gn(vGw * vec3(6.0, 2.2, 6.0))', '0.93 + 0.08 * gn(vGw * 5.0) + 0.06 * gn(vGw * 19.0)'); };
  const L = (c, o) => { const m = new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: toonGrad }, o || {})); if (GRAIN) { m.onBeforeCompile = grainFn; m.customProgramCacheKey = () => 'grain'; } return m; };
  /* a blossom seen from any side: n flat diamond petals in a ring, tipped up a little, and an optional heart. One merged geometry, about as many triangles as the old ball */
  const blossomG = (r, n, heart) => { const P = [], put = g => { g = g.index ? g.toNonIndexed() : g; const a = g.attributes.position.array; for (let i = 0; i < a.length; i++) P.push(a[i]); };
    for (let i = 0; i < n; i++) { const an = i / n * 6.2832; put(new T.OctahedronGeometry(r * 0.5, 0).scale(1, 0.34, 0.62).rotateZ(0.32).translate(r * 0.56, r * 0.1, 0).rotateY(an)); }
    if (heart) put(new T.OctahedronGeometry(r * 0.3, 0).scale(1, 0.7, 1).translate(0, r * 0.1, 0));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  /* roof tiles drawn by the shader: rows by height, columns staggered row by row, each tile lit at its top, shadowed at its lower lip and tinted a little differently. R rows and C columns per metre */
  const tiled = (m, R, C) => { R = (R || 2.2).toFixed(2); C = (C || 2.4).toFixed(2); const g = m.onBeforeCompile === grainFn;
    m.onBeforeCompile = sh => { if (g) grainFn(sh);
      sh.vertexShader = 'varying vec3 vTp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTp = position;');
      sh.fragmentShader = 'varying vec3 vTp;\nfloat th(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity );\n{ float ry = vTp.y * ' + R + '; float rw = floor(ry), fy = fract(ry); float tu = (vTp.x + vTp.z) * ' + C + ' + rw * 0.5; float cu = floor(tu), fx = fract(tu); float ts = 0.8 + 0.3 * fy; ts *= 1.0 - 0.32 * (1.0 - smoothstep(0.0, 0.16, fy)); ts *= 1.0 - 0.24 * (1.0 - smoothstep(0.0, 0.1, fx)); ts *= 0.9 + 0.2 * th(vec2(rw, cu)); diffuseColor.rgb *= ts; }'); };
    m.customProgramCacheKey = () => 'tile' + R + '_' + C + (g ? 'g' : ''); return m; };
  /* wind: bends vertices with their height. mode 'local' uses the vertex height (+base), 'inst' the instance's own height */
  const swayT = { value: 0 };
  function sway(mat, amp, base, mode) {
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = swayT;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        'vec3 transformed = vec3(position);\n#ifdef USE_INSTANCING\nfloat ph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23;\nfloat hg = ' + (mode === 'inst' ? 'instanceMatrix[3].y' : 'max(position.y + ' + (base || 0).toFixed(2) + ', 0.0)') + ';\n#else\nfloat ph = 0.0; float hg = max(position.y + ' + (base || 0).toFixed(2) + ', 0.0);\n#endif\nfloat sw = sin(uTime * 1.7 + ph) * ' + amp.toFixed(3) + ' * hg;\ntransformed.x += sw; transformed.z += sw * 0.6;');
    };
    mat.customProgramCacheKey = () => 'sway' + amp + (mode || '') + (base || 0);
    return mat;
  }
  const B = (c, o) => new T.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
  function put(g, mesh, x, y, z) { mesh.position.set(x, y, z); g.add(mesh); return mesh; }
  const cyl = (a, b, h, s) => new T.CylinderGeometry(a, b, h, s || 10);
  const bx = (w, h, d) => new T.BoxGeometry(w, h, d);

