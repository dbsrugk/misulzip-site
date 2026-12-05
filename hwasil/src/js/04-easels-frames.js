  /* ---------- easels: inner ring of 6, outer ring of 14 ---------- */
  const PAPER = '#fffdf7';
  const easels = [];
  /* an easel at (x, z); th = direction from the easel towards the artist's seat (the artist looks the other way) */
  function addEasel(th, R) { addEaselAt(R * Math.cos(th), R * Math.sin(th), th); }
  function addEaselAt(px, pz, th) {
    const i = easels.length, ox = Math.cos(th), oz = Math.sin(th);
    const g = new T.Group(); g.position.set(px, 0, pz); g.rotation.y = Math.PI / 2 - th; scene.add(g);
    const wood = L(0xb08a5a), dark = L(0x7b5a36);
    [-1.1, 1.1].forEach(x => { const l = put(g, new T.Mesh(bx(0.14, 3.6, 0.14), dark), x, 1.8, 0.25); l.rotation.x = -0.08; });
    const bl = put(g, new T.Mesh(bx(0.14, 3.7, 0.14), dark), 0, 1.8, -0.9); bl.rotation.x = 0.32;
    put(g, new T.Mesh(bx(2.8, 2.2, 0.1), wood), 0, 2.6, 0.12);
    put(g, new T.Mesh(bx(2.9, 0.12, 0.55), wood), 0, 1.4, 0.4);
    const cvs = document.createElement('canvas'); cvs.width = 320; cvs.height = 240;
    const tex = new T.CanvasTexture(cvs); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const cmat = new T.MeshBasicMaterial({ map: tex }); put(g, new T.Mesh(new T.PlaneGeometry(2.5, 1.875), cmat), 0, 2.6, 0.2);
    const hit = put(g, new T.Mesh(bx(3.8, 4.4, 2.6), hitMat), 0, 2.1, 0); hit.userData.easel = i; hitList.push(hit);
    const sit = { x: px + 2.7 * ox, z: pz + 2.7 * oz };
    const ring = new T.Mesh(new T.RingGeometry(0.75, 0.95, 28), B(0xf3c431, { transparent: true, opacity: 0.55, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(sit.x, 0.05, sit.z); scene.add(ring);
    const e = { idx: i, pos: { x: px, z: pz }, sit: sit, heading: Math.atan2(-ox, -oz), cvs: cvs, tex: tex, mat: cmat, ring: ring, grp: g };
    easels.push(e);
    colliders.push({ x: e.pos.x, z: e.pos.z, r: 1.6 });
  }
  /* the atelier (화실): a wooden hut on the field right outside the east door; easels 1-6 stand in two rows inside */
  const ATELIER = { x: 50, z: 17.5, w: 20, d: 19 };
  [12, 21].forEach(z => [44, 50, 56].forEach(x => addEaselAt(x, z, Math.PI / 2)));
  (function () {
    const A = ATELIER, x0 = A.x - A.w / 2, x1 = A.x + A.w / 2, z0 = A.z - A.d / 2, z1 = A.z + A.d / 2;
    const wood = L(0x9b7b52), dark = L(0x6b4a2f), plank = L(0xb08a5a);
    const deckT = plankTexture(); deckT.repeat.set(A.w / 3, A.d / 3);
    const deck = new T.Mesh(new T.PlaneGeometry(A.w, A.d), new T.MeshLambertMaterial({ map: deckT })); deck.rotation.x = -Math.PI / 2; deck.position.set(A.x, 0.045, A.z); scene.add(deck);
    put(scene, new T.Mesh(bx(A.w, 1.5, 0.4), wood), A.x, 0.75, z1);                       /* low walls: the camera always sees in */
    put(scene, new T.Mesh(bx(0.4, 1.5, A.d), wood), x0, 0.75, A.z);
    put(scene, new T.Mesh(bx(0.4, 1.5, 18 - z0), wood), x1, 0.75, (z0 + 18) / 2); put(scene, new T.Mesh(bx(0.4, 1.5, z1 - 22), wood), x1, 0.75, (22 + z1) / 2);   /* the east wall has a doorway (z 18 to 22): straight through to the sculpture hall next door */
    [18, 22].forEach(z => put(scene, new T.Mesh(bx(0.5, 2.6, 0.5), dark), x1, 1.3, z)); put(scene, new T.Mesh(bx(0.5, 0.4, 4.5), dark), x1, 2.8, 20);
    [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(q => put(scene, new T.Mesh(bx(0.6, 4.4, 0.6), dark), q[0], 2.2, q[1]));
    put(scene, new T.Mesh(bx(A.w + 0.8, 0.5, 0.6), dark), A.x, 4.4, z0);
    const sc = document.createElement('canvas'); sc.width = 768; sc.height = 192; const g = sc.getContext('2d');
    const st = new T.CanvasTexture(sc); st.minFilter = T.LinearFilter; st.generateMipmaps = false;
    function drawSign() {
      g.fillStyle = '#f4e6c8'; g.fillRect(0, 0, 768, 192); g.strokeStyle = '#6b4a2f'; g.lineWidth = 10; g.strokeRect(5, 5, 758, 182);
      g.fillStyle = '#3a2a1c'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '84px "Gamja Flower", "Noto Sans KR", sans-serif'; g.fillText('화실', 384, 70);
      g.font = '46px "Gamja Flower", "Noto Sans KR", sans-serif'; g.fillStyle = '#6d5a42'; g.fillText('이젤을 눌러 앉아서 그려요', 384, 142); st.needsUpdate = true;
    }
    drawSign(); if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', '화실이젤을눌러앉아서그려요').then(drawSign).catch(() => {});
    const sign = new T.Mesh(new T.PlaneGeometry(8, 2), new T.MeshBasicMaterial({ map: st })); sign.position.set(A.x, 5.5, z0 - 0.05); sign.rotation.y = Math.PI; scene.add(sign);   /* faces the path */
    [x0 + 1.5, x1 - 1.5].forEach(x => put(scene, new T.Mesh(bx(0.3, 1.1, 0.3), dark), x, 4.95, z0));
    /* dressed like a place people work in: a paper lantern on a bracket at each corner post, flower boxes along the tops of the low walls, a rail of tie beams, canvases stacked by the wall and big pots at the entrance */
    { const paperA = new T.MeshBasicMaterial({ color: 0xffe7b4 }), ironA = L(0x2a2620), soil = L(0x5a4030), bl = [L(0xc8402f), L(0xe8a03a), L(0xf0c8d4), L(0x7a5ab0)], lf = L(0x4f8a46), potA = L(0xa8623e), canv = L(0xf4eedd);
      [[x0, z0, -1, -1], [x1, z0, 1, -1], [x0, z1, -1, 1], [x1, z1, 1, 1]].forEach(q => { const lx = q[0] + q[2] * 0.7, lz = q[1] + q[3] * 0.7; put(scene, new T.Mesh(bx(0.08, 0.08, 1.0), ironA), q[0] + q[2] * 0.35, 3.9, q[1] + q[3] * 0.35).rotation.y = q[2] * q[3] * Math.PI / 4; put(scene, new T.Mesh(bx(0.03, 0.4, 0.03), ironA), lx, 3.7, lz); const b = put(scene, new T.Mesh(new T.SphereGeometry(0.36, 12, 9), paperA), lx, 3.2, lz); b.scale.y = 1.15; b.userData.noShadow = true; put(scene, new T.Mesh(cyl(0.16, 0.16, 0.08, 8), ironA), lx, 3.62, lz); put(scene, new T.Mesh(cyl(0.14, 0.14, 0.07, 8), ironA), lx, 2.78, lz); lampDots.push(lx, 3.2, lz); });
      const box = (x, z, along, n) => { for (let i = 0; i < n; i++) { const px = x + (along ? 0 : (i - (n - 1) / 2) * 3.1), pz = z + (along ? (i - (n - 1) / 2) * 3.1 : 0); put(scene, new T.Mesh(bx(along ? 0.5 : 2.4, 0.3, along ? 2.4 : 0.5), soil), px, 1.65, pz); for (let k = 0; k < 5; k++) { const o = (k - 2) * 0.48, m = put(scene, new T.Mesh(new T.IcosahedronGeometry(0.24 + (k % 2) * 0.05, 1), k % 2 ? lf : bl[(i + k) % 4]), px + (along ? 0 : o), 1.95, pz + (along ? o : 0)); m.scale.y = 0.8; } } };
      box(A.x, z1, false, 6); box(x0, A.z, true, 5); box(x1, (z0 + 18) / 2, true, 2); box(x1, (22 + z1) / 2, true, 1);
      [[x0, z1], [x1, z1]].forEach(q => put(scene, new T.Mesh(bx(0.22, 0.22, A.d), dark), q[0], 4.3, A.z)); put(scene, new T.Mesh(bx(A.w + 0.8, 0.3, 0.3), dark), A.x, 4.3, z1);
      [[x0 - 0.9, z0 - 0.6, 0.8], [x1 + 0.9, z0 - 0.6, 0.7]].forEach(q => { put(scene, new T.Mesh(cyl(q[2] * 0.62, q[2] * 0.45, q[2] * 0.85, 9), potA), q[0], q[2] * 0.42, q[1]); const m = put(scene, new T.Mesh(new T.IcosahedronGeometry(q[2] * 0.8, 1), lf), q[0], q[2] * 1.3, q[1]); m.scale.y = 0.85; put(scene, new T.Mesh(new T.IcosahedronGeometry(q[2] * 0.3, 1), bl[1]), q[0] + 0.2, q[2] * 1.75, q[1] - 0.2); });
      for (let i = 0; i < 4; i++) { const c = put(scene, new T.Mesh(bx(1.3 - i * 0.12, 1.6 - i * 0.14, 0.07), canv), x0 + 0.5 + i * 0.09, 0.85 - i * 0.06, z1 - 3.4); c.rotation.y = Math.PI / 2; c.rotation.z = 0.12; } }
    /* shelves with paint pots along the back wall, a stove in the corner, benches */
    [2.2, 3.4].forEach(y => put(scene, new T.Mesh(bx(A.w - 3, 0.14, 0.9), plank), A.x, y, z1 - 0.7));
    const PALH = [0xd9342b, 0xf08a24, 0xf3c431, 0x3f9b4f, 0x1fa3a3, 0x2c47c8, 0x7a3fb0, 0xec7fb0];
    for (let i = 0; i < 16; i++) { const h = 0.32 + (i % 3) * 0.1; put(scene, new T.Mesh(cyl(0.16, 0.16, h, 8), L(PALH[i % PALH.length])), A.x - 8 + i * 1.07, (i % 2 ? 3.4 : 2.2) + 0.07 + h / 2, z1 - 0.7); }
    put(scene, new T.Mesh(cyl(0.9, 1.0, 1.5, 14), L(0x4a4744)), x1 - 2.2, 0.75, z1 - 2.2); put(scene, new T.Mesh(cyl(0.2, 0.2, 3.2, 8), L(0x3a3836)), x1 - 2.2, 3.1, z1 - 2.2);
    colliders.push({ x: x1 - 2.2, z: z1 - 2.2, r: 1.3 });
    [x0 + 2.4, x1 - 6.5].forEach(x => { put(scene, new T.Mesh(bx(3.2, 0.5, 0.8), wood), x, 0.45, z1 - 1.6); colliders.push({ x: x, z: z1 - 1.6, r: 0.9 }); });   /* against the shelf wall, clear of the easel aisles */
    for (let k = 0; k <= A.w; k += 2) colliders.push({ x: x0 + k, z: z1, r: 0.8 });
    for (let k = 1; k <= A.d; k += 2) { colliders.push({ x: x0, z: z0 + k, r: 0.8 }); if (z0 + k < 18.5 || z0 + k > 21.5) colliders.push({ x: x1, z: z0 + k, r: 0.8 }); }
  })();
  /* candlelight in the central hall: a sconce on each pilaster, a ring of candlesticks round the podium, dust turning in the window shafts */
  (function () {
    const gold = L(0xd9b35a), wax = L(0xfff6e0), flames = [];
    const flameMat = B(0xffd98a), glowM = new T.SpriteMaterial({ map: dotTex, color: 0xffc86a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.7, fog: false });
    function candle(g, x, y, z, h, glowSize) {
      put(g, new T.Mesh(cyl(0.055, 0.06, h, 8), wax), x, y + h / 2, z);
      const fl = put(g, new T.Mesh(new T.ConeGeometry(0.045, 0.16, 6), flameMat), x, y + h + 0.1, z); fl.userData.noShadow = true;
      const gl = new T.Sprite(glowM); gl.scale.set(glowSize, glowSize, 1); gl.position.set(x, y + h + 0.12, z); g.add(gl);
      flames.push({ fl: fl, gl: gl, ph: Math.random() * 6.28, gs: glowSize });
    }
    function sconce(x, z, ry) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); g.userData.noShadow = true;
      put(g, new T.Mesh(bx(0.16, 0.5, 0.06), gold), 0, 6.0, 0.03);
      put(g, new T.Mesh(bx(0.08, 0.08, 0.5), gold), 0, 5.85, 0.25);
      put(g, new T.Mesh(cyl(0.14, 0.09, 0.1, 10), gold), 0, 5.85, 0.5);
      candle(g, 0, 5.9, 0.5, 0.34, 2.0);
    }
    [-22.5, -13.5, 13.5, 22.5].forEach(x => sconce(x, -RM.hz + 1.05, 0));
    [-20, -13, 13, 20].forEach(z => sconce(RM.hx - 1.05, z, -Math.PI / 2));
    [-21, 21].forEach(z => sconce(-RM.hx + 1.05, z, Math.PI / 2));
    for (let k = 0; k < 8; k++) {                                            /* candlesticks standing round the podium */
      const a = k / 8 * Math.PI * 2 + Math.PI / 8, x = Math.cos(a) * 4.7, z = Math.sin(a) * 4.7, g = new T.Group(); g.position.set(x, 0, z); scene.add(g); g.userData.noShadow = true;
      put(g, new T.Mesh(cyl(0.28, 0.34, 0.12, 12), gold), 0, 0.06, 0); put(g, new T.Mesh(cyl(0.05, 0.09, 1.7, 8), gold), 0, 0.97, 0);
      put(g, new T.Mesh(new T.SphereGeometry(0.12, 8, 6), gold), 0, 0.7, 0); put(g, new T.Mesh(cyl(0.18, 0.08, 0.1, 10), gold), 0, 1.85, 0);
      candle(g, 0, 1.9, 0, 0.5, 2.6);
    }
    anim.push((dt, t) => { for (let i = 0; i < flames.length; i++) { const q = flames[i], k = 0.88 + Math.sin(t * 9 + q.ph) * 0.07 + Math.sin(t * 23 + q.ph * 2) * 0.05; q.fl.scale.set(k, 0.9 + (k - 0.88) * 3, k); q.gl.scale.set(q.gs * k, q.gs * k, 1); } });
    atmHooks.push(A => { glowM.opacity = 0.16 + 0.6 * A.night; });
    {                                                                        /* dust in the shafts of the four north windows */
      const N = HI ? 220 : 90, pa = new Float32Array(N * 3), base = [], SK = 8, SN = 1.62;
      for (let i = 0; i < N; i++) {
        const wx = [-18, -9, 9, 18][i & 3], u = (Math.random() * 2 - 1) * 3.5, sp = Math.random(), top = 20.7 * (1 - sp) + 4.2 * sp * 0;
        const y = 1 + Math.random() * 18, sd = (20.7 - y) / 20.7, x = wx + u + SN + (SK - SN) * sd, z = -RM.hz + 0.6 + (18 - 0.6) * sd * 0.98;
        base.push([x, y, z, Math.random() * 6.28]); pa[i * 3] = x; pa[i * 3 + 1] = y; pa[i * 3 + 2] = z;
      }
      const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pa, 3));
      const pm = new T.PointsMaterial({ size: 0.2, map: dotTex, color: 0xfff0c0, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending, fog: false });
      const pts = new T.Points(pg, pm); pts.frustumCulled = false; pts.userData.noShadow = true; scene.add(pts);
      anim.push((dt, t) => { if (!pts.visible) return; for (let i = 0; i < N; i++) { const b = base[i]; pa[i * 3] = b[0] + Math.sin(t * 0.3 + b[3]) * 0.5; pa[i * 3 + 1] = b[1] + Math.sin(t * 0.22 + b[3] * 2) * 0.6; } pg.attributes.position.needsUpdate = true; });
      atmHooks.push(A => { const k = (1 - A.night) * (1 - A.cloud * 0.65) * (1 - A.rain * 0.5); pm.opacity = 0.55 * k; pts.visible = k > 0.03; });
    }
  })();

  /* the sculpture pavilion (조각 전시관): a marble colonnade on the field beside the main path. The real 3D statues from the lobby stand here around a hand-built Pieta. */
  const NORTH = { x: 92, sz: -134, sr: 19 }, critters = [];   /* the way north: through the alpine village (x 92), up a valley between the foothills, to a snowfield right under the snowy peaks; critters: every animal that walks about */
  const SCULPT = { x: 102, z: 20.5, w: 84, d: 37 };   /* three rows now (it was two), so the pieces stand about twice as far apart; the lake and the windmill moved south to make room */
  function makePieta() {
    const g = new T.Group(), m = L(0xf2efe8), m2 = L(0xe4dfd4);
    const add = (geo, mat, x, y, z, rx, ry, rz) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); g.add(o); return o; };
    add(new T.DodecahedronGeometry(1.5, 0), m2, 0, 0.45, 0).scale.set(1.35, 0.6, 1.1);                  /* the rock she sits on */
    add(new T.ConeGeometry(1.0, 2.5, 16), m, 0, 2.05, -0.35);                                           /* Mary: a long robe, shoulders, head, veil */
    add(new T.SphereGeometry(0.42, 14, 10), m, 0, 3.15, -0.35);
    add(new T.SphereGeometry(0.3, 14, 10), m, 0, 3.6, -0.3);
    add(new T.ConeGeometry(0.42, 0.7, 12), m, 0, 3.8, -0.3);
    add(new T.SphereGeometry(1, 16, 10), m, 0, 1.3, 0.55).scale.set(1.6, 0.45, 1.0);                    /* the folds in her lap */
    add(cyl(0.3, 0.26, 1.7, 12), m, 0, 1.85, 0.75, 0, 0, Math.PI / 2 + 0.1);                            /* Christ across her lap: body, head, legs, arm */
    add(new T.SphereGeometry(0.27, 12, 10), m, -1.15, 1.7, 0.75);
    add(cyl(0.2, 0.14, 1.5, 10), m, 1.45, 1.2, 0.8, 0, 0, Math.PI / 2 - 0.5);
    add(cyl(0.09, 0.08, 1.0, 8), m, -0.3, 1.3, 1.1, 0.2, 0, 0);
    add(cyl(0.12, 0.1, 1.3, 8), m, -0.55, 2.5, 0.25, -0.5, 0, 0.7);                                      /* her arm holding him */
    return g;
  }
  (function () {
    glbGlow = true;
    const S = SCULPT, x0 = S.x - S.w / 2, x1 = S.x + S.w / 2, z0 = S.z - S.d / 2, z1 = S.z + S.d / 2;
    const marble = L(0xf4f0e8), stone = L(0xe2dccf), FONT_UI = '"Gamja Flower", "Noto Sans KR", sans-serif';
    const floorM = new T.MeshLambertMaterial({ color: 0xffffff });                                  /* a chequered floor in two warm marbles, so the hall is not all white */
    { const fc = document.createElement('canvas'); fc.width = fc.height = 256; const q = fc.getContext('2d');
      [[0, 0, '#efe5d2'], [128, 0, '#d8c9ad'], [0, 128, '#d8c9ad'], [128, 128, '#efe5d2']].forEach(a => { q.fillStyle = a[2]; q.fillRect(a[0], a[1], 128, 128); });
      q.strokeStyle = 'rgba(120,98,60,0.35)'; q.lineWidth = 3; q.strokeRect(1.5, 1.5, 253, 253); q.beginPath(); q.moveTo(128, 0); q.lineTo(128, 256); q.moveTo(0, 128); q.lineTo(256, 128); q.stroke();
      const ft = new T.CanvasTexture(fc); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(S.w / 8, S.d / 8); ft.anisotropy = 4; floorM.map = ft; }
    const floor = new T.Mesh(new T.PlaneGeometry(S.w, S.d), floorM); floor.rotation.x = -Math.PI / 2; floor.position.set(S.x, 0.05, S.z); floor.receiveShadow = true; scene.add(floor);
    put(scene, new T.Mesh(bx(S.w + 0.8, 0.12, S.d + 0.8), stone), S.x, -0.04, S.z);                  /* a thin step all around */
    /* columns: two rows with a wide gap in front, and three on each side */
    const cols = [], DH = 26;                                                                       /* a colossal hall: columns 33 m high */
    [-40, -28, -16, 16, 28, 40].forEach(d => cols.push([S.x + d, z1 - 1.0]));                          /* back row: six, behind everything */
    [-40, -30, -20, 20, 30, 40].forEach(d => cols.push([S.x + d, z0 + 1.0]));                    /* the front colonnade: a wide gap in the middle for the entrance */
    cols.push([x0 + 0.9, S.z - 8], [x1 - 0.9, S.z - 8]);                    /* clear of the doorway to the atelier */
    cols.forEach(q => {
      const plain = put(scene, new T.Mesh(cyl(0.8, 0.95, 7.0 + DH, 14), marble), q[0], 0.05 + (7.0 + DH) / 2, q[1]);          /* a plain stand-in until the fluted column model has loaded */
      const cp = glbProp('column.glb', q[0], 0.05, q[1], 7.0 + DH, 0, plain); cp.far = 5; cp.fade = true;                                  /* fluted shaft, rounded base, leafy capital with scrolls */
      colliders.push({ x: q[0], z: q[1], r: 0.95 });
    });
    /* the roof fades while it stands between the camera and me, so the camera can look down in */
    const roof = new T.Group(); scene.add(roof); const roofM = L(0xf4f0e8), roofS = L(0xe2dccf);            /* its own materials: fading must not touch the columns */
    put(roof, new T.Mesh(bx(S.w + 1.4, 0.6, S.d + 1.4), roofM), S.x, 7.3 + DH, S.z);
    put(roof, new T.Mesh(bx(S.w + 1.8, 0.35, S.d + 1.8), roofS), S.x, 7.0 + DH, S.z);
    [-9, 0, 9].forEach(dz => put(roof, new T.Mesh(bx(S.w, 0.6, 0.7), roofS), S.x, 6.85 + DH, S.z + dz));
    addOccluder(roof, x0 - 1.2, 6.5 + DH, z0 - 1.2, x1 + 1.2, 8 + DH, z1 + 1.2);
    /* the sign over the front, facing the path */
    const sc = document.createElement('canvas'); sc.width = 768; sc.height = 192; const g = sc.getContext('2d');
    const st = new T.CanvasTexture(sc); st.minFilter = T.LinearFilter; st.generateMipmaps = false;
    function drawSign() {
      g.fillStyle = '#f4efe4'; g.fillRect(0, 0, 768, 192); g.strokeStyle = '#8f8368'; g.lineWidth = 10; g.strokeRect(5, 5, 758, 182);
      g.fillStyle = '#3a342c'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '84px ' + FONT_UI; g.fillText('조각 전시관', 384, 72);
      g.font = '46px ' + FONT_UI; g.fillStyle = '#6d655b'; g.fillText('세계 조각 명작 15점', 384, 142); st.needsUpdate = true;
    }
    drawSign(); if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', '조각전시관돌아다니며구경해요').then(drawSign).catch(() => {});
    const sign = new T.Mesh(new T.PlaneGeometry(24, 6), new T.MeshBasicMaterial({ map: st })); sign.position.set(S.x, 7.0 + DH + 1.2, z0 - 0.9); sign.rotation.y = Math.PI; scene.add(sign);
    /* a plinth, a name card and a pool of light for each piece */
    function plate(text, x, y, z) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 128; const q = c.getContext('2d');
      const tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
      function draw() { q.fillStyle = '#f4efe4'; q.fillRect(0, 0, 512, 128); q.strokeStyle = '#8f8368'; q.lineWidth = 6; q.strokeRect(3, 3, 506, 122); q.fillStyle = '#3a342c'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '54px ' + FONT_UI; { const tw = q.measureText(text).width; if (tw > 470) q.font = Math.floor(54 * 470 / tw) + 'px ' + FONT_UI; } q.fillText(text, 256, 66); tex.needsUpdate = true; }
      draw(); if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', text).then(draw).catch(() => {});
      const m = new T.Mesh(new T.PlaneGeometry(2.0, 0.5), new T.MeshBasicMaterial({ map: tex })); m.position.set(x, y, z); m.rotation.y = Math.PI; scene.add(m);
    }
    function light(x, z, r) {
      const mat = new T.MeshBasicMaterial({ color: 0xfff1cf, transparent: true, opacity: 0.03, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
      const cone = new T.Mesh(new T.ConeGeometry(r, 5.8, 24, 1, true), mat); cone.position.set(x, 4.0, z); cone.userData.noShadow = true; scene.add(cone);
      const gl = new T.Mesh(new T.CircleGeometry(r * 0.9, 24), new T.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: 0.07, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
      gl.rotation.x = -Math.PI / 2; gl.position.set(x, 0.07, z); gl.userData.noShadow = true; scene.add(gl);
    }
    const granite = L(0x6f6962), stage = [], route = [];
    function stand(x, z, w, h, title, mk, info) {
      put(scene, new T.Mesh(bx(w, h, w), granite), x, h / 2, z);
      put(scene, new T.Mesh(bx(w + 0.4, 0.18, w + 0.4), marble), x, 0.14, z);
      plate(title, x, Math.min(h * 0.55, 1.0), z - w / 2 - 0.03);
      light(x, z, w + 0.6); colliders.push({ x: x, z: z, r: w / 2 + 0.35 });
      if (mk) mk(x, h, z);
      if (info) {
        const hh = info.hh || 6, hb = new T.Mesh(new T.BoxGeometry(w + 0.6, hh, w + 0.6), new T.MeshBasicMaterial({ visible: false })); hb.position.set(x, hh / 2, z); scene.add(hb);
        const sl = { id: 'sculpt:' + info.id, x: x, y: h + (info.hh || 6) * 0.45, z: z - w / 2 - 0.4, ry: Math.PI, D: 3, cat: Object.assign({ title: title.replace(/^[^ ]+ /, '').split(' · ')[0], blurb: '', w: 0, h: 0, year: '' }, info) };
        sl.sx = x; sl.sz = z; sl.base = h; sl.tall = info.hh || 6; sl.w = w; hb.userData.sculpt = sl; hitList.push(hb); extraSlots.push(sl); stage.push({ id: sl.id, x: x, z: z, base: h, tall: sl.tall, w: w }); route.push([x, z, w]);
      }
    }
    /* fifteen pieces in walking order around the hall, the great white horse in the middle (numbers on the name cards, a gold line on the floor) */
    const ZZ = S.z, XX = S.x;
    function giant(x, z, pw, ph, title, file, mh, rotY, info, far) {                      /* a big plinth, a stand-in bust scaled to size, the real model when near */
      stand(x, z, pw, ph, title, (px, h, pz) => { const b = put(scene, makeBust(1.7), px, h, pz); b.scale.setScalar(mh / 1.9); b.rotation.y = rotY; const gp = glbProp(file, px, h, pz, mh, rotY, b); gp.far = far || 1; }, Object.assign({ hh: ph + mh }, info));
    }
    /* the masterpiece hall: fifteen world-famous sculptures shown as big photographs on gilded marble boards (public-domain and CC0 photos), two rows facing each other along the red carpet, the Pieta in the middle */
    const SC = {}; (window.SCULPTURE_CATALOG || []).forEach(c => { SC[c.id.replace('sc_', '')] = c; });
    const gilt = L(0xd9b35a), board = [];
    function panel(x, z, face, W, H, key, num) {
      const c = SC[key]; if (!c) return;
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = face > 0 ? 0 : Math.PI; scene.add(g);
      put(g, new T.Mesh(bx(W + 1.3, 0.16, 2.3), marble), 0, 0.08, 0); put(g, new T.Mesh(bx(W + 0.9, 0.5, 1.9), granite), 0, 0.41, 0);
      put(g, new T.Mesh(bx(W, H, 0.55), marble), 0, 0.66 + H / 2, 0);
      put(g, new T.Mesh(bx(W, 0.3, 0.72), gilt), 0, 0.66 + H - 0.15, 0); put(g, new T.Mesh(bx(W, 0.3, 0.72), gilt), 0, 0.66 + 0.15, 0);
      [-1, 1].forEach(sg => put(g, new T.Mesh(bx(0.3, H, 0.72), gilt), sg * (W / 2 - 0.15), 0.66 + H / 2, 0));
      const pw = W - 0.9, ph = H - 0.9, cvs = document.createElement('canvas'); cvs.width = 512; cvs.height = Math.round(512 * ph / pw);
      const tex = new T.CanvasTexture(cvs); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false; tex.anisotropy = 4;
      const q = cvs.getContext('2d'); q.fillStyle = '#26221e'; q.fillRect(0, 0, cvs.width, cvs.height); q.fillStyle = '#d9cfb8'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '44px ' + FONT_UI; q.fillText(c.title, cvs.width / 2, cvs.height / 2); tex.needsUpdate = true;
      put(g, new T.Mesh(new T.PlaneGeometry(pw, ph), new T.MeshBasicMaterial({ map: tex })), 0, 0.66 + H / 2, 0.37);
      const pc = document.createElement('canvas'); pc.width = 768; pc.height = 192; const pq = pc.getContext('2d'), pt = new T.CanvasTexture(pc); pt.minFilter = T.LinearFilter; pt.generateMipmaps = false;
      const label = num + ' ' + c.title, sub = c.artist.replace(/ \(.*$/, '');
      function drawPlate() {
        pq.fillStyle = '#f4efe4'; pq.fillRect(0, 0, 768, 192); pq.strokeStyle = '#8f8368'; pq.lineWidth = 8; pq.strokeRect(4, 4, 760, 184); pq.fillStyle = '#3a342c'; pq.textAlign = 'center'; pq.textBaseline = 'middle';
        let fs = 70; pq.font = fs + 'px ' + FONT_UI; const tw = pq.measureText(label).width; if (tw > 700) { fs = Math.floor(fs * 700 / tw); pq.font = fs + 'px ' + FONT_UI; } pq.fillText(label, 384, 70);
        pq.font = '46px ' + FONT_UI; pq.fillStyle = '#6d655b'; let st = sub; if (pq.measureText(st).width > 700) st = st.slice(0, 16) + '…'; pq.fillText(st, 384, 143); pt.needsUpdate = true;
      }
      drawPlate(); if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', label + sub).then(drawPlate).catch(() => {});
      put(g, new T.Mesh(new T.PlaneGeometry(3.2, 0.8), new T.MeshBasicMaterial({ map: pt })), 0, 0.5, 0.97);
      { const bk = put(g, new T.Mesh(new T.PlaneGeometry(4.0, 1.0), new T.MeshBasicMaterial({ map: pt })), 0, 0.66 + H * 0.5, -0.29); bk.rotation.y = Math.PI; }          /* the back carries the name card too */
      light(x + 0, z + face * 2.6, W * 0.55);
      [-0.28, 0.28].forEach(k => colliders.push({ x: x + k * W, z: z, r: 1.5 }));
      const hh = H + 1.4, hb = new T.Mesh(new T.BoxGeometry(W + 0.8, hh, 2.8), new T.MeshBasicMaterial({ visible: false })); hb.position.set(x, hh / 2, z + face * 0.3); scene.add(hb);
      const sl = { id: 'sculpt:' + key, x: x, y: 0.66 + H * 0.55, z: z + face * 1.4, ry: face > 0 ? 0 : Math.PI, D: 3, cat: Object.assign({}, c) };
      sl.sx = x; sl.sz = z; sl.base = 0.66; sl.tall = H; sl.w = W; sl.panel = true; sl.face = face; hb.userData.sculpt = sl; hitList.push(hb); extraSlots.push(sl);
      stage.push({ id: sl.id, x: x, z: z, base: 0.66, tall: H, w: W, f: face }); route.push([x, z, W]);
      board.push({ x: x, z: z, c: c, cvs: cvs, tex: tex, done: false });
      g.traverse(m => { if (m.isMesh && m.material) m.material = m.material.clone(); });                      /* own materials, so only this board fades */
      addOccluder(g, x - W / 2 - 0.7, 0, z - 1.3, x + W / 2 + 0.7, H + 1.2, z + 1.3);                         /* a board between the camera and me turns see-through */
    }
    const PW = 5.6, PH = 8.0;
    const NUM = '\u2460\u2461\u2462\u2463\u2464\u2465\u2466\u2467\u2468\u2469\u246a\u246b\u246c\u246d';
    /* front row looks into the hall, the middle row (with the Pieta) looks back at the entrance, the back row looks at the middle one: 16.6 apart where it was 11 */
    [['discobolus', -33.2], ['hermes', -16.6], ['venus', 16.6], ['nike', 33.2]].forEach((p, i) => panel(XX + p[1], z0 + 5.5, 1, PW, PH, p[0], NUM[i]));
    [['laocoon', 33.2], ['apollo', 16.6], ['augustus', -16.6], ['dondavid', -33.2]].forEach((p, i) => panel(XX + p[1], ZZ, -1, PW, PH, p[0], NUM[4 + i]));
    [['david', -36.5], ['moses', -21.9], ['perseus', -7.3], ['daphne', 7.3], ['kiss', 21.9], ['thinker', 36.5]].forEach((p, i) => panel(XX + p[1], z1 - 4.5, -1, PW, PH, p[0], NUM[8 + i]));
    panel(XX, ZZ, -1, 8.6, 7.8, 'pieta', '\u246e');                                              /* the finale: the Pieta in the middle */
    anim.push(() => {                                                                          /* the photographs are fetched when somebody comes near the hall */
      if (Math.abs(pos.x - XX) > 90 || Math.abs(pos.z - ZZ) > 60) return;
      for (let i = 0; i < board.length; i++) {
        const b = board[i]; if (b.done) continue; b.done = true;
        catImage(b.c, im => {
          const q = b.cvs.getContext('2d'), k = Math.min(b.cvs.width / im.naturalWidth, b.cvs.height / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k;
          q.fillStyle = '#26221e'; q.fillRect(0, 0, b.cvs.width, b.cvs.height); q.drawImage(im, (b.cvs.width - dw) / 2, (b.cvs.height - dh) / 2, dw, dh); b.tex.needsUpdate = true;
        });
      }
    });
    glbGlow = false;
    /* a gold line on the floor links the stops in order: each waypoint sits just in front of its piece, towards the middle */
    { const goldM = B(0xe2b84a), wps = [[XX, z0 - 0.5]];
      route.slice(0, -1).forEach(r => { const dx = XX - r[0], dz = ZZ - r[1], d = Math.hypot(dx, dz) || 1, k = r[2] / 2 + 2.6; wps.push([r[0] + dx / d * k, r[1] + dz / d * k]); });
      wps.push([XX, ZZ - 6.2]);
      for (let i = 0; i + 1 < wps.length; i++) {
        const a = wps[i], b2 = wps[i + 1], len = Math.hypot(b2[0] - a[0], b2[1] - a[1]), seg = new T.Mesh(new T.PlaneGeometry(len, 0.4), goldM);
        seg.rotation.x = -Math.PI / 2; seg.rotation.z = Math.atan2(b2[1] - a[1], b2[0] - a[0]) * -1; seg.position.set((a[0] + b2[0]) / 2, 0.3, (a[1] + b2[1]) / 2); seg.userData.noShadow = true; scene.add(seg);
      }
    }
    /* a red carpet from the road to the horse, with gold edges and a ring round the plinth */
    { const gold2 = B(0xd9a93a), red = L(0x7d1824), len = (ZZ - 4.2) - (z0 - 3);
      const g1 = new T.Mesh(new T.PlaneGeometry(4.9, len), gold2), r1 = new T.Mesh(new T.PlaneGeometry(3.9, len), red);
      [g1, r1].forEach((m, i) => { m.rotation.x = -Math.PI / 2; m.position.set(XX, 0.14 + i * 0.05, (z0 - 3 + ZZ - 4.2) / 2); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2 - i; m.material.polygonOffsetUnits = -2 - i; m.userData.noShadow = true; scene.add(m); });
      const rg = new T.Mesh(new T.RingGeometry(5.4, 7.2, 48), gold2), rr = new T.Mesh(new T.RingGeometry(5.7, 6.9, 48), red);
      [rg, rr].forEach((m, i) => { m.rotation.x = -Math.PI / 2; m.position.set(XX, 0.14 + i * 0.05, ZZ); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2 - i; m.material.polygonOffsetUnits = -2 - i; m.userData.noShadow = true; scene.add(m); });
    }
    /* the temple front: an architrave, a cornice, a pediment with a gold sun on blue, and red banners between the columns */
    { const F = z0 + 1.0, W = S.w + 6, top = 7.0 + DH, goldL = new T.MeshLambertMaterial({ color: 0xd9a93a, emissive: 0x3a2a05 }), navy = new T.MeshBasicMaterial({ color: 0x2c3f6e, side: T.DoubleSide }), sunM = new T.MeshBasicMaterial({ color: 0xf0c64a, side: T.DoubleSide });
      put(scene, new T.Mesh(bx(W, 2.3, 3.8), marble), S.x, top + 1.2, F);
      put(scene, new T.Mesh(bx(W + 1.4, 0.8, 4.8), stone), S.x, top + 2.7, F);
      put(scene, new T.Mesh(bx(W + 1.6, 0.35, 5.0), goldL), S.x, top + 3.2, F);
      const rise = 11, sh = new T.Shape(); sh.moveTo(-W / 2 - 0.7, 0); sh.lineTo(W / 2 + 0.7, 0); sh.lineTo(0, rise); sh.closePath();
      const ped = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: false }), L(0xf4f0e8)); ped.position.set(S.x, top + 3.4, F - 1.6); scene.add(ped);
      const sh2 = new T.Shape(); sh2.moveTo(-W / 2 + 2.2, 0); sh2.lineTo(W / 2 - 2.2, 0); sh2.lineTo(0, rise - 3.2); sh2.closePath();
      const tym = new T.Mesh(new T.ShapeGeometry(sh2), navy); tym.position.set(S.x, top + 3.7, F - 1.65); scene.add(tym);
      const sun = new T.Mesh(new T.CircleGeometry(2.4, 32), sunM); sun.position.set(S.x, top + 3.7 + 4.4, F - 1.7); scene.add(sun);
      for (let k = 0; k < 14; k++) { const a = Math.PI * (k + 0.5) / 14, ray = new T.Mesh(new T.PlaneGeometry(0.35, 2.2), sunM); ray.position.set(S.x + Math.cos(a) * 4.0, top + 3.7 + 4.4 + Math.sin(a) * 4.0 - 0.0, F - 1.7); ray.rotation.z = a - Math.PI / 2; scene.add(ray); }
      [-1, 1].forEach(sg => { const L1 = Math.hypot(W / 2, rise), ang = Math.atan2(rise, W / 2), tr = new T.Mesh(bx(L1, 0.4, 0.6), goldL); tr.position.set(S.x + sg * W / 4, top + 3.4 + rise / 2, F - 1.75); tr.rotation.z = -sg * ang; scene.add(tr); });
      const bc = document.createElement('canvas'); bc.width = 128; bc.height = 512; const bq = bc.getContext('2d');
      bq.fillStyle = '#9b1c2a'; bq.fillRect(0, 0, 128, 512); bq.strokeStyle = '#e2b84a'; bq.lineWidth = 8; bq.strokeRect(8, 8, 112, 496); bq.fillStyle = '#e2b84a'; bq.beginPath(); bq.arc(64, 150, 34, 0, 6.3); bq.fill();
      for (let k = 0; k < 6; k++) { bq.fillRect(40 + k * 8 - 8, 300 + k * 0, 4, 110); } bq.beginPath(); bq.moveTo(8, 504); bq.lineTo(64, 450); bq.lineTo(120, 504); bq.closePath(); bq.fill();
      const bt = new T.CanvasTexture(bc), bm = new T.MeshLambertMaterial({ map: bt, side: T.DoubleSide, emissive: 0x2a0508 }), banners = [];
      [-31.5, -22.5, 22.5, 31.5].forEach(d => { const bn = new T.Mesh(new T.PlaneGeometry(3.2, 12.8), bm); bn.position.set(S.x + d, top - 11.5, F - 1.3); bn.rotation.y = Math.PI; bn.userData.noShadow = true; scene.add(bn); banners.push(bn); });
      anim.push(() => { const t = performance.now() / 1000; banners.forEach((bn, i) => { bn.rotation.z = Math.sin(t * 0.8 + i * 1.7) * 0.025; }); });
      /* two braziers beside the carpet, a flame that flickers */
      const flames = [];
      [-1, 1].forEach(sg => { const bxp = S.x + sg * 4.6, bzp = z0 - 0.4;
        put(scene, new T.Mesh(cyl(0.45, 0.65, 1.7, 14), granite), bxp, 0.9, bzp); put(scene, new T.Mesh(cyl(0.95, 0.5, 0.6, 16), goldL), bxp, 2.0, bzp);
        const fl = new T.Mesh(new T.ConeGeometry(0.6, 1.6, 10), new T.MeshBasicMaterial({ color: 0xffa23a, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, fog: false })); fl.position.set(bxp, 3.1, bzp); fl.userData.noShadow = true; scene.add(fl); flames.push(fl);
        colliders.push({ x: bxp, z: bzp, r: 0.9 }); });
      anim.push(() => { const t = performance.now() / 1000; flames.forEach((fl, i) => { const k = 1 + Math.sin(t * 9 + i * 2) * 0.12 + Math.sin(t * 23 + i) * 0.06; fl.scale.set(1, k, 1); fl.position.y = 3.0 + (k - 1) * 0.8; fl.material.opacity = 0.55 + 0.3 * ATM.night + Math.sin(t * 17 + i) * 0.08; }); });
    }
    /* tall cypress trees along the long sides, for a bit of green and shape */
    { const leaf = L(0x2f6f3d), bark = L(0x6b4a2f);
      [x1 + 3.2].forEach(cx => [z0 + 3, z0 + 9.5, z0 + 16, z0 + 22].forEach(cz => {
        put(scene, new T.Mesh(cyl(0.28, 0.36, 1.6, 8), bark), cx, 0.8, cz);
        put(scene, new T.Mesh(new T.ConeGeometry(1.9, 11, 10), leaf), cx, 6.2, cz); put(scene, new T.Mesh(new T.ConeGeometry(1.3, 5, 10), leaf), cx, 10.6, cz); colliders.push({ x: cx, z: cz, r: 1.2 });
      })); }
    /* a guided walk: the avatar walks to each piece in order, the camera circles it for a few seconds, then on to the next; moving by hand ends it */
    const tour = { on: false, i: -1, wait: 0, stops: [] };
    stage.forEach(st => { const dx = XX - st.x, dz = ZZ - st.z, d = Math.hypot(dx, dz) || 1, k = st.w / 2 + 2.6, nx = d > 0.5 ? dx / d : 0, nz = d > 0.5 ? dz / d : -1;
      tour.stops.push({ x: st.x + nx * k, z: st.z + nz * k, sl: extraSlots.find(q => q.id === st.id) }); });
    const tourBtn = document.getElementById('tourBtn');
    function tourNext() {
      tour.i++; tour.wait = 0;
      if (tour.i >= tour.stops.length) { tour.on = false; exitInspect(); toast('코스를 다 돌았어요 🎉', 4000); return; }
      const s0 = tour.stops[tour.i]; exitInspect(); goal = { x: s0.x, z: s0.z, tour: tour.i, stuck: 0 };
      toast((tour.i + 1) + ' / ' + tour.stops.length + ' · ' + ((s0.sl && s0.sl.cat && s0.sl.cat.title) || ''), 2500);
    }
    window.__sculptTour = {
      arrive: i => { if (!tour.on) return; const s0 = tour.stops[i]; if (s0 && s0.sl) { enterInspect(s0.sl); tour.wait = performance.now() + 6500; } else tourNext(); },
      active: () => tour.on
    };
    tourBtn.addEventListener('click', () => { if (window.__vt && window.__vt.busy()) { window.__vt.click(); return; } if (tour.on) { tour.on = false; goal = null; exitInspect(); return; } tour.on = true; tour.i = -1; tourNext(); });
    anim.push(() => {
      if (window.__vt && window.__vt.busy()) return;                       /* the painters' venues run their own walk on the same button */
      const here = areaShown === '조각 전시관';
      tourBtn.hidden = !(started && here && !pad.open && !watch.open && mySeat < 0) && !tour.on;
      tourBtn.textContent = tour.on ? '⏹ 코스 그만 보기' : '🚶 15점 코스 걷기';
      if (!tour.on) return;
      if (tour.wait) { if (!inspect) { tour.on = false; tour.wait = 0; } else if (performance.now() > tour.wait) tourNext(); }
      else if (!goal) { tour.on = false; exitInspect(); }
    });
    /* stone urns with flowers along the back colonnade, a little colour and softness between the great white pieces */
    { const flow = [0xe05a6d, 0xf2b84a, 0xb86ad8, 0xf08a5d];
      [-25, -7, 7, 25].forEach((d, i) => { const ux = S.x + d, uz = z1 - 2.0;
        put(scene, new T.Mesh(cyl(0.7, 0.45, 1.3, 14), granite), ux, 0.7, uz); put(scene, new T.Mesh(cyl(0.85, 0.7, 0.25, 14), marble), ux, 1.4, uz);
        put(scene, new T.Mesh(new T.SphereGeometry(0.85, 12, 8), L(0x3f8a4b)), ux, 1.95, uz).scale.y = 0.7;
        for (let k = 0; k < 7; k++) { const a1 = k * 0.9 + i, r1 = 0.2 + (k % 3) * 0.2; put(scene, new T.Mesh(new T.SphereGeometry(0.17, 8, 6), L(flow[(k + i) % 4])), ux + Math.cos(a1) * r1, 2.25 + (k % 2) * 0.1, uz + Math.sin(a1) * r1); }
        colliders.push({ x: ux, z: uz, r: 0.9 }); }); }
    /* ---- dressing the pavilion: ivy winding up every column, festoon lights between the columns, topiaries and two braziers at the entrance;
            at night each column is lit from its foot and each piece stands in a pool of warm light ---- */
    { const IV = [], BL = [], HP = [], HC = [], lf = [0x3f8f45, 0x5aa84f, 0x357a3c], fl = [0xff9db8, 0xffffff, 0xf6c22e], bc = [0xffd27a, 0xff9db8, 0x9fd8ff, 0xfff3c4], wireM = new T.LineBasicMaterial({ color: 0x4a4338 }), tc = new T.Color();
      const halo = (x, y, z, hex, k) => { HP.push(x, y, z); tc.setHex(hex).multiplyScalar(k || 1); HC.push(tc.r, tc.g, tc.b); };
      cols.forEach((q, ci) => {
        for (let k = 0; k < 40; k++) { const u = k / 40, a = ci * 1.3 + u * 15, r = 1.0 - u * 0.12, isF = k % 7 === 3; IV.push({ x: q[0] + Math.cos(a) * r, y: 0.5 + u * 12.5, z: q[1] + Math.sin(a) * r, s: isF ? 0.2 : 0.3 + (k % 3) * 0.07, c: isF ? fl[(k + ci) % 3] : lf[(k + ci) % 3] }); }
        halo(q[0], 2.2, q[1], 0xffc878, 0.75);
      });
      [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [9, 10], [10, 11]].forEach((pr, i) => {
        const A = cols[pr[0]], Bq = cols[pr[1]], pts = [], n = 16;
        for (let k = 0; k <= n; k++) { const u = k / n, x = A[0] + (Bq[0] - A[0]) * u, y = 8.6 - 1.7 * 4 * u * (1 - u), z = A[1] + (Bq[1] - A[1]) * u; pts.push(new T.Vector3(x, y, z)); if (k > 0 && k < n) { BL.push({ x: x, y: y - 0.18, z: z, c: bc[(k + i) % 4] }); if (k % 2) halo(x, y - 0.18, z, bc[(k + i) % 4], 0.5); } }
        scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), wireM));
      });
      stage.forEach(s2 => halo(s2.x, (s2.base || 0) + Math.min(6, (s2.tall || 6) * 0.5) + 1, s2.z, 0xffe2b0, 0.6));
      const fire = [];
      [-1, 1].forEach(sd => {
        const tx = S.x + sd * 12, tz = z0 - 2.4, bxx = S.x + sd * 7.2;
        put(scene, new T.Mesh(cyl(0.9, 0.65, 1.2, 12), granite), tx, 0.6, tz); [[1.15, 2.0], [0.9, 3.5], [0.62, 4.7]].forEach(b => put(scene, new T.Mesh(new T.SphereGeometry(b[0], 10, 8), L(0x3f8a4b)), tx, b[1], tz)); colliders.push({ x: tx, z: tz, r: 1.1 });
        put(scene, new T.Mesh(cyl(0.22, 0.4, 2.2, 8), granite), bxx, 1.1, tz); put(scene, new T.Mesh(cyl(0.9, 0.35, 0.5, 12), L(0x4a4338)), bxx, 2.45, tz);
        const f = put(scene, new T.Mesh(new T.ConeGeometry(0.55, 1.5, 7), new T.MeshBasicMaterial({ color: 0xffa23a, fog: false })), bxx, 3.4, tz), f2 = put(scene, new T.Mesh(new T.ConeGeometry(0.3, 0.9, 6), new T.MeshBasicMaterial({ color: 0xffe08a, fog: false })), bxx, 3.2, tz);
        f.userData.noShadow = f2.userData.noShadow = true; fire.push([f, f2, sd]); halo(bxx, 3.5, tz, 0xff9a3a, 1.3); colliders.push({ x: bxx, z: tz, r: 0.8 });
      });
      const ivy = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0xffffff }), IV.length), o = new T.Object3D();
      IV.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.rotation.set(i, i * 2, 0); o.scale.setScalar(b.s); o.updateMatrix(); ivy.setMatrixAt(i, o.matrix); ivy.setColorAt(i, tc.setHex(b.c)); }); ivy.frustumCulled = false; ivy.userData.noLos = true; scene.add(ivy);
      const bulbM = new T.MeshBasicMaterial({ color: 0xffffff }), bulb = new T.InstancedMesh(new T.SphereGeometry(0.16, 6, 5), bulbM, BL.length); o.rotation.set(0, 0, 0); o.scale.setScalar(1);
      BL.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.updateMatrix(); bulb.setMatrixAt(i, o.matrix); bulb.setColorAt(i, tc.setHex(b.c)); }); bulb.frustumCulled = false; bulb.userData.noLos = true; scene.add(bulb);
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c2 = cv.getContext('2d'), gr = c2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 64, 64);
      const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(HP, 3)); hg.setAttribute('color', new T.Float32BufferAttribute(HC, 3));
      const hl = new T.Points(hg, new T.PointsMaterial({ map: new T.CanvasTexture(cv), size: 7.5, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); hl.frustumCulled = false; hl.userData.noLos = true; scene.add(hl);
      atmHooks.push(A => { bulbM.color.setScalar(0.62 + 0.38 * A.night); hl.material.opacity = 0.85 * A.night; hl.visible = A.night > 0.03; });
      anim.push((dt, t) => { if (Math.hypot(pos.x - S.x, pos.z - S.z) > 110) return; fire.forEach(q => { const k = 1 + 0.18 * Math.sin(t * 9 + q[2]) + 0.1 * Math.sin(t * 15.3 + q[2] * 2); q[0].scale.set(1, k, 1); q[1].scale.set(1, 2 - k, 1); }); });
      window.__sculpt = { ivy: IV.length, bulbs: BL.length, halos: HP.length / 3 };
    }
    /* lights: three spotlights follow the pieces nearest to me, each aimed and sized for its piece; a piece I am inspecting always gets one */
    const spots = [0, 1, 2].map(() => { const sp = new T.SpotLight(0xffe6c4, 0, 60, 0.5, 0.75, 1.2); sp.position.set(S.x, 30, S.z); scene.add(sp); scene.add(sp.target); return sp; });
    anim.push(() => {
      const focus = window.__inspectId || '', order = stage.map(s => ({ s: s, d: s.id === focus ? -1 : Math.hypot(pos.x - s.x, pos.z - s.z) })).sort((a, b) => a.d - b.d);
      spots.forEach((sp, i) => {
        const o = order[i], on = !!o && o.d < 40; let tI = 0;
        if (on) {
          const s = o.s, th = s.tall, back = th * 0.6 + 5, up = th * 1.05 + 8, dist = Math.hypot(back, up), rad = Math.max(s.w * 0.7, th * 0.42) + 1.2;
          sp.position.lerp(_v.set(s.x, s.base + up, s.z + (s.f || -1) * back), 0.12); sp.target.position.lerp(_v2.set(s.x, s.base + th * 0.45, s.z), 0.12);
          sp.angle += (Math.min(0.8, Math.max(0.2, Math.atan(rad / dist))) - sp.angle) * 0.12; sp.distance = dist * 2.4;
          tI = (0.22 + ATM.night * 0.75) * (0.7 + 0.3 * Math.min(1, th / 10));
        }
        sp.intensity += (tI - sp.intensity) * 0.1;
      });
      glowMats.forEach(m => { m.emissiveIntensity = 0.1 + ATM.night * 0.2; });
    });
  })();
  /* ---- paint bucket: a fill is stored as one tiny stroke {k:'f', c, p:[x,y]} and replayed in order on whatever canvas is drawn.
     It floods the colour under the seed, treats nearly-closed gaps (radius gap px) as walls, then grows back to the lines. ---- */
  function dilate(src, W, H, r) {
    const tmp = new Uint8Array(src.length), out = new Uint8Array(src.length);
    for (let y = 0; y < H; y++) {
      const o = y * W; let c = 0;
      for (let x = 0; x <= r && x < W; x++) c += src[o + x];
      for (let x = 0; x < W; x++) { tmp[o + x] = c > 0 ? 1 : 0; const add = x + r + 1, rem = x - r; if (add < W) c += src[o + add]; if (rem >= 0) c -= src[o + rem]; }
    }
    for (let x = 0; x < W; x++) {
      let c = 0;
      for (let y = 0; y <= r && y < H; y++) c += tmp[y * W + x];
      for (let y = 0; y < H; y++) { out[y * W + x] = c > 0 ? 1 : 0; const add = y + r + 1, rem = y - r; if (add < H) c += tmp[add * W + x]; if (rem >= 0) c -= tmp[rem * W + x]; }
    }
    return out;
  }
  function spanFill(allowed, W, H, px, py) {
    const reg = new Uint8Array(W * H), stack = [px, py];
    while (stack.length) {
      const y = stack.pop(), x = stack.pop(), row = y * W;
      if (reg[row + x] || !allowed[row + x]) continue;
      let xl = x, xr = x;
      while (xl > 0 && allowed[row + xl - 1] && !reg[row + xl - 1]) xl--;
      while (xr < W - 1 && allowed[row + xr + 1] && !reg[row + xr + 1]) xr++;
      for (let k = xl; k <= xr; k++) reg[row + k] = 1;
      for (let dy = -1; dy <= 1; dy += 2) {
        const yy = y + dy; if (yy < 0 || yy >= H) continue;
        let inSpan = false;
        for (let k = xl; k <= xr; k++) {
          const j = yy * W + k, ok = allowed[j] && !reg[j];
          if (ok && !inSpan) { stack.push(k, yy); inSpan = true; } else if (!ok) inSpan = false;
        }
      }
    }
    return reg;
  }
  function floodFillRaster(ctx, box, sx, sy, hex) {
    const x0 = Math.max(0, Math.round(box.x)), y0 = Math.max(0, Math.round(box.y));
    const W = Math.min(ctx.canvas.width - x0, Math.round(box.w)), H = Math.min(ctx.canvas.height - y0, Math.round(box.h));
    if (W < 8 || H < 8 || W * H > 2400000 || !/^#[0-9a-fA-F]{6}$/.test(hex || '')) return false;
    const px = Math.floor(sx) - x0, py = Math.floor(sy) - y0;
    if (px < 0 || py < 0 || px >= W || py >= H) return false;
    const img = ctx.getImageData(x0, y0, W, H), d = img.data, n = W * H;
    const fr = parseInt(hex.slice(1, 3), 16), fg = parseInt(hex.slice(3, 5), 16), fb = parseInt(hex.slice(5, 7), 16);
    const si = (py * W + px) * 4, tr = d[si], tg = d[si + 1], tb = d[si + 2];
    if (Math.abs(tr - fr) + Math.abs(tg - fg) + Math.abs(tb - fb) < 12) return false;
    const TOL = 90, match = new Uint8Array(n), wall = new Uint8Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) { const m = Math.abs(d[j] - tr) + Math.abs(d[j + 1] - tg) + Math.abs(d[j + 2] - tb) <= TOL; match[i] = m ? 1 : 0; wall[i] = m ? 0 : 1; }
    const r = Math.max(1, Math.min(3, Math.round(W / 320)));
    let reg = null;
    const blocked = dilate(wall, W, H, r), allowed = new Uint8Array(n);
    for (let i = 0; i < n; i++) allowed[i] = match[i] && !blocked[i] ? 1 : 0;
    if (allowed[py * W + px]) { reg = spanFill(allowed, W, H, px, py); const grown = dilate(reg, W, H, r); for (let i = 0; i < n; i++) reg[i] = grown[i] && match[i] ? 1 : 0; }
    else reg = spanFill(match, W, H, px, py);               /* clicked right next to a line: no gap closing */
    let cnt = 0;
    for (let i = 0, j = 0; i < n; i++, j += 4) if (reg[i]) { d[j] = fr; d[j + 1] = fg; d[j + 2] = fb; d[j + 3] = 255; cnt++; }
    if (cnt < 4) return false;
    ctx.putImageData(img, x0, y0);
    return true;
  }
  const imgCache = new Map();                                 /* event pictures: a photo travels as one stroke { k: 'img', d: dataURL } */
  function imgFor(d) {
    let e = imgCache.get(d); if (e) { imgCache.delete(d); imgCache.set(d, e); return e.pr; }
    const im = new Image(); e = { im: im, pr: new Promise(res => { im.onload = () => res(im); im.onerror = () => res(null); }) }; im.src = d;
    imgCache.set(d, e); while (imgCache.size > 14) imgCache.delete(imgCache.keys().next().value); return e.pr;
  }
  const preImg = st => { const l = (st || []).filter(q => q && q.k === 'img'); return l.length ? Promise.all(l.map(q => imgFor(q.d))).then(() => st) : Promise.resolve(st); };
  function paintStroke(ctx, s, sc, off) {
    if (s.k === 'img') { const e = imgCache.get(s.d); if (e && e.im.complete && e.im.naturalWidth && off) ctx.drawImage(e.im, 0, 0, off.w, off.h); return true; }
    const p = s.p; if (!p || p.length < 2) return false;
    if (s.k === 'f') { const b = off || { x: 0, y: 0, w: ctx.canvas.width, h: ctx.canvas.height }; return floodFillRaster(ctx, b, b.x + p[0] * sc, b.y + p[1] * sc, s.c); }
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const col = s.k === 'e' ? PAPER : s.c;
    ctx.strokeStyle = col; ctx.fillStyle = col;
    const w = Math.max(0.5, s.w * (s.k === 'p' ? 1 : 2) * sc);
    ctx.lineWidth = w; ctx.globalAlpha = s.k === 'b' ? 0.55 : 1;
    const pq = s.k === 'p' && Array.isArray(s.q) && s.q.length * 2 === p.length ? s.q : null;      /* a pen with pressure: the line gets thicker where it was pressed harder */
    const pw = i => Math.max(0.5, w * (0.25 + 1.6 * pq[i] / 100));
    if (p.length < 4) { ctx.beginPath(); ctx.arc(p[0] * sc, p[1] * sc, (pq ? pw(0) : w) / 2, 0, 6.2832); ctx.fill(); }
    else if (pq) {
      const n = p.length / 2; let px = p[0] * sc, py = p[1] * sc;
      for (let i = 1; i < n; i++) {
        const x1 = p[i * 2] * sc, y1 = p[i * 2 + 1] * sc, mx = i < n - 1 ? (x1 + p[i * 2 + 2] * sc) / 2 : x1, my = i < n - 1 ? (y1 + p[i * 2 + 3] * sc) / 2 : y1;
        ctx.lineWidth = (pw(i - 1) + pw(i)) / 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(x1, y1, mx, my); ctx.stroke(); px = mx; py = my;
      }
    }
    else {
      ctx.beginPath(); ctx.moveTo(p[0] * sc, p[1] * sc);
      for (let i = 2; i < p.length - 2; i += 2) {
        ctx.quadraticCurveTo(p[i] * sc, p[i + 1] * sc, (p[i] + p[i + 2]) / 2 * sc, (p[i + 1] + p[i + 3]) / 2 * sc);
      }
      ctx.lineTo(p[p.length - 2] * sc, p[p.length - 1] * sc); ctx.stroke();
    }
    ctx.restore();
  }
  const fillMemo = new WeakMap();    /* work -> { 'WxH': { sig, canvas } }: everything up to the last fill, so live viewers do not redo the fills on every new stroke */
  function paintWork(canvas, work, bg) {
    const ctx = canvas.getContext('2d'), cw = canvas.width, ch = canvas.height;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
    const sc = Math.min(cw / work.w, ch / work.h), ow = work.w * sc, oh = work.h * sc, ox = (cw - ow) / 2, oy = (ch - oh) / 2;
    ctx.save(); ctx.translate(ox, oy);
    ctx.beginPath(); ctx.rect(0, 0, ow, oh); ctx.clip();
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, ow, oh);
    const st = work.strokes, off = { x: ox, y: oy, w: ow, h: oh };
    let lastF = -1; for (let i = st.length - 1; i >= 0; i--) if (st[i] && st[i].k === 'f') { lastF = i; break; }
    let from = 0;
    if (lastF >= 0) {
      let pts = 0; for (let i = 0; i <= lastF; i++) pts += st[i] && st[i].p ? st[i].p.length : 0;
      const f = st[lastF], sig = lastF + '|' + f.c + '|' + f.p[0] + ',' + f.p[1] + '|' + pts, key = cw + 'x' + ch;
      let m = fillMemo.get(work); if (!m) { m = {}; fillMemo.set(work, m); }
      if (m[key] && m[key].sig === sig) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(m[key].canvas, 0, 0); ctx.restore(); }
      else {
        for (let i = 0; i <= lastF; i++) if (st[i]) paintStroke(ctx, st[i], sc, off);
        const c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch; c2.getContext('2d').drawImage(canvas, 0, 0); m[key] = { sig: sig, canvas: c2 };
      }
      from = lastF + 1;
    }
    for (let i = from; i < st.length; i++) if (st[i]) paintStroke(ctx, st[i], sc, off);
    ctx.restore();
  }
  easels.forEach(e => { paintWork(e.cvs, { w: 4, h: 3, strokes: [] }, '#d8d0c0'); e.tex.needsUpdate = true; });

  /* ---------- picture frames: gallery and studio walls, three sizes, each shaped like the artwork ---------- */
  const FONT = '"Gamja Flower", "Noto Sans KR", sans-serif';
  const slots = [];
  let galCol = null, exhibits = [];
  const FD = { s: 2.6, m: 4.0, l: 6.6 };                 /* longest side of the picture area per frame size */
  const FRAME_T = 0.2;
  const ROOMS = ['gallery', 'annex', 'westa', 'westb', 'garden', 'orchard', 'cave', 'sea', 'palace', 'goghv', 'monetv', 'renoirv', 'degasv', 'seuratv', 'hokuv', 'studio'];
  function roomOf(r) { return ROOMS.indexOf(r) >= 0 ? r : 'gallery'; }
  const EMPTYS = [];                                       /* eight gentle pictures for frames nobody has hung anything in yet, so an empty wall is still a pretty one */
  let emptyTex = null, emptyLabelTex = null, farTex = null, farLabelTex = null, evTex = null, evLabelTex = null;
  function emptyTexs() {                                  /* one shared 'empty frame' picture and label for all the blank frames */
    if (!emptyTex) {
      const c = document.createElement('canvas'); c.width = c.height = 256; emptyTex = new T.CanvasTexture(c); emptyTex.minFilter = T.LinearFilter; emptyTex.generateMipmaps = false;
      const l = document.createElement('canvas'); l.width = 512; l.height = 128; emptyLabelTex = new T.CanvasTexture(l); emptyLabelTex.minFilter = T.LinearFilter; emptyLabelTex.generateMipmaps = false;
      const f = document.createElement('canvas'); f.width = f.height = 64; farTex = new T.CanvasTexture(f); farTex.minFilter = T.LinearFilter; farTex.generateMipmaps = false;
      const fl = document.createElement('canvas'); fl.width = 64; fl.height = 16; farLabelTex = new T.CanvasTexture(fl); farLabelTex.minFilter = T.LinearFilter; farLabelTex.generateMipmaps = false;
      const e2 = document.createElement('canvas'); e2.width = e2.height = 256; evTex = new T.CanvasTexture(e2); evTex.minFilter = T.LinearFilter; evTex.generateMipmaps = false;
      const l2 = document.createElement('canvas'); l2.width = 512; l2.height = 128; evLabelTex = new T.CanvasTexture(l2); evLabelTex.minFilter = T.LinearFilter; evLabelTex.generateMipmaps = false;
      for (let i = 0; i < 8; i++) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const t = new T.CanvasTexture(cv); t.minFilter = T.LinearFilter; t.generateMipmaps = false; EMPTYS.push(t); }
      paintEmpty();
    }
  }
  function paintEmptyArt() {
    const grad = (x, a, b) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 256, 256); };
    const hill = (x, col, y0, amp, ph) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 256); for (let i = 0; i <= 256; i += 8) x.lineTo(i, y0 + Math.sin(i * 0.025 + ph) * amp); x.lineTo(256, 256); x.fill(); };
    const dot = (x, cx, cy, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
    const ART = [
      x => { grad(x, '#cfe8f7', '#fdf3dc'); dot(x, 196, 62, 26, '#ffe08a'); [[60, 70, 22], [84, 62, 28], [112, 72, 20]].forEach(q => dot(x, q[0], q[1], q[2], '#ffffff')); hill(x, '#b9dba0', 178, 16, 0.5); hill(x, '#8fc77c', 204, 12, 2.2); },
      x => { grad(x, '#2b3a6b', '#6a5a9a'); dot(x, 190, 66, 24, '#fff3c4'); dot(x, 200, 58, 22, '#3a4780'); for (let i = 0; i < 26; i++) dot(x, (i * 97) % 256, (i * 53) % 170, 1.5 + (i % 3), '#fff8d8'); hill(x, '#243056', 200, 14, 1); },
      x => { grad(x, '#e6f4d4', '#cfe8b4'); hill(x, '#a6d48a', 150, 18, 0); hill(x, '#84c16e', 190, 14, 2); for (let i = 0; i < 16; i++) { const fx = 14 + (i * 61) % 232, fy = 176 + (i * 37) % 66; dot(x, fx, fy, 7, ['#ff9db8', '#ffe08a', '#ffffff', '#c9a8f0'][i % 4]); dot(x, fx, fy, 2.6, '#f6b23a'); } },
      x => { grad(x, '#d4eef7', '#f7f1dc'); for (let r = 0; r < 4; r++) { x.strokeStyle = ['#8fd0e0', '#6dbfd6', '#55aecb', '#3f9bbb'][r]; x.lineWidth = 10; x.beginPath(); for (let i = -10; i <= 266; i += 6) x.lineTo(i, 160 + r * 24 + Math.sin(i * 0.06 + r * 1.4) * 7); x.stroke(); } x.fillStyle = '#fffdf7'; x.beginPath(); x.moveTo(128, 60); x.lineTo(128, 140); x.lineTo(176, 140); x.fill(); x.fillStyle = '#ff9d7a'; x.beginPath(); x.moveTo(122, 76); x.lineTo(122, 140); x.lineTo(88, 140); x.fill(); x.fillStyle = '#8a5a34'; x.fillRect(84, 142, 96, 12); },
      x => { x.fillStyle = '#fbf3e2'; x.fillRect(0, 0, 256, 256); [[70, 80, 44, '#ffb3a0'], [170, 70, 34, '#a8d8f0'], [120, 160, 52, '#ffe08a'], [200, 180, 30, '#c9a8f0'], [50, 196, 26, '#b9e3b0']].forEach(q => { x.globalAlpha = 0.8; dot(x, q[0], q[1], q[2], q[3]); }); x.globalAlpha = 1; x.strokeStyle = '#6b5e4e'; x.lineWidth = 3; x.beginPath(); x.moveTo(20, 230); x.lineTo(236, 40); x.stroke(); x.beginPath(); x.arc(150, 120, 60, 0.4, 2.6); x.stroke(); },
      x => { grad(x, '#ffd6a8', '#ffeed6'); dot(x, 128, 150, 40, '#ff9d6a'); x.fillStyle = '#b79ad6'; x.beginPath(); x.moveTo(0, 256); x.lineTo(0, 190); x.lineTo(70, 110); x.lineTo(130, 190); x.lineTo(190, 126); x.lineTo(256, 200); x.lineTo(256, 256); x.fill(); x.fillStyle = '#8f78b8'; x.beginPath(); x.moveTo(0, 256); x.lineTo(0, 226); x.lineTo(90, 176); x.lineTo(170, 226); x.lineTo(256, 190); x.lineTo(256, 256); x.fill(); },
      x => { x.fillStyle = '#fdeef2'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 30; i++) dot(x, 20 + (i % 6) * 44 + ((i / 6 | 0) % 2) * 22, 22 + (i / 6 | 0) * 48, 9, ['#ffc8d6', '#c8e6ff', '#fff0b0', '#d6f0c8'][i % 4]); },
      x => { grad(x, '#dff1fb', '#fdf6e4'); ['#ff8f8f', '#ffc078', '#ffe680', '#a8e0a0', '#90c8f0', '#c0a8f0'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 12; x.beginPath(); x.arc(128, 214, 150 - i * 12, Math.PI, Math.PI * 2); x.stroke(); }); [[40, 214, 26], [68, 206, 30], [188, 206, 30], [216, 214, 26]].forEach(q => dot(x, q[0], q[1], q[2], '#ffffff')); }
    ];
    EMPTYS.forEach((t, i) => { const x = t.image.getContext('2d'); x.globalAlpha = 1; ART[i](x); x.fillStyle = 'rgba(255,253,247,0.34)'; x.fillRect(0, 0, 256, 256);           /* washed out, so it reads as a waiting frame and not as somebody's work */
      x.fillStyle = 'rgba(255,253,247,0.9)'; x.beginPath(); x.arc(128, 122, 34, 0, 7); x.fill(); x.strokeStyle = '#b8ad98'; x.lineWidth = 3; x.setLineDash([7, 6]); x.beginPath(); x.arc(128, 122, 34, 0, 7); x.stroke(); x.setLineDash([]);
      x.strokeStyle = '#a89c86'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(128, 106); x.lineTo(128, 138); x.moveTo(112, 122); x.lineTo(144, 122); x.stroke();
      x.fillStyle = '#8f8473'; x.font = '26px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('빈 액자', 128, 184); t.needsUpdate = true; });
  }
  function paintEmpty() {
    if (EMPTYS.length) paintEmptyArt();
    const c = emptyTex.image, x = c.getContext('2d'); x.fillStyle = '#efe9dc'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c7bfae'; x.font = '40px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('빈 액자', 128, 128); emptyTex.needsUpdate = true;
    const l = emptyLabelTex.image.getContext('2d'); l.clearRect(0, 0, 512, 128); l.fillStyle = '#fffdf7'; l.fillRect(2, 2, 508, 124); l.strokeStyle = '#25211d'; l.lineWidth = 4; l.strokeRect(2, 2, 508, 124);
    l.textAlign = 'center'; l.textBaseline = 'middle'; l.fillStyle = '#b3ab9b'; l.font = '34px ' + FONT; l.fillText('눌러서 걸기', 256, 64); emptyLabelTex.needsUpdate = true;
    if (evTex) {
      const e = evTex.image.getContext('2d'); e.fillStyle = '#fff3cf'; e.fillRect(0, 0, 256, 256); e.strokeStyle = '#d9a92b'; e.lineWidth = 8; e.setLineDash([22, 14]); e.strokeRect(14, 14, 228, 228); e.setLineDash([]);
      e.fillStyle = '#b8871c'; e.textAlign = 'center'; e.textBaseline = 'middle'; e.font = '46px ' + FONT; e.fillText('🎁 EVENT', 128, 96); e.font = '34px ' + FONT; e.fillText('내 그림을', 128, 150); e.fillText('걸어보세요', 128, 192); evTex.needsUpdate = true;
      const l = evLabelTex.image.getContext('2d'); l.clearRect(0, 0, 512, 128); l.fillStyle = '#fff3cf'; l.fillRect(2, 2, 508, 124); l.strokeStyle = '#b8871c'; l.lineWidth = 4; l.strokeRect(2, 2, 508, 124);
      l.textAlign = 'center'; l.textBaseline = 'middle'; l.fillStyle = '#8a5a00'; l.font = '36px ' + FONT; l.fillText('눌러서 사진 올리기', 256, 64); evLabelTex.needsUpdate = true;
    }
    const f = farTex.image.getContext('2d'); f.fillStyle = '#f1ebdd'; f.fillRect(0, 0, 64, 64); f.fillStyle = '#ddd3bf'; f.fillRect(10, 18, 44, 4); f.fillRect(10, 30, 30, 4); f.fillRect(10, 42, 38, 4); farTex.needsUpdate = true;
    const fl = farLabelTex.image.getContext('2d'); fl.fillStyle = '#fffdf7'; fl.fillRect(0, 0, 64, 16); fl.fillStyle = '#25211d'; fl.fillRect(0, 0, 64, 1); fl.fillRect(0, 15, 64, 1); farLabelTex.needsUpdate = true;
  }
  function applyAspect(sl, ex) {                          /* a landscape work gets a wide frame, a portrait work a tall one */
    const a = ex ? clamp(ex.w / ex.h, 0.45, 3.2) : 1, sx = a >= 1 ? 1 : a, sy = a >= 1 ? 1 / a : 1;
    sl.inner.scale.set(sx, sy, 1);
    if (sl.cv) { const cw = Math.max(96, Math.round(sl.cs * sx)), ch = Math.max(96, Math.round(sl.cs * sy)); if (sl.cv.width !== cw || sl.cv.height !== ch) { sl.cv.width = cw; sl.cv.height = ch; } }
    sl.label.position.y = -(sl.D * sy / 2 + FRAME_T + sl.labelH / 2 + 0.15);
  }
  function releaseSlot(sl, hasWork) {                     /* give back the private canvases: a blank frame, or a work that is far away, uses shared pictures */
    emptyTexs();
    if (sl.cv) { sl.tex.dispose(); sl.ltex.dispose(); sl.cv = sl.tex = sl.lc = sl.ltex = null; }
    sl.plane.material.map = hasWork ? farTex : (sl.ev ? evTex : (sl.plane.userData.et || emptyTex)); sl.label.material.map = hasWork ? farLabelTex : (sl.ev ? evLabelTex : emptyLabelTex);
  }
  function drawSlot(sl, ex) {
    emptyTexs();
    if (!ex) { releaseSlot(sl, false); return; }
    if (!sl.cv) {
      sl.cv = document.createElement('canvas'); sl.cv.width = sl.cv.height = sl.cs;
      sl.tex = new T.CanvasTexture(sl.cv); sl.tex.minFilter = T.LinearFilter; sl.tex.generateMipmaps = false;
      sl.lc = document.createElement('canvas'); sl.lc.width = 512; sl.lc.height = 128;
      sl.ltex = new T.CanvasTexture(sl.lc); sl.ltex.minFilter = T.LinearFilter; sl.ltex.generateMipmaps = false;
      sl.plane.material.map = sl.tex; sl.label.material.map = sl.ltex; applyAspect(sl, ex);
    }
    const c = sl.cv, x = c.getContext('2d');
    try { paintWork(c, ex, '#f6f1e6'); } catch (e) { x.fillStyle = '#efe9dc'; x.fillRect(0, 0, c.width, c.height); }
    sl.tex.needsUpdate = true;
    const l = sl.lc.getContext('2d'); l.clearRect(0, 0, 512, 128);
    l.fillStyle = '#fffdf7'; l.fillRect(2, 2, 508, 124); l.strokeStyle = '#25211d'; l.lineWidth = 4; l.strokeRect(2, 2, 508, 124);
    l.textAlign = 'center'; l.textBaseline = 'middle';
    l.fillStyle = '#25211d'; l.font = '46px ' + FONT; l.fillText(String(ex.title || '제목 없음').slice(0, 14), 256, 48);
    l.fillStyle = '#6d655b'; l.font = '32px ' + FONT; l.fillText(String(ex.artist || '화가').slice(0, 10), 256, 94);
    sl.ltex.needsUpdate = true;
  }
  function addSlot(room, size, x, y, z, ry, Dopt) {
    emptyTexs();
    const D = Dopt || FD[size], g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
    const inner = new T.Group(); g.add(inner);
    put(inner, new T.Mesh(bx(D + FRAME_T * 2, D + FRAME_T * 2, 0.16), L(0x3a2a1c)), 0, 0, 0);
    const cs = size === 's' ? 288 : size === 'm' ? 416 : 512;
    const plane = put(inner, new T.Mesh(new T.PlaneGeometry(D, D), new T.MeshBasicMaterial({ map: emptyTex })), 0, 0, 0.09); plane.userData.et = EMPTYS[(slots.length * 5 + 3) % 8] || null; if (plane.userData.et) plane.material.map = plane.userData.et;
    const lw = size === 's' ? 2.4 : size === 'l' ? 4.6 : 3.4, lh = lw / 4;
    const label = put(g, new T.Mesh(new T.PlaneGeometry(lw, lh), new T.MeshBasicMaterial({ map: emptyLabelTex })), 0, 0, 0.05);
    const sl = { id: room + ':' + x.toFixed(1) + ',' + y.toFixed(1) + ',' + z.toFixed(1), room: room, size: size, D: D, x: x, y: y, z: z, ry: ry, g: g, inner: inner, plane: plane, label: label, labelH: lh, cv: null, tex: null, lc: null, ltex: null, key: '', ex: null, cs: cs };
    plane.userData.slot = sl; hitList.push(plane);
    slots.push(sl); applyAspect(sl, null);
    return g;
  }
  (function () {
    /* three rows on the tall walls: small pictures at eye level, the main row above them, big ones near the top.
       Nothing hangs beside the doors, so the entrances stay clean. */
    const doorFree = (z, D) => Math.abs(z - WZ) > DOOR + 0.8 + D / 2;           /* a frame never hangs beside a doorway */
    const side = (room, z0, off) => {            /* both side walls of a hall; z0 = the hall's first z, off = z0 - 24 */
      const lo = [['s', 5], ['m', 10.5], ['s', 15.5], ['m', 20.5], ['s', 25.5]], YL = { s: 2.5, m: 3.4 };
      const mid = [['m', 7], ['l', 14.5], ['m', 22], ['s', 27.5]], YM = { s: 8.6, m: 9.6, l: 11.4 };
      const up = [['m', 7], ['l', 14.5], ['m', 22]], YU = { m: 18.3, l: 19.9 };
      [[lo, YL], [mid, YM], [up, YU]].forEach(t => t[0].forEach(q => {
        const z = z0 + q[1], y = t[1][q[0]];
        if (room !== 'gallery' || doorFree(z, FD[q[0]] + 0.4)) hang(addSlot(room, q[0], -GX + 0.1, y, z, Math.PI / 2), 'x', -GX, 1); hang(addSlot(room, q[0], GX - 0.1, y, z, -Math.PI / 2), 'x', GX, -1);
      }));
    };
    const endWall = (room, zw) => {              /* a hall's closed end wall */
      const rows = [[[['s', -11, 2.5], ['s', 11, 2.5], ['m', -5.5, 3.4], ['m', 5.5, 3.4]]], [[['l', 0, 11.4], ['m', -8, 9.6], ['m', 8, 9.6], ['s', -12.3, 8.6], ['s', 12.3, 8.6]]], [[['l', 0, 19.9], ['m', -8, 18.3], ['m', 8, 18.3]]]];
      rows.forEach(r => r[0].forEach(q => hang(addSlot(room, q[0], q[1], q[2], zw - 0.1, Math.PI), 'z', zw, -1)));
    };
    side('gallery', GZ0, 0);
    /* the west wing: two square halls, frames on all four walls except beside the doors */
    const LO = [['s', 5], ['m', 10.5], ['s', 15.5], ['m', 20.5], ['s', 25.5]], MID = [['m', 7], ['l', 14.5], ['m', 22], ['s', 27.5]], UP = [['m', 7], ['l', 14.5], ['m', 22]];
    const YL = { s: 2.5, m: 3.4 }, YM = { s: 8.6, m: 9.6, l: 11.4 }, YU = { m: 18.3, l: 19.9 };
    const wing = (room, xa, xb, doorW, doorE) => {
      [[LO, YL], [MID, YM], [UP, YU]].forEach(t => t[0].forEach(q => {
        const D = FD[q[0]] + 0.4, y = t[1][q[0]], u = q[1];
        hang(addSlot(room, q[0], xa + u, y, GZ0 + 0.1, 0), 'z', GZ0, 1);                       /* north wall, faces south */
        hang(addSlot(room, q[0], xa + u, y, GZ1 - 0.1, Math.PI), 'z', GZ1, -1);               /* south wall, faces north */
        if (!doorW || doorFree(GZ0 + u, D)) hang(addSlot(room, q[0], xa + 0.1, y, GZ0 + u, Math.PI / 2), 'x', xa, 1);   /* west wall, faces east */
        if (!doorE || doorFree(GZ0 + u, D)) hang(addSlot(room, q[0], xb - 0.1, y, GZ0 + u, -Math.PI / 2), 'x', xb, -1);  /* east wall, faces west */
      }));
    };
    wing('westa', W1X, -GX, true, true); wing('westb', W2X, W1X, false, true);
    /* the masterpieces of the grand gallery: reserved frames (nobody can hang a drawing there), a small brass picture light above each */
    const brass = L(0xd9b35a);
    (window.MUSEUM_CATALOG || []).forEach((c, i) => {
      const bay = Math.floor(i / 2), left = i % 2 === 0, zc = bayZ(bay);
      /* real size, squeezed: a 77 cm picture is 3.6 m here, an 8.8 m wall painting 11 m (so the big ones are clearly big and the small ones still readable) */
      const long = Math.max(c.w, c.h), Dm = Math.round(clamp(3.6 + 2.2 * Math.log2(long / 77), 3.0, 11) * 10) / 10, size = Dm >= 7 ? 'l' : Dm >= 4.2 ? 'm' : 's';
      const asp = clamp(c.w / c.h, 0.5, 2), hh = (asp >= 1 ? Dm / asp : Dm) / 2, y = 3.4 + hh;
      const g = left ? addSlot('museum', size, -GG.hw + 0.1, y, zc, Math.PI / 2, Dm) : addSlot('museum', size, GG.hw - 0.1, y, zc, -Math.PI / 2, Dm);
      hang(g, 'x', left ? -GG.hw : GG.hw, left ? 1 : -1);
      const sl = slots[slots.length - 1]; sl.reserved = true; sl.cat = c;
      sl.ex = { id: 'cat_' + c.id, title: c.title, artist: c.artist + ' · ' + c.year, w: c.w, h: c.h, at: 0, strokes: [] }; sl.key = 'cat'; applyAspect(sl, sl.ex); releaseSlot(sl, true);
      const D = sl.D; put(g, new T.Mesh(bx(D * 0.45, 0.12, 0.3), brass), 0, hh + FRAME_T + 0.7, 0.4); put(g, new T.Mesh(bx(0.08, 0.5, 0.08), brass), 0, hh + FRAME_T + 0.45, 0.2);
      const cone = new T.Shape(); cone.moveTo(-D * 0.22, 0); cone.lineTo(D * 0.22, 0); cone.lineTo(D * 0.62, -(hh * 2 + 1.6)); cone.lineTo(-D * 0.62, -(hh * 2 + 1.6)); cone.closePath();
      const lc = new T.Mesh(new T.ShapeGeometry(cone), new T.MeshBasicMaterial({ color: [0xffd9a0, 0xffc27a, 0xcfdcff, 0xfff0b0, 0xeaf6ff, 0xffd8a8][Math.floor(i / 4)], transparent: true, opacity: 0.1, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
      lc.position.set(0, hh + FRAME_T + 0.6, 0.45); lc.userData.noShadow = true; g.add(lc);                       /* the light falling on the picture */
    });
    side('annex', GZ1, 0); endWall('annex', GZ2);
    /* ---- the event zone: the whole west wall of the annex. Golden frames, only for pictures people upload (never for drawings or auto-hanging) ---- */
    const goldM = L(0xd9a92b);
    slots.forEach(q => { if (q.room === 'annex' && Math.abs(q.x + GX - 0.1) < 0.05) { q.ev = true; q.inner.children[0].material = goldM; releaseSlot(q, false); } });
    const evPaint = [];
    function evPlate(w, h, px, paint, two) {                      /* a flat sign painted on a canvas; two = visible from both sides */
      const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const t = new T.CanvasTexture(c); t.anisotropy = 4;
      const draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); paint(g, c.width, c.height); t.needsUpdate = true; }; evPaint.push(draw); draw();
      const grp = new T.Group(), mk = () => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true }));
      const a = mk(); grp.add(a); if (two) { const b = mk(); b.rotation.y = Math.PI; b.position.z = -0.02; grp.add(b); } return grp;
    }
    function fitText(g, text, px, maxW, x, y) {
      g.font = px + 'px "Gamja Flower", "Noto Sans KR", sans-serif';
      const mw = g.measureText(text).width; if (mw > maxW) g.font = Math.max(24, Math.floor(px * maxW / mw)) + 'px "Gamja Flower", "Noto Sans KR", sans-serif';
      g.fillText(text, x, y);
    }
    function evBoardPaint(g, cw, ch, big, lines) {
      g.fillStyle = '#fff3cf'; g.fillRect(0, 0, cw, ch); g.strokeStyle = '#b8871c'; g.lineWidth = 14; g.strokeRect(12, 12, cw - 24, ch - 24); g.strokeStyle = '#25211d'; g.lineWidth = 4; g.strokeRect(30, 30, cw - 60, ch - 60);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8a5a00'; fitText(g, big, 120, cw - 130, cw / 2, ch * (lines.length ? 0.2 : 0.38));
      lines.forEach((ln, i) => { g.fillStyle = i % 2 ? '#6d655b' : '#25211d'; fitText(g, ln, 66, cw - 130, cw / 2, ch * (0.4 + i * 0.17)); });
    }
    {  /* a hanging sign across the annex, facing the door */
      const sg = evPlate(10, 2.4, 1600, (g, cw, ch) => { evBoardPaint(g, cw, ch, '🎁 EVENT ZONE', []); g.fillStyle = '#25211d'; fitText(g, '내 그림을 걸어보세요 →', 66, cw - 150, cw / 2, ch * 0.74); }, true);
      sg.position.set(-8.4, 13, GZ1 + 5); sg.rotation.y = Math.PI; scene.add(sg);
      [-4.4, 4.4].forEach(dx => { put(scene, new T.Mesh(cyl(0.05, 0.05, 11, 6), L(0x3a2a1c)), -8.4 + dx, 18.5, GZ1 + 5); });
      /* the info board, standing on the floor next to the wall */
      const bd = new T.Group(); bd.position.set(-9.6, 0, GZ1 + 10); bd.rotation.y = Math.atan2(9.6, -10); scene.add(bd);
      [-2.1, 2.1].forEach(dx => put(bd, new T.Mesh(cyl(0.12, 0.14, 4.4, 8), L(0x6b4a2f)), dx, 2.2, 0));
      const pl = evPlate(4.8, 3.0, 1200, (g, cw, ch) => evBoardPaint(g, cw, ch, '이벤트존 안내', ['📸 @dotori_museum 팔로우', '내 그림(JPG·PNG 5MB↓)을 걸어요', '올린 뒤 인스타에 인증하면', '릴스에 소개돼요 🎬']), true);
      pl.position.set(0, 3.3, 0.02); bd.add(pl); colliders.push({ x: -9.6 + Math.cos(0.9) * 2.1, z: GZ1 + 10 - Math.sin(0.9) * 2.1, r: 0.6 }, { x: -9.6 - Math.cos(0.9) * 2.1, z: GZ1 + 10 + Math.sin(0.9) * 2.1, r: 0.6 });
      if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', '이벤트존안내내그림을걸어보세요인스타팔로우').then(() => evPaint.forEach(f => f()));
    }
    /* studio: the middle row sits above the paint shelves and canvases; a second, higher row above it */
    const studio = (list, ax, lim, face, tall) => list.forEach(q => hang(addSlot('studio', q[0], ax === 'x' ? lim + (lim < 0 ? 0.1 : -0.1) : q[1], q[2], ax === 'x' ? q[1] : lim + (lim < 0 ? 0.1 : -0.1), face), ax, lim, lim < 0 ? 1 : -1));
    const UPY = { m: 17.5, l: 18.6, s: 16.5 };
    const W = [['m', -18, 8.0], ['l', -9, 8.9], ['l', 0, 8.9], ['l', 9, 8.9], ['m', 18, 8.0]];
    const E = [['m', -16.5, 6.8], ['m', -9, 6.8], ['m', 9, 6.8], ['m', 16.5, 6.8]];     /* between the door and the pilasters, never in the doorway */
    const S = [['l', -15, 7.8], ['m', -23, 7.0], ['s', -28.5, 6.2], ['l', 15, 7.8], ['m', 23, 7.0], ['s', 28.5, 6.2]];
    const up = l => l.map(q => [q[0], q[1], UPY[q[0]]]);
    studio(W, 'x', -RM.hx, Math.PI / 2); studio(E, 'x', RM.hx, -Math.PI / 2); studio(S, 'z', RM.hz, Math.PI);
    studio(up(W), 'x', -RM.hx, Math.PI / 2); studio(up(E), 'x', RM.hx, -Math.PI / 2); studio(up(S), 'z', RM.hz, Math.PI);
  })();
