  /* ---------- healing music: a gentle piece the browser plays by itself (no audio files), changing with where you stand ---------- */
  const music = (function () {
    const AC = window.AudioContext || window.webkitAudioContext;
    const CHORDS = [[48, 55, 59, 64], [45, 55, 60, 64], [41, 53, 57, 64], [43, 55, 59, 62]], PENT = [0, 2, 4, 7, 9], CL = 9;
    /* every wing of the grand gallery has its own mood: chords, scale, instrument, pace */
    const MOODS = [
      { chords: [[50, 57, 62, 65], [48, 55, 60, 64], [53, 57, 60, 65], [46, 53, 58, 62]], scale: [0, 2, 3, 5, 7, 9, 10], base: 62, type: 'triangle', dur: 1.8, amp: 0.075, bell: false, step: [1.0, 2.0], pad: 0.03 },      /* renaissance: a lute and a modal tune */
      { chords: [[48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]], scale: [0, 2, 4, 5, 7, 9, 11], base: 72, type: 'sawtooth', dur: 0.9, amp: 0.028, bell: true, step: [0.45, 0.95], pad: 0.025 },   /* baroque: a bright, busy harpsichord */
      { chords: [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]], scale: [0, 2, 3, 5, 7, 8, 10], base: 57, type: 'triangle', dur: 3.4, amp: 0.07, bell: false, step: [1.8, 3.4], pad: 0.05 },     /* romantic: a slow piano in a minor key */
      { chords: [[48, 55, 59, 66], [50, 57, 61, 67], [52, 59, 63, 69], [46, 53, 57, 64]], scale: [0, 2, 4, 6, 8, 10], base: 72, type: 'sine', dur: 3.6, amp: 0.05, bell: true, step: [1.6, 3.0], pad: 0.04 },          /* impressionist: floating whole tones */
      { chords: [[40, 47, 52, 59]], scale: [0, 3, 7, 10], base: 60, type: 'sine', dur: 4, amp: 0.045, bell: false, step: [3.0, 5.5], pad: 0.05 },                                                                          /* modern: a quiet drone and few notes */
      { chords: [[50, 57, 62, 69], [52, 59, 64, 71]], scale: [0, 2, 5, 7, 9], base: 62, type: 'triangle', dur: 1.5, amp: 0.08, bell: false, step: [1.4, 3.2], pad: 0.025 }                                              /* east asia: a plucked pentatonic tune */
    ];
    let ctx = null, master = null, verbIn = null, dryIn = null, windG = null, waterG = null, rainG = null;
    const smp = {};                                                    /* recorded loops (sounds/*.mp3, CC0): footsteps, the fountain, the air of a big hall; filled in when they have loaded */
    let on = store('hw-music') !== '0', vol = parseFloat(store('hw-vol')); vol = isNaN(vol) ? 0.7 : clamp(vol, 0, 1);
    let timer = 0, chordAt = 0, ci = 0, noteAt = 0, pi = 4, birdAt = 0, zone = 'studio', lake = 0, sea = 0, wing = -1, lastMk = '', firstT = 0, jingled = false;
    const mtof = m => 440 * Math.pow(2, (m - 69) / 12), rr = () => Math.random();
    function init() {
      if (ctx) return true; if (!AC) return false;
      try { ctx = new AC(); } catch (e) { ctx = null; return false; }
      master = ctx.createGain(); master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; master.connect(comp); comp.connect(ctx.destination);   /* louder, but never harsh */
      const len = Math.floor(ctx.sampleRate * 2.6), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (rr() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
      const cv = ctx.createConvolver(); cv.buffer = ir; const vg = ctx.createGain(); vg.gain.value = 0.7; cv.connect(vg); vg.connect(master);
      verbIn = ctx.createGain(); verbIn.connect(cv); dryIn = ctx.createGain(); dryIn.gain.value = 0.75; dryIn.connect(master);
      const nl = ctx.sampleRate * 2, nb = ctx.createBuffer(1, nl, ctx.sampleRate), nd = nb.getChannelData(0); let b0 = 0;
      for (let i = 0; i < nl; i++) { b0 = 0.97 * b0 + 0.03 * (rr() * 2 - 1); nd[i] = b0 * 6; }      /* soft, low noise: wind and water */
      const loop = (type, freq, q) => { const sr = ctx.createBufferSource(); sr.buffer = nb; sr.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; sr.connect(f); f.connect(g); g.connect(master); sr.start(); return g; };
      windG = loop('lowpass', 520, 0.6); waterG = loop('bandpass', 1100, 0.5); rainG = loop('highpass', 2600, 0.4);
      ['footsteps_marble', 'fountain_loop', 'room_tone'].forEach(n => {
        fetch('sounds/' + n + '.mp3').then(r => r.arrayBuffer()).then(ab => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej))).then(buf => {
          const sr = ctx.createBufferSource(); sr.buffer = buf; sr.loop = true; const g = ctx.createGain(); g.gain.value = 0; sr.connect(g); g.connect(master); sr.start(); smp[n] = g;
        }).catch(() => {});
      });
      return true;
    }
    function out(g) { g.connect(dryIn); g.connect(verbIn); }
    function tone(freq, t, dur, type, amp, bell) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); out(g); o.start(t); o.stop(t + dur + 0.1);
      if (bell) { const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.type = 'sine'; o2.frequency.value = freq * 3.99; g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(amp * 0.2, t + 0.006); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.22); o2.connect(g2); out(g2); o2.start(t); o2.stop(t + dur * 0.3); }
    }
    function pad(midi, t, dur, amp, att) {
      att = att || 3;
      [-5, 5].forEach(dt => {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = dt < 0 ? 'triangle' : 'sine'; o.frequency.value = mtof(midi); o.detune.value = dt;
        f.type = 'lowpass'; f.frequency.value = 700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + att); g.gain.setValueAtTime(amp, t + dur - 3.2); g.gain.linearRampToValueAtTime(0, t + dur);
        o.connect(f); f.connect(g); out(g); o.start(t); o.stop(t + dur + 0.1);
      });
    }
    function chirp(t) {
      const n = 2 + Math.floor(rr() * 3), f0 = 2300 + rr() * 1300;
      for (let k = 0; k < n; k++) {
        const o = ctx.createOscillator(), g = ctx.createGain(), s = t + k * 0.15; o.type = 'sine';
        o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f0 * 1.4, s + 0.08);
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.03, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.11);
        o.connect(g); out(g); o.start(s); o.stop(s + 0.14);
      }
    }
    function where() {
      if (pos.x > RM.hx) zone = 'out'; else zone = (pos.z > GZ0 || (pos.z < -RM.hz && Math.abs(pos.x) < 21)) ? 'hall' : 'studio';
      lake = zone === 'out' ? clamp(1 - Math.hypot(pos.x - LAKE.x, pos.z - LAKE.z) / 26, 0, 1) : 0;
      sea = zone === 'out' ? clamp((pos.x - 112) / 30, 0, 1) : 0;
      wing = (pos.z < GGS && pos.z > GGZ && Math.abs(pos.x) < GG.hw + 2) ? [0, 1, 2, 3, 4, 5, 0, 1, 2, 4, 5][Math.max(0, wingAt(pos.z))] % MOODS.length : -1;   /* the five later zones reuse the music of the matching older ones */
    }
    function level() { return on && !document.hidden ? vol * 3.0 : 0; }            /* no waiting for the world to load: sound starts at the first tap */
    function tick() {
      timer = setTimeout(tick, 350);
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime; where();
      if (!firstT) firstT = now;
      master.gain.setTargetAtTime(level(), now, now < firstT + 4 ? 0.1 : 0.5);
      windG.gain.setTargetAtTime(zone === 'out' ? 0.04 + 0.02 * Math.sin(now * 0.3) + ATM.rain * 0.03 : 0, now, 0.8);
      rainG.gain.setTargetAtTime(ATM.rain * (zone === 'out' ? 0.05 : 0.018), now, 1.0);
      waterG.gain.setTargetAtTime(lake * 0.07 * (0.75 + 0.25 * Math.sin(now * 0.8)) + sea * 0.11 * (0.45 + 0.55 * Math.abs(Math.sin(now * 0.33))), now, 0.8);
      const rcz = (GGS - RM.hz) / 2, nearF = clamp(1 - Math.hypot(pos.x, pos.z - rcz) / 22, 0, 1);
      if (smp.room_tone) smp.room_tone.gain.setTargetAtTime(zone === 'hall' ? 0.16 : 0.05, now, 1.2);
      if (smp.fountain_loop) smp.fountain_loop.gain.setTargetAtTime(zone === 'hall' ? nearF * 0.5 : 0, now, 0.6);
      if (smp.footsteps_marble) smp.footsteps_marble.gain.setTargetAtTime(zone === 'hall' && walkAmp > 0.3 ? 0.28 : 0, now, 0.15);
      if (level() <= 0) return;
      const md = wing >= 0 ? MOODS[wing] : null, mk = md ? 'w' + wing : zone;
      if (!chordAt || chordAt < now - 1 || mk !== lastMk) { lastMk = mk; chordAt = now + 0.1; noteAt = chordAt + (md ? 0.5 : 0.8); ci = 0; pi = 4; }   /* a new place: a new piece starts at once */
      if (!jingled) { jingled = true; CHORDS[0].forEach((m, k) => tone(mtof(m + 12), now + 0.03 + k * 0.17, 2.6, 'triangle', 0.075, true)); }   /* a little arpeggio, audible right away */
      const chords = md ? md.chords : CHORDS, quick = now < firstT + 5;
      while (chordAt < now + 1.5) { const amp = md ? md.pad : zone === 'hall' ? 0.045 : 0.035; chords[ci].forEach((m, k) => pad(m, chordAt + k * 0.3, CL + 3, amp, quick ? 0.8 : 3)); ci = (ci + 1) % chords.length; chordAt += CL; }
      while (noteAt < now + 1.2) {
        if (md) {
          const sc = md.scale, n = sc.length;
          pi = clamp(pi + (rr() < 0.5 ? -1 : 1) * (rr() < 0.3 ? 2 : 1), 0, 2 * n - 1);
          const f = mtof(md.base + sc[pi % n] + 12 * Math.floor(pi / n));
          tone(f, noteAt, md.dur, md.type, md.amp, md.bell);
          if (rr() < 0.25) tone(f, noteAt + md.step[0] * 0.8, md.dur * 0.6, 'sine', md.amp * 0.3, false);
          noteAt += md.step[0] + rr() * (md.step[1] - md.step[0]);
          continue;
        }
        const hall = zone === 'hall' || ATM.night > 0.7;                 /* at night the piece turns lower and calmer */
        pi = clamp(pi + (rr() < 0.5 ? -1 : 1) * (rr() < 0.3 ? 2 : 1), 0, 9);
        const midi = (hall ? 60 : 72) + PENT[pi % 5] + 12 * Math.floor(pi / 5), f = mtof(midi);
        tone(f, noteAt, hall ? 3.4 : 2.6, hall ? 'sine' : 'triangle', hall ? 0.05 : 0.06, !hall);
        if (rr() < 0.25) tone(f, noteAt + 0.75, 2, 'sine', 0.02, false);
        noteAt += (hall ? 2.2 + rr() * 2.4 : zone === 'out' ? 1.1 + rr() * 1.6 : 1.5 + rr() * 2.2) + (rr() < 0.2 ? 2 : 0);
      }
      if (zone === 'out' && sea < 0.5 && ATM.night < 0.5 && ATM.rain < 0.3 && now > birdAt) { chirp(now + 0.05); birdAt = now + 2.5 + rr() * 5; }
    }
    function apply() { if (!ctx) return; if (on) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); } else if (ctx.state === 'running') ctx.suspend().catch(() => {}); if (master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.3); }
    function start() {
      if (!init()) return; apply(); clearTimeout(timer);
      if (ctx.state === 'running') tick(); else { timer = setTimeout(tick, 350); ctx.resume().then(() => { clearTimeout(timer); tick(); }).catch(() => {}); }   /* start the instant the browser lets the sound run */
    }
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) ctx.resume().catch(() => {}); });
    return {
      unlock() { if (on) start(); },                                   /* browsers only allow sound after a tap */
      toggle() { on = !on; store('hw-music', on ? '1' : '0'); if (on) start(); else apply(); return on; },
      setVol(v) { vol = clamp(v, 0, 1); store('hw-vol', String(vol)); apply(); },
      get on() { return on; }, get vol() { return vol; },
      hint() { if (on && (!ctx || ctx.state !== 'running')) toast('🎵 화면을 한 번 터치하면 음악이 시작돼요', 5000); },
      state() { where(); return { on: on, vol: vol, ctx: ctx ? ctx.state : 'none', zone: zone, wing: wing }; }
    };
  })();
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => window.addEventListener(ev, () => music.unlock(), { passive: true }));
  (function () {
    const b = $('#musicBtn'), r = $('#volRange');
    const paint = () => { b.textContent = music.on ? '🎵 음악 켜짐' : '🔇 음악 꺼짐'; b.setAttribute('aria-pressed', music.on ? 'true' : 'false'); };
    paint(); r.value = Math.round(music.vol * 100);
    b.addEventListener('click', () => { const o = music.toggle(); paint(); toast(o ? '음악을 켰어요 🎵' : '음악을 껐어요', 2000); });
    r.addEventListener('input', () => { music.setVol(r.value / 100); if (!music.on && r.value > 0) { music.toggle(); paint(); } });
  })();

