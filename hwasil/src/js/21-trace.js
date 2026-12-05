  /* ---------- trace guide: a picture laid over the paper (not saved with the drawing) to copy by hand ---------- */
  const refCv = $('#refCanvas'), refCtx = refCv.getContext('2d');
  const ref = { img: null, edge: null, mode: 'img', op: 0.4, sc: 1, ox: 0, oy: 0, move: false };
  let refDrag = null;
  function refRect() {                                    /* where the picture is drawn, in canvas pixels */
    const W = refCv.width, H = refCv.height, src = ref.mode === 'edge' && ref.edge ? ref.edge : ref.img;
    const k = Math.min(W / src.width, H / src.height) * ref.sc, dw = src.width * k, dh = src.height * k;
    return { src: src, x: (W - dw) / 2 + ref.ox * W, y: (H - dh) / 2 + ref.oy * H, w: dw, h: dh };
  }
  function paintRef() {
    refCv.hidden = !ref.img; if (!ref.img) return;
    refCv.style.left = padCv.offsetLeft + 'px'; refCv.style.top = padCv.offsetTop + 'px'; refCv.style.width = padCv.style.width; refCv.style.height = padCv.style.height;
    if (refCv.width !== padCv.width || refCv.height !== padCv.height) { refCv.width = padCv.width; refCv.height = padCv.height; }
    const r = refRect(); refCtx.clearRect(0, 0, refCv.width, refCv.height);
    refCtx.globalAlpha = ref.op; refCtx.imageSmoothingQuality = 'high'; refCtx.drawImage(r.src, r.x, r.y, r.w, r.h); refCtx.globalAlpha = 1;
  }
  function makeEdges(img) {                               /* only the outlines of the picture (Sobel), drawn in blue: easy to trace */
    const k = Math.min(1, 800 / Math.max(img.width, img.height)), w = Math.max(8, Math.round(img.width * k)), h = Math.max(8, Math.round(img.height * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) g[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    const out = x.createImageData(w, h), o = out.data;
    for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) {
      const i = y * w + xx, gx = -g[i - w - 1] - 2 * g[i - 1] - g[i + w - 1] + g[i - w + 1] + 2 * g[i + 1] + g[i + w + 1], gy = -g[i - w - 1] - 2 * g[i - w] - g[i - w + 1] + g[i + w - 1] + 2 * g[i + w] + g[i + w + 1];
      const a = clamp((Math.sqrt(gx * gx + gy * gy) - 24) * 4, 0, 255), j = i * 4; o[j] = 31; o[j + 1] = 79; o[j + 2] = 216; o[j + 3] = a;
    }
    x.putImageData(out, 0, 0); return c;
  }
  function paintRefUi() {
    $('#refCtl').hidden = !ref.img; $('#refBtn').textContent = ref.img ? '다른 사진' : '따라 그리기';
    document.querySelectorAll('#refMode button').forEach(b => b.classList.toggle('on', b.dataset.m === ref.mode));
    $('#refMove').classList.toggle('on', ref.move); $('#refMove').textContent = ref.move ? '옮기는 중…' : '옮기기';
    $('#refOp').value = Math.round(ref.op * 100); $('#refScale').value = Math.round(ref.sc * 100);
  }
  function clearRef() { ref.img = ref.edge = null; ref.move = false; refDrag = null; paintRef(); paintRefUi(); }
  function setRefImage(img, sid) {
    const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    ref.img = c; ref.edge = makeEdges(c); ref.sid = sid || 'custom'; ref.mode = 'img'; ref.op = 0.4; ref.sc = 1; ref.ox = ref.oy = 0; ref.move = false;
    paintRef(); paintRefUi(); setStatus('참고 그림을 깔았어요. 투명도를 맞추고 그 위에 따라 그려 보세요. 내 그림에는 저장되지 않아요.');
  }
  $('#refBtn').addEventListener('click', () => { $('#refFile').value = ''; $('#refFile').click(); });
  /* at an easel near a masterpiece: one tap lays that painting under the paper to copy from */
  let nearCat = null;
  function masterNear(i) { const e = easels[i]; if (!e) return null; const fx = Math.sin(e.heading), fz = Math.cos(e.heading); let best = null, bs = 1e9;
    slots.forEach(s => { if (!s.cat || !s.cat.img) return; const dx = s.x - e.sit.x, dz = s.z - e.sit.z, d = Math.hypot(dx, dz); if (d > 16) return; const front = (dx * fx + dz * fz) / (d || 1), sc = d - front * 6; if (sc < bs) { bs = sc; best = s.cat; } }); return best; }
  function showNear() { const b = $('#refNear'); b.hidden = !nearCat || (ref.img && ref.sid === 'cat:' + (nearCat && nearCat.id)); if (nearCat) b.textContent = '🖼 「' + (nearCat.title || '앞의 명화') + '」 따라 그리기'; }
  $('#refNear').addEventListener('click', () => { const c = nearCat; if (!c) return; setStatus('명화를 불러오는 중이에요…'); catImage(c, im => { try { setRefImage(im, 'cat:' + c.id); ref.op = 0.35; paintRef(); paintRefUi(); showNear(); setStatus('「' + (c.title || '') + '」을 종이 아래에 깔았어요. 투명도를 맞추고 따라 그려 보세요. 내 그림에는 저장되지 않아요.'); } catch (er) { setStatus('명화를 불러오지 못했어요.', true); } }); });
  window.__near = () => nearCat && nearCat.id;
  $('#refFile').addEventListener('change', () => {
    const f = $('#refFile').files && $('#refFile').files[0]; if (!f) return;
    if (!/^image\//.test(f.type) || f.size > 30 * 1024 * 1024) { setStatus('사진(30MB 이하)만 불러올 수 있어요.', true); return; }
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); try { setRefImage(img); } catch (e) { setStatus('사진을 불러오지 못했어요.', true); } };
    img.onerror = () => { URL.revokeObjectURL(url); setStatus('사진을 불러오지 못했어요.', true); };
    img.src = url;
  });
  document.querySelectorAll('#refMode button').forEach(b => b.addEventListener('click', () => { ref.mode = b.dataset.m; if (ref.mode === 'edge') ref.op = Math.max(ref.op, 0.7); paintRef(); paintRefUi(); }));
  $('#refOp').addEventListener('input', () => { ref.op = clamp($('#refOp').value / 100, 0.1, 0.9); paintRef(); });
  $('#refScale').addEventListener('input', () => { ref.sc = clamp($('#refScale').value / 100, 0.4, 3); paintRef(); });
  $('#refMove').addEventListener('click', () => { ref.move = !ref.move; paintRefUi(); if (ref.move) setStatus('그림판을 끌어서 참고 그림을 옮겨요. 다 옮기면 "옮기는 중"을 다시 눌러요.'); else setStatus(''); });
  $('#refOff').addEventListener('click', () => { clearRef(); setStatus('참고 그림을 껐어요.'); });
  padCv.addEventListener('pointermove', e => {
    if (!refDrag || e.pointerId !== refDrag.id) return;
    const r = padCv.getBoundingClientRect(); ref.ox = refDrag.ox + (e.clientX - refDrag.x) / r.width; ref.oy = refDrag.oy + (e.clientY - refDrag.y) / r.height; paintRef();
  });
  ['pointerup', 'pointercancel'].forEach(ev => padCv.addEventListener(ev, e => { if (refDrag && e.pointerId === refDrag.id) refDrag = null; }));
  function refColorAt(e) {                                /* colour of the guide picture under the finger (null when the guide is off or the spot is empty) */
    if (!ref.img || ref.mode !== 'img') return null;
    const r = padCv.getBoundingClientRect(), x = clamp(Math.floor((e.clientX - r.left) / r.width * padCv.width), 0, padCv.width - 1), y = clamp(Math.floor((e.clientY - r.top) / r.height * padCv.height), 0, padCv.height - 1);
    const q = refRect(), t = document.createElement('canvas'); t.width = padCv.width; t.height = padCv.height; const tx = t.getContext('2d', { willReadFrequently: true });
    tx.drawImage(q.src, q.x, q.y, q.w, q.h); const d = tx.getImageData(x, y, 1, 1).data;
    return d[3] < 200 ? null : '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  /* stylus pressure 1..100, smoothed so the line does not wobble (a pen that reports nothing counts as medium) */
  function pressureOf(e, prev) {
    const v = e.pressure > 0 ? e.pressure : 0.5, raw = Math.round(clamp(v, 0.02, 1) * 100);
    return prev ? Math.max(1, Math.round(prev * 0.55 + raw * 0.45)) : raw;
  }
  function pt(e) {
    const r = padCv.getBoundingClientRect();
    return [Math.round(clamp((e.clientX - r.left) / r.width * pad.W, -20, pad.W + 20)), Math.round(clamp((e.clientY - r.top) / r.height * pad.H, -20, pad.H + 20))];
  }
  /* two fingers (or the wheel) zoom and move the paper; one finger still draws. Drawings are stored in paper units, so zoom never changes the picture */
  function zoomLimits() {
    const w = parseFloat(padCv.style.width) || padCv.clientWidth, h = parseFloat(padCv.style.height) || padCv.clientHeight;
    return { x: (zm.z - 1) * w / 2 + 40, y: (zm.z - 1) * h / 2 + 40 };
  }
  function applyZoom() {
    if (zm.z <= 1.01) { zm.z = 1; zm.tx = zm.ty = 0; }
    const L = zoomLimits(); zm.tx = clamp(zm.tx, -L.x, L.x); zm.ty = clamp(zm.ty, -L.y, L.y);
    const tr = zm.z === 1 ? '' : 'translate(' + zm.tx.toFixed(1) + 'px,' + zm.ty.toFixed(1) + 'px) scale(' + zm.z.toFixed(3) + ')';
    [padCv, refCv].forEach(c => { c.style.transformOrigin = '50% 50%'; c.style.transform = tr; });
    const b = $('#zoomReset'); b.hidden = zm.z === 1; b.textContent = '🔍 ×' + zm.z.toFixed(1) + ' · 원래 크기';
  }
  function zoomBase() {                                   /* where the paper's own centre sits on screen, ignoring the zoom shift */
    const r = padCv.getBoundingClientRect(); return { x: r.left + r.width / 2 - zm.tx, y: r.top + r.height / 2 - zm.ty };
  }
  function zoomAbout(mx, my, z1, from) {                  /* keep the paper point under (mx, my) where it was when the gesture began */
    const f = from || { z: zm.z, tx: zm.tx, ty: zm.ty, c: zoomBase(), mx: mx, my: my };
    const vx = (f.mx - f.c.x - f.tx) / f.z, vy = (f.my - f.c.y - f.ty) / f.z;
    zm.z = clamp(z1, 1, 6); zm.tx = mx - f.c.x - vx * zm.z; zm.ty = my - f.c.y - vy * zm.z; applyZoom();
  }
  function zoomSharp() {                                  /* after a gesture: re-draw the paper sharper when zoomed in (and back when out) */
    const q = zm.z > 3 ? 3 : zm.z > 1.5 ? 2 : 1;
    if (q !== zm.q && pad.open && pad.pid === null) { zm.q = q; fitPad(); }
  }
  padCv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { if (e.button === 1 && zm.z > 1) { zm.g = { pan: true, x: e.clientX, y: e.clientY, tx: zm.tx, ty: zm.ty, id: e.pointerId }; try { padCv.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); } return; }
    zm.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zm.ptr.size === 2) {
      if (pad.cur) { pad.cur = null; pad.pid = null; present(); }                          /* the first finger was only the start of a pinch: drop its stroke */
      const a = Array.from(zm.ptr.values()), mx = (a[0].x + a[1].x) / 2, my = (a[0].y + a[1].y) / 2;
      zm.g = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, z: zm.z, tx: zm.tx, ty: zm.ty, c: zoomBase(), mx: mx, my: my };
      try { padCv.setPointerCapture(e.pointerId); } catch (x) {}
    }
  });
  padCv.addEventListener('pointermove', e => {
    const g = zm.g; if (!g) return;
    if (g.pan) { if (e.pointerId === g.id) { zm.tx = g.tx + e.clientX - g.x; zm.ty = g.ty + e.clientY - g.y; applyZoom(); } return; }
    if (!zm.ptr.has(e.pointerId)) return;
    zm.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zm.ptr.size < 2) return;
    const a = Array.from(zm.ptr.values()), mx = (a[0].x + a[1].x) / 2, my = (a[0].y + a[1].y) / 2, d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1;
    zoomAbout(mx, my, g.z * d / g.d, g);
  });
  ['pointerup', 'pointercancel'].forEach(ev => padCv.addEventListener(ev, e => {
    if (zm.g && zm.g.pan) { if (e.pointerId === zm.g.id) zm.g = null; return; }
    zm.ptr.delete(e.pointerId);
    if (zm.ptr.size < 2 && zm.g) { zm.g = null; zoomSharp(); }
  }));
  padCv.addEventListener('wheel', e => {
    if (!pad.open) return;
    e.preventDefault(); zoomAbout(e.clientX, e.clientY, zm.z * Math.exp(-clamp(e.deltaY, -400, 400) * 0.002)); clearTimeout(zm.wt); zm.wt = setTimeout(zoomSharp, 250);
  }, { passive: false });
  $('#zoomReset').addEventListener('click', () => { zm.z = 1; zm.tx = zm.ty = 0; applyZoom(); zoomSharp(); });
  padCv.addEventListener('pointerdown', e => {
    if (pad.pid !== null || zm.ptr.size >= 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    $('#sizeFloat').hidden = true;                      /* the size/tool hint must never cover what I am about to draw */
    if (ref.move && ref.img) { refDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: ref.ox, oy: ref.oy }; try { padCv.setPointerCapture(e.pointerId); } catch (x) {} return; }
    if (pad.tool === 'f') { doFill(pt(e)); return; }
    if (pad.tool === 'i') { doPick(e); return; }
    pad.pid = e.pointerId; try { padCv.setPointerCapture(e.pointerId); } catch (x) {}
    const p = pt(e);
    pad.cur = { k: pad.tool, c: pad.color, w: pad.size, p: [p[0], p[1]] }; pad.qs = 0;
    if (e.pointerType === 'pen' && pad.tool === 'p') pad.cur.q = [pressureOf(e, 0)];          /* a pencil on an iPad may report 0 on the first touch: still a pen, the pressure follows with the next moves */
    pad.sentOff = 0;
    if (pad.confirmClose) { pad.confirmClose = false; $('#padClose').textContent = '닫기'; setStatus(''); }
    schedule();
  });
  padCv.addEventListener('pointermove', e => {
    if (e.pointerId !== pad.pid || !pad.cur) return;
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents().length) ? e.getCoalescedEvents() : [e];
    const arr = pad.cur.p;
    for (let i = 0; i < evs.length; i++) {
      if (arr.length > 8000) break;
      const p = pt(evs[i]), dx = p[0] - arr[arr.length - 2], dy = p[1] - arr[arr.length - 1];
      if (pad.cur.q && pad.cur.q.length === 1 && evs[i].pressure > 0 && evs[i].pointerType === 'pen' && !pad.qs) { pad.cur.q[0] = pressureOf(evs[i], 0); pad.qs = 1; }      /* the first point takes the first real reading */
      if (dx * dx + dy * dy >= 6) { arr.push(p[0], p[1]); if (pad.cur.q) pad.cur.q.push(pressureOf(evs[i], pad.cur.q[pad.cur.q.length - 1])); }
    }
    schedule(); scheduleStream();
  });
  function doFill(p) {
    if (pad.strokes.filter(q => q.k === 'f').length >= 60) { setStatus('채우기는 그림 하나에 60번까지예요.', true); return; }
    const s = { k: 'f', c: pad.color, w: 1, p: [p[0], p[1]] };
    if (!paintStroke(baseCtx, s, sc)) { setStatus('이미 같은 색이거나, 칠할 칸이 없어요.'); return; }
    setStatus('칠했어요. 마음에 안 들면 되돌리기를 눌러요.');
    emitStroke(s, pad.strokes.length); pad.sentOff = 0;
    pad.strokes.push(s); pad.dirty = true; present();
  }
  function doPick(e) {
    const r = padCv.getBoundingClientRect();
    const x = clamp(Math.floor((e.clientX - r.left) / r.width * padCv.width), 0, padCv.width - 1), y = clamp(Math.floor((e.clientY - r.top) / r.height * padCv.height), 0, padCv.height - 1);
    const fromRef = refColorAt(e), d = padCtx.getImageData(x, y, 1, 1).data, hex = fromRef || '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    setColor(hex); remember(hex); setTool(pad.prevTool || 'p'); setStatus(fromRef ? '참고 그림의 색을 집었어요.' : '색을 집었어요.');
  }
  function endStroke(e) {
    if (e.pointerId !== pad.pid) return;
    pad.pid = null;
    if (pad.cur) {
      const s = pad.cur; pad.cur = null;
      emitStroke(s, pad.strokes.length); pad.sentOff = 0;
      pad.strokes.push(s); paintStroke(baseCtx, s, sc); pad.dirty = true; present();
    }
  }
  padCv.addEventListener('pointerup', endStroke);
  padCv.addEventListener('pointercancel', endStroke);
  $('#padFold').addEventListener('click', () => { const f = padEl.classList.toggle('fold'); $('#padFold').textContent = f ? '도구 펴기 ▴' : '도구 접기 ▾'; $('#padFold').setAttribute('aria-expanded', f ? 'false' : 'true'); fitPad(); });
  const padFullSet = on => { padEl.classList.toggle('full', on); fitPad(); };
  $('#padFull').addEventListener('click', () => padFullSet(true)); $('#padFullExit').addEventListener('click', () => padFullSet(false));
  $('#padFullUndo').addEventListener('click', () => $('#padUndo').click());
  $('#padOptsBtn').addEventListener('click', () => { const on = padEl.classList.toggle('optsOpen'); $('#padOptsBtn').setAttribute('aria-expanded', String(on)); $('#padOptsBtn').textContent = on ? '종이·풍경 ▴' : '종이·풍경 ▾'; fitPad(); });
  $('#padUndo').addEventListener('click', () => {
    if (pad.cur || !pad.strokes.length) return;
    pad.strokes.pop(); pad.dirty = true; rebuildBase(); present(); emitCount();
  });
  $('#padClear').addEventListener('click', () => {
    if (!pad.strokes.length) return;
    if (!pad.confirmClear) {
      pad.confirmClear = true; $('#padClear').textContent = '정말 지울까요?';
      clearTimer = setTimeout(() => { pad.confirmClear = false; $('#padClear').textContent = '전체 지우기'; }, 3000);
      return;
    }
    pad.confirmClear = false; clearTimeout(clearTimer); $('#padClear').textContent = '전체 지우기';
    pad.strokes = []; pad.dirty = true; rebuildBase(); present(); emitCount();
  });

