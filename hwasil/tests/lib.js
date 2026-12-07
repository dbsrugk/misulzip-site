/* Test harness for 작은 화실: headless Chromium + a fake Supabase that connects several pages together.
   Run with:  NODE_PATH=$(npm root -g) node hwasil/tests/smoke.js   (see run.sh) */
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');          /* repo root: pages are served as https://local.test/hwasil/ */
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

function threeFile() {                                      /* three r128 comes from npm: the CDN is blocked in the sandbox */
  const dir = path.join(os.tmpdir(), 'hw-three'), f = path.join(dir, 'package/build/three.min.js');
  if (!fs.existsSync(f)) { fs.mkdirSync(dir, { recursive: true }); cp.execSync('npm pack three@0.128.0 --silent', { cwd: dir }); cp.execSync('tar xzf three-0.128.0.tgz package/build/three.min.js', { cwd: dir }); }
  return f;
}
const STUB = `window.supabase={createClient(){return{
 rpc(fn,a){window.__rpcs=(window.__rpcs||[]).concat([fn]);if(fn==='hwasil_check')return Promise.resolve({data:a.code==='6nk9z69j',error:null});
  const db=(window.__db=window.__db||{works:{},gallery:{}}),ok=d=>Promise.resolve({data:d===undefined?null:d,error:null});
  if(fn==='hwasil_work_set'){db.works[a.wid]=Object.assign({},a.d,{id:a.wid});return ok();}
  if(fn==='hwasil_work_patch'){Object.assign(db.works[a.wid]||{},a.d);return ok();}
  if(fn==='hwasil_work_del'){delete db.works[a.wid];return ok();}
  if(fn==='hwasil_works_list'&&window.__other&&a.token===window.__other.key)return ok(window.__other.works);
  if(fn==='hwasil_merge_keys'){const o=window.__other;if(!o||a.from_token!==o.key)return ok({works:0,works_left:0,hung:0,hung_left:0});o.works.forEach(w=>{db.works[w.id]=w;});const n=o.works.length;o.works=[];return ok({works:n,works_left:0,hung:0,hung_left:0});}
  if(fn==='hwasil_works_list')return ok(Object.values(db.works).sort((x,y)=>y.at-x.at));
  if(fn==='hwasil_gallery_set'){db.gallery[a.gid]=Object.assign({},a.d,{id:a.gid});return ok();}
  if(fn==='hwasil_gallery_hang'){if(Object.values(db.gallery).some(g=>g.slot===a.sl&&g.id!==a.gid))return Promise.resolve({data:null,error:{message:'slot_taken'}});db.gallery[a.gid]=Object.assign({},a.d,{id:a.gid,slot:a.sl});return ok();}
  if(fn==='hwasil_admin_check')return ok(a.pw==='adminpw');
  if(fn==='hwasil_admin_del'){if(a.pw!=='adminpw')return Promise.resolve({data:null,error:{message:'bad_admin'}});const g=db.gallery[a.gid];if(g&&g.workId&&db.works[g.workId])Object.assign(db.works[g.workId],{exh:false,removed:true});if(g){db.removed=db.removed||[];db.removed.push(Object.assign({},g,{rid:db.removed.length+1,rat:Date.now()}));}delete db.gallery[a.gid];return ok();}
  if(fn==='hwasil_admin_removed'){if(a.pw!=='adminpw')return Promise.resolve({data:null,error:{message:'bad_admin'}});return ok((db.removed||[]).map(r=>({id:r.rid,at:r.rat,title:r.title,artist:r.artist,room:r.room})));}
  if(fn==='hwasil_admin_removed_get'){const r=(db.removed||[]).find(x=>x.rid===a.rid);return ok(r?Object.assign({},r,{id:'removed_'+r.rid}):null);}
  if(fn==='hwasil_admin_unban'){db.removed=(db.removed||[]).filter(x=>x.rid!==a.rid);return ok();}
  if(fn==='hwasil_gallery_del'){delete db.gallery[a.gid];return ok();}
  if(fn==='hwasil_gallery_index')return ok(Object.values(db.gallery).sort((x,y)=>y.at-x.at).map(g=>{const c=Object.assign({},g);delete c.strokes;return c;}));
  if(fn==='hwasil_gallery_get')return ok(db.gallery[a.gid]||null);
  if(fn==='hwasil_gallery_list')return ok(Object.values(db.gallery).sort((x,y)=>y.at-x.at));
  return ok();},
 channel(n,o){const h={};const c={on(t,f,cb){(h[f.event]=h[f.event]||[]).push(cb);return c;},
  subscribe(cb){window.__h=window.__h||{};window.__h[n]=h;window.__cb=window.__cb||{};window.__cb[n]=cb;window.__subs=window.__subs||{};window.__subs[n]=(window.__subs[n]||0)+1;setTimeout(()=>cb('SUBSCRIBED'),30);return c;},
  send(m){window.__busSend(n,m.event,m.payload);return Promise.resolve('ok');}};return c;},
 removeChannel(){return Promise.resolve();}};}};
window.__busRecv=(n,e,p)=>{const h=(window.__h||{})[n];if(h&&h[e])h[e].forEach(f=>f({payload:p}));};`;
const HOOK = "const ray = new T.Raycaster(); window.__hw = { los: los, camera: camera, scene: scene, props: () => glbProps.map(q => [q.file, q.state, q.g.visible]), pos: pos, easels: easels, remotes: remotes, slots: slots, cam: () => ({ pitch: camPitch, want: camWant }), occ: () => occluders.map(o => o.k), emote: () => (me.emote ? me.emote.id : ''), look: () => myLook.join(''), music: () => music.state(), atm: () => ({ t: ATM.t, night: ATM.night, rain: ATM.rain, snow: ATM.snow, fog: ATM.fog, cloud: ATM.cloud, weather: ATM.weather }), info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, objs: (() => { let n = 0; scene.traverse(() => n++); return n; })() }), tapSlot: (i) => frameTap(slots[i]), fx: () => fxList.length, wish: () => wishAtFountain(), sculpts: () => hitList.filter(o => o.userData.sculpt).length, inspectSculpt: i => enterInspect(hitList.filter(o => o.userData.sculpt)[i].userData.sculpt), inspecting: () => !!inspect, setYaw: v => { camYaw = v; }, setPitch: v => { camPitch = v; }, fades: () => glbProps.filter(p => p.fadeMats).map(p => [p.x, p.z, p.fadeMats.length, +p.fadeMats[0].opacity.toFixed(2), p.fadeMats[0].transparent, Math.round(Math.hypot(camera.position.x - p.x, camera.position.z - p.z))]), farInfo: () => ({ built: farBuilt, n: farList.length, off: farList.filter(q => q.off).length }), camera: camera, T: T, heading: () => heading, setTime: v => { atmMode.time = v; }, tapSculpt: i => showDocent(hitList.filter(o => o.userData.sculpt)[i].userData.sculpt), spots: () => hitList.filter(o => o.userData.msg).length, padStrokes: () => pad.strokes.map(s => ({ k: s.k, n: s.p.length / 2, q: s.q || null })), benches: () => benches.map(b => [b.x, b.z, b.ry]), tapBench: i => tapBench(i), seat: () => mySeat, gaps: () => GGAPW.map((w, i) => gapZ(i)), wingStarts: () => Array.from({ length: NW }, (q, k) => wingZ(k)), npcs: () => npcs.length, area: () => areaShown, easelXY: (i) => { const v = easels[i].grp.position.clone(); v.y += 2.2; v.project(camera); return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight, ok: v.z < 1 && v.z > -1 }; }, talk: () => docentTalk(), admin: () => adminOn, walking: () => !!goal, go: (idx) => { const e = easels[idx]; goal = { x: e.sit.x, z: e.sit.z, idx: idx, stuck: 0 }; }, builds: () => BUILD, playerScaleY: () => player.scale.y, meter: () => music.meter(), findPath: findPath, walkable: walkable, colliders: colliders, simWalk: (x0, z0, x1, z1, path) => { const sx = pos.x, sz = pos.z; pos.x = x0; pos.z = z0; let n = 0, stuck = 0, len = 0; const pp = path ? path.slice() : null, sp = SPEED * 0.9, dt = 1 / 30; for (; n < 6000; n++) { let tx = x1, tz = z1; if (pp) { while (pp.length > 1 && Math.hypot(pp[0].x - pos.x, pp[0].z - pos.z) < 0.55) pp.shift(); if (pp.length > 1) { tx = pp[0].x; tz = pp[0].z; } } const gx = tx - pos.x, gz = tz - pos.z, gd = Math.hypot(gx, gz); if (Math.hypot(x1 - pos.x, z1 - pos.z) < 0.5) break; const ox = pos.x, oz = pos.z; tryMove(gx / (gd || 1) * sp * dt, gz / (gd || 1) * sp * dt); const mv = Math.hypot(pos.x - ox, pos.z - oz); len += mv; stuck = mv < sp * dt * 0.3 ? stuck + dt : 0; if (stuck > 0.8) break; } const r = { ok: Math.hypot(x1 - pos.x, z1 - pos.z) < 0.5, secs: n / 30, len: len, at: [pos.x, pos.z] }; pos.x = sx; pos.z = sz; return r; }, placeList: () => PLACES.map(q => ({ name: q.name, x: q.x, z: q.z })), view: (ex, ey, ez, tx, ty, tz) => { const c = new T.PerspectiveCamera(60, renderer.domElement.width / renderer.domElement.height, 0.3, 2400); c.position.set(ex, ey, ez); c.lookAt(tx, ty, tz); c.updateMatrixWorld(true); sky.position.copy(c.position); renderer.render(scene, c); return renderer.domElement.toDataURL('image/jpeg', 0.8); } };";   /* view(): one frame from any eye point, for looking at buildings from outside */

async function start(opts) {
  opts = opts || {};
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const pages = [], errors = [];
  async function client(name, query, vp, opts) {   /* opts: extra browser-context options, e.g. { isMobile: true } to get a phone's layout-viewport behaviour */
    const i = pages.length, co = Object.assign({}, opts || {}); delete co.firstCard; delete co.instTip; const ctx = await browser.newContext(Object.assign({ viewport: vp || { width: 390, height: 800 } }, co));
    const p = await ctx.newPage(); pages.push(p); p.name = name || ('p' + i);
    await p.addInitScript(() => { window.__hwInstant = true; });
    if (!(opts && opts.firstCard)) await p.addInitScript(() => { try { if (!localStorage.getItem('hw-first')) localStorage.setItem('hw-first', '{"off":1}'); } catch (e) {} });
    if (!(opts && opts.instTip)) await p.addInitScript(() => { try { localStorage.setItem('hw-inst-tip', '1'); } catch (e) {} });   /* likewise the line offering to install the app (install.js) */   /* the newcomer's card is tested on its own (extras.js); elsewhere it would only sit over the things being pressed */
    if (process.env.HW_LO) await p.addInitScript(() => { try { localStorage.setItem('hw-q', 'lo'); } catch (e) {} });   /* the networking and pen tests need no pretty scenery; two software-rendered clients at full quality crawl */          /* tests jump between places; the walking test turns this off */
    p.on('pageerror', e => errors.push(p.name + ': ' + e));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(p.name + ' console: ' + m.text().slice(0, 240)); });   /* WebGL shader errors show up here */
    await p.exposeFunction('__busSend', (n, e, pl) => { pages.forEach((q, j) => { if (j !== i) q.evaluate(([a, b, c]) => window.__busRecv(a, b, c), [n, e, pl]).catch(() => {}); }); });
    await p.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname === 'cdn.jsdelivr.net') return r.fulfill({ contentType: 'application/javascript', body: STUB });
      if (u.hostname === 'cdnjs.cloudflare.com') return r.fulfill({ path: threeFile() });
      if (u.hostname === 'local.test') {
        const f = path.join(ROOT, u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname);
        if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' });
        let body = fs.readFileSync(f);
        if (f.endsWith('.html')) body = Buffer.from(body.toString('utf8').replace('const ray = new T.Raycaster();', HOOK));
        return r.fulfill({ body, contentType: f.endsWith('.js') ? 'application/javascript' : 'text/html' });
      }
      return r.abort();                                      /* fonts etc. */
    });
    await p.goto('https://local.test/hwasil/' + (query || ''), { timeout: 90000 });   /* a second client loads while the first is already drawing: on a software renderer that takes a while */
    await p.waitForTimeout(1000);
    return p;
  }
  async function enter(p, nick) {                           /* no entry-code step any more */
    if (nick) await p.fill('#nameInput', nick);
    await p.click('#startBtn', { timeout: 120000 }); await p.waitForTimeout(3500);   /* entering pushes a history entry, and a slow software renderer can take a long while to report it */
  }
  return { browser, pages, errors, client, enter, out: n => path.join(OUT, n), close: () => browser.close() };
}
const vis = (p, sel) => p.evaluate(s => !document.querySelector(s).hidden, sel);
async function until(p, fn, arg, secs) { for (let k = 0; k < (secs || 60); k++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(1000); } return false; }
let fails = 0;
function check(ok, msg) { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; }
function done(t) { const bad = t.errors.filter(e => !/Failed to load resource/.test(e)); check(bad.length === 0, 'no page errors' + (bad.length ? ' ' + JSON.stringify(bad) : '')); console.log(fails ? 'RESULT: FAIL (' + fails + ')' : 'RESULT: OK'); return fails; }
module.exports = { start, vis, until, check, done };
