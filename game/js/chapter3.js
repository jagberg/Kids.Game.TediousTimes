// chapter3.js — the story of Chapter Three, "The Serpentarium". Three days and three nights in Great-Aunt Ottilie's
// glasshouse. Days: talk to people, collect clues, build things. Nights: sneak past the hooded thief (sneak.js: it can
// only catch you if it can see you) and keep watch. Night three is the cage trap and the finale.
// S.stage: 'd1' 'n1' 'd2' 'n2' 'd3' 'n3'. Who the thief is lives only in SECRET.md and in the finale.
import * as THREE from 'three';
import { T3 as T } from './story3.js';
import { GADGETS } from './story.js';
import { makePerson, makeCrow, POSES } from './characters.js';
import { watcher, setVanish, sparkle, scare as scareS, calm as calmS } from './sneak.js';
import { M3, frog } from './areas3.js';
import { rr, clamp, glowMat, additive, TEX } from './gfx.js';

const PI = Math.PI, H = PI / 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const has = (G, g) => G.S.gadgets.includes(g);
const night = G => G.S.stage[0] === 'n';
const NEXT = { d1: 'n1', n1: 'd2', d2: 'n2', n2: 'd3', d3: 'n3' };
const CARD = { d1: 'Day One', n1: 'Night One', d2: 'Day Two', n2: 'Night Two', d3: 'Day Three', n3: 'Night Three' };

// A new game of Chapter Three keeps the notebook's words and clues, and the Vanishing Reflector from Chapter Two.
export const fresh = prev => ({ v: 1, area: 'glasshouse', spawn: 'start', flags: {}, words: [...(prev?.words || [])], clues: [...new Set([...(prev?.clues || []), 'serp'])],
  junk: [], gadgets: ['reflector'], heart: 2, t: 0, done: false, stage: 'd1', met: [], shoes: [] });

// The daytime people. pos: where they stand in the glasshouse; ry: which way they face.
const LOOK = {
  O: { s: .95, skin: 0xecd0b8, coat: 0x6a3a6a, coatD: 0x3a1e3a, len: 1, hair: 0xe8e8e0, style: 'bun', glasses: 0xc8a23c, scarf: 0x4a8a6a, legs: 0x2a2028, iris: 0x6a8aa8 },
  la: { kid: true, s: .97, coat: 0x4a7a3a, coatD: 0x2a4a20, hair: 0x3a2414, style: 'long', legs: 0x4a6a3a, shoe: 'welly', shoeC: 0xd8b020, apron: 0x6a8a4a, iris: 0x5a4a2a },
  gor: { coat: 0xc8ccc4, coatD: 0x90948c, len: .7, hair: 0xb5521e, style: 'curly', glasses: 0x2a6a5a, scarf: 0xe8a818, legs: 0x3a3a40 },
  plum: { s: .97, coat: 0xe8e8e0, coatD: 0xa8a8a0, len: .7, hair: 0x6a2a4a, style: 'bun', glasses: 0x6a2a6a, legs: 0x5a3a5a },
  bram: { s: 1.06, coat: 0x6a5a3a, coatD: 0x3a3020, len: .25, hair: 0x9a9a92, style: 'short', hat: 0x4a5a3a, hatKind: 'cap', beard: 0xa8a8a0, apron: 0x5a4a30, legs: 0x4a4030, shoe: 'welly', shoeC: 0x3a6a3a },
  lark: { s: 1.07, coat: 0x8a4a8a, coatD: 0x4a2a4a, len: .8, hair: 0xc87a3a, style: 'long', hat: 0x2a2a4a, hatKind: 'beret', legs: 0x2a2a2a, shoe: 'slipper', shoeC: 0xb07a9a },
  crale: { s: 1.08, coat: 0x5a6a7a, coatD: 0x2a3440, len: .3, hair: 0x3a2a1a, style: 'short', hat: 0x8a3a2a, hatKind: 'woolly', legs: 0x3a4048, shoe: 'boot', shoeC: 0x3a3028, apron: 0x6a5a40 },
  pike: { s: 1.12, coat: 0x7a5a2a, coatD: 0x3a2a14, len: .35, hair: 0x1a1414, style: 'short', hat: 0x2a4a6a, hatKind: 'cap', beard: 0x1a1414, legs: 0x2a2a30, shoe: 'welly', shoeC: 0x101012 },
};
LOOK.pike3 = { ...LOOK.pike, shoe: 'point', shoeC: 0x0a0a0c };                // day three: he forgot his big boots
const POS = { O: [-1.0, -5.0, 0], la: [-4.7, -12.5, H], gor: [-.9, -25.6, 0], plum: [.9, -26.0, -.3], bram: [1.4, -9.2, H], lark: [.9, -20.6, .8], crale: [5.5, -29.5, H], pike: [-5.5, -8.0, H] };
const SUSPECTS = ['bram', 'lark', 'crale', 'pike'];
const voices = { O: [1.05, .97], la: [1.25, 1.04], gor: [.9, .98], plum: [1.02, 1], bram: [.88, .97], lark: [1.1, 1], crale: [.92, .98], pike: [.86, .97], T: [.8, .95] };

function person(G, key) {
  G.cast3 ||= {};
  const p = G.cast3[key] ||= makePerson(LOOK[key]);
  G.faceOf(p, key === 'pike3' ? 'pike' : key);
  return p;
}
function place(G, key, x, z, ry) { const p = person(G, key); G.addNpc(p); p.root.visible = true; p.go = null; p.setPose(null); p.pos.set(x, 0, z); p.root.rotation.y = ry; return p; }

// ---------- what to do next (Louis's hint and the goal line share this) ----------
function next(G) {
  const S = G.S, F = S.flags, j = k => S.junk.includes(k), ready = g => !has(G, g) && GADGETS[g].parts.every(j);
  if (['glowjar', 'alarm', 'trap'].some(ready)) return 'invent';
  switch (S.stage) {
    case 'd1': if (S.met.length < 4) return 'meet'; if (!F.laura1) return 'laura'; if (!has(G, 'glowjar')) return !j('jar') ? 'jar' : 'scale'; return F.bedtime ? 'bed' : 'ottilie';
    case 'n1': if (!F.prints) return G.area.id === 'dimwing' ? 'prints' : 'sneak1'; return 'home';
    case 'd2': if (!F.sciTold) return 'sci'; if (!has(G, 'alarm')) return !j('twine') ? 'twine' : 'pots'; if (!F.alarmSet) return 'setAlarm'; if (S.shoes.length < 4) return 'shoes'; return F.bedtime ? 'bed' : 'ottilie';
    case 'n2': return G.area.id === 'glasshouse' && dist(G.malina.pos, { x: 1.2, z: -18 }) < 3 ? 'listen' : 'pond';
    case 'd3': if (!has(G, 'trap')) return !j('bigcage') ? 'bigcage' : 'pulley'; if (!F.bait) return 'bait'; if (!F.crate) return 'crate'; if (!F.hung) return 'hang'; return F.bedtime ? 'bed' : 'ottilie';
    default: return 'wait';
  }
}
export const hint = G => T.hints[next(G)];
function goal(G) { const k = next(G), g = T.goals[k], S = G.S; G.ui.setGoal(`${CARD[S.stage]}. ` + (typeof g === 'function' ? g(k === 'meet' ? S.met.length : S.shoes.length) : g)); }
export function onInvent(G) { goal(G); hud(G); }
export function onCollect(G) { goal(G); }
export function onLouis(G) { if (G.scared) { calm(G, 'story'); return true; } }
export function hud(G) {
  const b = G.ui.btn, out = night(G) && G.area?.id === 'glasshouse' && G.pat;
  b.squeak.hidden = true;
  b.vanish.hidden = !(out && has(G, 'reflector')); b.vanish.innerHTML = `<span class="big">\u2728</span>${G.vanish ? 'Reappear' : 'Vanish'}`;
  b.heart.hidden = !G.scared; b.heart.classList.toggle('glow', !!G.scared);
}
const scare = (G, i) => scareS(G, T.scared[i] + ' ' + T.tipCalm);
const calm = (G, how) => calmS(G, how, how === 'hug' ? T.hugBravo : T.storied[Math.random() * T.storied.length | 0]);
function vanish(G) {
  if (G.lock || !G.pat || !has(G, 'reflector')) return;
  if (G.vanish) { setVanish(G, false); return hud(G); }
  if (G.scared) return G.ui.toast(T.tipCalm, 6000, true);
  if (G.S.heart < 5) return G.ui.toast(T.vanishNoHeart, 7000, true);
  setVanish(G, true); G.audio.whoosh(); G.ui.toast(T.vanishOn, 5000); hud(G);
}

// ---------- day and night ----------
function light(G, a) {
  const n = night(G), F = G.S.flags, fin = F.lightsUp;
  const base = a.base ||= { hemi: [...a.hemi], fog: [...a.fog] };
  if (a.id === 'shed' || a.id === 'yard') a.hemi = n ? [0xc8b8a0, 0x4a3c30, 1.9] : base.hemi;
  else a.hemi = fin ? [0xe8f0e0, 0x8a8a6a, 3.2] : n ? [0xa8b8e0, 0x40485c, 2.3] : base.hemi;
  a.fog = n && !fin ? [0x1a2436, base.fog[1]] : base.fog;
  for (const m of [M3.pane, M3.paneCracked]) m.color.set(fin ? 0x8aa8c0 : n ? 0x34486a : 0xb8d8cc);
  a.starLevel = fin ? 3 : n ? 1.6 : .45;
  for (const l of a.lights) l.mult = n && !fin ? .8 : 1;
  G.scene.fog.color.set(a.fog[0]); G.rig.setArea(a);
  G.lantern.intensity = n && has(G, 'glowjar') ? 7 : 3.2; G.lantern.color.set(n && has(G, 'glowjar') ? 0xfff0b0 : 0xffe8c8); G.lantern.distance = n ? 10 : 8;
  G.audio.setMood(n ? 'glassnight' : 'glass');
}
async function sleep(G) {
  const S = G.S; G.lock++;
  await G.ui.fade(true, 900);
  S.stage = NEXT[S.stage]; S.flags.bedtime = 0; G.save();
  G.setArea('shed', 'start'); G.lock--;
  await G.wait(400); G.ui.fade(false, 1200);
}

// ---------- entering any room ----------
export function enter(G, id) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  G.speed = 3.5; G.poi = null; G.chase = null; G.pat = null; G.scared = false; G.hid = false; G.office = null;
  setVanish(G, false); ui.timer(null); G.presley.setFace('happy'); m.setFace('calm'); ui.voices = voices;
  ui.on('vanish', () => vanish(G)); ui.on('heart', () => calm(G, 'hug')); ui.on('squeak', () => {});
  G.villain.setDisguise(true, 'thief'); G.villain.setFace('sly');
  if (!ui.faces.T) { const V = G.villain; V.root.visible = true; G.faceOf(V, 'T'); V.root.visible = false; }
  light(G, a);
  for (const d of a.doors) { d.d.set(0); d.d.target = 0; G.act({ x: d.x, z: d.z, r: 1.35, label: 'Go to ' + T.places[d.to], run: () => door(G, d) }); }
  for (const [ar, x, z, label, text] of T.looks) if (ar === id) G.act({ x, z, r: 1.5, label, run: async () => { await G.say(text); if (label.includes('crows')) G.clue('crows'); } });
  for (const [k, ref] of [['jar', 'jar'], ['pots', 'pots'], ['starglow', 'scale']]) if (a.refs[ref] && !S.junk.includes(k) && (k !== 'pots' || S.stage === 'd2') && !night(G)) G.addPickup(k, ...a.refs[ref], { y: k === 'jar' ? 1.15 : .55 });
  G.thinkers = [{ obj: G.louis, y: 1.75, text: 'I wonder if the frogs can copy a sneeze.' }, { obj: m, y: 1.9, text: 'Twine. Pots. Jars. A glasshouse is a box of spare parts with a roof on.' }];
  if (a.refs.stars) G.thinkers.push({ obj: { x: 0, y: 6, z: -12 }, y: .4, text: T.thoughts.stars, range: 30 });
  ({ glasshouse, shed, dimwing, yard })[id](G);
  if (!F['card' + S.stage] && G.flag('card' + S.stage) !== 0) ui.toast(CARD[S.stage] + '. ' + ({ d1: 'Explore the Serpentarium.', n1: T.night1, d2: 'Another cage is empty.', n2: T.night2, d3: 'One more night to go.' }[S.stage] || ''), 4000);
  hud(G); goal(G);
}
async function door(G, d) {
  const S = G.S, F = S.flags, ui = G.ui;
  if (d.to === 'yard') {                                                   // locked until day three, when somebody was in too much of a hurry
    if (!['d3', 'n3'].includes(S.stage)) { G.audio.rattle(); return G.say(T.yardLocked); }
    if (!F.yardOpen) { G.flag('yardOpen'); await G.say(T.yardUnlocked); }
  }
  if (d.to === 'dimwing' && S.stage === 'n2') return G.say(T.dimNightLocked);
  if (d.to === 'dimwing' && !F.dimDoor) {                                  // the vine-covered sign: a word puzzle, once
    for (;;) { const i = await ui.choice(T.dimDoor, ['BIOLUMINESCENT', 'NOCTURNAL', 'CAMOUFLAGE'], 'The Dim Wing'); if (i === 1) break; G.audio.wrong(); await G.say(T.dimDoorWrong); }
    G.audio.right(); await G.say(T.dimDoorRight); G.flag('dimDoor'); G.brave();
  }
  d.d.target = 1; G.audio.door(); await G.wait(500);
  await G.goto(d.to, G.area.id);
}

// =====================================================================================================
// THE GREAT GLASSHOUSE
// =====================================================================================================
function glasshouse(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina, n = night(G);
  R.roofCrows.visible = !n; R.boots.visible = S.stage === 'd3'; R.alarm.visible = !!F.alarmSet;
  R.alarm.rotation.z = 0; R.trap.visible = !!F.hung; R.trap.position.y = 3.2; R.trapRope.visible = !!F.hung;
  if (F.hung) { R.trapRope.position.set(0, (7 + 3.2 + 2.1) / 2, -18); R.trapRope.scale.y = 7 - 3.2 - 2.1; }
  R.duchess ||= (() => { const f = frog(1.2); f.position.set(0, .05, -18.4); a.group.add(f); return f; })(); R.duchess.visible = !!F.hung;
  a.updaters.frogs ||= a.updaters.push((dt, t) => { for (const [i, f] of [...R.frogs, R.duchess].entries()) { const k = Math.max(0, Math.sin(t * 1.7 + i * 1.3)) ** 4; f.userData.throat.scale.setScalar(.6 + k * .9); } });
  G.thinkers.push({ obj: { x: 3.1, y: 0, z: -18 }, y: 1, text: T.thoughts.frog, range: 14 });
  if (!n) day(G); else if (S.stage === 'n3') finaleSetup(G); else thief(G);
  if (!F.intro3) G.trigs.push({ when: () => true, run: () => G.run(intro) });
  // the frog pond: listen to the echo-frogs (night two)
  G.act({ x: 1.0, z: -18, r: 1.7, label: 'Ask the echo-frogs', when: () => S.stage === 'n2' && !F.frogs, run: frogs });
  G.act({ x: 0, z: -34.2, r: 1.6, label: 'Set the movement alarm', when: () => S.stage === 'd2' && has(G, 'alarm') && !F.alarmSet, run: async () => {
    R.alarm.visible = true; G.audio.clatter(4); G.flag('alarmSet'); await G.say(T.alarmSet); G.brave(); goal(G); ui.toast(T.shoeTip, 9000, true);
  } });
  G.act({ x: 0, z: -16.6, r: 1.6, label: 'Hang the cage trap', when: () => S.stage === 'd3' && F.crate && !F.hung, run: async () => {
    G.flag('hung'); R.trap.visible = R.trapRope.visible = R.duchess.visible = true; R.trapRope.position.set(0, (7 + 3.2 + 2.1) / 2, -18); R.trapRope.scale.y = 7 - 3.2 - 2.1;
    G.audio.creak(.8); await G.tween(1.2, k => { R.trap.position.y = k * 3.2; }); await G.say(T.trapHung); G.brave(); goal(G);
  } });

  // Professor Gorringe's cabinet: it opens, any time, and there is something inside
  G.act({ x: R.cab.x, z: R.cab.z, r: 1.4, label: 'Open Professor Gorringe\u2019s cabinet', run: async () => {
    G.audio.creak(.5); await G.tween(.7, k => { R.cab.doors[0].rotation.y = k * 1.9; R.cab.doors[1].rotation.y = -k * 1.9; });
    await G.say(F.cab ? T.cabinetAgain : T.cabinet); if (!F.cab) { G.flag('cab'); G.clue('cabinet'); G.brave(); }
    await G.tween(.5, k => { R.cab.doors[0].rotation.y = (1 - k) * 1.9; R.cab.doors[1].rotation.y = -(1 - k) * 1.9; });
  } });
  async function intro() {
    const cam = G.cam, [, l, p] = G.party, O = G.npcs.find(x => x === G.cast3.O), La = G.cast3.la, gor = G.cast3.gor, plum = G.cast3.plum;
    ui.cine(true); m.pos.set(0, 0, -2.6); l.pos.set(-.8, 0, -2.2); p.pos.set(.8, 0, -2.1); l.stay = p.stay = true; for (const k of G.party) k.root.rotation.y = PI;
    cam.cut([0, 5.5, -2], [0, 4, -30], 55); cam.move([0, 3.2, -1.2], [0, 2.4, -12], 7, 55);
    await G.say(T.intro);
    cam.move([1.6, 1.6, -3.4], [-1.0, 1.6, -5.0], 1.6, 46); await G.say(T.ottilieMeet.slice(0, 1));
    cam.move([0, 2, -4], [0, 6.6, -14], 1.6, 55); await G.say(T.ottilieMeet.slice(1, 4));
    cam.move([.6, 1.6, -12], [3.1, .4, -18], 1.6, 46); G.audio.squeak(1); await G.say(T.ottilieMeet.slice(4));
    cam.move([1.6, 1.6, -3.4], [-1.0, 1.6, -5.0], 1.4, 46); await G.say(T.theft.slice(0, 2));
    const g0 = [gor.pos.x, gor.pos.z], p0 = [plum.pos.x, plum.pos.z]; gor.pos.set(-.6, 0, -8); plum.pos.set(.7, 0, -8.4); G.face(gor, 0, -2.6); G.face(plum, 0, -2.6);
    cam.move([.2, 1.8, -4.2], [0, 1.7, -8.2], 1.4, 46); await G.say(T.theft.slice(2));
    // Laura pops out of the leaves
    La.pos.set(-1.3, 0, -3.6); G.face(La, 0, -2.6); G.audio.page(); cam.move([.9, 1.4, -2.4], [-1.3, 1.2, -3.6], .8, 44);
    await G.say(T.lauraPop);
    gor.pos.set(...[g0[0], 0, g0[1]]); plum.pos.set(...[p0[0], 0, p0[1]]); gor.root.rotation.y = POS.gor[2]; plum.root.rotation.y = POS.plum[2];
    La.pos.set(POS.la[0], 0, POS.la[1]); La.root.rotation.y = POS.la[2]; O && (O.root.rotation.y = POS.O[2]);
    l.stay = p.stay = false; cam.release(); ui.cine(false); G.flag('intro3'); G.clue('serp');
    ui.toast(T.tipMeet, 10000, true); goal(G);
  }
  async function frogs() {
    for (;;) { const i = await ui.choice(T.frogAsk, ['CAMOUFLAGE', 'MIMIC', 'NOCTURNAL'], 'The echo-frogs'); if (i === 1) break; G.audio.wrong(); await G.say(T.frogWrong); }
    G.audio.right(); for (const f of R.frogs) f.userData.throat.scale.setScalar(1.6);
    await G.say(T.frogRight); G.flag('frogs'); G.clue('frogs'); G.brave();
    await alarmScene();
  }
  // night two: the alarm goes off, everybody comes running, and nobody believes the children
  async function alarmScene() {
    const V = G.villain, cam = G.cam, [, l, p] = G.party; ui.cine(true); G.pat = null; V.root.visible = false; setVanish(G, false); V.mark && (V.mark.visible = false);
    cam.cut([0, 2.4, -26], [0, 1, -34.6], 50); G.audio.clatter(14); G.audio.slam(); R.alarm.rotation.z = .25; cam.shake = .2;
    await G.say(T.alarmGoes.slice(0, 1));
    G.flag('lightsUp'); light(G, a); G.audio.setMood('caught');
    m.pos.set(0, 0, -29); l.pos.set(-.8, 0, -28.6); p.pos.set(.8, 0, -28.5); l.stay = p.stay = true; for (const k of G.party) G.face(k, 0, -34);
    const who = { O: [-1.4, -31], gor: [1.6, -31.5], plum: [2.4, -30.4], bram: [-2.6, -30.2], lark: [-.2, -31.8], crale: [1.0, -32.6] };
    for (const [k, [x, z]] of Object.entries(who)) { const q = place(G, k, x, z + 6, PI); G.walk(q, x, z, 2.6, [0, -34]); }
    cam.move([2.6, 2.0, -25.5], [0, 1.4, -32], 2, 52); await G.say(T.alarmGoes.slice(1));
    await G.say(T.nobody.slice(0, 5));
    const pk = place(G, 'pike', -5.8, -25, PI); cam.move([-2.4, 1.8, -27.5], [-3.5, 1.7, -29.5], 1.4, 46); await G.walk(pk, -3.4, -30.2, 3.2, [0, -34]);
    await G.say(T.nobody.slice(5));
    G.flag('lightsUp', 0); l.stay = p.stay = false; cam.release(); ui.cine(false);
    await sleep(G);
  }
}

// ---------- daytime: everybody is about ----------
function day(G) {
  const S = G.S, F = S.flags, ui = G.ui;
  for (const k of ['O', 'la', 'gor', 'plum', ...SUSPECTS]) {
    const key = k === 'pike' && S.stage === 'd3' ? 'pike3' : k, [x, z, ry] = POS[k], p = place(G, key, x, z, ry);
    G.thinkers.push({ obj: p, y: LOOK[k].kid ? 1.7 : 2.4, text: key === 'pike3' ? T.thoughts.pike3 : T.thoughts[k], seen: k === 'pike' ? () => bonusPike(G) : undefined });
    const talk = async () => { G.face(p, G.malina.pos.x, G.malina.pos.z); await talkTo(G, k); p.root.rotation.y = ry; goal(G); };
    G.act({ x: x + Math.sin(ry) * .55, z: z + Math.cos(ry) * .55, r: 1.6, label: () => k === 'O' || k === 'la' || k === 'gor' || k === 'plum' ? 'Talk to ' + T.names[k] : shoesNow(G, k) ? 'Look at ' + T.people[k].name + '\u2019s shoes' : 'Talk to ' + T.people[k].name, run: talk });
  }
  // scientists don't believe a word (day two, as soon as you come in)
  if (S.stage === 'd2' && !F.sciTold) G.trigs.push({ when: () => G.malina.pos.z < -22, run: () => G.run(async () => { await G.say(T.sciDisbelieve); G.flag('sciTold'); goal(G); await G.say(T.alarmPlan); goal(G); }) });
  if (S.stage === 'd3' && !F.forgotSeen) G.trigs.push({ when: () => dist(G.malina.pos, { x: POS.pike[0], z: POS.pike[1] }) < 5, run: () => { G.flag('forgotSeen'); ui.toast(T.forgotClue, 6000); } });
}
const shoesNow = (G, k) => G.S.stage === 'd2' && G.S.flags.alarmSet && SUSPECTS.includes(k) && !G.S.shoes.includes(k);
async function talkTo(G, k) {
  const S = G.S, F = S.flags, j = x => S.junk.includes(x);
  if (k === 'O') {
    if (S.stage === 'd3' && has(G, 'trap') && !F.bait) { await G.say(T.ottilie.d3bait); G.flag('bait'); return; }
    if (next(G) === 'ottilie') { await G.say(T.ottilie.bed); G.flag('bedtime'); return; }
    if (S.stage === 'd3' && F.bait && !F.crate) return G.say(T.needCrate);
    return G.say(S.stage === 'd1' ? T.ottilie.d1 : T.ottilie.notYet);
  }
  if (k === 'la') {
    if (!F.laura1 && S.stage === 'd1') {
      await G.say(T.laura1); G.clue('laura');
      for (;;) { const i = await G.ui.choice(T.lauraAsk, ['NOCTURNAL', 'CAMOUFLAGE', 'MIMIC'], 'Laura asks\u2026'); if (i === 1) break; G.audio.wrong(); await G.say(T.lauraWrong); }
      G.audio.right(); await G.say(T.lauraRight); G.flag('laura1'); G.brave(); return;
    }
    return G.say(T.lauraLater[(F.lauraN = (F.lauraN || 0) + 1) % T.lauraLater.length]);
  }
  if (k === 'gor' || k === 'plum') return G.say(T.scientists[k][{ d1: 0, d2: 1, d3: 2 }[S.stage]]);
  // the four daytime people
  const P = T.people[k];
  if (shoesNow(G, k)) {
    await G.say(P.shoes); S.shoes.push(k); G.save();
    if (S.shoes.length === 4) { await G.say(T.shoesDone); G.clue('shoes'); G.brave(); }
    return;
  }
  if (S.stage === 'd1' && !S.met.includes(k)) {
    await G.say(P.d1); S.met.push(k); G.save();
    if (S.met.length === 4) { await G.say(T.suspectWord); G.clue('suspects'); G.brave(); }
    return;
  }
  if (k === 'bram' && S.stage === 'd2' && F.sciTold && !j('twine')) { await G.say(P.d2); return G.collect('twine'); }
  if (k === 'crale' && S.stage === 'd3' && j('bigcage') && !j('pulley')) { await G.say(P.d3); return G.collect('pulley'); }
  if (k === 'pike' && S.stage === 'd3') {
    const first = !F.pikeFeet;
    if (first) { await G.say(P.d3.slice(0, 3)); G.flag('pikeFeet'); G.clue('forgot'); G.brave(); G.ui.toast(T.yardTip, 9000, true); }
    if (F.bait && !F.crate) { await G.say(P.d3.slice(3)); G.flag('crate'); return; }
    if (!first) await G.say([['pike', 'Lovely morning. Don\u2019t look down.']]);
    return;
  }
  if (k === 'crale' && S.stage === 'd3' && !j('bigcage')) return G.say(P.d3.slice(0, 1));
  return G.say(P[S.stage.replace('n', 'd')] || P.d1);
}
function bonusPike(G) { if (G.S.flags.bonusPike) return; G.flag('bonusPike'); G.afterMind.push(() => G.say(T.bonusPike)); }

// ---------- night: the hooded thief walks the path ----------
function thief(G) {
  const a = G.area, V = G.villain, m = G.malina, S = G.S, F = S.flags, ui = G.ui, z0 = -3.5, z1 = -33;
  if (S.stage === 'n1' && F.prints) return;                                // gone for the night with his sack
  const far = Math.abs(m.pos.z - z0) > Math.abs(m.pos.z - z1) ? z0 : z1;
  V.root.visible = true; V.pos.set(0, 0, far); V.setPose(null); V.lookOverride = null; V.root.rotation.y = far === z0 ? 0 : PI;   // back to you to begin with
  const P = G.pat = { to: far, pause: -3, lure: null, grace: 3, scareT: rr(12, 18), cool: 0 };
  const eyes = P.eyes = watcher(G, V, { y: 2.85, onNotice: () => { if (!F.tipEyes3) { G.flag('tipEyes3'); ui.toast(T.tipThief, 9000, true); } } });
  G.thinkers.push({ obj: V, y: 2.9, text: T.thoughts.T, range: 30 });
  if (!F.tipThief) { G.flag('tipThief'); setTimeout(() => ui.toast(T.tipThief, 10000, true), 4500); }
  if (S.stage === 'n1' && !F.n1Goal) G.trigs.push({ when: () => true, run: () => G.run(async () => { G.flag('n1Goal'); await G.say(T.night1Goal); if (has(G, 'reflector') && !F.tipVanish3) { G.flag('tipVanish3'); ui.toast(T.tipVanish, 9000, true); } }) });
  if (S.stage === 'n2' && !F.n2Goal) G.trigs.push({ when: () => true, run: () => G.run(async () => { G.flag('n2Goal'); await G.say(T.night2Goal); }) });
  let lastPos = m.pos.clone();
  G.tick(dt => {
    sparkle(G);
    if (G.lock || ui.talking || ui.panelOpen || G.pat !== P) return;
    P.grace -= dt; P.cool -= dt;
    const L = P.lure, tx = L ? L.x : 0, tz = L ? L.z : P.to, dx = tx - V.pos.x, dz = tz - V.pos.z, d = Math.hypot(dx, dz);
    if (eyes.k > .15) G.turnTo(V.root, m.pos.x - V.pos.x, m.pos.z - V.pos.z, dt, 1.5);
    else if (d > .25) { const st = Math.min(d, (L ? L.sp : 1.0) * dt); V.pos.x += dx / d * st; V.pos.z += dz / d * st; G.turnTo(V.root, dx, dz, dt, 3); }
    else if (L) { if ((L.t -= dt) < 0) P.lure = null; }
    else if ((P.pause += dt) > 2.5) { P.pause = 0; P.to = P.to === z0 ? z1 : z0; }
    // hiding on a blue spot
    const h = a.hides.find(h => dist(h, m.pos) < .85);
    if (!!h !== G.hid) { G.hid = !!h; for (const p of G.party) p.basePose = h ? POSES.crouch : null; if (h) ui.toast('Shh. Hidden.', 2000); }
    // echo-frogs: they copy your footsteps, and the Reflector doesn't fool ears
    const moved = dist(m.pos, lastPos) > .01; lastPos.copy(m.pos);
    if (moved && !G.hid && P.cool < 0 && dist(m.pos, { x: 3.1, z: -18 }) < 3.6) {
      P.cool = 9; for (let i = 0; i < 3; i++) setTimeout(() => G.audio.step(), 250 + i * 260);
      ui.toast(F.frogTip ? T.frogEchoAgain : T.frogEcho, 8000, !F.frogTip); G.flag('frogTip'); P.lure = { x: .6, z: -18, t: 3, sp: 1.6 };
    }
    // the Reflector drops the moment Presley is scared
    const dd = dist(V.pos, m.pos);
    if (G.vanish) { P.scareT -= dt; if (dd < 2.6) scare(G, 0); else if (P.scareT < 0) { P.scareT = rr(12, 18); G.audio.caw(2); scare(G, 1 + (Math.random() < .5)); } }
    if (eyes.update(dt, G.hid || G.vanish || G.noSee || P.grace > 0)) { eyes.reset(); G.run(caught); }
  });
  async function caught() {                                               // rare, fair and short: back to the shed, nothing lost
    G.audio.sting(); G.face(V, m.pos.x, m.pos.z); m.setFace('shock'); G.presley.setFace('worried');
    await G.say(T.caughtNight); G.audio.setMood('glassnight');
    await G.goto('shed', 'start');
  }
}

// =====================================================================================================
// THE POTTING SHED
// =====================================================================================================
function shed(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui;
  if (S.stage === 'd1' && F.intro3 && !F.laura1) { /* Laura is out in the glasshouse */ }
  G.act({ x: R.beds.x, z: R.beds.z, r: 2.0, label: 'Go to bed', run: async () => {
    const k = next(G);
    if (k === 'bed' || k === 'home') return sleep(G);
    if (S.stage === 'n3') return G.say(T.night3Goal);
    return G.say(night(G) ? T.shedNight : T.bedNotYet);
  } });
  // mornings and evenings in the shed
  const scene = { d2: ['morning2', T.morning2], d3: ['morning3', [...T.morning3, ...T.trapPlan]], n3: ['night3s', T.night3Goal] }[S.stage];
  if (scene && !F[scene[0]]) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    let O = null;
    if (!night(G)) { O = place(G, 'O', .6, -3.2, PI); G.face(O, G.malina.pos.x, G.malina.pos.z); }
    await G.say(scene[1]); G.flag(scene[0]); if (O) { O.root.visible = false; } goal(G);
  }) });
}

// ---------- the deliveries yard (open from day three): three things to open ----------
function yard(G) {
  const R = G.area.refs, F = G.S.flags;
  for (const [k, label] of [['cart', 'Open the delivery cart'], ['crickets', 'Open the LIVE FOOD crate'], ['empties', 'Open the EMPTIES crate']])
    G.act({ x: R.opens[k][0], z: R.opens[k][1], r: 1.5, label, run: async () => { G.audio.creak(.5); if (k === 'crickets') G.audio.squeak(3); await G.say(T.yardIn[k]); if (k === 'cart' && !F.yardHood) { G.flag('yardHood'); G.clue('yard'); G.brave(); } } });
}

// =====================================================================================================
// THE DIM WING
// =====================================================================================================
function dimwing(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, V = G.villain, n = night(G);
  R.prints.opacity = F.prints && S.stage === 'n1' ? .8 : 0;
  R.bigCage.visible = !S.junk.includes('bigcage');
  G.act({ x: R.big.x, z: R.big.z, r: 1.8, label: 'Take the biggest cage', when: () => S.stage === 'd3' && !S.junk.includes('bigcage'), run: async () => { R.bigCage.visible = false; await G.collect('bigcage'); } });
  G.act({ x: R.big.x, z: R.big.z, r: 1.8, label: 'Look at the biggest cage', when: () => S.stage !== 'd3' && !S.junk.includes('bigcage'), run: () => G.say([['N', 'The biggest, emptiest cage in the Serpentarium. Big enough to hold a grown man.']]) });
  G.act({ x: R.printsAt.x, z: R.printsAt.z, r: 2.2, label: 'Hold up the Glow-jar', when: () => S.stage === 'n1' && F.dimSeen && !F.prints, run: async () => {
    G.malina.setPose('hold'); await G.tween(1.2, k => { R.prints.opacity = k * .85; }); await G.say(T.prints); G.malina.setPose(null);
    G.flag('prints'); G.clue('prints'); G.brave(); goal(G);
  } });
  G.thinkers.push({ obj: { x: 0, y: 0, z: -8 }, y: 4.4, text: T.thoughts.stars, range: 20 });
  if (S.stage === 'n1' && !F.dimSeen) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam; ui.cine(true); V.root.visible = true; V.pos.set(-1.6, 0, -14.6); V.root.rotation.y = PI; V.setPose('reachUp');
    cam.cut([.4, 1.7, -2.4], [-1.2, 2, -14], 46); G.audio.creak(.6);
    await G.say(T.dimNight.slice(0, 2));
    await G.tween(1.4, k => { V.pos.y = k * 2.4; V.pos.z = -14.6 - k * .8; }); V.root.visible = false; V.pos.y = 0; V.setPose(null);
    await G.say(T.dimNight.slice(2)); G.flag('dimSeen'); cam.release(); ui.cine(false); goal(G);
  }) });
}

// =====================================================================================================
// NIGHT THREE: the cage trap
// =====================================================================================================
function finaleSetup(G) {
  const a = G.area, S = G.S, ui = G.ui;
  if (S.done) return;
  G.trigs.push({ when: () => !G.S.flags.n3Goal, run: () => G.run(async () => { G.flag('n3Goal'); await G.say(T.night3Goal); }) });
  G.trigs.push({ when: () => G.hid && dist(G.malina.pos, { x: -5.4, z: -19 }) < 1, run: () => G.run(() => finale(G)) });
  G.tick(() => {                                                          // crouch on any blue spot
    const h = a.hides.find(h => dist(h, G.malina.pos) < .85);
    if (!!h !== G.hid) { G.hid = !!h; for (const p of G.party) p.basePose = h ? POSES.crouch : null; }
  });
}
async function finale(G) {
  const a = G.area, R = a.refs, S = G.S, V = G.villain, m = G.malina, ui = G.ui, cam = G.cam, [, l, p] = G.party;
  ui.cine(true); for (const k of G.party) k.basePose = POSES.crouch;
  const ask = async (prompt, opts, right, wrong, who) => { for (;;) { const i = await ui.choice(prompt, opts, who); if (i === right) return G.audio.right(); G.audio.wrong(); await G.say(wrong[opts[i]]); } };
  // the thief comes in from the Dim Wing end
  V.setDisguise(true, 'thief'); V.root.visible = true; V.pos.set(0, 0, -34.6); V.root.rotation.y = 0; V.setPose(null);
  cam.cut([-4.6, 1.3, -18.4], [0, 1.6, -30], 52);
  await G.say(T.fin1);
  G.walk(V, 0, -31.5, 1.4);
  await G.wait(900);
  G.audio.clatter(14); G.audio.slam(); R.alarm.rotation.z = .25; cam.shake = .2;
  await G.say(T.fin2);
  cam.move([-3.4, 1.6, -15.6], [0, 1.2, -18.4], 1.2, 50);
  await G.walk(V, 0, -19.4, 2.6, [0, -18.4]); V.setPose('grab');
  m.basePose = null; m.setPose('reachUp'); await G.say(T.fin3);
  // DOWN it comes
  G.audio.slide(); await G.tween(.35, (k, lin) => { R.trap.position.y = 3.2 * (1 - lin * lin); });
  G.audio.slam(); G.audio.clunk(); cam.shake = .45; m.setPose(null); V.setPose('shock');
  R.duchess.visible = false; R.trapRope.visible = false;
  await G.say(T.fin4.slice(0, 1));
  // lights, and every star-lizard at once
  G.flag('lightsUp'); light(G, a); G.grade.uniforms.flash.value = .6; G.audio.eerie(); G.audio.setMood('magic');
  for (const k of G.party) k.basePose = null;
  m.pos.set(-1.8, 0, -16.4); l.pos.set(-2.6, 0, -16.0); p.pos.set(-1.2, 0, -15.8); l.stay = p.stay = true; for (const k of G.party) G.face(k, 0, -18.4);
  cam.cut([0, 6.4, -8], [0, 5.5, -26], 60); cam.move([2.6, 2.4, -12.4], [0, 1.4, -18.4], 4, 52);
  await G.say(T.fin4.slice(1));
  const crowd = { O: [-1.0, -14.8], gor: [1.4, -14.4], plum: [2.2, -15.2], bram: [-3.2, -14.2], lark: [.2, -13.8], crale: [-2.2, -13.4], la: [-3.6, -15.6] };
  for (const [k, [x, z]] of Object.entries(crowd)) { const q = place(G, k, x, z + 7, PI); G.walk(q, x, z, 3, [0, -18.4]); }
  await G.wait(1200);
  cam.move([1.6, 1.8, -12.6], [0, 1.4, -18], 1.4, 48); await G.say(T.fin5);
  await ask(T.finAsk, ['Mr. Bramley', 'Miss Lark', 'Mr. Crale', 'Mr. Pike'], 3, T.finWrong, 'Who is the thief?');
  // the hood comes off
  cam.move([.6, 1.9, -15.6], [0, 1.9, -18.4], 1.0, 40);
  await G.say(T.fin6.slice(0, 1));
  G.grade.uniforms.flash.value = .5; V.root.visible = false;
  const pk = place(G, 'pike3', 0, -18.4, 0); pk.setPose('shock'); G.audio.sting();
  await G.say(T.fin6.slice(1));
  await G.say(T.fin7);
  await ask(T.finAsk2, ['SUSPECT', 'CULPRIT', 'CAMOUFLAGE'], 1, T.finWrong2);
  // the crows give him away, and off comes the disguise
  cam.move([-1.8, 2.8, -12], [-6.2, 5.4, -8], 1.2, 46); G.audio.caw(4); R.roofCrows.visible = true;
  await G.say(T.fin8.slice(0, 2));
  cam.move([.6, 1.9, -15.4], [0, 1.9, -18.4], 1.0, 42); await G.say(T.fin8.slice(2, 3));
  G.grade.uniforms.flash.value = .7; cam.shake = .3; pk.root.visible = false; G.audio.sting();
  V.root.visible = true; V.pos.set(0, 0, -18.4); V.root.rotation.y = 0; V.setDisguise(false); V.setFace('rage'); V.setPose('rage');
  await G.say(T.fin8.slice(3));
  await G.say(T.fin9); G.brave(); G.clue('thief3');
  // the crows, with a chainsaw
  await G.say(T.fin10.slice(0, 1));
  const saw = chainsaw(); a.group.add(saw); const flock = Array.from({ length: 10 }, () => { const c = makeCrow(); c.scale.setScalar(1.5); c.userData.o = [rr(-.9, .9), rr(-.2, .5), rr(-.6, .6)]; a.group.add(c); return c; });
  const buzz = setInterval(() => G.audio.buzz(), 140);
  cam.cut([3.4, 2.4, -11.8], [0, 3.4, -20], 56);
  const fly = (from, to) => G.tween(2.2, k => { saw.position.lerpVectors(from, to, k); flock.forEach((c, i) => { c.position.copy(saw.position).add(V3(...c.userData.o)); c.position.y += .3 + Math.sin(G.t * 9 + i) * .08; c.lookAt(to); for (const w of c.userData.wings) w.rotation.z = w.userData.sg * Math.sin(G.t * 26 + i) * .9; }); });
  await fly(V3(0, 7.5, -30), V3(.9, 2.2, -18.4));
  await G.say(T.fin10.slice(1));
  await G.say(T.fin11.slice(0, 1));
  // sparks, and the cage falls apart
  const sparks = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), additive({ map: TEX.glow, color: 0xffc060, opacity: .9 })); sparks.position.set(.9, 1.6, -18.4); a.group.add(sparks);
  await G.tween(1.4, k => { sparks.quaternion.copy(G.camera.quaternion); sparks.scale.setScalar(.6 + Math.random() * .8); R.trap.rotation.z = k * .5; R.trap.position.x = k * 2.2; R.trap.position.y = -k * .4; });
  sparks.removeFromParent(); R.trap.visible = false; V.setPose('limp');
  await G.say(T.fin11.slice(1, 2));
  await G.tween(2.6, k => { V.pos.y = k * k * 9; V.pos.z = -18.4 - k * 6; saw.position.set(.3, V.pos.y + 2.4, V.pos.z); flock.forEach((c, i) => { c.position.copy(V.pos).add(V3(c.userData.o[0], 2.3 + c.userData.o[1], c.userData.o[2])); for (const w of c.userData.wings) w.rotation.z = w.userData.sg * Math.sin(G.t * 26 + i) * .9; }); });
  clearInterval(buzz); await G.say(T.fin11.slice(2));
  V.root.visible = false; V.pos.y = 0; V.setPose(null); saw.removeFromParent(); for (const c of flock) c.removeFromParent();
  // believed, at last
  cam.move([2.8, 1.8, -12.2], [-.6, 1.3, -15], 2, 50);
  await G.say(T.fin12);
  l.stay = p.stay = false;
  await ui.fade(true, 900); ui.fade(false, 600);
  await showComplete(G);
}
function chainsaw() {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(.32, .26, .5), new THREE.MeshStandardMaterial({ color: 0xe07a20, roughness: .5 }));
  const bar = new THREE.Mesh(new THREE.BoxGeometry(.06, .1, .9), new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: .3, metalness: .8 })); bar.position.z = .65;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.12, .025, 6, 12, PI), new THREE.MeshStandardMaterial({ color: 0x1a1a1a })); handle.position.set(0, .18, 0); handle.rotation.y = H;
  g.add(body, bar, handle); g.rotation.y = -.6; return g;
}

export async function showComplete(G) {
  const S = G.S, ui = G.ui;
  S.done = true; G.clue('mystery3'); G.save(); G.lock++; try { localStorage.setItem('tt-ch4', '1'); } catch { /* private browsing */ }
  document.body.classList.remove('talk', 'spotting'); ui.cine(false); ui.hud(false);
  G.audio.setMood('complete'); G.audio.womp();
  const r = await ui.complete(S, Math.max(1, Math.round(S.t / 60)), { c: T.complete, clue: 'mystery3', extra: `<div><b>3/3</b>nights survived</div>`, next: true, nextLabel: 'On to Chapter Four' });
  if (r === 'next') { G.lock--; return G.nextChapter(4); }                 // the finished save stays, so Chapter Four stays unlocked
  try { localStorage.removeItem('tt-save-ch3'); } catch { /* nothing to clear */ }
  location.reload();
}
