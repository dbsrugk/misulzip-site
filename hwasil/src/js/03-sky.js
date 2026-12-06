  /* ---------- sky: time of day (follows the clock, 30 minutes per day, the same for everybody) and weather (changes every 12 minutes) ---------- */
  const CYCLE = 1800, WX_SLOT = 720000;
  const STOPS = [
    { t: 0.00, top: 0x7aa0d8, mid: 0xf3c8b0, bot: 0xffd9a8, fog: 0xf0d6c4, hs: 0xffe3d0, hg: 0x9a8f78, hi: 0.5, sc: 0xffc9a0, si: 0.55, dir: [0.85, 0.2, -0.35], glow: 0xffc890, night: 0.1 },        /* sunrise */
    { t: 0.12, top: 0x7ea3be, mid: 0xcfdcd2, bot: 0xf4e0bc, fog: 0xe4dac4, hs: 0xe6eaf2, hg: 0x8c8a62, hi: 0.46, sc: 0xffd49a, si: 0.98, dir: [-0.62, 0.4, -0.6], glow: 0xffd890, night: 0 },     /* day */
    { t: 0.42, top: 0x7ea3be, mid: 0xcfdcd2, bot: 0xf4e0bc, fog: 0xe4dac4, hs: 0xe6eaf2, hg: 0x8c8a62, hi: 0.46, sc: 0xffd49a, si: 0.98, dir: [-0.72, 0.3, -0.45], glow: 0xffd088, night: 0 },
    { t: 0.55, top: 0x4a5a94, mid: 0xe8926a, bot: 0xffbc74, fog: 0xdcaa8c, hs: 0xffd0b0, hg: 0x8a7060, hi: 0.5, sc: 0xff9a55, si: 0.6, dir: [-0.85, 0.16, -0.3], glow: 0xff9a55, night: 0.15 },       /* sunset */
    { t: 0.65, top: 0x1f2a5a, mid: 0x62528a, bot: 0xd08478, fog: 0x6c5c78, hs: 0xa8a0cc, hg: 0x545070, hi: 0.5, sc: 0x9a9ae0, si: 0.4, dir: [-0.9, 0.06, -0.2], glow: 0xc88aa0, night: 0.55 },       /* dusk */
    { t: 0.78, top: 0x050919, mid: 0x0f1736, bot: 0x252c4c, fog: 0x171d33, hs: 0x7486c0, hg: 0x34395c, hi: 0.54, sc: 0x93a3da, si: 0.4, dir: [0.45, 0.7, 0.5], glow: 0x6f86c8, night: 1 },         /* night */
    { t: 0.92, top: 0x050919, mid: 0x0f1736, bot: 0x252c4c, fog: 0x171d33, hs: 0x7486c0, hg: 0x34395c, hi: 0.54, sc: 0x93a3da, si: 0.4, dir: [0.55, 0.6, 0.4], glow: 0x6f86c8, night: 1 },
    { t: 0.97, top: 0x1a2858, mid: 0x4a5a92, bot: 0xb08a9a, fog: 0x5a5c80, hs: 0xb0a0c8, hg: 0x4a4a60, hi: 0.44, sc: 0xb0a0c8, si: 0.3, dir: [0.7, 0.35, -0.1], glow: 0xb08a9a, night: 0.6 },    /* before dawn */
    { t: 1.00, top: 0x7aa0d8, mid: 0xf3c8b0, bot: 0xffd9a8, fog: 0xf0d6c4, hs: 0xffe3d0, hg: 0x9a8f78, hi: 0.5, sc: 0xffc9a0, si: 0.55, dir: [0.85, 0.2, -0.35], glow: 0xffc890, night: 0.1 }
  ].map(o => ({ t: o.t, top: new T.Color(o.top), mid: new T.Color(o.mid), bot: new T.Color(o.bot), fog: new T.Color(o.fog), hs: new T.Color(o.hs), hg: new T.Color(o.hg), hi: o.hi, sc: new T.Color(o.sc), si: o.si, dir: new T.Vector3(o.dir[0], o.dir[1], o.dir[2]), glow: new T.Color(o.glow), night: o.night }));
  const cur = { top: new T.Color(), mid: new T.Color(), bot: new T.Color(), fog: new T.Color(), hs: new T.Color(), hg: new T.Color(), hi: 0, sc: new T.Color(), si: 0, dir: new T.Vector3(), glow: new T.Color(), night: 0 };
  const atmMode = { time: store('hw-time') || 'auto', wx: store('hw-wx') || 'auto' };
  const WARM = new T.Color(0xffe2bd), WIN_DAY = new T.Color(0xfff3c8), WIN_NIGHT = new T.Color(0x24335f), BEAM_DAY = new T.Color(0xfff0b8), BEAM_NIGHT = new T.Color(0x8fa6e8);
  const dotTex = dotTexEarly;
  const WHITE = new T.Color(0xffffff), FIREFLY = new T.Color(0xc9ff6a), FLY_DAY = new T.Color(0xfff3c0), tTop = new T.Color(), tMid = new T.Color(), tBot = new T.Color(), tFog = new T.Color();
  let indoorK = 0, outK = 0, mktK = 0, vigLast = -1; const MKT_FOG = new T.Color(0x3a2418), MKT_WARM = new T.Color(0xffc890), stageEl = document.getElementById('stage');
  const fr = x => x - Math.floor(x);
  function weatherNow() { return 'clear'; }                /* the sky is always clear by default (rain, snow and fog are only there when somebody picks them in the settings) */
  function stopsAt(t) {
    let i = 0; while (i < STOPS.length - 2 && t >= STOPS[i + 1].t) i++;
    const a = STOPS[i], b = STOPS[i + 1], f0 = clamp((t - a.t) / (b.t - a.t), 0, 1), f = f0 * f0 * (3 - 2 * f0);
    ['top', 'mid', 'bot', 'fog', 'hs', 'hg', 'sc', 'glow'].forEach(k => cur[k].copy(a[k]).lerp(b[k], f));
    cur.hi = lerp(a.hi, b.hi, f); cur.si = lerp(a.si, b.si, f); cur.night = lerp(a.night, b.night, f); cur.dir.copy(a.dir).lerp(b.dir, f).normalize();
  }
  function desat(c, k) { const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; c.r += (l - c.r) * k; c.g += (l - c.g) * k; c.b += (l - c.b) * k; return c.multiplyScalar(1 - k * 0.18); }
  /* weather particles around the player: rain streaks and snow flakes, only seen outdoors */
  const WXB = 28, WXH = 22;
  const rain = (function () {
    const n = HI ? 1000 : 420, a = new Float32Array(n * 6), rx = new Float32Array(n), ry = new Float32Array(n), rz = new Float32Array(n);
    for (let i = 0; i < n; i++) { rx[i] = (Math.random() - 0.5) * 2 * WXB; ry[i] = Math.random() * WXH; rz[i] = (Math.random() - 0.5) * 2 * WXB; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xc4d6ee, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    m.frustumCulled = false; m.visible = false; m.userData.noShadow = true; scene.add(m); return { n: n, a: a, rx: rx, ry: ry, rz: rz, m: m, g: g };
  })();
  const snow = (function () {
    const n = HI ? 520 : 220, a = new Float32Array(n * 3), rx = new Float32Array(n), ry = new Float32Array(n), rz = new Float32Array(n);
    for (let i = 0; i < n; i++) { rx[i] = (Math.random() - 0.5) * 2 * WXB; ry[i] = Math.random() * WXH; rz[i] = (Math.random() - 0.5) * 2 * WXB; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const m = new T.Points(g, new T.PointsMaterial({ size: 0.42, map: dotTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    m.frustumCulled = false; m.visible = false; m.userData.noShadow = true; scene.add(m); return { n: n, a: a, rx: rx, ry: ry, rz: rz, m: m, g: g };
  })();
  /* the big instanced fields (grass, flowers, trees...) are split into square patches: a three.js instanced mesh is drawn whole or not at all, so one field of grass cost the whole world's triangles every frame, even indoors */
  const chunkList = [], chunkFr = new T.Frustum(), chunkPM = new T.Matrix4(), chunkInv = new T.Matrix4(), chunkSph = new T.Sphere();
  function chunkInstanced() {
    const CELL = 48, list = [], m4 = new T.Matrix4(), col = new T.Color();
    scene.traverse(o => { if (o.isInstancedMesh && o.count >= 120 && !o.userData.noChunk) list.push(o); });
    list.forEach(o => {
      const bins = new Map(), g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements, k = Math.floor(e[12] / CELL) + ',' + Math.floor(e[14] / CELL); let b = bins.get(k); if (!b) bins.set(k, b = []); b.push(i); }
      if (bins.size < 2) return;
      const gc = g.boundingSphere.center, gr = g.boundingSphere.radius, small = gr < 2;
      bins.forEach(ids => {
        const c = new T.InstancedMesh(g, o.material, ids.length); c.castShadow = o.castShadow; c.receiveShadow = o.receiveShadow; c.frustumCulled = false; c.renderOrder = o.renderOrder; c.userData = Object.assign({}, o.userData);
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, rr = 0;
        ids.forEach((id, j) => {
          o.getMatrixAt(id, m4); c.setMatrixAt(j, m4); if (o.instanceColor) { o.getColorAt(id, col); c.setColorAt(j, col); }
          const e = m4.elements, sc = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
          x0 = Math.min(x0, e[12]); x1 = Math.max(x1, e[12]); y0 = Math.min(y0, e[13]); y1 = Math.max(y1, e[13]); z0 = Math.min(z0, e[14]); z1 = Math.max(z1, e[14]); rr = Math.max(rr, (gr + Math.hypot(gc.x, gc.y, gc.z)) * sc);
        });
        c.instanceMatrix.needsUpdate = true; if (c.instanceColor) c.instanceColor.needsUpdate = true;
        c.userData.ck = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + rr, cut: small ? 105 : 190 };
        scene.add(c); chunkList.push(c);
      });
      scene.remove(o);
    });
  }
  function chunkCull() {
    if (!chunkList.length) return;
    camera.updateMatrixWorld(); chunkPM.multiplyMatrices(camera.projectionMatrix, chunkInv.copy(camera.matrixWorld).invert()); chunkFr.setFromProjectionMatrix(chunkPM);
    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    for (let i = 0; i < chunkList.length; i++) {
      const c = chunkList[i], k = c.userData.ck, dx = k.x - cx, dy = k.y - cy, dz = k.z - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) - k.r;
      chunkSph.center.set(k.x, k.y, k.z); chunkSph.radius = k.r;
      c.visible = d < k.cut && chunkFr.intersectsSphere(chunkSph);
    }
  }
  /* small and middling decorations far out in the fog are not drawn: the world is wide and the phone is small */
  const farList = []; let farBuilt = 0, farNext = 0, farNear = 0, farNearAll = 0;
  function farCull(t) {
    if (!farBuilt) { if (t < 5) return; farBuilt = 1; if (!window.__noChunk) chunkInstanced();
      scene.traverse(o => {
        if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !o.visible || !o.geometry || Object.keys(o.userData).length) return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements, sc = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])), r = o.geometry.boundingSphere.radius * sc;
        if (r < 2.5) farList.push({ o: o, r: r, cut: r < 0.7 ? 55 : 80, off: false });
      }); return; }
    if (t < farNext) return; farNext = t + 0.35;
    const px = pos.x, pz = pos.z;
    for (let i = 0; i < farList.length; i++) {
      const q = farList[i], e = q.o.matrixWorld.elements, dx = e[12] - px, dz = e[14] - pz, far = dx * dx + dz * dz > q.cut * q.cut;
      if (far && !q.off) { if (q.o.visible) { q.o.visible = false; q.off = true; } }
      else if (!far && q.off) { q.o.visible = true; q.off = false; }
    }
  }
  const WARM_LOW = new T.Color(0x6e5a44); const NIN_KEY = 0.5, NIN_HEMI = 0.3;
  function updateAtmosphere(dt, now) {
    const tm = atmMode.time, t0 = tm === 'day' ? 0.27 : tm === 'sunset' ? 0.55 : tm === 'night' ? 0.85 : ((Date.now() / 1000) % CYCLE) / CYCLE;
    mktK += ((typeof started !== 'undefined' && started && inMkt(pos.x, pos.z, 3) ? 1 : 0) - mktK) * Math.min(1, dt * 0.55); const mq = mktK * mktK * (3 - 2 * mktK), t = t0 + (0.85 - t0) * mq;   /* walking into the night market turns the sky to night */
    const w = atmMode.wx === 'auto' ? weatherNow() : atmMode.wx;
    const tc = w === 'rain' ? 0.85 : w === 'snow' ? 0.7 : w === 'cloudy' ? 0.8 : w === 'fog' ? 0.5 : 0, tr = w === 'rain' ? 1 : 0, ts = w === 'snow' ? 1 : 0, tf = w === 'fog' ? 1 : w === 'snow' ? 0.25 : w === 'rain' ? 0.15 : 0;
    const f = 1 - Math.exp(-dt * 0.35);
    ATM.cloud += (tc - ATM.cloud) * f; ATM.rain += (tr - ATM.rain) * f; ATM.snow += (ts - ATM.snow) * f; ATM.fog += (tf - ATM.fog) * f;
    ATM.t = t; ATM.weather = w; stopsAt(t); ATM.night = cur.night;
    const ck = ATM.cloud, fk = ATM.fog;
    const top = desat(tTop.copy(cur.top), ck * 0.6), mid = desat(tMid.copy(cur.mid), ck * 0.6), bot = desat(tBot.copy(cur.bot), ck * 0.5), fog = desat(tFog.copy(cur.fog), ck * 0.5); if (mq > 0.01) fog.lerp(MKT_FOG, 0.42 * mq);
    const u = sky.material.uniforms; u.top.value.copy(top); u.mid.value.copy(mid); u.bot.value.copy(bot); u.glowCol.value.copy(cur.glow).multiplyScalar(1 - ck * 0.75);
    scene.background.copy(fog); scene.fog.color.copy(fog);
    scene.fog.near = 62 - 40 * Math.min(1, fk + ATM.rain * 0.2); scene.fog.far = 310 - 200 * Math.min(1, fk) - 70 * ATM.rain; if (mq > 0.01) { scene.fog.near -= Math.min(scene.fog.near - 12, 60 * mq); scene.fog.far -= 150 * mq; }
    { const vg = Math.round(Math.min(1, 0.3 + 0.08 * indoorK + ATM.night * 0.3 + mq * 0.4) * 40) / 40; if (vg !== vigLast) { vigLast = vg; stageEl.style.setProperty('--vig', vg); } }   /* a soft dark edge to the picture at night, deeper in the market */
    SUN.copy(cur.dir);
    key.color.copy(cur.sc); key.intensity = cur.si * (1 - ck * 0.5) * (1 - 0.55 * mq);
    indoorK += ((pos.x < RM.hx - 0.5 ? 1 : 0) - indoorK) * Math.min(1, dt * 3);
    { const nin = ATM.night * indoorK; if (nin > 0.01) { key.color.lerp(WARM, 0.75 * nin); key.intensity *= 1 - NIN_KEY * nin; } }   /* indoors at night the cold moonlight gives way to lamplight: the rooms stay warm, and no brighter than by day */ outK += ((pos.x > RM.hx - 3 && !inGogh(pos.x, pos.z, 0) && !inHoku(pos.x, pos.z, 0) && !inHanok(pos.x, pos.z, 0) ? 1 : 0) - outK) * Math.min(1, dt * 3);
    hemi.color.copy(cur.hs).lerp(WARM, ATM.night * indoorK * 0.95); hemi.groundColor.copy(cur.hg).lerp(WARM_LOW, 0.7 * ATM.night * indoorK);
    hemi.intensity = (cur.hi * (1 + ck * 0.08) * (1 - 0.22 * indoorK) + ATM.night * NIN_HEMI * indoorK) * (1 - 0.42 * mq);   /* indoors a little dimmer, so the picture lights tell */ if (mq > 0.01) hemi.color.lerp(MKT_WARM, 0.35 * mq);                 /* at night the halls stay bright enough to look at the pictures */
    const nk = ATM.night, sk = nk * nk * (1 - ck * 0.8);
    starsMesh.material.opacity = sk; starsMesh.visible = sk > 0.02;
    moonSprite.material.opacity = clamp((nk - 0.5) * 2, 0, 1) * (1 - ck * 0.75); moonSprite.visible = moonSprite.material.opacity > 0.02;
    winMats.forEach(m => m.color.copy(WIN_DAY).lerp(WIN_NIGHT, nk));
    if (beamMat) { beamMat.color.copy(BEAM_DAY).lerp(BEAM_NIGHT, nk); beamMat.opacity = 0.09 * (1 - nk) * (1 - ck * 0.6) + 0.05 * nk; }
    for (let i = 0; i < atmHooks.length; i++) atmHooks[i](ATM, fog);
    /* rain and snow */
    const showR = ATM.rain * outK > 0.03, showS = ATM.snow * outK > 0.03;
    rain.m.visible = showR; snow.m.visible = showS;
    if (showR) {
      rain.m.material.opacity = 0.9 * ATM.rain * outK; rain.m.position.set(pos.x, 0, pos.z);
      for (let i = 0; i < rain.n; i++) {
        rain.ry[i] -= 28 * dt; if (rain.ry[i] < 0) { rain.ry[i] += WXH; rain.rx[i] = (Math.random() - 0.5) * 2 * WXB; rain.rz[i] = (Math.random() - 0.5) * 2 * WXB; }
        const o = i * 6; rain.a[o] = rain.rx[i]; rain.a[o + 1] = rain.ry[i]; rain.a[o + 2] = rain.rz[i]; rain.a[o + 3] = rain.rx[i] + 0.14; rain.a[o + 4] = rain.ry[i] + 1.5; rain.a[o + 5] = rain.rz[i] + 0.05;
      }
      rain.g.attributes.position.needsUpdate = true;
    }
    if (showS) {
      snow.m.material.opacity = 0.9 * ATM.snow * outK; snow.m.position.set(pos.x, 0, pos.z);
      for (let i = 0; i < snow.n; i++) {
        snow.ry[i] -= 1.7 * dt; snow.rx[i] += Math.sin(now * 0.8 + i) * 0.5 * dt; snow.rz[i] += Math.cos(now * 0.6 + i * 1.3) * 0.4 * dt;
        if (snow.ry[i] < 0) { snow.ry[i] += WXH; snow.rx[i] = (Math.random() - 0.5) * 2 * WXB; snow.rz[i] = (Math.random() - 0.5) * 2 * WXB; }
        snow.a[i * 3] = snow.rx[i]; snow.a[i * 3 + 1] = snow.ry[i]; snow.a[i * 3 + 2] = snow.rz[i];
      }
      snow.g.attributes.position.needsUpdate = true;
    }
  }
  function paintAtmUi() {
    document.querySelectorAll('#tSeg button').forEach(b => b.classList.toggle('on', b.dataset.t === atmMode.time));
    document.querySelectorAll('#wSeg button').forEach(b => b.classList.toggle('on', b.dataset.w === atmMode.wx));
  }
  document.querySelectorAll('#tSeg button').forEach(b => b.addEventListener('click', () => { atmMode.time = b.dataset.t; store('hw-time', atmMode.time); paintAtmUi(); }));
  document.querySelectorAll('#wSeg button').forEach(b => b.addEventListener('click', () => { atmMode.wx = b.dataset.w; store('hw-wx', atmMode.wx); paintAtmUi(); }));
  paintAtmUi();

  /* props: rug, paint splatters, shelves, sculptures */
  const PAL = [0xd9342b, 0xf08a24, 0xf3c431, 0x3f9b4f, 0x1fa3a3, 0x2c47c8, 0x7a3fb0, 0xec7fb0];
  const plaster = L(0xf3efe7), plaster2 = L(0xe3ddd0), woodM = L(0x9b7b52), woodD = L(0x7b5a36);
  function makeBust(sc) {
    const g = new T.Group();
    const sh = put(g, new T.Mesh(new T.SphereGeometry(0.8, 14, 8, 0, 6.2832, 0, 1.5708), plaster), 0, 0, 0); sh.scale.set(1.2, 0.62, 0.75);
    put(g, new T.Mesh(cyl(0.3, 0.4, 0.55, 10), plaster), 0, 0.6, 0);
    const head = put(g, new T.Mesh(new T.SphereGeometry(0.5, 14, 10), plaster), 0, 1.15, 0); head.scale.set(0.9, 1.15, 0.95);
    const nose = put(g, new T.Mesh(new T.ConeGeometry(0.08, 0.24, 6), plaster), 0, 1.1, 0.5); nose.rotation.x = Math.PI / 2;
    put(g, new T.Mesh(bx(0.5, 0.07, 0.14), plaster2), 0, 1.27, 0.42);
    const hair = put(g, new T.Mesh(new T.SphereGeometry(0.52, 12, 8, 0, 6.2832, 0, 1.1), plaster2), 0, 1.3, -0.04); hair.scale.set(0.92, 0.9, 0.98);
    g.scale.setScalar(sc); return g;
  }
  function makeTwist(sc) {
    const g = new T.Group();
    for (let i = 0; i < 7; i++) {
      const w = 1.5 - 0.15 * i, m = put(g, new T.Mesh(bx(w, 0.52, w), i % 2 ? plaster2 : plaster), 0, 0.28 + 0.54 * i, 0);
      m.rotation.y = i * 0.46;
    }
    put(g, new T.Mesh(new T.SphereGeometry(0.42, 12, 10), plaster), 0, 4.0, 0);
    g.scale.setScalar(sc); return g;
  }
  function makeRing(sc) {
    const g = new T.Group();
    const t = put(g, new T.Mesh(new T.TorusGeometry(0.95, 0.24, 8, 20), plaster), 0, 1.3, 0); t.rotation.x = 0.35;
    put(g, new T.Mesh(new T.SphereGeometry(0.32, 10, 8), plaster2), 0, 1.3, 0);
    g.scale.setScalar(sc); return g;
  }
  function plinth(x, z, r, h) {
    put(scene, new T.Mesh(cyl(r, r * 1.1, h, 16), woodM), x, h / 2, z);
    colliders.push({ x: x, z: z, r: r + 0.2 });
  }
  /* real 3D models (models/*.glb, CC0): fetched when someone comes near and drawn only near; the plain stand-in shows until then (and far away) */
  const gltfLoader = T.GLTFLoader ? new T.GLTFLoader() : null, glbProps = [];
  const glowMats = [], glbCache = {}; let glbGlow = false;                                         /* set while the sculpture pavilion is built: its statues get a soft self-lit glow so they do not turn black at night */
  function glbProp(file, x, y, z, h, rotY, standIn) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rotY || 0; g.visible = false; scene.add(g);
    const p = { g: g, x: x, z: z, state: 0, standIn: standIn, file: file }, glow = glbGlow;
    glbProps.push(p);
    p.load = function () {
      p.state = 1;
      (glbCache[file] = glbCache[file] || new Promise((res, rej) => gltfLoader.load('models/' + file, res, undefined, rej))).then(gltf => {
        const o = gltf.scene.clone(true), box = new T.Box3().setFromObject(o), size = box.getSize(new T.Vector3()), c = box.getCenter(new T.Vector3()), s = h / (size.y || 1);
        o.scale.setScalar(s); o.position.set(-c.x * s, -box.min.y * s, -c.z * s);
        o.traverse(m => { if (m.isMesh) { m.userData.noShadow = true; if (glow && m.material && m.material.emissive) { let mt = m.material; if (p.fade) { mt = m.material = mt.clone(); (p.fadeMats = p.fadeMats || []).push(mt); } mt.map = null; mt.color.set(0xf1ece0); if (mt.metalness !== undefined) mt.metalness = 0; mt.roughness = 0.78; mt.emissive.set(0xfff0d8); mt.emissiveMap = null; mt.emissiveIntensity = 0.15; mt.needsUpdate = true; if (glowMats.indexOf(mt) < 0) glowMats.push(mt); } } });
        g.add(o); p.state = 2;
      }).catch(() => { p.state = 3; });
    };
    return p;
  }
  anim.push(() => glbProps.forEach(p => {                /* a column right next to the camera turns see-through so it never blocks the view */
    if (!p.fadeMats) return;
    const d = Math.hypot(camera.position.x - p.x, camera.position.z - p.z), want = Math.min(1, Math.max(0.1, (d - 2.0) / 7));
    p.fadeMats.forEach(mt => { const tr = want < 0.99; if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; } mt.opacity += (want - mt.opacity) * 0.2; });
  }));
  anim.push(() => glbProps.forEach(p => {
    if (!gltfLoader || p.state === 3) return;
    const d = Math.hypot(pos.x - p.x, pos.z - p.z);
    const kf = p.far || 1;
    if (p.state === 0 && d < 30 * kf) p.load();
    const show = p.state === 2 && d < 36 * kf; p.g.visible = show; if (p.standIn) p.standIn.visible = !show;
  }));
  (function () {
    /* the floor of the central hall: a marble medallion with a compass star, and a red runner from door to door; one calm focal point instead of scattered bits */
    const marbleP = L(0xf1ede4), brassP = L(0xd9b35a);
    const inlay = (geo, col, y, k) => { const m = L(col); m.polygonOffset = true; m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -k; const o = new T.Mesh(geo, m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.userData.noShadow = true; scene.add(o); return o; };
    inlay(new T.CircleGeometry(10.2, 64), 0xefe7d6, 0.02, 1);
    inlay(new T.RingGeometry(9.5, 10.2, 64), 0x2f5d4a, 0.03, 2);
    inlay(new T.RingGeometry(9.2, 9.5, 64), 0xd9b35a, 0.04, 3);
    inlay(new T.CircleGeometry(7.0, 64), 0x27386a, 0.03, 2);
    inlay(new T.RingGeometry(6.5, 6.8, 64), 0xd9b35a, 0.04, 3);
    {
      const st = new T.Shape();
      for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 4 === 0 ? 6.0 : i % 4 === 2 ? 4.2 : 2.4; if (i) st.lineTo(Math.cos(a) * r, Math.sin(a) * r); else st.moveTo(r, 0); }
      st.closePath(); inlay(new T.ShapeGeometry(st), 0xefe7d6, 0.045, 4);
      inlay(new T.RingGeometry(3.7, 3.95, 48), 0xd9b35a, 0.05, 5);
    }
    [-1, 1].forEach(sd => {
      const zc = sd * 16.9;
      const r1 = new T.Mesh(new T.PlaneGeometry(3.4, 13.4), L(0x9a2b2b)); r1.rotation.x = -Math.PI / 2; r1.position.set(0, 0.025, zc); r1.userData.noShadow = true; r1.material.polygonOffset = true; r1.material.polygonOffsetFactor = -2; r1.material.polygonOffsetUnits = -2; scene.add(r1);
      [-1.45, 1.45].forEach(dx => { const e = new T.Mesh(new T.PlaneGeometry(0.16, 13.4), L(0xd9b35a)); e.rotation.x = -Math.PI / 2; e.position.set(dx, 0.03, zc); e.userData.noShadow = true; e.material.polygonOffset = true; e.material.polygonOffsetFactor = -3; e.material.polygonOffsetUnits = -3; scene.add(e); });
    });
    for (let i = 0; i < 52; i++) {
      const x = (rnd() * 2 - 1) * (RM.hx - 2), z = (rnd() * 2 - 1) * (RM.hz - 2);
      if (Math.hypot(x, z) < 11 || Math.abs(x) < 2.8) continue;
      const s = new T.Mesh(new T.CircleGeometry(0.12 + rnd() * 0.4, 9), B(PAL[(rnd() * PAL.length) | 0]));
      s.rotation.x = -Math.PI / 2; s.position.set(x, 0.035, z); scene.add(s);
    }
    /* centre: one strong focal point, a statue on a stepped marble podium in a pool of light, with four matching stands around it */
    {
      const glow0 = glbGlow; glbGlow = true;
      [[3.7, 0.2], [3.2, 0.4], [2.7, 0.6]].forEach(q => put(scene, new T.Mesh(cyl(q[0], q[0] + 0.12, 0.2, 40), marbleP), 0, q[1] - 0.1, 0));
      put(scene, new T.Mesh(bx(2.3, 1.7, 2.3), marbleP), 0, 1.45, 0); put(scene, new T.Mesh(bx(2.6, 0.16, 2.6), brassP), 0, 2.38, 0);
      const heart = put(scene, makeTwist(1.9), 0, 2.46, 0); glbProp('statue_1.glb', 0, 2.46, 0, 5.4, Math.PI, heart);
      colliders.push({ x: 0, z: 0, r: 3.5 });
      const pool = new T.Mesh(new T.CircleGeometry(7.5, 40), new T.MeshBasicMaterial({ map: dotTex, color: 0xffe2a0, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
      pool.rotation.x = -Math.PI / 2; pool.position.y = 0.06; pool.userData.noShadow = true; scene.add(pool);
      const stand4 = (x, z, kind) => {
        put(scene, new T.Mesh(bx(1.7, 0.3, 1.7), marbleP), x, 0.15, z); put(scene, new T.Mesh(bx(1.2, 1.1, 1.2), marbleP), x, 0.85, z); put(scene, new T.Mesh(bx(1.7, 0.18, 1.7), brassP), x, 1.5, z);
        const ry = Math.atan2(-x, -z); colliders.push({ x: x, z: z, r: 1.2 });
        if (kind === 0) { const sb = put(scene, makeBust(1.1), x, 1.59, z); sb.rotation.y = ry; glbProp('bust_1.glb', x, 1.59, z, 2.1, ry, sb); }
        else if (kind === 1) { const sb = put(scene, makeBust(1.1), x, 1.59, z); sb.rotation.y = ry; glbProp('bust_2.glb', x, 1.59, z, 2.1, ry, sb); }
        else if (kind === 2) { const sr = put(scene, makeRing(1), x, 1.59, z); sr.rotation.y = ry; glbProp('vase_1.glb', x, 1.59, z, 2.4, ry, sr); }
        else { const sl = put(scene, new T.Mesh(new T.SphereGeometry(0.8, 14, 10), plaster), x, 2.3, z); glbProp('lion_head.glb', x, 1.59, z, 2.0, ry, sl); }
      };
      stand4(-6.4, -6.4, 0); stand4(6.4, -6.4, 1); stand4(-6.4, 6.4, 2); stand4(6.4, 6.4, 3);
      glbGlow = glow0;
    }
    /* entrance: two tall plinths with big busts, facing into the room */
    [-1, 1].forEach(sd => {
      const x = sd * 8.2, z = RM.hz - 3;
      put(scene, new T.Mesh(bx(2.3, 0.4, 2.3), marbleP), x, 0.2, z); put(scene, new T.Mesh(bx(1.7, 2.9, 1.7), marbleP), x, 1.85, z); put(scene, new T.Mesh(bx(2.3, 0.3, 2.3), brassP), x, 3.45, z);
      const bb = put(scene, makeBust(2.5), x, 3.6, z); bb.rotation.y = Math.PI - sd * 0.4;
      colliders.push({ x: x, z: z, r: 1.7 });
    });
    /* four corner sculptures */
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((c, i) => {
      const x = c[0] * (RM.hx - 4), z = c[1] * (RM.hz - 4);
      put(scene, new T.Mesh(bx(2.4, 0.3, 2.4), marbleP), x, 0.15, z); put(scene, new T.Mesh(bx(1.9, 0.5, 1.9), marbleP), x, 0.55, z); put(scene, new T.Mesh(bx(2.4, 0.1, 2.4), brassP), x, 0.85, z);
      const s = put(scene, i % 2 ? makeRing(2.3) : makeTwist(1.7), x, 0.9, z); s.rotation.y = i;
      colliders.push({ x: x, z: z, r: 1.7 });
    });
    /* potted plants along the north wall (between the windows) */
    [-22.5, -13.5, 13.5, 22.5].forEach(px => {
      const pg = new T.Group(); pg.position.set(px, 0, -RM.hz + 1.5); scene.add(pg);
      put(pg, new T.Mesh(cyl(0.55, 0.42, 0.9, 10), L(0xc77a4a)), 0, 0.45, 0);
      put(pg, new T.Mesh(cyl(0.5, 0.5, 0.1, 10), L(0x5a3a28)), 0, 0.9, 0);
      for (let k = 0; k < 7; k++) {
        const a = k / 7 * 6.28 + px, lf = new T.Mesh(new T.ConeGeometry(0.24, 1.6, 5), sway(L(k % 2 ? 0x4fa45a : 0x68b866), 0.05, 0.8));
        lf.position.set(Math.sin(a) * 0.3, 1.7, Math.cos(a) * 0.3); lf.rotation.set(Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45); pg.add(lf);
      }
      colliders.push({ x: px, z: -RM.hz + 1.5, r: 0.8 });
    });
    /* shelves with paint jars (west) */
    for (let row = 0; row < 2; row++) {
      hang(put(scene, new T.Mesh(bx(1.0, 0.15, 30), L(0x8d6b45)), -RM.hx + 0.55, 2.6 + row * 2.2, 0), 'x', -RM.hx, 1);
      for (let j = 0; j < 26; j++) {
        const jar = new T.Mesh(cyl(0.22, 0.22, 0.5, 8), L(PAL[(rnd() * PAL.length) | 0]));
        hang(put(scene, jar, -RM.hx + 0.55 + (rnd() - 0.5) * 0.3, 2.95 + row * 2.2, -14.5 + j * 1.12), 'x', -RM.hx, 1);
      }
    }
    /* leaning canvases (east) */
    for (let i = 0; i < 10; i++) {
      if (Math.abs(-18 + i * 4) < 8) continue;               /* the east doorway stays clear */
      const c = new T.Group();
      put(c, new T.Mesh(bx(0.1, 2.8, 2.2), L(0xe9e0d0)), 0, 0, 0);
      const patch = new T.Mesh(new T.PlaneGeometry(1.7, 2.3), B(PAL[(rnd() * PAL.length) | 0]));
      patch.rotation.y = -Math.PI / 2; patch.position.x = -0.06; c.add(patch);
      c.position.set(RM.hx - 0.8, 1.35, -18 + i * 4); c.rotation.z = -0.12; c.rotation.y = (rnd() - 0.5) * 0.2; scene.add(c); hang(c, 'x', RM.hx, -1);
    }
  })();

