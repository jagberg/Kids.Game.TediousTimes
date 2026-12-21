// chapter2.js — the story of Chapter Two, "Grimstone Grammar". The school is free to roam: two corridors (the
// gallery and the landing) that the Principal patrols, and ten rooms off them. The children collect five
// pieces of evidence, in any order, and then there is an assembly.
import * as THREE from 'three';
import { shift } from './story.js';
import { T2 as T, CIPHER2, PIANO, ROPES, INKWELLS } from './story2.js';
import { makeCrow, makePerson, POSES } from './characters.js';
import { clamp, additive, TEX, rr, glowMat, xrayTex } from './gfx.js';
import { watcher, setVanish, scare as scareS, calm as calmS } from './sneak.js';

const PI = Math.PI;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const has = (G, g) => G.S.gadgets.includes(g);
const HUBS = { gallery: 1, landing: 1 };
const $toastOff = () => document.getElementById('toast').classList.remove('on');

// A new game of Chapter Two starts with the Chapter One notebook (its words and clues), if there is one.
export const fresh = prev => ({ v: 1, area: 'gallery', spawn: 'start', flags: {}, words: [...(prev?.words || [])], clues: [...new Set([...(prev?.clues || []), 'ring', 'mystery'])],
  junk: [], gadgets: [], heart: 0, t: 0, done: false, proof: [], feathers: [], caught: 0 });

// ---------- what to do next (Louis's hint and the line under the room name share this) ----------
function next(G) {
  const S = G.S, F = S.flags, j = k => S.junk.includes(k), p = k => S.proof.includes(k), ready = (g, parts) => !has(G, g) && parts.every(j);
  if (!F.cipher) return G.area.id === 'classroom' ? 'board' : 'class';
  if (!F.vaneTest) return 'vane';
  if (ready('hook', ['rope', 'fork']) || ready('thrower', ['ruler', 'bands']) || ready('reflector', ['curtain', 'mirror'])) return 'invent';
  if (G.office) return 'officeGo';
  if (!p('badge')) return 'badge';
  if (!p('cards')) return 'cards';
  if (!p('register')) return has(G, 'hook') ? 'register' : !j('rope') ? 'hookRope' : 'hookFork';
  if (!p('label')) return 'piano';
  if (!p('letter')) return F.towerKey ? (G.area.id === 'tower' ? 'ropes' : 'tower') : has(G, 'reflector') ? 'key' : !j('curtain') ? 'curtain' : !j('mirror') ? 'mirror' : 'key';
  if (!has(G, 'thrower')) return !j('ruler') ? 'ruler' : 'bands';
  return 'five';
}
export const hint = G => T.hints[next(G)];
function goal(G) { const S = G.S; G.goal((S.flags.vaneTest ? `Evidence ${S.proof.length}/5. ` : '') + T.goals[next(G)]); }
export function onInvent(G, g) { goal(G); hud(G); if (g === 'thrower') G.ui.toast(T.tipChalk, 8000, true); if (g === 'reflector') G.ui.toast(T.tipVanish, 9000, true); }
export function onCollect(G) { goal(G); }
export function onLouis(G) { if (G.scared) { calm(G, 'story'); return true; } }
export function hud(G) {
  const b = G.ui.btn, hub = HUBS[G.area?.id] && G.pat;
  b.squeak.hidden = !(hub && has(G, 'thrower')); if (!b.squeak.hidden) b.squeak.innerHTML = '<span class="big">\u270E</span>Chalk';
  b.vanish.hidden = !(hub && has(G, 'reflector')); b.vanish.innerHTML = `<span class="big">\u2728</span>${G.vanish ? 'Reappear' : 'Vanish'}`;
  b.heart.hidden = !G.scared; b.heart.classList.toggle('glow', !!G.scared);
}
async function proof(G, k) {
  const S = G.S; if (S.proof.includes(k)) return;
  S.proof.push(k); G.clue(k); G.brave(); G.audio.right(); G.ui.toast(T.proofGot(S.proof.length), 8000, true); goal(G);
}

// ---------- the Vanishing Reflector: works only while Presley is brave ----------
function vanish(G) {
  if (G.lock || !HUBS[G.area.id] || !has(G, 'reflector')) return;
  if (G.vanish) { setVanish(G, false); return hud(G); }
  if (G.scared) return G.ui.toast(T.tipCalm, 6000, true);
  if (G.S.heart < 5) return G.ui.toast(T.vanishNoHeart, 7000, true);
  setVanish(G, true); G.audio.whoosh(); G.ui.toast(T.vanishOn, 5000); hud(G);
}
const scare = (G, i) => scareS(G, T.scared[i] + ' ' + T.tipCalm);
const calm = (G, how) => calmS(G, how, how === 'hug' ? T.hugged : T.storied[Math.random() * T.storied.length | 0]);

// ---------- entering any room ----------
export function enter(G, id) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  G.speed = 3.5; G.poi = null; G.chase = null; G.pat = null; G.office = null; G.scared = false; G.hid = false;
  setVanish(G, false); ui.timer(null); G.presley.setFace('happy'); m.setFace('calm');
  G.villain.setDisguise(true, 'principal', !!F.gloveOff); G.villain.setFace('sly');
  ui.on('vanish', () => vanish(G)); ui.on('heart', () => calm(G, 'hug')); ui.on('squeak', () => throwChalk(G));
  for (const d of a.doors) { d.d.set(0); d.d.target = 0; G.act({ x: d.x, z: d.z, r: 1.35, label: 'Go to ' + T.places[d.to], run: () => door(G, d) }); }
  for (const [ar, x, z, label, text] of T.looks) if (ar === id) G.act({ x, z, r: 1.5, label, run: () => G.say(text) });
  for (const [k, [x, z]] of Object.entries(a.refs.junk || {})) G.addPickup(k, x, z);
  const f = id !== 'landing' && a.refs.feather;
  if (f && !S.feathers.includes(id)) {
    G.addPickup('feather', f[0], f[1], { y: .5, auto: false });
    G.trigs.push({ when: () => Math.hypot(f[0] - m.pos.x, f[1] - m.pos.z) < 1.1, run: () => { G.removePickup('feather'); S.feathers.push(id); G.save(); G.audio.pickup(); ui.toast(T.feather(S.feathers.length), 5000); } });
  }
  G.thinkers = [{ obj: G.louis, y: 1.75, text: T.thoughts.louis }, { obj: m, y: 1.9, text: T.thoughts.malina },
    ...a.portraits.map((p, i) => ({ obj: p.g, y: .8, text: p.lookAt ? T.thoughts.starer : T.thoughts.portrait[i % 3], range: 14 }))];
  if (T.enter[id] && !F['seen_' + id] && id !== 'assembly') G.trigs.push({ when: () => true, run: () => { G.flag('seen_' + id); ui.toast(T.enter[id], 12000); } });
  if (a.portraits.length) G.trigs.push({ when: () => F.patrol && !F.stare && a.portraits.some(p => dist(p.g.position, m.pos) < 4), run: () => G.run(async () => {
    G.flag('stare'); const pt = a.portraits.reduce((b, p) => dist(p.g.position, m.pos) < dist(b.g.position, m.pos) ? p : b).g.position;
    ui.cine(true); await G.cam.move([m.pos.x + (pt.x - m.pos.x) * .3, 1.7, m.pos.z + (pt.z - m.pos.z) * .3 + (pt.z > m.pos.z ? -1.5 : 1.5)], [pt.x, pt.y, pt.z], 1.1, 40);
    G.audio.creak(.4); await G.say(T.stareFirst); G.cam.release(); ui.cine(false);
  }) });
  ROOMS[id](G);
  if (F.intro2) cast(G, id);
  if (HUBS[id] && F.patrol) patrol(G, G.fromOffice); G.fromOffice = false;
  hud(G); goal(G);
}
const LOCKS = {
  assembly: () => T.assemblyLocked,
  tower: G => !G.S.flags.towerKey && T.towerLocked,
  office: G => !G.vanish && T.crowBlocks,
};
async function door(G, d) {
  const locked = LOCKS[d.to]?.(G);
  if (locked) { G.audio.rattle(); return G.say(locked); }
  if (d.to === 'office') G.officeHow = 'sneak';
  if (G.area.id === 'office') G.fromOffice = !!G.office?.in;
  d.d.target = 1; G.audio.door(); await G.wait(550);
  await G.goto(d.to, G.area.id);
}

// ---------- other people: pupils, teachers who don't believe a word, a secret helper, and the Principal's spy ----------
// (the dormitory, music room, dinner hall and clock tower stay empty on purpose: empty is creepier)
function cast(G, id) {
  G.cast ||= {};
  for (const [key, who] of Object.entries(T.people)) {
    if (who.room !== id) continue;
    const p = G.cast[key] ||= makePerson(who.look);
    G.addNpc(p); p.root.visible = true; p.go = null; p.pos.set(who.x, 0, who.z); p.root.rotation.y = who.ry; p.setPose(who.pose || null); G.faceOf(p, key);
    let n = 0;
    G.act({ x: who.x + Math.sin(who.ry) * .5, z: who.z + Math.cos(who.ry) * .5, r: 1.5, label: 'Talk to ' + who.name, run: async () => {
      G.face(p, G.malina.pos.x, G.malina.pos.z); await G.say(who.lines[Math.min(n, who.lines.length - 1)]); n++;
      if (who.spy && G.pat) { G.pat.lure = { x: G.malina.pos.x, z: G.malina.pos.z, t: 2, sp: 2.2 }; G.audio.caw(1); G.ui.toast(T.spyTold, 6000); }
      p.root.rotation.y = who.ry;
    } });
    G.thinkers.push({ obj: p, y: who.look.kid ? 1.7 : 2.3, text: who.thought });
  }
}

// ---------- the Principal on patrol (gallery and landing) ----------
function patrol(G, emerge) {
  const a = G.area, V = G.villain, m = G.malina, S = G.S, F = S.flags, ui = G.ui, { x: px, z0, z1 } = a.patrol;
  const far = emerge ? z1 : Math.abs(m.pos.z - z0) > Math.abs(m.pos.z - z1) ? z0 : z1;
  // He starts at the far end with his back to you, studying the end wall for a few seconds before he turns round.
  V.root.visible = !emerge; V.pos.set(px, 0, far); V.setPose('clasp'); V.lookOverride = null; V.root.rotation.y = far === z0 ? 0 : PI;
  const P = G.pat = { to: far, pause: -2, lure: null, grace: 4, cool: 0, scareT: rr(11, 16), near: false, wait: emerge ? 12 : 0 };
  const eyes = P.eyes = watcher(G, V, { y: 2.75, onNotice: () => { if (!F.tipEyes) { G.flag('tipEyes'); ui.toast(T.tipEyes, 9000, true); } } });
  for (const c of a.crows) c.visible = false;
  G.thinkers.push({ obj: V, y: 2.9, text: T.thoughts.roomxev, range: 30, seen: () => bonusGlove(G) });
  G.tick((dt) => {
    for (let i = 0; i < 3; i++) { const p = G.party[i], s = G.sparks[i]; if (s.visible) { s.position.set(p.pos.x, .9 * (p.c.s || 1) * (i === 2 ? .6 : 1), p.pos.z); s.quaternion.copy(G.camera.quaternion); s.material.opacity = .22 + .1 * Math.sin(G.t * 7 + i * 2); } }
    if (G.lock || ui.talking || ui.panelOpen) return;
    if (P.wait > 0) { if ((P.wait -= dt) <= 0) { V.root.visible = true; G.audio.door(); P.grace = 2; } return; }     // he comes out of his office a little later
    P.grace -= dt; P.cool -= dt;
    // walking: up and down the corridor, unless a piece of chalk (or a crow) has given him somewhere better to be
    // (if he has noticed something, he stops and peers at it instead)
    const L = P.lure, tx = L ? L.x : px, tz = L ? L.z : P.to, dx = tx - V.pos.x, dz = tz - V.pos.z, d = Math.hypot(dx, dz);
    if (eyes.k > .15) G.turnTo(V.root, m.pos.x - V.pos.x, m.pos.z - V.pos.z, dt, 1.5);
    else if (d > .25) { const st = Math.min(d, (L ? L.sp : 1.05) * dt); V.pos.x += dx / d * st; V.pos.z += dz / d * st; G.turnTo(V.root, dx, dz, dt, 3); }
    else if (L) { if ((L.t -= dt) < 0) P.lure = null; }
    else if ((P.pause += dt) > 2.2) { P.pause = 0; P.to = P.to === z0 ? z1 : z0; }
    // crows gather at the windows near him
    for (const c of a.crows) { const on = Math.abs(c.userData.wz - V.pos.z) < 7.5; if (on && !c.visible && Math.abs(c.userData.wz - m.pos.z) < 16) G.audio.caw(1); c.visible = on; }
    // crouching on a blue hiding spot
    const h = a.hides.find(h => dist(h, m.pos) < .85);
    if (!!h !== G.hid) {
      G.hid = !!h; for (const p of G.party) p.basePose = h ? POSES.crouch : null;
      if (h) { ui.toast(T.hidden, 2500); G.walk(G.louis, h.x, h.z - .55, 3); G.walk(G.presley, h.x, h.z + .5, 3); } else { for (const p of [G.louis, G.presley]) { p.stay = false; p.go?.res(); p.go = null; } }
    }
    const dd = dist(V.pos, m.pos);
    const near = dd < 15;
    if (near !== P.near) { P.near = near; G.audio.setMood(near ? 'sneak' : a.music); if (near && !F.tipPatrol) { G.flag('tipPatrol'); ui.toast(T.tipPatrol, 13000, true); } }
    // the Reflector drops the moment Presley is scared
    if (G.vanish) {
      P.scareT -= dt;
      if (dd < 2.6) scare(G, 0);
      else if (P.scareT < 0) { P.scareT = rr(12, 18); if (Math.random() < .5) { G.audio.slam(); scare(G, 1); } else { G.audio.caw(3); G.audio.flap(); scare(G, 2); } }
    }
    // gallery: crouch opposite the mirror as he goes by, and his badge reads the right way round
    if (a.id === 'gallery' && F.vaneTest && !S.proof.includes('badge') && G.hid && h === a.hides[0] && !L && Math.abs(V.pos.z - h.z) < 1.1) return G.run(() => badge(G));
    // landing: the crow over his door
    if (a.refs.sentinel && !G.vanish && !G.hid && !G.noSee && P.cool < 0 && dist({ x: 0, z: -29 }, m.pos) < 4.2) {
      P.cool = 14; G.audio.caw(3); ui.toast(F.crowTip ? T.crowSaw : T.crowDoor + ' ' + T.crowSaw, 7000); G.flag('crowTip'); P.lure = { x: m.pos.x, z: m.pos.z, t: 2, sp: 2.2 };
    }
    // Caught only when he is facing you, close enough, with nothing in the way, and after the warning has filled up.
    if (eyes.update(dt, G.hid || G.vanish || G.noSee || P.grace > 0)) { eyes.reset(); G.run(() => spotted(G)); }
  });
}
async function spotted(G) {
  const V = G.villain, m = G.malina;
  G.audio.sting(); G.audio.setMood('caught'); G.face(V, m.pos.x, m.pos.z); V.lookOverride = undefined; V.setPose('point');
  for (const p of G.party) { p.basePose = null; G.face(p, V.pos.x, V.pos.z); } G.malina.setFace('shock'); G.presley.setFace('worried');
  await G.say(T.spotted[G.S.caught % 3]);
  G.malina.setFace('calm'); G.presley.setFace('happy'); G.officeHow = 'caught';
  await G.goto('office', 'caught');
}
function throwChalk(G) {
  const P = G.pat, m = G.malina, a = G.area; if (!P || G.lock || !has(G, 'thrower') || P.chalkT > G.t) return;
  P.chalkT = G.t + 3;
  // it flies the way the camera is looking, and lands against whatever is at the end of the corridor
  const fz = -Math.cos(G.cam.yaw) < 0 ? -1 : 1, to = V3(clamp(m.pos.x * .5, -1.5, 1.5), .4, clamp(m.pos.z + fz * 13, -a.d + 1.2, -1.2)), from = V3(m.pos.x, 1.2, m.pos.z);
  G.face(m, to.x, to.z); m.setPose('aim', 14); G.audio.twang();
  const c = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), glowMat(0xffffff, 1.5)); G.scene.add(c);
  G.tween(.6, (k, lin) => { c.position.lerpVectors(from, to, lin); c.position.y += Math.sin(lin * PI) * 1.4; }).then(() => {
    c.removeFromParent(); m.setPose(null); G.audio.click(); G.audio.clunk();
    if (G.pat === P) { P.lure = { x: clamp(to.x, -1, 1), z: to.z, t: 7, sp: 2.4 }; G.ui.toast(T.chalkHit, 5000); }
  });
}
async function badge(G) {
  const a = G.area, V = G.villain, R = a.refs, cam = G.cam, ui = G.ui;
  ui.cine(true); R.mirrorBadge.visible = true; G.audio.eerie();
  cam.move([-1.9, 1.6, -11.6], [2.9, 2.0, -11], 1.2, 38);
  await G.say(T.badge.slice(0, 2));
  G.walk(V, a.patrol.x, V.pos.z + (G.pat.to > V.pos.z ? 9 : -9), 2);
  await G.say(T.badge.slice(2));
  V.go?.res(); V.go = null; cam.release(); ui.cine(false); G.pat.grace = 5;
  await proof(G, 'badge');
}

// =====================================================================================================
// THE LONG GALLERY
// =====================================================================================================
function gallery(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, V = G.villain, m = G.malina, ui = G.ui, cam = G.cam, W = G.vane, [, l, p] = G.party;
  R.mirrorBadge.visible = S.proof.includes('badge');
  G.trigs.push({ when: () => !F.intro2, run: () => G.run(intro) },
    { when: () => F.cipher && !F.consp, run: () => G.run(async () => { G.flag('consp'); await G.say(T.conspicuous); }) });
  G.reads.push({ x: R.mirror.x, z: R.mirror.z, r: 3.2, when: () => F.vaneTest && !S.proof.includes('badge'), run: () => G.say([['L', T.hints.badge]]) });
  async function intro() {
    ui.cine(true);
    l.pos.set(-.8, 0, -2.7); p.pos.set(.8, 0, -2.6); l.stay = p.stay = true; for (const k of G.party) k.root.rotation.y = PI;
    cam.cut([0, 3.5, -17], [0, 1.6, -40], 55); cam.move([.6, 2.0, -9], [0, 1.1, -3], 9, 50);
    await ui.fade(false, 1200);
    await G.say(T.intro[0]);
    cam.move([1.2, 1.3, -6.2], [0, 1.05, -3.1], 3.5, 42);
    await G.say(T.intro.slice(1));
    // the Headmistress
    G.addNpc(W); W.root.visible = true; W.pos.set(0, 0, -14); W.root.rotation.y = 0; W.setPose('clasp');
    cam.move([-1.9, 1.6, -3.4], [0, 1.5, -8.5], 1.6, 50);
    await G.walk(W, 0, -6.8, 1.9, [0, 0]);
    await G.say(T.vaneMeet);
    // the new Principal, and the crows that land wherever he goes
    V.root.visible = true; V.pos.set(.9, 0, -31); V.setPose('clasp'); V.setFace('sly'); G.audio.setMood('sneak');
    const crows = G.tick(() => { for (const c of a.crows) { const on = Math.abs(c.userData.wz - V.pos.z) < 7; if (on && !c.visible) G.audio.caw(1); c.visible = on; } });
    cam.move([-1.7, 1.9, -5.4], [.8, 1.7, -20], 1.4, 46);
    G.walk(W, -1.2, -7.2, 1.4, [.9, -9.5]);
    const sweep = G.walk(V, .9, -9.6, 3.4, [0, 0]);
    await G.say([T.roomxevMeet[0]]); await sweep;
    cam.move([-.5, 1.8, -5], [.8, 1.95, -9.6], 1.2, 40);
    V.setPose('offer'); await G.say([T.roomxevMeet[1]]);
    G.walk(p, .1, -2.2, 2, [0, -9]); p.setFace('worried'); await G.say([T.roomxevMeet[2]]);
    V.setPose('clasp'); await G.say(T.roomxevMeet.slice(3, 5));
    V.setPose('point'); await G.say([T.roomxevMeet[5]]);
    // off he sweeps
    V.setPose('clasp'); cam.move([-1.9, 1.7, -4.2], [1, 1.5, -15], 1.5, 50); V.lookOverride = null;
    await G.walk(V, .2, -24, 3.6);
    await G.say(T.afterMeet.slice(0, 3));
    G.walk(W, 0, -17, 2).then(() => { W.root.visible = false; });
    await G.say(T.afterMeet.slice(3));
    G.tickers.splice(G.tickers.indexOf(crows), 1); p.setFace('happy');
    l.stay = p.stay = false; cam.release(); ui.cine(false); G.flag('intro2'); G.flag('patrol'); G.clue('roomxev'); cast(G, 'gallery');
    patrol(G); V.pos.z = -34; G.pat.to = a.patrol.z1; G.pat.grace = 8; hud(G); goal(G);
    ui.toast(T.tipClass, 12000, true);
  }
}
function landing(G) {
  G.thinkers.push({ obj: G.area.refs.sentinel, y: .6, text: T.thoughts.crow, range: 14 });
}

// =====================================================================================================
// DOWNSTAIRS
// =====================================================================================================
function classroom(G) {
  const a = G.area, R = a.refs, F = G.S.flags, ui = G.ui, m = G.malina;
  const solved = ['WELL DONE.', 'NOW SIT UP STRAIGHT.'];
  R.boardLines = F.cipher ? solved : CIPHER2.plain.map(l => shift(l, CIPHER2.key));
  const board = async () => {
    if (F.cipher) return G.say([T.boardSolved[0]]);
    G.louis.setPose('read'); await G.say(T.board);
    await ui.cipher(CIPHER2.plain, CIPHER2.key, T.boardTitle);
    await G.say(T.boardSolved); G.louis.setPose(null);
    R.boardLines = solved; G.flag('cipher'); G.clue('chalk'); G.brave(); goal(G);
  };
  G.act({ x: R.board.x, z: R.board.z, r: 2.4, label: 'Look at the blackboard', when: () => !F.cipher, run: board });
  G.reads.push({ x: R.board.x, z: R.board.z, r: 4.5, run: board });
  G.thinkers.push({ obj: { x: 0, y: 0, z: -11.8 }, y: 2.4, text: T.thoughts.chalk });
  G.trigs.push({ when: () => m.pos.z < -5.5, run: () => G.quip('chalkBusy') });
}
function vane(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, W = G.vane, cam = G.cam;
  G.addNpc(W); W.root.visible = true; W.go = null; W.pos.set(R.vane.x, 0, R.vane.z); W.root.rotation.y = 0; W.setPose('clasp');
  G.thinkers.push({ obj: W, y: 2.25, text: T.thoughts.vane });
  const talk = async () => {
    if (!F.cipher) return G.say(T.vaneEarly);
    if (!F.vaneTest) {
      if (!F.vaneMet) { await G.say(T.vaneFirst); G.flag('vaneMet'); }
      const opts = ['5', '6', '7', '8', 'I\u2019ll go and count'], i = await ui.choice(T.vaneAsk, opts, 'The Headmistress asks\u2026');
      if (i === 4) return;
      if (+opts[i] !== INKWELLS) { G.audio.wrong(); return G.say(T.vaneWrong); }
      G.audio.right(); await G.say(T.vaneRight); G.flag('vaneTest'); G.brave(); goal(G); return;
    }
    if (S.proof.length < 5) return G.say(T.vaneCount(S.proof.length));
    if (!has(G, 'thrower')) { await G.say(T.vaneNeedThrower); return goal(G); }
    await G.say(T.vaneFive); G.flag('assembly');
    await G.goto('assembly', 'finale');
  };
  G.act({ x: -.4, z: -3.9, r: 1.5, label: 'Talk to the Headmistress', run: talk });
  G.act({ x: R.inkwells.x, z: R.inkwells.z, r: 1.6, label: 'Count the inkwells', when: () => F.vaneMet && !F.vaneTest, run: async () => {
    ui.cine(true); await cam.move([-1.1, 1.6, -4], [-3.8, 1.38, -4], 1.2, 62); await G.say(T.counting); cam.release(); ui.cine(false);
  } });
  G.act({ x: R.jar.x, z: R.jar.z, r: 1.3, label: 'Borrow some elastic bands', when: () => F.vaneTest && !S.junk.includes('bands'), run: () => G.collect('bands') });
  const contra = () => G.say(T.contraband);
  G.act({ x: R.contraband.x, z: R.contraband.z, r: 1.3, label: 'Look at the contraband', when: () => !F.contra, run: async () => { await contra(); G.flag('contra'); } });
  G.reads.push({ x: R.contraband.x, z: R.contraband.z, r: 2, run: contra });
}
function library(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  G.audio.bed('whisper', 1);
  G.thinkers.push({ obj: { x: -5.4, y: 0, z: -7 }, y: 2.2, text: T.thoughts.books }, { obj: { x: 2.6, y: 0, z: -7.4 }, y: 2.6, text: T.thoughts.books });
  G.trigs.push({ when: () => m.pos.z < -4.5, run: () => G.quip('whisper') });
  const cat = async () => { G.louis.setPose('read'); await G.say(T.catalogue); G.louis.setPose(null); G.flag('catalogue'); };
  G.act({ x: R.catalogue.x, z: R.catalogue.z, r: 1.6, label: 'Read the card catalogue', when: () => !F.catalogue, run: cat });
  G.reads.push({ x: R.catalogue.x, z: R.catalogue.z, r: 2.4, run: cat });
  G.act({ x: R.shelf.x, z: R.shelf.z, r: 2.2, label: 'Reach the top shelf', when: () => !S.proof.includes('register'), run: async () => {
    if (!has(G, 'hook')) { await G.say(T.shelfHigh); return goal(G); }
    if (!F.catalogue) await cat();
    for (;;) {
      const opts = ['ALMANAC', 'ARCHIVE', 'ANTHOLOGY'], i = await ui.choice(T.shelfAsk, opts, 'The top shelves');
      G.audio.sproing();
      if (i === 1) break;
      await G.say(T.shelfWrong[opts[i]]);
    }
    // up the rope she goes
    const top = V3(0, 4.9, -13.4), line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([top, V3()]), new THREE.LineBasicMaterial({ color: 0xc8b078 })); line.frustumCulled = false; G.scene.add(line);
    G.face(m, 0, -14); m.setPose('reachUp'); G.louis.setPose('grab'); ui.cine(true); G.cam.move([2.8, 2.0, -9.2], [0, 3.1, -13.4], 1.2, 56);
    const rope = () => { const q = line.geometry.attributes.position; q.setXYZ(1, m.pos.x, m.pos.y + 1.4, m.pos.z - .1); q.needsUpdate = true; };
    await G.tween(1.8, k => { m.pos.y = k * 2.5; rope(); });
    await G.say(T.shelfRight);
    await G.tween(1.2, k => { m.pos.y = (1 - k) * 2.5; rope(); });
    line.removeFromParent(); m.pos.y = 0; m.setPose(null); G.louis.setPose(null); G.cam.release(); ui.cine(false);
    await proof(G, 'register');
  } });
}
function dinner(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, m = G.malina;
  R.cloches.forEach((c, i) => {
    const set = k => { c.m.position.y = .82 + k * .4; c.m.rotation.z = k * .6; c.m.position.x = c.x + k * .2; }; set(F['lid' + i] ? 1 : 0);
    G.act({ x: c.x, z: c.z, r: 1.75, label: 'Lift the lid', when: () => !F['lid' + i], run: async () => {
      G.audio.clunk(); await G.tween(.4, set); G.flag('lid' + i);
      if (i === 4) await G.collect('fork'); else await G.say(T.lids[i]);
    } });
    if (i === 4) G.thinkers.push({ obj: { x: c.x, y: 0, z: c.z }, y: 1.3, text: 'I am not a pea.' });
  });
  const stare = () => G.say(T.starer);
  G.reads.push({ x: R.starer.x, z: R.starer.z, r: 5, when: () => !S.junk.includes('fork'), run: stare });
  G.trigs.push({ when: () => m.pos.z < -2.5, run: () => G.quip('steam') }, { when: () => !S.junk.includes('fork') && !F.starer && m.pos.z < -8.5, run: () => G.run(async () => { G.flag('starer'); await stare(); }) });
}
function pool(G) { G.trigs.push({ when: () => G.malina.pos.z < -3.5, run: () => G.quip('echo') }); }

// The finale. Everything else in the chapter leads here.
function assembly(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, V = G.villain, m = G.malina, ui = G.ui, cam = G.cam, W = G.vane, [, l, p] = G.party, st = R.stage;
  for (const pt of a.portraits) pt.lookAt = null;
  if (S.done) return;
  G.trigs.push({ when: () => true, run: () => G.run(finale) });
  const ask = async (prompt, opts, right, wrong, who) => { for (;;) { const i = await ui.choice(prompt, opts, who); if (i === right) return G.audio.right(); G.audio.wrong(); await G.say(wrong[opts[i]]); } };
  async function finale() {
    ui.cine(true);
    G.addNpc(W); W.root.visible = true; W.go = null; W.pos.set(-2.6, 0, -12.6); G.face(W, st.x, st.z); W.setPose('clasp');
    V.root.visible = true; V.pos.set(st.x, st.y, st.z); V.root.rotation.y = 0; V.setPose('lectern'); V.setFace('sly'); V.lookOverride = undefined;
    m.pos.set(.3, 0, -11.6); l.pos.set(-.7, 0, -11.2); p.pos.set(1.1, 0, -11.1); l.stay = p.stay = true; for (const k of G.party) G.face(k, st.x, st.z);
    cam.cut([0, 4.6, -1.5], [0, 2, -16], 58); cam.move([2.8, 2.3, -7.6], [0, 1.6, -16], 8, 50);
    await G.say(T.enter.assembly);
    cam.move([-.4, 1.7, -9.8], [-2.4, 1.6, -12.6], 1.6, 42); await G.say([T.fin1[0]]);
    cam.move([1.7, 1.5, -12.2], [0, 2.4, st.z], 1.4, 40); V.setPose('offer'); await G.say(T.fin1.slice(1));
    await ask(T.finAsk1, ['A COINCIDENCE', 'EVIDENCE', 'CONTRABAND'], 1, T.finWrong1);
    cam.move([-2.2, 1.5, -9.6], [-.4, 1.2, -11.6], 1.2, 40); l.setPose('point'); await G.say(T.fin2.slice(0, 2)); l.setPose(null);
    cam.move([1.7, 1.5, -12.2], [0, 2.4, st.z], 1.2, 40); V.setPose('sign'); await G.say(T.fin2.slice(2));
    // --- what is he hiding? ---
    await cam.move([1.1, 1.7, -13.4], [0, 2.0, st.z], 1.2, 46);
    ui.cine(false); document.body.classList.add('talk', 'spotting'); ui.toast(T.tipSpot, 20000, true);
    const anchors = { cap: [V.J.head, V3(0, .42, .05)], badge: [V.J.torso, V3(-.125, .4, .2)], gloveR: [V.J.foreR, V3(0, -.4, .05)], gloveL: [V.J.foreL, V3(0, -.4, .05)], shoes: [V.J.shinL, V3(0, -.5, .12)] };
    await new Promise(done => {
      const tmp = V3(), root = document.getElementById('spots');
      const stop = G.tick(() => {
        for (const [id, [obj, off]] of Object.entries(anchors)) { const e = ui.spotEls?.[id]; if (!e) continue; obj.localToWorld(tmp.copy(off)).project(G.camera); e.style.left = (tmp.x + 1) / 2 * innerWidth + 'px'; e.style.top = (1 - tmp.y) / 2 * innerHeight + 'px'; }
        ui.spotEls?.gloveL?.classList.toggle('hot', !!F.knowsGlove);
      });
      ui.spots(Object.keys(anchors), async id => {
        if (ui.talking) return;
        if (id === 'gloveL') { G.audio.right(); G.tickers.splice(G.tickers.indexOf(stop), 1); ui.spots(null); done(); return; }
        ui.spotEls[id].classList.add('done'); G.audio.wrong(); root.style.display = 'none'; await G.say(T.spotWrong[id]); root.style.display = 'block';
      });
    });
    document.body.classList.remove('talk', 'spotting'); ui.cine(true); $toastOff();
    // --- the Chalk-thrower ---
    cam.move([2.3, 1.5, -10], [.2, 1.1, -11.8], 1.2, 40); m.setPose('aim', 10); m.setFace('brave');
    await G.say(T.fin3);
    cam.cut([-3.6, 2.0, -10.6], [0, 1.9, -16], 50); G.audio.twang();
    const chalk = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), glowMat(0xffffff, 1.6)), from = V3(m.pos.x, 1.2, m.pos.z - .4), to = V.J.foreL.localToWorld(V3(0, -.4, 0)); G.scene.add(chalk);
    await G.tween(.5, (k, lin) => chalk.position.lerpVectors(from, to, lin));
    chalk.removeFromParent(); G.audio.clatter(2); G.audio.page(); cam.shake = .2;
    V.setDisguise(true, 'principal', true); G.flag('gloveOff'); V.setPose('shock'); V.setFace('shock'); m.setPose(null);
    await G.wait(600);
    const rp = V.ring.getWorldPosition(V3()); cam.move([rp.x + .25, rp.y + .1, rp.z + 1.5], [rp.x, rp.y, rp.z], .9, 26);
    const glow = G.tick(() => { V.ringGlow.material.opacity = .5 + .4 * Math.sin(G.t * 6); V.ringGlow.quaternion.copy(V.ring.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(G.camera.quaternion); });
    await G.say(T.fin4.slice(0, 3));
    // the X-ray from the hospital, out of the notebook
    const xray = new THREE.Mesh(new THREE.PlaneGeometry(.3, .45), new THREE.MeshBasicMaterial({ map: xrayTex({ hand: true, label: 'Dr. H.  left hand' }), side: THREE.DoubleSide })); xray.position.set(0, -.36, .03); m.J.foreR.add(xray);
    m.setPose('hold'); cam.move([.9, 1.7, -13.2], [.45, 1.55, -11.6], 1.2, 34);
    await G.say([T.fin4[3]]);
    cam.move([-.6, 1.7, -10.6], [-2.6, 1.65, -12.6], 1.2, 36); W.setPose('point'); await G.say(T.fin4.slice(4));
    await ask(T.finAsk2, ['AN ARCHIVE', 'AN ALIAS', 'UNANIMOUS'], 1, T.finWrong2, 'The Headmistress asks\u2026');
    await G.say([T.fin5[0]]);
    // every Governor on the wall looks at him
    for (const pt of a.portraits) pt.lookAt = { x: st.x, y: 2.6, z: st.z };
    cam.cut([3.6, 2.6, -5.2], [-7, 2.7, -8.6], 44); cam.move([3.2, 2.6, -8.5], [-7, 2.7, -9.6], 5, 44); G.audio.eerie();
    await G.say(T.fin5.slice(1, 4));
    cam.move([-.6, 1.7, -10.6], [-2.6, 1.65, -12.6], 1.2, 36); await G.say([T.fin5[4]]);
    // --- the Baron, uncovered ---
    xray.removeFromParent(); m.setPose(null); W.setPose('clasp'); G.tickers.splice(G.tickers.indexOf(glow), 1); V.ringGlow.material.opacity = 0;
    cam.move([1.5, 1.7, -13], [0, 2.5, st.z], 1.0, 42); G.audio.sting(); G.audio.setMood('chase'); cam.shake = .25;
    V.setDisguise(false); V.setFace('rage'); V.setPose('rage');
    await G.say(T.fin6);
    // --- crows ---
    const flock = Array.from({ length: 16 }, () => { const c = makeCrow(); c.scale.setScalar(1.35); c.userData.r = [rr(-4, 4), rr(1.6, 3.4), rr(0, 6)]; a.group.add(c); return c; });
    G.audio.slam(); G.audio.caw(4); G.audio.flap(12); G.grade.uniforms.flash.value = .5; cam.cut([0, 2.3, -5], [0, 3, -17], 62); cam.shake = .3;
    V.setPose('shock'); V.setFace('shock'); G.walk(V, 8.5, st.z - .6, 5);
    const tmp = V3();
    await G.tween(5, (k, lin) => {
      if (lin > .2 && lin < .25 || lin > .5 && lin < .55) { G.audio.caw(2); G.audio.flap(6); }
      flock.forEach((c, i) => {
        const w = R.windows[i % 2], u = clamp(lin * 1.5 - i * .025, 0, 1), an = lin * 11 + c.userData.r[2], sw = Math.sin(u * PI);
        tmp.set(w[0] + (c.userData.r[0] - w[0]) * u + Math.sin(an) * 2.2 * sw, w[1] + (c.userData.r[1] - w[1]) * u + Math.cos(an * 1.3) * .8 * sw, w[2] + (-1 - w[2]) * u);
        c.lookAt(tmp); c.position.copy(tmp); c.visible = u > 0 && u < 1;
        for (const wg of c.userData.wings) wg.rotation.z = wg.userData.sg * Math.sin(G.t * 26 + i) * .9;
      });
    });
    for (const c of flock) c.removeFromParent();
    V.go?.res(); V.go = null; V.root.visible = false; G.audio.setMood('magic');
    for (const pt of a.portraits) pt.lookAt = null;
    // --- believed, for once ---
    cam.move([2.6, 1.6, -9.4], [-.9, 1.2, -12], 2, 42); G.walk(W, -1.3, -12.3, 1.6, [.3, -11.6]); for (const k of G.party) G.face(k, -1.3, -12.3);
    await G.say(T.fin7.slice(0, 3));
    G.walk(p, -1.0, -11.95, 1.6, [-1.3, -12.3]); p.setPose('hugged'); W.lookOverride = { x: -1, y: .4, z: -11.9 };
    await G.say([T.fin7[3]]); G.brave();
    cam.move([0, 3.4, -4], [0, 1.6, -14], 6, 50);
    await G.say(T.fin7.slice(4));
    p.setPose(null); W.lookOverride = undefined;
    await ui.fade(true, 900); ui.fade(false, 600);
    await showComplete(G);
  }
}

// =====================================================================================================
// UPSTAIRS
// =====================================================================================================
function dorm(G) {
  const R = G.area.refs, S = G.S, F = S.flags;
  const list = async () => { G.louis.setPose('read'); await G.say(T.bedList); G.louis.setPose(null); G.flag('bedList'); };
  G.act({ x: R.list.x, z: R.list.z, r: 1.5, label: 'Read the bed list', when: () => !F.bedList, run: list });
  G.reads.push({ x: R.list.x, z: R.list.z, r: 2.4, run: list });
  G.act({ x: R.cards.x, z: R.cards.z, r: 1.9, label: 'Look at beds 13, 14 and 15', when: () => !S.proof.includes('cards'), run: async () => { await G.say(T.cards); await proof(G, 'cards'); } });
}
function music(G) {
  const R = G.area.refs, S = G.S, F = S.flags, ui = G.ui, m = G.malina;
  R.cover.visible = !S.junk.includes('curtain');
  G.thinkers.push({ obj: { x: 0, y: 0, z: -8.2 }, y: 1.7, text: T.thoughts.piano });
  let t = 1.5;                                                            // plink… plink… plink
  G.tick(dt => { if (S.proof.includes('label') || ui.panelOpen) return; t -= dt; R.key.position.y = .815 - Math.max(0, .3 - Math.abs(t - .15)) * .08; if (t < 0) { t = 2.6; if (!G.lock) G.audio.piano(62); } });
  G.trigs.push({ when: () => m.pos.z < -3, run: () => G.quip('plink') });
  G.act({ x: R.piano.x, z: R.piano.z, r: 1.7, label: 'Pull off the curtain', when: () => !S.junk.includes('curtain'), run: async () => { R.cover.visible = false; G.audio.page(); await G.collect('curtain'); } });
  G.act({ x: R.piano.x, z: R.piano.z, r: 1.7, label: 'Play the piano', when: () => S.junk.includes('curtain') && !S.proof.includes('label'), run: async () => {
    if (!F.cipher) return G.say(T.pianoNoClue);
    const notes = { A: 69, B: 71, C: 60, D: 62, E: 64, F: 65, G: 67 };
    if (!await ui.keypad({ title: T.pianoTitle, text: T.pianoText, keys: Object.keys(notes), code: PIANO, gags: T.pianoGags, onKey: k => G.audio.piano(notes[k]) })) return;
    G.audio.twang(); await G.say(T.pianoSolved); await proof(G, 'label');
  } });
}
function tower(G) {
  const R = G.area.refs, S = G.S, F = S.flags, ui = G.ui;
  R.still = !!F.bell;
  let t = 3;
  G.tick(dt => { if (F.bell || G.lock || ui.panelOpen) return; if ((t -= dt) < 0) { t = 7; G.audio.bell(); G.quip('bong'); } });
  G.thinkers.push({ obj: { x: 0, y: 0, z: -3.6 }, y: 5, text: T.thoughts.bell, range: 14 });
  const plate = async () => { await G.say(T.plate); G.flag('plate'); };
  G.act({ x: R.plate.x, z: R.plate.z, r: 1.5, label: 'Read the brass plate', when: () => !F.plate, run: plate });
  G.reads.push({ x: R.plate.x, z: R.plate.z, r: 3, run: plate });
  G.act({ x: R.ropes.x, z: R.ropes.z, r: 1.8, label: 'Pull the bell ropes', when: () => !F.bell, run: async () => {
    if (!F.plate) await plate();
    if (!await ui.keypad({ title: T.ropesTitle, text: T.ropesText, keys: ['1', '2', '3', '4'], code: ROPES.map(String), gags: T.ropesGags, onKey: () => G.audio.creak(.3) })) return;
    R.still = true; G.flag('bell'); await G.say(T.ropesSolved); await proof(G, 'letter');
  } });
}
// The Principal's office. You arrive either because he caught you (he makes his offer, and you find a way out)
// or because you sneaked in while he was on patrol (and he will be back).
function office(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, V = G.villain, m = G.malina, ui = G.ui, cam = G.cam, [, l, p] = G.party, how = G.officeHow; G.officeHow = null;
  R.keyMesh.visible = !F.towerKey;
  G.act({ x: R.key.x, z: R.key.z, r: 1.7, label: 'Take the tower key', when: () => !F.towerKey, run: async () => { G.flag('towerKey'); R.keyMesh.visible = false; G.audio.pickup(); await G.say(T.key); goal(G); } });
  const contract = async () => { G.louis.setPose('read'); await G.say(T.contract); G.louis.setPose(null); G.clue('contract'); G.flag('contract'); };
  G.act({ x: R.desk.x, z: R.desk.z, r: 1.5, label: 'Read the contract', when: () => !F.contract, run: contract });
  G.reads.push({ x: R.desk.x, z: R.desk.z, r: 2.2, run: contract });
  G.thinkers.push({ obj: { x: 3.2, y: 0, z: -6.6 }, y: 2.2, text: T.thoughts.crow }, { obj: V, y: 2.9, text: T.thoughts.roomxev, range: 30, seen: () => bonusGlove(G) });
  const O = G.office = { t: 0, in: false };
  G.tick((dt, rdt) => { if (!O.t || G.lock || ui.talking || ui.panelOpen) return; O.t -= rdt; ui.timer(Math.ceil(Math.max(O.t, 0))); if (O.t <= 0) { O.t = 0; ui.timer(null); G.run(() => back(O.in)); } });
  if (how === 'caught') G.trigs.push({ when: () => true, run: () => G.run(offer) });
  else { O.t = 40; G.trigs.push({ when: () => true, run: () => ui.toast(T.sneakIn, 5000) }); }
  async function back(wasIn) {
    if (wasIn) await G.say(T.timeUp);
    else { V.root.visible = true; V.pos.set(0, 0, -.9); G.face(V, m.pos.x, m.pos.z); G.audio.door(); G.audio.sting(); await G.say(T.sneakUp); }
    await offer();
  }
  async function offer() {
    const first = !S.caught; S.caught++; G.save();
    ui.cine(true); ui.timer(null); O.t = 0; O.in = true; G.audio.setMood('caught');
    V.root.visible = true; V.go = null; V.pos.set(0, 0, -6.3); V.root.rotation.y = 0; V.setPose('offer'); V.setFace('sly'); V.lookOverride = undefined;
    m.go = null; m.pos.set(0, 0, -3.9); l.pos.set(-.85, 0, -3.6); p.pos.set(.85, 0, -3.5); l.stay = p.stay = true; for (const k of G.party) G.face(k, 0, -6.3);
    cam.cut([2.7, 1.8, -2], [0, 1.5, -5.8], 50); cam.move([2.2, 1.7, -2.6], [0, 1.6, -6], 6, 46);
    if (first) {                                   // the first visit is the whole scene...
      await G.say(T.offers[0]);
      if (!F.saidNo) { G.flag('saidNo'); await G.say(T.braveNo); G.brave(); }
      for (;;) { const i = await ui.choice(T.escWordAsk, ['CONSPICUOUS', 'PUNCTUAL', 'CONTRABAND'], 'Louis has an idea'); if (i === 1) { G.audio.right(); break; } G.audio.wrong(); await G.say(T.escWordWrong); }
      await G.say(T.escapes[0]);
    } else {                                       // ...after that, one new line and straight to the escape
      await G.say(T.officeAgain[(S.caught - 2) % T.officeAgain.length]);
      p.setPose('cheer'); await G.say(T.officeAgainEsc);
    }
    p.setPose(null); V.setPose('clasp'); V.lookOverride = null;
    await G.walk(V, 1.7, -7.1, 2.6); await G.walk(V, 1.0, -8.2, 2.6, [1.0, -12]);
    l.stay = p.stay = false; cam.release(); ui.cine(false);
    O.t = 30; ui.toast(T.tipOffice, 8000, true); goal(G);
  }
}
// Mind-reading bonus (never needed): Presley finds out which hand he is hiding.
function bonusGlove(G) {
  if (G.S.flags.knowsGlove) return;
  G.flag('knowsGlove'); G.clue('glovehint'); G.afterMind.push(() => G.say(T.bonusGlove));
}
const ROOMS = { gallery, landing, classroom, vane, library, dinner, pool, assembly, dorm, music, tower, office };

export async function showComplete(G) {
  const S = G.S, ui = G.ui;
  S.done = true; G.clue('mystery2'); G.save(); G.lock++;
  document.body.classList.remove('talk', 'spotting'); ui.cine(false); ui.hud(false);
  G.audio.setMood('complete'); G.audio.womp();
  try { localStorage.setItem('tt-ch3', '1'); } catch { /* private browsing */ }        // Chapter Three is now on the title screen
  const r = await ui.complete(S, Math.max(1, Math.round(S.t / 60)), { c: T.complete, clue: 'mystery2', extra: `<div><b>${S.feathers.length}/10</b>crow feathers</div>`, next: true, nextLabel: 'On to Chapter Three' });
  if (r === 'next') { G.lock = 0; await G.nextChapter(3); }                 // (Chapter Three's fresh save copies this notebook first)
  try { localStorage.removeItem('tt-save-ch2'); } catch { /* nothing to clear */ }
  if (r === 'next') return;
  location.reload();
}
