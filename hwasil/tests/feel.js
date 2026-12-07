/* The feel of the game: leaning and stooping when moving, a squash on landing, sounds and a buzz for what I press, today's three missions, tips at the door. */
const { start, until, check, done } = require('./lib');
(async () => {
  const t = await start(); const p = await t.client('A');
  check(/💡|🎯/.test(await p.textContent('#introTip')), 'the way in shows a tip');
  await t.enter(p, '손맛'); await p.waitForTimeout(1500);
  /* missions */
  const L = await p.evaluate(() => window.__ms.list());
  check(L.length === 3 && L.every(m => m.t && m.n > 0), 'there are three missions today: ' + L.map(m => m.t).join(' / '));
  check(await until(p, () => !document.querySelector('#msChip').hidden && /0\/3/.test(document.querySelector('#msChip').textContent), null, 8), 'a chip on the screen shows 0/3');
  const days = await p.evaluate(() => { const seen = {}; for (let d = 0; d < 14; d++) { window.__msShift = d; window.__ms.list().forEach(m => { seen[m.id] = 1; }); } window.__msShift = 0; return Object.keys(seen); });
  check(['see', 'seeh', 'go', 'draw', 'hang', 'walk', 'emote'].every(k => days.indexOf(k) >= 0), 'over two weeks every kind of mission comes up (' + days.join(',') + ')');
  const r = await p.evaluate(() => { const M = window.__ms, L = M.list(), cat = (window.MUSEUM_CATALOG || []).slice(0, 3), hs = L[0].ids || [];
    if (L[0].id === 'see') cat.forEach(c => M.mark('see', c)); else hs.slice(0, 2).forEach(id => M.mark('see', { id: id }));
    M.mark('see', cat[0]);                                         /* the same picture again does not count twice */
    const a = JSON.parse(JSON.stringify(M.state())); M.mark('area', '없는 곳'); M.mark('area', L[1].place); M.mark(L[2].id); return { a: a, b: M.state(), streak: M.streak(), first: L[0] }; });
  check(r.a.p[r.first.id] === r.first.n && !r.a.done, 'seeing the pictures fills the first mission, each picture once');
  check(r.b.done === 1 && r.streak && r.streak.n === 1, 'going to the place and doing the third finishes the day (1 day in a row)');
  check(await until(p, () => /완료/.test(document.querySelector('#msChip').textContent), null, 8), 'the chip says so');
  check(await until(p, () => /미션 3개를 모두/.test(document.querySelector('#toast').textContent) && !document.querySelector('#toast').hidden, null, 10), 'and I am told');
  const nx = await p.evaluate(() => { window.__msShift = 1; const s = window.__ms.state(), L = window.__ms.list(); L.forEach(m => { for (let i = 0; i < m.n; i++) window.__ms.mark(m.id === 'go' ? 'area' : (m.id === 'seeh' || m.id === 'see') ? 'see' : m.id, m.id === 'go' ? m.place : m.id === 'seeh' ? { id: m.ids[i] } : { id: 'x' + i }); }); const r = { fresh: s.done === 0, streak: window.__ms.streak() }; window.__msShift = 0; return r; });
  check(nx.fresh && nx.streak.n === 2, 'the next day the missions start again, and doing them makes two days in a row');
  await p.evaluate(() => { document.querySelector('#msChip').click(); }); await p.waitForTimeout(400);
  check(await p.isVisible('#fun') && /오늘의 미션/.test(await p.textContent('#msCard')), 'the chip opens the album at the mission card');
  await p.evaluate(() => { document.querySelector('#fun').hidden = true; });
  /* pressing: a count of the little sounds, the buzz setting */
  const j0 = await p.evaluate(() => window.__juice.n()); await p.evaluate(() => document.querySelector('#moreBtn').click()); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('#moreBtn').click());
  check(await p.evaluate(j => window.__juice.n() >= j + 2, j0), 'pressing a button gives a sound');
  check(await p.evaluate(() => { const b = document.querySelector('#bzSeg button[data-b="0"]'); b.click(); const off = !window.__juice.buzzOn(); document.querySelector('#bzSeg button[data-b="1"]').click(); return off && window.__juice.buzzOn() && document.querySelector('#bzSeg button[data-b="1"]').classList.contains('on'); }), 'the buzz can be switched off and on in the settings');
  /* moving */
  await p.evaluate(() => { window.__hw.pos.x = 84; window.__hw.pos.z = 240; }); await p.waitForTimeout(600);
  await p.keyboard.down('Shift'); await p.keyboard.down('w');
  const run = await until(p, () => window.__feel.run > 0.5, null, 30); const fovR = await p.evaluate(() => window.__hw.camera.fov);
  check(run, 'running stoops the runner');
  await p.keyboard.down('d'); const roll = await until(p, () => Math.abs(window.__feel.roll) > 0.02, null, 20); await p.keyboard.up('d');
  check(roll, 'and a turn leans into it');
  await p.keyboard.up('w'); await p.keyboard.up('Shift');
  check(await until(p, () => window.__feel.run < 0.05 && Math.abs(window.__feel.roll) < 0.02, null, 20), 'standing still straightens up again');
  const fov0 = await p.evaluate(() => window.__hw.camera.fov); check(fovR > fov0 + 1, 'the view was wider while running (' + fovR.toFixed(1) + ' → ' + fov0.toFixed(1) + ')');
  await p.mouse.click(195, 300); const land = await until(p, () => window.__feel.land > 0, null, 20);
  check(land, 'a hop ends with a squash on landing');
  check(await until(p, () => window.__hw.playerScaleY() === 1, null, 10), 'and the acorn is its own shape again');
  await t.close(); process.exit(done(t));
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
