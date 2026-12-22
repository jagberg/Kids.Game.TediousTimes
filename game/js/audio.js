// audio.js — every sound is synthesised live with Web Audio. No audio files.
// The music is an ORIGINAL gloomy waltz in D minor (written for this game) with a variation for each area.
const hz = m => 440 * 2 ** ((m - 69) / 12);
const rnd = Math.random;

// [bass, chord, melody [[midi|null, beats]...]] — section A is the tune from the prototype, B is its answer.
const A = [
  [38, [53, 57, 62], [[69, 1], [74, .5], [73, .5], [74, 1]]],
  [45, [55, 61, 64], [[76, 1.5], [74, .5], [73, 1]]],
  [38, [53, 57, 62], [[77, 1], [76, .5], [74, .5], [69, 1]]],
  [43, [55, 58, 62], [[70, 1], [69, .5], [67, .5], [74, 1]]],
  [38, [53, 57, 62], [[65, 1], [69, 1], [74, 1]]],
  [46, [53, 58, 62], [[77, 1.5], [76, .5], [74, 1]]],
  [45, [55, 61, 64], [[73, 1], [76, .5], [79, .5], [76, 1]]],
  [38, [53, 57, 62], [[74, 2], [null, 1]]],
];
const B = [
  [41, [53, 57, 60], [[72, 1], [77, .5], [76, .5], [77, 1]]],
  [36, [52, 58, 60], [[76, 1.5], [74, .5], [72, 1]]],
  [41, [53, 57, 60], [[81, 1], [79, .5], [77, .5], [72, 1]]],
  [45, [55, 61, 64], [[73, 1], [76, 1], [79, 1]]],
  [38, [53, 57, 62], [[77, 1.5], [76, .5], [74, 1]]],
  [43, [55, 58, 62], [[70, 1], [74, 1], [79, 1]]],
  [45, [55, 61, 64], [[76, 1], [73, .5], [76, .5], [81, 1]]],
  [38, [53, 57, 62], [[74, 2], [null, 1]]],
];
// The Moonlight Rattler's own tune (Chapter Six): a galloping railway song in G minor, four beats to the bar. R1 is the song, R2 its answer.
const R1 = [
  [43, [58, 62, 67], [[74, 1], [74, .5], [75, .5], [74, 1], [70, 1]]],
  [43, [58, 62, 67], [[67, 1], [70, .5], [72, .5], [74, 2]]],
  [48, [60, 63, 67], [[75, 1], [74, .5], [72, .5], [75, 1], [79, 1]]],
  [50, [57, 60, 66], [[78, 1.5], [76, .5], [74, 2]]],
  [43, [58, 62, 67], [[79, 1], [77, .5], [75, .5], [74, 1], [70, 1]]],
  [51, [58, 63, 67], [[75, 1], [74, 1], [70, 1], [67, 1]]],
  [50, [57, 60, 66], [[69, 1], [72, .5], [70, .5], [69, 1], [66, 1]]],
  [43, [58, 62, 67], [[67, 3], [null, 1]]],
];
const R2 = [
  [46, [58, 62, 65], [[77, 1], [77, .5], [79, .5], [77, 1], [74, 1]]],
  [41, [57, 60, 65], [[72, 1], [74, .5], [75, .5], [77, 2]]],
  [48, [60, 63, 67], [[79, 1], [77, .5], [75, .5], [74, 1], [72, 1]]],
  [43, [58, 62, 67], [[74, 1.5], [72, .5], [70, 2]]],
  [51, [58, 63, 67], [[67, 1], [70, 1], [75, 1], [74, 1]]],
  [48, [60, 63, 67], [[72, 1], [75, .5], [74, .5], [72, 1], [70, 1]]],
  [50, [57, 60, 66], [[69, 1], [74, 1], [78, 1], [81, 1]]],
  [43, [58, 62, 67], [[79, 3], [null, 1]]],
];
// Little Shade's own tune (Chapter Seven): a dusty, unhurried song in E minor for harmonica, plucked strings and somebody whistling. S1 is the song, S2 its answer.
const S1 = [
  [40, [59, 64, 67], [[71, 1.5], [74, .5], [76, 2]]],
  [40, [59, 64, 67], [[79, 1], [76, .5], [74, .5], [71, 2]]],
  [45, [60, 64, 69], [[72, 1], [71, .5], [69, .5], [67, 1], [69, 1]]],
  [40, [59, 64, 67], [[71, 3], [null, 1]]],
  [43, [59, 62, 67], [[74, 1.5], [76, .5], [79, 1], [78, 1]]],
  [38, [57, 62, 66], [[74, 1], [71, .5], [69, .5], [66, 2]]],
  [47, [59, 63, 66], [[69, 1], [71, 1], [75, 1], [71, 1]]],
  [40, [59, 64, 67], [[76, 3], [null, 1]]],
];
const S2 = [
  [48, [60, 64, 67], [[79, 1], [79, .5], [81, .5], [83, 1], [79, 1]]],
  [43, [59, 62, 67], [[78, 1], [74, 1], [71, 2]]],
  [38, [57, 62, 66], [[74, .5], [76, .5], [78, 1], [81, 1], [78, 1]]],
  [40, [59, 64, 67], [[76, 3], [null, 1]]],
  [48, [60, 64, 67], [[72, 1], [76, 1], [79, 1], [76, 1]]],
  [45, [60, 64, 69], [[81, 1.5], [79, .5], [76, 2]]],
  [47, [59, 63, 66], [[78, 1], [75, 1], [71, 1], [75, 1]]],
  [40, [59, 64, 67], [[76, 2], [71, 1], [null, 1]]],
];
const shady = m => m === null ? null : m + ({ 7: 1, 0: 1, 2: 1 }[m % 12] || 0);        // E minor -> E major
const sunny = m => m === null ? null : m + ({ 10: 1, 3: 1 }[m % 12] || 0);              // G minor -> G major
const major = m => m === null ? null : m + ({ 5: 1, 10: 1, 0: 1 }[m % 12] || 0);       // D minor -> D major (for the lift)
const eerie = m => m === null ? null : m - ({ 9: 1, 4: 1 }[m % 12] || 0);              // flatten the fifths: nothing sits right

export const MOODS = {};                                      // mood name => function (t, bar 0-7, loop), with this = the Audio
export class Audio {
  constructor() { this.ctx = null; this.muted = false; this.mood = null; this.pending = null; this.bar = 0; this.loop = 0; this.barTime = 0; this.stepN = 0; }
  start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = c.createGain(); this.master.gain.value = .6; this.master.connect(c.destination);
    const len = c.sampleRate * 2.4, ir = c.createBuffer(2, len, c.sampleRate);                          // a gloomy, echoing hospital
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * (1 - i / len) ** 3; }
    const verb = c.createConvolver(); verb.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = .32; verb.connect(this.wet).connect(this.master); this.verb = verb;
    this.musicF = c.createBiquadFilter(); this.musicF.type = 'lowpass'; this.musicF.frequency.value = 18000;
    this.music = c.createGain(); this.music.gain.value = .0; this.music.connect(this.musicF); this.musicF.connect(this.master); this.musicF.connect(verb);
    this.sfx = c.createGain(); this.sfx.gain.value = .9; this.sfx.connect(this.master); this.sfx.connect(verb);
    const nb = this.noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
    this.barTime = c.currentTime + .2;
    setInterval(() => this.schedule(), 50);
    document.addEventListener('visibilitychange', () => { if (document.hidden) c.suspend(); else if (!this.muted) c.resume(); });
  }
  toggleMute() { if (!this.ctx) return this.muted; this.muted = !this.muted; this.master.gain.setTargetAtTime(this.muted ? 0 : .6, this.ctx.currentTime, .08); return this.muted; }
  get now() { return this.ctx.currentTime; }

  // ---------- instruments ----------
  note(type, midi, t, dur, gain, cutoff, { detune = 0, hold = false, out = this.music, attack = .03, vib = 0 } = {}) {
    const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.value = hz(midi); o.detune.value = detune; f.type = 'lowpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack);
    if (hold) { g.gain.setValueAtTime(gain, Math.max(t + attack, t + dur - .08)); g.gain.linearRampToValueAtTime(0, t + dur); }
    else g.gain.exponentialRampToValueAtTime(.001, t + dur);
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5; lg.gain.value = vib; l.connect(lg).connect(o.detune); l.start(t); l.stop(t + dur + .1); }
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + dur + .1);
  }
  noise(t, dur, { type = 'lowpass', f = 1000, f2 = null, q = 1, gain = .3, attack = .004, out = this.sfx } = {}) {
    const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(fl).connect(g).connect(out); s.start(t, rnd() * 1.5); s.stop(t + dur + .05);
  }
  tone(t, dur, { type = 'sine', f = 440, f2 = null, gain = .3, attack = .005, out = this.sfx, hold = false } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack);
    if (hold) { g.gain.setValueAtTime(gain, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur); } else g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05);
  }
  acc(m, t, d, g = .05) { for (const dt of [-7, 7]) this.note('sawtooth', m, t, d * .95, g, 2000, { detune: dt, hold: true }); }       // wheezy accordion
  box(m, t, d, g = .14) { this.note('triangle', m + 12, t, d * 1.8, g, 6000); this.note('sine', m + 24, t, d, g * .25, 8000); }            // music box
  glass(m, t, d, g = .1) { this.note('sine', m + 12, t, d, g, 5000, { attack: .25, hold: true, vib: 9 }); }
  organ(m, t, d, g = .06) { for (const [k, a] of [[0, 1], [12, .5], [19, .25]]) this.note('sine', m + k, t, d, g * a, 4000, { hold: true }); }

  // ---------- the music ----------
  setMood(name) { if (name === this.mood && !this.pending || name === this.pending) return; this.pending = name; if (this.ctx) { this.music.gain.cancelScheduledValues(this.now); this.music.gain.setTargetAtTime(0, this.now, .15); this.switchAt = this.now + .55; } }
  duck(k, tc = .3) { if (this.ctx) this.musicF.frequency.setTargetAtTime(k ? 600 : 18000, this.now, tc); }
  schedule() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    if (this.pending !== null && (this.mood === null || c.currentTime >= this.switchAt)) {
      this.mood = this.pending; this.pending = null; this.bar = 0; this.loop = 0; this.barTime = c.currentTime + .12;
      this.music.gain.cancelScheduledValues(c.currentTime); this.music.gain.setTargetAtTime(this.mood === 'silence' ? 0 : 1, c.currentTime, .25);
    }
    if (!this.mood || this.pending !== null) return;
    if (this.barTime < c.currentTime - .3) this.barTime = c.currentTime + .05;
    while (this.barTime < c.currentTime + .3) { this.barTime += this.playBar(this.mood, this.barTime); if (++this.bar === 8) { this.bar = 0; this.loop++; } }
  }
  playBar(mood, t) {
    const i = this.bar, L = this.loop;
    const mel = (sec, BT, fn) => { let tt = t; for (const [m, beats] of sec[i][2]) { if (m !== null) fn(m, tt, beats * BT); tt += beats * BT; } };
    if (MOODS[mood]) return MOODS[mood].call(this, t, i, L);     // a bonus chapter's own tune: returns how long the bar lasts
    if (mood === 'waltz') {                                   // the corridor: accordion, then music box, then the answer
      const BT = 60 / 104, sec = L % 4 === 2 ? B : A, [bass, chord] = sec[i];
      this.note('triangle', bass, t, BT * .9, .45, 700);
      for (const b of [1, 2]) for (const m of chord) this.note('square', m, t + b * BT, BT * .35, .035, 1300);
      mel(sec, BT, (m, tt, d) => { if (L % 4 === 1) this.box(m, tt, d); else this.acc(m, tt, d); if (L % 4 === 3) this.box(m, tt, d, .06); });
      return 3 * BT;
    }
    if (mood === 'ward') {                                    // a lullaby that has gone off
      const BT = 60 / 80, sec = L % 2 ? B : A, [bass, chord] = sec[i];
      this.note('triangle', bass, t, BT * 2.4, .3, 500);
      for (const m of chord) this.note('sine', m, t + 2 * BT, BT * .8, .035, 1500);
      if (L % 3 !== 2 || i < 4) mel(sec, BT, (m, tt, d) => this.box(m, tt, d, .12));
      return 3 * BT;
    }
    if (mood === 'records') {                                 // tiptoeing: plucked bass, a ticking clock, half a tune
      const BT = 60 / 70, [bass] = A[i];
      this.note('triangle', bass, t, BT * .35, .5, 500); this.note('triangle', bass + 7, t + 2 * BT, BT * .25, .2, 500);
      for (const b of [1, 2]) this.noise(t + b * BT, .03, { type: 'highpass', f: 5000, gain: .05, out: this.music });
      if (i < 4 === (L % 2 === 0)) mel(A, BT, (m, tt, d) => this.note('square', m - 12, tt, d * .9, .05, 650, { hold: true }));
      return 3 * BT;
    }
    if (mood === 'lift') {                                    // dreadful cheerful lift music (the tune, in a major key, on a cheap organ)
      const BT = 60 / 138, [bass, chord] = A[i];
      this.note('triangle', major(bass), t, BT * .8, .4, 800);
      for (const b of [1, 2]) for (const m of chord) this.note('sine', major(m) + 12, t + b * BT, BT * .3, .05, 3000);
      mel(A, BT, (m, tt, d) => this.organ(major(m), tt, d * .8, .09));
      for (const b of [0, 1, 1.5, 2]) this.noise(t + b * BT, .02, { type: 'highpass', f: 7000, gain: .04, out: this.music });
      return 3 * BT;
    }
    if (mood === 'xray') {                                    // the X-ray room: glassy, slow, slightly wrong
      const BT = 60 / 58;
      if (i % 4 === 0) { this.note('sine', 38, t, BT * 12, .22, 400, { attack: 2, hold: true }); this.note('sine', 45, t, BT * 12, .1, 400, { attack: 3, hold: true }); }
      if (i % 4 === 2) this.note('sine', 56, t, BT * 5, .05, 900, { attack: 2, hold: true, vib: 14 });
      if (i % 2 === 0) mel(L % 2 ? B : A, BT, (m, tt, d) => this.glass(eerie(m), tt, d * 1.6, .07));
      return 3 * BT;
    }
    if (mood === 'theatre') {                                 // the Operating Theatre: an organ holds its breath
      const BT = 60 / 60, [bass] = A[i];
      this.organ(bass, t, BT * 3, .1); this.tone(t, .25, { f: 70, f2: 40, gain: .35, out: this.music }); this.tone(t + .32, .2, { f: 60, f2: 38, gain: .2, out: this.music });
      if (i % 4 < 2) mel(A, BT, (m, tt, d) => this.note('sawtooth', m - 12, tt, d * .95, .05, 520, { hold: true, vib: 6 }));
      return 3 * BT;
    }
    if (mood === 'chase') {                                   // RUN: the waltz, far too fast, a tone higher
      const BT = 60 / 196, sec = L % 4 === 2 ? B : A, [bass, chord] = sec[i], up = 2;
      this.note('sawtooth', bass + up, t, BT * .8, .22, 500); this.note('triangle', bass + up, t, BT * .9, .4, 800);
      this.tone(t, .12, { f: 120, f2: 45, gain: .4, out: this.music });
      for (const b of [1, 2]) { for (const m of chord) this.note('sawtooth', m + up, t + b * BT, BT * .22, .03, 1800); this.noise(t + b * BT, .06, { type: 'bandpass', f: 1800, gain: .1, out: this.music }); }
      mel(sec, BT, (m, tt, d) => { this.acc(m + up, tt, d, .055); this.note('sawtooth', m + up + 12, tt, d * .6, .025, 3200); });
      if (i === 7) for (let k = 0; k < 6; k++) this.note('sawtooth', 62 + up + k * 2, t + BT * (1.5 + k * .25), BT * .22, .04, 2500);
      return 3 * BT;
    }
    if (mood === 'magic') {                                   // Presley believes: D major, at last
      const BT = 60 / 120;
      if (i % 2 === 0) for (const m of [50, 57, 62, 66]) this.note('sine', m, t, BT * 6.2, .09, 3000, { attack: .4, hold: true });
      [62, 66, 69, 74, 78, 81].forEach((m, k) => this.box(m, t + k * BT * .5, BT, .08));
      return 3 * BT;
    }
    if (mood === 'complete') {                                // the end of the chapter: the tune, slower, with its coat on
      const BT = 60 / 72, sec = L % 2 ? B : A, [bass, chord] = sec[i];
      this.note('triangle', bass, t, BT * 2.6, .35, 600); for (const m of chord) this.note('sine', m, t + BT, BT * 1.8, .03, 1500);
      mel(sec, BT, (m, tt, d) => { this.box(m, tt, d, .11); this.note('sawtooth', m - 12, tt, d, .018, 900, { hold: true }); });
      return 3 * BT;
    }
    if (mood === 'school') {                                  // Grimstone Grammar: the waltz as a stiff school song, with a metronome that never stops
      const BT = 60 / 96, sec = L % 4 === 2 ? B : A, [bass, chord] = sec[i];
      this.note('triangle', bass, t, BT * .7, .4, 600);
      for (const b of [1, 2]) for (const m of chord) this.note('triangle', m, t + b * BT, BT * .3, .05, 1200);
      for (const b of [0, 1, 2]) this.noise(t + b * BT, .025, { type: 'bandpass', f: b ? 2400 : 3400, q: 8, gain: b ? .05 : .09, out: this.music });   // tick, tock, tock
      mel(sec, BT, (m, tt, d) => { if (L % 2) this.note('square', m, tt, d * .7, .04, 1500, { hold: true }); else this.organ(m, tt, d * .9, .07); });
      return 3 * BT;
    }
    if (mood === 'sneak') {                                   // the Principal is near: tiptoe bass, the tune in nervous little pecks
      const BT = 60 / 112, [bass] = A[i];
      this.note('triangle', bass, t, BT * .25, .5, 500); this.note('triangle', bass + 12, t + 1.5 * BT, BT * .2, .25, 500); this.note('triangle', bass + 7, t + 2 * BT, BT * .2, .3, 500);
      mel(A, BT, (m, tt, d) => this.note('square', m, tt, Math.min(d, BT * .5) * .4, .05, 1100));
      if (i % 2) this.noise(t + 2.5 * BT, .05, { type: 'highpass', f: 6000, gain: .04, out: this.music });
      return 3 * BT;
    }
    if (mood === 'caught') {                                  // sent to the office: the answering tune on a pompous bassoon, sliding downhill
      const BT = 60 / 88, [bass, chord] = B[i];
      this.note('sawtooth', bass, t, BT * 1.4, .2, 420, { hold: true }); this.note('sawtooth', bass - 1, t + 1.5 * BT, BT * 1.2, .16, 380, { hold: true });
      for (const m of chord) this.note('square', m, t + BT, BT * .25, .03, 900);
      mel(B, BT, (m, tt, d) => this.note('sawtooth', m - 12, tt, d * .85, .07, 700, { hold: true, vib: 10 }));
      return 3 * BT;
    }
    if (mood === 'assembly') {                                // assembly: full organ, the waltz standing up straight
      const BT = 60 / 100, sec = L % 3 === 2 ? B : A, [bass, chord] = sec[i];
      this.organ(bass, t, BT * 2.8, .13); for (const m of chord) this.organ(m, t + BT, BT * 1.8, .035);
      this.tone(t, .2, { f: 80, f2: 45, gain: .3, out: this.music });
      mel(sec, BT, (m, tt, d) => { this.organ(m, tt, d * .95, .08); this.acc(m + 12, tt, d * .9, .02); });
      return 3 * BT;
    }
    if (mood === 'glass') {                                   // the Serpentarium by day: the waltz on glass bells and a plucked bass, water dripping
      const BT = 60 / 92, sec = L % 4 === 2 ? B : A, [bass, chord] = sec[i];
      this.note('triangle', bass, t, BT * .5, .4, 600); this.note('triangle', bass + 12, t + 2 * BT, BT * .3, .15, 700);
      for (const m of chord) this.note('sine', m + 12, t + BT, BT * 1.6, .03, 3000, { attack: .2 });
      mel(sec, BT, (m, tt, d) => { this.box(m, tt, d, .1); if (L % 2) this.glass(m - 12, tt, d * 1.2, .04); });
      if (rnd() < .5) this.tone(t + rnd() * 3 * BT, .12, { f: 1800 + rnd() * 900, f2: 900, gain: .03, out: this.music });          // drip
      return 3 * BT;
    }
    if (mood === 'glassnight') {                              // the Serpentarium at night: slow glass harmonica, a frog keeping time, star-lizard twinkles
      const BT = 60 / 66, sec = L % 2 ? B : A, [bass] = sec[i];
      this.note('sine', bass, t, BT * 2.8, .22, 400, { attack: .4, hold: true });
      this.tone(t + 2 * BT, .18, { type: 'triangle', f: 110, f2: 70, gain: .08, out: this.music });                                  // gloop
      if (i % 2 === 0 || L % 3 === 2) mel(sec, BT, (m, tt, d) => this.glass(m, tt, d * 1.4, .06));
      for (let k = 0; k < 3; k++) if (rnd() < .4) this.tone(t + rnd() * 3 * BT, .25, { f: 2400 + rnd() * 1600, gain: .015, out: this.music });
      return 3 * BT;
    }
    if (mood === 'sea') {                                     // the lighthouse by day: the waltz on a wheezy concertina, rocking like a boat, with a bell buoy
      const BT = 60 / 84, sec = L % 4 === 2 ? B : A, [bass, chord] = sec[i];
      this.note('triangle', bass, t, BT * 1.4, .4, 500); this.note('triangle', bass + 7, t + 2 * BT, BT * .8, .22, 500);
      for (const m of chord) this.note('sawtooth', m, t + BT, BT * 1.7, .012, 900, { attack: .25 });
      mel(sec, BT, (m, tt, d) => { this.acc(m, tt, d * 1.05, .045); if (L % 2) this.acc(m - 12, tt, d, .02); });
      if (i % 4 === 3) this.note('sine', 81, t + 2 * BT, BT * 2, .05, 4000, { attack: .005 });                                            // bell buoy
      this.noise(t, 3 * BT, { type: 'lowpass', f: 300, f2: 700, gain: .05, attack: BT, out: this.music });                               // a wave, every bar
      return 3 * BT;
    }
    if (mood === 'seanight') {                                // night on the rocks: a far-off foghorn under the tune, played on glass, very slowly
      const BT = 60 / 60, sec = L % 2 ? B : A, [bass] = sec[i];
      if (i % 4 === 0) { this.note('sawtooth', bass - 12, t, BT * 5, .09, 220, { attack: 1.2, hold: true }); this.note('sine', bass, t, BT * 5, .12, 300, { attack: 1.5, hold: true }); }
      if (i % 2 === 0 || L % 3 === 2) mel(sec, BT, (m, tt, d) => this.glass(eerie(m), tt, d * 1.5, .055));
      this.noise(t + BT, 2 * BT, { type: 'lowpass', f: 250, f2: 600, gain: .06, attack: BT, out: this.music });
      if (i === 6) this.note('sine', 81, t, BT * 3, .035, 4000, { attack: .005 });
      return 3 * BT;
    }
    if (mood === 'seacosy') {                                 // the cottage: the same tune in a major key on a music box, with a kettle about to boil
      const BT = 60 / 96, sec = L % 4 === 2 ? B : A, [bass, chord] = sec[i];
      this.note('triangle', major(bass), t, BT * .8, .3, 700);
      for (const b of [1, 2]) for (const m of chord) this.note('sine', major(m), t + b * BT, BT * .4, .03, 2000);
      mel(sec, BT, (m, tt, d) => this.box(major(m), tt, d, .11));
      if (i === 7) this.tone(t, BT * 2.5, { f: 1900, f2: 2300, gain: .012, attack: BT, out: this.music });
      return 3 * BT;
    }
    if (mood === 'toys') {                                    // Little Mainspring by day: the waltz on a music box, with a clockwork tick-tock under it
      const BT = 60 / 100, sec = L % 4 === 2 ? B : A, [bass, chord] = sec[i];
      this.note('triangle', bass, t, BT * .7, .3, 600);
      for (const b of [1, 2]) for (const m of chord) this.note('triangle', m, t + b * BT, BT * .25, .025, 1800);
      mel(sec, BT, (m, tt, d) => this.box(m, tt, d, L % 2 ? .1 : .08));
      for (const b of [0, 1, 2]) this.noise(t + b * BT, .02, { type: 'bandpass', f: b ? 2600 : 1900, q: 8, gain: .05, out: this.music });
      return 3 * BT;
    }
    if (mood === 'toynight') {                                // the factory at night: the music box running down, wrong notes, a big slow tick
      const BT = 60 / 64, sec = L % 2 ? B : A, [bass] = sec[i];
      if (i % 2 === 0) this.note('sine', bass - 12, t, BT * 3, .14, 300, { attack: .6, hold: true });
      if (i % 2 === 0 || L % 3 === 2) mel(sec, BT, (m, tt, d) => this.box(eerie(m), tt, d * 1.3, .07));
      for (const b of [0, 1.5]) this.noise(t + b * BT, .03, { type: 'bandpass', f: b ? 1500 : 1100, q: 6, gain: .06, out: this.music });
      return 3 * BT;
    }
    // the Moonlight Rattler. chuff(): the engine's breath, a short puff of noise on every beat, the first of four the strongest
    const chuff = (BT, g) => { for (let b = 0; b < 4; b++) this.noise(t + b * BT, BT * .42, { type: 'bandpass', f: b ? 620 : 420, q: .8, gain: g * (b ? .55 : 1), attack: .015, out: this.music }); };
    if (mood === 'rattler') {                                 // rolling along: plucked gallop, wheezy accordion, a brush on the beat
      const BT = 60 / 126, sec = L % 4 === 2 ? R2 : R1, [bass, chord] = sec[i];
      for (const [b, m, g] of [[0, 0, .42], [1.5, 0, .2], [2, 7, .32], [3.5, 7, .16]]) this.note('triangle', bass + m, t + b * BT, BT * .55, g, 700);
      for (const b of [.5, 1, 2.5, 3]) for (const m of chord) this.note('triangle', m, t + b * BT, BT * .22, .026, 1700);
      chuff(BT, .055); mel(sec, BT, (m, tt, d) => { if (L % 4 === 1) this.box(m, tt, d, .1); else this.acc(m, tt, d * .92, .042); if (L % 4 === 3) this.box(m + 12, tt, d, .04); });
      return 4 * BT;
    }
    if (mood === 'rattlernight') {                            // the corridor at night: bass on tiptoe, the tune in little pecks, long held breath
      const BT = 60 / 92, sec = L % 2 ? R2 : R1, [bass] = sec[i];
      this.note('triangle', bass, t, BT * .3, .46, 480); this.note('triangle', bass + 7, t + 2 * BT, BT * .25, .24, 480); if (i % 2) this.note('triangle', bass + 12, t + 3.5 * BT, BT * .2, .15, 500);
      if (i % 4 === 0) this.note('sine', bass + 12, t, BT * 7.5, .05, 420, { attack: 2, hold: true, vib: 7 });
      if (i % 2 === 0 || L % 3 === 2) mel(sec, BT, (m, tt, d) => this.note('square', eerie(m) - 12, tt, Math.min(d, .5) * BT * .6, .035, 900)); for (const b of [1, 3]) this.noise(t + b * BT, .025, { type: 'highpass', f: 5000, gain: .025, out: this.music });
      return 4 * BT;
    }
    if (mood === 'rattlecosy') {                              // the cabin: the same song in a major key, on a music box, under a blanket
      const BT = 60 / 100, sec = L % 4 === 2 ? R2 : R1, [bass, chord] = sec[i];
      this.note('triangle', bass, t, BT * 1.6, .28, 600); this.note('triangle', bass + 7, t + 2 * BT, BT * 1.4, .16, 600); for (const b of [1, 3]) for (const m of chord) this.note('sine', sunny(m), t + b * BT, BT * .5, .028, 2200);
      mel(sec, BT, (m, tt, d) => this.box(sunny(m), tt, d, .1)); return 4 * BT;
    }
    if (mood === 'rattleold') {                               // the Forgotten Carriage: the song remembered, very slowly, by a piano that is out of tune
      const BT = 60 / 54, [bass] = R1[i]; if (i % 2 === 0) { this.note('sine', bass - 12, t, BT * 7, .15, 260, { attack: 1.5, hold: true }); this.note('sine', bass - 5, t + BT, BT * 5, .05, 400, { attack: 2, hold: true, vib: 16 }); }
      if (i % 4 !== 3) mel(R1, BT, (m, tt, d) => { this.note('triangle', m, tt, d * 1.6, .07, 1800, { detune: rnd() * 26 - 13 }); this.note('sine', m + 12, tt, d, .018, 3000, { detune: 14 }); }); return 4 * BT;
    }
    if (mood === 'rattleroof') {                              // on the roof: the gallop at full tilt, low strings, the tune shouted into the wind
      const BT = 60 / 152, sec = L % 4 === 2 ? R2 : R1, [bass, chord] = sec[i]; for (const b of [0, .5, 1, 2, 2.5, 3]) this.note('sawtooth', bass + (b >= 2 ? 7 : 0), t + b * BT, BT * .38, b % 1 ? .09 : .15, 520);
      this.tone(t, .13, { f: 110, f2: 45, gain: .28, out: this.music }); this.tone(t + 2 * BT, .1, { f: 90, f2: 42, gain: .18, out: this.music }); chuff(BT, .07);
      for (const b of [1, 3]) for (const m of chord) this.note('sawtooth', m, t + b * BT, BT * .25, .022, 1600); mel(sec, BT, (m, tt, d) => { this.acc(m, tt, d, .045); this.note('sawtooth', m - 12, tt, d * .9, .03, 1300, { hold: true }); }); return 4 * BT;
    }
    if (mood === 'rattlepull') {                              // everybody pull: the song as a march, every beat a heave
      const BT = 60 / 112, sec = L % 2 ? R2 : R1, [bass, chord] = sec[i]; for (const b of [0, 2]) { this.tone(t + b * BT, .2, { f: 95, f2: 42, gain: .42, out: this.music }); this.note('sawtooth', bass, t + b * BT, BT * .9, .18, 520); } for (const b of [1, 3]) this.noise(t + b * BT, .09, { type: 'bandpass', f: 1500, gain: .11, out: this.music });
      for (const m of chord) this.organ(m, t, BT * 3.6, .03); mel(sec, BT, (m, tt, d) => { this.acc(m, tt, d, .055); this.box(m + 12, tt, d, .04); }); return 4 * BT;
    }
    if (mood === 'rattledawn') {                              // morning at the end of the line: major, wide open, with bells
      const BT = 60 / 88, sec = L % 2 ? R2 : R1, [bass, chord] = sec[i]; this.note('triangle', bass, t, BT * 3.4, .36, 600); for (const m of chord) this.note('sine', sunny(m), t, BT * 3.8, .035, 2400, { attack: .5, hold: true });
      mel(sec, BT, (m, tt, d) => { this.box(sunny(m), tt, d, .1); this.acc(sunny(m), tt, d, .022); }); if (i % 4 === 0) this.note('sine', 91, t, BT * 3, .03, 6000, { attack: .005 }); return 4 * BT;
    }
    // Little Shade. pluck: a string; harp: a harmonica, breathing; pipe: somebody whistling with their hands in their pockets
    if (mood.startsWith('out')) {
      const pluck = (m, tt, g = .16, d = .5, cut = 2200) => { this.note('triangle', m, tt, d, g, cut, { attack: .004 }); this.note('sawtooth', m, tt, d * .35, g * .22, cut * 1.3, { attack: .003 }); }, harp = (m, tt, d, g = .04) => { this.note('sawtooth', m, tt, d * .96, g, 1500, { detune: -5, hold: true, vib: 14, attack: .06 }); this.note('square', m, tt, d * .96, g * .45, 1100, { detune: 6, hold: true, attack: .07 }); }, pipe = (m, tt, d, g = .07) => this.note('sine', m + 12, tt, d * .95, g, 5000, { attack: .06, hold: true, vib: 22 }), can = (tt, g = .05, f = 2100) => this.noise(tt, .035, { type: 'bandpass', f, q: 5, gain: g, out: this.music });
      const sec = L % 4 === 2 || (mood !== 'outback' && L % 2) ? S2 : S1, [bass, chord] = sec[i];
      if (mood === 'outback') {                               // Main Street at noon: nobody is in a hurry
        const BT = 60 / 92, sw = .62; pluck(bass, t, .34, .9, 900); pluck(bass + 7, t + 2 * BT, .22, .7, 900); if (i % 2) pluck(bass + 12, t + (3 + sw) * BT, .12, .4, 900);
        for (const b of [1, 3]) chord.forEach((m, k) => pluck(m, t + b * BT + k * .014, .045, .28, 2600)); for (const b of [0, sw, 1, 2, 2 + sw, 3]) can(t + b * BT, b % 1 ? .022 : .045, b % 2 ? 2600 : 1500);
        mel(sec, BT, (m, tt, d) => { if (L % 4 === 1) pipe(m - 12, tt, d); else if (L % 4 === 3) { pluck(m, tt, .15, d + .2); pluck(m - 12, tt, .06, d); } else harp(m, tt, d); }); return 4 * BT;
      }
      if (mood === 'outdusk') { const BT = 60 / 70; pluck(bass, t, .3, 1.6, 800); [chord[0], chord[1], chord[2], chord[1]].forEach((m, k) => pluck(m, t + (k + .5) * BT, .06, .8, 1800)); mel(sec, BT, (m, tt, d) => (L % 2 ? pipe(m - 12, tt, d, .05) : harp(m - 12, tt, d, .035))); return 4 * BT; }
      if (mood === 'outnight') {                              // tiptoe: a bass string, half a tune, and crickets that stop when you listen
        const BT = 60 / 84; pluck(bass, t, .36, .5, 500); pluck(bass + 7, t + 2 * BT, .18, .4, 500); if (i % 2) pluck(bass + 1, t + 3.5 * BT, .14, .3, 500); if (i % 4 === 0) this.note('sine', bass + 12, t, BT * 7, .04, 420, { attack: 2, hold: true, vib: 8 });
        if (i % 2 === 0 || L % 3 === 2) mel(sec, BT, (m, tt, d) => pluck(m - 12, tt, .075, .3, 1100)); if (i % 4 !== 3) for (let k = 0; k < 5; k++) for (let q = 0; q < 3; q++) this.tone(t + k * .75 * BT + q * .045, .03, { f: 4300 + (k % 2) * 160, gain: .009, out: this.music }); return 4 * BT;
      }
      if (mood === 'outlake') { const BT = 60 / 48; if (i % 2 === 0) for (const m of [bass, bass + 7, chord[1]]) this.note('sine', m, t, BT * 7.6, .07, 900, { attack: 2.2, hold: true, vib: 5 }); mel(sec, BT, (m, tt, d) => this.glass(m, tt, d * 1.7, .06)); if (i % 4 === 2) for (let k = 0; k < 6; k++) this.box(chord[k % 3] + 12 * (k > 2), t + k * BT * .33, .9, .022); return 4 * BT; }
      if (mood === 'outcosy' || mood === 'outcosynight') { const n = mood === 'outcosynight', BT = 60 / (n ? 62 : 94); pluck(bass, t, n ? .2 : .28, 1.0, 800); pluck(bass + 7, t + 2 * BT, .15, .9, 800); for (const b of [1, 3]) for (const m of chord) pluck(shady(m), t + b * BT, .032, .4, 2200); if (!n || i % 2 === 0) mel(sec, BT, (m, tt, d) => { if (L % 2 && !n) pipe(shady(m) - 12, tt, d, .045); else this.box(shady(m), tt, d, n ? .055 : .085); }); return 4 * BT; }
      if (mood === 'outmine') {                               // going down: a drone, a drip, and a tune you only half hear
        const BT = 60 / 52; if (i % 2 === 0) { this.note('sine', bass - 12, t, BT * 8, .2, 240, { attack: 1.8, hold: true }); this.note('sine', bass - 5, t + BT, BT * 6, .05, 380, { attack: 2, hold: true, vib: 18 }); } if (rnd() < .6) { const d = t + rnd() * 3 * BT; this.tone(d, .1, { f: 1900 + rnd() * 700, f2: 900, gain: .05, out: this.music }); } if (i % 4 < 2) mel(S1, BT, (m, tt) => pluck(eerie(m) - 12, tt, .06, .9, 900)); return 4 * BT;
      }
      if (mood === 'outcopy') {                               // the same song on a gramophone that is winding down, for people who can't hear it
        const BT = 60 / 66, wob = Math.sin((L * 8 + i) * 1.3) * 34, o = { detune: wob, hold: true, attack: .03 }; this.note('triangle', bass, t, BT * .8, .3, 520, { detune: wob }); this.note('triangle', bass + 7, t + 2 * BT, BT * .7, .2, 520, { detune: wob }); for (const b of [1, 3]) for (const m of chord) this.note('square', shady(m), t + b * BT, BT * .4, .016, 1200, o); mel(sec, BT, (m, tt, d) => { this.note('square', shady(m), tt, d * .9, .032, 1300, o); this.note('sine', shady(m) + 12, tt, d * .9, .05, 2400, { ...o, vib: 30 }); }); this.noise(t, 4 * BT, { type: 'highpass', f: 4200, gain: .012, attack: .3, out: this.music }); if (i % 2) this.noise(t + 1.5 * BT, .02, { type: 'highpass', f: 2600, gain: .05, out: this.music }); return 4 * BT;
      }
      if (mood === 'outlittle') { const BT = 60 / 56; if (i % 2 === 0) this.note('sine', bass, t, BT * 7, .1, 400, { attack: 1.4, hold: true }); mel(i % 8 < 7 ? S1 : S2, BT, (m, tt, d) => this.box(i === 6 ? eerie(m) : m, tt, d * 1.2, .075)); return 4 * BT; }
      if (mood === 'outdark') { const BT = 60 / 60; this.tone(t, .2, { f: 62, f2: 40, gain: .3, out: this.music }); this.tone(t + .3, .16, { f: 55, f2: 38, gain: .18, out: this.music }); can(t + 2 * BT, .06, 1700); can(t + 3 * BT, .04, 1300); if (i % 4 === 0) this.note('sine', 52, t, BT * 14, .05, 500, { attack: 3, hold: true, vib: 24 }); if (i % 4 === 2) pluck(58, t + BT, .06, 1.2, 900); return 4 * BT; }
      if (mood === 'outdance') { const BT = 60 / 176; for (const b of [0, 2]) pluck(bass + (b ? 7 : 0), t + b * BT, .36, .4, 900); for (const b of [1, 3]) { chord.forEach(m => pluck(shady(m), t + b * BT, .06, .18, 2600)); can(t + b * BT, .1, 2300); } this.tone(t, .1, { f: 100, f2: 45, gain: .32, out: this.music }); mel(sec, BT, (m, tt, d) => { this.acc(shady(m), tt, d, .045); pluck(shady(m) + 12, tt, .06, .2, 3600); if (d >= 1) this.acc(shady(m) + 12, tt + d * BT * .5, d * .4, .02); }); return 4 * BT; }
      if (mood === 'outheave') { const BT = 60 / 104; for (const b of [0, 2]) { this.tone(t + b * BT, .2, { f: 92, f2: 42, gain: .42, out: this.music }); pluck(bass, t + b * BT, .4, .6, 700); } for (const b of [1, 3]) { can(t + b * BT, .14, 1500); chord.forEach(m => pluck(m, t + b * BT, .06, .3, 2000)); } mel(sec, BT, (m, tt, d) => { harp(m, tt, d, .05); this.acc(m - 12, tt, d, .03); }); return 4 * BT; }
      if (mood === 'outdawn') { const BT = 60 / 86; pluck(bass, t, .34, 2, 900); for (const m of chord) this.note('sine', shady(m), t, BT * 3.8, .035, 2400, { attack: .5, hold: true }); [0, 1, 2, 1].forEach((k, q) => pluck(shady(chord[k]) + 12, t + (q + .5) * BT, .05, .6, 3000)); mel(sec, BT, (m, tt, d) => { harp(shady(m), tt, d, .034); pipe(shady(m) - 12, tt, d, .045); }); if (i % 4 === 0) this.note('sine', 88, t, BT * 3, .025, 6000, { attack: .005 }); return 4 * BT; }
    }
    return .5;                                                // 'silence'
  }

  // ---------- sound effects ----------
  get ok() { return this.ctx && this.ctx.state === 'running'; }
  step(soft = false) { if (!this.ok) return; const t = this.now, p = this.stepN++ % 2 ? 1 : .86; this.noise(t, .07, { f: 520 * p, f2: 180, gain: soft ? .05 : .11 }); this.tone(t, .05, { f: 95 * p, gain: soft ? .04 : .09 }); }
  creak(len = .8) {
    if (!this.ok) return; const c = this.ctx, t = this.now, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(170, t); o.frequency.linearRampToValueAtTime(260, t + len * .5); o.frequency.linearRampToValueAtTime(150, t + len);
    l.type = 'square'; l.frequency.setValueAtTime(17, t); l.frequency.linearRampToValueAtTime(34, t + len); lg.gain.value = .5; g.gain.value = .5;
    f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 7;
    const env = c.createGain(); env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(.22, t + .08); env.gain.linearRampToValueAtTime(0, t + len);
    l.connect(lg).connect(g.gain); o.connect(f).connect(g).connect(env).connect(this.sfx); o.start(t); l.start(t); o.stop(t + len + .05); l.stop(t + len + .05);
  }
  door() { if (!this.ok) return; this.creak(.7); this.noise(this.now + .65, .18, { f: 300, gain: .35 }); }
  slam() { if (!this.ok) return; const t = this.now; this.noise(t, .35, { f: 420, f2: 90, gain: .9 }); this.tone(t, .4, { f: 70, f2: 38, gain: .7 }); for (let i = 0; i < 4; i++) this.noise(t + .08 + i * .05, .04, { type: 'bandpass', f: 2400, gain: .12 }); }
  ding(odd = false) { if (!this.ok) return; const t = this.now; this.tone(t, 1.3, { f: 1320, gain: .2 }); this.tone(t, 1.1, { f: odd ? 1397 : 1760, gain: .12 }); }
  buzz() { if (!this.ok) return; this.note('sawtooth', 43, this.now, .13, .05, 2400, { out: this.sfx, hold: true }); }
  thunder(delay = .4) { if (!this.ok) return; const t = this.now + delay; this.noise(t, 2.8, { f: 190, f2: 60, gain: .5, attack: .06 }); this.noise(t + .25, 1.6, { f: 90, gain: .4, attack: .2 }); }
  rattle() { if (!this.ok) return; const t = this.now; for (let i = 0; i < 9; i++) this.noise(t + i * .055 + rnd() * .02, .035, { type: 'bandpass', f: 1500 + rnd() * 1500, gain: .16 }); }
  pickup() { if (!this.ok) return; const t = this.now; [74, 81, 86].forEach((m, i) => this.note('triangle', m, t + i * .07, .35, .16, 6000, { out: this.sfx })); }
  invent() { if (!this.ok) return; const t = this.now; for (let i = 0; i < 9; i++) this.noise(t + i * .075, .03, { type: 'bandpass', f: 2200 + i * 150, gain: .2 }); [74, 78, 81, 86].forEach((m, i) => this.note('triangle', m, t + .75 + i * .08, .6, .16, 6000, { out: this.sfx })); }
  page() { if (!this.ok) return; this.noise(this.now, .16, { type: 'bandpass', f: 2200, f2: 5200, gain: .12 }); }
  tap() { if (!this.ok) return; this.tone(this.now, .05, { f: 660, gain: .06 }); }
  click() { if (!this.ok) return; this.noise(this.now, .03, { type: 'bandpass', f: 3000, gain: .2 }); this.tone(this.now, .04, { f: 420, gain: .08 }); }
  clunk() { if (!this.ok) return; this.noise(this.now, .06, { f: 700, gain: .3 }); this.tone(this.now, .09, { f: 180, f2: 90, gain: .25 }); }
  wrong() { if (!this.ok) return; const t = this.now; this.note('square', 51, t, .18, .08, 900, { out: this.sfx, hold: true }); this.note('square', 46, t + .18, .3, .08, 900, { out: this.sfx, hold: true }); }
  right() { if (!this.ok) return; const t = this.now; [62, 66, 69, 74].forEach((m, i) => this.note('triangle', m + 12, t + i * .09, .5, .15, 6000, { out: this.sfx })); }
  eerie() { if (!this.ok) return; const t = this.now; for (const m of [50, 56, 62, 68]) this.note('sine', m + 12, t, 2.2, .07, 5000, { out: this.sfx, attack: .3, hold: true, vib: 12 }); }
  word() { if (!this.ok) return; const t = this.now; [69, 74, 77, 81].forEach((m, i) => this.box(m, t + i * .1, .6, .1)); }
  whoosh() { if (!this.ok) return; const t = this.now; this.noise(t, .9, { type: 'bandpass', f: 300, f2: 2600, q: 2, gain: .3, attack: .3 }); this.tone(t, .9, { f: 200, f2: 800, gain: .08, attack: .3 }); }
  squeak(n = 2) { if (!this.ok) return; const t = this.now; for (let i = 0; i < n; i++) { this.tone(t + i * .32, .14, { f: 1500, f2: 2300, gain: .16 }); this.tone(t + i * .32 + .16, .25, { f: 520, gain: .1, type: 'triangle' }); this.tone(t + i * .32 + .16, .2, { f: 1310, gain: .06 }); } }
  clatter(n = 8) { if (!this.ok) return; const t = this.now; for (let i = 0; i < n; i++) this.tone(t + i * .06 + rnd() * .04, .04, { f: 800 + rnd() * 800, gain: .14, type: 'triangle' }); }
  heartbeat() { if (!this.ok) return; const t = this.now; this.tone(t, .16, { f: 62, f2: 40, gain: .8 }); this.tone(t + .2, .14, { f: 55, f2: 38, gain: .55 }); }
  sproing() { if (!this.ok) return; const c = this.ctx, t = this.now, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), g = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(880, t + .12); o.frequency.exponentialRampToValueAtTime(420, t + .6);
    l.frequency.value = 26; lg.gain.setValueAtTime(140, t); lg.gain.linearRampToValueAtTime(0, t + .6); l.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .65); o.connect(g).connect(this.sfx); o.start(t); l.start(t); o.stop(t + .7); l.stop(t + .7); }
  sting() { if (!this.ok) return; const t = this.now; for (const m of [38, 45, 50, 53, 56]) this.note('sawtooth', m, t, 1.6, .09, 1400, { out: this.sfx, hold: true }); this.tone(t, .5, { f: 90, f2: 40, gain: .7 }); this.noise(t, .5, { f: 3000, f2: 300, gain: .25 }); }
  slide() { if (!this.ok) return; this.tone(this.now, .45, { f: 900, f2: 160, gain: .14 }); this.noise(this.now + .42, .2, { f: 400, gain: .4 }); }
  womp() { if (!this.ok) return; const t = this.now; [58, 57, 56].forEach((m, i) => this.note('sawtooth', m, t + i * .42, .38, .07, 900, { out: this.sfx, hold: true })); this.note('sawtooth', 55, t + 1.26, 1.2, .07, 900, { out: this.sfx, hold: true, vib: 30 }); }
  notice() { if (!this.ok) return; const t = this.now; this.tone(t, .22, { type: 'triangle', f: 330, f2: 520, gain: .16 }); this.tone(t + .2, .3, { type: 'triangle', f: 520, f2: 700, gain: .13 }); }   // "hm?"
  caw(n = 2) { if (!this.ok) return; const t = this.now; for (let i = 0; i < n; i++) { this.note('sawtooth', 62 - i, t + i * .28, .2, .1, 1400, { out: this.sfx, vib: 60, attack: .01 }); this.noise(t + i * .28, .2, { type: 'bandpass', f: 1500, q: 2, gain: .16 }); } }
  bell(g = .3) { if (!this.ok) return; const t = this.now; for (const [f, a] of [[196, 1], [392, .5], [587, .35], [830, .2]]) this.tone(t, 2.6, { f, gain: g * a }); this.noise(t, .05, { f: 2000, gain: .2 }); }
  piano(m) { if (!this.ok) return; const t = this.now; this.note('triangle', m, t, 1.2, .3, 3000, { out: this.sfx, attack: .005 }); this.note('sine', m + 12, t, .6, .08, 5000, { out: this.sfx, attack: .005 }); }
  twang() { if (!this.ok) return; const t = this.now; this.tone(t, .3, { type: 'triangle', f: 320, f2: 90, gain: .3 }); this.noise(t + .02, .08, { type: 'highpass', f: 3000, gain: .1 }); }
  flap(n = 6) { if (!this.ok) return; const t = this.now; for (let i = 0; i < n; i++) this.noise(t + i * .09 + rnd() * .03, .07, { type: 'bandpass', f: 500 + rnd() * 500, q: 1, gain: .2 }); }
  hiss() { if (!this.ok) return; this.noise(this.now, 1.2, { type: 'highpass', f: 3500, gain: .1, attack: .08 }); }
  bang() { if (!this.ok) return; const t = this.now; this.tone(t, .25, { f: 110, f2: 60, gain: .35 }); this.noise(t, .12, { f: 900, gain: .3 }); }
  pop() { if (!this.ok) return; const t = this.now; this.noise(t, .06, { type: 'highpass', f: 1200, gain: .5 }); this.tone(t, .05, { f: 300, f2: 120, gain: .2 }); }
  backwards() { if (!this.ok) return; let t = this.now; const n = A.flatMap(r => r[2]).filter(x => x[0] !== null).reverse(); for (const [m, b] of n.slice(0, 14)) { this.note('triangle', m + 12, t, b * .35, .12, 6000, { attack: .25, hold: true }); t += b * .3; } }
  tick(g = 1) { if (!this.ok) return; const t = this.now; this.noise(t, .025, { type: 'bandpass', f: 2600, q: 6, gain: .5 * g }); this.tone(t, .03, { type: 'square', f: 900, gain: .08 * g }); this.noise(t + .27, .02, { type: 'bandpass', f: 1900, q: 6, gain: .3 * g }); }
  splash() { if (!this.ok) return; const t = this.now; this.noise(t, .6, { type: 'bandpass', f: 1400, f2: 300, q: .7, gain: .5 }); this.noise(t + .1, .9, { type: 'highpass', f: 3000, gain: .15, attack: .1 }); }
  wail(g = 1) { if (!this.ok) return; const t = this.now; for (const [f, d] of [[340, 0], [427, .35]]) { this.tone(t + d, 2.6, { f, f2: f * .78, gain: .07 * g, attack: .7 }); this.tone(t + d, 2.6, { f: f * 1.01, f2: f * .8, gain: .05 * g, attack: .9 }); } }
  talk(who) {                                                // little wordless "speaking" blips, one voice per character
    if (!this.ok || who === 'N') return; const t = this.now, base = { M: 74, L: 69, P: 86, H: 50, V: 45, R: 52, W: 64 }[who] || 60, type = who === 'P' ? 'sine' : who === 'H' || who === 'V' || who === 'R' ? 'sawtooth' : who === 'W' ? 'square' : 'triangle';
    for (let i = 0; i < 5; i++) this.note(type, base + [0, 3, -2, 5, 2][(rnd() * 5) | 0], t + i * .075, .06, who === 'P' ? .08 : .05, who === 'H' || who === 'V' ? 700 : 2500, { out: this.sfx, hold: true, attack: .008 });
  }
  // ---------- the train (Chapter Six): train.js calls these at the same moment as the bump you see ----------
  rail(g = 1, dark = 0) { if (!this.ok) return; const t = this.now, f = dark > .5 ? .8 : 1; for (const [d, k] of [[0, 1], [.085, .8], [.3, .7], [.385, .55]]) { this.noise(t + d, .05, { type: 'bandpass', f: 380 * f, q: 1.2, gain: .2 * g * k }); this.tone(t + d, .06, { f: 118 * f, f2: 62, gain: .17 * g * k }); if (g > .7) this.noise(t + d, .02, { type: 'bandpass', f: 2600, q: 3, gain: .05 * k }); } }
  railBed(level, dark = 0, outside = false) { if (!this.ctx) return; const n = this.now; if (n - (this._rb || 0) < .12) return; this._rb = n; this.bed('rumble', level * (1 + dark * .8)); this.bed('wind', outside ? .55 + level * .45 : level * .12); }
  whistle(g = .5) { if (!this.ok) return; const t = this.now; for (const [d, len] of [[0, .45], [.6, 1.3]]) for (const f of [587, 698, 880]) { this.tone(t + d, len, { type: 'triangle', f: f * .97, f2: f, gain: .055 * g * 2, attack: .06, hold: true }); this.noise(t + d, len, { type: 'bandpass', f: f * 2, q: 5, gain: .03 * g, attack: .05 }); } }
  thud(g = .4) { if (!this.ok) return; this.noise(this.now, .09, { f: 420, f2: 150, gain: g }); this.tone(this.now, .08, { f: 130, f2: 70, gain: g * .5 }); }
  knock(loud = true) { if (!this.ok) return; const t = this.now; this.noise(t, .045, { type: 'bandpass', f: loud ? 900 : 1500, q: 2, gain: loud ? .6 : .22 }); this.tone(t, .07, { f: loud ? 210 : 330, f2: loud ? 120 : 240, gain: loud ? .4 : .13 }); }
  crackle(on = true) { if (!this.ok) return; const t = this.now; this.noise(t, .16, { type: 'bandpass', f: on ? 1800 : 1200, q: 1, gain: .14 }); this.tone(t, .06, { type: 'square', f: on ? 700 : 420, gain: .05 }); if (on) for (let i = 0; i < 5; i++) this.noise(t + .08 + rnd() * .3, .02, { type: 'highpass', f: 3500, gain: .07 }); }
  chirp(m, d = .22) { if (!this.ok) return; const f = hz(m), t = this.now; this.tone(t, d, { f: f * .92, f2: f * 1.05, gain: .2, attack: .02 }); this.tone(t, d, { f: f * 2, f2: f * 2.1, gain: .04, attack: .02 }); }
  snore() { if (!this.ok) return; const t = this.now; this.noise(t, 1.1, { type: 'bandpass', f: 170, f2: 330, q: 5, gain: .3, attack: .4 }); this.noise(t + 1.35, 1.0, { type: 'bandpass', f: 900, f2: 600, q: 4, gain: .06, attack: .3 }); }
  brakes() { if (!this.ok) return; const t = this.now; for (const [f, g] of [[2100, .05], [2630, .035], [1570, .04]]) this.tone(t, 3.4, { type: 'sawtooth', f, f2: f * .82, gain: g, attack: .5 }); this.noise(t, 3.6, { type: 'bandpass', f: 2600, f2: 700, q: 1, gain: .22, attack: .4 }); this.noise(t + 3.2, 2.4, { type: 'highpass', f: 2600, gain: .22, attack: .1 }); }
  // ---------- Little Shade (Chapter Seven) ----------
  tapwall(g = 1) { if (!this.ok || g <= .02) return; const t = this.now; this.noise(t, .035, { type: 'bandpass', f: 1250, q: 3, gain: .75 * g }); this.tone(t, .07, { type: 'triangle', f: 330, f2: 210, gain: .3 * g }); this.tone(t + .012, .12, { f: 150, f2: 96, gain: .16 * g }); }
  slurp() { if (!this.ok) return; const t = this.now; this.noise(t, .42, { type: 'bandpass', f: 500, f2: 2300, q: 4, gain: .3, attack: .16 }); this.noise(t + .3, .16, { type: 'bandpass', f: 2400, f2: 900, q: 5, gain: .2 }); this.tone(t + .4, .07, { f: 420, f2: 190, gain: .12 }); }
  hic() { if (!this.ok) return; const t = this.now; this.tone(t, .09, { f: 620, f2: 1450, gain: .22 }); this.tone(t + .075, .06, { f: 1150, f2: 760, gain: .12 }); }
  pop7() { if (!this.ok) return; const t = this.now; this.tone(t, .1, { f: 240, f2: 980, gain: .4 }); this.noise(t + .05, .5, { type: 'lowpass', f: 1500, f2: 260, gain: .3 }); }
  meh() { if (!this.ok) return; const c = this.ctx, t = this.now, o = c.createOscillator(), l = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(400, t); o.frequency.linearRampToValueAtTime(330, t + .65); l.frequency.value = 17; lg.gain.value = 26; l.connect(lg).connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 1.6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .05); g.gain.linearRampToValueAtTime(.13, t + .45); g.gain.linearRampToValueAtTime(0, t + .68); o.connect(f).connect(g).connect(this.sfx); o.start(t); l.start(t); o.stop(t + .7); l.stop(t + .7); }
  sniff() { if (!this.ok) return; const t = this.now; for (const d of [0, .17]) this.noise(t + d, .13, { type: 'highpass', f: 1800, f2: 3600, gain: .13, attack: .05 }); }
  bus() { if (!this.ok) return; const t = this.now; this.noise(t, 4.4, { f: 180, f2: 420, gain: .4, attack: .3 }); for (let i = 0; i < 34; i++) this.tone(t + i * .11 * (1 - i * .006), .07, { type: 'sawtooth', f: 58 + i * 1.4, gain: .11 * (1 - i / 40) }); }
  flash7() { if (!this.ok) return; const t = this.now; this.noise(t, .05, { type: 'highpass', f: 1500, gain: .8 }); this.noise(t + .03, .7, { type: 'highpass', f: 3200, gain: .22 }); this.tone(t + .1, 1.6, { f: 5200, f2: 9800, gain: .018, attack: .3 }); }
  hum7() { if (!this.ok) return; const t = this.now; let d = 0; for (const [m, b] of [[64, .4], [67, .2], [69, .6], [67, .3], [64, .3], [62, .9]]) { this.note('sine', m - 12, t + d, b * 1.1, .12, 700, { out: this.sfx, attack: .06, hold: true, vib: 16 }); d += b; } }
  millcreak(g = .4) { if (!this.ok || g <= .02) return; const t = this.now; for (const [d, f] of [[0, 640], [.5, 520]]) { this.tone(t + d, .34, { type: 'triangle', f, f2: f * 1.22, gain: .05 * g, attack: .08 }); this.noise(t + d, .3, { type: 'bandpass', f: f * 2.4, q: 14, gain: .12 * g, attack: .08 }); } }
  bell7(g = 1) { if (!this.ok) return; const t = this.now; for (const [f, a, d] of [[147, 1, 4.6], [294, .6, 3.8], [349, .42, 3.2], [441, .3, 2.6], [588, .24, 2], [882, .1, 1.2]]) this.tone(t, d, { f, gain: .34 * g * a }); this.noise(t, .07, { f: 2600, gain: .3 * g }); }
  // looping beds: lift hum, whispers, rain, the train's rumble, the wind. level 0 switches them off.
  bed(name, level) {
    if (!this.ctx) return; const c = this.ctx; this.beds ||= {};
    let b = this.beds[name];
    if (!b) {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; s.loop = true; g.gain.value = 0;
      const cfg = { hum: ['lowpass', 160, 1], whisper: ['bandpass', 1700, 3], rain: ['highpass', 2500, .5], rumble: ['lowpass', 210, .8], wind: ['bandpass', 620, .7] }[name]; f.type = cfg[0]; f.frequency.value = cfg[1]; f.Q.value = cfg[2];
      s.connect(f).connect(g).connect(this.sfx); s.start(); b = this.beds[name] = { g, f, extra: null };
      if (name === 'hum') { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 49; const og = c.createGain(); og.gain.value = .5; const of = c.createBiquadFilter(); of.frequency.value = 220; o.connect(of).connect(og).connect(g); o.start(); }
      if (name === 'wind') { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = .23; lg.gain.value = 260; l.connect(lg).connect(f.frequency); l.start(); }
      if (name === 'whisper') {                              // syllables: the gain and the filter wander about by themselves
        const l1 = c.createOscillator(), l1g = c.createGain(), l2 = c.createOscillator(), l2g = c.createGain(); l1.frequency.value = 3.1; l1g.gain.value = 600; l2.frequency.value = .7; l2g.gain.value = 500;
        l1.connect(l1g).connect(f.frequency); l2.connect(l2g).connect(f.frequency); l1.start(); l2.start();
        const am = c.createOscillator(), amg = c.createGain(); am.type = 'square'; am.frequency.value = 4.3; amg.gain.value = 0; am.connect(amg).connect(g.gain); am.start(); b.extra = amg;
      }
    }
    const lv = level * ({ hum: .5, whisper: .16, rain: .035, rumble: .34, wind: .16 }[name]);
    b.g.gain.setTargetAtTime(lv, c.currentTime, .4); if (b.extra) b.extra.gain.setTargetAtTime(lv * .6, c.currentTime, .4);
  }
}
