// b3music.js — the bonus chapter's own music: a musical box that is always one note short, until the seventh room is found.
import { MOODS } from './audio.js';
const pick = (l, i) => l[i % l.length];
const TUNE = [[64, 67, 72, 71, 67, 64], [62, 65, 69, 67, 65, 62], [60, 64, 67, 64, 62, 60], [59, 62, 67, 65, 62, 59]], BASS = [48, 53, 45, 43];
const box = (full, soft, sec) => function (t, bar) { const q = sec / 7, b = pick(BASS, bar); pick(TUNE, bar).forEach((n, i) => this.box(n, t + i * q, q, .12 * soft)); if (full) this.box(b + 24, t + 6 * q, q, .13 * soft); this.note('triangle', b, t, q * 2.6, .07 * soft, 1400); this.note('triangle', b + 7, t + 3 * q, q * 2.4, .05 * soft, 1400); return sec; };   // seven beats, six notes: the last beat is hers
MOODS.b3house = box(false, 1, 2.8); MOODS.b3home = box(true, 1.1, 2.6); MOODS.b3shop = box(false, .75, 3.2);
MOODS.b3bench = function (t, bar) { const q = .34, b = pick([43, 43, 48, 50], bar); for (let i = 0; i < 4; i++) this.note('triangle', b + (i % 2 ? 7 : 0), t + i * q * 2, .3, .09, 1200); [0, 3, 5].forEach((i, k) => this.box(b + [24, 28, 31][(k + bar) % 3], t + i * q, .3, .07)); return q * 8; };
MOODS.b3night = function (t, bar) { const b = pick([40, 40, 41, 38], bar); this.note('sine', b, t, 3.4, .1, 600, { attack: .5, hold: true }); this.note('sine', b + 7, t + .1, 3.2, .045, 800, { attack: .6, hold: true }); if (bar % 2) this.box(b + pick([31, 34, 27], bar), t + 1.3, .6, .05); return 3.6; };
MOODS.b3seven = function (t, bar) { this.glass(pick([57, 53], bar), t, 3.8, .05); this.box(pick([72, 69, 67, 64], bar), t + 1.2, .8, .05); return 4.2; };
