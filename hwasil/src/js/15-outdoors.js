  /* ---------- outdoors: a field east of the studio with scenic drawing spots ---------- */
  anim.push((dt, t) => chandeliers.forEach((c, i) => { c.ring.rotation.y = t * 0.08 * (i % 2 ? 1 : -1); }));
  const PLACES = [
    { name: '중앙 홀', note: '여기서 시작해요. 북쪽 미술관, 동쪽 화실과 조각 전시관, 남쪽 친구들 전시', x: 0, z: 14, h: Math.PI },
    { name: '신진 작가관', note: '친구들이 그린 그림이 걸린 곳', x: 0, z: 31, h: 0 },
    { name: '야외 전시 정원', note: '하늘 아래 액자가 둘러선 정원', x: GARD.x, z: GARD.z + 20, h: Math.PI, pitch: 0.3 },
    { name: '바닷가', note: '모래사장과 수평선, 등대', x: 134, z: 0, h: Math.PI / 2, pitch: 0.22 },
    { name: '호숫가', note: '잔잔한 물, 수련, 작은 배', x: LAKE.x - 21, z: LAKE.z, h: Math.PI / 2, pitch: 0.22 },
    { name: '풍차 들판', note: '꽃밭 너머로 돌아가는 풍차', x: MILL.x, z: MILL.z - 14.5, h: 0, pitch: 0.25 },
    { name: '별관 전시관', note: '전시관 끝 큰 문 너머 두 번째 전시장', x: 0, z: GZ1 + 4, h: 0 },
    { name: '산 전망대', note: '눈 덮인 봉우리를 바라보며', x: 85, z: -41, h: Math.PI, pitch: 0.22 },
    { name: '서쪽 전시관 1', note: '전시관 서쪽 큰 문 너머 넓은 방', x: -GX - 5, z: WZ, h: -Math.PI / 2 },
    { name: '서쪽 전시관 2', note: '서쪽 전시관 1의 끝, 초록빛 방', x: W1X - 5, z: WZ, h: -Math.PI / 2 },
    { name: '꽃길 정원', note: '양쪽에 액자가 걸린 둥근 꽃길', x: GARD2.x, z: GARD2.z + 20, h: Math.PI, pitch: 0.3 },
    { name: '대회랑', note: '명화를 만나는 아주 긴 복도', x: 0, z: GGS - 14, h: Math.PI, pitch: 0.2 },
    { name: '둥근 홀 (앞)', note: '복도 중간의 쉼터. 둥글게 앉아 쉬어요', x: 0, z: gapZ(0) + 8, h: Math.PI, pitch: 0.2 },
    { name: '둥근 홀 (뒤)', note: '복도 뒤쪽 두 번째 쉼터', x: 0, z: gapZ(1) + 8, h: Math.PI, pitch: 0.2 },
    { name: '중앙 로툰다', note: '분수와 기둥이 있는 둥근 홀', x: 0, z: -RM.hz - 6, h: Math.PI, pitch: 0.3 },
    { name: '화실', note: '이젤이 놓인 나무 오두막. 앉아서 그려요', x: 50, z: 3.5, h: 0, pitch: 0.4 },
    { name: '조각 전시관', note: '피에타·다비드·생각하는 사람… 조각 명작 15점 코스', x: SCULPT.x, z: 0.5, h: 0, pitch: 0.35 },
    { name: '남쪽 꽃들판', note: '끝없이 펼쳐진 들꽃 초원과 숲', x: 92, z: 62, h: 0, pitch: 0.2 },
    { name: '숲속 쉼터', note: '커다란 나무 아래 돌 마당', x: 92, z: 98, h: 0, pitch: 0.25 },
    { name: '알프스 마을', note: '소들이 풀을 뜯는 산골 마을. 교회와 통나무집', x: NORTH.x, z: -76, h: Math.PI, pitch: 0.2 },
    { name: '눈밭', note: '눈 덮인 봉우리 바로 아래, 눈이 내리는 하얀 들판', x: NORTH.x, z: -124, h: Math.PI, pitch: 0.12 },
    { name: '등대 섬', note: '바다 한가운데 작은 섬. 보트를 타거나 헤엄쳐서 올라가요', x: ISLE.x - 3, z: ISLE.z + 5, h: Math.PI * 0.75, pitch: 0.14 },
    { name: '동굴 갤러리', note: '수정이 빛나는 바닷가 동굴. 안쪽 문으로 깊은 동굴 전시가 이어져요', x: CAVE.x, z: CAVE.z + 6, h: Math.PI, pitch: 0.16 },
    { name: '수정 호수', note: '깊은 동굴 끝, 수정이 빛나는 지하 호수', x: TUN_EX, z: TUN.z1 - 4, h: Math.PI, pitch: 0.14 },
    { name: '고흐의 노란 집', note: '「아를의 침실」 속으로 들어가는 명화의 집. 고흐 그림 10점', x: GOGH.x1 + 9, z: (GOGH.z0 + GOGH.z1) / 2, h: -Math.PI / 2, pitch: 0.2 },
    { name: '모네의 정원', note: '수련 연못과 초록 다리를 직접 건너는 정원. 모네 그림 10점', x: MONET.cx + MONET.rx + 2.6, z: MONET.cz - MONET.rz - 3, h: 0.25, pitch: 0.28 },
    { name: '르누아르의 무도회', note: '등불 아래 춤추는 야외 무도회장. 르누아르 그림 10점', x: REN.x1 + 7, z: (REN.z0 + REN.z1) / 2, h: -Math.PI / 2, pitch: 0.2 },
    { name: '드가의 발레 무대', note: '무용수들이 연습하는 야외 발레 무대. 드가 그림 10점', x: DEGA.x0 - 7, z: (DEGA.z0 + DEGA.z1) / 2, h: Math.PI / 2, pitch: 0.2 },
    { name: '쇠라의 점묘 공원', note: '점으로 그린 강가 공원. 쇠라 그림 10점', x: SEUR.x0 + 15, z: SEUR.z0 + 28.8, h: -Math.PI / 2, pitch: 0.14 }   /* just inside, in front of the great picture: outside the arch the garden's fountain and frames stand in the way */,
    { name: '호쿠사이 파도관', note: '바다에 선 큰 파도를 바라보는 붉은 정자. 호쿠사이 판화 10점', x: HOKU.x1 + 3, z: (HOKU.z0 + HOKU.z1) / 2 + 12, h: Math.PI / 2 + 0.5, pitch: 0.12 },
    { name: '도토리 궁', note: '야시장 남쪽의 궁궐. 본전에 우리 옛 그림 10점, 행각에서 그리고 바로 걸어요', x: PALC.cx, z: PALC.z0 + 9, h: 0, pitch: 0.16 },
    { name: '등불 야시장', note: '언제 가도 밤이 내리는 등불 골목. 기와 노점 사이로 도토리 정령들이 장을 봐요', x: MKT.cx, z: MKT.z0 - 4, h: 0, pitch: 0.16 }
  ];
  (function () {
    const at = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
    const flat = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return at(m, x, y, z); };
    /* animated water: depth colour, drifting ripples, sparkles, foam lines at the shore (one shader for the sea and the lake) */
    function waterMat(o) {
      const wmt = new T.ShaderMaterial({
        fog: false,
        uniforms: { uTime: swayT, cA: { value: new T.Color(o.shallow) }, cB: { value: new T.Color(o.deep) }, cFog: { value: new T.Color(FOG_COL) }, uMode: { value: o.mode }, uShore: { value: o.shore || 0 }, uCenter: { value: new T.Vector2(o.cx || 0, o.cz || 0) }, uRadius: { value: o.radius || 1 }, uDepth: { value: o.depth }, uAmp: { value: o.amp }, uMe: WU.me, uNight: WU.night },
        vertexShader: 'uniform float uTime; uniform float uAmp; uniform float uMode; uniform float uShore; uniform float uRadius; uniform vec2 uCenter; varying vec3 vW; varying float vD;\n' +
          'void main() { vec4 wp = modelMatrix * vec4(position, 1.0); float d = uMode > 0.5 ? uRadius - length(wp.xz - uCenter) : wp.x - uShore;\n' +
          'float fade = uMode > 0.5 ? 1.0 : 1.0 - smoothstep(20.0, 100.0, max(d, 0.0));\n' +
          'wp.y += (sin(wp.x * 0.22 + uTime * 1.1) + sin(wp.z * 0.31 - uTime * 0.9) * 0.7) * uAmp * fade * smoothstep(0.0, 3.0, d);\n' +
          'vW = wp.xyz; vD = length(wp.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * wp; }',
        fragmentShader: 'uniform vec3 cA; uniform vec3 cB; uniform vec3 cFog; uniform float uTime; uniform float uMode; uniform float uShore; uniform float uRadius; uniform float uDepth; uniform vec2 uCenter; uniform vec2 uMe; uniform float uNight; varying vec3 vW; varying float vD;\n' +
          'float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
          'float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }\n' +
          'void main() { float r = length(vW.xz - uCenter); if (uMode > 0.5 && r > uRadius) discard;\n' +
          'float d = uMode > 0.5 ? uRadius - r : vW.x - uShore; vec3 col = mix(cA, cB, smoothstep(0.0, uDepth, d));\n' +
          'vec2 q = vW.xz; float e = 0.35; vec2 sc = q * 0.55 + vec2(uTime * 0.25, uTime * 0.12); vec2 sc2 = q * 1.7 - vec2(uTime * 0.4, -uTime * 0.3);\n' +
          'vec2 gr = vec2(n(sc + vec2(e, 0.0)) - n(sc - vec2(e, 0.0)), n(sc + vec2(0.0, e)) - n(sc - vec2(0.0, e))) * 1.4 + vec2(n(sc2 + vec2(e, 0.0)) - n(sc2 - vec2(e, 0.0)), n(sc2 + vec2(0.0, e)) - n(sc2 - vec2(0.0, e))) * 0.7;\n' +
          'vec3 N = normalize(vec3(-gr.x, 1.0, -gr.y)); vec3 V = normalize(cameraPosition - vW);\n' +
          'col += (n(q * 0.4 + vec2(uTime * 0.22, uTime * 0.1)) - 0.5) * 0.10 + (n(q * 0.9 - vec2(uTime * 0.18, uTime * 0.3)) - 0.5) * 0.06;\n' +
          'col += (n(q * 0.08 + vec2(uTime * 0.05, 0.0)) - 0.5) * 0.16;\n' +
          'float fr = pow(1.0 - max(dot(V, N), 0.0), 3.0); vec3 skyC = mix(vec3(0.62, 0.8, 0.96), vec3(0.05, 0.09, 0.2), uNight); col = mix(col, skyC, fr * 0.5);\n' +
          'vec3 Sd = normalize(vec3(-0.45, 0.62, 0.5)); float sp = pow(max(dot(reflect(-V, N), Sd), 0.0), 60.0); col += vec3(1.0, 0.96, 0.85) * sp * 1.5 * (1.0 - uNight);\n' +
          'vec3 Md = normalize(vec3(0.5, 0.45, -0.7)); float mp = pow(max(dot(reflect(-V, N), Md), 0.0), 50.0); col += vec3(0.7, 0.85, 1.0) * mp * 1.3 * uNight;\n' +
          'col += smoothstep(0.88, 0.97, n(q * 3.0 + vec2(uTime * 0.7, -uTime * 0.5))) * 0.3 * (1.0 - uNight * 0.6);\n' +
          'float pl = smoothstep(0.78, 0.95, n(q * 1.3 + vec2(uTime * 0.2, uTime * 0.15))); float rm = length(q - uMe); float wake = (1.0 - smoothstep(0.0, 9.0, rm)) * (0.35 + 0.65 * n(q * 2.2 - uTime * 0.8));\n' +
          'col += vec3(0.1, 0.9, 0.95) * (pl * 0.4 + wake * 0.6) * uNight * (uMode > 0.5 ? 0.0 : 1.0);\n' +
          'float band = sin(d * 1.3 - uTime * 1.5) * 0.5 + 0.5; float foam = smoothstep(0.82, 1.0, band) * (1.0 - smoothstep(0.0, 7.0, d)) * (uMode > 0.5 ? 0.0 : 1.0); foam += 1.0 - smoothstep(0.0, 0.7, d);\n' +
          'float surge = sin(d * 0.9 - uTime * 0.9 + n(q * 0.3) * 4.0); foam += smoothstep(0.55, 0.95, surge) * (1.0 - smoothstep(1.5, 12.0, d)) * 0.5 * (uMode > 0.5 ? 0.0 : 1.0) * smoothstep(0.0, 1.2, d);\n' +
          'col = mix(col, mix(vec3(1.0), vec3(0.55, 0.65, 0.8), uNight), clamp(foam, 0.0, 1.0) * 0.8); gl_FragColor = vec4(mix(col, cFog, smoothstep(95.0, 330.0, vD)), 1.0); }'
      });
      const wa = new T.Color(o.shallow), wb = new T.Color(o.deep);
      atmHooks.push((A, fog) => { WU.night.value = A.night; wmt.uniforms.cFog.value.copy(fog); const k = 1 - A.night * 0.62 - A.cloud * 0.12; wmt.uniforms.cA.value.copy(wa).multiplyScalar(k); wmt.uniforms.cB.value.copy(wb).multiplyScalar(k); });
      return wmt;
    }
    const wood = L(0xb89a6a), woodD2 = L(0x7b5a36);

    /* paths */
    const pathM = L(0xcdb88a);
    function strip(x1, z1, x2, z2, w) {
      const len = Math.hypot(x2 - x1, z2 - z1), g = new T.Group();
      const m = new T.Mesh(new T.PlaneGeometry(w, len), pathM); m.rotation.x = -Math.PI / 2; g.add(m);
      g.position.set((x1 + x2) / 2, 0.03, (z1 + z2) / 2); g.rotation.y = Math.atan2(x2 - x1, z2 - z1); scene.add(g);
    }
    strip(RM.hx, 0, 138, 0, 3.4); strip(85, 0, 85, -46, 3); strip(LAKE.x, 0, LAKE.x, 21, 3); strip(MILL.x, 0, MILL.x, 25, 3);
    flat(new T.CircleGeometry(6.5, 32), pathM, 40, 0.031, 0);
    strip(92, 1.5, 92, 112, 3.4);
    flat(new T.CircleGeometry(9, 40), pathM, 92, 0.031, 112); flat(new T.RingGeometry(9, 9.5, 40), L(0xa89f90), 92, 0.035, 112);
    /* the great promenade in front of the sculpture pavilion: a broad paved plaza instead of a thin path */
    { const PZ = { x0: 58, x1: 140, z0: -8, z1: 1.5 };
      const pc = document.createElement('canvas'); pc.width = pc.height = 256; const pq = pc.getContext('2d');
      [[0, 0, '#ece2c8'], [128, 0, '#e0d3b2'], [0, 128, '#e0d3b2'], [128, 128, '#ece2c8']].forEach(a => { pq.fillStyle = a[2]; pq.fillRect(a[0], a[1], 128, 128); });
      pq.strokeStyle = 'rgba(130,108,70,0.28)'; pq.lineWidth = 3; pq.strokeRect(1.5, 1.5, 253, 253); pq.beginPath(); pq.moveTo(128, 0); pq.lineTo(128, 256); pq.moveTo(0, 128); pq.lineTo(256, 128); pq.stroke();
      const pt = new T.CanvasTexture(pc); pt.wrapS = pt.wrapT = T.RepeatWrapping; pt.repeat.set((PZ.x1 - PZ.x0) / 8, (PZ.z1 - PZ.z0) / 8); pt.anisotropy = 4;
      const plz = new T.Mesh(new T.PlaneGeometry(PZ.x1 - PZ.x0, PZ.z1 - PZ.z0), new T.MeshLambertMaterial({ map: pt })); plz.rotation.x = -Math.PI / 2; plz.position.set((PZ.x0 + PZ.x1) / 2, 0.04, (PZ.z0 + PZ.z1) / 2); plz.receiveShadow = true; plz.userData.noShadow = true; scene.add(plz);
      [PZ.z0 - 0.15, PZ.z1 + 0.15].forEach(zz => { const ed = new T.Mesh(new T.PlaneGeometry(PZ.x1 - PZ.x0, 0.3), new T.MeshLambertMaterial({ color: 0xc9b98f })); ed.rotation.x = -Math.PI / 2; ed.position.set((PZ.x0 + PZ.x1) / 2, 0.045, zz); ed.userData.noShadow = true; scene.add(ed); }); }

    /* sea, beach, foam */
    const sea = flat(new T.PlaneGeometry(700, 900, HI ? 140 : 70, HI ? 130 : 65), waterMat({ mode: 0, shore: SEA_X, depth: 80, shallow: 0x7fd8ee, deep: 0x2f7fc4, amp: 0.15 }), SEA_X + 350, -0.01, 0);
    sea.receiveShadow = false; sea.userData.noShadow = true;
    flat(new T.PlaneGeometry(16, 200), L(0xf1e3b4), 142, 0.01, 0);

    /* boardwalk + railing at the beach spot */
    at(new T.Mesh(bx(7.5, 0.25, 40), wood), 140, 0.13, 0);
    for (let z = -20; z <= 20.01; z += 4) at(new T.Mesh(cyl(0.18, 0.18, 1.8, 6), woodD2), 144.2, 0.9, z);
    at(new T.Mesh(bx(0.2, 0.2, 40), woodD2), 144.2, 1.7, 0);
    /* parasols on the sand */
    [[133, -14, 0xd9342b], [133, 15, 0x2c47c8]].forEach(q => {
      at(new T.Mesh(cyl(0.08, 0.08, 3.2, 6), woodD2), q[0], 1.6, q[1]);
      at(new T.Mesh(new T.ConeGeometry(2.4, 0.9, 10), L(q[2])), q[0], 3.4, q[1]);
    });
    /* lighthouse on a rock island, sailboat */
    at(new T.Mesh(cyl(8, 10, 1.6, 12), L(0x8a8f95)), 196, 0.2, -38);
    const lh = new T.Group(); lh.position.set(196, 1, -38); scene.add(lh);
    put(lh, new T.Mesh(cyl(1.3, 2.1, 12, 12), L(0xf7f4ee)), 0, 6, 0);
    put(lh, new T.Mesh(cyl(1.98, 2.04, 1.4, 12), L(0xd9342b)), 0, 3, 0);
    put(lh, new T.Mesh(cyl(1.64, 1.7, 1.4, 12), L(0xd9342b)), 0, 8, 0);
    put(lh, new T.Mesh(cyl(1.15, 1.15, 1.6, 10), B(0xfff0a0)), 0, 12.8, 0);
    put(lh, new T.Mesh(new T.ConeGeometry(1.7, 1.9, 10), L(0xd9342b)), 0, 14.5, 0);
    const boat = new T.Group(); scene.add(boat);
    put(boat, new T.Mesh(bx(5, 0.9, 2), wood), 0, 0.3, 0);
    put(boat, new T.Mesh(cyl(0.07, 0.07, 6, 6), woodD2), 0, 3.3, 0);
    const sail = put(boat, new T.Mesh(new T.ConeGeometry(2, 5, 3), B(0xffffff)), 0.2, 3.6, 0); sail.scale.set(1, 1, 0.05); sail.rotation.y = Math.PI / 2;
    infoSpot(196, 8, -38, 6, 16, 6, '🗼 바다 위 바위섬에 선 등대예요. 밤이 되면 꼭대기에 불이 켜져요');
    { const bh = infoSpot(0, 2.5, 0, 6, 6, 3, '⛵ 돛단배가 바다를 천천히 오가요. 손 흔들어 인사해 볼까요?'); scene.remove(bh); boat.add(bh); }
    BOATS.push({ name: '돛단배', g: boat, r: 7, off: -1.4, x: 178, z: 22, h: 0, sp: 0, auto: t => ({ x: 178, z: 22 + 16 * Math.sin(t * 0.12), h: Math.cos(t * 0.12) > 0 ? 0 : Math.PI }) });
    const row = new T.Group(); scene.add(row);
    put(row, new T.Mesh(bx(3.6, 0.6, 1.5), wood), 0, 0.25, 0); put(row, new T.Mesh(bx(0.5, 0.12, 1.5), woodD2), 0.3, 0.6, 0); put(row, new T.Mesh(bx(0.5, 0.12, 1.5), woodD2), -0.9, 0.6, 0);
    { const bw = put(row, new T.Mesh(new T.ConeGeometry(0.45, 0.9, 4), L(0xd9342b)), 2.1, 0.3, 0); bw.rotation.z = -Math.PI / 2; }
    BOATS.push({ name: '나룻배', g: row, r: 6, off: -0.3, x: 154, z: -10, h: Math.PI / 2, sp: 0, auto: t => ({ x: 154 + 0.2 * Math.sin(t * 0.5), z: -10, h: Math.PI / 2 + 0.05 * Math.sin(t * 0.4) }) });
    anim.push((dt, t) => BOATS.forEach((b, i) => {
      if (BT.on !== i) { const a = b.auto(t), k = 1 - Math.exp(-dt * 0.9); b.x += (a.x - b.x) * k; b.z += (a.z - b.z) * k; b.h += angDiff(b.h, a.h) * k; b.sp = 0; }
      b.g.position.set(b.x, 0.05 + 0.1 * Math.sin(t * 1.3 + i), b.z); b.g.rotation.set(0, b.h - Math.PI / 2, 0.05 * Math.sin(t * 1.1 + i));
    }));

    /* the Alps: three ranges of jagged, faceted peaks (meadow and dark pines low down, bare rock, then snow) and a village with a church, cows and fences in the green foothills */
    const nh = (i, j, sd) => { const v = Math.sin(i * 127.1 + j * 311.7 + sd * 17.3) * 43758.5453; return v - Math.floor(v); };
    const vnz = (x, z, sd) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz); return (nh(i, j, sd) * (1 - ux) + nh(i + 1, j, sd) * ux) * (1 - uz) + (nh(i, j + 1, sd) * (1 - ux) + nh(i + 1, j + 1, sd) * ux) * uz; };
    const ridge = (x, z, sd) => { let a = 0, fq = 1, k = 0.55; for (let o = 0; o < 4; o++) { const r = 1 - Math.abs(2 * vnz(x * fq, z * fq, sd + o) - 1); a += r * r * k; fq *= 2.1; k *= 0.5; } return a; };
    function alps(x0, x1, zFront, depth, hmax, sd, haze, green, hook) {
      const SX = 5, nx = Math.round((x1 - x0) / SX), nz = 20, HZ = new T.Color(0xa7bdd2), col = new T.Color(), pos = [], cols = [];
      const Y = (i, j) => {
        const x = x0 + i * SX, tz = j / nz, z = zFront - tz * depth, e = tz < 0.6 ? Math.pow(tz / 0.6, 1.4) : 1, ex = Math.min(1, i / (nx * 0.12), (nx - i) / (nx * 0.12)), mass = 0.45 + 0.55 * vnz(x * 0.011, 3.1, sd);
        const sm = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
        const carve = Math.min(z > -130 ? sm((Math.abs(x - NORTH.x) - 6) / 14) : 1, sm((Math.hypot(x - NORTH.x, z - NORTH.sz) - NORTH.sr - 4) / 14));   /* a valley and a flat snowfield you can walk into */
        const back = green && tz > 0.7 ? Math.max(0, (1 - tz) / 0.3) : 1;                                                                                 /* the foothills slope down again behind: you can stand behind them now */
        return Math.min(hmax * 1.12, hmax * e * ex * mass * (0.22 + 0.95 * ridge(x * 0.014, z * 0.014, sd))) * carve * back - 0.6;
      };
      if (hook) hook(Y, x0, SX, nx, nz, zFront, depth);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const q = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map(a => [x0 + a[0] * SX, Y(a[0], a[1]), zFront - a[1] / nz * depth]);
        if (q.some(p => Math.abs(p[0]) < GGR + 8 && p[2] < GGS + 6 && p[2] > GGZ - 12)) continue;   /* the long gallery runs straight through the range: leave the mountain out there so it does not poke up through the floor */
        [[q[0], q[1], q[2]], [q[1], q[3], q[2]]].forEach((tri, ti) => {
          const ax = tri[1][0] - tri[0][0], ay = tri[1][1] - tri[0][1], az = tri[1][2] - tri[0][2], bx_ = tri[2][0] - tri[0][0], by = tri[2][1] - tri[0][1], bz = tri[2][2] - tri[0][2];
          let nxv = ay * bz - az * by, nyv = az * bx_ - ax * bz, nzv = ax * by - ay * bx_; const ln = Math.hypot(nxv, nyv, nzv) || 1; const ny = nyv / ln;
          const hy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, h = (hy + 0.6) / hmax, jit = nh(i * 2 + ti, j, sd + 9);
          const snowL = 0.5 + (jit - 0.5) * 0.14 - (green ? 9 : 0);
          if (h > snowL && ny > 0.4) col.setHex(jit > 0.5 ? 0xffffff : 0xf1f6ff);
          else if (h > 0.36 || ny < 0.5) { col.setHex(ny < 0.5 ? (jit > 0.66 ? 0x6a6560 : jit > 0.33 ? 0x7d7873 : 0x8a7f74) : (jit > 0.5 ? 0x8e8a84 : 0x9b968e)); col.multiplyScalar(0.88 + 0.16 * Math.sin(hy * 2.6 + jit * 5)); }
          else if (h > 0.15) col.setHex(jit > 0.8 ? 0xa9a45a : jit > 0.55 ? 0x6cab57 : jit > 0.3 ? 0x376f42 : 0x4a8a4a);
          else col.setHex(jit > 0.94 ? 0xe9d36a : jit > 0.9 ? 0xe39ab8 : jit > 0.5 ? 0x86b862 : 0x79ad5a);
          col.multiplyScalar(0.94 + jit * 0.1).lerp(HZ, haze);
          tri.forEach(p => { pos.push(p[0], p[1], p[2]); cols.push(col.r, col.g, col.b); });
        });
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, L(0xffffff, { vertexColors: true })); m.userData.noShadow = true; scene.add(m); return m;
    }
    alps(-40, 232, -90, 36, 20, 1, 0.04, true, (Y, x0, SX, nx, nz, zF, dep) => {      /* the same surface as the mesh, so you can walk up the foothills */
      footH = (x, z) => {
        const u = (x - x0) / SX, v = (zF - z) / dep * nz, i = Math.floor(u), j = Math.floor(v);
        if (i < 0 || j < 0 || i >= nx || j >= nz) return 0;
        const fx = u - i, fz = v - j, h0 = Y(i, j), h1 = Y(i + 1, j), h2 = Y(i, j + 1), h3 = Y(i + 1, j + 1);
        return fx + fz <= 1 ? h0 + fx * (h1 - h0) + fz * (h2 - h0) : h3 + (1 - fx) * (h2 - h3) + (1 - fz) * (h1 - h3);
      };
    });
    alps(-70, 262, -136, 62, 62, 2, 0.2, false);
    alps(-130, 300, -216, 72, 108, 3, 0.4, false);
    {
      /* the village on the plain at the foot of the foothills: seen from the mountain viewpoint, beyond the fence */
      const V = new T.Group(); scene.add(V);
      const plaster = L(0xf1e6d0), timber = L(0x8a5a34), timberL = L(0xb07a46), roofR = tiled(L(0x8f3b2b)), roofB = tiled(L(0x5e3a26), 1.8, 0.9), glass = L(0x7fa9cc), door = L(0x5a3a22), geran = L(0xc8402f), leaf = L(0x4f8a46), timberD = L(0x5a3a22), shutter = L(0x3f6a4a), stoneV = L(0x9a948a), brassV = L(0xc9a44a), ironD = L(0x2a2620), potV = L(0xa8623e), lampV = new T.MeshBasicMaterial({ color: 0xffe2a8 }), doorLamps = [];
      atmHooks.push(A => { glass.emissive.setRGB(1.0, 0.72, 0.36).multiplyScalar(0.85 * A.night); lampV.color.setRGB(0.55 + 0.45 * A.night, 0.5 + 0.39 * A.night, 0.42 + 0.24 * A.night); });   /* windows and door lamps come on at night */
      function chalet(x, z, ry, w, d, h, roofMat) {
        const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; V.add(g);
        put(g, new T.Mesh(bx(w, 1.5, d), plaster), 0, 0.75, 0);
        put(g, new T.Mesh(bx(w - 0.1, h - 1.5, d - 0.1), timber), 0, 1.5 + (h - 1.5) / 2, 0);
        const rh = d * 0.3, sh = new T.Shape(); sh.moveTo(-d / 2 - 0.8, 0); sh.lineTo(d / 2 + 0.8, 0); sh.lineTo(0, rh); sh.lineTo(-d / 2 - 0.8, 0);
        const rg = new T.ExtrudeGeometry(sh, { depth: w + 1.6, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-(w + 1.6) / 2, 0, 0);
        put(g, new T.Mesh(rg, roofMat), 0, h, 0);
        put(g, new T.Mesh(bx(d * 0.7, h * 0.34, 0.08), timberL), 0, h + rh * 0.28, 0);
        put(g, new T.Mesh(bx(0.8, 2.0, 0.12), door), -w * 0.28, 1.0, d / 2 + 0.04);
        for (let k = 0; k < 3; k++) { const wx = -w * 0.06 + k * w * 0.26; put(g, new T.Mesh(bx(0.9, 1.05, 0.1), glass), wx, 3.4, d / 2 + 0.04); put(g, new T.Mesh(bx(1.2, 0.28, 0.4), geran), wx, 2.75, d / 2 + 0.2); put(g, new T.Mesh(bx(1.1, 0.14, 0.34), leaf), wx, 3.0, d / 2 + 0.2); }
        put(g, new T.Mesh(bx(w * 0.9, 0.14, 1.1), timberL), 0, 2.3, d / 2 + 0.6);
        put(g, new T.Mesh(bx(0.7, 1.6, 0.7), L(0xb9ada0)), w * 0.25, h + rh * 0.6, -d * 0.15); g.userData.chim = new T.Vector3(w * 0.25, h + rh * 0.6 + 1.0, -d * 0.15);
        /* the carpentry that makes it a house: corner posts and a belt beam, framed windows with crossbars and green shutters, a balcony rail on turned balusters, a framed door with a step and a lamp, pots and a bench */
        const zf = d / 2 + 0.05, nC = V.userData.nC = (V.userData.nC || 0) + 1;
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => put(g, new T.Mesh(bx(0.3, h, 0.3), timberD), q[0] * (w / 2 - 0.05), h / 2, q[1] * (d / 2 - 0.05)));
        put(g, new T.Mesh(bx(w + 0.24, 0.22, d + 0.24), timberD), 0, 1.55, 0); put(g, new T.Mesh(bx(w + 0.2, 0.2, d + 0.2), timberD), 0, h - 0.1, 0);
        for (let k = 0; k < 3; k++) { const wx = -w * 0.06 + k * w * 0.26; put(g, new T.Mesh(bx(1.1, 0.1, 0.16), timberL), wx, 3.97, zf); put(g, new T.Mesh(bx(1.1, 0.1, 0.16), timberL), wx, 2.9, zf + 0.02); put(g, new T.Mesh(bx(0.07, 1.05, 0.14), timberL), wx, 3.4, zf + 0.03); put(g, new T.Mesh(bx(0.9, 0.07, 0.14), timberL), wx, 3.4, zf + 0.03); [-0.66, 0.66].forEach(sx => put(g, new T.Mesh(bx(0.38, 1.1, 0.07), shutter), wx + sx, 3.4, zf + 0.02)); }
        [w * 0.12, w * 0.34].forEach(wx => { put(g, new T.Mesh(bx(0.95, 0.95, 0.1), glass), wx, 0.95 + 0.2, zf); put(g, new T.Mesh(bx(1.15, 0.1, 0.16), timberD), wx, 1.68, zf + 0.02); put(g, new T.Mesh(bx(1.15, 0.12, 0.22), timberD), wx, 0.62, zf + 0.04); put(g, new T.Mesh(bx(0.07, 0.95, 0.14), timberD), wx, 1.15, zf + 0.03); put(g, new T.Mesh(bx(0.95, 0.07, 0.14), timberD), wx, 1.15, zf + 0.03); });
        { const rz = d / 2 + 1.1; put(g, new T.Mesh(bx(w * 0.9, 0.1, 0.12), timberD), 0, 3.2, rz); for (let k = 0, n = Math.round(w * 0.9 / 0.55); k <= n; k++) put(g, new T.Mesh(bx(0.09, 0.82, 0.09), timberL), -w * 0.45 + k * (w * 0.9 / n), 2.78, rz); [-1, 1].forEach(sx => put(g, new T.Mesh(bx(0.16, 2.3, 0.16), timberD), sx * w * 0.44, 1.15, rz - 0.05)); }
        { const dx = -w * 0.28; put(g, new T.Mesh(bx(1.1, 0.14, 0.2), timberD), dx, 2.08, zf); [-0.5, 0.5].forEach(sx => put(g, new T.Mesh(bx(0.12, 2.1, 0.18), timberD), dx + sx, 1.05, zf)); put(g, new T.Mesh(bx(1.5, 0.16, 0.8), stoneV), dx, 0.08, zf + 0.4); put(g, new T.Mesh(new T.SphereGeometry(0.05, 6, 5), brassV), dx + 0.28, 1.0, zf + 0.08);
          put(g, new T.Mesh(bx(0.06, 0.06, 0.4), ironD), dx + 0.85, 2.25, zf + 0.2); const lm = put(g, new T.Mesh(bx(0.26, 0.36, 0.26), lampV), dx + 0.85, 2.0, zf + 0.36); lm.userData.noShadow = true; put(g, new T.Mesh(bx(0.34, 0.06, 0.34), ironD), dx + 0.85, 2.2, zf + 0.36); g.updateMatrixWorld(true); const lw = g.localToWorld(new T.Vector3(dx + 0.85, 2.0, zf + 0.36)); doorLamps.push(lw.x, lw.y, lw.z); }
        [[w * 0.46, 0.5], [-w * 0.46, 0.42]].forEach((q, i) => { put(g, new T.Mesh(cyl(q[1] * 0.62, q[1] * 0.46, q[1] * 0.8, 8), potV), q[0], q[1] * 0.4, zf + 0.5); const b = put(g, new T.Mesh(new T.IcosahedronGeometry(q[1] * 0.75, 1), (nC + i) % 2 ? geran : leaf), q[0], q[1] * 1.15, zf + 0.5); b.scale.y = 0.8; });
        if (nC % 2) { put(g, new T.Mesh(bx(1.9, 0.1, 0.5), timberL), w * 0.23, 0.5, zf + 0.42); [-0.8, 0.8].forEach(sx => put(g, new T.Mesh(bx(0.1, 0.5, 0.44), timberD), w * 0.23 + sx, 0.25, zf + 0.42)); }
        else { for (let r = 0; r < 3; r++) for (let k = 0; k < 5 - r; k++) { const lg = put(g, new T.Mesh(cyl(0.16, 0.16, 0.9, 7), k % 2 ? timberL : timber), -w / 2 - 0.55, 0.17 + r * 0.29, -d * 0.2 + (k + r * 0.5) * 0.34); lg.rotation.z = Math.PI / 2; } }   /* a stack of firewood against the side wall */
        return g;
      }
      chalet(64, -76, 0.25, 9, 7, 4.6, roofB); chalet(72, -88, -0.2, 8, 6.4, 4.4, roofR); chalet(101.5, -78, -0.3, 9.4, 7.2, 4.8, roofB); chalet(106, -90, 0.15, 8.2, 6.6, 4.4, roofR); chalet(112, -76, -0.1, 7.6, 6.2, 4.2, roofR); chalet(58, -90, 0.4, 7.4, 6, 4.2, roofB); chalet(121, -86, -0.35, 8, 6.4, 4.4, roofB);
      { const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(doorLamps, 3)); const dh = new T.Points(hg, new T.PointsMaterial({ map: dotTexEarly, color: 0xffb060, size: 3.4, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); dh.frustumCulled = false; dh.userData.noLos = dh.userData.noShadow = true; scene.add(dh); atmHooks.push(A => { dh.material.opacity = 0.8 * A.night; dh.visible = A.night > 0.03; }); }   /* a glow round every door lamp */
      /* the church: white nave, red roof, a tall tower with a clock and a slate spire */
      { const cx = 85, cz = -82, g = new T.Group(); g.position.set(cx, 0, cz); V.add(g);
        put(g, new T.Mesh(bx(8, 6.4, 14), L(0xf6f0e4)), 0, 3.2, 0);
        const sh = new T.Shape(); sh.moveTo(-4.6, 0); sh.lineTo(4.6, 0); sh.lineTo(0, 3.6); sh.lineTo(-4.6, 0);
        const rg = new T.ExtrudeGeometry(sh, { depth: 14.6, bevelEnabled: false }); rg.translate(0, 0, -7.3); put(g, new T.Mesh(rg, tiled(L(0xa6402c))), 0, 6.4, 0);
        put(g, new T.Mesh(bx(4.2, 14, 4.2), L(0xf6f0e4)), 0, 7, 8.4);
        put(g, new T.Mesh(new T.ConeGeometry(3.2, 9.5, 8), L(0x4a5f7a)), 0, 18.7, 8.4);
        put(g, new T.Mesh(bx(0.18, 1.8, 0.18), L(0xd9b35a)), 0, 24.4, 8.4); put(g, new T.Mesh(bx(1.0, 0.18, 0.18), L(0xd9b35a)), 0, 24.8, 8.4);
        const face = put(g, new T.Mesh(new T.CircleGeometry(1.2, 20), L(0xffffff)), 0, 12.4, 10.52); put(g, new T.Mesh(new T.RingGeometry(1.1, 1.3, 20), L(0x2a2118)), 0, 12.4, 10.53);
        put(g, new T.Mesh(bx(0.1, 0.8, 0.05), L(0x2a2118)), 0, 12.6, 10.55); put(g, new T.Mesh(bx(0.6, 0.1, 0.05), L(0x2a2118)), 0.25, 12.4, 10.55);
        put(g, new T.Mesh(bx(1.6, 3.2, 0.1), glass), 0, 8.2, 10.52); [-2.7, 2.7].forEach(dx => [-3, 3].forEach(dz => put(g, new T.Mesh(bx(0.1, 2.4, 1.0), glass), dx * 1.5, 3.6, dz + 0.0)));
      }
      /* fences round a meadow and the cows grazing in it */
      const fenceL = (x0, z0, x1, z1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 3)); for (let i = 0; i <= n; i++) put(V, new T.Mesh(bx(0.22, 1.3, 0.22), timber), x0 + (x1 - x0) * i / n, 0.65, z0 + (z1 - z0) * i / n); const r = put(V, new T.Mesh(bx(Math.hypot(x1 - x0, z1 - z0), 0.16, 0.14), timberL), (x0 + x1) / 2, 1.0, (z0 + z1) / 2); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); const m = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.0)); for (let i = 0; i <= m; i++) colliders.push({ low: 1, x: x0 + (x1 - x0) * i / m, z: z0 + (z1 - z0) * i / m, r: 0.5 }); };   /* the fences are solid now that the meadows outside them are open: the gate is the way in */
      fenceL(66, -68, 89.4, -68); fenceL(94.6, -68, 108, -68); fenceL(66, -68, 62, -100); fenceL(108, -68, 124, -98);                 /* a gate in the front fence: the village is open now */
      [89.4, 94.6].forEach(x => put(V, new T.Mesh(bx(0.4, 3.4, 0.4), timber), x, 1.7, -68)); put(V, new T.Mesh(bx(6.2, 0.36, 0.4), timber), 92, 3.4, -68);
      { const pl = makeNamePlate('알프스 마을'); pl.sprite.scale.set(5.2, 1.3, 1); pl.sprite.position.set(92, 4.4, -68); V.add(pl.sprite); }
      [[64, -76, 4.4], [72, -88, 4], [101.5, -78, 4.6], [106, -90, 4.1], [112, -76, 3.8], [121, -86, 4], [85, -86, 4.3], [85, -79.5, 4.3], [85, -73.6, 2.7]].forEach(q => colliders.push({ x: q[0], z: q[1], r: q[2] }));
      /* ---- village life: windows that light up at night, smoke from every chimney, street lamps, a well, two market stalls, bunting over the lane, log piles and haystacks ---- */
      {
        const sc = document.createElement('canvas'); sc.width = sc.height = 64; const s2 = sc.getContext('2d'), sg = s2.createRadialGradient(32, 32, 0, 32, 32, 32); sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(0.4, 'rgba(255,255,255,0.5)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); s2.fillStyle = sg; s2.fillRect(0, 0, 64, 64);
        const soft = new T.CanvasTexture(sc), stoneV = L(0xb9ada0), ironV = L(0x3b3f47), paneV = new T.MeshBasicMaterial({ color: 0xfff1c4 }), hay = L(0xe6c36a);
        V.updateMatrixWorld(true);
        const CH = V.children.filter(g => g.userData.chim).map(g => g.localToWorld(g.userData.chim.clone())), NP = 7, sp = new Float32Array(CH.length * NP * 3), sgeo = new T.BufferGeometry(); sgeo.setAttribute('position', new T.BufferAttribute(sp, 3));
        const smoke = new T.Points(sgeo, new T.PointsMaterial({ map: soft, color: 0xe8e6e2, size: 2.3, transparent: true, opacity: 0.4, depthWrite: false })); smoke.frustumCulled = false; smoke.userData.noLos = true; scene.add(smoke);
        anim.push((dt, t) => { if (pos.z > 10 || pos.z < -260) return; CH.forEach((c, i) => { for (let k = 0; k < NP; k++) { const u = (t * 0.11 + k / NP + i * 0.37) % 1, o = (i * NP + k) * 3; sp[o] = c.x + u * u * 2.6 + Math.sin(t * 0.7 + k * 2 + i) * 0.35 * u; sp[o + 1] = c.y + u * 6.5; sp[o + 2] = c.z + Math.cos(t * 0.5 + k) * 0.3 * u; } }); sgeo.attributes.position.needsUpdate = true; });
        const LP = [[94.4, -72], [94.4, -86], [89.6, -93], [94.4, -100], [89.6, -70.6], [80.2, -74.6]], hp = new Float32Array(LP.length * 3);
        LP.forEach((q, i) => { put(V, new T.Mesh(cyl(0.1, 0.15, 3.4, 6), ironV), q[0], 1.7, q[1]); put(V, new T.Mesh(bx(0.5, 0.6, 0.5), paneV), q[0], 3.7, q[1]).userData.noShadow = true; put(V, new T.Mesh(new T.ConeGeometry(0.52, 0.4, 4), ironV), q[0], 4.2, q[1]).rotation.y = Math.PI / 4; hp.set([q[0], 3.7, q[1]], i * 3); colliders.push({ x: q[0], z: q[1], r: 0.3 }); });
        const hgeo = new T.BufferGeometry(); hgeo.setAttribute('position', new T.BufferAttribute(hp, 3));
        const halo = new T.Points(hgeo, new T.PointsMaterial({ map: soft, color: 0xffc878, size: 7, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })); halo.frustumCulled = false; halo.userData.noLos = true; scene.add(halo);
        atmHooks.push(A => { glass.emissive.setRGB(1.0 * A.night, 0.72 * A.night, 0.32 * A.night); halo.material.opacity = 0.8 * A.night; halo.visible = A.night > 0.03; paneV.color.setHex(0xfff1c4).multiplyScalar(0.6 + 0.4 * A.night); });
        /* the well */
        { const x = 97.6, z = -71.3; put(V, new T.Mesh(cyl(1.1, 1.2, 1.0, 12), stoneV), x, 0.5, z); put(V, new T.Mesh(cyl(0.85, 0.85, 0.05, 12), L(0x3f6f9a)), x, 0.86, z);
          [-1, 1].forEach(k => put(V, new T.Mesh(bx(0.16, 2.6, 0.16), timber), x + k * 1.0, 1.3, z)); put(V, new T.Mesh(cyl(0.09, 0.09, 2.2, 6), timber), x, 2.1, z).rotation.z = Math.PI / 2;
          const rf = put(V, new T.Mesh(new T.ConeGeometry(1.75, 0.9, 4), roofR), x, 3.05, z); rf.rotation.y = Math.PI / 4; put(V, new T.Mesh(cyl(0.2, 0.16, 0.3, 8), timberL), x + 0.2, 1.25, z); put(V, new T.Mesh(cyl(0.015, 0.015, 0.8, 4), ironV), x + 0.2, 1.7, z); colliders.push({ x: x, z: z, r: 1.35 }); }
        /* market stalls with striped awnings */
        const awn = (c1) => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8; const q = cv.getContext('2d'); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#fbf6ea' : c1; q.fillRect(i * 8, 0, 8, 8); } return new T.MeshLambertMaterial({ map: new T.CanvasTexture(cv), side: T.DoubleSide }); };
        [[78, -72.2, '#d9342b', 0], [78, -77.8, '#2f7fc4', 1]].forEach(q => {
          const g = new T.Group(); g.position.set(q[0], 0, q[1]); g.rotation.y = Math.PI / 2; V.add(g);
          put(g, new T.Mesh(bx(3.2, 1.0, 1.3), timberL), 0, 0.5, 0); put(g, new T.Mesh(bx(3.4, 0.1, 1.5), timber), 0, 1.05, 0);
          [[-1.6, -0.7, 2.9], [1.6, -0.7, 2.9], [-1.6, 0.7, 2.4], [1.6, 0.7, 2.4]].forEach(c => put(g, new T.Mesh(bx(0.12, c[2], 0.12), timber), c[0], c[2] / 2, c[1]));
          const a = put(g, new T.Mesh(bx(3.8, 0.06, 2.3), awn(q[2])), 0, 2.72, 0.15); a.rotation.x = 0.3;
          if (q[3]) { [-1.1, -0.4, 0.3, 1.0].forEach((x, i) => { put(g, new T.Mesh(cyl(0.2, 0.15, 0.3, 8), L(0xb5653c)), x, 1.25, 0.1); put(g, new T.Mesh(new T.IcosahedronGeometry(0.26, 0), L([0xff7fa8, 0xf6c22e, 0xffffff, 0xe23b3b][i])), x, 1.6, 0.1); }); }
          else { [-1.0, -0.2, 0.7].forEach((x, i) => put(g, new T.Mesh(cyl(0.36, 0.36, 0.22, 12), L(0xf0c040)), x, 1.21 + (i === 1 ? 0.22 : 0), 0.05)); put(g, new T.Mesh(cyl(0.36, 0.36, 0.22, 12), L(0xf0c040)), -0.2, 1.21, 0.05); put(g, new T.Mesh(cyl(0.16, 0.2, 0.5, 8), L(0xc9ccd2)), 1.25, 1.35, -0.2); }
          colliders.push({ x: q[0], z: q[1], r: 1.7 });
        });
        /* bunting over the lane */
        const FL = [], FC = [0xd9342b, 0xf3c431, 0x3f9b4f, 0x2c6fc8, 0xf6f2ea], wireM = new T.LineBasicMaterial({ color: 0x4a3a2a });
        [[89.2, 5.6, -77, 96.9, 5.2, -77], [89.2, 5.6, -84, 97.4, 5.0, -82.5], [87.4, 7.5, -71.4, 94.6, 3.5, -68], [89.4, 3.5, -68, 82.9, 7.5, -71.4]].forEach(q => {
          const pts = [], n = 14; for (let k = 0; k <= n; k++) { const u = k / n, x = q[0] + (q[3] - q[0]) * u, y = q[1] + (q[4] - q[1]) * u - 0.9 * 4 * u * (1 - u), z = q[2] + (q[5] - q[2]) * u; pts.push(new T.Vector3(x, y, z)); if (k > 0 && k < n) FL.push({ x: x, y: y, z: z, ry: Math.atan2(q[3] - q[0], q[5] - q[2]) + Math.PI / 2, c: FC[k % 5] }); }
          V.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), wireM));
        });
        const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.5, 0], 3)); tri.computeVertexNormals();
        const flags = new T.InstancedMesh(tri, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), FL.length), fo = new T.Object3D(), fcol = new T.Color();
        FL.forEach((f, i) => { fo.position.set(f.x, f.y, f.z); fo.rotation.set(0, f.ry, 0); fo.updateMatrix(); flags.setMatrixAt(i, fo.matrix); flags.setColorAt(i, fcol.setHex(f.c)); }); flags.frustumCulled = false; flags.userData.noLos = true; V.add(flags);
        atmHooks.push(A => { flags.material.color.setScalar(1 - 0.55 * A.night); });
        /* log piles and haystacks */
        [[68.6, -81.6, 0.3], [109.6, -82.4, -0.2]].forEach(q => { const g = new T.Group(); g.position.set(q[0], 0, q[1]); g.rotation.y = q[2]; V.add(g); [[-0.5, 0.24], [0, 0.24], [0.5, 0.24], [-0.25, 0.66], [0.25, 0.66], [0, 1.08]].forEach(c => { put(g, new T.Mesh(cyl(0.24, 0.24, 1.7, 7), timber), c[0], c[1], 0).rotation.x = Math.PI / 2; put(g, new T.Mesh(cyl(0.2, 0.2, 1.72, 7), L(0xd9b98a)), c[0], c[1], 0).rotation.x = Math.PI / 2; }); colliders.push({ low: 1, x: q[0], z: q[1], r: 1.0 }); });
        [[114, -82], [116.6, -80.4], [78.6, -90.6]].forEach(q => { put(V, new T.Mesh(new T.ConeGeometry(1.35, 2.3, 9), hay), q[0], 1.15, q[1]); put(V, new T.Mesh(cyl(0.06, 0.06, 0.9, 5), timber), q[0], 2.6, q[1]); colliders.push({ x: q[0], z: q[1], r: 1.25 }); });
        window.__vil = { chim: CH.length, lamps: LP.length, flags: FL.length };
      }
      const cowM = L(0xf6f2ea), patch = L(0x2b2b2b), cowHeads = [];
      [[74, -72], [81, -75], [92, -70], [99, -72], [106, -72], [86, -92], [96, -94], [70, -96], [114, -94], [78, -84]].forEach((q, i) => {
        const g = new T.Group(); g.position.set(q[0], 0, q[1]); g.rotation.y = (nh(i, 7, 5) - 0.5) * 6; V.add(g);
        put(g, new T.Mesh(bx(2.3, 1.2, 0.95), cowM), 0, 1.25, 0); put(g, new T.Mesh(bx(0.9, 0.6, 1.0), patch), 0.2 + nh(i, 3, 1) * 0.3, 1.45, 0); put(g, new T.Mesh(bx(0.5, 0.5, 0.97), patch), -0.7, 1.2, 0);
        const legs = [[-0.85, 0.3], [-0.85, -0.3], [0.85, 0.3], [0.85, -0.3]].map(l => put(g, new T.Mesh(bx(0.2, 0.75, 0.2).translate(0, -0.375, 0), cowM), l[0], 0.78, l[1]));
        const hd = new T.Group(); hd.position.set(1.2, 1.5, 0); g.add(hd); put(hd, new T.Mesh(bx(0.55, 0.55, 0.6), cowM), 0.25, 0, 0); put(hd, new T.Mesh(bx(0.25, 0.3, 0.45), L(0xe9b7b0)), 0.55, -0.1, 0); put(hd, new T.Mesh(bx(0.18, 0.18, 0.2), L(0xd9b35a)), 0.1, -0.45, 0);
        critters.push({ g: g, hd: hd, legs: legs, sp: 0.55, graze: 0.55, step: 2.4, wait: nh(i, 5, 2) * 8, ph: nh(i, 5, 2) * 6.28, ok: (x, z) => z < -70.5 && z > -91 && x > 67 + (-68 - z) * -0.125 && x < 106.5 + (-68 - z) * 0.533 && !colliders.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 1.6) });   /* the cows stroll about their meadow now */
      });
      /* dark pines on the foothills and along the village edges */
      const PN = 140, pines = new T.InstancedMesh(new T.ConeGeometry(2.2, 8, 7), L(0xffffff), PN), pd = new T.Object3D(), pc = new T.Color(); let pi = 0;
      for (let k = 0; k < PN; k++) {
        const x = -20 + nh(k, 1, 4) * 230, z = -96 - nh(k, 2, 4) * 26 - (k % 3 === 0 ? 0 : 0); if (z > -94 && x > 56 && x < 128) continue; if (Math.abs(x) < GGR + 8) continue; if (Math.abs(x - NORTH.x) < 9 || Math.hypot(x - NORTH.x, z - NORTH.sz) < NORTH.sr + 6) continue;   /* none inside the long gallery */
        const sc = 0.8 + nh(k, 3, 4) * 1.1; pd.position.set(x, 4 * sc, z); pd.scale.set(sc, sc * (1 + nh(k, 4, 4) * 0.4), sc); pd.updateMatrix(); pines.setMatrixAt(pi, pd.matrix);
        pc.setHex(0x2d5f3a).lerp(new T.Color(0x3f7a45), nh(k, 5, 4)); pines.setColorAt(pi, pc); pi++;
      }
      pines.count = pi; pines.instanceMatrix.needsUpdate = true; pines.instanceColor.needsUpdate = true; pines.frustumCulled = false; pines.userData.noShadow = true; pines.userData.noChunk = true; V.add(pines);
      V.traverse(o => { o.userData.noShadow = true; });
    }
    /* clouds */
    const NIGHT_CLOUD = new T.Color(0x56649a);
    const cloudM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, fog: false });
    atmHooks.push((A, fog) => { cloudM.color.copy(fog).lerp(WHITE, 0.55 * (1 - A.night)).multiplyScalar(1 - A.night * 0.55 - A.cloud * 0.12).lerp(NIGHT_CLOUD, A.night * 0.55); cloudM.opacity = 0.92 + A.cloud * 0.07; });
    for (let i = 0; i < 20; i++) {
      const g = new T.Group(), big = i % 4 === 0, np = big ? 8 : 5 + Math.floor(rnd() * 3), sc = big ? 1.7 : 0.8 + rnd() * 0.7;
      { const parts = []; for (let k = 0; k < np; k++) { const mid = 1 - Math.abs(k - np / 2) / (np / 2); const sg = new T.SphereGeometry(3.6 + rnd() * 3.4, 9, 7).toNonIndexed(); sg.applyMatrix4(new T.Matrix4().compose(new T.Vector3((k - np / 2) * 5.2, mid * 3.2 + rnd() * 1.5, (rnd() - 0.5) * 5), new T.Quaternion(), new T.Vector3(1.3, 0.62 + mid * 0.3, 1.05))); parts.push(sg.attributes.position.array); }
        const tot = parts.reduce((a, b) => a + b.length, 0), arr = new Float32Array(tot); let off = 0; parts.forEach(q => { arr.set(q, off); off += q.length; }); const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(arr, 3)); const cm = new T.Mesh(cg, cloudM); cm.frustumCulled = false; g.add(cm); }
      g.scale.setScalar(sc); g.userData.noShadow = true; g.traverse(o => { o.userData.noShadow = true; });
      g.position.set(-150 + rnd() * 460, 48 + rnd() * 26 + (big ? 14 : 0), -300 + rnd() * 520); scene.add(g); SKYO.push(g);
      anim.push(dt => { g.position.x += dt * (0.7 + (i % 7) * 0.12); if (g.position.x > 310) g.position.x = -170; });
    }
    /* a far mountain range all round the horizon (follows the camera like the sky; hazier and bluer the farther it is) */
    const RANGES = [];
    [[338, 58, 0xa9bcd6, 1.0, 71], [318, 40, 0x86a0c4, 0.7, 13]].forEach((L, li) => {
      const N = 160, pos = [], idx = [], col = []; let sd = L[4]; const rr = () => { sd = (sd * 16807 + 11) % 2147483647; return sd / 2147483647; };
      const hs = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; const east = Math.max(0, Math.cos(a)); const base = 0.35 + 0.65 * Math.abs(Math.sin(a * 3 + li) * 0.6 + Math.sin(a * 7.3 + li * 2) * 0.4); hs.push(L[1] * (0.25 + base * (0.5 + rr() * 0.7)) * (1 - 0.72 * east * east)); }
      hs[N] = hs[0];
      for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, x = Math.cos(a) * L[0], z = Math.sin(a) * L[0]; pos.push(x, -10, z, x, hs[i] - 10, z); col.push(1, 1, 1, 0.86, 0.92, 1); }
      for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: L[2], vertexColors: true, side: T.DoubleSide, fog: false, depthWrite: false })); m.renderOrder = -9; m.frustumCulled = false; m.userData.noShadow = true; scene.add(m); RANGES.push(m);
      const tint = new T.Color(L[2]), nt = new T.Color(0x0e1838);
      atmHooks.push((A, fog) => { m.material.color.copy(fog).lerp(tint, (0.55 + li * 0.3) * (1 - A.night * 0.85)).lerp(nt, A.night * (0.35 + li * 0.25)).lerp(fog, Math.min(1, A.fog * 0.92 + A.rain * 0.35 + A.snow * 0.3)); });
    });
    /* aurora curtains over the northern sky on clear nights */
    { const am = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { uT: { value: 0 }, uOp: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'varying vec2 vUv; uniform float uT; uniform float uOp; void main() { float x = vUv.x * 14.0; float w = sin(x + uT * 0.35 + sin(x * 0.6 + uT * 0.2) * 1.8) * 0.5 + 0.5; float w2 = sin(x * 1.7 - uT * 0.5 + 2.0) * 0.5 + 0.5; float base = 0.18 + 0.2 * w2; float y = vUv.y; float band = smoothstep(base, base + 0.06, y) * smoothstep(0.98, 0.35 + 0.35 * w, y); float rays = 0.55 + 0.45 * sin(x * 9.0 + uT * 0.8 + w * 4.0); float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x); vec3 g = vec3(0.2, 1.0, 0.55), p = vec3(0.65, 0.3, 1.0), c = mix(g, p, smoothstep(0.35, 0.95, y)); gl_FragColor = vec4(c * band * rays * edge, clamp(band * edge * uOp * (0.6 + 0.5 * w), 0.0, 1.0)); }' });
      const au = new T.Mesh(new T.CylinderGeometry(310, 310, 210, 72, 1, true, Math.PI - 1.3, 2.6), am); au.position.y = 105; au.renderOrder = -8; au.frustumCulled = false; au.visible = false; au.userData.noShadow = true; scene.add(au); au.userData.followY = 105; au.userData.hooked = true; RANGES.push(au);
      atmHooks.push(A => { const k = Math.max(0, A.night - 0.55) / 0.45 * (1 - A.cloud) * (1 - A.rain) * (1 - A.snow * 0.5); am.uniforms.uOp.value = k; au.visible = k > 0.02; }); anim.push((dt, t) => { am.uniforms.uT.value = t; }); }
    /* a rainbow for a few minutes after the rain stops */
    { const rg = new T.Group(), cols = [0xff4a4a, 0xff9a3a, 0xffe03a, 0x5ad45a, 0x3ab0ff, 0x5a5aff, 0xa05aff], rms = []; cols.forEach((c, i) => { const m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, fog: false, blending: T.AdditiveBlending }); rms.push(m); const r = new T.Mesh(new T.RingGeometry(228 - i * 4.4, 232 - i * 4.4, 72, 1, 0, Math.PI), m); r.userData.noShadow = true; r.frustumCulled = false; r.renderOrder = -7; rg.add(r); });
      const dx = 0.55, dz = 0.8, w = new T.Group(); rg.position.set(dx * 300, -6, dz * 300); rg.rotation.y = Math.atan2(-dx, -dz); w.add(rg); w.userData.followY = 0; w.userData.hooked = true; w.visible = false; scene.add(w); RANGES.push(w); let mem = 0, lastT = performance.now();
      atmHooks.push(A => { const n = performance.now(), d = (n - lastT) / 1000; lastT = n; if (A.rain > 0.3) mem = 1; else mem = Math.max(0, mem - d / 150); const k = mem * (1 - A.night) * (1 - A.cloud) * (A.rain > 0.3 ? 0 : 1); w.visible = k > 0.02; rms.forEach(m => { m.opacity = 0.5 * k; }); window.__hwRainbow = { mem: mem, k: k }; }); }
    /* hot-air balloons drifting across the day sky */
    { const BP = [0xff5a4a, 0xffd23a, 0xffffff, 0x4ac0ff, 0xff8ad0, 0x7ad46a], BL = [];
      for (let i = 0; i < 4; i++) { const g = new T.Group(), gore = 10; for (let k = 0; k < gore; k++) { const m = new T.Mesh(new T.SphereGeometry(5, 8, 10, k * Math.PI * 2 / gore, Math.PI * 2 / gore), new T.MeshLambertMaterial({ color: BP[(k + i) % 2 ? (i + 2) % 6 : (i * 2) % 6], side: T.DoubleSide, flatShading: true })); m.scale.y = 1.2; m.position.y = 8; g.add(m); }
        const bk = new T.Mesh(new T.BoxGeometry(1.8, 1.3, 1.8), new T.MeshLambertMaterial({ color: 0x8a5a2e })); bk.position.y = 0.2; g.add(bk); [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].forEach(q => { const rp = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 6, 3), new T.MeshBasicMaterial({ color: 0x4a3a2a })); rp.position.set(q[0] * 0.8, 3.2, q[1] * 0.8); rp.rotation.set(q[1] * 0.12, 0, -q[0] * 0.12); g.add(rp); });
        const fl = new T.Mesh(new T.SphereGeometry(0.6, 6, 5), new T.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0.9, fog: false })); fl.position.y = 4.2; g.add(fl);
        g.traverse(o => { o.userData.noShadow = true; }); g.scale.setScalar(1.4 + (i % 2) * 0.5); g.position.set(-120 + i * 110, 62 + (i % 3) * 14, -170 + i * 90); scene.add(g); SKYO.push(g); anim.push((dt, t) => { g.position.x += dt * (1.2 + i * 0.25); g.position.z += dt * 0.35; g.position.y += Math.sin(t * 0.3 + i) * dt * 0.8; if (g.position.x > 300) { g.position.x = -220; g.position.z = -200 + i * 100; } fl.scale.setScalar(0.85 + 0.25 * Math.sin(t * 9 + i)); }); } }
    window.__hwRanges = RANGES; RANGES.forEach(r => SKYO.push(r)); window.__hwSkyO = SKYO;

    /* trees (instanced): kept off the paths, the plaza and the drawing spots */
    const SPOTS = [{ x: 85, z: -46, r: 16 }, { x: 85, z: -37, r: 17 }, { x: LAKE.x, z: LAKE.z, r: 21 }, { x: LAKE.x - LAKE.r - 7, z: LAKE.z, r: 12 }, { x: MILL.x, z: MILL.z, r: 22 }, { x: MILL.x - 14, z: MILL.z - 4, r: 9 }, { x: MILL.x + 14, z: MILL.z - 4, r: 9 }, { x: 134, z: -12, r: 10 }];
    function free(x, z) {
      if (Math.abs(z) < 4.5 && x < 140) return false;
      if (x > 54 && x < 146 && z > -14 && z < 4.5) return false;             /* the broad promenade and a lawn margin either side */
      if (Math.abs(x - 85) < 8 && z < 4 && z > -50) return false;
      if (x > 48 && x < 128 && z < -50) return false;                          /* the open view north to the Alps: no trees in the way */
      if (Math.abs(x - 92) < 8.5 && z > 0 && z < 112) return false;            /* the south road */
      if (Math.hypot(x - 92, z - 112) < 14) return false;                    /* the rest ring under the big tree */            /* keep a wide clear lane along the branch paths so the view is never blocked */
      if (Math.abs(x - LAKE.x) < 9 && z < 26 && z > 0) return false;
      if (Math.abs(x - MILL.x) < 9 && z < 30 && z > 0) return false;
      if (Math.hypot(x - 40, z) < 9) return false;
      if (x > 34 && x < 66 && z > 4 && z < 32) return false;                 /* the atelier hut */
      if (Math.abs(x - SCULPT.x) < SCULPT.w / 2 + 8 && Math.abs(z - SCULPT.z) < SCULPT.d / 2 + 8) return false;   /* the sculpture pavilion, with a wide lawn around it */
      if (Math.hypot(x - GARD.x, z - GARD.z) < GARD.r + 1) return false;
      if (Math.hypot(x - GARD2.x, z - GARD2.z) < GARD2.r + 1) return false;
      if (Math.abs(x - GARD.x) < 8.5 && z >= 112 && z < GARD2.z + GARD2.r + 4) return false;
      if (Math.hypot(x - GARD.x, z - (GARD.z + 22)) < 30 || Math.hypot(x - GARD2.x, z - (GARD2.z + 22)) < 30) return false;      /* a clear lawn where you arrive, so the camera never ends up inside a tree */      /* the road down to the two gardens */
      for (let i = 0; i < SPOTS.length; i++) if (Math.hypot(x - SPOTS[i].x, z - SPOTS[i].z) < SPOTS[i].r) return false;
      return x > OUT.x0 + 2 && x < 130 && z > OUT.z0 + 2 && z < OUT.z1 - 2;
    }
    const treePts = [];
    const EDGE = (x, z) => x < OUT.x0 + 8 || x > 124 || z > OUT.z1 - 9 || z < OUT.z0 + 9;
    for (let tries = 0; tries < 9000 && treePts.length < 150; tries++) {                          /* a park: small trees, well apart, with open lawn between them */
      const x = OUT.x0 + 2 + rnd() * (130 - OUT.x0 - 2), z = OUT.z0 + 2 + rnd() * (OUT.z1 - OUT.z0 - 4);
      if (!free(x, z)) continue;
      if (z > 52 && Math.sin(x * 0.09 + 1.3) * Math.cos(z * 0.07 - 0.8) < -0.1 && rnd() < 0.7) continue;
      const big = EDGE(x, z);
      if (!treePts.some(q => Math.hypot(q.x - x, q.z - z) < (big ? 9 : 12))) treePts.push({ x: x, z: z, s: big ? 1.35 + rnd() * 0.45 : 0.5 + rnd() * 0.2 });
    }
    treePts.push({ x: 92, z: 114, s: 1.25, round: true });                                  /* the old giant tree of the rest ring */
    for (let x = OUT.x0 + 3; x < 130; x += 11) { treePts.push({ x: x, z: OUT.z1 - 2.5 - rnd() * 3, s: 1.4 + rnd() * 0.5 }); if (rnd() < 0.5 && (x < 44 || x > 126)) treePts.push({ x: x + 2, z: OUT.z0 + 2.5 + rnd() * 3, s: 1.3 + rnd() * 0.5 }); }   /* the big trees stand along the far edge */
    for (let a = 0; a < 6.28; a += 0.7) {              /* trees ringing the lake, leaving the north shore (the easels) open */
      if (Math.sin(a) < -0.5 || (Math.cos(a) < -0.45 && Math.abs(Math.sin(a)) < 0.75)) continue;                      /* and the west shore: benches and painters look east over the water */
      const rr2 = LAKE.r + 4 + rnd() * 3; treePts.push({ x: LAKE.x + Math.cos(a) * rr2, z: LAKE.z + Math.sin(a) * rr2, s: 0.55 + rnd() * 0.25, round: true });
    }
    const dm = new T.Object3D(), gc = new T.Color(), pine = [], round = [];
    treePts.forEach(q => { const rd = q.round || rnd() < 0.4; if ((Math.abs(q.x - SCULPT.x) < 17 && q.z < SCULPT.z - SCULPT.d / 2 && q.z > SCULPT.z - SCULPT.d / 2 - 17) || (q.x > GOGH.x0 - 6 && q.x < 91 && q.z > GOGH.z0 - 7 && q.z < GOGH.z1 + 7) || (q.x > 93 && q.z > 214 && q.z < 230) || (q.x > HOKU.x0 - 6 && q.z > HOKU.z0 - 6 && q.z < HOKU.z1 + 6) || inRen(q.x, q.z, 3) || inDeg(q.x, q.z, 3) || inSeu(q.x, q.z, 3) || (q.x < 61 && q.z > 72 && q.z < 138) || (q.x < 74 && q.z > 236 && q.z < 250) || (Math.abs(q.x - MKT.cx) < 10 && q.z > 322)) { q.x = -999; return; }   /* no tree stands in front of the sculpture pavilion's entrance (the random numbers are still drawn, so nothing else moves) */
      (rd ? round : pine).push(q); colliders.push({ x: q.x, z: q.z, r: 0.9 }); });
    const instMesh = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; if (HI) m.castShadow = true; scene.add(m); return m; };   /* instanced meshes are culled by the origin otherwise */
    /* faceted, hand-painted looking foliage: every crown is one merged geometry with a dark-to-light gradient painted into its vertex colours */
    function tintY(g, y0, y1, c0, c1) {
      const p = g.attributes.position, a = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (p.getY(i) - y0) / (y1 - y0))); a[i * 3] = c0[0] + (c1[0] - c0[0]) * t; a[i * 3 + 1] = c0[1] + (c1[1] - c0[1]) * t; a[i * 3 + 2] = c0[2] + (c1[2] - c0[2]) * t; }
      g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
    }
    function wobble(g, k) {                              /* push vertices in and out by a function of their place, so shared corners stay together */
      const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 1 + k * Math.sin(x * 4.1 + y * 3.3 + z * 5.2) * Math.cos(x * 2.7 - z * 3.9 + y * 1.9); p.setXYZ(i, x * d, y * (1 + (d - 1) * 0.6), z * d); }
      return g;
    }
    function mergeFlat(list) {                           /* non-indexed merge with flat normals: the faceted look */
      let n = 0; const gs = list.map(g => { g = g.index ? g.toNonIndexed() : g; n += g.attributes.position.count; return g; });
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach(g => { pos.set(g.attributes.position.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; });
      for (let f = 0; f < n; f += 3) { const h = Math.sin(f * 12.9898 + pos[f * 3] * 78.233 + pos[f * 3 + 2] * 37.719) * 43758.5453, k = 0.84 + 0.3 * (h - Math.floor(h)); for (let v = 0; v < 9; v++) col[f * 3 + v] = Math.min(1, col[f * 3 + v] * k); }   /* every facet a slightly different shade: reads as clumps of leaves */
      const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(pos, 3)); m.setAttribute('color', new T.BufferAttribute(col, 3)); m.computeVertexNormals(); return m;
    }
    const tintM = amp => sway(L(0xffffff, { vertexColors: true }), amp, 0);
    /* pines: four tiers of leaning cones, dark at the skirt, light at the tip */
    const PN = pine.length, pTrunk = instMesh(tintY(cyl(0.3, 0.5, 2.6, 6).translate(0, 1.3, 0), 0, 2.6, [0.62, 0.55, 0.5], [1, 0.95, 0.9]), tintM(0.004), PN);
    pTrunk.material.color.setHex(0x7b5a36);
    const pineG = (() => {
      const tiers = [[2.6, 2.5, 2.2], [2.25, 2.4, 3.15], [1.9, 2.3, 4.05], [1.55, 2.2, 4.9], [1.2, 2.1, 5.7], [0.8, 2.0, 6.5]], list = [];   /* six ragged skirts */
      tiers.forEach((t, i) => { const g = wobble(new T.ConeGeometry(t[0], t[1], 9, 2), 0.13); g.rotateY(i * 0.7); g.translate(0, t[2] + t[1] / 2 - 0.9, 0); list.push(tintY(g, t[2] - 0.9, t[2] + t[1] - 0.9, [0.5 + i * 0.05, 0.66, 0.58], [0.95, 1, 0.82])); });
      return mergeFlat(list);
    })();
    const pineCrown = instMesh(pineG, tintM(0.010), PN);
    pine.forEach((q, i) => {
      dm.rotation.set(0, rnd() * 6, 0); dm.scale.set(q.s * (0.92 + rnd() * 0.16), q.s * (0.9 + rnd() * 0.25), q.s * (0.92 + rnd() * 0.16));
      dm.position.set(q.x, 0, q.z); dm.updateMatrix(); pTrunk.setMatrixAt(i, dm.matrix); pineCrown.setMatrixAt(i, dm.matrix);
      gc.setHex(0x357a44).offsetHSL((rnd() - 0.5) * 0.07, 0, (rnd() - 0.5) * 0.12); pineCrown.setColorAt(i, gc);
    });
    /* round trees: a cloud of six faceted blobs on a trunk, some pink (cherry) or golden (autumn) */
    const RN = round.length, rTrunk = instMesh(tintY(cyl(0.34, 0.55, 3.2, 7).translate(0, 1.6, 0), 0, 3.2, [0.6, 0.52, 0.48], [1, 0.95, 0.9]), tintM(0.004), RN);
    rTrunk.material.color.setHex(0x7b5a36);
    const BLOBS = [[0, 4.3, 0, 1.9], [0.2, 5.5, 0.1, 1.5]];   /* a full, layered crown: a core and eighteen overlapping puffs of leaves round it */
    for (let k = 0; k < 18; k++) { const a = k * 2.39996, yy = 3.1 + (k % 6) * 0.62 + ((k * 7) % 5) * 0.06, rad = (yy > 5.6 ? 1.0 : yy < 3.6 ? 1.5 : 2.0) + ((k * 3) % 4) * 0.12; BLOBS.push([Math.cos(a) * rad, yy, Math.sin(a) * rad, 0.82 + ((k * 5) % 7) * 0.07]); }
    const crownG = mergeFlat(BLOBS.map((bo, k) => { const g = wobble(new T.IcosahedronGeometry(bo[3], 1), 0.1); g.rotateY(k * 1.3); g.translate(bo[0], bo[1], bo[2]); return tintY(g, 2.4, 7.0, [0.5, 0.64, 0.62], [1, 1, 0.86]); }));
    const crown = instMesh(crownG, tintM(0.009), RN);
    round.forEach((q, i) => {
      const yaw = rnd() * 6.28, pick = rnd();
      dm.rotation.set(0, yaw, 0); dm.scale.set(q.s * (0.92 + rnd() * 0.16), q.s * (0.9 + rnd() * 0.25), q.s * (0.92 + rnd() * 0.16)); dm.position.set(q.x, 0, q.z); dm.updateMatrix(); rTrunk.setMatrixAt(i, dm.matrix); crown.setMatrixAt(i, dm.matrix);
      gc.setHex(pick < 0.36 ? 0x57a252 : pick < 0.6 ? 0x3f8a4c : pick < 0.72 ? 0x86b852 : pick < 0.8 ? 0xf0a8c2 : pick < 0.9 ? 0xc4462f : 0xe39a3a).offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.08); crown.setColorAt(i, gc);
    });

    {
      const AO = new T.InstancedMesh(new T.CircleGeometry(1, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x1d3a1f, transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), treePts.length);
      AO.frustumCulled = false; AO.userData.noShadow = true; treePts.forEach((q, i) => { dm.rotation.set(0, 0, 0); dm.scale.setScalar(q.s * 2.7); dm.position.set(q.x, 0.06, q.z); dm.updateMatrix(); AO.setMatrixAt(i, dm.matrix); }); scene.add(AO);
    }
    /* wind-blown grass, bushes and rocks */
    function offPaths(x, z) {
      if (Math.abs(z) < 2.6 && x < 139) return false;
      if (x > 56 && x < 141 && z > -8.5 && z < 2) return false;
      if (Math.abs(x - 85) < 2.6 && z < 1 && z > -47) return false;
      if (Math.abs(x - 92) < 2.6 && z > -1 && z < 112) return false;
      if (Math.hypot(x - 92, z - 112) < 9.6) return false;
      if (Math.abs(x - LAKE.x) < 2.6 && z > -1 && z < 22) return false;
      if (Math.abs(x - MILL.x) < 2.6 && z > -1 && z < 26) return false;
      if (Math.hypot(x - 40, z) < 7) return false;
      if (Math.abs(x - SCULPT.x) < SCULPT.w / 2 + 1.5 && Math.abs(z - SCULPT.z) < SCULPT.d / 2 + 1.5) return false;
      if (Math.abs(x - ATELIER.x) < ATELIER.w / 2 + 1 && Math.abs(z - ATELIER.z) < ATELIER.d / 2 + 1) return false;
      if (Math.hypot(x - GARD.x, z - GARD.z) < GARD.r) return false;
      if (Math.hypot(x - GARD2.x, z - GARD2.z) < GARD2.r + 6) return false;
      if (Math.abs(x - GARD.x) < 3.6 && z > 111 && z < GARD2.z) return false;                 /* no grass growing through the stone road */
      return Math.hypot(x - LAKE.x, z - LAKE.z) > LAKE.r + 2.4;
    }
    function bladeClump() {                              /* four thin blades leaning outwards, merged into one geometry */
      const parts = [];
      for (let k = 0; k < 7; k++) {
        const hgt = 0.5 + ((k * 37) % 7) * 0.07, g = new T.ConeGeometry(0.06, hgt, 3); g.translate(0, hgt / 2, 0);
        const a = k / 7 * 6.28 + k, lean = 0.18 + (k % 3) * 0.12; g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(Math.cos(a) * lean, 0, Math.sin(a) * lean))); g.translate(Math.sin(a) * 0.11, 0, Math.cos(a) * 0.11); tintY(g, 0, 0.9, [0.42, 0.62, 0.36], [1, 1, 0.78]); parts.push(g);
      }
      let vc = 0, ic = 0; parts.forEach(g => { vc += g.attributes.position.count; ic += g.index.count; });
      const pos = new Float32Array(vc * 3), nor = new Float32Array(vc * 3), col = new Float32Array(vc * 3), idx = new Uint16Array(ic); let vo = 0, io = 0;
      parts.forEach(g => { pos.set(g.attributes.position.array, vo * 3); nor.set(g.attributes.normal.array, vo * 3); col.set(g.attributes.color.array, vo * 3); const ia = g.index.array; for (let i = 0; i < ia.length; i++) idx[io + i] = ia[i] + vo; vo += g.attributes.position.count; io += ia.length; });
      const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(pos, 3)); m.setAttribute('normal', new T.BufferAttribute(nor, 3)); m.setAttribute('color', new T.BufferAttribute(col, 3)); m.setIndex(new T.BufferAttribute(idx, 1)); return m;
    }
    const GN = HI ? 5200 : 1300, tuftG = bladeClump();
    const tufts = instMesh(tuftG, sway(L(0xffffff, { vertexColors: true }), 0.16, 0), GN); tufts.castShadow = false;
    for (let i = 0, n = 0; n < GN && i < GN * 6; i++) {
      const x = OUT.x0 + 0.5 + rnd() * (133 - OUT.x0), z = OUT.z0 + 0.5 + rnd() * (OUT.z1 - OUT.z0 - 1);
      if (!offPaths(x, z)) continue;
      dm.rotation.set(0, rnd() * 6.28, 0); dm.scale.set(0.9 + rnd() * 0.9, 0.8 + rnd() * 0.9, 0.9 + rnd() * 0.9); dm.position.set(x, 0, z); dm.updateMatrix(); tufts.setMatrixAt(n, dm.matrix);
      gc.setHex(rnd() < 0.3 ? 0x9ccf58 : 0x78ba50).offsetHSL((rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.18); tufts.setColorAt(n, gc); n++; if (n === GN) break;
    }
    /* wild flowers in loose patches: thin stems with little faceted heads */
    {
      const FN = HI ? 3400 : 700, stems = instMesh(cyl(0.012, 0.016, 0.4, 3).translate(0, 0.2, 0), L(0x4f9a46), FN), heads = instMesh(blossomG(0.15, 4, false).translate(0, 0.42, 0), L(0xffffff), FN);
      stems.castShadow = heads.castShadow = false; const FC = [0xffffff, 0xf7b6cf, 0xffd95a, 0xc6a8f0, 0xff8f8f], centres = [];
      for (let i = 0; i < 1200 && centres.length < 200; i++) { const x = OUT.x0 + 3 + rnd() * (124 - OUT.x0), z = OUT.z0 + 3 + rnd() * (OUT.z1 - OUT.z0 - 6); if (offPaths(x, z) && free(x, z)) centres.push({ x: x, z: z, c: FC[Math.floor(rnd() * FC.length)] }); }
      let n = 0;
      for (let i = 0; i < centres.length && n < FN; i++) for (let k = 0; k < FN / 150 && n < FN; k++) {
        const q = centres[i], a = rnd() * 6.28, r = Math.sqrt(rnd()) * 2.4, x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r; if (!offPaths(x, z)) continue;
        dm.rotation.set((rnd() - 0.5) * 0.3, rnd() * 6, (rnd() - 0.5) * 0.3); dm.scale.setScalar(0.8 + rnd() * 0.7); dm.position.set(x, 0, z); dm.updateMatrix(); stems.setMatrixAt(n, dm.matrix); heads.setMatrixAt(n, dm.matrix);
        gc.setHex(rnd() < 0.8 ? q.c : FC[Math.floor(rnd() * FC.length)]); heads.setColorAt(n, gc); n++;
      }
      stems.count = heads.count = n;
    }
    const BN = HI ? 160 : 60, bushes = instMesh(mergeFlat([[0, 0, 0, 0.72], [0.6, -0.15, 0.2, 0.52], [-0.55, -0.2, -0.25, 0.54], [0.1, -0.2, -0.65, 0.5], [-0.2, -0.15, 0.6, 0.5], [0.3, 0.42, -0.1, 0.44], [-0.3, 0.36, 0.15, 0.42], [0.78, -0.35, -0.4, 0.38], [-0.8, -0.35, 0.35, 0.38]].map((b, k) => tintY(wobble(new T.IcosahedronGeometry(b[3], 1), 0.12).rotateY(k).translate(b[0], b[1], b[2]), -0.9, 1.0, [0.48, 0.6, 0.55], [1, 1, 0.84]))), sway(L(0xffffff, { vertexColors: true }), 0.02, 0, 'inst'), BN);   /* a shrub of nine leafy clumps, dark underneath */
    for (let i = 0, n = 0; n < BN && i < BN * 12; i++) {
      const x = OUT.x0 + 2 + rnd() * (128 - OUT.x0), z = OUT.z0 + 2 + rnd() * (OUT.z1 - OUT.z0 - 4);
      if (!offPaths(x, z) || !free(x, z)) continue;
      const sc = 0.8 + rnd() * 0.9; dm.rotation.set(0, rnd() * 6, 0); dm.scale.set(sc * 1.25, sc * 0.8, sc * 1.25); dm.position.set(x, 0.55 * sc, z); dm.updateMatrix(); bushes.setMatrixAt(n, dm.matrix);
      gc.setHex(rnd() < 0.2 ? 0xd98aa0 : 0x478f4c).offsetHSL((rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.12); bushes.setColorAt(n, gc); n++;
    }
    bushes.count = Math.min(BN, bushes.count);
    const RK = 70, rocks = instMesh(new T.IcosahedronGeometry(1, 0), L(0xffffff), RK);
    for (let i = 0, n = 0; n < RK && i < RK * 20; i++) {
      const beach = n < 16, x = beach ? 127 + rnd() * 9 : OUT.x0 + 4 + rnd() * 100, z = beach ? OUT.z0 + rnd() * (OUT.z1 - OUT.z0) : OUT.z0 + 1 + rnd() * (OUT.z1 - OUT.z0 - 2);
      if (!offPaths(x, z) || (!beach && !free(x, z))) continue;
      if (Math.abs(x - 141) < 6 && Math.abs(z) < 22) continue;                          /* the boardwalk */
      const sx = 0.6 + rnd() * 1.3, sy = 0.4 + rnd() * 0.6; dm.rotation.set(rnd(), rnd() * 6, rnd() * 0.4); dm.scale.set(sx, sy, 0.6 + rnd() * 1.1); dm.position.set(x, 0.2 * sy, z); dm.updateMatrix(); rocks.setMatrixAt(n, dm.matrix);
      gc.setHex(0x9b978e).offsetHSL(0, 0, (rnd() - 0.5) * 0.16); rocks.setColorAt(n, gc); n++;
    }

    /* signs */
    function sign(text, x, z) {
      at(new T.Mesh(cyl(0.18, 0.22, 5, 8), woodD2), x, 2.5, z);
      const pl = makeNamePlate(text); pl.sprite.scale.set(5, 1.25, 1); pl.sprite.position.set(x, 5.6, z); scene.add(pl.sprite);
    }

    /* a wooden bench or a picnic blanket looking at the view: tap to sit, like the benches in the halls. ry: 0 faces north, PI/2 west, -PI/2 east, PI south */
    const benchW = L(0xb98a55), benchD = L(0x6b4a2f), blanketA = [L(0xd9534f), L(0x3f7fbf), L(0xe3b33a), L(0x4aa06a)], blanketW = L(0xfff6e0);
    function outBench(x, z, ry) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      put(g, new T.Mesh(bx(3.4, 0.16, 1.1), benchW), 0, 0.95, 0); put(g, new T.Mesh(bx(3.4, 0.9, 0.14), benchW), 0, 1.55, 0.5).rotation.x = -0.12;
      [-1.4, 1.4].forEach(dx => { put(g, new T.Mesh(bx(0.18, 0.95, 0.9), benchD), dx, 0.47, 0); put(g, new T.Mesh(bx(0.18, 1.7, 0.16), benchD), dx, 0.85, 0.5); });
      colliders.push({ x: x, z: z, r: 1.3 });
      const hb = put(g, new T.Mesh(bx(3.8, 1.8, 1.6), hitMat), 0, 0.9, 0); hb.userData.bench = benches.length; hitList.push(hb); benches.push({ x: x, z: z, ry: ry });
    }
    function blanketAt(x, z, ry, k) {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      put(g, new T.Mesh(bx(3.0, 0.05, 2.4), blanketA[k % 4]), 0, 0.045, 0); put(g, new T.Mesh(bx(2.5, 0.06, 0.4), blanketW), 0, 0.05, -0.7); put(g, new T.Mesh(bx(2.5, 0.06, 0.4), blanketW), 0, 0.05, 0.7);
      const bk = put(g, new T.Mesh(cyl(0.32, 0.32, 0.12, 12), L(0xa8764a)), 0.9, 0.16, 0.3); put(g, new T.Mesh(new T.SphereGeometry(0.2, 8, 6), L(0xd9342b)), 0.9, 0.3, 0.3);
      const hb = put(g, new T.Mesh(bx(3.2, 1.0, 2.6), hitMat), 0, 0.5, 0); hb.userData.bench = benches.length; hitList.push(hb); benches.push({ x: x, z: z, ry: ry, low: true });
    }

    /* spot 1: mountain viewpoint (looking north) */
    at(new T.Mesh(cyl(15, 15, 0.3, 32), L(0xa89f90)), 85, 0.15, -46);
    for (let x = 69; x <= 101.01; x += 4) if (x !== 93) at(new T.Mesh(cyl(0.18, 0.18, 1.8, 6), woodD2), x, 0.9, -53);
    at(new T.Mesh(bx(20, 0.2, 0.2), woodD2), 79, 1.7, -53); at(new T.Mesh(bx(4, 0.2, 0.2), woodD2), 99, 1.7, -53);   /* the rail opens at x 89 to 97: the path to the village and the snow goes through */
    for (let i = 0; i < 4; i++) addEaselAt(85 + (i - 1.5) * 7, -48, Math.PI / 2);
    outBench(72.5, -39, 0); outBench(97.5, -39, 0); blanketAt(80, -36.5, 0, 0); blanketAt(90, -36.5, 0, 1);
    sign('산 전망대', 80, -33);
    /* the viewpoint gets two telescopes at the rail, a panorama board naming the peaks, a campfire with log seats and prayer flags over the way north */
    const softDot = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c2 = cv.getContext('2d'), gr = c2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); })();
    const nightHalos = (arr, size) => { const g = new T.BufferGeometry(), P = [], C = [], c = new T.Color(); arr.forEach(q => { P.push(q[0], q[1], q[2]); c.setHex(q[3]); C.push(c.r, c.g, c.b); }); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
      const h = new T.Points(g, new T.PointsMaterial({ map: softDot, size: size, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); h.frustumCulled = false; h.userData.noLos = true; scene.add(h); atmHooks.push(A => { h.material.opacity = 0.85 * A.night; h.visible = A.night > 0.03; }); return h; };
    const campfire = (x, z) => { const stoneC = L(0x8c857a); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; at(new T.Mesh(new T.IcosahedronGeometry(0.32, 0), stoneC), x + Math.cos(a) * 0.95, 0.42, z + Math.sin(a) * 0.95); }
      [0, 1.05, 2.1].forEach(r => { const lg = at(new T.Mesh(cyl(0.13, 0.13, 1.5, 6), woodD2), x, 0.55, z); lg.rotation.set(Math.PI / 2 - 0.5, r, 0, 'YXZ'); });
      const f1 = at(new T.Mesh(new T.ConeGeometry(0.5, 1.5, 7), new T.MeshBasicMaterial({ color: 0xffa23a, fog: false })), x, 1.25, z), f2 = at(new T.Mesh(new T.ConeGeometry(0.28, 0.9, 6), new T.MeshBasicMaterial({ color: 0xffe08a, fog: false })), x, 1.05, z); f1.userData.noShadow = f2.userData.noShadow = true;
      anim.push((dt, t) => { if (Math.hypot(pos.x - x, pos.z - z) > 90) return; const k = 1 + 0.2 * Math.sin(t * 9 + x) + 0.1 * Math.sin(t * 15.3); f1.scale.set(1, k, 1); f2.scale.set(1, 2 - k, 1); });
      [[-2.3, 0.6, 0.3], [2.3, 0.4, -0.3], [0.2, 2.5, 1.5]].forEach(q => { const lg = at(new T.Mesh(cyl(0.38, 0.38, 1.9, 9), L(0x8a5a34)), x + q[0], 0.68, z + q[1]); lg.rotation.set(Math.PI / 2, q[2], 0, 'YXZ'); colliders.push({ x: x + q[0], z: z + q[1], r: 0.75 }); });
      colliders.push({ x: x, z: z, r: 1.1 }); };
    { [75, 83].forEach(x => { at(new T.Mesh(cyl(0.14, 0.2, 1.7, 8), L(0x4a4f58)), x, 1.15, -51.6); const tb = at(new T.Mesh(cyl(0.2, 0.26, 1.3, 10), L(0x2f6f8f)), x, 2.15, -51.75); tb.rotation.x = Math.PI / 2 - 0.22; at(new T.Mesh(cyl(0.27, 0.27, 0.12, 10), L(0xc9a24a)), x, 2.3, -52.4).rotation.x = Math.PI / 2 - 0.22; colliders.push({ x: x, z: -51.6, r: 0.55 }); });
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const q = cv.getContext('2d'); q.fillStyle = '#eaf3fa'; q.fillRect(0, 0, 512, 160); q.fillStyle = '#8fa9bd'; q.beginPath(); q.moveTo(0, 130); [[60, 70], [110, 100], [180, 40], [250, 95], [320, 55], [400, 100], [460, 75], [512, 120]].forEach(p => q.lineTo(p[0], p[1])); q.lineTo(512, 160); q.lineTo(0, 160); q.fill();
      q.fillStyle = '#ffffff'; [[180, 40], [320, 55], [60, 70], [460, 75]].forEach(p => { q.beginPath(); q.moveTo(p[0], p[1]); q.lineTo(p[0] - 16, p[1] + 20); q.lineTo(p[0] + 16, p[1] + 20); q.fill(); });
      const tx = new T.CanvasTexture(cv); const drawB = () => { q.fillStyle = '#3a342c'; q.font = '26px "Gamja Flower", "Noto Sans KR", sans-serif'; q.textAlign = 'center'; [['도토리봉', 180, 30], ['솔방울봉', 320, 44], ['눈꽃봉', 60, 60], ['구름봉', 460, 64]].forEach(p => q.fillText(p[0], p[1], p[2])); tx.needsUpdate = true; };
      drawB(); if (document.fonts && document.fonts.load) document.fonts.load('26px "Gamja Flower"', '도토리봉솔방울눈꽃구름').then(drawB).catch(() => {});
      const bd = at(new T.Mesh(new T.PlaneGeometry(5.2, 1.6), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide })), 79, 1.25, -51.2); bd.rotation.x = -0.5; at(new T.Mesh(bx(5.5, 0.12, 1.9), woodD2), 79, 1.2, -51.25).rotation.x = Math.PI / 2 - 0.5 - Math.PI / 2 + 0; [76.6, 81.4].forEach(x => at(new T.Mesh(cyl(0.1, 0.1, 1.2, 6), woodD2), x, 0.6, -51.3));
      campfire(85, -44.2);
      const FC = [0x2c6fc8, 0xf6f2ea, 0xd9342b, 0x3f9b4f, 0xf3c431], tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-0.26, 0, 0, 0.26, 0, 0, 0.26, -0.55, 0, -0.26, 0, 0, 0.26, -0.55, 0, -0.26, -0.55, 0], 3)); tri.computeVertexNormals();
      [89, 97].forEach(x => at(new T.Mesh(cyl(0.1, 0.13, 5.2, 6), woodD2), x, 2.6, -53)); const pts = [], FL = [];
      for (let k = 0; k <= 14; k++) { const u = k / 14, x = 89 + 8 * u, y = 5.0 - 0.8 * 4 * u * (1 - u); pts.push(new T.Vector3(x, y, -53)); if (k > 0 && k < 14) FL.push([x, y, FC[k % 5]]); }
      scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x4a3a2a })));
      const fm = new T.InstancedMesh(tri, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), FL.length), fo = new T.Object3D(), fc = new T.Color(); FL.forEach((f, i) => { fo.position.set(f[0], f[1], -53); fo.updateMatrix(); fm.setMatrixAt(i, fo.matrix); fm.setColorAt(i, fc.setHex(f[2])); }); fm.frustumCulled = false; fm.userData.noLos = true; scene.add(fm);
      atmHooks.push(A => { fm.material.color.setScalar(1 - 0.55 * A.night); });
      nightHalos([[85, 1.4, -44.2, 0xff9a3a]], 9); }

    /* spot 2: beach (looking east, out to sea) */
    for (let i = 0; i < 4; i++) addEaselAt(141, (i - 3.5) * 6, Math.PI);          /* north of the sculpture pavilion */
    outBench(133, -19, -Math.PI / 2); outBench(133, -8, -Math.PI / 2); blanketAt(135.5, -13.5, -Math.PI / 2, 2); blanketAt(135.5, -2, -Math.PI / 2, 3);
    sign('바닷가', 127, -5);
    sign('야외 그림터', 40, -8);

    /* open-air exhibition garden: frames on wooden posts in a horseshoe around a stone plaza (no walls, nothing blocks the view) */
    (function () {
      const stone = L(0xcfc6b0), post = L(0x6b4a2f);
      flat(new T.CircleGeometry(11, 48), stone, GARD.x, 0.03, GARD.z);                                    /* a stone plaza round the bust, and a paved walk along the frames */
      flat(new T.RingGeometry(11, 11.5, 48), L(0xa89f90), GARD.x, 0.035, GARD.z);
      flat(new T.RingGeometry(GARD.R - 4, GARD.R + 4, 64), stone, GARD.x, 0.03, GARD.z);
      flat(new T.RingGeometry(GARD.R - 4.5, GARD.R - 4, 64), L(0xa89f90), GARD.x, 0.035, GARD.z); flat(new T.RingGeometry(GARD.R + 4, GARD.R + 4.5, 64), L(0xa89f90), GARD.x, 0.035, GARD.z);
      flat(new T.PlaneGeometry(4, GARD.R - 11 - 4), stone, GARD.x + 0, 0.03, GARD.z + (11 + GARD.R - 4) / 2);   /* a spoke to the south, the open side */
      const ped = new T.Group(); ped.position.set(GARD.x, 0, GARD.z); scene.add(ped);
      put(ped, new T.Mesh(cyl(1.5, 1.8, 1.6, 12), plaster2), 0, 0.8, 0); put(ped, new T.Mesh(bx(2.4, 0.3, 2.4), plaster), 0, 1.75, 0);
      const bust = makeBust(1.7); bust.position.y = 1.9; ped.add(bust); colliders.push({ x: GARD.x, z: GARD.z, r: 2 });
      const SZ = ['s', 'm', 's', 'm', 'l', 'm', 'm', 'l', 'm', 's', 'm', 's'], YC = { s: 2.5, m: 3.4, l: 5.2 }, R = GARD.R;
      const ORDER = SZ.map((z, i) => i).sort((p, q) => Math.abs(-145 + p * 290 / 11) - Math.abs(-145 + q * 290 / 11));   /* the frames nearest the way in (the north point) come first: works that have no frame of their own fill them first */
      ORDER.forEach(i => {
        const sz = SZ[i], a = (-145 + i * 290 / 11) * Math.PI / 180, px = GARD.x + Math.sin(a) * R, pz = GARD.z - Math.cos(a) * R, ry = Math.atan2(GARD.x - px, GARD.z - pz), y = YC[sz], D = FD[sz];
        addSlot('garden', sz, px, y, pz, ry);
        const pg = new T.Group(); pg.position.set(px, 0, pz); pg.rotation.y = ry; scene.add(pg);
        const hw = D / 2 + FRAME_T + 0.35, ph = y + D / 2 + 0.7;
        [-hw, hw].forEach(dx => put(pg, new T.Mesh(cyl(0.13, 0.16, ph, 7), post), dx, ph / 2, -0.3));
        put(pg, new T.Mesh(bx(hw * 2 + 0.9, 0.22, 0.34), post), 0, ph, -0.3);
        put(pg, new T.Mesh(bx(hw * 2 + 0.3, 0.14, 0.34), post), 0, 0.5, -0.3);
        [-hw, hw].forEach(dx => colliders.push({ x: px + Math.cos(ry) * dx, z: pz - Math.sin(ry) * dx, r: 0.35 }));
      });
    })();
    /* flower-road garden: a ring of posts with a picture on each side (24 frames), open to the south */
    (function () {
      const stone = L(0xd8cfba), post = L(0x6b4a2f), C = GARD2;
      flat(new T.CircleGeometry(9, 48), stone, C.x, 0.03, C.z);
      flat(new T.RingGeometry(9, 9.5, 48), L(0xa89f90), C.x, 0.035, C.z);
      flat(new T.RingGeometry(C.R - 3.5, C.R + 3.5, 64), stone, C.x, 0.03, C.z);
      flat(new T.RingGeometry(C.R - 4, C.R - 3.5, 64), L(0xa89f90), C.x, 0.035, C.z); flat(new T.RingGeometry(C.R + 3.5, C.R + 4, 64), L(0xa89f90), C.x, 0.035, C.z);
      flat(new T.PlaneGeometry(4.4, C.r + 6), stone, C.x, 0.03, C.z + (C.r + 6) / 2 - 3);
      const ped = new T.Group(); ped.position.set(C.x, 0, C.z); scene.add(ped);
      put(ped, new T.Mesh(cyl(1.5, 1.8, 1.4, 12), plaster2), 0, 0.7, 0); put(ped, new T.Mesh(bx(2.4, 0.3, 2.4), plaster), 0, 1.55, 0);
      const ring = makeRing(2.1); ring.position.y = 1.7; ped.add(ring); colliders.push({ x: C.x, z: C.z, r: 2 });
      const SZ = ['m', 's', 'm', 's', 'l', 'm', 'm', 'l', 's', 'm', 's', 'm'], YC = { s: 2.5, m: 3.4, l: 5.2 }, R = C.R;
      const ORDER = SZ.map((z, i) => i).sort((p, q) => Math.abs(-145 + p * 290 / 11) - Math.abs(-145 + q * 290 / 11));   /* the frames nearest the way in (the north point) come first: works that have no frame of their own fill them first */
      ORDER.forEach(i => {
        const sz = SZ[i], a = (-145 + i * 290 / 11) * Math.PI / 180, px = C.x + Math.sin(a) * R, pz = C.z - Math.cos(a) * R, ry = Math.atan2(C.x - px, C.z - pz), y = YC[sz], D = FD[sz];
        const nx = Math.sin(ry), nz = Math.cos(ry);
        addSlot('orchard', sz, px + nx * 0.16, y, pz + nz * 0.16, ry);                      /* faces the plaza */
        addSlot('orchard', sz, px - nx * 0.16, y, pz - nz * 0.16, ry + Math.PI);            /* faces outwards */
        const pg = new T.Group(); pg.position.set(px, 0, pz); pg.rotation.y = ry; scene.add(pg);
        const hw = D / 2 + FRAME_T + 0.35, ph = y + D / 2 + 0.7;
        [-hw, hw].forEach(dx => put(pg, new T.Mesh(cyl(0.13, 0.16, ph, 7), post), dx, ph / 2, 0));
        put(pg, new T.Mesh(bx(hw * 2 + 0.9, 0.22, 0.5), post), 0, ph, 0);
        put(pg, new T.Mesh(bx(hw * 2 + 0.3, 0.14, 0.5), post), 0, 0.5, 0);
        [-hw, hw].forEach(dx => colliders.push({ x: px + Math.cos(ry) * dx, z: pz - Math.sin(ry) * dx, r: 0.35 }));
      });
    })();
    /* garden polish: the stone road now reaches each ring walk and runs on to the middle; kerbs along the road, a gate with the garden's name where you walk in,
       lanterns that glow at night, benches facing the pictures, and clipped trees on the first garden's lawn */
    (function () {
      const stone = L(0xd8cfba), kerb = L(0xa89f90), wood = L(0x6b4a2f), iron = L(0x3b3f47), leafA = L(0x3f8f45), leafB = L(0x5aa84f), X = GARD.x;
      const n1 = GARD.z - GARD.R - 4, s1 = GARD.z + GARD.R + 4, n2 = GARD2.z - GARD2.R - 3.5;
      const road = (z0, z1, w) => { flat(new T.PlaneGeometry(w, z1 - z0), stone, X, 0.03, (z0 + z1) / 2); [-1, 1].forEach(k => flat(new T.PlaneGeometry(0.45, z1 - z0), kerb, X + k * (w / 2 + 0.2), 0.034, (z0 + z1) / 2)); };
      road(112, n1 + 0.3, 5); road(s1 - 0.3, n2 + 0.3, 5);
      flat(new T.PlaneGeometry(4, GARD.R - 4 - 11), stone, X, 0.03, GARD.z - (11 + GARD.R - 4) / 2);                     /* north spokes: from the gate straight to the statue */
      flat(new T.PlaneGeometry(4.4, GARD2.R - 3.5 - 9), stone, X, 0.03, GARD2.z - (9 + GARD2.R - 3.5) / 2);
      const gcv = document.createElement('canvas'); gcv.width = gcv.height = 64; const g2 = gcv.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,226,150,1)'); gr.addColorStop(0.35, 'rgba(255,200,110,0.45)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
      const glowM = new T.SpriteMaterial({ map: new T.CanvasTexture(gcv), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 }), paneM = new T.MeshBasicMaterial({ color: 0xfff1c4 });
      function lantern(x, z) {
        at(new T.Mesh(cyl(0.3, 0.36, 0.25, 8), iron), x, 0.12, z); at(new T.Mesh(cyl(0.11, 0.16, 3.6, 8), iron), x, 1.8, z);
        at(new T.Mesh(bx(0.6, 0.7, 0.6), paneM), x, 3.95, z).userData.noShadow = true;
        at(new T.Mesh(new T.ConeGeometry(0.62, 0.45, 4), iron), x, 4.52, z).rotation.y = Math.PI / 4;
        const sp = new T.Sprite(glowM); sp.scale.set(7, 7, 1); sp.position.set(x, 3.95, z); scene.add(sp);
        colliders.push({ x: x, z: z, r: 0.35 });
      }
      atmHooks.push(A => { glowM.opacity = 0.85 * A.night; glowM.visible = A.night > 0.03; paneM.color.setHex(0xfff1c4).multiplyScalar(0.6 + 0.4 * A.night); });
      for (let z = 124, k = 0; z < n1 - 8; z += 14, k++) lantern(X + (k % 2 ? 4.3 : -4.3), z);
      for (let z = s1 + 5, k = 0; z < n2 - 4; z += 12, k++) lantern(X + (k % 2 ? 4.3 : -4.3), z);
      function gate(G, zEdge, name) {
        [-3.6, 3.6].forEach(dx => { at(new T.Mesh(cyl(0.24, 0.3, 5.4, 8), wood), X + dx, 2.7, zEdge); at(new T.Mesh(bx(0.9, 0.3, 0.9), kerb), X + dx, 0.15, zEdge); colliders.push({ x: X + dx, z: zEdge, r: 0.5 }); });
        at(new T.Mesh(bx(8.6, 0.34, 0.5), wood), X, 5.3, zEdge); at(new T.Mesh(bx(7.6, 0.24, 0.4), wood), X, 4.6, zEdge);
        const pl = makeNamePlate(name); pl.sprite.scale.set(6.4, 1.6, 1); pl.sprite.position.set(X, 6.5, zEdge); scene.add(pl.sprite);
      }
      gate(GARD, n1 - 1.2, '야외 전시 정원'); gate(GARD2, n2 - 1.2, '꽃길 정원');
      [GARD, GARD2].forEach((G, gi) => {
        const ro = G.R + (gi ? 5 : 5.5);
        [0.5, 2.5, 4.5, 6.5, 8.5, 10.5].forEach(i => { const a = (-145 + i * 290 / 11) * Math.PI / 180; lantern(G.x + Math.sin(a) * ro, G.z - Math.cos(a) * ro); });
        [-163, 163].forEach(d => { const a = d * Math.PI / 180; lantern(G.x + Math.sin(a) * G.R, G.z - Math.cos(a) * G.R); });                    /* two more where the ring opens to the south */
        [-118, -52, 52, 118].forEach(d => { const a = d * Math.PI / 180, rb = G.R - 8.5; outBench(G.x + Math.sin(a) * rb, G.z - Math.cos(a) * rb, -a); });   /* sit and look at the pictures */
      });
      [-150, -90, -30, 30, 90, 150].forEach(d => {                                                                             /* clipped trees round the statue */
        const a = d * Math.PI / 180, x = GARD.x + Math.sin(a) * 17, z = GARD.z - Math.cos(a) * 17;
        at(new T.Mesh(cyl(1.5, 1.7, 0.5, 10), kerb), x, 0.25, z); at(new T.Mesh(cyl(0.22, 0.28, 2.2, 7), wood), x, 1.5, z);
        at(new T.Mesh(new T.IcosahedronGeometry(1.7, 1), leafA), x, 3.4, z); at(new T.Mesh(new T.IcosahedronGeometry(1.15, 1), leafB), x, 5.3, z);
        colliders.push({ x: x, z: z, r: 1.6 });
      });
      /* ---- garden renewal: festoon lights from clipped tree to clipped tree and two fountains in the first garden, flower borders round its statue;
              a tunnel of rose arches over the way in to the second garden. One instanced mesh for every leaf and bloom, one for the bulbs, one Points for their glow ---- */
      {
        const BL = [], BUD = [], bcol = [0xffd27a, 0xff9db8, 0x9fd8ff, 0xfff3c4, 0xb7f0a8], wireM = new T.LineBasicMaterial({ color: 0x3b3f47 });
        const RO = [0xff7fa8, 0xe23b4e, 0xffffff, 0xffd9a0, 0xff9db8], LF = [0x3f8f45, 0x5aa84f, 0x357a3c];
        const wire = pts => scene.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), wireM));
        const angs = [-150, -90, -30, 30, 90, 150].map(d => d * Math.PI / 180);
        angs.forEach((a0, i) => {
          const a1 = angs[(i + 1) % 6], x0 = GARD.x + Math.sin(a0) * 17, z0 = GARD.z - Math.cos(a0) * 17, x1 = GARD.x + Math.sin(a1) * 17, z1 = GARD.z - Math.cos(a1) * 17, pts = [];
          for (let k = 0; k <= 22; k++) { const t = k / 22, y = 5.3 - 1.5 * 4 * t * (1 - t), x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; pts.push(new T.Vector3(x, y, z)); if (k > 0 && k < 22) BL.push({ x: x, y: y - 0.16, z: z, c: bcol[(k + i) % 5] }); }
          wire(pts);
        });
        [-90, 90].forEach(d => {                                                                   /* a tiered fountain east and west of the statue */
          const x = GARD.x + Math.sin(d * Math.PI / 180) * 24.5, z = GARD.z, wat = new T.MeshLambertMaterial({ color: 0x74c8ea, transparent: true, opacity: 0.86 });
          at(new T.Mesh(cyl(2.6, 2.8, 0.7, 16), stone), x, 0.35, z); flat(new T.CircleGeometry(2.35, 20), wat, x, 0.72, z);
          at(new T.Mesh(cyl(0.3, 0.42, 1.9, 8), stone), x, 1.6, z); at(new T.Mesh(cyl(1.15, 0.35, 0.35, 12), stone), x, 2.55, z); flat(new T.CircleGeometry(1.05, 14), wat, x, 2.74, z);
          at(new T.Mesh(new T.SphereGeometry(0.28, 8, 6), kerb), x, 3.0, z); colliders.push({ x: x, z: z, r: 2.9 });
          const N = 44, g = new T.BufferGeometry(), pa = new Float32Array(N * 3); g.setAttribute('position', new T.BufferAttribute(pa, 3));
          const dr = new T.Points(g, new T.PointsMaterial({ color: 0xe8f8ff, size: 0.13, transparent: true, opacity: 0.9, depthWrite: false })); dr.frustumCulled = false; dr.userData.noLos = true; scene.add(dr);
          anim.push((dt, t) => { if (Math.hypot(pos.x - x, pos.z - z) > 90) return; for (let k = 0; k < N; k++) { const u = (t * 0.55 + k / N * 7.13) % 1, a = k * 2.399, r = 0.15 + 1.75 * u; pa[k * 3] = x + Math.cos(a) * r; pa[k * 3 + 1] = 3.0 + 2.2 * u - 4.5 * u * u; pa[k * 3 + 2] = z + Math.sin(a) * r; } g.attributes.position.needsUpdate = true; });
        });
        for (let k = 0; k < 4; k++) {                                                              /* flower borders round the statue, open at the four ways in */
          const psi = Math.PI / 4 + k * Math.PI / 2 - 0.55, m = new T.Mesh(new T.TorusGeometry(13.6, 0.8, 5, 14, 1.1).rotateX(-Math.PI / 2), leafA); m.rotation.y = psi; m.scale.y = 0.55; m.position.set(GARD.x, 0.12, GARD.z); m.userData.noShadow = true; scene.add(m);
          for (let j = 0; j < 46; j++) { const u = psi + 0.03 + rnd() * 1.04, r = 13.6 + (rnd() - 0.5) * 1.1; BUD.push({ x: GARD.x + Math.cos(u) * r, y: 0.62 + rnd() * 0.2, z: GARD.z - Math.sin(u) * r, s: 0.24 + rnd() * 0.1, c: RO[(rnd() * 5) | 0] }); }
        }
        const zA = [], gz0 = n2 + 2.4;                                                             /* the rose tunnel */
        for (let z = gz0; z < GARD2.z - 10.5; z += 3.5) zA.push(z);
        zA.forEach((z, i) => {
          [-2.7, 2.7].forEach(dx => { at(new T.Mesh(cyl(0.11, 0.14, 3.2, 6), iron), X + dx, 1.6, z); colliders.push({ x: X + dx, z: z, r: 0.3 }); });
          at(new T.Mesh(new T.TorusGeometry(2.7, 0.09, 5, 14, Math.PI), iron), X, 3.2, z);
          for (let j = 0; j < 30; j++) {
            const q = rnd() * (Math.PI + 4.2), leaf = j % 3 !== 0; let x, y;
            if (q < 2.1) { x = -2.7; y = 0.7 + q * 1.2; } else if (q > Math.PI + 2.1) { x = 2.7; y = 0.7 + (q - Math.PI - 2.1) * 1.2; } else { const a = q - 2.1; x = -Math.cos(a) * 2.7; y = 3.2 + Math.sin(a) * 2.7; }
            BUD.push({ x: X + x + (rnd() - 0.5) * 0.5, y: y + (rnd() - 0.5) * 0.3, z: z + (rnd() - 0.5) * 0.7, s: leaf ? 0.34 + rnd() * 0.16 : 0.22 + rnd() * 0.1, c: leaf ? LF[(rnd() * 3) | 0] : RO[(rnd() * 5) | 0] });
          }
          if (i) [-1, 0, 1].forEach(k => { const a = Math.PI / 2 + k * 0.9, x = X + Math.cos(a) * 2.7, y = 3.2 + Math.sin(a) * 2.7; at(new T.Mesh(bx(0.07, 0.07, 3.5), iron), x, y, z - 1.75); for (let j = 1; j < 5; j++) BL.push({ x: x, y: y - 0.18, z: z - j * 0.7, c: bcol[(j + i + k + 5) % 5] }); });
        });
        const bud = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0xffffff }), BUD.length), o = new T.Object3D(), c = new T.Color();
        BUD.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.rotation.set(rnd() * 3, rnd() * 3, 0); o.scale.setScalar(b.s); o.updateMatrix(); bud.setMatrixAt(i, o.matrix); bud.setColorAt(i, c.setHex(b.c)); });
        bud.frustumCulled = false; bud.userData.noLos = true; scene.add(bud);
        const bulbM = new T.MeshBasicMaterial({ color: 0xffffff }), bulb = new T.InstancedMesh(new T.SphereGeometry(0.13, 6, 5), bulbM, BL.length), gp = new Float32Array(BL.length * 3), gc = new Float32Array(BL.length * 3);
        o.rotation.set(0, 0, 0); o.scale.setScalar(1);
        BL.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.updateMatrix(); bulb.setMatrixAt(i, o.matrix); bulb.setColorAt(i, c.setHex(b.c)); gp.set([b.x, b.y, b.z], i * 3); gc.set([c.r, c.g, c.b], i * 3); });
        bulb.frustumCulled = false; bulb.userData.noLos = bulb.userData.noShadow = true; bulb.castShadow = false; scene.add(bulb);
        const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(gp, 3)); gg.setAttribute('color', new T.BufferAttribute(gc, 3));
        const halo = new T.Points(gg, new T.PointsMaterial({ map: glowM.map, size: 1.9, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); halo.frustumCulled = false; halo.userData.noLos = true; scene.add(halo);
        atmHooks.push(A => { bulbM.color.setScalar(0.62 + 0.38 * A.night); halo.material.opacity = 0.9 * A.night; halo.visible = A.night > 0.03; });
        window.__gard = { bulbs: BL.length, buds: BUD.length, arches: zA.length };
      }
      /* ---- the garden walk: one paved flagstone path from the museum's east door, along the lawn and down the south road to the garden gate,
              with flower beds on both sides, lanterns, benches, a flowered arch and signposts ---- */
      const fc = document.createElement('canvas'); fc.width = fc.height = 256; const fq = fc.getContext('2d');
      fq.fillStyle = '#7d7a66'; fq.fillRect(0, 0, 256, 256);                                                                 /* mossy earth between the stones */
      { let sd = 5; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
        for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {                                                            /* running-bond flagstones with rounded, uneven corners, each its own weathered tone */
          const w = 256 / 3, x0 = c * w + (r % 2 ? w / 2 : 0) - w / 2, sh = 196 + Math.floor(rr() * 40), wm = rr() * 14, j = () => 2 + rr() * 5, y0 = r * 64, q = [j(), j(), j(), j(), j(), j(), j(), j()];
          [x0, x0 + 256].forEach(xx => { const g2 = fq.createLinearGradient(xx, y0, xx + w, y0 + 64); g2.addColorStop(0, 'rgb(' + (sh + 8) + ',' + Math.round(sh - 2 + wm * 0.2) + ',' + (sh - 30) + ')'); g2.addColorStop(1, 'rgb(' + (sh - 14) + ',' + (sh - 22) + ',' + (sh - 46) + ')'); fq.fillStyle = g2;
            fq.beginPath(); fq.moveTo(xx + q[0] + 8, y0 + q[1]); fq.lineTo(xx + w - q[2] - 8, y0 + q[3]); fq.quadraticCurveTo(xx + w - q[2], y0 + q[3], xx + w - q[2], y0 + q[3] + 8); fq.lineTo(xx + w - q[4], y0 + 64 - q[5] - 8); fq.quadraticCurveTo(xx + w - q[4], y0 + 64 - q[5], xx + w - q[4] - 8, y0 + 64 - q[5]); fq.lineTo(xx + q[6] + 8, y0 + 64 - q[7]); fq.quadraticCurveTo(xx + q[6], y0 + 64 - q[7], xx + q[6], y0 + 64 - q[7] - 8); fq.lineTo(xx + q[0], y0 + q[1] + 8); fq.quadraticCurveTo(xx + q[0], y0 + q[1], xx + q[0] + 8, y0 + q[1]); fq.fill(); }); }
        for (let i = 0; i < 900; i++) { fq.fillStyle = rr() < 0.5 ? 'rgba(60,54,40,0.14)' : 'rgba(255,248,226,0.16)'; fq.fillRect(rr() * 256, rr() * 256, 1 + rr() * 2, 1 + rr() * 2); }   /* pitting and flecks */
        for (let i = 0; i < 26; i++) { fq.fillStyle = 'rgba(86,112,62,0.22)'; fq.beginPath(); fq.arc(rr() * 256, Math.round(rr() * 4) * 64 + (rr() - 0.5) * 8, 3 + rr() * 6, 0, 6.2832); fq.fill(); } }   /* moss creeping out of the joints */
      const ft = new T.CanvasTexture(fc); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.anisotropy = 4;
      const WALK = 4.4, curbM = new T.MeshLambertMaterial({ color: 0x9c9384 });
      function walkway(x1, z1, x2, z2) {
        const len = Math.hypot(x2 - x1, z2 - z1), g = new T.Group(), tx = ft.clone(); tx.needsUpdate = true; tx.repeat.set(WALK / 4.4, len / 4.4);
        const m = new T.Mesh(new T.PlaneGeometry(WALK, len), new T.MeshLambertMaterial({ map: tx })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m);
        [-1, 1].forEach(k => { const c = new T.Mesh(new T.PlaneGeometry(0.4, len), curbM); c.rotation.x = -Math.PI / 2; c.position.set(k * (WALK / 2 + 0.2), 0.004, 0); g.add(c); });
        g.position.set((x1 + x2) / 2, 0.046, (z1 + z2) / 2); g.rotation.y = Math.atan2(x2 - x1, z2 - z1); scene.add(g);
      }
      const WZ = 92, ZW = 0;
      walkway(RM.hx + 0.5, ZW, WZ - WALK / 2, ZW);                      /* east door -> the corner */
      walkway(WZ, ZW + WALK / 2, WZ, n1 - 0.3);                          /* the corner -> the garden gate (over the old strip and road) */
      flat(new T.CircleGeometry(WALK / 2 + 0.2, 20), curbM, WZ, 0.05, ZW); flat(new T.CircleGeometry(WALK / 2, 20), stone, WZ, 0.052, ZW);
      /* flower beds: a low green mound with bright flowers, in pairs along both sides */
      const FN = [], FCOL = [0xe84b4b, 0xf2c14e, 0xff8fb1, 0xc79bff, 0xffffff, 0xff7a59, 0x4a8fd8];
      function bed(x, z, len, alongX) {
        at(new T.Mesh(bx(alongX ? len : 1.5, 0.45, alongX ? 1.5 : len), L(0x4f9a4a)), x, 0.22, z).userData.noShadow = true;
        for (let i = 0; i < Math.round(len * 1.6); i++) { const u = (rnd() - 0.5) * len, v = (rnd() - 0.5) * 1.2; FN.push({ x: x + (alongX ? u : v), z: z + (alongX ? v : u), y: 0.6 + rnd() * 0.5, c: FCOL[Math.floor(rnd() * FCOL.length)] }); }
      }
      for (let x = RM.hx + 6; x < WZ - 8; x += 9) [-1, 1].forEach(k => bed(x, ZW + k * 3.6, 4.5, true));
      for (let z = ZW + 9; z < n1 - 6; z += 9) [-1, 1].forEach(k => { if (z > 100 && z < 124) return; bed(WZ + k * 3.6, z, 4.5, false); });
      const fh = new T.InstancedMesh(new T.IcosahedronGeometry(0.26, 0), new T.MeshLambertMaterial({ color: 0xffffff }), FN.length), fo = new T.Object3D(), fcl = new T.Color();
      fh.frustumCulled = false; FN.forEach((f, i) => { fo.position.set(f.x, f.y + 0.2, f.z); fo.updateMatrix(); fh.setMatrixAt(i, fo.matrix); fh.setColorAt(i, fcl.setHex(f.c)); }); scene.add(fh);
      /* lanterns, benches */
      for (let x = RM.hx + 10, k = 0; x < WZ - 6; x += 12, k++) lantern(x, ZW - 3.4);   /* north side only: the atelier hut and its easels are on the south side */
      for (let z = ZW + 13, k = 0; z < 110; z += 13, k++) lantern(WZ + (k % 2 ? 3.4 : -3.4), z);
      [30, 66, 96].forEach((z, i) => outBench(WZ + (i % 2 ? -5.4 : 5.4), z, i % 2 ? -Math.PI / 2 : Math.PI / 2));
      outBench(64, ZW - 5.6, Math.PI);
      /* a wooden arch hung with flowers where the path turns south, with the name of the garden */
      [-3.2, 3.2].forEach(dx => { at(new T.Mesh(cyl(0.22, 0.28, 5.2, 8), wood), WZ + dx, 2.6, 14); at(new T.Mesh(bx(0.9, 0.3, 0.9), kerb), WZ + dx, 0.15, 14); colliders.push({ x: WZ + dx, z: 14, r: 0.5 }); });
      at(new T.Mesh(bx(8.2, 0.34, 0.5), wood), WZ, 5.2, 14);
      for (let i = 0; i < 24; i++) { const u = -3.6 + i * 0.31; at(new T.Mesh(new T.IcosahedronGeometry(0.28, 0), L(FCOL[i % FCOL.length])), WZ + u, 4.95 + (i % 3) * 0.08, 14 + (i % 2 ? 0.18 : -0.18)).userData.noShadow = true; }
      { const pl = makeNamePlate('🌼 야외 전시 정원 가는 길'); pl.sprite.scale.set(7, 1.7, 1); pl.sprite.position.set(WZ, 6.5, 14); scene.add(pl.sprite); }
      /* a signpost at the museum door */
      at(new T.Mesh(cyl(0.16, 0.2, 4.2, 8), wood), RM.hx + 3.2, 2.1, ZW - 3.4);
      { const pl = makeNamePlate('야외 전시 정원 →'); pl.sprite.scale.set(5.4, 1.35, 1); pl.sprite.position.set(RM.hx + 3.2, 4.8, ZW - 3.4); scene.add(pl.sprite); }
      /* the climb: the highest point of the foothills near the valley is the summit; red-and-white marker posts lead up to it */
      { let bh = -1;
        for (let x = 62; x <= 122; x += 1) for (let z = -124; z <= -97; z += 1) { const h = footH(x, z) - Math.abs(x - 92) * 0.05; if (h > bh) { bh = h; SUMMIT.x = x; SUMMIT.z = z; SUMMIT.h = footH(x, z); } }
        /* a real forest on the foothills: pines high up, broad-leaved trees (some turning autumn colours) lower down, and boulders */
      { const R = mulberry32(5150), mergeG = gs => { const P = [], Nn = []; gs.forEach(g => { const q = g.index ? g.toNonIndexed() : g; for (let i = 0; i < q.attributes.position.array.length; i++) { P.push(q.attributes.position.array[i]); Nn.push(q.attributes.normal.array[i]); } }); const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); return o; };
        const pineG = mergeG([new T.ConeGeometry(1.5, 3.2, 7).translate(0, 2.6, 0), new T.ConeGeometry(1.1, 2.6, 7).translate(0, 4.4, 0), new T.ConeGeometry(0.7, 2.0, 7).translate(0, 5.9, 0)]);
        const broadG = mergeG([new T.IcosahedronGeometry(1.6, 0).translate(0, 3.4, 0), new T.IcosahedronGeometry(1.15, 0).translate(0.9, 2.7, 0.3), new T.IcosahedronGeometry(1.05, 0).translate(-0.8, 4.0, -0.3)]);
        const NT = HI ? 1500 : 650, pines = [], broads = [], rocks = [];
        const trail = (x, z) => { const x0 = 92, z0 = -97, dx = SUMMIT.x - x0, dz = SUMMIT.z - z0, t2 = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - x0 - dx * t2, z - z0 - dz * t2); };
        for (let k = 0; k < NT * 5 && pines.length + broads.length < NT; k++) {
          const x = -32 + R() * 262, z = -126 + R() * 36, h = footH(x, z);
          if (h < 0.7 || h > 14 || Math.hypot(x - SUMMIT.x, z - SUMMIT.z) < 5 || trail(x, z) < 2.4) continue;
          if (Math.abs(x) < GGR + 10 && z < GGS + 8 && z > GGZ - 14) continue;
          (h < 5.5 && R() < 0.7 ? broads : pines).push([x, h - 0.2, z, (0.8 + R() * 0.8) * (1 - h / 24), R() * 6.3, R()]);
        }
        for (let k = 0; k < 160; k++) { const x = -20 + R() * 240, z = -126 + R() * 36, h = footH(x, z); if (h > 0.5 && trail(x, z) > 2 && Math.hypot(x - SUMMIT.x, z - SUMMIT.z) > 4) rocks.push([x, h - 0.1, z, 0.4 + R() * 1.2, R() * 6]); }
        const dm2 = new T.Object3D(), cc = new T.Color();
        const mk = (geo, list, pal, y0) => { if (!list.length) return null; const im = new T.InstancedMesh(geo, windify(new T.MeshLambertMaterial({ color: 0xffffff }), 0.045, 1.2), list.length); list.forEach((q, i) => { dm2.position.set(q[0], q[1], q[2]); dm2.rotation.set(0, q[4], 0); dm2.scale.set(q[3], q[3] * (0.9 + q[5] * 0.4), q[3]); dm2.updateMatrix(); im.setMatrixAt(i, dm2.matrix); im.setColorAt(i, cc.setHex(pal[Math.floor(q[5] * 997) % pal.length]).multiplyScalar(0.9 + (q[5] * 7 % 1) * 0.2)); }); im.frustumCulled = false; im.userData.noShadow = true; scene.add(im); FORM.push(im); return im; };
        mk(pineG, pines, [0x2f6b3d, 0x255a35, 0x3d7a46, 0x1f5030], 0);
        mk(broadG, broads, [0x5aa04a, 0x7bb85a, 0x5aa04a, 0xc9a23c, 0xd9822b, 0xc8503a, 0x8bbf4f], 0);
        const tr = pines.concat(broads), trunk = new T.InstancedMesh(new T.CylinderGeometry(0.16, 0.24, 2.6, 5).translate(0, 1.3, 0), new T.MeshLambertMaterial({ color: 0x6b4a2f }), tr.length);
        tr.forEach((q, i) => { dm2.position.set(q[0], q[1], q[2]); dm2.rotation.set(0, 0, 0); dm2.scale.set(q[3], q[3], q[3]); dm2.updateMatrix(); trunk.setMatrixAt(i, dm2.matrix); }); trunk.frustumCulled = false; trunk.userData.noShadow = true; scene.add(trunk); FORM.push(trunk);
        const rk = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0xffffff }), rocks.length);
        rocks.forEach((q, i) => { dm2.position.set(q[0], q[1] + q[3] * 0.3, q[2]); dm2.rotation.set(q[4], q[4] * 2, 0); dm2.scale.set(q[3] * 1.3, q[3], q[3] * 1.1); dm2.updateMatrix(); rk.setMatrixAt(i, dm2.matrix); rk.setColorAt(i, cc.setHex(i % 3 ? 0x8a8680 : 0x77726c)); }); rk.frustumCulled = false; rk.userData.noShadow = true; scene.add(rk); FORM.push(rk);
        /* forest floor: bushes, ferns, fallen logs, stumps and mossy boulders so the ground is never bare */
        const flr = (n, geo, pal, sc0, sc1, hmin, hmax, mat, lay) => { const ls = []; for (let k = 0; k < n * 6 && ls.length < n; k++) { const x = -30 + R() * 262, z = -126 + R() * 36, h = footH(x, z); if (h < hmin || h > hmax || trail(x, z) < 1.8 || Math.hypot(x - SUMMIT.x, z - SUMMIT.z) < 4) continue; if (Math.abs(x) < GGR + 10 && z < GGS + 8 && z > GGZ - 14) continue; ls.push([x, h, z, sc0 + R() * (sc1 - sc0), R() * 6.3, R()]); }
          if (!ls.length) return; const im = new T.InstancedMesh(geo, windify(mat || new T.MeshLambertMaterial({ color: 0xffffff }), 0.18, 0.1), ls.length); ls.forEach((q, i) => { dm2.position.set(q[0], q[1] + (lay || 0) * q[3], q[2]); dm2.rotation.set(0, q[4], 0); dm2.scale.set(q[3], q[3], q[3]); dm2.updateMatrix(); im.setMatrixAt(i, dm2.matrix); im.setColorAt(i, cc.setHex(pal[Math.floor(q[5] * 997) % pal.length]).multiplyScalar(0.85 + q[5] * 0.3)); }); im.frustumCulled = false; im.userData.noShadow = true; scene.add(im); FORM.push(im); };
        const bushG = mergeG([new T.IcosahedronGeometry(0.7, 0).translate(0, 0.45, 0), new T.IcosahedronGeometry(0.5, 0).translate(0.6, 0.3, 0.2), new T.IcosahedronGeometry(0.45, 0).translate(-0.5, 0.3, -0.2)]);
        const fernG = mergeG([0, 1, 2, 3, 4, 5].map(i => new T.ConeGeometry(0.16, 1.5, 4).translate(0, 0.75, 0).rotateZ(1.0).rotateY(i * 1.047 + 0.3)));
        const logG = new T.CylinderGeometry(0.28, 0.32, 3.2, 7).rotateZ(Math.PI / 2), stumpG = new T.CylinderGeometry(0.4, 0.5, 0.55, 8);
        flr(HI ? 520 : 220, bushG, [0x4f8f3e, 0x6aa84a, 0x3f7a3a, 0x8a9a3a, 0xb4533a], 0.9, 1.9, 0.6, 12, null, 0);
        flr(HI ? 760 : 320, fernG, [0x4c9a47, 0x62b04f, 0x3e8a45, 0x7aba52], 0.9, 1.7, 0.6, 12, new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), 0);
        flr(HI ? 60 : 26, logG, [0x6b4a2f, 0x5a3f28, 0x7a5a3c], 0.9, 1.5, 0.6, 12, null, 0.25);
        flr(HI ? 70 : 30, stumpG, [0x7a5a3c, 0x6b4a2f], 0.8, 1.6, 0.6, 12, null, 0.25);
        flr(HI ? 110 : 50, new T.IcosahedronGeometry(1, 0).scale(1.3, 0.8, 1.1), [0x5f8a4a, 0x6f9a52, 0x567a45], 0.5, 1.5, 0.6, 14, null, 0.15);
        flr(HI ? 260 : 110, new T.SphereGeometry(0.16, 6, 5).translate(0, 0.25, 0), [0xff5a7a, 0xffd23a, 0xffffff, 0xc07aff, 0xff8a3a], 0.8, 1.6, 0.6, 9, null, 0);
      }
        const sy = Math.max(0, SUMMIT.h) + 0.1, redM = L(0xd9342b), whiteM = L(0xffffff), flagC = document.createElement('canvas'); flagC.width = 256; flagC.height = 160;
        const fg = flagC.getContext('2d'); fg.fillStyle = '#d9342b'; fg.fillRect(0, 0, 256, 160); fg.fillStyle = '#fff'; fg.font = '700 54px "Gamja Flower","Noto Sans KR",sans-serif'; fg.textAlign = 'center'; fg.textBaseline = 'middle'; fg.fillText('도토리봉', 128, 62); fg.font = '700 34px "Gamja Flower","Noto Sans KR",sans-serif'; fg.fillText('⛰ ' + Math.round(SUMMIT.h * 12) + ' m', 128, 116);
        const flag = new T.Mesh(new T.PlaneGeometry(2.6, 1.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(flagC), side: T.DoubleSide })); flag.userData.noShadow = true;
        at(new T.Mesh(cyl(0.08, 0.1, 5, 6), wood), SUMMIT.x, sy + 2.5, SUMMIT.z); at(flag, SUMMIT.x + 1.4, sy + 4.1, SUMMIT.z); anim.push((dt, t) => { flag.rotation.y = Math.sin(t * 2.2) * 0.25; });
        [[0.9, 0.5, 0.4, 1.0], [-0.7, 0.3, 0.7, 0.8], [0.1, 1.0, -0.8, 0.6]].forEach(c => { const st = at(new T.Mesh(new T.IcosahedronGeometry(c[3], 0), L(0x9a9690)), SUMMIT.x + c[0], sy + c[1] - 0.3, SUMMIT.z + c[2]); st.scale.y = 0.7; });
        colliders.push({ x: SUMMIT.x + 0.4, z: SUMMIT.z + 0.3, r: 1.3 });
        { const pl = makeNamePlate('⛰ 도토리봉 정상'); pl.sprite.scale.set(5.4, 1.35, 1); pl.sprite.position.set(SUMMIT.x, sy + 6.2, SUMMIT.z); scene.add(pl.sprite); }
        const x0 = 92, z0 = -97, dx = SUMMIT.x - x0, dz = SUMMIT.z - z0, len = Math.hypot(dx, dz);
        for (let d = 6; d < len - 2; d += 6) {
          const x = x0 + dx / len * d + Math.sin(d * 0.9) * 1.2, z = z0 + dz / len * d, y = Math.max(0, footH(x, z)) + 0.1;
          at(new T.Mesh(cyl(0.08, 0.1, 1.5, 6), whiteM), x, y + 0.75, z); at(new T.Mesh(cyl(0.085, 0.105, 0.5, 6), redM), x, y + 1.15, z);
        }
        at(new T.Mesh(cyl(0.16, 0.2, 3.8, 8), wood), 88.5, 1.9, -97.5);
        { const pl = makeNamePlate('⛰ 도토리봉 등산로 →'); pl.sprite.scale.set(6, 1.5, 1); pl.sprite.position.set(88.5, 4.4, -97.5); scene.add(pl.sprite); }
      }
    })();
    /* the way north: a dirt path from the viewpoint through the village gate, up the valley, and a snowfield under the peaks where it snows */
    (function () {
      const X = NORTH.x, SZ = NORTH.sz, SR = NORTH.sr, dirt = L(0xcdb894), snow = L(0xf7fbff), snowB = L(0xe6eef7), wood = L(0x6b4a2f), pineM = L(0x2f6a40);
      flat(new T.PlaneGeometry(3.6, 51), dirt, X, 0.032, -78.5);                                        /* viewpoint -> gate -> the foot of the valley */
      flat(new T.PlaneGeometry(3.6, 14), dirt, X, 0.032, -99); flat(new T.PlaneGeometry(4.2, 12), snowB, X, 0.034, -111);
      flat(new T.CircleGeometry(SR + 7, 40), snowB, X, 0.036, SZ); flat(new T.CircleGeometry(SR + 3.5, 40), snow, X, 0.04, SZ);
      for (let k = 0; k < 26; k++) {                                                                  /* loose patches of snow down the valley, thinner towards the village */
        const z = -96 - rnd() * 26, sd = rnd() < 0.5 ? -1 : 1, x = X + sd * (3 + rnd() * 7), r = 0.8 + rnd() * 2.2 * ((-96 - z) / 26 + 0.3);
        flat(new T.CircleGeometry(r, 9), rnd() < 0.5 ? snow : snowB, x, 0.035 + rnd() * 0.004, z);
      }
      for (let k = 0; k < 13; k++) {                                                                  /* snowy pines round the field, open to the south where you walk in */
        const a = (-125 + k * 250 / 12) * Math.PI / 180, r = SR + 1.5 + (k % 2) * 2.2, x = X + Math.sin(a) * r, z = SZ - Math.cos(a) * r, sc = 0.9 + rnd() * 0.5;
        at(new T.Mesh(cyl(0.22, 0.3, 1.4, 6), wood), x, 0.7, z);
        at(new T.Mesh(new T.ConeGeometry(2.0 * sc, 4.4 * sc, 7), pineM), x, 1.2 + 2.2 * sc, z); at(new T.Mesh(new T.ConeGeometry(1.25 * sc, 2.6 * sc, 7), snow), x, 1.2 + 3.8 * sc, z);
        colliders.push({ x: x, z: z, r: 0.9 });
      }
      { const x = X + 8, z = SZ - 6;                                                                  /* a snowman */
        at(new T.Mesh(new T.IcosahedronGeometry(1.0, 1), snow), x, 0.9, z); at(new T.Mesh(new T.IcosahedronGeometry(0.72, 1), snow), x, 2.2, z); at(new T.Mesh(new T.IcosahedronGeometry(0.5, 1), snow), x, 3.15, z);
        at(new T.Mesh(new T.ConeGeometry(0.1, 0.5, 6).rotateX(Math.PI / 2), L(0xf08a2a)), x, 3.15, z + 0.6); [-0.17, 0.17].forEach(d => at(new T.Mesh(bx(0.09, 0.09, 0.06), L(0x2a2420)), x + d, 3.3, z + 0.46));
        at(new T.Mesh(cyl(0.34, 0.34, 0.5, 10), L(0x2a2420)), x, 3.8, z); at(new T.Mesh(cyl(0.55, 0.55, 0.06, 12), L(0x2a2420)), x, 3.56, z);
        [-1, 1].forEach(d => { const arm = at(new T.Mesh(bx(1.3, 0.08, 0.08), wood), x + d * 1.1, 2.4, z); arm.rotation.z = d * 0.5; });
        colliders.push({ x: x, z: z, r: 1.1 });
      }
      outBench(X - 9, SZ + 4, 0); outBench(X + 9, SZ + 4, 0); sign('눈밭', X - 5.5, -113);
      /* the snowfield fills up: a frozen pond with penguins waddling round it, an igloo with a warm door, two little snowmen beside the big one, sleds, a campfire and lamps for the night */
      { const ice = new T.MeshLambertMaterial({ color: 0xbfe6f5 }), px = X, pz = SZ - 10.5; flat(new T.CircleGeometry(5.0, 28), snowB, px, 0.045, pz); flat(new T.CircleGeometry(4.5, 28), ice, px, 0.05, pz); flat(new T.RingGeometry(1.6, 1.68, 20, 1, 0.3, 2.2), snow, px - 0.6, 0.055, pz + 0.3); flat(new T.RingGeometry(2.6, 2.67, 24, 1, 3.4, 1.8), snow, px + 0.4, 0.055, pz - 0.2);
        const blk = L(0x2a2e38), wht = L(0xf6f2ea), org = L(0xf08a24), PG = [];
        for (let k = 0; k < 4; k++) { const g = new T.Group(), s = k === 3 ? 0.6 : 0.85 + k * 0.08; g.scale.setScalar(s); scene.add(g); g.userData.noLos = true;
          put(g, new T.Mesh(new T.SphereGeometry(0.55, 10, 8), blk), 0, 0.85, 0).scale.set(0.85, 1.35, 0.8); put(g, new T.Mesh(new T.SphereGeometry(0.42, 10, 8), wht), 0, 0.78, 0.2).scale.set(0.8, 1.25, 0.6);
          put(g, new T.Mesh(new T.SphereGeometry(0.36, 10, 8), blk), 0, 1.75, 0); put(g, new T.Mesh(new T.ConeGeometry(0.1, 0.3, 6).rotateX(Math.PI / 2), org), 0, 1.72, 0.42);
          [-1, 1].forEach(d => { put(g, new T.Mesh(bx(0.1, 0.75, 0.32), blk), d * 0.52, 0.95, 0).rotation.z = d * 0.25; put(g, new T.Mesh(bx(0.28, 0.07, 0.4), org), d * 0.2, 0.04, 0.12); });
          PG.push({ g: g, ph: k * 1.57, r: 6.2 + (k % 2) * 0.9, sp: 0.16 }); }
        anim.push((dt, t) => { if (pos.z > -80) return; PG.forEach((q, i) => { const a = q.ph + t * q.sp; q.g.position.set(px + Math.cos(a) * q.r, 0.05, pz + Math.sin(a) * q.r * 0.8); q.g.rotation.y = -a; q.g.rotation.z = 0.13 * Math.sin(t * 5 + i * 2); }); });
        const ix = X - 12, iz = SZ - 5;                                                             /* the igloo, its door towards the middle of the field */
        at(new T.Mesh(new T.SphereGeometry(3.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), snow), ix, 0, iz); const tn = at(new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 2.4, 10, 1, false, 0, Math.PI), snowB), ix + 3.2, 0, iz + 0.9); tn.rotation.set(0, 0, Math.PI / 2); tn.rotation.y = -0.28;
        const dr = at(new T.Mesh(new T.CircleGeometry(1.0, 12, 0, Math.PI), new T.MeshBasicMaterial({ color: 0xffb65a, fog: false })), ix + 4.42, 0, iz + 1.25); dr.rotation.y = Math.PI / 2 - 0.28; dr.userData.noShadow = true;
        for (let r = 0; r < 3; r++) { const rg = at(new T.Mesh(new T.TorusGeometry(3.32 * Math.cos(0.35 + r * 0.33), 0.03, 4, 22), snowB), ix, 3.32 * Math.sin(0.35 + r * 0.33), iz); rg.rotation.x = Math.PI / 2; }
        colliders.push({ x: ix, z: iz, r: 3.4 }, { x: ix + 3.2, z: iz + 0.9, r: 1.2 });
        [[X + 11.2, SZ - 3.2, 0.55], [X + 5.6, SZ - 8.6, 0.42]].forEach(q => { const s = q[2]; at(new T.Mesh(new T.IcosahedronGeometry(1.0 * s, 1), snow), q[0], 0.9 * s, q[1]); at(new T.Mesh(new T.IcosahedronGeometry(0.72 * s, 1), snow), q[0], 2.2 * s, q[1]); at(new T.Mesh(new T.IcosahedronGeometry(0.5 * s, 1), snow), q[0], 3.15 * s, q[1]);
          at(new T.Mesh(new T.ConeGeometry(0.1 * s, 0.5 * s, 6).rotateX(Math.PI / 2), L(0xf08a2a)), q[0], 3.15 * s, q[1] + 0.6 * s); at(new T.Mesh(cyl(0.52 * s, 0.52 * s, 0.3 * s, 10), L(s > 0.5 ? 0xd9342b : 0x2c6fc8)), q[0], 2.75 * s, q[1]); colliders.push({ x: q[0], z: q[1], r: 1.0 * s }); });
        [[X - 5.5, SZ + 9.5, 0.5, 0xd9342b], [X + 6, SZ + 9, -0.4, 0x2c6fc8]].forEach(q => { const g = new T.Group(); g.position.set(q[0], 0, q[1]); g.rotation.y = q[2]; scene.add(g); [-0.4, 0.4].forEach(d => { put(g, new T.Mesh(bx(0.08, 0.1, 2.3), wood), d, 0.12, 0); put(g, new T.Mesh(bx(0.08, 0.34, 0.08), wood), d, 0.3, 0.6); put(g, new T.Mesh(bx(0.08, 0.34, 0.08), wood), d, 0.3, -0.6); });
          put(g, new T.Mesh(bx(1.0, 0.09, 1.8), L(q[3])), 0, 0.5, 0); put(g, new T.Mesh(cyl(0.04, 0.04, 1.0, 5), wood), 0, 0.45, 1.25).rotation.z = Math.PI / 2; colliders.push({ x: q[0], z: q[1], r: 0.9 }); });
        campfire(X - 4, SZ + 3.6);
        const LP = [[X - 9, SZ + 12], [X + 9, SZ + 12], [X - 15, SZ + 1], [X + 15, SZ + 1]], HL = [[X - 4, 1.4, SZ + 3.6, 0xff9a3a], [ix + 4.6, 1.0, iz + 1.3, 0xffb65a]], pane = new T.MeshBasicMaterial({ color: 0xfff1c4 });
        LP.forEach(q => { at(new T.Mesh(cyl(0.1, 0.15, 3.4, 6), L(0x3b3f47)), q[0], 1.7, q[1]); at(new T.Mesh(bx(0.5, 0.6, 0.5), pane), q[0], 3.7, q[1]).userData.noShadow = true; at(new T.Mesh(new T.ConeGeometry(0.55, 0.45, 4), snow), q[0], 4.22, q[1]).rotation.y = Math.PI / 4; HL.push([q[0], 3.7, q[1], 0xffc878]); colliders.push({ x: q[0], z: q[1], r: 0.3 }); });
        nightHalos(HL, 8); window.__snow = { penguins: PG.length, lamps: LP.length }; }
      for (let i = 0; i < 3; i++) addEaselAt(X + (i - 1) * 7, SZ + 0.5, Math.PI / 2);                     /* paint the peaks from right under them */
      /* snowfall over the field: a column of flakes that only runs while you are up here */
      const FN = HI ? 420 : 160, fp = new Float32Array(FN * 3), fg = new T.BufferGeometry();
      for (let i = 0; i < FN; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * (SR + 14); fp[i * 3] = X + Math.cos(a) * r; fp[i * 3 + 1] = rnd() * 22; fp[i * 3 + 2] = SZ + Math.sin(a) * r; }
      fg.setAttribute('position', new T.BufferAttribute(fp, 3));
      const flakes = new T.Points(fg, new T.PointsMaterial({ color: 0xffffff, size: 0.3, transparent: true, opacity: 0.9, depthWrite: false, fog: false })); flakes.frustumCulled = false; flakes.visible = false; flakes.userData.noShadow = true; scene.add(flakes);
      anim.push((dt, t) => {
        const on = pos.z < -84 && pos.x > 40; flakes.visible = on; if (!on) return;
        for (let i = 0; i < FN; i++) { let y = fp[i * 3 + 1] - dt * (1.6 + (i % 5) * 0.25); if (y < 0) y += 22; fp[i * 3 + 1] = y; fp[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.25; }
        fg.attributes.position.needsUpdate = true;
      });
    })();
    /* animals that walk about: sheep, rabbits and deer on the field, ducks on the lake (the cows in the village are in the same list) */
    (function () {
      const mk = (x, z) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rnd() * 6.28; scene.add(g); return g; };
      const P = (g, geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.userData.noShadow = true; g.add(m); return m; };
      const leg = (g, mat, x, z, len, w) => P(g, bx(w, len, w).translate(0, -len / 2, 0), mat, x, len, z);
      const inRing = (hx, hz, hr) => (x, z) => Math.hypot(x - hx, z - hz) < hr && walkable(x, z) && !(Math.abs(x - SCULPT.x) < SCULPT.w / 2 + 2 && Math.abs(z - SCULPT.z) < SCULPT.d / 2 + 2) && !(Math.abs(x - ATELIER.x) < ATELIER.w / 2 + 2 && Math.abs(z - ATELIER.z) < ATELIER.d / 2 + 2) && !colliders.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 0.8);
      const wool = L(0xf3efe6), dark = L(0x3a3531), fur = L(0xd9c6ae), white = L(0xffffff), tan = L(0xb07a46), tanD = L(0x8a5a34), horn = L(0x6b4a2f), beak = L(0xf0a030), drake = L(0x2f6f4a), hen = L(0x9a7a56);
      [[60, 100], [63, 104], [57, 106], [66, 97], [61, 110]].forEach(q => {                           /* sheep */
        const g = mk(q[0], q[1]); P(g, bx(1.3, 0.8, 0.85), wool, 0, 0.9, 0); P(g, bx(0.2, 0.2, 0.2), wool, -0.7, 1.0, 0);
        const hd = new T.Group(); hd.position.set(0.7, 1.05, 0); g.add(hd); P(hd, bx(0.42, 0.4, 0.44), dark, 0.2, 0, 0); P(hd, bx(0.1, 0.12, 0.62), dark, 0.1, 0.12, 0);
        const legs = [[-0.45, 0.25], [-0.45, -0.25], [0.45, 0.25], [0.45, -0.25]].map(l => leg(g, dark, l[0], l[1], 0.55, 0.14));
        critters.push({ g: g, hd: hd, legs: legs, sp: 0.7, graze: 0.7, step: 3.6, wait: rnd() * 6, ph: rnd() * 6, ok: inRing(61, 103, 15) });
      });
      [[100, 78], [104, 74], [76, 100], [110, 150], [70, 182], [92, 258], [98, 80], [84, 290]].forEach((q, i) => {   /* rabbits: they hop, and scamper off when you come close */
        const g = mk(q[0], q[1]), m = i % 3 === 0 ? white : fur; P(g, bx(0.5, 0.34, 0.32), m, 0, 0.27, 0); P(g, bx(0.26, 0.26, 0.26), m, 0.33, 0.45, 0); P(g, bx(0.12, 0.12, 0.12), white, -0.3, 0.33, 0);
        [-0.07, 0.07].forEach(d => P(g, bx(0.06, 0.3, 0.08), m, 0.3, 0.72, d));
        critters.push({ g: g, legs: [], sp: 2.2, hop: 0.32, shy: 4.5, step: 5.5, wait: rnd() * 5, ph: rnd() * 6, ok: inRing(q[0], q[1], 13) });
      });
      [[60, 130], [64, 134], [120, 215], [55, 285], [124, 210]].forEach((q, i) => {                   /* deer in the woods */
        const g = mk(q[0], q[1]); P(g, bx(1.5, 0.7, 0.55), tan, 0, 1.3, 0); P(g, bx(0.16, 0.2, 0.16), white, -0.8, 1.45, 0);
        const hd = new T.Group(); hd.position.set(0.7, 1.55, 0); g.add(hd); P(hd, bx(0.28, 0.8, 0.28), tan, 0.12, 0.35, 0).rotation.z = -0.35; P(hd, bx(0.5, 0.3, 0.3), tan, 0.45, 0.8, 0); P(hd, bx(0.14, 0.14, 0.2), dark, 0.72, 0.76, 0);
        if (i % 2 === 0) [-0.12, 0.12].forEach(d => { P(hd, bx(0.05, 0.5, 0.05), horn, 0.35, 1.2, d); P(hd, bx(0.3, 0.05, 0.05), horn, 0.45, 1.35, d); });
        const legs = [[-0.55, 0.18], [-0.55, -0.18], [0.55, 0.18], [0.55, -0.18]].map(l => leg(g, tanD, l[0], l[1], 0.98, 0.13));
        critters.push({ g: g, hd: hd, legs: legs, sp: 0.9, graze: 1.0, shy: 6, run: 3.4, step: 5, wait: rnd() * 6, ph: rnd() * 6, ok: inRing(q[0], q[1], 17) });
      });
      for (let i = 0; i < 5; i++) {                                                                  /* ducks paddling round the lake */
        const g = mk(LAKE.x, LAKE.z), m = i % 2 ? hen : white; P(g, bx(0.6, 0.3, 0.4), m, 0, 0.14, 0); P(g, bx(0.22, 0.26, 0.22), i % 2 ? hen : drake, 0.3, 0.42, 0); P(g, bx(0.16, 0.07, 0.14), beak, 0.47, 0.4, 0); P(g, bx(0.16, 0.14, 0.2), m, -0.36, 0.26, 0);
        critters.push({ g: g, swim: { r: 3 + i * 1.5, w: (0.1 + rnd() * 0.07) * (i % 2 ? 1 : -1), a: rnd() * 6.28 }, ph: rnd() * 6 });
      }
      anim.push((dt, t) => {
        for (let i = 0; i < critters.length; i++) {
          const c = critters[i], g = c.g, dxp = g.position.x - pos.x, dzp = g.position.z - pos.z, dp = Math.hypot(dxp, dzp);
          g.visible = dp < 120; if (!g.visible) continue;
          if (c.swim) {
            const s = c.swim; s.a += s.w * dt; const r = s.r + Math.sin(t * 0.13 + c.ph) * 1.2;
            g.position.set(LAKE.x + Math.cos(s.a) * r, 0.03 + Math.sin(t * 1.6 + c.ph) * 0.02, LAKE.z + Math.sin(s.a) * r); g.rotation.y = -(s.a + (s.w > 0 ? 1.5708 : -1.5708)); continue;
          }
          if (c.shy && dp < c.shy && !c.flee) {                                                         /* off it goes, away from me */
            for (let k = 0; k < 6; k++) { const a = Math.atan2(dzp, dxp) + (rnd() - 0.5) * 1.6, d = 5 + rnd() * 5, x = g.position.x + Math.cos(a) * d, z = g.position.z + Math.sin(a) * d; if (c.ok(x, z)) { c.tx = x; c.tz = z; c.wait = 0; c.flee = 1; break; } }
          }
          if (c.wait > 0) {
            c.wait -= dt;
            if (c.hd) c.hd.rotation.z = -0.1 - (c.graze || 0.5) * Math.max(0, Math.sin(t * 0.5 + c.ph));          /* head down to graze, up to look */
            for (let k = 0; k < c.legs.length; k++) c.legs[k].rotation.z *= 0.85;
            if (c.hop) g.position.y *= 0.8;
            if (c.wait <= 0) { c.tx = undefined; for (let k = 0; k < 8; k++) { const a = rnd() * 6.28, d = 2 + rnd() * c.step, x = g.position.x + Math.cos(a) * d, z = g.position.z + Math.sin(a) * d; if (c.ok(x, z)) { c.tx = x; c.tz = z; break; } } if (c.tx === undefined) c.wait = 2; }
            continue;
          }
          if (c.tx === undefined) { c.wait = 1; continue; }
          const dx = c.tx - g.position.x, dz = c.tz - g.position.z, d = Math.hypot(dx, dz), sp = (c.flee ? (c.run || c.sp * 1.8) : c.sp) * dt;
          if (d < 0.25 || d < sp) { c.wait = c.flee ? 0.6 : 2 + rnd() * 7; c.flee = 0; continue; }
          g.position.x += dx / d * sp; g.position.z += dz / d * sp;
          let dy = Math.atan2(-dz, dx) - g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); g.rotation.y += dy * Math.min(1, dt * 5);
          if (c.hd) c.hd.rotation.z += (0 - c.hd.rotation.z) * Math.min(1, dt * 4);
          const sw = Math.sin(t * (c.flee ? 14 : 7) + c.ph) * 0.45; for (let k = 0; k < c.legs.length; k++) c.legs[k].rotation.z = (k === 0 || k === 3 ? sw : -sw);
          if (c.hop) g.position.y = Math.abs(Math.sin(t * 9 + c.ph)) * c.hop;
        }
      });
    })();

    /* spot 3: lakeside (looking south over the water) */
    flat(new T.RingGeometry(LAKE.r - 0.2, LAKE.r + 1.6, 44), L(0xe9dfb4), LAKE.x, 0.015, LAKE.z);
    flat(new T.PlaneGeometry(LAKE.r * 2 + 2, LAKE.r * 2 + 2, 28, 28), waterMat({ mode: 1, cx: LAKE.x, cz: LAKE.z, radius: LAKE.r, depth: 9, shallow: 0x93e0f0, deep: 0x3f93cf, amp: 0.035 }), LAKE.x, 0.02, LAKE.z).receiveShadow = false;
    for (let i = 0; i < 16; i++) {                        /* lily pads (and a few pink flowers) */
      const a = rnd() * 6.28, d = 2 + rnd() * (LAKE.r - 4), x = LAKE.x + Math.cos(a) * d, z = LAKE.z + Math.sin(a) * d;
      flat(new T.CircleGeometry(0.5 + rnd() * 0.4, 10), L(0x3f9a4a), x, 0.1, z);
      if (i % 4 === 0) at(new T.Mesh(new T.SphereGeometry(0.22, 8, 6), L(0xf08fb8)), x, 0.26, z);
    }
    const reedIM = new T.InstancedMesh(cyl(0.05, 0.07, 2.4, 4), L(0x9ab760), 46), rd = new T.Object3D();
    for (let i = 0; i < 46; i++) {
      const a = 0.2 + rnd() * 5.9; if (Math.sin(a) < -0.6) { rd.position.set(0, -50, 0); } else rd.position.set(LAKE.x + Math.cos(a) * (LAKE.r + 0.6 + rnd()), 1.1, LAKE.z + Math.sin(a) * (LAKE.r + 0.6 + rnd()));
      rd.rotation.set((rnd() - 0.5) * 0.2, 0, (rnd() - 0.5) * 0.2); rd.updateMatrix(); reedIM.setMatrixAt(i, rd.matrix);
    }
    reedIM.frustumCulled = false; scene.add(reedIM);
    const rowboat = new T.Group(); scene.add(rowboat);
    put(rowboat, new T.Mesh(bx(3.6, 0.7, 1.5), wood), 0, 0.25, 0);
    put(rowboat, new T.Mesh(bx(0.12, 0.12, 3.2), woodD2), 0.4, 0.8, 0).rotation.y = 0.5;
    anim.push((dt, t) => { rowboat.position.set(LAKE.x + 4 + 2 * Math.sin(t * 0.15), 0.06 + 0.05 * Math.sin(t * 1.2), LAKE.z + 3 + 1.5 * Math.cos(t * 0.11)); rowboat.rotation.set(0, 0.6 + 0.2 * Math.sin(t * 0.2), 0.03 * Math.sin(t * 1.1)); });
    for (let i = 0; i < 4; i++) addEaselAt(LAKE.x - LAKE.r - 3, LAKE.z + (i - 1.5) * 6, Math.PI);          /* on the west shore, the painter looks east over the water (the north shore is the sculpture pavilion) */
    outBench(LAKE.x - LAKE.r - 7.5, LAKE.z - 8, -Math.PI / 2); outBench(LAKE.x - LAKE.r - 7.5, LAKE.z + 8, -Math.PI / 2); blanketAt(LAKE.x - LAKE.r - 6.5, LAKE.z, -Math.PI / 2, 0); blanketAt(LAKE.x - LAKE.r - 6.5, LAKE.z + 15, -Math.PI / 2, 1);
    sign('호숫가', LAKE.x - LAKE.r - 3, LAKE.z - 9);
    /* ---- lakeside life: a gazebo with fairy lights on the south shore, a duck with her ducklings and a pair of swans on the water, cattails, more lilies, a fishing spot ---- */
    {
      const GZ = [[LAKE.x, LAKE.z + 19.5], [LAKE.x - 9, LAKE.z + 17.5], [LAKE.x + 9, LAKE.z + 17.5]].find(q => !treePts.some(t => Math.hypot(t.x - q[0], t.z - q[1]) < 5.2)) || [LAKE.x, LAKE.z + 19.5];
      const gx = GZ[0], gz = GZ[1], white = L(0xf6f2ea), roofG = tiled(L(0x4f8f8a), 2.6, 2.2), stoneG = L(0xd8cfba), BLB = [], bc = [0xffd27a, 0xff9db8, 0x9fd8ff, 0xfff3c4];
      at(new T.Mesh(cyl(3.5, 3.6, 0.1, 6), stoneG), gx, 0.05, gz);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, x = gx + Math.sin(a) * 3.0, z = gz + Math.cos(a) * 3.0, a2 = a + Math.PI / 3, x2 = gx + Math.sin(a2) * 3.0, z2 = gz + Math.cos(a2) * 3.0;
        at(new T.Mesh(cyl(0.13, 0.15, 3.3, 8), white), x, 1.65, z); colliders.push({ x: x, z: z, r: 0.3 });
        const mid = Math.abs(Math.sin(a + Math.PI / 6)) > 0.9;                                    /* east and west sides get a rail, north (the water) and south (the way in) stay open */
        if (mid) { const r = at(new T.Mesh(bx(3.0, 0.1, 0.1), white), (x + x2) / 2, 1.0, (z + z2) / 2); r.rotation.y = Math.atan2(-(z2 - z), x2 - x); const r2 = at(new T.Mesh(bx(3.0, 0.1, 0.1), white), (x + x2) / 2, 0.5, (z + z2) / 2); r2.rotation.y = r.rotation.y; }
        for (let j = 1; j < 5; j++) { const u = j / 5; BLB.push({ x: (x + (x2 - x) * u) * 1.0 + (gx - (x + (x2 - x) * u)) * -0.17, y: 3.2 - 0.35 * 4 * u * (1 - u), z: (z + (z2 - z) * u) + (gz - (z + (z2 - z) * u)) * -0.17, c: bc[(j + k) % 4] }); }
      }
      { const rf = at(new T.Mesh(new T.ConeGeometry(4.3, 2.3, 6), roofG), gx, 4.45, gz); rf.rotation.y = Math.PI / 6; at(new T.Mesh(new T.SphereGeometry(0.3, 8, 6), L(0xe8c15a)), gx, 5.75, gz); }
      outBench(gx, gz + 0.9, 0);
      const bulbM = new T.MeshBasicMaterial({ color: 0xffffff }), bulb = new T.InstancedMesh(new T.SphereGeometry(0.12, 6, 5), bulbM, BLB.length), o = new T.Object3D(), c = new T.Color(), gp = new Float32Array(BLB.length * 3), gc = new Float32Array(BLB.length * 3);
      BLB.forEach((b, i) => { o.position.set(b.x, b.y, b.z); o.updateMatrix(); bulb.setMatrixAt(i, o.matrix); bulb.setColorAt(i, c.setHex(b.c)); gp.set([b.x, b.y, b.z], i * 3); gc.set([c.r, c.g, c.b], i * 3); });
      bulb.frustumCulled = false; bulb.userData.noLos = true; scene.add(bulb);
      const sc = document.createElement('canvas'); sc.width = sc.height = 64; const s2 = sc.getContext('2d'), sg = s2.createRadialGradient(32, 32, 0, 32, 32, 32); sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(0.4, 'rgba(255,255,255,0.45)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); s2.fillStyle = sg; s2.fillRect(0, 0, 64, 64);
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(gp, 3)); gg.setAttribute('color', new T.BufferAttribute(gc, 3));
      const halo = new T.Points(gg, new T.PointsMaterial({ map: new T.CanvasTexture(sc), size: 1.8, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); halo.frustumCulled = false; halo.userData.noLos = true; scene.add(halo);
      atmHooks.push(A => { bulbM.color.setScalar(0.62 + 0.38 * A.night); halo.material.opacity = 0.9 * A.night; halo.visible = A.night > 0.03; });
      /* birds on the water */
      const bird = (s, body, beak, neck) => { const g = new T.Group(); g.scale.setScalar(s); scene.add(g); g.userData.noLos = true;
        const b = put(g, new T.Mesh(new T.SphereGeometry(0.5, 8, 6), body), 0, 0.22, 0); b.scale.set(0.8, 0.6, 1.25); const tl = put(g, new T.Mesh(new T.ConeGeometry(0.2, 0.45, 5), body), 0, 0.42, -0.62); tl.rotation.x = -0.9;
        if (neck) put(g, new T.Mesh(cyl(0.09, 0.12, neck, 6), body), 0, 0.35 + neck / 2, 0.45).rotation.x = 0.25;
        put(g, new T.Mesh(new T.SphereGeometry(0.2, 8, 6), body), 0, 0.5 + (neck || 0), 0.5 + (neck ? 0.14 : 0)); const bk = put(g, new T.Mesh(new T.ConeGeometry(0.08, 0.26, 5), beak), 0, 0.47 + (neck || 0), 0.76 + (neck ? 0.14 : 0)); bk.rotation.x = Math.PI / 2; return g; };
      const brown = L(0x9a6a3a), yel = L(0xf6d04a), org = L(0xf08a24), FLOCK = [{ g: bird(1, brown, org), r: 10.4, ph: 0, sp: 0.07 }];
      for (let k = 1; k <= 3; k++) FLOCK.push({ g: bird(0.5, yel, org), r: 10.4 + (k % 2 ? 0.25 : -0.25), ph: -k * 0.105, sp: 0.07 });
      FLOCK.push({ g: bird(1.35, white, org, 0.75), r: 8.1, ph: 2.2, sp: -0.045 }, { g: bird(1.25, white, org, 0.7), r: 7.9, ph: 2.42, sp: -0.045 });
      anim.push((dt, t) => { if (Math.hypot(pos.x - LAKE.x, pos.z - LAKE.z) > 120) return; FLOCK.forEach((f, i) => { const a = f.ph + t * f.sp; f.g.position.set(LAKE.x + Math.cos(a) * f.r, 0.05 + 0.03 * Math.sin(t * 1.6 + i), LAKE.z + Math.sin(a) * f.r); f.g.rotation.y = (f.sp > 0 ? -a : Math.PI - a); }); });
      /* cattails and lilies */
      const CT = []; for (let i = 0; i < 60 && CT.length < 28; i++) { const a = rnd() * 6.283; if (Math.sin(a) < -0.55 || Math.cos(a) < -0.7 || Math.hypot(LAKE.x + Math.cos(a) * 14 - gx, LAKE.z + Math.sin(a) * 14 - gz) < 5) continue; const r = LAKE.r + 0.3 + rnd() * 1.1; CT.push({ x: LAKE.x + Math.cos(a) * r, z: LAKE.z + Math.sin(a) * r, h: 1.6 + rnd() * 0.9 }); }
      const cs = new T.InstancedMesh(cyl(0.035, 0.05, 1, 4).translate(0, 0.5, 0), sway(L(0x7fa650), 0.1, 0), CT.length), chd = new T.InstancedMesh(cyl(0.1, 0.1, 0.5, 6), L(0x6b4423), CT.length);
      CT.forEach((f, i) => { o.rotation.set(0, 0, 0); o.scale.set(1, f.h, 1); o.position.set(f.x, 0, f.z); o.updateMatrix(); cs.setMatrixAt(i, o.matrix); o.scale.set(1, 1, 1); o.position.set(f.x, f.h - 0.1, f.z); o.updateMatrix(); chd.setMatrixAt(i, o.matrix); });
      [cs, chd].forEach(m => { m.frustumCulled = false; m.userData.nature = true; scene.add(m); });
      for (let i = 0; i < 12; i++) { const a = rnd() * 6.28, d = 3 + rnd() * 6, x = LAKE.x + Math.cos(a) * d, z = LAKE.z + Math.sin(a) * d; flat(new T.CircleGeometry(0.55, 10), L(0x3f9a4a), x, 0.1, z); const fl = at(new T.Mesh(new T.ConeGeometry(0.26, 0.3, 7), L(i % 2 ? 0xffffff : 0xf7a8c8)), x, 0.24, z); fl.rotation.x = Math.PI; at(new T.Mesh(new T.SphereGeometry(0.09, 6, 5), L(0xf6d04a)), x, 0.3, z); }
      /* someone left a rod and a bucket on the east shore */
      { const x = LAKE.x + LAKE.r + 1.3, z = LAKE.z - 1.5; const rod = at(new T.Mesh(cyl(0.02, 0.04, 3.6, 5), woodD2), x - 1.3, 1.25, z); rod.rotation.z = 1.05; at(new T.Mesh(cyl(0.006, 0.006, 1.9, 3), L(0xdddddd)), x - 2.86, 1.2, z);
        at(new T.Mesh(new T.SphereGeometry(0.09, 6, 5), L(0xd9342b)), x - 2.86, 0.1, z); at(new T.Mesh(cyl(0.28, 0.22, 0.42, 10), L(0x7f8fa0)), x + 0.5, 0.21, z + 0.8); at(new T.Mesh(bx(0.6, 0.45, 0.4), woodD2), x + 0.3, 0.22, z - 0.5); at(new T.Mesh(cyl(0.05, 0.05, 0.6, 5), woodD2), x - 0.1, 0.3, z).rotation.z = 0.3; }
      window.__lake = { gazebo: [gx, gz], birds: FLOCK.length, cattails: CT.length };
    }

    /* spot 4: windmill field — a taller mill on a stone base with a gallery deck, a little mill further off, a tulip field in stripes of colour on both sides,
       a flower cart and hay bales; south of it a sunflower patch with a scarecrow, and rows of lavender west of the path */
    const KEEP = [[95, 53, 2.4], [129, 53, 2.4], [101, 57, 2.7], [123, 57, 2.7], [97, 48, 1.3], [97.5, 60.6, 2.2], [127, 61, 1.8], [130.5, 63.5, 1.8], [115.5, 99, 1.4]];
    for (let i = 0; i < 4; i++) KEEP.push([MILL.x + (i - 1.5) * 7, MILL.z - 11.5, 2.3]);
    const millCap = tiled(L(0xb5452c), 2.4, 2.0), millGlass = L(0x9cc9e8), millShut = L(0x3f6a8a), millLamp = new T.MeshBasicMaterial({ color: 0xffe2a8 }); nightGlass.push(millGlass);
    function mill(x, z, s, spd) {
      const wm = new T.Group(); wm.position.set(x, 0, z); wm.scale.setScalar(s); scene.add(wm);
      put(wm, new T.Mesh(cyl(3.75, 3.95, 1.3, 12), L(0xa9a294)), 0, 0.65, 0);
      put(wm, new T.Mesh(cyl(2.4, 3.6, 10, 12), L(0xf3ead8)), 0, 5, 0);
      put(wm, new T.Mesh(cyl(4.15, 4.15, 0.22, 12), woodD2), 0, 4.3, 0);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + Math.PI / 12; put(wm, new T.Mesh(bx(0.14, 0.95, 0.14), woodD2), Math.sin(a) * 4, 4.85, Math.cos(a) * 4); }
      put(wm, new T.Mesh(new T.TorusGeometry(4, 0.07, 5, 12), woodD2), 0, 5.32, 0).rotation.x = Math.PI / 2;
      put(wm, new T.Mesh(new T.ConeGeometry(3.3, 3.6, 12), millCap), 0, 11.8, 0); put(wm, new T.Mesh(new T.SphereGeometry(0.3, 8, 6), L(0xe8c15a)), 0, 13.7, 0);
      put(wm, new T.Mesh(bx(1.7, 2.6, 0.5), woodD2), 0, 2.4, -3.5);
      put(wm, new T.Mesh(bx(1.1, 1.1, 0.3), millGlass), 0, 6.6, -2.85);
      put(wm, new T.Mesh(bx(1.4, 0.12, 0.4), woodD2), 0, 7.22, -2.9); put(wm, new T.Mesh(bx(1.4, 0.14, 0.5), woodD2), 0, 5.98, -2.95); put(wm, new T.Mesh(bx(0.08, 1.1, 0.36), woodD2), 0, 6.6, -2.86); put(wm, new T.Mesh(bx(1.1, 0.08, 0.36), woodD2), 0, 6.6, -2.86); [-0.78, 0.78].forEach(sx => put(wm, new T.Mesh(bx(0.42, 1.15, 0.1), millShut), sx, 6.6, -2.98));   /* the window: a frame, crossbars, blue shutters */
      put(wm, new T.Mesh(bx(2.1, 0.2, 0.6), woodD2), 0, 3.8, -3.5); [-0.95, 0.95].forEach(sx => put(wm, new T.Mesh(bx(0.2, 2.7, 0.6), woodD2), sx, 2.45, -3.5)); put(wm, new T.Mesh(bx(2.6, 0.2, 1.2), L(0x9a948a)), 0, 1.38, -4.1);
      { put(wm, new T.Mesh(bx(0.08, 0.08, 0.5), woodD2), 1.35, 3.6, -3.75); const lm = put(wm, new T.Mesh(bx(0.34, 0.46, 0.34), millLamp), 1.35, 3.25, -3.95); lm.userData.noShadow = true; wm.updateMatrixWorld(true); const lw = wm.localToWorld(new T.Vector3(1.35, 3.25, -3.95)); lampDots.push(lw.x, lw.y, lw.z); }   /* a framed door on a stone step, a lamp beside it */
      [-1, 1].forEach(k => { put(wm, new T.Mesh(bx(0.3, 1.1, 0.9), millGlass), k * 2.72, 7.6, 0); put(wm, new T.Mesh(bx(0.36, 0.1, 1.15), woodD2), k * 2.74, 8.2, 0); put(wm, new T.Mesh(bx(0.4, 0.12, 1.2), woodD2), k * 2.8, 7.0, 0); put(wm, new T.Mesh(bx(0.34, 1.1, 0.07), woodD2), k * 2.74, 7.6, 0); });
      const hub = put(wm, new T.Mesh(cyl(0.5, 0.5, 1.2, 8), woodD2), 0, 9.2, -3.0); hub.rotation.x = Math.PI / 2;
      const blades = new T.Group(); blades.position.set(0, 9.2, -3.9); wm.add(blades);
      for (let k = 0; k < 4; k++) {
        const arm = new T.Group(); arm.rotation.z = k * Math.PI / 2; blades.add(arm);
        put(arm, new T.Mesh(bx(0.22, 7.6, 0.2), woodD2), 0, 3.8, 0);
        put(arm, new T.Mesh(bx(1.5, 5.2, 0.1), L(0xf6efe0)), 0.85, 4.6, -0.12);
        [2.2, 3.4, 4.6, 5.8, 7.0].forEach(y => put(arm, new T.Mesh(bx(1.55, 0.08, 0.14), woodD2), 0.85, y, -0.05));
      }
      anim.push(dt => { blades.rotation.z -= dt * spd; });
      colliders.push({ x: x, z: z, r: 4.2 * s });
      KEEP.push([x, z, 5.6 * s]);
    }
    mill(MILL.x, MILL.z, 1.3, 0.7);
    { const q = [[133, 80], [131, 90], [136, 72]].find(q => !treePts.some(t => Math.hypot(t.x - q[0], t.z - q[1]) < 7)); if (q) mill(q[0], q[1], 0.7, 1.05); }
    const fieldOK = (x, z, tr) => !KEEP.some(q => Math.hypot(x - q[0], z - q[1]) < q[2]) && !treePts.some(q => Math.hypot(x - q.x, z - q.z) < (tr || 1.8)) && !indoorAt(x, z, 1) && z > SCULPT.z + SCULPT.d / 2 + 2 && x > OUT.x0 + 2 && x < 139;
    {
      const TUL = [0xe23b3b, 0xf6c22e, 0xff8fb1, 0xffffff, 0xf08a24, 0x9a5fd0, 0xd9342b, 0xffd9e6], TP = [], dx = HI ? 0.62 : 1.05;
      const row = (z, x0, x1, c) => { for (let x = x0; x < x1; x += dx) { const xx = x + (rnd() - 0.5) * 0.2, zz = z + (rnd() - 0.5) * 0.25; if (Math.abs(xx - MILL.x) < 1.7 || !fieldOK(xx, zz)) continue; TP.push({ x: xx, z: zz, s: 0.85 + rnd() * 0.35, c: c }); } };
      for (let k = 0; k < 5; k++) row(49.8 + k * 1.3, 97, 128, TUL[k % 8]);
      for (let k = 0; k < 16; k++) row(66.5 + k * 1.3, 97, 131, TUL[(k + 5) % 8]);
      const cartC = TP.length;
      for (let k = 0; k < 16; k++) TP.push({ x: 97.5 + (rnd() - 0.5) * 1.9, z: 60.6 + (rnd() - 0.5) * 0.9, s: 0.8 + rnd() * 0.3, c: TUL[(rnd() * 8) | 0], y: 1.45 });
      const stems = new T.InstancedMesh(cyl(0.04, 0.05, 0.9, 4), sway(L(0x4f9a46), 0.18, 0.45), TP.length), heads = new T.InstancedMesh(new T.SphereGeometry(0.26, 6, 5).scale(1, 1.45, 1), sway(L(0xffffff), 0.2, 0, 'inst'), TP.length), fd = new T.Object3D(), fc = new T.Color();
      TP.forEach((f, i) => {
        fd.rotation.set(0, 0, 0); fd.scale.setScalar(f.s);
        fd.position.set(f.x, f.y ? f.y - 0.3 : 0.45 * f.s, f.z); fd.updateMatrix(); stems.setMatrixAt(i, fd.matrix);
        fd.position.set(f.x, f.y ? f.y + 0.2 : 1.0 * f.s, f.z); fd.updateMatrix(); heads.setMatrixAt(i, fd.matrix); heads.setColorAt(i, fc.setHex(f.c));
      });
      stems.frustumCulled = heads.frustumCulled = false; stems.userData.nature = heads.userData.nature = true; scene.add(stems); scene.add(heads);
      /* the flower cart */
      { const g = new T.Group(); g.position.set(97.5, 0, 60.6); scene.add(g); put(g, new T.Mesh(bx(2.5, 0.7, 1.4), woodD2), 0, 1.05, 0);
        [-0.75, 0.75].forEach(k => { put(g, new T.Mesh(cyl(0.62, 0.62, 0.12, 12), L(0x4a3423)), 0.2, 0.62, k).rotation.x = Math.PI / 2; });
        [-0.5, 0.5].forEach(k => { put(g, new T.Mesh(bx(1.5, 0.09, 0.09), woodD2), -1.9, 1.15, k); }); put(g, new T.Mesh(bx(0.12, 0.9, 0.12), woodD2), -1.1, 0.45, 0); colliders.push({ x: 97.5, z: 60.6, r: 1.5 }); }
      [[127, 61, 1.1], [130.5, 63.5, 1.1], [128.7, 62.2, 2.85]].forEach(q => {
        const bale = new T.Mesh(cyl(1.1, 1.1, 1.5, 12), L(0xe6c36a)); bale.rotation.z = Math.PI / 2; bale.rotation.y = q[0]; at(bale, q[0], q[2], q[1]);
        if (q[2] < 2) colliders.push({ x: q[0], z: q[1], r: 1.5 });
      });
      /* sunflowers, all turned to the south-east, and a scarecrow among them */
      const SF = [];
      for (let z = 91; z < 108; z += 1.5) for (let x = 104; x < 128; x += (HI ? 1.2 : 1.9)) { const xx = x + (rnd() - 0.5) * 0.5, zz = z + (rnd() - 0.5) * 0.5; if (Math.hypot(xx - 92, zz - 112) < 16 || !fieldOK(xx, zz, 2.6)) continue; SF.push({ x: xx, z: zz, h: 1.9 + rnd() * 0.8 }); }
      const sStem = new T.InstancedMesh(cyl(0.05, 0.07, 1, 5).translate(0, 0.5, 0), sway(L(0x4f9a46), 0.1, 0), SF.length), sPet = new T.InstancedMesh(cyl(0.5, 0.5, 0.06, 10).rotateX(Math.PI / 2), L(0xf7c81e), SF.length), sMid = new T.InstancedMesh(cyl(0.24, 0.24, 0.1, 8).rotateX(Math.PI / 2).translate(0, 0, 0.03), L(0x5a3a1c), SF.length), sLeaf = new T.InstancedMesh(new T.IcosahedronGeometry(0.3, 0).scale(1.5, 0.25, 0.8), L(0x5aa84f), SF.length);
      SF.forEach((f, i) => {
        fd.rotation.set(0, 0, 0); fd.scale.set(1, f.h, 1); fd.position.set(f.x, 0, f.z); fd.updateMatrix(); sStem.setMatrixAt(i, fd.matrix);
        fd.scale.setScalar(0.85 + rnd() * 0.35); fd.rotation.set(-0.3, -2.36 + (rnd() - 0.5) * 0.5, 0, 'YXZ'); fd.position.set(f.x, f.h, f.z); fd.updateMatrix(); sPet.setMatrixAt(i, fd.matrix); sMid.setMatrixAt(i, fd.matrix);
        fd.rotation.set(0, rnd() * 6.28, 0.3); fd.scale.setScalar(1); fd.position.set(f.x, f.h * 0.5, f.z); fd.updateMatrix(); sLeaf.setMatrixAt(i, fd.matrix);
      });
      [sStem, sPet, sMid, sLeaf].forEach(m => { m.frustumCulled = false; m.userData.nature = true; scene.add(m); });
      { const g = new T.Group(); g.position.set(115.5, 0, 99); g.rotation.y = 0.75; scene.add(g);
        put(g, new T.Mesh(cyl(0.09, 0.11, 3.3, 6), woodD2), 0, 1.65, 0); put(g, new T.Mesh(bx(2.6, 0.12, 0.12), woodD2), 0, 2.5, 0);
        put(g, new T.Mesh(bx(1.0, 1.1, 0.4), L(0xc0392b)), 0, 2.2, 0); put(g, new T.Mesh(new T.SphereGeometry(0.42, 10, 8), L(0xe6cc94)), 0, 3.2, 0);
        put(g, new T.Mesh(cyl(0.75, 0.75, 0.06, 12), L(0x8a5a2b)), 0, 3.48, 0); put(g, new T.Mesh(new T.ConeGeometry(0.42, 0.6, 10), L(0x8a5a2b)), 0, 3.8, 0); colliders.push({ x: 115.5, z: 99, r: 0.5 }); }
      /* lavender in long rows */
      const LV = [], LC = [0x8e6fd1, 0xa58be0, 0x7a5cc4];
      for (let i = 0; i < 15; i++) for (let z = 79; z < 107.5; z += (HI ? 0.78 : 1.3)) { const x = 60 + i * 1.7, zz = z + (rnd() - 0.5) * 0.2; if (Math.hypot(x - LAKE.x, zz - LAKE.z) < 23 || Math.hypot(x - 92, zz - 112) < 16 || Math.abs(x - 92) < 6.5 || x < 64 || !fieldOK(x, zz, 2.4)) continue;   /* (the first rows are left out: Monet's garden has the west of this meadow) */ LV.push({ x: x, z: zz, c: LC[i % 3] }); }
      const lvB = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 0).scale(1, 0.5, 1), L(0x5c9a52), LV.length), lvH = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 0).scale(1, 0.85, 1), sway(L(0xffffff), 0.08, 0, 'inst'), LV.length);
      LV.forEach((f, i) => { fd.rotation.set(0, rnd() * 6.28, 0); fd.scale.setScalar(0.9 + rnd() * 0.3); fd.position.set(f.x, 0.2, f.z); fd.updateMatrix(); lvB.setMatrixAt(i, fd.matrix); fd.position.set(f.x, 0.58, f.z); fd.updateMatrix(); lvH.setMatrixAt(i, fd.matrix); lvH.setColorAt(i, fc.setHex(f.c).multiplyScalar(0.9 + rnd() * 0.2)); });
      [lvB, lvH].forEach(m => { m.frustumCulled = false; m.userData.nature = true; scene.add(m); });
      window.__field = { tulips: cartC, sun: SF.length, lav: LV.length };
    }
    /* the flower-road garden: flower beds around the pedestal, along the inside of the posts and a wide wreath outside, with the south approach left open */
    {
      const GN2 = HI ? 2400 : 1100, st2 = new T.InstancedMesh(cyl(0.04, 0.05, 0.9, 4), sway(L(0x4f9a46), 0.18, 0.45), GN2), hd2 = new T.InstancedMesh(blossomG(0.42, 5, true), sway(L(0xffffff), 0.2, 0, 'inst'), GN2), d2 = new T.Object3D(), c2 = new T.Color();
      let n2 = 0;
      for (let tries = 0; tries < 20000 && n2 < GN2; tries++) {
        const a = rnd() * 6.2832, band = rnd(), r = band < 0.25 ? 5 + rnd() * 8 : band < 0.5 ? 33 + rnd() * 5 : 41 + rnd() * 11;
        const x = GARD2.x + Math.cos(a) * r, z = GARD2.z + Math.sin(a) * r;
        if (Math.abs(x - GARD2.x) < 4.5) continue;                                  /* the open road to the south */
        if (x < OUT.x0 + 1 || x > 142 || z > OUT.z1 - 3 || (Math.abs(x - GARD.x) < 4.5 && z < GARD2.z - GARD2.r)) continue;      /* keep to the field and off the stone road */
        d2.rotation.set(0, 0, 0); d2.scale.setScalar(0.85 + rnd() * 0.6);
        d2.position.set(x, 0.45 * d2.scale.y, z); d2.updateMatrix(); st2.setMatrixAt(n2, d2.matrix);
        d2.position.set(x, 0.95 * d2.scale.y, z); d2.updateMatrix(); hd2.setMatrixAt(n2, d2.matrix);
        c2.setHex(PAL[(rnd() * PAL.length) | 0]); hd2.setColorAt(n2, c2); n2++;
      }
      st2.count = hd2.count = n2; st2.frustumCulled = hd2.frustumCulled = false; scene.add(st2); scene.add(hd2);
    }
    for (let i = 0; i < 4; i++) addEaselAt(MILL.x + (i - 1.5) * 7, MILL.z - 11.5, -Math.PI / 2);          /* between the pavilion and the flowers, the painter looks south at the mill */
    outBench(MILL.x - 17, MILL.z - 6, 2.1); outBench(MILL.x + 17, MILL.z - 6, -2.1); blanketAt(MILL.x - 11, MILL.z - 2, 2.4, 2); blanketAt(MILL.x + 11, MILL.z - 2, -2.4, 3);   /* turned to face the mill */
    sign('풍차 들판', MILL.x - 15, MILL.z - 11);
    /* signposts on the field: wooden arrows that point to each place, with the walking distance */
    function signpost(x, z, names) {
      const eol = names.length;
      at(new T.Mesh(cyl(0.16, 0.2, 5.4, 8), woodD2), x, 2.7, z); colliders.push({ x: x, z: z, r: 0.6 });
      names.forEach((nm, i) => {
        const pl = PLACES.find(q => q.name === nm); if (!pl) return;
        const dx = pl.x - x, dz = pl.z - z, L = Math.hypot(dx, dz) || 1, th = Math.atan2(-dz, dx), d = Math.max(1, Math.round(L / 5) * 5);
        const mk = right => {
          const c = document.createElement('canvas'); c.width = 512; c.height = 96; const q = c.getContext('2d');
          const draw = () => {
            q.fillStyle = '#c9a56b'; q.fillRect(0, 0, 512, 96); q.strokeStyle = '#6b4a2f'; q.lineWidth = 8; q.strokeRect(4, 4, 504, 88);
            q.fillStyle = '#2a2118'; q.textBaseline = 'middle'; q.textAlign = right ? 'right' : 'left';
            const t = right ? nm + '  ' + d + 'm ▶' : '◀ ' + nm + '  ' + d + 'm'; q.font = '50px "Gamja Flower", "Noto Sans KR", sans-serif';
            const tw = q.measureText(t).width; if (tw > 470) q.font = Math.floor(50 * 470 / tw) + 'px "Gamja Flower", "Noto Sans KR", sans-serif';
            q.fillText(t, right ? 496 : 16, 50);
          };
          draw(); const tex = new T.CanvasTexture(c); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
          if (document.fonts && document.fonts.load) document.fonts.load('40px "Gamja Flower"', nm).then(() => { draw(); tex.needsUpdate = true; }).catch(() => {});
          return tex;
        };
        const grp = new T.Group(); grp.position.set(x, 4.9 - i * 0.78, z); grp.rotation.y = th; scene.add(grp);
        const front = new T.Mesh(new T.PlaneGeometry(3.6, 0.675), new T.MeshBasicMaterial({ map: mk(true) })); front.position.set(1.9, 0, 0.14); grp.add(front);
        const back = new T.Mesh(new T.PlaneGeometry(3.6, 0.675), new T.MeshBasicMaterial({ map: mk(false) })); back.position.set(1.9, 0, -0.14); back.rotation.y = Math.PI; grp.add(back);
        const bar = new T.Mesh(bx(3.6, 0.7, 0.24), woodD2); bar.position.set(1.9, 0, 0); bar.userData.noShadow = true; grp.add(bar);
      });
    }
    infoSpot(85, 1.5, -53, 32, 3, 1.5, '🏔 눈 덮인 봉우리가 한눈에 보이는 전망대예요. 난간 앞 이젤에 앉아 산을 그려 보세요');
    infoSpot(GARD.x, 2.2, GARD.z, 4.5, 4.4, 4.5, '🗿 야외 전시 정원 한가운데 흉상이에요. 둘러선 액자마다 친구들 그림이 걸려요');
    infoSpot(MILL.x, 6, MILL.z, 9, 12, 9, '🌬 풍차가 바람 따라 천천히 돌아요. 꽃밭 사이로 걸어 보세요');
    infoSpot(LAKE.x, 1, LAKE.z, LAKE.r * 1.4, 2, LAKE.r * 1.4, '🪷 호수에 수련이 피어 있고 작은 배가 떠 있어요. 물가에서 그림 그리기 좋은 곳이에요');
    signpost(38, -7, ['화실', '조각 전시관', '야외 전시 정원', '산 전망대', '호숫가', '풍차 들판', '바닷가']);
    signpost(66, -6, ['화실', '조각 전시관', '꽃길 정원', '야외 전시 정원', '바닷가']);

    /* a little life: butterflies, drifting pollen, far-away birds */
    const BF = HI ? 16 : 6, flies = [], wingGeo = new T.PlaneGeometry(0.42, 0.36); wingGeo.translate(0.21, 0, 0);
    const FCENTERS = [[112, 44], [72, 28], [62, 10], [100, 12], [45, 6]];
    for (let i = 0; i < BF; i++) {
      const g = new T.Group(), wm = new T.MeshBasicMaterial({ color: [0xf3c431, 0xec7fb0, 0x7fb8f0, 0xffffff, 0xf08a24][i % 5], side: T.DoubleSide });
      const pv = [new T.Group(), new T.Group()];
      pv.forEach((q, k) => { const w = new T.Mesh(wingGeo, wm); w.rotation.x = -Math.PI / 2; if (k) w.scale.x = -1; q.add(w); g.add(q); });
      const bd = new T.Mesh(cyl(0.03, 0.03, 0.3, 4), B(0x3a2f35)); bd.rotation.x = Math.PI / 2; g.add(bd);
      g.userData.noShadow = true; scene.add(g);
      const c = FCENTERS[i % FCENTERS.length]; flies.push({ g: g, pv: pv, cx: c[0] + (rnd() - 0.5) * 8, cz: c[1] + (rnd() - 0.5) * 8, R: 3 + rnd() * 5, sp: 0.25 + rnd() * 0.25, ph: rnd() * 6.28, px: 0, pz: 0 });
    }
    anim.push((dt, t) => flies.forEach(f => {
      const a = t * f.sp + f.ph, x = f.cx + Math.cos(a) * f.R + Math.sin(a * 2.3) * 1.6, z = f.cz + Math.sin(a * 1.1) * f.R * 0.8;
      f.g.position.set(x, 1.3 + Math.sin(t * 1.6 + f.ph) * 0.5, z); if (Math.hypot(x - f.px, z - f.pz) > 0.001) f.g.rotation.y = Math.atan2(x - f.px, z - f.pz);
      f.px = x; f.pz = z; const fl = Math.sin(t * 22 + f.ph) * 0.95; f.pv[0].rotation.z = fl; f.pv[1].rotation.z = -fl;
    }));
    if (HI) {
      const PC = 140, parr = new Float32Array(PC * 3), pg = new T.BufferGeometry();
      for (let i = 0; i < PC; i++) { parr[i * 3] = 85 + (rnd() - 0.5) * 56; parr[i * 3 + 1] = rnd() * 9; parr[i * 3 + 2] = (rnd() - 0.5) * 56; }
      pg.setAttribute('position', new T.BufferAttribute(parr, 3));
      const pts = new T.Points(pg, new T.PointsMaterial({ size: 0.17, color: 0xfff3c0, transparent: true, opacity: 0.75, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
      pts.frustumCulled = false; scene.add(pts); pts.material.map = dotTex;
      atmHooks.push(A => { pts.material.color.copy(FLY_DAY).lerp(FIREFLY, A.night); pts.material.size = 0.17 + A.night * 0.16; pts.material.opacity = (0.75 + A.night * 0.25) * (1 - A.rain * 0.8 - A.snow * 0.5); });
      anim.push((dt, t) => {
        for (let i = 0; i < PC; i++) {
          parr[i * 3] += (0.5 + Math.sin(t * 0.5 + i) * 0.4) * dt; parr[i * 3 + 1] += Math.sin(t * 0.9 + i * 1.7) * 0.35 * dt; parr[i * 3 + 2] += Math.cos(t * 0.4 + i * 0.9) * 0.3 * dt;
          if (parr[i * 3] - pos.x > 28) parr[i * 3] -= 56; else if (parr[i * 3] - pos.x < -28) parr[i * 3] += 56;
          if (parr[i * 3 + 2] - pos.z > 28) parr[i * 3 + 2] -= 56; else if (parr[i * 3 + 2] - pos.z < -28) parr[i * 3 + 2] += 56;
          if (parr[i * 3 + 1] > 10) parr[i * 3 + 1] = 0.3; else if (parr[i * 3 + 1] < 0.1) parr[i * 3 + 1] = 9;
        }
        pg.attributes.position.needsUpdate = true;
      });
    }
    const birdG = new T.BufferGeometry(); birdG.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0.3, 1.3, 0.2, 0.1, 0.9, 0, -0.35]), 3));
    const birdM = new T.MeshBasicMaterial({ color: 0x3d3a4a, side: T.DoubleSide, fog: false }), birds = [];
    for (let i = 0; i < (HI ? 7 : 3); i++) {
      const g = new T.Group(), wr = new T.Mesh(birdG, birdM), wl = new T.Mesh(birdG, birdM); wl.scale.x = -1; g.add(wr); g.add(wl); g.scale.setScalar(1.6); g.userData.noShadow = true; scene.add(g);
      birds.push({ g: g, wr: wr, wl: wl, R: 55 + rnd() * 40, h: 24 + rnd() * 16, sp: 0.05 + rnd() * 0.04, ph: rnd() * 6.28 });
    }
    anim.push((dt, t) => birds.forEach(b => {
      const a = t * b.sp + b.ph; b.g.position.set(85 + Math.cos(a) * b.R, b.h + Math.sin(t * 0.7 + b.ph) * 1.5, 5 + Math.sin(a) * b.R * 0.7); b.g.rotation.y = -a - Math.PI / 2 + 0.2;
      const fl = Math.sin(t * 5 + b.ph) * 0.55; b.wr.rotation.z = fl; b.wl.rotation.z = -fl;
    }));
  })();

  /* fun random names: famous painters (with a twist), animals, pigment colours */
  const NAME_PAINTERS = ['고흐', '모네', '피카소', '달리', '클림트', '프리다', '마티스', '세잔', '르누아르', '뭉크', '고갱', '렘브란트', '베르메르', '샤갈', '워홀', '호쿠사이', '김홍도', '신윤복', '이중섭', '박수근', '김환기', '정선', '쿠사마', '바스키아', '마네', '드가', '미로', '칸딘스키', '몬드리안', '다빈치', '미켈란젤로', '고야', '루벤스', '뒤러', '쇠라', '실레', '호퍼', '폴록', '로스코', '터너', '나혜석', '천경자', '장승업', '김정희', '이쾌대', '모딜리아니', '라파엘로', '르동', '앙리 루소'];
  const NAME_MODS = ['졸린', '배고픈', '수줍은', '신난', '엉뚱한', '느긋한', '덜렁대는', '꼼꼼한', '심심한', '용감한', '새벽의', '씩씩한', '포근한', '반짝이는', '몽실몽실', '출출한', '떠돌이', '지각한'];
  const NAME_ANIMALS = ['곰', '여우', '고양이', '다람쥐', '펭귄', '오리', '토끼', '수달', '너구리', '판다', '고슴도치', '부엉이', '거북이', '강아지', '햄스터'];
  const NAME_COLORS = ['코발트', '버밀리온', '울트라마린', '카드뮴', '세피아', '시에나', '마젠타', '인디고', '오커', '터콰이즈', '연지', '쪽빛', '단청', '남색', '주황'];
  const pickOne = a => a[(Math.random() * a.length) | 0];
  function funName() {
    const r = Math.random(), P = pickOne(NAME_PAINTERS); let n;
    if (r < 0.38) n = pickOne(NAME_MODS) + ' ' + P;
    else if (r < 0.58) n = P + pickOne(['의 제자', ' 지망생', '의 후예', ' 팬클럽', '의 친구']);
    else if (r < 0.78) { const a = pickOne(NAME_ANIMALS); n = pickOne(['붓 든 ' + a, a + ' 화백', '물감 ' + a, a + ' 작가', '졸린 ' + a + ' 화가']); }
    else n = pickOne(NAME_COLORS) + pickOne([' 화가', '의 붓', ' 물감', ' 팔레트']);
    n = sanitize(n);
    return n.length <= 10 ? n : P;
  }
  const isDefaultName = n => /^화가\d{1,3}$/.test(n);
  /* a small card for someone who has never been here: three things to try, ticked off as they do them. People who already have a name saved never see it */
  const FIRST = (function () { let o = null; try { o = JSON.parse(store('hw-first') || 'null'); } catch (e) {} if (!o || typeof o !== 'object') o = { off: store('hw-name') ? 1 : 0 }; return o; })();
  function firstDraw() { const c = $('#firstCard'); if (!c) return; c.querySelectorAll('li').forEach(li => li.classList.toggle('ok', !!FIRST[li.dataset.k])); c.hidden = !!FIRST.off || !started || (typeof pad !== 'undefined' && pad.open); }
  function firstMark(k) { if (FIRST.off || FIRST[k]) return; FIRST[k] = 1; if (FIRST.see && FIRST.draw && FIRST.hang) { store('hw-first', JSON.stringify(FIRST)); firstDraw(); setTimeout(() => { toast('🎉 세 가지를 다 해봤어요! 이제 마음껏 둘러보세요', 5000); FIRST.off = 1; store('hw-first', JSON.stringify(FIRST)); firstDraw(); }, 2500); return; } store('hw-first', JSON.stringify(FIRST)); firstDraw(); }
  window.__first = { state: () => FIRST, mark: firstMark };
  if (!FIRST.off) { const iv = setInterval(() => { firstDraw(); if (FIRST.off) clearInterval(iv); }, 1000);
    $('#firstX').addEventListener('click', () => { FIRST.off = 1; store('hw-first', JSON.stringify(FIRST)); firstDraw(); toast('둘러보다가 궁금하면 「더보기」를 눌러 보세요', 3500); });
    const TIP = { see: '벽이나 정원에 걸린 그림을 가까이 가서 눌러 보세요. 「장소 이동」에서 화가 마을에 가면 「코스 걷기」로 한 번에 볼 수도 있어요', draw: '아무 이젤이나 가까이 가서 누르면 앉아서 그릴 수 있어요', hang: '그림을 다 그리면 「내 그림」에서 골라 「전시하기」를 누르고, 「빈 액자」를 눌러 주세요' };
    $('#firstCard').querySelectorAll('li').forEach(li => li.addEventListener('click', () => toast(TIP[li.dataset.k], 6500))); }
  let myName = (store('hw-name') || '').slice(0, 10); if (!myName || isDefaultName(myName)) myName = funName();
  let myLook = parseLook(store('hw-look'));
  if (!myLook) { myLook = randomLook(); const oldCol = parseInt(store('hw-col'), 10); if (oldCol >= 0 && oldCol < 8) myLook[4] = oldCol; store('hw-look', myLook.join('')); }
  let me = makeAvatar(myLook), player = me.group; scene.add(player);
  const myPlate = makeNamePlate(myName); myPlate.sprite.position.y = 3.35; player.add(myPlate.sprite);
  function rebuildMe() {
    const old = me, nu = makeAvatar(myLook);
    nu.group.position.copy(player.position); nu.group.rotation.copy(player.rotation); nu.group.visible = player.visible;
    player.remove(myPlate.sprite); scene.remove(player); disposeAvatar(old);
    me = nu; player = nu.group; scene.add(player); player.add(myPlate.sprite);
  }
