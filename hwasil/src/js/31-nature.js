  /* ---------- nature: swimming ripples, the summit, photo spots ---------- */
  const ripples = [];
  function ripple(x, z) {
    let q = ripples.find(r => !r.on);
    if (!q && ripples.length < 10) { const m = new T.Mesh(new T.RingGeometry(0.55, 0.75, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.userData.noShadow = true; scene.add(m); q = { m: m, on: false, a: 0 }; ripples.push(q); }
    if (!q) return; q.on = true; q.a = 0; q.m.visible = true; q.m.position.set(x, 0.04, z);
  }
  const NATURE_SPOTS = [
    { name: '풍차 꽃밭', f: (x, z) => Math.hypot(x - MILL.x, z - MILL.z) < 24 },
    { name: '꽃길 정원', f: (x, z) => Math.hypot(x - GARD2.x, z - GARD2.z) < GARD2.r + 3 },
    { name: '꽃길 산책로', f: (x, z) => Math.abs(x - 92) < 5.5 && z > 6 && z < 112 },
    { name: '도토리봉 정상', f: (x, z) => Math.hypot(x - SUMMIT.x, z - SUMMIT.z) < 7 },
    { name: '바닷가', f: (x, z) => x > OUT.x1 - 14 && z > -40 && z < 320 }
  ];
  const photoSpot = () => { if (DV.y < -1) return '바닷속'; const q = NATURE_SPOTS.find(o => o.f(pos.x, pos.z)); return q ? q.name : ''; };
  const photoBtn = $('#photoBtn'); let photoBusy = false, photoReq = null, swimToast = 0, summitT = 0, ripT = 0;
  function updateNature(dt) {
    ripples.forEach(r => { if (!r.on) return; r.a += dt; const k = r.a / 1.1; r.m.scale.setScalar(1 + k * 2.4); r.m.material.opacity = Math.max(0, 0.7 * (1 - k)); if (k >= 1) { r.on = false; r.m.visible = false; } });
    const sw = swimAt(pos.x, pos.z), inLake = lakeK(pos.x, pos.z) > 0.5;
    if (started && sw > 0.5 && BT.on < 0) {
      ripT -= dt; if (ripT <= 0) { ripT = 0.9; ripple(pos.x, pos.z); }
      if (tNow - swimToast > 60) { swimToast = tNow; toast(inLake ? '🏊 호수에 들어왔어요! 잔잔한 물에서 헤엄쳐 보세요' : '🏊 바다에 들어왔어요! 조이스틱으로 헤엄쳐 보세요', 3500); funArea(inLake ? '호수 수영' : '바다 수영'); }
    }
    if (started && gY(pos.x, pos.z) > 1 && Math.hypot(pos.x - SUMMIT.x, pos.z - SUMMIT.z) < 3 && tNow - summitT > 45) {
      summitT = tNow; toast('⛰ 도토리봉 정상 도착! 해발 ' + Math.round(SUMMIT.h * 12) + ' m · 여기서 사진도 찍어 보세요', 5000); funArea('도토리봉 정상');
    }
    const spot = started && !photoBusy && !pad.open && !watch.open && !inspect && mySeat < 0 && myEasel < 0 && !goal && !teleOn ? photoSpot() : '';
    if (photoBtn.hidden === !!spot) photoBtn.hidden = !spot;      /* only touch the DOM when it changes */
  }
  function placePhotoBubble() {
    if (photoBtn.hidden) return;
    const W = window.innerWidth, H = window.innerHeight;
    const L2 = Math.round(W / 2) + 'px', T2 = Math.round(Math.min(H * 0.68, H * 0.6 + 70)) + 'px';
    if (photoBtn.style.left !== L2) photoBtn.style.left = L2; if (photoBtn.style.top !== T2) photoBtn.style.top = T2;
  }
  const pcCount = $('#photoCount');
  async function takePhoto() {
    if (photoBusy || !started) return; photoBusy = true; photoBtn.hidden = true; $('#photoView').hidden = true;
    me.emote = { id: ['pose1', 'pose2', 'pose3'][Math.floor(Math.random() * 3)], t0: tNow, dur: 4.6 };
    for (const n of ['3', '2', '1']) { pcCount.textContent = n; pcCount.hidden = false; await new Promise(r => setTimeout(r, 750)); }
    pcCount.hidden = true; photoReq = { spot: photoSpot() };
  }
  const photoCam = new T.PerspectiveCamera(50, 1, 0.5, 700);
  function doCapture() {
    const rq = photoReq; photoReq = null; if (!rq) return; try {
    const cv = renderer.domElement, W = cv.width, H = cv.height, asp = W / H, hf = 56 * Math.PI / 180;
    photoCam.aspect = asp; photoCam.fov = Math.min(100, 2 * Math.atan(Math.tan(hf / 2) / Math.min(asp, 1.6)) * 180 / Math.PI); photoCam.updateProjectionMatrix();
    const fx = Math.sin(heading), fz = Math.cos(heading), gy = Math.max(0, gY(pos.x, pos.z)), d = 4.3;
    photoCam.position.set(pos.x + fx * d, gy + DV.y + 1.9 + (pos.x > SEA_X ? -0.4 : 0), pos.z + fz * d); photoCam.lookAt(pos.x, gy + DV.y + 1.45, pos.z);
    renderer.render(scene, photoCam);
    let sw, sh; if (asp < 0.8) { sw = W; sh = W / 0.8; } else { sh = H; sw = H * 0.8; }
    const OW = Math.min(1080, Math.round(sw)), OH = Math.round(OW * 1.25), B = Math.round(OW * 0.026), CAP = Math.round(OW * 0.14);
    const out = document.createElement('canvas'); out.width = OW + B * 2; out.height = OH + B + CAP; const g = out.getContext('2d');
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, out.width, out.height);
    g.drawImage(cv, (W - sw) / 2, (H - sh) / 2, sw, sh, B, B, OW, OH);
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.strokeRect(B, B, OW, OH);
    const fam = '"Gamja Flower","Noto Sans KR",sans-serif', d0 = kstNow(), ds = d0.getUTCFullYear() + '.' + String(d0.getUTCMonth() + 1).padStart(2, '0') + '.' + String(d0.getUTCDate()).padStart(2, '0');
    g.fillStyle = '#2a2420'; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = '400 ' + Math.round(CAP * 0.36) + 'px ' + fam; g.fillText('🌰 도토리 미술관', B + 6, OH + B + CAP * 0.36);
    g.font = '400 ' + Math.round(CAP * 0.26) + 'px ' + fam; g.fillStyle = '#6b5e50'; g.fillText(ds + (rq.spot ? ' · ' + rq.spot : '') + ' · ' + myName, B + 6, OH + B + CAP * 0.74);
    $('#photoFlash').hidden = true; void $('#photoFlash').offsetWidth; $('#photoFlash').hidden = false; setTimeout(() => { $('#photoFlash').hidden = true; }, 600);
    $('#photoImg').src = out.toDataURL('image/jpeg', 0.9); $('#photoView').hidden = false; photoBusy = false; funArea('포토존');
    window.__lastPhoto = { w: out.width, h: out.height };
    } catch (e) { photoBusy = false; toast('사진을 찍지 못했어요. 다시 눌러 주세요', 3000); }
  }
  function photoFile() {
    const a = $('#photoImg').src.split(','), bin = atob(a[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new File([u], 'dotori-museum-' + Date.now() + '.jpg', { type: 'image/jpeg' });
  }
  photoBtn.addEventListener('click', takePhoto);
  $('#photoClose').addEventListener('click', () => { $('#photoView').hidden = true; });
  $('#photoRetake').addEventListener('click', () => { $('#photoView').hidden = true; takePhoto(); });
  $('#photoSave').addEventListener('click', () => { const f = photoFile(), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 1500); toast('💾 사진을 저장했어요! (다운로드/사진첩을 확인해 보세요)', 3500); });
  $('#photoShare').addEventListener('click', async () => {
    const f = photoFile();
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: '도토리 미술관', text: '도토리 미술관에서 찍은 사진이에요 🌰' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    $('#photoSave').click();
  });
