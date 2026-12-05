  /* ---------- people in the museum: a docent in the grand gallery and visitors strolling from picture to picture ---------- */
  const npcs = []; let npcBuilt = false, docentLine = 0;
  const DOCENT_LINES = [
    ['안녕하세요, 도토리 미술관 도슨트예요! 🌰', '긴 복도를 따라 걸으며 천천히 구경해 보세요. 작품 앞에 서면 \'작품 이야기 듣기\' 버튼이 나와요.'],
    ['벤치가 있는 곳이 그림 앞 명당이에요.', '르네상스에서 시작해서 동양의 붓까지, 열한 개 전시구역을 지나면 복도 끝에서 커다란 대리석 조각상을 만날 수 있어요.'],
    ['그림 그리는 걸 좋아하시나요?', '동쪽 문 밖 화실에서 그릴 수 있고, 따라 그리기 가이드로 마음에 드는 그림을 깔아 놓고 연습할 수도 있어요.'],
    ['밤에도 한번 와 보세요.', '하늘이 어두워지면 창문과 천장 유리가 파랗게 바뀌고, 그림 위의 작은 조명이 더 예쁘게 보여요.']
  ];
  function buildNpcs() {
    npcBuilt = true;
    const z0 = -RM.hz, mk = (name, look, x, z, heading, role) => {
      const av = makeAvatar(look), sh = new T.Mesh(blobGeo, blobMat); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.04; av.group.add(sh);
      const plate = makeNamePlate(name); plate.sprite.position.y = 3.35; av.group.add(plate.sprite);
      const hit = new T.Mesh(new T.SphereGeometry(1.7, 8, 6), hitMat); hit.position.y = 1.7; hit.userData.npc = role; av.group.add(hit); hitList.push(hit);
      av.group.position.set(x, 0, z); av.group.rotation.y = heading; scene.add(av.group);
      const n = { av: av, role: role, x: x, z: z, h: heading, tx: x, tz: z, th: heading, wait: 2 + Math.random() * 6, phase: Math.random() * 6, amp: 0, bay: 0, waveAt: 8 };
      npcs.push(n); return n;
    };
    mk('도슨트', [2, 3, 6, 2, 8, 1, 1], -5.2, GGS - 8, Math.PI / 2, 'docent');
    const looks = [[0, 1, 2, 0, 3, 0, 0], [3, 4, 1, 1, 5, 2, 2], [4, 0, 5, 3, 0, 0, 3], [1, 6, 4, 2, 7, 4, 1], [5, 2, 0, 4, 9, 0, 0], [2, 5, 7, 5, 1, 3, 2]];
    looks.forEach((lk, i) => {
      const bay = (i * 2 + 1) % GG.bays, side = i % 2 ? 1 : -1, n = mk('관람객', lk, side * (GG.hw - 4.8), bayZ(bay), side > 0 ? Math.PI / 2 : -Math.PI / 2, 'visitor');
      n.bay = bay; n.side = side;
    });
  }
  function updateNpcs(dt) {
    if (!started) return; if (!npcBuilt) buildNpcs();
    npcs.forEach(n => {
      const g = n.av.group, near = Math.hypot(n.x - pos.x, n.z - pos.z) < 140;
      g.visible = near; if (!near) return;
      if (n.role === 'docent') {                           /* stays by the entrance, turns to face a visitor who comes close, waves now and then */
        const d = Math.hypot(pos.x - n.x, pos.z - n.z);
        if (d < 14) { n.th = Math.atan2(pos.x - n.x, pos.z - n.z); n.waveAt -= dt; if (n.waveAt <= 0) { n.waveAt = 10 + Math.random() * 6; startEmote(n.av, EMOTES[0]); } } else n.th = Math.PI / 2;
        n.h += angDiff(n.h, n.th) * Math.min(1, dt * 4); n.amp = lerp(n.amp, 0, Math.min(1, dt * 8));
      } else {
        const dx = n.tx - n.x, dz = n.tz - n.z, d = Math.hypot(dx, dz);
        if (d > 0.4) {
          const sp = 2.6; n.x += dx / d * sp * dt; n.z += dz / d * sp * dt; n.th = Math.atan2(dx, dz); n.amp = lerp(n.amp, 1, Math.min(1, dt * 8)); n.phase += dt * 9;
        } else {
          n.amp = lerp(n.amp, 0, Math.min(1, dt * 8)); n.th = n.side > 0 ? Math.PI / 2 : -Math.PI / 2;   /* look at the picture */
          n.wait -= dt;
          if (n.wait <= 0) {                                 /* on to a picture nearby, sometimes the other wall */
            n.bay = clamp(n.bay + Math.floor(Math.random() * 5) - 2, 0, GG.bays - 1); if (Math.random() < 0.3) n.side = -n.side;
            n.tx = n.side * (GG.hw - 6 + Math.random() * 2.2); n.tz = bayZ(n.bay) + (Math.random() - 0.5) * 3; n.wait = 5 + Math.random() * 8;
          }
        }
        n.h += angDiff(n.h, n.th) * Math.min(1, dt * 6);
      }
      animateAvatar(n.av, n.phase, n.amp, tNow, false);
      g.position.set(n.x, Math.abs(Math.sin(n.phase)) * 0.09 * n.amp + n.av.lift, n.z); g.rotation.y = n.h; g.rotation.x = 0.11 * n.amp;
    });
  }
  function docentTalk() { const l = DOCENT_LINES[docentLine++ % DOCENT_LINES.length]; showCard(l[0], l[1], [['dtClose', '고마워요', true, () => {}]]); }

