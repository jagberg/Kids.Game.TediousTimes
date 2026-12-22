// chapter6.js — the story of Chapter Six, "The Moonlight Rattler". An evening, two nights, a day and a very early morning on a train that won't stop.
// Days: visit the passengers one by one; each needs something different, and each knows one strange thing for the Secrets Board.
// Nights: creep past the Sleepwalker, who LISTENS (sneak.js: listener). The train's own rattling covers footsteps, so watch and hear the train.
// S.stage: 'e1' 'n1' 'd2' 'n2' 'd3'. S.secrets / S.says / S.pairs fill the board. Cabin 7, with Mrs Claire next door, is always safe.
import * as THREE from 'three';
import { T6 as T, PAIRS6 } from './story6.js';
import { GADGETS } from './story.js';
import { makeCrow, POSES } from './characters.js';
import { makePassenger } from './passengers6.js';
import { listener, setVanish, sparkle, scare as scareS, calm as calmS } from './sneak.js';
import { SWAY, SLIDE, M6, DOORS6, TABLES6, GAP6, ribbon, retint } from './areas6.js';
import { train, stepTrain, buildWorld, setTime, updateWorld, clearLine, railCover, W, COMFORT, NAMES6, TUN } from './train.js';
import { board, accuse, spotDiff, balance, echo, pull, hush } from './ui6.js';
import { rr, smooth, additive, TEX } from './gfx.js';

const PI = Math.PI, H = PI / 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const has = (G, g) => G.S.gadgets.includes(g);
const night = G => G.S.stage[0] === 'n';
const NEXT = { e1: 'n1', n1: 'd2', d2: 'n2', n2: 'd3' };
const OPENS = Object.keys(T.opens).length + 1;                       // and the linen cupboard
Object.assign(POSES, { sitKid: { legL: [-1.5, 0, .06], legR: [-1.5, 0, -.06], shinL: [1.3, 0, 0], shinR: [1.3, 0, 0], armL: [-.5, 0, .1], armR: [-.5, 0, -.1], foreL: [-.8, 0, 0], foreR: [-.8, 0, 0], bodyY: -.1 }, holdMoon: { armL: [-1.25, 0, -.55], armR: [-1.25, 0, .55], foreL: [-.55, 0, 0], foreR: [-.55, 0, 0] } });
// where each part lies (the refs in areas6.js say exactly where)
const PARTS = { sweettin: 'luggage', straps: 'luggage', marbles: 'books', cord: 'books', glowpaint: 'books', windkey: 'dining', teacup: 'dining', globe: 'dining', bedspring: 'home', plungers: 'c1' };
const LATER = ['teacup', 'cord', 'bedspring', 'plungers', 'straps', 'globe', 'glowpaint'];              // these turn up on the second day
const LINKS = { sleeping: ['home', 'c1', 'c2', 'c3', 'c4', 'c6', 'luggage', 'dining'], home: ['sleeping'], c1: ['sleeping'], c2: ['sleeping'], c3: ['sleeping'], c4: ['sleeping'], c6: ['sleeping'], dining: ['sleeping', 'books'], luggage: ['sleeping', 'forgotten'], books: ['dining', 'engine', 'top'], forgotten: ['luggage'], top: ['books', 'engine'], engine: ['books'] };
const CABINS = ['c1', 'c2', 'c3', 'c4', 'c6'], OUT = ['halt', 'line', 'top'];

// A new game of Chapter Six keeps the notebook's words and clues; the Vanishing Cape comes along.
export const fresh = prev => ({ v: 1, area: 'halt', spawn: 'start', flags: {}, words: [...(prev?.words || [])], clues: [...new Set([...(prev?.clues || [])])], junk: [], gadgets: ['cape6'], heart: 2, t: 0, done: false, stage: 'e1', opened: [], secrets: [], says: [], pairs: [] });

const voices = { cl: [1.1, .94], ol: [1.32, 1.1], pu: [1.2, .95], ck: [.82, .96], ve: [.95, .86], fo: [1.12, 1.12], um: [1.05, .92], dr: [.75, .85], py: [1.0, 1.0], wh: [1.45, .85], dt: [1.45, .85] };
function place(G, key, x, z, ry, pose = null) {
  const p = (G.cast6 ||= {})[key] ||= makePassenger(key); G.faceOf(p, key); if (!G.npcs.includes(p)) G.addNpc(p); p.root.visible = true; p.go = null; p.setPose(null); p.basePose = pose ? POSES[pose] : null; p.lookOverride = undefined; p.root.scale.setScalar(p.c.s); p.pos.set(x, 0, z); p.prev.copy(p.pos); p.root.rotation.set(0, ry, 0); p.onStep = null; return p;
}
// everybody's picture, for the board and the speech boxes (somebody met before a reload has no picture yet). The whisperer is two eyes and a curtain.
function faces(G, keys) {
  for (const k of keys) if (!G.ui.faces[k] && k !== 'wh') G.faceOf((G.cast6 ||= {})[k] ||= makePassenger(k), k);
  G.ui.faces.wh ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 176; const g = c.getContext('2d'); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#5a2028' : '#74303a'; g.fillRect(i * 15, 0, 15, 176); } g.fillStyle = '#0a0608'; g.beginPath(); g.moveTo(88, 0); g.quadraticCurveTo(140, 90, 96, 176); g.lineTo(80, 176); g.quadraticCurveTo(38, 90, 88, 0); g.fill(); for (const x of [72, 104]) { g.fillStyle = '#e8e4c8'; g.beginPath(); g.ellipse(x, 84, 10, 12, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a20'; g.beginPath(); g.arc(x + 2, 86, 5, 0, 7); g.fill(); } return c.toDataURL('image/jpeg', .85); })();
}
const untick = (G, f) => { const i = G.tickers.indexOf(f); if (i >= 0) G.tickers.splice(i, 1); };
const rot = (F, k, list) => list[(F[k] = (F[k] || 0) + 1) % list.length];
const secret = (G, k) => { const S = G.S; if (!S.secrets.includes(k)) { S.secrets.push(k); G.ui.btn.book.classList.add('new'); G.audio.right(); G.brave(); G.save(); G.ui.toast(`Pinned to the <b>Secrets Board</b>. That’s ${['one', 'two', 'three', 'four', 'five', 'all six'][S.secrets.length - 1]}.`, 5000, true); } };
const told = (G, ...ks) => { for (const k of ks) if (!G.S.says.includes(k)) G.S.says.push(k); G.save(); };

// ---------- what to do next (the goal line, Louis's hint, Mrs Claire's advice and Presley's Courageous Clue all share this) ----------
const lacks = (G, g) => has(G, g) ? null : GADGETS[g].parts.find(p => !G.S.junk.includes(p));
const step = (G, ...gs) => { for (const g of gs) { const p = lacks(G, g); if (p) return 'get_' + p; if (!has(G, g)) return 'invent'; } return null; };
export function next(G) {
  const S = G.S, F = S.flags;
  switch (S.stage) {
    case 'e1': if (!F.intro6) return 'intro'; if (!F.home1) return 'home1'; if (!F.supper) return 'supper'; if (!F.olivia) return 'olivia'; if (!F.purl1) return 'purl'; if (!F.scarf1) return 'scarf1'; if (!F.scarf2) return 'scarf2'; if (!F.purl2) return 'purl2'; return step(G, 'rattle') || 'bed';
    case 'n1': return !F.booksN ? 'n_books' : !F.umber ? 'umber' : 'n_home';
    case 'd2': if (!F.linen) return 'linen'; if (!F.crake) return step(G, 'cup') || (F.ckHeard ? 'crakeIn' : 'crake'); if (!F.vesper) return 'vesper'; if (!F.bunk) return 'bunk'; if (!F.fold) return 'fold'; if (!F.peeps) return 'drowse'; return step(G, 'boots', 'moon') || 'bed2';
    case 'n2': return !F.rustOpen ? 'foldN' : !F.forgotIn ? 'forgot' : !F.stash ? 'stash' : !F.family ? 'family' : !F.roofIn ? 'hatch' : !F.engIn ? 'top' : !F.engDone ? 'engine' : 'dawnhome';
    default: return 'board';
  }
}
export const hint = G => T.hints[next(G)];
function goal(G) { G.ui.setGoal(`${T.card[G.S.stage]}. ${T.goals[next(G)]}`); }

// Presley's Courageous Clue: a picture, the exact place, and (if it is in another carriage) the door to take first.
function where(G, k) {
  if (k.startsWith('get_')) { const p = k.slice(4), g = Object.keys(GADGETS).find(g => GADGETS[g].ch === 6 && GADGETS[g].parts.includes(p)), r = SPOTS[p]; return [PARTS[p], r[0], r[1], T.goals[k].replace(/^Find |^Catch /, ''), '🧩', g]; }
  const beds = ['home', -1.0, -1.55, 'The bunks in Cabin 7', '🛏️'], tw = i => TABLES6[i];
  return ({
    intro: ['halt', 0, -8, 'The platform', '🚂'], home1: ['home', 0, -2, 'Cabin 7', '🚪'], supper: ['dining', 0, -3, 'The Dining Car', '🍲'], olivia: ['luggage', -.6, -12.4, 'The trunk that coughs, in the Luggage Van', '🧳'], purl: ['c2', .7, -2.7, 'Miss Purl, in Cabin 2', '🧶'], purl2: ['c2', .7, -2.7, 'Miss Purl, in Cabin 2', '🧶'],
    scarf1: ['dining', .85, -9.4, 'The table the scarf goes under, in the Dining Car', '🧣'], scarf2: ['books', .1, -16.2, 'The end of the scarf, by the engine door', '🧣'], bed: beds, n_home: beds, bed2: beds,
    n_books: ['books', 0, -12, 'The Library Carriage', '🎵'], umber: ['books', .4, -13.6, 'Miss Umber, at her easel', '🕯️'], linen: ['sleeping', -.9, DOORS6.linen, 'The linen cupboard, in the corridor', '👂'],
    crake: ['sleeping', -.95, DOORS6.c4, 'The door of Cabin 4', '🪶'], crakeIn: ['c4', .3, -2.6, 'Mr. Crake, in Cabin 4', '🪶'], vesper: ['c3', .9, -2.2, 'Madame Vesper, in Cabin 3', '🎩'], bunk: ['c6', -.5, -3.0, 'The top bunk in Cabin 6', '🤫'], fold: ['luggage', 0, -8, 'The suitcases in the Luggage Van', '🧳'], drowse: ['dining', -.9, tw(2), 'Mr. Drowse, in the Dining Car', '😴'],
    foldN: ['luggage', 0, -1.6, 'Mr. Fold, in the Luggage Van', '💪'], forgot: ['forgotten', 0, -19, 'The Forgotten Carriage', '🌙'], stash: ['forgotten', .95, -16.6, 'The red coat-stand, beside the rusty door', '🌙'], family: ['forgotten', 0, -2.4, 'The grand compartment at the far end', '🌙'],
    hatch: ['books', -1.35, -15.7, 'The ladder to the ROOF hatch, in the Library Carriage', '🪜'], top: ['engine', 0, -2, 'The engine', '🚂'], engine: ['engine', ...engineSpot(G), 'Something in the engine we haven’t looked at', '🔎'], dawnhome: ['home', 0, -3, 'Mrs Claire, in Cabin 7', '💛'], board: ['home', .55, -4.1, 'The Secrets Board, by Mrs Claire’s window in Cabin 7', '📌'],
  })[k] || beds;
}
const SPOTS = { sweettin: [.7, -7.2], straps: [-.5, -5.6], marbles: [.2, -5.2], cord: [1.2, -2.3], glowpaint: [1.3, -13.0], windkey: [0, -5.6], teacup: [0, -15.2], globe: [.2, -1.9], bedspring: [.62, -.85], plungers: [-1.2, -1.3] };
const engineSpot = G => { const F = G.S.flags; return !F.lookLever ? [.55, -3.05] : !F.lookMap ? [-1.0, -1.5] : [-.75, -2.3]; };
function hop(from, to) { const prev = { [from]: null }, q = [from]; while (q.length) { const r = q.shift(); if (r === to) break; for (const n of LINKS[r] || []) if (!(n in prev)) { prev[n] = r; q.push(n); } } let r = to; while (prev[r] && prev[r] !== from) r = prev[r]; return r; }
export function clue(G) {
  const k = next(G); if (k === 'invent') return { icon: '🔧', text: T.goals.invent };
  let [ar, x, z, label, icon] = where(G, k); const here = G.area.id; if (k === 'n_books' || k === 'umber') { x = .4; z = -13.6; } if (ar === here) return { icon, text: label, x, z };
  let h = hop(here, ar); if (here === 'books' && ar === 'engine' && !G.S.flags.engDone) h = 'top'; const d = h === 'top' && here === 'books' ? { x: -1.35, z: -15.7 } : G.area.doors.find(d => d.to === h);
  return { icon, text: h === ar ? `${label}: through this door.` : T.clueDoor(label, T.places[h]), x: d?.x, z: d?.z };
}

export function onInvent(G) { goal(G); hud(G); }
export function onCollect(G) { goal(G); }
export function onLouis(G) { if (G.scared) { calm(G, 'story'); return true; } }
export function hud(G) {
  const b = G.ui.btn, roof = G.area?.id === 'top', walk = !!G.pat;
  b.squeak.hidden = !(roof || (walk && has(G, 'rattle'))); b.squeak.innerHTML = roof ? `<span class="big">${G.duck ? '⬆️' : '⬇️'}</span>${G.duck ? 'Get up' : 'Duck!'}` : `<span class="big">🥁</span>${G.rattleT > 0 ? 'Rattling!' : G.rattleRest > 0 ? 'Resting' : 'Rattle'}`;
  b.squeak.classList.toggle('glow', roof && !!G.tunnelSoon && !G.duck); b.squeak.disabled = !roof && G.rattleRest > 0;
  b.vanish.hidden = !(walk && has(G, 'cape6')); b.vanish.innerHTML = `<span class="big">✨</span>${G.vanish ? 'Reappear' : 'Vanish'}`; b.heart.hidden = !G.scared; b.heart.classList.toggle('glow', !!G.scared);
}
const scare = (G, i) => scareS(G, T.scared[i] + ' ' + T.tipCalm);
const calm = (G, how) => calmS(G, how, how === 'hug' ? T.hugBravo : T.storied[Math.random() * T.storied.length | 0]);
function vanish(G) {
  if (G.lock || !has(G, 'cape6') || !G.pat) return; if (G.vanish) { setVanish(G, false); return hud(G); } if (G.scared) return G.ui.toast(T.tipCalm, 6000, true); if (G.S.heart < 5) return G.ui.toast(T.vanishNoHeart, 7000, true);
  setVanish(G, true); G.audio.whoosh(); G.ui.toast(T.vanishOn + ' ' + T.vanishWalk, 6000); hud(G);
}

// ---------- the ride: every frame aboard, one clock moves the world, the lamps, the people, the light and the sound ----------
const WORLD = { top: { y: -3.1, xmin: 0, far: true }, line: { xmin: 0, far: true }, engine: { xmin: 2.2, far: true }, halt: { xmin: 0, norails: true } };
const TIME = G => { const F = G.S.flags, st = G.S.stage; return st === 'e1' ? 'dusk' : st === 'n1' || (st === 'n2' && !F.engDone) ? 'night' : st === 'd2' ? 'day' : 'dawn'; };
const SUN = { dusk: [0xffa070, 1.6], night: [0x9db8ff, 2.5], day: [0xdfe6f4, 1.7], dawn: [0xffb080, 2.3] };
function light(G, a, time = TIME(G)) {
  buildWorld(G.scene); W.group.visible = true; setTime(time, G.scene); G.time6 = time;
  const base = a.base ||= { hemi: [...a.hemi], fog: [...a.fog] }, nt = time === 'night', out = OUT.includes(a.id), cosy = a.id === 'home', dark = a.id === 'forgotten';
  if (out) a.hemi = [...({ dusk: [0xb0a0d0, 0x3a3448, 1.5], night: [0x7c98e0, 0x202c50, 1.15], day: [0xd8e0ec, 0x6a7078, 1.9], dawn: [0xf0b8a0, 0x4a4460, 1.7] })[time]];
  else if (dark) a.hemi = base.hemi; else { const [c, g, i] = base.hemi; a.hemi = nt ? [cosy ? 0xb8a0a8 : 0x6078b8, cosy ? 0x34262c : 0x161a2c, cosy ? .85 : .62] : time === 'day' ? [0xe4dccc, g, i * 1.25] : [c, g, i]; }
  a.fog[1] = base.fog[1]; G.scene.fog.density = a.fog[1];
  for (const l of a.lights) if (!l.snap) l.mult = out ? (time === 'day' ? .4 : 1) : nt ? (cosy ? .75 : dark || a.id === 'engine' ? 1 : .2) : time === 'day' ? .8 : 1;
  for (const l of a.lamps6) { const k = l.def.mult ?? 1; l.cone.material.opacity = .07 * k; l.pool.material.opacity = .16 * k; }
  const low = nt && !cosy && a.id !== 'engine'; retint(M6.bulb, m => m.color.setRGB(...(low ? [.16, .08, .03] : [.78, .29, .07]))); retint(M6.tulip, m => { m.emissiveIntensity = low ? .05 : .42; }); retint(M6.shade, m => { m.emissiveIntensity = low ? .12 : .55; }); M6.glass?.color.set({ dusk: 0xa890b8, night: 0x8aa0c8, day: 0xd0d8e4, dawn: 0xe0b0a8 }[time]);
  const side = CABINS.includes(a.id) || a.id === 'home' ? -1 : 1; a.spot = { x: side * 22, y: 17, z: 0, tx: 0, ty: .4, tz: 0, color: SUN[time][0], intensity: SUN[time][1] * (out ? 1 : { day: 2.4, night: 4, dusk: 2.4, dawn: 1.6 }[time]), angle: out ? .5 : .36, penumbra: .35, dist: 60, decay: 0, side };
  { const sc = G.rig.spot.shadow.camera; if (sc.near < 10) { sc.near = 12; sc.updateProjectionMatrix(); } }                      // the moon is far off: a far near-plane keeps its shadows sharp
  G.rig.setArea(a); G.lantern.color.set(nt && !cosy && a.id !== 'engine' ? 0xb4c4ff : 0xffe8c8); G.lantern.intensity = G.lantern6 = out ? 3.4 : nt ? 1.5 : 2.0; G.lantern.distance = 7.5;
  G.audio.setMood(a.id === 'forgotten' ? 'rattleold' : a.id === 'top' ? 'rattleroof' : cosy ? 'rattlecosy' : time === 'dawn' && a.id === 'halt' ? 'rattledawn' : nt || a.id === 'engine' ? 'rattlernight' : 'rattler');
}
function ride(G, a) {
  const o = { ...(WORLD[a.id] || { xmin: a.w / 2 + .35 }), shore: a.id === 'halt' && G.S.stage === 'd3' }, lantern = G.lantern, m = G.malina, F = G.S.flags, still = a.id === 'halt'; let nudge = 0, lastKind = train.kind;
  train.still = still; train.outside = OUT.includes(a.id); if (still) { train.cruise = 0; train.speed = 0; clearLine(); } else { train.cruise = 15; if (train.speed < 1) train.speed = 15; } if (a.id !== 'top') { train.hold = null; if (train.dur > 60) train.force('quiet'); }
  G.tick(dt => {
    stepTrain(dt, G.audio); if (still) { train.loud = train.lean = train.roll = 0; train.swing *= .98; }
    SWAY.value = train.swing; SLIDE.value = train.slide; o.cz = a.id === 'line' ? G.camera.position.z : m.pos.z; updateWorld(G.camera, dt, o);
    G.cam.roll = still || a.id === 'line' ? 0 : train.roll * COMFORT; G.cam.bob = still || a.id === 'line' ? 0 : train.bob * COMFORT;
    // everybody aboard keeps their balance: they lean against the carriage
    const r = still || a.id === 'line' ? 0 : -train.roll * 1.5; for (const p of [...G.party, ...G.npcs, G.villain]) if (p.root && !p.flat) { p.root.rotation.order = 'YXZ'; const ry = p.root.rotation.y; p.root.rotation.x = -r * Math.sin(ry); p.root.rotation.z = r * Math.cos(ry); }
    // light: tunnels put the window-light out, stations sweep it down the carriage in amber, passing trees make it flicker
    const sd = a.spot, pz = m.pos.z, side = sd.side, sweep = side > 0 && train.lit > .02, fl = .66 + .34 * Math.sin(train.dist * .21) * Math.sin(train.dist * .083 + 1);
    sd.tz = pz; sd.x = side * 22; sd.y = sweep ? 9 : 17; sd.z = sweep ? pz + (train.litZ - pz) * .9 : pz - 9; sd.color = sweep ? 0xffa850 : SUN[G.time6][0]; sd.mult = (1 - train.dark) * (sweep ? .85 : fl);
    if (a.id !== 'line') G.rig.hemi.intensity = a.hemi[2] * (1 - .5 * train.dark) + train.lit * .25;
    lantern.intensity = (G.lantern6 ?? 2) * (G.cam.mode === 'cine' ? .3 : 1);                          // the light that follows Malina is far too close to faces in close-ups
    // on a bend, one of the sliding doors slides open by itself, thinks about it, and slides shut
    if (train.kind !== lastKind) { lastKind = train.kind; const first = (k, txt) => { if (!F['q' + k] && !G.lock && !G.pat && !still && a.id !== 'top') { G.flag('q' + k); setTimeout(() => !G.lock && G.ui.toast(typeof txt === 'function' ? txt() : txt, 5000), k === 'station' ? 5200 : k === 'tunnel' ? 6500 : 1500); } };
      if (lastKind === 'bend') { nudge = 1.2; first('bend', T.bend); } if (lastKind === 'tunnel') first('tunnel', T.tunnel); if (lastKind === 'station') first('station', () => T.station(NAMES6[train.stations % NAMES6.length].toLowerCase().replace(/\b\w/g, c => c.toUpperCase()))); }
    if (nudge > 0 && (nudge -= dt) <= 0) { const ds = a.auto.filter(d => d.target === 0 && Math.hypot(d.g.position.x - m.pos.x, d.g.position.z - m.pos.z) > 2); if (ds.length) { const d = ds[Math.random() * ds.length | 0]; d.self = 1.5; G.audio.rattle(); if (G.vanish && !G.scared && Math.random() < .5) scare(G, 1); } }
  });
}
async function sleep(G) { const S = G.S; G.lock++; await G.ui.fade(true, 900); if (!G.fast) { await interlude(G); } S.stage = NEXT[S.stage]; G.save(); G.setArea('home', 'bed'); G.lock--; await G.wait(400); G.ui.fade(false, 1200); }
// a few seconds of the whole train from outside, racing on, between one day and the next
async function interlude(G) {
  const S = G.S, keep = [S.area, S.spawn], st = S.stage; S.stage = NEXT[st]; G.setArea('line', 'start'); S.stage = st; [S.area, S.spawn] = keep; G.save(); hideParty(G); G.ui.cine(true); G.ui.hud(false);
  if (st === 'e1') { G.cam.cut([8.5, 2.0, -46], [0, 1.4, -22], 48); G.cam.move([7, 4.5, -12], [0, 1, -34], 5, 52); } else if (st === 'n1') { G.cam.cut([-10, 5, 34], [0, 1, 0], 50); G.cam.move([-7.4, 3, 4], [0, 1.2, -26], 5, 50); } else { G.cam.cut([0, 9, 44], [0, 2, -10], 48); G.cam.move([5, 6, 20], [0, 1.5, -30], 5, 52); }
  await G.ui.fade(false, 700); G.audio.whistle(.6); await G.wait(3600); await G.ui.fade(true, 700); G.ui.cine(false); G.ui.hud(true); G.cam.release(); showParty(G);
}
const hideParty = G => { for (const p of G.party) p.root.visible = false; }, showParty = G => { for (const p of G.party) p.root.visible = true; };

// ---------- Olivia: comes along once you have met, everywhere but into bed ----------
function olivia(G) {
  const S = G.S, F = S.flags, id = G.area.id, m = G.malina.pos; const ty = G.malina.root.rotation.y, o = place(G, 'ol', m.x + Math.cos(ty) * .62 + Math.sin(ty) * .1, m.z - Math.sin(ty) * .62 + Math.cos(ty) * .1, ty); o.root.visible = o.follow = false;
  if (!F.olivia || S.stage === 'd3' || id === 'halt' || id === 'line' || (id === 'home' && S.stage !== 'd2')) return o;
  o.root.visible = o.follow = true; G.thinkers.push({ obj: o, y: 1.9, text: T.thoughts.ol });
  G.act({ get x() { return o.pos.x; }, get z() { return o.pos.z; }, r: 1.0, last: true, label: 'Talk to Olivia', when: () => o.root.visible && o.follow && !G.pat && id !== 'top', run: () => G.say(rot(F, 'olN', T.olChat)) });
  G.tick(dt => { const cp = G.camera.position; o.body.visible = G.cam.mode === 'cine' || Math.hypot(cp.x - o.pos.x, cp.z - o.pos.z) > (id === 'top' ? 2.3 : 1.2);          // she steps out of the picture when the camera backs into her
    if (!o.follow || o.go) return; const tr = G.trail, tg = tr[Math.max(0, tr.length - 14)] || m, k = Math.min(1, dt * 2.4), dx = tg.x + (id === 'top' ? 0 : .35) - o.pos.x, dz = tg.z - o.pos.z; if (Math.hypot(dx, dz) > 6) { o.pos.set(tg.x, 0, tg.z); return; } o.pos.x += dx * k; o.pos.z += dz * k; if (Math.hypot(dx, dz) > .15) G.turnTo(o.root, dx, dz, dt, 6); });
  return o;
}

// the Pocket Moon itself, in Presley's two hands
function moonBall(G) { return G.ball6 ||= (() => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(.065, 16, 12), new THREE.MeshBasicMaterial({ color: 0x9cc8e8 })), h = new THREE.Mesh(new THREE.PlaneGeometry(.55, .55), additive({ map: TEX.glow, color: 0x7ab4ff, opacity: .32 })); g.add(m, h); g.position.set(.06, -.17, .07); G.presley.J.foreR.add(g); h.onBeforeRender = (r, s, c) => { h.quaternion.copy(h.parent.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(c.quaternion); h.updateMatrixWorld(); }; return g; })(); }

// ---------- entering any carriage ----------
export function enter(G, id) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  if (G.ball6) G.ball6.visible = false; G.presley.basePose = null; G.speed = 3.6; G.poi = null; G.chase = null; G.pat = null; G.scared = false; G.hid = false; G.duck = false; G.tunnelSoon = false; G.rattleT = 0; G.rattleRest = 0; G.cam.roll = G.cam.bob = 0; hush(null);
  setVanish(G, false); ui.timer(null); G.presley.setFace('happy'); m.setFace('calm'); ui.voices = voices; a.ceil = OUT.includes(id) ? () => 9 : a.ceil;
  ui.on('vanish', () => vanish(G)); ui.on('heart', () => calm(G, 'hug')); ui.on('squeak', () => id === 'top' ? duck(G) : rattle(G)); ui.on('board', () => G.run(async () => { faces(G, S.secrets); await board(ui, S, { onPair: () => G.save() }); goal(G); }));
  G.thinkers = [{ obj: G.louis, y: 1.75, text: T.thoughts.L }, { obj: m, y: 1.9, text: T.thoughts.M }];
  ride(G, a); light(G, a); G.ol = olivia(G);
  if (id === 'line') { if (!G.lock) setTimeout(() => G.goto('home', 'bed'), 50); return; }          // only ever a camera shot: a save made during one resumes in bed
  for (const d of a.doors) { d.d.set(0); d.d.target = 0; G.act({ x: d.x, z: d.z, r: 1.15, label: () => doorLabel(G, d), run: () => door(G, d) }); }
  for (const [ar, x, z, label, text] of T.looks) if (ar === id) G.act({ x, z, r: 1.0, label, when: () => !night(G) || !G.pat, run: () => G.say(text) });
  for (const o of a.opens || []) { o.set(0); G.act({ x: o.x, z: o.z, r: 1.05, label: T.opens[o.key][0], run: () => openIt(G, o) }); }
  for (const [k, ar] of Object.entries(PARTS)) if (ar === id && !(LATER.includes(k) && (S.stage === 'e1' || S.stage === 'n1'))) G.addPickup(k, ...SPOTS[k], { y: .5 });
  ({ halt, sleeping, home, c1, c2, c3, c4, c6, dining, luggage, books, forgotten, top, engine })[id](G);
  if (F.intro6 && !F['card' + S.stage]) { G.flag('card' + S.stage); ui.toast(T.card[S.stage] + '. ' + T.cardSub[S.stage], 4500); }
  hud(G); goal(G);
}
const doorLabel = (G, d) => { const F = G.S.flags, st = G.S.stage; return d.to === 'engine' && G.area.id === 'books' && !F.engDone ? 'Try the engine door' : d.to === 'forgotten' && !F.rustOpen ? 'Try the rusty door' : d.to === 'c4' && st === 'd2' && !F.crake && !F.ckHeard ? (has(G, 'cup') ? 'Listen at Cabin 4' : 'Knock at Cabin 4') : 'Go to ' + T.places[d.to]; };
async function door(G, d) {
  const S = G.S, F = S.flags, st = S.stage, from = G.area.id, to = d.to, say = l => (G.audio.rattle(), G.say(l));
  if (from === 'sleeping') {
    if (st === 'e1' && !F.home1 && to !== 'home') return G.say(T.homeFirst);
    if (to === 'c1' && night(G)) return say(T.c1Night); if (CABINS.includes(to) && night(G)) return say(T.cabinNight); if (CABINS.includes(to) && st === 'd3') return say(T.cabinNight);
    if (to === 'c3' && st === 'e1') return say(T.vesperE);
    if (to === 'c4' && st === 'e1') return say(T.crakeShutE);
    if (to === 'c4' && !F.crake && !F.ckHeard) { if (!has(G, 'cup')) return say(T.crakeShut); G.face(G.malina, -1.6, d.z); G.malina.setPose('point'); G.audio.eerie(); await G.say(T.crakeListen); G.malina.setPose(null); G.flag('ckHeard'); goal(G); return; }
    if (to === 'c6' && st === 'e1') { await say(T.notice6); if (!F.flu) { const p = place(G, 'py', .4, d.z - 3, 0, null); p.setPose('tray'); await G.walk(p, .35, d.z - 1.3, 2.4, [-.6, d.z]); await G.say(T.flu); G.walk(p, .5, d.z - 12, 2.8).then(() => { p.root.visible = false; }); G.flag('flu'); told(G, 'flu'); } return; }
    if (to === 'dining' && st === 'd2' && !F.linen) return; if (st === 'd2' && !F.linen && to !== 'home') return;
  }
  if (from === 'luggage' && to === 'forgotten') { if (!F.rustOpen) return say(st === 'n2' ? T.backDoorN : T.backDoor); if (!has(G, 'moon')) return G.say(T.needMoon); }
  if (from === 'books' && to === 'engine' && !F.engDone) { if (F.booksN) { await say(T.engineDoor); G.clue('redwool'); return; } return say(T.engineDoorE); }
  if (from === 'engine' && !F.engDone) return G.say(T.notEngineYet);
  d.d.target = 1; G.audio.door(); await G.wait(420); await G.goto(to, from);
}
// Anything that looks as if it opens, opens, and has something inside.
async function openIt(G, o) {
  const S = G.S, k = o.key; G.audio.creak(.5); await G.tween(.6, t => o.set(t)); await G.say(T.opens[k][1]); opened(G, k); await G.tween(.4, t => o.set(1 - t)); goal(G);
}
const opened = (G, k) => { const S = G.S; if (!S.opened.includes(k)) { S.opened.push(k); G.save(); if (S.opened.length % 5 === 0) G.brave(); } };
// a scene: film bars on, the followers hold their marks, everything put back afterwards
async function scene(G, fn) { const { ui, cam } = G, [, l, p] = G.party; ui.cine(true); l.stay = p.stay = true; if (G.ol) G.ol.hold = G.ol.follow, G.ol.follow = false; try { await fn(cam); } finally { l.stay = p.stay = false; for (const k of G.party) { k.basePose = null; k.setPose(null); } if (G.ol) G.ol.follow = G.ol.hold; cam.release(); cam.snap(G.malina.pos); ui.cine(false); } }
const mark = (G, i, x, z, ry, pose) => { const p = G.party[i]; p.pos.set(x, 0, z); p.prev.copy(p.pos); p.root.rotation.y = ry; p.basePose = pose ? POSES[pose] : null; };

// =====================================================================================================
// DREARY JUNCTION: the train that only slows down
// =====================================================================================================
function halt(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, end = S.stage === 'd3'; a.name = end ? 'Wit’s End' : 'Dreary Junction'; G.ui.setArea(a.name); R.signs[0].visible = !end; R.signs[1].visible = R.buffers.visible = R.sea.visible = end; R.train.position.z = end ? -29 : 260; R.train.userData.v = 0;
  if (!F.intro6) G.trigs.push({ when: () => true, run: () => G.run(() => intro(G)) });
}
async function intro(G) {
  const a = G.area, R = a.refs, tr = R.train; const cl = place(G, 'cl', -.55, -7.4, 0);
  await scene(G, async cam => {
    mark(G, 0, .35, -7.0, .2); mark(G, 1, 1.0, -7.5, 0); mark(G, 2, .0, -6.6, .1); cl.root.rotation.y = .2;
    cam.cut([-3.2, 3.6, 3.0], [1.8, 1.2, -16], 54); cam.move([-2.4, 2.6, -1.2], [1.0, 1.4, -12], 9, 50); await G.say(T.intro.slice(0, 2));
    cam.cut([.9, 1.5, -3.6], [.1, 1.1, -7.4], 44); await G.say(T.intro.slice(2));
    G.audio.whistle(1); let z0 = 90; const run = G.tween(5.2, (k, lin) => { tr.position.z = z0 - lin * 96; tr.userData.v = 15; R.roll(lin * 96); }); cam.cut([-1.4, 1.7, -11], [4.6, 1.6, 14], 52); for (let i = 0; i < 6; i++) setTimeout(() => G.audio.rail(1), i * 550); G.cam.shake = .05;
    await G.wait(2200); await G.say(T.intro2.slice(0, 1)); for (const k of [...G.party, cl]) G.face(k, 5, -9); cam.cut([-.9, 1.5, -10.6], [3.4, 1.4, -5.6], 52); await G.say(T.intro2.slice(1)); await run;
    const go = G.tween(1.6, (k, lin) => { tr.position.z = -6 - lin * 26; R.roll(96 + lin * 26); }); G.audio.whoosh(); for (const [i, k] of [...G.party, cl].entries()) { const f = k.pos.clone(); G.tween(.75 + i * .12, t => { k.pos.set(f.x + (3.6 - f.x) * t, Math.sin(t * PI) * .9 + t * .1, f.z - t * 1.4); }); k.setPose('cheer', 14); } await go; await G.ui.fade(true, 300);
  });
  for (const k of G.party) k.pos.y = 0; G.flag('intro6'); G.clue('rattler'); G.setArea('sleeping', 'start'); G.lock++; const c = place(G, 'cl', .55, -3.0, -.9), py = place(G, 'py', -.6, -9, 0);
  await scene(G, async cam => { mark(G, 0, 0, -1.7, PI); mark(G, 1, -.7, -1.5, PI); mark(G, 2, .55, -1.5, PI); c.setPose('shock'); cam.cut([.95, 1.75, -6.6], [-.1, 1.05, -2.0], 56); await G.ui.fade(false, 700); G.audio.slam(); await G.say(T.intro3.slice(0, 2)); c.setPose(null);
    py.pos.set(-.35, 0, -4.6); py.setPose('tray'); cam.cut([1.1, 1.6, -1.1], [-.3, 1.3, -5.2], 54); await G.say(T.intro3.slice(2, 3)); G.walk(py, .3, -16, 2.6); cam.move([1.0, 1.7, -1.2], [-.4, 1.4, -10], 5, 56); await G.say(T.intro3.slice(3, 6)); cam.cut([-.9, 1.5, -4.4], [.4, 1.15, -2.0], 50); await G.say(T.intro3.slice(6)); G.walk(c, -1.0, -6.6, 1.5); await G.wait(1300); });
  py.root.visible = c.root.visible = false; G.lock--; G.brave(); G.ui.toast(T.tipCorridor, 11000, true); goal(G);
}

// =====================================================================================================
// THE SLEEPING CARRIAGE, and the Sleepwalker who keeps it at night
// =====================================================================================================
function sleeping(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, m = G.malina, st = S.stage; R.linen.set(0); R.scarf.visible = true;
  G.act({ x: -.95, z: DOORS6.claire, r: 1.0, label: 'Knock at Cabin 8', when: () => !G.pat, run: async () => { G.audio.knock(); await G.wait(250); G.audio.knock(); await G.say(T.claireDoor); } });
  G.act({ x: R.linen.x, z: R.linen.z, r: 1.0, label: 'Open the linen cupboard', when: () => !G.pat, run: async () => { if (st !== 'd2') return G.say(T.linenShut); G.audio.creak(.5); await G.tween(.6, k => R.linen.set(k)); await G.say(T.linenOpen); opened(G, 'linen'); G.clue('slippers6'); await G.tween(.4, k => R.linen.set(1 - k)); } });
  if (st === 'n1' && !F.walker) G.trigs.push({ when: () => true, run: () => G.run(() => walkerScene(G)) });
  if (st === 'n1' || (st === 'n2' && !F.engDone)) patrol(G, [-4.8, -27.6], -18);
  if (st === 'd2' && !F.linen) G.trigs.push({ when: () => true, run: () => G.run(() => linenScene(G)) });
}
async function walkerScene(G) {
  const P = G.pat, dr = P.dr; await scene(G, async cam => { dr.pos.set(-.2, 0, -14); dr.root.rotation.y = 0; const t = G.tick(dt => { dr.pos.z = Math.min(-8.5, dr.pos.z + dt * .8); }); mark(G, 0, -1.0, -3.2, PI); mark(G, 1, -1.25, -2.5, PI); mark(G, 2, -.8, -2.3, PI); if (G.ol) { G.ol.root.visible = true; G.ol.pos.set(1.1, 0, -3.6); G.ol.root.rotation.y = PI; }
    cam.cut([.7, 1.35, -1.7], [-.2, 1.5, -12], 46); await G.say(T.walker.slice(0, 1)); cam.move([.3, 1.5, -5.4], [-.2, 1.9, -11], 3, 34); await G.say(T.walker.slice(1, 3)); await G.say(T.walker.slice(3)); untick(G, t); });
  G.face(G.malina, 0, -20); G.cam.yaw = 0; G.cam.snap(G.malina.pos); G.flag('walker'); G.brave(); dr.pos.set(-.2, 0, -20); P.dir = 1; train.force('quiet', 5); G.ui.toast(T.tipWalk, 13000, true); setTimeout(() => !G.lock && G.pat && G.ui.toast(T.tipWalk2, 10000, true), 15000); goal(G);
}
// He walks up and down with his eyes shut, and only hears. Loud train, hiding spot, standing still, or the Rattle Box: he can't hear a thing.
function patrol(G, [zA, zB], z0) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina, dr = place(G, 'dr', -.25, z0, 0, 'sleepwalk'), P = { dr, dir: 1, wait: 0, lure: 0, helped: false }; G.pat = P; dr.lookOverride = null; dr.eyeOpen = false; dr.onStep = () => G.audio.thud(Math.max(0, .3 - dist(dr.pos, m.pos) * .016));
  P.ears = listener(G, dr, { y: 2.55, cap: () => G.vanish ? .9 : 1, onNotice: () => { if (!F.tipEars) { G.flag('tipEars'); ui.toast(T.tipWalk, 9000, true); } } });
  G.thinkers.push({ obj: dr, y: 2.7, text: T.thoughts.dr, range: 30 }); let grace = 2.5, snore = 1, scareT = rr(14, 20);
  G.tick((dt, rdt) => {
    sparkle(G); if (G.rattleT > 0) { G.rattleT -= rdt; if ((G.rtick = (G.rtick || 0) - rdt) < 0) { G.rtick = .16; G.audio.clatter(2); } if (G.rattleT <= 0) { G.rattleRest = 11; ui.toast(T.rattleRest, 2500); hud(G); } } else if (G.rattleRest > 0 && (G.rattleRest -= rdt) <= 0) hud(G);
    const cover = Math.max(railCover(), G.rattleT > 0 ? 1 : 0); hush(G.lock || G.pat !== P ? null : cover > .5 ? 'loud' : 'quiet', cover > .5 ? Math.max(train.loud, G.rattleT > 0 ? 1 : 0) : 1 - train.loud);
    if (G.lock || ui.talking || ui.panelOpen || G.pat !== P) return; grace -= dt;
    const h = a.hides.find(h => dist(h, m.pos) < .8); if (!!h !== G.hid) { G.hid = !!h; for (const p of G.party) p.basePose = h ? POSES.crouch : null; if (h) ui.toast(T.hidden, 1800); }
    if (P.ears.update(dt, G.hid || G.noSee || grace > 0, cover)) return caught(G);
    const k = P.ears.k, d = dist(dr.pos, m.pos); dr.eyeOpen = k > .55; dr.lookOverride = k > .15 ? { x: m.pos.x, y: 1.1, z: m.pos.z } : null;
    if (k > .72 && !P.helped && F.olivia && !G.vanish) { P.helped = true; P.lure = 6; P.ears.reset(); G.audio.knock(); setTimeout(() => G.audio.knock(), 260); ui.toast(T.oliviaKnock, 6000, true); P.dir = m.pos.z > dr.pos.z ? -1 : 1; }       // once each time: Olivia draws him off
    if (P.lure > 0) P.lure -= dt; const still = k > .2 && P.lure <= 0; if (!still) { const tz = P.dir > 0 ? zA : zB, dz = tz - dr.pos.z, sp = P.lure > 0 ? 1.7 : .85; if (Math.abs(dz) < .2) { if ((P.wait += dt) > 1.8) { P.wait = 0; P.dir = -P.dir; } } else { dr.pos.z += Math.sign(dz) * Math.min(Math.abs(dz), sp * dt); G.turnTo(dr.root, 0, Math.sign(dz), dt, 2.5); } }
    if ((snore -= dt) < 0) { snore = 3.4; if (d < 13) G.audio.snore(); } if (G.vanish) { scareT -= dt; if (d < 1.5) scare(G, 0); else if (scareT < 0) { scareT = rr(14, 20); G.audio.bang(); scare(G, 1); } }
  });
}
function caught(G) {
  const P = G.pat, m = G.malina, F = G.S.flags; P.ears.reset(); G.pat = null; hush(null); hud(G);
  G.run(async () => { G.face(P.dr, m.pos.x, m.pos.z); m.setFace('shock'); G.presley.setFace('worried'); P.dr.eyeOpen = true; await G.say(F.caughtN ? T.caughtAgain : T.caught); G.flag('caughtN', (F.caughtN || 0) + 1); await G.goto('home', 'bed'); });
}
function rattle(G) { if (G.lock || !G.pat || !has(G, 'rattle')) return; if (G.rattleT > 0 || G.rattleRest > 0) return G.ui.toast(T.rattleRest, 2500); G.rattleT = 6; G.audio.invent(); G.ui.toast(T.rattleOn, 4000, true); hud(G); }
async function linenScene(G) {
  const R = G.area.refs, z = DOORS6.linen, py = place(G, 'py', -1.3, z, H); py.root.visible = false; if (!G.cast6.ol) place(G, 'ol', 0, 0, 0); const o = G.ol;
  await scene(G, async cam => { mark(G, 0, .35, z + 2.2, PI); mark(G, 1, .95, z + 2.5, PI); mark(G, 2, -.1, z + 2.6, PI); if (o) { o.root.visible = true; o.pos.set(.9, 0, z - 1.4); o.root.rotation.y = -1; }
    cam.cut([1.2, 1.6, z + 3.6], [-1.2, 1.2, z - .3], 50); for (let i = 0; i < 3; i++) { G.audio.bang(); G.cam.shake = .06; await G.wait(330); } await G.say(T.linen.slice(0, 1)); G.audio.creak(.4); py.root.visible = true; await G.tween(.35, k => R.linen.set(k)); G.audio.clatter(6); G.tween(.6, k => { py.pos.x = -1.3 + k * 1.1; }); const tw = []; for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.34, .09, .26), [M6.cloth, M6.china, M6.bluech][i % 3]); G.area.group.add(t); tw.push(t); const x1 = rr(-1.2, .9), z1 = z + rr(-1.1, 1.0), sp = rr(.4, .9); G.tween(.6 + i * .05, (k, lin) => { t.position.set(-1.5 + (x1 + 1.5) * lin, 1.2 + Math.sin(lin * PI) * sp - 1.15 * lin, z + (z1 - z) * lin); t.rotation.set(lin * 2 * (1 - lin), lin * 4, 0); }); } await G.wait(700);
    py.root.rotation.y = .3; cam.cut([1.15, 1.6, z + 1.7], [-.3, 1.4, z - .1], 46); await G.say(T.linen.slice(1, 4)); await G.say(T.linen.slice(4, 6)); py.setPose('tray'); G.walk(py, .2, z - 11, 2.6); await G.wait(500); cam.cut([-.9, 1.5, z + .4], [.55, 1.05, z + 2.2], 50); if (o) G.face(o, .3, z + 2.2); await G.say(T.linen.slice(6)); py.root.visible = false; for (const t of tw) t.removeFromParent(); R.linen.set(0); });
  G.flag('linen'); told(G, 'locked', 'coal'); G.brave(); G.ui.toast(T.tipList, 12000, true); goal(G);
}

// =====================================================================================================
// CABIN 7: the bunks, and Mrs Claire through the window
// =====================================================================================================
function home(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, m = G.malina, cl = claire(G);
  G.act({ x: R.mic.x, z: R.mic.z, r: 1.35, label: () => S.stage === 'd3' && F.dawn1 ? 'Open the Secrets Board' : 'Talk to Mrs Claire', run: () => S.stage === 'd3' && F.dawn1 ? theBoard(G) : mic(G) });
  G.act({ x: R.beds.x, z: R.beds.z, r: 1.1, label: 'Climb into the bunks', when: () => S.stage !== 'd3', run: async () => {
    const k = next(G); if (k === 'bed') { await G.say(T.bedTime1); return sleep(G); } if (k === 'n_home') { await G.say(T.bedN1); return sleep(G); } if (k === 'bed2') { await evening(G); return sleep(G); } return G.say(night(G) ? T.nightNotYet : T.notYet); } });
  if (S.stage === 'e1' && F.intro6 && !F.home1) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    await scene(G, async cam => { mark(G, 0, 1.0, -4.35, PI); mark(G, 1, .3, -3.9, PI + .3); mark(G, 2, -.35, -4.3, PI); cam.cut([2.1, 1.7, -.7], [-1.0, 1.1, -3.6], 58); await G.say(T.home1.slice(0, 1)); cam.cut([1.1, 1.6, -2.5], [-.55, 1.35, -5.8], 48); cl.setPose('wave'); await G.say(T.home1.slice(1, 3)); await bringClaire(G); await G.say(T.home1.slice(3, 4)); G.face(m, 1.0, -5.2); m.setPose('point'); G.audio.crackle(); R.micLamp.material.color.setRGB(2, .3, .2); await G.say(T.home1.slice(4)); m.setPose(null); });
    G.flag('home1'); G.brave(); G.ui.toast(T.tipMic, 9000, true); goal(G); }) });
  const wake = { n1: T.wake1, d2: T.wake2d, n2: T.wake2n }[S.stage]; if (wake && !F['wake' + S.stage]) G.trigs.push({ when: () => true, run: () => G.run(async () => { G.brave(); if (S.stage === 'd2') await scene(G, async cam => { mark(G, 0, 1.0, -4.35, PI); mark(G, 1, .3, -3.9, PI + .3); mark(G, 2, -.35, -4.3, PI); await bringClaire(G); G.audio.crackle(); cam.cut([1.1, 1.6, -2.5], [-.55, 1.35, -5.8], 48); await G.say(wake); for (let i = 0; i < 3; i++) { G.audio.bang(); await G.wait(300); } }); else await G.say(wake); G.flag('wake' + S.stage); goal(G); }) });
  if (S.stage === 'n2' && F.engDone) { S.stage = 'd3'; G.save(); light(G, a); }
  if (S.stage === 'd3' && !F.dawn1) G.trigs.push({ when: () => true, run: () => G.run(async () => { await scene(G, async cam => { mark(G, 0, 1.0, -4.35, PI); mark(G, 1, .3, -3.9, PI + .3); mark(G, 2, -.35, -4.3, PI); await bringClaire(G); G.audio.crackle(); cam.cut([1.1, 1.6, -2.5], [-.55, 1.35, -5.8], 48); await G.say(T.dawn1); }); G.flag('dawn1'); told(G, ...Object.values(PAIRS6)); goal(G); await theBoard(G); }) });
}
// Mrs Claire, in her own cabin on the other side of the glass. She comes over when you do, waves, goes back to her chair, and dozes at night.
function claire(G) {
  const R = G.area.refs, F = G.S.flags, m = G.malina, [cx, cz] = R.chair, cl = place(G, 'cl', cx, cz, 1.1, 'sitUp'); let up = false, t = 0; cl.asleep = night(G) && !F.engDone; if (cl.asleep) { cl.basePose = POSES.sit; cl.setPose(null); }
  cl.home = [cx, cz]; G.thinkers.push({ obj: cl, y: 2.0, text: T.thoughts.cl }); const lie = () => { cl.pos.set(cx, 0, cz); cl.basePose = POSES[cl.asleep ? 'sit' : 'sitUp']; cl.root.rotation.y = 1.1; };
  G.tick(dt => {
    t += dt; R.micLamp.material.color.lerp(G.dim6 ||= new THREE.Color(.09, .004, .004), Math.min(1, dt * 1.2)); if (cl.go) cl.pos.y = Math.abs(Math.sin(t * 8)) * .06; else cl.pos.y = 0; if (cl.asleep && !up) { cl.J.head.rotation.x += .5; if (Math.sin(t * .7) > .995) G.audio.snore?.(); return; } if (G.lock) return;
    const near = m.pos.z < -3.3 && m.pos.x < 1.9; if (near && !up && !cl.go) { up = true; cl.basePose = null; cl.go = { x: R.claireAt[0], z: R.claireAt[1], speed: 1.5, res() { cl.root.rotation.y = 0; cl.setPose('wave'); setTimeout(() => cl.setPose(null), 1500); } }; } else if (!near && up && !cl.go) { up = false; cl.go = { x: cx, z: cz, speed: 1.3, res: lie }; }
  }); G.claireUp = v => { up = v; }; return cl;
}
async function bringClaire(G) { const cl = G.cast6.cl, R = G.area.refs; G.claireUp(true); cl.basePose = null; cl.setPose(null); if (dist(cl.pos, { x: R.claireAt[0], z: R.claireAt[1] }) > .2) await G.walk(cl, ...R.claireAt, 1.9); cl.go = null; cl.pos.set(R.claireAt[0], 0, R.claireAt[1]); cl.root.rotation.y = .15; }
async function mic(G) {
  const S = G.S, F = S.flags, R = G.area.refs, cl = G.cast6.cl, asleep = cl.asleep; const at = [G.malina.pos.clone(), G.cam.yaw];
  await scene(G, async cam => {
    mark(G, 0, 1.0, -4.35, PI); mark(G, 1, .3, -3.95, PI + .3); mark(G, 2, -.4, -4.35, PI); G.audio.crackle(); R.micLamp.material.color.setRGB(2, .3, .2); cam.cut([1.15, 1.6, -2.45], [-.5, 1.32, -5.8], 46); if (asleep) await G.say(T.claireSleep); cl.asleep = false; await bringClaire(G); cl.setPose('wave'); G.face(G.malina, 1.0, -5.2);
    const i = await G.ui.choice(asleep ? T.claireAskN : T.claireAsk, T.claireOpts, 'Mrs Claire'); cl.setPose(null); R.micLamp.material.color.setRGB(2, .3, .2); cam.move([.5, 1.5, -3.6], [-.45, 1.45, -5.8], 1.4, 38);
    if (i === 0) { const k = next(G); await G.say([['cl', T.claireNext[k.startsWith('get_') ? 'parts' : k] || T.claireNext.parts]]); }
    else if (i === 1) { const k = [...S.secrets].reverse().find(k => !F['cl_' + k]) || S.secrets[(F.clS = (F.clS || 0) + 1) % (S.secrets.length || 1)]; if (k) { G.flag('cl_' + k); await G.say([['cl', T.claireSecret[k]]]); G.brave(); } else await G.say([['cl', T.claireNone]]); }
    else { await G.say([['cl', rot(F, 'clN', T.claireChat)]]); G.brave(); }
    await G.say([['cl', T.claireBye]]); G.audio.crackle(false); cl.asleep = asleep; if (asleep) { G.claireUp(false); cl.go = { x: cl.home[0], z: cl.home[1], speed: 1.3, res() { cl.basePose = POSES.sit; cl.root.rotation.y = 1.1; } }; }
  }); G.malina.pos.copy(at[0]); G.cam.yaw = at[1]; G.cam.snap(G.malina.pos); goal(G);
}
async function evening(G) {
  light(G, G.area, 'dusk');
  const py = place(G, 'py', 2.9, -1.5, -H); py.root.visible = false; const d = G.area.doors[0].d;
  await scene(G, async cam => { mark(G, 0, .9, -4.2, PI); mark(G, 1, .2, -3.9, PI + .3); mark(G, 2, -.4, -4.3, PI); await bringClaire(G); cam.cut([1.1, 1.6, -2.5], [-.55, 1.35, -5.8], 48); await G.say(T.evening2.slice(0, 1)); G.audio.knock(false); d.target = 1; await G.wait(500); py.root.visible = true; py.setPose('tray'); for (const k of G.party) G.face(k, 2.4, -1.6); cam.cut([-1.7, 1.6, -3.6], [2.4, 1.3, -1.6], 50); await G.say(T.evening2.slice(1, 2)); py.root.visible = false; d.target = 0; for (const k of G.party) G.face(k, -.3, -5.6); cam.cut([1.1, 1.6, -2.5], [-.55, 1.35, -5.8], 46); await G.say(T.evening2.slice(2)); });
}

// =====================================================================================================
// THE PASSENGERS, ONE BY ONE
// =====================================================================================================
function c1(G) { const R = G.area.refs, F = G.S.flags; G.act({ x: R.bed.x, z: R.bed.z, r: 1.0, label: 'Look at the bed', run: async () => { await G.say(T.drowse1Bed); if (!F.bed1) { G.flag('bed1'); G.brave(); } } }); }
function c2(G) {                                                      // Miss Purl: follow the wool, all the way to its end
  const S = G.S, F = S.flags, pu = place(G, 'pu', .7, -3.62, 0, 'sit'); pu.setFace('happy'); G.thinkers.push({ obj: pu, y: 1.9, text: T.thoughts.pu });
  G.act({ x: .7, z: -2.75, r: 1.05, label: 'Talk to Miss Purl', run: async () => {
    if (F.olivia && !F.purl1) { pu.setFace('worried'); await G.say(T.purl1); G.flag('purl1'); pu.setFace('happy'); return goal(G); }
    if (F.scarf2 && !F.purl2) { pu.setFace('shock'); await G.say(T.purl2.slice(0, 1)); pu.setFace('brave'); await G.say(T.purl2.slice(1)); pu.setFace('happy'); G.flag('purl2'); secret(G, 'pu'); await G.say(T.firstSecret); return goal(G); }
    await G.say(rot(F, 'puN', T.puChat)); } });
}
function c3(G) {                                                      // Madame Vesper: stand perfectly still, on a stool, on a train
  const S = G.S, F = S.flags, ve = place(G, 've', .3, -3.3, .4); G.thinkers.push({ obj: ve, y: 2.7, text: T.thoughts.ve });
  G.act({ x: .4, z: -2.5, r: 1.05, label: 'Talk to Madame Vesper', run: async () => {
    if (S.stage !== 'd2' || F.vesper) return G.say(rot(F, 'veN', T.veChat));
    await scene(G, async cam => { mark(G, 0, -.1, -1.7, PI); mark(G, 1, 1.2, -1.2, PI); mark(G, 2, .7, -.9, PI); cam.cut([-1.8, 1.4, -1.0], [.4, 1.7, -4.2], 56); await G.say(T.vesper1.slice(0, 2)); cam.cut([-.7, 1.5, -.9], [.35, 1.9, -3.3], 42); await G.say(T.vesper1.slice(2, 7)); await G.say(T.vesper1.slice(7)); G.malina.pos.set(.9, 0, -2.6); const up = G.tick(() => { G.malina.pos.y = .3; }); G.malina.root.rotation.y = PI - .6; ve.setPose('measure'); await G.walk(ve, .25, -3.0, 1.2, [.9, -2.6]); cam.cut([2.0, 1.7, -.9], [.6, 1.5, -2.9], 46); await balance(G.ui, G.fast ? 1.2 : 6); untick(G, up); G.malina.pos.y = 0; ve.setPose(null); await G.say([['ve', T.balDone]]); cam.cut([-.7, 1.5, -.9], [.35, 1.9, -3.2], 42); await G.say(T.vesper2); });
    G.flag('vesper'); secret(G, 've'); goal(G); } });
}
function c4(G) {                                                      // Mr. Crake: learn the call, and somebody hops out
  const S = G.S, F = S.flags, R = G.area.refs, ck = place(G, 'ck', -.3, -3.6, .5, 'stoop'); G.thinkers.push({ obj: ck, y: 2.7, text: T.thoughts.ck }); const lift = k => { R.cloth.position.y = 1.3 + k * .75; R.cloth.position.x = .7 - k * .35; R.cloth.rotation.z = k * .8; R.cloth.visible = k < .98; }; lift(F.crake ? 1 : 0); R.crow.visible = !!F.crake;
  G.tick(() => { if (R.crow.visible) { R.crow.rotation.y = Math.sin(G.t * .7) * .5; R.crow.rotation.x = Math.max(0, Math.sin(G.t * 1.7)) ** 8 * .5; } });
  G.act({ x: R.cagePos.x - .4, z: R.cagePos.z, r: 1.05, label: 'Talk to Mr. Crake', run: async () => {
    if (F.crake) return G.say(rot(F, 'ckN', T.ckChat));
    await scene(G, async cam => { mark(G, 0, .5, -2.4, PI); mark(G, 1, 1.3, -1.9, PI); mark(G, 2, -.2, -2.1, PI); cam.cut([1.8, 1.6, -.9], [-.1, 1.6, -3.7], 52); await G.say(T.crake1.slice(0, 2)); cam.cut([-1.15, .6, -2.35], [-.25, .12, -3.45], 42); await G.say(T.crake1.slice(2, 3)); cam.cut([1.0, 1.7, -1.7], [-.25, 2.0, -3.6], 40); await G.say(T.crake1.slice(3)); ck.root.rotation.y = 1.4; await echo(G.ui, [1, 2, 0, 3, 1]); G.audio.caw(1); cam.cut([.9, 1.5, -2.5], [.7, 1.25, -3.95], 38); R.crow.visible = true; await G.tween(1.1, lift); await G.say(T.crake2.slice(0, 2)); ck.setPose('cradle'); cam.cut([1.5, 1.6, -1.9], [.1, 1.6, -3.8], 48); await G.say(T.crake2.slice(2)); ck.setPose(null); });
    G.flag('crake'); secret(G, 'ck'); goal(G); } });
}
function c6(G) {                                                      // Cabin 6: ask anything, and count the knocks
  const S = G.S, F = S.flags, R = G.area.refs; const part = k => R.curt.forEach((c, i) => { const mid = 10, d = (i - mid + .5) / 10; c.position.x = c.userData.x + Math.sign(d) * k * Math.max(0, .35 - Math.abs(d)) * .9; }); part(.12); let look = 0;
  G.tick(dt => { look += dt; const shy = Math.hypot(G.malina.pos.x + .6, G.malina.pos.z + 3.4) < 2.2 && Math.sin(look * .9) > -.4; R.eyes.visible = G.eyes6 || !G.lock && !shy && Math.sin(look * 1.7) < .985; R.eyes.rotation.y = Math.atan2(G.malina.pos.x + .62, G.malina.pos.z + 3.62) * .8; }); G.thinkers.push({ obj: { position: V3(-.6, 0, -3.5) }, y: 2.3, text: T.thoughts.wh });
  G.act({ x: R.bunk.x, z: R.bunk.z, r: 1.3, label: () => has(G, 'cup') ? 'Listen with the Whisper Cup' : 'Look at the top bunk', run: async () => {
    if (F.bunk) return G.say(rot(F, 'whN', T.whChat)); if (!has(G, 'cup')) return G.say(T.bunkNoCup);
    faces(G, ['wh']); await scene(G, async cam => { mark(G, 0, -.5, -2.75, PI); mark(G, 1, .5, -2.4, PI); mark(G, 2, -1.2, -2.4, PI); cam.cut([1.7, 1.5, -1.0], [-.7, 1.7, -3.7], 48); G.eyes6 = true; part(.3); await G.say(T.bunk1.slice(0, 1)); G.eyes6 = false; part(.12); await G.say(T.bunk1.slice(1, 2)); G.malina.setPose('reachUp'); G.audio.eerie(); cam.move([.6, 1.7, -2.2], [-.6, 1.9, -3.6], 2, 42); await G.say(T.bunk1.slice(2)); G.malina.setPose(null);
      const left = T.bunkQ.map((q, i) => i), must = new Set([0, 2, 3]); while (must.size && left.length) { const i = await G.ui.choice(T.bunkAsk, left.map(j => T.bunkQ[j][0]), 'Ask the whisperer…'), j = left.splice(i, 1)[0], [, n, l] = T.bunkQ[j]; must.delete(j); for (let q = 0; q < (j === 4 ? 5 : n); q++) { G.audio.knock(); part(.2); await G.wait(130); part(.12); await G.wait(j === 4 ? 90 : 260); } await G.say([['L', l]]); }
      part(1); R.hand.visible = true; await G.tween(.7, k => { R.hand.position.z = -3.75 + k * .42; }); await G.say(T.bunk2.slice(0, 3)); G.audio.thud(.4); setTimeout(() => G.audio.thud(.4), 350); await G.tween(.18, k => { R.hand.position.z = -3.33 - k * .5; }); R.hand.visible = false; part(0); await G.say(T.bunk2.slice(3)); part(.12); });
    G.flag('bunk'); secret(G, 'wh'); told(G, 'flu'); goal(G); } });
}

// =====================================================================================================
// THE DINING CAR
// =====================================================================================================
const seat = (i, sd, s) => [sd * 1.86, TABLES6[i] + s * .92, s > 0 ? PI : 0];
const sitAt = (G, key, i, sd, s, pose = 'sit') => { const [x, z, ry] = seat(i, sd, s); return place(G, key, x, z, ry, pose); };
function dining(G) {
  const R = G.area.refs, S = G.S, F = S.flags, st = S.stage; R.scarfE.visible = true;
  if (st === 'e1' && F.home1 && !F.supper) return G.trigs.push({ when: () => true, run: () => G.run(() => supper(G)) });
  if (st === 'e1' || st === 'd2') {
    if (st === 'e1' && F.supper) { const ve = sitAt(G, 've', 1, 1, 1); G.thinkers.push({ obj: ve, y: 2.0, text: T.thoughts.ve }); G.act({ x: .75, z: TABLES6[1] + .9, r: .95, label: 'Talk to Madame Vesper', run: () => G.say(rot(F, 'veN', T.veChat)) }); }
    const dr = sitAt(G, 'dr', 2, -1, 1); dr.lookOverride = null; const tk = G.tick(() => { dr.J.torso.rotation.x += .5; dr.J.head.rotation.x += .45; }); G.thinkers.push({ obj: dr, y: 1.9, text: T.thoughts.dr });
    G.act({ x: -.8, z: TABLES6[2] + .5, r: 1.1, label: () => st === 'd2' && !F.peeps ? 'Test Mr. Drowse' : 'Talk to Mr. Drowse', run: async () => { if (st !== 'd2' || F.peeps) return G.say(rot(F, 'drN', F.peeps ? T.drChat2 : T.drChat));
      await scene(G, async cam => { mark(G, 0, -.6, TABLES6[2] + .1, -H - .5); mark(G, 1, -.55, TABLES6[2] + .95, -H); mark(G, 2, -.9, TABLES6[2] + 1.6, -H); cam.cut([.9, 1.6, TABLES6[2] + .1], [-1.9, 1.0, TABLES6[2] + .7], 46); await G.say(T.drowse1); for (;;) { const i = await G.ui.choice(T.drowseAsk, T.drowseOpts, 'Louis wonders…'); if (i === 0) { await G.say(T.drowseA); continue; } if (i === 1) { G.audio.clatter(7); await G.say(T.drowseB); continue; } break; } cam.move([-.5, 1.35, TABLES6[2] + .1], [-1.9, 1.15, TABLES6[2] + .8], 1.4, 34); await G.say(T.drowseC.slice(0, 1)); untick(G, tk); dr.lookOverride = { x: -.5, y: 1.1, z: TABLES6[2] + .95 }; const nod = G.tick(() => { dr.J.torso.rotation.x += .28; dr.J.head.rotation.x += .12; }); await G.wait(500); dr.eyeOpen = true; G.audio.notice(); await G.say(T.drowseC.slice(1, 3)); dr.eyeOpen = false; dr.lookOverride = null; await G.say(T.drowseC.slice(3)); untick(G, nod); G.tick(tk); }); G.flag('peeps'); G.clue('peeps'); G.brave(); goal(G); } });
    if (F.linen || (F.supper && st === 'e1')) { const py = place(G, 'py', .55, -16.4, PI + .4); py.setPose('tray'); G.thinkers.push({ obj: py, y: 2.15, text: T.thoughts.py }); G.act({ x: .4, z: -15.6, r: 1.0, label: 'Talk to the steward', run: () => G.say(rot(F, 'pyN', T.pyChat)) }); }
  }
  if (st === 'e1') G.act({ x: R.scarfT.x - .3, z: R.scarfT.z, r: 1.35, label: 'Follow the scarf under the table', when: () => F.purl1 && !F.scarf1, run: async () => { const cam = G.cam; G.ui.cine(true); for (const k of G.party) k.basePose = POSES.crouch; G.face(G.malina, 1.6, -10); cam.cut([.1, .75, -8.2], [1.5, .25, -10.4], 52); await G.say(T.scarf1); for (const k of G.party) k.basePose = null; cam.release(); G.ui.cine(false); G.flag('scarf1'); G.brave(); goal(G); } });
  if (st === 'n2' && !F.engDone) patrol(G, [-2.2, -16.6], -12);
}
async function supper(G) {
  const pu = sitAt(G, 'pu', 0, 1, 1), ck = sitAt(G, 'ck', 1, -1, 1), ve = sitAt(G, 've', 1, 1, 1), dr = sitAt(G, 'dr', 2, -1, 1), ol = sitAt(G, 'ol', 2, 1, 1, 'sitKid'), py = place(G, 'py', .1, -15, 0); py.setPose('tray'); G.ol = null; const all = [pu, ck, ve, dr], nap = G.tick(() => { dr.J.torso.rotation.x += .5; dr.J.head.rotation.x += .45; });
  await scene(G, async cam => {
    for (const [i, s, dx] of [[0, 1, 0], [1, -1, .25], [2, -1, -.3]]) { const [x, z, ry] = seat(0, -1, s); mark(G, i, x + dx, z, ry, 'sitKid'); } G.walk(py, .1, -10.2, .9).then(() => G.walk(py, .1, -15.5, .9));
    cam.cut([0, 2.3, -.7], [0, 1.0, -8], 58); cam.move([0, 1.9, -1.6], [0, 1.0, -9], 9, 54); await G.say(T.supper.slice(0, 2));
    cam.cut([.3, 1.5, -4.5], [1.9, 1.1, -2.8], 46); await G.say(T.supper.slice(2, 4)); cam.cut([-.2, 1.7, -7.9], [-1.9, 1.35, -6.1], 46); await G.say(T.supper.slice(4, 6)); cam.cut([.2, 1.6, -7.9], [1.9, 1.45, -6.1], 44); await G.say(T.supper.slice(6, 8)); cam.cut([-.2, 1.6, -11.3], [-1.9, 1.0, -9.5], 46); await G.say(T.supper.slice(8, 10)); cam.cut([0, 1.7, -7.2], [.7, 1.1, -11], 54); await G.say(T.supper.slice(10));
    cam.cut([-.4, 1.5, -3.6], [-1.9, .95, -3.6], 54); await G.say(T.supper2.slice(0, 1)); all.forEach((p, i) => { if (p === dr) return; p.basePose = null; p.pos.set([-.35, -.62, -.3][i], 0, [-6.6, -8.4, -10.2][i]); p.root.rotation.y = H; }); pu.lookOverride = ck.lookOverride = ve.lookOverride = { x: 6, y: 1.5, z: -9 }; cam.cut([-1.6, 1.7, -13.2], [.5, 1.3, -7], 54); await G.say(T.supper2.slice(1));
    train.stations = -1; train.force('station', 10); G.audio.whistle(1); cam.cut([.42, 1.5, -4.7], [2.25, 1.42, -9.6], 56); await G.wait(6200); await G.say(T.supper3.slice(0, 1)); for (const p of [pu, ck, ve]) p.lookOverride = undefined; sitAt(G, 'pu', 0, 1, 1); sitAt(G, 'ck', 1, -1, 1); sitAt(G, 've', 1, 1, 1); cam.cut([0, 1.9, -1.6], [0, 1.0, -8], 56); await G.say(T.supper3.slice(1, 3)); cam.cut([.2, 1.6, -7.9], [1.9, 1.45, -6.1], 44); await G.say(T.supper3.slice(3, 4)); cam.cut([.3, 1.5, -4.5], [1.9, 1.1, -2.8], 46); await G.say(T.supper3.slice(4, 5)); cam.cut([-.4, 1.5, -3.6], [-1.9, .95, -3.6], 54); await G.say(T.supper3.slice(5, 6)); cam.cut([-.2, 1.7, -7.9], [-1.9, 1.35, -6.1], 46); await G.say(T.supper3.slice(6, 7)); py.go = null; py.pos.set(.05, 0, -4.9); py.root.rotation.y = -.7; py.setPose('tray'); cam.cut([-1.3, 1.6, -2.1], [.6, 1.3, -4.9], 54); await G.say(T.supper3.slice(7, 10)); G.walk(py, .1, -15, 2.2); await G.say(T.supper3.slice(10, 11)); cam.cut([-.5, 1.45, -3.5], [-1.85, 1.0, -3.7], 48); await G.say(T.supper3.slice(11)); untick(G, nap); });
  mark(G, 0, 0, -3.6, 0); ol.root.visible = false; G.cam.snap(G.malina.pos); G.flag('supper'); G.clue('rattler'); told(G, 'scarf', 'cage', 'heads', 'never', 'beard', 'mice'); G.brave(); G.lock++; G.setArea('dining', 'books'); G.malina.pos.set(0, 0, -4.4); for (const k of [G.louis, G.presley]) k.pos.set(.2, 0, -5.2); G.trail = []; G.cam.yaw = PI; G.cam.snap(G.malina.pos); G.lock--; goal(G);
}

// =====================================================================================================
// THE LUGGAGE VAN: Olivia's trunk; the suitcase that breathes; the door that only looks rusty
// =====================================================================================================
function luggage(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, st = S.stage; for (const c of R.cases) { c.g.rotation.z = 0; c.g.position.y = .29; c.g.visible = true; } R.cases[3].g.visible = !(F.fold && st !== 'e1');
  if (st === 'e1' && F.supper && !F.olivia) G.trigs.push({ when: () => dist(G.malina.pos, { x: 0, z: -11 }) < 6.5, run: () => G.run(async () => {
    const o = place(G, 'ol', -.95, -13.9, .4); o.root.visible = false; const lid = a.opens.find(x => x.key === 'hamper'); await scene(G, async cam => { mark(G, 0, -.2, -11.4, PI); mark(G, 1, .6, -11.0, PI); mark(G, 2, -.8, -10.9, PI); cam.cut([1.2, 1.6, -9.6], [-.8, .7, -14.2], 50); G.audio.clunk(); await G.say(T.olivia1.slice(0, 1)); G.audio.creak(.5); o.root.visible = true; o.pos.set(-.95, 0, -14.4); G.tween(.6, k => { lid.set(1 - k * .2); o.pos.y = .5 - k * .5 + Math.sin(k * PI) * .4; o.pos.z = -14.4 + k * .9; }); await G.wait(700); o.pos.y = 0; lid.set(0); cam.cut([.7, 1.4, -11.0], [-.9, 1.0, -13.5], 42); await G.say(T.olivia1.slice(1, 6)); await G.say(T.olivia1.slice(6, 11)); cam.cut([.75, 1.45, -13.8], [-.25, 1.0, -11.4], 50); await G.say(T.olivia1.slice(11)); });
    G.flag('olivia'); G.brave(); G.ol = olivia(G); G.ui.toast(T.tipBoard, 12000, true); goal(G); }) });
  if (st === 'd2' && !F.fold) { G.trigs.push({ when: () => F.linen && !F.foldHint, run: () => G.run(async () => { await G.say(T.foldHint); G.flag('foldHint'); G.ui.toast(T.tipFold, 9000, true); }) });
    let t = 0; G.tick(dt => { t += dt; const c = R.cases[3], w = (t % 4.2) < .7 && !G.lock ? 1 : 0; c.g.rotation.z = Math.sin(t * 34) * .07 * w; c.g.position.y = .29 + Math.abs(Math.sin(t * 17)) * .05 * w; c.g.scale.x = 1 + Math.sin(t * 1.8) * .012; if (w && !c.w) G.audio.thud(.22); c.w = w; });
    R.cases.forEach((c, i) => G.act({ x: c.x * .55, z: c.z, r: 1.15, label: 'Knock on the suitcase', when: () => !F.fold, run: async () => { G.audio.knock(); await G.wait(260); G.audio.knock(); await G.wait(400); if (i !== 3) return G.say(T.foldWrong[i > 3 ? i - 1 : i]); G.audio.knock(false); await G.wait(200); G.audio.knock(false); await foldOut(G); } })); }
  if (F.fold) { const fo = place(G, 'fo', 1.2, st === 'n2' ? -1.9 : -9.4, -1.2); G.thinkers.push({ obj: fo, y: 2.6, text: T.thoughts.fo }); G.act({ x: st === 'n2' ? .45 : .5, z: st === 'n2' ? -2.0 : -9.4, r: 1.2, label: () => st === 'n2' && !F.rustOpen ? 'Ask Mr. Fold to open the door' : 'Talk to Mr. Fold', run: async () => { if (st !== 'n2' || F.rustOpen) return G.say(rot(F, 'foN', T.foChat)); if (!has(G, 'moon')) return G.say(T.needMoon);
      await scene(G, async cam => { mark(G, 0, .95, -2.5, -.5); mark(G, 1, .5, -3.2, -.2); mark(G, 2, .05, -3.5, .1); cam.cut([-1.3, 1.6, -4.6], [.7, 1.2, -.6], 54); await G.say(T.foldDoor.slice(0, 1)); fo.pos.set(.05, .0, -1.15); fo.root.rotation.y = 0; fo.setPose('underDoor', 5); cam.cut([-1.5, 1.35, -3.3], [.2, .75, -.5], 52); await G.say(T.foldDoor.slice(1, 3)); G.audio.click(); a.doors.find(d => d.to === 'forgotten').d.target = 1; await G.say(T.foldDoor.slice(3)); }); a.doors.find(d => d.to === 'forgotten').d.target = 0; fo.basePose = null; fo.setPose(null); fo.pos.set(1.2, 0, -1.9); G.flag('rustOpen'); G.brave(); goal(G); } }); }
}
async function foldOut(G) {
  const R = G.area.refs, c = R.cases[3], fo = place(G, 'fo', 1.15, -9.9, -H); fo.root.visible = false; await scene(G, async cam => { mark(G, 0, -.5, -9.5, H + .2); mark(G, 1, -.8, -10.3, H); mark(G, 2, -.4, -8.7, H); cam.cut([-1.5, 1.5, -8.0], [1.3, 1.0, -9.9], 50); await G.say(T.fold1.slice(0, 2)); G.audio.sproing(); c.g.visible = false; fo.root.visible = true; fo.setPose('packed', 30); fo.root.scale.setScalar(.2); G.tween(3.2, (k, lin) => { const j = Math.min(1, lin * 1.15 + (Math.floor(lin * 7) % 2) * .06); fo.root.scale.set(fo.c.s * (.45 + .55 * Math.min(1, lin * 2)), fo.c.s * (.2 + .8 * j), fo.c.s * (.45 + .55 * Math.min(1, lin * 2))); if (lin > .55 && fo.pose === POSES.packed) fo.setPose('cheer', 5); }); await G.say(T.fold1.slice(2, 3)); await G.wait(1500); fo.root.scale.setScalar(fo.c.s); cam.cut([-1.3, 1.5, -8.0], [1.1, 1.9, -9.9], 58); fo.setPose('bow'); await G.say(T.fold1.slice(3, 4)); fo.setPose(null); await G.say(T.fold1.slice(4)); 
    await G.say(T.fold2.slice(0, 1)); const py = place(G, 'py', .1, -14, 0); py.setPose('tray'); await G.walk(py, .1, -12.0, 2.4, [1, -9.9]); cam.cut([-1.0, 1.6, -8.4], [.6, 1.5, -11.6], 54); await G.say(T.fold2.slice(1, 3)); G.walk(py, 0, -14.2, 2.4).then(() => { py.root.visible = false; }); await G.wait(700); cam.cut([-1.2, 1.7, -8.2], [1.1, 1.9, -9.9], 54); await G.say(T.fold2.slice(3)); });
  G.flag('fold'); told(G, 'travel', 'rust'); secret(G, 'fo'); G.setArea('luggage', 'sleeping'); G.malina.pos.set(-.3, 0, -9); G.cam.snap(G.malina.pos); goal(G);
}

// =====================================================================================================
// THE LIBRARY CARRIAGE
// =====================================================================================================
function books(G) {
  const R = G.area.refs, S = G.S, F = S.flags, st = S.stage; R.scarfE.visible = R.scarfG.visible = true;
  if (st === 'e1') G.act({ x: R.scarfCut.x, z: R.scarfCut.z, r: 1.3, label: 'Look at the end of the scarf', when: () => F.scarf1 && !F.scarf2, run: async () => { const cam = G.cam; G.ui.cine(true); for (const k of G.party) k.basePose = POSES.crouch; G.face(G.malina, .1, -17.2); cam.cut([-1.1, .9, -15.6], [.15, .1, -17.0], 44); await G.say(T.scarf2); for (const k of G.party) k.basePose = null; cam.release(); G.ui.cine(false); G.flag('scarf2'); G.clue('scarfcut'); G.brave(); goal(G); } });
  if (st !== 'e1') { const um = place(G, 'um', R.umber[0], R.umber[1], .95); if (st !== 'd3') um.setPose('paint'); G.thinkers.push({ obj: um, y: 1.9, text: T.thoughts.um }); if (night(G)) G.area.lights.includes(G.umL) || G.area.lights.push(G.umL = { x: R.umber[0], y: 1.8, z: R.umber[1], color: 0xffa040, intensity: 5, dist: 6 });
    G.act({ x: .3, z: -13.6, r: 1.25, label: 'Talk to Miss Umber', run: async () => { if (st !== 'n1' || F.umber) return G.say(rot(F, 'umN', T.umChat)); await scene(G, async cam => { mark(G, 0, -.2, -13.4, -PI * .6 - PI / 2 + PI); mark(G, 1, -.7, -12.9, 2.4); mark(G, 2, .1, -12.6, 2.7); for (const k of G.party) G.face(k, um.pos.x, um.pos.z); G.face(um, -.2, -13.0); um.setPose(null); cam.cut([1.72, 1.45, -12.75], [.3, 1.05, -14.0], 50); await G.say(T.umber1); await spotDiff(G.ui); await G.say(T.umber2); }); um.setPose('paint'); um.root.rotation.y = .95; G.flag('umber'); told(G, 'paint'); secret(G, 'um'); goal(G); } }); }
  if (st === 'n1' && !F.booksN) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const um = G.cast6.um, sh = new THREE.Mesh(new THREE.CapsuleGeometry(.24, 1.1, 4, 10), new THREE.MeshBasicMaterial({ color: 0x04040a, transparent: true, opacity: .9 })); sh.position.set(.1, .85, -13.5); G.area.group.add(sh); const d = G.area.doors.find(d => d.to === 'engine').d;
    await scene(G, async cam => { mark(G, 0, 0, -1.8, PI); mark(G, 1, -.6, -1.5, PI); mark(G, 2, .6, -1.4, PI); cam.cut([-.7, 1.6, -5.5], [.05, 1.1, -17], 40); for (const [i, n] of [62, 67, 70, 69, 67].entries()) setTimeout(() => G.audio.note && G.audio.ok && G.audio.note('triangle', n, G.audio.now, .4, .07, 900, { out: G.audio.sfx }), i * 330); d.target = 1; const go = G.tween(2.4, (k, lin) => { sh.position.z = -13.5 - lin * 4.6; sh.position.y = .85 + Math.abs(Math.sin(lin * 14)) * .03; }); await G.say(T.booksN.slice(0, 1)); await go; sh.visible = false; d.target = 0; await G.wait(500); G.audio.clunk(); await G.say(T.booksN.slice(1, 3)); G.audio.notice(); cam.cut([-1.0, 1.5, -11.2], [.8, 1.1, -14.4], 46); if (um) um.lookOverride = { x: -1, y: 1.4, z: -11 }; await G.say(T.booksN.slice(3)); if (um) um.lookOverride = undefined; }); sh.removeFromParent(); G.flag('booksN'); G.brave(); goal(G); }) });
  G.act({ x: R.hatch.x, z: R.hatch.z, r: 1.15, label: 'Climb the ladder to the ROOF hatch', run: async () => { if (st !== 'n2' || !F.family) return G.say(st === 'n2' ? [['M', 'The back of the train first. Then the roof.']] : T.hatchDay); if (!has(G, 'boots')) return G.say(T.needBoots); G.audio.creak(.6); G.malina.setPose('reachUp'); await G.wait(500); G.malina.setPose(null); await G.goto('top', 'books'); } });
}

// =====================================================================================================
// THE FORGOTTEN CARRIAGE
// =====================================================================================================
function forgotten(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, m = G.malina; const ball = moonBall(G); ball.visible = true; const lamp = G.moonL6 ||= { x: 0, y: 2.2, z: 0, color: 0x8ac0ff, intensity: 5, dist: 7.5, decay: .9, snap: true, bias: 40 }; if (!a.lights.includes(lamp)) a.lights.push(lamp); G.rig.setArea(a);
  G.tick(dt => {
    const p = G.presley.pos; lamp.x = p.x; lamp.z = p.z; lamp.intensity = G.cam.mode === 'cine' ? 2 : 5; if (!G.presley.pose) G.presley.basePose = POSES.holdMoon; for (const g of R.glow) g.m.material.opacity = .95 * smooth(5.2, 2.2, Math.hypot(g.x - m.pos.x, g.z - m.pos.z)) * (.85 + .15 * Math.sin(G.t * 3));
    // the sheets that look like people turn to face you, but only while you are looking the other way
    for (const g of R.ghosts) { const seen = G.onScreen(g.x, 1.1, g.z, 1.05); if (!seen && !G.lock) { let d = Math.atan2(m.pos.x - g.x, m.pos.z - g.z) - g.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.g.rotation.y += d * Math.min(1, dt * 3); } }
  });
  if (!F.forgotIn) G.trigs.push({ when: () => true, run: () => G.run(async () => { await scene(G, async cam => { mark(G, 0, 0, -19.6, 0); mark(G, 1, -.7, -20.1, 0); mark(G, 2, .5, -19.4, .1); G.audio.eerie(); cam.cut([.4, 1.9, -20.3], [-.2, 1.0, -9], 58); cam.move([-.3, 1.7, -16.6], [.2, 1.0, -6], 8, 54); await G.say(T.forgottenIn.slice(0, 4)); cam.cut([1.2, 1.3, -17.6], [.3, .7, -19.5], 44); G.presley.setPose('hold'); await G.say(T.forgottenIn.slice(4, 5)); cam.cut([1.0, 1.6, -17.8], [-2.3, 1.6, -19.6], 50); R.glow[0].m.material.opacity = 1; await G.say(T.forgottenIn.slice(5)); }); G.malina.root.rotation.y = 0; G.cam.yaw = PI; G.cam.snap(m.pos); G.flag('forgotIn'); G.brave(); goal(G); }) });
  G.act({ x: R.stash.x, z: R.stash.z, r: 1.25, label: 'Look behind the coat-stand', run: async () => { if (F.stash) return G.say(T.stashLook.slice(1, 2)); await scene(G, async cam => { mark(G, 0, .7, -16.4, 1.2); mark(G, 1, .5, -15.6, 1.6); mark(G, 2, .9, -17.4, .8); cam.cut([-.7, 1.6, -15.4], [1.6, .7, -17.0], 46); await G.say(T.stashLook.slice(0, 2)); cam.cut([1.2, 1.7, -16.2], [1.6, .7, -17.05], 40); await G.say(T.stashLook.slice(2, 4)); G.audio.sting(); cam.cut([1.9, 1.5, -15.0], [.6, 1.0, -16.4], 48); await G.say(T.stashLook.slice(4)); }); G.flag('stash'); G.clue('stash'); G.brave(); goal(G); } });
  G.act({ x: R.family.x, z: R.family.z, r: 1.5, label: 'Look at the brass plate', run: async () => { if (!F.stash && !F.family) return G.say([['L', 'There’s something in that corner by the coat-stand. Let’s look there first.']]); await scene(G, async cam => { mark(G, 0, 0, -1.4, 0); mark(G, 1, -.75, -1.6, .2); mark(G, 2, .55, -1.2, -.1); cam.cut([1.6, 1.8, -5.4], [-.3, .9, -.6], 52); cam.move([.9, 1.6, -3.4], [0, 1.2, -.3], 5, 46); await G.say(T.family.slice(0, 2)); cam.cut([.2, 1.5, -1.7], [0, 1.6, 0], 40); G.audio.eerie(); await G.say(T.family.slice(2, 5)); cam.cut([.5, 1.4, -.35], [-.1, .95, -1.6], 54); await G.say(T.family.slice(5)); }); G.flag('family'); G.clue('mystery6'); G.brave(); goal(G); } });
}

// =====================================================================================================
// THE ROOF: listen for the whistle, and duck
// =====================================================================================================
function duck(G) { if (G.lock) return; G.duck = !G.duck; for (const p of G.party) p.basePose = G.duck ? POSES.crouch : null; if (G.ol?.root.visible) G.ol.basePose = G.duck ? POSES.crouch : null; G.speed = G.duck ? 1.5 : 3.4; hud(G); }
function top(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina; a.north = S.spawn === 'engine' || S.spawn === 'north'; G.speed = 3.4; let wait = F.roofIn ? 5 : 7; train.hold = true; clearLine(); train.force('points', 1e9); const ball = moonBall(G);
  a.ceil = () => (G.duck || train.dark > .02) && W.mouth !== null && W.mouth > m.pos.z - 9 ? 1.42 : 9;
  G.tick(dt => {
    const mouth = W.mouth, soon = mouth !== null && mouth - TUN < m.pos.z - .3, inside = soon && mouth > m.pos.z + .3, coming = soon && !inside; if (soon !== G.tunnelSoon) { G.tunnelSoon = soon; hud(G); if (coming && !G.lock) { ui.toast(T.duckNow, 4200, true); } if (!soon && G.duck && !G.lock) duck(G); }
    R.pocket.position.set(G.presley.pos.x, .55, G.presley.pos.z); R.pocket.material.opacity = .5 * train.dark; Object.assign(R.pocketL, { x: G.presley.pos.x, y: 1.0, z: G.presley.pos.z, intensity: 5 * train.dark }); ball.visible = train.dark > .2;
    if (G.lock) return; if (!soon && train.kind !== 'tunnel') { if ((wait -= dt) <= 0) { wait = 9; train.force('tunnel', 13); train.hold = true; } } else if (train.kind === 'tunnel' && mouth === null && train.e > 3) train.force('points', 1e9);
    if (inside && !G.duck && !G.noSee) { G.run(async () => { G.audio.thud(.8); G.audio.slam(); G.grade.uniforms.flash.value = .8; for (const p of G.party) p.setPose('shock', 20); await G.say(T.bonk); for (const p of G.party) p.setPose(null); await G.ui.fade(true, 300); clearLine(); train.force('points', 1e9); G.place(a.north ? a.spawns.north : a.spawns.books); G.cam.lead = 2; await G.ui.fade(false, 500); }); wait = 6; }
  });
  if (!F.roofIn) G.trigs.push({ when: () => true, run: () => G.run(async () => { await scene(G, async cam => { mark(G, 0, 0, -1.4, PI); mark(G, 1, -.6, -.9, PI); mark(G, 2, .5, -.8, PI); if (G.ol) { G.ol.root.visible = true; G.ol.pos.set(.2, 0, -2.4); G.ol.root.rotation.y = 0; } cam.cut([2.6, 1.6, 3.4], [-.4, .6, -14], 58); cam.move([1.6, 2.8, 2.6], [0, 0, -30], 7, 54); await G.say(T.roofIn.slice(0, 2)); cam.cut([-.7, .9, -4.2], [0, .95, -1.2], 50); await G.say(T.roofIn.slice(2)); }); if (G.ol) { G.ol.pos.set(.35, 0, -.4); G.ol.root.rotation.y = PI; } G.flag('roofIn'); G.cam.yaw = 0; G.cam.snap(m.pos); G.brave(); ui.toast(T.tipDuck, 11000, true); wait = 4; goal(G); }) });
  const jump = async north => { await G.say(north ? T.gapLook : T.gapBack); const from = north ? GAP6[0] + .5 : GAP6[1] - .5, to = north ? GAP6[1] - .7 : GAP6[0] + .7, cam = G.cam; ui.cine(true); const [, l, p] = G.party; l.stay = p.stay = true; const o = G.ol, who = [m, l, p, ...(o?.root.visible ? [o] : [])]; if (o) o.follow = false; who.forEach((k, i) => { k.pos.set([0, -.6, .55, 0][i], 0, from + (north ? 1 : -1) * [0, .5, .4, 1][i]); k.setPose('cheer', 12); G.face(k, k.pos.x, to); }); cam.cut([3.4, 1.4, (from + to) / 2 + 1.4], [0, .5, (from + to) / 2], 56); await G.tween(1.0, (k, lin) => who.forEach((q, i) => { const z0 = from + (north ? 1 : -1) * [0, .5, .4, 1][i]; q.pos.z = z0 + (to - from) * lin; q.pos.y = Math.sin(lin * PI) * .75; })); G.audio.thud(.7); G.audio.pop(); who.forEach(k => { k.pos.y = 0; k.setPose(null); }); l.stay = p.stay = false; if (o) o.follow = true; a.north = north; G.trail = [{ x: 0, z: to + (north ? 1 : -1) }, { x: 0, z: to }]; cam.release(); cam.snap(m.pos); ui.cine(false); if (north && !F.gap) { G.flag('gap'); G.brave(); } if (north) { S.spawn = 'north'; G.save(); } goal(G); };
  G.act({ x: 0, z: GAP6[0] + .5, r: 1.2, label: 'Jump across the gap', when: () => !a.north && !G.tunnelSoon, run: () => jump(true) }); G.act({ x: 0, z: GAP6[1] - .5, r: .8, label: 'Jump back', when: () => a.north && !G.tunnelSoon, run: () => jump(false) });
  G.act({ x: .7, z: -24, r: 1.2, label: 'Look at the crows', when: () => a.north && !G.tunnelSoon, run: async () => { await G.say(T.crowsLook); if (!F.crowsLook) { G.flag('crowsLook'); G.brave(); } } });
}

// =====================================================================================================
// THE ENGINE: nobody is driving
// =====================================================================================================
function engine(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags; R.woolG.visible = !F.lever2; R.lever.rotation.x = F.lever2 ? .55 : -.62; if (S.stage === 'd3') return;
  if (!F.engIn) G.trigs.push({ when: () => true, run: () => G.run(async () => { await scene(G, async cam => { mark(G, 0, 0, -1.7, PI); mark(G, 1, -.7, -1.3, PI); mark(G, 2, .55, -1.2, PI); cam.cut([1.5, 1.9, -.4], [-.4, 1.1, -4.4], 60); await G.say(T.engineIn.slice(0, 2)); cam.cut([-1.3, 1.4, -4.0], [.1, 1.0, -1.5], 56); await G.say(T.engineIn.slice(2, 4)); cam.cut([-.1, 1.5, -2.0], [1.15, 1.1, -4.1], 44); await G.say(T.engineIn.slice(4)); }); G.flag('engIn'); G.brave(); goal(G); }) });
  const done = async () => { if (F.lookLever && F.lookMap && F.lookStool && !F.engDone) { await G.say(T.engineOut); G.flag('engDone'); G.clue('lever'); G.brave(); light(G, a); goal(G); } else goal(G); };
  G.act({ x: R.leverAt.x, z: R.leverAt.z, r: 1.05, label: 'Pull the lever', run: async () => { await scene(G, async cam => { mark(G, 0, .75, -2.7, H + .8, 'pull'); mark(G, 1, .3, -2.1, H + .8, 'pull'); mark(G, 2, .0, -1.6, H + .8, 'pull'); cam.cut([-1.1, 1.5, -1.2], [1.0, .9, -3.3], 50); G.audio.creak(.7); await G.say(T.leverPull); }); G.flag('lookLever'); await done(); } });
  G.act({ x: R.mapAt.x, z: R.mapAt.z, r: .95, label: 'Read the map of the line', run: async () => { await G.say(T.mapLook); G.flag('lookMap'); await done(); } }); G.act({ x: R.stool.x, z: R.stool.z, r: .95, label: 'Look at the little stool', run: async () => { await G.say(T.stoolLook); G.flag('lookStool'); await done(); } });
}

// =====================================================================================================
// NEARLY MORNING: the board, the question, and cocoa
// =====================================================================================================
async function theBoard(G) {
  const S = G.S; faces(G, ['pu', 'ck', 've', 'fo', 'um', 'dr', 'py', 'ol', 'cl', 'wh']); if (S.pairs.length < 6) { await board(G.ui, S, { onPair: () => G.save() }); if (S.pairs.length < 6) return goal(G); }
  await G.say(T.accuse); let i; do { i = await accuse(G.ui, T.accuseAsk, ['pu', 'ck', 've', 'fo', 'um', 'dr', 'py', 'ol', 'cl']); if (i === 'py') { G.audio.right(); break; } G.audio.wrong(); await G.say(T.accuseWrong[i]); } while (i !== 'py');
  G.brave(5); await finale(G);
}
async function finale(G) {
  const ui = G.ui, cam = G.cam, V = G.villain, [m, l, p] = G.party, a = G.area, R = a.refs, cl = G.cast6.cl; l.stay = p.stay = true; ui.cine(true); G.audio.setMood('rattlernight');
  const o = place(G, 'ol', -1.2, -3.6, PI); o.follow = false; G.ol = null; mark(G, 0, .7, -4.0, .6); mark(G, 1, -.1, -3.6, .6); mark(G, 2, -.6, -4.3, .4); await bringClaire(G); cam.cut([1.1, 1.6, -2.4], [-.4, 1.2, -4.6], 52); await G.say(T.reveal1.slice(0, 7)); G.audio.setMood('silence'); await G.wait(700); G.audio.knock(false); await G.wait(240); G.audio.knock(false); await G.wait(240); G.audio.knock(false); for (const k of [m, l, p, o]) G.face(k, 2.4, -1.5); await G.say(T.reveal1.slice(7));
  // the door
  const d = a.doors[0].d; d.target = 1; G.audio.door(); const py = place(G, 'py', 2.05, -1.55, -H); py.setPose('tray'); cam.cut([-1.6, 1.55, -3.3], [2.1, 1.35, -1.6], 48); await G.say(T.offer.slice(0, 2)); d.target = 0; py.setPose(null); py.pos.set(1.55, 0, -1.8); G.audio.slam(); cam.cut([-.5, 1.25, -2.7], [1.55, 1.5, -1.8], 46); const s0 = py.c.s; await G.tween(1.6, k => py.root.scale.set(s0, s0 * (1 + k * .17), s0)); G.audio.creak(.8); await G.say(T.offer.slice(2, 4)); await G.say(T.offer.slice(4));
  G.grade.uniforms.flash.value = .8; cam.shake = .3; G.audio.sting(); py.root.visible = false; py.root.scale.setScalar(s0); V.root.visible = true; V.setDisguise(false); V.setFace('rage'); V.pos.set(1.5, 0, -1.8); V.root.rotation.y = -H; V.setPose('rage'); const sl = new THREE.Group(); for (const x of [0, .24]) { const q = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5a4a3c, roughness: 1 })); q.scale.set(1, .6, 2.6); q.position.set(x, .05, x * .6); q.rotation.y = x * 2; sl.add(q); } sl.position.set(.9, 0, -1.2); a.group.add(sl); G.audio.setMood('chase'); await G.say(T.offer2.slice(0, 3)); V.setPose(null); V.setFace('sly');
  // behind him, through the glass: one hop, two hops, and a hand on a switch
  cam.cut([-.75, 1.85, -3.0], [.0, 1.45, -5.9], 44); cl.setPose(null); await G.wait(500); await G.walk(cl, .28, -5.85, 1.1, [1.42, -5.7]); await G.say(T.offer2.slice(3, 4)); cl.setPose('point'); G.audio.click(); G.audio.crackle(); R.micLamp.material.color.setRGB(3, .4, .2); cam.cut([-1.3, 1.45, -2.2], [1.5, 1.6, -1.8], 48); V.setPose('offer'); await G.say(T.offer2.slice(4, 6)); V.setPose('rage'); await G.say(T.offer2.slice(6, 8)); V.setPose(null); await G.say(T.offer2.slice(8, 10)); G.audio.eerie(); V.setFace('shock'); G.face(cl, .6, -3); cl.setPose('wave'); cam.cut([-.75, 1.85, -3.0], [.0, 1.45, -5.9], 42); await G.say(T.offer2.slice(10, 11)); G.face(p, 1.5, -1.8); p.setPose('wave'); cam.cut([-.62, 1.15, -2.7], [-.6, .72, -4.3], 34); await G.say(T.offer2.slice(11)); p.setPose(null); sl.removeFromParent();
  await ui.fade(true, 260); await chase(G); await unhook(G); await everybodyPull(G); await arrive(G);
  l.stay = p.stay = false; await ui.fade(true, 900); ui.fade(false, 600); await showComplete(G);
}
const shift = (G, id, spawn) => { G.setArea(id, spawn); G.party[1].stay = G.party[2].stay = true; if (G.ol) { G.ol.follow = false; G.ol.root.visible = false; } G.pickups.forEach(p => { p.holder.visible = false; }); for (const n of G.npcs) if (n !== G.ol) n.root.visible = false; };
const line = (G, list) => list.map(([k, x, z, ry, pose]) => { const q = place(G, k, x, z, ry); if (pose) q.setPose(pose); return q; });
async function chase(G) {
  const { ui, cam } = G, V = G.villain, S = G.S; const keep = [S.area, S.spawn]; shift(G, 'sleeping', 'home'); [S.area, S.spawn] = keep; G.save(); mark(G, 0, -.9, -4.4, 0); mark(G, 1, -1.2, -4.9, 0); mark(G, 2, -.8, -5.1, 0);
  const [pu, ve, ck, um, fo, dr] = line(G, [['pu', .3, -8.4, 0], ['ve', -.5, -9.6, 0], ['ck', .75, -10.4, 0], ['um', -.1, -7.4, 0], ['fo', .3, -12.2, 0], ['dr', -.6, -11.6, 0]]); dr.eyeOpen = true; dr.basePose = null; for (const d of G.area.auto) if (d.g.position.z < -8) d.self = 9; V.root.visible = true; V.setDisguise(false); V.setFace('shock'); V.pos.set(0, 0, -3.4); V.root.rotation.y = PI; G.audio.setMood('chase');
  cam.cut([1.2, 1.7, -2.2], [-.1, 1.3, -10], 56); ui.fade(false, 300); await G.say(T.chase.slice(0, 1)); cam.cut([-.9, 1.4, -5.6], [.25, 1.2, -8.6], 50); await G.say(T.chase.slice(1, 2)); cam.cut([.9, 1.5, -6.8], [-.5, 1.7, -9.8], 48); await G.say(T.chase.slice(2, 3)); cam.cut([.8, 1.6, -6.4], [0, 1.8, -3.0], 48); await G.say(T.chase.slice(3, 4)); cam.cut([.7, 1.7, -8.4], [-.6, 1.7, -11.7], 46); await G.say(T.chase.slice(4, 5));
  cam.cut([.9, 1.5, -6.6], [-.1, 1.2, -1.0], 54); V.setPose('shock'); G.walk(V, 0, 1.2, 4.6); G.audio.slam(); for (const q of [pu, ve, ck, um, fo, dr]) G.walk(q, q.pos.x * .7, q.pos.z + 3.4, 2.4); await G.say(T.chase.slice(5)); V.root.visible = false; V.setPose(null); await ui.fade(true, 300);
}
async function unhook(G) {
  const { ui, cam } = G, V = G.villain, S = G.S, keep = [S.area, S.spawn]; shift(G, 'line', 'start'); [S.area, S.spawn] = keep; G.save(); hideParty(G); G.audio.setMood('rattleroof'); const R = G.area.refs, c = R.coaches[5]; c.userData.free = true; const z0 = c.position.z; let off = 0;
  V.root.visible = true; V.setDisguise(false); V.setFace('rage'); V.lookOverride = { x: 4, y: 2, z: 20 }; clearLine(); train.hold = true; train.force('quiet', 99); const ridesV = G.tick(() => { V.pos.set(0, 3.06, c.position.z - 4.9); V.root.rotation.y = 2.4; }); V.setPose('rage'); G.area.lights.push(G.unL ||= { x: 4, y: 3, z: z0 - 9, color: 0xffb070, intensity: 16, dist: 14 }); G.rig.setArea(G.area);
  cam.cut([5.2, 3.2, z0 - 12.5], [.2, 3.7, z0 - 5], 48); await ui.fade(false, 400); await G.say(T.unhook.slice(0, 1)); G.audio.clunk(); cam.shake = .2; cam.cut([-5.8, 4.6, z0 - 19], [0, 2.2, z0 + 2], 48); const roll = G.tween(5.2, (k, lin) => { off = 46 * lin * lin; c.position.z = z0 + off; c.userData.dist = train.dist - off; }); await G.say(T.unhook.slice(1, 2)); V.setPose('shock'); V.setFace('shock'); await roll; cam.cut([4.4, 3.4, z0 + 46 - 11], [.1, 3.9, z0 + 46 - 4.9], 46); await G.say(T.unhook.slice(2, 3));
  // the drift: the line stands still here, because we have been left behind with him
  train.cruise = 0; train.speed = 0; train.still = true; untick(G, ridesV); await ui.fade(true, 160); G.audio.slam(); const dz = z0 + 66, drift = new THREE.Group(); for (const [x, y, z, sx, sy, sz] of [[0, -.6, 0, 4.6, 2.9, 3.6], [-3, -1, .8, 3.4, 1.9, 3], [3, -1, -.4, 3.2, 1.8, 2.8], [.8, .4, -2.2, 2.2, 1.7, 1.6]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), G.drift6 ||= new THREE.MeshStandardMaterial({ color: 0xb0a8b6, roughness: 1 })); s.position.set(x, y, z); s.scale.set(sx, sy, sz); drift.add(s); } drift.position.set(0, 0, dz + 2.6); G.area.group.add(drift); c.position.z = dz - 4; c.rotation.x = .07; V.flat = true; V.pos.set(1.5, 3.5, dz + .6); V.root.rotation.set(PI - .25, .5, .15); V.setPose('grab'); G.unL.z = dz - 1; G.unL.x = 6; G.unL.y = 4;
  cam.cut([7.6, 2.4, dz - 5.5], [.6, 1.5, dz + .8], 44); const kick = G.tick(() => { V.J.legL.rotation.x = Math.sin(G.t * 9) * .4; V.J.legR.rotation.x = -Math.sin(G.t * 9) * .4; }); await ui.fade(false, 200); await G.say(T.unhook.slice(3)); await G.say(T.unhook2.slice(0, 1));
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(.95, .85, .06, 24), M6.silver); tray.scale.set(.75, 1, 1.25); G.area.group.add(tray); const flock = Array.from({ length: 6 }, (_, i) => { const w = makeCrow(); w.scale.setScalar(1.6); w.userData.o = [Math.sin(i / 6 * PI * 2) * .85, .22, Math.cos(i / 6 * PI * 2) * 1.25]; G.area.group.add(w); return w; }); const at = v => { tray.position.copy(v); flock.forEach((w, i) => { w.position.copy(v).add(V3(...w.userData.o)); w.position.y += Math.sin(G.t * 9 + i) * .06; for (const g of w.userData.wings) g.rotation.z = g.userData.sg * Math.sin(G.t * 26 + i) * .9; }); };
  G.audio.caw(3); G.audio.flap(9); const f0 = V3(9, 8, dz - 12), f1 = V3(1.5, 2.0, dz + .2); await G.tween(1.8, k => at(f0.clone().lerp(f1, k))); const hov = G.tick(() => at(f1)); await G.say(T.unhook2.slice(1, 2)); untick(G, hov); untick(G, kick); V.setPose('limp'); V.setFace('rage'); const f2 = V3(-16, 9, dz + 14); G.audio.caw(4); const fly = G.tween(3.6, k => { const v = f1.clone().lerp(f2, k); v.y += k * k * 3; at(v); V.pos.set(v.x, v.y + .22, v.z + .9); V.root.rotation.set(-H, 0, 0); }); G.say(T.unhook2.slice(2)); await fly; while (ui.talking) await G.wait(120); await ui.fade(true, 300);
  V.root.visible = false; V.flat = false; V.pos.y = 0; V.root.rotation.set(0, 0, 0); V.setPose(null); V.lookOverride = undefined; drift.removeFromParent(); tray.removeFromParent(); for (const w of flock) w.removeFromParent(); c.userData.free = false; c.userData.dist = undefined; c.position.z = z0; c.rotation.x = 0; G.area.lights = G.area.lights.filter(x => x !== G.unL); train.still = false; train.cruise = train.speed = 15; showParty(G);
}
async function everybodyPull(G) {
  const { ui, cam } = G, S = G.S, keep = [S.area, S.spawn]; shift(G, 'sleeping', 'home'); [S.area, S.spawn] = keep; G.save(); G.audio.setMood('rattlepull'); const R = G.area.refs; R.scarf.visible = false; mark(G, 0, .35, -5.2, PI); mark(G, 1, -.35, -4.6, PI); mark(G, 2, .3, -3.9, PI);
  faces(G, ['wh']); const dt = place(G, 'dt', -1.0, -10, H), rest = line(G, [['pu', .55, -8.3, PI], ['ve', .5, -11.7, PI], ['ck', -.45, -12.8, PI], ['um', .4, -13.6, PI], ['fo', -.4, -14.6, PI], ['dr', .4, -15.8, PI], ['ol', .45, -6.4, PI]]), dr = rest[5]; dr.eyeOpen = true; dr.basePose = null; const d6 = G.area.doors.find(d => d.to === 'c6').d; d6.target = 1; for (const q of rest) G.face(q, 0, -5); for (const q of rest) G.face(q, -1, -10);
  cam.cut([-.65, 1.5, -7.5], [.05, 1.05, -4.4], 50); await ui.fade(false, 300); await G.say(T.pull1.slice(0, 1)); G.audio.crackle(); cam.cut([.75, 1.7, -9.0], [-1.05, .72, -10], 50); await G.say(T.pull1.slice(1, 4)); G.face(rest[0], -.4, -5); cam.cut([-.75, 1.35, -6.3], [.5, 1.0, -8.3], 44); await G.say(T.pull1.slice(4));
  // everyone takes hold: one long scarf at hand height, from the front of the train to the smallest Weissman
  const all = [...rest, dt, ...G.party]; dt.pos.set(-.3, 0, -10); all.forEach((q, i) => { q.lookOverride = { x: 0, y: 1.2, z: -30 }; q.root.rotation.y = PI; q.setPose('pull', 6); q.pos.x = (i % 2 ? 1 : -1) * .3; }); const rope = ribbon(Array.from({ length: 60 }, (_, i) => [Math.sin(i * .6) * .02, -30 + i * .46, .82]), .26, M6.scarf); G.area.group.add(rope); const z0 = all.map(q => q.pos.z); let kk = 0, jerk = 0;
  const tk = G.tick(dt2 => { jerk = Math.max(0, jerk - dt2 * 4); all.forEach((q, i) => { q.pos.z = z0[i] + kk * 1.1 + jerk * .12; q.J.torso.rotation.x -= jerk * .28; }); rope.position.z = kk * 1.1 + jerk * .12; rope.position.y = Math.sin(G.t * 30) * .008 * (1 + jerk * 3); }); cam.cut([1.25, 1.75, -1.4], [-.1, .95, -10], 58); train.force('bend', 60);
  await pull(ui, (k, hit) => { kk = k; if (hit) { jerk = 1; cam.shake = .05 + k * .07; } }); G.audio.right(); cam.move([.9, 1.5, -3.0], [0, 1.0, -9], 2, 50); await G.say(T.pull2.slice(0, 2)); untick(G, tk); rope.removeFromParent(); all.forEach(q => { q.lookOverride = undefined; q.setPose(null); }); await ui.fade(true, 260);
  // the lever goes over
  shift(G, 'engine', 'books'); [S.area, S.spawn] = keep; G.save(); const E = G.area.refs; E.woolG.visible = true; E.lever.rotation.x = -.62; mark(G, 0, -.2, -1.4, PI); mark(G, 1, -.8, -1.0, PI); mark(G, 2, .4, -.9, PI); const dv = place(G, 'dt', .55, -3.0, PI - .6); dv.setPose('pull'); cam.cut([-.7, 1.6, -1.7], [1.1, 1.05, -4.0], 46); await ui.fade(false, 260); for (let i = 0; i < 6; i++) { G.audio.twang(); E.woolG.rotation.z = rr(-.05, .05); await G.wait(210 - i * 22); } E.woolG.visible = false; G.audio.clunk(); await G.tween(1.0, k => { E.lever.rotation.x = -.62 + k * 1.17; }); G.flag('lever2'); G.audio.slam(); await G.say(T.pull2.slice(2)); dv.setPose(null); dv.pos.set(-.95, .3, -2.9); dv.root.rotation.y = PI; const up = G.tick(() => { dv.pos.y = .3; }); dv.setPose('grab'); cam.cut([1.1, 1.5, -.8], [-.8, 1.1, -3.6], 50); await G.say(T.arrive.slice(0, 1)); train.cruise = 3; G.audio.brakes(); cam.shake = .25; cam.move([.8, 1.7, -1.0], [0, 1.6, -4.8], 3, 48); await G.say(T.arrive.slice(1)); untick(G, up); await ui.fade(true, 500);
}
async function arrive(G) {
  const { ui, cam } = G, S = G.S; const keep = [S.area, S.spawn]; shift(G, 'halt', 'end'); [S.area, S.spawn] = keep; G.save(); const R = G.area.refs, tr = R.train; hideParty(G); light(G, G.area, 'dawn'); G.audio.setMood('rattledawn'); cam.cut([-2.2, 1.7, -36.5], [4.6, 1.2, -18], 50); cam.move([-1.4, 1.9, -38.6], [5.0, .7, -36.5], 7, 50); G.audio.brakes(); await ui.fade(false, 700); await G.tween(7, (k, lin) => { const e = 1 - (1 - lin) ** 2.6; tr.position.z = 34 - 63 * e; tr.userData.v = 15 * (1 - lin); R.roll(63 * e); }); tr.userData.v = 0; cam.shake = .12; G.audio.hiss(); G.audio.clunk(); await G.say(T.arrive2.slice(0, 2));
  await ui.fade(true, 350); showParty(G); mark(G, 0, .2, -13.2, .3); mark(G, 1, -.7, -13.6, .4); mark(G, 2, .7, -12.7, 0); const cl = place(G, 'cl', -.2, -11.8, PI), cast = line(G, [['pu', -1.7, -12.4, 1.6], ['ck', 1.7, -14.8, -.6], ['ol', -1.5, -14.3, .9], ['ve', -2.9, -15.0, .8], ['um', -2.5, -13.2, 1.2], ['fo', .8, -16.0, 0], ['dr', -1.6, -16.2, .4], ['dt', 1.5, -12.2, -1.2]]), ck = cast[1], ol = cast[2]; cast[6].eyeOpen = true; cast[6].basePose = null;
  const birds = Array.from({ length: 6 }, (_, i) => { const w = makeCrow(); w.scale.setScalar(i ? .95 : .85); ck.J.head.add(w); w.position.set((i % 3 - 1) * .13, ck.c.headY + .16 + (i > 2 ? .06 : 0), -.02 - (i > 2 ? .1 : 0)); w.rotation.y = rr(-.8, .8); return w; });
  cam.cut([-3.4, 2.0, -7.6], [.8, 1.1, -14.6], 52); await ui.fade(false, 500); await G.say(T.arrive2.slice(2)); G.presley.setPose('hugged'); cl.setPose('kneelHug'); cam.cut([1.9, 1.4, -10.2], [-.1, .95, -12.8], 44); await G.say(T.bye.slice(0, 1)); cl.setPose(null); G.presley.setPose(null); G.face(cl, .2, -14); cast[0].root.rotation.y = -.45; cast[0].setPose('offer'); cam.cut([-2.9, 1.45, -9.9], [-1.6, 1.05, -12.5], 44); await G.say(T.bye.slice(1, 2)); cast[0].setPose(null); G.audio.caw(1); cam.cut([.3, 1.7, -12.0], [1.7, 1.95, -14.8], 42); await G.say(T.bye.slice(2, 3)); G.face(ol, .1, -13.2); cam.cut([.6, 1.4, -12.0], [-1.4, 1.0, -14.2], 42); await G.say(T.bye.slice(3, 6)); for (const [k, x, z] of [[0, -.6, -36.4], [1, -1.4, -36.0], [2, .1, -35.9]]) mark(G, k, x, z, PI - .1); cam.cut([-1.3, 1.6, -33.0], [.8, 1.35, -46], 50); await G.say(T.bye.slice(6, 8)); cam.move([-2.2, 3.4, -30], [3.4, 1.9, -60], 8, 52); await G.say(T.bye.slice(8)); for (const w of birds) w.removeFromParent();
}

export async function showComplete(G) {
  const S = G.S, ui = G.ui; S.done = true; G.clue('mystery6'); G.save(); G.lock++; try { localStorage.setItem('tt-ch7', '1'); } catch { /* private browsing */ } hush(null); G.audio.bed('rumble', 0); G.audio.bed('wind', 0); train.still = true;
  document.body.classList.remove('talk', 'spotting'); ui.cine(false); ui.hud(false); G.audio.setMood('complete'); G.audio.womp();
  const r = await ui.complete(S, Math.max(1, Math.round(S.t / 60)), { c: T.complete, clue: 'mystery6', extra: `<div><b>${S.opened.length}/${OPENS}</b>things opened</div><div><b>${S.secrets.length}/6</b>secrets</div>`, next: true, nextLabel: 'On to Chapter Seven' });
  if (r === 'next') { G.lock--; train.still = false; return G.nextChapter(7); }                 // the finished save stays, so Chapter Seven stays unlocked
  try { localStorage.removeItem('tt-save-ch6'); } catch { /* nothing to clear */ }
  location.reload();
}
