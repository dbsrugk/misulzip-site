  /* ---------- move my key to another device ---------- */
  const keyMsg = $('#keyMsg'), keyApply = $('#keyApply');
  function say(t, bad) { keyMsg.textContent = t; keyMsg.className = 'empty' + (bad ? ' bad' : ''); keyMsg.hidden = !t; }
  function fmtKey(k) { return (k.match(/.{1,4}/g) || []).join('-'); }
  $('#keyCopy').addEventListener('click', async () => {
    const k = window.hwasil && window.hwasil.getKey ? fmtKey(window.hwasil.getKey()) : '';
    if (!k) { say('열쇠를 찾지 못했어요. 새로고침해 주세요.', true); return; }
    let ok = false;
    try { await navigator.clipboard.writeText(k); ok = true; } catch (e) {}
    const box = $('#keyShow'); box.value = k; box.hidden = false;
    if (ok) say('복사했어요. 다른 기기에서 아래 칸에 붙여넣으면 돼요. (메모장이나 나에게 보내기 같은 곳에 두면 편해요)');
    else { box.focus(); box.select(); say('자동 복사가 안 돼요. 위 칸을 길게 눌러 직접 복사해 주세요.', true); }
  });
  let keyArm = 0;
  function keyDisarm() { clearTimeout(keyArm); keyArm = 0; keyApply.textContent = '이 열쇠로 바꾸기'; keyApply.classList.remove('danger'); }
  $('#keyInput').addEventListener('input', () => { keyDisarm(); say(''); });
  keyApply.addEventListener('click', () => {
    const raw = $('#keyInput').value.toLowerCase().replace(/[^0-9a-f]/g, '');
    if (raw.length !== 32) { say('열쇠가 맞지 않아요. 복사한 열쇠를 그대로 붙여넣어 주세요.', true); return; }
    if (window.hwasil.getKey() === raw) { say('이미 이 기기에서 쓰는 열쇠예요.'); return; }
    if (!keyArm) {
      keyApply.textContent = '정말 바꿀까요? 지금 열쇠는 먼저 복사해 두세요'; keyApply.classList.add('danger');
      keyArm = setTimeout(keyDisarm, 6000); return;
    }
    keyDisarm();
    if (!window.hwasil.setKey(raw)) { say('열쇠를 바꾸지 못했어요. 브라우저 저장이 막혀 있는지 확인해 주세요.', true); return; }
    say('바꿨어요. 다시 불러오는 중…'); setTimeout(() => location.reload(), 400);
  });

  const keyMerge = $('#keyMerge'); let mergeArm = 0;
  function mergeDisarm() { clearTimeout(mergeArm); mergeArm = 0; keyMerge.textContent = '작품 합치기 (이 열쇠 그림을 지금 열쇠로)'; keyMerge.classList.remove('danger'); }
  $('#keyInput').addEventListener('input', mergeDisarm);
  keyMerge.addEventListener('click', () => {
    const raw = $('#keyInput').value.toLowerCase().replace(/[^0-9a-f]/g, '');
    if (raw.length !== 32) { say('합칠 열쇠를 위 칸에 붙여넣어 주세요.', true); return; }
    if (window.hwasil.getKey() === raw) { say('지금 쓰는 열쇠와 같아요.'); return; }
    if (!window.hwasil.mergeKey) { say('지금은 합칠 수 없어요.', true); return; }
    if (!mergeArm) {
      say('그 열쇠를 살펴보는 중…'); mergeArm = -1;
      window.hwasil.peekKey(raw).then(r => {
        if (!r.works) { mergeArm = 0; say('그 열쇠에는 합칠 그림이 없어요. 열쇠를 다시 확인해 주세요.', true); return; }
        say('그 열쇠에는 그림 ' + r.works + '개(전시 중 ' + r.hung + '개)가 있어요.');
        keyMerge.textContent = '그림 ' + r.works + '개를 합칠까요? 한 번 더 누르면 합쳐요'; keyMerge.classList.add('danger'); mergeArm = setTimeout(mergeDisarm, 8000);
      }, () => { mergeArm = 0; say('열쇠를 확인하지 못했어요. 다시 해 주세요.', true); });
      return;
    }
    if (mergeArm === -1) return;
    mergeDisarm(); say('합치는 중…');
    window.hwasil.mergeKey(raw).then(r => {
      if (r && r.same) { say('지금 쓰는 열쇠와 같아요.'); return; }
      const left = (r.works_left || 0) + (r.hung_left || 0);
      say('합쳤어요. 그림 ' + r.works + '개, 전시 ' + r.hung + '개를 옮겼어요. 옛 열쇠를 쓰던 기기에서는 「이 열쇠로 바꾸기」로 지금 열쇠를 붙여넣어야 같은 그림이 보여요.' + (left ? ' 한도(그림 60개, 전시 20개)를 넘어서 ' + left + '개는 옛 열쇠에 남았어요.' : ''));
    }, () => say('합치지 못했어요. 열쇠를 확인하고 다시 해 주세요.', true));
  });

  function sitAt(i) {
    const e = easels[i]; pos.x = e.sit.x; pos.z = e.sit.z; heading = e.heading; camYaw = heading + Math.PI; walkAmp = 0; myEasel = i;
  }
  function sit(i) { sitAt(i); openPad({ easel: i }); }

