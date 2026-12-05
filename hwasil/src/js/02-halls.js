  /* ---------- the studio room ---------- */
  const RM = { hx: 32, hz: 24, h: 26 };                  /* a very tall hall: pictures hang low, chandeliers and beams far above */
  const GX = 14, GL = 30, GZ0 = RM.hz, GZ1 = RM.hz + GL, GZ2 = GZ1 + 30, DOOR = 5.2, DSH = 10, WZ = RM.hz + 15, W1X = -GX - 30, W2X = W1X - 30, GG = { hw: 16, bays: Math.max(12, Math.ceil(((window.MUSEUM_CATALOG || []).length) / 2)), bay: 16 }, ROT = 40, GGS = -RM.hz - ROT, GGAP = 41, GGAPW = [5, 9], GGR = 26, GGL = GG.bays * GG.bay + GGAP * GGAPW.length, GGZ = GGS - GGL;   /* ROT: the rotunda sits between the lobby door and the corridor, which starts at GGS */   /* GG: the grand gallery (대회랑) runs north from the lobby's big door: 12 bays of 16 */   /* WZ: z of the doors of the west wing; the west halls span x W1X..-GX and W2X..W1X */   /* doorways: half width, height of the straight part (an arch of radius DOOR sits on top) */
  /* the long hall is broken up by two round halls (rotary): they sit before wing 5 and wing 9; GGAP = the straight length they take, GGR = their radius (they bulge out to the sides) */
  const NW = Math.ceil(GG.bays / 2), gapsBefore = k => GGAPW.filter(w => w <= k).length;
  const wingZ = k => GGS - 32 * k - GGAP * gapsBefore(k);                       /* z where wing k starts (the corridor runs towards -z) */
  const bayZ = b => wingZ(Math.floor(b / 2)) - GG.bay * (b % 2) - GG.bay / 2;   /* z of the middle of a picture bay */
  const gapZ = i => GGS - 32 * GGAPW[i] - GGAP * i - GGAP / 2;                  /* z of the middle of round hall i */
  /* the gallery building runs north under the hill: nothing from the outdoors (trees, flowers, mushrooms, clouds) may stand inside its footprint */
  const GOGH = { x0: 35, x1: 65, z0: 206, z1: 234, h: 15 };   /* Van Gogh's Yellow House, in the pocket between the two gardens */
  const inGogh = (x, z, m) => x > GOGH.x0 - (m || 0) && x < GOGH.x1 + (m || 0) && z > GOGH.z0 - (m || 0) && z < GOGH.z1 + (m || 0);
  const MONET = { cx: 45.5, cz: 106, rx: 6.5, rz: 18, bz: 106, bx0: 37.2, bx1: 53.8, bw: 1.9, bh: 1.9 };   /* Monet's pond and its bridge, in the wide meadow south-west of the lake (it has room to breathe there) */
  const monetK = (x, z) => { const e = Math.pow((x - MONET.cx) / MONET.rx, 2) + Math.pow((z - MONET.cz) / MONET.rz, 2); return e < 1 ? Math.min(1, (1 - e) * 5) : 0; };
  const monetY = (x, z) => Math.abs(z - MONET.bz) < MONET.bw + 0.05 && x > MONET.bx0 && x < MONET.bx1 ? MONET.bh * Math.sin(Math.PI * (x - MONET.bx0) / (MONET.bx1 - MONET.bx0)) : -0.38 * monetK(x, z);   /* up over the bridge, knee-deep among the lilies */
  const HOKU = { x0: 125, x1: 145, z0: 204, z1: 240, wx: 184, wz: 222 };   /* Hokusai's wave pavilion on the beach, and where the Great Wave stands in the sea */
  const REN = { x0: 38, x1: 78, z0: 303, z1: 331 };   /* Renoir's open-air dance garden, in the south-west corner of the field, a short walk from the night market */
  const inRen = (x, z, m) => x > REN.x0 - (m || 0) && x < REN.x1 + (m || 0) && z > REN.z0 - (m || 0) && z < REN.z1 + (m || 0);
  const DEGA = { x0: 106, x1: 144, z0: 303, z1: 331 };   /* Degas's open-air ballet stage, in the south-east corner of the field, across the south road from Renoir */
  const inDeg = (x, z, m) => x > DEGA.x0 - (m || 0) && x < DEGA.x1 + (m || 0) && z > DEGA.z0 - (m || 0) && z < DEGA.z1 + (m || 0);
  const SEUR = { x0: 35, x1: 57, z0: 140, z1: 192 };   /* Seurat's park of dots: a long strip down the west edge of the field, between Monet's garden and the Yellow House */
  const inSeu = (x, z, m) => x > SEUR.x0 - (m || 0) && x < SEUR.x1 + (m || 0) && z > SEUR.z0 - (m || 0) && z < SEUR.z1 + (m || 0);
  const inHoku = (x, z, m) => x > HOKU.x0 - (m || 0) && x < HOKU.x1 + (m || 0) && z > HOKU.z0 - (m || 0) && z < HOKU.z1 + (m || 0);
  const HANOK = { x0: 68, x1: 116, z0: 446, z1: 506, h: 15 };   /* the throne hall of the acorn palace, south of the night market: a wide timber hall of old Korean paintings, with easels and visitors' frames inside */
  const PALC = { x0: 50, x1: 134, z0: 400, z1: 512, cx: 92 };   /* the palace grounds: gate, paved court, two galleries (easels west, visitors' frames east), the hall at the far end */
  const inPal = (x, z) => x > PALC.x0 && x < PALC.x1 && z > PALC.z0 && z < PALC.z1;
  const inHanok = (x, z, m) => x > HANOK.x0 - (m || 0) && x < HANOK.x1 + (m || 0) && z > HANOK.z0 - (m || 0) && z < HANOK.z1 + (m || 0);
  const MKT = { x0: 56, x1: 128, z0: 340, z1: 396, cx: 92, cz: 366 };   /* the lantern night market, south of the flower-road garden: it is always night there */
  const nightGlass = [], lampDots = [];                    /* window panes that light up at night, and extra lamp glows [x, y, z] gathered from buildings dressed later */
  const LAMPS = [];                                        /* every low lamp in the world [x, y, z]: at night the nearest one really lights the figure standing by it */
  const inMkt = (x, z, m) => x > MKT.x0 - (m || 0) && x < MKT.x1 + (m || 0) && z > MKT.z0 - (m || 0) && z < MKT.z1 + (m || 0);
  const mktSolid = (x, z) => (Math.abs(Math.abs(x - MKT.cx) - 13) < 2.7 && [348, 359, 374, 385].some(q => Math.abs(z - q) < 3.8)) || (x > 112.9 && Math.abs(z - MKT.cz) < 7.9) || (Math.hypot(x - 68, z - 381) < 8.4 && !(Math.abs(x - 68) < 1.4 && z < 378.4));
  /* THE BUILDING TABLE: every roofed footprint in one place. Anything from the outdoors (trees, flowers, mushrooms, clouds, leaves) asks indoorAt() before it stands or shows somewhere. A new building = one more row here. */
  const CAVE = { x: 135.5, z: -76.2, r: 9.5, k: 1.45, mouth: 0.4, h: 10 };   /* k: the hall is longer (north-south) than it is wide */
  const caveD = (x, z) => Math.hypot(x - CAVE.x, (z - CAVE.z) / CAVE.k);   /* the cave gallery on the north beach: a rock dome, its mouth opens to the south (mouth = half-width of the opening in radians) */
  const caveAng = (x, z) => Math.abs(Math.atan2(x - CAVE.x, (z - CAVE.z) / CAVE.k));   /* 0 = due south of the centre, where the mouth is */
  /* the deep cave: a long winding tunnel and a great crystal chamber, far to the north (out of sight of everything else); the door at the back of the beach cave leads here */
  const TUN = { x: 100, z0: -420, z1: -600, hw: 6.5, cr: 21, h: 8 }; TUN.cz = TUN.z1 - TUN.cr + 4;
  const tunX = z => TUN.x + 8 * Math.sin((TUN.z0 - z) / 24), TUN_EX = tunX(TUN.z1);
  const rockIn = (x, z, m) => (z <= TUN.z0 + 0.3 && z >= TUN.z1 - 1 && Math.abs(x - tunX(z)) <= TUN.hw - m) || Math.hypot(x - TUN_EX, z - TUN.cz) <= TUN.cr - m;
  const BUILD = [
    { n: '중앙 홀', r: [-RM.hx, RM.hx, -RM.hz, RM.hz] },
    { n: '고흐의 노란 집', own: true, r: [GOGH.x0, GOGH.x1, GOGH.z0, GOGH.z1] },
    { n: '호쿠사이 파도관', own: true, r: [HOKU.x0, HOKU.x1, HOKU.z0, HOKU.z1] },
    { n: '도토리 궁', own: true, r: [HANOK.x0, HANOK.x1, HANOK.z0, HANOK.z1] },
    { n: '신진 작가관·별관', r: [-GX, GX, GZ0, GZ2] },
    { n: '서쪽 전시관', r: [W2X, -GX, GZ0, GZ1] },
    { n: '로툰다', r: [-21, 21, GGS, -RM.hz] },
    { n: '대회랑', r: [-GG.hw, GG.hw, GGZ, GGS] },
    { n: '동굴 갤러리', r: [CAVE.x - CAVE.r, CAVE.x + CAVE.r, CAVE.z - CAVE.r * CAVE.k, CAVE.z + CAVE.r * CAVE.k] },
    { n: '동굴 갤러리', r: [TUN.x - 8 - TUN.hw - TUN.cr, TUN.x + 8 + TUN.hw + TUN.cr, TUN.cz - TUN.cr, TUN.z0 + 1] }
  ].concat(GGAPW.map((w, i) => ({ n: '둥근 홀 ' + (i + 1), c: [0, gapZ(i), GGR] })));
  const indoorAt = (x, z, m) => { m = m || 0; for (let i = 0; i < BUILD.length; i++) { const b = BUILD[i]; if (b.r ? (x >= b.r[0] - m && x <= b.r[1] + m && z >= b.r[2] - m && z <= b.r[3] + m) : Math.hypot(x - b.c[0], z - b.c[1]) <= b.c[2] + m) return b.n; } return ''; };
  const inGal = (x, z) => !!indoorAt(x, z, 5);
  const wingAt = z => { for (let k = 0; k < NW; k++) if (z <= wingZ(k) && z > wingZ(k) - 32) return k; return z <= GGZ + 0.01 ? NW - 1 : -1; };   /* -1 inside a round hall */
  /* outdoors: a big field east of the studio (through the east door), sea beyond x = SEA_X */
  const OUT = { x0: RM.hx + 1, x1: 146, z0: -68, z1: 334 }, SEA_X = 150, LAKE = { x: 72, z: 54, r: 13 }, MILL = { x: 112, z: 59 }, GARD = { x: 92, z: 172, r: 43, R: 31 }, GARD2 = { x: 92, z: 272, r: 43, R: 31 };   /* GARD: the open-air exhibition garden */
  /* nature: the foothills north of the village can be climbed (footH = their height, set when the range is built), the sea can be swum in, and flower fields are photo spots */
  let footH = () => 0, SUMMIT = { x: 92, z: -110, h: 10 };
  const HILL = { x0: 44, x1: 140, z0: -127, z1: -92.2 }, SWIM = { x1: 204, z0: -60, z1: 320 };
  /* the lighthouse isle: a small island in the swimming sea that can be landed on (by boat or by swimming) */
  const ISLE = { x: 187, z: 150, r: 11.5, tx: 188.5, tz: 146.5 };
  const isleK = (x, z) => { const d = Math.hypot(x - ISLE.x, z - ISLE.z); return d > ISLE.r + 1 ? 0 : Math.min(1, (ISLE.r + 1 - d) / 2.5); };
  const isleH = (x, z) => { const d = Math.hypot(x - ISLE.x, z - ISLE.z); return 0.55 * isleK(x, z) + 1.1 * Math.max(0, Math.min(1, (ISLE.r - 5 - d) / 3)); };
  const swimK = (x, z) => { const k = x > SEA_X - 1 ? Math.min(1, (x - SEA_X + 1) / 3) : 0; return z === undefined || k === 0 ? k : k * (1 - isleK(x, z)); };
  const lakeK = (x, z) => { const d = Math.hypot(x - LAKE.x, z - LAKE.z); return d < LAKE.r ? Math.min(1, (LAKE.r - d) / 1.5) : 0; }, swimAt = (x, z) => Math.max(swimK(x, z), lakeK(x, z));
  const FORM = [];
  const WIND = { value: 0 }; const windify = (mat, amp, h0) => { mat.onBeforeCompile = sh => { sh.uniforms.uWind = WIND; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23; float wk = max(0.0, position.y - ' + (h0 || 0.6).toFixed(2) + ') * ' + (amp || 0.05).toFixed(3) + ';\ntransformed.x += sin(uWind * 1.3 + wph) * wk; transformed.z += cos(uWind * 1.1 + wph * 1.3) * wk * 0.7;\n#endif'); }; return mat; };
  const WU = { me: { value: new T.Vector2(1e5, 1e5) }, night: { value: 0 } };
  const DV = { lvl: 0, y: 0, tilt: 0 }, BT = { on: -1 }, BOATS = [], DIVE_D = [0, 3.5, 8];
  const seaFloor = (x, z) => { const k = Math.max(0, Math.min(1, (x - SEA_X) / 28)); return -0.9 - 10.2 * k * k * (3 - 2 * k) + 0.5 * Math.sin(x * 0.35 + z * 0.12) * Math.sin(z * 0.2) * k; };
  const gY = (x, z) => {
    let y = 0;
    if (x >= HILL.x0 && x <= HILL.x1 && z >= HILL.z0 && z <= -88) { const h = footH(x, z); if (h > 0.05) y = h + 0.1; }
    return y - 0.95 * swimK(x, z) - 0.62 * lakeK(x, z) + (x > SEA_X ? isleH(x, z) : 0) + (x < 60 && z > 82 && z < 130 ? monetY(x, z) : 0);
  };
  const colliders = [];
  function plankTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d'), r = mulberry32(7);
    for (let row = 0; row < 8; row++) {
      const y = row * 64; let px = -r() * 200;
      while (px < 512) {
        const len = 180 + r() * 220, v = (r() - 0.5) * 24;
        x.fillStyle = 'rgb(' + Math.round(201 + v) + ',' + Math.round(160 + v * 0.9) + ',' + Math.round(106 + v * 0.8) + ')';
        x.fillRect(px, y, len, 64);
        x.fillStyle = 'rgba(60,38,18,0.35)'; x.fillRect(px, y, 2, 64);
        px += len;
      }
      x.fillStyle = 'rgba(60,38,18,0.45)'; x.fillRect(0, y, 512, 2);
    }
    for (let i = 0; i < 500; i++) { x.fillStyle = 'rgba(80,50,20,' + (r() * 0.08) + ')'; x.fillRect(r() * 512, r() * 512, 20 + r() * 40, 1); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(7.3, 5.5);
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  const floor = new T.Mesh(new T.PlaneGeometry(RM.hx * 2, RM.hz * 2), new T.MeshLambertMaterial({ map: plankTexture() }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  /* ground outside the building, seen when the far camera looks in over a wall */
  function grassTexture() {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = mulberry32(31);
    x.fillStyle = '#7fae62'; x.fillRect(0, 0, S, S);
    const wrap = (px, py, rad, col) => { x.fillStyle = col; for (let dx = -S; dx <= S; dx += S) for (let dy = -S; dy <= S; dy += S) { x.beginPath(); x.arc(px + dx, py + dy, rad, 0, 6.2832); x.fill(); } };
    for (let i = 0; i < 40; i++) wrap(r() * S, r() * S, 50 + r() * 80, r() < 0.5 ? 'rgba(190,214,110,0.16)' : 'rgba(86,142,86,0.16)');      /* broad sunny and shady lawns */
    for (let i = 0; i < 560; i++) wrap(r() * S, r() * S, 8 + r() * 26, r() < 0.5 ? 'rgba(170,208,112,0.2)' : 'rgba(104,154,82,0.2)');
    x.strokeStyle = 'rgba(70,122,56,0.38)'; x.lineWidth = 1.5;
    for (let i = 0; i < 2400; i++) { const px = r() * S, py = r() * S; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 5, py - 3 - r() * 5); x.stroke(); }
    for (let i = 0; i < 70; i++) wrap(r() * S, r() * S, 14 + r() * 30, r() < 0.6 ? 'rgba(52,92,60,0.2)' : 'rgba(124,116,70,0.16)');   /* deep mossy shade and a little bare earth */
    for (let i = 0; i < 3200; i++) { const px = r() * S, py = r() * S, k = r(); x.strokeStyle = k < 0.45 ? 'rgba(46,96,52,0.5)' : k < 0.8 ? 'rgba(150,196,104,0.45)' : 'rgba(206,214,130,0.4)'; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (r() - 0.5) * 4, py - 4, px + (r() - 0.5) * 8, py - 5 - r() * 7); x.stroke(); }   /* blades of three greens */
    for (let i = 0; i < 60; i++) { x.fillStyle = ['rgba(255,255,255,0.75)', 'rgba(255,214,90,0.7)', 'rgba(247,170,200,0.65)'][i % 3]; x.beginPath(); x.arc(r() * S, r() * S, 1.6 + r() * 1.2, 0, 6.2832); x.fill(); }   /* tiny clover flowers */
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(650 / 32, 1000 / 32); t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  const ground = new T.Mesh(new T.PlaneGeometry(650, 1000), new T.MeshLambertMaterial({ map: grassTexture(), color: 0xd6d2ae }));   /* a deeper, warmer green than the raw texture */
  ground.receiveShadow = true;
  ground.rotation.x = -Math.PI / 2; ground.position.set(SEA_X - 325, -0.05, 0); scene.add(ground);   /* ends at the shore so it never z-fights with the sea */

  const wallMat = L(0xe8dcc4), baseMat = L(0x6f5236);   /* warm plaster, a darker skirting */
  function wall(w, x, z, ry, mat) {
    const g = new T.Group();
    put(g, new T.Mesh(new T.PlaneGeometry(w, RM.h), mat || wallMat), 0, RM.h / 2, 0);
    put(g, new T.Mesh(new T.PlaneGeometry(w, 0.7), baseMat), 0, 0.35, 0.02);
    g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    return g;
  }
  /* everything on the room/gallery boundary (z = RM.hz); hidden when the camera is on the other side,
     so the camera can always stay far away instead of being squeezed against the wall */
  const seam = [];
  /* things that may stand between the camera and the player fade out while they do */
  const occluders = [], partGroups = {};
  function addOccluder(group, x0, y0, z0, x1, y1, z1) { const o = { g: group, box: new T.Box3(new T.Vector3(x0, y0, z0), new T.Vector3(x1, y1, z1)), k: 1, tr: false }; occluders.push(o); return o; }
  function segHitsBox(a, b, box) {
    let t0 = 0, t1 = 1;
    for (const ax of ['x', 'y', 'z']) {
      const d = b[ax] - a[ax], lo = box.min[ax], hi = box.max[ax];
      if (Math.abs(d) < 1e-9) { if (a[ax] < lo || a[ax] > hi) return false; continue; }
      let ta = (lo - a[ax]) / d, tb = (hi - a[ax]) / d; if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; }
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return false;
    }
    return true;
  }
  function setFade(o, k) {
    const tr = k < 0.995;
    o.g.traverse(m => { if (!m.isMesh || !m.material) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { mt.opacity = k; if (o.tr !== tr) { mt.transparent = tr || mt.userData.wasTransparent === true; mt.depthWrite = !tr; mt.needsUpdate = true; } }); });
    o.tr = tr;
  }
  function updateOccluders(dt, camP, head) {
    for (const o of occluders) {
      const target = !o.box.containsPoint(head) && segHitsBox(camP, head, o.box) ? 0.13 : 1;
      const nk = o.k + (target - o.k) * Math.min(1, dt * 9);
      if (Math.abs(nk - o.k) > 0.004 || (o.k !== target && Math.abs(target - nk) < 0.004)) { o.k = Math.abs(target - nk) < 0.004 ? target : nk; setFade(o, o.k); }
    }
  }
  /* anything solid and big that gets between the camera and me (a wall seen from its front side, a tree, a pillar, a frame) turns see-through while it is in the way;
     found by a ray from the camera to my head every few frames, each such piece gets its own copy of the material so the others are not touched */
  const los = { list: null, inst: [], fade: new Map(), hit: new Set(), ifade: new Map(), ihit: new Set(), ray: new T.Raycaster(), n: 0, dir: new T.Vector3() }, _lz = new T.Matrix4().makeScale(0, 0, 0);
  /* OUTER SKIN: the inside walls are one-sided (so the camera can look in from behind them); from the garden that made every building look like it had no walls.
     Each big upright wall on a building's edge gets a back face that is shown only while I am outdoors. */
  const SKIN = []; let skinBuilt = false, skinOn = null;
  function skinBuild() {
    skinBuilt = true; const mat = new T.MeshLambertMaterial({ color: 0xe2d6bf, side: T.BackSide }), bb = new T.Box3(), sz = new T.Vector3(), c = new T.Vector3(), found = [];
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.noSkin) return; const m = o.material, g = o.geometry; if (!m || Array.isArray(m) || m.transparent || m.side !== T.FrontSide || m.isShaderMaterial || !g) return;
      if (g.type !== 'PlaneGeometry' && g.type !== 'ShapeGeometry') return;
      bb.setFromObject(o); bb.getSize(sz); bb.getCenter(c); if (sz.y < RM.h * 0.7 || Math.max(sz.x, sz.z) < 2 || Math.min(sz.x, sz.z) > 0.6) return;
      if (!indoorAt(c.x, c.z, 1.2)) return; found.push(o);
    });
    /* the outside is dressed like a cathedral: pale stone courses, tall pointed stained-glass windows that glow at night, a plinth and a cornice, and buttresses with pinnacles between the windows */
    const TW = 512, TH = 1024, mk = () => { const cv2 = document.createElement('canvas'); cv2.width = TW; cv2.height = TH; return cv2; }, cvA = mk(), cvE = mk(), xa = cvA.getContext('2d'), xe = cvE.getContext('2d'); let sd = 77; const rr = () => { sd = (sd * 16807 + 3) % 2147483647; return sd / 2147483647; };
    xa.fillStyle = '#e9dfc9'; xa.fillRect(0, 0, TW, TH); for (let y = 0, r = 0; y < TH; y += 34, r++) for (let x = (r % 2) * -48; x < TW; x += 96) { const v = Math.floor(rr() * 22); xa.fillStyle = 'rgb(' + (226 + v) + ',' + (215 + v) + ',' + (193 + v) + ')'; xa.fillRect(x + 2, y + 2, 92, 30); }
    xa.fillStyle = '#b9ac92'; xa.fillRect(0, TH - 70, TW, 70); xa.fillStyle = '#a3967d'; xa.fillRect(0, TH - 78, TW, 10);                                     /* plinth */
    xa.fillStyle = '#cfc2a6'; xa.fillRect(0, 0, TW, 44); xa.fillStyle = '#b3a68b'; for (let x = 6; x < TW; x += 32) xa.fillRect(x, 44, 18, 14); xa.fillRect(0, 40, TW, 6);   /* cornice with dentils */
    xe.fillStyle = '#000'; xe.fillRect(0, 0, TW, TH);
    const lancet = (ctx, cx, top, bot, hw) => { ctx.beginPath(); ctx.moveTo(cx - hw, bot); ctx.lineTo(cx - hw, top + hw * 1.5); ctx.quadraticCurveTo(cx - hw, top + hw * 0.3, cx, top); ctx.quadraticCurveTo(cx + hw, top + hw * 0.3, cx + hw, top + hw * 1.5); ctx.lineTo(cx + hw, bot); ctx.closePath(); };
    const GLASS = ['#2f6fd0', '#d0392f', '#e8b53a', '#3aa56a', '#7a4fc0', '#3fb7d8', '#f0e2b0'], cx0 = TW / 2, top0 = 190, bot0 = 800, hw0 = 96;
    xa.fillStyle = '#8f8470'; lancet(xa, cx0, top0 - 16, bot0 + 14, hw0 + 16); xa.fill(); xa.fillStyle = '#6f6656'; xa.fillRect(cx0 - hw0 - 26, bot0 + 12, hw0 * 2 + 52, 14);
    [xa, xe].forEach(ctx => { ctx.save(); lancet(ctx, cx0, top0, bot0, hw0); ctx.clip(); let s2 = 99; const r2 = () => { s2 = (s2 * 16807 + 3) % 2147483647; return s2 / 2147483647; };
      for (let y = top0; y < bot0; y += 38) for (let x = cx0 - hw0; x < cx0 + hw0; x += 32) { ctx.fillStyle = GLASS[Math.floor(r2() * GLASS.length)]; ctx.fillRect(x, y, 32, 38); }
      const gr = ctx.createRadialGradient(cx0, top0 + 150, 10, cx0, top0 + 150, 120); gr.addColorStop(0, 'rgba(255,240,190,0.85)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = gr; ctx.fillRect(cx0 - hw0, top0, hw0 * 2, 300);
      ctx.strokeStyle = ctx === xa ? '#3a3328' : '#000'; ctx.lineWidth = 4; for (let y = top0; y < bot0; y += 38) { ctx.beginPath(); ctx.moveTo(cx0 - hw0, y); ctx.lineTo(cx0 + hw0, y); ctx.stroke(); } for (let x = cx0 - hw0; x <= cx0 + hw0; x += 32) { ctx.beginPath(); ctx.moveTo(x, top0); ctx.lineTo(x, bot0); ctx.stroke(); }
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx0, top0); ctx.lineTo(cx0, bot0); ctx.stroke(); ctx.beginPath(); ctx.arc(cx0, top0 + 150, 46, 0, 6.3); ctx.stroke(); ctx.restore(); });
    xa.fillStyle = '#8f8470'; xa.beginPath(); xa.arc(cx0, 112, 50, 0, 6.3); xa.fill(); [xa, xe].forEach(ctx => { for (let i = 0; i < 8; i++) { ctx.fillStyle = GLASS[i % 6]; ctx.beginPath(); ctx.moveTo(cx0, 112); ctx.arc(cx0, 112, 40, i * Math.PI / 4, (i + 1) * Math.PI / 4); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#f0e2b0'; ctx.beginPath(); ctx.arc(cx0, 112, 11, 0, 6.3); ctx.fill(); });   /* a small rose window above */
    const texA = new T.CanvasTexture(cvA), texE = new T.CanvasTexture(cvE); [texA, texE].forEach(tx => { tx.wrapS = T.RepeatWrapping; }); const TILE = 8.5, deco = [], em = new T.Color();
    const stoneM = new T.MeshLambertMaterial({ color: 0xd9cdb3 }), mergeAll = list => { let n = 0; list.forEach(g2 => { n += g2.attributes.position.count; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o2 = 0; list.forEach(g2 => { P.set(g2.attributes.position.array, o2); N.set(g2.attributes.normal.array, o2); o2 += g2.attributes.position.count * 3; }); const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(P, 3)); ge.setAttribute('normal', new T.BufferAttribute(N, 3)); return ge; };
    const nrm = new T.Vector3(), ctr = new T.Vector3();
    found.forEach(o => {
      let m2 = mat; const pp = o.geometry.parameters, isPlane = o.geometry.type === 'PlaneGeometry' && pp && pp.width;
      o.getWorldDirection(nrm); o.getWorldPosition(ctr); const outside = !indoorAt(ctr.x - nrm.x * 1.6, ctr.z - nrm.z * 1.6, 0.2);
      if (isPlane && outside && pp.width >= 5 && pp.height >= RM.h * 0.7) { const n = Math.max(1, Math.round(pp.width / TILE)), ta = texA.clone(), te = texE.clone(); ta.repeat.set(n, 1); te.repeat.set(n, 1); ta.needsUpdate = te.needsUpdate = true; m2 = new T.MeshLambertMaterial({ map: ta, emissiveMap: te, emissive: 0x000000, side: T.BackSide }); deco.push(m2);
        const parts = [], hh = pp.height; for (let i = 0; i <= n; i++) { const x = -pp.width / 2 + pp.width * i / n; parts.push(new T.BoxGeometry(1.0, hh * 0.86, 1.0).toNonIndexed().translate(x, -hh / 2 + hh * 0.43, -0.5)); parts.push(new T.BoxGeometry(1.5, hh * 0.3, 1.5).toNonIndexed().translate(x, -hh / 2 + hh * 0.15, -0.75)); parts.push(new T.ConeGeometry(0.75, 3.4, 4).toNonIndexed().rotateY(Math.PI / 4).translate(x, -hh / 2 + hh * 0.86 + 1.7, -0.5)); }
        const bt = new T.Mesh(mergeAll(parts), stoneM); bt.userData.noSkin = true; bt.userData.noLos = true; bt.visible = false; o.add(bt); SKIN.push(bt); }
      const k = new T.Mesh(o.geometry, m2); k.userData.noSkin = true; k.userData.noLos = true; k.visible = false; o.add(k); SKIN.push(k); });
    atmHooks.push(A => { const g2 = 0.12 + 0.95 * Math.min(1, A.night * 1.3); em.setRGB(g2, g2 * 0.95, g2 * 0.85); deco.forEach(m3 => { m3.emissive.copy(em); }); });
    /* roofs (seen from the hills, the balloons and the far side of the garden), a rose window and twin bell towers on the garden front */
    { const slate = tiled(new T.MeshLambertMaterial({ color: 0x5d6978, side: T.DoubleSide }), 1.1, 1.0), copper = new T.MeshLambertMaterial({ color: 0x6fa58f, flatShading: true }), gold = new T.MeshLambertMaterial({ color: 0xe8c14a, emissive: 0x4a3a08 }), add = m => { m.userData.noSkin = true; m.userData.noLos = true; m.userData.noShadow = true; m.visible = false; scene.add(m); SKIN.push(m); return m; };
      const tops = BUILD.map(b => { let top = 0; found.forEach(o => { bb.setFromObject(o); bb.getCenter(c); const inb = b.r ? (c.x >= b.r[0] - 1.5 && c.x <= b.r[1] + 1.5 && c.z >= b.r[2] - 1.5 && c.z <= b.r[3] + 1.5) : Math.hypot(c.x - b.c[0], c.z - b.c[1]) <= b.c[2] + 1.5; if (inb && bb.max.y > top) top = bb.max.y; }); return top || RM.h; });
      BUILD.forEach((b, bi) => { if (b.n.indexOf('동굴') >= 0 || b.own) return; const top = tops[bi];   /* own: the house was built with its own roof, so no slate one is laid over it */
        if (b.c) { const cn = add(new T.Mesh(new T.ConeGeometry(b.c[2] + 1.2, 9, 20), slate)); cn.position.set(b.c[0], top + 4.5, b.c[1]); const fin = add(new T.Mesh(new T.SphereGeometry(0.7, 8, 6), gold)); fin.position.set(b.c[0], top + 9.4, b.c[1]); return; }
        const x0 = b.r[0] - 0.9, x1 = b.r[1] + 0.9, z0 = b.r[2] - 0.9, z1 = b.r[3] + 0.9, alongZ = (z1 - z0) > (x1 - x0), half = (alongZ ? x1 - x0 : z1 - z0) / 2, rh = Math.min(10, half * 0.62), y0 = top + 0.05, y1 = top + rh, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
        if (b.n === '로툰다') { const dm = add(new T.Mesh(new T.SphereGeometry(Math.min(x1 - x0, z1 - z0) / 2 * 0.86, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), copper)); dm.scale.y = 0.72; dm.position.set(mx, top, mz); const lan = add(new T.Mesh(new T.CylinderGeometry(1.6, 1.9, 3, 8), stoneM)); lan.position.set(mx, top + (Math.min(x1 - x0, z1 - z0) / 2 * 0.86) * 0.72 + 1.2, mz); const cp = add(new T.Mesh(new T.ConeGeometry(2.1, 3.2, 8), copper)); cp.position.set(mx, lan.position.y + 3.1, mz); const ball = add(new T.Mesh(new T.SphereGeometry(0.6, 8, 6), gold)); ball.position.set(mx, lan.position.y + 5, mz);
          const flat = add(new T.Mesh(new T.PlaneGeometry(x1 - x0, z1 - z0), slate)); flat.rotation.x = -Math.PI / 2; flat.position.set(mx, top + 0.03, mz); return; }
        const P = alongZ ? [x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1, mx, y1, z0, mx, y1, z1] : [x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1, x0, y1, mz, x1, y1, mz];
        const I2 = alongZ ? [0, 4, 5, 0, 5, 3, 1, 2, 5, 1, 5, 4, 0, 1, 4, 3, 5, 2] : [0, 1, 5, 0, 5, 4, 3, 4, 5, 3, 5, 2, 0, 4, 3, 1, 2, 5];
        const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setIndex(I2); const g3 = ge.toNonIndexed(); g3.computeVertexNormals(); add(new T.Mesh(g3, slate));
        if (b.n === '중앙 홀') { const fl = add(new T.Mesh(new T.ConeGeometry(1.5, 15, 8), slate)); fl.position.set(mx, y1 + 6.5, mz); const fb = add(new T.Mesh(new T.SphereGeometry(0.55, 8, 6), gold)); fb.position.set(mx, y1 + 14.3, mz); } });
      /* the garden front (east): a big rose window over the door, a bell tower on each side */
      const rc = document.createElement('canvas'); rc.width = rc.height = 512; const rx = rc.getContext('2d'); rx.fillStyle = '#8f8470'; rx.beginPath(); rx.arc(256, 256, 256, 0, 6.3); rx.fill();
      for (let ring = 0; ring < 3; ring++) { const r0 = [236, 160, 84][ring], r1 = [168, 92, 0][ring], n = [16, 12, 8][ring]; for (let i = 0; i < n; i++) { rx.fillStyle = GLASS[(i + ring * 2) % 6]; rx.beginPath(); rx.arc(256, 256, r0, i * 6.2832 / n + 0.03, (i + 1) * 6.2832 / n - 0.03); rx.arc(256, 256, r1, (i + 1) * 6.2832 / n - 0.03, i * 6.2832 / n + 0.03, true); rx.closePath(); rx.fill(); } } rx.fillStyle = '#f0e2b0'; rx.beginPath(); rx.arc(256, 256, 30, 0, 6.3); rx.fill();
      const rt = new T.CanvasTexture(rc), rm = new T.MeshLambertMaterial({ map: rt, emissiveMap: rt, emissive: 0x000000 }); deco.push(rm); const rose = add(new T.Mesh(new T.CircleGeometry(4.6, 32), rm)); rose.position.set(RM.hx + 0.12, tops[0] - 6.2, 0); rose.rotation.y = Math.PI / 2;
      const twM = new T.MeshLambertMaterial({ map: texA, emissiveMap: texE, emissive: 0x000000 }); deco.push(twM);
      [-1, 1].forEach(sn => { const tz = sn * 15.5, tx = RM.hx + 2.6, th = tops[0] + 9, tw = add(new T.Mesh(new T.BoxGeometry(5.2, th, 5.2), twM)); tw.position.set(tx, th / 2, tz); const belf = add(new T.Mesh(new T.BoxGeometry(5.8, 0.7, 5.8), stoneM)); belf.position.set(tx, th + 0.35, tz); const sp = add(new T.Mesh(new T.ConeGeometry(4.0, 13, 4), slate)); sp.rotation.y = Math.PI / 4; sp.position.set(tx, th + 7.2, tz); const bl = add(new T.Mesh(new T.SphereGeometry(0.5, 8, 6), gold)); bl.position.set(tx, th + 14, tz);
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => { const pn = add(new T.Mesh(new T.ConeGeometry(0.6, 3, 4), stoneM)); pn.position.set(tx + q[0] * 2.5, th + 2.2, tz + q[1] * 2.5); }); }); }
    window.__skin = SKIN; window.__skinDeco = deco.length;
  }
  function updateSkin() { if (!skinBuilt) { if (started) skinBuild(); return; } const inN = indoorAt(pos.x, pos.z, 0.5), inB = inN && BUILD.find(b => b.n === inN), on = !inN || !!(inB && inB.own);   /* inside a house with its own roof (the Yellow House, the wave pavilion, the palace) the museum across the garden keeps its walls and roof */
    if (on !== skinOn) { skinOn = on; SKIN.forEach(k => { k.visible = on; }); } }
  function losBuild() {
    const skip = new Set(), bb = new T.Box3(), sz = new T.Vector3(); los.list = [];
    occluders.forEach(o => o.g.traverse(m => skip.add(m))); glbProps.forEach(q => { if (q.g) q.g.traverse(m => skip.add(m)); }); player.traverse(m => skip.add(m));
    los.inst = [];
    scene.traverse(o => {
      if (o.isInstancedMesh && !skip.has(o) && o.count <= 800 && o.geometry && o.geometry.attributes.position && !o.userData.noLos) {      /* trees and the like: only the ones in the way turn see-through */
        o.geometry.computeBoundingBox(); o.geometry.boundingBox.getSize(sz);
        if (Math.max(sz.x, sz.y, sz.z) >= 2.5) {                                  /* one ball per tree part, worked out once: the trees never move */
          o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere; o.updateMatrixWorld();
          for (let id = 0; id < o.count; id++) {
            const m = new T.Matrix4(); o.getMatrixAt(id, m); const w = new T.Matrix4().multiplyMatrices(o.matrixWorld, m), r = bs.radius * w.getMaxScaleOnAxis();
            if (r < 1.2) continue;
            const wb = o.geometry.boundingBox.clone().applyMatrix4(w);         /* a standing tube round the part: a pine is tall and thin, a ball would miss its wide foot */
            los.inst.push({ o: o, id: id, m: m, w: w, x: (wb.min.x + wb.max.x) / 2, z: (wb.min.z + wb.max.z) / 2, y0: wb.min.y, y1: wb.max.y, r: Math.max(wb.max.x - wb.min.x, wb.max.z - wb.min.z) / 2, k: 1, on: false, ghost: null });
          }
        }
        return;
      }
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || skip.has(o)) return;
      const m = o.material, g = o.geometry; if (!m || Array.isArray(m) || m.isShaderMaterial || m.transparent || m.side === T.BackSide || !g || !g.attributes.position) return;
      if (g.attributes.position.count > 12000 || (m.vertexColors && g.attributes.position.count > 3000)) return;
      for (let a = o; a; a = a.parent) if (a === sky || a.userData.noLos) return;
      bb.setFromObject(o); bb.getSize(sz); if (Math.max(sz.x, sz.y, sz.z) < 2.2 || sz.y < 0.25) return;
      los.list.push(o);
    });
  }
  function updateLos(dt, camP, head) {
    updateSkin();
    if (!started) return;
    if (!los.list) { if (++los.n > 90 && farBuilt) losBuild(); return; }      /* only after the tree fields have been split into patches (chunkInstanced): before that the list would point at meshes that are about to leave the scene, and no tree ever faded */
    if ((los.n++ % 3) === 0) {
      los.hit.clear(); los.dir.copy(head).sub(camP); const dist = los.dir.length();
      if (dist > 1.5) {
        los.ray.set(camP, los.dir.normalize()); los.ray.near = 0.3; los.ray.far = dist - 0.8;
        los.ray.intersectObjects(los.list, false).forEach(h => { let v = true; for (let a = h.object; a; a = a.parent) if (!a.visible) { v = false; break; } if (v) los.hit.add(h.object); });
      }
      /* trees: a tree is in the way when the line from the camera to my head passes through the tube round it, or the camera sits inside it (a ray would miss that, it starts inside the leaves) */
      const ax = camP.x, ay = camP.y, az = camP.z, dx = head.x - ax, dy = head.y - ay, dz = head.z - az, d2 = dx * dx + dy * dy + dz * dz, tMax = dist > 1 ? Math.max(0, 1 - 0.8 / dist) : 0;
      for (let i = 0; i < los.inst.length; i++) {
        const e = los.inst[i], cx = e.x - ax, cz = e.z - az, h2 = dx * dx + dz * dz; let t = h2 > 1e-6 ? (cx * dx + cz * dz) / h2 : 0; t = t < 0 ? 0 : t > tMax ? tMax : t;
        const qx = cx - dx * t, qz = cz - dz * t, rr = e.r * 0.8, y = ay + dy * t; e.on = qx * qx + qz * qz < rr * rr && y > e.y0 - 0.3 && y < e.y1 && e.o.visible;
        if (e.on && !e.ghost) {                                                   /* the real one steps out, a see-through copy stands in its place */
          const mt = e.o.material.clone(); mt.transparent = true; mt.depthWrite = false; mt.opacity = 1;
          if (e.o.instanceColor) { const c = new T.Color(); e.o.getColorAt(e.id, c); mt.color.multiply(c); }
          const g = new T.Mesh(e.o.geometry, mt); g.matrixAutoUpdate = false; g.matrix.copy(e.w); g.matrixWorld.copy(e.w); g.castShadow = false; g.receiveShadow = false; g.userData.noLos = true; g.renderOrder = 3; scene.add(g);
          e.ghost = g; e.k = 1; e.o.setMatrixAt(e.id, _lz); e.o.instanceMatrix.needsUpdate = true; los.ifade.set(e, e);
        }
      }
      los.hit.forEach(o => { if (!los.fade.has(o)) { const orig = o.material, c = orig.clone(); c.transparent = true; c.depthWrite = false; o.material = c; los.fade.set(o, { k: 1, orig: orig }); } });
    }
    los.ifade.forEach(e => {
      e.k += ((e.on ? 0.3 : 1) - e.k) * Math.min(1, dt * 9); e.ghost.material.opacity = e.k;
      if (!e.on && e.k > 0.98) { e.o.setMatrixAt(e.id, e.m); e.o.instanceMatrix.needsUpdate = true; scene.remove(e.ghost); e.ghost.material.dispose(); e.ghost = null; los.ifade.delete(e); }
    });
    los.fade.forEach((e, o) => {
      const target = los.hit.has(o) ? 0.13 : 1, f = Math.min(1, dt * 9); e.k += (target - e.k) * f; o.material.opacity = e.k;
      if (!los.hit.has(o) && e.k > 0.99) { const c = o.material; o.material = e.orig; c.dispose(); los.fade.delete(o); }
    });
  }
  /* arched doorway = a wall piece with an arch-shaped hole + a wooden arch frame (the band between two arches) */
  function archShape(r, hs) { hs = hs === undefined ? DSH : hs; const sh = new T.Shape(); sh.moveTo(-r, 0); sh.lineTo(-r, hs); sh.absarc(0, hs, r, Math.PI, 0, true); sh.lineTo(r, 0); sh.lineTo(-r, 0); return sh; }
  function archWallGeo() {
    const sh = new T.Shape(), w = DOOR + 0.3;
    sh.moveTo(-w, -0.2); sh.lineTo(w, -0.2); sh.lineTo(w, RM.h); sh.lineTo(-w, RM.h); sh.lineTo(-w, -0.2);
    sh.holes.push(archShape(DOOR)); return new T.ShapeGeometry(sh, 18);
  }
  function archFrameGeo() {
    const sh = archShape(DOOR); sh.holes.push(archShape(DOOR - 0.45));
    const g = new T.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -0.35); return g;
  }
  /* things hung on an outer wall: shown only while the camera is on the inside of that wall */
  const onWall = [];
  const hitList = [];  /* tappable things: easels and gallery frames */
const extraSlots = [];  /* frame-like things that are not hanging slots (sculptures): they take reactions too */
function infoSpot(x, y, z, w, h, d, msg) {  /* an invisible box in the world: tap it and a short note pops up */
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData.msg = msg; scene.add(m); hitList.push(m); return m;
}
const benches = [];  /* {x, z, ry}: every bench, two seats each */
  const hitMat = new T.MeshBasicMaterial({ visible: false });
  function hang(obj, ax, lim, inside) { onWall.push({ o: obj, ax: ax, lim: lim, inside: inside }); return obj; }
  (function () {                                   /* north wall with the grand door to the grand gallery */
    const woodDoor = L(0x6b4a2f), a = RM.hx - DOOR;
    const fr = new T.Mesh(archFrameGeo(), woodDoor); fr.position.set(0, 0, -RM.hz); scene.add(fr);
    const g = new T.Group(); g.position.set(0, 0, -RM.hz + 0.03); scene.add(g); put(g, new T.Mesh(archWallGeo(), wallMat), 0, 0, 0);
    wall(a, -(RM.hx + DOOR) / 2, -RM.hz, 0); wall(a, (RM.hx + DOOR) / 2, -RM.hz, 0);
  })();
  seam.push(wall(RM.hx - DOOR, -(RM.hx + DOOR) / 2, RM.hz, Math.PI));
  seam.push(wall(RM.hx - DOOR, (RM.hx + DOOR) / 2, RM.hz, Math.PI));
  wall(RM.hz * 2, -RM.hx, 0, Math.PI / 2);
  wall(RM.hz - DOOR, RM.hx, -(RM.hz + DOOR) / 2, -Math.PI / 2);
  wall(RM.hz - DOOR, RM.hx, (RM.hz + DOOR) / 2, -Math.PI / 2);
  (function () {                                   /* east doorway out to the field */
    const woodDoor = L(0x6b4a2f);
    const fr = new T.Mesh(archFrameGeo(), woodDoor); fr.position.set(RM.hx, 0, 0); fr.rotation.y = -Math.PI / 2; scene.add(fr);
    const g = new T.Group(); g.position.set(RM.hx - 0.03, 0, 0); g.rotation.y = -Math.PI / 2; scene.add(g);
    put(g, new T.Mesh(archWallGeo(), wallMat), 0, 0, 0);
  })();

  /* stained glass, painted once: leaded diamond panes in jewel colours, rosettes of wedges and petals, a rose in the arch */
  const LEAD = '#1a1620', JEWEL = { blue: ['#1f3f9e', '#2b58c4', '#17306f', '#3a73d9'], red: ['#a3202b', '#c8333b', '#7d1823', '#d9503f'], gold: ['#e0a823', '#f3c94a', '#c98a1c', '#f7dc7a'], green: ['#1f7a4a', '#2f9a5f', '#176146'], violet: ['#5d2f8c', '#7b46b0'] };
  function glassWedge(g, cx, cy, r0, r1, a0, a1, col) { g.beginPath(); g.arc(cx, cy, r1, a0, a1); g.arc(cx, cy, r0, a1, a0, true); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = LEAD; g.stroke(); }
  function glassRose(g, cx, cy, R, n, r) {
    const pick = a => a[(r() * a.length) | 0], disc = (x, y, rad, col, lw) => { g.beginPath(); g.arc(x, y, rad, 0, 6.2832); g.fillStyle = col; g.fill(); g.lineWidth = lw; g.strokeStyle = LEAD; g.stroke(); };
    disc(cx, cy, R, LEAD, 1);
    for (let k = 0; k < n; k++) { const a0 = k / n * 6.2832, a1 = (k + 1) / n * 6.2832; glassWedge(g, cx, cy, R * 0.62, R * 0.96, a0, a1, pick(k % 2 ? JEWEL.blue : JEWEL.red)); glassWedge(g, cx, cy, R * 0.3, R * 0.62, a0 + 0.02, a1 - 0.02, pick(k % 2 ? JEWEL.gold : JEWEL.green)); }
    for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * 6.2832; disc(cx + Math.cos(a) * R * 0.79, cy + Math.sin(a) * R * 0.79, R * 0.075, pick(JEWEL.gold), 3); }
    disc(cx, cy, R * 0.3, pick(JEWEL.gold), 5); disc(cx, cy, R * 0.12, pick(JEWEL.red), 4);
    g.beginPath(); g.arc(cx, cy, R * 0.96, 0, 6.2832); g.lineWidth = 6; g.strokeStyle = LEAD; g.stroke();
  }
  function lancetCanvas(seed) {                      /* a tall pointed window, 256 x 604 for a 7 x 16.5 m opening */
    const W = 256, H = 604, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = mulberry32(seed), pick = a => a[(r() * a.length) | 0];
    g.fillStyle = LEAD; g.fillRect(0, 0, W, H);
    const cw = W / 6, chh = cw * 1.5;
    for (let row = 0; row * chh / 2 < H + chh; row++) for (let col = -1; col < 8; col++) {
      const cx = col * cw + (row & 1 ? cw / 2 : 0), cy = row * chh / 2, t = cy / H;
      const pool = t < 0.25 ? (r() < 0.5 ? JEWEL.gold : JEWEL.red) : t < 0.55 ? (row % 4 < 2 ? JEWEL.red : JEWEL.blue) : t < 0.85 ? (row % 4 < 2 ? JEWEL.blue : JEWEL.green) : (r() < 0.5 ? JEWEL.blue : JEWEL.violet);
      g.beginPath(); g.moveTo(cx, cy - chh / 2); g.lineTo(cx + cw / 2, cy); g.lineTo(cx, cy + chh / 2); g.lineTo(cx - cw / 2, cy); g.closePath(); g.fillStyle = pick(pool); g.fill(); g.lineWidth = 3.4; g.strokeStyle = LEAD; g.stroke();
    }
    [0.47, 0.66, 0.85].forEach(fy => glassRose(g, W / 2, H * fy, W * 0.21, 6, r));
    glassRose(g, W / 2, H * 0.212, W * 0.4, 8, r);
    const gl = g.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, H * 0.5); gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    g.lineWidth = 12; g.strokeStyle = LEAD; g.strokeRect(0, 0, W, H); return c;
  }
  function roseCanvas(seed) {                        /* the big round rose window */
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = mulberry32(seed);
    g.fillStyle = LEAD; g.fillRect(0, 0, S, S); glassRose(g, S / 2, S / 2, S / 2 - 4, 16, r);
    const gl = g.createRadialGradient(S / 2, S / 2, 10, S / 2, S / 2, S / 2); gl.addColorStop(0, 'rgba(255,255,255,0.28)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, S, S); return c;
  }

  /* north windows + light on the floor */
  (function () {
    const g = new T.Group(); g.position.set(0, 0, -RM.hz + 0.04); scene.add(g); hang(g, 'z', -RM.hz, 1);
    const f = L(0xf8f5ee);
    const lan = [lancetCanvas(11), lancetCanvas(29)];
    [-18, -9, 9, 18].forEach((x, wi) => {
      const wy = 4.2, wr = 3.5, wh = 13;                                  /* arched window: straight part wh, arch of radius wr on top */
      const gt = new T.CanvasTexture(lan[wi & 1]); gt.repeat.set(1 / (wr * 2), 1 / (wh + wr)); gt.offset.set(0.5, 0);
      const glass = new T.Mesh(new T.ShapeGeometry(archShape(wr, wh), 18), B(0xffffff, { map: gt })); put(g, glass, x, wy, 0); winMats.push(glass.material);
      const fs = archShape(wr + 0.3, wh); fs.holes.push(archShape(wr, wh));
      const fg = new T.ExtrudeGeometry(fs, { depth: 0.5, bevelEnabled: false, curveSegments: 18 }); put(g, new T.Mesh(fg, f), x, wy, -0.05);
      put(g, new T.Mesh(bx(0.2, wh + wr, 0.3), f), x, wy + (wh + wr) / 2, 0.1);
      [wh * 0.45, wh].forEach(yy => put(g, new T.Mesh(bx(wr * 2, 0.18, 0.3), f), x, wy + yy, 0.1));
      put(g, new T.Mesh(bx(wr * 2 + 1.2, 0.35, 0.8), f), x, wy - 0.15, 0.25);
    });
    /* the rose windows over the north and south doors */
    const roseAtWall = (grp, seed) => {
      const rg = new T.Mesh(new T.CircleGeometry(4.2, 56), B(0xffffff, { map: new T.CanvasTexture(roseCanvas(seed)) })); put(grp, rg, 0, 19.8, 0); winMats.push(rg.material);
      put(grp, new T.Mesh(new T.TorusGeometry(4.35, 0.3, 8, 56), f), 0, 19.8, 0.1);
      for (let k = 0; k < 8; k++) { const sp = new T.Mesh(bx(0.14, 8.4, 0.2), f); sp.rotation.z = k / 8 * Math.PI; put(grp, sp, 0, 19.8, 0.08); }
      put(grp, new T.Mesh(new T.TorusGeometry(1.35, 0.1, 8, 28), f), 0, 19.8, 0.1);
    };
    roseAtWall(g, 5);
    { const gs = new T.Group(); gs.position.set(0, 0, RM.hz - 0.04); gs.rotation.y = Math.PI; scene.add(gs); hang(gs, 'z', RM.hz, -1); seam.push(gs); roseAtWall(gs, 8); }
    /* coloured sunlight: the windows are projected onto the floor, with soft shafts in between */
    {
      const SK = 8, SN = 1.62, ZN = -RM.hz + 3.65, ZF = -6, pm = [], lp = [], lc = [], li = [];
      const tint = [[0.55, 0.7, 1.0], [1.0, 0.62, 0.5], [1.0, 0.86, 0.5], [0.6, 1.0, 0.75]];
      [-18, -9, 9, 18].forEach((wx, wi) => {
        const pos = new Float32Array([wx - 3.5 + SN, 0, ZN, wx + 3.5 + SN, 0, ZN, wx + 3.5 + SK, 0, ZF, wx - 3.5 + SK, 0, ZF]), uv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
        const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: new T.CanvasTexture(lan[wi & 1]), transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, opacity: 0.55 }));
        m.position.y = 0.07; m.userData.noShadow = true; m.frustumCulled = false; scene.add(m); pm.push(m.material);
        const zw = -RM.hz + 0.2, TL = [wx - 3.5, 20.7, zw], TR = [wx + 3.5, 20.7, zw], BL = [wx - 3.5, 4.2, zw], BR = [wx + 3.5, 4.2, zw];
        const FL = [wx - 3.5 + SK, 0.1, ZF], FR = [wx + 3.5 + SK, 0.1, ZF], NL = [wx - 3.5 + SN, 0.1, ZN], NR = [wx + 3.5 + SN, 0.1, ZN], tn = tint[wi];
        const quad = (a, b, c, d) => { const o = lp.length / 3; [a, b, c, d].forEach((p, i) => { lp.push(p[0], p[1], p[2]); const k = i < 2 ? 0.16 : 0.03; lc.push(tn[0] * k, tn[1] * k, tn[2] * k); }); li.push(o, o + 1, o + 2, o, o + 2, o + 3); };
        quad(TL, TR, FR, FL); quad(BL, BR, NR, NL); quad(BL, TL, FL, NL); quad(BR, TR, FR, NR);
      });
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); lg.setAttribute('color', new T.Float32BufferAttribute(lc, 3)); lg.setIndex(li);
      const lm = new T.Mesh(lg, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); lm.userData.noShadow = true; lm.frustumCulled = false; scene.add(lm);
      atmHooks.push(A => { const k = (1 - A.night) * (1 - A.cloud * 0.65) * (1 - A.rain * 0.5); pm.forEach(q => { q.opacity = 0.6 * k; }); lm.material.opacity = k; lm.visible = k > 0.02; });
    }
    const sh = new T.Shape(); sh.moveTo(-26, 24); sh.lineTo(26, 24); sh.lineTo(34, 6); sh.lineTo(-18, 6); sh.closePath();
    const m = new T.Mesh(new T.ShapeGeometry(sh), B(0xfff0b8, { transparent: true, opacity: 0.2, depthWrite: false })); beamMat = m.material;
    m.rotation.x = -Math.PI / 2; m.position.y = 0.04; scene.add(m);
  })();

  /* south doorway into the gallery + the gallery shell */
  const gWall = L(0xe6e2d8);
  (function () {
    const woodDoor = L(0x6b4a2f);
    function tt2() {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#dfe3e2'; x.fillRect(0, 0, 128, 128);
      x.fillStyle = '#c9d2d2'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64);
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(GX, (GZ2 - GZ1) / 2); return t;
    }
    seam.push(put(scene, new T.Mesh(archFrameGeo(), woodDoor), 0, 0, RM.hz));
    [[RM.hz - 0.03, Math.PI], [RM.hz + 0.03, 0]].forEach(q => {
      const g = new T.Group(); g.position.set(0, 0, q[0]); g.rotation.y = q[1]; scene.add(g); seam.push(g);
      put(g, new T.Mesh(archWallGeo(), q[1] ? wallMat : gWall), 0, 0, 0);
    });
    seam.push(wall(GX - DOOR, -(GX + DOOR) / 2, RM.hz + 0.03, 0, gWall));
    seam.push(wall(GX - DOOR, (GX + DOOR) / 2, RM.hz + 0.03, 0, gWall));
    /* the west wall has an arched door into the west wing (two more halls) */
    const wingA = L(0xe9e3d4), wingB = L(0xe2e7dc);
    function doorWallX(x, matPlus, matMinus) {            /* a wall along z at x with an arched door at z = WZ; matPlus faces +x, matMinus faces -x */
      const fr = new T.Mesh(archFrameGeo(), woodDoor); fr.position.set(x, 0, WZ); fr.rotation.y = Math.PI / 2; scene.add(fr);
      [[x + 0.03, Math.PI / 2, matPlus], [x - 0.03, -Math.PI / 2, matMinus]].forEach(q => {
        const g = new T.Group(); g.position.set(q[0], 0, WZ); g.rotation.y = q[1]; scene.add(g); put(g, new T.Mesh(archWallGeo(), q[2]), 0, 0, 0);
        const a = WZ - DOOR - GZ0, b = GZ1 - (WZ + DOOR);
        wall(a, q[0], GZ0 + a / 2, q[1], q[2]); wall(b, q[0], GZ1 - b / 2, q[1], q[2]);
      });
    }
    doorWallX(-GX, gWall, wingA);
    doorWallX(W1X, wingA, wingB);
    [[(-GX + W1X) / 2, wingA], [(W1X + W2X) / 2, wingB]].forEach(q => { wall(30, q[0], GZ0 + 0.03, 0, q[1]); wall(30, q[0], GZ1, Math.PI, q[1]); });
    wall(GL, W2X, WZ, Math.PI / 2, wingB);
    function checker(c1, c2, w, d) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 128, 128); x.fillStyle = c2; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64);
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w / 2, d / 2); return t;
    }
    [[(-GX + W1X) / 2, '#ebdfc9', '#d6c7aa', 0x9a6a3a], [(W1X + W2X) / 2, '#e0e8d9', '#c9d6c1', 0x3c6e52]].forEach(q => {
      const f = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshLambertMaterial({ map: checker(q[1], q[2], 30, 30) })); f.rotation.x = -Math.PI / 2; f.position.set(q[0], 0, WZ); scene.add(f);
      const rn = new T.Mesh(new T.PlaneGeometry(29, 3), L(q[3])); rn.rotation.x = -Math.PI / 2; rn.position.set(q[0], 0.02, WZ); scene.add(rn);
    });
    wall(GL, GX, RM.hz + GL / 2, -Math.PI / 2, gWall);
    /* the far end of the gallery has an arched door into the annex (별관) */
    put(scene, new T.Mesh(archFrameGeo(), woodDoor), 0, 0, GZ1);
    [[GZ1 - 0.03, Math.PI], [GZ1 + 0.03, 0]].forEach(q => { const g = new T.Group(); g.position.set(0, 0, q[0]); g.rotation.y = q[1]; scene.add(g); put(g, new T.Mesh(archWallGeo(), gWall), 0, 0, 0); });
    wall(GX - DOOR, -(GX + DOOR) / 2, GZ1 - 0.03, Math.PI, gWall); wall(GX - DOOR, (GX + DOOR) / 2, GZ1 - 0.03, Math.PI, gWall);
    wall(GX - DOOR, -(GX + DOOR) / 2, GZ1 + 0.03, 0, gWall); wall(GX - DOOR, (GX + DOOR) / 2, GZ1 + 0.03, 0, gWall);
    /* annex: a second tall hall beyond the door */
    wall(GZ2 - GZ1, -GX, (GZ1 + GZ2) / 2, Math.PI / 2, gWall); wall(GZ2 - GZ1, GX, (GZ1 + GZ2) / 2, -Math.PI / 2, gWall); wall(GX * 2, 0, GZ2, Math.PI, gWall);
    const af = new T.Mesh(new T.PlaneGeometry(GX * 2, GZ2 - GZ1), new T.MeshLambertMaterial({ map: tt2() }));
    af.rotation.x = -Math.PI / 2; af.position.set(0, 0, (GZ1 + GZ2) / 2); scene.add(af);
    const arun = new T.Mesh(new T.PlaneGeometry(3, GZ2 - GZ1 - 1), L(0x2f5d7a)); arun.rotation.x = -Math.PI / 2; arun.position.set(0, 0.02, (GZ1 + GZ2) / 2); scene.add(arun);
    const tc = document.createElement('canvas'); tc.width = tc.height = 128;
    const tx = tc.getContext('2d'); tx.fillStyle = '#e6e0d3'; tx.fillRect(0, 0, 128, 128);
    tx.fillStyle = '#d6cfc0'; tx.fillRect(0, 0, 64, 64); tx.fillRect(64, 64, 64, 64);
    const tt = new T.CanvasTexture(tc); tt.wrapS = tt.wrapT = T.RepeatWrapping; tt.repeat.set(GX, GL / 2);
    const gf = new T.Mesh(new T.PlaneGeometry(GX * 2, GL), new T.MeshLambertMaterial({ map: tt }));
    gf.rotation.x = -Math.PI / 2; gf.position.set(0, 0, RM.hz + GL / 2); scene.add(gf);
    const run = new T.Mesh(new T.PlaneGeometry(3, GL - 1), L(0x8a3030)); run.rotation.x = -Math.PI / 2; run.position.set(0, 0.02, RM.hz + GL / 2); scene.add(run);
    const c = document.createElement('canvas'); c.width = 512; c.height = 160;
    const x = c.getContext('2d');
    const tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    function draw() {
      x.clearRect(0, 0, 512, 160); x.fillStyle = '#fffdf7'; x.fillRect(4, 4, 504, 152);
      x.strokeStyle = '#25211d'; x.lineWidth = 6; x.strokeRect(4, 4, 504, 152);
      x.fillStyle = '#25211d'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '58px "Gamja Flower", "Noto Sans KR", sans-serif'; x.fillText('신진 작가관', 256, 66);
      x.font = '34px "Gamja Flower", "Noto Sans KR", sans-serif'; x.fillStyle = '#6d655b'; x.fillText('함께 그린 그림이 걸려 있어요', 256, 121);
      tex.needsUpdate = true;
    }
    draw();
    const sg = new T.Mesh(new T.PlaneGeometry(6.4, 2.0), new T.MeshBasicMaterial({ map: tex })); sg.position.set(0, 19.6, RM.hz - 0.1); sg.rotation.y = Math.PI; scene.add(sg); seam.push(sg);
    if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', '신진작가관함께그린그림이걸려있어요').then(draw).catch(() => {});
  })();

  /* ---------- the grand gallery (대회랑): a very long hall north of the lobby, six wings of two bays, a masterpiece on every wall bay ---------- */
  (function () {
    const nW = NW, hw = GG.hw, z0 = -RM.hz, zs = GGS, rotM = L(0xcdbf9f), woodDoor = L(0x6b4a2f), W = window.MUSEUM_WINGS || [], wingMat = k => L((W[k] || W[W.length - 1] || { wall: 0x8c7a5a }).wall);
    /* the corridor side of the lobby door */
    put(scene, new T.Mesh(archFrameGeo(), woodDoor), 0, 0, z0);
    const dg = new T.Group(); dg.position.set(0, 0, z0 - 0.03); dg.rotation.y = Math.PI; scene.add(dg); put(dg, new T.Mesh(archWallGeo(), rotM), 0, 0, 0);
    wall(hw - DOOR, -(hw + DOOR) / 2, z0 - 0.03, Math.PI, rotM); wall(hw - DOOR, (hw + DOOR) / 2, z0 - 0.03, Math.PI, rotM);
    /* side walls: each wing has its own colour */
    for (let k = 0; k < nW; k++) { const zc = wingZ(k) - 16, m = wingMat(k); wall(32, -hw, zc, Math.PI / 2, m); wall(32, hw, zc, -Math.PI / 2, m); }
    wall(hw * 2, 0, GGZ, 0, wingMat(nW - 1));
    /* every wing has its own floor and carpet (marble, black and white, wood, sage, concrete, dark wood) */
    function tile(c1, c2, rx, rz) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 128, 128); x.fillStyle = c2; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, rz); return t; }
    /* real floor pictures (textures/*.jpg, 1024px, each tile ~4 m): the plain colour shows until the picture has loaded */
    const texLoader = new T.TextureLoader();
    function picMat(file, w, d, fallback, tint) {
      const m = new T.MeshLambertMaterial({ color: fallback });
      texLoader.load('textures/' + file, t => {
        t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w / 4, d / 4); t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        m.map = t; m.color.set(tint || 0xffffff); m.needsUpdate = true;
      }, undefined, () => {});
      return m;
    }
    const FLOOR_PIC = [['terracotta_tile.jpg', 0xcfae88], ['marble_black.jpg', 0x4a4540], ['wood_floor_light.jpg', 0xc9a574], ['marble_white.jpg', 0xe9eedd], ['stone_beige.jpg', 0xc2c2c0], ['wood_floor_dark.jpg', 0x7b5a36]];
    const CARPET = [0x7a2323, 0x2f5a3c, 0x23304f, 0x4c6f86, 0x3a3a3f, 0x5a3a24];
    for (let k = 0; k < nW; k++) {
      const zc = wingZ(k) - 16, fl = new T.Mesh(new T.PlaneGeometry(hw * 2, 32), picMat(FLOOR_PIC[k % 6][0], hw * 2, 32, FLOOR_PIC[k % 6][1]));
      fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, zc); scene.add(fl);
      const run = new T.Mesh(new T.PlaneGeometry(5, 32), k === 0 ? picMat('fabric_red.jpg', 5, 32, CARPET[0]) : L(CARPET[k % 6])); run.rotation.x = -Math.PI / 2; run.position.set(0, 0.02, zc); scene.add(run);
      [-2.7, 2.7].forEach(x => { const e = new T.Mesh(new T.PlaneGeometry(0.25, 32), L(0xd9b35a)); e.rotation.x = -Math.PI / 2; e.position.set(x, 0.03, zc); scene.add(e); });
    }
    /* ceiling, beams, pilasters */
    const segs = []; { let a = 0; GGAPW.concat([nW]).forEach(w => { segs.push([wingZ(a), a, w]); a = w; }); }   /* [start z, first wing, end wing] of each straight run */
    segs.forEach(sg => { const L2 = (sg[2] - sg[1]) * 32; const ce = new T.Mesh(new T.PlaneGeometry(hw * 2, L2), B(0xe9dfc8)); ce.rotation.x = Math.PI / 2; ce.position.set(0, RM.h, sg[0] - L2 / 2); ce.userData.noShadow = true; scene.add(ce); });
    const cream = L(0xf8f5ee), beamM = L(0x6b4a2f);
    const edges = []; segs.forEach(sg => { const nb = (sg[2] - sg[1]) * 2; for (let q = 0; q <= nb; q++) edges.push(sg[0] - GG.bay * q); });
    for (const z of edges) {
      /* z comes from the list of edges */
      const bm = new T.Mesh(bx(hw * 2 - 0.4, 1.1, 0.9), beamM); bm.position.set(0, RM.h - 1.6, z); bm.userData.noShadow = true; scene.add(bm);
      [-1, 1].forEach(sd => {
        const g = new T.Group(); g.position.set(sd * (hw - 0.55), 0, z); scene.add(g); g.userData.noShadow = true;
        put(g, new T.Mesh(bx(1.1, 0.8, 1.7), cream), 0, 0.4, 0); put(g, new T.Mesh(bx(0.9, RM.h - 2.3, 1.4), cream), 0, 0.8 + (RM.h - 2.3) / 2, 0); put(g, new T.Mesh(bx(1.1, 0.7, 1.7), cream), 0, RM.h - 1.35, 0);
      });
    }
    /* wing banners hang across the corridor; the door sign hangs inside the lobby */
    /* a line of text that shrinks to fit between the frame lines instead of running over them */
    function fitText(g, text, px, maxW, x, y) {
      g.font = px + 'px "Gamja Flower", "Noto Sans KR", sans-serif';
      const mw = g.measureText(text).width; if (mw > maxW) g.font = Math.max(24, Math.floor(px * maxW / mw)) + 'px "Gamja Flower", "Noto Sans KR", sans-serif';
      g.fillText(text, x, y);
    }
    function banner(w, h, y, x, z, draw) {
      const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
      g.fillStyle = '#fffdf7'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#b9923f'; g.lineWidth = 14; g.strokeRect(12, 12, c.width - 24, c.height - 24); g.strokeStyle = '#25211d'; g.lineWidth = 4; g.strokeRect(30, 30, c.width - 60, c.height - 60);
      g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, c.width, c.height);
      const t = new T.CanvasTexture(c); t.minFilter = T.LinearFilter; t.generateMipmaps = false;
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide })); m.position.set(x, y, z); m.userData.noShadow = true; scene.add(m);
      const redraw = () => { g.fillStyle = '#fffdf7'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#b9923f'; g.lineWidth = 14; g.strokeRect(12, 12, c.width - 24, c.height - 24); g.strokeStyle = '#25211d'; g.lineWidth = 4; g.strokeRect(30, 30, c.width - 60, c.height - 60); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, c.width, c.height); t.needsUpdate = true; };
      if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', '대회랑르네상스바로크낭만과사실인상주의근대의눈동양의붓명화를만나러가요').then(redraw).catch(() => {});
      return m;
    }
    W.forEach((wg, k) => banner(9, 2.4, 20, 0, wingZ(k) - 2.5, (g, cw, ch) => {
      g.fillStyle = '#25211d'; fitText(g, wg.name, 112, cw - 170, cw / 2, ch * 0.42);
      g.fillStyle = '#6d655b'; fitText(g, (k >= 6 ? '더 깊이 보기 · ' : '한눈에 보기 · ') + wg.note, 52, cw - 170, cw / 2, ch * 0.74);
    }));
    banner(7.2, 2.2, 21, 0, z0 + 0.3, (g, cw, ch) => {
      g.fillStyle = '#25211d'; fitText(g, '대회랑', 110, cw - 170, cw / 2, ch * 0.42);
      g.fillStyle = '#6d655b'; fitText(g, '명화를 만나러 가요', 52, cw - 170, cw / 2, ch * 0.74);
    }).rotation.y = Math.PI;
    /* the far end: a tall window and a note that more is coming */
    const eg = new T.Mesh(new T.ShapeGeometry(archShape(6, 12), 18), B(0xfff3c8)); eg.position.set(0, 3, GGZ + 0.05); scene.add(eg); winMats.push(eg.material);
    banner(8, 2, 8, 0, GGZ + 0.2, (g, cw, ch) => {
      g.fillStyle = '#25211d'; fitText(g, '다음 전시를 준비하고 있어요', 84, cw - 170, cw / 2, ch * 0.45);
      g.fillStyle = '#6d655b'; fitText(g, '새 작품이 계속 걸려요', 46, cw - 170, cw / 2, ch * 0.76);
    }).rotation.y = 0;

    /* --- richer hall: wainscot, rail, skylight, tall windows, portals between wings, benches, urns, the landmark statue, lobby boards --- */
    const brassM = L(0xd9b35a), woodDk = L(0x4a3322), plasterM = L(0xf3efe7);
    segs.forEach(sg => [-1, 1].forEach(sd => {                /* lower wall panels and a brass rail below the picture labels */
      const SL = (sg[2] - sg[1]) * 32, SC = sg[0] - SL / 2;
      const pn = new T.Mesh(bx(0.25, 1.6, SL), woodDk); pn.position.set(sd * (hw - 0.125), 0.8, SC); pn.userData.noShadow = true; scene.add(pn);
      const rl = new T.Mesh(bx(0.3, 0.12, SL), brassM); rl.position.set(sd * (hw - 0.15), 1.66, SC); rl.userData.noShadow = true; scene.add(rl);
    }));
    segs.forEach(sg => { const SL = (sg[2] - sg[1]) * 32, SC = sg[0] - SL / 2; const sky = new T.Mesh(new T.PlaneGeometry(6, SL - 2), B(0xfff3c8)); sky.rotation.x = Math.PI / 2; sky.position.set(0, RM.h - 0.05, SC); sky.userData.noShadow = true; scene.add(sky); winMats.push(sky.material);   /* a long skylight */
      [-3.1, 3.1].forEach(x => { const f = new T.Mesh(bx(0.3, 0.3, SL - 2), beamM); f.position.set(x, RM.h - 0.2, SC); f.userData.noShadow = true; scene.add(f); }); });
    /* (beams of the skylight are drawn above) */
    for (let b = 0; b < GG.bays; b++) {                    /* tall arched windows above the pictures, one pair per bay */
      const zc = bayZ(b);
      [-1, 1].forEach(sd => {
        const g = new T.Group(); g.position.set(sd * (hw - 0.04), 13, zc); g.rotation.y = sd < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(g);
        const gl = new T.Mesh(new T.ShapeGeometry(archShape(2.7, 3.5), 14), B(0xfff3c8)); put(g, gl, 0, 0, 0); winMats.push(gl.material);
        const fs = archShape(3.0, 3.5); fs.holes.push(archShape(2.7, 3.5));
        put(g, new T.Mesh(new T.ExtrudeGeometry(fs, { depth: 0.3, bevelEnabled: false, curveSegments: 14 }), cream), 0, 0, -0.04);
        g.userData.noShadow = true; hang(g, 'x', sd * hw, -sd);
      });
    }
    for (let k = 1; k < nW; k++) {                          /* a stone portal at the start of every wing after the first */
      const z = wingZ(k) + 0.6;
      [-8.6, 8.6].forEach(x => {
        put(scene, new T.Mesh(bx(1.9, 0.8, 1.9), cream), x, 0.4, z); put(scene, new T.Mesh(bx(1.5, 14, 1.5), cream), x, 7.8, z); put(scene, new T.Mesh(bx(1.9, 0.7, 1.9), cream), x, 15.1, z);
        colliders.push({ x: x, z: z, r: 1.1 });
      });
      const ar = new T.Mesh(new T.TorusGeometry(8.6, 0.55, 8, 28, Math.PI), brassM); ar.position.set(0, 15.4, z); ar.userData.noShadow = true; scene.add(ar);
    }
    function benchAt(x, z, ry) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      put(g, new T.Mesh(bx(3.4, 0.35, 1.2), L(0x7a2323)), 0, 1.15, 0); put(g, new T.Mesh(bx(3.6, 0.2, 1.4), woodDk), 0, 0.95, 0);
      [-1.5, 1.5].forEach(dx => put(g, new T.Mesh(bx(0.3, 0.95, 1.1), woodDk), dx, 0.47, 0));
      colliders.push({ x: x, z: z, r: 1.3 });
      const hb = put(g, new T.Mesh(bx(3.8, 1.8, 1.6), hitMat), 0, 0.9, 0); hb.userData.bench = benches.length; hitList.push(hb); benches.push({ x: x, z: z, ry: ry }); return g;
    }
    for (let b = 0; b < GG.bays; b++) { const zc = bayZ(b); benchAt(-(GG.hw - 5.7), zc, Math.PI / 2); benchAt(GG.hw - 5.7, zc, -Math.PI / 2); }   /* in front of every picture */
    function urnAt(x, z, sc, col) {                        /* a lathe-turned urn: smooth, with a brass rim */
      const pts = [[0, 0], [0.55, 0], [0.62, 0.12], [0.5, 0.35], [0.72, 0.9], [0.86, 1.5], [0.7, 2.0], [0.42, 2.25], [0.5, 2.35], [0.58, 2.45], [0.5, 2.55]].map(q => new T.Vector2(q[0], q[1]));
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); scene.add(g);
      put(g, new T.Mesh(bx(1.5, 0.9, 1.5), plasterM), 0, 0.45, 0); const u = put(g, new T.Mesh(new T.LatheGeometry(pts, 20), L(col)), 0, 0.9, 0);
      put(g, new T.Mesh(cyl(0.6, 0.6, 0.08, 20), brassM), 0, 3.4, 0); colliders.push({ x: x, z: z, r: 0.9 * sc }); return g;
    }
    [-1, 1].forEach(sd => { urnAt(sd * 8.4, zs - 3.5, 1.5, 0x3f6fa8); for (let k = 1; k < nW; k++) urnAt(sd * 10.3, wingZ(k) + 0.6, 1.2, k % 2 ? 0x8a5a3a : 0x4f7a5a); });
    /* the round halls: a circular floor, curved side walls (the corridor passes straight through), a ring skylight, benches in the side bulges */
    GGAPW.forEach((wi, gi) => {
      const cz = gapZ(gi), R = GGR, a0 = Math.asin(hw / R), wmat = wingMat(wi - 1); wmat.side = T.DoubleSide;
      const fl = new T.Mesh(new T.CircleGeometry(R, 64), picMat(FLOOR_PIC[gi ? 2 : 3][0], R * 2, R * 2, FLOOR_PIC[gi ? 2 : 3][1])); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.01, cz); scene.add(fl);
      const rg = new T.Mesh(new T.RingGeometry(6.2, 6.8, 56), brassM); rg.rotation.x = -Math.PI / 2; rg.position.set(0, 0.04, cz); rg.userData.noShadow = true; scene.add(rg);
      const md = new T.Mesh(new T.CircleGeometry(6.2, 56), L(CARPET[(wi) % 6])); md.rotation.x = -Math.PI / 2; md.position.set(0, 0.03, cz); md.userData.noShadow = true; scene.add(md);
      [[a0, Math.PI - 2 * a0], [Math.PI + a0, Math.PI - 2 * a0]].forEach(q => {
        const w1 = new T.Mesh(new T.CylinderGeometry(R, R, RM.h, 48, 1, true, q[0], q[1]), wmat); w1.position.set(0, RM.h / 2, cz); scene.add(w1);
        const pn = new T.Mesh(new T.CylinderGeometry(R - 0.12, R - 0.12, 1.6, 48, 1, true, q[0], q[1]), woodDk); pn.material.side = T.DoubleSide; pn.position.set(0, 0.8, cz); pn.userData.noShadow = true; scene.add(pn);
        const rl = new T.Mesh(new T.CylinderGeometry(R - 0.2, R - 0.2, 0.12, 48, 1, true, q[0], q[1]), brassM); rl.position.set(0, 1.66, cz); rl.userData.noShadow = true; scene.add(rl);
        for (let t = 1; t <= 5; t++) {                      /* pilasters along the curve */
          const th = q[0] + q[1] * t / 6, g = new T.Group(); g.position.set(Math.sin(th) * (R - 0.6), 0, cz + Math.cos(th) * (R - 0.6)); g.rotation.y = th; scene.add(g); g.userData.noShadow = true;
          put(g, new T.Mesh(bx(1.1, 0.8, 1.5), cream), 0, 0.4, 0); put(g, new T.Mesh(bx(0.9, RM.h - 2.3, 1.2), cream), 0, 0.8 + (RM.h - 2.3) / 2, 0); put(g, new T.Mesh(bx(1.1, 0.7, 1.5), cream), 0, RM.h - 1.35, 0);
        }
      });
      const ce = new T.Mesh(new T.RingGeometry(9, R + 0.5, 56), B(0xe9dfc8)); ce.rotation.x = Math.PI / 2; ce.position.set(0, RM.h, cz); ce.userData.noShadow = true; scene.add(ce);
      const oc = new T.Mesh(new T.CircleGeometry(9, 48), B(0xfff3c8)); oc.rotation.x = Math.PI / 2; oc.position.set(0, RM.h - 0.05, cz); oc.userData.noShadow = true; scene.add(oc); winMats.push(oc.material);
      const rr = new T.Mesh(new T.TorusGeometry(9.1, 0.4, 8, 48), brassM); rr.rotation.x = Math.PI / 2; rr.position.set(0, RM.h - 0.2, cz); rr.userData.noShadow = true; scene.add(rr);
      [-6, 0, 6].forEach(dz => { benchAt(-(R - 5.2), cz + dz, Math.PI / 2); benchAt(R - 5.2, cz + dz, -Math.PI / 2); });
      [-9, 9].forEach(dz => [-1, 1].forEach(sd => urnAt(sd * (R - 4), cz + dz, 1.4, (gi + (dz > 0 ? 1 : 0)) % 2 ? 0x8a5a3a : 0x3f6fa8)));
      banner(9, 2.4, 20, 0, cz + 9, (g, cw, ch) => {
        g.fillStyle = '#25211d'; fitText(g, '둥근 홀', 112, cw - 170, cw / 2, ch * 0.42);
        g.fillStyle = '#6d655b'; fitText(g, '앉아서 잠깐 쉬어 가요', 56, cw - 170, cw / 2, ch * 0.74);
      });
    });
    /* the hall's landmark: a big marble group on a stepped plinth at the far end, facing the visitors */
    (function () {
      const gg = new T.Group(); gg.position.set(0, 0, GGZ + 12); scene.add(gg); const marbleG = L(0xf1ede4);
      put(gg, new T.Mesh(cyl(4.4, 4.6, 0.6, 32), marbleG), 0, 0.3, 0); put(gg, new T.Mesh(cyl(3.5, 3.8, 0.6, 32), plasterM), 0, 0.9, 0);
      put(gg, new T.Mesh(bx(3.6, 2.6, 3.6), marbleG), 0, 2.5, 0); put(gg, new T.Mesh(bx(4.2, 0.35, 4.2), brassM), 0, 3.95, 0);
      const p = makePieta(); p.position.set(0, 4.1, 0); p.scale.setScalar(1.7); gg.add(p);
      colliders.push({ x: 0, z: GGZ + 12, r: 4.2 });
      infoSpot(0, 4, GGZ + 12, 9, 8, 9, '🗿 대리석 피에타예요. 슬픔에 잠긴 어머니가 아들을 안고 있어요. 미켈란젤로가 스물셋에 깎은 조각이 모델이에요');
    })();
    /* lobby boards: where to go */
    function board(x, z, w, h, lines, title) {
      const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
      [-w / 2 + 0.2, w / 2 - 0.2].forEach(dx => put(g, new T.Mesh(cyl(0.12, 0.14, 3.2 + h, 8), woodDk), dx, (3.2 + h) / 2, 0));
      const m = banner(w, h, 3.2 + h / 2, 0, 0, (gx, cw, ch) => {
        gx.fillStyle = '#25211d'; fitText(gx, title, 84, cw - 170, cw / 2, ch * 0.15);
        gx.textAlign = 'left';
        const cols = lines.length > 6 ? 2 : 1, rows = Math.ceil(lines.length / cols), step = Math.min(0.16, 0.6 / rows), colW = (cw - 180) / cols;
        lines.forEach((ln, i) => { const cI = Math.floor(i / rows), rI = i % rows; gx.fillStyle = cols > 1 && rI === 0 ? '#a07a2c' : rI % 2 ? '#6d655b' : '#25211d'; fitText(gx, ln, cols > 1 ? 54 : 56, colW - 24, 90 + cI * colW, ch * (0.31 + rI * step)); });
      });
      scene.remove(m); g.add(m); m.position.set(0, 3.2 + h / 2, 0); colliders.push({ x: x - w / 2 + 0.2, z: z, r: 0.5 }, { x: x + w / 2 - 0.2, z: z, r: 0.5 });
    }
    board(-8.6, z0 + 5, 5.6, 3.4, ['▲ 정면 큰 문  명화 미술관(대회랑)', '▶ 동쪽 문  화실 · 조각 전시관 · 정원 · 바다', '▼ 남쪽 문  친구들의 신진 작가관', '🎁 이벤트존  신진 작가관 끝 별관 서쪽 벽', '● 이 홀  쉬어 가는 중앙 홀'], '도토리 미술관');
    board(8.6, z0 + 5, 5.6, 3.4, ['한눈에 보기'].concat(W.slice(0, 6).map((wg, i) => (i + 1) + '. ' + wg.name), ['더 깊이 보기'], W.slice(6).map((wg, i) => (i + 7) + '. ' + wg.name)), '대회랑 전시구역');

    /* --- the central rotunda (중앙 로툰다): between the lobby door and the corridor: a fountain, a ring of columns, an oculus, benches --- */
    (function () {
      const RX = 20, zN = GGS, zS = -RM.hz, cz = (zN + zS) / 2, ceilM = B(0xe9dfc8);
      wall(ROT, -RX, cz, Math.PI / 2, rotM); wall(ROT, RX, cz, -Math.PI / 2, rotM);
      const nsh = new T.Shape(); nsh.moveTo(-RX, -0.2); nsh.lineTo(RX, -0.2); nsh.lineTo(RX, RM.h); nsh.lineTo(-RX, RM.h); nsh.lineTo(-RX, -0.2); nsh.holes.push(archShape(hw, 8));
      const nw = new T.Mesh(new T.ShapeGeometry(nsh, 24), rotM); nw.position.set(0, 0, zN + 0.03); scene.add(nw);             /* the north wall, with a big arched mouth: the corridor begins here */
      const nfs = archShape(hw + 0.5, 8); nfs.holes.push(archShape(hw, 8));
      const nf = new T.Mesh(new T.ExtrudeGeometry(nfs, { depth: 0.9, bevelEnabled: false, curveSegments: 24 }), woodDoor); nf.position.set(0, 0, zN - 0.45); scene.add(nf);
      [-RX + 4, RX - 4].forEach(x => { const bs = new T.Mesh(bx(8, 0.7, 0.2), baseMat); bs.position.set(x, 0.35, zN + 0.05); scene.add(bs); });
      /* floor: marble with a round medallion */
      const rc = document.createElement('canvas'); rc.width = rc.height = 128; const rx = rc.getContext('2d'); rx.fillStyle = '#ece6da'; rx.fillRect(0, 0, 128, 128); rx.fillStyle = '#d5ccb9'; rx.fillRect(0, 0, 64, 64); rx.fillRect(64, 64, 64, 64);
      const rt = new T.CanvasTexture(rc); rt.wrapS = rt.wrapT = T.RepeatWrapping; rt.repeat.set(RX, ROT / 2);
      const fl2 = new T.Mesh(new T.PlaneGeometry(RX * 2, ROT), picMat('marble_white.jpg', RX * 2, ROT, 0xe6dfd0)); fl2.rotation.x = -Math.PI / 2; fl2.position.set(0, 0.005, cz); scene.add(fl2);
      [[15, 0x7a2323, 0.02], [14, 0xd9b35a, 0.025], [13.4, 0xf1e8d4, 0.03], [10.6, 0xd9b35a, 0.035], [10, 0x3f6fa8, 0.04], [6.6, 0xf1e8d4, 0.045]].forEach(q => { const d = new T.Mesh(new T.CircleGeometry(q[0], 56), L(q[1])); d.rotation.x = -Math.PI / 2; d.position.set(0, q[2], cz); scene.add(d); });
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, st = new T.Mesh(new T.PlaneGeometry(1.2, 9.4), L(0xd9b35a)); st.rotation.set(-Math.PI / 2, 0, -a); st.position.set(Math.sin(a) * 4.7, 0.05, cz + Math.cos(a) * 4.7); scene.add(st); }   /* a compass star */
      /* ceiling with a round skylight (oculus) and a faint shaft of light */
      const csh = new T.Shape(); csh.moveTo(-RX, -ROT / 2); csh.lineTo(RX, -ROT / 2); csh.lineTo(RX, ROT / 2); csh.lineTo(-RX, ROT / 2); csh.lineTo(-RX, -ROT / 2);
      const hole = new T.Path(); hole.absarc(0, 0, 8, 0, Math.PI * 2, true); csh.holes.push(hole);
      const rcl = new T.Mesh(new T.ShapeGeometry(csh, 40), ceilM); rcl.rotation.x = Math.PI / 2; rcl.position.set(0, RM.h, cz); rcl.userData.noShadow = true; scene.add(rcl);
      const og = new T.Mesh(new T.CircleGeometry(8.6, 40), B(0xfff3c8)); og.rotation.x = Math.PI / 2; og.position.set(0, RM.h + 1.2, cz); og.userData.noShadow = true; scene.add(og); winMats.push(og.material);
      const ring = new T.Mesh(new T.TorusGeometry(8.1, 0.4, 8, 40), brassM); ring.rotation.x = Math.PI / 2; ring.position.set(0, RM.h - 0.1, cz); ring.userData.noShadow = true; scene.add(ring);
      const shaft = new T.Mesh(new T.CylinderGeometry(8, 11, RM.h, 36, 1, true), new T.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
      shaft.position.set(0, RM.h / 2, cz); shaft.userData.noShadow = true; scene.add(shaft); atmHooks.push((A, fog) => { shaft.material.opacity = 0.075 * (1 - A.night) * (1 - A.cloud * 0.6); });
      /* eight columns around the fountain */
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + Math.PI / 8, x = Math.sin(a) * 12.8, z = cz + Math.cos(a) * 12.8, g = new T.Group(); g.position.set(x, 0, z); scene.add(g); g.userData.noShadow = true;
        put(g, new T.Mesh(cyl(1.3, 1.5, 0.9, 16), cream), 0, 0.45, 0); put(g, new T.Mesh(cyl(0.8, 0.95, RM.h - 3.2, 18), cream), 0, 0.9 + (RM.h - 3.2) / 2, 0);
        put(g, new T.Mesh(cyl(1.4, 0.95, 0.8, 18), brassM), 0, RM.h - 1.9, 0); put(g, new T.Mesh(cyl(1.5, 1.5, 0.5, 18), cream), 0, RM.h - 1.35, 0);
        colliders.push({ x: x, z: z, r: 1.2 });
      }
      /* the fountain: basin, two tiers, water that ripples and arcs */
      const fg = new T.Group(); fg.position.set(0, 0, cz); scene.add(fg);
      put(fg, new T.Mesh(cyl(5.2, 5.4, 1.4, 36), plasterM), 0, 0.7, 0); put(fg, new T.Mesh(cyl(5.4, 5.4, 0.2, 36), brassM), 0, 1.45, 0);
      const wt = put(fg, new T.Mesh(new T.CircleGeometry(4.9, 40), new T.MeshBasicMaterial({ color: 0x6cc3e8, transparent: true, opacity: 0.86 })), 0, 1.3, 0); wt.rotation.x = -Math.PI / 2;
      put(fg, new T.Mesh(cyl(0.9, 1.3, 3.0, 16), plasterM), 0, 2.7, 0); put(fg, new T.Mesh(cyl(2.6, 1.0, 0.6, 24), plasterM), 0, 4.0, 0); put(fg, new T.Mesh(cyl(1.6, 0.4, 1.4, 16), plasterM), 0, 4.9, 0);
      const bowl = put(fg, new T.Mesh(new T.CircleGeometry(2.3, 28), new T.MeshBasicMaterial({ color: 0x8fd3f0, transparent: true, opacity: 0.9 })), 0, 4.32, 0); bowl.rotation.x = -Math.PI / 2;
      colliders.push({ x: 0, z: cz, r: 5.9 });
      { const fh = put(fg, new T.Mesh(cyl(5.6, 5.6, 4.6, 12), hitMat), 0, 2.3, 0); fh.userData.spot = 'fountain'; hitList.push(fh); }       /* tap the fountain: toss a coin and make a wish */
      const rips = [0, 1, 2].map(i => { const m = new T.Mesh(new T.RingGeometry(0.92, 1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, 1.33, 0); fg.add(m); return m; });
      const jets = []; for (let i = 0; i < 28; i++) { const m = new T.Mesh(new T.SphereGeometry(0.17, 8, 6), new T.MeshBasicMaterial({ color: 0xcdefff, transparent: true, opacity: 0.9 })); m.userData.noShadow = true; fg.add(m); jets.push({ m: m, a: i / 28 * Math.PI * 2, ph: (i * 0.37) % 1 }); }
      anim.push((dt, t) => {
        rips.forEach((m, i) => { const k = ((t * 0.35 + i / 3) % 1); m.scale.setScalar(0.4 + k * 4.6); m.material.opacity = 0.5 * (1 - k); });
        jets.forEach(j => { const k = (t * 0.7 + j.ph) % 1, rr = 0.3 + k * 3.3, h = 1.9 + Math.sin(k * Math.PI) * 3.0; j.m.position.set(Math.cos(j.a) * rr, h, Math.sin(j.a) * rr); j.m.material.opacity = 0.2 + 0.7 * Math.sin(k * Math.PI); });
      });
      /* benches, urns, and two tall banners on the side walls */
      [-8, 8].forEach(dz => { benchAt(-17.4, cz + dz, Math.PI / 2); benchAt(17.4, cz + dz, -Math.PI / 2); });
      [-1, 1].forEach(sd => { urnAt(sd * 17.6, zS - 3.5, 1.6, 0x8a5a3a); urnAt(sd * 17.6, zN + 3.5, 1.6, 0x4f7a5a); });
      banner(10, 2.4, 22, 0, zN + 0.25, (g, cw, ch) => {
        g.fillStyle = '#25211d'; fitText(g, '대회랑 ▲', 112, cw - 170, cw / 2, ch * 0.42);
        g.fillStyle = '#6d655b'; fitText(g, '르네상스에서 동양까지', 56, cw - 170, cw / 2, ch * 0.74);
      });
      banner(8, 2.2, 22, 0, zS - 0.35, (g, cw, ch) => {
        g.fillStyle = '#25211d'; fitText(g, '중앙 홀 ▼', 104, cw - 170, cw / 2, ch * 0.42);
        g.fillStyle = '#6d655b'; fitText(g, '화실과 정원으로 돌아가요', 52, cw - 170, cw / 2, ch * 0.74);
      });
      [-1, 1].forEach(sd => { const tp = banner(3.4, 9.5, 13, sd * (RX - 0.1), cz, (g, cw, ch) => {
        g.fillStyle = '#25211d'; fitText(g, '🌰', 150, cw - 170, cw / 2, ch * 0.18);
        fitText(g, '도토리', 120, cw - 170, cw / 2, ch * 0.42); g.fillText('미술관', cw / 2, ch * 0.58);
        g.fillStyle = '#6d655b'; fitText(g, '천천히', 60, cw - 170, cw / 2, ch * 0.78); g.fillText('걸어요', cw / 2, ch * 0.86);
      }); tp.rotation.y = sd < 0 ? Math.PI / 2 : -Math.PI / 2; });
    })();
  })();

  /* ---------- hall dressing: crown moulding, pilasters, ceiling beams and chandeliers (studio and gallery) ---------- */
  const chandeliers = [];
  (function () {
    const cream = L(0xf8f5ee), beamM = L(0x6b4a2f), gold = L(0xd9b35a);
    const quiet = m => { m.userData.noShadow = true; return m; };
    const crown = (w, d, x, z, ax, lim, inside) => hang(quiet(put(scene, new T.Mesh(bx(w, 0.9, d), cream), x, RM.h - 0.45, z)), ax, lim, inside);
    crown(RM.hx * 2, 0.8, 0, -RM.hz + 0.4, 'z', -RM.hz, 1); crown(0.8, RM.hz * 2, -RM.hx + 0.4, 0, 'x', -RM.hx, 1);
    crown(0.8, RM.hz * 2, RM.hx - 0.4, 0, 'x', RM.hx, -1); seam.push(crown(RM.hx * 2, 0.8, 0, RM.hz - 0.4, 'z', RM.hz, -1));
    crown(0.8, GL, -(GX - 0.4), RM.hz + GL / 2, 'x', -GX, 1); crown(0.8, GL, GX - 0.4, RM.hz + GL / 2, 'x', GX, -1); crown(0.8, GZ2 - GZ1, -(GX - 0.4), (GZ1 + GZ2) / 2, 'x', -GX, 1); crown(0.8, GZ2 - GZ1, GX - 0.4, (GZ1 + GZ2) / 2, 'x', GX, -1); crown(GX * 2, 0.8, 0, GZ2 - 0.4, 'z', GZ2, -1);
    function pilaster(x, z, ry, ax, lim, inside) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      put(g, new T.Mesh(bx(1.5, 0.8, 1.1), cream), 0, 0.4, 0); put(g, new T.Mesh(bx(1.05, RM.h - 2.3, 0.85), cream), 0, 0.8 + (RM.h - 2.3) / 2, 0); put(g, new T.Mesh(bx(1.5, 0.7, 1.1), cream), 0, RM.h - 1.35, 0);
      g.userData.noShadow = true; hang(g, ax, lim, inside);
    }
    [-22.5, -13.5, 13.5, 22.5].forEach(x => pilaster(x, -RM.hz + 0.5, 0, 'z', -RM.hz, 1));
    [-20, -13, 13, 20].forEach(z => pilaster(RM.hx - 0.5, z, Math.PI / 2, 'x', RM.hx, -1));
    [-21, 21].forEach(z => pilaster(-RM.hx + 0.5, z, Math.PI / 2, 'x', -RM.hx, 1));
    const beam = (w, d, x, z) => quiet(put(scene, new T.Mesh(bx(w, 1.1, d), beamM), x, RM.h - 1.6, z));
    [-16, -8, 0, 8, 16].forEach(z => beam(RM.hx * 2 - 0.8, 0.9, 0, z)); [-24, -8, 8, 24].forEach(x => beam(0.9, RM.hz * 2 - 0.8, x, 0));
    /* ceilings: they face down, so from above (the zoomed-out camera) they are invisible, from inside you see them */
    const ceil = (w, d, x, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), B(0xe9dfc8)); m.rotation.x = Math.PI / 2; m.position.set(x, RM.h, z); m.userData.noShadow = true; scene.add(m); return m; };
    ceil(RM.hx * 2, RM.hz * 2, 0, 0); ceil(GX * 2, GL, 0, RM.hz + GL / 2); ceil(GX * 2, GZ2 - GZ1, 0, (GZ1 + GZ2) / 2); ceil(30, 30, (-GX + W1X) / 2, WZ); ceil(30, 30, (W1X + W2X) / 2, WZ);
    [(-GX + W1X) / 2, (W1X + W2X) / 2].forEach(cx => [-7.5, 7.5].forEach(dz => beam(30 - 0.6, 0.9, cx, WZ + dz)));
    [GZ1 + 7, GZ1 + 15, GZ1 + 23].forEach(z => beam(GX * 2 - 0.6, 0.9, 0, z)); [-7, 7].forEach(x => beam(0.9, GZ2 - GZ1 - 0.6, x, (GZ1 + GZ2) / 2));
    [RM.hz + 7, RM.hz + 15, RM.hz + 23].forEach(z => beam(GX * 2 - 0.6, 0.9, 0, z)); [-7, 7].forEach(x => beam(0.9, GL - 0.6, x, RM.hz + GL / 2));
    const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,240,190,0.9)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
    const glowTex = new T.CanvasTexture(gc);
    [[-18, 0], [0, 0], [18, 0], [0, RM.hz + 10], [0, RM.hz + 22], [0, GZ1 + 10], [0, GZ1 + 22], [(-GX + W1X) / 2, WZ], [(W1X + W2X) / 2, WZ]].concat([0, 1, 2, 3, 4, 5].map(k => [0, GGS - 16 - 32 * k, [0xffd9a0, 0xffc27a, 0xcfdcff, 0xfff0b0, 0xeaf6ff, 0xffd8a8][k]]), [[-12, -RM.hz - ROT / 2 + 9], [12, -RM.hz - ROT / 2 + 9]]).forEach(c => {
      const g = new T.Group(); g.position.set(c[0], 0, c[1]); scene.add(g); g.userData.noShadow = true;
      put(g, new T.Mesh(cyl(0.05, 0.05, 6.6, 5), gold), 0, RM.h - 1.6 - 3.3, 0);
      const ring = new T.Group(); ring.position.y = RM.h - 8.4; g.add(ring);
      put(ring, new T.Mesh(new T.TorusGeometry(2.3, 0.14, 8, 30), gold), 0, 0, 0).rotation.x = Math.PI / 2;
      put(ring, new T.Mesh(new T.TorusGeometry(1.2, 0.1, 8, 24), gold), 0, 0.5, 0).rotation.x = Math.PI / 2;
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; put(ring, new T.Mesh(new T.SphereGeometry(0.24, 8, 6), B(0xfff2b0)), Math.cos(a) * 2.3, 0.3, Math.sin(a) * 2.3); }
      const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); glow.scale.set(6.5, 6.5, 1); glow.material.opacity = 0.55; glow.position.y = 0.2; ring.add(glow); if (c[2]) glow.material.color.setHex(c[2]);
      chandeliers.push({ g: g, ring: ring });
    });
  })();

  const hemi = new T.HemisphereLight(0xeaf3ff, 0x9aa57a, 0.55); scene.add(hemi);
  const key = new T.DirectionalLight(0xffefd0, 0.72); scene.add(key); scene.add(key.target);
  if (HI) {
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 130 });
    key.shadow.bias = -0.0007; key.shadow.normalBias = 0.05; key.shadow.radius = 4;
  }
  function sunFollow(x, z) {                                     /* the shadow box travels with the player, snapped to whole units so it does not shimmer */
    const sx = Math.round(x), sz = Math.round(z);
    key.target.position.set(sx, 0, sz); key.position.set(sx + SUN.x * 50, SUN.y * 50, sz + SUN.z * 50); key.target.updateMatrixWorld();
  }


