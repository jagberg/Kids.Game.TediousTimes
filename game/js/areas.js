// areas.js — St. Shiver's Infirmary, room by room. Each builder returns an "area": a group of meshes plus
// collision boxes, lamp positions, named reference points for the story script, and per-frame updaters.
import * as THREE from 'three';
import { M, TEX, Batch, rand, rr, reseed, additive, glowMat, lightCone, lightPool, dust, textTex, xrayTex, canvasTex, damp, mat4 } from './gfx.js';
import { wall, solid, solidRect, doorParts, doorLeaf, sign, pendant, bareBulb, windowUnit, gurney, dripStand, wheelchair, radiator, bench, framed, papers,
  crate, trolley, bed, bedside, cabinetBlock, cobweb, pipeRun, curtain } from './build.js';
import { MAZE, CELL, COLS, ROWS, Z0, cellX, cellZ, open as mazeOpen } from './maze.js';

const PI = Math.PI, H = PI / 2;
const std = o => new THREE.MeshStandardMaterial(o);
const VOID = new THREE.MeshBasicMaterial({ color: 0x020303, fog: false });

export function newArea(id, name, o) {
  return { id, name, group: new THREE.Group(), solids: [], lights: [], spot: null, moon: [], billboards: [], updaters: [], refs: {}, spawns: {},
    hemi: [0x8a9a8c, 0x1a1a18, 1.25], fog: [0x1a201b, .035], music: 'waltz', storm: false, ...o };
}
export function finish(a, shell, props) {
  shell.build(a.group, { cast: false }); props.build(a.group);
  a.group.visible = false; a.group.updateMatrixWorld(true);
  return a;
}

// A real doorway: a hole in the wall (made by wall()), one or two hinged leaves, and blackness behind.
// axis/at/inward as for wall(). c = centre along the wall. Leaves swing away from the room.
export function doorway(a, axis, at, c, inward, { w = 1.1, h = 2.3, double = false, t = .3, leaf = {}, label, labelOpts, backing = true } = {}) {
  const lw = double ? w / 2 : w, mid = at - inward * t / 2, leaves = [];
  const mk = (hingeAlong, base, dir) => {
    const g = doorLeaf(lw - .01, h - .02, leaf);
    if (axis === 'x') g.position.set(hingeAlong, 0, mid); else g.position.set(mid, 0, hingeAlong);
    g.rotation.y = base; a.group.add(g); leaves.push({ g, base, dir });
  };
  if (axis === 'x') { mk(c - w / 2, 0, inward); if (double) mk(c + w / 2, PI, -inward); }
  else { mk(c - w / 2, -H, -inward); if (double) mk(c + w / 2, H, inward); }
  if (backing) {
    const v = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.6, h + .6), VOID);
    if (axis === 'x') { v.position.set(c, h / 2, at - inward * (t + .7)); v.rotation.y = inward > 0 ? 0 : PI; }
    else { v.position.set(at - inward * (t + .7), h / 2, c); v.rotation.y = inward > 0 ? H : -H; }
    a.group.add(v);
  }
  if (label) {
    const s = sign(label, labelOpts?.sw || 1.2, labelOpts?.sh || .3, labelOpts);
    if (axis === 'x') { s.position.set(c, h + .38, at + inward * .02); s.rotation.y = inward > 0 ? 0 : PI; }
    else { s.position.set(at + inward * .02, h + .38, c); s.rotation.y = inward > 0 ? H : -H; }
    a.group.add(s);
  }
  const blocker = axis === 'x' ? solid(a.solids, c - w / 2, at - inward * t, c + w / 2, at) : solid(a.solids, at - inward * t, c - w / 2, at, c + w / 2);
  const d = {
    leaves, k: 0, target: 0, blocker, x: axis === 'x' ? c : at, z: axis === 'x' ? at : c,
    set(k) { d.k = k; for (const l of leaves) l.g.rotation.y = l.base + l.dir * k * 1.45; },
    update(dt) { if (Math.abs(d.k - d.target) > .001) d.set(damp(d.k, d.target, 5, dt)); },
  };
  a.updaters.push(dt => d.update(dt));
  return d;
}
// A door that never opens: painted onto the wall, more or less.
function fakeDoor(b, axis, at, c, inward, { w = 1.0, h = 2.25, leaf = {} } = {}) {
  const p = axis === 'x' ? b.sub(c - w / 2, 0, at + inward * .035, 0) : b.sub(at + inward * .035, 0, c + (inward > 0 ? w / 2 : -w / 2), inward > 0 ? H : -H);
  if (axis === 'x' && inward < 0) { const q = b.sub(c + w / 2, 0, at - .035, PI); doorParts(q, w, h, leaf); frame(q); return; }
  doorParts(p, w, h, leaf); frame(p);
  function frame(q) { for (const s of [-.05, w + .05]) q.box(.1, h + .1, .1, M.woodDark, s, h / 2, 0); q.box(w + .2, .1, .1, M.woodDark, w / 2, h + .05, 0); }
}

// Thunderstorm outside: now and then the windows flash and the moonbeams flare.
function storm(a) {
  let next = rr(5, 10), flash = 0;
  a.storm = true;
  a.updaters.push((dt, t, G) => {
    next -= dt;
    if (next < 0) { next = rr(9, 22); flash = 1; G.audio.thunder(rr(.25, 1.1)); }
    flash = Math.max(0, flash - dt * 2.2);
    const f = flash > .55 || (flash > .2 && flash < .4) ? 1 : flash * .4;
    a.flash = f;
    for (const m of a.moon) m.opacity = m.userData.base * (1 + f * 2.2);
  });
}
function prepMoon(a) { for (const m of a.moon) m.userData.base = m.opacity; }

// =====================================================================================================
// 1. THE ENTRANCE CORRIDOR
// =====================================================================================================
export function buildCorridor() {
  const a = newArea('corridor', 'The Entrance Corridor', { hemi: [0x93a596, 0x26241f, .75], fog: [0x1b241e, .03], music: 'waltz' });
  const sh = new Batch(), b = new Batch(), W = 2.6, L = 34, HT = 3.8, S = a.solids;
  reseed(101);
  sh.slab(-W, -L, W, 0, 0, M.floor, 2); sh.slab(-W, -L, W, 0, HT, M.ceiling, 4, true);
  wall(sh, S, 'z', -W, -L, 0, 1, HT);
  wall(sh, S, 'z', W, -L, 0, -1, HT, [{ c: -29.5, w: 1.0, h: 2.3 }]);
  wall(sh, S, 'x', -L, -W, W, 1, HT, [{ c: 0, w: 1.8, h: 2.4 }]);
  wall(sh, S, 'x', 0, -W, W, -1, HT);
  // the way in: storm glass behind the children
  fakeDoor(b, 'x', 0, -.5, -1, { w: 1.0, h: 2.5, leaf: { win: 'rect', glow: 0x9dbcff } });
  fakeDoor(b, 'x', 0, .5, -1, { w: 1.0, h: 2.5, leaf: { win: 'rect', glow: 0x9dbcff } });
  a.spot = { x: 0, y: 3.0, z: 2.5, tx: 0, ty: .2, tz: -9, color: 0xa9c4ff, intensity: 60, angle: .5, penumbra: .7, dist: 34 };
  // windows down the west side, radiators underneath
  for (const z of [-5.5, -12.5, -19.5, -26.5]) { windowUnit(a, sh, -W, z, H); radiator(b, -W, z, H); }
  // doors that go nowhere worth going
  const labels = { '-9': 'LINEN', '-16': 'MORE LINEN', '-23': 'DO NOT' };
  for (const z of [-9, -16]) fakeDoor(b, 'z', W, z, -1);
  for (const [z, txt] of Object.entries(labels)) { const s = sign(txt, .7, .2, { w: 384, h: 112, font: 'bold 50px Georgia' }); s.position.set(W - .02, 2.5, +z); s.rotation.y = -H; a.group.add(s); }
  // …and one that rattles when you walk past
  for (const s of [-.05, 1.05]) b.box(.1, 2.35, .1, M.woodDark, W - .03, 1.17, -23.5 + s); b.box(.1, .1, 1.2, M.woodDark, W - .03, 2.3, -23);
  const rattle = doorLeaf(1.0, 2.25, {}); rattle.position.set(W - .035, 0, -22.5); rattle.rotation.y = H; a.group.add(rattle);
  a.refs.rattle = rattle;
  // the big sign, hanging from the ceiling
  const big = sign([["ST. SHIVER'S INFIRMARY", 'bold 60px Georgia'], ['Visiting hours: never', 'italic 34px Georgia']], 2.9, .8, { w: 1024, h: 280, bg: '#20362c', fg: '#e6dcb4', border: '#b99a4a' });
  big.position.set(0, 3.05, -6.2); a.group.add(big); a.refs.sign = { x: 0, z: -4.2 };
  for (const s of [-1.3, 1.3]) b.cyl(.012, .012, .4, M.iron, s, 3.62, -6.2);
  b.box(3.0, .9, .04, M.woodDark, 0, 3.05, -6.23);
  // far end: Ward 7, the clock with thirteen hours, the key on its very high hook
  a.refs.wardDoor = doorway(a, 'x', -L, 0, 1, { w: 1.8, h: 2.4, double: true, label: 'WARD 7', labelOpts: { sw: 1.0, sh: .28, w: 384, h: 108 } });
  const clock = new THREE.Mesh(new THREE.CircleGeometry(.3, 28), M.clock); clock.position.set(1.7, 3.0, -L + .03); a.group.add(clock);
  b.add(new THREE.TorusGeometry(.31, .03, 6, 28), M.woodDark, 1.7, 3.0, -L + .03);
  a.refs.staffDoor = doorway(a, 'z', W, -29.5, -1, { w: 1.0, h: 2.3, label: 'STAFF ONLY', labelOpts: { sw: .8, sh: .2, w: 384, h: 100, font: 'bold 46px Georgia' } });
  b.box(.3, .3, .03, M.woodDark, -1.75, 2.85, -L + .02); b.cyl(.012, .012, .12, M.brass, -1.75, 2.85, -L + .08, H);
  a.refs.hook = { x: -1.75, y: 2.62, z: -L + .14 };
  framed(b, -W + .02, 1.65, -30.6, H, 1.3, .85, M.card);
  for (let i = 0; i < 6; i++) b.add(new THREE.PlaneGeometry(.21, .3), M.paper, -W + .075, rr(1.4, 1.9), -30.6 + rr(-.5, .5), 0, H, rr(-.2, .2));
  framed(b, W - .02, 1.95, -12.5, -H, .6, .75, M.portrait); framed(b, W - .02, 1.95, -19.5, -H, .6, .75, M.portrait); framed(b, W - .02, 1.95, -5.5, -H, .6, .75, M.portrait);
  // furniture and mess
  gurney(b, S, 1.75, -10.2, .08); gurney(b, S, -1.65, -21.2, -.14);
  dripStand(b, 1.15, -11.6); dripStand(b, -2.15, -19.4);
  bench(b, S, -2.3, -9, H); bench(b, S, -2.3, -23, H);
  const wc = wheelchair(); wc.position.set(1.85, 0, -17.3); wc.rotation.y = -.7; a.group.add(wc); solidRect(S, 1.85, -17.3, .7, .8);
  pipeRun(b, 'z', W - .14, HT - .3, -L / 2, L - .2); pipeRun(b, 'z', W - .3, HT - .2, -L / 2, L - .2, .03);
  papers(b, -2.2, -32, 2.2, -2, 28);
  b.cyl(.16, .12, .3, M.red, 2.25, .15, -1.0); b.cyl(.2, .17, .35, M.iron, -2.2, .18, -1.2);          // fire bucket, umbrella stand
  b.cyl(.012, .012, .9, M.dark, -2.2, .6, -1.2, .12, .1); b.cyl(.012, .012, .8, M.woodDark, -2.15, .55, -1.25, -.1, -.14);
  for (const [x, z, ry] of [[-W, -.02, 0], [W, -.02, -H], [-W, -L + .02, H], [W, -L + .02, PI]]) cobweb(a, x, HT, z, ry, 1.5);
  // lamps: the third one flickers
  a.refs.lamps = [-4, -11, -18, -25, -32].map(z => pendant(a, b, 0, z, HT, { intensity: 19 }));
  a.refs.flicker = a.refs.lamps[2];
  a.group.add(dust([-2.4, .3, -32, 2.4, 3.3, -1], 260));
  a.refs.junk = { spring: [-1.45, -7.4], glove: [1.5, -14], tape: [-1.2, -24.2] };
  a.refs.hollow = { x: 0, z: -28, face: 0 };
  a.spawns = { start: { x: 0, z: -4.8, yaw: 0 }, hook: { x: -1, z: -31.5, yaw: 0 } };
  prepMoon(a); storm(a);
  let rt = 0;
  a.updaters.push((dt, t, G) => {
    // flickering lamp, rattling door
    const on = Math.random() > (Math.sin(t * 3) > .6 ? .5 : .03); a.refs.flicker.set(on ? 1 : .12);
    if (on !== a._on && !on && Math.hypot(G.malina.pos.z + 18, 0) < 9) G.audio.buzz(); a._on = on;
    const near = Math.abs(G.malina.pos.z + 23) < 2.2;
    rt = damp(rt, near ? 1 : 0, 4, dt); rattle.rotation.y = H + Math.sin(t * 38) * .012 * rt;
    if (near && !a._rattled) { a._rattled = true; G.audio.rattle(); G.quip('rattle'); }
    if (!near && Math.abs(G.malina.pos.z + 23) > 5) a._rattled = false;
    if (a.spot) a.spot.mult = .55 + (a.flash || 0) * 2.5;
  });
  return finish(a, sh, b);
}

// =====================================================================================================
// 2. WARD 7
// =====================================================================================================
export function buildWard() {
  const a = newArea('ward', 'Ward 7', { hemi: [0x8ea0a6, 0x24231f, .75], fog: [0x1a2226, .026], music: 'ward' });
  const sh = new Batch(), b = new Batch(), W = 7, L = 22, HT = 4.4, S = a.solids;
  reseed(202);
  sh.slab(-W, -L, W, 0, 0, M.floor, 2); sh.slab(-W, -L, W, 0, HT, M.ceiling, 4, true);
  wall(sh, S, 'z', -W, -L, 0, 1, HT); wall(sh, S, 'z', W, -L, 0, -1, HT);
  wall(sh, S, 'x', -L, -W, W, 1, HT, [{ c: 3.5, w: 1.1, h: 2.3 }]);
  wall(sh, S, 'x', 0, -W, W, -1, HT);
  fakeDoor(b, 'x', 0, -.45, -1, { w: .9, h: 2.4 }); fakeDoor(b, 'x', 0, .45, -1, { w: .9, h: 2.4 });
  a.refs.recordsDoor = doorway(a, 'x', -L, 3.5, 1, { w: 1.1, h: 2.3, leaf: { mat: M.woodDark, win: null }, label: 'RECORDS', labelOpts: { sw: .9, sh: .24, w: 384, h: 104 } });
  // the riddle plaque
  const plq = sign([['I am old. I am broken.', 'italic 30px Georgia'], ['I am falling to bits.', 'italic 30px Georgia'], ['Name me, and enter.', 'bold 30px Georgia']], .5, .36, { w: 384, h: 276, bg: '#b99a4a', fg: '#2a1c08', border: '#6a5220' });
  plq.position.set(2.45, 1.5, -L + .03); a.group.add(plq); a.refs.plaque = { x: 3.2, z: -20.7 };
  // moonlit windows on the west side; beds down both sides
  for (const z of [-5.5, -9.5, -13.5, -17.5]) windowUnit(a, sh, -W, z, H, { h: 2.6, sill: 1.35, tilt: .95, w: 1.6 });
  [-3.5, -7.5, -11.5, -15.5, -19.5].forEach((z, i) => {
    bed(a, b, -W + .12, z, 0, i + 1); bed(a, b, W - .12, z, PI, i + 6);
    bedside(b, S, -W + .4, z - .82, H); bedside(b, S, W - .4, z - .82, -H);
  });
  a.spot = { x: -15, y: 9, z: -11, tx: 1.5, ty: 0, tz: -11, color: 0xa9c4ff, intensity: 85, angle: .62, penumbra: .6, dist: 40 };
  // Bed 7's chart, hanging on the foot rail
  b.box(.02, .34, .26, M.woodDark, 4.66, .72, -7.5, 0, 0, .12); b.box(.012, .28, .21, M.sheet, 4.645, .72, -7.5, 0, 0, .12);
  a.refs.chart = { x: 4.0, z: -7.5 };
  // privacy curtains: some sway, one has a mind of its own
  a.refs.curtains = [curtain(a, -4.6, -11.5, H, 1.9), curtain(a, -5.75, -10.55, 0, 2.3), curtain(a, 4.6, -15.5, H, 1.9), curtain(a, 5.75, -14.55, 0, 2.3)];
  a.refs.whip = curtain(a, 5.75, -8.42, 0, 2.3); a.refs.whip.open = .35; a.refs.curtains.push(a.refs.whip);
  solid(S, -4.7, -12.4, -4.5, -10.6, false); solid(S, 4.5, -16.4, 4.7, -14.6, false);
  // wall lamps on the east side; one still has its bulb
  for (const z of [-5.5, -13.5, -17.5, -9.5]) {
    b.box(.06, .18, .12, M.brass, W - .03, 2.55, z); b.cyl(.012, .012, .22, M.brass, W - .14, 2.6, z, 0, H); b.add(new THREE.ConeGeometry(.12, .16, 10, 1, true), M.enamelGreen, W - .25, 2.68, z);
  }
  a.lights.push({ x: W - .6, y: 2.4, z: -9.5, color: 0xffd9a8, intensity: 9, dist: 9 }); a.refs.sconce = a.lights[a.lights.length - 1];
  const sb = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), M.bulb.clone()); sb.position.set(W - .25, 2.6, -9.5); a.group.add(sb); a.refs.sconceBulb = sb;
  a.refs.bulb = { x: W - .25, y: 2.6, z: -9.5, sx: 5.6, sz: -9.5 };
  // nurses' desk with a green lamp
  { const p = b.sub(-4.3, 0, -21.0, 0);
    p.box(1.7, .06, .8, M.wood, 0, .78, 0, 0, 0, 0, 1); p.box(1.6, .7, .04, M.wood, 0, .4, .36, 0, 0, 0, 1); for (const s of [-.8, .8]) p.box(.05, .76, .76, M.woodDark, s, .38, 0);
    p.box(.5, .62, .7, M.woodDark, -.5, .42, 0); for (const y of [.25, .45, .65]) p.sph(.018, M.brass, -.5, y, .36);
    p.cyl(.08, .1, .03, M.brass, .5, .825, -.1); p.cyl(.012, .012, .3, M.brass, .5, .97, -.1); p.add(new THREE.CylinderGeometry(.07, .07, .26, 10, 1, false, 0, PI), glowMat(0x4fbf7a, 1.4), .5, 1.13, -.1, 0, 0, H);
    for (let i = 0; i < 5; i++) p.add(new THREE.PlaneGeometry(.21, .3), M.paper, rr(-.2, .3), .815 + i * .002, rr(-.15, .2), -H, 0, rand() * 3);
    p.box(.42, .05, .42, M.wood, .2, .48, 1.0); p.box(.42, .5, .04, M.wood, .2, .74, 1.2); for (const [x, z] of [[0, .8], [.4, .8], [0, 1.2], [.4, 1.2]]) p.cyl(.02, .02, .46, M.woodDark, x, .23, z);
    solidRect(S, -4.3, -21.0, 1.75, .85); solidRect(S, -4.1, -19.95, .5, .5);
    a.lights.push({ x: -3.8, y: 1.3, z: -20.7, color: 0xbfffd0, intensity: 6, dist: 7 }); }
  // medicine cabinet, sink, mop bucket
  { const p = b.sub(-.8, 0, -L + .22, 0); p.box(1.1, 1.9, .4, M.enamel, 0, .95, 0); p.box(.5, .8, .02, M.glass, -.27, 1.4, .21); p.box(.5, .8, .02, M.glass, .27, 1.4, .21);
    for (let i = 0; i < 7; i++) p.cyl(.035, .035, rr(.1, .2), [M.glass, M.red, M.enamelGreen][i % 3], -.4 + i * .13, 1.2, .1);
    solidRect(S, -.8, -L + .22, 1.15, .45); }
  b.box(.6, .16, .45, M.enamel, W - .3, .85, -1.4); b.cyl(.02, .02, .8, M.chrome, W - .12, .4, -1.4); b.cyl(.012, .012, .2, M.chrome, W - .1, 1.05, -1.4, 0, .9);
  b.cyl(.17, .14, .3, M.iron, 6.2, .15, -.8); solidRect(S, 6.2, -.8, .4, .4);
  a.refs.wheelchair = wheelchair(); a.refs.wheelchair.position.set(-2.6, 0, -18.2); a.refs.wheelchair.rotation.y = .5; a.group.add(a.refs.wheelchair);
  papers(b, -4, -21, 4, -1, 16); dripStand(b, -4.4, -6.8); dripStand(b, 4.4, -18.6); trolley(b, S, 1.6, -20.9, .3);
  for (const [x, z, ry] of [[-W, -.02, 0], [W, -.02, -H], [-W, -L + .02, H], [W, -L + .02, PI]]) cobweb(a, x, HT, z, ry, 1.8);
  a.refs.lamps = [-4, -11, -18].map(z => pendant(a, b, 0, z, HT, { intensity: 20, drop: 1.5 }));
  a.group.add(dust([-6, .3, -20, 2, 3.6, -3], 340, 0xcfe0ff));
  a.refs.junk = { battery: [-3.1, -19.6], broom: [5.5, -1.6] };
  a.spawns = { door: { x: 0, z: -4.4, yaw: 0 }, records: { x: 3.5, z: -20.4, yaw: 0 } };
  prepMoon(a); storm(a);
  a.updaters.push((dt, t) => { for (const c of a.refs.curtains) c.update(t); a.spot.mult = .75 + (a.flash || 0) * 2; });
  return finish(a, sh, b);
}

// =====================================================================================================
// THE LIFT (shared by the Records Room and Floor 13: it never moves, only the hospital around it does)
// =====================================================================================================
export function buildLift() {
  const MIRROR = M.chrome.clone(); MIRROR.color.set(0x6f7a76); MIRROR.roughness = .38;      // tarnished, so the lamp doesn't white it out
  const L = { group: new THREE.Group(), solids: [], lights: [], refs: {} };
  const sh = new Batch(), S = L.solids, st = { low: M.woodDark, high: M.wood, wains: 1.0, t: .15, tl: 1.2, th: 1.2, trim: M.brass, cornice: false };
  sh.slab(-1.4, -1.3, 1.4, 1.3, .0, M.planks, 1.6); sh.slab(-1.4, -1.3, 1.4, 1.3, 2.7, M.woodDark, 1.5, true);
  wall(sh, S, 'x', -1.3, -1.4, 1.4, 1, 2.7, [], st); wall(sh, S, 'z', -1.4, -1.3, 1.3, 1, 2.7, [], st); wall(sh, S, 'z', 1.4, -1.3, 1.3, -1, 2.7, [], st);
  for (const s of [-1, 1]) sh.cyl(.02, .02, 2.3, M.brass, s * 1.33, 1.05, 0, H);
  sh.cyl(.02, .02, 2.5, M.brass, 0, 1.05, -1.23, 0, H);
  sh.box(1.5, 1.2, .02, MIRROR, 0, 1.85, -1.29); sh.box(1.6, 1.3, .015, M.brass, 0, 1.85, -1.295);          // a mirror that has seen things
  sh.box(.03, .55, .34, M.brass, 1.385, 1.35, .7);                                                             // button panel
  for (let i = 0; i < 6; i++) sh.cyl(.028, .028, .012, i === 5 ? M.iron : M.enamel, 1.365, 1.56 - i * .085, .7, 0, H);
  sh.cyl(.3, .3, .04, M.enamel, 0, 2.66, 0); 
  const glow = new THREE.Mesh(new THREE.CircleGeometry(.26, 20), M.bulb.clone()); glow.rotation.x = H; glow.position.set(0, 2.635, 0); L.group.add(glow);
  L.lamp = { x: 0, y: 2.3, z: 0, color: 0xffd9a8, intensity: 6, dist: 7, bias: 2 }; L.lights.push(L.lamp); L.glow = glow;
  // floor dial above the door (inside): the needle goes further than the numbers do
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(.8, .42), std({ map: canvasTex([256, 134], (g, w, h) => {
    g.fillStyle = '#d9cfa8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a12'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#2a1c0a'; g.font = 'bold 22px Georgia'; g.textAlign = 'center';
    for (let i = 1; i <= 5; i++) { const an = PI - (i - .5) / 9 * PI; g.fillText(i, w / 2 + Math.cos(an) * 96, h - 14 - Math.sin(an) * 88); }
    g.fillStyle = '#8a1a1a'; g.fillText('?', w / 2 + Math.cos(PI - 8 / 9 * PI) * 96, h - 14 - Math.sin(PI - 8 / 9 * PI) * 88);
  }, { repeat: false }), roughness: .5 }));
  dial.position.set(0, 2.48, 1.28); dial.rotation.y = PI; L.group.add(dial);
  const needle = new THREE.Group(); needle.position.set(0, 2.3, 1.27); L.group.add(needle);
  const nm = new THREE.Mesh(new THREE.BoxGeometry(.015, .32, .01), M.dark); nm.position.y = .16; needle.add(nm); L.needle = needle;
  L.setFloor = f => { needle.rotation.z = (H - (f - .5) / 9 * PI) * -1; };       // viewed from inside (mirrored)
  // sliding doors
  L.doors = [-1, 1].map(s => {
    const g = new THREE.Group(), b = new Batch();
    b.box(.82, 2.32, .05, M.brass, 0, 1.16, 0); for (const y of [.6, 1.7]) b.box(.6, .8, .06, M.iron, 0, y, 0);
    for (let i = -3; i <= 3; i++) b.box(.012, 2.3, .065, M.woodDark, i * .1, 1.16, 0);
    b.build(g); g.position.set(s * .41, 0, 1.4); L.group.add(g); return { g, s };
  });
  L.blocker = solid(S, -.85, 1.3, .85, 1.5); L.open = 0; L.target = 0;
  L.setOpen = k => { L.open = k; for (const d of L.doors) d.g.position.x = d.s * (.41 + k * .8); L.blocker.on = k < .6; };
  L.update = dt => { if (Math.abs(L.open - L.target) > .001) L.setOpen(damp(L.open, L.target, L.rate || 3, dt)); };
  // the Baron's coat-tail, for later
  const tail = new THREE.Group(), tb = new Batch();
  const fm = [std({ color: 0x18151f, roughness: .5 }), std({ color: 0x2c2244, roughness: .5 })];
  for (let i = 0; i < 7; i++) tb.add(new THREE.ConeGeometry(.05, .3, 5), fm[i % 2], rr(-.06, .06), 1.0 + i * .09, -.1, PI - .9 + rr(-.3, .3), 0, rr(-.4, .4), 1, 1, .3);
  tb.build(tail); tail.position.set(0, 0, 1.36); tail.visible = false; L.group.add(tail); L.tail = tail;
  sh.build(L.group, { cast: false }); L.setOpen(0); L.setFloor(1);
  return L;
}
function attachLift(a, lift) { a.solids.push(...lift.solids); a.lights.push(...lift.lights); a.lift = lift; }
// outside of the lift shaft: brass surround and a call button
function liftFront(a, b, label) {
  b.box(2.1, .12, .1, M.brass, 0, 2.42, 1.62); for (const s of [-1, 1]) b.box(.12, 2.4, .1, M.brass, s * .92, 1.2, 1.62);
  b.box(.14, .22, .03, M.brass, 1.3, 1.25, 1.62);
  const btn = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), glowMat(0xffb040, 1.6)); btn.position.set(1.3, 1.27, 1.645); a.group.add(btn);
  const s = sign(label, .7, .22, { w: 320, h: 100, bg: '#20362c', fg: '#e6dcb4', border: '#b99a4a' }); s.position.set(0, 2.68, 1.63); a.group.add(s);
  a.refs.liftBtn = { x: .9, z: 2.3 };
}

// =====================================================================================================
// 3. THE RECORDS ROOM (and the lift lobby beyond it)
// =====================================================================================================
export function buildRecords(lift) {
  const a = newArea('records', 'The Records Room', { hemi: [0x8696b0, 0x3a3a40, 2.6], fog: [0x1c2530, .034], music: 'records' });
  const sh = new Batch(), b = new Batch(), S = a.solids, HT = 3.6, X = COLS * CELL / 2, Z1 = Z0 + ROWS * CELL;
  reseed(303);
  sh.slab(-X, 1.3, X, Z1, 0, M.planks, 2.5); sh.slab(-X, Z0 - .3, X, Z1, HT, M.ceiling, 4, true); sh.slab(-2.5, 1.3, 2.5, Z0, 3.0, M.ceiling, 4, true);
  const st = { low: M.woodDark, high: M.plaster, wains: 1.1, tl: 1.5 };
  wall(sh, S, 'z', -X, Z0, Z1, 1, HT, [], st); wall(sh, S, 'z', X, Z0, Z1, -1, HT, [], st);
  wall(sh, S, 'x', Z1, -X, X, -1, HT, [], st);
  wall(sh, S, 'x', Z0, -X, X, 1, HT, [{ c: 0, w: 2.2, h: 2.6 }], st);
  wall(sh, S, 'z', -2.5, 1.6, Z0 - .3, 1, 3.0, [], st); wall(sh, S, 'z', 2.5, 1.6, Z0 - .3, -1, 3.0, [], st);
  wall(sh, S, 'x', 1.6, -2.5, 2.5, 1, 3.0, [{ c: 0, w: 1.7, h: 2.35 }], st);
  fakeDoor(b, 'x', Z1, 0, -1, { leaf: { mat: M.woodDark, win: null } });
  // the maze
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (MAZE[r][c] === '.') continue;
    const x = cellX(c), z = cellZ(r);
    cabinetBlock(b, x, z, CELL, 2.1, [mazeOpen(c + 1, r), mazeOpen(c - 1, r), mazeOpen(c, r + 1), mazeOpen(c, r - 1)]);
    solid(S, x - CELL / 2, z - CELL / 2, x + CELL / 2, z + CELL / 2, false);     // not 'tall': the camera looks over the cabinets instead of squeezing in
    if (MAZE[r][c] === 'F') {
      a.refs.file = { x: x - CELL / 2 - .7, z, fx: x - CELL / 2, fy: 1.82 };
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(.34, .2), glowMat(0xb8ffc0, 1.3)); tag.material.map = textTex('W-7', { w: 128, h: 76, font: 'bold 44px Georgia', bg: '#eaffea', border: '#2a5a2a', grime: false });
      tag.position.set(x - CELL / 2 - .012, 1.73, z); tag.rotation.y = -H; a.group.add(tag);
      const lamp = bareBulb(a, b, x - CELL / 2 - .7, 2.75, z, HT, { color: 0xa8ffb8, intensity: 9, dist: 8 }); a.refs.fileLamp = lamp;
      // the drawer itself slides out
      const dr = new THREE.Group(), db = new Batch(); db.box(.5, .48, .6, M.cabMetal, 0, 0, 0); db.box(.52, .5, .03, M.cabMetal, 0, 0, .3); db.box(.2, .04, .04, M.brass, 0, -.02, .33);
      for (let i = 0; i < 9; i++) db.box(.42, .3, .008, M.card, 0, .14, -.2 + i * .05); db.build(dr);
      dr.position.set(x - CELL / 2 + .29, 1.82, z); dr.rotation.y = -H; a.group.add(dr); a.refs.drawer = dr; dr.userData.x0 = dr.position.x;
    }
  }
  // dim bulbs at a few crossings, so it is "near darkness" rather than the real thing
  a.refs.bulbs = [[2, 2], [5, 6], [8, 4], [0, 7], [6, 1]].map(([c, r]) => bareBulb(a, b, cellX(c), 2.85, cellZ(r), HT, { intensity: 7, dist: 9 }));
  // drawers that open by themselves
  a.refs.drawers = [[0, 6, 1], [5, 4, 1], [2, 1, -1], [8, 2, -1], [4, 6, 0]].map(([c, r, side]) => {
    const g = new THREE.Group(), db = new Batch(); db.box(.5, .48, .5, M.cabMetal, 0, 0, 0); db.box(.52, .5, .03, M.cabinet, 0, 0, .25); db.box(.2, .04, .04, M.brass, 0, -.02, .28); db.build(g);
    // find a cabinet face next to this open cell
    let dir = null; for (const [dc, drr, ry] of [[1, 0, -H], [-1, 0, H], [0, 1, PI], [0, -1, 0]]) if (!dir && !mazeOpen(c + dc, r + drr) && c + dc >= 0 && c + dc < COLS && r + drr >= 0 && r + drr < ROWS) dir = [dc, drr, ry];
    if (!dir) return null;
    g.position.set(cellX(c) + dir[0] * (CELL / 2 + .22), .8, cellZ(r) + dir[1] * (CELL / 2 + .22) + rr(-.5, .5) * Math.abs(dir[0])); g.rotation.y = dir[2];
    g.userData = { base: g.position.clone(), nx: -dir[0], nz: -dir[1], k: 0, cx: cellX(c), cz: cellZ(r) }; a.group.add(g); return g;
  }).filter(Boolean);
  // a marionette hanging in the north-east corner. Property of the Mothball Troupe. Do not wind.
  a.refs.puppetSpot = { x: cellX(8), z: cellZ(0) - .3 };
  { const [m, p] = crate(b, S, cellX(8) - .1, cellZ(0) - .75, .1, .8, ['THE MOTHBALL TROUPE', 'DO NOT WIND']); m.position.set(cellX(8) - .1, .38, cellZ(0) - .42); m.rotation.y = .1; a.group.add(m); }
  papers(b, -X + .5, Z0 + .5, X - .5, Z1 - .5, 60);
  for (const [x, z, ry] of [[-X, Z1 - .02, -H + PI], [X, Z1 - .02, PI], [-X, Z0 + .02, H], [X, Z0 + .02, PI + H]]) cobweb(a, x, HT, z, ry, 2);
  // lift lobby
  liftFront(a, b, 'LIFT');
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .5), glowMat(0xffb060, 1.5)); neon.material.map = textTex('LIFT  \u2191', { w: 384, h: 128, bg: '#1a0c04', fg: '#ffd9a0', border: '#ffb060', grime: false, font: 'bold 76px Georgia' });
  neon.position.set(0, 3.1, Z0 + .03); a.group.add(neon);
  a.lights.push({ x: 0, y: 2.8, z: Z0 + 1.2, color: 0xffb060, intensity: 5, dist: 10 });
  pendant(a, b, 0, 3.2, 3.0, { intensity: 7, drop: .5, coneR: 1.3 });
  bench(b, S, -2.1, 3.3, H);
  a.group.add(dust([-X + 1, .3, Z0 + 1, X - 1, 3, Z1 - 1], 320, 0xffe8c0, 8));
  attachLift(a, lift);
  a.spot = { x: 0, y: 1.3, z: 0, tx: 0, ty: 1, tz: -5, color: 0xffe2b0, intensity: 0, angle: .62, penumbra: .55, dist: 16, decay: 1.1 };   // Malina's torch; game.js aims it
  a.spawns = { door: { x: 0, z: Z1 - 3.7, yaw: 0 }, lift: { x: 0, z: 3.4, yaw: 0 } };
  a.cam = { pitch: .8, dist: 3.4 };                                         // high camera, so the maze can be read from above
  a.updaters.push((dt, t, G) => {
    for (const d of a.refs.drawers) {
      const u = d.userData, near = Math.hypot(G.malina.pos.x - u.cx, G.malina.pos.z - u.cz) < 2.6;
      const want = near && !u.shy ? 1 : 0; if (near && !u.seen) { u.seen = true; G.audio.creak(.7); G.quip('drawer'); }
      if (!near) u.seen = false;
      u.k = damp(u.k, want, 2.5, dt); d.position.set(u.base.x + u.nx * u.k * .32, u.base.y, u.base.z + u.nz * u.k * .32);
    }
    a.refs.bulbs.forEach((bl, i) => bl.set(.75 + .25 * Math.sin(t * (1.3 + i * .4) + i * 2) * (Math.random() > .02 ? 1 : 0)));
    a.refs.fileLamp.set(.8 + .2 * Math.sin(t * 4));
  });
  return finish(a, sh, b);
}

// =====================================================================================================
// 4. FLOOR 13: lobby, the whispering X-ray room, the Operating Theatre
// =====================================================================================================
const XPOSES = [
  { arms: [-.3, -.1, .3, .1] }, { arms: [-.3, -.1, 2.5, 2.9], label: '' }, { arms: [-2.5, -2.9, .3, .1] }, { arms: [-2.4, -2.9, 2.4, 2.9], legs: [-.3, .3] },
  { arms: [-1.2, -2.6, 1.2, 2.6], lean: .12 }, { arms: [-.9, .6, .9, -.6], legs: [-.25, .25], lean: -.1 }, { s: 1.45, dy: 30, arms: [-1.3, -2.2, 1.3, 2.2] }, { arms: [-.2, -.1, 1.6, 1.6], lean: .2, dx: -14 },
];
const TC = { x: 0, z: 31.6, R: 7.5 };          // theatre centre
export const THEATRE = TC;

function insideCylinder(r, h, thetaStart, thetaLength, tile, seg = 48) {
  const g = new THREE.CylinderGeometry(r, r, h, seg, 1, true, thetaStart, thetaLength), idx = g.index.array, n = g.attributes.normal.array, uv = g.attributes.uv;
  for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
  for (let i = 0; i < n.length; i++) n[i] = -n[i];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r * thetaLength / tile, uv.getY(i) * h / tile);
  return g;
}

export function buildFloor13(lift) {
  const a = newArea('floor13', 'Floor 13', { hemi: [0x8d9aa8, 0x3a363e, 3.0], fog: [0x161c22, .03], music: 'xray' });
  const sh = new Batch(), b = new Batch(), S = a.solids;
  reseed(1313);
  sh.slab(-8, 1.3, 8, 24.4, 0, M.floor, 2);
  const peel = { low: null, high: M.peel, th: 3 };
  // --- lobby ---
  sh.slab(-3, 1.3, 3, 9.6, 3.4, M.ceiling, 4, true);
  wall(sh, S, 'x', 1.6, -3, 3, 1, 3.4, [{ c: 0, w: 1.7, h: 2.35 }], peel);
  wall(sh, S, 'z', -3, 1.6, 9.3, 1, 3.4, [], peel); wall(sh, S, 'z', 3, 1.6, 9.3, -1, 3.4, [], peel);
  liftFront(a, b, '13');
  const q = sign([['FLOOR 13', 'bold 54px Georgia'], ['QUARANTINE', 'bold 44px Georgia'], ['No visitors. No exceptions.', 'italic 26px Georgia']], 1.3, .8, { w: 512, h: 316, bg: '#d8d0b0', fg: '#7a1414', border: '#7a1414' });
  q.position.set(2.98, 1.9, 6.4); q.rotation.y = -H; a.group.add(q);
  const cray = sign('No children.', .9, .2, { w: 384, h: 86, bg: '#d8d0b0', fg: '#2a54b8', border: null, font: 'italic 50px "Comic Sans MS", "Chalkboard SE", cursive' });
  cray.position.set(2.975, 1.38, 6.4); cray.rotation.set(0, -H, 0); cray.rotation.z = -.04; a.group.add(cray);
  a.refs.qsign = { x: 1.9, z: 6.4 };
  { const [m] = crate(b, S, -2.2, 7.4, .2, 1, ['THE MOTHBALL TROUPE', 'FRAGILE \u2022 KEEP IN THE DARK']); m.position.set(-2.2 + Math.sin(.2) * .41, .45, 7.4 + Math.cos(.2) * .41); m.rotation.y = .2; a.group.add(m); a.refs.crate = { x: -1.7, z: 6.6 }; }
  crate(b, S, -2.35, 8.5, -.1, .7); trolley(b, S, 2.3, 3.6, H); bench(b, S, -2.6, 4.2, H);
  const wc = wheelchair(); wc.position.set(2.2, 0, 8.3); wc.rotation.y = -2.2; a.group.add(wc); solidRect(S, 2.2, 8.3, .7, .7); a.refs.wheelchair = { x: 2.2, z: 8.3 };
  a.refs.lobbyLamp = pendant(a, b, 0, 5.4, 3.4, { intensity: 17, drop: .7 });
  papers(b, -2.6, 2, 2.6, 9, 12);
  for (const [x, z, ry] of [[-3, 1.62, H], [3, 1.62, PI + H]]) cobweb(a, x, 3.4, z, ry, 1.4);
  // --- X-ray room ---
  sh.slab(-6, 9.3, 6, 23.3, 4.2, M.ceiling, 4, true);
  const xs = { low: M.tile, high: M.peel, wains: 1.0 };
  wall(sh, S, 'x', 9.6, -6, 6, 1, 4.2, [{ c: 0, w: 2.0, h: 2.5 }], xs);
  wall(sh, S, 'z', -6, 9.6, 23, 1, 4.2, [], xs); wall(sh, S, 'z', 6, 9.6, 23, -1, 4.2, [], xs);
  wall(sh, S, 'x', 23, -6, 6, -1, 4.2, [{ c: 0, w: 2.0, h: 2.6 }], xs);
  const tex = XPOSES.map(xrayTex), handTex = xrayTex({ hand: true, label: 'Dr. H.  left hand' });
  a.refs.plates = [];
  [11.6, 13.9, 16.2, 18.5, 20.8].forEach((z, i) => for2(z, i));
  function for2(z, i) {
    for (const s of [-1, 1]) {
      const x = s * 5.97, isHand = s === 1 && i === 3;
      b.box(.12, 1.56, 1.06, M.iron, x - s * .03, 1.85, z);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(.92, 1.4), new THREE.MeshBasicMaterial({ map: isHand ? handTex : tex[(i * 2 + (s > 0 ? 1 : 0)) % tex.length] }));
      m.material.color.setScalar(1.55); m.position.set(x - s * .1, 1.85, z); m.rotation.y = -s * H; a.group.add(m);
      if (isHand) a.refs.hand = { x: x - 1.5, z }; else a.refs.plates.push({ m, x, z, pose: (i * 2 + (s > 0 ? 1 : 0)) % tex.length, away: 0 });
    }
  }
  a.refs.xtex = tex;
  for (const [x, z] of [[-5.2, 12.8], [5.2, 12.8], [-5.2, 19.6], [5.2, 19.6]]) a.lights.push({ x, y: 2.0, z, color: 0x9fe8ff, intensity: 10, dist: 10 });
  a.refs.xLamp = pendant(a, b, 0, 16.3, 4.2, { intensity: 12, drop: 1.2, color: 0xfff0d0 });
  // the X-ray machine and its couch
  { const p = b.sub(-2.6, 0, 16.2, 0);
    p.box(.8, .5, 2.0, M.enamel, 0, .5, 0); p.box(.84, .08, 2.04, M.leather, 0, .79, 0); for (const z of [-.8, .8]) p.cyl(.06, .06, .5, M.iron, 0, .25, z);
    p.box(.5, 2.4, .5, M.enamelGreen, -.95, 1.2, -.6); p.box(1.0, .16, .2, M.enamelGreen, -.45, 2.2, -.6); p.cyl(.2, .26, .5, M.iron, .05, 1.95, -.6); p.cyl(.12, .12, .1, M.glass, .05, 1.66, -.6);
    for (let i = 0; i < 4; i++) p.cyl(.03, .03, .02, glowMat([0xff4030, 0x40ff70, 0xffc030, 0x40c0ff][i], 1.6), -.69, 1.3 + i * .12, -.5, 0, H);
    solidRect(S, -2.6, 16.2, .9, 2.1); solidRect(S, -3.55, 15.6, .55, .55, 0, true); }
  // control desk (the wind-up mouse lives next to it)
  { const p = b.sub(3.1, 0, 14.2, -.5); p.box(1.3, .9, .6, M.enamelGreen, 0, .45, 0); p.box(1.3, .3, .5, M.iron, 0, 1.0, -.08, 0, -.5);
    for (let i = 0; i < 5; i++) { p.cyl(.05, .05, .03, M.enamel, -.5 + i * .25, 1.07, .0, H - .5); p.cyl(.02, .02, .02, glowMat(i % 2 ? 0xffc030 : 0x40ff70, 1.5), -.5 + i * .25, .95, .18, H - .5); }
    solidRect(S, 3.1, 14.2, 1.35, .7, -.5); }
  // lead aprons, a line of drying films, and a warning
  for (const z of [21.7, 22.4]) { b.cyl(.012, .012, .1, M.brass, -5.93, 1.9, z, 0, H); b.box(.06, .95, .5, M.dark, -5.9, 1.4, z); b.box(.07, .2, .3, M.dark, -5.9, 1.95, z); }
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.3, .4), std({ color: 0x1c3038, roughness: .2, transparent: true, opacity: .75, side: THREE.DoubleSide, emissive: 0x4a8a9a, emissiveIntensity: .25 }));
    f.position.set(-1.6 + i * .62, 2.75, 21.4); f.rotation.y = rr(-.3, .3); a.group.add(f); (a.refs.films ||= []).push(f); }
  b.cyl(.004, .004, 5, M.dark, 0, 2.97, 21.4, 0, H);
  const warn = sign([['DANGER: X-RAYS', 'bold 46px Georgia'], ['Also: everything else', 'italic 28px Georgia']], 1.2, .45, { w: 512, h: 192, bg: '#d8c84a', fg: '#1a1a12', border: '#1a1a12' });
  warn.position.set(-3.2, 2.9, 9.63); a.group.add(warn);
  trolley(b, S, 4.9, 22.2, 0); trolley(b, S, -4.9, 10.5, .2);
  papers(b, -5.5, 10, 5.5, 22.5, 22);
  for (const [x, z, ry] of [[-6, 9.62, H], [6, 9.62, PI + H], [-6, 22.98, 0], [6, 22.98, -H]]) cobweb(a, x, 4.2, z, ry, 1.8);
  a.refs.puppetHang = [[-3.6, 21.2], [.2, 12.2], [3.7, 20.6]];
  a.refs.puppetGuard = [[-1.3, 11.6], [0, 10.9], [1.3, 11.6]];
  a.refs.squeakSpot = { x: -4.6, z: 21.5 };
  a.group.add(dust([-5.5, .3, 10, 5.5, 3.8, 22.5], 260, 0xbfefff));
  // --- the Operating Theatre: round, like a circus ring ---
  const R = TC.R, gap = .16, th0 = PI + gap, thL = PI * 2 - gap * 2;
  sh.add(insideCylinder(R, 1.6, th0, thL, 1.5), M.tile, TC.x, .8, TC.z); sh.add(insideCylinder(R, 3.6, th0, thL, 3), M.plaster, TC.x, 3.4, TC.z);
  sh.add(new THREE.TorusGeometry(R - .03, .06, 6, 64, PI * 2 - gap * 2), M.woodDark, TC.x, 1.6, TC.z, H, 0, -H + gap);
  sh.box(2.7, 2.4, .3, M.plaster, 0, 4.0, 24.22, 0, 0, 0, 3); sh.add(new THREE.TorusGeometry(R - .05, .12, 6, 64), M.woodDark, TC.x, 5.15, TC.z, H);
  { const fl = new THREE.CircleGeometry(R, 48), uv = fl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * R, uv.getY(i) * R); sh.add(fl, M.floor, TC.x, .004, TC.z, -H); }
  // vestibule between the X-ray room and the ring
  for (const s of [-1, 1]) { sh.box(.3, 2.9, 1.5, M.plaster, s * 1.3, 1.45, 23.95, 0, 0, 0, 3); solid(S, s * 1.15, 23.3, s * 1.6, 24.7); }
  sh.box(2.9, .5, 1.5, M.plaster, 0, 2.85, 23.95, 0, 0, 0, 3); sh.slab(-1.2, 23.2, 1.2, 24.5, 2.6, M.ceiling, 4, true);
  a.refs.theatreDoor = doorway(a, 'x', 23, 0, -1, { w: 2.0, h: 2.6, double: true, leaf: { win: 'port', glow: 0xffd9a8 }, label: 'OPERATING THEATRE', labelOpts: { sw: 1.7, sh: .26, w: 640, h: 100, font: 'bold 50px Georgia' }, backing: false });
  // dome with a round skylight; a moonbeam drops straight onto the table
  { const dome = new THREE.SphereGeometry(R + .1, 40, 10, 0, PI * 2, 0, H); dome.scale(1, .42, 1); const mat = M.ceiling.clone(); mat.side = THREE.BackSide;
    const dm = new THREE.Mesh(dome, mat); dm.position.set(TC.x, 5.2, TC.z); a.group.add(dm);
    for (let i = 0; i < 8; i++) sh.box(.14, .12, R, M.woodDark, TC.x + Math.sin(i * PI / 4) * R * .5, 5.2 + 2.0, TC.z + Math.cos(i * PI / 4) * R * .5, i * PI / 4, .43);
    const sky = new THREE.Mesh(new THREE.CircleGeometry(1.25, 24), glowMat(0xa9c4ff, 2.2)); sky.rotation.x = H; sky.position.set(TC.x, 5.2 + (R + .1) * .42 - .06, TC.z); a.group.add(sky);
    const beam = lightCone(0x9dbcff, 1.7, 8.2, .16); beam.position.set(TC.x, 8.3, TC.z); a.group.add(beam); a.moon.push(beam.material); a.refs.beam = beam; }
  // tiers of seats for an audience that never comes
  const tg = .34, tiers = new THREE.LatheGeometry([[5.4, 0], [5.4, .5], [6.45, .5], [6.45, 1.0], [R, 1.0]].map(p => new THREE.Vector2(...p)), 56, PI + tg, PI * 2 - tg * 2);
  { const uv = tiers.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14, uv.getY(i) * 1.5); }
  const tierMat = M.planks.clone(); tierMat.side = THREE.DoubleSide; sh.add(tiers, tierMat, TC.x, 0, TC.z);
  for (const [r0, y0] of [[5.75, .5], [6.85, 1.0]]) {
    const bg = new THREE.LatheGeometry([[r0, y0 + .38], [r0, y0 + .44], [r0 + .36, y0 + .44], [r0 + .36, y0 + .38], [r0, y0 + .38]].map(p => new THREE.Vector2(...p)), 56, PI + tg + .1, PI * 2 - tg * 2 - .2);
    const wm = M.woodDark.clone(); wm.side = THREE.DoubleSide; b.add(bg, wm, TC.x, 0, TC.z);
    for (let k = 0; k < 22; k++) { const th = PI + tg + .15 + k * (PI * 2 - tg * 2 - .3) / 21; b.box(.05, .4, .3, M.iron, TC.x + Math.sin(th) * (r0 + .18), y0 + .2, TC.z + Math.cos(th) * (r0 + .18), th); }
  }
  b.add(new THREE.TorusGeometry(5.42, .03, 6, 72, PI * 2 - tg * 2), M.brass, TC.x, 1.45, TC.z, H, 0, -H + tg);
  for (let k = 0; k <= 26; k++) { const th = PI + tg + k * (PI * 2 - tg * 2) / 26; b.cyl(.022, .022, .95, M.brass, TC.x + Math.sin(th) * 5.42, .97, TC.z + Math.cos(th) * 5.42); }
  for (const s of [-1, 1]) sh.box(.12, 1.0, 2.15, tierMat, s * Math.sin(tg) * 6.45, .5, TC.z - Math.cos(tg) * 6.45, -s * tg, 0, 0, 1.5);
  // tall windows above the seats
  for (const th of [0, .95, -.95, 1.9, -1.9]) windowUnit(a, sh, TC.x + Math.sin(th) * (R - .06), TC.z + Math.cos(th) * (R - .06), th + PI, { w: 1.4, h: 2.6, sill: 2.1, tilt: .8 });
  // the operating table and the great lamp
  { const p = b.sub(TC.x, 0, TC.z, H);
    p.cyl(.14, .3, .75, M.enamel, 0, .38, 0); p.cyl(.4, .4, .05, M.iron, 0, .03, 0); p.box(.78, .08, 2.1, M.iron, 0, .8, 0); p.box(.72, .1, 2.0, M.leather, 0, .88, 0);
    p.box(.74, .02, 1.3, M.sheet, 0, .945, .3); p.sph(.2, M.sheet, 0, .96, -.72, 1, .35, .75);
    solidRect(S, TC.x, TC.z, 2.15, .85);
    b.cyl(.04, .04, 2.2, M.iron, TC.x, 5.6, TC.z); b.cyl(.03, .03, 1.2, M.iron, TC.x + .3, 4.3, TC.z, 0, .55);
    b.add(new THREE.LatheGeometry([[.05, .28], [.5, .2], [.85, 0], [.87, -.04]].map(q => new THREE.Vector2(...q)), 24), M.shade || M.enamel, TC.x, 3.55, TC.z);
    for (let i = 0; i < 7; i++) { const an = i * PI * 2 / 6, r = i === 6 ? 0 : .5; const bl = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), M.bulb); bl.position.set(TC.x + Math.cos(an) * r, 3.52, TC.z + Math.sin(an) * r); a.group.add(bl); }
    const cone = lightCone(0xfff0d0, 2.6, 3.5, .13); cone.position.set(TC.x, 3.5, TC.z); a.group.add(cone);
    const pool = lightPool(0xfff0d0, 3.4, .22); pool.position.set(TC.x, .03, TC.z); a.group.add(pool); }
  a.spot = { x: TC.x, y: 3.5, z: TC.z, tx: TC.x, ty: 0, tz: TC.z, color: 0xfff0d8, intensity: 36, angle: .95, penumbra: .6, dist: 12, decay: 1.2 };
  a.lights.push({ x: -4.6, y: 2.8, z: 26.6, color: 0xffd9a8, intensity: 14, dist: 12 }, { x: 4.6, y: 2.8, z: 26.6, color: 0xffd9a8, intensity: 14, dist: 12 },
    { x: 0, y: 3.2, z: 36.2, color: 0xa9c4ff, intensity: 16, dist: 13 }, { x: -4.8, y: 3, z: 33.5, color: 0xa9c4ff, intensity: 8, dist: 11 }, { x: 4.8, y: 3, z: 33.5, color: 0xa9c4ff, intensity: 8, dist: 11 });
  for (const s of [-1, 1]) { b.box(.08, .25, .14, M.brass, s * 5.3, 2.0, 26.25, s * -.75); const sb = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), M.bulb); sb.position.set(s * 5.22, 2.2, 26.3); a.group.add(sb); }
  // instrument trolley, a blackboard, and a small table with three contracts on it
  trolley(b, S, -1.9, 32.6, .4);
  { const p = b.sub(2.4, 0, 33.6, -.5); p.box(.9, .05, .6, M.wood, 0, .75, 0); for (const [x, z] of [[-.4, -.25], [.4, -.25], [-.4, .25], [.4, .25]]) p.cyl(.025, .025, .75, M.woodDark, x, .375, z);
    for (let i = 0; i < 3; i++) p.add(new THREE.PlaneGeometry(.21, .3), M.paper, -.28 + i * .28, .78, 0, -H, 0, rr(-.2, .2)); p.cyl(.008, .004, .3, M.dark, .38, .92, .1, .4, .3);
    solidRect(S, 2.4, 33.6, 1, .7, -.5); a.refs.contracts = { x: 2.4, z: 33.6 }; }
  { const bd = sign([['HENCHPERSON', 'bold 60px "Chalkboard SE", "Comic Sans MS", cursive'], ['APPLICATION FORM', 'bold 44px "Chalkboard SE", "Comic Sans MS", cursive'], ['Name: ________   Evil? Y / N', '30px "Chalkboard SE", "Comic Sans MS", cursive']], 2.2, 1.2, { w: 768, h: 420, bg: '#1c2a24', fg: '#e8e8d8', border: '#6a4a2a', grime: true });
    bd.position.set(-3.3, 1.6, 35.2); bd.rotation.y = 2.5; a.group.add(bd); const p = b.sub(-3.3, 0, 35.2, 2.5); for (const s of [-1, 1]) p.box(.06, 2.3, .06, M.woodDark, s * 1.13, 1.15, -.04); p.box(2.3, .06, .5, M.woodDark, 0, .05, -.04); }
  a.refs.hollow = { x: 0, z: 33.5, face: PI };
  a.group.add(dust([-5, .3, 26.5, 5, 6, 36.5], 420, 0xe0e8ff, 10));
  attachLift(a, lift);
  a.spawns = { lift: { x: 0, z: .1, yaw: PI }, lobby: { x: 0, z: 3.2, yaw: PI }, theatreDoor: { x: 0, z: 21.2, yaw: PI }, chase: { x: 0, z: 22.0, yaw: 0 }, theatre: { x: 0, z: 26.2, yaw: PI } };
  // staying inside a round room: collision boxes can't do circles
  a.constrain = p => {
    if (p.z < 24.6) return;
    const dx = p.x - TC.x, dz = p.z - TC.z, d = Math.hypot(dx, dz), lim = 5.0;
    if (d <= lim) return;
    if (dz < 0 && Math.abs(dx) < 1.25 && p.z < TC.z - 4.6) { p.x = THREE.MathUtils.clamp(p.x, -.75, .75); return; }
    p.x = TC.x + dx / d * lim; p.z = TC.z + dz / d * lim;
  };
  a.camBlocked = (x, z) => z > 24.7 && Math.hypot(x - TC.x, z - TC.z) > R - .35;
  prepMoon(a); storm(a);
  a.updaters.push((dt, t, G) => {
    const on = Math.random() > (Math.sin(t * 2.3) > .7 ? .4 : .02); a.refs.lobbyLamp.set(on ? 1 : .15);
    a.refs.xLamp.set(.6 + .4 * Math.sin(t * 7) * Math.sin(t * 1.3));
    for (const f of a.refs.films) f.rotation.z = Math.sin(t * .8 + f.position.x * 3) * .08;
    a.spot.mult = 1 + (a.flash || 0) * .3;
  });
  return finish(a, sh, b);
}
