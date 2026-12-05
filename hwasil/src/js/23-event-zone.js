  /* ---------- event zone: upload a photo of your own picture to a golden frame ---------- */
  const ev = { sl: null, img: null, w: 0, h: 0 };
  const evMine = () => exhibits.find(e => e.ev && e.owner === uid) || null;
  const evMsg = (t, ok) => { const m = $('#evMsg'); m.textContent = t || ''; m.style.color = ok ? '#2f6f3a' : ''; };
  function evOpen(sl) {
    if (!galCol) { toast('이 화면에서는 올릴 수 없어요.', 3000); return; }
    ev.sl = sl; ev.img = null; $('#evPrev').hidden = true; $('#evGo').disabled = true; evMsg('');
    const mine = evMine();
    $('#evNote').innerHTML = '<b>@dotori_museum</b> 을 팔로우하고, 올린 뒤 인스타에 인증하면 릴스에 소개돼요.<br>사진은 JPG·PNG, 5MB 이하 · 한 사람당 1점이에요.' + (mine ? '<br><b>이미 올린 작품이 있어요.</b> 새로 올리면 먼저 올린 작품(“' + (mine.title || '제목 없음').replace(/[<>&]/g, '') + '”)은 내려가요.' : '');
    $('#evTitle').value = ''; try { $('#evArtist').value = localStorage.getItem('hw-evartist') || ''; } catch (e) { $('#evArtist').value = ''; }
    $('#evUp').hidden = false;
  }
  $('#evClose').addEventListener('click', () => { $('#evUp').hidden = true; });
  $('#evUp').addEventListener('click', e => { if (e.target === $('#evUp')) $('#evUp').hidden = true; });
  $('#evPick').addEventListener('click', () => { $('#evFile').value = ''; $('#evFile').click(); });
  function evShrink(im) {                                    /* the longest side 1100 px, JPEG; smaller until the picture fits the server's size limit */
    let side = 1100, q = 0.8;
    for (let i = 0; i < 8; i++) {
      const k = Math.min(1, side / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(40, Math.round(im.naturalWidth * k)), h = Math.max(40, Math.round(im.naturalHeight * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h);
      const d = c.toDataURL('image/jpeg', q); if (d.length <= 215000) return { d: d, w: w, h: h, c: c };
      if (q > 0.5) q -= 0.1; else side = Math.round(side * 0.8);
    }
    return null;
  }
  $('#evFile').addEventListener('change', () => {
    const f = $('#evFile').files && $('#evFile').files[0]; if (!f) return;
    if (!/^image\/(jpeg|png)$/.test(f.type)) { evMsg('JPG 또는 PNG 사진만 올릴 수 있어요.'); return; }
    if (f.size > 5 * 1024 * 1024) { evMsg('사진이 너무 커요. 5MB 이하로 올려 주세요.'); return; }
    evMsg('사진을 줄이는 중…', true);
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      const r = evShrink(im); if (!r) { evMsg('이 사진은 줄일 수 없어요. 다른 사진을 골라 주세요.'); return; }
      ev.img = r.d; ev.w = r.w; ev.h = r.h;
      const pv = $('#evPrev'); pv.width = Math.min(r.w, 360); pv.height = Math.round(pv.width * r.h / r.w); pv.getContext('2d').drawImage(r.c, 0, 0, pv.width, pv.height); pv.hidden = false;
      $('#evGo').disabled = false; evMsg('좋아요! 제목과 이름을 적고 걸어 주세요.', true);
    };
    im.onerror = () => { URL.revokeObjectURL(url); evMsg('사진을 열 수 없어요. 다른 사진을 골라 주세요.'); };
    im.src = url;
  });
  $('#evGo').addEventListener('click', async () => {
    if (!ev.img || !ev.sl || !galCol) return;
    const title = $('#evTitle').value.trim().slice(0, 14) || '제목 없음', artist = $('#evArtist').value.trim().slice(0, 20) || '이름 없는 작가';
    try { localStorage.setItem('hw-evartist', artist); } catch (e) {}
    $('#evGo').disabled = true; evMsg('걸고 있어요…', true);
    const sl = ev.sl, gid = uid + '_ev', mine = evMine();
    const ed = { kind: 'exhibit', ev: 1, owner: uid, workId: 'ev', artist: artist, title: title, room: 'annex', size: sl.size, w: ev.w, h: ev.h, at: Date.now(), slot: sl.id, strokes: [{ k: 'img', d: ev.img }] };
    if (jsonbSize(ed) > 258000) { evMsg('사진이 너무 커서 걸 수 없어요. 다른 사진을 골라 주세요.'); $('#evGo').disabled = false; return; }
    try {
      if (mine && mine.id) { try { await galCol.doc(mine.id).delete(); } catch (e) {} }
      await galCol.doc(gid).hang(sl.id, ed);
      strokeCache.set(gid + ':' + ed.at, ed.strokes);
      try { if (window.hwasil.refresh) window.hwasil.refresh('gallery'); } catch (e) {}
      $('#evUp').hidden = true; toast('🎁 이벤트존에 걸었어요! 인스타에 인증하면 릴스에 소개돼요 (@dotori_museum)', 7000);
    } catch (e) {
      const c = e && e.code; $('#evGo').disabled = false;
      if (c === 'slot_taken') { try { if (window.hwasil.refresh) window.hwasil.refresh('gallery'); } catch (x) {} evMsg('방금 다른 분이 먼저 걸었어요. 다른 금빛 액자를 눌러 주세요.'); }
      else evMsg(c === 'removed_banned' ? '관리자가 내렸던 사진이라 다시 걸 수 없어요.' : c === 'quota_exceeded' ? '전시는 한 사람당 20점까지예요.' : '걸지 못했어요. 잠시 뒤 다시 해 주세요.');
    }
  });
  function openHangPicker(sl) {
    const list = $('#hangList'); list.textContent = '';
    $('#hangName').textContent = ROOM_NAME[sl.room] + '의 ' + SIZE_NAME[sl.size] + ' 빈 액자예요. 걸 그림을 골라 주세요.';
    if (!works.length) { $('#hangName').textContent = '먼저 이젤에서 그림을 그려 저장해 주세요. 저장한 그림을 이 액자에 걸 수 있어요.'; }
    works.forEach(w => {
      const b = document.createElement('button'); b.type = 'button';
      const c = document.createElement('canvas'); c.width = 160; c.height = Math.max(60, Math.min(200, Math.round(160 * w.h / w.w))); try { paintWork(c, w, '#ece6d9'); } catch (e) {}
      const t = document.createElement('span'); t.textContent = (w.exh ? '(전시 중) ' : '') + (w.title || '제목 없음');
      b.appendChild(c); b.appendChild(t);
      b.addEventListener('click', () => { $('#hang').hidden = true; hangAt(w, sl); });
      list.appendChild(b);
    });
    $('#hang').hidden = false;
  }
  /* crop for the exhibit: a rectangle of a fixed shape that can be moved and shrunk; saved on the work as crop = {x,y,w,h} in drawing units */
  const cropSt = { work: null, r: 0, s: 1, cx: 0, cy: 0, drag: null };
  function cropRect() {
    const w = cropSt.work, a = cropSt.r || w.w / w.h;
    let rw = a >= w.w / w.h ? w.w : w.h * a, rh = a >= w.w / w.h ? w.w / a : w.h;
    rw *= cropSt.s; rh *= cropSt.s;
    return { x: clamp(cropSt.cx - rw / 2, 0, w.w - rw), y: clamp(cropSt.cy - rh / 2, 0, w.h - rh), w: rw, h: rh };
  }
  function drawCrop() {
    const w = cropSt.work, cv = $('#cropCv'), k = Math.min(600 / w.w, 440 / w.h);
    cv.width = Math.round(w.w * k); cv.height = Math.round(w.h * k);
    try { paintWork(cv, w, '#ece6d9'); } catch (e) {}
    const r = cropRect(), g = cv.getContext('2d');
    g.fillStyle = 'rgba(36,32,28,0.55)';
    g.fillRect(0, 0, cv.width, r.y * k); g.fillRect(0, (r.y + r.h) * k, cv.width, cv.height - (r.y + r.h) * k);
    g.fillRect(0, r.y * k, r.x * k, r.h * k); g.fillRect((r.x + r.w) * k, r.y * k, cv.width - (r.x + r.w) * k, r.h * k);
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(r.x * k, r.y * k, r.w * k, r.h * k);
  }
  function openCrop(w) {
    cropSt.work = w; cropSt.r = 0; cropSt.s = 1; cropSt.cx = w.w / 2; cropSt.cy = w.h / 2;
    document.querySelectorAll('#cropSeg button').forEach(b => b.classList.toggle('on', b.dataset.r === '0'));
    $('#cropZoom').value = 100; $('#cropMsg').hidden = true; $('#cropOk').disabled = $('#cropReset').disabled = false;
    $('#works').hidden = true; $('#crop').hidden = false; drawCrop();
  }
  async function saveCrop(c) {
    const w = cropSt.work, m = $('#cropMsg'); m.hidden = false; m.className = 'empty';
    $('#cropOk').disabled = $('#cropReset').disabled = true;
    try {
      await myCol_.doc(w.id).update({ crop: c }); w.crop = c;
      if (w.exh && w.sl) await hangAt(w, { id: w.sl, room: w.er, size: w.es }, { quiet: true });    /* a hung work is hung again with the new shape */
      $('#crop').hidden = true; renderWorks(); $('#works').hidden = false;
      toast(c ? '전시용으로 잘랐어요.' + (w.exh ? ' 걸려 있는 그림도 바꿨어요.' : '') : '자르기를 없앴어요.', 3500);
    } catch (e) { m.textContent = '저장하지 못했어요. 잠시 뒤 다시 해 주세요.'; m.className = 'empty bad'; $('#cropOk').disabled = $('#cropReset').disabled = false; }
  }
  $('#cropSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cropSt.r = Number(b.dataset.r); document.querySelectorAll('#cropSeg button').forEach(x => x.classList.toggle('on', x === b)); drawCrop(); });
  $('#cropZoom').addEventListener('input', e => { cropSt.s = (Number(e.target.value) || 100) / 100; drawCrop(); });
  { const cv = $('#cropCv');
    cv.addEventListener('pointerdown', e => { cropSt.drag = { x: e.clientX, y: e.clientY, cx: cropSt.cx, cy: cropSt.cy }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => {
      const d = cropSt.drag; if (!d || !cropSt.work) return;
      const k = cv.getBoundingClientRect().width / cropSt.work.w;
      cropSt.cx = d.cx + (e.clientX - d.x) / k; cropSt.cy = d.cy + (e.clientY - d.y) / k; drawCrop();
    });
    const end = () => { cropSt.drag = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); }
  $('#cropOk').addEventListener('click', () => { const r = cropRect(); saveCrop(cropSt.r === 0 && cropSt.s === 1 ? null : { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h) }); });
  $('#cropReset').addEventListener('click', () => saveCrop(null));
  $('#cropClose').addEventListener('click', () => { $('#crop').hidden = true; $('#works').hidden = false; });
  const delArm = {};
  function renderWorks() {
    const grid = $('#worksGrid'); grid.textContent = '';
    $('#worksEmpty').hidden = works.length > 0;
    works.forEach(w => {
      const item = document.createElement('div'); item.className = 'work';
      const c = document.createElement('canvas'); c.width = 240; c.height = Math.max(60, Math.min(320, Math.round(240 * w.h / w.w)));
      paintWork(c, w, '#ece6d9'); item.appendChild(c);
      const t = document.createElement('div'); t.className = 't'; t.textContent = w.title || '제목 없음'; item.appendChild(t);
      const d = document.createElement('div'); d.className = 'd'; d.textContent = new Date(w.at || 0).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }); item.appendChild(d);
      if (w.exh) { const bg = document.createElement('div'); bg.className = 'badge'; bg.textContent = '전시 중'; item.appendChild(bg); } else if (w.removed) { const bg = document.createElement('div'); bg.className = 'badge'; bg.textContent = '관리자가 내렸어요'; item.appendChild(bg); }
      const acts = document.createElement('div'); acts.className = 'acts';
      const b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'btn primary'; b1.textContent = '이어 그리기';
      b1.addEventListener('click', () => {
        $('#works').hidden = true;
        const ei = (nearIdx >= 0 && !occupied(nearIdx)) ? nearIdx : -1;
        if (ei >= 0) { sitAt(ei); }
        openPad({ work: w, easel: ei });
      });
      const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn'; b2.textContent = '삭제';
      b2.addEventListener('click', async () => {
        if (!delArm[w.id]) {
          delArm[w.id] = setTimeout(() => { delete delArm[w.id]; b2.textContent = '삭제'; b2.classList.remove('danger'); }, 3000);
          b2.textContent = '정말 삭제'; b2.classList.add('danger'); return;
        }
        clearTimeout(delArm[w.id]); delete delArm[w.id];
        try { if (w.exh && galCol) { try { await galCol.doc(galId(w.id)).delete(); } catch (e) {} } await myCol_.doc(w.id).delete(); } catch (e) { b2.textContent = '삭제 실패'; }
      });
      const b3 = document.createElement('button'); b3.type = 'button'; b3.className = 'btn'; b3.textContent = w.exh ? '자리 옮기기' : '전시하기';
      b3.addEventListener('click', () => { if (w.exh) startHang(w); else askExhibit(w); });
      acts.appendChild(b1); acts.appendChild(b3);
      if (w.exh) {
        const b4 = document.createElement('button'); b4.type = 'button'; b4.className = 'btn'; b4.textContent = '전시 내리기';
        b4.addEventListener('click', async () => { b4.disabled = true; await exhibit(w, false); b4.disabled = false; });
        acts.appendChild(b4);
      }
      const b5 = document.createElement('button'); b5.type = 'button'; b5.className = 'btn'; b5.textContent = w.crop ? '자르기 고치기' : '전시용 자르기';
      b5.addEventListener('click', () => openCrop(w));
      acts.appendChild(b5);
      acts.appendChild(b2); item.appendChild(acts); grid.appendChild(item);
    });
  }
  $('#worksBtn').addEventListener('click', () => { renderWorks(); $('#renameInput').value = myName; $('#works').hidden = false; });
  $('#hangClose').addEventListener('click', () => { $('#hang').hidden = true; });
  document.querySelectorAll('#qSeg button').forEach(b => { b.classList.toggle('on', b.dataset.q === QV); b.addEventListener('click', () => { if (b.dataset.q === QV) return; store('hw-q', b.dataset.q); toast('그래픽을 바꾸고 다시 불러와요…', 3000); setTimeout(() => location.reload(), 600); }); });
  $('#nameDice').addEventListener('click', () => { $('#nameInput').value = funName(); });
  $('#renameDice').addEventListener('click', () => { $('#renameInput').value = funName(); $('#renameMsg').hidden = true; });
  $('#renameBtn').addEventListener('click', () => {
    const nm = sanitize($('#renameInput').value).slice(0, 10), m = $('#renameMsg');
    if (!nm) { m.textContent = '이름을 적어 주세요.'; m.className = 'empty bad'; m.hidden = false; return; }
    const changed = nm !== myName;
    myName = nm; store('hw-name', nm); myPlate.set(myName); pushPresence(true);
    m.textContent = '이제 "' + nm + '"(으)로 불려요.'; m.className = 'empty'; m.hidden = false;
    const hung = works.filter(w => w.exh && w.sl);
    if (!changed || !hung.length) return;
    /* hung frames keep the artist name they were hung with, so ask whether to update them too */
    const q = document.createElement('div'); q.textContent = '전시 중인 그림 ' + hung.length + '점의 화가 이름도 "' + nm + '"(으)로 바꿀까요? 그대로 두면 예전 이름이 남아요.';
    const row = document.createElement('div'); row.className = 'acts';
    const yes = document.createElement('button'); yes.type = 'button'; yes.className = 'btn primary'; yes.textContent = '전시 이름도 바꾸기';
    const no = document.createElement('button'); no.type = 'button'; no.className = 'btn'; no.textContent = '그대로 두기';
    no.addEventListener('click', () => { m.textContent = '전시 중인 그림의 이름은 그대로 뒀어요.'; });
    yes.addEventListener('click', async () => {
      yes.disabled = no.disabled = true; let ok = 0;
      for (const w of hung) { if (await hangAt(w, { id: w.sl, room: w.er, size: w.es }, { quiet: true }) === 'ok') ok++; }
      m.textContent = ok === hung.length ? '전시 중인 그림 ' + ok + '점의 이름을 바꿨어요.' : ok + '점만 바꿨어요. 나머지는 잠시 뒤 다시 해 주세요.';
    });
    row.appendChild(yes); row.appendChild(no); m.textContent = ''; m.appendChild(q); m.appendChild(row);
  });
  function paintAdmin() {
    $('#adRow').hidden = adminOn; $('#adOff').hidden = !adminOn; $('#adVault').hidden = !adminOn; $('#adSug').hidden = !adminOn; if (!adminOn) $('#adList').hidden = true;
    $('#adNote').textContent = adminOn ? '관리자 모드가 켜져 있어요. 전시된 그림을 누르면 "관리자: 내리기"가 보여요.' : '관리자 비밀번호를 넣으면, 이 기기에서 부적절한 작품을 내릴 수 있어요.';
  }
  $('#adGo').addEventListener('click', async () => {
    const m = $('#adMsg'); m.hidden = false; m.className = 'empty'; m.textContent = '확인하는 중…';
    let ok = false; try { ok = await window.hwasil.admin.login($('#adPw').value); } catch (e) {}
    adminOn = ok; $('#adPw').value = ''; paintAdmin();
    m.textContent = ok ? '관리자 모드를 켰어요.' : '비밀번호가 맞지 않아요.'; m.className = ok ? 'empty' : 'empty bad';
  });
  $('#adOff').addEventListener('click', () => { window.hwasil.admin.logout(); adminOn = false; paintAdmin(); $('#adMsg').hidden = true; });
  paintAdmin();
  /* vault of works the admin took down: look at them, or allow one to be hung again */
  async function loadVault() {
    const box = $('#adList'); box.hidden = false; box.textContent = '불러오는 중…';
    let list = null; try { list = await window.hwasil.admin.removed(); } catch (e) {}
    if (!list) { box.textContent = '보관함을 불러오지 못했어요.'; return; }
    box.textContent = '';
    if (!list.length) { box.textContent = '내린 작품이 아직 없어요.'; return; }
    list.forEach(r => {
      const row = document.createElement('div'); row.className = 'nameRow';
      const t = document.createElement('span'); t.className = 'empty'; t.style.flex = '1';
      t.textContent = (r.title || '제목 없음') + ' · ' + (r.artist || '') + ' · ' + new Date(r.at).toLocaleDateString('ko-KR');
      const v = document.createElement('button'); v.className = 'btn'; v.type = 'button'; v.textContent = '보기';
      v.addEventListener('click', async () => {
        try { const d = await window.hwasil.admin.removedGet(r.id); if (d) { $('#works').hidden = true; $('#settings').hidden = true; openViewer(d); } } catch (e) { toast('불러오지 못했어요.', 2500); }
      });
      const u = document.createElement('button'); u.className = 'btn'; u.type = 'button'; u.textContent = '다시 허용';
      u.addEventListener('click', async () => {
        try { await window.hwasil.admin.unban(r.id); toast('다시 걸 수 있게 했어요.', 2500); loadVault(); } catch (e) { toast('처리하지 못했어요.', 2500); }
      });
      row.append(t, v, u); box.appendChild(row);
    });
  }
  $('#adVault').addEventListener('click', loadVault);
  async function loadSuggestions() {
    const box = $('#adList'); box.hidden = false; box.textContent = '불러오는 중…';
    let list = null; try { list = await window.hwasil.admin.suggestions(); } catch (e) {}
    if (!list) { box.textContent = '건의를 불러오지 못했어요.'; return; }
    box.textContent = '';
    if (!list.length) { box.textContent = '아직 건의가 없어요.'; return; }
    list.forEach(q => {
      const row = document.createElement('div'); row.className = 'nameRow'; row.style.marginBottom = '6px';
      const t = document.createElement('span'); t.className = 'empty'; t.style.flex = '1'; t.style.whiteSpace = 'pre-wrap'; t.style.textDecoration = q.done ? 'line-through' : 'none';
      t.textContent = (q.nm || '익명') + ' · ' + new Date(q.at).toLocaleString('ko-KR') + '\n' + q.body;
      const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = q.done ? '되돌리기' : '처리됨';
      b.addEventListener('click', async () => { try { await window.hwasil.admin.suggestionDone(q.id, !q.done); loadSuggestions(); } catch (e) { toast('처리하지 못했어요.', 2500); } });
      row.append(t, b); box.appendChild(row);
      /* an answer goes back to the sender only; notes sent before answers existed carry no sender and cannot be answered */
      const rp = document.createElement('div'); rp.className = 'adReply';
      if (q.can === false) { const n = document.createElement('span'); n.className = 'empty'; n.textContent = '↳ 답변 기능이 생기기 전에 온 건의라 답장을 보낼 수 없어요.'; rp.appendChild(n); }
      else if (q.can) { const ta = document.createElement('textarea'); ta.maxLength = 500; ta.placeholder = '이 친구에게만 보이는 답변 (500자까지)'; ta.value = q.reply || '';
        const sb2 = document.createElement('button'); sb2.className = 'btn primary'; sb2.type = 'button'; sb2.textContent = q.reply ? (q.seen ? '답변 고치기 (읽음)' : '답변 고치기') : '답변 보내기';
        sb2.addEventListener('click', async () => { sb2.disabled = true; try { await window.hwasil.admin.suggestionReply(q.id, ta.value); toast(ta.value.trim() ? '답변을 보냈어요.' : '답변을 지웠어요.', 2500); loadSuggestions(); } catch (e) { sb2.disabled = false; toast('답변을 보내지 못했어요.', 2500); } });
        rp.append(ta, sb2); }
      if (rp.firstChild) box.appendChild(rp);
    });
  }
  $('#adSug').addEventListener('click', loadSuggestions);
  /* the suggestion box: a note goes to the owner's database; visitors cannot read anyone's note */
  /* my own notes with the owner's answers under them; nobody else can read these */
  async function loadMySuggestions(mark) {
    let list = null; try { list = await window.hwasil.mySuggestions(); } catch (e) {}
    const wrap = $('#suggestMine'), box = $('#suggestMineList'); if (!list || !list.length) { wrap.hidden = true; return list; }
    wrap.hidden = false; box.textContent = '';
    const day = d => { try { return new Date(d).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }); } catch (e) { return ''; } };
    list.forEach(q => { const it = document.createElement('div'); it.className = 'sugItem';
      const a = document.createElement('div'); a.className = 'sugQ'; const s1 = document.createElement('small'); s1.textContent = '내가 보낸 건의 · ' + day(q.at); a.append(s1, document.createTextNode(q.body)); it.appendChild(a);
      if (q.reply) { const r = document.createElement('div'); r.className = 'sugA' + (q.seen ? '' : ' new'); const s2 = document.createElement('small'); s2.textContent = '도토리지기의 답변 · ' + day(q.reply_at) + (q.seen ? '' : ' · 새 답변'); r.append(s2, document.createTextNode(q.reply)); it.appendChild(r); }
      else { const w = document.createElement('div'); w.className = 'sugWait'; w.textContent = '답변을 기다리는 중이에요'; it.appendChild(w); }
      box.appendChild(it); });
    if (mark && list.some(q => q.reply && !q.seen)) { window.hwasil.suggestionsSeen(); sugBadge(false); }
    return list; }
  function sugBadge(on) { ['#moreSug', '#settingsSug', '#suggestOpen'].forEach(k => { const e = document.querySelector(k); if (e) e.classList.toggle('sugDot', !!on); }); }
  /* once after coming in: if an answer is waiting, say so */
  async function checkSugReply() { let list = null; try { list = await window.hwasil.mySuggestions(); } catch (e) {} if (list && list.some(q => q.reply && !q.seen)) { sugBadge(true); toast('📮 보낸 건의에 답변이 왔어요! 「더보기 → 건의함」에서 볼 수 있어요', 6000); } }
  window.__sugCheck = checkSugReply;
  function openSuggest() { $('#places').hidden = true; $('#suggestMsg').hidden = true; $('#suggest').hidden = false; loadMySuggestions(true); if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => $('#suggestText').focus(), 50); }
  $('#suggestOpen').addEventListener('click', openSuggest);
  $('#suggestClose').addEventListener('click', () => { $('#suggest').hidden = true; });
  $('#suggestText').addEventListener('input', () => { $('#suggestCount').textContent = $('#suggestText').value.length + ' / 500'; });
  $('#suggestSend').addEventListener('click', async () => {
    const tx = $('#suggestText').value.trim(), m = $('#suggestMsg'); if (!tx) { m.hidden = false; m.className = 'empty bad'; m.textContent = '내용을 적어 주세요.'; return; }
    $('#suggestSend').disabled = true; m.hidden = false; m.className = 'empty'; m.textContent = '보내는 중…';
    try { await window.hwasil.suggest(myName, tx); $('#suggestText').value = ''; $('#suggestCount').textContent = '0 / 500'; m.textContent = '고마워요! 건의가 전달됐어요. 답변이 오면 여기서 볼 수 있어요.'; toast('건의가 전달됐어요. 고마워요 💌', 3000); loadMySuggestions(false); }
    catch (e) { m.className = 'empty bad'; m.textContent = e && e.code === 'quota_exceeded' ? '지금 건의가 많아요. 잠시 뒤에 다시 보내 주세요.' : '보내지 못했어요. 잠시 뒤에 다시 해 주세요.'; }
    $('#suggestSend').disabled = false;
  });
  $('#worksClose').addEventListener('click', () => { $('#works').hidden = true; });
  $('#works').addEventListener('click', e => { if (e.target === $('#works')) $('#works').hidden = true; });

