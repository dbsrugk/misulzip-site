  /* ---------- the four plain exhibition rooms get furnished: a floor medallion under the carpet, two benches facing the pictures, urns on plinths, palms in the corners,
     a soft shaft of light from the ceiling and two slow mobiles hanging high up, each room in its own colour and shape ---------- */
  (function () {
    const brass = L(0xc9a24a), wd = L(0x5a3a26), plas = L(0xf3efe7), lineM = new T.LineBasicMaterial({ color: 0x8a8378 });
    const ROOMSX = [
      { cx: 0, cz: (GZ0 + GZ1) / 2, hx: GX, hz: GL / 2, ax: 'z', col: 0x9a2f2f, pal: [0xd9342b, 0xf3c431, 0xf08a24, 0xec7fb0], geo: new T.OctahedronGeometry(0.55, 0) },
      { cx: 0, cz: (GZ1 + GZ2) / 2, hx: GX, hz: (GZ2 - GZ1) / 2, ax: 'z', col: 0x2f5d7a, pal: [0x2c47c8, 0x1fa3a3, 0x9fd8ff, 0xffffff], geo: new T.SphereGeometry(0.5, 10, 8) },
      { cx: (-GX + W1X) / 2, cz: WZ, hx: 15, hz: 15, ax: 'x', col: 0x9a6a3a, pal: [0xc77a4a, 0xf3c431, 0x7b5a36, 0xfff3c4], geo: new T.BoxGeometry(0.75, 0.75, 0.75) },
      { cx: (W1X + W2X) / 2, cz: WZ, hx: 15, hz: 15, ax: 'x', col: 0x3c6e52, pal: [0x3f9b4f, 0x68b866, 0xb7f0a8, 0xf3c431], geo: new T.ConeGeometry(0.45, 0.95, 6) }
    ];
    const shaftM = new T.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.05, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false });
    atmHooks.push(A => { shaftM.opacity = 0.022 + 0.045 * (1 - A.night); });
    const spin = [];
    ROOMSX.forEach((r, ri) => {
      const zx = r.ax === 'z', P = (a, b) => zx ? [r.cx + a, r.cz + b] : [r.cx + b, r.cz + a];      /* a = across the carpet, b = along it */
      const md = new T.Mesh(new T.CircleGeometry(5.6, 48), new T.MeshLambertMaterial({ color: r.col, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); md.rotation.x = -Math.PI / 2; md.position.set(r.cx, 0.012, r.cz); md.userData.noShadow = true; scene.add(md);
      const rg = new T.Mesh(new T.RingGeometry(5.6, 6.15, 48), brass); rg.rotation.x = -Math.PI / 2; rg.position.set(r.cx, 0.016, r.cz); rg.userData.noShadow = true; scene.add(rg);
      const r2 = new T.Mesh(new T.RingGeometry(3.6, 3.85, 40), brass); r2.rotation.x = -Math.PI / 2; r2.position.set(r.cx, 0.018, r.cz); r2.userData.noShadow = true; scene.add(r2);
      [-1, 1].forEach(sd => {                                                                     /* benches either side of the carpet, each facing its wall */
        const q = P(sd * 6.2, 0), ry = zx ? (sd < 0 ? Math.PI / 2 : -Math.PI / 2) : (sd < 0 ? 0 : Math.PI), g = new T.Group(); g.position.set(q[0], 0, q[1]); g.rotation.y = ry; scene.add(g);
        put(g, new T.Mesh(bx(3.4, 0.35, 1.2), L(r.col)), 0, 1.15, 0); put(g, new T.Mesh(bx(3.6, 0.2, 1.4), wd), 0, 0.95, 0); [-1.5, 1.5].forEach(dx => put(g, new T.Mesh(bx(0.3, 0.95, 1.1), wd), dx, 0.47, 0));
        colliders.push({ x: q[0], z: q[1], r: 1.3 }); const hb = put(g, new T.Mesh(bx(3.8, 1.8, 1.6), hitMat), 0, 0.9, 0); hb.userData.bench = benches.length; hitList.push(hb); benches.push({ x: q[0], z: q[1], ry: ry });
      });
      const pts = [[0, 0], [0.55, 0], [0.62, 0.12], [0.5, 0.35], [0.72, 0.9], [0.86, 1.5], [0.7, 2.0], [0.42, 2.25], [0.5, 2.35], [0.58, 2.45], [0.5, 2.55]].map(q => new T.Vector2(q[0], q[1])), urnG = new T.LatheGeometry(pts, 16);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((d, k) => {                                    /* urns on plinths at the four quarters */
        const q = P(d[0] * 8.6, d[1] * 9.4), g = new T.Group(); g.position.set(q[0], 0, q[1]); g.scale.setScalar(1.15); scene.add(g);
        put(g, new T.Mesh(bx(1.5, 0.9, 1.5), plas), 0, 0.45, 0); put(g, new T.Mesh(urnG, L(k % 2 ? r.pal[0] : r.col)), 0, 0.9, 0); put(g, new T.Mesh(cyl(0.6, 0.6, 0.08, 16), brass), 0, 3.4, 0); colliders.push({ x: q[0], z: q[1], r: 1.0 });
      });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(d => {                                         /* a palm in every corner that has no picture beside it */
        const x = r.cx + d[0] * (r.hx - 1.7), z = r.cz + d[1] * (r.hz - 1.7); if (slots.some(q => Math.hypot(q.x - x, q.z - z) < 3.1)) return;
        const pg = new T.Group(); pg.position.set(x, 0, z); scene.add(pg); put(pg, new T.Mesh(cyl(0.7, 0.52, 1.1, 10), L(0xc77a4a)), 0, 0.55, 0); put(pg, new T.Mesh(cyl(0.12, 0.16, 2.6, 6), L(0x7b5a36)), 0, 2.3, 0);
        for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28 + ri, lf = new T.Mesh(new T.ConeGeometry(0.34, 2.6, 5), L(k % 2 ? 0x4fa45a : 0x68b866)); lf.position.set(Math.sin(a) * 0.9, 3.9, Math.cos(a) * 0.9); lf.rotation.set(Math.cos(a) * 1.0, 0, -Math.sin(a) * 1.0); pg.add(lf); }
        colliders.push({ x: x, z: z, r: 0.8 });
      });
      const sh = new T.Mesh(new T.CylinderGeometry(2.2, 6.2, RM.h - 0.4, 24, 1, true), shaftM); sh.position.set(r.cx, (RM.h - 0.4) / 2 + 0.2, r.cz); sh.userData.noShadow = sh.userData.noLos = true; sh.renderOrder = 3; scene.add(sh);
      [-1, 1].forEach(sd => {                                                                     /* mobiles: seven shapes on a slow ring, hung from the ceiling */
        const q = P(sd * 7.5, sd * 4), g = new T.Group(), y0 = 11 + sd * 1.2; g.position.set(q[0], y0, q[1]); g.userData.noShadow = g.userData.noLos = true; scene.add(g);
        scene.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(q[0], y0 + 0.9, q[1]), new T.Vector3(q[0], RM.h, q[1])]), lineM));
        put(g, new T.Mesh(new T.TorusGeometry(2.3, 0.04, 4, 28), brass), 0, 0.9, 0).rotation.x = Math.PI / 2;
        for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, dy = -0.6 - (k * 37 % 5) * 0.42, m = put(g, new T.Mesh(r.geo, L(r.pal[k % 4])), Math.sin(a) * 2.3, dy, Math.cos(a) * 2.3); m.rotation.set(k, k * 2, 0);
          g.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(Math.sin(a) * 2.3, 0.9, Math.cos(a) * 2.3), new T.Vector3(Math.sin(a) * 2.3, dy, Math.cos(a) * 2.3)]), lineM)); }
        spin.push({ g: g, s: sd * 0.16, x: q[0], z: q[1] });
      });
    });
    anim.push(dt => { if (pos.z < RM.hz - 12 || pos.x > GX + 12) return; spin.forEach(q => { q.g.rotation.y += dt * q.s; }); });
    window.__rooms = { n: ROOMSX.length, mobiles: spin.length };
  })();
  if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', '빈액자눌러서걸기작품제목화가').then(() => { emptyTexs(); paintEmpty(); slots.forEach(sl => { if (sl.live && sl.exFull) drawSlot(sl, sl.exFull); }); }).catch(() => {});
  function setExhibits(docs) {
    exhibits = docs;
    const assign = new Map(), used = new Set(), left = [], byId = new Map(slots.map(q => [q.id, q])), rest = [];
    docs.forEach(ex => { const sl = ex.slot ? byId.get(ex.slot) : null; if (sl && !sl.reserved && !used.has(sl) && !!sl.ev === !!ex.ev) { used.add(sl); assign.set(sl, ex); } else if (!ex.ev) rest.push(ex); });   /* a claimed frame always shows its owner's work */
    ROOMS.forEach(room => {                              /* older works that never chose a frame take whatever is still free */
      const mine = slots.filter(q => q.room === room);
      rest.filter(ex => roomOf(ex.room) === room).forEach(ex => {
        const pref = ex.size === 's' || ex.size === 'l' ? ex.size : 'm', order = pref === 'l' ? ['l', 'm', 's'] : pref === 's' ? ['s', 'm', 'l'] : ['m', 'l', 's'];
        let ok = false;
        for (let i = 0; i < order.length && !ok; i++) { const sl = mine.find(q => q.size === order[i] && !used.has(q) && !q.ev); if (sl) { used.add(sl); assign.set(sl, ex); ok = true; } }
        if (!ok && room !== 'studio') left.push(ex);
      });
    });
    left.forEach(ex => {
      const sl = ['gallery', 'annex', 'westa', 'westb', 'garden', 'orchard', 'cave', 'sea', 'palace', 'goghv', 'monetv', 'renoirv', 'degasv', 'seuratv', 'hokuv'].reduce((f, r) => f || slots.find(q => q.room === r && !q.ev && !used.has(q) && q.size === (ex.size === 's' || ex.size === 'l' ? ex.size : 'm')) || slots.find(q => q.room === r && !q.ev && !used.has(q)), null);
      if (sl) { used.add(sl); assign.set(sl, ex); }
    });
    slots.forEach(sl => {
      if (sl.reserved) return;
      const ex = assign.get(sl) || null, key = ex ? ex.id + ':' + ex.at + ':' + (ex.size || '') + (ex.room || '') : '';
      if (key !== sl.key) { sl.key = key; sl.ex = ex; sl.exFull = null; sl.live = false; applyAspect(sl, ex); releaseSlot(sl, !!ex); }
    });
  }

  function cropped(w) {                                   /* the exhibit shows only the chosen part: strokes move so the crop's corner becomes (0,0) */
    const c = w.crop; if (!c || !(c.w > 20) || !(c.h > 20)) return w;
    return Object.assign({}, w, { w: c.w, h: c.h, strokes: w.strokes.map(q => ({ k: q.k, c: q.c, w: q.w, q: q.q, p: (q.p || []).map((v, i) => Math.round((v - (i % 2 ? c.y : c.x)) * 10) / 10) })) });
  }
  function exhibitDoc(w, workId) {
    const v = cropped(w);
    return { kind: 'exhibit', owner: uid, workId: workId, artist: myName, title: w.title || '', room: roomOf(w.er), size: w.es === 's' || w.es === 'l' ? w.es : 'm', w: v.w, h: v.h, at: Date.now(), strokes: v.strokes.map(q => ({ k: q.k, c: q.c, w: q.w, p: q.p })) };
  }

