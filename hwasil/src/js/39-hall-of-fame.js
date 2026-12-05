  /* ---------- hall of fame: the most-reacted works, one tap to walk to them ---------- */
  const fame = { tab: 'work', seq: 0, cache: {}, thumbs: {} };
  function standFor(sl) {                               /* a spot in front of a frame, facing it */
    const fx = Math.sin(sl.ry), fz = Math.cos(sl.ry);
    for (const d of [sl.D + 2.4, sl.D + 1.4, 3.4, 2.4]) { const x = sl.x + fx * d, z = sl.z + fz * d; if (walkable(x, z)) return { x: x, z: z, h: sl.ry + Math.PI }; }
    return { x: sl.x + fx * 3, z: sl.z + fz * 3, h: sl.ry + Math.PI };
  }
  function fameItems(tab) {
    if (tab === 'work') return slots.filter(q => !q.reserved && q.ex).map(q => ({ key: 'w:' + q.ex.id, work: q.ex, title: q.ex.title || '제목 없는 그림', sub: (q.ex.artist || '이름 없는 화가') + ' · ' + (ROOM_NAME[q.room] || ''), at: q.ex.at || 0, pl: Object.assign({ name: q.ex.title || '그림', pitch: 0.3 }, standFor(q)) }));
    if (tab === 'art') return slots.filter(q => q.reserved && q.cat).map((q, i) => ({ key: 'c:' + q.cat.id, cat: q.cat, title: q.cat.title, sub: (q.cat.artist || '') + (ROOM_NAME[q.room] ? ' · ' + ROOM_NAME[q.room] : ''), at: -i, pl: Object.assign({ name: q.cat.title, pitch: 0.3 }, standFor(q)) }));
    return extraSlots.filter(q => q.cat && String(q.id).indexOf('sculpt:') === 0).map((q, i) => ({ key: 'c:' + q.cat.id, cat: q.cat, sculpt: true, title: q.cat.title, sub: '조각 전시관', at: -i, pl: { name: q.cat.title, x: q.sx, z: q.sz - q.w / 2 - 3.6, h: 0, pitch: 0.35 } }));
  }
  /* a sculpture's card shows the real 3D model, photographed once into a small picture when its card scrolls into view */
  /* the suggestion box: a red post box in the central hall */
  (function () {
    const g = new T.Group(), red = L(0xd9463b), dk = L(0x3a3430), cream = L(0xf4efe4), bx0 = -12, bz0 = 15;
    put(g, new T.Mesh(cyl(0.12, 0.14, 1.0, 8), dk), 0, 0.5, 0);
    put(g, new T.Mesh(bx(1.0, 1.1, 0.7), red), 0, 1.55, 0);
    const arc = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 1.0, 14, 1, false, 0, Math.PI), red); arc.rotation.z = Math.PI / 2; arc.rotation.y = Math.PI / 2; arc.position.set(0, 2.1, 0); g.add(arc);
    put(g, new T.Mesh(bx(0.7, 0.07, 0.04), dk), 0, 1.85, 0.36);
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const q = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const draw = () => { q.fillStyle = '#f4efe4'; q.fillRect(0, 0, 256, 96); q.strokeStyle = '#8f8368'; q.lineWidth = 5; q.strokeRect(3, 3, 250, 90); q.fillStyle = '#3a342c'; q.font = '52px "Gamja Flower", "Noto Sans KR", sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('📮 건의함', 128, 50); tex.needsUpdate = true; };
    draw(); if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', '건의함').then(draw).catch(() => {});
    put(g, new T.Mesh(new T.PlaneGeometry(0.9, 0.34), new T.MeshBasicMaterial({ map: tex })), 0, 1.35, 0.36);
    const hb = put(g, new T.Mesh(bx(1.4, 2.8, 1.2), hitMat), 0, 1.4, 0); hb.userData.spot = 'mailbox'; hitList.push(hb);
    g.position.set(bx0, 0, bz0); g.rotation.y = 0; scene.add(g); colliders.push({ x: bx0, z: bz0, r: 0.8 });
  })();
  const SCULPT_FILE = {};                    /* the pavilion shows photographs now: its cards use the picture of the work */
  let shotRT = null, shotQ = Promise.resolve();
  function sculptShot(file, cv) {
    if (!gltfLoader) return;
    const pr = (glbCache[file] = glbCache[file] || new Promise((res, rej) => gltfLoader.load('models/' + file, res, undefined, rej)));
    shotQ = shotQ.then(() => pr).then(gltf => {
      const W = cv.width, H = cv.height; shotRT = shotRT || new T.WebGLRenderTarget(W, H);
      const sc = new T.Scene(), o = gltf.scene.clone(true); sc.add(new T.HemisphereLight(0xffffff, 0x9a8b70, 0.62)); const dl = new T.DirectionalLight(0xfff4e0, 0.62); dl.position.set(3, 5, 4); sc.add(dl);
      o.traverse(m => { if (m.isMesh && m.material) { m.material = m.material.clone(); if ('metalness' in m.material) { m.material.metalness = Math.min(m.material.metalness, 0.15); m.material.roughness = Math.max(m.material.roughness, 0.65); } if (m.material.emissive && m.material.color) m.material.emissive.copy(m.material.color).multiplyScalar(0.4); } });
      const box = new T.Box3().setFromObject(o), size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3()); o.position.sub(mid); sc.add(o);
      const r = size.length() / 2, dist = r / Math.sin(15 * Math.PI / 180) * 0.92, cam = new T.PerspectiveCamera(30, W / H, dist * 0.05, dist * 4);
      cam.position.set(0.5, 0.22, 0.84).setLength(dist); cam.lookAt(0, 0, 0);
      const oc = new T.Color(), oa = renderer.getClearAlpha(); renderer.getClearColor(oc);
      renderer.setRenderTarget(shotRT); renderer.setClearColor(0xe9e2d2, 1); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(null); renderer.setClearColor(oc, oa);
      const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(shotRT, 0, 0, W, H, px);
      const id = new ImageData(W, H); for (let y = 0; y < H; y++) id.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
      cv.getContext('2d').putImageData(id, 0, 0);
    }).catch(() => {});
  }
  function whenSeen(el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { root: $('#fameList'), rootMargin: '240px' }); io.observe(el);
  }
  function fameThumb(it) {                              /* the picture itself: a friend's drawing (its lines are fetched on demand), the masterpiece's photo, or a plain tile while there is none */
    const hit = fame.thumbs[it.key]; if (hit) return hit;
    const cv = document.createElement('canvas'); cv.className = 'th'; cv.width = 320; cv.height = it.first ? 200 : 240; const g = cv.getContext('2d'); fame.thumbs[it.key] = cv;
    const tile = () => { g.fillStyle = it.sculpt ? '#e4e0d6' : '#f3ecdb'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#8f8368'; g.font = '64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.sculpt ? '🗿' : '🖼', cv.width / 2, cv.height / 2 + 4); };
    tile();
    try {
      if (it.work) ensureStrokes(it.work).then(st => { paintWork(cv, Object.assign({}, it.work, { strokes: st }), '#e9e2d2'); }).catch(() => {});
      else if (it.sculpt && it.cat && SCULPT_FILE[it.cat.id]) whenSeen(cv, () => sculptShot(SCULPT_FILE[it.cat.id], cv));
      else if (it.cat && it.cat.img) catImage(it.cat, im => { try { g.fillStyle = '#e9e2d2'; g.fillRect(0, 0, cv.width, cv.height); const k = Math.min((cv.width - 16) / im.naturalWidth, (cv.height - 16) / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h); } catch (e) {} });
    } catch (e) { tile(); }
    return cv;
  }
  function renderFame() {
    const list = $('#fameList'), tabs = $('#fameTabs'); tabs.textContent = ''; list.textContent = ''; list.className = 'grid';
    [['work', '친구들 작품'], ['art', '명화'], ['sc', '조각'], ['vote', '🗳 이달의 투표']].forEach(t => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (fame.tab === t[0] ? ' on' : ''); b.textContent = t[1];
      b.addEventListener('click', () => { fame.tab = t[0]; renderFame(); }); tabs.appendChild(b);
    });
    if (fame.tab === 'vote') { list.className = 'plain'; renderVote(list); return; }
    const items = fameItems(fame.tab), my = ++fame.seq;
    if (!items.length) { const e = document.createElement('p'); e.className = 'empty'; e.textContent = fame.tab === 'work' ? '아직 전시된 작품이 없어요. 내 그림을 걸어 보세요!' : '작품을 불러오는 중이에요.'; list.appendChild(e); return; }
    const total = k => { const c = fame.cache[k]; return c ? Object.keys(c).reduce((a, x) => a + (Number(c[x]) || 0), 0) : 0; };
    const draw = () => {
      if (my !== fame.seq) return; list.textContent = '';
      const rows = items.slice().sort((a, b) => total(b.key) - total(a.key) || b.at - a.at).slice(0, 20), top = total(rows[0].key) > 0;
      rows.forEach((it, i) => {
        const row = document.createElement('div'); row.className = 'roomRow card' + (i === 0 && top ? ' first' : ''); it.first = i === 0 && top;
        const rk = document.createElement('div'); rk.className = 'rk'; rk.textContent = top && total(it.key) > 0 ? (['🥇', '🥈', '🥉'][i] || String(i + 1)) : '·'; if (rk.textContent === '·') rk.hidden = true;
        const left = document.createElement('div'); left.className = 'l';
        const nm = document.createElement('div'); nm.className = 'n'; nm.textContent = it.title; left.appendChild(nm);
        const ct = document.createElement('div'); ct.className = 'c'; ct.textContent = it.sub; left.appendChild(ct);
        if (total(it.key)) { const rc = document.createElement('span'); rc.className = 'rc'; rc.textContent = '♥ 반응 ' + total(it.key); left.appendChild(rc); }
        const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn primary'; bt.textContent = '보러 가기';
        bt.addEventListener('click', () => { $('#fame').hidden = true; goPlace(it.pl); });
        row.appendChild(rk); row.appendChild(fameThumb(it)); row.appendChild(left); row.appendChild(bt); list.appendChild(row);
      });
    };
    draw();
    const todo = items.filter(it => !fame.cache[it.key] || Date.now() - (fame.cache[it.key].t || 0) > 60000), run = () => {
      const it = todo.shift(); if (!it) { draw(); return Promise.resolve(); }
      return Promise.resolve(window.hwasil && window.hwasil.reactions ? window.hwasil.reactions(it.key) : {}).then(r => { fame.cache[it.key] = Object.assign({}, r || {}); Object.defineProperty(fame.cache[it.key], 't', { value: Date.now(), enumerable: false }); }, () => {}).then(run);
    };
    if (todo.length) Promise.all([run(), run(), run(), run()]).then(draw);
  }
  $('#fameBtn').addEventListener('click', () => { if (!started) return; renderFame(); $('#fame').hidden = false; });
  $('#fameClose').addEventListener('click', () => { $('#fame').hidden = true; });
  $('#fame').addEventListener('click', e => { if (e.target === $('#fame')) $('#fame').hidden = true; });
  window.__fameOpen = () => { renderFame(); $('#fame').hidden = false; };
  $('#placesBtn').addEventListener('click', () => { if (!started) return; renderPlaces(); $('#places').hidden = false; });
  $('#placesClose').addEventListener('click', () => { $('#places').hidden = true; });
  $('#places').addEventListener('click', e => { if (e.target === $('#places')) $('#places').hidden = true; });
  $('#rooms').addEventListener('click', e => { if (e.target === $('#rooms')) $('#rooms').hidden = true; });
  (async function () {
    try {
      if (!window.claude || !window.claude.use) return;
      const r = await window.claude.use('room');
      if (!r) { lobbyFailed = true; updateRoomChip(); return; }
      lobby = r;
      lobby.onPeers(function (ch) {
        lobbyPeers = ch.peers; updateRoomChip();
        if (!$('#rooms').hidden) renderRooms();
        if (roomNS === lobby) syncPeers(ch.peers);
      }, function () {});
      updateRoomChip();
      await new Promise(res => setTimeout(res, 1400));
      await enterRoom(pickRoom());
    } catch (e) { lobbyFailed = !lobby; updateRoomChip(); }
  })();
  initData();

  if (document.fonts && document.fonts.load) {
    document.fonts.load('32px "Gamja Flower"', '화가이름').then(() => { myPlate.set(myName); remotes.forEach(r => r.plate.set(r.name)); }).catch(() => {});
  }

