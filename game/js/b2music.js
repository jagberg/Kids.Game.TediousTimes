// b2music.js — tunes and sounds for "Presley’s Night Out". One little tune runs through all of it: the Far-Away Song (E G A D C),
// which nobody has heard properly for a hundred years. Every place plays a scrap of it; the star-lizards teach it; the mother falls asleep to it.
import { MOODS } from './audio.js';
export const SONG = [2, 3, 4, 1, 0], CHIME = [72, 74, 76, 79, 81];                      // which chimes, and what notes they are
const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = Math.random;
const FAR = [[76, 1], [79, 1], [81, 2], [74, 1], [72, 3]];                                  // the tune itself, in beats
const CH = [[48, 64, 67, 72], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67], [48, 64, 67, 72], [40, 59, 64, 67], [41, 57, 60, 65], [43, 59, 65, 67]];
const crickets = (A, t, L, g = .012) => { for (let i = 0; i < L / .42; i++) if ((i % 5) < 3) for (let k = 0; k < 3; k++) A.tone(t + i * .42 + k * .035, .028, { type: 'triangle', f: 4300 + (i % 2) * 260, gain: g, out: A.music }); };
const pluck = (A, m, t, g = .1, d = .28) => { A.note('triangle', m, t, d, g, 1800, { attack: .004 }); A.note('sine', m + 12, t, d * .5, g * .3, 3000, { attack: .003 }); };
const far = (A, t, B, fn, up = 0) => { let x = t; for (const [m, b] of FAR) { fn.call(A, m + up, x, b * B); x += b * B; } };
Object.assign(MOODS, {
  // the nursery: a music box that is nearly asleep
  b2cosy(t, i, L) { const B = .56, c = CH[i], bar = B * 3; this.box(c[1], t, B, .055); this.box(c[2], t + B, B, .04); this.box(c[3], t + B * 2, B, .04); this.note('sine', c[0], t, bar, .09, 700, { hold: true, attack: .15 }); if (i % 4 === 0 && L % 2 === 0) far(this, t + B, B * .75, (m, x, d) => this.box(m, x, d, .07)); return bar; },
  // the glasshouse: tiptoeing marimba, crickets, something large turning over in the bass
  b2night(t, i, L) { const B = .36, bar = B * 8, R = [45, 45, 41, 43, 45, 48, 41, 40][i], P = [0, 7, 12, 10, 7, 12, 15, 10]; for (let k = 0; k < 8; k++) if ((k * 5 + i * 3 + L) % 8 < 5) pluck(this, R + 12 + P[k], t + k * B, .06 + (k ? 0 : .04)); this.note('sine', R - 12, t, bar * .95, .13, 200, { hold: true, attack: .9 }); crickets(this, t, bar); if (i === 3 || i === 7) far(this, t, B * .9, (m, x, d) => this.glass(m - 12, x, d, .035)); return bar; },
  // somebody in slippers is coming
  b2sneak(t, i) { const B = .3, bar = B * 8, R = [45, 46, 45, 43, 45, 46, 48, 46][i]; for (let k = 0; k < 8; k++) { if (k % 2 === 0) pluck(this, R + (k % 4 ? 7 : 0), t + k * B, .13, .2); if (k === 5 || k === 7) pluck(this, R + 24 + (k === 5 ? 3 : 1), t + k * B, .06, .16); this.noise(t + k * B, .03, { type: 'highpass', f: 6500, gain: .014 + (k % 2) * .01, out: this.music }); } this.note('sine', R - 12, t, bar, .1, 160, { hold: true, attack: .3 }); return bar; },
  // the pipes: drips, gurgles, and warm brass a long way off
  b2pipes(t, i, L) { const B = .5, bar = B * 6, c = CH[(i + 1) % 8]; this.note('sine', c[0] - 12, t, bar, .13, 260, { hold: true, attack: .6 }); this.note('sawtooth', c[1] - 12, t, bar, .016, 420, { hold: true, attack: .8 }); this.note('sawtooth', c[2] - 12, t, bar, .014, 420, { hold: true, attack: .9 }); for (let k = 0; k < 6; k++) if (rnd() < .42) this.tone(t + k * B + rnd() * .2, .09, { f: hz(c[1 + k % 3] + 12), f2: hz(c[1 + k % 3] + 19), gain: .035, out: this.music }); if (i % 4 === 2) far(this, t, B * .7, (m, x, d) => this.note('triangle', m - 12, x, d, .05, 900)); return bar; },
  // the kitchen: a clock, a tuba in socks
  b2kitchen(t, i, L) { const B = .34, bar = B * 8, R = [36, 43, 41, 43, 36, 40, 41, 43][i], c = CH[i]; for (let k = 0; k < 8; k++) { this.noise(t + k * B, .018, { type: 'bandpass', f: k % 2 ? 1700 : 2300, q: 7, gain: .1, out: this.music }); if (k === 0 || k === 4) this.note('triangle', R + (k ? 7 : 0), t + k * B, .24, .15, 420, { attack: .01 }); if (k % 4 === 2) for (const m of c.slice(1)) pluck(this, m, t + k * B, .035, .14); } if (i % 2 === L % 2) [0, 2, 4, 5].forEach((q, n) => pluck(this, [76, 79, 81, 79][n] - (i > 3 ? 2 : 0), t + (q + 1) * B, .055, .2)); return bar; },
  // the star-lizards’ loft: glass, and nothing in a hurry
  b2stars(t, i, L) { const B = .74, bar = B * 4, c = CH[i]; for (const m of c.slice(1)) this.glass(m, t, bar, .026); this.note('sine', c[0], t, bar, .07, 400, { hold: true, attack: .5 }); for (let k = 0; k < 5; k++) if (rnd() < .6) this.note('sine', c[1 + (rnd() * 3 | 0)] + 24, t + rnd() * bar, .7, .022, 9000); if (i % 4 === 3) far(this, t, B * .5, (m, x, d) => this.box(m, x, d, .045)); return bar; },
  // the Under-Garden: one enormous breath in every bar
  b2under(t, i, L) { const bar = 4.19, R = [33, 33, 36, 31][i % 4]; this.note('sine', R, t, bar, .22, 130, { hold: true, attack: 1.6 }); this.noise(t, 2.0, { type: 'lowpass', f: 130, f2: 420, gain: .13, attack: 1.4, out: this.music }); this.noise(t + 2.1, 2.0, { type: 'lowpass', f: 380, f2: 90, gain: .12, attack: .5, out: this.music }); for (const m of [R + 24, R + 31]) this.glass(m, t, bar, .022); if (i % 2) far(this, t + .3, .44, (m, x, d) => this.glass(m - 12, x, d, .04)); if (rnd() < .5) this.tone(t + rnd() * 3, .5, { f: hz(88 + (rnd() * 3 | 0) * 3), gain: .012, attack: .1, out: this.music }); return bar; },
  // she has found her egg, and somebody is going to tell her a story
  b2tale(t, i, L) { const B = .6, bar = B * 3, c = CH[i]; this.note('sine', c[0], t, bar, .13, 500, { hold: true, attack: .1 }); for (const k of [1, 2]) for (const m of c.slice(1)) this.note('triangle', m, t + k * B, B * .8, .03, 1500, { attack: .04 }); const T = [[76, 1], [79, 1], [81, 1], null, [74, 1.5], [72, 1.5], null, null]; if (i === 0) [76, 79, 81].forEach((m, n) => this.box(m, t + n * B, B, .08)); if (i === 1) this.box(81, t, B * 3, .06); if (i === 2) [74, 72].forEach((m, n) => this.box(m, t + n * B * 1.5, B * 1.5, .08)); if (i === 4) [79, 76, 74].forEach((m, n) => this.box(m, t + n * B, B, .07)); if (i === 5) this.box(76, t, B * 2, .07); if (i === 6) [72, 74].forEach((m, n) => this.box(m, t + n * B * 1.5, B, .07)); if (i === 7) this.box(L % 2 ? 72 : 74, t, B * 3, .07); void T; return bar; },
  // everything opens
  b2bloom(t, i, L) { const B = .5, bar = B * 6, c = CH[i]; for (const m of c) this.organ(m, t, bar, .045); for (let k = 0; k < 6; k++) this.box(c[1 + k % 3] + (k > 2 ? 12 : 0), t + k * B, B, .05); this.note('sine', c[0] - 12, t, bar, .16, 300, { hold: true, attack: .2 }); if (i % 2 === 0) far(this, t, B * .75, (m, x, d) => { this.note('triangle', m, x, d * 1.2, .11, 5000); this.glass(m + 12, x, d, .04); }); return bar; },
  // breakfast time
  b2morning(t, i, L) { const B = .42, bar = B * 4, c = CH[i]; for (let k = 0; k < 4; k++) pluck(this, c[k % 2 ? 2 : 1], t + k * B, .06, .22); this.note('triangle', c[0], t, B * 1.6, .12, 700, { attack: .01 }); this.note('triangle', c[0] + 7, t + B * 2, B * 1.4, .09, 700, { attack: .01 }); if (i % 4 === 0) far(this, t, B, (m, x, d) => this.note('triangle', m, x, d, .09, 4000)); if (rnd() < .5) for (let k = 0; k < 3; k++) this.tone(t + 1 + k * .09, .07, { f: 2900 + rnd() * 700, f2: 3600, gain: .018, out: this.music }); return bar; },
});

// ---------- noises ----------
const ok = A => A.ok ?? !!A.ctx;
const wrap = f => (A, ...a) => { if (ok(A)) f(A, A.now, ...a); };
export const FX = {
  pat: wrap((A, t, g = 1) => { A.noise(t, .045, { f: 700 + rnd() * 200, f2: 260, gain: .07 * g }); A.tone(t, .04, { f: 210, f2: 120, gain: .05 * g }); }),          // bare, slightly sticky feet
  slipper: wrap((A, t, g) => { if (g < .02) return; A.noise(t, .09, { type: 'bandpass', f: 520, f2: 240, q: .8, gain: .55 * g }); A.noise(t + .13, .05, { type: 'bandpass', f: 1500, q: 1.4, gain: .4 * g }); }),
  chomp: wrap((A, t) => { for (let i = 0; i < 4; i++) { A.noise(t + i * .17, .06, { type: 'bandpass', f: 900 + i * 180, q: 1.6, gain: .4 }); A.tone(t + i * .17, .05, { f: 260 - i * 20, f2: 130, gain: .2 }); } A.noise(t + .72, .14, { type: 'bandpass', f: 1900, f2: 500, gain: .45 }); }),
  breath: wrap((A, t, g = 1) => { A.noise(t, 2.1, { f: 90, f2: 360, gain: .5 * g, attack: 1.5 }); A.tone(t, 2.2, { f: 34, f2: 52, gain: .5 * g, attack: 1.2 }); A.noise(t + 2.3, 2.4, { f: 330, f2: 70, gain: .45 * g, attack: .5 }); A.tone(t + 2.3, 2.2, { f: 50, f2: 30, gain: .45 * g, attack: .5 }); }),
  roll: wrap((A, t) => { for (let i = 0; i < 13; i++) A.noise(t + i * .16 + i * i * .004, .06, { f: 240, gain: .2 * (1 - i / 16) }); }),
  tick: wrap((A, t) => { A.tone(t, .035, { type: 'triangle', f: 1500, f2: 900, gain: .28 }); A.noise(t, .02, { type: 'highpass', f: 3000, gain: .15 }); }),
  crack: wrap((A, t) => { for (let i = 0; i < 6; i++) A.noise(t + i * .05 + rnd() * .05, .03, { type: 'highpass', f: 1600 + rnd() * 1500, gain: .4 }); }),
  glow: wrap((A, t) => { [72, 76, 79, 84, 88].forEach((m, i) => A.note('sine', m, t + i * .07, 1.1, .07, 8000, { out: A.sfx })); }),
  dim: wrap((A, t) => { A.tone(t, .45, { f: 740, f2: 150, gain: .13 }); A.noise(t, .3, { f: 900, f2: 200, gain: .1 }); }),
  boo: wrap((A, t) => { A.tone(t, .22, { f: 520, f2: 200, gain: .16 }); A.noise(t + .03, .28, { f: 1400, f2: 260, gain: .12 }); }),
  unboo: wrap((A, t) => { A.tone(t, .2, { f: 260, f2: 640, gain: .14 }); }),
  croak: wrap((A, t, g = 1, up = 0) => { for (let i = 0; i < 2; i++) for (let k = 0; k < 7; k++) A.tone(t + i * .3 + k * .026, .024, { type: 'sawtooth', f: (150 + i * 50 + k * 5) * (1 + up), gain: .16 * g }); }),
  chime: wrap((A, t, i, g = 1) => { const f = hz(CHIME[i]); for (const [r, a, d] of [[1, .24, 2.2], [2.76, .09, 1.2], [5.4, .05, .6]]) A.tone(t, d, { f: f * r, gain: a * g }); }),
  blink: wrap((A, t) => { A.tone(t, .08, { f: 1760, gain: .05 }); }),
  clang: wrap((A, t) => { for (const [f, a] of [[523, .3], [1244, .2], [2010, .14], [2980, .08]]) A.tone(t, 1.7, { f, gain: a }); A.noise(t, .1, { type: 'highpass', f: 1500, gain: .4 }); for (let i = 1; i < 7; i++) A.tone(t + .5 + i * .1 - i * i * .003, .07, { f: 900 + i * 30, gain: .12 / i }); }),
  big: wrap((A, t) => { for (let i = 0; i < 4; i++) A.tone(t + i * .16, .26, { type: 'triangle', f: 92 - i * 7 + rnd() * 9, gain: .26, attack: .05 }); A.tone(t, .8, { f: 46, gain: .4, attack: .08 }); }),                    // when she speaks, you feel it in your knees
  peep: wrap((A, t, up = 0) => { for (let i = 0; i < 3; i++) A.tone(t + i * .085, .075, { f: (880 + rnd() * 380) * (1 + up), f2: (1200 + rnd() * 500) * (1 + up), gain: .07, attack: .012 }); }),
  creepy: wrap((A, t) => { for (const m of [45, 51, 57]) A.note('sine', m, t, 3, .1, 900, { out: A.sfx, attack: 1.2, hold: true, vib: 14 }); }),
};
