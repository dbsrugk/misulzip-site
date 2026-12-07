  /* ---------- saving & my works (db, private to each person) ---------- */
  let dbNS = null, uid = null, myCol_ = null, works = [];
  async function initData() {
    try {
      if (!window.claude || !window.claude.use) return;
      const res = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!res[0] || !res[1]) return;
      const id = await res[1].id();
      if (!id) return;
      dbNS = res[0]; uid = id; myCol_ = dbNS.collection('data/users/' + uid);
      galCol = dbNS.collection('gallery');
      galCol.orderBy('at', 'desc').limit(150).onSnapshot(snap => {
        setExhibits(snap.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(w => w.kind === 'exhibit' && w.w > 0 && w.h > 0 && w.w <= 2000 && w.h <= 2000));
      }, () => {});
      try { if (window.hwasil.admin) window.hwasil.admin.check().then(ok => { adminOn = ok; paintAdmin(); }); } catch (e) {}
      myCol_.orderBy('at', 'desc').limit(30).onSnapshot(snap => {
        works = snap.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(w => w.kind === 'work' && Array.isArray(w.strokes) && w.w > 0 && w.h > 0);
        $('#worksCount').textContent = String(works.length);
        if (!$('#works').hidden) renderWorks();
      }, () => {});
    } catch (e) {}
  }
  /* The server measures the stored jsonb text (", " and ": " are padded), limit 260000 bytes. */
  const DOC_MAX = 250000;
  function jsonbSize(d) { return new Blob([JSON.stringify(d).replace(/,/g, ', ').replace(/":/g, '": ')]).size; }
  function simplify(p, tol, q) {                   /* Douglas-Peucker on a flat [x,y,...] list, keeps the ends; the pressure list q (if any) is thinned the same way and returned as .q */
    const n = p.length / 2; if (n < 3) { const r0 = p.slice(); if (q) r0.q = q.slice(); return r0; }
    const keep = new Uint8Array(n); keep[0] = 1; keep[n - 1] = 1;
    const st = [[0, n - 1]];
    while (st.length) {
      const [a, b] = st.pop(); if (b - a < 2) continue;
      const ax = p[a * 2], ay = p[a * 2 + 1], bx = p[b * 2], by = p[b * 2 + 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-9;
      let md = -1, mi = -1;
      for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (p[i * 2] - ax) - dx * (p[i * 2 + 1] - ay)) / L; if (d > md) { md = d; mi = i; } }
      if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
    }
    const out = [], oq = []; for (let i = 0; i < n; i++) if (keep[i]) { out.push(p[i * 2], p[i * 2 + 1]); if (q) oq.push(q[i]); }
    if (q) out.q = oq;
    return out;
  }
  /* returns { doc, tol } that fits the server limit, thinning the lines only as much as needed; null if hopeless */
  function fitDoc(doc) {
    const tols = [0, 0.6, 1, 1.6, 2.4, 3.5, 5, 8];
    for (let i = 0; i < tols.length; i++) {
      const d = tols[i] ? Object.assign({}, doc, { strokes: doc.strokes.map(q => { const sp = simplify(q.p, tols[i], q.q && q.q.length * 2 === q.p.length ? q.q : null); const o = { k: q.k, c: q.c, w: q.w, p: Array.from(sp) }; if (sp.q) o.q = sp.q; return o; }) }) : doc;
      if (jsonbSize(d) <= DOC_MAX) return { doc: d, tol: tols[i] };
    }
    return null;
  }
  function pointsOf(strokes) { let n = 0; strokes.forEach(s => { n += s.p.length / 2; }); return n; }
  /* a small question card: showCard(text, note, [[id, label, primary, fn], ...]) */
  function showCard(text, note, buttons) {
    $('#exAskText').textContent = text; $('#exAskNote').textContent = note || ''; $('#exAskNote').hidden = !note;
    const box = $('#exAskBtns'); box.textContent = '';
    buttons.forEach(b => { const e = document.createElement('button'); e.type = 'button'; e.id = b[0]; e.className = 'btn' + (b[2] ? ' primary' : ''); e.textContent = b[1]; e.addEventListener('click', () => { $('#exAsk').hidden = true; b[3](); }); box.appendChild(e); });
    $('#exAsk').hidden = false;
  }
  /* "hang it" has two ways: let the studio choose an empty frame, or walk there and choose it myself */
  function askExhibit(w) {
    showCard('이 그림을 전시하시겠습니까?', '알아서 걸기는 가까운 전시관의 빈 액자에 바로 걸어요. 직접 고르면 원하는 방과 액자를 정할 수 있어요. 먼저 건 사람이 그 액자의 주인이에요.', [
      ['exAuto', '알아서 걸기', true, () => autoHang(w)],
      ['exManual', '직접 고르기', false, () => { closePad(); startHang(w); renderPlaces(); $('#places').hidden = false; }],   /* leave the easel, then pick a frame (the places list helps to walk there) */
      ['exNo', '나중에', false, () => {}]]);
  }
  const AUTO_ROOMS = ['gallery', 'annex', 'westa', 'westb', 'garden', 'orchard', 'cave', 'sea', 'palace', 'goghv', 'monetv', 'renoirv', 'degasv', 'seuratv', 'hokuv', 'studio'];
  function autoCandidates() {
    const SR = { m: 0, l: 1, s: 2 };
    return slots.filter(q => !q.ex && !q.ev).sort((a, b) =>
      AUTO_ROOMS.indexOf(a.room) - AUTO_ROOMS.indexOf(b.room) || SR[a.size] - SR[b.size] || a.y - b.y ||
      Math.hypot(pos.x - a.x, pos.z - a.z) - Math.hypot(pos.x - b.x, pos.z - b.z));
  }
  async function autoHang(w) {
    if (!galCol || !myCol_) { toast('이 화면에서는 전시할 수 없어요.'); return; }
    closePadIfOpen();
    toast('걸 자리를 찾는 중…', 2000);
    const list = autoCandidates();
    for (let i = 0; i < Math.min(5, list.length); i++) {
      const r = await hangAt(w, list[i], { quiet: true });
      if (r === 'ok') {
        const sl = list[i];
        showCard(ROOM_NAME[sl.room] + '에 걸었어요!', '지금 가서 볼까요? 내 자리는 다른 사람이 바꿀 수 없어요.', [
          ['exGo', '보러 가기', true, () => walkToSlot(sl)], ['exStay', '괜찮아요', false, () => {}]]);
        return;
      }
      if (r !== 'taken') return;                          /* any other problem was already explained */
    }
    toast('빈 액자를 찾지 못했어요. 직접 골라서 걸어 보세요.', 5000);
  }
  function closePadIfOpen() { if (pad.open) closePad(); }
  function walkToSlot(sl) {                               /* stand four steps in front of the frame, facing it */
    const nx = Math.sin(sl.ry), nz = Math.cos(sl.ry), h = Math.atan2(-nx, -nz);
    const pl = { name: ROOM_NAME[sl.room], x: sl.x + nx * 4, z: sl.z + nz * 4, h: h, pitch: 0.2 };
    if (window.__hwInstant) { snapTo(pl); return; }
    myEasel = -1; mySeat = -1; goal = { x: pl.x, z: pl.z, place: pl, stuck: 0 };
    toast('액자 앞으로 걸어가요. 조이스틱을 움직이면 멈춰요', 3000);
  }
  async function save() {
    if (pad.saving) return;
    if (!pad.strokes.length) { setStatus('먼저 그림을 그려 주세요.', true); return; }
    if (!dbNS || !myCol_) { setStatus('이 화면에서는 저장할 수 없어요.', true); return; }
    let title = sanitize($('#padTitle').value).slice(0, 24);
    if (!title) { const d = new Date(); title = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 그림'; $('#padTitle').value = title; }
    const prev = pad.id ? works.find(q => q.id === pad.id) : null;
    let doc = { kind: 'work', title: title, w: pad.W, h: pad.H, at: Date.now(), n: pad.strokes.length, strokes: pad.strokes.map(s => (s.q && s.q.length * 2 === s.p.length ? { k: s.k, c: s.c, w: s.w, p: s.p, q: s.q } : { k: s.k, c: s.c, w: s.w, p: s.p })) };
    if (prev && prev.exh) { doc.exh = true; doc.er = prev.er; doc.es = prev.es; if (prev.sl) doc.sl = prev.sl; }
    const fit = fitDoc(doc);
    if (!fit) { setStatus('그림이 너무 커서 저장할 수 없어요. 일부를 되돌리거나 지운 뒤 다시 눌러 주세요.', true); return; }
    doc = fit.doc; const thinned = fit.tol > 0;
    pad.saving = true; $('#padSave').disabled = true; setStatus('저장하는 중…');
    try {
      const ref = pad.id ? myCol_.doc(pad.id) : myCol_.doc();
      await ref.set(doc);
      if (doc.exh && galCol) { try { const ed = exhibitDoc(doc, ref.id); if (doc.sl) { ed.slot = doc.sl; await galCol.doc(uid + '_' + ref.id).hang(doc.sl, ed); strokeCache.set(uid + '_' + ref.id + ':' + ed.at, ed.strokes); } else await galCol.doc(uid + '_' + ref.id).set(ed); } catch (e) {} }
      pad.id = ref.id; pad.dirty = false; pad.confirmClose = false; $('#padClose').textContent = '닫기';
      setStatus(thinned ? '저장했어요. 그림이 커서 선을 조금 단순하게 줄였어요. 내 그림 목록에서 다시 열 수 있어요.' : '저장했어요. 내 그림 목록에서 다시 열 수 있어요.');
      finishEasel(); funOnSave(title);
      if (!doc.exh && galCol) askExhibit(Object.assign({ id: ref.id }, doc));            /* just saved a work that is not on a wall yet: offer to hang it */
    } catch (e) {
      const c = e && e.code;
      if (c === 'quota_exceeded') setStatus('저장 공간이 가득 찼어요. 내 그림에서 안 쓰는 그림을 지워 주세요.', true);
      else if (c === 'invalid_argument') setStatus('저장하지 못했어요. 그림 내용을 확인하고 다시 눌러 주세요.', true);
      else if (c === 'too_big') setStatus('그림이 너무 커서 저장할 수 없어요. 일부를 되돌리거나 지운 뒤 다시 눌러 주세요.', true);
      else if (c === 'bad_code') setStatus('입장 코드가 바뀌었어요. 새로고침하고 새 코드로 들어와 주세요.', true);
      else setStatus('저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.', true);
    }
    pad.saving = false; $('#padSave').disabled = false;
  }
  $('#padSave').addEventListener('click', save);

  const ROOM_NAME = { museum: '대회랑', gallery: '신진 작가관', annex: '별관', westa: '서쪽 전시관 1', westb: '서쪽 전시관 2', garden: '야외 전시 정원', orchard: '꽃길 정원', palace: '도토리 궁', goghv: '고흐의 노란 집', monetv: '모네의 정원', hokuv: '호쿠사이 파도관', renoirv: '르누아르의 무도회', degasv: '드가의 발레 무대', seuratv: '쇠라의 점묘 공원', cave: '동굴 갤러리', sea: '바닷속 갤러리', gogh: '고흐의 노란 집', monet: '모네의 정원', hokusai: '호쿠사이 파도관', hanok: '도토리 궁 본전', studio: '화실' };
  const SIZE_NAME = { s: '작은', m: '보통', l: '큰' };
  async function takeDown(ex) {                           /* only the owner's own frames: the server checks it too */
    if (!galCol) return;
    try {
      await galCol.doc(ex.id).delete();
      if (myCol_ && ex.workId) { try { await myCol_.doc(ex.workId).update({ exh: false }); } catch (e) {} }
      toast('전시를 내렸어요.', 2500);
    } catch (e) { toast('내리지 못했어요. 잠시 뒤 다시 해 주세요.', 4000); }
  }
  async function exhibit(w, on) {                         /* on = false: take my work down */
    if (!galCol || !myCol_) { toast('이 화면에서는 전시할 수 없어요.'); return; }
    try { await galCol.doc(galId(w.id)).delete(); await myCol_.doc(w.id).update({ exh: false }); toast('전시를 내렸어요.'); }
    catch (e) { toast('내리지 못했어요. 잠시 뒤 다시 해 주세요.', 4000); }
  }
  /* first come, first served: a frame belongs to whoever hung something there first; only that person can move or take it down */
  function updateBanner() {
    const b = $('#hangBanner'); $('#hangRow').hidden = !pendingHang;
    if (pendingHang) b.textContent = '"' + (pendingHang.title || '제목 없음') + '" 걸 빈 액자를 눌러 주세요  ✕';
  }
  function startHang(w) {
    pendingHang = w; updateBanner(); $('#works').hidden = true; $('#hang').hidden = true;
    toast('걸고 싶은 빈 액자를 눌러 주세요. 전시관, 별관, 야외 정원, 화실 어디든 좋아요.', 7000);
  }
  $('#hangBanner').addEventListener('click', () => { pendingHang = null; updateBanner(); toast('걸기를 취소했어요.', 2000); });
  async function hangAt(w, sl, opts) {                    /* returns 'ok', 'taken' (somebody was first) or 'fail' */
    const quiet = !!(opts && opts.quiet);
    if (!galCol || !myCol_) { toast('이 화면에서는 전시할 수 없어요.'); return 'fail'; }
    const ed = exhibitDoc(Object.assign({}, w, { er: sl.room, es: sl.size }), w.id); ed.slot = sl.id;
    if (jsonbSize(ed) > 258000) { toast('그림이 너무 커서 전시할 수 없어요.'); return 'fail'; }
    pendingHang = null; updateBanner();
    try {
      const gid = galId(w.id); await galCol.doc(gid).hang(sl.id, ed);
      strokeCache.set(gid + ':' + ed.at, ed.strokes);
      try { await myCol_.doc(w.id).update({ exh: true, er: sl.room, es: sl.size, sl: sl.id, removed: false }); } catch (e) {}
      if (!quiet) toast(ROOM_NAME[sl.room] + '에 걸었어요! 내 자리는 다른 사람이 바꿀 수 없어요.', 5000);
      juice('hang', sl.x, sl.y, sl.z); missionMark('hang'); firstMark('hang'); return 'ok';
    } catch (e) {
      const c = e && e.code;
      if (c === 'slot_taken') { try { if (window.hwasil.refresh) window.hwasil.refresh('gallery'); } catch (x) {} if (!quiet) toast('방금 다른 분이 먼저 걸었어요. 다른 빈 액자를 골라 주세요.', 6000); return 'taken'; }
      toast(c === 'removed_banned' ? '관리자가 내렸던 작품이라 다시 걸 수 없어요.' : c === 'quota_exceeded' ? '전시는 한 사람당 20점까지예요. 다른 그림을 먼저 내려 주세요.' : '전시하지 못했어요. 잠시 뒤 다시 해 주세요.', 6000);
      return 'fail';
    }
  }
