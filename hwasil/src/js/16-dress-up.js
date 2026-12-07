  /* ---------- dress-up sheet; the live preview is drawn by the main renderer into a small target ---------- */
  const DRESS_ROWS = [
    { i: 0, label: '피부', colors: SKINS }, { i: 1, label: '머리', names: HAIR_NAMES }, { i: 2, label: '머리 색', colors: HAIRCOLS },
    { i: 3, label: '모자', names: HAT_NAMES }, { i: 4, label: '옷 색', colors: COATS }, { i: 7, label: '옷 모양', names: OUTFIT_NAMES }, { i: 5, label: '소품', names: ACC_NAMES }, { i: 8, label: '신발', names: SHOE_NAMES }, { i: 6, label: '얼굴', names: FACE_NAMES }
  ];
  let prev = null, dressT = 0;
  function initPreview() {
    if (prev) return prev;
    const rt = new T.WebGLRenderTarget(320, 400), sc2 = new T.Scene();
    sc2.add(new T.HemisphereLight(0xfff6e8, 0x8a7a66, 1.0)); const dl = new T.DirectionalLight(0xfff0d0, 0.6); dl.position.set(3, 6, 5); sc2.add(dl);
    const cam = new T.PerspectiveCamera(30, 320 / 400, 0.5, 40); cam.position.set(0, 2.0, 7.3); cam.lookAt(0, 1.65, 0);
    prev = { rt: rt, sc2: sc2, cam: cam, av: null, buf: new Uint8Array(320 * 400 * 4), cv: $('#dressCanvas') };
    prev.ctx = prev.cv.getContext('2d'); prev.img = prev.ctx.createImageData(320, 400);
    return prev;
  }
  function drawPreview(t) {
    const p = initPreview();
    if (!p.av || p.av.look.join('') !== myLook.join('')) { if (p.av) { p.sc2.remove(p.av.group); disposeAvatar(p.av); } p.av = makeAvatar(myLook); p.sc2.add(p.av.group); }
    p.av.group.rotation.y = Math.sin(t * 0.8) * 0.6; animateAvatar(p.av, 0, 0, t, false);
    const oc = new T.Color(); renderer.getClearColor(oc); const oa = renderer.getClearAlpha();
    renderer.setRenderTarget(p.rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(p.sc2, p.cam);
    renderer.setRenderTarget(null); renderer.setClearColor(oc, oa);
    renderer.readRenderTargetPixels(p.rt, 0, 0, 320, 400, p.buf);
    const d = p.img.data, rowB = 320 * 4;
    for (let y = 0; y < 400; y++) d.set(p.buf.subarray((399 - y) * rowB, (400 - y) * rowB), y * rowB);
    p.ctx.putImageData(p.img, 0, 0);
  }
  function markDress() { document.querySelectorAll('#dressRows button').forEach(b => b.classList.toggle('on', myLook[Number(b.dataset.i)] === Number(b.dataset.v))); }
  function applyMyLook() { store('hw-look', myLook.join('')); rebuildMe(); markDress(); if (started) pushPresence(true); drawPreview(performance.now() / 1000); }
  function renderDress() {
    const box = $('#dressRows'); box.textContent = '';
    DRESS_ROWS.forEach(row => {
      const wrap = document.createElement('div'); wrap.className = 'dressRow';
      const lab = document.createElement('div'); lab.className = 'lab'; lab.textContent = row.label; wrap.appendChild(lab);
      const opts = document.createElement('div'); opts.className = 'opts';
      const n = row.colors ? row.colors.length : row.names.length;
      for (let v = 0; v < n; v++) {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.i = String(row.i); b.dataset.v = String(v);
        if (row.colors) { b.className = 'sw'; b.style.background = '#' + row.colors[v].toString(16).padStart(6, '0'); b.setAttribute('aria-label', row.label + ' ' + (v + 1)); }
        else { b.className = 'opt'; b.textContent = row.names[v]; }
        b.addEventListener('click', () => { myLook = myLook.slice(); myLook[row.i] = v; applyMyLook(); });
        opts.appendChild(b);
      }
      wrap.appendChild(opts); box.appendChild(wrap);
    });
    funLockDress(box);
    markDress();
  }
  function openDress() { renderDress(); $('#dress').hidden = false; clearInterval(dressT); drawPreview(performance.now() / 1000); dressT = setInterval(() => drawPreview(performance.now() / 1000), 90); }
  function closeDress() { $('#dress').hidden = true; clearInterval(dressT); }
  $('#dressBtn').addEventListener('click', () => { if (started) openDress(); });
  EMOTES.forEach(em => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'emo'; b.textContent = em.icon; b.dataset.e = em.id; b.setAttribute('aria-label', em.name);
    b.addEventListener('click', () => { if (!started || pad.open || watch.open) return; myEmote = { id: em.id, n: myEmote.n + 1 }; startEmote(me, em); missionMark('emote'); pushPresence(true); $('#emoteBar').hidden = true; });
    $('#emoteBar').appendChild(b);
  });
  $('#emoteBtn').addEventListener('click', () => { if (started) $('#emoteBar').hidden = !$('#emoteBar').hidden; });
  $('#introDress').addEventListener('click', openDress);
  $('#dressClose').addEventListener('click', closeDress);
  $('#dressRandom').addEventListener('click', () => { myLook = funClean(randomLook()); applyMyLook(); });
  const blob = new T.Mesh(blobGeo, blobMat); blob.rotation.x = -Math.PI / 2; scene.add(blob);

