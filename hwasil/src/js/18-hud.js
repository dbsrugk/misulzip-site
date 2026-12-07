  /* ---------- HUD ---------- */
  let toastTimer = 0;
  function toast(text, ms) { const t = $('#toast'); t.textContent = text; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms || 5000); }
  const sitBtn = $('#sitBtn');
  let nearIdx = -1, benchNear = -1, sitTarget = null, viewTarget = null;
  const remotes = new Map();
  function occupied(i) { let o = false; remotes.forEach(r => { if (r.e === i) o = true; }); return o; }
  function updateSitBtn() {
    if (!started || pad.open || watch.open) { sitBtn.hidden = true; return; }
    if (mySeat >= 0) {
      nearIdx = -1; sitBtn.hidden = false; sitBtn.disabled = false; sitBtn.dataset.mode = 'flip'; sitTarget = null;   /* about me: it stays at a fixed spot below the avatar instead of following the camera */
      sitBtn.textContent = '🔄 반대쪽 보기'; return;
    }
    let best = -1, bd = 3.8;
    easels.forEach(e => { const d = Math.hypot(pos.x - e.sit.x, pos.z - e.sit.z); if (d < bd) { bd = d; best = e.idx; } });
    nearIdx = best;
    let nb = -1, nbd = Math.min(bd, 3.0);
    if (!goal) benches.forEach((b, bi) => { for (let side = 0; side < 2; side++) { const q = seatXY(bi, side), d = Math.hypot(pos.x - q.x, pos.z - q.z); if (d < nbd && !seatTaken(bi * 2 + side)) { nbd = d; nb = bi * 2 + side; } } });
    if (nb >= 0) {
      nearIdx = -1; benchNear = nb; sitBtn.hidden = false; sitBtn.disabled = false; sitBtn.dataset.mode = 'bench'; { const bb = benches[nb >> 1]; sitTarget = { x: bb.x, y: 2.4, z: bb.z }; }
      sitBtn.textContent = benches[nb >> 1].low ? '🧺 돗자리에 앉기' : '🪑 벤치에 앉기'; return;
    }
    if (best < 0) { sitBtn.hidden = true; return; }
    sitBtn.hidden = false;
    const occ = occupied(best);
    sitBtn.disabled = false; { const ee = easels[best]; sitTarget = { x: ee.sit.x, y: 2.2, z: ee.sit.z }; }
    sitBtn.dataset.mode = occ ? 'watch' : 'sit';
    sitBtn.textContent = occ ? (best + 1) + '번 이젤 구경하기' : (best + 1) + '번 이젤에 앉기';
  }
  const viewBtn = $('#viewBtn'), viewerEl = $('#viewer');
  let nearSlot = null;
  function updateViewBtn() {
    if (!started || pad.open || watch.open || !viewerEl.hidden || !$('#exAsk').hidden) { viewBtn.hidden = true; return; }
    const canHang = !!pendingHang || works.some(w => !w.exh);
    let best = null, bd = 1e9;
    slots.forEach(sl => {
      if (!sl.ex && !canHang) return;
      const d = Math.hypot(pos.x - sl.x, pos.z - sl.z, (sl.ex ? 0 : (sl.y || 4) - 2) * 0.35) / (4.5 + sl.D);       /* an empty frame: the lower (eye-level) one wins */
      if (d < 1 && d < bd) { bd = d; best = sl; }
    });
    nearSlot = best; viewBtn.hidden = !best; viewTarget = best ? { x: best.x, y: best.ex ? (best.y || 3) : (best.y || 3), z: best.z } : null;
    if (best) viewBtn.textContent = best.reserved ? '작품 이야기 듣기' : best.ex ? '작품 크게 보기' : best.ev ? '🎁 사진 올리기' : (pendingHang ? '여기에 걸기' : '내 그림을 여기에 걸기');
  }
  /* the gallery list only carries summaries; the lines of a work are fetched when I come close (or open it), then kept for a while */
  const strokeCache = new Map(), loadingEx = new Map();
  const exKey = ex => ex.id + ':' + ex.at;
  function ensureStrokes(ex) {
    const k = exKey(ex);
    if (Array.isArray(ex.strokes)) { strokeCache.set(k, ex.strokes); return preImg(ex.strokes); }
    if (strokeCache.has(k)) { const v = strokeCache.get(k); strokeCache.delete(k); strokeCache.set(k, v); return preImg(v); }
    if (loadingEx.has(k)) return loadingEx.get(k);
    if (!galCol) return Promise.reject(new Error('no db'));
    const pr = galCol.doc(ex.id).get().then(d => {
      const st = d && Array.isArray(d.strokes) ? d.strokes : null; if (!st) throw new Error('empty');
      strokeCache.set(k, st); while (strokeCache.size > 80) strokeCache.delete(strokeCache.keys().next().value);
      return preImg(st);
    }).finally(() => loadingEx.delete(k));
    loadingEx.set(k, pr); return pr;
  }
  let lodT = 0;
  function slotLOD() {
    if (!started) return;
    slots.forEach(sl => {
      if (!sl.reserved) return;
      const d = Math.hypot(pos.x - sl.x, pos.z - sl.z);
      if (!sl.live && d < 70) drawCat(sl); else if (sl.live && d > 110) { sl.live = false; releaseSlot(sl, true); }
    });
    if (!galCol) return;
    const want = [];
    slots.forEach(sl => {
      if (!sl.ex) return;
      const d = Math.hypot(pos.x - sl.x, pos.z - sl.z);
      if (sl.live && d > 80) { sl.live = false; sl.exFull = null; releaseSlot(sl, true); }
      else if (!sl.live && !sl.busy && d < 55 && (sl.retryAt || 0) < performance.now()) want.push([d, sl]);
    });
    want.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < want.length && loadingEx.size + i < 3; i++) {
      const sl = want[i][1], ex = sl.ex, key = sl.key; sl.busy = true;
      ensureStrokes(ex).then(st => { sl.busy = false; if (sl.key !== key) return; sl.exFull = Object.assign({}, ex, { strokes: st }); sl.live = true; drawSlot(sl, sl.exFull); },
        () => { sl.busy = false; sl.retryAt = performance.now() + 8000; });
    }
  }
  /* the masterpieces: a card with the docent's story, and a placeholder (or the picture, when the catalogue has one) on the frame */
  function wrapLines(x, text, maxW) {
    const out = []; let line = '';
    Array.from(String(text)).forEach(ch => { const t = line + ch; if (x.measureText(t).width > maxW && line) { out.push(line); line = ch.trim() ? ch : ''; } else line = t; });
    if (line) out.push(line); return out;
  }
  function catImage(c, cb) {
    if (!c.img) return;
    if (c._im && c._im.complete && c._im.naturalWidth) { cb(c._im); return; }
    if (!c._im) { c._im = new Image(); c._im.crossOrigin = 'anonymous'; c._im.src = c.img; }
    c._im.addEventListener('load', () => cb(c._im), { once: true });
  }
  function drawCat(sl) {
    const c = sl.cat; drawSlot(sl, sl.ex);                  /* canvases + label (title and artist) */
    const cv = sl.cv, x = cv.getContext('2d'), W = cv.width, H = cv.height;
    x.fillStyle = '#f3ecdb'; x.fillRect(0, 0, W, H); x.strokeStyle = '#cbbf9f'; x.lineWidth = Math.max(3, W / 80); x.strokeRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9);
    x.fillStyle = '#5a4b36'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fs = Math.max(16, Math.round(W / 11)); x.font = fs + 'px ' + FONT;
    const lines = wrapLines(x, c.title, W * 0.78), top = H * 0.46 - (lines.length * fs * 1.2) / 2;
    lines.forEach((ln, i) => x.fillText(ln, W / 2, top + (i + 0.5) * fs * 1.2));
    x.fillStyle = '#8f8368'; x.font = Math.round(fs * 0.55) + 'px ' + FONT; x.fillText(c.artist, W / 2, H * 0.80); x.fillText('작품 사진을 준비하고 있어요', W / 2, H * 0.88);
    sl.tex.needsUpdate = true; sl.live = true;
    catImage(c, im => {                                     /* the picture itself, fitted into the frame */
      if (!sl.cv || sl.cat !== c) return;
      const ctx = sl.cv.getContext('2d'); ctx.fillStyle = '#f6f1e6'; ctx.fillRect(0, 0, sl.cv.width, sl.cv.height);
      const k = Math.min(sl.cv.width / im.naturalWidth, sl.cv.height / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k;
      ctx.drawImage(im, (sl.cv.width - dw) / 2, (sl.cv.height - dh) / 2, dw, dh); sl.tex.needsUpdate = true;
    });
  }
  /* artwork view: the picture big, the description under it, and a button that reads it aloud (the phone's own Korean voice) */
  const art = { z: 1, tx: 0, ty: 0, ptr: new Map(), g: null, gen: 0, on: false };
  /* the docent "talks" like Animal Crossing: a quick, bright blip for every syllable, pitched by the letters (no real voice, so it sounds the same on every phone) */
  const ttsOk = !!(window.AudioContext || window.webkitAudioContext);
  let artCtx = null;
  function artSpeakStop() {
    art.gen++; art.on = false;
    clearTimeout(art.endT); clearInterval(art.revT);
    if (art.full != null) { $('#artText').textContent = art.full; art.full = null; }                    /* stopped or finished: the whole text is back */
    try { if (art.master) { art.master.disconnect(); art.master = null; } } catch (e) {}
    $('#artSpeak').textContent = '🔊 도슨트 듣기';
  }
  function artSpeak(text, blurb) {
    artSpeakStop();
    try {
      if (!artCtx) artCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (artCtx.state === 'suspended' && artCtx.resume) artCtx.resume();
    } catch (e) { return; }
    const gen = art.gen, ctx = artCtx, master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); art.master = master;
    let t = ctx.currentTime + 0.12;
    const chars = Array.from(text), marks = [], pre = chars.length - Array.from(blurb || '').length;
    art.full = blurb || ''; if (blurb) $('#artText').textContent = '';                       /* the description starts blank and appears as it is read */
    chars.forEach((ch, i) => {
      const code = ch.charCodeAt(0);
      if (i >= pre) marks.push(t);
      if (/[.!?。]/.test(ch)) { t += 0.38; return; }
      if (/[,，·]/.test(ch)) { t += 0.2; return; }
      if (/\s/.test(ch)) { t += 0.07; return; }
      let semi;
      if (code >= 0xac00 && code <= 0xd7a3) { const n = code - 0xac00; semi = (Math.floor(n / 588) * 3 + Math.floor((n % 588) / 28) * 5) % 13; }
      else semi = code % 9;
      const f0 = 420 * Math.pow(2, semi / 12) * (/\?/.test(text.slice(i, i + 12)) && i > chars.length - 12 ? 1.12 : 1);   /* a bright, high, child-like register */
      const dur = 0.085, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o2.type = 'sine';
      o.frequency.setValueAtTime(f0 * 0.93, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.07, t + dur);
      o2.frequency.setValueAtTime(f0 * 2.01, t); o2.frequency.exponentialRampToValueAtTime(f0 * 2.15, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32, t + 0.012); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(g); o2.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.02); o2.start(t); o2.stop(t + dur + 0.02);
      t += 0.098;
    });
    art.on = true; $('#artSpeak').textContent = '⏹ 멈추기';
    if (blurb) { const bch = Array.from(blurb); art.revT = setInterval(() => { const now = ctx.currentTime; let n = 0; while (n < marks.length && marks[n] <= now + 0.02) n++; $('#artText').textContent = bch.slice(0, n).join(''); }, 50); }
    art.endT = setTimeout(() => { if (gen === art.gen) artSpeakStop(); }, (t - ctx.currentTime) * 1000 + 300);
  }
  function artApply() {
    if (art.z <= 1.01) { art.z = 1; art.tx = art.ty = 0; }
    const im = $('#artImg'), w = im.clientWidth * (art.z - 1) / 2, h = im.clientHeight * (art.z - 1) / 2;
    art.tx = clamp(art.tx, -w - 30, w + 30); art.ty = clamp(art.ty, -h - 30, h + 30);
    im.style.transform = art.z === 1 ? '' : 'translate(' + art.tx.toFixed(1) + 'px,' + art.ty.toFixed(1) + 'px) scale(' + art.z.toFixed(3) + ')';
    $('#artZoomOff').hidden = art.z === 1;
  }
  function artCenter() { const r = $('#artImg').getBoundingClientRect(); return { x: r.left + r.width / 2 - art.tx, y: r.top + r.height / 2 - art.ty }; }
  function artZoomAbout(mx, my, z1, from) {
    const f = from || { z: art.z, tx: art.tx, ty: art.ty, c: artCenter(), mx: mx, my: my };
    const vx = (f.mx - f.c.x - f.tx) / f.z, vy = (f.my - f.c.y - f.ty) / f.z;
    art.z = clamp(z1, 1, 5); art.tx = mx - f.c.x - vx * art.z; art.ty = my - f.c.y - vy * art.z; artApply();
  }
  function openArt(c) {
    $('#artTitle').textContent = c.title; $('#artMeta').textContent = c.artist + ' · ' + c.year + (c.place ? ' · ' + c.place : '') + (c.w && c.h ? ' · 실제 크기 가로 ' + c.w + ' × 세로 ' + c.h + 'cm' : '');
    $('#artText').textContent = c.blurb || '';
    art.z = 1; art.tx = art.ty = 0; art.ptr.clear(); art.g = null; artApply();
    const im = $('#artImg'), none = $('#artNone'); none.hidden = true; im.hidden = false; im.removeAttribute('src');
    if (c.img) { im.onerror = () => { im.hidden = true; none.hidden = false; none.textContent = '작품 사진을 불러오지 못했어요.'; }; im.alt = c.title; im.src = c.img; }
    else { im.hidden = true; none.hidden = false; none.textContent = c.blurb && !c.w ? '조각은 전시관에서 직접 둘러보며 감상해요 🙂' : '작품 사진은 곧 걸려요'; }
    $('#artSpeak').hidden = !ttsOk; $('#artSpeak').onclick = () => { if (art.on) artSpeakStop(); else artSpeak(c.blurb || c.title, c.blurb || ''); };
    $('#artSpeak').textContent = '🔊 도슨트 듣기'; $('#art').hidden = false;
    document.querySelector('#art .artInfo').scrollTop = 0;
    funOnArt(c);
  }
  function closeArt() { artSpeakStop(); $('#art').hidden = true; }
  $('#artClose').addEventListener('click', closeArt);
  $('#artZoomOff').addEventListener('click', () => { art.z = 1; artApply(); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#art').hidden) closeArt(); });
  { const wr = $('#artWrap');
    wr.addEventListener('pointerdown', e => {
      art.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (art.ptr.size === 2) { const a = Array.from(art.ptr.values()); art.g = { two: true, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, z: art.z, tx: art.tx, ty: art.ty, c: artCenter(), mx: (a[0].x + a[1].x) / 2, my: (a[0].y + a[1].y) / 2 }; }
      else if (art.ptr.size === 1 && art.z > 1) art.g = { x: e.clientX, y: e.clientY, tx: art.tx, ty: art.ty };
      try { wr.setPointerCapture(e.pointerId); } catch (x) {}
    });
    wr.addEventListener('pointermove', e => {
      if (!art.ptr.has(e.pointerId)) return; art.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const g = art.g; if (!g) return;
      if (g.two && art.ptr.size >= 2) { const a = Array.from(art.ptr.values()); artZoomAbout((a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2, g.z * (Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1) / g.d, g); }
      else if (!g.two) { art.tx = g.tx + e.clientX - g.x; art.ty = g.ty + e.clientY - g.y; artApply(); }
    });
    ['pointerup', 'pointercancel'].forEach(ev => wr.addEventListener(ev, e => { art.ptr.delete(e.pointerId); if (art.ptr.size < 2) art.g = null; }));
    wr.addEventListener('wheel', e => { e.preventDefault(); artZoomAbout(e.clientX, e.clientY, art.z * Math.exp(-clamp(e.deltaY, -400, 400) * 0.002)); }, { passive: false });
  }
  function showDocent(sl) { firstMark('see'); missionMark('see', sl && sl.cat);
    const c = sl.cat; if (!c) return;
    rxSlot = sl; buildRx($('#rxBarA')); loadRx(sl);
    openArt(c);
  }
  function showWork(ex) {                                 /* open the big view; fetch the lines first when they are not here yet */
    if (Array.isArray(ex.strokes) && !ex.ev) { openViewer(ex); return; }
    toast('그림을 불러오는 중…', 1500);
    ensureStrokes(ex).then(st => openViewer(Object.assign({}, ex, { strokes: st })), () => toast('그림을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.', 3000));
  }
  /* after a key merge the exhibits keep the old key in their id, so mine = my id prefix or one of my works */
  const isMine = ex => !!ex && !!uid && typeof ex.id === 'string' && (ex.id.indexOf(uid + '_') === 0 || (!!ex.workId && works.some(w => w.id === ex.workId)));
  const galId = wid => { const ex = exhibits.find(e => e.workId === wid && typeof e.id === 'string' && e.id.slice(-(wid.length + 1)) === '_' + wid); return ex ? ex.id : uid + '_' + wid; };
  let adminOn = false, pendingHang = null;
  function viewerActions(ex) {
    const box = $('#viewerAct'); box.textContent = '';
    const mk = (t, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (cls ? ' ' + cls : ''); b.textContent = t; b.addEventListener('click', fn); box.appendChild(b); return b; };
    const sure = (b, label, run) => { let arm = 0; b.addEventListener('click', () => { if (!arm) { b.dataset.t = b.textContent; b.textContent = '정말 ' + label + '?'; b.classList.add('danger'); arm = setTimeout(() => { arm = 0; b.textContent = b.dataset.t; b.classList.remove('danger'); }, 3000); return; } clearTimeout(arm); arm = 0; run(b); }); };
    if (isMine(ex)) {
      sure(mk('내리기', '', () => {}), '내릴까요', async b => { b.disabled = true; await takeDown(ex); viewerEl.hidden = true; });
      if (!ex.ev) mk('다른 자리로 옮기기', '', () => { const w = works.find(q => q.id === ex.workId); viewerEl.hidden = true; if (w) startHang(w); else toast('이 그림은 내 그림 목록에서 찾지 못했어요.', 4000); });
    } else if (adminOn) {
      sure(mk('관리자: 내리기', '', () => {}), '내릴까요', async b => {
        b.disabled = true;
        try { await window.hwasil.admin.del(ex.id); toast('관리자가 내렸어요.', 3000); } catch (e) { toast(e && e.code === 'bad_admin' ? '관리자 확인이 안 돼요. 비밀번호를 다시 넣어 주세요.' : '내리지 못했어요. 잠시 뒤 다시 해 주세요.', 5000); }
        viewerEl.hidden = true;
      });
    }
  }
  function openViewer(ex) {
    viewerActions(ex);
    rxSlot = slots.find(q => q.ex === ex || (q.ex && ex && q.ex.id === ex.id)) || null; $('#rxBarV').hidden = !rxSlot; if (rxSlot) { buildRx($('#rxBarV')); loadRx(rxSlot); }
    const c = $('#viewerCanvas'), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mw = window.innerWidth - 56, mh = window.innerHeight - 170, sc = Math.max(0.1, Math.min(mw / ex.w, mh / ex.h));
    const cw = Math.round(ex.w * sc), ch = Math.round(ex.h * sc);
    c.style.width = cw + 'px'; c.style.height = ch + 'px'; c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr);
    try { paintWork(c, ex, '#fffdf7'); } catch (e) {}
    $('#viewerCap').textContent = (ex.title || '제목 없음') + ' · ' + (ex.artist || '화가');
    viewerEl.hidden = false;
  }
  viewBtn.addEventListener('click', () => { if (!nearSlot) return; if (nearSlot.reserved) showDocent(nearSlot); else if (nearSlot.ex) showWork(nearSlot.ex); else frameTap(nearSlot); });
  $('#viewerClose').addEventListener('click', () => { viewerEl.hidden = true; });
  viewerEl.addEventListener('click', e => { if (e.target === viewerEl) viewerEl.hidden = true; });
  const savedCode = (window.hwasil && window.hwasil.savedCode()) || '';
  if (savedCode) { $('#codeInput').value = savedCode; $('#codeField').hidden = true; }
  function codeMsg(t) { const m = $('#codeMsg'); m.textContent = t; m.hidden = !t; }
  let entering = false;
  function sendPing() { try { if (window.hwasil && window.hwasil.ping) window.hwasil.ping(myName); } catch (e) {} }
  $('#startBtn').addEventListener('click', async () => {
    if (started || entering) return;
    if (!window.hwasil) { codeMsg('화실 서버를 불러오지 못했어요. 새로고침해 주세요.'); return; }
    const code = $('#codeInput').value;
    if (!code.trim()) { $('#codeField').hidden = false; codeMsg('입장 코드를 넣어 주세요. 초대해 준 사람에게 물어보면 돼요.'); $('#codeInput').focus(); return; }
    entering = true; $('#startBtn').disabled = true; $('#startBtn').textContent = '확인하는 중…'; codeMsg('');
    let ok = false;
    try { ok = await window.hwasil.enter(code); } catch (e) { ok = null; }
    entering = false; $('#startBtn').disabled = false; $('#startBtn').textContent = '입장하기';
    if (ok === null) { $('#intro').hidden = false; codeMsg('연결이 안 돼요. 인터넷을 확인하고 다시 눌러 주세요.'); return; }
    if (!ok) { $('#intro').hidden = false; $('#codeField').hidden = false; codeMsg('코드가 맞지 않아요. 한 번 더 확인해 주세요.'); $('#codeInput').select(); return; }
    const nm = sanitize($('#nameInput').value).slice(0, 10);
    if (nm) { myName = nm; store('hw-name', nm); myPlate.set(myName); }
    started = true; store('hw-first', JSON.stringify(FIRST)); setTimeout(firstDraw, 6000); backTrap(); setTimeout(() => { try { checkSugReply(); } catch (e) {} }, 9000);
    /* a link ending in #건의 (the one in the owner's new-note mail) opens the admin's note list straight away; without the admin password it stops at the password box */
    if (/^#(건의|sug)$/.test(decodeURIComponent(location.hash || ''))) setTimeout(() => { try { $('#gearBtn').click(); const b = $('#adBox'); b.open = true; b.scrollIntoView({ block: 'center' }); const g = $('#adSug'); if (!g.hidden) g.click(); else $('#adPw').focus(); } catch (e) {} }, 1500); $('#intro').hidden = true; store('hw-in', '1'); music.unlock(); setTimeout(() => music.hint(), 1600);
    setTimeout(() => { if (!store('hw-fame')) { store('hw-fame', '1'); toast('🏆 아래 「더보기」의 「명예의 전당」에서 인기 작품을 보고 바로 찾아갈 수 있어요', 6000); } }, 5000);   /* remembered: a reload goes straight back in */
    pushPresence(true);
    sendPing(); setInterval(() => { if (!document.hidden) sendPing(); }, 240000);   /* visit log for the daily report */
    toast('정면 큰 문은 미술관, 동쪽 문 밖은 그림 그리는 화실이에요', 7000);
  });
  $('#nameInput').value = myName;
  sitBtn.addEventListener('click', () => {
    if (sitBtn.dataset.mode === 'flip') { if (mySeat >= 0) { heading += Math.PI; camYaw += Math.PI; } return; }
    if (sitBtn.dataset.mode === 'bench') { if (benchNear >= 0 && mySeat < 0) { sitBench(benchNear); } return; }
    if (nearIdx < 0) return;
    if (occupied(nearIdx)) openWatch(nearIdx); else sit(nearIdx);
  });

