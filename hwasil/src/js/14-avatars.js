  /* ---------- avatars / name plates ---------- */
  /* ---------- characters: a round, toon-shaded painter you can dress up ---------- */
  const SKINS = [0xffe0c4, 0xf7c9a6, 0xe8b08a, 0xcf9468, 0xb07a52, 0x8a5e40];
  const HAIRCOLS = [0x2a2233, 0x5a3a28, 0xa66a3c, 0xe3b45a, 0xd9534f, 0x7a4fd1, 0x3aa0c8, 0xf2a0c0];
  const COATS = [0xff7a59, 0x4a8fd8, 0x6dbd63, 0xf2c14e, 0xc79bff, 0xff8fb1, 0x4ecdc4, 0xe84b4b, 0xf5f0e6, 0x3a3f6b];
  const HAIR_NAMES = ['민머리', '짧은 머리', '단발', '긴 머리', '똥머리', '곱슬', '말총머리', '양갈래', '포니테일'];
  const HAT_NAMES = ['없음', '베레모', '밀짚모자', '벙거지', '비니', '화가 모자', '도토리 모자', '왕관', '고양이 귀', '꽃 머리띠'];
  const ACC_NAMES = ['없음', '스카프', '팔레트', '배낭', '안경', '날개', '헤드폰', '붓 꽂기', '별 지팡이', '도토리 가방'];
  const OUTFIT_NAMES = ['화가 옷', '멜빵바지', '망토', '도토리 조끼', '앞치마'], SHOE_NAMES = ['부츠', '운동화', '장화', '맨발'];
  const FACE_NAMES = ['방긋', '활짝', '졸린 눈', '반짝', '윙크', '별눈'];
  const LOOK_MAX = [6, 9, 8, 10, 10, 10, 6, 5, 4];     /* options per slot: skin, hair, hair colour, hat, coat, accessory, face, outfit, shoes */
  function parseLook(s) { if (typeof s !== 'string' || !/^\d{7}(\d\d)?$/.test(s)) return null; const a = s.split('').map(Number); while (a.length < 9) a.push(0); for (let i = 0; i < 9; i++) if (a[i] >= LOOK_MAX[i]) return null; return a; }
  function randomLook() { return LOOK_MAX.map(n => (Math.random() * n) | 0); }
  const toonCache = {};
  /* figures are painted a shade calmer and warmer than their swatches and carry a fine clay grain, so they sit in the picture instead of on top of it */
  const tnC = new T.Color(), tnH = { h: 0, s: 0, l: 0 }, TN = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); if (toonCache[k]) return toonCache[k]; tnC.set(c).getHSL(tnH); tnC.setHSL(tnH.h, tnH.s * 0.8, tnH.l * 0.97).lerp(WARM_TINT, 0.07); const m = toonCache[k] = new T.MeshToonMaterial(Object.assign({ gradientMap: toonGrad }, o || {}, { color: tnC.getHex() })); if (GRAIN) { m.onBeforeCompile = clayFn; m.customProgramCacheKey = () => 'clay'; } return m; };
  const inkM = new T.MeshBasicMaterial({ color: 0x4a3528, side: T.BackSide });   /* a warm sepia line, not a black one */
  const faceTexCache = {};
  function faceTex(style, blink) {
    const key = style + (blink ? 'b' : 'o');
    if (faceTexCache[key]) return faceTexCache[key];
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), ink = '#17101c';
    x.fillStyle = 'rgba(255,120,140,0.5)'; [56, 200].forEach(bx0 => { x.beginPath(); x.ellipse(bx0, 86, 18, 10, 0, 0, 6.2832); x.fill(); });
    x.strokeStyle = ink; x.fillStyle = ink; x.lineCap = 'round'; x.lineWidth = 7;
    [84, 172].forEach(ex => {
      if (blink || style === 2 || (style === 4 && ex === 84)) { x.beginPath(); x.arc(ex, 52, 13, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
      else if (style === 5) { x.fillStyle = '#ffcf3a'; x.lineWidth = 4; x.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 7 : 18, aa = -Math.PI / 2 + k * Math.PI / 5; x[k ? 'lineTo' : 'moveTo'](ex + Math.cos(aa) * rr, 58 + Math.sin(aa) * rr); } x.closePath(); x.fill(); x.stroke(); x.fillStyle = ink; x.lineWidth = 7; }
      else if (style === 3) { x.beginPath(); x.ellipse(ex, 58, 13, 17, 0, 0, 6.2832); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 4, 51, 5.5, 0, 6.2832); x.fill(); x.beginPath(); x.arc(ex + 4, 64, 3, 0, 6.2832); x.fill(); x.fillStyle = ink; }
      else { x.beginPath(); x.ellipse(ex, 58, 11, 16, 0, 0, 6.2832); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 3, 52, 4.6, 0, 6.2832); x.fill(); x.beginPath(); x.arc(ex + 3.5, 65, 2.2, 0, 6.2832); x.fill(); x.fillStyle = ink; }
    });
    if (style === 0 || style === 4) { x.beginPath(); x.arc(128, 84, 14, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); }
    else if (style === 1 || style === 5) { x.beginPath(); x.ellipse(128, 86, 16, 13, 0, 0, Math.PI); x.fill(); x.fillStyle = '#ff8fa3'; x.beginPath(); x.ellipse(128, 97, 8, 5, 0, 0, Math.PI); x.fill(); x.fillStyle = ink; }
    else if (style === 2) { x.beginPath(); x.ellipse(128, 92, 6, 7, 0, 0, 6.2832); x.stroke(); }
    else { x.beginPath(); x.arc(118, 88, 10, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(138, 88, 10, 0, Math.PI); x.stroke(); }
    const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false;
    return (faceTexCache[key] = t);
  }
  const blobGeo = new T.CircleGeometry(0.8, 18), blobMat = B(0x000000, { transparent: true, opacity: 0.22 });
  function makeAvatar(look) {
    const skinC = SKINS[look[0]], hairC = HAIRCOLS[look[2]], coatC = COATS[look[4]], hairI = look[1], hatI = look[3], accI = look[5], faceI = look[6], outfitI = look[7] || 0, shoeI = look[8] || 0;
    const g = new T.Group(), av = { lift: 0, emote: null, group: g, look: look, seed: look.reduce((a, b, i) => a + b * (i + 3), 0) * 0.37, blinking: false };
    g.rotation.order = 'YXZ';                               /* yaw first, then lean forward */
    let rs = (av.seed * 9973 + 7) % 1; const rnd2 = () => { rs = (rs * 16807 + 0.318) % 1; return rs; };
    const accent = new T.Color(coatC).offsetHSL(0.5, 0.05, -0.12).getHex();
    const coat = TN(coatC), skin = TN(skinC), hairM = TN(hairC, { side: T.DoubleSide }), dark = TN(0x3a3f6b), wood = TN(0xb58b57);
    /* torso: a smock */
    const prof = [[0.001, 0.52], [0.36, 0.52], [0.47, 0.7], [0.52, 0.98], [0.45, 1.28], [0.3, 1.46], [0.001, 1.5]].map(q => new T.Vector2(q[0], q[1]));
    const torso = new T.Mesh(new T.LatheGeometry(prof, 22), coat); g.add(torso); av.torso = torso;
    const tInk = new T.Mesh(torso.geometry, inkM); tInk.scale.set(1.07, 1.02, 1.07); torso.add(tInk);
    const belt = new T.Mesh(new T.TorusGeometry(0.505, 0.045, 6, 22), TN(new T.Color(coatC).multiplyScalar(0.7).getHex())); belt.rotation.x = Math.PI / 2; belt.position.y = 0.95; torso.add(belt);
    for (let i = 0; i < 4; i++) {                                           /* paint smudges */
      const a = (rnd2() - 0.5) * 2.2, y = 0.62 + rnd2() * 0.6, r0 = 0.5 - 0.04 * Math.abs(y - 0.95);
      const sm = new T.Mesh(new T.SphereGeometry(0.07 + rnd2() * 0.05, 8, 6), TN(PAL[(rnd2() * PAL.length) | 0])); sm.scale.set(1, 1, 0.35);
      sm.position.set(Math.sin(a) * r0, y, Math.cos(a) * r0); sm.lookAt(sm.position.x * 2, y, sm.position.z * 2); torso.add(sm);
    }
    /* outfits */
    if (outfitI === 1) {                                                    /* dungarees */
      const dn = TN(0x4a6fa5), gold = TN(0xf2c14e), bib = new T.Mesh(new T.BoxGeometry(0.46, 0.42, 0.1), dn); bib.position.set(0, 1.05, 0.46); torso.add(bib);
      [-1, 1].forEach(sd => { const st = new T.Mesh(new T.BoxGeometry(0.07, 0.5, 0.06), dn); st.position.set(sd * 0.19, 1.38, 0.37); st.rotation.x = 0.55; torso.add(st); const bt = new T.Mesh(new T.SphereGeometry(0.04, 6, 5), gold); bt.position.set(sd * 0.19, 1.22, 0.52); torso.add(bt); });
      const pk = new T.Mesh(new T.BoxGeometry(0.2, 0.14, 0.04), TN(0x3a5a8c)); pk.position.set(0, 0.98, 0.52); torso.add(pk);
    } else if (outfitI === 2) {                                             /* a cape */
      const cp = new T.Mesh(new T.CylinderGeometry(0.58, 0.95, 1.15, 18, 1, true, Math.PI - 0.95, 1.9), new T.MeshToonMaterial({ color: accent, gradientMap: toonGrad, side: T.DoubleSide })); cp.position.set(0, 0.92, -0.03); torso.add(cp);
      const cl = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), TN(0xf2c14e)); cl.position.set(0, 1.44, 0.3); torso.add(cl);
    } else if (outfitI === 3) {                                             /* acorn vest: a brown hem and an acorn badge */
      const hem = new T.Mesh(new T.LatheGeometry([[0.37, 0.5], [0.5, 0.7], [0.545, 0.92], [0.515, 0.92], [0.475, 0.72], [0.35, 0.52]].map(q => new T.Vector2(q[0], q[1])), 22), new T.MeshToonMaterial({ color: 0xb07a4a, gradientMap: toonGrad, side: T.DoubleSide })); torso.add(hem);
      const bd = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), TN(0xc8964f)); bd.scale.set(1, 1.15, 0.5); bd.position.set(0.2, 1.12, 0.46); torso.add(bd);
      const bc = new T.Mesh(new T.SphereGeometry(0.105, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), TN(0x6a4a2a)); bc.scale.set(1, 0.8, 0.5); bc.position.set(0.2, 1.17, 0.46); torso.add(bc);
    } else if (outfitI === 4) {                                             /* an apron */
      const ap = TN(0xf8f4ea), body = new T.Mesh(new T.BoxGeometry(0.54, 0.62, 0.1), ap); body.position.set(0, 0.86, 0.46); torso.add(body);
      const pk = new T.Mesh(new T.BoxGeometry(0.3, 0.16, 0.04), TN(0xe6dfcb)); pk.position.set(0, 0.78, 0.52); torso.add(pk);
      [-1, 1].forEach(sd => { const st = new T.Mesh(new T.BoxGeometry(0.06, 0.5, 0.05), ap); st.position.set(sd * 0.17, 1.28, 0.4); st.rotation.x = 0.5; torso.add(st); });
    }
    /* head */
    const headG = new T.Group(); headG.position.y = 1.85; g.add(headG); av.headG = headG;
    const head = new T.Mesh(new T.SphereGeometry(0.6, 24, 18), skin); headG.add(head);
    const hInk = new T.Mesh(head.geometry, inkM); hInk.scale.setScalar(1.05); head.add(hInk);
    [-1, 1].forEach(sd => { const ear = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), skin); ear.position.set(sd * 0.6, -0.02, 0); ear.scale.set(0.7, 1, 1); headG.add(ear); });
    av.texOpen = faceTex(faceI, false); av.texBlink = faceTex(faceI, true);
    av.faceMat = new T.MeshBasicMaterial({ map: av.texOpen, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    headG.add(new T.Mesh(new T.SphereGeometry(0.606, 24, 14, Math.PI / 2 - 0.8, 1.6, Math.PI / 2 - 0.42, 0.85), av.faceMat));
    /* hair */
    const cap = () => { const m = new T.Mesh(new T.SphereGeometry(0.645, 22, 14, 0, Math.PI * 2, 0, 1.75), hairM); m.rotation.x = -0.4; m.position.y = 0.02; return m; };
    const backHalf = (R, sy, y, th) => { const m = new T.Mesh(new T.SphereGeometry(R, 18, 12, Math.PI, Math.PI, 0, th), hairM); m.scale.set(1, sy, 1); m.position.set(0, y, -0.02); return m; };
    if (hairI >= 1) headG.add(cap());
    if (hairI === 2) headG.add(backHalf(0.7, 1, -0.12, 2.3));
    if (hairI === 3) { headG.add(backHalf(0.7, 1, -0.1, 2.5)); const lh = new T.Mesh(new T.CylinderGeometry(0.62, 0.45, 1.1, 18, 1, true, Math.PI * 0.5, Math.PI), hairM); lh.position.set(0, -0.55, -0.08); headG.add(lh); }
    if (hairI === 4) { const bun = new T.Mesh(new T.SphereGeometry(0.27, 12, 10), hairM); bun.position.set(0, 0.74, -0.12); headG.add(bun); }
    if (hairI === 5) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832, cl = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), hairM); cl.position.set(Math.sin(a) * 0.55, 0.38 + (i % 2) * 0.12, Math.cos(a) * 0.5 - 0.08); headG.add(cl); }
    if (hairI === 6) { const kn = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), hairM); kn.position.set(0, 0.28, -0.66); headG.add(kn); const tl = new T.Mesh(new T.ConeGeometry(0.17, 0.75, 8), hairM); tl.position.set(0, -0.18, -0.78); tl.rotation.x = Math.PI + 0.28; headG.add(tl); }
    if (hairI === 7) [-1, 1].forEach(sd => {
      const kn = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), hairM); kn.position.set(sd * 0.66, 0.02, -0.08); headG.add(kn);
      const tl = new T.Mesh(new T.ConeGeometry(0.2, 0.75, 8), hairM); tl.position.set(sd * 0.72, -0.4, -0.08); tl.rotation.z = Math.PI + sd * 0.12; headG.add(tl);
      const rb = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), TN(accent)); rb.position.set(sd * 0.64, 0.17, -0.02); headG.add(rb);
    });
    if (hairI === 8) {
      const kn = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), hairM); kn.position.set(0, 0.52, -0.55); headG.add(kn);
      const tl = new T.Mesh(new T.ConeGeometry(0.2, 0.9, 8), hairM); tl.position.set(0, 0.15, -0.85); tl.rotation.x = Math.PI - 0.55; headG.add(tl);
      const rb = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), TN(accent)); rb.position.set(0, 0.55, -0.52); headG.add(rb);
    }
    /* hats */
    const hatCol = TN(accent);
    if (hatI === 1) { const b = new T.Mesh(new T.SphereGeometry(0.58, 16, 10), hatCol); b.scale.set(1, 0.38, 1); b.position.set(0.08, 0.64, 0); b.rotation.z = -0.12; headG.add(b); const st = new T.Mesh(cyl(0.04, 0.04, 0.14, 5), hatCol); st.position.set(0.1, 0.84, 0); headG.add(st); }
    if (hatI === 2) { const br = new T.Mesh(cyl(1.0, 1.0, 0.05, 26), TN(0xe6c56a)); br.position.y = 0.5; headG.add(br); const dm = new T.Mesh(cyl(0.52, 0.58, 0.36, 20), TN(0xe6c56a)); dm.position.y = 0.7; headG.add(dm); const bd = new T.Mesh(cyl(0.59, 0.59, 0.09, 20), hatCol); bd.position.y = 0.57; headG.add(bd); }
    if (hatI === 3) { const bk = new T.Mesh(cyl(0.58, 0.7, 0.46, 20), TN(0xf3ead8)); bk.position.y = 0.72; headG.add(bk); const br = new T.Mesh(cyl(0.9, 0.9, 0.05, 24), TN(0xf3ead8)); br.position.y = 0.5; headG.add(br); }
    if (hatI === 4) { const bn = new T.Mesh(new T.SphereGeometry(0.64, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), hatCol); bn.position.y = 0.36; headG.add(bn); const cf = new T.Mesh(cyl(0.65, 0.65, 0.16, 20), TN(0xf5f0e6)); cf.position.y = 0.4; headG.add(cf); const pm = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), TN(0xf5f0e6)); pm.position.y = 1.0; headG.add(pm); }
    if (hatI === 5) { const dm = new T.Mesh(new T.SphereGeometry(0.66, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), TN(0x3a3f6b)); dm.position.y = 0.28; dm.scale.y = 0.7; headG.add(dm); const vs = new T.Mesh(new T.CylinderGeometry(0.78, 0.78, 0.05, 16, 1, false, -0.95, 1.9), TN(0x3a3f6b)); vs.position.set(0, 0.42, 0.1); vs.rotation.x = 0.15; headG.add(vs); }
    if (hatI === 6) {                                                       /* an acorn cap */
      const dm = new T.Mesh(new T.SphereGeometry(0.68, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), TN(0xb07a4a)); dm.scale.y = 0.8; dm.position.y = 0.3; headG.add(dm);
      const rm = new T.Mesh(cyl(0.69, 0.69, 0.07, 20), TN(0x8a5a30)); rm.position.y = 0.32; headG.add(rm);
      const st = new T.Mesh(new T.ConeGeometry(0.08, 0.22, 6), TN(0x5a3a22)); st.position.y = 0.9; headG.add(st);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832, dt = new T.Mesh(new T.SphereGeometry(0.05, 6, 5), TN(0x9a6a3a)); dt.position.set(Math.sin(a) * 0.5, 0.6, Math.cos(a) * 0.5); headG.add(dt); }
    }
    if (hatI === 7) {                                                       /* a little gold crown */
      const gd = new T.MeshToonMaterial({ color: 0xf2c14e, gradientMap: toonGrad, side: T.DoubleSide }), rg = new T.Mesh(new T.CylinderGeometry(0.5, 0.55, 0.2, 18, 1, true), gd); rg.position.y = 0.62; headG.add(rg);
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832, sp = new T.Mesh(new T.ConeGeometry(0.1, 0.26, 6), gd); sp.position.set(Math.sin(a) * 0.52, 0.84, Math.cos(a) * 0.52); headG.add(sp); const gm = new T.Mesh(new T.SphereGeometry(0.045, 6, 5), TN(i % 2 ? 0xe84b4b : 0x4a8fd8)); gm.position.set(Math.sin(a) * 0.54, 0.66, Math.cos(a) * 0.54); headG.add(gm); }
    }
    if (hatI === 8) [-1, 1].forEach(sd => {                                 /* cat ears */
      const ea = new T.Mesh(new T.ConeGeometry(0.22, 0.42, 4), TN(hairC)); ea.position.set(sd * 0.38, 0.66, 0.02); ea.rotation.z = -sd * 0.35; ea.rotation.y = Math.PI / 4; headG.add(ea);
      const ei = new T.Mesh(new T.ConeGeometry(0.13, 0.28, 4), TN(0xff9fb5)); ei.position.set(sd * 0.38, 0.64, 0.1); ei.rotation.z = -sd * 0.35; ei.rotation.y = Math.PI / 4; headG.add(ei);
    });
    if (hatI === 9) {                                                       /* a flower band */
      const bn = new T.Mesh(new T.TorusGeometry(0.7, 0.04, 6, 24, Math.PI), TN(0x5aa05a)); headG.add(bn);
      [0.3, 0.5, 0.7].forEach((k, i) => { const a = Math.PI * k, fl = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), TN([0xff8fb1, 0xffffff, 0xffd95a][i])); fl.position.set(Math.cos(a) * 0.71, Math.sin(a) * 0.71, 0.08); headG.add(fl); const ct = new T.Mesh(new T.SphereGeometry(0.05, 6, 5), TN(i === 2 ? 0xe84b4b : 0xffd95a)); ct.position.set(Math.cos(a) * 0.71, Math.sin(a) * 0.71, 0.17); headG.add(ct); });
    }
    /* arms and legs */
    function limb(x, y, parts) { const l = new T.Group(); l.position.set(x, y, 0); parts.forEach(q => l.add(q)); g.add(l); return l; }
    const sleeve = (sx) => { const m = new T.Mesh(cyl(0.11, 0.1, 0.5, 8), coat); m.position.y = -0.25; return m; };
    const hand = () => { const m = new T.Mesh(new T.SphereGeometry(0.125, 10, 8), skin); m.position.y = -0.56; return m; };
    const legM = outfitI === 1 ? TN(0x4a6fa5) : dark, leg = () => { const m = new T.Mesh(cyl(0.14, 0.13, 0.32, 8), legM); m.position.y = -0.16; return m; };
    const boot = () => {
      if (shoeI === 3) { const m = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), skin); m.scale.set(1, 0.7, 1.3); m.position.set(0, -0.37, 0.05); return m; }
      const sc = [0x6a4a3a, 0xf5f0e6, 0xf2c14e][shoeI], gp = new T.Group(), m = new T.Mesh(new T.SphereGeometry(0.17, 10, 8), TN(sc));
      m.scale.set(1, 0.78, 1.35); m.position.set(0, -0.38, 0.05); gp.add(m);
      if (shoeI === 1) { const tc = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), TN(0xe84b4b)); tc.scale.set(1, 0.7, 0.9); tc.position.set(0, -0.37, 0.2); gp.add(tc); const sl = new T.Mesh(cyl(0.16, 0.16, 0.04, 10), TN(0xd8d0bd)); sl.scale.set(1, 1, 1.5); sl.position.set(0, -0.45, 0.06); gp.add(sl); }
      if (shoeI === 2) { const sh = new T.Mesh(cyl(0.165, 0.155, 0.2, 8), TN(sc)); sh.position.y = -0.26; gp.add(sh); }
      return gp;
    };
    av.armL = limb(-0.56, 1.32, [sleeve(), hand()]); av.armR = limb(0.56, 1.32, [sleeve(), hand()]);
    av.legL = limb(-0.2, 0.62, [leg(), boot()]); av.legR = limb(0.2, 0.62, [leg(), boot()]);
    /* accessories */
    if (accI === 1) { const sc = new T.Mesh(new T.TorusGeometry(0.34, 0.1, 8, 18), hatCol); sc.rotation.x = Math.PI / 2; sc.position.y = 1.42; g.add(sc); const tl = new T.Mesh(new T.BoxGeometry(0.15, 0.5, 0.06), hatCol); tl.position.set(0.2, 1.2, 0.36); tl.rotation.z = 0.12; g.add(tl); }
    if (accI === 2) { const pal = new T.Group(); pal.position.set(0, -0.58, 0.16); pal.rotation.set(0.5, 0, 0); const base = new T.Mesh(cyl(0.34, 0.34, 0.04, 16), wood); base.scale.set(1, 1, 0.75); pal.add(base); [0xd9342b, 0xf3c431, 0x2c47c8, 0x3f9b4f].forEach((c, i) => { const d = new T.Mesh(cyl(0.05, 0.05, 0.06, 8), TN(c)); d.position.set(-0.18 + i * 0.12, 0.03, -0.06 + (i % 2) * 0.1); pal.add(d); }); av.armL.add(pal); }
    if (accI === 3) { const bp = new T.Mesh(new T.BoxGeometry(0.56, 0.66, 0.26), TN(new T.Color(coatC).multiplyScalar(0.75).getHex())); bp.position.set(0, 1.0, -0.52); g.add(bp); const rl = new T.Mesh(cyl(0.09, 0.09, 0.62, 8), TN(0xf3ead8)); rl.rotation.z = Math.PI / 2; rl.position.set(0, 1.42, -0.52); g.add(rl); }
    if (accI === 4) { const gm = TN(0x2a2233); [-1, 1].forEach(sd => { const rg = new T.Mesh(new T.TorusGeometry(0.15, 0.025, 6, 16), gm); rg.position.set(sd * 0.21, 0.04, 0.585); headG.add(rg); }); const br = new T.Mesh(cyl(0.015, 0.015, 0.14, 4), gm); br.rotation.z = Math.PI / 2; br.position.set(0, 0.07, 0.6); headG.add(br); }
    if (accI === 5) {                                                       /* small white wings that flap */
      av.wings = [-1, 1].map(sd => { const w = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), TN(0xfdfaf0)); w.scale.set(0.3, 1, 0.12); w.position.set(sd * 0.3, 1.2, -0.52); w.rotation.z = sd * 0.45; g.add(w); return w; });
    }
    if (accI === 6) {                                                       /* headphones */
      const hp = TN(0x3a3f6b), band = new T.Mesh(new T.TorusGeometry(0.67, 0.05, 6, 24, Math.PI), hp); headG.add(band);
      [-1, 1].forEach(sd => { const cu = new T.Mesh(cyl(0.18, 0.18, 0.13, 12), hatCol); cu.rotation.z = Math.PI / 2; cu.position.set(sd * 0.66, 0, 0); headG.add(cu); });
    }
    if (accI === 7) {                                                       /* a brush tucked behind the ear */
      const br = new T.Group(); br.position.set(0.52, 0.32, -0.12); br.rotation.set(0.15, 0, -0.55); headG.add(br);
      const hd = new T.Mesh(cyl(0.025, 0.03, 0.75, 6), wood); hd.position.y = 0.2; br.add(hd); const tp = new T.Mesh(new T.ConeGeometry(0.05, 0.16, 6), TN(0xd9342b)); tp.position.y = 0.64; br.add(tp);
    }
    if (accI === 8) {                                                       /* a star wand in the right hand */
      const wd = new T.Group(); wd.position.set(0, -0.56, 0.05); wd.rotation.x = -0.9; av.armR.add(wd);
      const sk = new T.Mesh(cyl(0.03, 0.03, 0.8, 6), wood); sk.position.y = 0.35; wd.add(sk);
      const sr = new T.Mesh(new T.DodecahedronGeometry(0.16), B(0xffe27a)); sr.scale.z = 0.4; sr.position.y = 0.82; wd.add(sr);
    }
    if (accI === 9) {                                                       /* an acorn backpack */
      const bd = new T.Mesh(new T.SphereGeometry(0.3, 12, 10), TN(0xc8964f)); bd.scale.set(1, 1.1, 0.8); bd.position.set(0, 0.95, -0.55); g.add(bd);
      const cp = new T.Mesh(new T.SphereGeometry(0.31, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), TN(0x6a4a2a)); cp.scale.set(1, 0.8, 0.8); cp.position.set(0, 1.06, -0.55); g.add(cp);
      const st = new T.Mesh(new T.ConeGeometry(0.05, 0.14, 6), TN(0x4a3018)); st.position.set(0, 1.34, -0.55); g.add(st);
    }
    if (HI) g.traverse(o => { if (o.isMesh && o.material !== inkM && o.material !== av.faceMat) o.castShadow = true; });
    return av;
  }
  function disposeAvatar(av) { av.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); if (av.faceMat) av.faceMat.dispose(); }
  /* ---------- emotes ---------- */
  const EMOTES = [
    { id: 'wave', icon: '👋', name: '손 흔들기', dur: 2.6, fx: '' }, { id: 'clap', icon: '👏', name: '박수', dur: 2.2, fx: '👏' },
    { id: 'heart', icon: '❤️', name: '하트', dur: 2.8, fx: '❤️' }, { id: 'dance', icon: '💃', name: '춤추기', dur: 3.8, fx: '♪' }, { id: 'wow', icon: '😲', name: '깜짝', dur: 1.9, fx: '❗' }
  ];
  /* walking, emotes, painting at an easel, breathing, blinking */
  function animateAvatar(av, phase, amp, t, painting, sitting) {
    let em = av.emote, ep = -1; if (em) { if (t - em.t0 < em.dur) ep = t - em.t0; else av.emote = em = null; }
    av.lift = 0; av.torso.rotation.z = 0; av.headG.rotation.z = 0;
    if (ep >= 0 && amp < 0.3 && !painting) {
      const id = em.id, L1 = av.armL, R1 = av.armR;
      L1.rotation.set(0, 0, 0); R1.rotation.set(0, 0, 0); av.legL.rotation.x = av.legR.rotation.x = 0;
      if (id === 'wave') R1.rotation.z = 2.4 + Math.sin(ep * 11) * 0.3;
      else if (id === 'clap') { const c = 0.28 + 0.25 * Math.sin(ep * 17); L1.rotation.x = R1.rotation.x = -1.25; L1.rotation.z = c; R1.rotation.z = -c; }
      else if (id === 'heart') { L1.rotation.z = -2.7; R1.rotation.z = 2.7; L1.rotation.x = R1.rotation.x = -0.15; av.headG.rotation.z = Math.sin(ep * 4) * 0.08; }
      else if (id === 'dance') {
        const w = Math.sin(ep * 9); R1.rotation.z = 2.1 + w * 0.5; L1.rotation.z = -2.1 + w * 0.5; av.torso.rotation.z = w * 0.13; av.headG.rotation.z = -w * 0.12;
        av.legL.rotation.x = w * 0.6; av.legR.rotation.x = -w * 0.6; av.lift = Math.abs(w) * 0.3;
      } else if (id === 'wow') { L1.rotation.z = -2.4; R1.rotation.z = 2.4; if (ep < 0.5) av.lift = Math.sin(ep / 0.5 * Math.PI) * 0.9; }
      else if (id === 'pose1') { R1.rotation.z = 2.55; R1.rotation.x = -0.35 + Math.sin(ep * 6) * 0.04; L1.rotation.z = -0.25; av.headG.rotation.z = 0.14; av.torso.rotation.z = -0.05; }          /* a V sign */
      else if (id === 'pose2') { L1.rotation.x = R1.rotation.x = -1.35; L1.rotation.z = 0.55; R1.rotation.z = -0.55; av.headG.rotation.z = -0.16; }                                             /* hands under the chin, like a flower */
      else if (id === 'pose3') { L1.rotation.z = -2.75; R1.rotation.z = 2.75; av.lift = Math.abs(Math.sin(ep * 5)) * 0.18; av.headG.rotation.z = Math.sin(ep * 5) * 0.06; }                       /* both arms up, hopping */
    } else if (painting && amp < 0.15) {
      av.armR.rotation.x = -1.25 + Math.sin(t * 7 + av.seed) * 0.22; av.armR.rotation.z = -0.12 + Math.sin(t * 3.1) * 0.08;
      av.armL.rotation.x = -0.75; av.armL.rotation.z = 0.12; av.legL.rotation.x = av.legR.rotation.x = 0;
    } else {
      const s = Math.sin(phase) * 0.8 * amp;
      av.legL.rotation.x = s; av.legR.rotation.x = -s; av.armL.rotation.x = -s * 0.9; av.armR.rotation.x = s * 0.9; av.armL.rotation.z = av.armR.rotation.z = 0;
    }
    if (sitting) { av.legL.rotation.x = av.legR.rotation.x = -1.45; av.lift = sitting === 2 ? -0.46 : 0.66; }                         /* on a bench: legs forward, raised onto the seat */
    if (av.swim > 0.4) {                                                                                                                                 /* swimming: strokes while moving, treading water when still */
      const k = av.swim, mv = amp > 0.15, c = Math.sin(t * 5.2 + av.seed);
      if (mv) { av.armL.rotation.set(-2.3 + c * 0.8, 0, 0.15); av.armR.rotation.set(-2.3 - c * 0.8, 0, -0.15); av.legL.rotation.x = Math.sin(t * 11) * 0.55; av.legR.rotation.x = -Math.sin(t * 11) * 0.55; }
      else { av.armL.rotation.set(-0.3, 0, -0.9 - c * 0.25); av.armR.rotation.set(-0.3, 0, 0.9 + c * 0.25); av.legL.rotation.x = Math.sin(t * 4) * 0.25; av.legR.rotation.x = -Math.sin(t * 4) * 0.25; }
      av.lift += 0.06 * Math.sin(t * 2.4 + av.seed);
    }
    if (av.wings) av.wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (0.3 + Math.sin(t * 4 + av.seed) * 0.14); });
    av.torso.scale.y = 1 + 0.022 * Math.sin(t * 2.2 + av.seed);
    av.headG.position.y = 1.85 + 0.014 * Math.sin(t * 2.2 + av.seed + 0.6);
    const bl = ((t + av.seed) % 3.7) < 0.14;
    if (bl !== av.blinking) { av.blinking = bl; av.faceMat.map = bl ? av.texBlink : av.texOpen; }
  }
  /* floating symbols above a head, and little dust puffs at the feet */
  const fxList = [], fxTex = {}, puffs = [];
  function emojiTex(ch) {
    if (fxTex[ch]) return fxTex[ch];
    const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
    x.font = '64px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 48, 52);
    const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return (fxTex[ch] = t);
  }
  function startEmote(av, em) {
    av.emote = { id: em.id, t0: tNow, dur: em.dur };
    if (!em.fx) return;
    const n = em.id === 'dance' ? 4 : 1;
    for (let i = 0; i < n; i++) {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: emojiTex(em.fx), transparent: true, depthWrite: false, fog: false })); sp.scale.set(1.5, 1.5, 1); sp.visible = false; scene.add(sp);
      fxList.push({ sp: sp, av: av, t0: tNow + i * 0.8, dur: em.id === 'dance' ? 1.6 : em.dur, dx: i * 1.7 });
    }
  }
  /* a reaction left on a frame: the emoji floats up in front of it (for everyone in the room) */
  const RX = ['❤️', '👍', '👏', '😍', '😂'];
  let myRx = { i: -1, s: '', n: 0 }, rxSlot = null;
  function spawnRx(sl, i) {
    if (!sl || !RX[i]) return;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: emojiTex(RX[i]), transparent: true, depthWrite: false, fog: false })); sp.scale.set(1.3, 1.3, 1); sp.visible = false; scene.add(sp);
    const nx = Math.sin(sl.ry), nz = Math.cos(sl.ry), spread = (Math.random() - 0.5) * sl.D * 0.8;
    fxList.push({ sp: sp, at: { x: sl.x + nx * 0.9 + Math.cos(sl.ry) * spread, y: sl.y + sl.D / 2 - 0.2, z: sl.z + nz * 0.9 - Math.sin(sl.ry) * spread }, t0: tNow, dur: 2.2, dx: Math.random() * 6 });
  }
  const WISHES = ['오늘도 좋은 그림을 그리게 해 주세요 🎨', '친구들이 내 그림을 좋아하게 해 주세요 💛', '멋진 명화를 오래오래 볼 수 있게 해 주세요 🖼', '손이 떨리지 않고 선이 곱게 나오게 해 주세요 ✏️', '다음 전시에 내 그림이 걸리게 해 주세요 🌰', '모두 같이 즐거운 하루가 되게 해 주세요 🎈'];
  let lastWish = 0;
  function wishAtFountain() {                               /* a coin flies up from the fountain and a wish pops up as a toast */
    const now = performance.now(); if (now - lastWish < 900) return; lastWish = now;
    const cz0 = -RM.hz - ROT / 2;
    for (let i = 0; i < 3; i++) {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: emojiTex(i === 0 ? '🪙' : '✨'), transparent: true, depthWrite: false, fog: false })); sp.scale.set(1.2, 1.2, 1); sp.visible = false; scene.add(sp);
      fxList.push({ sp: sp, at: { x: (Math.random() - 0.5) * 3, y: 5.6, z: cz0 + (Math.random() - 0.5) * 3 }, t0: tNow + i * 0.25, dur: 2, dx: i * 2 });
    }
    toast('🪙 풍덩! ' + WISHES[Math.floor(Math.random() * WISHES.length)], 3500);
  }
  function reactTo(i) {
    if (!rxSlot) return;
    spawnRx(rxSlot, i); myRx = { i: i, s: rxSlot.id, n: myRx.n + 1 }; pushPresence(true);
    const key = rxKey(rxSlot); if (key) { try { window.hwasil.react(key, i); } catch (e) {} rxCounts[i] = (rxCounts[i] || 0) + 1; showRxCounts(); }
    const pop = document.createElement('div'); pop.className = 'rxPop'; pop.textContent = RX[i];
    pop.style.left = (window.innerWidth / 2 + (Math.random() - 0.5) * 140 - 17) + 'px'; pop.style.top = (window.innerHeight * 0.55) + 'px';
    document.body.appendChild(pop); setTimeout(() => pop.remove(), 1400);
  }
  let rxCounts = {}, rxBoxes = [];
  const rxKey = sl => sl && (sl.cat ? 'c:' + sl.cat.id : sl.ex && sl.ex.id ? 'w:' + sl.ex.id : '');
  function showRxCounts() { rxBoxes.forEach(box => Array.from(box.children).forEach((b, i) => { const n = rxCounts[i] | 0; b.textContent = RX[i] + (n ? ' ' + n : ''); })); }
  function loadRx(sl) {
    rxCounts = {}; showRxCounts(); const key = rxKey(sl);
    if (key && window.hwasil && window.hwasil.reactions) window.hwasil.reactions(key).then(r => { if (rxSlot === sl) { rxCounts = {}; Object.keys(r || {}).forEach(k => { rxCounts[k] = Number(r[k]) || 0; }); showRxCounts(); } }, () => {});
  }
  function buildRx(box) {
    box.textContent = ''; if (rxBoxes.indexOf(box) < 0) rxBoxes.push(box);
    RX.forEach((ch, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rxBtn'; b.textContent = ch; b.setAttribute('aria-label', '반응 남기기 ' + ch); b.addEventListener('click', () => reactTo(i)); box.appendChild(b); });
  }
  function updateFx(t) {
    for (let i = fxList.length - 1; i >= 0; i--) {
      const f = fxList[i], k = (t - f.t0) / f.dur;
      if (k > 1) { scene.remove(f.sp); f.sp.material.dispose(); fxList.splice(i, 1); continue; }
      if (k < 0) continue;
      f.sp.visible = true; if (f.at) f.sp.position.set(f.at.x + Math.sin(t * 3 + f.dx) * 0.25, f.at.y + k * 1.8, f.at.z); else f.sp.position.set(f.av.group.position.x + Math.sin(t * 3 + f.dx) * 0.35, 3.9 + k * 1.6, f.av.group.position.z); f.sp.material.opacity = k < 0.7 ? 1 : (1 - k) / 0.3;
    }
    for (let i = 0; i < puffs.length; i++) {
      const q = puffs[i]; if (!q.on) continue; const k = (t - q.t0) / 0.6;
      if (k >= 1) { q.on = false; q.m.visible = false; continue; }
      q.m.scale.setScalar(0.35 + k * 0.9); q.m.position.y = 0.15 + k * 0.35; q.m.material.opacity = 0.5 * (1 - k);
    }
  }
  function puff(x, z) {
    if (!HI) return;
    let q = puffs.find(p2 => !p2.on);
    if (!q && puffs.length < 28) { const m = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), new T.MeshBasicMaterial({ color: 0xeadfc6, transparent: true, depthWrite: false })); m.userData.noShadow = true; scene.add(m); q = { m: m, on: false, t0: 0 }; puffs.push(q); }
    if (!q) return;
    q.on = true; q.t0 = tNow; q.m.visible = true; q.m.position.set(x + (Math.random() - 0.5) * 0.5, 0.15, z + (Math.random() - 0.5) * 0.5);
  }

  function rr(x, px, py, w, h, r) {
    x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
  }
  function makeNamePlate(name) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const x = c.getContext('2d');
    const tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const sprite = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, fog: false }));
    sprite.scale.set(3.6, 0.9, 1);
    const s = { sprite: sprite };
    s.set = function (n) {
      x.clearRect(0, 0, 256, 64);
      x.font = '32px "Gamja Flower", "Noto Sans KR", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      { const tw = x.measureText(n).width; if (tw > 214) x.font = Math.max(14, Math.floor(32 * 214 / tw)) + 'px "Gamja Flower", "Noto Sans KR", sans-serif'; }
      const w = Math.min(244, x.measureText(n).width + 30);
      x.fillStyle = 'rgba(46,33,24,0.86)'; rr(x, 128 - w / 2, 8, w, 48, 24); x.fill();
      x.strokeStyle = 'rgba(240,206,140,0.75)'; x.lineWidth = 2; x.stroke();
      x.fillStyle = '#f8ead0'; x.fillText(n, 128, 33);
      tex.needsUpdate = true;
    };
    s.set(name); return s;
  }

