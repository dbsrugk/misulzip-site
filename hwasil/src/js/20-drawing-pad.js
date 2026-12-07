  /* ---------- drawing pad ---------- */
  const pad = { view: 'off', open: false, W: 1000, H: 750, strokes: [], tool: 'p', color: '#1c1a18', size: 6, id: null, easel: -1, dirty: false, saving: false, cur: null, pid: null, raf: 0, confirmClose: false, confirmClear: false, sentOff: 0 };
  const padEl = $('#pad'), padCv = $('#padCanvas'), padCtx = padCv.getContext('2d');
  const baseCv = document.createElement('canvas'), baseCtx = baseCv.getContext('2d');
  const statusEl = $('#padStatus');
  pad.prevTool = 'p';
  let closeTimer = 0, clearTimer = 0, sc = 1;
  const SW = ['#1c1a18', '#8a8782', '#ffffff', '#d9342b', '#f08a24', '#f3c431', '#3f9b4f', '#1fa3a3', '#2c47c8', '#7a3fb0', '#ec7fb0', '#7a4a2a', '#f2c6a0'];
  SW.forEach((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sw' + (i === 0 ? ' on' : ''); b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', '색 ' + (i + 1));
    b.addEventListener('click', () => { setColor(c); if (pad.tool === 'e' || pad.tool === 'i') setTool(pad.prevTool || 'p'); });
    $('#swatches').appendChild(b);
  });
  /* custom colour (the phone's own picker), eyedropper, and the last colours I used */
  const colorLbl = document.createElement('label'); colorLbl.className = 'sw tool'; colorLbl.setAttribute('aria-label', '색 직접 고르기'); colorLbl.textContent = '🎨';
  const colorIn = document.createElement('input'); colorIn.type = 'color'; colorIn.id = 'padColor'; colorIn.value = '#1c1a18'; colorLbl.appendChild(colorIn);
  const eyeBtn = document.createElement('button'); eyeBtn.type = 'button'; eyeBtn.className = 'sw tool'; eyeBtn.id = 'eyeBtn'; eyeBtn.textContent = '💧'; eyeBtn.setAttribute('aria-label', '스포이트: 그림 속 색 집기');
  const recentWrap = document.createElement('span'); recentWrap.style.display = 'contents';
  $('#swatches').prepend(colorLbl, eyeBtn, recentWrap);
  let recent = []; try { recent = JSON.parse(store('hw-recent') || '[]').filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8); } catch (e) { recent = []; }
  function setColor(c) {
    pad.color = c; colorIn.value = c;
    document.querySelectorAll('#swatches .sw:not(.tool)').forEach(x => x.classList.toggle('on', x.dataset.c === c));
    paintPreview(pad.open);
  }
  function renderRecent() {
    recentWrap.textContent = '';
    recent.forEach(c => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', '최근 쓴 색');
      b.addEventListener('click', () => { setColor(c); if (pad.tool === 'e' || pad.tool === 'i') setTool(pad.prevTool || 'p'); });
      recentWrap.appendChild(b);
    });
    setColor(pad.color);
  }
  function remember(c) { c = c.toLowerCase(); if (SW.indexOf(c) >= 0) return; recent = [c].concat(recent.filter(x => x !== c)).slice(0, 8); store('hw-recent', JSON.stringify(recent)); renderRecent(); }
  colorIn.addEventListener('input', e => { setColor(e.target.value); if (pad.tool === 'e' || pad.tool === 'i') setTool(pad.prevTool || 'p'); });
  colorIn.addEventListener('change', e => remember(e.target.value));
  eyeBtn.addEventListener('click', () => { if (pad.tool === 'i') setTool(pad.prevTool || 'p'); else { pad.prevTool = pad.tool; setTool('i'); setStatus('색을 집을 곳을 그림 위에서 눌러요'); } });
  function setStatus(t, bad) { statusEl.textContent = t || ''; statusEl.className = 'padStatus' + (bad ? ' bad' : ''); }
  /* live brush preview: a dot with the exact on-canvas size (shown while the slider moves, and when the tool or colour changes) */
  let sizeT = 0;
  const TOOL_NAME = { p: '연필', b: '붓', e: '지우개', f: '페인트통', i: '스포이트' };
  function brushPx() { const k = (parseFloat(padCv.style.width) || padCv.clientWidth || 300) / pad.W; return Math.max(2, Math.round(pad.size * (pad.tool === 'p' ? 1 : 2) * k)); }
  function paintPreview(flash) {
    const special = pad.tool === 'f' || pad.tool === 'i', d = special ? 26 : brushPx(), col = pad.tool === 'e' ? '#fffdf7' : pad.color, a = pad.tool === 'b' ? 0.55 : 1;
    const mini = $('#sizeMini'), md = Math.min(d, 30);
    mini.style.width = md + 'px'; mini.style.height = md + 'px'; mini.style.background = col; mini.style.opacity = String(a);
    mini.style.outline = pad.tool === 'e' ? '1px dashed #6d655b' : '';
    if (!flash) return;
    const f = $('#sizeFloat'), dot = f.firstElementChild;
    dot.style.width = d + 'px'; dot.style.height = d + 'px'; dot.style.background = col; dot.style.opacity = String(a);
    f.lastElementChild.textContent = special ? TOOL_NAME[pad.tool] : TOOL_NAME[pad.tool] + ' · 굵기 ' + pad.size; f.hidden = false;
    clearTimeout(sizeT); sizeT = setTimeout(() => { f.hidden = true; }, 1000);
  }
  function setTool(t) { pad.tool = t; document.querySelectorAll('#tools button').forEach(b => b.classList.toggle('on', b.dataset.tool === t)); eyeBtn.classList.toggle('on', t === 'i'); paintPreview(pad.open); }
  document.querySelectorAll('#tools button').forEach(b => b.addEventListener('click', () => setTool(b.dataset.tool)));
  $('#padSize').addEventListener('input', e => { pad.size = Number(e.target.value) || 6; paintPreview(true); });
  renderRecent();

  function rebuildBase() {
    baseCtx.fillStyle = PAPER; baseCtx.fillRect(0, 0, baseCv.width, baseCv.height);
    pad.strokes.forEach(s => paintStroke(baseCtx, s, sc));
  }
  function present() {
    padCtx.drawImage(baseCv, 0, 0);
    if (pad.cur) paintStroke(padCtx, pad.cur, sc);
    const blank = pad.id == null && pad.strokes.length === 0 && !pad.cur;
    if (blank !== paperBlank) { paperBlank = blank; refreshPaperSeg(); }
  }
  var paperBlank = true;
  function schedule() { if (!pad.raf) pad.raf = requestAnimationFrame(() => { pad.raf = 0; present(); }); }
  var zm = { z: 1, tx: 0, ty: 0, q: 1, ptr: new Map(), g: null, wt: 0 };   /* paper zoom: z = scale, tx/ty = shift in screen px, q = canvas sharpness tier */
  const PAPERS = { land: [1000, 750], port: [750, 1000], sq: [900, 900] };
  function paperKind() { return pad.W === pad.H ? 'sq' : (pad.W > pad.H ? 'land' : 'port'); }
  function refreshPaperSeg() {                              /* the shape can only change while the sheet is still blank */
    const blank = pad.open && pad.id == null && pad.strokes.length === 0, k = paperKind();
    document.querySelectorAll('#paperSeg button').forEach(b => { b.classList.toggle('on', b.dataset.paper === k); b.disabled = !blank && b.dataset.paper !== k; });
  }
  function fitPad() {
    const board = $('#padBoard'), aw = board.clientWidth - 14, ah = board.clientHeight - 14;
    if (aw < 20 || ah < 20) return;
    const k = Math.min(aw / pad.W, ah / pad.H), cw = Math.floor(pad.W * k), ch = Math.floor(pad.H * k);
    const dpr = Math.min((window.devicePixelRatio || 1) * zm.q, 4);
    padCv.style.width = cw + 'px'; padCv.style.height = ch + 'px';
    padCv.width = Math.round(cw * dpr); padCv.height = Math.round(ch * dpr);
    baseCv.width = padCv.width; baseCv.height = padCv.height;
    sc = padCv.width / pad.W;
    rebuildBase(); present(); paintPreview(false); paintRef(); refreshPaperSeg(); applyZoom();
  }
  if (window.ResizeObserver) { let rw = 0, rh = 0; new ResizeObserver(() => { const b = $('#padBoard'); if (!pad.open || (b.clientWidth === rw && b.clientHeight === rh)) return; rw = b.clientWidth; rh = b.clientHeight; fitPad(); }).observe($('#padBoard')); }   /* tools opening or closing change the paper's room */
  $('#paperSeg').addEventListener('click', e => {
    const b = e.target.closest('button'), p = b && PAPERS[b.dataset.paper];
    if (!p || b.disabled || pad.id != null || pad.strokes.length) return;
    pad.W = p[0]; pad.H = p[1]; fitPad();
  });
  /* views: 'off' = full sheet, 'split' = scenery on top, 'ghost' = scenery behind a see-through sheet */
  function viewFor(easel) {
    if (!(easel >= 0)) return 'off';
    const v = store('hw-view');
    if (v === 'off' || v === 'split' || v === 'ghost') return v;
    return 'split';
  }
  let lookHintT = 0;
  function applyView() {
    const v = pad.open ? pad.view : 'off';
    padEl.classList.toggle('split', v === 'split'); padEl.classList.toggle('ghost', v === 'ghost');
    document.body.classList.toggle('padOpen', pad.open);
    padEl.style.setProperty('--sceneH', Math.round(window.innerHeight * 0.3) + 'px');
    $('#viewSeg').hidden = !(pad.open && pad.easel >= 0); $('#ghostWrap').hidden = v !== 'ghost';
    document.querySelectorAll('#viewSeg button').forEach(b => b.classList.toggle('on', b.dataset.view === pad.view));
    requestAnimationFrame(fitPad);
  }
  document.querySelectorAll('#viewSeg button').forEach(b => b.addEventListener('click', () => { pad.view = b.dataset.view; store('hw-view', pad.view); applyView(); }));
  /* look around the scenery: drag = turn, pinch / wheel = zoom, double tap = back to the front */
  (function () {
    const vw = $('#padView'), ptr = new Map(); let pinch = 0, lastTap = 0, moved = 0;
    const clampLook = () => { look.yaw = clamp(look.yaw, -2.6, 2.6); look.pitch = clamp(look.pitch, -0.4, 0.7); look.zoom = clamp(look.zoom, 0.45, 1.25); };
    vw.addEventListener('pointerdown', e => { ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { vw.setPointerCapture(e.pointerId); } catch (x) {} moved = 0; pinch = 0; $('#lookHint').classList.add('gone'); e.preventDefault(); });
    vw.addEventListener('pointermove', e => {
      const q = ptr.get(e.pointerId); if (!q) return;
      if (ptr.size === 2) {
        const a = Array.from(ptr.values()), other = a.find(v => v !== q) || a[0];
        const nd = Math.hypot(e.clientX - other.x, e.clientY - other.y), od = Math.hypot(q.x - other.x, q.y - other.y);
        if (od > 10 && nd > 10) look.zoom *= od / nd;
        moved += 20;
      } else {
        const dx = e.clientX - q.x, dy = e.clientY - q.y; moved += Math.abs(dx) + Math.abs(dy);
        look.yaw += dx * 0.006 * look.zoom; look.pitch += dy * 0.004 * look.zoom;
      }
      q.x = e.clientX; q.y = e.clientY; clampLook();
    });
    const up = e => {
      if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId);
      if (e.type === 'pointerup' && moved < 8 && ptr.size === 0) { const now = performance.now(); if (now - lastTap < 350) { look.yaw = 0; look.pitch = 0; look.zoom = 1; lastTap = 0; } else lastTap = now; }
    };
    vw.addEventListener('pointerup', up); vw.addEventListener('pointercancel', up);
    vw.addEventListener('wheel', e => { look.zoom *= e.deltaY > 0 ? 1.08 : 0.92; clampLook(); e.preventDefault(); }, { passive: false });
  })();
  $('#padGhost').addEventListener('input', e => { padEl.style.setProperty('--ghost', String((Number(e.target.value) || 60) / 100)); });
  function openPad(opts) { firstMark('draw'); missionMark('draw');
    resetJoy();
    pad.view = viewFor(opts.easel); look.yaw = 0; look.pitch = 0; look.zoom = 1; $('#lookHint').classList.remove('gone'); clearTimeout(lookHintT); lookHintT = setTimeout(() => $('#lookHint').classList.add('gone'), 6000);
    const w = opts.work;
    if (w) { pad.W = w.w; pad.H = w.h; pad.strokes = JSON.parse(JSON.stringify(w.strokes)); pad.id = w.id; $('#padTitle').value = w.title || ''; }
    else { const portrait = window.innerHeight > window.innerWidth * 1.05 && pad.view !== 'split'; pad.W = portrait ? 750 : 1000; pad.H = portrait ? 1000 : 750; pad.strokes = []; pad.id = null; $('#padTitle').value = ''; }
    padLikes = 0; $('#padLikes').hidden = true; $('#padHearts').textContent = '';
    pad.easel = opts.easel; pad.dirty = false; pad.cur = null; pad.pid = null; pad.confirmClose = false; pad.confirmClear = false;
    $('#padClose').textContent = '닫기'; $('#padClear').textContent = '전체 지우기';
    zm.z = 1; zm.tx = zm.ty = 0; zm.q = 1; zm.ptr.clear(); zm.g = null;
    pad.open = true; padEl.hidden = false; sitBtn.hidden = true; applyView(); refreshPaperSeg();
    nearCat = opts.easel >= 0 ? masterNear(opts.easel) : null; showNear(); if (nearCat) setTimeout(() => { if (pad.open && !ref.img) setStatus('앞에 걸린 「' + (nearCat.title || '명화') + '」을 따라 그려 볼까요? 위의 🖼 버튼을 눌러 보세요.'); }, 900);
    if (!store('hw-zoomhint')) { store('hw-zoomhint', '1'); setTimeout(() => { if (pad.open) setStatus('두 손가락을 벌리면 종이가 커지고, 끌면 움직여요. 한 손가락은 그리기예요.'); }, 600); }
    setStatus(dbNS ? (pad.easel >= 0 ? (pad.easel + 1) + '번 이젤에서 그리는 중' : '') : '이 화면에서는 저장되지 않아요. 로그인한 화면에서 열어 주세요.', !dbNS);
    requestAnimationFrame(fitPad);
    pushPresence(true);
    pad.sentOff = 0;
    if (pad.easel >= 0) enqueueFull(null);
    funOnPad();
  }
  function finishEasel() {
    if (pad.easel >= 0 && pad.strokes.length) {
      const e = easels[pad.easel]; paintWork(e.cvs, { w: pad.W, h: pad.H, strokes: pad.strokes }, '#d8d0c0'); e.tex.needsUpdate = true;
      boards[pad.easel] = { w: pad.W, h: pad.H, strokes: pad.strokes.slice(), owner: myPeer || 'me', ok: true, dirty: false };
    }
  }
  function closePad() {
    finishEasel(); clearRef();
    pad.open = false; padEl.hidden = true; padEl.classList.remove('full'); pad.easel = -1; myEasel = -1; mySeat = -1; applyView();
    clearTimeout(closeTimer); clearTimeout(clearTimer);
    pushPresence(true);
  }
  $('#padClose').addEventListener('click', () => {
    if (pad.dirty && !pad.confirmClose) {
      pad.confirmClose = true; $('#padClose').textContent = '저장 안 하고 닫기';
      setStatus('저장하지 않은 그림이 있어요. 저장 버튼을 먼저 눌러 주세요.', true);
      closeTimer = setTimeout(() => { pad.confirmClose = false; $('#padClose').textContent = '닫기'; setStatus(''); }, 4500);
      return;
    }
    closePad();
  });

