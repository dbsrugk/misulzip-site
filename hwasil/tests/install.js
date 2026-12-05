/* The museum can be put on the home screen: a manifest with icons, an item in the more menu with the steps for this kind of phone, and one small hint for a newcomer. */
const { start, check, done } = require('./lib');
const SHOT = process.env.HW_SHOT || '';
(async () => {
  const t = await start();
  const UA = { android: 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36', ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', kakao: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 11.2.0' };
  const want = { android: /앱 설치|홈 화면에 추가/, ios: /공유 버튼[\s\S]*홈 화면에 추가/, kakao: /다른 브라우저로 열기/ };
  for (const k of Object.keys(UA)) {
    const p = await t.client(k, '', { width: 390, height: 800 }, { userAgent: UA[k], instTip: k === 'android' }); await t.enter(p, '설치' + k); await p.waitForTimeout(1500);
    if (k === 'android') {
      const man = await p.evaluate(async () => { const r = await fetch(document.querySelector('link[rel=manifest]').href), j = await r.json(), ic = await Promise.all(j.icons.map(i => fetch(i.src).then(x => x.status))); return { ok: r.ok, display: j.display, name: j.name, ic: ic, mask: j.icons.some(i => i.purpose === 'maskable'), apple: (await fetch(document.querySelector('link[rel=apple-touch-icon]').href)).status }; });
      check(man.ok && man.display === 'standalone' && man.name === '도토리 미술관', 'the manifest is served and opens the museum as a standalone app');
      check(man.ic.length >= 3 && man.ic.every(c => c === 200) && man.mask && man.apple === 200, 'its icons are all there, a maskable one and the Apple one among them');
      check(await p.evaluate(() => document.getElementById('instTip').hidden), 'the hint is not there at first');
      check(await p.evaluate(() => window.__inst.tip()) && await p.isVisible('#instTip'), 'after a while a newcomer is offered the install once');
      if (SHOT) await p.screenshot({ path: SHOT + '/inst_tip.png' });
      check(!(await p.evaluate(() => window.__inst.tip())), 'and never a second time');
      await p.click('#instTipGo'); await p.waitForTimeout(300);
      check(await p.isVisible('#instHow') && !(await p.isVisible('#instTip')), 'its button opens the steps and the hint goes away');
      await p.click('#instOk'); await p.waitForTimeout(200);
    }
    await p.click('#moreBtn'); await p.waitForTimeout(300);
    check(await p.isVisible('#instBtn'), k + ': the more menu has the install item');
    await p.click('#instBtn'); await p.waitForTimeout(300);
    const txt = await p.textContent('#instBody');
    check(await p.isVisible('#instHow') && want[k].test(txt), k + ': the steps fit this browser (' + txt.slice(0, 30) + '…)');
    if (SHOT) await p.screenshot({ path: SHOT + '/inst_' + k + '.png' });
    await p.click('#instOk'); await p.waitForTimeout(200);
    check(!(await p.isVisible('#instHow')), k + ': the steps close');
    await p.context().close();                              /* one phone at a time: three drawing at once is too much for a software renderer */
  }
  await t.close(); process.exit(done(t));
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
