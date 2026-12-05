  /* ---------- tap an easel or a frame ---------- */
  function frameTap(sl) {
    if (sl.reserved) { showDocent(sl); return; }
    if (sl.ev) { if (sl.ex) showWork(sl.ex); else if (pendingHang) toast('이벤트존 액자에는 사진을 올려요. 일반 그림은 다른 빈 액자에 걸어 주세요.', 4000); else evOpen(sl); return; }
    if (pendingHang) { if (sl.ex) { toast('이미 누군가 걸어 둔 액자예요. 빈 액자를 눌러 주세요.', 3000); return; } hangAt(pendingHang, sl); return; }
    if (sl.ex) showWork(sl.ex); else openHangPicker(sl);
  }
  let goal = null;                       /* { x, z, idx, stuck } : auto-walk to an easel, then sit */
  const ray = new T.Raycaster();
  let tap = null;
  function shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  /* sitting on a bench: tap it, walk to it, sit facing the wall; move the stick to get up */
  const seatXY = (bi, side) => { const b = benches[bi], lx = side ? 0.85 : -0.85; return { x: b.x + lx * Math.cos(b.ry), z: b.z - lx * Math.sin(b.ry) }; };
  const seatTaken = key => { for (const r of remotes.values()) if (r.s === key) return true; return false; };
  function tapBench(bi) {
    let best = -1, bd = 1e9;
    for (let side = 0; side < 2; side++) { const key = bi * 2 + side; if (seatTaken(key) && key !== mySeat) continue; const q = seatXY(bi, side), d = Math.hypot(q.x - pos.x, q.z - pos.z); if (d < bd) { bd = d; best = key; } }
    if (best < 0) { toast('이 벤치는 자리가 다 찼어요 🙂', 2500); return; }
    if (best === mySeat) { standUp(); return; }
    if (mySeat >= 0) standUp();
    const b = benches[bi], q = seatXY(bi, best % 2);
    goal = { x: q.x + Math.sin(b.ry) * 1.9, z: q.z + Math.cos(b.ry) * 1.9, seat: best, stuck: 0 };
    toast('벤치로 걸어가요', 2000);
  }
  function sitBench(key) {
    const bi = key >> 1, b = benches[bi], q = seatXY(bi, key & 1);
    pos.x = q.x; pos.z = q.z; heading = b.ry + Math.PI; camYaw = heading + Math.PI; walkAmp = 0; curSp = 0; mySeat = key;
    toast('앉았어요 🪑 「반대쪽 보기」로 방향을 바꾸고, 움직이면 일어나요', 3500);
  }
  function standUp() {
    if (mySeat < 0) return;
    const b = benches[mySeat >> 1], nx = pos.x + Math.sin(b.ry) * 1.9, nz = pos.z + Math.cos(b.ry) * 1.9;
    if (walkable(nx, nz)) { pos.x = nx; pos.z = nz; }
    mySeat = -1;
  }
  function onTap(cx, cy) {
    if (!started || pad.open || watch.open || !viewerEl.hidden || !$('#works').hidden || !$('#rooms').hidden || !$('#places').hidden || !$('#suggest').hidden || !$('#settings').hidden || !$('#fame').hidden || !$('#fun').hidden || !$('#collab').hidden || !$('#dress').hidden || !$('#hang').hidden || !$('#art').hidden) return;
    const r = cv.getBoundingClientRect();
    ray.setFromCamera({ x: (cx - r.left) / r.width * 2 - 1, y: -((cy - r.top) / r.height) * 2 + 1 }, camera);
    const hits = ray.intersectObjects(hitList, false);
    for (let i = 0; i < hits.length; i++) {
      const o = hits[i].object;
      if (!shown(o)) continue;
      if (o.userData.npc) { if (o.userData.npc === 'docent') docentTalk(); else toast('관람객이 그림을 보고 있어요. 방해하지 말고 같이 구경해요 🙂', 3000); return; }
      if (o.userData.easel !== undefined) {
        const idx = o.userData.easel;
        if (occupied(idx)) { goal = null; openWatch(idx); return; }
        const e = easels[idx]; goal = { x: e.sit.x, z: e.sit.z, idx: idx, stuck: 0 };
        toast((idx + 1) + '번 이젤로 걸어가요', 2500);
        return;
      }
      if (o.userData.bench !== undefined) { tapBench(o.userData.bench); return; }
      if (o.userData.spot === 'fountain') { wishAtFountain(); return; }
      if (o.userData.spot === 'mailbox') { openSuggest(); return; }
      if (o.userData.sculpt) { if (o.userData.sculpt.panel) showDocent(o.userData.sculpt); else enterInspect(o.userData.sculpt); return; }
      if (o.userData.msg) { toast(o.userData.msg, 4500); return; }
      const sl = o.userData.slot;
      if (sl) { frameTap(sl); return; }
    }
    doJump();                                               /* nothing to press there: hop */
  }
  cv.addEventListener('pointerdown', e => { tap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; });
  cv.addEventListener('pointerup', e => {
    if (!tap || tap.id !== e.pointerId) return;
    const t = tap; tap = null;
    if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10 || performance.now() - t.t > 600) return;
    onTap(e.clientX, e.clientY);
  });
  cv.addEventListener('pointercancel', () => { tap = null; });
  /* next point to walk to: the building is studio -> (south door) gallery -> (far door) annex, and the studio opens east to the field,
     so a goal in another region is reached by walking through the doors one after the other */
  function areaOf(x, z) { return x > RM.hx - 0.5 ? 'out' : z > RM.hz - 1 ? 'hall' : (z < -RM.hz + 0.5 && Math.abs(x) <= GGR + 0.5) ? 'grand' : 'studio'; }
  function walkTarget() {
    if (goal.path) { while (goal.path.length > 1 && Math.hypot(goal.path[0].x - pos.x, goal.path[0].z - pos.z) < 0.55) goal.path.shift(); if (goal.path.length > 1) return { x: goal.path[0].x, z: goal.path[0].z, way: true }; return { x: goal.x, z: goal.z, way: false }; }   /* a guided walk follows the way found for it */
    const rp = areaOf(pos.x, pos.z), rg = areaOf(goal.x, goal.z);
    if (rp === 'grand') {                                    /* the grand gallery: straight on, or back out through the big door */
      if (rg === 'grand') {
        if (goal.z < GGS - 2 && pos.z > GGS + 2 && pos.z > -RM.hz - ROT / 2 + 4 && Math.abs(pos.x) < 8) return { x: 9, z: -RM.hz - ROT / 2, way: true };     /* walk around the fountain */
        return { x: goal.x, z: goal.z, way: false };
      }
      const rcz = -RM.hz - ROT / 2;                           /* leaving south: walk around the fountain of the rotunda instead of into it */
      if (pos.z < rcz + 6 && Math.abs(pos.x) < 8) return { x: 9, z: rcz, way: true };
      if (pos.z < -RM.hz - 6 && Math.abs(pos.x) >= 8) return { x: 9, z: -RM.hz - 4, way: true };
      if (Math.abs(pos.x) > 1.2 && pos.z < -RM.hz - 1.2) return { x: 0, z: -RM.hz - 1.6, way: true };
      return { x: 0, z: -RM.hz + 2.5, way: true };
    }
    if (rp === 'hall') {
      /* the halls form a chain: annex - gallery - west hall 1 - west hall 2; every join is an arched door */
      const part = (x, z) => x < W1X ? 3 : x < -GX ? 2 : z > GZ1 + 0.5 ? 0 : 1;
      const ci = part(pos.x, pos.z), ti = rg === 'hall' ? part(goal.x, goal.z) : 1;
      if (ci === ti) {
        if (rg === 'hall') return { x: goal.x, z: goal.z, way: false };
        if (Math.abs(pos.x) > 1.2 && pos.z > RM.hz + 1.2) return { x: 0, z: RM.hz + 1.6, way: true };       /* out through the south door */
        return { x: 0, z: RM.hz - 2.5, way: true };
      }
      const d = ti > ci ? 1 : -1, j = d > 0 ? ci : ci - 1;                                              /* the door between part j and part j + 1 */
      const DR = [{ ax: 'z', c: GZ1, lo: { x: 0, z: GZ1 + 2.4 }, hi: { x: 0, z: GZ1 - 2.4 } },          /* lo = the side of part j, hi = the side of part j + 1 */
                  { ax: 'x', c: -GX, lo: { x: -GX + 2.4, z: WZ }, hi: { x: -GX - 2.4, z: WZ } },
                  { ax: 'x', c: W1X, lo: { x: W1X + 2.4, z: WZ }, hi: { x: W1X - 2.4, z: WZ } }][j];
      const own = d > 0 ? DR.lo : DR.hi, other = d > 0 ? DR.hi : DR.lo;
      const lined = DR.ax === 'z' ? Math.abs(pos.x) <= 1.2 || Math.abs(pos.z - DR.c) <= 1.2 : Math.abs(pos.z - WZ) <= 1.2 || Math.abs(pos.x - DR.c) <= 1.2;
      return { x: lined ? other.x : own.x, z: lined ? other.z : own.z, way: true };
    }
    if (rp === 'studio') {
      if (rg === 'studio') return { x: goal.x, z: goal.z, way: false };
      if (rg === 'grand') {                                  /* lobby -> grand gallery: line up with the big north door, go through */
        if (Math.abs(pos.x) > 1.2 && pos.z > -RM.hz + 1.2) return { x: 0, z: -RM.hz + 2.5, way: true };
        return { x: 0, z: -RM.hz - 1.8, way: true };
      }
      if (rg === 'out') {                                    /* studio -> field: line up with the east door, go through */
        if (pos.x < RM.hx - 2 && Math.abs(pos.z) > 1.2) return { x: RM.hx - 4, z: 0, way: true };
        return { x: RM.hx + 3, z: 0, way: true };
      }
      if (Math.abs(pos.x) > 1.2 && pos.z < RM.hz - 1.2) return { x: 0, z: RM.hz - 2.5, way: true };      /* studio -> gallery: line up with the south door */
      return { x: 0, z: RM.hz + 1.8, way: true };
    }
    if (rg === 'out' && goal.idx >= 0 && Math.abs(goal.x - ATELIER.x) < ATELIER.w / 2 && Math.abs(goal.z - ATELIER.z) < ATELIER.d / 2 && pos.z < goal.z - 1) {
      /* an atelier easel: the rows stand in the way, so go in through the aisle between two easels (x 47 or 53) */
      const ax = goal.x <= ATELIER.x - 3 ? ATELIER.x - 3 : ATELIER.x + 3, off = Math.abs(pos.x - ax) > 0.8;
      if (off && pos.z < ATELIER.z - 9) return { x: ax, z: ATELIER.z - 10, way: true };
      if (!off) return { x: ax, z: goal.z, way: true };
    }
    if (rg === 'out') return { x: goal.x, z: goal.z, way: false };
    if (Math.abs(pos.z) > 1.2 && pos.x > OUT.x0 + 2) return { x: OUT.x0 + 3, z: 0, way: true };          /* field -> studio */
    return { x: RM.hx - 3, z: 0, way: true };
  }

