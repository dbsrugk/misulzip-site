  /* ---------- other people in the room ---------- */
  let roomNS = null, lastSend = 0, lastSent = '', inRoomCount = 1;
  function lookOf(pr) { const l = parseLook(pr.a); if (l) return l; const c = clamp(Math.floor(Number(pr.c)) || 0, 0, COATS.length - 1); return [1, 1, 1, 1, c, 0, 0, 0, 0]; }
  function rebuildRemote(r, code) {
    const look = parseLook(code); if (!look) return;
    const old = r.av, nu = makeAvatar(look);
    nu.group.position.copy(old.group.position); nu.group.rotation.copy(old.group.rotation);
    old.group.remove(r.shadow); old.group.remove(r.plate.sprite); scene.remove(old.group); disposeAvatar(old);
    nu.group.add(r.shadow); nu.group.add(r.plate.sprite); scene.add(nu.group); r.av = nu; r.look = code;
  }
  let jmpY = 0, jmpV = 0, myJump = 0, lowDone = false;                       /* a hop: tap any empty part of the picture, standing or walking. myJump counts them so friends see each one */
  function doJump() { if (!lowDone) { lowDone = true; colliders.forEach(q => { if (benches.some(b => Math.hypot(b.x - q.x, b.z - q.z) < 1.9)) q.low = 1; }); }   /* benches count as low things too */
    if (jmpY > 0 || jmpV > 0 || mySeat >= 0 || myEasel >= 0 || BT.on >= 0 || me.swim > 0.3 || DV.d > 0.05) return; jmpV = 6.2; myJump++; pushPresence(true); }
  window.__jump = { go: () => doJump(), y: () => jmpY, n: () => myJump };
  let myEmote = { id: '', n: 0 }, myFw = 0;                 /* myFw: how many firework shows I have set off; friends near me see each one start */
  function addRemote(p) {
    const pr = p.presence || {};
    const look = lookOf(pr);
    const name = sanitize(typeof pr.n === 'string' ? pr.n : '').slice(0, 10) || '화가';
    const av = makeAvatar(look);
    const sh = new T.Mesh(blobGeo, blobMat); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.04; av.group.add(sh);
    const plate = makeNamePlate(name); plate.sprite.position.y = 3.35; av.group.add(plate.sprite);
    scene.add(av.group);
    const r = { av: av, shadow: sh, look: look.join(''), plate: plate, name: name, x: 0, z: 0, h: 0, tx: 0, tz: 0, th: 0, w: 0, phase: 0, amp: 0, e: -1, init: false };
    remotes.set(p.peer, r); return r;
  }
  function syncPeers(list) {
    const seen = new Set(); let others = 0;
    list.forEach(p => {
      if (p.isMe && p.sameTab) myPeer = p.peer;
      if (p.kind !== 'viewer' || p.isMe) return;
      others++;
      const pr = p.presence || {};
      if (typeof pr.x !== 'number' || typeof pr.z !== 'number' || !isFinite(pr.x) || !isFinite(pr.z)) return;
      seen.add(p.peer);
      const r = remotes.get(p.peer) || addRemote(p);
      const nm = sanitize(typeof pr.n === 'string' ? pr.n : '').slice(0, 10) || '화가';
      if (nm !== r.name) { r.name = nm; r.plate.set(nm); }
      const lc = lookOf(pr).join(''); if (lc !== r.look) rebuildRemote(r, lc);
      const mt = Number(pr.mt) || 0;                                         /* a new emote counter = play it (but not the old one when I just arrived) */
      if (r.mt === undefined) r.mt = mt; else if (mt !== r.mt) { r.mt = mt; const em = EMOTES.find(q => q.id === pr.m); if (em) startEmote(r.av, em); }
      { const jp = Number(pr.jp) || 0; if (r.jp === undefined) r.jp = jp; else if (jp !== r.jp) { r.jp = jp; if (!(r.jy > 0)) r.jv = 6.2; } }
      { const fw = Number(pr.fw) || 0; if (r.fw === undefined) r.fw = fw; else if (fw !== r.fw) { r.fw = fw; if (started && Math.hypot(pr.x - pos.x, pr.z - pos.z) < 260 && !indoorAt(pos.x, pos.z, 0)) { FWS.t = 30; FWS.src = { x: pr.x, z: pr.z }; FW.forEach((f, i) => { if (f.t < 0) f.next = i * 0.6; }); toast('🎆 ' + nm + ' 님이 불꽃놀이를 쏘았어요!', 3000); } } }
      r.pt = Math.max(0, Math.min(99999, Number(pr.pt) || 0));
      const rn = Number(pr.rn) || 0;
      if (r.rn === undefined) r.rn = rn; else if (rn !== r.rn) { r.rn = rn; if (typeof pr.rs === 'string') spawnRx(slots.find(q => q.id === pr.rs) || extraSlots.find(q => q.id === pr.rs), Number(pr.rx)); }
      const nx = clamp(pr.x, -RM.hx, SWIM.x1 + 2), nz = clamp(pr.z, Math.min(NORTH.sz - NORTH.sr - 2, TUN.cz - TUN.cr - 2), Math.max(GZ2, PALC.z1)), nt = performance.now();
      if (r.init && (nx !== r.tx || nz !== r.tz)) {                           /* a new position: estimate the walking speed so the avatar glides on between updates */
        const dtp = (nt - r.lt) / 1000, jump = Math.hypot(nx - r.tx, nz - r.tz);
        if (dtp > 0.05 && dtp < 1.2 && pr.w === 1 && jump < 6) { r.vx = clamp((nx - r.tx) / dtp, -9, 9); r.vz = clamp((nz - r.tz) / dtp, -9, 9); } else { r.vx = 0; r.vz = 0; }
        r.lt = nt;
      } else if (pr.w !== 1) { r.vx = 0; r.vz = 0; }
      if (!r.init) r.lt = nt;
      r.tx = nx; r.tz = nz;
      r.th = typeof pr.h === 'number' && isFinite(pr.h) ? pr.h : r.th; r.w = pr.w === 1 ? 1 : 0;
      r.s = typeof pr.s === 'number' && pr.s >= 0 && pr.s < benches.length * 2 ? Math.floor(pr.s) : -1;
      r.e = typeof pr.e === 'number' && pr.e >= 0 && pr.e < easels.length ? Math.floor(pr.e) : -1;
      r.dv = clamp(Math.floor(Number(pr.dv)) || 0, 0, 2); r.bt = clamp(Math.floor(Number(pr.bt)) || 0, 0, BOATS.length); r.gr = clamp(Math.floor(Number(pr.gr)) || 0, 0, 3);
      if (!r.init) { r.x = r.tx; r.z = r.tz; r.h = r.th; r.init = true; }
    });
    remotes.forEach((r, k) => { if (!seen.has(k)) { scene.remove(r.av.group); if (r.skiff) scene.remove(r.skiff); remotes.delete(k); } });
    remotes.forEach((r, k) => {
      if (r.e < 0) return;
      const b = boards[r.e];
      if (!b || b.owner !== k || !b.ok) requestBoard(r.e);
    });
    inRoomCount = others + 1; updateRoomChip();
  }
  function pushPresence(force) {
    if (!roomNS || !started) return;
    const now = performance.now();
    const patch = { x: Math.round(pos.x * 20) / 20, z: Math.round(pos.z * 20) / 20, h: Math.round(heading * 20) / 20, w: walkAmp > 0.3 ? 1 : 0, n: myName, c: myLook[4], a: myLook.join(''), e: myEasel, s: mySeat, m: myEmote.id, mt: myEmote.n, rx: myRx.i, rs: myRx.s, rn: myRx.n, pt: playMin(), dv: DV.lvl, bt: BT.on + 1, gr: GEAR.i, fw: myFw, jp: myJump };
    const k = patch.pt + ',' + patch.x + ',' + patch.z + ',' + patch.h + ',' + patch.w + ',' + patch.n + ',' + patch.e + ',' + patch.s + ',' + patch.a + ',' + patch.mt + ',' + patch.rn + ',' + patch.dv + ',' + patch.bt + ',' + patch.gr + ',' + patch.jp;
    if (!force && (k === lastSent || now - lastSend < 100 + Math.min(200, (inRoomCount - 1) * 12))) return;
    lastSend = now; lastSent = k;
    roomNS.presence(patch).catch(function () {});
  }
