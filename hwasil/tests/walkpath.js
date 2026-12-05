/* On a guided walk the avatar finds its way round walls, ponds and furniture from one picture to the next instead of being put there. */
const { start, check, done } = require('./lib');
(async () => {
  const t = await start(); const p = await t.client('A'); await t.enter(p, '길찾기'); await p.waitForTimeout(2000);
  const r = await p.evaluate(() => { const h = window.__hw, out = { legs: 0, straight: 0, path: 0, bad: [], ms: 0, blocked: [] };
    window.__vt.list().forEach(v => { const pl = h.placeList().find(q => q.name === v.name), pts = (pl ? [{ x: pl.x, z: pl.z }] : []).concat(v.stops);
      v.stops.forEach((s, i) => { if (!h.walkable(s.x, s.z) || h.colliders.some(c => Math.hypot(c.x - s.x, c.z - s.z) < c.r + 0.55)) out.blocked.push(v.name + ' ' + (i + 1)); });
      for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; out.legs++; if (h.simWalk(a.x, a.z, b.x, b.z, null).ok) out.straight++;
        const t0 = performance.now(), pa = h.findPath(a.x, a.z, b.x, b.z); out.ms = Math.max(out.ms, performance.now() - t0);
        if (pa && h.simWalk(a.x, a.z, b.x, b.z, pa).ok) out.path++; else out.bad.push(v.name + ' ' + i + (pa ? ' stuck' : ' no way')); } });
    return out; });
  check(r.legs > 100, 'the walks have ' + r.legs + ' legs between pictures');
  check(r.blocked.length === 0, 'no standing spot has something standing on it: ' + r.blocked.join(', '));
  check(r.path === r.legs, 'every leg can be walked along the way found (' + r.path + '/' + r.legs + '; walking straight manages ' + r.straight + '): ' + r.bad.join(', '));
  check(r.ms < 1500, 'finding a way is quick (slowest ' + Math.round(r.ms) + ' ms)');
  /* in the real walk: start in the Yellow House, and the avatar is walking along a found way */
  await p.evaluate(() => { window.__vtFast = false; window.__vt.start('고흐의 노란 집'); }); await p.waitForTimeout(500);
  check(await p.evaluate(() => window.__vt.active() && window.__hw.walking()), 'a walk started by name sets off on foot');
  await p.evaluate(() => window.__vt.click()); await p.waitForTimeout(300);
  check(await p.evaluate(() => !window.__vt.active() && window.__vt.snaps() === 0), 'stopping it leaves me where I am, with no jump');
  const n = await p.evaluate(() => { window.__scene.set(true); const o = []; for (let i = 0; i < window.__scene.n; i++) { o.push([!document.querySelector('#sceneWalk').hidden, window.__scene.hold()]); window.__scene.go(1); } window.__scene.set(false); return o; });
  check(n.every(q => q[1] === (q[0] ? 16 : 9)), 'the look round stays longer at the sights that have pictures');
  await t.close(); process.exit(done(t));
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
