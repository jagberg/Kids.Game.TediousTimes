// b5music.js — the music of "The Day That Wouldn't End": one small fairground waltz that gets slower and longer in the shadow as the day goes on, and Minnow's five notes.
import { MOODS } from './audio.js';
const pick = (l, i) => l[((i % l.length) + l.length) % l.length];
export const TUNE5 = [72, 77, 76, 76, 81];                                           // red, yellow, blue, blue, green
export const BELL5 = { red: 72, yellow: 77, blue: 76, green: 81 };
export const ring5 = (audio, m, g = .3) => { const t = audio.ctx?.currentTime || 0, f = 440 * 2 ** ((m - 69) / 12); audio.tone(t, 1.4, { f, gain: g }); audio.tone(t, .9, { f: f * 2.76, gain: g * .22 }); audio.tone(t, .5, { f: f * 5.4, gain: g * .08 }); };

const ROOT = [53, 50, 55, 48, 53, 57, 46, 48], THIRD = [4, 3, 3, 4, 4, 3, 4, 4], LEAD = [[69, 0, 72, 74, 72, 0], [69, 65, 0, 62, 65, 0], [67, 0, 70, 74, 70, 67], [67, 64, 0, 60, 64, 0], [69, 72, 77, 0, 76, 72], [72, 0, 69, 64, 0, 69], [70, 74, 0, 77, 74, 70], [72, 70, 67, 0, 0, 0]];
const waltz = (q, g, lead, wheeze) => function (t, bar) {                              // um-pah-pah on a wheezy squeeze-box, with a music box on top
  const b = pick(ROOT, bar), th = pick(THIRD, bar); this.note('triangle', b - 12, t, q * 1.1, .14 * g, 900);
  for (const k of [1, 2]) for (const n of [b + th, b + 7]) wheeze ? this.acc(n, t + k * q, q * .55, .012 * g) : this.note('triangle', n, t + k * q, q * .5, .035 * g, 1800);
  if (lead) pick(LEAD, bar).forEach((n, i) => { if (n && !(bar % 16 > 11 && i % 2)) this.box(n, t + i * q / 2, q * .5, .055 * g); }); return q * 3;
};
MOODS.b5day0 = waltz(.44, 1, true, true); MOODS.b5day1 = waltz(.38, 1, true, true); MOODS.b5day2 = waltz(.5, .9, true, false);
MOODS.b5day3 = function (t, bar) { const b = pick([50, 46, 53, 48], bar); this.note('triangle', b - 12, t, 3, .1, 700, { hold: true, attack: .4 }); this.glass(b + 12 + pick([3, 4, 4, 4], bar), t, 3.2, .035); if (bar % 2) pick(LEAD, bar).forEach((n, i) => { if (n) this.box(n - 12, t + i * .5, .6, .04); }); return 3.4; };
MOODS.b5tea = function (t, bar) { const q = .52, b = pick([53, 58, 55, 60], bar); [0, 7, 12, 16, 12, 7].forEach((k, i) => this.note('triangle', b + k, t + i * q / 2, q, .05, 1600)); this.box(pick([81, 77, 79, 76], bar), t, q, .045); if (bar % 4 === 3) this.box(72, t + q * 2, q, .04); return q * 3; };
MOODS.b5cogs = function (t, bar) {                                                     // everything ticks; nothing quite agrees
  const q = .5; for (let i = 0; i < 8; i++) this.note('triangle', i % 2 ? 79 : 84, t + i * q / 2, .04, .035, 5000); this.note('sine', pick([38, 38, 41, 37], bar), t, q * 3.8, .13, 500, { attack: .3, hold: true });
  if (bar % 2) this.box(pick([62, 65, 61, 58], bar >> 1), t + q, .8, .05); if (bar % 4 === 2) this.glass(69, t + q * 2, 2, .03); return q * 4;
};
MOODS.b5draw = function (t, bar) { for (let i = 0; i < 6; i++) this.note('triangle', 86 - (i * 5 % 7), t + i * .55 + (i % 2) * .09, .03, .03, 6000); this.glass(pick([57, 53, 55, 52], bar), t, 3.2, .045); if (bar % 3 === 1) TUNE5.forEach((n, i) => this.box(n - 12, t + i * .42, .5, .03)); return 3.4; };
MOODS.b5loft = function (t, bar) { this.glass(pick([53, 50, 46, 48], bar), t, 3.8, .06); this.note('triangle', pick([41, 38, 34, 36], bar), t, 3.6, .08, 600, { attack: .4, hold: true }); if (bar % 2 === 0) TUNE5.slice(0, 3 + bar % 3).forEach((n, i) => this.box(n - 12, t + .4 + i * .55, .7, .045)); return 4; };
MOODS.b5snow = function (t, bar) {                                                     // tomorrow: the same waltz, and at last the tune goes all the way to the end
  const q = .42, b = pick(ROOT, bar), th = pick(THIRD, bar); this.note('triangle', b - 12, t, q * 1.2, .13, 900); for (const k of [1, 2]) for (const n of [b + th, b + 7]) this.note('triangle', n + 12, t + k * q, q * .5, .035, 2600);
  if (bar % 4 === 0) TUNE5.forEach((n, i) => this.box(n, t + i * q, q, .08)); else if (bar % 4 > 1) pick(LEAD, bar).forEach((n, i) => { if (n) this.box(n + 12, t + i * q / 2, q * .5, .035); }); this.glass(b + 24, t, q * 3, .02); return q * 3;
};
