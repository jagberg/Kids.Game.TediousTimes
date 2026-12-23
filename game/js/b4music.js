// b4music.js — the gallery's own music, and how a drawing is played: left to right in time, high where it is high, one instrument for each colour.
import { MOODS } from './audio.js';
import { unpack, PH } from './b4ui.js';
const pick = (l, i) => l[i % l.length];
// a slow waltz that keeps looking over its shoulder: the same tune in every room, dressed differently
const TUNE = [[69, 72, 76], [74, 72, 68], [69, 67, 64], [65, 64, 62], [69, 72, 77], [76, 74, 71], [72, 69, 64], [68, 69, null]], BASS = [45, 40, 45, 38, 41, 43, 45, 40], CH = [[57, 60, 64], [56, 59, 64], [57, 60, 64], [57, 62, 65], [57, 60, 65], [55, 59, 62], [57, 60, 64], [56, 59, 62]];
const waltz = ({ q = .62, lead = 'box', g = .1, up = 0, every = 1, pad = .035, shift = 0, oom = .05 } = {}) => function (t, bar) {
  const b = pick(BASS, bar) + shift, c = pick(CH, bar); this.note('triangle', b, t, q * 1.5, .1, 500); for (const m of c) { this.note('sine', m + shift, t, q * 2.9, pad, 1500, { attack: .3, hold: true }); if (oom) for (const k of [1, 2]) this.note('triangle', m + shift, t + q * k, q * .5, oom * .6, 1300); }
  if (bar % every === 0 || bar % 8 > 5) pick(TUNE, bar).forEach((m, i) => { if (m !== null) { if (lead === 'box') this.box(m + up + shift - 12, t + i * q, q, g); else if (lead === 'glass') this.glass(m + up + shift - 12, t + i * q, q * 1.4, g); else this.note(lead, m + up + shift, t + i * q, q * 1.1, g, 1700, { attack: .05, vib: 8 }); } }); return q * 3;
};
MOODS.b4gallery = waltz({ q: .74, every: 2, g: .07, oom: 0 });
MOODS.b4rain = waltz({ q: .8, every: 2, g: .075, oom: 0 });
MOODS.b4out = function (t, bar) { const b = pick([45, 44, 45, 41], bar); this.note('sine', b, t, 3.7, .1, 500, { attack: .7, hold: true }); this.note('sine', b + 7, t, 3.7, .035, 700, { attack: .9, hold: true }); const m = pick([[69, 72], [76], [74, 68], []], bar); m.forEach((n, i) => this.glass(n - 12, t + .6 + i * 1.1, 1.0, .045)); return 3.8; };      // everybody has gone out: the tune with most of it missing
MOODS.b4cosy = waltz({ q: .5, lead: 'triangle', g: .085, up: 0, shift: 3, oom: .06 });
MOODS.b4sea = function (t, bar) { const c = pick([[45, 52, 57, 60, 64], [41, 48, 53, 57, 64], [43, 50, 55, 59, 62], [40, 47, 52, 56, 59]], bar), q = .3; [0, 1, 2, 3, 4, 3, 2, 1].forEach((k, i) => this.note('triangle', c[k] + 12, t + i * q, q * 2.4, .05 + .025 * Math.sin(i / 7 * Math.PI), 1500)); this.note('sine', c[0], t, 2.4, .1, 500, { attack: .2 }); if (bar % 2) this.box(pick([69, 72, 67, 64], bar >> 1), t + q * 4, q * 2, .05); return q * 8; };
MOODS.b4paint = function (t, bar) { const c = pick([[48, 55, 60, 64, 67, 72], [45, 52, 57, 60, 64, 69], [41, 48, 53, 57, 60, 65], [43, 50, 55, 59, 62, 67]], bar), q = .24; [0, 2, 3, 4, 5, 4, 3, 2, 4, 5, 4, 3].forEach((k, i) => this.note('sine', c[k] + 12, t + i * q, q * 3, .05, 2600)); this.note('sine', c[0], t, 2.8, .1, 500, { attack: .4 }); for (const m of c.slice(2, 5)) this.note('sawtooth', m, t, 2.7, .012, 900, { attack: .9, hold: true }); const L = pick([[79, 76], [72, 76], [77, 81], [79, 74]], bar); L.forEach((m, i) => this.note('sine', m, t + i * q * 6, q * 6, .05, 3000, { attack: .1, vib: 10 })); return q * 12; };
MOODS.b4lock = function (t, bar) { this.glass(pick([57, 60, 56, 52], bar), t, 4.0, .05); if (bar % 2 === 0) this.box(pick([69, 72, 64, 68], bar >> 1), t + 1.4, .9, .045); return 4.2; };
MOODS.b4him = waltz({ q: .84, lead: 'glass', g: .075, pad: .045, oom: 0 });                                           // the whole tune, for once, and nothing looking over its shoulder
MOODS.b4new = waltz({ q: .44, lead: 'box', g: .11, up: 0, shift: 3, pad: .025, oom: .07 });

const PENT = [0, 2, 4, 7, 9], VOICE = [['triangle', -12, 900], ['sawtooth', 0, 1500], ['square', 0, 1300], ['box', 0, 0], ['triangle', 0, 2400], ['sine', 0, 3000], ['sine', -12, 1800], ['sawtooth', -12, 800], ['square', 12, 2200], ['triangle', -24, 700]];
export function songOf(d) {
  const S = unpack(d), P = []; for (const s of S) if (s.c !== 'r') for (let i = 0; i < s.p.length; i += 2) P.push([s.p[i], s.p[i + 1], s.c === 'g' ? 3 : s.c]); if (!P.length) return []; const x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), n = Math.max(1, Math.min(16, Math.ceil((x1 - x0) / 55))), cell = {};
  for (const [x, y, c] of P) { const b = Math.min(n - 1, (x - x0) / Math.max(1, x1 - x0) * n | 0), k = b + '_' + c, q = cell[k] ||= { b, c, y: 0, n: 0 }; q.y += y; q.n++; }
  const by = {}; for (const q of Object.values(cell)) { const deg = Math.round((1 - q.y / q.n / PH) * 14); (by[q.b] ||= []).push({ b: q.b, c: q.c, m: 52 + PENT[deg % 5] + 12 * (deg / 5 | 0), n: q.n }); } let out = Object.values(by).flatMap(l => l.sort((a, b) => b.n - a.n).slice(0, 3)); if (n < 3) out = [0, 2, 3, 6].flatMap(k => out.map(o => ({ ...o, b: k + o.b })));      // a dot is a tune with one note in it
  return out.map(({ b, c, m }) => ({ b, c, m }));
}
export function playSong(A, song, gain = 1, q = .23) {                                 // returns how long it lasts, in seconds
  const last = song.length ? Math.max(...song.map(o => o.b)) + 2 : 0; if (A.ok) for (const o of song) { const [type, up, cut] = VOICE[o.c] || VOICE[3], t = A.now + .05 + o.b * q; if (type === 'box') { A.note('triangle', o.m + 12, t, q * 2, .16 * gain, 6000, { out: A.sfx }); A.note('sine', o.m + 24, t, q, .05 * gain, 8000, { out: A.sfx }); } else A.note(type, o.m + up, t, q * 1.5, (type === 'sine' ? .2 : type === 'triangle' ? .2 : .07) * gain, cut, { out: A.sfx, attack: .02, vib: 6 }); } return last * q;
}

