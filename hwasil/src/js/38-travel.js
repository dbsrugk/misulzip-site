  /* ---------- fast travel ---------- */
  function snapTo(pl) {                                    /* jump straight there (used when the way is blocked, and by the tests) */
    pos.x = pl.x; pos.z = pl.z; heading = pl.h; camYaw = pl.h + Math.PI; camPitch = pl.pitch || 0.5; camTx = pos.x; camTz = pos.z; camInit = false; myEasel = -1; mySeat = -1; camAim = null;
    pushPresence(true);
  }
  function arrivePlace(pl) {                               /* arrived on foot: turn to face the view and glide the camera behind me */
    heading = pl.h; camAim = { yaw: pl.h + Math.PI, pitch: pl.pitch || 0.5, t: 1.6 };
    pushPresence(true); toast(pl.name + '에 왔어요', 3000);
  }
  /* teleport: a rune circle opens under my feet, a pillar of light lifts me away; at the other end the circle opens again and I step out of the light */
  const portals = []; let teleOn = false, teleK = 1, teleSpin = 0, teleT0 = 0, teleStage = 0, telePl = null, runeTex = null;
  function runeTexture() {
    if (runeTex) return runeTex;
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); g.lineCap = 'round';
    const ring = (r, w, a) => { g.strokeStyle = 'rgba(190,240,255,' + a + ')'; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.stroke(); };
    ring(246, 7, 0.95); ring(228, 2, 0.8); ring(180, 4, 0.9); ring(150, 2, 0.7); ring(60, 3, 0.8);
    g.strokeStyle = 'rgba(255,238,175,0.95)'; g.lineWidth = 4;
    for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + k * Math.PI / 3 + i * 2 * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 180, Math.sin(a) * 180); } g.closePath(); g.stroke(); }
    let sd = 7; const rnd = () => { sd = (sd * 16807 + 11) % 2147483647; return sd / 2147483647; };
    g.strokeStyle = 'rgba(210,244,255,0.95)'; g.lineWidth = 3;
    for (let i = 0; i < 24; i++) {                                           /* invented runes: a few short strokes each */
      g.save(); g.rotate(i / 24 * 6.2832); g.translate(0, -204);
      g.beginPath(); g.moveTo(0, -13); g.lineTo(0, 13); for (let j = 0; j < 2; j++) { const y = -10 + rnd() * 20, d = rnd() * 16 - 8; g.moveTo(0, y); g.lineTo(d, y + 7 * (rnd() > 0.5 ? 1 : -1)); } g.stroke(); g.restore();
    }
    for (let i = 0; i < 48; i++) { g.save(); g.rotate(i / 48 * 6.2832); g.fillStyle = 'rgba(190,240,255,0.85)'; g.fillRect(-1.5, -246, 3, i % 4 ? 7 : 15); g.restore(); }
    runeTex = new T.CanvasTexture(c); runeTex.minFilter = T.LinearFilter; runeTex.generateMipmaps = false; return runeTex;
  }
  function spawnPortal(x, z, kind) {
    const grp = new T.Group(); grp.position.set(x, 0.07, z); scene.add(grp);
    const circ = (sz, col) => { const m = new T.Mesh(new T.PlaneGeometry(sz, sz), new T.MeshBasicMaterial({ map: runeTexture(), color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.rotation.x = -Math.PI / 2; grp.add(m); return m; };
    const c1 = circ(5.2, 0xa8e8ff), c2 = circ(3.2, 0xffe9a8); c2.position.y = 0.02;
    const pm = new T.MeshBasicMaterial({ color: 0xc8f2ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide });
    const pillar = new T.Mesh(new T.CylinderGeometry(1.15, 1.45, 8, 22, 1, true), pm); pillar.position.y = 4; grp.add(pillar);
    const N = 46, pa = new Float32Array(N * 3), pg = new T.BufferGeometry(), ps = [];
    for (let i = 0; i < N; i++) ps.push({ a: Math.random() * 6.2832, r: 0.3 + Math.random() * 1.5, v: 1.6 + Math.random() * 3.2, y: Math.random() * 1.5 });
    pg.setAttribute('position', new T.BufferAttribute(pa, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ size: 0.34, map: dotTexEarly, color: 0xe8fbff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); pts.frustumCulled = false; grp.add(pts);
    portals.push({ grp: grp, c1: c1, c2: c2, pillar: pillar, pm: pm, pts: pts, pa: pa, ps: ps, kind: kind, t0: tNow, life: kind === 'out' ? 1.15 : 1.5 });
  }
  const sstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  anim.push(dt => {
    for (let i = portals.length - 1; i >= 0; i--) {
      const p = portals[i], u = (tNow - p.t0) / p.life;
      if (u >= 1) { scene.remove(p.grp); p.grp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); portals.splice(i, 1); continue; }
      const out = p.kind === 'out', grow = sstep(0, 0.28, u), fade = 1 - sstep(out ? 0.82 : 0.6, 1, u);
      p.c1.material.opacity = grow * fade * 0.95; p.c2.material.opacity = grow * fade * 0.9;
      p.c1.scale.setScalar(0.25 + 0.75 * grow); p.c2.scale.setScalar(0.25 + 0.75 * grow); p.c1.rotation.z += dt * 2.0; p.c2.rotation.z -= dt * 3.4;
      const pu = out ? sstep(0.2, 0.5, u) * (1 - sstep(0.72, 1, u)) : (1 - sstep(0.15, 0.7, u)) * sstep(0, 0.08, u);
      p.pm.opacity = pu * 0.38; p.pillar.scale.set(out ? 1 - 0.55 * sstep(0.7, 1, u) : 0.5 + 0.5 * (1 - sstep(0.1, 0.7, u)), out ? 0.2 + 0.8 * sstep(0.15, 0.5, u) : 1, out ? 1 - 0.55 * sstep(0.7, 1, u) : 0.5 + 0.5 * (1 - sstep(0.1, 0.7, u))); p.pillar.position.y = 4 * p.pillar.scale.y;
      p.pts.material.opacity = (out ? sstep(0.15, 0.4, u) * (1 - sstep(0.75, 1, u)) : (1 - sstep(0.45, 1, u)) * sstep(0, 0.06, u)); const t = tNow - p.t0;
      for (let k = 0; k < p.ps.length; k++) { const q = p.ps[k], y = (q.y + t * q.v) % 6, rr = out ? q.r * (1 - 0.6 * y / 6) : q.r * (0.4 + y / 6 * 1.4), a = q.a + t * (out ? 2.5 : 1.2); p.pa[k * 3] = Math.cos(a) * rr; p.pa[k * 3 + 1] = y; p.pa[k * 3 + 2] = Math.sin(a) * rr; }
      p.pts.geometry.attributes.position.needsUpdate = true;
    }
    if (!teleOn) return;
    const u = tNow - teleT0;
    if (teleStage === 0) {                                                   /* going: spin faster and shrink into the light */
      teleSpin = u * u * 9; teleK = 1 - sstep(0.4, 0.95, u);
      if (u >= 1.0) { snapTo(telePl); teleK = 0; teleSpin = 0; spawnPortal(telePl.x, telePl.z, 'in'); const fx = $('#teleFx'); fx.classList.add('on'); setTimeout(() => fx.classList.remove('on'), 140); teleStage = 1; teleT0 = tNow; }
    } else {                                                                 /* arriving: the pillar flashes, then I step out of it */
      const k = sstep(0.3, 0.95, u); teleK = k < 1 ? Math.min(1, k * (1 + 0.25 * Math.sin(k * Math.PI))) : 1; teleSpin = (1 - k) * 7;
      if (u >= 1.25) { teleOn = false; teleK = 1; teleSpin = 0; arrivePlace(telePl); }
    }
  });
  function startTeleport(pl) {
    if (teleOn) return;
    teleOn = true; teleStage = 0; teleT0 = tNow; telePl = pl; goal = null; spawnPortal(pos.x, pos.z, 'out');
  }
  const walkChk = $('#walkChk'); try { walkChk.checked = localStorage.getItem('hw-walk') === '1'; } catch (e) {}
  walkChk.addEventListener('change', () => { try { localStorage.setItem('hw-walk', walkChk.checked ? '1' : '0'); } catch (e) {} });
  function goPlace(pl) {
    if (!started || pad.open || watch.open) return;
    $('#places').hidden = true; goal = null;
    if (window.__hwInstant) { snapTo(pl); toast(pl.name + '에 왔어요', 3000); return; }
    myEasel = -1; mySeat = -1;
    if (Math.hypot(pl.x - pos.x, pl.z - pos.z) < 1) { arrivePlace(pl); return; }
    if (!walkChk.checked && !window.__hwWalk && Math.hypot(pl.x - pos.x, pl.z - pos.z) > 6) { startTeleport(pl); return; }
    goal = { x: pl.x, z: pl.z, place: pl, stuck: 0 };
    toast(pl.name + '(으)로 걸어가요. 조이스틱을 움직이면 멈춰요', 4000);
  }
  /* places are grouped into three kinds: exhibition halls, outdoors, and making/resting; the sheet can filter by kind or show a map */
  const PCAT = { ex: '전시관', out: '야외', mk: '화실·쉼터' }, PCOL = { ex: '#8a4a47', out: '#3f7a4f', mk: '#3f6fa8' };
  const catOf = pl => ['알프스 마을', '눈밭', '동굴 갤러리', '수정 호수', '등대 섬', '산 전망대', '바닷가', '호숫가', '풍차 들판', '야외 전시 정원', '꽃길 정원', '남쪽 꽃들판', '숲속 쉼터', '등불 야시장'].indexOf(pl.name) >= 0 ? 'out' : ['화실', '중앙 홀', '중앙 로툰다', '둥근 홀 (앞)', '둥근 홀 (뒤)'].indexOf(pl.name) >= 0 ? 'mk' : 'ex';
  let placesTab = 'all';
  const EVENT_PLACE = { name: '🎁 이벤트존', note: '내 그림을 걸어보세요 · 별관 서쪽 벽 (@dotori_museum)', x: -4.5, z: GZ1 + 16, h: -Math.PI / 2, pitch: 0.15 };
  /* the map: a drawn plan of the whole place. Land, water and buildings each have one quiet colour and a thin outline; every place is a white pin with its own little picture.
     Names never run over each other: the most important ones are written first and the rest appear as you zoom in; a tap on an unnamed pin names it, a tap on a named one goes there */
  const MAP_ICON = { '화실': '🎨', '중앙 홀': '🏛', '중앙 로툰다': '🏛', '둥근 홀 (앞)': '⚪', '둥근 홀 (뒤)': '⚪', '대회랑': '🖼', '신진 작가관': '✨', '별관 전시관': '🖼', '서쪽 전시관 1': '🖼', '서쪽 전시관 2': '🖼', '조각 전시관': '🗿', '야외 전시 정원': '🌳', '꽃길 정원': '🌷', '풍차 들판': '🌻', '남쪽 꽃들판': '🌼', '숲속 쉼터': '🌲', '호숫가': '🚣', '바닷가': '🏖', '등대 섬': '🗼', '동굴 갤러리': '💎', '수정 호수': '💧', '눈밭': '⛄', '알프스 마을': '🏡', '산 전망대': '⛰', '고흐의 노란 집': '🏠', '모네의 정원': '🌸', '호쿠사이 파도관': '🌊', '르누아르의 무도회': '💃', '드가의 발레 무대': '🩰', '쇠라의 점묘 공원': '⛱️', '등불 야시장': '🏮', '도토리 궁': '🏯' };
  const MAP_PRI = ['화실', '중앙 홀', '도토리 궁', '대회랑', '알프스 마을', '등불 야시장', '야외 전시 정원', '바닷가', '꽃길 정원', '호숫가', '고흐의 노란 집', '모네의 정원', '호쿠사이 파도관', '르누아르의 무도회', '드가의 발레 무대', '쇠라의 점묘 공원', '등대 섬', '조각 전시관', '풍차 들판', '산 전망대', '동굴 갤러리', '눈밭', '신진 작가관'];
  function drawPlacesMap() {
    const cv = $('#placesMap'), W = Math.max(240, Math.min(460, ($('#placesList').parentNode.clientWidth || 340) - 40));
    const sq = z => z >= -70 ? z : -70 + (z + 70) * 0.1, xs = PLACES.map(q => q.x), zs = PLACES.map(q => sq(q.z)), x0 = Math.min(Math.min.apply(null, xs), -GG.hw) - 16, x1 = Math.max.apply(null, xs) + 16, z0 = Math.min.apply(null, zs) - 16, z1 = Math.max(Math.max.apply(null, zs), PALC.z1) + 10;
    const top = cv.getBoundingClientRect().top, H = Math.round(top > 0 ? clamp(window.innerHeight - top - 26, 240, W * 1.6) : Math.max(260, Math.min(W * 1.2, window.innerHeight * 0.5)));   /* exactly as tall as the screen has room for: the bottom never runs off */
    const zk0 = (H - 16) / (z1 - z0), k0 = Math.min((W - 16) / (x1 - x0), zk0 * 1.7), pad = (W - (x1 - x0) * k0) / 2, k = k0 * MV.s, zk = zk0 * MV.s, dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    MV.W = W; MV.H = H; MV.ox = clamp(MV.ox, W - W * MV.s, 0); MV.oy = clamp(MV.oy, H - H * MV.s, 0);
    cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const X = x => MV.ox + pad * MV.s + (x - x0) * k, ZU = z => MV.oy + 8 * MV.s + (sq(z) - z0) * zk;   /* north is up; the long gallery far to the north is squeezed so it fits */
    MV.me = [X(pos.x), ZU(pos.z)];
    const rr2 = (xa, za, xb, zb, r, fill, stroke) => { const ax = X(xa), ay = ZU(za), w = X(xb) - ax, h = ZU(zb) - ay; r = Math.min(r * MV.s, w / 2, h / 2); g.beginPath(); g.moveTo(ax + r, ay); g.arcTo(ax + w, ay, ax + w, ay + h, r); g.arcTo(ax + w, ay + h, ax, ay + h, r); g.arcTo(ax, ay + h, ax, ay, r); g.arcTo(ax, ay, ax + w, ay, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); } };
    const el = (x, z, rx, rz, fill, stroke) => { g.beginPath(); g.ellipse(X(x), ZU(z), Math.max(3, rx * k), Math.max(3, rz * zk), 0, 0, 6.2832); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); } };
    g.fillStyle = '#efe5cd'; g.fillRect(0, 0, W, H);                                                                    /* paper */
    g.fillStyle = '#b9d8e6'; g.fillRect(X(SEA_X), 0, W - X(SEA_X) + 2, H); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; for (let y = 14; y < H; y += 22) { g.beginPath(); for (let x = X(SEA_X) + 8; x < W; x += 16) { g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 3, x + 8, y); } g.stroke(); }   /* the sea, with little waves */
    g.fillStyle = '#ead9a8'; g.fillRect(X(SEA_X) - 3 * MV.s, 0, 3 * MV.s, H);                                              /* the beach */
    rr2(RM.hx, OUT.z0, OUT.x1 + 4, OUT.z1, 10, '#cfe0b4', '#9fb884');                                                    /* the meadows */
    rr2(44, -92, 148, OUT.z0, 8, '#dfe8d2', '#a9bb98'); rr2(60, -200, 124, -92, 8, '#f3f4f6', '#b9c0c8');                  /* the village plain and the snow above it */
    rr2(MKT.x0, OUT.z1, MKT.x1, MKT.z1, 8, '#4b3a55', '#2c2233'); rr2(PALC.x0, PALC.z0, PALC.x1, PALC.z1, 6, '#e9dcc0', '#8a6a4a'); rr2(HANOK.x0, HANOK.z0, HANOK.x1, HANOK.z1, 3, '#b0503c', '#6a2c20');   /* the night market, the palace and its hall */
    g.strokeStyle = 'rgba(190,160,110,0.9)'; g.lineWidth = Math.max(2, 2.2 * MV.s); g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(92), ZU(OUT.z0)); g.lineTo(X(92), ZU(PALC.z0 + 40)); g.moveTo(X(RM.hx), ZU(20)); g.lineTo(X(92), ZU(20)); g.stroke(); g.setLineDash([]);   /* the south road and the walk from the museum's east door */
    rr2(-GG.hw, GGZ, GG.hw, GGS, 4, '#dcc7ae', '#8a6a4a'); rr2(-21, GGS, 21, -RM.hz, 8, '#e4d2ba', '#8a6a4a'); rr2(-RM.hx, -RM.hz, RM.hx, RM.hz, 5, '#d9c3a6', '#6a4a30'); rr2(W2X - 15, GZ0 - 2, GX, GZ2, 5, '#e0cdb3', '#8a6a4a');   /* the museum: long gallery, rotunda, central hall, the south wings */
    el(LAKE.x, LAKE.z, LAKE.r, LAKE.r, '#8ec5e2', '#5a9cc0'); el(ISLE.x, ISLE.z, ISLE.r + 3, ISLE.r + 3, '#ecdcae', '#b9a56a'); el(CAVE.x, CAVE.z, CAVE.r + 2, CAVE.r * CAVE.k, '#a99bc4', '#6f5f8f');
    el(MONET.cx, MONET.cz, MONET.rx, MONET.rz, '#7fb8b0', '#4f8a84'); rr2(GOGH.x0, GOGH.z0, GOGH.x1, GOGH.z1, 3, '#f0c63a', '#a8851c'); rr2(HOKU.x0, HOKU.z0, HOKU.x1, HOKU.z1, 3, '#d2553f', '#8a2f20'); rr2(REN.x0, REN.z0, REN.x1, REN.z1, 4, '#f3c9cf', '#b9707c'); rr2(DEGA.x0, DEGA.z0, DEGA.x1, DEGA.z1, 4, '#cfe0f0', '#6f8fb0'); rr2(SEUR.x0, SEUR.z0, SEUR.x1, SEUR.z1, 4, '#c9dc8a', '#6f9a52'); el(HOKU.wx - 5, HOKU.wz + 6, 6, 16, '#2f5f9f', '#1f3f70');
    if (MV.s < 2.2) { g.font = '700 ' + Math.round(13 + MV.s * 2) + 'px "Jua", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(70,50,30,0.22)'; [['들  판', 92, 120], ['바  다', 172, 300], ['마  을', 96, -80]].forEach(q => g.fillText(q[0], X(q[1]), ZU(q[2]))); }   /* faint names of the big regions while the view is wide */
    /* pins and names */
    const hit = [], boxes = [], order = PLACES.slice().sort((a, b) => { const ia = MAP_PRI.indexOf(a.name), ib = MAP_PRI.indexOf(b.name); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); }), RING = { ex: '#8a4a47', out: '#3f7a4f', mk: '#3b6fb6' }, pins = [];
    const fs = 12; g.textBaseline = 'middle';
    /* places that would sit on top of each other are gathered under the most important one, which wears a count; tapping it zooms in until they come apart */
    const GR = MV.s < 5.9 ? 21 : 0, leads = [];
    order.forEach(pl => { const px = X(pl.x), py = ZU(pl.z); let ld = null; if (MV.sel !== pl.name) leads.forEach(q => { if (!ld && Math.hypot(q.x - px, q.y - py) < GR) ld = q; });
      if (ld) { ld.grp++; return; }
      leads.push({ pl: pl, x: px, y: py, shown: false, grp: 0 }); });
    leads.forEach(h => { const pl = h.pl, px = h.x, py = h.y, small = false;
      g.beginPath(); g.arc(px, py, small ? 4.5 : 10, 0, 6.2832); g.fillStyle = small ? RING[catOf(pl)] : '#fffdf6'; g.fill(); g.lineWidth = small ? 1.5 : 2.2; g.strokeStyle = small ? '#fffdf6' : RING[catOf(pl)]; g.stroke();
      if (!small) { g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#33261c'; g.fillText(MAP_ICON[pl.name] || '📍', px, py + 0.5); }
      hit.push(h); });
    hit.forEach(h => { if (!h.grp) return; const bx = h.x + 8, by = h.y - 8; g.beginPath(); g.arc(bx, by, 7, 0, 6.2832); g.fillStyle = '#e0453a'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fffdf6'; g.stroke(); g.font = '700 9px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('+' + h.grp, bx, by + 0.5); });
    const label = (h, force) => { const pl = h.pl; g.font = '700 ' + fs + 'px "Gowun Dodum", sans-serif'; const tw = g.measureText(pl.name).width, tries = [[13, 0], [-13 - tw, 0], [-tw / 2, 17], [-tw / 2, -17], [13, 12], [-13 - tw, 12], [13, -12], [-13 - tw, -12]];
      for (let i = 0; i < tries.length; i++) { const lx = h.x + tries[i][0], ly = h.y + tries[i][1]; if (lx < 3 || lx + tw > W - 3 || ly < 9 || ly > H - 9) continue;
        if (!force && (boxes.some(r => lx < r[0] + r[2] + 4 && lx + tw + 4 > r[0] && Math.abs(ly - r[1]) < fs + 2) || hit.some(q => q !== h && q.x > lx - 11 && q.x < lx + tw + 11 && Math.abs(q.y - ly) < 13))) continue;
        boxes.push([lx, ly, tw]); g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = force ? '#fff3c4' : 'rgba(255,253,246,0.94)'; g.strokeText(pl.name, lx, ly); g.fillStyle = '#33261c'; g.fillText(pl.name, lx, ly); h.shown = true; return; } };
    const selH = hit.filter(h => h.pl.name === MV.sel)[0]; if (selH) label(selH, true);
    hit.forEach(h => { if (!h.shown) label(h, false); });
    { const mx = clamp(MV.me[0], 8, W - 8), my = clamp(MV.me[1], 8, H - 8), t = (performance.now() / 900) % 1; g.beginPath(); g.arc(mx, my, 9 + t * 9, 0, 6.2832); g.strokeStyle = 'rgba(224,69,58,' + (0.6 * (1 - t)).toFixed(2) + ')'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(mx, my, 7, 0, 6.2832); g.fillStyle = '#e0453a'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke();
      g.font = '700 11px sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeText('나', mx, my - 15); g.fillStyle = '#c0281e'; g.fillText('나', mx, my - 15); }
    g.font = '700 11px sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(51,38,28,0.7)'; g.fillText('N', 16, 13); g.beginPath(); g.moveTo(16, 20); g.lineTo(12, 30); g.lineTo(20, 30); g.closePath(); g.fill();   /* north */
    MV.hit = hit; $('#mapZoomV').textContent = '×' + (Math.round(MV.s * 10) / 10);
    if (!MV.raf && !$('#places').hidden && placesTab === 'map') MV.raf = setTimeout(() => { MV.raf = 0; if (!$('#places').hidden && placesTab === 'map' && !MV.pt.size) drawPlacesMap(); }, 450);   /* keeps the "you are here" ring breathing, and follows me if I am walking */
  }
  /* the map's own view: pinch or the wheel zooms about the fingers, a drag pans, the buttons zoom about the middle, a short tap on a dot goes there */
  const MV = { s: 1, ox: 0, oy: 0, W: 300, H: 300, hit: [], me: [0, 0], pt: new Map(), d0: 0, moved: 0, p0: [0, 0], sel: '', raf: 0 };
  window.__mv = MV;
  function mapZoom(s2, px, py) { s2 = clamp(s2, 1, 6); if (px === undefined) { px = MV.W / 2; py = MV.H / 2; } MV.ox = px - (px - MV.ox) * s2 / MV.s; MV.oy = py - (py - MV.oy) * s2 / MV.s; MV.s = s2; drawPlacesMap(); }
  { const cv = $('#placesMap'), at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { if (e.isPrimary) MV.pt.clear();   /* a finger whose lift was never reported must not block the next touch */
      try { cv.setPointerCapture(e.pointerId); } catch (er) {} MV.pt.set(e.pointerId, at(e)); if (MV.pt.size === 1) { MV.moved = 0; MV.p0 = at(e); } if (MV.pt.size === 2) { const a = Array.from(MV.pt.values()); MV.d0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); MV.moved = 99; } });
    cv.addEventListener('pointermove', e => { if (!MV.pt.has(e.pointerId)) return; const o = MV.pt.get(e.pointerId), n = at(e);
      if (MV.pt.size === 1) { MV.moved = Math.max(MV.moved, Math.hypot(n[0] - MV.p0[0], n[1] - MV.p0[1])); MV.pt.set(e.pointerId, n); if (MV.s > 1 && MV.moved > 12) { MV.ox += n[0] - o[0]; MV.oy += n[1] - o[1]; drawPlacesMap(); } }   /* moved: how far the finger has strayed from where it came down, so a slightly shaky tap is still a tap */
      else if (MV.pt.size === 2) { MV.pt.set(e.pointerId, n); const a = Array.from(MV.pt.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (MV.d0 > 10) mapZoom(MV.s * d / MV.d0, (a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2); MV.d0 = d; } });
    const up = e => { if (!MV.pt.has(e.pointerId)) return; const n = at(e), tap = MV.pt.size === 1 && MV.moved <= 12 && e.type === 'pointerup'; MV.pt.delete(e.pointerId);
      if (tap) { let b = null, bd = 30; MV.hit.forEach(h => { const d = Math.hypot(h.x - n[0], h.y - n[1]); if (d < bd) { bd = d; b = h; } }); if (b) { if (b.grp) { MV.sel = ''; mapZoom(MV.s * 1.8, b.x, b.y); } else if (b.shown || MV.sel === b.pl.name) { MV.sel = ''; goPlace(b.pl); } else { MV.sel = b.pl.name; drawPlacesMap(); } } else if (MV.sel) { MV.sel = ''; drawPlacesMap(); } } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); const n = at(e); mapZoom(MV.s * (e.deltaY < 0 ? 1.25 : 0.8), n[0], n[1]); }, { passive: false });
    $('#mapIn').addEventListener('click', () => mapZoom(MV.s * 1.5)); $('#mapOut').addEventListener('click', () => mapZoom(MV.s / 1.5));
    $('#mapAll').addEventListener('click', () => { MV.s = 1; MV.ox = MV.oy = 0; drawPlacesMap(); });
    $('#mapMe').addEventListener('click', () => { if (MV.s < 2.5) { MV.s = 2.5; MV.ox = MV.oy = 0; drawPlacesMap(); } MV.ox += MV.W / 2 - MV.me[0]; MV.oy += MV.H / 2 - MV.me[1]; drawPlacesMap(); });
  }
  /* play time is kept as a running total on this device and added to the person's total in the database every minute */
  let t0Play = 0, gaugeT = 0, lastTickT = 0, playTotal = Number(store('hw-play-sec')) || 0, playPend = Number(store('hw-play-pend')) || 0, playOff = false, playSaveT = 0, playSyncT = 0, rankAll = null, rankAllT = 0, rankMode = 'all';
  const playMin = () => Math.floor(playTotal / 60), fmDur = sec => { const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return (h ? h + '시간 ' : '') + m + '분'; }, rankBox = $('#rankBox');
  function syncPlay() {
    if (playOff || !window.hwasil || !window.hwasil.playAdd || playPend < 30) return;
    const send = Math.min(600, Math.floor(playPend));
    window.hwasil.playAdd(send, myName).then(res => { playPend = Math.max(0, playPend - send); if (res && Number(res.secs) > playTotal) playTotal = Number(res.secs); store('hw-play-pend', String(Math.floor(playPend))); }, () => { playOff = true; });
  }
  function loadRankAll() {
    if (!window.hwasil || !window.hwasil.playTop || Date.now() - rankAllT < 30000) return; rankAllT = Date.now();
    window.hwasil.playTop().then(l => { if (l) { rankAll = l; if (!rankBox.hidden) drawRank(); } }, () => {});
  }
  function drawRank() {
    const useAll = rankMode === 'all' && rankAll && rankAll.length; let rows;
    if (useAll) rows = rankAll.map(q => ({ n: q.nm || '화가', m: Math.floor((Number(q.secs) || 0) / 60), me: !!q.me }));
    else { rows = [{ n: myName || '나', m: playMin(), me: true }]; remotes.forEach(r => rows.push({ n: r.name || '화가', m: r.pt || 0 })); rows.sort((a, b) => b.m - a.m); }
    if (rankMode === 'all') loadRankAll();
    const fm = m => (m >= 60 ? Math.floor(m / 60) + '시간 ' : '') + (m % 60) + '분';
    rankBox.textContent = ''; const hd = document.createElement('b'); hd.textContent = '🏆 접속 랭킹'; rankBox.appendChild(hd);
    rows.slice(0, 6).forEach((r, i) => { const d = document.createElement('div'), x = document.createElement('span'), y = document.createElement('span'); if (r.me) d.className = 'me'; x.textContent = (i + 1) + ' ' + r.n; y.textContent = fm(r.m); d.append(x, y); rankBox.appendChild(d); });
    const sm = document.createElement('small'); sm.textContent = (useAll ? '전체 누적' : '지금 같이 있는 사람끼리') + ' · 눌러서 바꾸기'; rankBox.appendChild(sm);
  }
  rankBox.addEventListener('click', () => { rankMode = rankMode === 'all' ? 'here' : 'all'; drawRank(); });
  $('#timeGauge').addEventListener('click', () => { rankBox.hidden = !rankBox.hidden; if (!rankBox.hidden) drawRank(); }); const timeTxt = $('#timeTxt'), timeBar = $('#timeBar');
  /* the settings sheet: play record, and switches for what shows on the screen; what is switched off is remembered on this device */
  const UI_ITEMS = [['worksBtn', '내 그림'], ['online', '접속 인원'], ['fameBtn', '명예의 전당'], ['placesBtn', '장소 이동'], ['dressBtn', '꾸미기'], ['emoteBtn', '표현'], ['musicBtn', '음악 버튼'], ['miniMap', '미니맵'], ['timeGauge', '접속 시간 · 랭킹'], ['skyFx', '밤하늘 효과 (별똥별·오로라)']];
  let uiOff = []; try { uiOff = JSON.parse(store('hw-ui-off') || '[]'); if (!Array.isArray(uiOff)) uiOff = []; } catch (e) { uiOff = []; }
  function layoutHud() {                                                        /* the right column sits right under the last row of buttons */
    /* nothing to move any more: the column is pinned to the top right by the style sheet */
  }
  function applyUi() {
    UI_ITEMS.forEach(q => { const el = document.getElementById(q[0]); if (el) el.classList.toggle('uiOff', uiOff.indexOf(q[0]) >= 0); });
    const gOff = uiOff.indexOf('timeGauge') >= 0; if (gOff) rankBox.hidden = true;
    window.__skyFxOff = uiOff.indexOf('skyFx') >= 0;
    layoutHud();
  }
  $('#perfCopy').addEventListener('click', () => { const tx = perfText(); const done = () => toast('속도 기록을 복사했어요. 붙여넣어 보내 주세요', 3000); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tx).then(done, () => { window.prompt('아래를 복사하세요', tx); }); else window.prompt('아래를 복사하세요', tx); });
  $('#perfClear').addEventListener('click', () => { PERF.d = {}; try { localStorage.removeItem('hw-perf'); } catch (e2) {} fillSettings(); });
  function fillSettings() {
    const sec = Math.floor(playTotal), ses = t0Play ? Math.floor((Date.now() - t0Play) / 1000) : 0, ps = $('#playStats'); ps.textContent = '';
    const add = (a, b) => { const d = document.createElement('div'); d.textContent = a + ' ' + b; ps.appendChild(d); };
    add('누적 접속', fmDur(sec)); add('이번 접속', fmDur(ses));
    if (rankAll) { const i = rankAll.findIndex(q => q.me); if (i >= 0) add('전체 순위', (i + 1) + '위'); }
    { const pb = $('#perfBox'), rows = perfRows(); pb.textContent = ''; if (!rows.length) pb.textContent = '아직 기록이 없어요. 조금 돌아다닌 뒤 다시 열어 보세요.'; rows.forEach(r => { const e = document.createElement('div'); e.className = r.fps < 26 ? 'slow' : r.fps >= 40 ? 'ok' : ''; e.textContent = r.k + ' · 평균 ' + r.fps.toFixed(0) + ' (최저 ' + r.min.toFixed(0) + ')'; pb.appendChild(e); }); }
    const bx2 = $('#uiToggles'); bx2.textContent = '';
    UI_ITEMS.forEach(q => {
      const lb = document.createElement('label'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = uiOff.indexOf(q[0]) < 0;
      cb.addEventListener('change', () => { uiOff = uiOff.filter(k => k !== q[0]); if (!cb.checked) uiOff.push(q[0]); store('hw-ui-off', JSON.stringify(uiOff)); applyUi(); });
      lb.append(cb, document.createTextNode(q[1])); bx2.appendChild(lb);
    });
  }
  const moreMenu = $('#moreMenu'), moreBtn = $('#moreBtn');
  const setMore = on => { moreMenu.hidden = !on; moreBtn.setAttribute('aria-expanded', on ? 'true' : 'false'); };
  moreBtn.addEventListener('click', e => { e.stopPropagation(); setMore(moreMenu.hidden); });
  moreMenu.addEventListener('click', () => setMore(false));
  document.addEventListener('pointerdown', e => { if (!moreMenu.hidden && !moreMenu.contains(e.target) && e.target !== moreBtn) setMore(false); });
  $('#moreSug').addEventListener('click', () => { openSuggest(); });
  /* install as an app: the browser's own prompt where it offers one, otherwise the steps for this phone's browser */
  (function () {
    const btn = $('#instBtn'), ua = navigator.userAgent || '';
    const alone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    let ask = null;
    const show = () => { btn.hidden = alone(); };
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; show(); });
    window.addEventListener('appinstalled', () => { ask = null; btn.hidden = true; toast('홈 화면에 도토리 미술관이 생겼어요 🌰'); });
    const how = () => {
      const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), inapp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//i.test(ua), mob = ios || /Android/i.test(ua);
      let h;
      if (inapp) h = '<p>지금은 메신저·앱 안의 창이라 설치할 수 없어요.</p><ol><li>오른쪽 위(또는 아래) <b>⋮ / 공유</b> 메뉴를 눌러요</li><li><b>다른 브라우저로 열기</b>(' + (ios ? 'Safari' : 'Chrome') + ')를 골라요</li><li>거기서 다시 「📲 앱으로 설치」를 눌러요</li></ol>';
      else if (ios) h = '<ol><li>화면 아래(또는 위)의 <b>공유 버튼</b>(네모에서 화살표가 올라가는 모양)을 눌러요</li><li>목록을 내려 <b>홈 화면에 추가</b>를 눌러요</li><li>오른쪽 위 <b>추가</b>를 누르면 끝!</li></ol>';
      else if (mob) h = '<ol><li>브라우저 오른쪽 위 <b>⋮ 메뉴</b>를 눌러요</li><li><b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 눌러요</li><li><b>설치</b>를 누르면 끝!</li></ol>';
      else h = '<ol><li>주소창 오른쪽 끝의 <b>설치 아이콘</b>(모니터에 화살표)을 눌러요</li><li>안 보이면 브라우저 <b>⋮ 메뉴 → 저장 및 공유 → 앱으로 설치</b></li></ol>';
      $('#instBody').innerHTML = h; $('#instHow').hidden = false;
    };
    btn.addEventListener('click', () => {
      if (ask) { const a = ask; ask = null; try { a.prompt(); if (a.userChoice) a.userChoice.then(r => { if (r && r.outcome !== 'accepted') toast('나중에 「더 보기 → 앱으로 설치」에서 다시 할 수 있어요'); }).catch(() => {}); } catch (e) { how(); } }
      else how();
    });
    $('#instOk').addEventListener('click', () => { $('#instHow').hidden = true; });
    $('#instHow').addEventListener('click', e => { if (e.target.id === 'instHow') $('#instHow').hidden = true; });
    /* once, to a visitor who has been here a little while: a small line at the bottom offering to put the museum on the home screen */
    const tipEl = $('#instTip'), tipSeen = () => { try { return !!localStorage.getItem('hw-inst-tip'); } catch (e) { return true; } };
    const tip = () => { if (alone() || tipSeen()) return false; try { localStorage.setItem('hw-inst-tip', '1'); } catch (e) {} tipEl.hidden = false; setTimeout(() => { tipEl.hidden = true; }, 20000); return true; };
    { let n = 0; const iv = setInterval(() => { if (alone() || tipSeen()) { clearInterval(iv); return; } if (!started || ++n < 18) return; if (pad.open || watch.open || document.body.classList.contains('clean') || !$('#art').hidden || !$('#firstCard').hidden) return; clearInterval(iv); tip(); }, 5000); }
    $('#instTipX').addEventListener('click', () => { tipEl.hidden = true; });
    $('#instTipGo').addEventListener('click', () => { tipEl.hidden = true; btn.click(); });
    show(); window.__inst = { how: how, alone: alone, tip: tip };
  })();
  /* scenery photo mode: every button steps aside so only the view is left; the picture on screen can be saved or shared */
  let shotReq = false;
  function saveShot(blob) {
    if (!blob) { toast('사진을 저장하지 못했어요', 2500); return; }
    const name = 'dotori-' + Date.now() + '.jpg', file = (typeof File === 'function') ? new File([blob], name, { type: 'image/jpeg' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: '도토리 미술관' }).catch(() => {}); return; }
    const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('사진을 저장했어요', 2500);
  }
  function setClean(on) { document.body.classList.toggle('clean', on); $('#cleanBar').hidden = !on; if (on) { setMenu(false); $('#moreMenu').hidden = true; toast('화면을 끌어 구도를 잡고 「저장」을 눌러 보세요', 3500); } }
  $('#cleanBtn').addEventListener('click', () => { if (started) setClean(true); });
  /* a look round the sights: every few seconds the next place, the camera turning slowly; the buttons step aside as in photo mode, and at the end I am back where I started */
  const SCN = { on: false, i: -1, t: 0, back: null, list: ['야외 전시 정원', '꽃길 정원', '풍차 들판', '남쪽 꽃들판', '호숫가', '바닷가', '등대 섬', '동굴 갤러리', '수정 호수', '고흐의 노란 집', '모네의 정원', '호쿠사이 파도관', '르누아르의 무도회', '드가의 발레 무대', '쇠라의 점묘 공원', '도토리 궁', '등불 야시장', '산 전망대', '알프스 마을', '눈밭'].map(n => PLACES.find(q => q.name === n)).filter(Boolean) };
  function sceneGo(d) { const n = SCN.list.length; SCN.i = ((SCN.i + d) % n + n) % n; const pl = SCN.list[SCN.i]; snapTo(pl); SCN.t = 0; $('#sceneCap').textContent = (SCN.i + 1) + ' / ' + n + ' · ' + pl.name + ' — ' + pl.note;
    const k = window.__vt && window.__vt.has ? window.__vt.has(pl.name) : 0, wb = $('#sceneWalk'); wb.hidden = !k; SCN.hold = k ? 16 : 9;   /* a sight with pictures is held longer, so that there is time to press the button */
    if (k) wb.textContent = '🖼️ 여기 그림 ' + k + '점 둘러보기'; }
  function setScene(on, at, home) { if (on === SCN.on || (on && !SCN.list.length)) return; SCN.on = on; document.body.classList.toggle('clean', on); $('#sceneBar').hidden = !on;
    if (on) { setMenu(false); $('#moreMenu').hidden = true; goal = null; DV.lvl = 0; SCN.back = home || { x: pos.x, z: pos.z, h: heading, pitch: camPitch }; SCN.i = at === undefined ? -1 : at; sceneGo(1); } else if (SCN.back) { snapTo(SCN.back); SCN.back = null; } }
  anim.push(dt => { if (!SCN.on) return; camYaw += dt * 0.07; SCN.t += dt; if (SCN.t > (SCN.hold || 9)) sceneGo(1); });
  $('#sceneBtn').addEventListener('click', () => { if (started) setScene(true); });
  $('#fwBtn').addEventListener('click', () => { if (!started) return; if (indoorAt(pos.x, pos.z, 0)) { toast('🎆 불꽃놀이는 밖에서 쏠 수 있어요', 2500); return; } FWS.t = 30; FWS.src = null; myFw++; pushPresence(true); FW.forEach((f, i) => { if (f.t < 0) f.next = i * 0.6; }); $('#moreMenu').hidden = true; toast(ATM.night > 0.5 ? '🎆 불꽃놀이 시작! 하늘을 보세요' : '🎆 불꽃놀이 시작! 밤에 쏘면 더 예뻐요', 3000); });
  window.__fw = { t: () => FWS.t, vis: () => FW.filter(f => f.o.visible).length };
  /* from a sight straight into the walk past its pictures: the look round steps aside (staying here), and picks up at the next sight once the walk has been finished to the end */
  $('#sceneWalk').addEventListener('click', () => { const pl = SCN.list[SCN.i], at = SCN.i, home = SCN.back; if (!pl || !window.__vt) return; SCN.back = null; setScene(false);
    if (!window.__vt.start(pl.name, () => { setTimeout(() => { if (started && !SCN.on && !window.__vt.active()) { toast('명소 한 바퀴를 이어갈게요', 2500); setScene(true, at, home); } }, 2600); })) setScene(true, at - 1, home); });
  $('#sceneStop').addEventListener('click', () => setScene(false)); $('#sceneNext').addEventListener('click', () => sceneGo(1)); $('#scenePrev').addEventListener('click', () => sceneGo(-1));
  window.__scene = { set: setScene, hold: () => SCN.hold || 9, on: () => SCN.on, i: () => SCN.i, n: SCN.list.length, go: sceneGo };
  $('#cleanExit').addEventListener('click', () => setClean(false));
  $('#cleanShot').addEventListener('click', () => { shotReq = true; });
  window.__clean = { set: setClean, shot: () => { shotReq = true; }, pending: () => shotReq };

  $('#gearBtn').addEventListener('click', () => { loadRankAll(); fillSettings(); $('#settings').hidden = false; });
  $('#settingsClose').addEventListener('click', () => { $('#settings').hidden = true; });
  $('#uiReset').addEventListener('click', () => { uiOff = []; store('hw-ui-off', '[]'); applyUi(); fillSettings(); });
  $('#settingsSug').addEventListener('click', () => { $('#settings').hidden = true; openSuggest(); });
  window.addEventListener('resize', layoutHud); applyUi();
  const miniEl = $('#miniMap'), miniG = miniEl.getContext('2d'); let miniT = 0;
  function drawMini() {
    if (miniEl.classList.contains('uiOff')) return;
    const g = miniG, W = 208, R = 70, k = (W / 2 - 6) / R, c0 = W / 2, X = x => c0 + (x - pos.x) * k, Z = z => c0 + (z - pos.z) * k;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.save(); g.beginPath(); g.arc(c0, c0, c0 - 2, 0, 6.2832); g.clip();
    g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W, W);
    const box = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect(X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k); };
    box(RM.hx, OUT.z0, OUT.x1, OUT.z1, 'rgba(110,170,100,0.55)');
    box(64, -92, 122, OUT.z0, 'rgba(110,170,100,0.55)'); box(NORTH.x - 4.5, -128, NORTH.x + 4.5, -92, 'rgba(200,190,160,0.8)'); g.fillStyle = 'rgba(250,252,255,0.95)'; g.beginPath(); g.arc(X(NORTH.x), Z(NORTH.sz), NORTH.sr * k, 0, 6.2832); g.fill();   /* the village, the valley trail, the snowfield */                                  /* the outdoors */
    g.fillStyle = 'rgba(120,190,225,0.9)'; g.beginPath(); g.arc(X(LAKE.x), Z(LAKE.z), LAKE.r * k, 0, 6.2832); g.fill();
    g.fillStyle = 'rgba(80,150,200,0.55)'; g.fillRect(X(SEA_X), 0, W, W);
    box(126, HILL.z1, SEA_X, OUT.z0, 'rgba(236,222,176,0.9)');                                    /* the north beach */
    { const rc = (x0, z0, x1, z1, c) => { g.fillStyle = c; g.fillRect(X(x0), Z(z0), X(x1) - X(x0), Z(z1) - Z(z0)); };                                       /* the three houses of the masters */
      rc(GOGH.x0, GOGH.z0, GOGH.x1, GOGH.z1, '#f2c230'); rc(HANOK.x0, HANOK.z0, HANOK.x1, HANOK.z1, '#4a4f56'); rc(HOKU.x0, HOKU.z0, HOKU.x1, HOKU.z1, '#c8402f'); rc(REN.x0, REN.z0, REN.x1, REN.z1, '#eeb4bd'); rc(DEGA.x0, DEGA.z0, DEGA.x1, DEGA.z1, '#b9d2ea'); rc(SEUR.x0, SEUR.z0, SEUR.x1, SEUR.z1, '#b5d070'); rc(MKT.x0, MKT.z0, MKT.x1, MKT.z1, '#4b3550'); rc(PALC.x0, PALC.z0, PALC.x1, PALC.z1, '#d9cfb8'); g.fillStyle = '#24508f'; g.beginPath(); g.ellipse(X(HOKU.wx - 5), Z(HOKU.wz + 6), 6 * k, 16 * k, 0, 0, 6.2832); g.fill();
      g.fillStyle = '#4f8f8f'; g.beginPath(); g.ellipse(X(MONET.cx), Z(MONET.cz), MONET.rx * k, MONET.rz * k, 0, 0, 6.2832); g.fill(); rc(MONET.bx0, MONET.bz - 1.6, MONET.bx1, MONET.bz + 1.6, '#3f8a5a'); }
    g.fillStyle = 'rgba(236,222,176,0.98)'; g.beginPath(); g.arc(X(ISLE.x), Z(ISLE.z), (ISLE.r + 0.8) * k, 0, 6.2832); g.fill(); g.fillStyle = 'rgba(120,180,100,0.95)'; g.beginPath(); g.arc(X(ISLE.x), Z(ISLE.z), (ISLE.r - 4.5) * k, 0, 6.2832); g.fill(); g.fillStyle = '#d8382e'; g.beginPath(); g.arc(X(ISLE.tx), Z(ISLE.tz), 2.2 * k, 0, 6.2832); g.fill();   /* the lighthouse isle */
    g.fillStyle = 'rgba(150,138,118,0.95)'; g.beginPath(); g.ellipse(X(CAVE.x), Z(CAVE.z), CAVE.r * k, CAVE.r * CAVE.k * k, 0, 0, 6.2832); g.fill(); g.fillStyle = 'rgba(70,60,110,0.95)'; g.beginPath(); g.ellipse(X(CAVE.x), Z(CAVE.z), (CAVE.r - 2) * k, (CAVE.r - 2) * CAVE.k * k, 0, 0, 6.2832); g.fill(); g.fillStyle = '#5fe6ff'; g.beginPath(); g.arc(X(CAVE.x), Z(CAVE.z), 2.4 * k, 0, 6.2832); g.fill();   /* the cave hall */
    if (pos.z < TUN.z0 + 80) {                                                                   /* the deep cave: its winding tunnel, the stream and the crystal lake (the rock all round is dark) */
      g.fillStyle = '#3a3550'; g.fillRect(0, 0, W, W); g.lineCap = 'round'; g.lineJoin = 'round';
      const path = (w, col) => { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); for (let z = TUN.z0; z >= TUN.z1; z -= 6) { const px = X(tunX(z)), pz = Z(z); if (z === TUN.z0) g.moveTo(px, pz); else g.lineTo(px, pz); } g.stroke(); };
      path(TUN.hw * 2, '#8d86a8'); g.fillStyle = '#8d86a8'; g.beginPath(); g.arc(X(TUN_EX), Z(TUN.cz), TUN.cr * k, 0, 6.2832); g.fill(); path(1.6, '#5fe6ff'); g.fillStyle = '#5fe6ff'; g.beginPath(); g.arc(X(TUN_EX), Z(TUN.cz - 2), 6 * k, 0, 6.2832); g.fill();
      g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(X(tunX(TUN.z0)), Z(TUN.z0), 3 * k, 0, 6.2832); g.fill(); g.lineCap = 'butt'; }
    g.fillStyle = 'rgba(205,184,138,0.9)'; g.fillRect(X(85) - 8 * k, Z(-50), 16 * k, 50 * k); g.fillRect(X(92) - 8 * k, Z(0), 16 * k, 112 * k);   /* the two long roads */
    box(-RM.hx, -RM.hz, RM.hx, RM.hz, 'rgba(138,74,71,0.55)');                                    /* the central hall */
    box(-GG.hw, GGZ, GG.hw, GGS, 'rgba(138,74,71,0.4)');                                           /* the grand gallery */
    box(ATELIER.x - ATELIER.w / 2, ATELIER.z - ATELIER.d / 2, ATELIER.x + ATELIER.w / 2, ATELIER.z + ATELIER.d / 2, 'rgba(160,120,70,0.7)');
    box(SCULPT.x - SCULPT.w / 2, SCULPT.z - SCULPT.d / 2, SCULPT.x + SCULPT.w / 2, SCULPT.z + SCULPT.d / 2, 'rgba(225,220,205,0.95)');
    PLACES.forEach(pl => { const px = X(pl.x), pz = Z(pl.z); if (Math.hypot(px - c0, pz - c0) > c0 + 4) return; g.fillStyle = PCOL[catOf(pl)]; g.beginPath(); g.arc(px, pz, 3.2, 0, 6.2832); g.fill(); });
    if (goal) { const tx = X(goal.x), tz = Z(goal.z); g.strokeStyle = '#f3a31a'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(c0, c0); g.lineTo(tx, tz); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(tx, tz, 6, 0, 6.2832); g.stroke(); }
    remotes.forEach(r => { g.fillStyle = '#2b6fd6'; g.beginPath(); g.arc(X(r.x), Z(r.z), 3.4, 0, 6.2832); g.fill(); });
    g.translate(c0, c0); g.rotate(Math.PI - heading);                    /* an arrow that points the way I face (north up) */
    g.fillStyle = '#e0453a'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  miniEl.addEventListener('click', () => { if (!started || pad.open || watch.open) return; placesTab = 'map'; MV.s = 1; MV.ox = MV.oy = 0; renderPlaces(); $('#places').hidden = false; drawPlacesMap(); });
  function renderPlaces() {
    const list = $('#placesList'); list.textContent = ''; const evPin = $('#evPin'); evPin.textContent = '';
    const tabs = $('#placesTabs'); tabs.textContent = '';
    [['all', '전체'], ['ex', '전시관'], ['wings', '🖼 명화관'], ['out', '야외'], ['mk', '화실·쉼터'], ['map', '🗺 지도'], ['sea', '🌊 바다·동굴'], ['east', '🏮 동양 구역'], ['west', '🎨 화가 마을']].forEach(t => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (placesTab === t[0] ? ' on' : ''); b.textContent = t[1];
      b.addEventListener('click', () => { placesTab = t[0]; renderPlaces(); }); tabs.appendChild(b);
    });
    $('#placesMap').hidden = $('#mapZoom').hidden = placesTab !== 'map'; list.hidden = placesTab === 'map';
    if (placesTab === 'map') drawPlacesMap();
    if (placesTab === 'wings') {
      const WG = window.MUSEUM_WINGS || [], CT = window.MUSEUM_CATALOG || [];
      WG.forEach((wg, k) => {
        const row = document.createElement('div'); row.className = 'roomRow wing'; row.style.borderLeftColor = '#' + (wg.wall || 0x8c7a5a).toString(16).padStart(6, '0');
        const strip = document.createElement('div'), mine = CT.slice(k * 4, k * 4 + 4); strip.className = 'strip';
        mine.forEach(c => {
          const cv = document.createElement('canvas'); cv.className = 'mini'; cv.width = cv.height = 120; strip.appendChild(cv); const g = cv.getContext('2d'); g.fillStyle = '#efe9dc'; g.fillRect(0, 0, 120, 120);
          catImage(c, im => { try { const q = Math.min(112 / im.naturalWidth, 112 / im.naturalHeight), w = im.naturalWidth * q, h = im.naturalHeight * q; g.drawImage(im, (120 - w) / 2, (120 - h) / 2, w, h); } catch (e) {} });
        });
        const left = document.createElement('div'); left.className = 'l';
        const nm = document.createElement('div'); nm.className = 'n'; nm.textContent = wg.name; left.appendChild(nm);
        const ct = document.createElement('div'); ct.className = 'c'; ct.textContent = wg.note + ' · ' + mine.length + '점'; left.appendChild(ct);
        const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn primary'; bt.textContent = '이 전시구역으로 가기';
        bt.addEventListener('click', () => goPlace({ name: wg.name, x: 0, z: wingZ(k) - 4, h: Math.PI, pitch: 0.2 }));
        row.appendChild(strip); row.appendChild(left); row.appendChild(bt); list.appendChild(row);
      });
    }
    if (placesTab !== 'map' && (placesTab === 'all' || placesTab === 'ex')) {
      const pl = EVENT_PLACE, row = document.createElement('div'); row.className = 'roomRow evRow'; evPin.appendChild(row);
      const left = document.createElement('div'); left.className = 'l'; const nm = document.createElement('div'); nm.className = 'n'; nm.textContent = pl.name; left.appendChild(nm);
      const ct = document.createElement('div'); ct.className = 'c'; ct.textContent = pl.note; left.appendChild(ct);
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn primary'; bt.textContent = '가기'; bt.addEventListener('click', () => goPlace(pl));
      row.appendChild(left); row.appendChild(bt);
    }
    PLACES.forEach(pl => {
      const row = document.createElement('div'); row.className = 'roomRow'; const pc = catOf(pl), TH = { sea: ['바닷가', '등대 섬', '동굴 갤러리', '수정 호수', '호숫가'], east: ['도토리 궁', '등불 야시장', '호쿠사이 파도관'], west: ['고흐의 노란 집', '모네의 정원', '르누아르의 무도회', '드가의 발레 무대', '쇠라의 점묘 공원'] }; if (TH[placesTab] ? TH[placesTab].indexOf(pl.name) < 0 : (placesTab !== 'all' && placesTab !== 'map' && placesTab !== pc)) row.hidden = true;
      const left = document.createElement('div'); left.className = 'l';
      const nm = document.createElement('div'); nm.className = 'n'; nm.textContent = pl.name;
      const tg = document.createElement('span'); tg.className = 'catTag ' + pc; tg.textContent = PCAT[pc]; nm.appendChild(tg);
      const ct = document.createElement('div'); ct.className = 'c'; ct.textContent = pl.note;
      left.appendChild(nm); left.appendChild(ct);
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn primary'; bt.textContent = '가기';
      bt.addEventListener('click', () => goPlace(pl));
      row.appendChild(left); row.appendChild(bt); list.appendChild(row);
    });
  }
