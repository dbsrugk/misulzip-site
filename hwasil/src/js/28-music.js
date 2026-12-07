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
    /* the open-air places have their own music too, by the name of the place I stand in (areaNameAt) */
    const PM = {
      '고흐의 노란 집': { chords: [[50, 57, 62, 66], [43, 55, 59, 62], [45, 52, 57, 61], [50, 54, 57, 62]], scale: [0, 2, 4, 5, 7, 9, 11], base: 62, type: 'triangle', dur: 1.1, amp: 0.07, bell: false, step: [0.5, 1.1], pad: 0.03 },        /* a country guitar in a sunny key */
      '모네의 정원': MOODS[3],
      '호쿠사이 파도관': { chords: [[50, 57, 62, 69], [48, 55, 62, 67]], scale: [0, 1, 5, 7, 8], base: 62, type: 'triangle', dur: 2.2, amp: 0.085, bell: true, step: [1.2, 3.0], pad: 0.02 },                                           /* a koto: the in scale, plucked and left to ring */
      '르누아르의 무도회': { chords: [[48, 55, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [48, 55, 60, 64]], scale: [0, 2, 4, 5, 7, 9, 11], base: 72, type: 'sawtooth', dur: 0.55, amp: 0.034, bell: false, step: [0.5, 0.5], pad: 0.02, waltz: 0.5 },   /* a waltz for the dancers: bass, two chords, and an accordion tune */
      '드가의 발레 무대': { chords: [[45, 52, 57, 60], [50, 57, 62, 65], [43, 50, 55, 59], [48, 55, 60, 64]], scale: [0, 2, 4, 5, 7, 9, 11], base: 69, type: 'triangle', dur: 1.0, amp: 0.075, bell: false, step: [0.4, 0.4], pad: 0.02, waltz: 0.4 },    /* the class pianist: a quicker three-in-a-bar */
      '쇠라의 점묘 공원': { chords: [[53, 60, 65, 69], [48, 55, 60, 64]], scale: [0, 2, 4, 7, 9], base: 77, type: 'sine', dur: 0.45, amp: 0.07, bell: true, step: [0.28, 0.9], pad: 0.03 },                                               /* dots of sound: a music box, every note short */
      '도토리 궁': { chords: [[45, 52, 57, 64], [43, 50, 57, 62]], scale: [0, 2, 5, 7, 9], base: 57, type: 'triangle', dur: 2.8, amp: 0.085, bell: false, step: [1.6, 3.6], pad: 0.03 },                                                  /* a slow gayageum in the court */
      '등불 야시장': { chords: [[50, 57, 62, 69], [55, 62, 67, 71], [52, 59, 64, 67], [57, 61, 64, 69]], scale: [0, 2, 4, 7, 9], base: 74, type: 'triangle', dur: 0.5, amp: 0.06, bell: true, step: [0.24, 0.6], pad: 0.02 },                /* a lively festival tune over the murmur of the market */
      '동굴 갤러리': MOODS[4], '깊은 동굴': MOODS[4],
      '등대 섬': { chords: [[48, 55, 62, 67], [46, 53, 60, 65]], scale: [0, 2, 7, 9], base: 67, type: 'sine', dur: 4, amp: 0.05, bell: true, step: [2.6, 5.0], pad: 0.05 },
      '눈밭': { chords: [[52, 59, 64, 71], [50, 57, 64, 69]], scale: [0, 2, 4, 7, 9], base: 76, type: 'sine', dur: 3, amp: 0.05, bell: true, step: [1.8, 3.6], pad: 0.04 },
      '알프스 마을': { chords: [[48, 55, 60, 64], [53, 60, 65, 69], [43, 55, 59, 62]], scale: [0, 2, 4, 5, 7, 9, 11], base: 72, type: 'triangle', dur: 1.4, amp: 0.06, bell: true, step: [0.7, 1.6], pad: 0.03 }
    };
    const WOOD = { '고흐의 노란 집': 1, '호쿠사이 파도관': 1, '르누아르의 무도회': 1, '드가의 발레 무대': 1 }, STONE = { '등불 야시장': 1, '도토리 궁': 1, '동굴 갤러리': 1, '깊은 동굴': 1, '조각 전시관': 1, '등대 섬': 1 };
    let ctx = null, master = null, verbIn = null, dryIn = null, windG = null, waterG = null, rainG = null, crowdG = null, wb = null;
    let place = '', bt = 0, stepAt = 0, bugAt = 0, dripAt = 0, frogAt = 0; const cnt = { steps: 0, bugs: 0, drips: 0, frogs: 0, waltz: 0 };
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
      windG = loop('lowpass', 520, 0.6); waterG = loop('bandpass', 1100, 0.5); rainG = loop('highpass', 2600, 0.4); crowdG = loop('bandpass', 380, 0.7);   /* crowdG: the murmur of the night market */
      { const n = Math.floor(ctx.sampleRate * 0.25); wb = ctx.createBuffer(1, n, ctx.sampleRate); const d = wb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = rr() * 2 - 1; }   /* a short burst of plain noise: footsteps */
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
    /* one footstep: a short burst of noise shaped for what is underfoot */
    function step(t, kind) {
      const sr = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); sr.buffer = wb; sr.playbackRate.value = 0.8 + rr() * 0.4;
      const K = kind === 'wood' ? ['bandpass', 260, 1.4, 0.16, 0.07] : kind === 'stone' ? ['bandpass', 1500, 0.9, 0.07, 0.05] : ['lowpass', 850, 0.4, 0.075, 0.1];   /* grass: soft and dull */
      f.type = K[0]; f.frequency.value = K[1] * (0.9 + rr() * 0.2); f.Q.value = K[2]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(K[3] * (0.75 + rr() * 0.4), t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + K[4]);
      sr.connect(f); f.connect(g); g.connect(dryIn); sr.start(t); sr.stop(t + K[4] + 0.05); cnt.steps++;
    }
    function cricket(t) { const f0 = 3900 + rr() * 700, n = 3 + Math.floor(rr() * 4); for (let k = 0; k < n; k++) { const o = ctx.createOscillator(), g = ctx.createGain(), s0 = t + k * 0.075; o.type = 'sine'; o.frequency.value = f0; g.gain.setValueAtTime(0.0001, s0); g.gain.exponentialRampToValueAtTime(0.011, s0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s0 + 0.05); o.connect(g); out(g); o.start(s0); o.stop(s0 + 0.07); } cnt.bugs++; }
    function drip(t) { const o = ctx.createOscillator(), g = ctx.createGain(), f0 = 1100 + rr() * 900; o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + 0.09); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(g); g.connect(verbIn); o.start(t); o.stop(t + 0.2); cnt.drips++; }
    function frog(t) { const n = 2 + Math.floor(rr() * 2); for (let k = 0; k < n; k++) { const o = ctx.createOscillator(), g = ctx.createGain(), s0 = t + k * 0.22; o.type = 'square'; o.frequency.setValueAtTime(150 + rr() * 20, s0); o.frequency.linearRampToValueAtTime(210, s0 + 0.1); g.gain.setValueAtTime(0.0001, s0); g.gain.exponentialRampToValueAtTime(0.012, s0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s0 + 0.13); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; o.connect(f); f.connect(g); out(g); o.start(s0); o.stop(s0 + 0.15); } cnt.frogs++; }
    function where() {
      if (pos.x > RM.hx) zone = 'out'; else zone = (pos.z > GZ0 || (pos.z < -RM.hz && Math.abs(pos.x) < 21)) ? 'hall' : 'studio';
      lake = zone === 'out' ? clamp(1 - Math.hypot(pos.x - LAKE.x, pos.z - LAKE.z) / 26, 0, 1) : 0;
      sea = zone === 'out' ? clamp((pos.x - 112) / 30, 0, 1) : 0;
      place = zone === 'out' ? areaNameAt(pos.x, pos.z) : '';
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
      crowdG.gain.setTargetAtTime(place === '등불 야시장' ? 0.05 + 0.02 * Math.sin(now * 0.9) + 0.015 * Math.sin(now * 2.3) : 0, now, 1.2);
      /* footsteps everywhere but the marble hall (which has its recorded ones) and the water: wood in the studio and on the plank floors, stone in the market and the court, grass elsewhere */
      if (walkAmp > 0.3 && zone !== 'hall' && level() > 0 && !swimAt(pos.x, pos.z)) { if (stepAt < now) stepAt = now + 0.02; while (stepAt < now + 0.45) { step(stepAt, zone === 'studio' || WOOD[place] ? 'wood' : STONE[place] ? 'stone' : 'grass'); stepAt += 0.31 + rr() * 0.03; } } else stepAt = 0;
      if (level() <= 0) return;
      const md = wing >= 0 ? MOODS[wing] : (PM[place] || null), mk = wing >= 0 ? 'w' + wing : PM[place] ? 'p' + place : zone;
      if (!chordAt || chordAt < now - 1 || mk !== lastMk) { lastMk = mk; chordAt = now + 0.1; noteAt = chordAt + (md ? 0.5 : 0.8); ci = 0; pi = 4; bt = 0; }   /* a new place: a new piece starts at once */
      if (!jingled) { jingled = true; CHORDS[0].forEach((m, k) => tone(mtof(m + 12), now + 0.03 + k * 0.17, 2.6, 'triangle', 0.075, true)); }   /* a little arpeggio, audible right away */
      const chords = md ? md.chords : CHORDS, quick = now < firstT + 5;
      while (chordAt < now + 1.5) { const amp = md ? md.pad : zone === 'hall' ? 0.045 : 0.035; chords[ci].forEach((m, k) => pad(m, chordAt + k * 0.3, CL + 3, amp, quick ? 0.8 : 3)); ci = (ci + 1) % chords.length; chordAt += CL; }
      while (noteAt < now + 1.2) {
        if (md) {
          const sc = md.scale, n = sc.length;
          if (md.waltz) {                                                /* three in a bar: the bass on one, the chord on two and three, the tune over it */
            const ch = md.chords[(ci + md.chords.length - 1) % md.chords.length], b3 = bt % 3;
            if (b3 === 0) tone(mtof(ch[0] - 12), noteAt, md.waltz * 1.8, 'triangle', 0.1, false); else { tone(mtof(ch[1]), noteAt, md.waltz * 0.55, 'sine', 0.038, false); tone(mtof(ch[2]), noteAt, md.waltz * 0.55, 'sine', 0.038, false); }
            if (b3 === 0 || rr() < 0.62) { pi = clamp(pi + (rr() < 0.5 ? -1 : 1) * (rr() < 0.25 ? 2 : 1), 0, 2 * n - 1); tone(mtof(md.base + sc[pi % n] + 12 * Math.floor(pi / n)), noteAt, b3 === 0 ? md.dur * 1.6 : md.dur, md.type, md.amp, md.bell); }
            bt++; cnt.waltz++; noteAt += md.waltz; continue;
          }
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
      if (zone === 'out' && ATM.night > 0.6 && ATM.rain < 0.3 && sea < 0.6 && !/동굴|눈밭/.test(place) && now > bugAt) { cricket(now + 0.05); bugAt = now + 0.5 + rr() * 2.2; }      /* the night has crickets where the day has birds */
      if (place === '모네의 정원' && ATM.night > 0.6 && now > frogAt) { frog(now + 0.05); frogAt = now + 3 + rr() * 6; }                                                        /* and frogs by the lily pond */
      if (/동굴/.test(place) && now > dripAt) { drip(now + 0.05); dripAt = now + 0.8 + rr() * 3.5; }                                                                           /* water drips in the caves */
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
      /* short sounds for things I do: a tap on a button, a stamp in the album, a picture hung, a goal reached */
      ui(kind) { if (!ctx || ctx.state !== 'running' || level() <= 0) return false; const now = ctx.currentTime + 0.01; cnt.ui = (cnt.ui || 0) + 1;
        if (kind === 'tap') tone(1150, now, 0.06, 'sine', 0.03, false);
        else if (kind === 'stamp') { tone(150, now, 0.14, 'sine', 0.12, false); tone(1320, now + 0.07, 0.4, 'sine', 0.05, true); }
        else if (kind === 'hang') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, now + i * 0.075, 0.55, 'triangle', 0.065, true));
        else if (kind === 'done') [659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => tone(f, now + i * 0.09, 0.7, 'triangle', 0.06, true));
        else tone(880, now, 0.3, 'sine', 0.045, true);
        return true; },
      setVol(v) { vol = clamp(v, 0, 1); store('hw-vol', String(vol)); apply(); },
      get on() { return on; }, get vol() { return vol; },
      hint() { if (on && (!ctx || ctx.state !== 'running')) toast('🎵 화면을 한 번 터치하면 음악이 시작돼요', 5000); },
      meter() { if (!ctx) return null; if (!music._an) { music._an = ctx.createAnalyser(); music._an.fftSize = 2048; master.connect(music._an); music._buf = new Float32Array(2048); } music._an.getFloatTimeDomainData(music._buf); let pk = 0, sq = 0; for (let i = 0; i < 2048; i++) { const v = music._buf[i]; pk = Math.max(pk, Math.abs(v)); sq += v * v; } return { peak: pk, rms: Math.sqrt(sq / 2048) }; },   /* how loud it is right now (for checking the balance between places) */
      state() { where(); return { on: on, vol: vol, ctx: ctx ? ctx.state : 'none', zone: zone, wing: wing, place: place, mood: lastMk, cnt: Object.assign({}, cnt) }; }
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

  /* ----- the feel of pressing things: a small sound, and on a phone a short buzz (settings: 진동) ----- */
  const buzzOn = () => store('hw-buzz') !== '0';
  function buzz(pat) { try { if (buzzOn() && navigator.vibrate) navigator.vibrate(pat); } catch (e) {} }
  let juiceN = 0;
  function juice(kind, x, y, z) { juiceN++; music.ui(kind); buzz(kind === 'tap' ? 8 : kind === 'hang' || kind === 'done' ? [18, 40, 28] : 16); if (x !== undefined) sparkleAt(x, y, z); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button, .chip, .roomRow, .sw, .emo'); if (b && !b.disabled && started) juice('tap'); }, true);
  (function () { const paint = () => document.querySelectorAll('#bzSeg button').forEach(b => b.classList.toggle('on', (b.dataset.b === '1') === buzzOn()));
    document.querySelectorAll('#bzSeg button').forEach(b => b.addEventListener('click', () => { store('hw-buzz', b.dataset.b); paint(); if (b.dataset.b === '1') buzz(30); })); paint(); })();
  window.__juice = { n: () => juiceN, buzzOn: buzzOn };
