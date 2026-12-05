  /* ---------- houses of the masters, 1: Van Gogh's Yellow House. Outside, the yellow house of Arles with green shutters and a cafe terrace under a lantern;
     inside, one big room that IS "The Bedroom": blue walls, plank floor, the yellow bed with its red blanket, the straw chairs, the table with the jug, and ten of his pictures on the walls.
     Walls and ceiling are one-sided (seen only from inside) and the outside shell steps aside while I am in, so the camera always looks in, as in the museum. ---------- */
  function hangCat(c, room, x, z, ry, wallAx, wallLim, inDir, lightHex, minD) {
    const long = Math.max(c.w, c.h), Dm = Math.round(clamp(3.6 + 2.2 * Math.log2(long / 77), minD || 3.0, 11) * 10) / 10, size = Dm >= 7 ? 'l' : Dm >= 4.2 ? 'm' : 's';
    const asp = clamp(c.w / c.h, 0.45, 3.2), hh = (asp >= 1 ? Dm / asp : Dm) / 2, y = 3.4 + hh, g = addSlot(room, size, x, y, z, ry, Dm), brassH = L(0xd9b35a);
    if (wallAx) hang(g, wallAx, wallLim, inDir);
    const sl = slots[slots.length - 1]; sl.reserved = true; sl.cat = c;
    sl.ex = { id: 'cat_' + c.id, title: c.title, artist: c.artist + ' · ' + c.year, w: c.w, h: c.h, at: 0, strokes: [] }; sl.key = 'cat'; applyAspect(sl, sl.ex); releaseSlot(sl, true);
    const D = sl.D; put(g, new T.Mesh(bx(D * 0.45, 0.12, 0.3), brassH), 0, hh + FRAME_T + 0.7, 0.4); put(g, new T.Mesh(bx(0.08, 0.5, 0.08), brassH), 0, hh + FRAME_T + 0.45, 0.2);
    const cone = new T.Shape(); cone.moveTo(-D * 0.22, 0); cone.lineTo(D * 0.22, 0); cone.lineTo(D * 0.62, -(hh * 2 + 1.6)); cone.lineTo(-D * 0.62, -(hh * 2 + 1.6)); cone.closePath();
    const lc = new T.Mesh(new T.ShapeGeometry(cone), new T.MeshBasicMaterial({ color: lightHex || 0xffe9b0, transparent: true, opacity: 0.1, depthWrite: false, blending: T.AdditiveBlending, fog: false })); lc.position.set(0, hh + FRAME_T + 0.6, 0.45); lc.userData.noShadow = true; g.add(lc);
    return sl;
  }
  (function () {
    const H = (window.MUSEUM_HOUSES || []).find(q => q.id === 'gogh'); if (!H) return;
    const G = GOGH, x0 = G.x0, x1 = G.x1, z0 = G.z0, z1 = G.z1, hh = G.h, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, Dp = z1 - z0, DW = 6.4, DH = 7.4;
    const strokes = (base, cols, n, w, h, len, horiz) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h); let s = 7;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.lineCap = 'round';
      for (let i = 0; i < n; i++) { g.strokeStyle = cols[(r() * cols.length) | 0]; g.globalAlpha = 0.35 + r() * 0.4; g.lineWidth = 3 + r() * 5; const x = r() * w, y = r() * h, a = horiz ? (r() - 0.5) * 0.25 : r() * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len * (0.5 + r()), y + Math.sin(a) * len * (0.5 + r())); g.stroke(); }
      const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const wallT = strokes('#9fb6d9', ['#8aa5cf', '#b3c6e4', '#93a9d6', '#a9b8e0', '#7f9cc8'], 900, 256, 256, 16), floorT = strokes('#9c8a62', ['#7e8f5c', '#b39a6a', '#8a7a52', '#a8a070', '#6f7f55', '#c2a878'], 700, 256, 256, 34, true), extT = strokes('#f2c230', ['#f6cf4a', '#e9b526', '#f8d860', '#e3ad1e'], 600, 256, 256, 18), roofT = strokes('#c9552e', ['#b84a26', '#d9663a', '#a8431f'], 500, 256, 128, 22, true);
    const IN = new T.Group(), EXT = new T.Group(), WALLS = new T.Group(); scene.add(IN); scene.add(EXT); IN.add(WALLS);
    const wallM = (t, rx, ry) => { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rx, ry); return new T.MeshLambertMaterial({ map: tt }); };
    const plane = (grp, w, h, mat, x, y, z, ry, rxx) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry || 0; if (rxx) m.rotation.x = rxx; m.userData.noShadow = true; grp.add(m); return m; };
    /* inside: four walls facing in, floor, ceiling */
    const wallB = (t, rx, ry) => { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(rx, ry); return new T.MeshBasicMaterial({ map: tt, color: 0xf2f2f2 }); };   /* the room's blue walls glow evenly, like the painting */
    const wN = wallB(wallT, W / 5, hh / 5), wS = wallB(wallT, Dp / 5, hh / 5), seg = (z1 - cz - DW / 2);
    plane(WALLS, W, hh, wN, cx, hh / 2, z0, 0); plane(WALLS, W, hh, wN, cx, hh / 2, z1, Math.PI); plane(WALLS, Dp, hh, wS, x0, hh / 2, cz, Math.PI / 2);
    plane(WALLS, seg, hh, wallB(wallT, seg / 5, hh / 5), x1, hh / 2, z0 + seg / 2, -Math.PI / 2); plane(WALLS, seg, hh, wallB(wallT, seg / 5, hh / 5), x1, hh / 2, z1 - seg / 2, -Math.PI / 2); plane(WALLS, DW, hh - DH, wallB(wallT, 1, 1), x1, DH + (hh - DH) / 2, cz, -Math.PI / 2);
    const fl = plane(IN, W, Dp, wallM(floorT, W / 6, Dp / 6), cx, 0.035, cz, 0, -Math.PI / 2); fl.material.polygonOffset = true; fl.material.polygonOffsetFactor = -2; fl.material.polygonOffsetUnits = -2;
    plane(WALLS, W, Dp, L(0xe9e2cf), cx, hh, cz, 0, Math.PI / 2);
    [[cx, z0 + 0.06, 0, W], [cx, z1 - 0.06, Math.PI, W], [x0 + 0.06, cz, Math.PI / 2, Dp]].forEach(q => { const b = new T.Mesh(bx(q[3], 0.5, 0.1), L(0x4f7a52)); b.position.set(q[0], 0.3, q[1]); b.rotation.y = q[2]; IN.add(b); });
    /* walls you cannot walk through, the doorway open */
    for (let x = x0; x <= x1 + 0.01; x += 1.1) colliders.push({ x: x, z: z0 - 0.5, r: 0.75 }, { x: x, z: z1 + 0.5, r: 0.75 });
    for (let z = z0; z <= z1 + 0.01; z += 1.1) { colliders.push({ x: x0 - 0.5, z: z, r: 0.75 }); if (Math.abs(z - cz) > DW / 2 + 0.4) colliders.push({ x: x1 + 0.5, z: z, r: 0.75 }); }
    /* the ten pictures: three each on the north, south and west walls, one beside the door */
    const P = H.pieces, xs = [x0 + 5.6, cx, x1 - 5.6], zs = [z0 + 5.4, cz, z1 - 5.4];
    hangCat(P[0], 'gogh', x0 + 0.1, zs[1], Math.PI / 2, 'x', x0, 1, 0xfff0b0, 5.2);                                  /* The Bedroom faces the door */
    [P[1], P[2], P[3]].forEach((c, i) => hangCat(c, 'gogh', xs[i], z0 + 0.1, 0, 'z', z0, 1, 0, 4.0));
    [P[4], P[5], P[6]].forEach((c, i) => hangCat(c, 'gogh', xs[i], z1 - 0.1, Math.PI, 'z', z1, -1, 0, 4.0));
    hangCat(P[7], 'gogh', x0 + 0.1, zs[0], Math.PI / 2, 'x', x0, 1, 0, 4.0); hangCat(P[8], 'gogh', x0 + 0.1, zs[2], Math.PI / 2, 'x', x0, 1, 0, 4.0);
    hangCat(P[9], 'gogh', x1 - 0.1, z1 - seg / 2, -Math.PI / 2, 'x', x1, -1, 0, 4.0);
    /* the bedroom itself, in the middle of the room */
    const bedW = L(0xe2a233), straw = L(0xcdb45c), red = L(0xc63a2b), white = L(0xf4efe2), tableW = L(0xb9783a), F = new T.Group(); F.position.set(cx + 0.5, 0, cz); F.scale.setScalar(1.7); IN.add(F);
    put(F, new T.Mesh(bx(0.3, 3.0, 3.0), bedW), -1.9, 1.5, 0); put(F, new T.Mesh(bx(0.3, 2.0, 3.0), bedW), 3.1, 1.0, 0); [-1.5, 1.5].forEach(z => put(F, new T.Mesh(bx(5.0, 0.7, 0.2), bedW), 0.6, 0.95, z));
    put(F, new T.Mesh(bx(4.8, 0.6, 2.8), white), 0.6, 1.3, 0); put(F, new T.Mesh(bx(3.3, 0.3, 2.9), red), 1.4, 1.68, 0); [-0.7, 0.7].forEach(z => put(F, new T.Mesh(bx(0.9, 0.35, 1.1), white), -1.2, 1.75, z));
    const chair = (x, z, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; F.add(g); put(g, new T.Mesh(bx(1.0, 0.14, 1.0), straw), 0, 1.0, 0); [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]].forEach(q => put(g, new T.Mesh(bx(0.11, q[1] < 0 ? 2.3 : 1.0, 0.11), bedW), q[0], q[1] < 0 ? 1.15 : 0.5, q[1])); [1.5, 1.9, 2.2].forEach(y => put(g, new T.Mesh(bx(0.9, 0.12, 0.07), bedW), 0, y, -0.42)); };
    chair(-3.6, 1.6, 0.9); chair(0.6, -2.7, 0.15);
    { const g = new T.Group(); g.position.set(-3.4, 0, -1.9); F.add(g); put(g, new T.Mesh(bx(1.5, 0.12, 1.1), tableW), 0, 1.5, 0); [[-0.65, -0.45], [0.65, -0.45], [-0.65, 0.45], [0.65, 0.45]].forEach(q => put(g, new T.Mesh(bx(0.1, 1.5, 0.1), tableW), q[0], 0.75, q[1])); put(g, new T.Mesh(bx(1.3, 0.25, 0.06), tableW), 0, 1.25, 0.5);
      put(g, new T.Mesh(cyl(0.2, 0.26, 0.6, 10), L(0x4f7fc0)), -0.3, 1.86, 0); put(g, new T.Mesh(cyl(0.34, 0.24, 0.2, 12), white), 0.3, 1.66, 0.1); put(g, new T.Mesh(cyl(0.07, 0.09, 0.45, 8), L(0x7fb08a)), 0.45, 1.78, -0.3); }
    [-1.6, 0.4, 2.4, 4.0].forEach(dx => colliders.push({ x: cx + dx, z: cz, r: 2.6 }));   /* the bed as a row of small rounds that fit its shape, so walking into it slides along its side */
    colliders.push({ x: cx - 5.6, z: cz + 2.7, r: 1.1 }, { x: cx - 5.3, z: cz - 3.2, r: 1.5 }, { x: cx + 1.5, z: cz - 4.6, r: 1.1 });
    /* his straw hat and blue smock on pegs by the door, an easel with a canvas just begun */
    { const g = new T.Group(); g.position.set(x1 - 0.25, 0, z0 + seg / 2); g.rotation.y = -Math.PI / 2; IN.add(g); hang(g, 'x', x1, -1); put(g, new T.Mesh(bx(3.2, 0.25, 0.12), tableW), 0, 4.6, 0); [-1.1, 0, 1.1].forEach(x => put(g, new T.Mesh(cyl(0.05, 0.05, 0.4, 6), tableW), x, 4.6, 0.2).rotation.x = Math.PI / 2);
      put(g, new T.Mesh(cyl(0.75, 0.75, 0.06, 14), straw), -1.1, 4.4, 0.42).rotation.x = Math.PI / 2 - 0.2; put(g, new T.Mesh(new T.SphereGeometry(0.36, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), straw), -1.1, 4.42, 0.46).rotation.x = Math.PI / 2 - 0.2;
      put(g, new T.Mesh(bx(1.1, 2.3, 0.2), L(0x4f6fb0)), 0, 3.3, 0.3); put(g, new T.Mesh(bx(0.9, 1.3, 0.16), white), 1.1, 3.8, 0.28); }
    { const g = new T.Group(); g.position.set(x1 - 4.2, 0, z0 + 3.4); g.rotation.y = -2.3; IN.add(g); [-0.8, 0.8].forEach(x => put(g, new T.Mesh(bx(0.1, 3.6, 0.1), tableW), x, 1.8, 0).rotation.z = -x * 0.12); put(g, new T.Mesh(bx(0.1, 3.4, 0.1), tableW), 0, 1.7, -0.9).rotation.x = 0.5; put(g, new T.Mesh(bx(1.9, 0.1, 0.25), tableW), 0, 1.5, 0.12);
      const cvs = document.createElement('canvas'); cvs.width = 128; cvs.height = 160; const q = cvs.getContext('2d'); q.fillStyle = '#f3ecd9'; q.fillRect(0, 0, 128, 160); q.fillStyle = '#e8c23a'; q.beginPath(); q.arc(64, 62, 26, 0, 7); q.fill(); q.fillStyle = '#7a5a2a'; q.beginPath(); q.arc(64, 62, 11, 0, 7); q.fill(); q.strokeStyle = '#5a8a4a'; q.lineWidth = 5; q.beginPath(); q.moveTo(64, 88); q.lineTo(60, 150); q.stroke();
      put(g, new T.Mesh(bx(1.6, 2.0, 0.08), white), 0, 2.6, 0.1); const pc = put(g, new T.Mesh(new T.PlaneGeometry(1.5, 1.9), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cvs) })), 0, 2.6, 0.15); pc.userData.noShadow = true; colliders.push({ x: x1 - 4.2, z: z0 + 3.4, r: 1.0 }); }
    /* outside: yellow walls, green shutters and door, a red tiled roof, the name over the door */
    const eM = wallM(extT, W / 5, hh / 5), green = L(0x3f7a52), frameW = L(0xf6efe0), o = 0.28;
    plane(EXT, W + 2 * o, hh, eM, cx, hh / 2, z0 - o, Math.PI); plane(EXT, W + 2 * o, hh, eM, cx, hh / 2, z1 + o, 0); plane(EXT, Dp + 2 * o, hh, wallM(extT, Dp / 5, hh / 5), x0 - o, hh / 2, cz, -Math.PI / 2);
    plane(EXT, seg + o, hh, wallM(extT, seg / 5, hh / 5), x1 + o, hh / 2, z0 + seg / 2 - o / 2, Math.PI / 2); plane(EXT, seg + o, hh, wallM(extT, seg / 5, hh / 5), x1 + o, hh / 2, z1 - seg / 2 + o / 2, Math.PI / 2); plane(EXT, DW, hh - DH, wallM(extT, 1, 1), x1 + o, DH + (hh - DH) / 2, cz, Math.PI / 2);
    const win = (x, y, z, ry) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; EXT.add(g); put(g, new T.Mesh(bx(1.5, 2.3, 0.12), L(0x7fa9cc)), 0, 0, 0.02); put(g, new T.Mesh(bx(1.7, 0.14, 0.2), frameW), 0, -1.2, 0.06); [-1.2, 1.2].forEach(dx => put(g, new T.Mesh(bx(0.8, 2.4, 0.1), green), dx, 0, 0.08)); g.scale.setScalar(1.45); };
    [3.6, 10.6].forEach(y => { [-11, -3.7, 3.7, 11].forEach(dx => { win(cx + dx, y, z0 - o - 0.02, Math.PI); win(cx + dx, y, z1 + o + 0.02, 0); }); [-9, 0, 9].forEach(dz => win(x0 - o - 0.02, y, cz + dz, -Math.PI / 2)); [-9.4, 9.4].forEach(dz => win(x1 + o + 0.02, y, cz + dz, Math.PI / 2)); });
    [-1, 1].forEach(sd => { const d = new T.Mesh(bx(0.16, DH, DW / 2), green); d.position.set(x1 + o + 1.2, DH / 2, cz + sd * (DW / 2 + 1.25)); d.rotation.y = sd * 1.1; EXT.add(d); }); { const b = new T.Mesh(bx(0.3, 0.4, DW + 0.8), frameW); b.position.set(x1 + o + 0.05, DH + 0.2, cz); EXT.add(b); }
    const rM = new T.MeshLambertMaterial({ map: roofT, side: T.DoubleSide }); roofT.repeat.set(4, 2); const rh = 6.4, ov = 1.5, sl = Math.hypot(Dp / 2 + ov, rh);
    [-1, 1].forEach(sd => { const r = new T.Mesh(new T.PlaneGeometry(W + 2 * ov, sl), rM); r.position.set(cx, hh + rh / 2, cz + sd * (Dp / 2 + ov) / 2); r.rotation.x = sd * (Math.PI / 2 - Math.atan2(rh, Dp / 2 + ov)) - (sd > 0 ? 0 : 0); r.rotation.x = -Math.PI / 2 + sd * Math.atan2(rh, Dp / 2 + ov); r.userData.noShadow = true; EXT.add(r); });
    [x0 - o, x1 + o].forEach(x => { const s = new T.Shape(); s.moveTo(-Dp / 2 - o, 0); s.lineTo(Dp / 2 + o, 0); s.lineTo(0, rh * (Dp / 2 + o) / (Dp / 2 + ov)); s.closePath(); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshLambertMaterial({ map: eM.map, side: T.DoubleSide })); m.position.set(x, hh, cz); m.rotation.y = Math.PI / 2; EXT.add(m); });
    put(EXT, new T.Mesh(bx(1.3, 2.6, 1.3), L(0xb9ada0)), cx - 5, hh + rh * 0.55 + 0.6, cz - 3);
    { const pl = makeNamePlate('고흐의 노란 집'); pl.sprite.scale.set(9, 2.3, 1); pl.sprite.position.set(x1 + 1.4, DH + 2.2, cz); EXT.add(pl.sprite); }
    /* the cafe terrace by night: a yellow awning, round tables, a lantern that glows after dark; sunflowers along the wall; a sandy lane to the garden walk */
    const aw = new T.Mesh(bx(4.6, 0.12, 6.4), new T.MeshLambertMaterial({ color: 0xf6c832, side: T.DoubleSide })); aw.position.set(x1 + o + 2.2, 5.0, z1 - 3.4); aw.rotation.z = -0.22; scene.add(aw); [z1 - 6.4, z1 - 0.4].forEach(z => { const p = new T.Mesh(cyl(0.08, 0.08, 4.5, 6), L(0x3b3f47)); p.position.set(x1 + o + 4.3, 2.25, z); scene.add(p); colliders.push({ x: x1 + o + 4.3, z: z, r: 0.3 }); });
    [[x1 + 2.6, z1 - 5.0], [x1 + 2.9, z1 - 1.8], [x1 + 6.6, z1 - 3.2]].forEach(q => { const t = new T.Mesh(cyl(0.9, 0.9, 0.1, 14), white); t.position.set(q[0], 1.5, q[1]); scene.add(t); const lg = new T.Mesh(cyl(0.08, 0.3, 1.5, 8), L(0x3b3f47)); lg.position.set(q[0], 0.75, q[1]); scene.add(lg); colliders.push({ x: q[0], z: q[1], r: 1.0 });
      [0.6, 3.6].forEach(a => { const s2 = new T.Mesh(cyl(0.42, 0.36, 0.9, 10), straw); s2.position.set(q[0] + Math.cos(a) * 1.5, 0.45, q[1] + Math.sin(a) * 1.5); scene.add(s2); }); });
    const lampM = new T.MeshBasicMaterial({ color: 0xffe08a, fog: false }), lamp = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), lampM); lamp.position.set(x1 + o + 1.6, 5.6, z1 - 3.4); lamp.userData.noShadow = true; scene.add(lamp); { const arm = new T.Mesh(bx(1.6, 0.08, 0.08), L(0x3b3f47)); arm.position.set(x1 + o + 0.8, 6.1, z1 - 3.4); scene.add(arm); }
    const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 64; const c2 = cv2.getContext('2d'), gr = c2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 64, 64);
    const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute([x1 + o + 1.6, 5.6, z1 - 3.4, x1 + 1.2, 4.2, cz], 3)); const halo = new T.Points(hg, new T.PointsMaterial({ map: new T.CanvasTexture(cv2), color: 0xffd270, size: 13, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); halo.frustumCulled = false; halo.userData.noLos = true; scene.add(halo);
    atmHooks.push(A => { halo.material.opacity = 0.9 * A.night; halo.visible = A.night > 0.03; lampM.color.setHex(0xffe08a).multiplyScalar(0.7 + 0.3 * A.night); });
    const SF = []; for (let x = x0 + 1; x < x1 - 0.5; x += 1.5) SF.push([x, z0 - 1.5 - (SF.length % 2) * 0.7, 2.0 + (SF.length * 37 % 9) / 10]); const fo = new T.Object3D();
    const sSt = new T.InstancedMesh(cyl(0.05, 0.07, 1, 5).translate(0, 0.5, 0), L(0x4f9a46), SF.length), sPe = new T.InstancedMesh(cyl(0.5, 0.5, 0.06, 10).rotateX(Math.PI / 2), L(0xf7c81e), SF.length), sMi = new T.InstancedMesh(cyl(0.24, 0.24, 0.1, 8).rotateX(Math.PI / 2).translate(0, 0, -0.03), L(0x5a3a1c), SF.length);
    SF.forEach((f, i) => { fo.rotation.set(0, 0, 0); fo.scale.set(1, f[2], 1); fo.position.set(f[0], 0, f[1]); fo.updateMatrix(); sSt.setMatrixAt(i, fo.matrix); fo.scale.setScalar(1); fo.rotation.set(0.25, (i % 3 - 1) * 0.3, 0); fo.position.set(f[0], f[2], f[1]); fo.updateMatrix(); sPe.setMatrixAt(i, fo.matrix); sMi.setMatrixAt(i, fo.matrix); });
    [sSt, sPe, sMi].forEach(m => { m.frustumCulled = false; scene.add(m); });
    { const ln = new T.Mesh(new T.PlaneGeometry(92 - x1 - 0.6, 3.8), new T.MeshLambertMaterial({ color: 0xe6d3a3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); ln.rotation.x = -Math.PI / 2; ln.position.set((92 + x1 + 0.6) / 2, 0.04, cz); ln.userData.noShadow = true; scene.add(ln); }
    let inside = false; window.__goghIn = (on, camIn) => { inside = on; EXT.visible = !on && !camIn; WALLS.visible = on || !camIn; aw.visible = !on && Math.hypot(camera.position.x - aw.position.x, camera.position.z - aw.position.z) > 7.5; return inside; };   /* I am out but the camera is in: the room's walls step aside too */
    window.__gogh = { pieces: P.length, door: [x1 + 3, cz], mid: [x1 - 3, cz + 4] };
  })();
