// chapter4.js — the story of Chapter Four, "Wailing Window House". Three days and three nights at a crooked lighthouse.
// Days: talk to people, open things, build things, explore outdoors with Hazel. Nights: sneak out past the wind-up marionette
// on the stairs (sneak.js: it can only catch you if it can see you; it also runs down, and salt water stops it).
// S.stage: 'd1' 'n1' 'd2' 'n2' 'd3' 'n3'. Rules worth knowing:
//   - ghosts cannot come indoors, so indoors is always safe; Hazel can, but only into big rooms (never TINY4);
//   - the Vanishing Reflector fools the marionette's glass eyes, but not ghosts (they feel warmth), and only while Presley is brave.
import * as THREE from 'three';
import { T4 as T } from './story4.js';
import { GADGETS } from './story.js';
import { makePerson, makeCrow, makeMarionette, POSES } from './characters.js';
import { watcher, setVanish, sparkle, scare as scareS, calm as calmS } from './sneak.js';
import { M4, makeGhost, OUT4, TINY4 } from './areas4.js';
import { rr, additive, lightPool, TEX } from './gfx.js';

const PI = Math.PI, H = PI / 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const has = (G, g) => G.S.gadgets.includes(g);
const night = G => G.S.stage[0] === 'n';
const NEXT = { d1: 'n1', n1: 'd2', d2: 'n2', n2: 'd3', d3: 'n3' };
const OPENS = 15;

// A new game of Chapter Four keeps the notebook's words and clues, and the Vanishing Reflector.
export const fresh = prev => ({ v: 1, area: 'lhall', spawn: 'start', flags: {}, words: [...(prev?.words || [])], clues: [...new Set([...(prev?.clues || []), 'house'])],
  junk: [], gadgets: ['reflector'], heart: 2, t: 0, done: false, stage: 'd1', opened: [] });

const LOOK = {
  ba: { s: 1.12, coat: 0xd8b030, coatD: 0x8a6a10, len: .9, hair: 0xd8d8d0, style: 'long', hat: 0x2a6a6a, hatKind: 'woolly', scarf: 0xa02a26, legs: 0x3a3a40, shoe: 'welly', shoeC: 0x2a3a2a, iris: 0x6a8aa8 },
  nan: { s: .84, skin: 0xecd0b8, coat: 0xa88ac8, coatD: 0x6a4a8a, len: 1, hair: 0xf0f0ea, style: 'bun', glasses: 0xd86a8a, apron: 0xe8d8a0, shoe: 'slipper', shoeC: 0xc86a8a, legs: 0x5a4a5a, iris: 0x5a7a9a },
};
const voices = { ba: [.85, .97], nan: [1.2, .98], hz: [1.4, 1.06], li: [.95, .92], dv: [.8, .98], bo: [.7, .85] };
function place(G, key, x, z, ry) { const p = (G.cast4 ||= {})[key] ||= makePerson(LOOK[key]); G.faceOf(p, key); G.addNpc(p); p.root.visible = true; p.go = null; p.setPose(null); p.pos.set(x, 0, z); p.root.rotation.y = ry; return p; }
const rot = (F, k, list) => list[(F[k] = (F[k] || 0) + 1) % list.length];
async function ask(G, prompt, opts, right, wrong, who) { for (;;) { const i = await G.ui.choice(prompt, opts, who); if (i === right) return G.audio.right(); G.audio.wrong(); await G.say(wrong); } }

// ---------- what to do next (Louis's hint and the goal line share this) ----------
function next(G) {
  const S = G.S, F = S.flags, id = G.area?.id, j = k => S.junk.includes(k), ready = g => !has(G, g) && GADGETS[g].parts.every(j);
  if (['rescue', 'speaker', 'printlight'].some(ready)) return 'invent';
  const bed = () => F.bedtime ? 'bed' : 'barnabyBed';
  switch (S.stage) {
    case 'd1': if (!F.nan1) return 'nan'; if (!has(G, 'rescue')) return !j('line') ? 'line' : 'anchor'; return F.rescued ? 'bed' : 'throw';
    case 'n1': if (F.hazel) return 'home'; return OUT4.includes(id) ? (id === 'jetty' ? 'jettyEnd' : 'toJetty') : 'sneakOut';
    case 'd2': if (!F.told2) return 'tell'; if (!F.nan2) return 'nan2'; if (!F.chest) return 'chest';
      if (!has(G, 'speaker')) { if (!j('foghorn')) return F.seaDoor ? 'foghorn' : 'seadoor'; return 'telescope'; }
      if (!has(G, 'printlight')) return 'shell'; if (!F.bucketFull) return 'bucket'; return bed();
    case 'n2': if (!F.prints) return 'prints'; if (!F.asked) return 'askGhost'; if (!F.heard) return F.seaDoorN ? 'cove' : 'seadoorN'; if (!F.bag) return 'bag'; return F.lisa ? 'home' : 'speak';
    case 'd3': if (!F.offer) return 'breakfast'; if (!F.wetSeen) return 'wet'; if (!F.bucketFull) return 'bucket'; return bed();   // telling Nan Tilly (nan3) is optional, to keep the chapter under an hour
    default: return 'lampdoor';
  }
}
export const hint = G => T.hints[next(G)];
function goal(G) { G.ui.setGoal(`${T.card[G.S.stage]}. ${T.goals[next(G)]}`); }
export function onInvent(G) { goal(G); hud(G); }
export function onCollect(G) { goal(G); }
export function onLouis(G) { if (G.scared) { calm(G, 'story'); return true; } }
export function hud(G) {
  const b = G.ui.btn, out = OUT4.includes(G.area?.id);
  b.squeak.hidden = true;
  b.vanish.hidden = !(night(G) && has(G, 'reflector') && (G.pat || out)); b.vanish.innerHTML = `<span class="big">\u2728</span>${G.vanish ? 'Reappear' : 'Vanish'}`;
  b.heart.hidden = !G.scared; b.heart.classList.toggle('glow', !!G.scared);
}
const scare = (G, i) => scareS(G, T.scared[i] + ' ' + T.tipCalm);
const calm = (G, how) => calmS(G, how, how === 'hug' ? T.hugBravo : T.storied[Math.random() * T.storied.length | 0]);
function vanish(G) {
  if (G.lock || !has(G, 'reflector')) return;
  if (!G.pat) return G.ui.toast(T.vanishGhost, 7000, true);              // outdoors: ghosts feel warmth, so it is no use
  if (G.vanish) { setVanish(G, false); return hud(G); }
  if (G.scared) return G.ui.toast(T.tipCalm, 6000, true);
  if (G.S.heart < 5) return G.ui.toast(T.vanishNoHeart, 7000, true);
  setVanish(G, true); G.audio.whoosh(); G.ui.toast(T.vanishOn, 5000); hud(G);
}

// ---------- day and night: night is dark blue and lamp-lit, and the children carry their own light ----------
function light(G, a) {
  const n = night(G), F = G.S.flags, out = OUT4.includes(a.id), dark = G.S.stage === 'n3' && !F.relit, R = a.refs;
  const base = a.base ||= { hemi: [...a.hemi], fog: [...a.fog] };
  if (out) { a.hemi = n ? [0x6c88dc, 0x141c38, 1.1] : base.hemi; a.fog = n ? [0x0a1226, .03] : base.fog; M4.sky.color.set(a.fog[0]); }
  else if (a.id !== 'cottage') { a.hemi = n ? [0x6078c0, 0x161c30, .95] : base.hemi; a.fog = n ? [0x0c1222, .028] : base.fog; }
  M4.glass.color.set(n ? 0x2c406c : 0x8fa4c0); M4.rock.color.set(n ? 0x56607a : 0x7a8490); M4.sand.color.set(n ? 0x8a8098 : 0xc8b48c);   // moonlit ground
  for (const l of a.lights) l.mult = out ? (n ? 1 : .3) : (n && a.id !== 'cottage' ? .4 : 1);
  if (R.beam) R.beam.visible = R.lampOn.visible = !dark;
  if (R.lens) { R.lens.visible = !dark; R.lampLight.on = !dark; }
  if (R.ship) R.ship.visible = n && (!!F.hazel || a.id === 'jetty');
  G.scene.fog.color.set(a.fog[0]); G.scene.fog.density = a.fog[1]; G.rig.setArea(a);
  G.lantern.intensity = n ? (out ? 6.5 : 4.5) : 3.2; G.lantern.distance = n ? 9 : 8;   // night: moonlit blue and lamp pools, with enough lantern to keep Malina and the paths clear G.lantern.color.set(n && has(G, 'printlight') ? 0xe8ffd8 : 0xffe8c8);
  G.audio.setMood(a.id === 'cottage' ? 'seacosy' : n ? 'seanight' : 'sea');
}
async function sleep(G) {
  const S = G.S; G.lock++;
  await G.ui.fade(true, 900);
  S.stage = NEXT[S.stage]; S.flags.bedtime = 0; G.save();
  G.setArea('bunk', 'start'); G.lock--;
  await G.wait(400); G.ui.fade(false, 1200);
}

// ---------- the ghosts: Hazel, her mother, and two of the crew ----------
function ghosts(G) {
  const mk = (key, o) => { const g = makeGhost(o); g.update(0, 0); G.ui.faces[key] = G.thumb(g.root, [.35 * g.s, 1.6 * g.s + .25, 1.8 * g.s], [0, 1.5 * g.s + .25, 0], 30, 0x0c1828); G.scene.add(g.root); return g; };
  const gh = G.gh ||= { hz: mk('hz', { s: .72, heart: 0xffd070, plaits: true }), li: mk('li', { s: 1.3, heart: 0xfff0c0, hat: true }), A: mk('bo', { s: 1.05, heart: 0x9fe0ff }), B: mk('bo2', { s: 1.1, heart: 0xa0ffc0 }) };
  const S = G.S, F = S.flags, id = G.area.id, m = G.malina.pos, hz = gh.hz;
  for (const g of Object.values(gh)) { g.root.visible = false; g.follow = false; g.pos.y = 0; g.i = 0; }
  // Hazel comes along outdoors, and by day into the big rooms. Never into a tiny one.
  if (F.hazel && S.stage !== 'n3' && !TINY4.includes(id) && (OUT4.includes(id) || !night(G))) { hz.root.visible = hz.follow = true; hz.pos.set(m.x + .8, 0, m.z + 1.4); }
  if (F.hazel && TINY4.includes(id) && !night(G) && !F['tiny_' + id]) { G.flag('tiny_' + id); G.ui.toast(T.hazelTiny, 5000); }
  G.thinkers.push({ obj: hz, y: 1.6, text: T.thoughts.hz });
  G.act({ get x() { return hz.pos.x; }, get z() { return hz.pos.z; }, r: 1.15, last: true, label: 'Talk to Hazel', when: () => hz.root.visible && hz.follow, run: () => G.say(rot(F, 'hzN', T.hazelChat)) });
  G.tick(dt => {
    for (const g of Object.values(gh)) if (g.root.visible) g.update(dt, G.t, G.camera, m);
    if (hz.root.visible && hz.follow) { const tr = G.trail, tg = tr[Math.max(0, tr.length - 13)] || m, k = Math.min(1, dt * 2.2); hz.pos.x += (tg.x + .6 - hz.pos.x) * k; hz.pos.z += (tg.z - hz.pos.z) * k; }
  });
  return gh;
}

// ---------- entering any room ----------
export function enter(G, id) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina, V = G.villain;
  G.speed = OUT4.includes(id) ? 4.4 : 3.5; G.poi = null; G.chase = null; G.pat = null; G.scared = false; G.hid = false; G.office = null;   // the shore is big: walk it a bit quicker
  setVanish(G, false); ui.timer(null); G.presley.setFace('happy'); m.setFace('calm'); ui.voices = voices;
  ui.on('vanish', () => vanish(G)); ui.on('heart', () => calm(G, 'hug')); ui.on('squeak', () => {});
  V.setDisguise(true, 'diver'); V.setFace('sly');
  if (!ui.faces.dv) { V.root.visible = true; G.faceOf(V, 'dv'); V.root.visible = false; }
  G.thinkers = [{ obj: G.louis, y: 1.75, text: T.thoughts.L }, { obj: m, y: 1.9, text: T.thoughts.M }];
  ghosts(G); light(G, a);
  for (const d of a.doors) { d.d.set(0); d.d.target = 0; G.act({ x: d.x, z: d.z, r: 1.35, label: () => d.to === 'lamp' && S.stage === 'n3' ? 'Try the Lamp Room door' : 'Go to ' + T.places[d.to], run: () => door(G, d) }); }
  for (const [ar, x, z, label, text] of T.looks) if (ar === id) G.act({ x, z, r: 1.4, label, run: async () => { if (label.includes('bell')) G.audio.bell(.5); await G.say(text); } });
  for (const o of a.opens || []) { o.set(0); G.act({ x: o.x, z: o.z, r: 1.3, label: T.opens[o.key]?.[0] || { chest: 'Open the sea chest', wardrobe: 'Open the wardrobe', drybag: 'Open the yellow bag' }[o.key], run: () => openIt(G, o) }); }
  ({ lhall, stairs, bunk, guest, lamp, cottage, rocks, jetty, cove })[id](G);
  if (!F['card' + S.stage] && F.intro4) { G.flag('card' + S.stage); ui.toast(T.card[S.stage] + '. ' + T.cardSub[S.stage], 4500); }
  hud(G); goal(G);
}
async function door(G, d) {
  const S = G.S, F = S.flags, hz = G.gh.hz, from = G.area.id;
  if (d.to === 'cove' && !(S.stage === 'n2' ? F.seaDoorN : F.seaDoor)) {    // bolted on the far side: Hazel walks through and pulls the lever
    G.audio.rattle();
    if (!hz.root.visible) return G.say(T.seaDoorLocked);
    hz.follow = false; await G.say((F.seaDoor ? T.seaDoorAgain : T.seaDoorAsk).slice(0, 2));
    await G.tween(1.1, k => { hz.pos.x += (d.x - 1.6 - hz.pos.x) * k; hz.pos.z += (d.z - hz.pos.z) * k; }); hz.root.visible = false; G.audio.clunk(); await G.wait(500); G.audio.creak(.6);
    await G.say((F.seaDoor ? T.seaDoorAgain : T.seaDoorAsk).slice(2)); G.flag('seaDoor'); if (S.stage === 'n2') G.flag('seaDoorN'); G.brave(); goal(G);
  }
  if (d.to === 'lamp' && S.stage === 'n3') return finale(G);
  if (d.to === 'lamp' && night(G)) { G.audio.rattle(); return G.say(T.lampLocked); }
  d.d.target = 1; G.audio.door(); await G.wait(500);
  await G.goto(d.to, from);
}
// Anything that looks as if it opens, opens, and has something inside.
async function openIt(G, o) {
  const S = G.S, F = S.flags, k = o.key; let lines = T.opens[k]?.[1], mar = null;
  if (k === 'wardrobe' && !F.wardKey) { G.audio.rattle(); G.flag('wardSeen'); return G.say(T.wardrobeLocked); }
  G.audio.creak(.5); await G.tween(.6, t => o.set(t));
  if (k === 'chest') {
    lines = !F.rescued ? T.chestNone : night(G) ? T.chestNight : T.chestDay;
    if (lines === T.chestDay) { mar = G.mar ||= makeMarionette(); if (!G.npcs.includes(mar)) G.addNpc(mar); mar.root.visible = true; mar.pos.set(-.3, .62, -4.3); mar.root.rotation.y = 0; mar.setPose('limp'); if (!F.chest) { G.flag('chest'); G.clue('chest'); G.brave(); } }
  }
  if (k === 'wardrobe') { lines = T.wardrobe; G.clue('wardrobe'); }
  if (k === 'drybag') { lines = F.heard ? T.bag : T.bagDay; if (F.heard && !F.bag) { G.flag('bag'); G.clue('mystery4'); G.brave(); } }
  await G.say(lines);
  if (!S.opened.includes(k) && lines !== T.chestNone && lines !== T.chestNight && lines !== T.bagDay) { S.opened.push(k); G.save(); if (S.opened.length % 5 === 0) G.brave(); }
  await G.tween(.4, t => o.set(1 - t)); if (mar) { mar.root.visible = false; mar.pos.y = 0; } goal(G);
}

// =====================================================================================================
// THE ROUND ROOM
// =====================================================================================================
function lhall(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, V = G.villain;
  R.prints.opacity = S.stage === 'd3' && F.offer ? .45 : 0;
  if (!night(G)) {
    const ba = place(G, 'ba', -2.7, -2.9, H); G.thinkers.push({ obj: ba, y: 2.5, text: T.thoughts.ba });
    G.act({ x: -2.1, z: -2.9, r: 1.6, label: 'Talk to Cousin Barnaby', run: async () => {
      G.face(ba, G.malina.pos.x, G.malina.pos.z);
      if (S.stage === 'd2' && !F.told2) { await G.say(T.told2); G.flag('told2'); G.brave(); }
      else if (next(G) === 'barnabyBed') { await G.say(S.stage === 'd3' ? T.barnabyBed3 : T.barnabyBed); G.flag('bedtime'); }
      else await G.say(rot(F, 'baN', T.barnabyChat));
      ba.root.rotation.y = H; goal(G);
    } });
    const dv = S.stage === 'd1' && F.rescued ? [-2.6, -7.0, H] : S.stage === 'd3' && !F.offer ? [1.5, -5.6, PI + .6] : null;
    if (dv) diverAt(G, ...dv);
  }
  if (!F.intro4) G.trigs.push({ when: () => true, run: () => G.run(intro) });
  if (S.stage === 'd3' && !F.offer) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam; ui.cine(true); cam.cut([-1.6, 1.9, -1.8], [.8, 1.4, -5.2], 50); await G.say(T.offer.slice(0, 7));
    await G.walk(V, 0, -8.2, 2.4); V.root.visible = false; R.prints.opacity = .45; await G.say(T.offer.slice(7)); G.flag('offer'); G.brave(); cam.release(); ui.cine(false); goal(G);
  }) });
  G.act({ x: 0, z: -2.2, r: 1.5, label: 'Look at the wet footprints', when: () => S.stage === 'd3' && F.offer && !F.wetSeen, run: async () => { await G.say(T.wet); G.flag('wetSeen'); G.clue('wet'); G.brave(); goal(G); } });

  async function intro() {
    const cam = G.cam, [m, l, p] = G.party, ba = G.cast4.ba;
    ui.cine(true); m.pos.set(0, 0, -2.2); l.pos.set(-.8, 0, -1.9); p.pos.set(.8, 0, -1.8); l.stay = p.stay = true; for (const k of G.party) k.root.rotation.y = PI;
    cam.cut([1.8, 3.0, -.7], [-1.4, 1.2, -6.5], 56); cam.move([1.2, 2.0, -1.0], [-1.6, 1.4, -4.2], 6, 52); await G.say(T.intro.slice(0, 3));
    G.face(ba, 0, -2.2); cam.move([-.4, 1.7, -1.6], [-2.7, 1.7, -2.9], 1.4, 44); await G.say(T.intro.slice(3, 7));
    G.face(ba, -6, -2.9); G.audio.thunder(.2); await G.say(T.intro.slice(7, 8)); G.face(ba, 0, -2.2); await G.say(T.intro.slice(8));
    ba.root.rotation.y = H; l.stay = p.stay = false; cam.release(); ui.cine(false); G.flag('intro4'); G.flag('cardd1'); G.clue('house'); ui.toast(T.tipOut, 9000, true); goal(G);
  }
}
// the "diver", standing about in his flippers; you can talk to him
function diverAt(G, x, z, ry) {
  const V = G.villain, F = G.S.flags; V.root.visible = true; V.pos.set(x, 0, z); V.root.rotation.y = ry; V.setPose(null); V.lookOverride = null;
  G.thinkers.push({ obj: V, y: 2.6, text: T.thoughts.dv, seen: () => { if (!F.bonusDiver) { G.flag('bonusDiver'); G.afterMind.push(() => G.say(T.bonusDiver)); } } });
  G.act({ x: x + Math.sin(ry) * .7, z: z + Math.cos(ry) * .7, r: 1.5, label: 'Talk to the diver', when: () => V.root.visible, run: () => G.say(rot(F, 'dvN', T.diverChat)) });
}

// =====================================================================================================
// THE WINDING STAIRS, and the thing that ticks on them at night
// =====================================================================================================
function stairs(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui;
  R.printsUp.opacity = R.printsDown.opacity = (S.stage === 'n2' && F.prints) || S.stage === 'n3' ? .8 : 0;
  G.act({ x: R.printsAt.x, z: R.printsAt.z, r: 2.2, label: 'Shine the Footprint light', when: () => S.stage === 'n2' && !F.prints && has(G, 'printlight'), run: async () => {
    G.malina.setPose('hold'); await G.tween(1.2, k => { R.printsUp.opacity = R.printsDown.opacity = k * .85; }); await G.say(T.prints); G.malina.setPose(null);
    G.flag('prints'); G.clue('prints4'); G.brave(); goal(G);
  } });
  if (night(G)) marionette(G);
}
function marionette(G) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina, z0 = S.stage === 'n3' ? -15 : -3.5, z1 = -27;
  const mar = G.mar ||= makeMarionette(); G.addNpc(mar); mar.root.visible = true; mar.setPose(null); mar.pos.y = 0;
  if (F.seized === S.stage) { mar.pos.set(.5, 0, -14); mar.setPose('limp'); return; }             // splashed earlier tonight: it stays stopped
  const far = Math.abs(m.pos.z - z0) > Math.abs(m.pos.z - z1) ? z0 : z1;
  mar.pos.set(0, 0, far); mar.root.rotation.y = far === z0 ? 0 : PI;                                // its back to you, to begin with
  const P = G.pat = { to: far, pause: -2, grace: 3, wound: rr(13, 17), down: 0, tick: 0, scareT: rr(14, 20), mar, z0, z1 };
  const eyes = P.eyes = watcher(G, mar, { y: 1.5, range: 6.5, onNotice: () => { if (!F.tipEyes4) { G.flag('tipEyes4'); ui.toast(T.tipMar, 9000, true); } } });
  G.thinkers.push({ obj: mar, y: 1.3, text: T.thoughts.mar, range: 30 });
  G.act({ get x() { return mar.pos.x; }, get z() { return mar.pos.z; }, r: 4.5, label: 'Splash it with salt water', when: () => G.pat === P && !!F.bucketFull, run: async () => {
    G.pat = null; eyes.reset(); setVanish(G, false); G.face(m, mar.pos.x, mar.pos.z); m.setPose('aim'); G.audio.splash(); mar.setPose('limp'); await G.say(T.splash); m.setPose(null);
    F.bucketFull = 0; G.flag('seized', S.stage); G.brave(); for (const p of G.party) p.basePose = null; hud(G); goal(G);
  } });
  if (S.stage === 'n1' && !F.marSeen) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam; ui.cine(true); cam.cut([m.pos.x * .4, 1.6, m.pos.z + (far < m.pos.z ? 1.5 : -1.5)], [0, .8, far], 40); await G.say(T.marFirst.slice(0, 2));
    P.down = 6; P.wound = 0; mar.setPose('limp'); await G.say(T.marFirst.slice(2)); cam.release(); ui.cine(false); G.flag('marSeen'); G.clue('ticking'); ui.toast(T.tipMar, 11000, true);
    if (has(G, 'reflector')) setTimeout(() => ui.toast(T.tipVanish, 9000, true), 12000);
  }) });
  else if (F.bucketFull && !F.tipSplash) { G.flag('tipSplash'); setTimeout(() => ui.toast(T.splashTip, 9000, true), 3000); }
  G.tick(dt => {
    sparkle(G);
    if (G.lock || ui.talking || ui.panelOpen || G.pat !== P) return;
    P.grace -= dt;
    const h = a.hides.find(h => dist(h, m.pos) < .85);
    if (!!h !== G.hid) { G.hid = !!h; for (const p of G.party) p.basePose = h ? POSES.crouch : null; if (h) ui.toast('Shh. Hidden.', 2000); }
    if (P.down > 0) {                                                       // run down: it stands still and sees nothing, until it winds itself up again
      if ((P.down -= dt) <= 0) { P.wound = rr(13, 17); mar.setPose(null); G.audio.rattle(); }
      eyes.update(dt, true); return;
    }
    if ((P.wound -= dt) <= 0) { P.down = 8; mar.setPose('limp'); G.audio.clunk(); if (!F.tipDown) { G.flag('tipDown'); ui.toast('The ticking has stopped. It has <b>run down</b>. Go now!', 5000, true); } return; }
    if ((P.tick -= dt) <= 0) { P.tick = .55; G.audio.tick(Math.max(.12, 1 - dist(mar.pos, m.pos) / 24)); }   // you always hear it before you see it
    const dz = P.to - mar.pos.z, d = Math.abs(dz);
    if (eyes.k > .15) G.turnTo(mar.root, m.pos.x - mar.pos.x, m.pos.z - mar.pos.z, dt, 1.5);
    else if (d > .2) { mar.pos.z += Math.sign(dz) * Math.min(d, .9 * dt); G.turnTo(mar.root, 0, dz, dt, 3); }
    else if ((P.pause += dt) > 2) { P.pause = 0; P.to = P.to === z0 ? z1 : z0; }
    if (G.vanish) { P.scareT -= dt; if (dist(mar.pos, m.pos) < 2.2) scare(G, 0); else if (P.scareT < 0) { P.scareT = rr(14, 20); G.audio.thunder(.2); scare(G, 1); } }
    if (eyes.update(dt, G.hid || G.vanish || G.noSee || P.grace > 0)) { eyes.reset(); G.run(async () => {   // rare, fair and short: back to the bunk room, nothing lost
      G.audio.clatter(6); G.face(mar, m.pos.x, m.pos.z); m.setFace('shock'); G.presley.setFace('worried'); await G.say(T.caughtMar); await G.goto('bunk', 'start');
    }); }
  });
}

// =====================================================================================================
// THE SMALL ROOMS
// =====================================================================================================
function bunk(G) {
  const R = G.area.refs, S = G.S, F = S.flags;
  G.act({ x: R.beds.x, z: R.beds.z, r: 1.8, label: 'Go to bed', run: async () => {
    const k = next(G);
    if (k === 'bed' || k === 'home') return sleep(G);
    return G.say(S.stage === 'n3' ? T.wake3.slice(3) : night(G) ? T.bedNight : T.bedNotYet);
  } });
  const scene = { n1: T.wake1, d2: T.morning2, n2: T.wake2, d3: T.morning3, n3: T.wake3 }[S.stage];
  if (scene && !F['wake' + S.stage]) G.trigs.push({ when: () => true, run: () => G.run(async () => { if (night(G)) for (let i = 0; i < 4; i++) setTimeout(() => G.audio.tick(.5), i * 550); await G.say(scene); G.flag('wake' + S.stage); goal(G); }) });
  if (night(G) && F.seized !== S.stage) { let t = 0; G.tick(dt => { if ((t -= dt) < 0) { t = .55; G.audio.tick(.18); } }); }       // through the door: tick, tick, tick
}
function guest(G) { const S = G.S, F = S.flags; if (S.stage === 'd3' && F.offer) diverAt(G, 1.2, -1.6, PI); }
function lamp(G) { const R = G.area.refs, S = G.S; if (S.stage !== 'd1' && !night(G)) G.addPickup('telescope', ...R.scope, { y: .9 }); }
function cottage(G) {
  const R = G.area.refs, S = G.S, F = S.flags, [x, z] = R.nan, nan = place(G, 'nan', x, z, -2.2);
  G.thinkers.push({ obj: nan, y: 1.9, text: T.thoughts.nan }, { obj: { x: 2.45, y: 0, z: -1.2 }, y: 1, text: 'Hat. Why hat. Sleep.' });
  G.act({ x: x - .6, z: z + .5, r: 1.7, label: 'Talk to Nan Tilly', run: async () => {
    G.face(nan, G.malina.pos.x, G.malina.pos.z);
    if (night(G)) { await G.say(T.nanNight); if (G.S.heart < 5) G.brave(); }
    else if (S.stage === 'd1' && !F.nan1) { await G.say(T.nan1); await ask(G, T.nanAsk, ['CAMOUFLAGE', 'BEACON', 'NOCTURNAL'], 1, T.nanWrong, 'Nan Tilly asks\u2026'); await G.say(T.nanRight); G.flag('nan1'); G.brave(); await G.collect('corks'); }
    else if (S.stage === 'd2' && !F.nan2) { await G.say(T.nan2); await ask(G, T.nanAsk2, ['CORRODE', 'SALVAGE', 'BEACON'], 0, T.nanWrong2, 'Nan Tilly asks\u2026'); await G.say(T.nanRight2); G.flag('nan2'); G.flag('bucket'); G.brave(); await G.collect('lantern'); }
    else if (S.stage === 'd3' && F.offer && !F.nan3) { await G.say(T.nan3); G.flag('nan3'); G.brave(2); }
    else await G.say(rot(F, 'nanN', T.nanLater));
    goal(G);
  } });
}

// =====================================================================================================
// OUTDOORS
// =====================================================================================================
function rocks(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina, gh = G.gh, n = night(G);
  R.prints.opacity = (S.stage === 'n2' && F.prints) ? .8 : 0;
  if (S.stage === 'd1') G.addPickup('anchor', ...R.anchor);
  if (F.nan2) G.addPickup('shell', ...R.shell);
  G.act({ x: R.pool.x, z: R.pool.z, r: 1.6, label: 'Fill the bucket', when: () => F.bucket && !F.bucketFull, run: async () => { G.audio.splash(); await G.say(T.bucket); G.flag('bucketFull'); goal(G); } });
  if (S.stage === 'd2') diverAt(G, 9.4, -20.4, 2.4);
  if (S.stage === 'd1' && F.nan1 && !F.wreck) G.trigs.push({ when: () => true, run: () => G.run(async () => {
    const cam = G.cam; ui.cine(true); G.audio.thunder(.1); cam.cut([4.5, 2.2, -8.5], [12, 2.5, -24], 55); const ba = place(G, 'ba', 2.5, -12, 0); G.walk(ba, 6, -13.5, 3.5, [14, -20]);
    await G.say(T.wreck); ba.root.visible = false; cam.release(); ui.cine(false); G.flag('wreck'); goal(G);
  }) });
  if (S.stage === 'n3' && F.relit && !S.done) return G.trigs.push({ when: () => true, run: () => G.run(() => finale2(G)) });
  if (!n) return;
  // the crew drift about the rocks at night. Until Hazel is your friend, keep out of their way.
  const crew = [[gh.A, R.ghostA, .85], [gh.B, R.ghostB, .7]]; let wail = 3;
  for (const [g, route] of crew) { g.root.visible = true; g.pos.set(route[0][0], 0, route[0][1]); g.i = 1; }
  G.thinkers.push({ obj: gh.A, y: 2.2, text: 'Which waaay\u2026 is hoooome\u2026' });
  if (!F.ghostsSeen) G.trigs.push({ when: () => true, run: () => G.run(async () => { const cam = G.cam; ui.cine(true); cam.cut([-3.4, 2.0, -8.2], [1, 1.4, -15], 52); G.audio.wail(1); await G.say(T.ghostsFirst); cam.release(); ui.cine(false); G.flag('ghostsSeen'); ui.toast(T.tipGhosts, 11000, true); }) });
  G.act({ get x() { return gh.B.pos.x; }, get z() { return gh.B.pos.z; }, r: 2.6, label: 'Ask the ghost (Hazel will help)', when: () => gh.hz.root.visible, run: async () => {
    if (S.stage === 'n2' && F.prints && !F.asked) { await G.say(T.askGhost); G.flag('asked'); G.brave(); goal(G); } else await G.say(rot(F, 'boN', T.crewChat));
  } });
  G.tick(dt => {
    if (G.lock || ui.talking || ui.panelOpen) return;
    for (const [g, route, sp] of crew) {
      const tg = route[g.i % route.length], dx = tg[0] - g.pos.x, dz = tg[1] - g.pos.z, d = Math.hypot(dx, dz);
      if (d < .3) g.i++; else { g.pos.x += dx / d * sp * dt; g.pos.z += dz / d * sp * dt; }
      if (!F.hazel && !G.noSee && dist(g.pos, m.pos) < 1.2) return G.run(async () => { G.audio.wail(1); G.grade.uniforms.flash.value = .5; G.presley.setFace('worried'); await G.say(T.chilled); await G.goto('rocks', 'lhall'); });   // short and fair: back to the door
    }
    if ((wail -= dt) < 0) { wail = rr(6, 11); G.audio.wail(Math.max(.15, 1 - Math.min(dist(gh.A.pos, m.pos), dist(gh.B.pos, m.pos)) / 16)); }
  });
}
function rod(a, b, mat) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1, 5), mat), d = b.clone().sub(a), len = d.length(); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.scale.y = len; return m; }
function jetty(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina, V = G.villain, gh = G.gh, cam = G.cam;
  if (S.stage === 'd1') G.addPickup('line', ...R.line);
  R.hook.visible = !F.wardKey;
  if (S.stage === 'd1' && F.wreck && !F.rescued) { V.root.visible = true; V.pos.set(5.2, .85, -24.4); V.root.rotation.y = -1.2; V.setPose('cheer'); V.lookOverride = null; }
  G.act({ x: R.end.x, z: R.end.z, r: 1.8, label: 'Throw the Rescue line', when: () => S.stage === 'd1' && F.wreck && has(G, 'rescue') && !F.rescued, run: async () => {
    ui.cine(true); const [, l, p] = G.party; m.pos.set(.6, 0, -28.6); G.face(m, 5.2, -24.4); cam.cut([-1.6, 2.3, -30.4], [3.6, 1, -25.6], 52); m.setPose('reachUp'); G.audio.whoosh();
    const rope = rod(V3(.8, 1.3, -28.4), V3(5.0, 1.5, -24.6), M4.rope); a.group.add(rope); const full = rope.scale.y; await G.tween(.8, k => { rope.scale.y = full * k; });
    G.audio.clunk(); await G.say(T.rescue.slice(0, 2)); m.setPose(null);
    V.setPose(null); await G.tween(2.2, k => { V.pos.set(5.2 - k * 4.4, .85 * (1 - k), -24.4 - k * 3.4); G.face(V, 0, -28); }); rope.removeFromParent(); G.audio.splash();
    const ba = place(G, 'ba', -.8, -26, PI); cam.move([-.4, 1.8, -24.6], [.8, 1.6, -27.8], 1.4, 46); G.face(V, 0, -26);
    await G.say(T.rescue.slice(2)); G.flag('rescued'); G.clue('diver'); G.brave(2);
    await ui.fade(true, 700); l.stay = p.stay = false; cam.release(); ui.cine(false); G.setArea('lhall', 'stairs'); ui.fade(false, 900); await G.say(T.supper); goal(G);
  } });
  G.act({ x: 1.3, z: -28.4, r: 1.5, label: 'Ask Hazel to fetch the key', when: () => gh.hz.root.visible && gh.hz.follow && !F.wardKey && !(S.stage === 'n2' && !F.lisa && F.bag), run: async () => {
    const hz = gh.hz; hz.follow = false; await G.say(T.keyAsk.slice(0, 2)); await G.tween(1.2, k => { hz.pos.set(1.3 + k * 1.1, 0, -28.6 - k * .6); }); R.hook.visible = false; G.audio.pickup(); await G.tween(1.0, k => { hz.pos.set(2.4 - k * 1.1, 0, -29.2 + k * .6); });
    await G.say(T.keyAsk.slice(2)); hz.follow = true; G.flag('wardKey'); ui.toast('Hazel fetched the <b>wardrobe key</b>. The wardrobe is in the Guest Room.', 7000, true);
  } });
  if (S.stage === 'n1') {
    const ba = place(G, 'ba', 0, -27.6, PI); ba.setPose('cheer');
    if (!F.hazel) G.trigs.push({ when: () => m.pos.z < -20.5, run: () => G.run(async () => {
      const hz = gh.hz, [, l, p] = G.party; ui.cine(true); cam.cut([-1.3, 1.9, -19.4], [0, 1.6, -30], 46); await G.say(T.jettyN1.slice(0, 2)); G.audio.wail(.8); await G.say(T.jettyN1.slice(2, 4));
      R.ship.visible = true; cam.move([-.6, 2.6, -24], [-1, 3.4, -38], 3, 60); await G.say(T.jettyN1.slice(4, 5));
      hz.pos.set(m.pos.x + 1.1, 0, m.pos.z - .5); hz.root.visible = true; cam.cut([m.pos.x - 1.2, 1.5, m.pos.z - 2.6], [m.pos.x + .8, 1.0, m.pos.z - .3], 44); G.audio.squeak(1); for (const k of G.party) { k.setPose('shock'); G.face(k, hz.pos.x, hz.pos.z); }
      await G.say(T.jettyN1.slice(5, 7)); for (const k of G.party) k.setPose(null); await G.say(T.jettyN1.slice(7));
      await ask(G, T.hazelAsk, ['EERIE', 'BEACON', 'TRANSLUCENT'], 2, T.hazelWrong, 'Hazel asks\u2026'); await G.say(T.hazelRight);
      hz.follow = true; l.stay = p.stay = false; cam.release(); ui.cine(false); G.flag('hazel'); G.clue('hazel'); G.brave(); ui.toast(T.tipHazel, 11000, true); goal(G);
    }) });
  }
  G.act({ x: R.end.x, z: R.end.z, r: 1.8, label: 'Use the Ghost-speaker', when: () => S.stage === 'n2' && !!F.bag && !F.lisa && has(G, 'speaker'), run: async () => {
    const li = gh.li; ui.cine(true); m.pos.set(0, 0, -28.6); G.face(m, 0, -40); m.setPose('hold'); cam.cut([1.8, 1.9, -26.2], [-.4, 2.2, -33], 50); G.audio.bell(.4); await G.say(T.speak.slice(0, 2));
    li.pos.set(0, -2.4, -32.4); li.root.visible = true; G.audio.wail(1); cam.shake = .25; await G.tween(1.8, k => { li.pos.y = -2.4 + k * 2.6; }); await G.say(T.speak.slice(2, 5));
    cam.move([1.4, 1.7, -27.4], [-.2, 1.6, -31.6], 1.6, 46); await G.say(T.speak.slice(5));
    await ask(G, T.lisaAsk, ['CAMOUFLAGE', 'QUARANTINE', 'CLAUSTROPHOBIA'], 2, T.lisaWrong); await G.say(T.lisaRight);
    await G.tween(1.6, k => { li.pos.y = .2 - k * 2.6; }); li.root.visible = false; m.setPose(null); cam.release(); ui.cine(false); G.flag('lisa'); G.clue('lisa'); G.brave(); goal(G);
  } });
}
function cove(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina, V = G.villain;
  if (S.stage !== 'd1') G.addPickup('foghorn', ...R.horn);
  R.crows ||= (() => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = makeCrow(); c.position.set(4.5 + i * .42, 1.36 - Math.abs(i - 1.5) * .12, -7.5 + (i % 2) * .2); c.rotation.y = PI + rr(-.4, .4); g.add(c); } a.group.add(g); return g; })();
  R.crows.visible = S.stage === 'n2' && !F.heard;
  if (S.stage === 'n2' && !F.heard) {
    V.root.visible = true; V.pos.set(4.8, 0, -9.6); V.root.rotation.y = 0; V.setPose('akimbo'); V.lookOverride = null;
    G.trigs.push({ when: () => dist(m.pos, R.listen) < 6.5, run: () => G.run(async () => {
      const cam = G.cam; ui.cine(true); for (const k of G.party) k.basePose = POSES.crouch; cam.cut([m.pos.x + .6, 1.3, m.pos.z + 1.6], [4.9, 1.6, -9], 40); G.audio.caw(2);
      await G.say(T.heard.slice(0, 4)); V.setPose('rage'); await G.say(T.heard.slice(4, 6)); V.setPose(null);
      cam.move([m.pos.x + 1.4, 1.8, m.pos.z + 2.2], [6, 1.2, -12], 1.6, 50); await G.walk(V, 7.4, -13.4, 2.6); await G.walk(V, 10.4, -18, 3.2); V.root.visible = false; R.crows.visible = false; G.audio.flap(8);
      await G.say(T.heard.slice(6)); for (const k of G.party) k.basePose = null; cam.release(); ui.cine(false); G.flag('heard'); G.clue('plan'); G.brave(); goal(G);
    }) });
  }
}

// =====================================================================================================
// THE WORST NIGHT. Part one, on the stairs: talking Hazel through the door. Part two, on the rocks: everything else.
// =====================================================================================================
async function finale(G) {
  const a = G.area, ui = G.ui, cam = G.cam, [m, l, p] = G.party, hz = G.gh.hz, mar = G.mar;
  ui.cine(true); G.pat = null; setVanish(G, false); if (mar) { mar.mark && (mar.mark.visible = false); mar.root.visible = false; } for (const k of G.party) k.basePose = null;
  m.pos.set(0, 0, -28.2); l.pos.set(-.9, 0, -27.6); p.pos.set(.9, 0, -27.5); l.stay = p.stay = true; for (const k of G.party) G.face(k, 0, -31);
  cam.cut([2.5, 2.3, -24.4], [-.2, 1.2, -29.6], 50); G.audio.rattle(); await G.say(T.fin1.slice(0, 3));
  hz.root.visible = true; hz.follow = false; hz.pos.set(-1.8, 0, -21); G.audio.wail(.4); await G.tween(1.6, k => { hz.pos.z = -21 - k * 6.6; }); for (const k of G.party) G.face(k, hz.pos.x, hz.pos.z);
  await G.say(T.fin1.slice(3)); cam.move([1.6, 1.7, -25.6], [-1.2, 1.1, -28.4], 1.4, 44);
  // the heart meter is Hazel's tonight
  let k = .1; ui.setHeart(k); ui.toast(T.heartHazel, 6000, true);
  for (const q of T.talk) {
    for (;;) { const i = await ui.choice(q.q, q.opts, q.who); if (i === q.right) break; G.audio.wrong(); k = Math.max(.05, k - .06); ui.setHeart(k); await G.say(q.no); }
    G.audio.right(); k = Math.min(1, k + .18); ui.setHeart(k, true); G.audio.heartbeat(); await G.say(q.yes);
  }
  ui.setHeart(1, true); for (const q of G.party) G.face(q, 0, -31);
  await G.say(T.fin2.slice(0, 1)); cam.move([2.0, 1.8, -25.2], [0, 1.2, -29.8], 1.2, 46); await G.tween(1.5, t => { hz.pos.set(-1.8 + t * 1.8, 0, -27.6 - t * 2.6); }); hz.root.visible = false;
  await G.say(T.fin2.slice(1));
  const glow = lightPool(0xffe0a0, 2.6, 0); glow.position.set(0, .06, -29.2); a.group.add(glow); G.audio.eerie(); await G.tween(1.8, t => { glow.material.opacity = t * .95; });
  G.grade.uniforms.flash.value = .8; G.audio.setMood('magic'); G.flag('relit'); await ui.fade(true, 800); glow.removeFromParent(); l.stay = p.stay = false;
  G.setArea('rocks', 'lhall'); ui.fade(false, 900);                                   // rocks() carries on with finale2
}
async function finale2(G) {
  const a = G.area, R = a.refs, S = G.S, ui = G.ui, cam = G.cam, [m, l, p] = G.party, V = G.villain, { hz, li, A, B } = G.gh;
  ui.cine(true); ui.setHeart(1); G.audio.setMood('magic'); for (const g of [A, B]) g.root.visible = false;
  m.pos.set(-1.2, 0, -20.6); l.pos.set(-2.1, 0, -20.2); p.pos.set(-.4, 0, -20.0); l.stay = p.stay = true; for (const k of G.party) G.face(k, 3, -35);
  const sh = R.ship; sh.visible = true; sh.position.x = 9; sh.rotation.y = 1.35;
  cam.cut([-5.5, 2.4, -15.5], [-9.4, 12, -9], 60); await G.say(T.fin3.slice(0, 1));
  cam.cut([-4.2, 2.6, -16.4], [5, 3, -35], 58); G.tween(6, k => { sh.rotation.y = 1.35 - k * 1.5; sh.position.x = 9 - k * 6; }); await G.say(T.fin3.slice(1, 2));
  li.root.visible = true; li.pos.set(3.4, .2, -28.6); cam.move([-.6, 2.0, -21.6], [3.4, 2.2, -28.6], 1.6, 46); await G.say(T.fin3.slice(2));
  // Hazel comes down to say goodbye
  hz.root.visible = true; hz.follow = false; hz.pos.set(-5.4, 0, -10.6); await G.tween(1.6, k => { hz.pos.set(-5.4 + k * 4.6, 0, -10.6 - k * 11.2); }); for (const k of G.party) G.face(k, hz.pos.x, hz.pos.z);
  cam.move([-3.2, 1.6, -19.2], [-.8, 1.1, -21.6], 1.4, 44); await G.say(T.fin4.slice(0, 6));
  cam.move([-3.4, 2.2, -17.6], [3, 2, -32], 2.4, 54); G.tween(3, k => { hz.pos.set(-.8 + k * 3.4, 0, -21.8 - k * 6.2); }); await G.say(T.fin4.slice(6));
  G.tween(4, k => { sh.position.x = 3 + k * 16; sh.position.z = -35 - k * 3; }).then(() => { sh.visible = false; }); hz.root.visible = li.root.visible = false; G.clue('relit'); G.brave();
  // the grown-ups, at last
  for (const k of G.party) G.face(k, -4, -14);
  const ba = place(G, 'ba', -5, -11, 0), nan = place(G, 'nan', 4.6, -9, 0); G.walk(ba, -3.2, -17.6, 3.4, [-1.2, -20.6]); G.walk(nan, .9, -18.2, 3.0, [-1.2, -20.6]);
  cam.move([-1.2, 2.0, -24.2], [-1.4, 1.4, -18], 1.6, 52); await G.say(T.fin5.slice(0, 2));
  V.setDisguise(true, 'diver'); V.setFace('sly'); V.root.visible = true; V.pos.set(-5.2, 0, -9.6); V.setPose(null); V.lookOverride = null; await G.walk(V, -3.6, -14.4, 3.2, [-1.2, -20.6]);
  await G.say(T.fin5.slice(2, 5)); m.setPose('hold'); await G.tween(1.4, k => { R.prints.opacity = k * .85; }); cam.move([-1.0, 3.4, -21.5], [-4.6, .2, -13], 1.4, 50); await G.say(T.fin5.slice(5)); m.setPose(null);
  await ask(G, T.finAsk, ['SALVAGE', 'IMPOSTOR', 'BEACON'], 1, T.finWrong);
  cam.move([-2.2, 1.9, -17.6], [-3.6, 1.9, -14.4], 1.0, 40); await G.say(T.fin6.slice(0, 3));
  G.grade.uniforms.flash.value = .7; cam.shake = .3; G.audio.sting(); V.setDisguise(false); V.setFace('rage'); V.setPose('rage'); await G.say(T.fin6.slice(3, 4)); G.clue('wet');
  await G.say(T.fin6.slice(4)); G.brave();
  // the dive
  V.setPose(null); cam.cut([-3.6, 2.2, -19.5], [2.4, 1, -27], 55); await G.walk(V, 1.6, -25.2, 4.6, [1.6, -30]); V.setPose('reachUp');
  await G.tween(.9, (k, lin) => { V.pos.z = -25.2 - lin * 2.8; V.pos.y = Math.sin(lin * PI) * 1.6 - lin * 1.3; }); G.audio.splash(); V.root.visible = false; await G.say(T.fin7.slice(0, 2));
  V.root.visible = true; V.pos.set(1.6, -1.25, -28); V.setPose('cheer'); G.face(V, -1, -20); G.audio.splash(); await G.say(T.fin7.slice(2, 3));
  const net = new THREE.Mesh(new THREE.SphereGeometry(.9, 10, 6, 0, PI * 2, H, H), new THREE.MeshBasicMaterial({ color: 0xc8b078, wireframe: true })); a.group.add(net);
  const flock = Array.from({ length: 10 }, () => { const c = makeCrow(); c.scale.setScalar(1.5); c.userData.o = [rr(-1, 1), rr(.9, 1.5), rr(-.7, .7)]; a.group.add(c); return c; });
  const at = pos => { net.position.copy(pos); flock.forEach((c, i) => { c.position.copy(pos).add(V3(...c.userData.o)); c.position.y += Math.sin(G.t * 9 + i) * .08; for (const w of c.userData.wings) w.rotation.z = w.userData.sg * Math.sin(G.t * 26 + i) * .9; }); };
  G.audio.caw(4); G.audio.flap(10); const from = V3(-9, 9, -36), over = V3(1.6, 1.2, -28); await G.tween(2.2, k => at(from.clone().lerp(over, k))); await G.say(T.fin7.slice(3, 4));
  V.setPose('limp'); G.audio.caw(3); await G.tween(2.8, k => { V.pos.y = -1.25 + k * k * 11; V.pos.z = -28 - k * 8; at(V3(V.pos.x, V.pos.y + 1.2, V.pos.z)); }); await G.say(T.fin7.slice(4));
  V.root.visible = false; V.pos.y = 0; V.setPose(null); net.removeFromParent(); for (const c of flock) c.removeFromParent();
  const flip = new THREE.Mesh(new THREE.BoxGeometry(.3, .04, .7), M4.yellow); a.group.add(flip); await G.tween(.8, (k, lin) => { flip.position.set(.4, 9 * (1 - lin * lin) + .05, -22.4); flip.rotation.x = lin * 9; }); flip.rotation.x = 0; G.audio.clunk();
  cam.move([-1.6, 1.9, -24.4], [-1.2, 1.3, -18.6], 2, 50); await G.say(T.fin8);
  l.stay = p.stay = false; await ui.fade(true, 900); ui.fade(false, 600);
  await showComplete(G);
}

export async function showComplete(G) {
  const S = G.S, ui = G.ui;
  S.done = true; G.clue('mystery4'); G.save(); G.lock++; try { localStorage.setItem('tt-ch5', '1'); } catch { /* private browsing */ }
  document.body.classList.remove('talk', 'spotting'); ui.cine(false); ui.hud(false);
  G.audio.setMood('complete'); G.audio.womp();
  const r = await ui.complete(S, Math.max(1, Math.round(S.t / 60)), { c: T.complete, clue: 'mystery4', extra: `<div><b>${(S.opened || []).length}/${OPENS}</b>things opened</div>`, next: true, nextLabel: 'On to Chapter Five' });
  if (r === 'next') { G.lock--; return G.nextChapter(5); }                 // the finished save stays, so Chapter Five stays unlocked
  try { localStorage.removeItem('tt-save-ch4'); } catch { /* nothing to clear */ }
  location.reload();
}
