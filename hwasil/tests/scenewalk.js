/* The look round the sights offers the walk past the pictures at the places that have one, and picks up again at the next sight when the walk is done. */
const { start, until, check, done } = require('./lib');
(async () => {
  const t = await start(); const p = await t.client('A'); await t.enter(p, '구경꾼'); await p.waitForTimeout(2000);
  const home = await p.evaluate(() => [Math.round(window.__hw.pos.x), Math.round(window.__hw.pos.z)]);
  await p.evaluate(() => window.__scene.set(true)); await p.waitForTimeout(300);
  const n = await p.evaluate(() => window.__scene.n), rows = [];
  for (let i = 0; i < n; i++) { rows.push(await p.evaluate(() => [document.querySelector('#sceneCap').textContent, document.querySelector('#sceneWalk').hidden])); await p.evaluate(() => window.__scene.go(1)); }
  const withWalk = rows.filter(r => !r[1]).map(r => r[0]);
  check(withWalk.length >= 6 && withWalk.some(c => /고흐의 노란 집/.test(c)) && rows.some(r => /바닷가/.test(r[0]) && r[1]), 'the walk is offered at the painters\' houses (' + withWalk.length + ' sights) and not at the beach');
  const gi = rows.findIndex(r => /고흐의 노란 집/.test(r[0]));
  await p.evaluate(i => { window.__scene.go(i - window.__scene.i()); window.__vtFast = 300; }, gi); await p.waitForTimeout(300);
  check(/10점/.test(await p.textContent('#sceneWalk')), 'the button tells how many pictures there are');
  await p.evaluate(() => document.querySelector('#sceneWalk').click()); await p.waitForTimeout(600);
  check(await p.evaluate(() => !window.__scene.on() && window.__vt.active() && !document.body.classList.contains('clean')), 'pressing it leaves the look round and starts the walk, with the buttons back');
  check(await until(p, () => window.__scene.on(), null, 240), 'when the walk is done the look round goes on');
  check(await p.evaluate(i => window.__scene.i() === i + 1 && !window.__vt.active(), gi), 'it goes on at the next sight');
  await p.evaluate(() => document.querySelector('#sceneStop').click()); await p.waitForTimeout(500);
  const back = await p.evaluate(() => [Math.round(window.__hw.pos.x), Math.round(window.__hw.pos.z)]);
  check(back[0] === home[0] && back[1] === home[1], 'stopping brings me back to where I started (' + back + ')');
  /* a walk given up half way does not start the look round again */
  await p.evaluate(i => { window.__vtFast = false; window.__scene.set(true); window.__scene.go(i - window.__scene.i()); }, gi); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#sceneWalk').click()); await p.waitForTimeout(600);
  await p.evaluate(() => window.__vt.click()); await p.waitForTimeout(4000);
  check(await p.evaluate(() => !window.__scene.on() && !window.__vt.active()), 'a walk I stop myself does not bring the look round back');
  await t.close(); process.exit(done(t));
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
