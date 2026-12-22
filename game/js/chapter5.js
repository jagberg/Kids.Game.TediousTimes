// chapter5.js — the story of Chapter Five, "The Clockwork Works". Two days, two nights and a last morning in Little Mainspring.
// Days: Quinn goes door to door with the pictures; Malina makes trade toys from factory parts and swaps the listening toys back.
// Nights: sneak through the factory past the ticking marionettes (sneak.js: they only catch what they can see, and they run down).
// S.stage: 'd1' 'n1' 'd2' 'n2' 'd3'. Lorinda's Workshop is always safe. Quinn never goes into the factory.
import * as THREE from 'three';
import { T5 as T } from './story5.js';
import { GADGETS } from './story.js';
import { makePerson, makeCrow, makeMarionette, POSES } from './characters.js';
import { watcher, setVanish, sparkle, scare as scareS, calm as calmS } from './sneak.js';
import { M5, OUT5, makeTinBird, flapBird } from './areas5.js';
import { rr } from './gfx.js';

const PI = Math.PI, H = PI / 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const has = (G, g) => G.S.gadgets.includes(g);
const night = G => G.S.stage[0] === 'n';
const NEXT = { d1: 'n1', n1: 'd2', d2: 'n2', n2: 'd3' };
const OPENS = Object.keys(T.opens).length;
const LIST = ['1', '3', '4', '6', 'q'];                       // the houses with a listening toy (Quinn's list)
const TRADE = ['teddy', 'clicker', 'squishy', 'muffler'];
// where each part lies (matches the refs in areas5.js)
const PARTS = { fabric: ['dolls', 2.6, -4.6], fluff: ['dolls', -2.6, -6.4], buttons: ['parts', -3.6, -3.8], clip: ['parts', 3.6, -3.4], magnet: ['parts', .5, -10.2],
  coil: ['musicbox', 3.8, -10.8], velvet: ['musicbox', -3.6, -5.6], cap: ['boiler', 4.2, -4.6], rubber: ['boiler', 1.6, -10.4], felt: ['puppets', 3.2, -2.0], strings: ['puppets', -2.4, -10.6] };
const HOUSE = { 1: [-2, -7], 2: [2, -7], 3: [-2, -16], 4: [2, -16], 5: [-2, -25], 6: [2, -25] };
const LINKS = { market: ['mend', 'lane'], lane: ['market', 'quinn'], quinn: ['lane'], mend: ['market', 'floor'], floor: ['mend', 'dolls', 'puppets', 'musicbox', 'parts', 'boiler'],
  dolls: ['floor'], puppets: ['floor'], musicbox: ['floor'], parts: ['floor'], boiler: ['floor', 'roof'], roof: ['boiler'] };

// A new game of Chapter Five keeps the notebook's words and clues; the Vanishing Reflector comes along, sewn into a cape.
export const fresh = prev => ({ v: 1, area: 'market', spawn: 'start', flags: {}, words: [...(prev?.words || [])], clues: [...new Set([...(prev?.clues || []), 'town'])],
  junk: [], gadgets: ['cape'], heart: 2, t: 0, done: false, stage: 'd1', opened: [], knocked: [], list: [], traded: [] });

const LOOK = {
  lo: { s: .9, skin: 0xb5805f, coat: 0x4c5a38, coatD: 0x33402a, len: .8, hair: 0x5c4636, style: 'bun', glasses: 0x4a2a14, apron: 0x7c4c40, scarf: 0xa8502e, shoe: 'slipper', shoeC: 0x8a4a4a, legs: 0x4a3a3a, iris: 0x6a7a5a },
  qu: { kid: true, s: 1.24, skin: 0xb88a68, coat: 0x3a6aa8, coatD: 0x1e3a6a, hair: 0x2a1a10, style: 'plaits', legs: 0x3a3a4a, shoe: 'boot', shoeC: 0x3a2a1a, iris: 0x4a3a2a },
  qm: { skin: 0xb88a68, coat: 0x7a7a6a, coatD: 0x4a4a3a, len: .7, hair: 0x2a1e14, style: 'short', glasses: 0x2a2a2a, legs: 0x3a3a40, iris: 0x4a3a2a },
  pw: { s: 1.05, coat: 0xc85a8a, coatD: 0x7a3050, len: 1, hair: 0xd8b060, style: 'curly', hat: 0xd8a8c0, hatKind: 'brim', apron: 0xd8c8d0, legs: 0x6a3a4a, iris: 0x6a5a8a },
  bk: { s: 1.1, coat: 0xc8c4b8, coatD: 0x9a968a, len: .5, hair: 0x6a4a2a, style: 'short', hat: 0xc8c4b8, hatKind: 'brim', apron: 0xb8b4a8, legs: 0x4a4a50, beard: 0x6a4a2a },
  g1: { coat: 0x8a3a4a, coatD: 0x5a2030, len: .9, hair: 0x5a3a2a, style: 'short', shoe: 'slipper', shoeC: 0x6a4a3a },
  g2: { s: .85, coat: 0x6a5a8a, coatD: 0x3a3050, len: 1, hair: 0xb8b8b0, style: 'bun', glasses: 0x9898a0 },
  g3: { s: .88, coat: 0x5a7a6a, coatD: 0x30483a, len: 1, hair: 0xb8b8b0, style: 'curly', glasses: 0x8a3a3a },
  g4: { coat: 0xa87a4a, coatD: 0x6a4a2a, len: .8, hair: 0x8a4a2a, style: 'long' },
  g6: { kid: true, s: 1.32, coat: 0x4a6a3a, coatD: 0x2a3a20, hair: 0x2a2a2a, style: 'short', legs: 0x2a3a5a },
  tilda: { kid: true, s: .8, coat: 0xc890a8, coatD: 0x8a5068, hair: 0xc8a050, style: 'plaits' },
  ozzie: { kid: true, s: .78, coat: 0xc89030, coatD: 0x8a5a10, hair: 0x3a2a1a, style: 'curly', skin: 0xa87a58 },
  wren: { kid: true, s: .8, coat: 0x5a7ab8, coatD: 0x30487a, hair: 0x6a3a2a, style: 'long' },
  gus: { kid: true, s: .85, coat: 0xa83a3a, coatD: 0x6a2020, hair: 0xb86a2a, style: 'short' },
  pip: { kid: true, s: .62, skin: 0xb88a68, coat: 0x4a985a, coatD: 0x2a5a34, hair: 0x2a1a10, style: 'short' },
};
const voices = { lo: [1.1, .95], qu: [1.3, 1.08], qm: [1.0, .98], pw: [1.35, 1.1], bp: [.95, 1.05], bk: [.8, .95], g1: [.85, .95], g2: [1.25, .9], g3: [1.2, .92], g4: [1.1, 1.0], g6: [.9, 1.0],
  tilda: [1.5, 1.08], ozzie: [1.45, 1.1], wren: [1.5, 1.05], gus: [1.45, 1.08], pip: [1.6, 1.1] };
function place(G, key, x, z, ry) { const p = (G.cast5 ||= {})[key] ||= makePerson(LOOK[key]); G.faceOf(p, key); G.addNpc(p); p.root.visible = true; p.go = null; p.setPose(null); p.pos.set(x, 0, z); p.root.rotation.y = ry; return p; }
const untick = (G, f) => { const i = G.tickers.indexOf(f); if (i >= 0) G.tickers.splice(i, 1); };
const rot = (F, k, list) => list[(F[k] = (F[k] || 0) + 1) % list.length];
async function ask(G, prompt, opts, right, wrong, who) { for (;;) { const i = await G.ui.choice(prompt, opts, who); if (i === right) return G.audio.right(); G.audio.wrong(); await G.say(wrong); } }

// ---------- what to do next (the goal line, Louis's hint and Presley's Courageous Clue all share this) ----------
function need(G, list) { for (const g of list) if (!has(G, g)) { const p = GADGETS[g].parts.find(p => !G.S.junk.includes(p)); if (p) return 'get_' + p; } return null; }
function next(G) {
  const S = G.S, F = S.flags, ready = g => !has(G, g) && GADGETS[g].parts.every(p => S.junk.includes(p));
  if (({ d1: ['teddy'], d2: TRADE, n2: ['socks', 'net'] })[S.stage]?.some(ready)) return 'invent';   // only what is needed now: anything else can wait on the bench
  switch (S.stage) {
    case 'd1': if (!F.intro5) return 'intro'; if (!F.lo1) return 'lorinda'; if (!has(G, 'teddy')) return need(G, ['teddy']); if (!F.teddyShown) return 'showTeddy';
      if (!F.mum1) return 'quinnHouse'; return S.knocked.length < 6 ? 'knock' : 'bed';
    case 'n1': if (!F.belts) return 'floorN'; if (!F.backwards) return 'musicN'; if (!F.birdsSeen) return 'boilerN'; return 'home';
    case 'd2': { const n = need(G, TRADE); if (n) return n; if (S.traded.length < 5) return 'trade'; if (!F.toysIn) return 'toysIn'; if (!F.dusk) return 'dusk'; return F.shoes ? 'bed2' : 'shoes'; }
    case 'n2': { if (!F.keySeen) return 'puppetsN'; if (!F.roofKey) return 'pull'; if (!F.netted) { const n = need(G, ['socks', 'net']); if (n) return n; }
      if (!F.roofIn) return 'roofdoor'; if (!F.netted) return F.nestSeen ? 'netNest' : 'nest'; return F.nestLook ? 'home2' : 'nestLook'; }
    default: return F.mum3 ? 'finale' : 'mum3';
  }
}
export const hint = G => T.hints[next(G)];
function goal(G) { G.ui.setGoal(`${T.card[G.S.stage]}. ${T.goals[next(G)]}`); }

// Presley's Courageous Clue: a picture, the exact place, and (if it is in another room) the door to take first.
const L5 = { lorinda: ['mend', -1.8, -3.6, 'Lorinda, by her stove', '\u2615'], beds: ['mend', -1.3, -1.55, 'The camp beds by Lorinda\u2019s stove', '\uD83D\uDECF\uFE0F'],
  mum: ['quinn', 1.3, -4.0, 'Quinn\u2019s mum, at the blue door at the end of Bobbin Lane', '\uD83D\uDD0D'], mbox: ['market', 0, -13.4, 'The big music box in the middle of the Market Square', '\uD83C\uDFB6'] };
function where(G, k) {
  const S = G.S;
  if (k.startsWith('get_')) { const p = k.slice(4); if (p === 'wool') return L5.lorinda; const [ar, x, z] = PARTS[p]; return [ar, x, z, `${GADGETS[Object.keys(GADGETS).find(g => GADGETS[g].parts.includes(p))].name.replace(/ \(.*/, '')} part: ${T.places[ar]}`, '\uD83E\uDDE9']; }
  const house = no => no === 'q' ? ['quinn', -.4, -2.4, 'Pip, on the rug in Quinn\u2019s house', '\uD83D\uDE97'] : ['lane', ...HOUSE[no], `The door of No. ${no}, Bobbin Lane`, '\uD83D\uDEAA'];
  return ({
    intro: ['market', 0, -8, 'Look around the Market Square', '\uD83D\uDC40'], lorinda: L5.lorinda, showTeddy: L5.lorinda, toysIn: L5.lorinda,
    quinnHouse: L5.mum, mum3: L5.mum, bed: L5.beds, home: L5.beds, bed2: L5.beds, home2: L5.beds,
    knock: house(Object.keys(HOUSE).find(n => !S.knocked.includes(n)) || '1'), trade: house(LIST.find(n => !S.traded.includes(n)) || 'q'),
    floorN: ['floor', 0, -4, 'The Factory Floor, through Lorinda\u2019s back door', '\u2699\uFE0F'], musicN: ['musicbox', 0, -8, 'The Music-Box Hall', '\uD83C\uDFB5'],
    boilerN: ['boiler', 0, -3, 'The Boiler Room, at the far end of the Factory Floor', '\uD83D\uDD25'], puppetsN: ['puppets', 0, -4, 'The Marionette Workshop', '\uD83E\uDE86'],
    pull: ['puppets', -3.9, -7, 'The three strings by the left wall', '\uD83E\uDEA2'], roofdoor: ['boiler', 3, -11, 'The red ROOF door, at the back of the Boiler Room', '\uD83D\uDDDD\uFE0F'],
    nest: ['roof', -5, -26.2, 'The nest, at the far end of the catwalks', '\uD83E\uDEBA'], netNest: ['roof', -5, -26.2, 'The tin birds on the nest', '\uD83E\uDEBA'], nestLook: ['roof', -5, -26.2, 'Inside the nest', '\uD83E\uDEBA'],
    dusk: L5.mbox, finale: L5.mbox, shoes: ['market', -8.7, -16, 'Under the balloon cart, on the left of the square', '\uD83D\uDC5E'],
  })[k] || L5.lorinda;
}
function hop(from, to) {                      // first room on the way from one room to another
  const prev = { [from]: null }, q = [from];
  while (q.length) { const r = q.shift(); if (r === to) break; for (const n of LINKS[r] || []) if (!(n in prev)) { prev[n] = r; q.push(n); } }
  let r = to; while (prev[r] && prev[r] !== from) r = prev[r]; return r;
}
export function clue(G) {
  const k = next(G); if (k === 'invent') return { icon: '\uD83D\uDD27', text: T.goals.invent };
  const [ar, x, z, label, icon] = where(G, k), here = G.area.id;
  if (ar === here) return { icon, text: label, x, z };
  const h = hop(here, ar), d = G.area.doors.find(d => d.to === h);
  return { icon, text: T.clueDoor(label, T.places[h]), x: d?.x, z: d?.z };
}

export function onInvent(G) { goal(G); hud(G); }
export function onCollect(G) { goal(G); }
export function onLouis(G) { if (G.scared) { calm(G, 'story'); return true; } }
export function hud(G) {
  const b = G.ui.btn;
  b.squeak.hidden = true;
  b.vanish.hidden = !(night(G) && has(G, 'cape') && G.pat); b.vanish.innerHTML = `<span class="big">\u2728</span>${G.vanish ? 'Reappear' : 'Vanish'}`;
  b.heart.hidden = !G.scared; b.heart.classList.toggle('glow', !!G.scared);
}
const scare = (G, i) => scareS(G, T.scared[i] + ' ' + T.tipCalm);
const calm = (G, how) => calmS(G, how, how === 'hug' ? T.hugBravo : T.storied[Math.random() * T.storied.length | 0]);
function vanish(G) {
  if (G.lock || !has(G, 'cape') || !G.pat) return;
  if (G.vanish) { setVanish(G, false); return hud(G); }
  if (G.scared) return G.ui.toast(T.tipCalm, 6000, true);
  if (G.S.heart < 5) return G.ui.toast(T.vanishNoHeart, 7000, true);
  setVanish(G, true); G.audio.whoosh(); G.ui.toast(T.vanishOn, 5000); hud(G);
}

// ---------- day, dusk and night: night is dark blue and lamp-lit; the town's windows glow amber ----------
function light(G, a) {
  const S = G.S, n = night(G) || a.id === 'roof', dusk = S.stage === 'd2' && !!S.flags.toysIn, out = OUT5.includes(a.id), cosy = a.id === 'mend' || a.id === 'quinn';
  const base = a.base ||= { hemi: [...a.hemi], fog: [...a.fog] };
  if (a.id === 'roof') { a.hemi = base.hemi; a.fog = base.fog; M5.sky.color.set(0x0c1424); }
  else if (out) { a.hemi = n ? [0x6c88dc, 0x141c38, 1.1] : dusk ? [0xd8a080, 0x2a2448, 1.5] : base.hemi; a.fog = n ? [0x0a1226, .03] : dusk ? [0x3a3050, .02] : base.fog; M5.sky.color.set(n ? 0x0e1830 : dusk ? 0x6a5070 : 0x8a9cb0); }
  else if (cosy) { a.hemi = n ? [0x8a78a0, 0x281c24, 1.0] : base.hemi; }
  else { a.hemi = n ? [0x5a70b8, 0x141a2c, .9] : base.hemi; a.fog = n ? [0x0a1020, .03] : base.fog; }
  M5.win?.color.set(n || dusk ? 0xc88838 : 0x3a3a40);
  for (const l of a.lights) l.mult = a.id === 'roof' ? 1 : out ? (n || dusk ? 1 : .25) : cosy ? (n ? .7 : 1) : (n ? .45 : 1);
  if (a.id === 'floor') { a.running = night(G); a.refs.toys.visible = a.running; for (const c of a.cogs) c.on = a.running; }
  G.scene.fog.color.set(a.fog[0]); G.scene.fog.density = a.fog[1]; G.rig.setArea(a);
  G.lantern.intensity = n ? (out ? 6.5 : 4.5) : 3.2; G.lantern.distance = n ? 9 : 8;
  G.audio.setMood(cosy ? 'seacosy' : n ? 'toynight' : 'toys');
}
async function sleep(G) {
  const S = G.S; G.lock++;
  await G.ui.fade(true, 900);
  S.stage = NEXT[S.stage]; G.save();
  G.setArea('mend', 'bed'); G.lock--;
  await G.wait(400); G.ui.fade(false, 1200);
}

// ---------- Quinn: comes along around town once her mum has met you; never into the factory ----------
function quinnF(G) {
  const S = G.S, F = S.flags, id = G.area.id, m = G.malina.pos, q = G.qu ||= makePerson(LOOK.qu);
  G.faceOf(q, 'qu'); q.root.visible = false; q.follow = false;
  if (!F.mum1 || night(G) || !['market', 'lane', 'quinn', 'mend'].includes(id)) return q;
  if (!G.npcs.includes(q)) G.addNpc(q); q.root.visible = q.follow = true; q.go = null; q.setPose(null); q.pos.set(m.x + .8, 0, m.z + 1.4);
  G.thinkers.push({ obj: q, y: 2.0, text: T.thoughts.qu });
  G.act({ get x() { return q.pos.x; }, get z() { return q.pos.z; }, r: 1.15, last: true, label: 'Talk to Quinn', when: () => q.root.visible && q.follow, run: () => G.say(rot(F, 'quN', T.quinnChat)) });
  G.tick(dt => { if (q.root.visible && q.follow && !q.go) { const tr = G.trail, tg = tr[Math.max(0, tr.length - 13)] || m, k = Math.min(1, dt * 2.2), dx = tg.x + .6 - q.pos.x, dz = tg.z - q.pos.z; q.pos.x += dx * k; q.pos.z += dz * k; if (Math.hypot(dx, dz) > .15) G.turnTo(q.root, dx, dz, dt, 6); } });
  return q;
}

// ---------- the tin messenger birds ----------
function birds(G, n) {
  const list = G.birds5 ||= [];
  while (list.length < n) list.push(makeTinBird());
  for (const b of list) { b.visible = false; b.rotation.set(0, 0, 0); }
  const out = list.slice(0, n); for (const b of out) { G.area.group.add(b); b.visible = true; }
  return out;
}
// fly birds along their own paths (arrays of [from, to] points) with a little hop in the middle
function fly(G, bs, paths, sec, arc = 1.5) {
  return G.tween(sec, (k, lin) => bs.forEach((b, i) => {
    const [a, c] = paths[i], f = Math.min(1, Math.max(0, lin * 1.25 - i * .05)), e = f * f * (3 - 2 * f);
    b.position.lerpVectors(a, c, e); b.position.y += Math.sin(e * PI) * arc; flapBird(b, G.t, f < 1 ? 1 : 0);
    if (f < 1) b.rotation.y = Math.atan2(c.x - a.x, c.z - a.z);
  }));
}

// ---------- entering any room ----------
export function enter(G, id) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina, V = G.villain;
  G.speed = OUT5.includes(id) && id !== 'roof' ? 4.4 : 3.6; G.poi = null; G.chase = null; G.pat = null; G.scared = false; G.hid = false;
  setVanish(G, false); ui.timer(null); G.presley.setFace('happy'); m.setFace('calm'); ui.voices = voices;
  ui.on('vanish', () => vanish(G)); ui.on('heart', () => calm(G, 'hug')); ui.on('squeak', () => {});
  V.setDisguise(true, 'balloon'); V.setFace('sly');
  if (!ui.faces.bp) { V.root.visible = true; G.faceOf(V, 'bp'); V.root.visible = false; }
  G.thinkers = [{ obj: G.louis, y: 1.75, text: T.thoughts.L }, { obj: m, y: 1.9, text: T.thoughts.M }];
  quinnF(G); light(G, a);
  for (const d of a.doors) { d.d.set(0); d.d.target = 0; G.act({ x: d.x, z: d.z, r: 1.35, label: () => d.to === 'roof' && !F.roofKey ? 'Try the red ROOF door' : 'Go to ' + T.places[d.to], run: () => door(G, d) }); }
  for (const [ar, x, z, label, text] of T.looks) if (ar === id) G.act({ x, z, r: 1.4, label, when: () => !(ar === 'market' && (F.mum3 || (S.stage === 'd2' && F.toysIn && !F.dusk))), run: () => G.say(text) });
  for (const o of a.opens || []) { o.set(0); G.act({ x: o.x, z: o.z, r: 1.3, label: T.opens[o.key][0], run: () => openIt(G, o) }); }
  for (const [k, [ar]] of Object.entries(PARTS)) if (ar === id) G.addPickup(k, ...a.refs[k]);
  ({ market, lane, quinn: quinnHouse, mend, floor, dolls() {}, musicbox, puppets, parts() {}, boiler, roof })[id](G);
  if (!F['card' + S.stage] && F.intro5) { G.flag('card' + S.stage); ui.toast(T.card[S.stage] + '. ' + T.cardSub[S.stage], 4500); }
  hud(G); goal(G);
}
async function door(G, d) {
  const S = G.S, F = S.flags, from = G.area.id;
  if (from === 'mend' && d.to === 'market' && night(G)) { G.audio.rattle(); return G.say(T.frontLocked); }
  if (d.to === 'roof') {
    if (!F.roofKey) { G.audio.rattle(); return G.say(F.birdsSeen && S.stage === 'n1' ? T.roofLocked : T.roofLocked1); }
    if (!has(G, 'socks')) return G.say(T.needSocks);
    if (!F.roofOpen) { G.audio.clunk(); await G.say(T.roofOpen); G.flag('roofOpen'); }
  }
  if (d.to === 'floor' && G.qu?.follow && !F.quinnFac) { G.flag('quinnFac'); G.ui.toast(T.quinnFactory, 6000); }
  d.d.target = 1; G.audio.door(); await G.wait(500);
  await G.goto(d.to, from);
}
// Anything that looks as if it opens, opens, and has something inside.
async function openIt(G, o) {
  const S = G.S, k = o.key;
  G.audio.creak(.5); await G.tween(.6, t => o.set(t));
  await G.say(T.opens[k][1]);
  if (!S.opened.includes(k)) { S.opened.push(k); G.save(); if (S.opened.length % 5 === 0) G.brave(); }
  await G.tween(.4, t => o.set(1 - t)); goal(G);
}

// =====================================================================================================
// THE MARKET SQUARE: Madame Pennywhistle's free toys, the balloon man, the baker, and the big music box
// =====================================================================================================
function market(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, V = G.villain, m = G.malina;
  R.balloons.visible = true; for (const c of R.balloons.children) c.visible = true;
  if (!night(G)) {
    const pw = place(G, 'pw', -10.8, -9, H); G.thinkers.push({ obj: pw, y: 2.5, text: T.thoughts.pw });
    G.act({ x: -8.6, z: -9, r: 1.6, label: 'Talk to Madame Pennywhistle', when: () => !F.finale, run: async () => { await G.say(rot(F, 'pwN', T.pwChat)); if (F.lo1) await G.say(T.pwNo); } });
    balloonMan(G, -10.55, -16, H);
    const bk = place(G, 'bk', 11.1, -22, -H); G.thinkers.push({ obj: bk, y: 2.5, text: T.thoughts.bk });
    G.act({ x: 8.6, z: -22, r: 1.6, label: 'Talk to the baker', run: () => G.say(rot(F, 'bkN', T.bkChat)) });
  }
  if (!F.intro5) G.trigs.push({ when: () => true, run: () => G.run(intro) });
  // dusk on the second day: watch the balloon cart from beside the big music box
  if (S.stage === 'd2' && F.toysIn && !F.dusk) G.trigs.push({ when: () => dist(m.pos, R.mbox) < 3.4, run: () => G.run(() => duskScene(G)) });
  G.act({ x: -8.7, z: -16, r: 1.5, label: 'Look under the balloon cart', when: () => S.stage === 'd2' && F.dusk && !F.shoes, run: async () => {
    const cam = G.cam; ui.cine(true); for (const k of G.party) k.basePose = POSES.crouch; G.face(m, -10.5, -16);
    cam.cut([-8.0, .55, -14.4], [-10.5, .15, -16.1], 50); await G.say(T.shoesLook);
    for (const k of G.party) k.basePose = null; cam.release(); ui.cine(false); G.flag('shoes'); G.clue('shoes5'); G.brave(); goal(G);
  } });
  G.act({ x: R.mbox.x, z: R.mbox.z, r: 1.8, label: 'Play the recording on the music box', when: () => S.stage === 'd3' && !!F.mum3, run: () => finale(G) });

  async function intro() {
    const cam = G.cam, [, l, p] = G.party, pw = G.cast5.pw, q = G.qu;
    ui.cine(true); m.pos.set(0, 0, -3); l.pos.set(-.8, 0, -2.6); p.pos.set(.8, 0, -2.5); l.stay = p.stay = true; for (const k of G.party) k.root.rotation.y = PI;
    cam.cut([3.2, 2.0, -1.0], [2, 9, -36], 58); cam.move([1.4, 2.4, -2.2], [6, 14, -38], 7, 60); await G.say(T.intro.slice(0, 3));
    cam.cut([-4.2, 2.0, -6.2], [-10.6, 1.6, -9.2], 46); await G.say(T.intro.slice(3, 5));
    cam.cut([-5.2, 2.0, -13.0], [-10.4, 2.2, -16.2], 48); G.audio.tick(.4); await G.say(T.intro.slice(5, 7));
    q.root.visible = true; G.addNpc(q); q.pos.set(1.4, 0, -.6); q.root.rotation.y = PI; for (const k of G.party) G.face(k, 1.4, -.6);
    cam.cut([-1.2, 1.7, -4.4], [1.2, 1.5, -.8], 46); await G.say(T.intro.slice(7));
    G.walk(q, 13, -15, 3); setTimeout(() => { if (!F.mum1) q.root.visible = false; }, G.fast ? 60 : 4200);
    l.stay = p.stay = false; for (const k of G.party) k.root.rotation.y = 0; pw && (pw.root.rotation.y = H); cam.release(); ui.cine(false);
    G.flag('intro5'); G.flag('cardd1'); G.clue('town'); ui.toast(T.tipTown, 9000, true); goal(G);
  }
}
// the balloon man by his cart. You can talk to him; Presley's mind-reading notices his feet.
function balloonMan(G, x, z, ry) {
  const V = G.villain, F = G.S.flags; V.root.visible = true; V.pos.set(x, 0, z); V.root.rotation.y = ry; V.setPose(null); V.lookOverride = null;
  G.thinkers.push({ obj: V, y: 2.7, text: T.thoughts.bp, seen: () => { if (!F.bonusBp) { G.flag('bonusBp'); G.afterMind.push(() => G.say(T.bonusBp)); } } });
  G.act({ x: -9.6, z: -17.8, r: 1.3, label: 'Talk to the balloon man', when: () => V.root.visible && !F.finale, run: () => G.say(rot(F, 'bpN', T.bpChat)) });
}
async function duskScene(G) {
  const a = G.area, R = a.refs, ui = G.ui, cam = G.cam, V = G.villain, [m, l, p] = G.party, q = G.qu;
  ui.cine(true); m.pos.set(0, 0, -12.3); l.pos.set(-.9, 0, -11.9); p.pos.set(.9, 0, -11.8); l.stay = p.stay = true; if (q.follow) { q.follow = false; q.pos.set(1.8, 0, -12.2); }
  for (const k of [...G.party, q]) G.face(k, -10, -16);
  cam.cut([3.0, 2.3, -9.8], [-9, 1.5, -16], 52); await G.say(T.duskScene.slice(0, 2));
  await G.walk(V, -1.6, -13.4, 2.6, [0, -12.3]); cam.cut([1.6, 1.8, -10.2], [-1.4, 1.8, -13.4], 44); await G.say(T.duskScene.slice(2, 8));
  G.walk(V, -10.55, -16, 2.6, [0, -16]); cam.cut([2.6, 2.4, -10.4], [-9.4, 1.6, -16], 46); await G.wait(900); await G.say(T.duskScene.slice(8, 9));
  const bs = birds(G, 6), P = R.perch, from = V3(8, 24, -36), seats = bs.map((_, i) => V3(P.x, P.y + .08, P.z - .62 + i * .25));
  bs.forEach(b => b.position.copy(from)); G.audio.flap(6);
  let tk = 0; const ticker = G.tick(dt => { if ((tk -= dt) < 0) { tk = .5; G.audio.tick(.5); } for (const b of bs) if (b.visible) flapBird(b, G.t, .15); });
  await fly(G, bs, seats.map(s => [from, s]), 3.2, 3); for (const b of bs) b.rotation.y = H;
  await G.say(T.duskScene.slice(9, 10)); V.setPose('rage'); G.audio.squeak(1); await G.say(T.duskScene.slice(10, 11)); V.setPose(null); G.audio.flap(8);
  await fly(G, bs, seats.map(s => [s.clone(), V3(8, 26, -37)]), 2.6, 2); for (const b of bs) b.visible = false; untick(G, ticker);
  await G.say(T.duskScene.slice(11));
  l.stay = p.stay = false; if (G.S.flags.mum1) q.follow = true; cam.release(); ui.cine(false);
  G.flag('dusk'); G.clue('cart'); G.clue('whistle'); G.brave(); goal(G);
}

// =====================================================================================================
// BOBBIN LANE: knock on every door with Quinn (day one); swap the listening toys (day two)
// =====================================================================================================
function lane(G) {
  const R = G.area.refs, S = G.S, F = S.flags;
  for (const no of Object.keys(HOUSE)) {
    const h = R.houses[no];
    G.act({ x: h.x, z: h.z, r: 1.5, label: () => S.stage === 'd2' && LIST.includes(no) && !S.traded.includes(no) ? `Swap the toy at No. ${no}` : `Knock at No. ${no}`, run: () => knock(G, no, h) });
  }
}
async function doorOpen(G, h, k) { await G.tween(.7, t => { h.door.rotation.y = h.base - h.side * 1.3 * (k ? t : 1 - t); }); }
async function knock(G, no, h) {
  const S = G.S, F = S.flags, side = h.side;
  if (night(G)) return G.say(T.knockNight);
  if (S.stage === 'd1' && !F.mum1) return G.say(T.needQuinn);
  const fresh1 = S.stage === 'd1' && !S.knocked.includes(no), trade = S.stage === 'd2' && LIST.includes(no) && !S.traded.includes(no);
  if (!fresh1 && !trade) return G.say(S.stage === 'd2' ? T.notList : T.knockAgain);
  for (let i = 0; i < 3; i++) { G.audio.clunk(); await G.wait(220); }
  if (no === '5') { await G.say(T.knocks[5]); S.knocked.push(no); G.save(); return afterKnock(G); }
  G.audio.creak(.5); const who = trade ? T.trades[no].kid : 'g' + no;
  const p = place(G, who, side * 2.5, h.z - side * .1, side < 0 ? H : -H); G.face(G.malina, p.pos.x, p.pos.z);
  await doorOpen(G, h, 1);
  if (trade) await swap(G, no); else { await G.say(T.knocks[no]); S.knocked.push(no); if (LIST.includes(no)) S.list.push(no); G.save(); }
  p.root.visible = false; await doorOpen(G, h, 0); G.audio.clunk();
  if (!trade) await afterKnock(G);
  goal(G);
}
async function afterKnock(G) {
  const S = G.S; G.brave();
  if (S.knocked.length === 6 && !S.list.includes('q')) { S.list.push('q'); G.save(); await G.say(T.listDone); G.clue('list5'); G.ui.toast(T.tipBed, 9000, true); }
  goal(G);
}
// a swap: the child says what they would like, Malina clips the muffler on the ear, and the toy goes into the bag
async function swap(G, no) {
  const S = G.S, tr = T.trades[no];
  await G.say(tr.open);
  if (!has(G, 'muffler')) return G.say(T.noMuffler);
  if (!['teddy', 'clicker', 'squishy'].every(g => has(G, g))) return G.say(T.needToys);
  await ask(G, T.tradeAsk(tr.kid), T.tradeOpts, tr.want, T.tradeWrong, 'Malina wonders\u2026');
  G.malina.setPose('offer'); await G.say(T.muffle(tr.toy)); G.malina.setPose(null); await G.say(T.swapped(tr.toy));
  S.traded.push(no); G.save(); G.brave();
  if (S.traded.length === 5) await G.say(T.allSwapped);
  goal(G);
}

// =====================================================================================================
// QUINN'S HOUSE: the detective board, Pip and his car, and Quinn's mum
// =====================================================================================================
function quinnHouse(G) {
  const R = G.area.refs, S = G.S, F = S.flags, [mx, mz] = R.mum, [px, pz] = R.pip;
  const qm = place(G, 'qm', mx, mz, -H - .3), pip = place(G, 'pip', px, pz, .4);
  G.thinkers.push({ obj: qm, y: 2.1, text: T.thoughts.qm }, { obj: pip, y: 1.2, text: T.thoughts.pip });
  if (!F.mum1) { const q = G.qu; G.addNpc(q); q.root.visible = true; q.follow = false; q.go = null; q.pos.set(1.0, 0, -2.4); q.root.rotation.y = PI;
    G.act({ x: 1.0, z: -1.6, r: 1.3, label: 'Talk to Quinn', when: () => !F.teddyShown, run: () => G.say(T.quinnEarly) }); }
  const mum1 = async () => {
    await G.say(T.mum1); await ask(G, T.mumAsk, ['NOISY', 'COVERT', 'DORMANT'], 1, T.mumWrong, 'Quinn\u2019s mum asks\u2026'); await G.say(T.mumRight);
    G.flag('mum1'); G.brave(); G.ui.toast(T.tipQuinn, 9000, true); quinnF(G); goal(G);
  };
  if (S.stage === 'd1' && F.teddyShown && !F.mum1) G.trigs.push({ when: () => true, run: () => G.run(mum1) });
  G.act({ x: mx - .8, z: mz + .3, r: 1.5, label: 'Talk to Quinn\u2019s mum', run: async () => {
    if (S.stage === 'd1' && F.teddyShown && !F.mum1) return mum1();
    if (S.stage === 'd3' && !F.mum3) { await G.say(T.mum3); G.flag('mum3'); G.brave(); return goal(G); }
    await G.say(rot(F, 'qmN', T.qmChat));
  } });
  G.act({ x: px, z: pz + .6, r: .9, label: () => S.stage === 'd2' && !S.traded.includes('q') ? 'Swap Pip\u2019s car' : 'Talk to Pip', run: async () => {
    if (S.stage === 'd2' && !S.traded.includes('q')) return swap(G, 'q');
    await G.say(rot(F, 'pipN', T.pipChat));
  } });
}

// =====================================================================================================
// LORINDA'S WORKSHOP: the safe, warm place, and Lorinda, who believes every word
// =====================================================================================================
function mend(G) {
  const R = G.area.refs, S = G.S, F = S.flags, n = night(G), [lx, lz] = R.lorinda;
  const lo = n ? place(G, 'lo', -2.35, -3.6, H) : place(G, 'lo', lx, lz, 0);
  if (n) lo.setPose('limp');
  G.thinkers.push({ obj: lo, y: 2.0, text: n ? 'Zzz. Kettle. Zzz.' : T.thoughts.lo });
  const lorinda1 = async () => {
    await G.say(T.lorinda1); await ask(G, T.lorindaAsk, ['DOZING', 'EAVESDROPPING', 'KNITTING'], 1, T.lorindaWrong, 'Lorinda asks\u2026'); await G.say(T.lorindaRight);
    G.flag('lo1'); G.clue('ear'); G.brave(); G.ui.toast(T.tipDay, 8000, true); goal(G);
  };
  if (S.stage === 'd1' && F.intro5 && !F.lo1) G.trigs.push({ when: () => true, run: () => G.run(lorinda1) });
  G.act({ x: n ? -1.6 : lx, z: n ? -3.6 : lz + .8, r: 1.6, label: n ? 'Whisper to Lorinda' : 'Talk to Lorinda', run: async () => {
    if (!n) G.face(lo, G.malina.pos.x, G.malina.pos.z);
    if (n) { await G.say(T.lorindaNight); if (!S.junk.includes('wool') && F.toysIn) await G.collect('wool'); return goal(G); }
    if (S.stage === 'd1' && !F.lo1) return lorinda1();
    if (S.stage === 'd1' && has(G, 'teddy') && !F.teddyShown) { await G.say(T.teddyDone); G.flag('teddyShown'); G.brave(); }
    else if (S.stage === 'd2' && S.traded.length === 5 && !F.toysIn) { await G.say(T.toysIn); G.flag('toysIn'); G.brave(); await G.collect('wool'); light(G, G.area); }
    else if (next(G) === 'bed' || next(G) === 'bed2') await G.say(S.stage === 'd2' ? T.bedTime2 : T.lorindaBed);
    else await G.say(rot(F, 'loN', T.lorindaChat));
    lo.root.rotation.y = 0; goal(G);
  } });
  G.act({ x: R.beds.x, z: R.beds.z, r: 1.6, label: 'Go to bed', run: async () => {
    const k = next(G) === 'invent' ? '' : next(G);
    if (['bed', 'home', 'bed2', 'home2'].includes(k)) { if (k === 'bed') await G.say(T.lorindaBed); return sleep(G); }
    return G.say(n ? T.bedNight : T.bedNotYet);
  } });
  const scene = { n1: T.wake1, d2: T.morning2, n2: T.wake2, d3: T.morning3 }[S.stage];
  if (scene && !F['wake' + S.stage]) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    if (n) for (let i = 0; i < 4; i++) setTimeout(() => G.audio.tick(.5), i * 550);
    await G.say(scene); G.flag('wake' + S.stage);
    if (S.stage === 'd2') { G.clue('orderbook'); G.ui.toast(T.tipTrade, 9000, true); }
    goal(G);
  }) });
  if (n) { let t = 0; G.tick(dt => { if ((t -= dt) < 0) { t = .55; G.audio.tick(.15); } }); }          // through the window: tick, tick, tick
}

// =====================================================================================================
// THE GREAT FACTORY FLOOR, and the ticking marionettes that keep it at night
// =====================================================================================================
function floor(G) {
  const S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  if (!night(G)) return;
  patrol(G, [[[0, -5], [0, -30]], [[6.6, -6], [6.6, -31.5], [-6.6, -31.5], [-6.6, -6]]], 'mend', 'floor', T.caught);
  if (S.stage === 'n1' && !F.belts) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam, [A, B] = G.pat; ui.cine(true); for (const P of G.pat) { P.down = 4; P.wound = 0; }
    cam.cut([1.2, 2.6, -2.0], [-4, .9, -12], 52); cam.move([3.0, 3.0, -3.0], [4, 1.0, -16], 5, 56); await G.say(T.floorN.slice(0, 3));
    cam.cut([0, 3.2, -4], [A.mar.pos.x, 2, A.mar.pos.z], 44); await G.say(T.floorN.slice(3));
    cam.release(); ui.cine(false); for (const P of G.pat) { P.down = 0; P.wound = rr(9, 12); P.mar.setPose(null); } A.down = 5;
    G.flag('belts'); G.clue('belts'); G.brave(); ui.toast(T.tipPat, 11000, true);
    setTimeout(() => ui.toast(T.tipVanish, 9000, true), 14000); goal(G); void B; void m;
  }) });
}
// patrollers walk their routes (lists of points, round and round), tick, run down now and then, and only see what is in front of them
function patrol(G, routes, homeArea, homeSpawn, caughtLines) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  const pats = routes.map((route, i) => {
    const mar = (G.mars ||= [])[i] ||= (() => { const x = makeMarionette(i ? 0x2a4a7a : 0xa02a26); x.root.scale.setScalar(1.6); return x; })();
    G.addNpc(mar); mar.root.visible = true; mar.setPose(null); mar.pos.y = 0;
    let far = 0; route.forEach((pt, j) => { if (Math.hypot(pt[0] - m.pos.x, pt[1] - m.pos.z) > Math.hypot(route[far][0] - m.pos.x, route[far][1] - m.pos.z)) far = j; });
    mar.pos.set(route[far][0], 0, route[far][1]); const nx = route[(far + 1) % route.length]; mar.root.rotation.y = Math.atan2(nx[0] - route[far][0], nx[1] - route[far][1]);
    const P = { mar, route, i: (far + 1) % route.length, pause: 0, wound: rr(13, 17) + i * 5, down: 0 };
    P.eyes = watcher(G, mar, { y: 1.55, range: 6.5, onNotice: () => { if (!F.tipEyes5) { G.flag('tipEyes5'); ui.toast(T.tipPat, 9000, true); } } });
    G.thinkers.push({ obj: mar, y: 2.4, text: T.thoughts.pat, range: 30 });
    return P;
  });
  G.pat = pats; let grace = 3, tick = 0, scareT = rr(14, 20);
  G.tick(dt => {
    sparkle(G);
    if (G.lock || ui.talking || ui.panelOpen || G.pat !== pats) return;
    grace -= dt;
    const h = a.hides.find(h => dist(h, m.pos) < .85);
    if (!!h !== G.hid) { G.hid = !!h; for (const p of G.party) p.basePose = h ? POSES.crouch : null; if (h) ui.toast('Shh. Hidden.', 2000); }
    let near = 1e9, ticking = false;
    for (const P of pats) {
      const mar = P.mar; near = Math.min(near, dist(mar.pos, m.pos));
      if (P.down > 0) { if ((P.down -= dt) <= 0) { P.wound = rr(13, 17); mar.setPose(null); G.audio.rattle(); } P.eyes.update(dt, true); continue; }
      if ((P.wound -= dt) <= 0) { P.down = 8; mar.setPose('limp'); G.audio.clunk(); if (!F.tipDown5) { G.flag('tipDown5'); ui.toast('The ticking has stopped. That marionette has <b>run down</b>. Go now!', 5000, true); } continue; }
      ticking = true;
      const tg = P.route[P.i], dx = tg[0] - mar.pos.x, dz = tg[1] - mar.pos.z, d = Math.hypot(dx, dz);
      if (P.eyes.k > .15) G.turnTo(mar.root, m.pos.x - mar.pos.x, m.pos.z - mar.pos.z, dt, 1.5);
      else if (d > .2) { const st = Math.min(d, .95 * dt); mar.pos.x += dx / d * st; mar.pos.z += dz / d * st; G.turnTo(mar.root, dx, dz, dt, 3); }
      else if ((P.pause += dt) > 1.6) { P.pause = 0; P.i = (P.i + 1) % P.route.length; }
      if (P.eyes.update(dt, G.hid || G.vanish || G.noSee || grace > 0)) {           // rare, fair and short: back to safety, nothing lost
        for (const Q of pats) Q.eyes.reset(); G.pat = null;
        G.run(async () => { G.audio.clatter(6); G.face(mar, m.pos.x, m.pos.z); m.setFace('shock'); G.presley.setFace('worried'); await G.say(caughtLines); await G.goto(homeArea, homeSpawn); });
        return;
      }
    }
    if (ticking && (tick -= dt) <= 0) { tick = .55; G.audio.tick(Math.max(.12, 1 - near / 24)); }   // you always hear them before you see them
    if (G.vanish) { scareT -= dt; if (near < 2.2) scare(G, 0); else if (scareT < 0) { scareT = rr(14, 20); G.audio.bang(); scare(G, 1); } }
  });
}

// =====================================================================================================
// THE ROOMS OFF THE FACTORY FLOOR
// =====================================================================================================
function musicbox(G) {
  const R = G.area.refs, S = G.S, F = S.flags, ui = G.ui;
  G.act({ x: R.big.x, z: R.big.z, r: 1.6, label: 'Look inside the great music box', run: () => G.say(T.musicLook) });
  if (S.stage === 'n1' && !F.backwards) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam; ui.cine(true); cam.cut([1.8, 2.0, -4.2], [0, 1.6, -12], 48); G.audio.backwards();
    await G.say(T.backwards.slice(0, 4)); cam.move([.6, 1.7, -9.2], [0, 1.5, -11.8], 2, 40); G.audio.backwards(); await G.say(T.backwards.slice(4)); await G.say(T.musicLook);
    cam.release(); ui.cine(false); G.flag('backwards'); G.brave(); goal(G);
  }) });
}
function puppets(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  // the biggest marionette of all, twice as tall as a man, holding the roof key up in its left hand
  const big = G.bigMar ||= (() => {
    const x = makeMarionette(0x5a2a5a); x.root.scale.setScalar(3.0);
    const key = x.roofKey = new THREE.Group(), km = new THREE.MeshStandardMaterial({ color: 0x5a5048, metalness: .7, roughness: .4 }), rib = new THREE.MeshStandardMaterial({ color: 0xa82a2a, roughness: .7 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.035, .01, 6, 14), km), shaft = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .12, 5), km), bit = new THREE.Mesh(new THREE.BoxGeometry(.012, .03, .025), km), bow = new THREE.Mesh(new THREE.TorusGeometry(.02, .007, 5, 10), rib);
    ring.position.y = -.03; shaft.position.y = -.11; bit.position.set(.012, -.16, 0); bow.position.y = .01; key.add(ring, shaft, bit, bow); key.position.set(0, -x.c.fore - .05, .03); x.J.foreL.add(key);
    return x;
  })();
  G.addNpc(big); big.root.visible = true; big.pos.set(R.bigAt.x, .35, R.bigAt.z); big.root.rotation.y = H; big.lookOverride = null;
  big.setPose(F.roofKey ? null : 'reachUp'); big.roofKey.visible = !F.roofKey;
  G.thinkers.push({ obj: big, y: 4.4, text: 'Up. Down. Up. Never let go of the key. Never.' });
  if (S.stage === 'n2' && !F.keySeen) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam; ui.cine(true); cam.cut([3.6, 1.6, -2.0], [-1, 4.4, -8], 56); await G.say(T.puppetsN.slice(0, 3));
    cam.cut([2.8, 1.8, -4.6], [.6, 3.6, -6.6], 46); await G.say(T.puppetsN.slice(3)); cam.release(); ui.cine(false);
    G.flag('keySeen'); G.clue('key5'); goal(G);
  }) });
  G.act({ x: R.pull.x, z: R.pull.z, r: 1.4, label: 'Pull a string', when: () => S.stage === 'n2' && F.keySeen && !F.roofKey, run: async () => {
    G.face(m, -4.8, -7);
    for (;;) {
      const i = await ui.choice(T.stringAsk, T.stringOpts, T.stringPick);
      G.audio.creak(.4); m.setPose('reachUp'); await G.wait(400); m.setPose(null);
      if (i === 2) break;
      G.audio.wrong(); big.lookOverride = { x: m.pos.x, y: 1.2, z: m.pos.z }; await G.say(T.stringWrong); big.lookOverride = null;
    }
    G.audio.right(); big.setPose(null); await G.wait(900); await G.say(T.stringRight.slice(0, 2)); big.roofKey.visible = false; G.audio.pickup(); await G.say(T.stringRight.slice(2));
    G.flag('roofKey'); G.brave(); goal(G);
  } });
}
function boiler(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui;
  if (S.stage === 'n1' && !F.birdsSeen) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam; ui.cine(true); cam.cut([3.4, 2.2, -1.2], [-2, 2.2, -7], 54); await G.say(T.birdsSeen.slice(0, 1));
    G.audio.tick(.8); await G.say(T.birdsSeen.slice(1, 2));
    const bs = birds(G, 3), v = R.vent, f = R.flue, start = V3(v.x, v.y, v.z), mid = V3(1.6, 3.0, -4.2), top = V3(f.x, 6.4, f.z);
    bs.forEach(b => b.position.copy(start)); cam.move([2.6, 1.9, -1.6], [-3, 2.6, -5], 1.2, 50);
    let tk = 0; const ticker = G.tick(dt => { if ((tk -= dt) < 0) { tk = .45; G.audio.tick(.6); } });
    await fly(G, bs, bs.map(() => [start, mid]), 1.8, .6); await G.say(T.birdsSeen.slice(2, 3));
    G.audio.flap(6); cam.move([1.4, 1.6, -3.2], [-4.6, 5, -9.8], 1.4, 56); await fly(G, bs, bs.map(() => [mid, top]), 1.8, .4);
    for (const b of bs) b.visible = false; untick(G, ticker);
    await G.say(T.birdsSeen.slice(3, 6)); cam.cut([0, 1.9, -5.4], [3, 1.4, -12], 48); await G.say(T.birdsSeen.slice(6));
    cam.release(); ui.cine(false); G.flag('birdsSeen'); G.clue('birds'); G.brave(); goal(G);
  }) });
}

// =====================================================================================================
// THE ROOFTOP CATWALKS: one more marionette, and at the far end, the nest
// =====================================================================================================
function roof(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  const nestB = R.nestBirds;
  for (const b of nestB) { b.visible = true; b.rotation.x = 0; }
  R.net && (R.net.visible = !!F.netted); R.rusty && (R.rusty.visible = !!F.netted && !F.nestLook);
  let tw = 0;
  G.tick(dt => { tw += dt; nestB.forEach((b, i) => { if (!F.netted) { b.position.y = 1.0 + Math.max(0, Math.sin(tw * 2 + i * 1.7)) * .05; flapBird(b, tw, Math.sin(tw * .8 + i) > .7 ? 1 : 0); } }); });
  if (S.stage === 'n2' && !F.netted) patrol(G, [[[7, -10], [7, -22]]], 'roof', 'boiler', T.caughtRoof);
  if (!F.roofIn) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam; ui.cine(true); const P = G.pat?.[0]; if (P) { P.down = 3; P.wound = 0; }
    cam.cut([0, 3.4, 1.0], [-4, 1, -26], 58); await G.say(T.roofIn.slice(0, 3));
    if (P) cam.cut([2.4, 2.4, -8], [7, 1.6, -16], 50); await G.say(T.roofIn.slice(3));
    cam.release(); ui.cine(false); if (P) { P.down = 0; P.wound = rr(10, 13); P.mar.setPose(null); } G.flag('roofIn'); G.brave(); goal(G);
  }) });
  G.trigs.push({ when: () => !F.nestSeen && dist(m.pos, R.nest) < 4, run: () => G.run(async () => { await G.say(T.nestBirds); G.flag('nestSeen'); goal(G); }) });
  G.act({ x: R.nest.x, z: R.nest.z, r: 2.2, label: 'Throw the Magnet Net', when: () => F.nestSeen && !F.netted && has(G, 'net'), run: async () => {
    const cam = G.cam; ui.cine(true); G.face(m, -5, -28.6); m.setPose('reachUp'); G.audio.whoosh(); cam.cut([-2.2, 2.6, -24.4], [-5, .6, -28.6], 50);
    const net = R.net ||= (() => { const n = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 7, 0, PI * 2, 0, H), new THREE.MeshBasicMaterial({ color: 0x8a7a5a, wireframe: true })); n.position.set(-5, .2, -28.6); a.group.add(n); return n; })();
    net.visible = true; await G.tween(.8, k => { net.position.y = .2 + (1 - k) * 2.6; net.scale.setScalar(.4 + k * .6); });
    G.audio.clatter(10); for (const b of nestB) { b.rotation.x = .5; flapBird(b, 0, 0); }
    m.setPose(null); await G.say(T.netThrow);
    const rusty = R.rusty ||= (() => { const b = makeTinBird(); b.traverse(o => { if (o.isMesh) o.material = M5.rust; }); b.position.set(-4.6, .52, -27.9); b.rotation.set(.3, .6, .4); a.group.add(b); return b; })();
    rusty.visible = true; cam.release(); ui.cine(false); G.pat = null; setVanish(G, false); for (const Q of G.mars || []) if (Q.root.parent) Q.setPose('limp');
    G.flag('netted'); hud(G); G.brave(); goal(G);
  } });
  G.act({ x: R.nest.x, z: R.nest.z, r: 2.2, label: 'Look inside the nest', when: () => F.netted && !F.nestLook, run: async () => {
    const cam = G.cam; ui.cine(true); for (const k of G.party) k.basePose = POSES.crouch; cam.cut([-3.4, 2.4, -25.6], [-4.8, .4, -28.2], 46);
    await G.say(T.nestLook.slice(0, 4)); m.setPose('hold'); R.rusty.visible = false; cam.move([-3.8, 1.6, -25.4], [-4.6, 1.1, -26.4], 1.2, 40);
    G.audio.eerie(); await G.say(T.nestLook.slice(4));
    for (const k of G.party) k.basePose = null; m.setPose(null); cam.release(); ui.cine(false);
    G.flag('nestLook'); G.clue('nest'); G.clue('mystery5'); G.brave(); goal(G);
  } });
}

// =====================================================================================================
// THE LAST MORNING: everybody listen
// =====================================================================================================
async function finale(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, cam = G.cam, [m, l, p] = G.party, V = G.villain, q = G.qu;
  G.flag('finale'); ui.cine(true); G.audio.setMood('toys');
  m.pos.set(2.4, 0, -15.0); l.pos.set(1.0, 0, -12.4); p.pos.set(2.2, 0, -12.6); l.stay = p.stay = true; G.face(m, 1.6, -15.6); G.face(l, -1, -16); G.face(p, -1, -16);
  q.follow = false; G.addNpc(q); q.root.visible = true; q.pos.set(-1.4, 0, -12.0); G.face(q, 0, -15.6);
  const qm = place(G, 'qm', -1.0, -12.6, PI), lo = place(G, 'lo', -2.4, -12.4, PI - .4);
  const crowd = [['g1', -4.6, -11.2], ['g2', -3.4, -9.4], ['g3', 5.0, -13.0], ['g4', 4.4, -11.2], ['g6', 3.2, -9.6]].map(([k, x, z]) => { const c = place(G, k, x, z, 0); G.face(c, 0, -15.6); return c; });
  const pw = G.cast5.pw;
  cam.cut([0, 4.4, -4.0], [0, 1.4, -15], 56); await G.say(T.fin1.slice(0, 3));
  await G.walk(qm, -.6, -14.0, 1.8, [0, -16]); cam.cut([3.6, 2.0, -11.4], [-.4, 1.8, -14.6], 46); await G.say(T.fin1.slice(3));
  m.setPose('hold'); G.audio.eerie(); cam.move([4.2, 2.6, -11.6], [0, 2.6, -15.9], 2, 50); await G.say(T.recording);
  m.setPose(null); cam.cut([0, 3.6, -5.2], [-4, 1.4, -12], 56); await G.say(T.fin2.slice(0, 3));
  await G.walk(qm, -8.0, -9.6, 3.2, [-10.8, -9]); cam.cut([-5.4, 2.0, -7.2], [-10.4, 1.4, -9.2], 46); await G.say(T.fin2.slice(3, 6)); pw.setPose('limp'); G.audio.click(); await G.say(T.fin2.slice(6, 7));
  for (const k of [...G.party, q, lo, ...crowd]) G.face(k, -10.5, -16); cam.cut([-3.6, 2.2, -12.6], [-10.4, 1.8, -16], 48); await G.say(T.fin2.slice(7));
  await ask(G, T.finAsk, T.finOpts, 1, T.finWrong);
  await G.say(T.fin3.slice(0, 2)); cam.cut([-8.6, .7, -14.0], [-10.4, .2, -16.2], 46); await G.wait(900);
  cam.cut([-7.4, 2.0, -14.6], [-10.5, 1.9, -16], 40); await G.say(T.fin3.slice(2, 4));
  G.grade.uniforms.flash.value = .7; cam.shake = .3; G.audio.sting(); V.setDisguise(false); V.setFace('rage'); V.setPose('rage'); await G.say(T.fin3.slice(4, 5));
  V.setPose(null); await G.say(T.fin3.slice(5)); G.brave();
  // up, up and away: every balloon at once, straight for the chimney
  const bl = R.balloons; V.setPose('reachUp'); G.audio.whoosh();
  cam.cut([-2, 3.0, -6.4], [-6, 8, -24], 62);
  const from = V3(V.pos.x, 0, V.pos.z), to = V3(7.6, 25.4, -35.6);
  await G.tween(5.5, (k, lin) => { V.pos.lerpVectors(from, to, lin); V.pos.y = to.y * lin * lin; bl.position.set(V.pos.x, V.pos.y, V.pos.z); });
  await G.say(T.fin4.slice(0, 3));
  cam.cut([2, 14, -18], [8, 27, -37], 40);
  const balls = bl.children.filter(c => c.geometry?.type === 'SphereGeometry'), last = balls[0];
  for (const c of bl.children) if (c !== last && c.geometry?.type !== 'SphereGeometry') c.visible = false;
  for (const c of balls.slice(1)) { c.visible = false; G.audio.pop(); await G.wait(140); }
  last.visible = false; await G.say(T.fin4.slice(3));
  await G.tween(1.0, k => { V.pos.y = to.y - k * k * 5; }); 
  // the crows
  const flock = Array.from({ length: 10 }, () => { const c = makeCrow(); c.scale.setScalar(1.6); c.userData.o = [rr(-1, 1), rr(.9, 1.5), rr(-.7, .7)]; a.group.add(c); return c; });
  const at = pos => flock.forEach((c, i) => { c.position.copy(pos).add(V3(...c.userData.o)); c.position.y += Math.sin(G.t * 9 + i) * .08; for (const w of c.userData.wings) w.rotation.z = w.userData.sg * Math.sin(G.t * 26 + i) * .9; });
  G.audio.caw(4); G.audio.flap(10); const cf = V3(-12.5, 32.6, -20), over = V3(V.pos.x, V.pos.y + .4, V.pos.z);
  await G.tween(2.0, k => at(cf.clone().lerp(over, k))); V.setPose('limp'); G.audio.caw(3);
  await G.tween(2.6, k => { V.pos.set(over.x + k * 4.6, over.y + k * 5.2, over.z + k * 19); at(V3(V.pos.x, V.pos.y + 1.2, V.pos.z)); });
  cam.cut([0, 3.8, -6.4], [0, 2.4, -16], 56); await G.say(T.fin5);
  V.root.visible = false; V.pos.y = 0; V.setPose(null); for (const c of flock) c.removeFromParent();
  // one balloon left, caught on the chimney
  a.group.add(last); last.visible = true; last.position.set(8.4, 30.6, -36.4); G.tick(() => { last.position.y = 30.6 + Math.sin(G.t * 1.6) * .25; last.rotation.z = Math.sin(G.t) * .2; });
  for (const k of [...G.party, q, lo, qm]) G.face(k, 0, -12.8);
  cam.cut([.6, 1.9, -9.0], [-1.2, 1.5, -13], 46); await G.say(T.fin6.slice(0, 5));
  cam.cut([0, 2.0, -6], [8, 28, -36], 40); await G.say(T.fin6.slice(5));
  l.stay = p.stay = false; await ui.fade(true, 900); ui.fade(false, 600);
  await showComplete(G);
}

export async function showComplete(G) {
  const S = G.S, ui = G.ui;
  S.done = true; G.clue('mystery5'); G.save(); G.lock++; try { localStorage.setItem('tt-ch6', '1'); } catch { /* private browsing */ }
  document.body.classList.remove('talk', 'spotting'); ui.cine(false); ui.hud(false);
  G.audio.setMood('complete'); G.audio.womp();
  const r = await ui.complete(S, Math.max(1, Math.round(S.t / 60)), { c: T.complete, clue: 'mystery5', extra: `<div><b>${(S.opened || []).length}/${OPENS}</b>things opened</div><div><b>${(S.traded || []).length}/5</b>toys swapped</div>`, next: true, nextLabel: 'On to Chapter Six' });
  if (r === 'next') { G.lock--; return G.nextChapter(6); }                 // the finished save stays, so Chapter Six stays unlocked
  try { localStorage.removeItem('tt-save-ch5'); } catch { /* nothing to clear */ }
  location.reload();
}
