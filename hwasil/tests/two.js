/* Two players in one studio: they see each other, one draws, the other watches live. */
const { start, vis, until, check, done } = require('./lib');
const ck = (pg, sel) => pg.evaluate(q => document.querySelector(q).click(), sel);   /* pressed inside the page: with two pages drawing at once on a software renderer, a click sent from outside can wait half a minute for the page to answer */
(async () => {
  const t = await start(); const A = await t.client('A'); await t.enter(A, '첫째'); const B = await t.client('B'); await t.enter(B, '둘째');
  await A.waitForTimeout(3000); await until(A, () => /2\/20/.test(document.querySelector('#online').textContent), null, 30);   /* the head count arrives late on a slow machine */
  check(/2\/20/.test(await A.textContent('#online')) && /2\/20/.test(await B.textContent('#online')), 'both see 2/20: ' + await A.textContent('#online') + ' | ' + await B.textContent('#online'));
  await ck(A, '#dressBtn'); await A.waitForTimeout(500);   /* A dresses up; B must see the new look */
  await ck(A, '#dressRows button[data-i="1"][data-v="5"]'); await ck(A, '#dressRows button[data-i="3"][data-v="4"]'); await ck(A, '#dressClose');
  const lookA = await A.evaluate(() => window.__hw.look()); await B.waitForTimeout(2500);
  check(await B.evaluate(l => Array.from(window.__hw.remotes.values()).some(r => r.look === l), lookA), "B sees A's new look: " + lookA);
  await ck(A, '#emoteBtn'); await ck(A, '#emoteBar .emo[data-e=wave]');
  check(await until(B, () => Array.from(window.__hw.remotes.values()).some(r => r.av.emote && r.av.emote.id === 'wave'), null, 8), "B sees A's wave emote");
  for (const P of [A, B]) await P.evaluate(() => { window.__hw.pos.x = 50; window.__hw.pos.z = 4; });   /* the easels stand in the atelier hut now: both walk to its front */
  await A.waitForTimeout(5000);
  await B.waitForTimeout(0); let tapped = false;                                          /* both start at the same spot, so the same easel is in view for both */
  let eIdx = -1;
  for (let k = 0; k < 4 && !tapped; k++) {                                                /* the view may still be settling, so the easel's spot on the screen is read again right before each tap */
    const xy = await A.evaluate(() => { for (let i = 0; i < 6; i++) { const p = window.__hw.easelXY(i); if (p.ok && p.x > 20 && p.x < 370 && p.y > 100 && p.y < 620) return { x: p.x, y: p.y, i: i }; } return null; });
    if (xy) { eIdx = xy.i; await A.mouse.click(xy.x, xy.y); await A.waitForTimeout(300); tapped = await A.evaluate(() => { const e = document.querySelector('#toast'); return !!(e && !e.hidden && /걸어가요/.test(e.textContent)); }); }
    if (!tapped) await A.waitForTimeout(1500);
  }
  check(tapped, 'A taps an easel');
  check(await until(A, () => !document.querySelector('#pad').hidden, null, 90), 'A sits and the pad opens');
  const box = await A.evaluate(() => { const r = document.querySelector('#padCanvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  await A.mouse.move(box.x + box.w * 0.2, box.y + box.h * 0.3); await A.mouse.down(); await A.mouse.move(box.x + box.w * 0.8, box.y + box.h * 0.7, { steps: 12 }); await A.mouse.up(); await A.waitForTimeout(1200);
  let w = false;
  await B.waitForTimeout(2500);
  for (let k = 0; k < 4 && !w; k++) {                       /* B may have to walk over to the easel first; the tap is aimed afresh each time */
    await B.evaluate(i => { const h = window.__hw, e = h.easels[i].pos; h.setYaw(Math.atan2(e.x - h.pos.x, e.z - h.pos.z) + Math.PI); h.setPitch(0.2); }, eIdx); await B.waitForTimeout(1500);   /* B turns to face the easel: its camera need not point the way A's did */
    const xy = await B.evaluate(i => window.__hw.easelXY(i), eIdx); if (xy && xy.ok && xy.x > 5 && xy.x < 385 && xy.y > 60 && xy.y < 700) await B.mouse.click(xy.x, xy.y);
    w = await until(B, () => !document.querySelector('#watch').hidden, null, 25); }
  check(w, 'B taps the occupied easel and the watch view opens');
  await B.waitForTimeout(1500);
  const ink = w ? await B.evaluate(() => { const c = document.querySelector('#watchCanvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 90 && d[i + 1] < 90 && d[i + 2] < 90) n++; return n; }) : 0;
  check(ink > 100, "B sees A's line being drawn (ink pixels: " + ink + ')');
  if (w) {                                                    /* paint bucket must show up live for the watcher too */
    await ck(A, '#padClear'); await ck(A, '#padClear'); await A.waitForTimeout(600);
    const bb = await A.evaluate(() => { const r = document.querySelector('#padCanvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const at = (fx, fy) => [bb.x + bb.w * fx, bb.y + bb.h * fy];
    let [sx, sy] = at(0.3, 0.3); await A.mouse.move(sx, sy); await A.mouse.down();
    for (const [fx, fy] of [[0.7, 0.3], [0.7, 0.7], [0.3, 0.7], [0.3, 0.3]]) { const [x2, y2] = at(fx, fy); await A.mouse.move(x2, y2, { steps: 6 }); }
    await A.mouse.up();
    await ck(A, '#tools button[data-tool=f]'); await A.evaluate(() => document.querySelectorAll('#swatches .sw:not(.tool)')[3].click());
    const [cx, cy] = at(0.5, 0.5); await A.mouse.click(cx, cy); await B.waitForTimeout(2500);
    const red = await B.evaluate(() => { const c = document.querySelector('#watchCanvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 180 && d[i + 1] < 90 && d[i + 2] < 90) n++; return n; });
    check(red > 300, "B sees A's paint bucket fill (red pixels: " + red + ')');
  }
  /* hearts: B sends one while A is drawing, A sees it */
  await ck(B, '#watchLike'); await A.waitForTimeout(900);          /* the heart floats for 2.3 s: look while it is up */
  check(await A.evaluate(() => !document.querySelector('#padLikes').hidden && /1/.test(document.querySelector('#padLikes').textContent) && document.querySelector('#padHearts').children.length >= 1), 'A sees the heart B sent while watching');
  await t.close(); process.exit(done(t) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
