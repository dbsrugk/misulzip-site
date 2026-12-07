/* Things added late in 2026 that had only been checked by hand: the picture walks, the back button, the map's gathered pins, answers in the suggestion box, the #건의 link.
   NODE_PATH=$(npm root -g) HW_LO=1 node hwasil/tests/extras.js */
const { start, until, check, done } = require('./lib');
(async () => {
  const t = await start();
  const p = await t.client('extras', '', { width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  await t.enter(p, '시험');
  const area = () => p.evaluate(() => String(typeof window.__hw.area === 'function' ? window.__hw.area() : window.__hw.area));

  /* ---- the back button ---- */
  await p.click('#miniMap'); await p.waitForTimeout(500); await p.goBack().catch(() => {}); await p.waitForTimeout(600);
  check(await p.evaluate(() => document.getElementById('places').hidden && document.getElementById('quitAsk').hidden), 'back closes the open sheet first and does not ask yet');
  await p.goBack().catch(() => {}); await p.waitForTimeout(700);
  check(await p.evaluate(() => !document.getElementById('quitAsk').hidden), 'back with nothing open asks before leaving');
  await p.click('#quitStay'); await p.waitForTimeout(300);
  check(await p.evaluate(() => document.getElementById('quitAsk').hidden), '"stay" puts the question away');
  for (const id of ['art', 'viewer', 'photoView']) {
    await p.evaluate(i => { document.getElementById(i).hidden = false; }, id); await p.goBack().catch(() => {}); await p.waitForTimeout(600);
    check(await p.evaluate(i => document.getElementById(i).hidden && document.getElementById('quitAsk').hidden, id), 'back closes #' + id + ' and does not ask to leave');
  }

  /* ---- the map: crowded pins gather, a gathered pin zooms in, a single pin goes there ---- */
  await p.click('#miniMap'); await p.waitForTimeout(700);
  const m0 = await p.evaluate(() => ({ s: window.__mv.s, n: window.__mv.hit.length, g: window.__mv.hit.filter(h => h.grp).length }));
  check(m0.n < 32 && m0.g > 0, 'at first the map gathers crowded places under one pin: ' + JSON.stringify(m0));
  const tap = async pick => { const b = await p.evaluate(pick => { const cv = document.querySelector('#placesMap'), r = cv.getBoundingClientRect(), k = r.width / window.__mv.W, hs = window.__mv.hit.filter(h => h.x > 24 && h.y > 24 && h.x < window.__mv.W - 24 && h.y < window.__mv.H - 24), h = pick === 'grp' ? hs.filter(h => h.grp)[0] : hs.filter(h => !h.grp && h.shown)[0]; return h && { x: r.left + h.x * k, y: r.top + h.y * k, nm: h.pl.name }; }, pick); if (b) await p.touchscreen.tap(b.x, b.y); await p.waitForTimeout(900); return b; };
  await tap('grp'); const m1 = await p.evaluate(() => window.__mv.s);
  check(m1 > m0.s, 'tapping a gathered pin zooms the map in: ' + m0.s + ' -> ' + m1);
  const before = await p.evaluate(() => [window.__hw.pos.x, window.__hw.pos.z]); const one = await tap('one'); await p.waitForTimeout(800);
  const after = await p.evaluate(() => [window.__hw.pos.x, window.__hw.pos.z, document.getElementById('places').hidden]);
  check(one && after[2] && Math.hypot(after[0] - before[0], after[1] - before[1]) > 3, 'tapping a single pin on the zoomed map goes there: ' + (one && one.nm));

  /* ---- the picture walks: every venue runs from its first picture to its last ---- */
  const names = await p.evaluate(() => window.__vt.names); await p.evaluate(() => { window.__vtFast = true; });
  check(names.length >= 6, 'the painters\' venues have picture walks: ' + names.join(', '));
  check(await p.evaluate(() => window.__vt.counts.every(n => n >= 3)), 'every place with a walk has at least three pictures: ' + (await p.evaluate(() => window.__vt.names.map((n, i) => n + ' ' + window.__vt.counts[i]).join(', '))));
  for (const nm of names.slice(0, 6).concat(names.slice(6).filter((n, i) => i % 5 === 0))) {   /* the six painters' venues, and a sample of the halls */
    const st = await p.evaluate(nm => window.__vt.stops(nm), nm);
    await p.evaluate(a => { if (window.__vt.active()) window.__vt.click(); const P = window.__hw.pos; P.x = a[0]; P.z = a[1]; }, st[0]);
    let here = false; for (let n = 0; n < 80 && !here; n++) { await p.waitForTimeout(700); here = (await area()) === nm; }
    if (!here) { check(false, nm + ': standing at its first picture counts as being there (was "' + (await area()) + '")'); continue; }
    check(await until(p, () => /코스 걷기/.test(document.getElementById('tourBtn').textContent) && !document.getElementById('tourBtn').hidden, null, 40), nm + ': the walk button shows');
    await p.evaluate(() => window.__vt.click()); let max = -1, ended = false;
    for (let n = 0; n < 200 && !ended; n++) { await p.waitForTimeout(500); const q = await p.evaluate(() => [window.__vt.active(), window.__vt.i()]); if (q[0]) max = Math.max(max, q[1]); else ended = true; }
    check(ended && max + 1 === st.length, nm + ': the walk visits all ' + st.length + ' pictures and ends (reached ' + (max + 1) + ')');
  }
  await p.evaluate(() => { window.__vtFast = false; });
  /* one stop at real pace: the card with the picture and its story opens, and closing it moves on */
  { const nm = names[0], st = await p.evaluate(nm => window.__vt.stops(nm), nm);
    await p.evaluate(a => { const P = window.__hw.pos; P.x = a[0]; P.z = a[1]; }, st[0]); for (let n = 0; n < 80; n++) { await p.waitForTimeout(700); if ((await area()) === nm) break; }
    await p.evaluate(() => window.__vt.click());
    check(await until(p, () => !document.getElementById('art').hidden, null, 120), 'at a stop the picture\'s card opens by itself');
    await p.evaluate(() => document.getElementById('artClose').click());
    check(await until(p, () => window.__vt.active() && window.__vt.i() === 1, null, 60), 'closing the card moves on to the next picture');
    await p.evaluate(() => { if (window.__vt.active()) window.__vt.click(); }); await p.waitForTimeout(400);
    check(await p.evaluate(() => !window.__vt.active() && document.getElementById('art').hidden), 'stopping the walk closes everything'); }

  /* ---- the suggestion box: my notes and the owner's answers ---- */
  await p.evaluate(() => { const db = [{ id: 7, at: '2026-12-02T01:00:00Z', body: '빨리 걷게 해 주세요', reply: 'Shift를 누르면 달려요', reply_at: '2026-12-02T01:30:00Z', seen: false }, { id: 8, at: '2026-12-02T02:00:00Z', body: '눈사람 만들기', reply: null, seen: false }]; window.__seen = 0;
    window.hwasil.mySuggestions = () => Promise.resolve(db.map(x => Object.assign({}, x))); window.hwasil.suggestionsSeen = () => { window.__seen++; db.forEach(x => { if (x.reply) x.seen = true; }); return Promise.resolve(); };
    window.hwasil.suggest = (nm, b) => { db.unshift({ id: 9, at: new Date().toISOString(), body: b, reply: null, seen: false }); return Promise.resolve(); }; });
  await p.evaluate(() => window.__sugCheck()); await p.waitForTimeout(600);
  check(await p.evaluate(() => document.querySelector('#moreSug').classList.contains('sugDot')), 'an unread answer puts a dot on the suggestion button');
  await p.evaluate(() => document.querySelector('#moreSug').click()); await p.waitForTimeout(800);
  check(await p.locator('.sugItem').count() === 2 && await p.locator('.sugA.new').count() === 1 && await p.locator('.sugWait').count() === 1, 'the box lists my notes: one answered (new), one waiting');
  check(await p.evaluate(() => window.__seen === 1 && !document.querySelector('#moreSug').classList.contains('sugDot')), 'opening the box marks the answer read and clears the dot');
  await p.fill('#suggestText', '고마워요'); await p.click('#suggestSend'); await p.waitForTimeout(700);
  check(await p.locator('.sugItem').count() === 3 && !(await p.evaluate(() => document.querySelector('#suggest').hidden)), 'a note I send appears in my list at once');
  await p.evaluate(() => { document.querySelector('#suggest').hidden = true; });

  /* ---- the owner's side: the list has an answer box, and old notes say they cannot be answered ---- */
  await p.evaluate(() => { const db = [{ id: 8, at: '2026-12-02T02:00:00Z', nm: '그림쟁이', body: '눈사람', done: false, reply: null, seen: false, can: true }, { id: 2, at: '2026-11-12T11:24:00Z', nm: '옛 건의', body: '예전', done: false, reply: null, seen: false, can: false }]; window.__adb = db;
    window.hwasil.admin.suggestions = () => Promise.resolve(db.map(x => Object.assign({}, x))); window.hwasil.admin.suggestionReply = (id, r) => { const q = db.find(x => x.id === id); q.reply = r.trim() || null; q.done = !!q.reply || q.done; return Promise.resolve(); };
    document.querySelector('#gearBtn').click(); document.querySelector('#adBox').open = true; document.querySelector('#adSug').hidden = false; document.querySelector('#adSug').click(); });
  await p.waitForTimeout(600); await p.locator('.adReply textarea').fill('겨울에 넣어볼게요'); await p.locator('.adReply .btn').click(); await p.waitForTimeout(600);
  check(await p.evaluate(() => window.__adb[0].reply === '겨울에 넣어볼게요' && window.__adb[0].done && /고치기/.test(document.querySelector('.adReply .btn').textContent) && document.querySelectorAll('.adReply span').length === 1), 'the owner answers a note; a note from before answers existed says it cannot be answered');
  /* ---- the newcomer's card: three things to try, ticked off, then gone; someone with a saved name never sees it ---- */
  { const q = await t.client('newcomer', '', { width: 390, height: 844 }, { isMobile: true, hasTouch: true, firstCard: true }); await t.enter(q, '새친구');
    check(await until(q, () => !document.getElementById('firstCard').hidden, null, 40), 'someone new sees the three-things card');
    await q.evaluate(() => window.__first.mark('see')); await q.waitForTimeout(1300);
    check(await q.evaluate(() => document.querySelectorAll('#firstCard li.ok').length === 1 && !document.getElementById('firstCard').hidden), 'doing one of them ticks it');
    await q.evaluate(() => { window.__first.mark('draw'); window.__first.mark('hang'); });
    check(await until(q, () => document.getElementById('firstCard').hidden && window.__first.state().off === 1, null, 20), 'after all three the card goes away for good');
    check(await p.evaluate(() => document.getElementById('firstCard').hidden), 'a page that did not ask for the card never shows it'); }
  /* ---- the leave button, with nowhere to go back to: the entrance screen again ---- */
  await p.evaluate(() => { document.querySelectorAll('body > div:not([hidden]) > .sheet').forEach(e => { if (e.parentNode.id !== 'quitAsk') e.parentNode.hidden = true; }); document.getElementById('quitAsk').hidden = false; });
  await p.evaluate(() => document.getElementById('quitGo').click()); await p.waitForTimeout(6000);
  check(await p.evaluate(() => { const i = document.getElementById('intro'); return !!i && !i.hidden; }).catch(() => true), '"leave" really leaves: the entrance screen (or another page) is shown');
  await t.close(); process.exit(done(t));
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
