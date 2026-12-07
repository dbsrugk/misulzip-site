  /* ---------- where am I: a name banner pops up every time I step into another place ---------- */
  const AREA_NOTE = { '둥근 홀': '벤치에 앉아 잠깐 쉬어 가는 둥근 홀', '중앙 홀': '북쪽 미술관 · 동쪽 화실과 조각 전시관 · 남쪽 친구들 전시', '화실': '이젤을 눌러 앉아서 그려요', '조각 전시관': '피에타·다비드·생각하는 사람… 세계 조각 명작 15점, 한가운데에는 피에타', '중앙 로툰다': '분수와 기둥이 있는 둥근 홀', '신진 작가관': '친구들이 그린 그림이 걸려 있어요', '별관': '신진 작가관의 두 번째 전시장', '서쪽 전시관 1': '친구들이 그린 그림', '서쪽 전시관 2': '친구들이 그린 그림', '야외 전시 정원': '하늘 아래 액자가 둘러선 정원', '꽃길 정원': '양쪽에 그림이 걸린 둥근 꽃길', '산 전망대': '눈 덮인 봉우리를 바라보며', '바닷가': '모래사장과 수평선, 등대', '호숫가': '잔잔한 물, 수련, 작은 배', '풍차 들판': '꽃밭 너머로 돌아가는 풍차', '남쪽 꽃들판': '끝없이 펼쳐진 들꽃 초원과 숲', '숲속 쉼터': '커다란 나무 아래 돌 마당', '들판 산책길': '중앙 홀 동쪽 문 밖의 넓은 들판' };
  function areaNameAt(x, z) {
    if (x > RM.hx - 0.5) {
      if (inGogh(x, z, 0.5)) return '고흐의 노란 집';
      if (inHoku(x, z, 1.5)) return '호쿠사이 파도관';
      if (inRen(x, z, 1)) return '르누아르의 무도회';
      if (inDeg(x, z, 1)) return '드가의 발레 무대';
      if (inSeu(x, z, 1)) return '쇠라의 점묘 공원';
      if (inHanok(x, z, 1.5) || inPal(x, z)) return '도토리 궁';
      if (inMkt(x, z, 0)) return '등불 야시장';
      if (x < 59.5 && z > 76 && z < 136) return '모네의 정원';
      if (caveD(x, z) < CAVE.r + 0.3) return '동굴 갤러리';
      if (x > SEA_X && isleK(x, z) > 0.4) return '등대 섬';
      if (z < TUN.z0 + 2 && rockIn(x, z, 0)) return '깊은 동굴';
      if (z < OUT.z0 - 0.5 && x > 55) return z < -100 ? '눈밭' : '알프스 마을';
      if (Math.abs(x - SCULPT.x) < SCULPT.w / 2 + 3 && Math.abs(z - SCULPT.z) < SCULPT.d / 2 + 3) return '조각 전시관';
      if (Math.abs(x - ATELIER.x) < ATELIER.w / 2 + 3 && Math.abs(z - ATELIER.z) < ATELIER.d / 2 + 6) return '화실';
      if (Math.hypot(x - GARD.x, z - GARD.z) < GARD.r + 3) return '야외 전시 정원';
      if (Math.hypot(x - GARD2.x, z - GARD2.z) < GARD2.r + 3) return '꽃길 정원';
      if (Math.hypot(x - 85, z + 46) < 18) return '산 전망대';
      if (x > 128) return '바닷가';
      if (Math.hypot(x - LAKE.x, z - LAKE.z) < 22) return '호숫가';
      if (Math.hypot(x - MILL.x, z - MILL.z) < 24) return '풍차 들판';
      if (Math.hypot(x - 92, z - 112) < 16) return '숲속 쉼터';
      if (z > 60) return '남쪽 꽃들판';
      return '들판 산책길';
    }
    if (z > RM.hz - 1) return x < W1X ? '서쪽 전시관 2' : x < -GX ? '서쪽 전시관 1' : z > GZ1 + 0.5 ? '별관' : '신진 작가관';
    if (z < -RM.hz + 0.5 && Math.abs(x) <= GGR + 0.5) {
      if (z > GGS) return '중앙 로툰다';
      const W = window.MUSEUM_WINGS || [], k = wingAt(z); if (k < 0) return '둥근 홀';
      return '대회랑 · ' + (W[k] ? W[k].name : '');
    }
    return '중앙 홀';
  }
  let areaShown = '', areaCand = '', areaStable = 0, areaT = 0;
  function showAreaBanner(name) {
    const b = $('#areaBanner'), wing = (window.MUSEUM_WINGS || []).find(w => name === '대회랑 · ' + w.name);
    $('#areaName').textContent = name; $('#areaNote').textContent = wing ? wing.note : (AREA_NOTE[name] || '');
    b.hidden = false; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  }
  function updateArea(dt) {
    if (!started) return;
    areaT -= dt; if (areaT > 0) return; areaT = 0.25;
    const nm = areaNameAt(pos.x, pos.z);
    if (nm !== areaCand) { areaCand = nm; areaStable = 0; } else areaStable += 0.25;
    if (nm !== areaShown && (areaStable >= 0.5 || !areaShown)) { areaShown = nm; showAreaBanner(nm); funArea(nm); missionMark('area', nm); }                  /* settled for half a second: no flicker on a doorstep */
  }

