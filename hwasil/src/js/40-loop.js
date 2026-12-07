  /* ---------- loop ---------- */
  /* the feel of moving: leaning into a turn, a runner's stoop and longer stride, a squash on landing, a look about when standing idle. feel.off switches it all off (tests compare) */
  const feel = { hPrev: 0, turn: 0, run: 0, roll: 0, land: 0, look: 0, fov: 0, off: false }; window.__feel = feel;
  function update(dt) {
    let gsp = 0;
    tNow += dt;
    for (let i = 0; i < anim.length; i++) anim[i](dt, tNow);
    farCull(tNow);
    let ix = joy.x + ((keys['d'] || keys['arrowright']) ? 1 : 0) - ((keys['a'] || keys['arrowleft']) ? 1 : 0);
    let iy = joy.y + ((keys['w'] || keys['arrowup']) ? 1 : 0) - ((keys['s'] || keys['arrowdown']) ? 1 : 0);
    const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
    const m = teleOn ? 0 : Math.min(1, len);
    lodT -= dt; if (lodT <= 0) { lodT = 0.5; slotLOD(); }
    miniT -= dt; if (miniT <= 0 && started) { miniT = 0.2; drawMini(); }
    if (started) { if (!t0Play) { t0Play = Date.now(); lastTickT = t0Play; } gaugeT -= dt; if (gaugeT <= 0) { gaugeT = 1; const nw = Date.now(), step = Math.min(5, (nw - lastTickT) / 1000); lastTickT = nw; playTotal += step; playPend += step; const sec = Math.floor(playTotal); timeTxt.textContent = '누적 ' + fmDur(sec); timeBar.style.width = (sec % 3600) / 36 + '%'; if (!rankBox.hidden) drawRank(); playSaveT++; if (playSaveT >= 10) { playSaveT = 0; store('hw-play-sec', String(sec)); store('hw-play-pend', String(Math.floor(playPend))); } playSyncT++; if (playSyncT >= 60) { playSyncT = 0; syncPlay(); } layoutHud(); } }
    if (goal && m > 0.08) goal = null;
    if (mySeat >= 0 && m > 0.08) standUp();
    if (camAim) { camYaw += angDiff(camYaw, camAim.yaw) * Math.min(1, dt * 3); camPitch += (camAim.pitch - camPitch) * Math.min(1, dt * 3); camAim.t -= dt; if (camAim.t <= 0) camAim = null; }
    if (BT.on >= 0) rideBoat(dt, ix, iy, m);
    else if (started && !pad.open && !watch.open && m > 0.08) {
      const sy = Math.sin(camYaw), cy = Math.cos(camYaw);
      const dx = cy * ix - sy * iy, dz = -sy * ix - cy * iy, dl = Math.hypot(dx, dz) || 1, run = (Math.hypot(joy.x, joy.y) > 0.93 || keys['shift']) ? 1.8 : 1, sp = SPEED * m * run * (DV.y < -0.6 ? (DV.hk || 1) : 1);   /* running works indoors too (it used to be outdoors only) */
      if (!runHinted) { runHinted = true; try { if (!localStorage.getItem('hw-runhint')) { localStorage.setItem('hw-runhint', '1'); toast(matchMedia('(pointer: coarse)').matches ? '조이스틱을 끝까지 밀면 달려요 🏃' : 'Shift를 누른 채 방향키(WASD)로 움직이면 달려요 🏃', 5000); } } catch (e) {} }
      wdx = dx / dl; wdz = dz / dl; curSp = lerp(curSp, sp, 1 - Math.exp(-dt * 10));
      tryMove(wdx * curSp * dt, wdz * curSp * dt);
      heading += angDiff(heading, Math.atan2(dx, dz)) * Math.min(1, dt * 12);
      walkAmp = lerp(walkAmp, 1, Math.min(1, dt * 10)); walkPhase += dt * (6 + curSp * 0.9);
    } else if (goal && started && !pad.open && !watch.open) {
      const tg = walkTarget(), gx = tg.x - pos.x, gz = tg.z - pos.z, gd = Math.hypot(gx, gz);
      const g0 = goal;
      if (!tg.way && gd < (g0.place ? 0.7 : 0.5)) {
        goal = null; walkAmp = lerp(walkAmp, 0, 0.5);
        if (g0.place) arrivePlace(g0.place);
        else if (g0.vt !== undefined) window.__vt.arrive(g0.vt);
        else if (g0.tour !== undefined) window.__sculptTour.arrive(g0.tour);
        else if (g0.seat !== undefined) sitBench(g0.seat);
        else if (occupied(g0.idx)) openWatch(g0.idx); else sit(g0.idx);
      } else {
        const ox = pos.x, oz = pos.z, sp = SPEED * (g0.place ? (gd > 25 ? 2.2 : 1.5) : 0.9); gsp = sp;
        tryMove(gx / (gd || 1) * sp * dt, gz / (gd || 1) * sp * dt);
        heading += angDiff(heading, Math.atan2(gx, gz)) * Math.min(1, dt * 12);
        walkAmp = lerp(walkAmp, 1, Math.min(1, dt * 10)); walkPhase += dt * (6 + sp * 0.9);
        g0.stuck = Math.hypot(pos.x - ox, pos.z - oz) < sp * dt * 0.3 ? g0.stuck + dt : 0;
        if (g0.stuck > 0.8 && g0.vt !== undefined) { goal = null; window.__vt.arrive(g0.vt); }
        else if (g0.stuck > 0.8 && g0.tour !== undefined) { goal = null; window.__sculptTour.arrive(g0.tour); }
        else if (g0.stuck > 0.8 && g0.place) { goal = null; snapTo(g0.place); toast(g0.place.name + '에 왔어요', 3000); }       /* blocked on the way: take the shortcut */
        else if (g0.stuck > 0.8) {
          const near = Math.hypot(g0.x - pos.x, g0.z - pos.z) < 4;
          goal = null;
          if (near) { if (g0.seat !== undefined) sitBench(g0.seat); else if (occupied(g0.idx)) openWatch(g0.idx); else sit(g0.idx); }
          else toast('길이 막혔어요. 조이스틱으로 가까이 가 주세요', 4000);
        }
      }
    } else {                                             /* let go of the stick: glide to a stop instead of freezing */
      curSp = lerp(curSp, 0, 1 - Math.exp(-dt * 9));
      if (curSp > 0.3 && started && !pad.open && !watch.open) { tryMove(wdx * curSp * dt, wdz * curSp * dt); walkPhase += dt * (6 + curSp * 0.9); walkAmp = lerp(walkAmp, Math.min(1, curSp / SPEED + 0.1), Math.min(1, dt * 10)); }
      else { curSp = 0; walkAmp = lerp(walkAmp, 0, Math.min(1, dt * 10)); }
    }
    me.swim = BT.on >= 0 ? 0 : swimAt(pos.x, pos.z); const myGY = gY(pos.x, pos.z); diveStep(dt);
    if (jmpV !== 0 || jmpY > 0) { jmpV -= 15 * dt; jmpY += jmpV * dt; if (jmpY <= 0) { jmpY = 0; jmpV = 0; if (!feel.off) { feel.land = 0.24; puff(pos.x + 0.25, pos.z); puff(pos.x - 0.25, pos.z); } } }
    { const k8 = Math.min(1, dt * 8), fs = gsp || curSp;
      feel.turn = lerp(feel.turn, angDiff(feel.hPrev, heading) / Math.max(dt, 0.004), k8); feel.hPrev = heading;
      feel.run = lerp(feel.run, feel.off || walkAmp < 0.3 || me.swim > 0.3 ? 0 : clamp((fs / SPEED - 1.15) / 0.5, 0, 1), Math.min(1, dt * 6));
      feel.roll = lerp(feel.roll, feel.off || me.swim > 0.3 || BT.on >= 0 ? 0 : clamp(-feel.turn * 0.045, -0.2, 0.2) * Math.min(1, walkAmp), k8);
      feel.look = lerp(feel.look, !feel.off && aIdle > 4 && myEasel < 0 && mySeat < 0 && !goal && !me.emote ? Math.sin((aIdle - 4) * 0.8) * 0.55 : 0, Math.min(1, dt * 4)); me.headG.rotation.y = feel.look; }
    animateAvatar(me, walkPhase, walkAmp * (1 + 0.3 * feel.run), tNow, myEasel >= 0, mySeat >= 0 ? (benches[mySeat >> 1].low ? 2 : 1) : BT.on >= 0 ? 1 : 0);
    player.position.set(pos.x, (BT.on >= 0 ? BOATS[BT.on].g.position.y + 0.12 : myGY + Math.abs(Math.sin(walkPhase)) * (0.09 + 0.05 * feel.run) * walkAmp * (1 - me.swim) + DV.y) + me.lift + jmpY, pos.z);
    player.rotation.y = heading + teleSpin; player.rotation.x = 0.11 * walkAmp + 0.15 * feel.run + DV.tilt; player.rotation.z = feel.roll;
    if (walkAmp > 0.6 && !player.userData.hidden) { puffT -= dt; if (puffT <= 0) { puffT = me.swim > 0.4 ? 0.3 : 0.17; if (me.swim > 0.4) ripple(pos.x, pos.z); else puff(pos.x - Math.sin(heading) * 0.2, pos.z - Math.cos(heading) * 0.2); } }
    blob.position.set(pos.x, 0.05 + Math.max(0, myGY), pos.z);
    updateAtmosphere(dt, tNow); underwaterFx(); updateLife(dt, tNow); updateGlow(dt, tNow); sunFollow(pos.x, pos.z); swayT.value = tNow;
    pushPresence(false);
    remotes.forEach(r => {
      const age = Math.min((performance.now() - (r.lt || 0)) / 1000, 0.35), f2 = 1 - Math.exp(-dt * 9);   /* keep gliding along the last known speed until the next update arrives */
      const dx = r.tx + (r.vx || 0) * age - r.x, dz = r.tz + (r.vz || 0) * age - r.z;
      const moving = Math.hypot(dx, dz) > 0.05 || r.w === 1;
      r.x += dx * f2; r.z += dz * f2; r.h += angDiff(r.h, r.th) * Math.min(1, dt * 12);
      r.amp = lerp(r.amp, moving ? 1 : 0, Math.min(1, dt * 10)); if (r.amp > 0.05) r.phase += dt * 10;
      r.av.swim = r.bt ? 0 : swimAt(r.x, r.z);
      animateAvatar(r.av, r.phase, r.amp, tNow, r.e >= 0, r.s >= 0 ? (benches[r.s >> 1].low ? 2 : 1) : r.bt ? 1 : 0);
      if (r.jv || r.jy > 0) { r.jv = (r.jv || 0) - 15 * dt; r.jy = (r.jy || 0) + r.jv * dt; if (r.jy <= 0) { r.jy = 0; r.jv = 0; } }
      r.av.group.position.set(r.x, gY(r.x, r.z) + Math.abs(Math.sin(r.phase)) * 0.09 * r.amp * (1 - r.av.swim) + r.av.lift + (r.jy || 0), r.z); r.av.group.rotation.y = r.h; r.av.group.rotation.x = 0.11 * r.amp; remoteWater(r, dt);
      if (r.amp > 0.6) { r.puffT = (r.puffT || 0) - dt; if (r.puffT <= 0) { r.puffT = 0.25; if (r.av.swim > 0.4) ripple(r.x, r.z); else puff(r.x, r.z); } }
      r.plate.sprite.visible = Math.hypot(r.x - pos.x, r.z - pos.z) < 28;
    });
    updateFx(tNow); updateNpcs(dt); updateArea(dt); updateNature(dt); updateWaterBtns();
    updateSitBtn(); updateViewBtn();
    easels.forEach(e => {
      e.ring.material.opacity = (e.idx === nearIdx ? 0.9 : 0.4) + 0.12 * Math.sin(tNow * 3 + e.idx);
      e.ring.material.color.set(occupied(e.idx) ? 0xd9342b : 0xf3c431);
    });
    boardAcc += dt;
    if (boardAcc > 0.15) {
      boardAcc = 0;
      for (const k in boards) {
        const b = boards[k];
        if (!b.dirty) continue;
        b.dirty = false;
        const e = easels[Number(k)]; paintWork(e.cvs, b, '#d8d0c0'); e.tex.needsUpdate = true;
        if (watch.open && watch.e === Number(k)) fitWatch();
      }
      if (watch.open) updateWatchInfo();
    }
    if (!started) { camYaw += dt * 0.1; camPitch = 0.4; }
    const f = 1 - Math.exp(-dt * 8);
    if (inspect && (Math.hypot(joy.x, joy.y) > 0.2 || keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || keys.arrowleft || keys.arrowright)) exitInspect();
    if (inspect && cptr.size === 0) camYaw += dt * 0.28;                       /* a slow turn of its own until a finger takes over */
    camTx += ((inspect ? inspect.x : pos.x) - camTx) * f; camTz += ((inspect ? inspect.z : pos.z) - camTz) * f; camTy += ((myGY > 0 ? myGY : myGY * 0.4) + DV.y * 0.9 + (BT.on >= 0 ? 0.5 : 0) - camTy) * f;
    const inTun = started && pos.z < TUN.z0 + 1 && rockIn(pos.x, pos.z, 0.5), inCave = started && (inTun || caveD(pos.x, pos.z) < CAVE.r - 0.6);
    camDist += ((started ? camWant : 26) - camDist) * Math.min(1, dt * 3);   /* the same wide view inside the caves: their rock is one-sided, so a camera outside looks straight in */
    if (window.__hanokIn) window.__hanokIn(started && inHanok(pos.x, pos.z, 0.2), inHanok(camera.position.x, camera.position.z, 0.6));
    if (window.__hokuIn) window.__hokuIn(started && inHoku(pos.x, pos.z, 0.6));
    if (window.__goghIn) window.__goghIn(started && inGogh(pos.x, pos.z, 0.2), inGogh(camera.position.x, camera.position.z, 0.6));
    if (window.__caveExt) window.__caveExt(inCave && !inTun); if (window.__caveDark) window.__caveDark(inTun);
    if (inCave && !inTun && window.__caveSt) window.__caveSt(camera.position.x, camera.position.z, pos.x, pos.z);
    if ((pos.x < 85 && pos.z > 60 && pos.z < 150) || inRen(pos.x, pos.z, 40) || inDeg(pos.x, pos.z, 40) || inSeu(pos.x, pos.z, 40)) { for (let i = 0; i < slots.length; i++) { const q = slots[i]; if (q.room !== 'monet' && q.room !== 'renoir' && q.room !== 'degas' && q.room !== 'seurat') continue; q.g.visible = (camera.position.x - q.x) * Math.sin(q.ry) + (camera.position.z - q.z) * Math.cos(q.ry) > -0.4; } }   /* a garden picture seen from behind steps aside, so its back never fills the view */
    if (inTun || caveSeen) { caveSeen = inTun; for (let i = 0; i < slots.length; i++) { const q = slots[i]; if (q.room !== 'cave') continue; q.g.visible = !inTun || (camera.position.x - q.x) * Math.sin(q.ry) + (camera.position.z - q.z) * Math.cos(q.ry) > -0.4; } }   /* in the deep cave a picture seen from behind (the camera is outside the rock) steps aside */
    const uwC = DV.y < -0.6 && pos.x > SEA_X + 1, pe = Math.max(camPitch, uwC ? -0.6 : 0.08), cp = Math.cos(pe);   /* under water the camera may sink below me and look up */      /* below 0.08 the camera stops sinking and starts looking up instead */
    /* no clamping to the walls: walls are one-sided, so from outside they vanish and the view stays wide */
    let dx = camTx + Math.sin(camYaw) * cp * camDist;
    let dy = (inspect ? inspect.y : 2.4 + camTy) + Math.sin(pe) * camDist, lookY = inspect ? inspect.y : 2.0 + camTy + (uwC ? 0 : Math.max(0, 0.08 - camPitch) * 32);
    let dz = camTz + Math.cos(camYaw) * cp * camDist;
    if (DV.y < -0.6 && dx > SEA_X + 1) dy = Math.max(seaFloor(dx, dz) + 0.6, Math.min(dy, -0.4));      /* under water the camera stays under water */
    if (!inCave && !inspect && pos.x > RM.hx + 2 && !(DV.y < -0.6)) {                                            /* on the hills the camera never dips under the ground, and rises when a ridge stands between it and me */
      let need = Math.max(0, gY(dx, dz)) + 1.3;
      for (let k = 0.3; k < 0.95; k += 0.3) { const g = gY(camTx + (dx - camTx) * k, camTz + (dz - camTz) * k) + 0.9, ly = lookY + (dy - lookY) * k; if (g > ly) need = Math.max(need, lookY + (g - lookY) / k); }
      if (need > dy) dy = Math.min(need, dy + 14);
    }
    const artist = pad.open && pad.view !== 'off' && pad.easel >= 0;
    player.visible = !artist && !inspect; blob.visible = !artist && !inspect && DV.y > -0.5 && BT.on < 0; player.userData.hidden = artist;
    if (teleOn || teleK !== 1) { const ks = Math.max(0.001, teleK); player.scale.set(ks, 1 + (1 - ks) * 1.2, ks); if (teleK < 0.02) { player.visible = false; blob.visible = false; } } else if (feel.land > 0) { feel.land -= dt; const q = Math.sin(clamp(feel.land / 0.24, 0, 1) * Math.PI) * 0.15; player.scale.set(1 + q * 0.6, 1 - q, 1 + q * 0.6); }   /* landing from a hop: a quick squash */
    else if (player.scale.x !== 1 || player.scale.y !== 1) player.scale.set(1, 1, 1);
    if (hiddenEasel >= 0 && (!artist || hiddenEasel !== pad.easel)) { easels[hiddenEasel].grp.visible = true; easels[hiddenEasel].ring.visible = true; hiddenEasel = -1; }
    if (artist && hiddenEasel !== pad.easel) { hiddenEasel = pad.easel; easels[hiddenEasel].grp.visible = false; easels[hiddenEasel].ring.visible = false; }   /* clear view past my own easel */
    if (artist) {                                       /* the artist's own eyes: from the seat, over the easel, towards the scenery */
      const ha = heading + look.yaw, fx = Math.sin(ha), fz = Math.cos(ha), f = 1 - Math.exp(-dt * 6);
      camPos.lerp(_v.set(pos.x, 4.3, pos.z), f); lookCur.lerp(_v2.set(pos.x + fx * 30, 4.0 + Math.tan(look.pitch) * 30, pos.z + fz * 30), f);
      camera.position.copy(camPos); camera.lookAt(lookCur);
      const sB = (camPos.z > RM.hz) === (pos.z > RM.hz);
      if (sB !== seamShown) { seamShown = sB; seam.forEach(m => { m.visible = sB; }); }
      for (let i = 0; i < onWall.length; i++) { const w = onWall[i], c = camPos[w.ax], pc = w.ax === 'x' ? camTx : camTz; w.o.visible = w.inside > 0 ? (c > w.lim && pc > w.lim - 1.5) : (c < w.lim && pc < w.lim + 1.5); }   /* only while I am on that side too, so a camera that swings through the wall behind me never has the next room's pictures in front of my face */
      return;
    }
    if (!camInit) { camPos.set(dx, dy, dz); camInit = true; } else camPos.lerp(_v.set(dx, dy, dz), 1 - Math.exp(-dt * 10));
    camera.position.copy(camPos);
    camera.lookAt(camTx, lookY, camTz);
    lookCur.set(camTx, lookY, camTz);
    updateOccluders(dt, camPos, inspect ? _v2.set(inspect.x, 2.0, inspect.z) : _v2.set(pos.x, 2.0 + Math.max(0, myGY), pos.z));
    updateLos(dt, camPos, _v2);
    const seamOn = (camPos.z > RM.hz) === (camTz > RM.hz);
    if (seamOn !== seamShown) { seamShown = seamOn; seam.forEach(m => { m.visible = seamOn; }); }
    for (let i = 0; i < onWall.length; i++) { const w = onWall[i], c = camPos[w.ax], pc = w.ax === 'x' ? camTx : camTz; w.o.visible = w.inside > 0 ? (c > w.lim && pc > w.lim - 1.5) : (c < w.lim && pc < w.lim + 1.5); }   /* only while I am on that side too, so a camera that swings through the wall behind me never has the next room's pictures in front of my face */
  }
  const camPos = new T.Vector3(), _v = new T.Vector3(), _v2 = new T.Vector3(), lookCur = new T.Vector3(0, 2, 0), look = { yaw: 0, pitch: 0, zoom: 1 }; let camInit = false, seamShown = true, hiddenEasel = -1, camTy = 0;
  let last = performance.now(), fpsT0 = 0, fpsN = 0, slowWin = 0;
  /* the action buttons are bubbles over the thing they are about: project it to the screen, keep the bubble clear of the corners (joystick, map, bars) */
  const _bv = new T.Vector3();
  function placeBubble(btn, tg, lift) {
    if (btn.hidden) return;
    const W = window.innerWidth, H = window.innerHeight; let x = W / 2, y = H * 0.6;
    if (tg) {
      _bv.set(tg.x, tg.y, tg.z).project(camera);
      if (_bv.z < 1 && Math.abs(_bv.x) < 3) { x = (_bv.x * 0.5 + 0.5) * W; y = (-_bv.y * 0.5 + 0.5) * H; }
    }
    y += lift || 0;
    x = Math.max(80, Math.min(W - 80, x)); y = Math.max(150, Math.min(H * 0.68, y));
    const L2 = x.toFixed(0) + 'px', T2 = y.toFixed(0) + 'px';
    if (btn.style.left !== L2) btn.style.left = L2;
    if (btn.style.top !== T2) btn.style.top = T2;      /* only touch the style when it changed */
  }
  function placeBubbles(dt) { actTick(dt); }
  const PERF = { last: 0, acc: 0, n: 0, saved: 0, d: {} }; try { PERF.d = JSON.parse(localStorage.getItem('hw-perf') || '{}') || {}; } catch (e) { PERF.d = {}; }
  const perfRows = () => Object.keys(PERF.d).map(k => ({ k: k, fps: PERF.d[k][1] > 0 ? PERF.d[k][0] / PERF.d[k][1] : 0, min: PERF.d[k][2], sec: PERF.d[k][1] })).filter(r => r.sec >= 2).sort((a, b) => a.fps - b.fps);
  const perfText = () => '도토리 미술관 속도 기록 · 화질 ' + (MID ? '중간' : HI ? '높음' : '낮음') + (ECO && !MID ? '(가볍게)' : '') + ' · 화면 ' + window.innerWidth + '×' + window.innerHeight + ' @' + (window.devicePixelRatio || 1).toFixed(1) + ' (그리는 배율 ' + renderer.getPixelRatio().toFixed(1) + ')\n' + perfRows().map(r => r.k + ': 평균 ' + r.fps.toFixed(0) + ' / 최저 ' + r.min.toFixed(0) + ' (' + Math.round(r.sec) + '초)').join('\n');
  window.__perf = { rows: perfRows, text: perfText, d: PERF };
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt);
    sky.position.copy(camera.position); if (window.__hwRanges) window.__hwRanges.forEach(r => r.position.set(camera.position.x, r.userData.followY || 0, camera.position.z)); if (!sky.visible) { SKYO.forEach(o => { o.visible = false; }); SKYO.hid = true; } else if (SKYO.hid) { SKYO.hid = false; SKYO.forEach(o => { if (!o.userData.hooked) o.visible = true; }); }
    /* speed log: how many frames a second this device draws in each place (kept on the device; shown in the settings so it can be copied out) */
    if (started && !pad.open && !watch.open && !document.hidden) { const fdt = (now - PERF.last) / 1000; PERF.last = now; if (fdt > 0 && fdt < 1) { PERF.acc += fdt; PERF.n++; if (PERF.acc >= 2) { const nm = (DV.y < -0.6 ? '바닷속' : areaNameAt(pos.x, pos.z) || '기타') + (ATM.night > 0.6 ? ' (밤)' : ''), r = PERF.d[nm] || (PERF.d[nm] = [0, 0, 999]), fps = PERF.n / PERF.acc; r[0] += PERF.n; r[1] += PERF.acc; if (fps < r[2]) r[2] = fps; PERF.acc = 0; PERF.n = 0; if (now - PERF.saved > 10000) { PERF.saved = now; try { localStorage.setItem('hw-perf', JSON.stringify(PERF.d)); } catch (e) {} } } } } else PERF.last = now;
    if (HI && started && !pad.open && !watch.open && !document.hidden && !navigator.webdriver) {          /* a slow phone: drop to low quality by itself (not when automated tests run) */
      if (!fpsT0) { fpsT0 = now; fpsN = 0; }
      fpsN++;
      if (now - fpsT0 > 6000) { const fps = fpsN * 1000 / (now - fpsT0); if (fps < 20 && ++slowWin >= 2) { store('hw-q', 'lo'); toast('화면이 느려서 그래픽을 낮출게요. 설정에서 다시 올릴 수 있어요.', 3500); setTimeout(() => location.reload(), 2500); } else if (fps >= 20) slowWin = 0; fpsT0 = now; fpsN = 0; }
    } else fpsT0 = 0;
    const artistView = pad.open && pad.view !== 'off' && pad.easel >= 0;
    if (!watch.open && (!pad.open || artistView)) {
      const W = window.innerWidth, H = window.innerHeight, sh = Math.round(H * 0.3), split = artistView && pad.view === 'split';
      const vh = split ? sh : H, asp = W / vh, fov = (asp < 1 ? 64 : 52) * (artistView ? look.zoom : 1) + (artistView ? 0 : Math.round(feel.run * 45) / 10);   /* running opens the view a little */
      if (split) { renderer.setScissorTest(true); renderer.setViewport(0, H - sh, W, sh); renderer.setScissor(0, H - sh, W, sh); }
      else { renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); }
      if (Math.abs(camera.aspect - asp) > 1e-4 || camera.fov !== fov) { camera.aspect = asp; camera.fov = fov; camera.updateProjectionMatrix(); }
      chunkCull();
      renderer.render(scene, camera);
      if (shotReq) { shotReq = false; try { renderer.domElement.toBlob(saveShot, 'image/jpeg', 0.92); } catch (e) { toast('사진을 저장하지 못했어요', 2500); } }
      placeBubbles(dt);
      if (photoReq) doCapture();
    }
    requestAnimationFrame(frame);
  }
  onResize();
