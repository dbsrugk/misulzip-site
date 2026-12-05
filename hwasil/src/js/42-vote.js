  /* ---------- monthly vote (이달의 작품): a tab in the hall of fame ---------- */
  const vote = { month: '', mine: [], n: {}, last: null, off: false };
  const kstNow = () => new Date(Date.now() + 9 * 3600000);
  const monthKey = () => kstNow().toISOString().slice(0, 7);
  const prevMonthKey = () => { const d = kstNow(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); };
  function loadVote(done) {
    const hw = window.hwasil; vote.month = monthKey();
    if (!hw || !hw.voteTop) { vote.off = true; if (done) done(); return; }
    Promise.all([hw.voteTop(vote.month), hw.voteTop(prevMonthKey())]).then(r => {
      if (!r[0]) vote.off = true; else { vote.off = false; vote.mine = r[0].mine || []; vote.n = {}; (r[0].top || []).forEach(t => { vote.n[t.id] = t.n; }); }
      const pt = r[1] && r[1].top && r[1].top[0]; vote.last = pt && pt.n >= 2 ? pt : null;
      if (done) done();
    }).catch(() => { vote.off = true; if (done) done(); });
  }
  function drawVote(list) {
    list.textContent = '';
    const el = (tag, cls, txt, par) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; if (par) par.appendChild(e); return e; };
    if (vote.off) { el('p', 'empty', '이달의 투표는 곧 열려요 🛠 (준비 중이에요)', list); return; }
    el('p', 'empty', vote.month.replace('-', '년 ') + '월 투표 · 마음에 드는 친구 작품에 3표까지 줄 수 있어요 (남은 표 ' + (3 - vote.mine.length) + '). 이미 준 표를 다시 누르면 취소돼요. 내 작품에는 누를 수 없고, 달이 바뀌면 새로 시작해요.', list);
    if (vote.last) el('p', 'empty', '🏅 지난달 이달의 작품: 「' + (vote.last.title || '제목 없음') + '」 · ' + (vote.last.artist || '이름 없는 화가') + ' (' + vote.last.n + '표)', list);
    const items = fameItems('work').sort((a, b) => (vote.n[b.work.id] || 0) - (vote.n[a.work.id] || 0) || b.at - a.at).slice(0, 40);
    if (!items.length) el('p', 'empty', '아직 전시된 작품이 없어요.', list);
    items.forEach(it => {
      const id = it.work.id, mineWork = isMine(it.work), voted = vote.mine.indexOf(id) >= 0, n = vote.n[id] || 0;
      const row = el('div', 'roomRow', null, list), l = el('div', 'l', null, row);
      el('div', 'n', it.title, l); el('div', 'c', it.sub + (n ? ' · 🗳 ' + n + '표' : ''), l);
      const go = el('button', 'btn', '보러 가기', row); go.type = 'button'; go.addEventListener('click', () => { $('#fame').hidden = true; goPlace(it.pl); });
      const vb = el('button', 'btn' + (voted ? ' primary' : ''), mineWork ? '내 작품' : voted ? '✓ 투표함' : '투표하기', row); vb.type = 'button'; vb.disabled = mineWork;
      vb.addEventListener('click', () => {
        vb.disabled = true;
        window.hwasil.vote(vote.month, id).then(r => { vote.mine = r.mine || []; vote.n[id] = r.n; if (fame.tab === 'vote') drawVote(list); }).catch(e => {
          vb.disabled = false;
          const c = e && e.code; toast(c === 'quota_exceeded' ? '한 달에 3표까지예요. 이미 준 표를 눌러 취소할 수 있어요.' : c === 'own_work' ? '내 작품에는 투표할 수 없어요.' : c === 'off' ? '투표는 곧 열려요.' : '투표하지 못했어요. 잠시 뒤 다시 해 주세요.', 4000);
        });
      });
    });
  }
  function renderVote(list) {
    list.textContent = ''; const p = document.createElement('p'); p.className = 'empty'; p.textContent = '불러오는 중…'; list.appendChild(p);
    loadVote(() => { if (fame.tab === 'vote' && !$('#fame').hidden) drawVote(list); });
  }

