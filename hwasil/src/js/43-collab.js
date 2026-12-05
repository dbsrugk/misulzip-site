  /* ---------- collab frame (합작 액자): up to four friends each put one picture in a tile; the maker joins them into one picture and hangs it like any other ---------- */
  function composeCollab(tiles, title) {
    const W = 1000, H = 750, tw = W / 2, th = H / 2, ink = '#3a342c', strokes = [];
    strokes.push({ k: 'p', c: ink, w: 6, p: [tw, 0, tw, H] }); strokes.push({ k: 'p', c: ink, w: 6, p: [0, th, W, th] });          /* the cross comes first, so paint-bucket fills stop at it */
    tiles.forEach((t, i) => {
      const d = t && t.doc; if (!d || !Array.isArray(d.strokes) || !(d.w > 0) || !(d.h > 0)) return;
      const s = Math.min((tw - 10) / d.w, (th - 10) / d.h), ox = (i % 2) * tw + (tw - d.w * s) / 2, oy = Math.floor(i / 2) * th + (th - d.h * s) / 2, x1 = ox + d.w * s, y1 = oy + d.h * s;
      strokes.push({ k: 'p', c: ink, w: 1.5, p: [ox, oy, x1, oy, x1, y1, ox, y1, ox, oy] });                                       /* a thin frame keeps the fills inside the picture */
      d.strokes.forEach(st => { if (!st || !Array.isArray(st.p)) return; strokes.push(Object.assign({}, st, { p: st.p.map((v, j) => Math.round((j % 2 ? v * s + oy : v * s + ox) * 10) / 10), w: Math.max(0.6, (Number(st.w) || 1) * s) })); });
    });
    return { kind: 'work', title: String(title || '합작').slice(0, 24), w: W, h: H, at: Date.now(), n: strokes.length, strokes: strokes };
  }
  const COLLAB_KEY = 'hw-collabs';
  const cList = () => { try { const a = JSON.parse(store(COLLAB_KEY) || '[]'); return Array.isArray(a) ? a.filter(x => x && /^[A-Z0-9]{4}$/.test(x.cc)).slice(0, 8) : []; } catch (e) { return []; } };
  const cRemember = (cc, title) => { const a = cList().filter(x => x.cc !== cc); a.unshift({ cc: cc, title: String(title || '').slice(0, 24) }); store(COLLAB_KEY, JSON.stringify(a.slice(0, 8))); };
  const cErr = e => { const c = e && e.code; return c === 'off' ? '합작 액자는 곧 열려요 🛠' : c === 'quota_exceeded' ? '합작 방은 한 번에 3개까지 열 수 있어요.' : c === 'slot_taken' ? '그 칸은 이미 다른 친구가 차지했어요.' : c === 'too_big' ? '그림이 너무 커서 넣을 수 없어요.' : c === 'invalid_argument' ? '코드를 확인해 주세요. 이미 마감된 방일 수도 있어요.' : '지금은 안 돼요. 잠시 뒤 다시 해 주세요.'; };
  const cEl = (tag, cls, txt, par) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (par) par.appendChild(e); return e; };
  function collabHome(msg) {
    const box = $('#collabBody'); box.textContent = '';
    let c = cEl('div', 'card', null, box); cEl('h3', '', '✨ 새 합작 만들기', c);
    cEl('p', 'note', '친구 셋까지, 각자 그린 그림 하나씩을 2×2 칸에 모아 한 장의 큰 그림으로 만들어요.', c);
    const ti = cEl('input', 'field', null, c); ti.id = 'cTitle'; ti.maxLength = 24; ti.placeholder = '합작 제목 (예: 우리 동네)';
    const mk = cEl('button', 'btn primary', '합작 방 만들기', c); mk.type = 'button';
    mk.addEventListener('click', () => { mk.disabled = true; window.hwasil.collabCreate(ti.value.trim() || '합작').then(cc => { cRemember(cc, ti.value.trim() || '합작'); collabRoom(cc); }).catch(e => { mk.disabled = false; collabHome(cErr(e)); }); });
    c = cEl('div', 'card', null, box); cEl('h3', '', '🔑 코드로 참여', c);
    const ci = cEl('input', 'field', null, c); ci.id = 'cCode'; ci.maxLength = 4; ci.placeholder = '친구가 알려 준 4글자 코드'; ci.autocapitalize = 'characters'; ci.autocomplete = 'off';
    const jn = cEl('button', 'btn', '참여하기', c); jn.type = 'button';
    jn.addEventListener('click', () => { const cc = ci.value.trim().toUpperCase(); if (!/^[A-Z0-9]{4}$/.test(cc)) { collabHome('코드는 영어·숫자 4글자예요.'); return; } collabRoom(cc); });
    const mine = cList();
    if (mine.length) { c = cEl('div', 'card', null, box); cEl('h3', '', '📂 내가 들어간 방', c); mine.forEach(x => { const b = cEl('button', 'btn', x.cc + ' · ' + (x.title || '합작'), c); b.type = 'button'; b.style.display = 'block'; b.style.width = '100%'; b.addEventListener('click', () => collabRoom(x.cc)); }); }
    if (msg) cEl('p', 'note', msg, box);
  }
  function collabRoom(cc, msg) {
    const box = $('#collabBody'); box.textContent = ''; cEl('p', 'note', '불러오는 중…', box);
    window.hwasil.collabGet(cc, false).then(d => {
      box.textContent = '';
      if (!d) { collabHome('그 코드의 방을 찾지 못했어요.'); return; }
      cRemember(d.cc, d.title);
      const c = cEl('div', 'card', null, box); cEl('h3', '', d.title || '합작', c); cEl('div', 'cCode', d.cc, c);
      cEl('p', 'note', d.done ? '이 방은 마감됐어요.' : '친구에게 이 코드를 알려 주세요. 칸은 4개, 한 사람이 한 칸이에요.', c);
      const grid = cEl('div', 'cTiles', null, c), haveMine = d.tiles.some(t => t && t.mine), filled = d.tiles.filter(t => t).length;
      d.tiles.forEach((t, i) => {
        const tile = cEl('div', 'cTile' + (t ? ' on' : ''), null, grid); cEl('b', '', (i + 1) + '번 칸', tile);
        if (t) { cEl('span', '', t.mine ? '🖼 내 그림' : '🖼 ' + (t.nm || '친구'), tile); if (t.mine && !d.done) { const b = cEl('button', 'btn', '바꾸기', tile); b.type = 'button'; b.addEventListener('click', () => collabPick(cc, i)); } }
        else if (!d.done) { const b = cEl('button', 'btn', haveMine ? '여기로 옮기기' : '내 그림 넣기', tile); b.type = 'button'; b.addEventListener('click', () => collabPick(cc, i)); }
        else cEl('span', '', '비어 있어요', tile);
      });
      const rf = cEl('button', 'btn', '🔄 새로고침', c); rf.type = 'button'; rf.addEventListener('click', () => collabRoom(cc));
      if (d.me && !d.done) {
        const mg = cEl('button', 'btn primary', '🎨 한 장으로 합치기 (' + filled + '/4)', c); mg.type = 'button'; mg.disabled = filled < 2;
        mg.addEventListener('click', () => { mg.disabled = true; collabMerge(cc); });
        if (filled < 2) cEl('p', 'note', '두 칸 이상 채워지면 합칠 수 있어요.', c);
      }
      const bk = cEl('button', 'btn', '← 처음으로', box); bk.type = 'button'; bk.addEventListener('click', () => collabHome());
      if (msg) cEl('p', 'note', msg, box);
    }).catch(e => collabHome(cErr(e)));
  }
  function collabPick(cc, slot) {
    const box = $('#collabBody'); box.textContent = '';
    const c = cEl('div', 'card', null, box); cEl('h3', '', (slot + 1) + '번 칸에 넣을 내 그림', c);
    const list = works.filter(w => Array.isArray(w.strokes) && w.strokes.length);
    if (!list.length) cEl('p', 'note', '저장된 내 그림이 아직 없어요. 화실에서 그림을 그리고 저장한 뒤 다시 와 주세요.', c);
    list.forEach(w => {
      const b = cEl('button', 'btn', (w.title || '제목 없음') + ' · 선 ' + w.strokes.length + '개', c); b.type = 'button'; b.style.display = 'block'; b.style.width = '100%';
      b.addEventListener('click', () => {
        const fit = fitDoc({ kind: 'work', title: w.title || '', w: w.w, h: w.h, at: Date.now(), n: w.strokes.length, strokes: w.strokes });
        if (!fit) { collabRoom(cc, '그림이 너무 커서 넣을 수 없어요.'); return; }
        b.disabled = true;
        window.hwasil.collabPut(cc, slot, myName, fit.doc).then(() => { toast('칸에 넣었어요 🖼', 2500); collabRoom(cc); }).catch(e => collabRoom(cc, cErr(e)));
      });
    });
    const bk = cEl('button', 'btn', '← 돌아가기', box); bk.type = 'button'; bk.addEventListener('click', () => collabRoom(cc));
  }
  function collabMerge(cc) {
    window.hwasil.collabGet(cc, true).then(d => {
      if (!d || !d.me) throw new Error('x');
      const doc = composeCollab((d.tiles || []).map(t => t && t.doc ? { doc: t.doc } : null), d.title), fit = fitDoc(doc);
      if (!fit) { collabRoom(cc, '합친 그림이 너무 커서 저장할 수 없어요. 칸의 그림을 줄여서 다시 넣어 주세요.'); return; }
      if (!dbNS || !myCol_) { collabRoom(cc, '이 화면에서는 저장할 수 없어요.'); return; }
      const ref = myCol_.doc();
      return ref.set(fit.doc).then(() => { window.hwasil.collabDone(cc).catch(() => {}); $('#collab').hidden = true; toast('합작이 「내 그림」에 저장됐어요 🎉', 4000); askExhibit(Object.assign({ id: ref.id }, fit.doc)); });
    }).catch(e => collabRoom(cc, cErr(e)));
  }
  { const cyc = (seg, attr, names, label) => { const bs = Array.from(document.querySelectorAll(seg + ' button')), i = bs.findIndex(b => b.classList.contains('on')), nx = bs[(i + 1) % bs.length]; nx.click(); toast(label + ': ' + (names[nx.dataset[attr]] || nx.textContent), 2200); };
    $('#timeQuick').addEventListener('click', () => { if (started) cyc('#tSeg', 't', { auto: '자동 (시계에 맞춤)', day: '낮', sunset: '노을', night: '밤' }, '시간'); });
    $('#wxQuick').addEventListener('click', () => { if (started) cyc('#wSeg', 'w', { auto: '자동', clear: '맑음', rain: '비', snow: '눈', fog: '안개' }, '날씨'); }); }
  $('#collabBtn').addEventListener('click', () => { if (!started) return; collabHome(); $('#collab').hidden = false; });
  $('#collabClose').addEventListener('click', () => { $('#collab').hidden = true; });
  $('#collab').addEventListener('click', e => { if (e.target === $('#collab')) $('#collab').hidden = true; });
  Object.assign(window.__fun, { vote: vote, loadVote: loadVote, compose: composeCollab, works: () => works, collabHome: collabHome });

  function finalizeShadows() {
    if (!HI) return;
    const ok = { BoxGeometry: 1, CylinderGeometry: 1, SphereGeometry: 1, ConeGeometry: 1, LatheGeometry: 1, TorusGeometry: 1, IcosahedronGeometry: 1, ExtrudeGeometry: 1 };
    scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.geometry && ok[o.geometry.type] && !o.userData.noShadow && o.material && !o.material.transparent && o.material.visible !== false && o.material !== inkM) o.castShadow = true; });
  }
  finalizeShadows();
  if (store('hw-in') === '1') { $('#intro').hidden = true; toast('다시 들어가는 중…', 4000); setTimeout(() => $('#startBtn').click(), 0); }   /* reload: skip the entry screen */
  requestAnimationFrame(frame);
})();
