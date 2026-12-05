  /* ---------- live drawing: stream my strokes, watch other people's ---------- */
  let myPeer = null, pumpT = 0, streamT = 0, boardAcc = 0;
  const boards = {}, lastWant = {}, sendQ = [];
  function qEmit(topic, data) {
    if (!roomNS) return;
    sendQ.push([topic, data]);
    if (!pumpT) pumpT = setTimeout(pump, 0);
  }
  function pump() {
    pumpT = 0;
    const it = sendQ.shift();
    if (!it || !roomNS) { sendQ.length = 0; return; }
    roomNS.emit(it[0], it[1]).catch(function () {});
    if (sendQ.length) pumpT = setTimeout(pump, 40);
  }
  function emitStroke(c, idx) {
    if (pad.easel < 0 || !roomNS) return;
    let o = pad.sentOff;
    if (o >= c.p.length) return;
    while (o < c.p.length) {
      const part = c.p.slice(o, o + 400);
      qEmit('ds', { e: pad.easel, s: idx, k: c.k, c: c.c, w: c.w, o: o, p: part, q: c.q && c.q.length * 2 === c.p.length ? c.q.slice(o / 2, (o + part.length) / 2) : undefined });
      o += part.length;
    }
    pad.sentOff = o;
  }
  function scheduleStream() {
    if (streamT || pad.easel < 0 || !roomNS) return;
    streamT = setTimeout(() => { streamT = 0; if (pad.cur) emitStroke(pad.cur, pad.strokes.length); }, 120);
  }
  function emitCount() {
    if (pad.easel < 0) return;
    qEmit('dn', { e: pad.easel, n: pad.strokes.length, W: pad.W, H: pad.H });
  }
  function enqueueFull(to) {
    const e = pad.easel;
    if (e < 0 || !roomNS) return;
    const extra = to ? { to: to } : {};
    qEmit('dn', Object.assign({ e: e, n: 0, W: pad.W, H: pad.H }, extra));
    const all = pad.cur ? pad.strokes.concat([pad.cur]) : pad.strokes;
    all.forEach((s, i) => {
      let o = 0;
      do {
        const part = s.p.slice(o, o + 400);
        qEmit('ds', Object.assign({ e: e, s: i, k: s.k, c: s.c, w: s.w, o: o, p: part, q: s.q && s.q.length * 2 === s.p.length ? s.q.slice(o / 2, (o + part.length) / 2) : undefined }, extra));
        o += part.length;
      } while (o < s.p.length);
    });
  }
  function requestBoard(e) {
    const now = performance.now();
    if (!roomNS || (lastWant[e] && now - lastWant[e] < 3000)) return;
    lastWant[e] = now;
    roomNS.emit('dwant', { e: e }).catch(function () {});
  }
  function onDraw(msg) {
    const d = msg.data;
    if (msg.isMe || !d || typeof d !== 'object') return;
    if (d.to && d.to !== myPeer) return;
    const e = d.e;
    if (!Number.isInteger(e) || e < 0 || e >= easels.length) return;
    if (msg.topic === 'dl') { gotHeart(e, d.n); return; }
    if (msg.topic === 'dwant') {
      if (pad.open && pad.easel === e) enqueueFull(msg.peer);
      return;
    }
    let b = boards[e];
    if (msg.topic === 'dn') {
      const W = Number(d.W), H = Number(d.H), n = Number(d.n);
      if (!(W >= 100 && W <= 4000 && H >= 100 && H <= 4000 && Number.isInteger(n) && n >= 0)) return;
      if (!b || b.owner !== msg.peer || b.w !== W || b.h !== H) b = boards[e] = { w: W, h: H, strokes: [], owner: msg.peer, ok: true, dirty: true };
      if (n <= b.strokes.length) { b.strokes.length = n; b.ok = true; }
      else { b.ok = false; requestBoard(e); }
      b.dirty = true;
      return;
    }
    if (msg.topic !== 'ds') return;
    if (!b || b.owner !== msg.peer || !b.ok) { requestBoard(e); return; }
    const s = Number(d.s), o = Number(d.o);
    if (!Number.isInteger(s) || !Number.isInteger(o) || s < 0 || o < 0 || !Array.isArray(d.p) || d.p.length > 800) return;
    if (s > b.strokes.length || b.strokes.length > 2000) { b.ok = false; requestBoard(e); return; }
    let st = b.strokes[s];
    if (!st) {
      if (o !== 0) { b.ok = false; requestBoard(e); return; }
      const k = d.k === 'b' || d.k === 'e' || d.k === 'f' ? d.k : 'p';
      const c = typeof d.c === 'string' && /^#[0-9a-fA-F]{6}$/.test(d.c) ? d.c : '#1c1a18';
      st = { k: k, c: c, w: clamp(Number(d.w) || 6, 1, 80), p: [] };
      if (Array.isArray(d.q)) st.q = [];
      b.strokes[s] = st;
    }
    const len = st.p.length;
    if (o > len) { b.ok = false; requestBoard(e); return; }
    const skip = len - o;
    if (skip < d.p.length) {
      if (len + d.p.length - skip > 10000) return;
      const hasQ = Array.isArray(d.q) && d.q.length * 2 === d.p.length && Array.isArray(st.q) && st.q.length * 2 === len;
      for (let i = skip; i < d.p.length; i++) { const v = Number(d.p[i]); st.p.push(isFinite(v) ? clamp(v, -50, 5000) : 0); if (hasQ && i % 2 === 0) { const qv = Number(d.q[i / 2]); st.q.push(isFinite(qv) ? clamp(Math.round(qv), 1, 100) : 50); } }
      if (!hasQ) st.q = undefined;
      b.dirty = true;
    }
  }

  /* hearts: a watcher can send a heart while someone draws; the painter sees them float up (and a heart appears over their head in the world) */
  let padLikes = 0, likeAt = 0;
  function floatHeart(layerSel, name) {
    const layer = $(layerSel); if (!layer || layer.children.length > 8) return;
    const h = document.createElement('span'); h.className = 'heart'; h.textContent = '♥';
    if (name) { const sm = document.createElement('small'); sm.textContent = name; h.appendChild(sm); }
    h.style.left = (6 + Math.random() * 66) + '%'; layer.appendChild(h); setTimeout(() => h.remove(), 2300);
  }
  function gotHeart(e, name) {
    name = sanitize(String(name || '')).slice(0, 10);
    if (pad.open && pad.easel === e) { padLikes++; $('#padLikes').textContent = '♥ ' + padLikes; $('#padLikes').hidden = false; floatHeart('#padHearts', name); }
    if (watch.open && watch.e === e) floatHeart('#watchHearts', name);
    const r = remoteAt(e), em = EMOTES.find(q => q.id === 'heart'); if (r && em) startEmote(r.av, em);
  }
  /* watching someone draw */
  const watch = { open: false, e: -1 };
  let watchInfo = '';
  function remoteAt(e) { let f = null; remotes.forEach(r => { if (r.e === e) f = r; }); return f; }
  function openWatch(e) {
    resetJoy();
    watch.open = true; watch.e = e; watchInfo = '';
    $('#watch').hidden = false; sitBtn.hidden = true;
    updateWatchInfo();
    requestAnimationFrame(fitWatch);
    if (!boards[e]) requestBoard(e);
  }
  function updateWatchInfo() {
    const r = remoteAt(watch.e), b = boards[watch.e];
    const title = r ? r.name + '님이 그리는 중' : (watch.e + 1) + '번 이젤';
    const status = r ? (b && b.ok ? '실시간으로 보고 있어요' : '그림을 불러오는 중…') : (b ? '그리기를 마쳤어요. 마지막 모습이에요.' : '지금은 아무도 그리고 있지 않아요.');
    if (title + status === watchInfo) return;
    watchInfo = title + status;
    $('#watchTitle').textContent = title; $('#watchStatus').textContent = status;
  }
  function fitWatch() {
    const b = boards[watch.e], W = b ? b.w : 4, H = b ? b.h : 3;
    const board = $('#watchBoard'), aw = board.clientWidth - 14, ah = board.clientHeight - 14;
    if (aw < 20 || ah < 20) return;
    const k = Math.min(aw / W, ah / H), cw = Math.floor(W * k), ch = Math.floor(H * k);
    const dpr = Math.min(window.devicePixelRatio || 1, 2), c = $('#watchCanvas');
    c.style.width = cw + 'px'; c.style.height = ch + 'px';
    c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr);
    paintWork(c, b || { w: 4, h: 3, strokes: [] }, '#ece6d9');
  }
  $('#watchLike').addEventListener('click', () => {
    const now = performance.now(); if (now - likeAt < 350) return; likeAt = now;
    if (!remoteAt(watch.e)) { toast('지금은 그리고 있는 사람이 없어요.', 2500); return; }
    floatHeart('#watchHearts', myName); qEmit('dl', { e: watch.e, n: myName });
  });
  $('#watchClose').addEventListener('click', () => { watch.open = false; watch.e = -1; $('#watch').hidden = true; });

