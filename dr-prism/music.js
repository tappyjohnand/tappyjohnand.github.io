// The background music and the win fanfare: original, played live through Web Audio, no sound files.
// The song is counted in sixteenth notes; its sections change what plays, for about 80 seconds a loop.
'use strict';
(function () {
  const CHORDS = { Am: [57, 60, 64, 67], F: [53, 57, 60, 64], G: [55, 59, 62, 65], Dm: [50, 53, 57, 60], E: [52, 56, 59, 62], Em: [52, 55, 59, 62], C: [48, 52, 55, 59] };
  // Each bar of a tune: the sixteenth it starts on, then the note.
  const A = { chords: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'Dm', 'E'], tune: [
    { 0: 81, 3: 84, 6: 88, 8: 86, 11: 84, 14: 81 }, { 2: 79, 4: 81, 10: 76, 12: 79 },
    { 0: 81, 3: 84, 6: 89, 8: 88, 11: 84, 14: 81 }, { 2: 83, 4: 86, 8: 83, 10: 79, 12: 86 },
    { 0: 81, 3: 84, 6: 88, 8: 86, 11: 84, 14: 81 }, { 2: 79, 4: 81, 7: 84, 10: 86, 12: 87, 14: 88 },
    { 0: 89, 3: 86, 6: 81, 8: 77, 11: 81, 14: 86 }, { 0: 88, 4: 83, 6: 80, 8: 76 }] };
  const B = { chords: ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'E'], tune: [
    { 0: 84, 6: 81, 8: 84, 12: 89 }, { 0: 86, 6: 83, 8: 86, 12: 91 }, { 0: 83, 3: 88, 6: 91, 8: 88, 12: 83 }, { 0: 84, 3: 88, 6: 93, 10: 91, 12: 88 },
    { 0: 89, 4: 88, 6: 84, 8: 81, 12: 84 }, { 0: 91, 4: 89, 6: 86, 8: 83, 12: 86 }, { 0: 88, 3: 91, 6: 96, 10: 95, 12: 91 }, { 0: 92, 4: 88, 8: 83, 10: 86, 12: 88 }] };
  const SONG = [ // drums: 0 none, 1 light, 2 full; lift: the tune's octave
    { part: A, drums: 1, bass: true, tune: false, lift: 0 }, { part: A, drums: 2, bass: true, tune: true, lift: 0 },
    { part: B, drums: 2, bass: true, tune: true, lift: 0 }, { part: A, drums: 1, bass: false, tune: true, lift: -12 },
    { part: B, drums: 2, bass: true, tune: true, lift: 0, pair: true }];
  const BASS = { 0: 0, 3: 0, 6: 12, 8: 0, 11: 7, 14: 12 }, PLUCK = { 0: 0, 2: 2, 5: 1, 7: 3, 8: 2, 10: 1, 13: 3, 15: 2 };
  const SHIFT = [0, 2, -3, 5]; // each level plays in one of four keys
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);

  function note(ac, out, n, at, dur, type, vol, cutoff) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = hz(n);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    if (cutoff) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(out); o.start(at); o.stop(at + dur + 0.02);
  }
  function kick(ac, out, at, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(45, at + 0.11);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
    o.connect(g).connect(out); o.start(at); o.stop(at + 0.22);
  }
  let hiss = null, hissOf = null;
  function noise(ac, out, at, dur, low, vol) { // hats, claps and the cymbal
    if (hissOf !== ac) { // the same made-up hiss every time, so no chance is involved
      hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); hissOf = ac;
      const d = hiss.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; d[i] = s / 0x3fffffff - 1; }
    }
    const b = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    b.buffer = hiss; f.type = 'highpass'; f.frequency.value = low;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    b.connect(f); f.connect(g); g.connect(out); b.start(at); b.stop(at + dur + 0.02);
  }

  /** Plays sixteenth number i of the song at time `at` (seconds on the audio clock). */
  function play(ac, out, i, at, six, level) {
    const sec = SONG[Math.floor(i / 128) % SONG.length], k = i % 128, bar = k >> 4, q = k % 16;
    const chord = CHORDS[sec.part.chords[bar]], up = SHIFT[level % SHIFT.length], fill = bar === 7 && q >= 12;
    if (sec.drums) {
      if (sec.drums === 2 ? q === 0 || q === 6 || q === 8 : q === 0 || q === 8) kick(ac, out, at, 0.4);
      if (sec.drums === 2 && (q === 4 || q === 12) || fill) noise(ac, out, at, 0.12, 1500, fill ? 0.06 + (q - 12) * 0.02 : 0.13);
      if (q % 2 === 0) noise(ac, out, at, q % 4 === 2 ? 0.07 : 0.03, 7000, q % 4 === 2 ? 0.07 : 0.045);
      if (k === 0) noise(ac, out, at, 1.1, 5000, 0.08);
    }
    if (sec.bass && q in BASS) { const n = chord[0] + BASS[q] + up - (chord[0] >= 53 ? 24 : 12); note(ac, out, n, at, 0.2, 'sawtooth', 0.2, 650); note(ac, out, n, at, 0.22, 'sine', 0.16); }
    if (q in PLUCK) note(ac, out, chord[PLUCK[q]] + 12 + up, at, 0.13, 'square', 0.045, 2600);
    const m = sec.tune && sec.part.tune[bar][q];
    if (m) {
      note(ac, out, m + up + sec.lift, at, 0.26, 'square', 0.075, 3600); note(ac, out, m + up + sec.lift, at, 0.4, 'triangle', 0.1);
      note(ac, out, m + up + sec.lift, at + six * 3, 0.2, 'triangle', 0.025); // a quick echo
      if (sec.pair) note(ac, out, chord[2] + 12 + up, at, 0.26, 'triangle', 0.06);
    }
  }

  /** When each star lands, in seconds after the win. */
  const STARS = [0.42, 0.62, 0.9];
  /** The win: a run up, a brass hit for each star, then a held chord with bells. Returns its length. */
  function fanfare(ac, out, at, stars, last) {
    [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => { note(ac, out, n, at + i * 0.055, 0.16, 'square', 0.07, 3500); note(ac, out, n + 12, at + i * 0.055, 0.2, 'triangle', 0.1); });
    const brass = (notes, t, dur, vol) => notes.forEach(n => { note(ac, out, n, t, dur, 'sawtooth', vol, 2400); note(ac, out, n + 0.08, t, dur, 'sawtooth', vol * 0.7, 2400); });
    const hits = [[55, 60, 64, 67], [57, 60, 65, 69], [60, 64, 67, 72]];
    for (let s = 0; s < stars; s++) { // each star lands on its own chord
      const t = at + STARS[s]; brass(hits[s], t, s === stars - 1 ? 0.3 : 0.2, 0.06); kick(ac, out, t, 0.4); noise(ac, out, t, 0.15, 2500, 0.1);
      [84, 88, 91].forEach((n, i) => note(ac, out, n + s * 2, t + i * 0.035, 0.35, 'sine', 0.1));
    }
    let t = at + STARS[stars - 1] + 0.3;
    if (last) { // the whole game done: one more climb
      for (const c of [[53, 57, 60, 65], [55, 59, 62, 67], [57, 61, 64, 69], [59, 62, 67, 71]]) { brass(c, t, 0.26, 0.06); kick(ac, out, t, 0.4); t += 0.24; }
    }
    brass([48, 60, 64, 67, 72], t, 1.5, 0.055); note(ac, out, 36, t, 1.3, 'triangle', 0.25); kick(ac, out, t, 0.5); noise(ac, out, t, 1.6, 4000, 0.12); // the big chord
    const bells = [96, 91, 88, 84, 88, 91, 96, 100, 103, 108], count = 4 + stars * 2;
    for (let i = 0; i < count; i++) note(ac, out, bells[i], t + 0.08 + i * 0.075, 0.6, 'sine', 0.08);
    return t + 1.7 - at;
  }
  window.MUSIC = { play, fanfare, STARS, length: SONG.length * 128 };
})();
