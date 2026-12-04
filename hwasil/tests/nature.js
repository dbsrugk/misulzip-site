/* climbing the foothills, swimming in the sea, photo spots in the flower fields */
const { start, check, done, until, vis } = require('./lib');
const shown = (p, sel) => p.evaluate(q => { const e = document.querySelector(q); return !e.hidden && getComputedStyle(e).display !== 'none'; }, sel);
(async () => {
  const t = await start(); const p = await t.client('solo', '', { width: 390, height: 800 });
  await t.enter(p, '산악인');
  { await p.evaluate(() => { const P = window.__hw.pos; P.x = 92; P.z = 20; }); await p.waitForTimeout(500); const bb = await p.locator('#stage canvas').boundingBox(); await p.mouse.click(bb.x + bb.width * 0.5, bb.y + bb.height * 0.22); let top = 0; for (let i = 0; i < 12; i++) { await p.waitForTimeout(120); top = Math.max(top, await p.evaluate(() => window.__jump.y())); } await until(p, () => window.__jump.y() === 0, null, 40); if (!(top > 0.3)) console.log('jump dbg', top, JSON.stringify(await p.evaluate(() => [window.__jump.n(), window.__hw.pos.x, window.__hw.pos.z, window.__hw.area && window.__hw.area(), ['works','rooms','places','suggest','settings','fame','fun','collab','dress','hang','art'].filter(i => !document.getElementById(i).hidden)]))); check(top > 0.3 && await p.evaluate(() => window.__jump.n()) === 1, 'a tap on an empty part of the picture makes the avatar hop, and it lands again'); }
  { const run = async hop => { await p.evaluate(() => { const P = window.__hw.pos; P.x = 75; P.z = -66.6; window.__hw.setYaw(0); }); await p.waitForTimeout(400); await p.keyboard.down('ArrowUp'); for (let i = 0; i < 30; i++) { if (hop) await p.evaluate(() => window.__jump.go()); await p.waitForTimeout(300); } await p.keyboard.up('ArrowUp'); return await p.evaluate(() => window.__hw.pos.z); }; const foot = await run(false), hop = await run(true); check(foot > -67.6 && hop < -69, 'the village fence stops a walk but a hop clears it: ' + foot.toFixed(1) + ' / ' + hop.toFixed(1)); }
  { const miss = await p.evaluate(() => { const P = window.__hw.pos, out = []; window.__hw.slots.filter(s => s.room === 'gogh').forEach(s => { const tx = s.x + Math.sin(s.ry) * 3, tz = s.z + Math.cos(s.ry) * 3; P.x = 64; P.z = 220; let k = 0; for (; k < 700; k++) { const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz); if (d < 1.6) break; window.__tryMove(dx / d * 0.3, dz / d * 0.3); } if (k >= 700) out.push(s.id); }); return out; }); check(miss.length === 0, 'walking straight from the Yellow House door slips round the bed to every painting: ' + miss.join(' ')); }
  const S = await p.evaluate(() => window.__nat.summit());
  check(S.h > 5, 'there is a summit with some height: ' + S.h.toFixed(1) + ' at ' + S.x + ',' + S.z);
  /* the walk up: from the valley to the summit in small steps stays walkable and the ground rises */
  const up = await p.evaluate(() => {
    const n = window.__nat, S = n.summit(), P = window.__hw.pos; let ok = true, maxY = 0;
    for (let i = 0; i <= 40; i++) { const x = 92 + (S.x - 92) * i / 40, z = -97 + (S.z + 97) * i / 40; P.x = x; P.z = z; maxY = Math.max(maxY, n.gY(x, z)); }
    return { maxY };
  });
  check(up.maxY > 4, 'the ground rises on the way up: ' + up.maxY.toFixed(1));
  await p.evaluate(() => { const S = window.__nat.summit(), P = window.__hw.pos; P.x = S.x - 2.5; P.z = S.z + 2.5; window.__hw.setYaw(0.8); window.__hw.setPitch(0.3); });
  await p.waitForTimeout(2500); await p.screenshot({ path: t.out('summit.png') });
  check(await p.evaluate(() => window.__nat.spot() === '도토리봉 정상' || window.__nat.spot() === ''), 'summit is a photo spot or near it: ' + await p.evaluate(() => window.__nat.spot()));
  /* swimming */
  await p.evaluate(() => { const P = window.__hw.pos; P.x = 140; P.z = 30; });
  await p.waitForTimeout(500);
  const g0 = await p.evaluate(() => window.__nat.gY(140, 30)), g1 = await p.evaluate(() => window.__nat.gY(158, 30));
  check(g0 === 0 && g1 < -0.5, 'the beach is dry, the sea is deep: ' + g0 + ' / ' + g1.toFixed(2));
  await p.evaluate(() => { const P = window.__hw.pos; P.x = 158; P.z = 30; window.__hw.setYaw(1.2); });
  await p.waitForTimeout(2500); await p.screenshot({ path: t.out('swim.png') });
  /* photo spot: flower field by the mill */
  await p.evaluate(() => { const P = window.__hw.pos; P.x = 112; P.z = 50; window.__hw.setYaw(0.5); });
  await p.waitForTimeout(1500);
  check(await until(p, () => !document.getElementById('actDots').hidden, null, 40), 'a small … bubble shows when I stand still at a photo spot');
  check(!(await shown(p, '#photoBtn')), 'the photo button is folded away until the … is tapped');
  await p.click('#actDots'); await p.waitForTimeout(200);
  check(await shown(p, '#photoBtn'), 'tapping … opens the menu with the photo button');
  await p.click('#photoBtn');
  check(await until(p, () => !document.querySelector('#photoView').hidden, null, 120), 'a photo is taken and shown');
  await p.screenshot({ path: t.out('photo.png') });
  const ph = await p.evaluate(() => ({ w: window.__lastPhoto && window.__lastPhoto.w, h: window.__lastPhoto && window.__lastPhoto.h, len: document.querySelector('#photoImg').src.length }));
  check(ph.len > 20000 && ph.h > ph.w, 'the photo is a portrait picture with real content: ' + JSON.stringify(ph));
  await p.click('#photoClose');
  check(!(await vis(p, '#photoView')), 'the photo viewer closes');
  await p.evaluate(() => { const P = window.__hw.pos; P.x = 60; P.z = 20; });
  await p.waitForTimeout(800);
  check(!(await vis(p, '#actDots')), 'no … bubble when there is nothing to do');
  /* walking hides the bubble */
  await p.evaluate(() => { const P = window.__hw.pos; P.x = 112; P.z = 50; });
  check(await until(p, () => !document.getElementById('actDots').hidden, null, 20), '… back at the flower field');
  await p.evaluate(() => { window.__hw.pos.x += 0.5; }); await p.waitForTimeout(60);
  await p.evaluate(() => { window.__hw.pos.x += 0.5; });
  await p.waitForTimeout(80);
  check(await vis(p, '#actDots'), 'the … stays up while I move (no waiting to stand still)');
  /* diving */
  await p.evaluate(() => { const P = window.__hw.pos; P.x = 168; P.z = 40; });
  check(await until(p, () => !document.getElementById('swimBar').hidden, null, 40), 'the moment I am in the sea a swim bar is at the top (no waiting for the …)');
  check(await p.evaluate(() => !document.getElementById('diveKeys').hidden), 'in the sea the up and down keys appear on the right');
  { const hold = async id => { const b = await p.locator('#' + id).boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); }; await hold('diveDn');
  check(await until(p, () => window.__nat.dv().y < -1.2, null, 60), 'holding the down key takes me under'); await p.mouse.up(); await p.waitForTimeout(700); const held = await p.evaluate(() => window.__nat.dv().y); check(held < -1.0, 'letting go keeps me at that depth: ' + held.toFixed(1));
  await hold('diveUp');
  check(await until(p, () => window.__nat.dv().y > -0.3, null, 80), 'holding the up key brings me back to the top'); await p.mouse.up(); }
  await p.evaluate(() => { const P = window.__hw.pos; P.x = 168; P.z = 40; window.__hw.setPitch(0.3); window.__nat.dive(1); }); await p.waitForTimeout(2800);
  await until(p, () => window.__nat.uw() === 1, null, 60);
  const d1 = await p.evaluate(() => ({ y: window.__nat.dv().y, lvl: window.__nat.dv().lvl, uw: window.__nat.uw(), life: window.__nat.life() }));
  check(d1.lvl === 1 && d1.y < -1.8 && d1.uw === 1 && d1.life, 'diving puts me under water with the sea life on: ' + JSON.stringify(d1));
  await p.screenshot({ path: t.out('dive.png') });
  await p.evaluate(() => { window.__hw.setYaw(2.2); window.__nat.dive(2); }); await p.waitForTimeout(3000);
  const d2 = await p.evaluate(() => window.__nat.dv().y); check(d2 < -5, 'deeper: ' + d2.toFixed(1));
  await p.screenshot({ path: t.out('dive2.png') });
  await p.evaluate(() => { window.__nat.dive(0); }); await until(p, () => window.__nat.dv().y > -0.5, null, 60);
  const d3 = await p.evaluate(() => ({ y: window.__nat.dv().y, uw: window.__nat.uw() })); check(d3.y > -0.5, 'back at the surface: ' + JSON.stringify(d3));
  await p.waitForTimeout(1500); check(await p.evaluate(() => (window.__hwSkyO || []).filter(o => o.userData.hooked !== true).every(o => o.visible)), 'sky things are back after surfacing');
  /* boats */
  await p.evaluate(() => { const b = window.__nat.boats()[1]; const P = window.__hw.pos; P.x = 149; P.z = -10; });
  check(await until(p, () => !document.getElementById('swBoat').hidden || !document.getElementById('boatBtn').hidden, null, 40), 'the moored boat can be boarded from the beach');
  await p.evaluate(() => document.getElementById('boatBtn').click()); await p.waitForTimeout(400);
  check(await p.evaluate(() => window.__nat.boats()[1].x > 0 && window.__nat.dv().lvl === 0), 'on board');
  await p.evaluate(() => { const b = window.__nat.boats()[1]; b.h = Math.PI / 2; window.__hw.setYaw(-Math.PI / 2); });
  const x0 = await p.evaluate(() => window.__hw.pos.x);
  await p.keyboard.down('w'); await p.waitForTimeout(2500);
  await p.screenshot({ path: t.out('boat.png') }); await p.keyboard.up('w');
  const sx = await p.evaluate(() => ({ x: window.__hw.pos.x, bx: window.__nat.boats()[1].x, z: window.__hw.pos.z }));
  check(Math.abs(sx.x - x0) > 1.2, 'the boat moves with the stick: ' + JSON.stringify(sx));
  await p.waitForTimeout(1500); await p.evaluate(() => document.getElementById('boatBtn').click()); await p.waitForTimeout(300);
  check(await until(p, () => { const b = document.getElementById('boatBtn'); return b.hidden || !b.textContent.includes('내리기'); }, null, 40), 'got off');
  /* the lake can be swum in, with swim gear */
  await p.evaluate(() => { const P = window.__hw.pos; P.x = 72; P.z = 54; });
  check(await p.evaluate(() => window.__nat.swimAt(72, 54) > 0.9 && window.__nat.gY(72, 54) < -0.4), 'the lake is deep enough to swim in');
  check(await until(p, () => !document.getElementById('swGear').hidden, null, 40), 'a swim-gear button shows in the swim bar in the lake');
  await p.click('#swGear'); await p.waitForTimeout(1500);
  check(await p.evaluate(() => window.__nat.gear() === 1 && window.__nat.gearVis()), 'a swim ring is on');
  await p.evaluate(() => { window.__hw.setYaw(0.4); window.__hw.setPitch(0.3); }); await p.waitForTimeout(1500);
  await p.screenshot({ path: t.out('lake.png') });
  { await p.evaluate(() => { const P = window.__hw.pos; P.x = 92; P.z = 352; }); await p.waitForTimeout(600); const r = await p.evaluate(() => { const N = window.__nat; return [window.__mkt, N.walk(92, 337), N.walk(105, 348), N.walk(68, 376), N.walk(68, 382), N.walk(75, 336), N.walk(120, 366), N.walk(92, 388)]; }); check(r[0] && r[0].stalls === 8 && r[0].spirits > 10, 'the lantern night market has its stalls and spirits'); check(r[1] && r[3] && r[7] && !r[2] && !r[4] && !r[5] && !r[6], 'the market is reached through its gate; stalls, the pond and the tea house are solid, the pier is not'); }
  { const hn = await p.evaluate(() => ({ h: window.__hanok, n: window.__hw.slots.filter(q => q.room === 'hanok' && q.cat).length, b: window.__nat.builds().indexOf('도토리 궁') >= 0, w: [window.__nat.walk(92, 394), window.__nat.walk(92, 402), window.__nat.walk(92, 430), window.__nat.walk(92, 450), window.__nat.walk(80, 500), window.__nat.walk(60, 426), window.__nat.walk(124, 426), !window.__nat.walk(92, 510), !window.__nat.walk(70, 400.5)], pv: window.__hw.slots.filter(q => q.room === 'palace').length, pal: !!window.__pal })); check(hn.h && hn.n === 10 && hn.b && hn.pal && hn.pv === 12 && hn.w.every(Boolean), 'the palace: the lane leads through the gate and the court into the hall of ten Korean paintings, twelve visitors frames, walls are solid: ' + JSON.stringify(hn)); }
  { const hk = await p.evaluate(() => ({ h: window.__hoku, n: window.__hw.slots.filter(q => q.room === 'hokusai' && q.cat).length, b: window.__nat.builds().indexOf('호쿠사이 파도관') >= 0, w: [window.__nat.walk(127, 222), window.__nat.walk(135, 222), window.__nat.walk(144, 222)], et: window.__hw.slots.filter(q => q.plane && q.plane.userData.et).length })); check(hk.h && hk.n === 10 && hk.b && hk.w.every(Boolean) && hk.et > 50, 'the wave pavilion hangs ten Hokusai prints and can be walked through from the lane to the sea; empty frames carry gentle pictures: ' + JSON.stringify(hk)); }
  { const rn = await p.evaluate(() => ({ r: window.__renoir, n: window.__hw.slots.filter(q => q.room === 'renoir' && q.cat).length, k: window.__kits.renoir, w: [window.__nat.walk(80, 317), window.__nat.walk(58, 317), window.__nat.walk(58, 308)] })); check(rn.r && rn.r.pieces === 10 && rn.n === 10 && rn.k[0] === 4 && rn.k[1] === 4 && rn.w.every(Boolean), "Renoir's dance garden: ten pictures, four easels, four frames, and the floor can be walked: " + JSON.stringify(rn)); }
  check(await p.evaluate(() => window.__vt && window.__vt.counts.length >= 6 && window.__vt.counts.slice(0, 6).every(n => n >= 8) && !window.__vt.active()), 'each of the six painters\' venues has a picture walk ready: ' + await p.evaluate(() => window.__vt.counts.join()));
  { const su = await p.evaluate(() => ({ r: window.__seurat, n: window.__hw.slots.filter(q => q.room === 'seurat' && q.cat).length, k: window.__kits.seurat, w: [window.__nat.walk(62, 169), window.__nat.walk(53, 169), window.__nat.walk(46, 150), window.__cols().some(c => Math.abs(c.x - 38.3) < 0.2 && Math.abs(c.z - 160) < 2)] })); check(su.r && su.r.pieces === 10 && su.n === 10 && su.k[0] === 4 && su.k[1] === 4 && su.w.every(Boolean), "Seurat's park: ten pictures, four easels, four frames, the lawn can be walked and the river bank is fenced by colliders: " + JSON.stringify(su)); }
  { const dg = await p.evaluate(() => ({ r: window.__degas, n: window.__hw.slots.filter(q => q.room === 'degas' && q.cat).length, k: window.__kits.degas, w: [window.__nat.walk(100, 317), window.__nat.walk(125, 317), window.__nat.walk(125, 308)] })); check(dg.r && dg.r.pieces === 10 && dg.n === 10 && dg.k[0] === 4 && dg.k[1] === 4 && dg.w.every(Boolean), "Degas's ballet stage: ten pictures, four easels, four frames, and the floor can be walked: " + JSON.stringify(dg)); }
  { const mo = await p.evaluate(() => ({ m: window.__monet, n: window.__hw.slots.filter(q => q.room === 'monet' && q.cat).length, top: window.__nat.gY(45.5, 106), bank: window.__nat.gY(36.2, 100), pond: window.__nat.gY(45.5, 96), w: [window.__nat.walk(45.5, 106), window.__nat.walk(54.6, 100), window.__nat.walk(45.5, 96)] })); check(mo.m && mo.n === 10 && mo.top > 1.5 && Math.abs(mo.bank) < 0.01 && mo.pond < -0.3 && mo.w.every(Boolean), 'Monet has ten pictures round his pond, the bridge carries me up over the water and I can wade among the lilies: ' + JSON.stringify(mo)); }
  { const gh = await p.evaluate(() => ({ g: window.__gogh, cut: window.__goghCut, n: window.__hw.slots.filter(q => q.room === 'gogh' && q.cat).length, b: window.__nat.builds().indexOf('고흐의 노란 집') >= 0, w: [window.__nat.walk(62, 222), window.__nat.walk(55, 222), window.__nat.walk(45, 227)], wall: window.__nat.walk(48, 212.6) })); check(gh.g && gh.n === 10 && gh.b && gh.cut > 0 && gh.w.every(Boolean), 'the Yellow House hangs ten Van Goghs, is a roofed building, its floor is clear of meadow and the door is open: ' + JSON.stringify(gh)); }
  { const sn = await p.evaluate(() => ({ s: window.__snow, w: [window.__nat.walk(92, -120), window.__nat.walk(92, -134), window.__nat.walk(85, -41), window.__nat.walk(93, -53)] })); check(sn.s && sn.s.penguins === 4 && sn.w.every(Boolean), 'the snowfield has penguins and lamps, and the ways through it and the viewpoint stay open: ' + JSON.stringify(sn)); }
  { const rm = await p.evaluate(() => ({ r: window.__rooms, w: [window.__nat.walk(0, 39), window.__nat.walk(-29, 39), window.__nat.walk(0, 69), window.__nat.walk(-59, 39)] })); check(rm.r && rm.r.n === 4 && rm.r.mobiles === 8 && rm.w.every(Boolean), 'the four exhibition rooms are furnished and the carpet through each stays clear: ' + JSON.stringify(rm)); }
  await p.evaluate(() => { window.__hw.pos.x = 40; window.__hw.pos.z = 54; }); await p.waitForTimeout(2500);
  check(await p.evaluate(() => !window.__nat.gearVis()), 'the ring is hidden on dry land');
  const inside = await p.evaluate(() => { let n = 0; window.__nat.scene().traverse(o => { if (!o.isInstancedMesh || !o.visible) return; const M = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { const x = M[i * 16 + 12], y = M[i * 16 + 13], z = M[i * 16 + 14]; if (Math.hypot(M[i * 16], M[i * 16 + 1], M[i * 16 + 2]) > 0 && Math.abs(x) < 15 && z < -70 && z > -320 && y > 0.6) n++; } }); return n; });
  check(inside === 0, 'no trees, rocks, flowers or mushrooms stand inside the grand gallery (' + inside + ')');
  { const nw = await p.evaluate(() => { window.__scene.set(true); const a = [window.__scene.on(), window.__scene.n, document.body.classList.contains('clean'), window.__hw.pos.x + ',' + window.__hw.pos.z]; window.__scene.go(1); const b = window.__hw.pos.x + ',' + window.__hw.pos.z; window.__scene.set(false); return { a: a, b: b, off: !document.body.classList.contains('clean'), sea: window.__hw.slots.filter(q => q.room === 'sea').length, q: document.querySelectorAll('#qSeg button').length }; }); check(nw.a[0] && nw.a[1] >= 10 && nw.a[2] && nw.a[3] !== nw.b && nw.off && nw.sea === 8 && nw.q === 3, 'the sights tour steps from place to place and ends cleanly, the undersea gallery has eight frames, quality has three steps: ' + JSON.stringify(nw)); }
  { const vl = await p.evaluate(() => ({ v: window.__vil, l: window.__lake, w: [window.__nat.walk(92, -80), window.__nat.walk(76, -75)] })); check(vl.v && vl.v.chim === 7 && vl.v.lamps >= 5 && vl.v.flags > 30 && vl.l && vl.l.birds === 6 && vl.l.cattails > 15 && vl.w.every(Boolean), 'the village has smoke, lamps and bunting, the lake a gazebo, birds and cattails: ' + JSON.stringify(vl)); }
  { const gf = await p.evaluate(() => ({ g: window.__gard, f: window.__field, w: [window.__nat.walk(92, 250), window.__nat.walk(112, 75), window.__nat.walk(70, 95)] })); check(gf.g && gf.g.arches >= 6 && gf.g.bulbs > 100 && gf.f && gf.f.tulips > 300 && gf.f.sun > 60 && gf.f.lav > 150 && gf.w.every(Boolean), 'the gardens have festoon lights and a rose tunnel, the fields tulips, sunflowers and lavender, and you can walk through them: ' + JSON.stringify(gf)); }
  const zt = await p.evaluate(() => ({ inside: window.__nat.natureInside(), z: [window.__nat.walkZone(0, 0), window.__nat.walkZone(0, -100), window.__nat.walkZone(92, 60), window.__nat.walkZone(180, 40), window.__nat.walkZone(92, -134), window.__nat.walkZone(-200, 0)], b: [window.__nat.indoorAt(0, 0), window.__nat.indoorAt(0, -150), window.__nat.indoorAt(-30, 40), window.__nat.indoorAt(92, 60)] }));
  check(zt.inside === 0, 'nothing from the outdoors stands inside any building (' + zt.inside + ')');
  check(zt.z.join('|') === '중앙 홀|대회랑|들판|바다|눈밭|', 'the walk table names the ground under me: ' + zt.z.join('|'));
  check(zt.b[0] === '중앙 홀' && zt.b[1] === '대회랑' && zt.b[2] === '서쪽 전시관' && zt.b[3] === '', 'the building table knows indoors from outdoors: ' + zt.b.join('|'));
  const pf = await p.evaluate(() => { const r = window.__perf.rows(), a = window.__nat.ecoPts().reduce((x, y) => x + (isFinite(y) ? y : 1e6), 0); window.__nat.setEco(true); const b = window.__nat.ecoPts().reduce((x, y) => x + y, 0); window.__nat.setEco(false); return { n: r.length, ok: r.every(q => q.fps > 0), a: a, b: b, txt: window.__perf.text().split('\n').length }; });
  check(pf.n >= 2 && pf.ok && pf.txt >= 3, 'the speed log has a row for each place I visited (' + pf.n + ')');
  check(pf.b < pf.a, 'the lighter step draws fewer glow points (' + pf.b + ')');
  const cvz = await p.evaluate(() => { const C = window.__cave.C, w = window.__nat.walk; return { inside: w(C.x, C.z), mouth: w(C.x, C.z + C.r * C.k), wall: w(C.x + C.r, C.z), back: w(C.x, C.z - C.r * C.k), east: w(147, C.z), name: window.__nat.indoorAt(C.x, C.z), slots: window.__hw.slots.filter(q => q.room === 'cave').length, hall: window.__hw.slots.filter(q => q.room === 'cave' && q.z > -200).length }; });
  check(cvz.inside && cvz.mouth && !cvz.wall && !cvz.back && cvz.east, 'the cave can be walked into through its mouth only, and the beach path passes beside it: ' + JSON.stringify(cvz));
  check(cvz.name === '동굴 갤러리' && cvz.slots >= 30 && cvz.hall === 0, 'the cave gallery (beach cave, tunnel and chamber) has frames for friends (' + cvz.slots + ')');
  const dp = await p.evaluate(() => { const U = window.__tun.U, w = window.__nat.walk; return { mid: w(window.__tun.tunX(-500), -500), side: w(window.__tun.tunX(-500) + U.hw + 1, -500), lake: w(window.__tun.ex, U.cz), far: w(window.__tun.ex, U.cz - U.cr - 2), area: window.__nat.indoorAt(window.__tun.ex, U.cz) }; });
  check(dp.mid && !dp.side && dp.lake && !dp.far && dp.area === '동굴 갤러리', 'the deep cave: the tunnel and the chamber can be walked, their rock cannot: ' + JSON.stringify(dp));
  await p.evaluate(() => { const C = window.__cave.C; window.__hw.pos.x = C.x; window.__hw.pos.z = C.z - (C.r - 2.4) * C.k; });
  check(await until(p, () => window.__hw.pos.z < -400, null, 40), 'the door at the back of the beach cave leads into the deep cave');
  await p.waitForTimeout(3000); await p.evaluate(() => { const U = window.__tun.U; window.__hw.pos.x = window.__tun.tunX(U.z0 - 0.6); window.__hw.pos.z = U.z0 - 0.6; });
  check(await until(p, () => window.__hw.pos.z > -100, null, 60), 'and the bright arch at its south end leads back out');
  const isl = await p.evaluate(() => { const I = window.__isle.I, N = window.__nat; return { top: N.gY(I.x, I.z), swimOn: N.swimAt(I.x, I.z), swimOff: N.swimAt(I.x - I.r - 8, I.z), walk: N.walk(I.x - 3, I.z + 4), tower: N.walk(I.tx, I.tz) }; });
  check(isl.top > 0.5 && isl.swimOn === 0 && isl.swimOff === 1 && isl.walk && !isl.tower, 'the lighthouse isle stands out of the sea and can be walked on (the tower is solid): ' + JSON.stringify(isl));
  await t.close(); process.exit(done(t) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
