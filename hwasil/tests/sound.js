/* Every open-air place has its own music; the night has crickets, the lily pond frogs, the caves dripping water, the market a murmur; and footsteps sound wherever I walk. */
const { start, until, check, done } = require('./lib');
(async () => {
  const t = await start(); const p = await t.client('A');
  await p.addInitScript(() => {
    window.__starts = 0;
    const node = () => new Proxy(function () {}, { get: (o, k) => k === 'start' ? () => { window.__starts++; } : k === 'value' ? 1 : node(), set: () => true, apply: () => node() });
    window.AudioContext = function () { Object.defineProperty(this, 'currentTime', { get: () => performance.now() / 1000 }); this.state = 'running'; this.sampleRate = 8000; this.destination = {}; return new Proxy(this, { get: (o, k) => k in o ? o[k] : (() => node()) }); };
  });
  await p.reload(); await t.enter(p, '소리'); await p.waitForTimeout(1500);
  const st = () => p.evaluate(() => window.__hw.music());
  check((await st()).ctx === 'running', 'the sound engine runs');
  const at = async (x, z) => { await p.evaluate(a => { window.__hw.pos.x = a[0]; window.__hw.pos.z = a[1]; }, [x, z]); await p.waitForTimeout(900); return st(); };
  const spots = [['고흐의 노란 집', 50, 220], ['모네의 정원', 45, 106], ['호쿠사이 파도관', 135, 222], ['르누아르의 무도회', 58, 317], ['드가의 발레 무대', 125, 317], ['쇠라의 점묘 공원', 46, 166], ['등불 야시장', 92, 368]];
  const bad = [];
  for (const s of spots) { await at(s[1], s[2]); await until(p, n => window.__hw.music().mood === 'p' + n, s[0], 8); const r = await st(); if (r.place !== s[0] || r.mood !== 'p' + s[0]) bad.push(s[0] + '→' + r.place + '/' + r.mood); }
  check(bad.length === 0, 'the painters\' houses and the market each play their own piece: ' + bad.join(', '));
  const pl = await p.evaluate(() => window.__hw.placeList()), pal = pl.find(q => /도토리 궁/.test(q.name)), cave = pl.find(q => /동굴/.test(q.name));
  if (pal) { const r = await at(pal.x, pal.z); check(r.mood === 'p도토리 궁', 'so does the palace (' + r.mood + ')'); }
  const w0 = (await at(58, 317)).cnt.waltz; await p.waitForTimeout(2500);
  check((await st()).cnt.waltz > w0, 'the dance garden plays a waltz, beat after beat');
  await at(84, 240); await until(p, () => window.__hw.music().mood === 'out', null, 8); const g = await st(); check(g.mood === 'out' && g.place !== '', 'on the open lawn the old outdoor piece plays (' + g.place + ')');
  await at(0, 0); await until(p, () => window.__hw.music().mood === 'studio', null, 8); const h = await st(); check(h.mood === 'studio' && h.place === '', 'and indoors the studio piece');
  /* night: crickets, and frogs by the pond */
  await p.evaluate(() => document.querySelector('#tSeg button[data-t="night"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await at(45, 106); const okN = await until(p, () => { const c = window.__hw.music().cnt; return c.bugs > 0 && c.frogs > 0; }, null, 40);
  check(okN, 'at night there are crickets, and frogs at the lily pond');
  if (cave) { const d0 = (await at(cave.x, cave.z)).cnt.drips; const okD = await until(p, d => window.__hw.music().cnt.drips > d || !/동굴/.test(window.__hw.music().place), d0, 20); const r = await st(); check(!/동굴/.test(r.place) || (okD && r.cnt.drips > d0), 'water drips in the cave (' + r.place + ')'); }
  /* footsteps: on the grass when I walk, none when I stand, none with the sound off */
  await at(84, 240); const s0 = (await st()).cnt.steps; await p.waitForTimeout(1500);
  check((await st()).cnt.steps === s0, 'standing still makes no footsteps');
  await p.keyboard.down('w'); const okS = await until(p, s => window.__hw.music().cnt.steps > s + 2, s0, 30); await p.keyboard.up('w');
  check(okS, 'walking on the grass is heard, step by step');
  await p.waitForTimeout(1500); await p.evaluate(() => { document.querySelector('#moreBtn').click(); document.querySelector('#musicBtn').click(); }); await p.waitForTimeout(600);
  const s1 = (await st()).cnt.steps; await p.keyboard.down('w'); await p.waitForTimeout(3000); await p.keyboard.up('w');
  check((await st()).on === false && (await st()).cnt.steps === s1, 'with the sound switched off there are no footsteps either');
  await t.close(); process.exit(done(t));
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
