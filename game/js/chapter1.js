// chapter1.js — the story of Chapter One, area by area: what can be picked up, read, opened, and what happens then.
import * as THREE from 'three';
import { T, CIPHER, LIFT_CODE } from './story.js';
import { makeMarionette, makeRat, junkMesh } from './characters.js';
import { damp, clamp, additive, TEX, M, rr } from './gfx.js';
import * as MZ from './maze.js';
import { THEATRE as TC } from './areas.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const has = (G, g) => G.S.gadgets.includes(g);

export function enter(G, id) { G.speed = 3.5; G.poi = null; G.chase = null; ({ corridor, ward, records, floor13 })[id](G); }

// What Louis says when there is nothing nearby to read.
export function hint(G) {
  const S = G.S, F = S.flags, j = k => S.junk.includes(k), h = T.hints, a = G.area.id;
  if (a === 'corridor') return !has(G, 'glove') ? (['spring', 'glove', 'tape'].every(j) ? h.invent : h.junk) : !F.metHollow ? h.far : !F.key ? h.key : h.ward;
  if (a === 'ward') return !F.chart ? h.chart : !F.riddle ? h.riddle : has(G, 'torch') ? h.records : !j('bulb') ? h.bulb : !j('battery') ? h.battery : !j('broom') ? h.broom : h.invent;
  if (a === 'records') return !F.file ? h.file : G.malina.pos.z < 1.3 ? h.liftIn : h.lift;
  if (F.unmasked) return h.run;
  return !has(G, 'squeak') ? (!j('bedpan') ? h.bedpan : !j('mouse') ? h.mouse : h.invent) : !F.ring ? h.xhand : h.theatre;
}
export function onInvent(G, g) {
  if (g === 'glove') G.goal(G.S.flags.metHollow ? 'key' : 'start');
  if (g === 'torch') G.goal('recordsDoor');
  if (g === 'squeak') G.goal('theatre');
}
export function onCollect() {}

// Malina's Grabber-Glove shoots out on its spring, grabs, and comes back.
function gloveGrab(G, target, onReach) {
  return new Promise(res => {
    const m = G.malina; G.face(m, target.x, target.z); m.setPose(target.y > 1.9 ? 'reachUp' : 'aim', 12);
    const glove = junkMesh('glove'); glove.userData.halo.visible = false; glove.scale.setScalar(1.3); G.scene.add(glove);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(), V3()]), new THREE.LineBasicMaterial({ color: 0xd8dcd0 })); line.frustumCulled = false; G.scene.add(line);
    const hand = V3(); let u = 0, reached = false;
    G.tick((dt, rdt) => {
      u += rdt * (G.fast ? 6 : 1);
      if (u > .22 && !G._spr) { G._spr = true; G.audio.sproing(); }
      const ext = u < .25 ? 0 : u < .5 ? (u - .25) / .25 : u < .68 ? 1 : Math.max(0, 1 - (u - .68) / .35);
      m.J.foreR.localToWorld(hand.set(0, -.22, 0)); glove.position.lerpVectors(hand, target, ext); glove.lookAt(target); glove.rotateX(Math.PI / 2);
      const p = line.geometry.attributes.position; p.setXYZ(0, hand.x, hand.y, hand.z); p.setXYZ(1, glove.position.x, glove.position.y, glove.position.z); p.needsUpdate = true;
      if (u >= .5 && !reached) { reached = true; onReach?.(glove); }
      if (u >= 1.08) { glove.removeFromParent(); line.removeFromParent(); m.setPose(null); G._spr = false; res(); return true; }
    });
  });
}
function standardThinkers(G) {
  const id = G.area.id;
  return [{ obj: G.louis, y: 1.75, text: T.thoughts.louis[id] }, { obj: G.malina, y: 1.9, text: T.thoughts.malina[id] }];
}
function bonusVexmoor(G) {
  if (G.S.flags.knowsVexmoor) return;
  G.flag('knowsVexmoor'); G.clue('vexmoor'); G.afterMind.push(() => G.say(T.bonus.vexmoor));
}

// =====================================================================================================
// THE ENTRANCE CORRIDOR
// =====================================================================================================
function corridor(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, V = G.villain, m = G.malina, ui = G.ui, cam = G.cam;
  for (const [k, [x, z]] of Object.entries(R.junk)) G.addPickup(k, x, z);
  if (!R.key) { R.key = junkMesh('key'); R.key.position.set(R.hook.x, R.hook.y - .05, R.hook.z); R.key.scale.setScalar(1.25); a.group.add(R.key); a.billboards.push(R.key.userData.halo); }
  R.key.visible = !F.key; R.wardDoor.set(0); R.wardDoor.target = 0; R.staffDoor.set(0); R.staffDoor.target = 0;
  if (!F.hollowGone) { V.root.visible = true; V.setDisguise(true); V.pos.set(R.hollow.x, 0, R.hollow.z); V.root.rotation.y = 0; V.setPose('clasp'); V.setFace('sly'); }
  G.thinkers = [{ obj: V, y: 2.75, text: T.thoughts.hollow, range: 40, seen: () => bonusVexmoor(G) }, ...standardThinkers(G)];
  G.goal(!F.metHollow ? (S.junk.length ? 'junk1' : 'start') : !F.key ? 'key' : 'ward');

  const readSign = async () => { G.flag('sign'); await G.say(T.sign); };
  G.reads.push({ x: R.sign.x, z: R.sign.z, r: 4.2, when: () => !F.sign, run: readSign });
  G.trigs.push(
    { when: () => !F.intro, run: () => G.run(intro) },
    { when: () => F.moved && !F.sign && m.pos.z < -5.6, run: () => ui.toast(T.tipSign, 8000, true) },
    { when: () => !F.sign && m.pos.z < -9.5, run: () => G.run(readSign) },
    { when: () => !F.metHollow && m.pos.z < -12.5, run: () => { if (!G.mindUsed()) ui.toast(T.hollowFar, 9000); } },
    { when: () => !F.metHollow && m.pos.z < -22.6, run: () => G.run(meet) },
  );
  G.act({ x: R.hook.x + .4, z: -32.7, r: 1.7, label: 'Reach for the key', when: () => !F.key && F.metHollow, run: hook });
  G.act({ x: 0, z: -33.2, r: 1.5, label: 'Open the doors', when: () => F.metHollow, run: door });

  async function intro() {
    ui.cine(true); cam.cut([0, 3.1, -11], [0, 1.5, -30], 52);
    G.louis.pos.set(-.8, 0, -4.5); G.presley.pos.set(.75, 0, -4.4); G.louis.stay = G.presley.stay = true; for (const k of G.party) k.root.rotation.y = Math.PI;
    cam.move([.3, 2.2, -9.4], [0, 1.1, -4.6], 9, 50);
    await ui.fade(false, 1200);
    await G.say(T.intro[0]);
    cam.move([1.1, 1.25, -7.6], [0, 1.05, -4.9], 3.5, 42);
    await G.say(T.intro[1]);
    cam.move([-.9, 1.2, -6.9], [0, 1.1, -4.8], 3, 38);
    await G.say(T.intro[2]);
    G.louis.stay = G.presley.stay = false; cam.release(); ui.cine(false); G.flag('intro');
    ui.toast(G.input.touch || 'ontouchstart' in window ? T.tipMove : T.tipMoveKeys, 12000, true);
  }
  async function meet() {
    ui.cine(true); G.flag('metHollow');
    G.walk(G.louis, -.8, -23.9, 2.2, [0, -28]); G.walk(G.presley, .8, -23.8, 2.2, [0, -28]); G.walk(m, 0, -24.4, 2.4, [0, -28]);
    await cam.move([-1.7, 1.5, -21.4], [.2, 1.75, -28], 1.6, 50);
    await G.say(T.hollowMeet[0]);
    cam.move([.9, 1.75, -25.6], [0, 2.05, -28], 1.4, 38);
    V.setPose('offer'); await G.say(T.hollowMeet[1]);
    V.setPose('point'); V.lookOverride = { x: R.hook.x, y: 3, z: R.hook.z }; cam.move([1.6, 1.7, -27.2], [-1.4, 2.5, -33.5], 1.6, 48);
    await G.say(T.hollowMeet[2]);
    V.setPose('clasp'); V.lookOverride = undefined; cam.move([.9, 1.75, -25.6], [0, 2.05, -28], 1.2, 38);
    await G.say(T.hollowMeet[3]);
    // off he glides
    cam.move([-1.9, 1.6, -24.6], [1.6, 1.4, -29.5], 1.8, 50);
    R.staffDoor.target = 1; G.audio.door();
    await G.walk(V, 1.7, -29.5, 1.7); await G.walk(V, 3.5, -29.5, 1.7);
    V.root.visible = false; R.staffDoor.target = 0; G.audio.slam();
    await G.say(T.hollowMeet[4]);
    G.face(G.louis, m.pos.x, m.pos.z); cam.move([.5, 1.2, -25.6], [-.6, 1.05, -23.9], 1.2, 40);
    await G.say(T.hollowMeet[5]);
    G.louis.stay = G.presley.stay = false;
    G.flag('hollowGone'); cam.release(); ui.cine(false); G.goal(has(G, 'glove') ? 'key' : 'junk1');
  }
  async function hook() {
    if (!has(G, 'glove')) { await G.say(T.hookNoGlove); G.goal('junk1'); return; }
    await gloveGrab(G, V3(R.hook.x, R.hook.y, R.hook.z), () => { R.key.visible = false; });
    G.flag('key'); G.audio.pickup(); await G.say(T.hookGlove); G.goal('ward');
  }
  async function door() {
    if (!F.key) return G.say(T.wardLocked);
    R.wardDoor.target = 1; G.audio.door(); await G.wait(650);
    await G.goto('ward', 'door');
  }
}

// =====================================================================================================
// WARD 7
// =====================================================================================================
function ward(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, m = G.malina, ui = G.ui;
  for (const [k, [x, z]] of Object.entries(R.junk)) G.addPickup(k, x, z);
  G.addPickup('bulb', R.bulb.x - .02, R.bulb.z, { y: R.bulb.y, auto: false });
  const sconceOff = () => { R.sconce.on = false; R.sconceBulb.visible = false; }; if (S.junk.includes('bulb')) sconceOff();
  R.recordsDoor.set(F.riddle ? 1 : 0); R.recordsDoor.target = F.riddle ? 1 : 0;
  G.goal(!F.chart ? 'wardLook' : !F.riddle ? 'recordsDoor' : has(G, 'torch') ? 'recordsDoor' : 'torch');
  const wc = R.wheelchair, rat = (R.rat ||= (() => { const r = makeRat(); a.group.add(r); r.visible = false; return r; })());
  G.thinkers = [...standardThinkers(G), { obj: wc, y: 1.3, text: T.thoughts.chair }, { obj: rat, y: .5, text: T.thoughts.rat }];

  const readChart = async () => { G.louis.setPose('read'); await G.say(T.chart); G.louis.setPose(null); G.clue('chart'); G.flag('chart'); G.goal('recordsDoor'); };
  G.act({ x: R.chart.x, z: R.chart.z, r: 1.6, label: 'Read the chart', when: () => !F.chart, run: readChart });
  G.reads.push({ x: R.chart.x, z: R.chart.z, r: 2.2, run: readChart }, { x: R.plaque.x, z: R.plaque.z, r: 2.4, when: () => !F.riddle, run: () => G.say(T.plaque) });
  G.act({ x: R.bulb.sx, z: R.bulb.sz, r: 1.7, label: 'Reach for the bulb', when: () => !S.junk.includes('bulb'), run: async () => {
    if (!has(G, 'glove')) return G.say(T.bulbNoGlove);
    await gloveGrab(G, V3(R.bulb.x, R.bulb.y, R.bulb.z), () => { sconceOff(); G.removePickup('bulb'); });
    await G.collect('bulb');
  } });
  G.act({ x: 0, z: -.9, r: 1.3, label: 'Try the door', run: () => G.say(T.wardBack) });
  G.act({ x: R.plaque.x + .2, z: R.plaque.z, r: 1.7, label: () => F.riddle ? 'Go in' : 'Open the door', run: async () => {
    if (!F.chart) return G.say(T.wardSearch);
    while (!F.riddle) {
      const opts = ['ominous', 'dilapidated', 'infirmary'], i = await ui.choice(T.riddleAsk, opts.map(o => o.toUpperCase()), 'The riddle door');
      if (i === 1) { G.audio.right(); G.flag('riddle'); S.spawn = 'records'; G.save(); R.recordsDoor.target = 1; G.audio.door(); await G.say(T.riddleRight); }
      else { G.audio.wrong(); await G.say([T.riddleWrong[opts[i]]]); }
    }
    if (!has(G, 'torch')) { await G.say(T.tooDark); G.goal('torch'); return; }
    await G.say(T.braveDark); G.brave();
    await G.goto('records', 'door');
  } });
  G.trigs.push({ when: () => !F.wardSeen, run: () => { G.flag('wardSeen'); ui.toast(T.wardEnter[0], 9000); } });

  // things that move when you are not looking
  let crept = 0, whipped = false, gust = 4, ratT = 6, ratK = -1;
  G.tick(dt => {
    const d = dist(wc.position, m.pos), seen = G.onScreen(wc.position.x, .6, wc.position.z, 1.05);
    if (!seen && d > 3.2 && !G.lock) {
      const dx = m.pos.x - wc.position.x, dz = m.pos.z - wc.position.z, st = 1.3 * dt;
      wc.position.x = clamp(wc.position.x + dx / d * st, -3.6, 3.6); wc.position.z = clamp(wc.position.z + dz / d * st, -20, -2.5); wc.rotation.y = Math.atan2(dx, dz); crept += st;
    } else if (seen && crept > 2.2 && d < 10) { crept = 0; G.audio.creak(.45); G.quip('chair'); }
    if (!whipped && dist({ x: 5.2, z: -8.6 }, m.pos) < 2.6) { whipped = true; G.audio.page(); G.audio.rattle(); G.quip('whip'); R.whip.gust = 1; G.tween(.25, k => { R.whip.open = .35 + .65 * k; }); }
    gust -= dt; if (gust < 0) { gust = rr(4, 9); const c = R.curtains[(Math.random() * R.curtains.length) | 0]; c.gust = 1; }
    ratT -= dt; if (ratT < 0 && ratK < 0 && m.pos.z < -6) { ratK = 0; rat.visible = true; ratT = rr(18, 30); G.quip('rat'); G.audio.squeak(1); }
    if (ratK >= 0) { ratK += dt / 3.2; rat.position.set(-5.2 + ratK * 10.4, 0, -13.5 + Math.sin(ratK * 9) * .25); rat.rotation.y = Math.PI / 2 + Math.cos(ratK * 9) * .3; if (ratK >= 1) { ratK = -1; rat.visible = false; } }
  });
}

// =====================================================================================================
// THE RECORDS ROOM
// =====================================================================================================
function records(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, m = G.malina, ui = G.ui, L = G.lift;
  L.setOpen(0); L.target = 0; L.rate = 3; L.setFloor(1); L.tail.visible = false;
  m.basePose = { armR: [-1.2, 0, -.12], foreR: [-.35, 0, 0] };
  G.goal(F.file ? 'lift' : 'file');
  R.drawer.position.x = R.drawer.userData.x0 - (F.file ? .42 : 0);
  // the marionette in the corner
  const pm = G.addNpc(makeMarionette()); pm.pos.set(R.puppetSpot.x, 1.25, R.puppetSpot.z); pm.root.rotation.y = Math.PI * .9; pm.setPose('limp');
  G.tick(() => { pm.lookOverride = dist(pm.pos, m.pos) < 6.5 ? { x: m.pos.x, y: 2.2, z: m.pos.z } : null; });
  for (const fp of R.prints || []) fp.removeFromParent(); R.prints = [];
  const showPath = () => {
    if (R.prints.length) return;
    const cell = [clamp(Math.round(m.pos.x / MZ.CELL + (MZ.COLS - 1) / 2), 0, MZ.COLS - 1), clamp(Math.round((m.pos.z - MZ.Z0 - MZ.CELL / 2) / MZ.CELL), 0, MZ.ROWS - 1)];
    const p = MZ.path(MZ.open(...cell) ? cell : MZ.START, F.file ? MZ.EXIT : MZ.FILE_STAND) || [];
    for (let i = 0; i < p.length; i++) for (const off of [-.5, 0]) {
      const n = p[Math.min(i + 1, p.length - 1)], x = MZ.cellX(p[i][0]) + (MZ.cellX(n[0]) - MZ.cellX(p[i][0])) * (off + .5), z = MZ.cellZ(p[i][1]) + (MZ.cellZ(n[1]) - MZ.cellZ(p[i][1])) * (off + .5);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), additive({ map: TEX.glow, color: 0xc7a0ff, opacity: .8 })); f.rotation.x = -Math.PI / 2; f.position.set(x, .03, z); a.group.add(f); R.prints.push(f);
    }
    G.afterMind.push(async () => ui.toast(T.bonus.path, 7000));
  };
  G.thinkers = [{ obj: G.louis, y: 1.75, text: T.thoughts.louis.records, seen: showPath }, { obj: G.malina, y: 1.9, text: T.thoughts.malina.records }, { obj: pm, y: 1.5, text: T.thoughts.puppet }];
  G.trigs.push({ when: () => !F.recSeen, run: () => G.run(async () => { G.flag('recSeen'); await G.say([T.recordsEnter[0], ...T.recordsGoal]); }) });
  G.reads.push({ x: R.puppetSpot.x - .6, z: R.puppetSpot.z + .6, r: 2.6, when: () => !F.puppet, run: async () => { await G.say(T.puppet); G.flag('puppet'); G.clue('troupe'); } });
  G.act({ x: R.file.x, z: R.file.z, r: 1.5, label: 'Open drawer W-7', when: () => !F.file, run: async () => {
    G.louis.setPose('read');
    await gloveGrab(G, V3(R.file.fx, R.file.fy, R.file.z), () => { G.audio.creak(.5); G.tween(.5, k => { R.drawer.position.x = R.drawer.userData.x0 - .42 * k; }); });
    await G.say(T.fileOpen);
    await ui.cipher(CIPHER.plain, CIPHER.key);
    await G.say(T.fileSolved); G.louis.setPose(null);
    G.clue('file'); G.flag('file'); G.brave(); G.goal('lift');
  } });
  G.act({ x: 0, z: 2.7, r: 2.0, label: 'Call the lift', when: () => L.target === 0 && m.pos.z > 1.4, run: async () => { G.audio.clunk(); await G.wait(500); G.audio.ding(); L.target = 1; } });
  G.act({ x: .7, z: .3, r: 1.5, label: 'Lift buttons', when: () => m.pos.z < 1.2, run: async () => {
    if (!F.file) return G.say(T.liftNoCode);
    G.goal('code');
    if (await ui.liftPanel({ code: LIFT_CODE, note: true }) === 'go') await liftRide(G);
  } });
  // the torch: a real spotlight that swings with Malina and throws the cabinets' shadows about
  G.tick(() => {
    const fx = Math.sin(m.root.rotation.y), fz = Math.cos(m.root.rotation.y), s = a.spot;
    s.x = m.pos.x + fx * .35; s.z = m.pos.z + fz * .35; s.y = 1.35; s.tx = m.pos.x + fx * 6; s.tz = m.pos.z + fz * 6; s.ty = .7; s.intensity = m.pos.z > 5.6 ? 18 : 0; s.decay = .9;   // off in the lit lobby and the lift
  });
}
async function liftRide(G) {
  const L = G.lift, [m, l, p] = G.party, cam = G.cam, ui = G.ui;
  ui.cine(true); G.riding = true; l.stay = p.stay = true;
  G.walk(m, 0, .35, 2, [0, 5]); G.walk(l, -.7, .15, 2.6, [0, 5]); await G.walk(p, .65, .1, 2.6, [0, 5]);
  cam.move([-1.15, 2.3, -1.1], [.3, .9, .9], 1.2, 70);
  L.rate = 3; L.target = 0; await G.wait(700); G.audio.slam(); cam.shake = .15;
  G.audio.bed('hum', 1); G.audio.setMood('lift');
  const ride = G.tween(8.5, (k, lin) => { L.setFloor(1 + lin * 12); cam.shake = Math.max(cam.shake, .025 + .03 * Math.sin(lin * 40)); L.glow.material.color.setScalar(Math.random() > .06 ? 1.8 : .5); });
  await Promise.all([ride, G.say(T.liftRide)]);
  L.glow.material.color.setScalar(1.8);
  G.setArea('floor13', 'lift', true); cam.dist = 4.2; cam.pitch = .25;
  G.audio.bed('hum', 0); G.audio.ding(true); cam.shake = .12; l.stay = p.stay = true;
  await G.wait(700);
  L.rate = 1.6; L.target = 1; G.audio.door();
  await cam.move([0, 1.75, -1.0], [0, 1.3, 7], 2.2, 60);
  await G.say(T.f13Enter[0]); G.brave(); await G.say(T.f13Enter[1]);
  G.riding = false; l.stay = p.stay = false; G.flag('f13'); G.S.spawn = 'lobby'; G.save();
  cam.yaw = Math.PI; cam.release(); ui.cine(false); G.goal('f13');
}

// =====================================================================================================
// FLOOR 13
// =====================================================================================================
function floor13(G) {
  const a = G.area, R = a.refs, S = G.S, F = S.flags, m = G.malina, ui = G.ui, V = G.villain, L = G.lift;
  if (!G.riding) { L.setOpen(1); L.target = 1; } L.setFloor(13); L.tail.visible = false;
  G.addPickup('bedpan', 1.3, 5.6); G.addPickup('mouse', 1.9, 12.9);
  R.theatreDoor.set(0); R.theatreDoor.target = 0; R.theatreDoor.blocker.on = true;
  V.root.visible = true; V.pos.set(R.hollow.x, 0, R.hollow.z); V.root.rotation.y = 0; V.setDisguise(!F.unmasked); V.setPose('clasp'); V.setFace('sly');
  for (const mm of V.mask) mm.visible = !F.unmasked;
  G.troupe = R.puppetHang.map(([x, z], i) => { const pm = G.addNpc(makeMarionette([0xa02a26, 0x2a5a8a, 0x8a7a1a][i])); pm.pos.set(x, 1.75, z); pm.root.rotation.y = Math.PI + i; pm.setPose('limp'); pm.lookOverride = null; return pm; });
  G.goal(has(G, 'squeak') ? 'theatre' : F.xray ? 'squeak' : 'f13');
  G.thinkers = [{ obj: V, y: 2.75, text: () => V.disguised ? T.thoughts.hollow2 : T.thoughts.vexmoor, range: 30 }, ...standardThinkers(G),
    ...G.troupe.map(pm => ({ obj: pm, y: 1.4, text: () => G.chase ? T.thoughts.puppet2 : T.thoughts.puppet })),
    { obj: { x: -5.8, y: 0, z: 16.2 }, y: 2.8, text: T.thoughts.skeleton, range: 9 }];
  G.reads.push(
    { x: R.qsign.x, z: R.qsign.z, r: 2.6, when: () => !F.qsign, run: async () => { await G.say(T.qsign); G.flag('qsign'); } },
    { x: R.crate.x, z: R.crate.z, r: 2.0, when: () => !F.crate, run: async () => { await G.say(T.crate); G.flag('crate'); G.clue('troupe'); } },
  );
  const readHand = async () => { await G.say(T.hand); G.flag('ring'); G.clue('ring'); };
  G.reads.push({ x: R.hand.x, z: R.hand.z, r: 2.6, when: () => !F.ring, run: readHand });
  G.act({ x: R.hand.x + .6, z: R.hand.z, r: 1.7, label: 'Look at the X-ray', when: () => !F.ring && !F.unmasked, run: readHand });
  G.act({ x: 0, z: 22.2, r: 1.7, label: 'Open the doors', when: () => !F.unmasked, run: async () => {
    if (!S.words.includes('apprehensive')) await G.say(T.apprehensive);
    if (!has(G, 'squeak')) { await G.say(T.needSqueak); G.goal('squeak'); return; }
    await G.say(T.goIn); G.S.spawn = 'theatreDoor'; G.save();
    await showdown(G);
  } });
  G.trigs.push(
    { when: () => dist(R.wheelchair, m.pos) < 3 && !F.unmasked, run: () => ui.toast(T.chairGag) },
    { when: () => !F.xray && m.pos.z > 10.6, run: () => G.run(async () => { G.flag('xray'); await G.say(T.xrayEnter); if (!has(G, 'squeak')) G.goal('squeak'); }) },
  );
  // the X-ray room whispers, and its skeletons move when nobody is looking
  let changes = 0;
  G.tick(dt => {
    const inX = m.pos.z > 9.6 && m.pos.z < 23.2;
    G.audio.bed('whisper', inX && !G.chase ? 1 : 0);
    if (G.audio.mood !== (m.pos.z > 23.6 ? 'theatre' : 'xray') && !G.chase && !G.lock && !G.riding) G.audio.setMood(m.pos.z > 23.6 ? 'theatre' : 'xray');
    if (!inX) return;
    for (const pl of R.plates) {
      const seen = G.onScreen(pl.x, 1.85, pl.z, 1.1);
      if (!seen) { pl.away += dt; if (pl.away > 1.6 && !pl.changed) { pl.changed = true; pl.pose = (pl.pose + 1 + ((Math.random() * 3) | 0)) % R.xtex.length; pl.m.material.map = R.xtex[pl.pose]; } }
      else { pl.away = 0; if (pl.changed && dist(pl, m.pos) < 9) { pl.changed = false; if (++changes === 2) G.quip('skeleton'); if (changes === 7) G.quip('skeleton2'); } }
    }
  });
  if (F.unmasked) beginChase(G);
}

// ----- the Operating Theatre -----
async function showdown(G) {
  const a = G.area, R = a.refs, V = G.villain, [m, l, p] = G.party, cam = G.cam, ui = G.ui, F = G.S.flags;
  const headY = 2.02, vz = 30.2;
  ui.cine(true); G.audio.setMood('theatre'); G.audio.bed('whisper', 0); l.stay = p.stay = true;
  R.theatreDoor.target = 1; R.theatreDoor.blocker.on = false; G.audio.door();
  cam.move([1.3, 1.9, 19.2], [0, 1.6, 30], 1.2, 55); await G.wait(900);
  G.walk(l, -.9, 26.2, 1.7, [0, 31]); G.walk(p, .8, 26.2, 1.7, [0, 31]); G.walk(m, 0, 26.7, 1.7, [0, 31]);
  await cam.move([0, 2.7, 23.6], [0, 1.7, TC.z], 4.2, 60);
  R.theatreDoor.target = 0; R.theatreDoor.blocker.on = true; await G.wait(500); G.audio.slam(); cam.shake = .2;
  cam.move([-4.4, 4.4, 26.0], [0, 1.1, TC.z + .5], 4, 55);
  await G.say(T.theatreEnter[0]);
  // he comes round the table
  cam.move([2.9, 1.7, 27.3], [.4, 1.75, 30.6], 3, 46);
  await G.walk(V, 1.55, 33.2, 1.6); await G.walk(V, 1.55, 30.8, 1.6); await G.walk(V, 0, vz, 1.4, [0, 26]);
  const onV = () => cam.move([-.75, 1.5, 27.9], [0, headY, vz], 1.0, 40), onKids = () => cam.move([.9, 1.9, 29.3], [0, 1.0, 26.5], 1.0, 42), wide = () => cam.move([4.3, 1.7, 27.9], [0, 1.3, 28.4], 1.2, 56);
  const shots = { H: onV, V: onV, M: onKids, L: onKids, N: wide };
  ui.onLine = who => { if (who) shots[who]?.(); };
  await G.say(T.offer.slice(0, 2)); V.setPose('offer'); await G.say(T.offer.slice(2, 4));
  m.setPose('akimbo'); await G.say([T.offer[4]]); V.setPose('doctor'); await G.say([T.offer[5]]); m.setPose(null);
  ui.onLine = null;
  // --- spot the giveaway ---
  await cam.move([-.55, 1.45, 27.45], [0, 1.2, vz], 1.4, 50);
  ui.cine(false); document.body.classList.add('talk', 'spotting');
  if (F.knowsVexmoor) await G.say(T.spotKnew);
  G.goal('spot'); ui.toast(T.tipSpot, 20000, true);
  const anchors = { mask: [V.J.head, V3(0, .1, .12)], brow: [V.J.head, V3(-.05, .26, .12)], scope: [V.J.torso, V3(.07, .36, .17)], clip: [V.J.foreR, V3(0, -.44, .08)], shoes: [V.J.shinL, V3(0, -.5, .12)], ring: [V.ring, V3(0, 0, 0)] };
  let hot = !!F.knowsVexmoor, bubbleT = 0;
  await new Promise(done => {
    const tmp = V3();
    const stop = G.tick((dt, rdt) => {
      for (const [id, [obj, off]] of Object.entries(anchors)) {
        const e = ui.spotEls?.[id]; if (!e) continue; obj.localToWorld(tmp.copy(off)).project(G.camera);
        e.style.left = (tmp.x + 1) / 2 * innerWidth + 'px'; e.style.top = (1 - tmp.y) / 2 * innerHeight + 'px';
      }
      ui.spotEls?.ring?.classList.toggle('hot', hot);
      V.ringGlow.material.opacity = hot ? .5 + .4 * Math.sin(G.t * 6) : 0; V.ringGlow.quaternion.copy(V.ring.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(G.camera.quaternion);
      if (bubbleT > 0) { bubbleT -= rdt; const b = ui.bubble(0); V.J.head.localToWorld(tmp.set(0, .5, 0)).project(G.camera); b.textContent = T.thoughts.hollow2; b.style.display = bubbleT > 0 ? 'block' : 'none'; b.style.left = (tmp.x + 1) / 2 * innerWidth + 'px'; b.style.top = (1 - tmp.y) / 2 * innerHeight + 'px'; }
    });
    const root = document.getElementById('spots');
    ui.spots(Object.keys(anchors), async id => {
      if (G.ui.talking) return;
      if (id === 'ring') { G.audio.right(); G.tickers.splice(G.tickers.indexOf(stop), 1); ui.spots(null); ui.hideBubbles(); V.ringGlow.material.opacity = 0; done(); return; }
      ui.spotEls[id].classList.add('done'); G.audio.wrong(); root.style.display = 'none'; await G.say([T.spotWrong[id]]); root.style.display = 'block';
    });
    if (!G.mindUsed() && !hot) {             // Presley can help, if she hasn't read a mind today. Never needed.
      const ask = document.createElement('button'); ask.className = 'btn glow'; ask.id = 'spotAsk'; ask.innerHTML = 'Presley<small>read his mind</small>'; root.append(ask);
      ask.addEventListener('click', e => { e.stopPropagation(); ask.remove(); try { localStorage.setItem('tt-mind', new Date().toDateString()); } catch { /* fine */ } G.audio.whoosh(); G.grade.uniforms.magic.value = .8; hot = true; bubbleT = 6; ui.toast(T.bonus.ring, 6000); G.refreshHud(); });
    }
  });
  document.body.classList.remove('talk', 'spotting'); ui.cine(true); $toastOff();
  wide(); m.setPose('point'); await G.say(T.spotRight);
  for (;;) {
    const opts = ['dilapidated', 'suspicious', 'quarantine'], i = await ui.choice('\u201cDoctors don\u2019t wear crow-feather rings. That is very\u2026\u201d<br><i>Which word means: something seems wrong and you don\u2019t trust it?</i>', opts.map(o => o.toUpperCase()));
    if (i === 1) { G.audio.right(); break; } G.audio.wrong(); await G.say([T.wordWrong[opts[i]]]);
  }
  await G.say(T.unmask1);
  // --- the unmasking ---
  cam.move([4.4, 1.6, 28.4], [0, 1.35, 28.4], 1.0, 60); V.setPose('shock'); V.setFace('shock');     // side-on: the Baron on one side, the children on the other
  await G.say(T.unmask2);
  const mk = V3(); V.J.head.localToWorld(mk.set(0, .1, .14));
  let fly = null;
  await gloveGrab(G, mk, glove => { for (const mm of V.mask) mm.visible = false; fly = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshStandardMaterial({ color: 0xdfe8e0, roughness: .9 })); fly.scale.set(1.2, .8, .5); glove.add(fly); fly.position.set(0, .12, 0); });
  G.grade.uniforms.flash.value = 1.4; a.flash = 1; G.audio.thunder(0); G.audio.sting(); G.audio.setMood('silence');
  V.setDisguise(false); V.setPose('rage'); V.setFace('rage'); cam.shake = .3;
  for (const k of [m, l, p]) { k.setPose('shock', 14); k.setFace('shock'); }
  cam.cut([.55, 1.35, 28.7], [0, headY + .02, vz], 36); cam.move([.4, 1.45, 28.3], [0, headY, vz], 5, 40);
  await G.wait(1300);
  const U = T.unmask3; ui.onLine = who => { if (who) shots[who]?.(); };
  await G.say([U[0]]); for (const k of [m, l, p]) k.setPose(null);
  await G.say([U[1]]); V.setPose('offer'); V.setFace('sly'); await G.say([U[2]]);
  l.setFace('worried'); await G.say([U[3]]); V.setPose('akimbo'); await G.say([U[4]]);
  m.setPose('akimbo'); m.setFace('brave'); await G.say([U[5]]); l.setPose('akimbo'); l.setFace('brave'); await G.say([U[6]]);
  p.setPose('cheer'); p.setFace('brave'); await G.say([U[7]]); G.brave(Math.max(1, 4 - G.S.heart)); await G.say([U[8]]);
  V.setPose('rage'); V.setFace('rage'); cam.shake = .2; await G.say([U[9]]);
  ui.onLine = null; G.clue('unmasked'); G.flag('unmasked'); G.S.spawn = 'chase'; G.save();
  for (const k of [m, l, p]) { k.setPose(null); k.setFace('worried'); }
  cam.yaw = 0; cam.release(); ui.cine(false);
  beginChase(G);
}
const $toastOff = () => document.getElementById('toast').classList.remove('on');

// ----- the chase back to the lift -----
function beginChase(G) {
  const a = G.area, R = a.refs, V = G.villain, m = G.malina, ui = G.ui, [, l, p] = G.party, L = G.lift, F = G.S.flags;
  const ch = G.chase = { wait: 2.2, trip: rr(5, 8), tripT: 0, troupe: F.squeaked ? 'distracted' : 'hang', sq: null, sqT: 0, fin: false, vz: 4.6 };
  l.stay = p.stay = false; G.speed = 4.4; G.audio.setMood('chase'); G.audio.bed('whisper', 0); G.goal('run'); ui.toast(T.tipRun, 6000, true);
  R.theatreDoor.target = 1; R.theatreDoor.blocker.on = false; G.audio.slam();
  V.root.visible = true; V.setDisguise(false); for (const mm of V.mask) mm.visible = false; V.setPose('grab'); V.setFace('rage');
  if (V.pos.z > 33 || Math.abs(V.pos.x) > .2 && V.pos.z > 31) V.pos.set(0, 0, 28.5);
  L.setOpen(1); L.target = 1;
  const guard = R.puppetGuard, sp = R.squeakSpot;
  if (ch.troupe === 'distracted') G.troupe.forEach((pm, i) => { pm.pos.set(sp.x + Math.cos(i * 2.1) * 1.1, 0, sp.z + Math.sin(i * 2.1) * 1.1); pm.setPose(null); });
  const reset = async (lines) => {
    await G.say(lines); G.brave();
    G.place(a.spawns.chase); V.pos.set(0, 0, 28.5); ch.wait = 2.5; ch.tripT = 0; V.setPose('grab');
  };
  ui.on('squeak', () => {
    if (G.lock || ch.troupe !== 'guard') return;
    ch.troupe = 'throw'; ui.btn.squeak.hidden = true; G.audio.squeak(2);
    const sq = ch.sq = junkMesh('bedpan'); sq.userData.halo.visible = false; sq.scale.setScalar(1.6); G.scene.add(sq); G.npcsExtra = sq;
    const from = V3(m.pos.x, 1.2, m.pos.z);
    G.tween(.9, (k, lin) => { sq.position.set(from.x + (sp.x - from.x) * lin, 1.2 + Math.sin(lin * Math.PI) * 2.2 - lin * 1.05, from.z + (sp.z - from.z) * lin); sq.rotation.x += .3; }).then(() => {
      G.audio.clunk(); G.audio.squeak(3); ch.troupe = 'distracted'; G.flag('squeaked'); G.brave(); ui.toast(T.squeaked, 7000);
    });
  });
  G.tick(dt => {
    if (G.chase !== ch) return true;
    if (G.lock && !ch.fin) return;
    // --- the Baron ---
    if (!ch.fin) {
      ch.wait -= dt;
      if (ch.wait <= 0) {
        if (ch.tripT > 0) { ch.tripT -= dt; if (ch.tripT <= 0) V.setPose('grab'); }
        else {
          const zone = z => z > 24.4 ? 2 : z > 9.45 ? 1 : 0, vzn = zone(V.pos.z), mzn = zone(m.pos.z);
          const tgt = vzn === mzn ? m.pos : vzn > mzn ? { x: 0, z: vzn === 2 ? 23.6 : 8.9 } : { x: 0, z: vzn === 0 ? 10 : 25 };
          const dx = tgt.x - V.pos.x, dz = tgt.z - V.pos.z, d = Math.hypot(dx, dz) || 1, st = 2.75 * dt;
          G.moveCircle(V.pos, dx / d * st, dz / d * st, .3); G.turnTo(V.root, dx, dz, dt, 6);
          ch.trip -= dt; if (ch.trip < 0) { ch.trip = rr(6, 10); ch.tripT = 1.5; V.setPose('squash'); G.audio.slide(); G.quip('trip'); }
        }
        if (dist(V.pos, m.pos) < 1.0) { G.run(() => reset(T.caughtV)); return; }
      }
    } else if (V.pos.z > ch.vz) { V.pos.z = Math.max(ch.vz, V.pos.z - 1.25 * dt); V.pos.x = damp(V.pos.x, 0, 3, dt); V.root.rotation.y = Math.PI; }
    // --- the Mothball Troupe ---
    if (ch.troupe === 'hang' && m.pos.z < 21.6 && m.pos.z > 9.6) {
      ch.troupe = 'drop';
      G.run(async () => {
        G.audio.clatter(14); G.cam.move([m.pos.x * .5, 2.3, 18.5], [0, .9, 11.4], .9, 55);
        G.troupe.forEach((pm, i) => { const x0 = pm.pos.x, z0 = pm.pos.z; pm.setPose(null); G.tween(.7, k => { pm.pos.set(x0 + (guard[i][0] - x0) * k, 1.75 * (1 - k * k), z0 + (guard[i][1] - z0) * k); }); pm.lookOverride = undefined; });
        await G.wait(900); G.audio.clatter(10);
        await G.say(T.troupe); G.cam.release();
        ch.troupe = 'guard'; ui.btn.squeak.hidden = false; ui.btn.squeak.classList.add('glow'); ui.toast(T.tipSqueak, 9000, true);
      });
    }
    G.troupe.forEach((pm, i) => {
      if (ch.troupe === 'guard' || ch.troupe === 'throw') {
        pm.pos.x = guard[i][0] + Math.sin(G.t * 1.6 + i * 2.1) * .75; pm.pos.z = guard[i][1] + Math.cos(G.t * 1.1 + i) * .3; G.face(pm, m.pos.x, m.pos.z);
        if (ch.troupe === 'guard' && dist(pm.pos, m.pos) < .85 && !G.lock) G.run(() => reset(T.caughtP));
      } else if (ch.troupe === 'distracted') {
        const an = G.t * 2.2 + i * 2.1, tx = sp.x + Math.cos(an) * 1.0, tz = sp.z + Math.sin(an) * 1.0, dx = tx - pm.pos.x, dz = tz - pm.pos.z, d = Math.hypot(dx, dz);
        if (d > .05) { const st = Math.min(d, 5.5 * dt); pm.pos.x += dx / d * st; pm.pos.z += dz / d * st; G.turnTo(pm.root, dx, dz, dt, 10); }
      }
    });
    if (ch.troupe === 'distracted') { ch.sqT -= dt; if (ch.sqT < 0) { ch.sqT = 1.3; if (dist(sp, m.pos) < 14) { G.audio.squeak(1); G.audio.clatter(3); } } }
    // --- made it to the lift ---
    if (!ch.fin && m.pos.z < 1.15 && !G.lock) { ch.fin = true; G.run(() => finale(G, ch)); }
  });
}

async function finale(G, ch) {
  const [m, l, p] = G.party, V = G.villain, L = G.lift, cam = G.cam, ui = G.ui, tk = G.grade.uniforms.tk;
  document.body.classList.add('finale'); G.torch.visible = false; ui.setAction(null); ui.btn.squeak.hidden = true; l.stay = p.stay = true; $toastOff();
  if (V.pos.z > 8.6 || V.pos.z < 5) V.pos.set(0, 0, 8.6);
  ch.vz = 4.5; V.setPose('grab');
  G.walk(m, -.3, -.25, 3.2, [0, 6]); G.walk(l, -.9, -.8, 3.6, [0, 6]); G.walk(p, .4, -.15, 3.6, [0, 6]);
  cam.move([-1.05, 2.1, -1.1], [.3, 1.15, 4.2], 1.1, 64);
  L.rate = .35; L.target = .8;
  await G.say(T.liftIn);
  if (G.S.heart < 5) { G.brave(5 - G.S.heart); await G.say(T.heartFull); }
  // floating junk for the telekinesis
  const floaters = [];
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.21, .3), M.paper); f.position.set(rr(-2.4, 2.4), .02, rr(2.4, 7.5)); f.rotation.x = -Math.PI / 2; f.userData = { y: rr(.8, 2.2), sp: rr(1, 3) }; G.area.group.add(f); floaters.push(f); }
  let lift = 0;
  const fl = G.tick((dt) => { for (const f of floaters) { f.position.y = damp(f.position.y, lift ? f.userData.y + Math.sin(G.t * f.userData.sp) * .15 : .02, 3, dt); if (lift) { f.rotation.z += dt * f.userData.sp; f.rotation.x += dt * .7; } } tk.value = damp(tk.value, lift, 4, dt); });
  for (;;) {
    G.goal('hug'); ui.toast(T.tipHug, 12000, true); ui.btn.heart.hidden = false; ui.btn.heart.classList.add('glow');
    await new Promise(res => ui.on('heart', () => { if (V.pos.z > 8.9 || !G.onScreen(V.pos.x, 1.7, V.pos.z, .98)) return ui.toast(T.cantSee, 3000); res(); }));
    ui.btn.heart.hidden = true; $toastOff();
    // the hug: everything goes quiet
    G.audio.setMood('silence'); G.face(m, p.pos.x, p.pos.z); G.face(p, m.pos.x, m.pos.z); m.setPose('kneelHug'); p.setPose('hugged'); m.setFace('happy');
    cam.move([1.0, .95, 1.0], [.05, .62, -.2], 1.4, 38);
    lift = .45; G.audio.heartbeat(); await G.wait(900); G.audio.heartbeat();
    await G.say([T.hug[0]]); G.audio.heartbeat();
    G.face(p, 0, 6); p.setPose('cheer'); p.setFace('brave'); p.setGlow(1); m.setPose(null); G.face(m, 0, 6);
    cam.move([-1.05, 2.1, -1.1], [.3, 1.15, 4.2], .9, 64);
    await G.say([T.hug[1]]);
    // five seconds of telekinesis
    G.audio.setMood('magic'); G.audio.whoosh(); lift = 1; ui.toast(T.tipSwipe, 5000, true); G.input.takeSwipe();
    let prog = 0, left = 5, open0 = L.open; L.target = L.open; ch.vz = 2.3;
    const ok = await new Promise(res => G.tick((dt, rdt) => {
      left -= rdt; prog = Math.min(1, prog + G.input.takeSwipe() / (innerWidth * 1.15));
      L.setOpen(open0 * (1 - prog)); L.target = L.open; ui.timer(Math.max(0, Math.ceil(left)));
      if (prog >= 1) { res(true); return true; } if (left <= 0) { res(false); return true; }
    }));
    ui.timer(null); $toastOff();
    if (ok) break;
    lift = 0; p.setGlow(0); p.setPose(null); L.rate = 2; L.target = .8; G.audio.setMood('silence'); G.audio.slide(); V.setPose('squash'); V.pos.z = 5.6; ch.vz = 4.5;
    await G.say(T.tkFail); V.setPose('grab');
  }
  // SLAM
  G.goal('Going down');
  L.setOpen(0); L.target = 0; G.audio.slam(); G.audio.setMood('silence'); cam.shake = .45; G.grade.uniforms.flash.value = .8; L.tail.visible = true; V.root.visible = false;
  lift = 0; p.setGlow(0); for (const k of [m, l, p]) { k.setPose('cheer'); k.setFace('happy'); }
  await G.wait(700); cam.move([.75, 1.35, -.9], [-.1, 1.15, 1.3], 1.6, 52);              // past the children, onto the doors and the trapped feathers
  await G.say([T.slam[0]]); for (const k of [m, l, p]) k.setPose(null);
  L.tail.rotation.z = .15; G.audio.rattle(); await G.say(T.slam.slice(1, 3));
  G.audio.bed('hum', 1); G.audio.clunk(); cam.move([-.85, 1.4, .95], [-.2, .9, -.4], 5, 66);     // and round to their faces for the ride down
  for (const k of [m, l, p]) G.face(k, -.85, .95);
  const down = G.tween(4.5, (k, lin) => { L.setFloor(13 - lin * 12); cam.shake = Math.max(cam.shake, .03); });
  await G.say([T.slam[3]]); await down;
  G.audio.bed('hum', 0); await ui.fade(true, 1400);
  G.tickers.splice(G.tickers.indexOf(fl), 1); for (const f of floaters) f.removeFromParent(); tk.value = 0;
  await showComplete(G);
}

export async function showComplete(G) {
  const S = G.S, ui = G.ui;
  S.done = true; G.clue('mystery'); G.save(); G.chase = null; G.lock++;
  document.body.classList.remove('finale', 'talk'); ui.cine(false); ui.hud(false);
  G.audio.setMood('complete'); G.audio.womp();
  try { localStorage.setItem('tt-ch2', '1'); } catch { /* private browsing */ }                // Chapter Two is now on the title screen
  const r = await ui.complete(S, Math.max(1, Math.round(S.t / 60)), { next: true });
  if (r === 'next') return G.nextChapter();
  try { localStorage.removeItem('tt-save-v1'); } catch { /* nothing to clear */ } location.reload();
}
