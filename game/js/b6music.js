// b6music.js — original music for "The Hotel for Ghosts". One little waltz that limps (three beats, then two), as crooked as the building; every place plays it its own way.
import { MOODS } from './audio.js';
const pick = (l, i) => l[i % l.length];
const TUNE = [[67, 72, 74, 76, 72], [74, 71, 67, 69, 71], [65, 69, 72, 74, 72], [71, 67, 64, 65, 67], [64, 67, 72, 71, 69], [69, 74, 77, 76, 74], [72, 69, 65, 67, 69], [67, 71, 74, 72, 72]], BASS = [48, 43, 53, 52, 45, 50, 53, 48], CH = [[64, 67], [62, 67], [57, 65], [55, 64], [60, 64], [57, 65], [60, 65], [64, 67]];
const crooked = ({ sec = 3.0, lead = 'box', g = .1, oom = .05, bass = .08, up = 0, sparse = 0 }) => function (t, bar) {
  const q = sec / 5, b = pick(BASS, bar), c = pick(CH, bar); this.note('triangle', b + up, t, q * 1.6, bass, 900); this.note('triangle', b + 7 + up, t + 3 * q, q * 1.3, bass * .8, 900);
  if (oom) for (const k of [1, 2, 4]) for (const n of c) this.note('triangle', n + up, t + k * q, q * .5, oom * .5, 1500);
  pick(TUNE, bar).forEach((n, i) => { if (sparse && (i + bar) % sparse) return; const m = n + up, T = t + i * q; if (lead === 'box') this.box(m + 12, T, q, g); else if (lead === 'glass') this.glass(m, T, q * 2.4, g); else this.note(lead, m, T, q * .92, g, 1700, { attack: .03, vib: 4 }); }); return sec;
};
Object.assign(MOODS, {
  b6hall: crooked({ sec: 3.0, g: .085 }), b6kitchen: crooked({ sec: 2.6, lead: 'triangle', g: .1, oom: .07, up: -5 }), b6linen: crooked({ sec: 4.2, g: .06, oom: 0, up: -3 }), b6room: crooked({ sec: 3.4, g: .06, oom: .03, sparse: 0 }),
  b6up(t, bar) { const b = pick([45, 45, 41, 43], bar); this.note('sine', b, t, 3.6, .09, 700, { attack: .5, hold: true }); this.note('sine', b + 7, t + .2, 3.2, .04, 800, { attack: .7, hold: true }); const m = pick(TUNE, bar); [0, 2, 3].forEach((i, k) => { if ((bar + k) % 3) this.box(m[i] + 9, t + .3 + k * .75, .6, .05); }); return 3.8; },
  b6sea(t, bar) { this.noise(t, 4.4, { type: 'lowpass', f: 380, f2: bar % 2 ? 900 : 240, gain: .05 }); const b = pick(BASS, bar >> 1); this.note('sine', b, t, 4, .08, 600, { attack: .8, hold: true }); if (bar % 2) { const m = pick(TUNE, bar); [0, 2, 4].forEach((i, k) => this.box(m[i] + 12, t + k * .9, .8, .055)); } return 4.4; },
  b6nine(t, bar) { const m = pick(TUNE, bar); this.glass(m[0] - 12, t, 4, .045); this.box(m[2], t + 1.1, 1, .05); if (bar % 2) this.box(m[4], t + 2.4, 1, .045); this.note('sine', pick(BASS, bar), t, 4, .07, 500, { attack: 1, hold: true }); return 4.4; },
  b6dance: crooked({ sec: 2.0, lead: 'triangle', g: .13, oom: .09, bass: .11 }),
  b6dawn(t, bar) { const s = crooked({ sec: 3.0, lead: 'box', g: .11, oom: .06, bass: .1 }).call(this, t, bar), m = pick(TUNE, bar); this.note('triangle', m[0], t, 1.6, .05, 1800, { attack: .1, vib: 4 }); this.note('triangle', m[3], t + 1.8, 1.1, .05, 1800, { attack: .1, vib: 4 }); return s; },
  b6quib(t, bar) { const q = .3, b = pick([43, 46, 44, 41], bar); for (let i = 0; i < 4; i++) { this.note('triangle', b + (i % 2 ? 6 : 0), t + i * q * 2, .16, .1, 1000); if (i % 2 || bar % 3 === 2) this.note('square', b + 24 + pick([0, 3, 6, 5], i + bar), t + i * q * 2 + q, .1, .025, 1300); } return q * 8; },
});
