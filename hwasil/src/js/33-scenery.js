  /* ---------- scenery 2: waterfall, cloud sea, drifting leaves, birds, meadow tufts ---------- */
  const SC = { fall: null, mist: null, clouds: null, leaves: null, birds: [], pool: null };
  { const RS = mulberry32(8080);
    /* the waterfall: starts high on the eastern foothills and runs down the steepest way to a pool at the foot */
    let sx = 0, sz = 0, sh = 0;
    for (let x = 100; x <= 160; x += 2) for (let z = -124; z <= -96; z += 2) { const h = footH(x, z), d = Math.hypot(x - SUMMIT.x, z - SUMMIT.z); if (d > 14 && d < 40 && h > sh) { sh = h; sx = x; sz = z; } }
    const pts = [[sx, sz]]; let cx = sx, cz = sz;
    for (let k = 0; k < 90; k++) {
      const e = 1.0, gx = (footH(cx + e, cz) - footH(cx - e, cz)) / (2 * e), gz = (footH(cx, cz + e) - footH(cx, cz - e)) / (2 * e), gl = Math.hypot(gx, gz);
      if (gl < 0.02 || footH(cx, cz) < 0.5) break;
      cx -= gx / gl * 1.1 + Math.sin(k * 0.5) * 0.15; cz -= gz / gl * 1.1; pts.push([cx, cz]);
    }
    if (pts.length > 8 && sh > 3) {
      const pos2 = [], uv = [], idx = []; let dist = 0;
      pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl; if (i) dist += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); const w = 1.2 + Math.min(1.6, i * 0.05), y = footH(q[0], q[1]) + 0.28;
        pos2.push(q[0] - dz * w, y, q[1] + dx * w, q[0] + dz * w, y, q[1] - dx * w); uv.push(0, dist / 3, 1, dist / 3); if (i) { const o = (i - 1) * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos2, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uT: { value: 0 }, uN: { value: 0 } }, side: T.DoubleSide,
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'varying vec2 vUv; uniform float uT; uniform float uN; void main() { float e = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x); float f = sin(vUv.y * 9.0 - uT * 5.0 + sin(vUv.x * 7.0) * 2.0) * 0.5 + 0.5; f = f * 0.5 + (sin(vUv.y * 23.0 - uT * 9.0 + vUv.x * 11.0) * 0.5 + 0.5) * 0.5; vec3 c = mix(vec3(0.5, 0.78, 0.95), vec3(1.0), f * 0.85); c *= 1.0 - uN * 0.55; gl_FragColor = vec4(c, e * (0.7 + 0.25 * f)); }' });
      const fl = new T.Mesh(g, fm); fl.frustumCulled = false; fl.userData.noShadow = true; scene.add(fl); SC.fall = fm;
      const ex = pts[pts.length - 1][0], ez = pts[pts.length - 1][1], ey = footH(ex, ez) + 0.1;
      const pool = new T.Mesh(new T.CircleGeometry(3.6, 24), new T.MeshBasicMaterial({ color: 0x7fd0ee, transparent: true, opacity: 0.85 })); pool.rotation.x = -Math.PI / 2; pool.position.set(ex, ey + 0.1, ez); pool.userData.noShadow = true; scene.add(pool); SC.pool = pool;
      const mist = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: 0xffffff, size: 2.6, transparent: true, opacity: 0.35, depthWrite: false, sizeAttenuation: true, map: spkTex })); const MP = new Float32Array(45 * 3); mist.geometry.setAttribute('position', new T.BufferAttribute(MP, 3)); mist.frustumCulled = false; scene.add(mist);
      SC.mist = { o: mist, P: MP, x: ex, y: ey, z: ez, ph: Array.from({ length: 45 }, () => RS()) };
      const pl = makeNamePlate('💦 도토리 폭포'); pl.sprite.scale.set(5.2, 1.3, 1); pl.sprite.position.set(ex, ey + 4.2, ez); scene.add(pl.sprite);
    }
    /* the sea of clouds below the peaks */
    { const N = HI ? 90 : 45, puff = (() => { const gs = []; for (let k = 0; k < 4; k++) gs.push(new T.SphereGeometry(1, 8, 6).scale(1.2 + k * 0.15, 0.55, 1).translate((k - 1.5) * 1.1, Math.sin(k * 2) * 0.3, Math.cos(k * 3) * 0.5)); return gs; })();
      const m = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x666666, transparent: true, opacity: 0.93 }), P = [], V = [], Nn = [];
      puff.forEach(g => { const q = g.toNonIndexed(); for (let i = 0; i < q.attributes.position.array.length; i++) { P.push(q.attributes.position.array[i]); Nn.push(q.attributes.normal.array[i]); } });
      const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); pg.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3));
      const im = new T.InstancedMesh(pg, m, N), cl = [];
      for (let i = 0; i < N; i++) { let x, z; x = 80 + RS() * 220; z = -250 + RS() * 70; cl.push({ x: x, y: 4 + RS() * 4, z: z, s: 9 + RS() * 12, sp: 0.15 + RS() * 0.3 }); }
      im.frustumCulled = false; im.userData.noShadow = true; scene.add(im); SC.clouds = { im: im, cl: cl, m: m, o: new T.Object3D() };
    }
    /* drifting autumn leaves around me (when I am up in the hills) */
    { const N = HI ? 90 : 45, g = new T.BufferGeometry(), P = new Float32Array(N * 3), C = new Float32Array(N * 3), cc = new T.Color(), pal = [0xd9822b, 0xc8503a, 0xe0b23a, 0x9bb84a];
      const B = []; for (let i = 0; i < N; i++) { B.push([RS(), RS(), RS()]); cc.setHex(pal[i % 4]); C[i * 3] = cc.r; C[i * 3 + 1] = cc.g; C[i * 3 + 2] = cc.b; }
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3));
      const o = new T.Points(g, new T.PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })); o.frustumCulled = false; o.visible = false; scene.add(o); SC.leaves = { o: o, P: P, B: B, n: N };
    }
    /* a few birds circling over the peaks */
    for (let i = 0; i < 7; i++) { const g = new T.Group(), wm = new T.MeshBasicMaterial({ color: 0x2a2a30, side: T.DoubleSide });
      const wing = (sd) => { const w = new T.Mesh(new T.PlaneGeometry(0.9, 0.35), wm); w.position.x = sd * 0.45; const pv = new T.Group(); pv.add(w); return pv; };
      const wl = wing(-1), wr = wing(1); g.add(wl, wr); g.add(new T.Mesh(new T.SphereGeometry(0.16, 6, 4), wm)); scene.add(g); SC.birds.push({ g: g, wl: wl, wr: wr, cx: 70 + RS() * 80, cz: -112 + RS() * 14, R: 14 + RS() * 24, w: (RS() < 0.5 ? -1 : 1) * (0.12 + RS() * 0.1), ph: RS() * 6, y: 19 + RS() * 10 }); }
    /* meadow tufts and wildflowers on the foothills */
    { const NT = HI ? 1600 : 700, tg = new T.ConeGeometry(0.12, 0.7, 4).translate(0, 0.35, 0), tufts = new T.InstancedMesh(tg, new T.MeshLambertMaterial({ color: 0xffffff }), NT), fl = new T.InstancedMesh(new T.SphereGeometry(0.16, 6, 4), new T.MeshLambertMaterial({ color: 0xffffff }), 500), o = new T.Object3D(), c = new T.Color(); let nt = 0, nf = 0;
      for (let k = 0; k < NT * 6 && (nt < NT || nf < 500); k++) { const x = -30 + RS() * 260, z = -126 + RS() * 36, h = footH(x, z); if (h < 0.4 || h > 9) continue;
        if (nt < NT && RS() < 0.75) { o.position.set(x, h - 0.05, z); o.rotation.set((RS() - 0.5) * 0.4, RS() * 6, (RS() - 0.5) * 0.4); const s = 0.7 + RS() * 1.1; o.scale.set(s, s, s); o.updateMatrix(); tufts.setMatrixAt(nt, o.matrix); tufts.setColorAt(nt, c.setHex([0x6aa84f, 0x8bbf4f, 0xb8b45a, 0x4d8f45][nt % 4])); nt++; }
        else if (nf < 500) { o.position.set(x, h + 0.25, z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); fl.setMatrixAt(nf, o.matrix); fl.setColorAt(nf, c.setHex([0xffd54a, 0xf06292, 0xffffff, 0xb388ff, 0xff8a65][nf % 5])); nf++; } }
      tufts.count = nt; fl.count = nf; tufts.frustumCulled = fl.frustumCulled = false; tufts.userData.noShadow = fl.userData.noShadow = true; scene.add(tufts, fl); FORM.push(tufts, fl); }
  }
  function updateScenery(dt, t) {
    const night = ATM.night, nearN = pos.z < -40 && pos.x > -40 && pos.x < 250;
    { const nf = pos.z < 70; if (FORM.length && FORM[0].visible !== nf) FORM.forEach(m => { m.visible = nf; }); }      /* the hill forest is only drawn when I am anywhere near it */
    if (SC.fall) { SC.fall.uniforms.uT.value = t; SC.fall.uniforms.uN.value = night; }
    if (SC.mist) { const m = SC.mist; m.o.visible = nearN; if (nearN) { for (let i = 0; i < 45; i++) { const k = (t * 0.2 + m.ph[i]) % 1; m.P[i * 3] = m.x + Math.sin(m.ph[i] * 40 + t * 0.7) * (1.2 + k * 1.8); m.P[i * 3 + 1] = m.y + 0.3 + k * 3.2; m.P[i * 3 + 2] = m.z + Math.cos(m.ph[i] * 33 + t * 0.6) * (1.2 + k * 1.8); } m.o.geometry.attributes.position.needsUpdate = true; m.o.material.opacity = 0.32 * (1 - night * 0.6); } }
    if (SC.clouds) { const C = SC.clouds; C.im.visible = false;   /* retired: from the ground its puffs read as odd ice blobs rather than a sea of clouds */ if (C.im.visible) { C.m.color.setRGB(1 - night * 0.2, 1 - night * 0.14, 1); C.m.emissive.setRGB(0.4 - night * 0.06, 0.4 - night * 0.02, 0.4 + night * 0.18); C.cl.forEach((q, i) => { q.x += q.sp * dt; if (q.x > 300) q.x = 80; C.o.position.set(q.x, q.y + Math.sin(t * 0.1 + i) * 0.4, q.z); C.o.scale.set(q.s, q.s * 0.7, q.s); C.o.updateMatrix(); C.im.setMatrixAt(i, C.o.matrix); }); C.im.instanceMatrix.needsUpdate = true; } }
    if (SC.leaves) { const L = SC.leaves, on = started && pos.z < -20 && pos.x > -10 && night < 0.8 && !(DV.y < -0.5) && !inGal(pos.x, pos.z); L.o.visible = on; if (on) { for (let i = 0; i < L.n; i++) { const b = L.B[i], fall = (t * (0.5 + b[2] * 0.4) + b[1] * 10) % 10; L.P[i * 3] = wrapTo(b[0] * 200, pos.x, 60) + Math.sin(t * 0.9 + b[2] * 20) * 1.6; L.P[i * 3 + 1] = Math.max(0, gY(pos.x, pos.z)) + 11 - fall * 1.15 + 0.5; L.P[i * 3 + 2] = wrapTo(b[1] * 200 + 17, pos.z, 60) + Math.cos(t * 0.8 + b[0] * 20) * 1.6; } L.o.geometry.attributes.position.needsUpdate = true; } }
    const inG = inGal(pos.x, pos.z); SC.birds.forEach(b => { b.g.visible = night < 0.7 && !inG; if (!b.g.visible) return; const a = b.ph + b.w * t, fl = Math.sin(t * 7 + b.ph * 5) * 0.7; b.g.position.set(b.cx + Math.cos(a) * b.R, b.y + Math.sin(t * 0.3 + b.ph) * 1.5, b.cz + Math.sin(a) * b.R); b.g.rotation.y = Math.atan2(-Math.sin(a) * Math.sign(b.w), Math.cos(a) * Math.sign(b.w)); b.wl.rotation.z = fl; b.wr.rotation.z = -fl; });
  }
