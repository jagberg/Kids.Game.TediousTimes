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
const major = m => m === null ? null : m + ({ 5: 1, 10: 1, 0: 1 }[m % 12] || 0);       // D minor -> D major (for the lift)
const eerie = m => m === null ? null : m - ({ 9: 1, 4: 1 }[m % 12] || 0);              // flatten the fifths: nothing sits right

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
  // looping beds: lift hum, whispers, rain. level 0 switches them off.
  bed(name, level) {
    if (!this.ctx) return; const c = this.ctx; this.beds ||= {};
    let b = this.beds[name];
    if (!b) {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; s.loop = true; g.gain.value = 0;
      const cfg = { hum: ['lowpass', 160, 1], whisper: ['bandpass', 1700, 3], rain: ['highpass', 2500, .5] }[name]; f.type = cfg[0]; f.frequency.value = cfg[1]; f.Q.value = cfg[2];
      s.connect(f).connect(g).connect(this.sfx); s.start(); b = this.beds[name] = { g, f, extra: null };
      if (name === 'hum') { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 49; const og = c.createGain(); og.gain.value = .5; const of = c.createBiquadFilter(); of.frequency.value = 220; o.connect(of).connect(og).connect(g); o.start(); }
      if (name === 'whisper') {                              // syllables: the gain and the filter wander about by themselves
        const l1 = c.createOscillator(), l1g = c.createGain(), l2 = c.createOscillator(), l2g = c.createGain(); l1.frequency.value = 3.1; l1g.gain.value = 600; l2.frequency.value = .7; l2g.gain.value = 500;
        l1.connect(l1g).connect(f.frequency); l2.connect(l2g).connect(f.frequency); l1.start(); l2.start();
        const am = c.createOscillator(), amg = c.createGain(); am.type = 'square'; am.frequency.value = 4.3; amg.gain.value = 0; am.connect(amg).connect(g.gain); am.start(); b.extra = amg;
      }
    }
    const lv = level * ({ hum: .5, whisper: .16, rain: .035 }[name]);
    b.g.gain.setTargetAtTime(lv, c.currentTime, .4); if (b.extra) b.extra.gain.setTargetAtTime(lv * .6, c.currentTime, .4);
  }
}
