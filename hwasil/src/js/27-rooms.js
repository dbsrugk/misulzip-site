  /* ---------- several studios (named rooms), 20 people each ---------- */
  const ROOM_CAP = 20, ROOM_MAX = 6;
  let lobby = null, roomNum = 0, switching = false, lobbyPeers = [], lobbyFailed = false;
  function roomCount(n) {
    let c = 0;
    lobbyPeers.forEach(p => { if (p.kind === 'viewer' && p.presence && p.presence.r === n) c++; });
    return c;
  }
  function pickRoom() { for (let n = 1; n <= ROOM_MAX; n++) { if (roomCount(n) < ROOM_CAP) return n; } return 1; }
  function updateRoomChip() {
    const el = $('#online');
    if (!lobby) el.textContent = lobbyFailed ? '연결 안 됨 · 눌러서 다시 시도' : '연결 중…';
    else if (!roomNum) el.textContent = '연결 중…';
    else el.textContent = '화실 ' + roomNum + ' · ' + inRoomCount + '/' + ROOM_CAP + '명';
  }
  function clearWorld() {
    remotes.forEach(r => { scene.remove(r.av.group); if (r.skiff) scene.remove(r.skiff); }); remotes.clear();
    for (const k in boards) delete boards[k];
    for (const k in lastWant) delete lastWant[k];
    easels.forEach(e => { paintWork(e.cvs, { w: 4, h: 3, strokes: [] }, '#d8d0c0'); e.tex.needsUpdate = true; });
    inRoomCount = 1; myEasel = -1; mySeat = -1;
  }
  async function enterRoom(n) {
    if (!lobby || switching) return;
    switching = true;
    try {
      if (roomNS && roomNS !== lobby) { try { await roomNS.leave(); } catch (e) {} }
      roomNS = null; sendQ.length = 0; clearWorld();
      let nr = null;
      try { nr = await lobby.join('studio-' + n); } catch (e) { nr = null; }
      if (!nr) nr = lobby;
      roomNS = nr; roomNum = nr === lobby ? 1 : n;
      ['dn', 'ds', 'dwant', 'dl'].forEach(t => nr.on(t, onDraw));
      nr.onPeers(function (ch) { syncPeers(ch.peers); }, function () { if (roomNS === nr) { roomNS = null; syncPeers([]); } });
      lobby.presence({ r: roomNum }).catch(function () {});
      pushPresence(true);
    } finally { switching = false; updateRoomChip(); }
  }
  function renderRooms() {
    const st = window.hwasil && window.hwasil.stats;
    $('#roomsDiag').textContent = st ? '연결 상태 · 로비 ' + st.lobby + ' · 화실 ' + st.room + ' · 받은 메시지 ' + st.rx + ' · 보낸 메시지 ' + st.tx : '';
    const list = $('#roomsList'); list.textContent = '';
    for (let n = 1; n <= ROOM_MAX; n++) {
      const c = roomCount(n), row = document.createElement('div'); row.className = 'roomRow';
      const nm = document.createElement('div'); nm.className = 'n'; nm.textContent = '화실 ' + n;
      const ct = document.createElement('div'); ct.className = 'c'; ct.textContent = c + '/' + ROOM_CAP + '명';
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn' + (n === roomNum ? '' : ' primary');
      if (n === roomNum) { bt.textContent = '여기 있어요'; bt.disabled = true; }
      else if (c >= ROOM_CAP) { bt.textContent = '가득 참'; bt.disabled = true; }
      else { bt.textContent = '입장'; bt.addEventListener('click', () => { $('#rooms').hidden = true; enterRoom(n); }); }
      const left = document.createElement('div'); left.className = 'l'; left.appendChild(nm); left.appendChild(ct);
      row.appendChild(left); row.appendChild(bt); list.appendChild(row);
    }
  }
  $('#online').addEventListener('click', () => { if (lobbyFailed) { location.reload(); return; } if (!lobby || switching) return; renderRooms(); $('#rooms').hidden = false; });
  $('#roomsClose').addEventListener('click', () => { $('#rooms').hidden = true; });
