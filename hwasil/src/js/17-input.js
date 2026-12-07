  /* ---------- state & input ---------- */
  const START = { x: 0, z: 20.5 };
  const pos = { x: START.x, z: START.z };
  let heading = Math.PI, camYaw = 0, camPitch = 0.5, camDist = 24, camTx = pos.x, camTz = pos.z;
  /* the phone's back button: first it closes whatever is open; with nothing open it asks before leaving. A second back while the question is up really leaves */
  function backTrap() { try { history.pushState({ hw: 1 }, ''); } catch (e) {} }
  window.addEventListener('popstate', () => { if (!started) return; const q = $('#quitAsk');
    if (!q.hidden) return;                                                    /* back again while asked: the browser is already leaving */
    const vis = id => { const e = $(id); return e && !e.hidden; };
    for (const c of [['#art', '#artClose'], ['#viewer', '#viewerClose'], ['#photoView', '#photoClose'], ['#watch', '#watchClose']]) if (vis(c[0])) { $(c[1]).click(); backTrap(); return; }   /* a picture being looked at closes first */
    if (vis('#exAsk')) { $('#exAsk').hidden = true; backTrap(); return; }
    if (pad.open) { $('#padClose').click(); backTrap(); return; }
    const open = Array.from(document.querySelectorAll('body > div:not([hidden]) > .sheet')).map(e => e.parentNode).filter(e => e.id !== 'quitAsk' && e.id !== 'intro');
    if (open.length) { const top = open[open.length - 1], b = top.querySelector('.sheetHead .btn, [id$="Close"]'); if (b) b.click(); else top.hidden = true; backTrap(); return; }
    if (inspect) { exitInspect(); backTrap(); return; }
    if (vis('#cleanBar')) { $('#cleanExit').click(); backTrap(); return; }
    if (vis('#sceneBar')) { $('#sceneStop').click(); backTrap(); return; }
    if (vis('#moreMenu')) { $('#moreMenu').hidden = true; backTrap(); return; }
    if (vis('#emoteBar')) { $('#emoteBar').hidden = true; backTrap(); return; }
    q.hidden = false; });
  $('#quitStay').addEventListener('click', () => { $('#quitAsk').hidden = true; backTrap(); });
  /* leaving: back to where I came from; an installed app or a fresh tab has nowhere to go back to, so there it returns to the door (the entrance screen), which also leaves the room */
  let gone = false; window.addEventListener('pagehide', () => { gone = true; });
  $('#quitGo').addEventListener('click', () => { history.back(); setTimeout(() => { if (gone) return; try { window.close(); } catch (e) {} setTimeout(() => { if (!gone) location.reload(); }, 300); }, 500); });
  let started = false, walkPhase = 0, walkAmp = 0, tNow = 0, myEasel = -1, mySeat = -1, curSp = 0, wdx = 0, wdz = 0, puffT = 0;
  const joy = { x: 0, y: 0 }, keys = {};
  const SPEED = 7.5; let runHinted = false;
  const joyEl = $('#joy'), knob = $('#knob'), JR = 42;
  let joyId = null;
  function moveJoy(e) {
    const r = joyEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy);
    if (d > JR) { dx *= JR / d; dy *= JR / d; }
    knob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    joy.x = dx / JR; joy.y = -dy / JR;
  }
  function resetJoy() { joyId = null; joy.x = 0; joy.y = 0; knob.style.transform = 'translate(-50%, -50%)'; }
  joyEl.addEventListener('pointerdown', e => { joyId = e.pointerId; try { joyEl.setPointerCapture(e.pointerId); } catch (x) {} moveJoy(e); e.preventDefault(); });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === joyId) moveJoy(e); });
  ['pointerup', 'pointercancel'].forEach(ev => joyEl.addEventListener(ev, e => { if (e.pointerId === joyId) resetJoy(); }));
  /* world camera: drag = turn and tilt (drag up = look up at the ceiling), two fingers or the wheel = zoom */
  const cptr = new Map(); let camWant = 17, camAim = null;
  /* inspect: tap a statue and the camera circles it; drag to turn it, pinch to zoom; walking or the close button ends it */
  let inspect = null, inspectSaved = null;
  function enterInspect(sl) {
    if (!sl || sl.sx === undefined) return;
    if (!inspect) inspectSaved = { want: camWant, pitch: camPitch };
    inspect = { sl: sl, x: sl.sx, z: sl.sz, y: sl.base + sl.tall * 0.45 };
    window.__inspectId = sl.id; camWant = Math.min(34, Math.max(9, sl.tall * 1.5 + 5)); camPitch = 0.32; camAim = sl.panel ? { yaw: sl.face > 0 ? 0 : Math.PI, pitch: 0.14, t: 2.5 } : null;
    $('#isTitle').textContent = (sl.cat && sl.cat.title) || ''; $('#inspectBar').hidden = false;
  }
  function exitInspect() {
    if (!inspect) return;
    inspect = null; window.__inspectId = ''; $('#inspectBar').hidden = true;
    if (inspectSaved) { camWant = inspectSaved.want; camPitch = inspectSaved.pitch; inspectSaved = null; }
  }
  $('#isClose').addEventListener('click', exitInspect);
  $('#isInfo').addEventListener('click', () => { if (inspect) showDocent(inspect.sl); });
  cv.addEventListener('pointerdown', e => { cptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', e => {
    const q = cptr.get(e.pointerId); if (!q) return;
    if (cptr.size >= 2) {
      const a = Array.from(cptr.values()), other = a.find(v => v !== q) || a[0];
      const nd = Math.hypot(e.clientX - other.x, e.clientY - other.y), od = Math.hypot(q.x - other.x, q.y - other.y);
      if (od > 10 && nd > 10) camWant = clamp(camWant * od / nd, 5, 34);
    } else { camAim = null; camYaw -= (e.clientX - q.x) * 0.0065; camPitch = clamp(camPitch + (e.clientY - q.y) * 0.004, -0.75, 1.5); }
    q.x = e.clientX; q.y = e.clientY;
  });
  ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, e => { cptr.delete(e.pointerId); }));
  cv.addEventListener('wheel', e => { camWant = clamp(camWant * (e.deltaY > 0 ? 1.1 : 0.91), 5, 34); e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', e => { if (e.target && e.target.tagName === 'INPUT') return; keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

  /* THE WALK TABLE: every stretch of ground I can stand on, one row each (name, test). walkable() is just "any row says yes". A new area = one more row. */
  const WALK = [
    ['중앙 홀', (x, z) => Math.abs(x) <= RM.hx - 1 && Math.abs(z) <= RM.hz - 1],
    ['남쪽 문', (x, z) => Math.abs(x) <= DOOR - 0.5 && z > RM.hz - 1.01 && z <= GZ0 + 1.01],
    ['신진 작가관', (x, z) => Math.abs(x) <= GX - 1 && z >= GZ0 + 1 && z <= GZ1 - 1],
    ['별관 문', (x, z) => Math.abs(x) <= DOOR - 0.5 && z > GZ1 - 1.01 && z <= GZ1 + 1.01],
    ['별관', (x, z) => Math.abs(x) <= GX - 1 && z >= GZ1 + 1 && z <= GZ2 - 1],
    ['큰 문', (x, z) => Math.abs(x) <= DOOR - 0.5 && z <= -RM.hz + 1.01 && z >= -RM.hz - 1.01],
    ['로툰다', (x, z) => Math.abs(x) <= 19 && z <= -RM.hz - 1 && z >= GGS + 1],
    ['대회랑', (x, z) => Math.abs(x) <= GG.hw - 1 && z <= GGS + 1.01 && z >= GGZ + 1],
    ['둥근 홀', (x, z) => GGAPW.some((w, g) => Math.hypot(x, z - gapZ(g)) <= GGR - 1)],
    ['서쪽 문', (x, z) => Math.abs(z - WZ) <= DOOR - 0.5 && ((x <= -GX + 1.01 && x >= -GX - 1.01) || (x <= W1X + 1.01 && x >= W1X - 1.01))],
    ['서쪽 전시관 1', (x, z) => x >= W1X + 1 && x <= -GX - 1 && z >= GZ0 + 1 && z <= GZ1 - 1],
    ['서쪽 전시관 2', (x, z) => x >= W2X + 1 && x <= W1X - 1 && z >= GZ0 + 1 && z <= GZ1 - 1],
    ['동쪽 문', (x, z) => Math.abs(z) <= DOOR - 0.5 && x > RM.hx - 1.01 && x <= OUT.x0 + 0.01],
    ['마을 문', (x, z) => z < OUT.z0 && Math.abs(x - NORTH.x) <= 2.1 && z >= -70.6],
    ['알프스 마을', (x, z) => z >= -92 && z <= -70.4 && x >= 67 + (-68 - z) * -0.125 && x <= 107 + (-68 - z) * 0.533],
    ['마을 들판', (x, z) => z >= -92.4 && z <= OUT.z0 + 0.1 && x >= 44 && x <= 148 && !(caveD(x, z) < CAVE.r + 1.3)],   /* the meadows either side of the village, from the foothills down to the field: nothing invisible in the way */
    ['골짜기 길', (x, z) => Math.abs(x - NORTH.x) <= 4.5 && z >= -128 && z < -91.9],
    ['산자락', (x, z) => x >= HILL.x0 && x <= 148 && z >= HILL.z0 && z <= HILL.z1],
    ['해안 길', (x, z) => { if (!(x >= 126 && x <= 148 && z > HILL.z1 && z < OUT.z0)) return false; const d = caveD(x, z); return d < CAVE.r - 1.1 || d > CAVE.r + 1.3 || caveAng(x, z) < CAVE.mouth * 0.72; }],   /* the cave's rock wall is solid except at its mouth */
    ['눈밭', (x, z) => z < OUT.z0 && Math.hypot(x - NORTH.x, z - NORTH.sz) <= NORTH.sr],
    ['깊은 동굴', (x, z) => z < TUN.z0 + 1 && rockIn(x, z, 1.5)],
    ['바다', (x, z) => z >= OUT.z0 && x > OUT.x1 && x <= SWIM.x1 && z >= SWIM.z0 && z <= SWIM.z1 && Math.hypot(x - ISLE.tx, z - ISLE.tz) > 2.3],   /* (the lighthouse itself is solid) */
    ['도토리 궁', (x, z) => (z > MKT.z1 - 6.5 && z <= PALC.z0 + 3.5 && Math.abs(x - PALC.cx) < 3.6) || (z > PALC.z0 + 3 && z < PALC.z1 - 2.6 && x > PALC.x0 + 2.6 && x < PALC.x1 - 2.6)],
    ['등불 야시장', (x, z) => z > OUT.z1 - 0.2 && z <= MKT.z1 - 6 && x >= MKT.x0 + 4.5 && x <= MKT.x1 - 4.5 && (z >= MKT.z0 + 2.5 || Math.abs(x - MKT.cx) < 3.6) && !mktSolid(x, z)],
    ['들판', (x, z) => x >= OUT.x0 && x <= OUT.x1 && z >= OUT.z0 && z <= OUT.z1 && !(x < RM.hx + 6 && Math.abs(Math.abs(z) - 15.5) < 3.4)]   /* (the two bell towers on the garden front are solid) */
  ];
  function walkable(x, z) { for (let i = 0; i < WALK.length; i++) if (WALK[i][1](x, z)) return true; return false; }
  const walkZone = (x, z) => { for (let i = 0; i < WALK.length; i++) if (WALK[i][1](x, z)) return WALK[i][0]; return ''; };
  window.__tryMove = (a, b) => tryMove(a, b); window.__cols = () => colliders;
  /* a way round walls and furniture, for the guided walks: A* on a half-metre grid over the stretch between the two points, then the corners that are not needed are dropped.
     Returns the points to walk through one after the other (the last is the goal), or null when no way is found. */
  function findPath(x0, z0, x1, z1) {
    const S = 0.5, M = 12, bx = Math.min(x0, x1) - M, bz = Math.min(z0, z1) - M, W = Math.ceil((Math.abs(x1 - x0) + 2 * M) / S) + 1, H = Math.ceil((Math.abs(z1 - z0) + 2 * M) / S) + 1, N = W * H;
    if (N > 90000) return null;
    const near = colliders.filter(c => c.x > bx - 3 && c.x < bx + W * S + 3 && c.z > bz - 3 && c.z < bz + H * S + 3), fc = new Int8Array(N);
    const okAt = (x, z) => { if (!walkable(x, z)) return false; for (let i = 0; i < near.length; i++) { const c = near[i]; if (Math.hypot(c.x - x, c.z - z) < c.r + 0.62) return false; } return true; };
    const free = k => { if (!fc[k]) fc[k] = okAt(bx + (k % W) * S, bz + ((k / W) | 0) * S) ? 1 : 2; return fc[k] === 1; };
    const cell = (x, z) => { const i0 = Math.round((x - bx) / S), j0 = Math.round((z - bz) / S); for (let r = 0; r < 6; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const i = i0 + di, j = j0 + dj; if (i >= 0 && j >= 0 && i < W && j < H && free(j * W + i)) return j * W + i; } return -1; };
    const a = cell(x0, z0), b = cell(x1, z1); if (a < 0 || b < 0) return null;
    const g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N), open = [a], bi = b % W, bj = (b / W) | 0; g[a] = 0;
    const hh = k => Math.hypot((k % W) - bi, ((k / W) | 0) - bj);
    let found = false, guard = 0;
    while (open.length && guard++ < 40000) {
      let m = 0; for (let i = 1; i < open.length; i++) if (g[open[i]] + hh(open[i]) < g[open[m]] + hh(open[m])) m = i;
      const k = open[m]; open[m] = open[open.length - 1]; open.pop(); if (shut[k]) continue; shut[k] = 1; if (k === b) { found = true; break; }
      const ci = k % W, cj = (k / W) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= W || j >= H) continue; const q = j * W + i; if (shut[q] || !free(q)) continue;
        if (di && dj && (!free(cj * W + i) || !free(j * W + ci))) continue;                       /* no cutting across a corner */
        const ng = g[k] + (di && dj ? 1.414 : 1); if (ng < g[q]) { g[q] = ng; from[q] = k; open.push(q); } }
    }
    if (!found) return null;
    const pts = []; for (let k = b; k >= 0; k = from[k]) pts.push({ x: bx + (k % W) * S, z: bz + ((k / W) | 0) * S }); pts.reverse();
    const clear = (p, q) => { const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(d / 0.25); for (let i = 1; i < n; i++) { const u = i / n; if (!okAt(p.x + (q.x - p.x) * u, p.z + (q.z - p.z) * u)) return false; } return true; };
    const out = []; let cur = { x: x0, z: z0 }, i = 0;
    while (i < pts.length) { let j = pts.length - 1; while (j > i && !clear(cur, pts[j])) j--; out.push(pts[j]); cur = pts[j]; i = j + 1; }
    out.push({ x: x1, z: z1 }); return out;
  }
  function tryMove(mx, mz) {
    const ox = pos.x, oz = pos.z;
    const sk = swimAt(ox, oz); if (sk) { mx *= 1 - 0.4 * sk; mz *= 1 - 0.4 * sk; }                                                          /* the water slows me down */
    if (ox >= HILL.x0 - 2 && ox <= HILL.x1 + 2 && oz <= -88) { const run = Math.hypot(mx, mz) || 1, sl = (gY(ox + mx, oz + mz) - gY(ox, oz)) / run; if (sl > 0) { const f = Math.max(0.42, 1 - sl * 0.55); mx *= f; mz *= f; } }   /* uphill is slower */
    const nx = ox + mx, nz = oz + mz;
    if (walkable(nx, nz)) { pos.x = nx; pos.z = nz; } else if (walkable(nx, oz)) pos.x = nx; else if (walkable(ox, nz)) pos.z = nz;
    for (let i = 0; i < colliders.length; i++) {
      const q = colliders[i]; if (q.low && jmpY > 0.45) continue;   /* mid-hop, fences, benches and log piles pass underneath */
      const dx = pos.x - q.x, dz = pos.z - q.z, d = Math.hypot(dx, dz), min = q.r + 0.55;
      if (d < min && d > 1e-4) { pos.x = q.x + dx / d * min; pos.z = q.z + dz / d * min;
        const ml = Math.hypot(mx, mz); if (ml > 1e-4 && (mx * dx + mz * dz) / (ml * d) < -0.92) { const sd = (mx * dz - mz * dx) > 0 ? -1 : 1; pos.x += -dz / d * sd * ml * 0.85; pos.z += dx / d * sd * ml * 0.85; }   /* walking straight into something round: slip round it instead of stopping dead */
      }
    }
    if (!walkable(pos.x, pos.z)) { pos.x = ox; pos.z = oz; }
  }

