  /* ---------- under the sea, boats, and the small "…" action menu ---------- */
  player.rotation.order = 'YXZ';
  const UWC = new T.Color(0x0c6aa6), uwTint = $('#uwTint'), gearBtn = $('#swimGearBtn'), diveBtn = $('#diveBtn'), upBtn = $('#upBtn'), boatBtn = $('#boatBtn'), actDots = $('#actDots');
  const life = new T.Group(); life.visible = false; scene.add(life);
  { /* the sea floor: sand that slopes away from the beach */
    const g = new T.PlaneGeometry(130, 440, 52, 88); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color(), c1 = new T.Color(0xeadca8), c2 = new T.Color(0x6fa8a0);
    for (let i = 0; i < p.count; i++) {
      const wx = p.getX(i) + 215, wz = p.getZ(i) + 130, d = Math.min(1, (wx - SEA_X) / 40);
      p.setXYZ(i, wx, seaFloor(wx, wz), wz); c.copy(c1).lerp(c2, d).multiplyScalar(0.92 + 0.08 * Math.sin(wx * 0.9 + wz * 0.7)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
    const fl = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); fl.userData.noShadow = true; fl.receiveShadow = false; life.add(fl);
  }
  const RN = mulberry32(2026), dm = new T.Object3D();
  /* fish schools */
  const FS = [], FISH_N = 240, fpal = [0xffb347, 0xff6f61, 0x4fc3f7, 0xfff176, 0xb388ff, 0x80cbc4];
  for (let s = 0; s < 24; s++) FS.push({ cx: 158 + RN() * 42, cz: -52 + s * 15.5 + RN() * 8, cy: -(2 + RN() * 5), R: 3 + RN() * 3, w: (RN() < 0.5 ? -1 : 1) * (0.25 + RN() * 0.25), ph: RN() * 6.28, col: fpal[s % fpal.length] });
  const fBody = new T.InstancedMesh(new T.SphereGeometry(0.28, 7, 5).scale(1.7, 0.8, 0.5), new T.MeshLambertMaterial({ color: 0xffffff }), FISH_N);
  const tg = new T.ConeGeometry(0.2, 0.36, 4); tg.rotateZ(Math.PI / 2); tg.translate(-0.5, 0, 0);
  const fTail = new T.InstancedMesh(tg, new T.MeshLambertMaterial({ color: 0xffffff }), FISH_N);
  for (let i = 0; i < FISH_N; i++) { const cc = new T.Color(FS[(i / 10) | 0].col).multiplyScalar(0.85 + RN() * 0.3); fBody.setColorAt(i, cc); fTail.setColorAt(i, cc); }
  fBody.frustumCulled = fTail.frustumCulled = false; life.add(fBody, fTail);
  const fishAt = (i, t, o) => { const s = FS[(i / 10) | 0], ang = s.ph + s.w * t * (1 + 0.12 * Math.sin(i)) + o, r = s.R * (0.55 + 0.45 * ((i * 37) % 10) / 10); return [s.cx + Math.cos(ang) * r, Math.max(seaFloor(s.cx, s.cz) + 1.2, s.cy + 0.7 * Math.sin(t * 0.7 + i)), s.cz + Math.sin(ang) * r * 0.8]; };
  /* corals and seaweed */
  const cor = new T.InstancedMesh(new T.ConeGeometry(0.5, 1.5, 6).translate(0, 0.7, 0), new T.MeshLambertMaterial({ color: 0xffffff }), 420);
  const cpal = [0xff6f61, 0xffb347, 0xc75bd6, 0x4fd1c5, 0xff8fb3];
  for (let i = 0; i < 420; i++) { const x = 154 + RN() * 50, z = -52 + RN() * 366, sc = 0.7 + RN() * 1.3; dm.position.set(x, seaFloor(x, z) - 0.05, z); dm.rotation.set(0, RN() * 6, 0); dm.scale.set(sc, Math.min(sc * (0.7 + RN() * 0.8), Math.max(0.1, (-seaFloor(x, z) - 0.8) / 1.5)), sc); dm.updateMatrix(); cor.setMatrixAt(i, dm.matrix); cor.setColorAt(i, new T.Color(cpal[i % 5])); }
  const brn = new T.InstancedMesh(new T.SphereGeometry(0.7, 8, 6).scale(1, 0.7, 1), new T.MeshLambertMaterial({ color: 0xffffff }), 160);
  for (let i = 0; i < 160; i++) { const x = 153 + RN() * 50, z = -52 + RN() * 366, sc = Math.min(0.6 + RN(), Math.max(0.2, -seaFloor(x, z) - 0.8)); dm.position.set(x, seaFloor(x, z) + 0.1, z); dm.rotation.set(0, 0, 0); dm.scale.set(sc, sc, sc); dm.updateMatrix(); brn.setMatrixAt(i, dm.matrix); brn.setColorAt(i, new T.Color(i % 2 ? 0xe9a0c8 : 0xe7c36a)); }
  cor.frustumCulled = brn.frustumCulled = false; life.add(cor, brn);
  { const big = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0xffffff }), 70);
    for (let i = 0; i < 70; i++) { const x = 156 + RN() * 48, z = -52 + RN() * 366, sc = 0.8 + RN() * 2.8; dm.position.set(x, seaFloor(x, z) + sc * 0.3, z); dm.rotation.set(RN() * 3, RN() * 3, 0); dm.scale.set(sc * 1.3, sc, sc * 1.1); dm.updateMatrix(); big.setMatrixAt(i, dm.matrix); big.setColorAt(i, new T.Color(i % 3 ? 0x6f7f86 : 0x8a8a7a)); }
    big.frustumCulled = false; life.add(big); }
  const WN = 480, weed = new T.InstancedMesh(new T.ConeGeometry(0.16, 3.2, 4).translate(0, 1.6, 0), new T.MeshLambertMaterial({ color: 0x3f9f5a }), WN), wd = [];
  for (let i = 0; i < WN; i++) { const x = 154 + RN() * 50, z = -52 + RN() * 366; wd.push([x, seaFloor(x, z) - 0.1, z, RN() * 6.28, Math.min(0.7 + RN() * 0.9, Math.max(0.1, (-seaFloor(x, z) - 0.9) / 3.2))]); }
  weed.frustumCulled = false; life.add(weed);
  /* turtles and jellyfish */
  const turtles = [], jellies = [], mt = c => new T.MeshLambertMaterial({ color: c });
  for (let i = 0; i < 3; i++) {
    const g = new T.Group(), shell = new T.Mesh(new T.SphereGeometry(0.9, 10, 6).scale(1.2, 0.5, 1), mt(0x4b8a4f)); g.add(shell);
    const hd = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), mt(0x9ccc65)); hd.position.set(1.15, 0.05, 0); g.add(hd);
    const fl = [[0.5, 0.8], [0.5, -0.8], [-0.6, 0.7], [-0.6, -0.7]].map(a => { const f = new T.Mesh(new T.BoxGeometry(0.9, 0.08, 0.38), mt(0x9ccc65)); f.position.set(a[0], -0.1, a[1]); g.add(f); return f; });
    life.add(g); turtles.push({ g: g, fl: fl, cx: 168 + i * 12, cz: 20 + i * 90 + RN() * 30, R: 14 + RN() * 8, w: 0.07 + RN() * 0.04, ph: RN() * 6, y: -(3 + RN() * 3) });
  }
  for (let i = 0; i < 6; i++) {
    const g = new T.Group(), dome = new T.Mesh(new T.SphereGeometry(0.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: 0xff9ad5, transparent: true, opacity: 0.7, emissive: 0xff40a0, emissiveIntensity: 1, side: T.DoubleSide }));
    g.add(dome); for (let k = 0; k < 5; k++) { const tn = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.2, 4), mt(0xffc4e8)); tn.position.set(Math.cos(k * 1.25) * 0.3, -0.6, Math.sin(k * 1.25) * 0.3); g.add(tn); }
    life.add(g); jellies.push({ g: g, x: 165 + RN() * 30, z: -30 + i * 55 + RN() * 20, y: -(3 + RN() * 4), ph: RN() * 6 });
  }
  /* air bubbles from the diver */
  const bubs = []; let bubT = 0;
  for (let i = 0; i < 18; i++) { const m = new T.Mesh(new T.SphereGeometry(0.09, 6, 4), new T.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.8 })); m.visible = false; m.userData.noShadow = true; scene.add(m); bubs.push({ m: m, on: false, v: 0 }); }
  function updateLife(dt, t) {
    const near = pos.x > SEA_X - 14; life.visible = near; if (!near) return;
    cor.material.emissive.setRGB(0.2 * ATM.night, 0.08 * ATM.night, 0.26 * ATM.night); brn.material.emissive.setRGB(0.2 * ATM.night, 0.16 * ATM.night, 0.08 * ATM.night);
    for (let i = 0; i < FISH_N; i++) {
      const a = fishAt(i, t, 0), b = fishAt(i, t, 0.06), th = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
      dm.position.set(a[0], a[1], a[2]); dm.rotation.set(0, th, 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); fBody.setMatrixAt(i, dm.matrix);
      dm.rotation.set(0, th + 0.45 * Math.sin(t * 10 + i), 0); dm.updateMatrix(); fTail.setMatrixAt(i, dm.matrix);
    }
    fBody.instanceMatrix.needsUpdate = fTail.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < WN; i++) { const q = wd[i]; dm.position.set(q[0], q[1], q[2]); dm.rotation.set(0.18 * Math.sin(t * 1.1 + q[3]), q[3], 0.18 * Math.cos(t * 0.9 + q[3])); dm.scale.set(1, q[4], 1); dm.updateMatrix(); weed.setMatrixAt(i, dm.matrix); }
    weed.instanceMatrix.needsUpdate = true;
    turtles.forEach(u => {
      const a = u.ph + u.w * t, x = u.cx + Math.cos(a) * u.R, z = u.cz + Math.sin(a) * u.R;
      u.g.position.set(x, Math.max(seaFloor(x, z) + 1.4, u.y + 0.5 * Math.sin(t * 0.6 + u.ph)), z); u.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
      u.fl.forEach((f, k) => { f.rotation.x = (k % 2 ? -1 : 1) * 0.5 * Math.sin(t * 2.2 + (k > 1 ? 1.5 : 0)); });
    });
    jellies.forEach(j => { j.g.children[0].material.emissiveIntensity = 0.6 + 3.2 * ATM.night; j.g.position.set(j.x + 2 * Math.sin(t * 0.15 + j.ph), Math.max(seaFloor(j.x, j.z) + 1.5, j.y + 1.5 * Math.sin(t * 0.5 + j.ph)), j.z + 2 * Math.cos(t * 0.13 + j.ph)); const s = 1 + 0.12 * Math.sin(t * 2.4 + j.ph); j.g.scale.set(s, 1.1 - (s - 1), s); });
  }
  /* glowing specks: fireflies on land at night, plankton under water; sunbeams under the surface by day */
  const ptsMat = (col, size) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 }, uCol: { value: new T.Color(col) }, uOp: { value: 0 }, uSize: { value: size } },
    vertexShader: 'attribute float ph; uniform float uT; uniform float uSize; varying float vA; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float tw = 0.5 + 0.5 * sin(uT * 2.0 + ph * 18.85); vA = tw; gl_PointSize = uSize * (0.6 + 0.8 * tw) * (420.0 / max(1.0, -mv.z)); }',
    fragmentShader: 'uniform vec3 uCol; uniform float uOp; varying float vA; void main() { float d = length(gl_PointCoord - vec2(0.5)); float a = smoothstep(0.5, 0.0, d); a *= a; gl_FragColor = vec4(uCol * (0.7 + 0.6 * vA), a * uOp * (0.35 + 0.65 * vA)); }' });
  /* ECO: a lighter middle step for a phone that is a little slow on high quality: half the glow points, no fireworks, fewer butterflies (the picture stays, the counts drop) */
  let ECO = false; const ECOP = [];
  function setEco(on) { if (ECO === on) return; ECO = on; ECOP.forEach(q => q.o.geometry.setDrawRange(0, on ? Math.ceil(q.n * 0.45) : q.n)); window.__eco = on; }
  const mkPts = (n, col, size) => { const g = new T.BufferGeometry(), P = new Float32Array(n * 3), PH = new Float32Array(n), B = []; for (let i = 0; i < n; i++) { PH[i] = RN(); B.push([RN(), RN(), RN()]); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('ph', new T.BufferAttribute(PH, 1)); const m = ptsMat(col, size), o = new T.Points(g, m); o.frustumCulled = false; o.visible = false; o.userData.noShadow = true; scene.add(o); const q = { o: o, m: m, P: P, B: B, n: n }; ECOP.push(q); return q; };
  const flies = mkPts(HI ? 220 : 110, 0xd8ff6a, 1.1), plank = mkPts(HI ? 260 : 130, 0x9be8ff, 0.16), orbs = mkPts(HI ? 70 : 36, 0xff7ae8, 0.7), shafts = new T.Group(); shafts.visible = false; scene.add(shafts);
  const shM = []; for (let i = 0; i < 9; i++) { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 }, uOp: { value: 0 }, uPh: { value: RN() * 6 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform float uT; uniform float uOp; uniform float uPh; void main() { float a = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x) * pow(vUv.y, 1.6) * uOp * (0.55 + 0.45 * sin(uT * 0.6 + uPh)); gl_FragColor = vec4(0.55, 0.85, 1.0, a); }' });
    const pl = new T.Mesh(new T.PlaneGeometry(5, 24), m); pl.userData.a = RN() * 6.28; pl.userData.r = 7 + RN() * 20; pl.userData.noShadow = true; pl.rotation.z = 0.28; shafts.add(pl); shM.push(m); }
  /* daytime life: butterflies and drifting seeds over the meadows */
  const BFL = []; const bflCols = [0xffb84a, 0xff7ab0, 0x7ad0ff, 0xfff27a, 0xc89aff, 0xffffff];
  for (let i = 0; i < (HI ? 16 : 8); i++) {
    const g = new T.Group(), c = bflCols[i % bflCols.length], wm = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, fog: false });
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0.34, 0.26); sh.lineTo(0.3, -0.05); sh.lineTo(0.12, -0.24); sh.lineTo(0, 0);
    const wg = new T.ShapeGeometry(sh), wl = new T.Mesh(wg, wm), wr = new T.Mesh(wg, wm); wr.scale.x = -1; wl.rotation.x = wr.rotation.x = -Math.PI / 2;
    const L = new T.Group(), R = new T.Group(); L.add(wl); R.add(wr); g.add(L, R); g.scale.setScalar(1.7); g.visible = false; g.userData.noShadow = true; wl.userData.noShadow = wr.userData.noShadow = true; scene.add(g);
    BFL.push({ g: g, L: L, R: R, a: RN(), b: RN(), c: RN() });
  }
  const seeds = mkPts(HI ? 90 : 45, 0xffffff, 0.5); seeds.o.material.dispose(); seeds.o.material = new T.PointsMaterial({ size: 0.4, map: dotTexEarly, color: 0xfffbe8, transparent: true, opacity: 0.85, depthWrite: false, fog: false }); seeds.m = seeds.o.material;
  function updateDayLife(dt, t, night, uw) {
    const k = (1 - Math.min(1, night * 2.2)) * (1 - ATM.rain * 0.9) * (1 - ATM.snow) * (started && pos.x > RM.hx + 2 && pos.x < SEA_X - 6 && !uw && pos.z > TUN.z0 + 20 ? 1 : 0);
    seeds.o.visible = k > 0.02; seeds.m.opacity = 0.85 * k;
    if (seeds.o.visible) { const P = seeds.P; for (let i = 0; i < seeds.n; i++) { const b = seeds.B[i], ph = b[2] * 6.28, wx = wrapTo(b[0] * 400 + t * 0.8, pos.x, 80), wz = wrapTo(b[1] * 400 + t * 0.35, pos.z, 80); P[i * 3] = wx + Math.sin(t * 0.7 + ph); P[i * 3 + 1] = Math.max(0, gY(wx, wz)) + 0.8 + b[2] * 3.4 + 0.5 * Math.sin(t * 0.9 + ph * 3); P[i * 3 + 2] = wz + Math.cos(t * 0.6 + ph); } seeds.o.geometry.attributes.position.needsUpdate = true; }
    BFL.forEach((f, i) => {
      f.g.visible = k > 0.3 && !(ECO && i % 2); if (!f.g.visible) return;
      const cx = wrapTo(f.a * 300, pos.x, 70), cz = wrapTo(f.b * 300, pos.z, 70), a = t * (0.25 + f.c * 0.2) + f.c * 20, r = 3 + f.c * 4;
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a * 1.3) * r;
      f.g.position.set(x, Math.max(0, gY(x, z)) + 1.2 + 0.7 * Math.sin(t * 1.3 + i) + f.c, z); f.g.rotation.y = -a - Math.PI / 2;
      const fl = Math.sin(t * 18 + i * 2) * 0.9; f.L.rotation.z = fl; f.R.rotation.z = -fl;
    });
  }
  const wrapTo = (b, c, span) => { let d = (b - c) % span; if (d < 0) d += span; return c - span / 2 + d; };
  function updateGlow(dt, t) {
    updateScenery(dt, t); updateNight(dt, t); if (pos.x > 60 || DV.y < -0.6) updateSeaLife(dt, t); updateSparkles(dt); setGear(me, GEAR.i, me.swim, DV.y < -0.8 || BT.on >= 0); remotes.forEach(r => setGear(r.av, r.gr || 0, r.av.swim, (r.dv || 0) > 0 || !!r.bt));
    WU.me.value.set(pos.x, pos.z);
    const night = ATM.night, uw = !sky.visible;
    const fk = Math.max(0, Math.min(1, (night - 0.35) / 0.5)) * (1 - ATM.rain * 0.7) * (started && pos.x > RM.hx + 2 && !uw ? 1 : 0);
    { const zc = pos.z < -40 ? 0x6affd8 : pos.x > 120 ? 0xc59aff : Math.hypot(pos.x - LAKE.x, pos.z - LAKE.z) < 40 ? 0xffc27a : 0xd8ff6a; const col = flies.m.uniforms.uCol.value; if (!window.__zc) window.__zc = new T.Color(); col.lerp(window.__zc.setHex(zc), Math.min(1, dt * 1.2)); }
    flies.o.visible = fk > 0.01; flies.m.uniforms.uOp.value = fk; flies.m.uniforms.uT.value = t;
    if (flies.o.visible) { const P = flies.P; for (let i = 0; i < flies.n; i++) { const b = flies.B[i], ph = b[2] * 6.28, wx = wrapTo(b[0] * 400 - 80, pos.x, 120) + 1.3 * Math.sin(t * 0.5 + ph), wz = wrapTo(b[1] * 400 - 80, pos.z, 120) + 1.3 * Math.cos(t * 0.43 + ph * 2); P[i * 3] = wx; P[i * 3 + 1] = wx > SEA_X - 4 ? -200 : Math.max(0, gY(wx, wz)) + 0.5 + b[2] * 2.6 + 0.4 * Math.sin(t * 0.8 + ph * 3); P[i * 3 + 2] = wz; } flies.o.geometry.attributes.position.needsUpdate = true; }
    /* auto quality: if the phone runs slowly for a few seconds, drop the render resolution once (no reload) */
    if (!window.__aq) { window.__aq = { n: 0, s: 0, done: 0, ratio: renderer.getPixelRatio() }; if (MID) { setEco(true); window.__aq.done = 2; } }
    { const q = window.__aq; if (q.done < 2 && started && dt > 0 && dt < 0.5 && !navigator.webdriver) { q.n++; q.s += dt; if (q.s > 6) { const fps = q.n / q.s; q.n = 0; q.s = 0; if (fps < 26) { if (!q.done && q.ratio > 1) { q.done = 1; renderer.setPixelRatio(1); renderer.setSize(window.innerWidth, window.innerHeight, false); toast('화면이 버벅여서 해상도를 낮췄어요', 4000); } else { q.done = 2; setEco(true); toast('화면이 버벅여서 반짝이 효과를 줄였어요 · 설정에서 속도를 볼 수 있어요', 5000); } } } } }
    WIND.value = t; updateDayLife(dt, t, night, uw); if ((pos.x > 100 && !ECO) || FWS.t > 0) updateFireworks(dt); else if (ECO && FW[0].o.visible) FW.forEach(f => { f.o.visible = false; f.t = -1; }); updateLakeLanterns(dt, t, night); updateJumpers(dt, night); updateGroundMist(dt, t); updateGlowFlowers(t, night);
    plank.o.visible = uw; plank.m.uniforms.uOp.value = 0.3 + 0.7 * night; plank.m.uniforms.uT.value = t; orbs.o.visible = uw && night > 0.3; orbs.m.uniforms.uOp.value = Math.min(1, (night - 0.3) * 1.6); orbs.m.uniforms.uT.value = t;
    shafts.visible = uw && night < 0.8; 
    if (uw) {
      const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z, P = plank.P;
      for (let i = 0; i < plank.n; i++) { const b = plank.B[i]; P[i * 3] = wrapTo(b[0] * 300, cx, 34) + 0.6 * Math.sin(t * 0.4 + b[2] * 6); P[i * 3 + 1] = wrapTo(b[1] * 300, cy, 18) + 0.5 * Math.sin(t * 0.5 + b[0] * 9); P[i * 3 + 2] = wrapTo(b[2] * 300, cz, 34); }
      plank.o.geometry.attributes.position.needsUpdate = true;
      if (orbs.o.visible) { const Q = orbs.P; for (let i = 0; i < orbs.n; i++) { const b = orbs.B[i]; Q[i * 3] = wrapTo(b[0] * 260, cx, 40) + Math.sin(t * 0.3 + b[2] * 9) * 1.2; Q[i * 3 + 1] = Math.max(seaFloor(cx, cz) + 0.5, wrapTo(b[1] * 260, cy, 14)) + 0.8 * Math.sin(t * 0.4 + b[0] * 7); Q[i * 3 + 2] = wrapTo(b[2] * 260, cz, 40); } orbs.o.geometry.attributes.position.needsUpdate = true; }
      if (shafts.visible) { shafts.position.set(cx, 0, cz); shafts.children.forEach((pl, i) => { const a = pl.userData.a + t * 0.01; pl.position.set(Math.cos(a) * pl.userData.r, -9, Math.sin(a) * pl.userData.r); pl.rotation.y = a + 1.2; }); shM.forEach(m => { m.uniforms.uT.value = t; m.uniforms.uOp.value = 0.3 * (1 - night); }); }
    }
  }
  /* swim gear: a ring, goggles with a snorkel, a duck float (everybody can see it) */
  const GEAR = { i: 0 }, GEAR_N = ['', '🛟 튜브', '🥽 물안경', '🦆 오리 튜브'];
  function buildGear(av) {
    const w = new T.Group(); w.position.y = 0.95; av.group.add(w); av.gearW = w;
    const tube = new T.Group(); for (let k = 0; k < 8; k++) { const m = new T.Mesh(new T.TorusGeometry(0.8, 0.27, 8, 6, Math.PI / 4), mt(k % 2 ? 0xffffff : 0xff5a4a)); m.rotation.z = k * Math.PI / 4; tube.add(m); } tube.rotation.x = Math.PI / 2; tube.visible = false; w.add(tube);
    const duck = new T.Group(), dr = new T.Mesh(new T.TorusGeometry(0.8, 0.3, 8, 18), mt(0xffd83a)); dr.rotation.x = Math.PI / 2; duck.add(dr);
    const dh = new T.Mesh(new T.SphereGeometry(0.32, 10, 8), mt(0xffd83a)); dh.position.set(0, 0.45, 1.0); duck.add(dh);
    const bk = new T.Mesh(new T.ConeGeometry(0.12, 0.3, 6), mt(0xff8a00)); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.42, 1.3); duck.add(bk);
    const tl = new T.Mesh(new T.ConeGeometry(0.14, 0.4, 6), mt(0xffd83a)); tl.rotation.x = -Math.PI / 2; tl.position.set(0, 0.2, -1.05); duck.add(tl); duck.visible = false; w.add(duck);
    const gg = new T.Group(); const band = new T.Mesh(new T.TorusGeometry(0.62, 0.05, 6, 24), mt(0x263238)); band.rotation.x = Math.PI / 2; band.position.y = 0.08; gg.add(band);
    [-1, 1].forEach(sd => { const l = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.08, 12), new T.MeshLambertMaterial({ color: 0x4fc3f7, emissive: 0x104060 })); l.rotation.x = Math.PI / 2; l.position.set(sd * 0.25, 0.08, 0.6); gg.add(l); });
    const sn = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1.2, 6), mt(0xff9800)); sn.position.set(0.5, 0.6, 0.1); sn.rotation.z = -0.15; gg.add(sn); gg.visible = false; av.headG.add(gg);
    av.gearP = { tube: tube, duck: duck, gg: gg }; av.gearKey = '';
  }
  function setGear(av, idx, swim, diving) {
    if (!av.gearP) buildGear(av);
    const on = swim > 0.3 && !diving, key = idx + ':' + on; if (key === av.gearKey) return; av.gearKey = key;
    av.gearP.tube.visible = on && idx === 1; av.gearP.gg.visible = on && idx === 2; av.gearP.duck.visible = on && idx === 3;
  }
  /* a little sparkle on the thing the "…" bubble is about */
  const spkTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,240,170,0.8)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.fillStyle = 'rgba(255,255,230,0.95)'; g.beginPath(); g.moveTo(32, 2); g.lineTo(37, 27); g.lineTo(62, 32); g.lineTo(37, 37); g.lineTo(32, 62); g.lineTo(27, 37); g.lineTo(2, 32); g.lineTo(27, 27); g.closePath(); g.fill(); return new T.CanvasTexture(c); })();
  const spk = []; for (let i = 0; i < 10; i++) { const m = new T.SpriteMaterial({ map: spkTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), sp = new T.Sprite(m); sp.visible = false; sp.userData.noShadow = true; scene.add(sp); spk.push({ sp: sp, t: -1, d: 0, x: 0, y: 0, z: 0, sc: 1 }); }
  function sparkleAt(x, y, z) { let n = 0; spk.forEach(q => { if (q.t >= 0 || n >= 7) return; n++; q.t = 0; q.d = 0.07 * n; q.x = x + (RN() - 0.5) * 1.6; q.y = y + (RN() - 0.3) * 1.2; q.z = z + (RN() - 0.5) * 1.6; q.sc = 0.8 + RN() * 0.9; }); }
  function updateSparkles(dt) { spk.forEach(q => { if (q.t < 0) return; q.t += dt; const k = (q.t - q.d) / 0.9; if (k < 0) return; if (k >= 1) { q.t = -1; q.sp.visible = false; return; } q.sp.visible = true; q.sp.position.set(q.x, q.y + k * 0.5, q.z); const s2 = Math.sin(k * Math.PI) * 1.5 * q.sc; q.sp.scale.set(s2, s2, 1); q.sp.material.rotation = k * 2.5; q.sp.material.opacity = Math.sin(k * Math.PI) * (1 - 0.45 * ATM.night); }); }   /* gentler in the dark, where it would glare */
  const sparkTargets = () => { const L = []; if (!sitBtn.hidden && sitTarget) L.push([sitTarget.x, sitTarget.y - 1.5, sitTarget.z]); if (!viewBtn.hidden && viewTarget) L.push([viewTarget.x, viewTarget.y, viewTarget.z]); if (!boatBtn.hidden) { const i = BT.on >= 0 ? BT.on : nearBoat(); if (i >= 0) L.push([BOATS[i].x, 1.4, BOATS[i].z]); } return L; };
  /* diving: three depths, the sea floor stops me, and a trail of bubbles */
  let diveToast = 0, DVB = 0; const diveKeys = $('#diveKeys'), diveUp = $('#diveUp'), diveDn = $('#diveDn');
  [[diveUp, 1], [diveDn, -1]].forEach(q => { const el = q[0], on = e => { e.preventDefault(); e.stopPropagation(); DVB = q[1]; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (er) {} }, off = e => { if (DVB === q[1]) DVB = 0; el.classList.remove('on'); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off); el.addEventListener('contextmenu', e => e.preventDefault()); });
  function diveStep(dt) {
    /* in the sea the stick moves me level, wherever the screen looks; the ▲ ▼ keys on the right (Q / E on a keyboard) take me up and down */
    const sea = swimK(pos.x, pos.z) > 0.6 && BT.on < 0;
    if (DV.lvl !== DV.pl) DV.d = -DIVE_D[DV.lvl];                                    /* set from outside (a boat, the tour, the tests) */
    if (!sea) { DV.d = 0; DV.vy = 0; }
    else if (!teleOn && !goal && !inspect && !pad.open) {
      const kv = (keys['q'] ? 1 : 0) - (keys['e'] ? 1 : 0) + DVB;
      DV.vy = lerp(DV.vy || 0, kv * 4.6, Math.min(1, dt * 6)); DV.d = (DV.d || 0) + DV.vy * dt; DV.hk = 1;
      if (DV.d > -0.9 && kv >= 0) DV.d += dt * 1.6;                                  /* just under the top I bob back up to the surface */
    }
    if (diveKeys.hidden === sea) { diveKeys.hidden = !sea; if (!sea) { DVB = 0; diveUp.classList.remove('on'); diveDn.classList.remove('on'); } }
    DV.d = Math.min(0, Math.max(DV.d || 0, -9.5, seaFloor(pos.x, pos.z) + 1.1));
    DV.lvl = DV.pl = DV.d < -0.9 ? (DV.d < -5.5 ? 2 : 1) : 0;
    if (sea && !DV.told) { DV.told = 1; toast('🤿 오른쪽 ▼ 를 누르고 있으면 가라앉고, ▲ 를 누르면 떠올라요', 6500); }
    DV.y += (DV.d - DV.y) * Math.min(1, dt * 4);
    DV.tilt = lerp(DV.tilt || 0, DV.y < -1 ? (walkAmp > 0.2 ? 1.2 - Math.max(-0.6, Math.min(0.6, (DV.vy || 0) * 0.14)) : 0.4) : 0, Math.min(1, dt * 5));   /* nose down when diving, up when rising */
    if (DV.y < -1) {
      if (tNow - diveToast > 120) { diveToast = tNow; toast('🤿 바닷속이에요! 물고기·거북이·해파리를 찾아보세요', 4500); funArea('바닷속 다이빙'); }
      bubT -= dt; if (bubT <= 0) { bubT = 0.45; const b = bubs.find(q => !q.on); if (b) { b.on = true; b.v = 1.2 + Math.random() * 0.8; b.m.visible = true; b.m.position.set(pos.x + Math.sin(heading) * 0.5, player.position.y + 1.9, pos.z + Math.cos(heading) * 0.5); } }
    }
    bubs.forEach(b => { if (!b.on) return; b.m.position.y += b.v * dt; b.m.position.x += Math.sin(tNow * 3 + b.v * 9) * 0.004; if (b.m.position.y > -0.1) { b.on = false; b.m.visible = false; } });
  }
  /* at night the reefs, kelp and fish glow by themselves so the sea is a dazzling night view, not a black one */
  let UWM = null;
  function uwGlowMats(night) {
    if (!UWM) { UWM = []; const seen = new Set(); life.traverse(o => { const m = o.material; if (m && m.emissive && !seen.has(m) && m.emissive.getHex() === 0 && m.color) { seen.add(m); const c = m.color; if (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) > 0.18) { m.userData.c0 = c.clone(); UWM.push(m); } } }); }
    for (let i = 0; i < UWM.length; i++) { const m = UWM[i], c = m.userData.c0, mx = Math.max(c.r, c.g, c.b, 0.2); m.emissive.setRGB(c.r / mx, c.g / mx, c.b / mx).multiplyScalar(0.85 * night); }
  }
  function underwaterFx() {
    const uw = started && camera.position.y < -0.15 && camera.position.x > SEA_X - 1, d = Math.min(1, -camera.position.y / 8);
    if (uw) { UWC.setRGB(0.1 - 0.06 * d, 0.74 - 0.38 * d, 0.86 - 0.3 * d).multiplyScalar(1 - 0.45 * ATM.night); UWC.r += 0.05 * ATM.night; UWC.g += 0.04 * ATM.night; UWC.b += 0.1 * ATM.night; uwGlowMats(ATM.night); scene.background.copy(UWC); scene.fog.color.copy(UWC); scene.fog.near = 6; scene.fog.far = 120 - 34 * d; }
    if (sky.visible === uw) sky.visible = !uw;
    if (uwTint.hidden === uw) uwTint.hidden = !uw;
  }
  /* boats: tap the button next to one to climb in, steer with the stick */
  const nearBoat = () => { if (pos.x < SEA_X - 8) return -1; for (let i = 0; i < BOATS.length; i++) if (Math.hypot(BOATS[i].x - pos.x, BOATS[i].z - pos.z) < BOATS[i].r) return i; return -1; };
  let boatRip = 0;
  function rideBoat(dt, ix, iy, m) {
    const b = BOATS[BT.on];
    if (m > 0.08) { const sy = Math.sin(camYaw), cy = Math.cos(camYaw), dx = cy * ix - sy * iy, dz = -sy * ix - cy * iy; b.h += angDiff(b.h, Math.atan2(dx, dz)) * Math.min(1, dt * 2.5); b.sp = lerp(b.sp || 0, 5.5 * m, Math.min(1, dt * 1.6)); }
    else b.sp = lerp(b.sp || 0, 0, Math.min(1, dt * 1.4));
    const nx = b.x + Math.sin(b.h) * b.sp * dt, nz = b.z + Math.cos(b.h) * b.sp * dt;
    const ashore = Math.hypot(nx - ISLE.x, nz - ISLE.z) < ISLE.r + 2.6;                         /* the boat stops at the isle's beach */
    if (ashore) b.sp *= 0.5;
    if (!ashore && nx > SEA_X + 2 && nx < SWIM.x1 - 4) b.x = nx; else b.sp *= 0.6;
    if (!ashore && nz > SWIM.z0 + 3 && nz < SWIM.z1 - 3) b.z = nz; else b.sp *= 0.6;
    pos.x = b.x + Math.sin(b.h) * b.off; pos.z = b.z + Math.cos(b.h) * b.off; heading = b.h; walkAmp = lerp(walkAmp, 0, 0.3); curSp = 0;
    boatRip -= dt; if (b.sp > 1 && boatRip <= 0) { boatRip = 0.5; ripple(b.x - Math.sin(b.h) * 1.5, b.z - Math.cos(b.h) * 1.5); }
  }
  function remoteWater(r, dt) {
    const g = r.av.group; r.dvY = (r.dvY || 0) + (-DIVE_D[r.dv || 0] - (r.dvY || 0)) * Math.min(1, dt * 2);
    if (r.bt && BOATS[r.bt - 1]) {
      if (!r.skiff) { r.skiff = new T.Group(); r.skiff.add(new T.Mesh(new T.BoxGeometry(3.6, 0.6, 1.5), mt(0x9a6b3f))); r.skiff.userData.noShadow = true; scene.add(r.skiff); }
      r.skiff.visible = true; r.skiff.position.set(r.x, 0.1 + 0.08 * Math.sin(tNow * 1.3), r.z); r.skiff.rotation.y = r.h - Math.PI / 2; g.position.y = 0.4 + r.av.lift;
    } else { if (r.skiff) r.skiff.visible = false; g.position.y += r.dvY; }
    g.rotation.order = 'YXZ'; r.tilt = lerp(r.tilt || 0, r.dvY < -1 ? 1.0 : 0, Math.min(1, dt * 5)); g.rotation.x = 0.11 * r.amp + r.tilt;
  }
  /* the small "…" bubble over my head: it hides while I walk, and opens a short menu of what I can do right here */
  const ACT = [sitBtn, viewBtn, photoBtn, tourBtn, diveBtn, upBtn, boatBtn, gearBtn];
  let actSK = '', actOpen = false, actT = 0, aIdle = 0, aX = 0, aZ = 0;
  function setMenu(v) { v = !!v; if (actOpen === v) return; actOpen = v; actT = 0; document.body.classList.toggle('actOpen', v); }
  const setBtn = (b, show, txt) => { if (b.hidden === show) b.hidden = !show; if (show && b.textContent !== txt) b.textContent = txt; };
  function updateWaterBtns() {
    const ok = started && !pad.open && !watch.open && mySeat < 0 && myEasel < 0 && !goal && !teleOn && !inspect, nb = ok && DV.lvl === 0 && BT.on < 0 ? nearBoat() : -1;
    setBtn(gearBtn, ok && BT.on < 0 && DV.lvl === 0 && swimAt(pos.x, pos.z) > 0.8, GEAR.i ? GEAR_N[GEAR.i] + ' → ' + GEAR_N[(GEAR.i + 1) % 4].slice(0, 2) : '🛟 수영 장비');
    diveBtn.hidden = upBtn.hidden = true;                                             /* diving follows where I look now */
    setBtn(boatBtn, ok && DV.lvl === 0 && (BT.on >= 0 || nb >= 0), BT.on >= 0 ? '⚓ 내리기' : nb >= 0 ? (nb ? '🚣 ' : '⛵ ') + BOATS[nb].name + ' 타기' : '');
    /* in or on the water the same actions sit in a bar at the top, available the moment I get wet (no waiting for the "…") */
    const inW = ok && (swimAt(pos.x, pos.z) > 0.25 || DV.lvl > 0 || BT.on >= 0 || (nb >= 0 && pos.x > SEA_X - 4));
    if (swimBar.hidden === inW) { swimBar.hidden = !inW; if (!inW) swHint = 0; }
    if (inW) {
      [[swDive, diveBtn], [swUp, upBtn], [swGear, gearBtn], [swBoat, boatBtn]].forEach(q => { const on = !q[1].hidden; if (q[0].hidden === on) q[0].hidden = !on; if (on && q[0].textContent !== q[1].textContent) q[0].textContent = q[1].textContent; if (!q[1].hidden) q[1].hidden = true; });
      const info = BT.on >= 0 ? '⛵ 항해 중' : DV.lvl > 0 ? '🤿 수심 ' + (-DV.y).toFixed(1) + 'm' : isleK(pos.x, pos.z) > 0.5 ? '🏝 등대 섬' : swimK(pos.x) > 0.5 ? '🌊 바다 수영' : '🏊 호수 수영';
      if (swInfo.textContent !== info) swInfo.textContent = info;
      const dw = Math.round(Math.min(1, -DV.y / 8) * 100) + '%'; if (swDepth.firstChild.style.width !== dw) swDepth.firstChild.style.width = dw;
      swHint += 1 / 60; if (swHint < 7 && !swDive.hidden) swDive.classList.add('hint'); else swDive.classList.remove('hint');
    }
  }
  let swHint = 0; const swDepth = $('#swDepth'), swimBar = $('#swimBar'), swInfo = $('#swInfo'), swDive = $('#swDive'), swUp = $('#swUp'), swGear = $('#swGear'), swBoat = $('#swBoat');
  swDive.addEventListener('click', () => diveBtn.click()); swUp.addEventListener('click', () => upBtn.click()); swGear.addEventListener('click', () => gearBtn.click()); swBoat.addEventListener('click', () => boatBtn.click());
  const _ab = new T.Vector3();
  function actTick(dt) {
    const dm2 = Math.hypot(pos.x - aX, pos.z - aZ); aX = pos.x; aZ = pos.z;
    if (dm2 > 0.003 || walkAmp > 0.3 || (BT.on >= 0 && Math.abs(BOATS[BT.on].sp) > 0.3)) aIdle = 0; else aIdle += dt;
    const kp = tourBtn.textContent.charAt(0) === '⏹'; if (tourBtn.classList.contains('keep') !== kp) tourBtn.classList.toggle('keep', kp);
    const items = ACT.filter(b => !b.hidden && !b.classList.contains('keep'));
    const show = started && items.length > 0 && !pad.open && !watch.open && viewerEl.hidden && !document.body.classList.contains('clean');   /* shown the moment something can be done here (it used to wait until I stood still) */
    if (actDots.hidden === show) { actDots.hidden = !show; if (show) sparkTargets().forEach(q => sparkleAt(q[0], q[1], q[2])); }
    else if (show && !actOpen) { const sk = sparkTargets().map(q => Math.round(q[0]) + ',' + Math.round(q[2])).join(';'); if (sk !== actSK) { actSK = sk; if (sk) sparkTargets().forEach(q => sparkleAt(q[0], q[1], q[2])); } }
    if (actOpen) { actT += dt; if (!show || (aIdle < 0.05 && actT > 0.6) || actT > 9) setMenu(false); }
    if (!show) return;
    const W = window.innerWidth, H = window.innerHeight; _ab.set(pos.x, player.position.y + 3.3, pos.z).project(camera);
    let x = W / 2, y = H * 0.4; if (_ab.z < 1 && Math.abs(_ab.x) < 2) { x = (_ab.x * 0.5 + 0.5) * W + 40; y = (-_ab.y * 0.5 + 0.5) * H; }
    const n = actOpen ? items.length : 0; x = Math.max(80, Math.min(W - 80, x)); y = Math.max(70 + n * 50, Math.min(H * 0.72, y));
    const put2 = (b, xx, yy) => { const L2 = xx.toFixed(0) + 'px', T2 = yy.toFixed(0) + 'px'; if (b.style.left !== L2) b.style.left = L2; if (b.style.top !== T2) b.style.top = T2; };
    put2(actDots, x, y);
    if (actOpen) items.forEach((b, i) => { const hw = (b.offsetWidth || 160) / 2 + 8; put2(b, Math.max(hw, Math.min(W - hw, x)), y - 52 - i * 50); });
  }
  [sitBtn, viewBtn, photoBtn, tourBtn, diveBtn, upBtn, boatBtn, gearBtn].forEach(b => b.addEventListener('click', () => setMenu(false)));
  gearBtn.addEventListener('click', () => { GEAR.i = (GEAR.i + 1) % 4; toast(GEAR.i ? GEAR_N[GEAR.i] + ' 장착!' : '장비를 벗었어요', 2000); });
  actDots.addEventListener('click', () => setMenu(!actOpen));
  cv.addEventListener('pointerdown', () => setMenu(false));
  diveBtn.addEventListener('click', () => { if (swimK(pos.x, pos.z) > 0.8) DV.lvl = Math.min(2, DV.lvl + 1); });
  upBtn.addEventListener('click', () => { DV.lvl = Math.max(0, DV.lvl - 1); });
  boatBtn.addEventListener('click', () => {
    if (BT.on >= 0) { const b = BOATS[BT.on]; b.sp = 0; BT.on = -1; if (pos.x < 158) { pos.x = 147.5; toast('⚓ 선착장에 내렸어요', 2500); } else if (Math.hypot(b.x - ISLE.x, b.z - ISLE.z) < ISLE.r + 6) { const a = Math.atan2(b.x - ISLE.x, b.z - ISLE.z); pos.x = ISLE.x + Math.sin(a) * (ISLE.r - 2.5); pos.z = ISLE.z + Math.cos(a) * (ISLE.r - 2.5); toast('🏝 등대 섬에 내렸어요 · 등대 아래에서 바다를 둘러보세요', 4000); } else toast('⚓ 보트에서 내렸어요. 헤엄쳐서 가거나 다시 탈 수 있어요', 3500); return; }
    const i = nearBoat(); if (i < 0) return; BT.on = i; DV.lvl = 0; BOATS[i].sp = 0; funArea('보트 타기'); toast('⛵ 출발! 조이스틱으로 방향을 정해요 · 한 번 더 누르면 내려요', 5000);
  });
