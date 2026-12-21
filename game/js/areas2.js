// areas2.js — Grimstone Grammar, room by room (Chapter Two). Same "area" objects as areas.js, built with one
// shared room() helper: a box with doors in it. Every door knows where it leads, so the story script can wire
// them all up the same way. Rooms run from z = 0 (south wall) back to z = -depth, x centred on 0.
import * as THREE from 'three';
import { M, TEX, Batch, rr, reseed, additive, glowMat, lightPool, dust, textTex, canvasTex, clamp } from './gfx.js';
import { wall, solid, solidRect, sign, pendant, windowUnit, radiator, bench, bed, cobweb, crate, curtain } from './build.js';
import { newArea, finish, doorway } from './areas.js';
import { makeCrow, junkMesh } from './characters.js';
import { ROPES, INKWELLS } from './story2.js';

const PI = Math.PI, H = PI / 2;
const std = o => new THREE.MeshStandardMaterial(o);
const C = {}, col = (hex, rough = .7, metal = 0) => C[hex] ||= std({ color: hex, roughness: rough, metalness: metal });
const M2 = {};
function mats() {
  if (M2.books) return M2;
  M2.books = std({ roughness: .85, map: canvasTex(256, (g, s) => {          // three shelves of book spines per metre
    g.fillStyle = '#2a1c12'; g.fillRect(0, 0, s, s);
    const cols = ['#7a2a26', '#2f5a48', '#27405e', '#8a6a2a', '#4a2a4e', '#6a5a48', '#93392c', '#3d4a2c'];
    for (let r = 0; r < 3; r++) for (let x = 2; x < s - 4;) { const w = 8 + Math.random() * 14, h = 58 + Math.random() * 20; g.fillStyle = cols[Math.random() * cols.length | 0]; g.fillRect(x, r * 85 + 80 - h, w - 1.5, h); g.fillStyle = 'rgba(230,200,120,.55)'; g.fillRect(x + 1, r * 85 + 88 - h, w - 3.5, 3); x += w; }
    g.fillStyle = '#4a3220'; for (let r = 0; r < 3; r++) g.fillRect(0, r * 85 + 80, s, 6);
  }) });
  M2.carpet = M.wool.clone(); M2.carpet.color.set(0xa83a44);
  M2.warm = M.plaster.clone(); M2.warm.color.set(0xcdbd9c);
  M2.rose = M.plaster.clone(); M2.rose.color.set(0xc4a4a0);
  M2.poolTile = M.tile.clone(); M2.poolTile.color.set(0xa8d6d2);
  M2.mirror = std({ color: 0xdfe8ee, roughness: .06, metalness: 1, envMapIntensity: 3 });
  M2.board = std({ color: 0x1d2b25, roughness: .95 });
  M2.cloth = M.wool.clone(); M2.cloth.color.set(0x7a1f2a);
  M2.styles = { wood: { low: M.woodDark, high: M.plaster, wains: 1.35 }, warm: { low: M.woodDark, high: M2.warm, wains: 1.35 }, rose: { low: M.woodDark, high: M2.rose, wains: 1.1 }, tile: { low: M2.poolTile, high: M.tile, wains: 1.8 } };
  return M2;
}

// ---------- the room helper ----------
// doors: [side 'N'|'S'|'E'|'W', position along that wall, area it leads to, label, width]
export function room(id, name, w, d, h, o = {}) {
  mats();
  const a = newArea(id, name, { hemi: [0xb4bcae, 0x4a4236, 1.35], fog: [0x242a24, .018], music: 'school', ...o.area });
  const sh = new Batch(), b = new Batch(), S = a.solids, X = w / 2, st = typeof o.st === 'object' ? o.st : M2.styles[o.st || 'wood'];
  Object.assign(a, { doors: [], portraits: [], hides: [], crows: [], w, d, h });
  if (!o.noFloor) sh.slab(-X, -d, X, 0, 0, o.floor || M.planks, 2);
  sh.slab(-X, -d, X, 0, h, o.ceilMat || M.ceiling, 4, true);
  const ops = { N: [], S: [], E: [], W: [] };
  for (const [side, c, to, label, dw = 1.15] of o.doors || []) ops[side].push({ c, w: dw, h: 2.3, to, label });
  wall(sh, S, 'x', -d, -X, X, 1, h, ops.N, st); wall(sh, S, 'x', 0, -X, X, -1, h, ops.S, st);
  wall(sh, S, 'z', -X, -d, 0, 1, h, ops.W, st); wall(sh, S, 'z', X, -d, 0, -1, h, ops.E, st);
  const cfg = { N: ['x', -d, 1, PI], S: ['x', 0, -1, 0], W: ['z', -X, 1, -H], E: ['z', X, -1, H] };
  for (const side in ops) for (const op of ops[side]) {
    const [axis, at, inw, yaw] = cfg[side], along = (k) => axis === 'x' ? { x: op.c, z: at + inw * k } : { x: at + inw * k, z: op.c };
    const dr = doorway(a, axis, at, op.c, inw, { w: op.w, double: op.w > 1.5, label: op.label, labelOpts: { sw: Math.min(op.w + .5, 1.7), sh: .26, w: 640, h: 100, font: 'bold 42px Georgia', bg: '#20362c', fg: '#e6dcb4', border: '#b99a4a' }, leaf: { mat: M.woodDark, win: 'panel' } });
    a.doors.push({ to: op.to, ...along(.95), d: dr, label: op.label });
    a.spawns[op.to] = { ...along(1.6), yaw };
  }
  a.spot = { x: -X + .6, y: h - .2, z: -d * .25, tx: X * .3, ty: 0, tz: -d * .6, color: 0xc8d4ff, intensity: 55, angle: .95, penumbra: .8, dist: 45, decay: 1.1 };
  for (const [x, z] of o.lamps || []) pendant(a, b, x, z, h, { intensity: o.lampI || 17, drop: o.drop || 1.0, dist: 16 });
  for (const [side, c] of o.windows || []) { const [axis, at, inw] = cfg[side], x = axis === 'x' ? c : at, z = axis === 'x' ? at : c, ry = side === 'W' ? H : side === 'E' ? -H : side === 'N' ? 0 : PI; windowUnit(a, sh, x, z, ry, o.win); if (o.crows) crowsAt(a, x, z, ry); }
  return { a, sh, b, S, X };
}
export function done(a, sh, b, dustN = 120) {
  a.group.add(dust([-a.w / 2 + .3, .3, -a.d + .3, a.w / 2 - .3, Math.min(a.h, 4) - .4, -.3], dustN));
  for (const m of a.moon) m.userData.base = m.opacity;
  a.updaters.push((dt, t, G) => portraitsUpdate(a, dt, G));
  return finish(a, sh, b);
}

// ---------- crows on a window sill (hidden until the Principal is near) ----------
export function crowsAt(a, x, z, ry, n = 3, always = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; a.group.add(g);
  for (let i = 0; i < n; i++) { const c = makeCrow(); c.position.set((i - (n - 1) / 2) * .42 + rr(-.06, .06), 1.06, .16); c.rotation.y = rr(-.5, .5); c.userData.ph = rr(0, 6); g.add(c); }
  g.visible = always; g.userData.wx = x; g.userData.wz = z; if (!always) a.crows.push(g);
  a.updaters.push((dt, t) => { if (g.visible) for (const c of g.children) { c.rotation.x = Math.max(0, Math.sin(t * 1.3 + c.userData.ph)) ** 6 * .5; for (const w of c.userData.wings) w.rotation.z = w.userData.sg * Math.max(0, Math.sin(t * .7 + c.userData.ph * 2)) ** 12 * .9; } });
  return g;
}

// ---------- staring portraits ----------
const faceTex = [];
function face(i) {
  return faceTex[i % 6] ||= canvasTex([128, 160], (g, w, h) => {
    const k = i % 6, skin = ['#c9a88a', '#d8bfa4', '#b89478', '#cdb49c', '#e0c8b0', '#bfa088'][k], coat = ['#2a1e2e', '#1e2e28', '#3a2418', '#1c2434', '#34181c', '#2c2c24'][k];
    const bg = g.createRadialGradient(64, 70, 10, 64, 80, 110); bg.addColorStop(0, '#5a5040'); bg.addColorStop(1, '#16130f'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = coat; g.beginPath(); g.ellipse(64, 168, 58, 52, 0, 0, 7); g.fill();
    g.fillStyle = '#e8e2d0'; g.beginPath(); g.moveTo(52, 118); g.lineTo(64, 140); g.lineTo(76, 118); g.fill();
    g.fillStyle = skin; g.beginPath(); g.ellipse(64, 70, 30 - k % 3 * 2, 40, 0, 0, 7); g.fill(); g.fillRect(56, 100, 16, 22);
    g.fillStyle = ['#d8d4c8', '#2a1c14', '#8a8a88', '#5a3a20', '#e8e4d8', '#1a1614'][k];                                   // hair, wig or bald spot
    if (k % 2) { g.beginPath(); g.ellipse(64, 40, 33, 20, 0, PI, 0); g.fill(); g.fillRect(31, 38, 9, 40 + k * 4); g.fillRect(88, 38, 9, 40 + k * 4); } else { g.beginPath(); g.ellipse(64, 36, 30, 14, 0, PI, 0); g.fill(); g.beginPath(); g.arc(34, 62, 10, 0, 7); g.arc(94, 62, 10, 0, 7); g.fill(); }
    g.fillStyle = '#f4f0e4'; for (const x of [50, 78]) { g.beginPath(); g.ellipse(x, 66, 12, 8.5, 0, 0, 7); g.fill(); }  // eye whites: the pupils are real, and move
    g.strokeStyle = '#2a1a14'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64 + s * 6, 54 + k % 2 * 2); g.lineTo(64 + s * 24, 52 - k % 3); g.stroke(); }
    g.lineWidth = 2; g.beginPath(); g.moveTo(64, 70); g.lineTo(60, 88); g.lineTo(67, 89); g.stroke(); g.beginPath(); g.moveTo(52, 101); g.quadraticCurveTo(64, 97 + k % 3 * 2, 76, 101); g.stroke();
    g.fillStyle = 'rgba(40,30,10,.25)'; g.fillRect(0, 0, w, h);
  }, { repeat: false });
}
const pupilGeo = new THREE.CircleGeometry(.036, 12), pupilMat = new THREE.MeshBasicMaterial({ color: 0x0a0806 });
function portrait(a, x, y, z, ry, o = {}) {
  const g = new THREE.Group(), s = o.s || 1, b = new Batch(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1), std({ map: face(a.portraits.length + (o.k || 0)), roughness: .6 })); pic.position.z = .03; g.add(pic);
  for (const [w, h, px, py] of [[.96, .09, 0, .54], [.96, .09, 0, -.54], [.09, 1.17, .48, 0], [.09, 1.17, -.48, 0]]) b.box(w, h, .07, M.brass, px, py, .03);
  b.build(g, { cast: false });
  const pupils = [-.0875, .0875].map(px => { const p = new THREE.Mesh(pupilGeo, pupilMat); p.position.set(px, .0875, .035); p.userData.x = px; g.add(p); return p; });
  a.group.add(g);
  const p = { g, pupils, ...o, i: 0, t: rr(6, 12) }; a.portraits.push(p); return p;
}
const _v = new THREE.Vector3();
function portraitsUpdate(a, dt, G) {
  const m = G.malina.pos;
  for (const p of a.portraits) {
    const tg = p.lookAt || { x: m.x, y: 1.1, z: m.z };
    p.g.worldToLocal(_v.set(tg.x, tg.y, tg.z));
    const d = Math.max(.6, _v.z), ex = clamp(_v.x / d * .09, -.04, .04), ey = clamp(_v.y / d * .05, -.018, .018);
    for (const e of p.pupils) e.position.set(e.userData.x + ex, .0875 + ey, .035);
    if (!p.spots || G.lock) continue;                                    // some of them change walls when nobody is looking
    p.t -= dt;
    const far = Math.hypot(p.g.position.x - m.x, p.g.position.z - m.z) > 7, seen = G.onScreen(p.g.position.x, p.g.position.y, p.g.position.z, 1.1);
    if (p.t < 0 && far && !seen) {
      const n = p.spots[(p.i + 1) % p.spots.length];
      if (!G.onScreen(n[0], n[1], n[2], 1.15)) { p.i++; p.g.position.set(n[0], n[1], n[2]); p.g.rotation.y = n[3]; p.t = rr(14, 24); p.moved = true; G.audio.slide?.(); }
    } else if (p.moved && seen && !far) { p.moved = false; G.audio.creak(.3); G.quip('moved'); }
  }
}

// ---------- furniture ----------
function hide(a, b, x, z, side) {                                        // a niche between two pillars, with a blue glow on the floor
  for (const dz of [-1, 1]) { b.box(.55, 3.1, .5, M.woodDark, x + side * .27, 1.55, z + dz * 1.0, 0, 0, 0, 1.5); b.sph(.2, M.brass, x + side * .27, 3.25, z + dz * 1.0); solidRect(a.solids, x + side * .27, z + dz * 1.0, .55, .5, 0, true); }
  const p = lightPool(0x58a8ff, 1.0, .55); p.position.set(x, .03, z); a.group.add(p);
  a.updaters.push((dt, t) => { p.material.opacity = .4 + .2 * Math.sin(t * 2.5); });
  a.hides.push({ x, z });
}
function desk(b, S, x, z) {                                              // a school desk and its chair, facing -z (the blackboard)
  b.box(.6, .04, .45, M.wood, x, .68, z, 0, -.08); for (const [dx, dz] of [[-.26, -.18], [.26, -.18], [-.26, .18], [.26, .18]]) b.box(.035, .68, .035, M.iron, x + dx, .34, z + dz);
  b.box(.3, .012, .22, M.paper, x - .05, .705, z, .1, -.08); b.cyl(.008, .008, .16, col(0xd8a020), x + .2, .71, z + .05, H, 0, 6, rr(0, 3));
  b.box(.38, .04, .36, M.wood, x, .42, z + .52); b.box(.38, .4, .035, M.wood, x, .68, z + .7); for (const dx of [-.16, .16]) { b.box(.03, .42, .03, M.iron, x + dx, .21, z + .38); b.box(.03, .88, .03, M.iron, x + dx, .44, z + .7); }
  solidRect(S, x, z + .25, .62, .95);
}
function chair(b, S, x, z, ry = 0, mat = M.wood) {
  const p = b.sub(x, 0, z, ry); p.box(.42, .04, .4, mat, 0, .45, 0); p.box(.42, .5, .04, mat, 0, .74, -.2); for (const [dx, dz] of [[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]]) p.box(.035, .45, .035, mat, dx, .225, dz);
  if (S) solidRect(S, x, z, .45, .45);
}
function shelves(b, S, x, z, w, h, ry = 0, d = .5) {                     // a bookcase full of books
  const p = b.sub(x, 0, z, ry); p.box(w, h, d, M2.books, 0, h / 2, 0); p.box(w + .1, .1, d + .08, M.woodDark, 0, h + .05, 0); p.box(w + .1, .12, d + .06, M.woodDark, 0, .06, 0);
  for (const s of [-1, 1]) p.box(.08, h, d + .04, M.woodDark, s * (w / 2 + .02), h / 2, 0);
  solidRect(S, x, z, w + .1, d + .05, ry, true);
}
function table(b, S, x, z, w, d, h = .76, mat = M.wood) {
  b.box(w, .06, d, mat, x, h, z, 0, 0, 0, 1.5); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(.08, h, .08, M.woodDark, x + sx * (w / 2 - .1), h / 2, z + sz * (d / 2 - .1));
  if (S) solidRect(S, x, z, w, d);
}
function label(a, text, x, y, z, ry, w = .5) { const s = sign(text, w, w * .28, { w: 384, h: 108, font: 'bold 40px Georgia' }); s.position.set(x, y, z); s.rotation.y = ry; a.group.add(s); return s; }

// =====================================================================================================
// THE LONG GALLERY (downstairs hub) and THE UPPER LANDING
// =====================================================================================================
export function buildGallery() {
  const { a, sh, b, S } = room('gallery', 'The Long Gallery', 6, 44, 4.2, { crows: true,
    doors: [['E', -7, 'classroom', 'CLASSROOM'], ['E', -15, 'dinner', 'DINNER HALL'], ['E', -23, 'library', 'LIBRARY'], ['E', -31, 'vane', 'HEADMISTRESS'], ['E', -39, 'pool', 'SWIMMING POOL'], ['W', -20, 'landing', 'STAIRS UP'], ['N', 0, 'assembly', 'ASSEMBLY HALL', 2.0]],
    windows: [['W', -6], ['W', -15], ['W', -26], ['W', -32], ['W', -38]], lamps: [[0, -4], [0, -12], [0, -20], [0, -28], [0, -36], [0, -42]], lampI: 30, area: { hemi: [0xc8d0c0, 0x6a6252, 2.6] } });
  reseed(202);
  sh.slab(-.85, -43.2, .85, -.8, .012, M2.carpet, 1);
  for (const z of [-6, -15, -26, -32, -38]) radiator(b, -3, z, H);
  hide(a, b, -2.45, -11, -1); hide(a, b, -2.45, -29, -1); hide(a, b, 2.45, -35, 1); hide(a, b, 2.45, -19, 1);
  // the tall mirror, opposite the first hiding place
  b.box(.08, 2.5, 1.6, M.brass, 2.96, 1.75, -11); const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.3), M2.mirror); glass.position.set(2.91, 1.75, -11); glass.rotation.y = -H; a.group.add(glass);
  const mb = a.refs.mirrorBadge = sign('VEXMOOR', .9, .3, { w: 384, h: 128, font: 'bold 62px Georgia', grime: false }); mb.position.set(2.89, 2.2, -11); mb.rotation.y = -H; mb.visible = false; a.group.add(mb);
  a.refs.mirror = { x: 2.9, z: -11 };
  // coat pegs: four hundred coats and nobody in them
  for (let i = 0; i < 9; i++) { const z = -1.6 - i * .42; b.cyl(.015, .015, .12, M.brass, -2.93, 1.7, z, 0, H); b.box(.1, .8 + rr(-.1, .1), .3, col([0x3a4a5e, 0x5e3a3a, 0x3e5a44, 0x5a5238][i % 4], .95), -2.86, 1.25, z, 0, 0, rr(-.05, .05)); }
  b.box(.08, .06, 4, M.woodDark, -2.95, 1.78, -3.3);
  // trophy cabinet
  b.box(.5, 2.0, 1.8, M.woodDark, 2.72, 1.0, -27, 0, 0, 0, 1.5); b.box(.04, 1.5, 1.6, M.glass, 2.45, 1.15, -27); solidRect(S, 2.72, -27, .55, 1.8, 0, true);
  for (let i = 0; i < 5; i++) { b.cyl(.07, .03, .16, M.brass, 2.6, 1.0 + (i % 2) * .55, -27.6 + i * .3); b.cyl(.05, .05, .03, M.brass, 2.6, .9 + (i % 2) * .55, -27.6 + i * .3); }
  bench(b, S, 2.5, -3.2, -H); bench(b, S, -2.5, -35, H);
  const big = { s: 1.8 };                                                 // big enough to notice as you walk past
  portrait(a, 2.97, 2.2, -3.4, -H, big); portrait(a, -2.97, 2.2, -35, H, big); portrait(a, 2.97, 2.2, -42.6, -H, big);
  portrait(a, -2.97, 2.2, -23, H, { ...big, spots: [[-2.97, 2.2, -23, H], [-2.97, 2.2, -8.6, H], [2.97, 2.2, -24.85, -H]] });
  for (const [x, z, ry] of [[-3, -.02, 0], [3, -.02, -H], [-3, -43.98, H], [3, -43.98, PI]]) cobweb(a, x, 4.2, z, ry, 1.4);
  a.patrol = { x: .2, z0: -4, z1: -41 };
  a.refs.feather = [-2.3, -42.5];
  a.spawns.start = { x: 0, z: -3.2, yaw: 0 };
  a.cam = { dist: 4.6, pitch: .28 };
  return done(a, sh, b, 260);
}
export function buildLanding() {
  const { a, sh, b, S } = room('landing', 'The Upper Landing', 5, 30, 3.8, { crows: true, st: 'warm',
    doors: [['E', -4, 'gallery', 'STAIRS DOWN'], ['W', -9, 'dorm', 'DORMITORY'], ['W', -19, 'music', 'MUSIC ROOM'], ['E', -22, 'tower', 'CLOCK TOWER'], ['N', 0, 'office', 'PRINCIPAL']],
    windows: [['E', -10], ['E', -15], ['W', -14], ['W', -25.4]], lamps: [[0, -4], [0, -12], [0, -20], [0, -27]], lampI: 30, area: { hemi: [0xc8d0c0, 0x6a6252, 2.6] } });
  reseed(203);
  sh.slab(-.8, -29.2, .8, -.8, .012, M2.carpet, 1);
  hide(a, b, 1.95, -12.5, 1); hide(a, b, -1.95, -22.4, -1); hide(a, b, 1.95, -26.5, 1);
  crate(b, S, -2.0, -12.2, .2, .8); for (let i = 0; i < 7; i++) b.sph(.07, col(0xe8e4d6, .9), -2.0 + rr(-.2, .2), .72, -12.2 + rr(-.2, .2), 1, .5, 1.4);
  const big = { s: 1.8 };
  portrait(a, -2.47, 2.1, -5, H, big); portrait(a, 2.47, 2.1, -28.9, -H, big);
  portrait(a, 2.47, 2.1, -18.5, -H, { ...big, spots: [[2.47, 2.1, -18.5, -H], [-2.47, 2.1, -28, H], [2.47, 2.1, -6.6, -H]] });
  // the crow that guards the Principal's door
  const sc = a.refs.sentinel = makeCrow(); sc.position.set(1.35, 2.72, -29.75); sc.scale.setScalar(1.4); a.group.add(sc); b.box(.5, .05, .2, M.woodDark, 1.35, 2.7, -29.85);
  a.updaters.push((dt, t, G) => { sc.rotation.y = Math.atan2(G.malina.pos.x - 1.35, G.malina.pos.z + 29.75); });
  a.patrol = { x: 0, z0: -3.5, z1: -26.5 };
  a.refs.feather = [-1.9, -28.6];
  return done(a, sh, b, 180);
}

// =====================================================================================================
// DOWNSTAIRS: classroom, dinner hall, library, the Headmistress's office, the swimming pool, the assembly hall
// =====================================================================================================
export function buildClassroom() {
  const { a, sh, b, S } = room('classroom', 'The Classroom', 10, 12, 3.8, { st: 'warm', doors: [['S', 0, 'gallery', 'GALLERY']], windows: [['W', -3], ['W', -6.5], ['W', -10]], lamps: [[-2.5, -3], [2.5, -3], [-2.5, -8.5], [2.5, -8.5]] });
  reseed(204);
  for (const x of [-4, -2.4, -.8, .8, 2.4, 4]) for (const z of [-2.6, -4, -5.4, -6.8, -8.2]) desk(b, S, x, z);
  // the blackboard, and the chalk that writes on it by itself
  b.box(5.6, 1.8, .08, M.woodDark, 0, 2.0, -11.93); b.box(5.3, .06, .14, M.woodDark, 0, 1.12, -11.86);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 300; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 1.55), new THREE.MeshBasicMaterial({ map: tex })); board.position.set(0, 2.0, -11.88); board.material.color.setScalar(.8); a.group.add(board);
  const chalk = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .12, 6), glowMat(0xffffff, 1.1)); chalk.rotation.x = H * .7; a.group.add(chalk);
  a.refs.boardLines = []; a.refs.board = { x: 0, z: -10.4 };
  let n = 0, hold = 0, drawn = -1, key = '';
  a.updaters.push((dt, t, G) => {
    const lines = a.refs.boardLines, total = lines.join('').length, k = lines.join('|');
    if (k !== key) { key = k; n = 0; hold = 0; drawn = -1; }
    if (n < total) n = Math.min(total, n + dt * 7); else if ((hold += dt) > 7) { n = 0; hold = 0; }
    const shown = Math.floor(n); let cx = 0, cy = 0;
    if (shown !== drawn) {
      drawn = shown; const g = cv.getContext('2d'); g.fillStyle = '#1d2b25'; g.fillRect(0, 0, 1024, 300); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) g.fillRect(40 + i * 110, 30 + (i * 53) % 200, 160, 26);
      g.fillStyle = '#eef0e6'; g.font = `${lines.length > 2 ? 50 : 60}px "Comic Sans MS", "Chalkboard SE", cursive`; g.textBaseline = 'middle';
      let left = shown; lines.forEach((ln, i) => { const s = ln.slice(0, Math.max(0, left)); left -= ln.length; const y = 300 * (i + .5) / lines.length, w0 = g.measureText(ln).width, x0 = 512 - w0 / 2; g.fillText(s, x0, y); if (s.length && (left <= 0 || i === lines.length - 1)) { cx = x0 + g.measureText(s).width; cy = y; } });
      tex.needsUpdate = true; chalk.userData.p = [cx, cy];
      if (shown < total && shown % 3 === 0 && Math.hypot(G.malina.pos.x, G.malina.pos.z + 11) < 9) G.audio.click();
    }
    const [px, py] = chalk.userData.p || [512, 150]; chalk.visible = n < total || !total;
    chalk.position.set((px / 1024 - .5) * 5.3 + .03, 2.0 + (.5 - py / 300) * 1.55 + Math.sin(t * 30) * .01, -11.82);
  });
  // teacher's desk, with the register
  table(b, S, 3, -9.8, 1.5, .7); b.box(.3, .03, .4, col(0x2f5a48), 3.3, .81, -9.8, .2); b.sph(.09, M.red, 2.5, .87, -9.8, 1, .9, 1);
  chair(b, S, 3, -10.7, 0);
  b.sph(.16, col(0x3a6a8a, .5), -4.4, 1.15, -11.3); b.cyl(.02, .08, .3, M.woodDark, -4.4, .9, -11.3); table(b, S, -4.4, -11.3, .6, .6, .74);   // a globe
  portrait(a, 4.97, 2.3, -4.5, -H); portrait(a, 4.97, 2.3, -7.5, -H);
  a.refs.junk = { ruler: [1.6, -9.3] }; a.refs.feather = [-4.3, -9.6];
  return done(a, sh, b, 150);
}
export function buildDinner() {
  const { a, sh, b, S } = room('dinner', 'The Dinner Hall', 10, 16, 4.4, { doors: [['S', 0, 'gallery', 'GALLERY']], windows: [['E', -4], ['E', -8], ['E', -12]], lamps: [[0, -3.5], [0, -8], [0, -12.5]], lampI: 20 });
  reseed(205);
  a.refs.cloches = [];
  const soup = col(0xb8642a, .4), dish = col(0xe8e4d6, .35), steam = [];
  for (const x of [-2.2, 2.2]) {
    table(b, null, x, -8, 1.0, 10.4, .78); solidRect(S, x, -8, 2.0, 10.4);
    for (const s of [-1, 1]) { b.box(.3, .05, 10.2, M.wood, x + s * .8, .45, -8, 0, 0, 0, 1.5); for (const z of [-12.6, -8, -3.4]) b.box(.26, .45, .08, M.woodDark, x + s * .8, .225, z); }
    for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
      const z = -3.4 - i * 1.02; b.cyl(.15, .1, .03, dish, x + s * .28, .825, z, 0, 0, 14); b.cyl(.1, .07, .05, dish, x + s * .28, .86, z, 0, 0, 12); b.cyl(.085, .085, .01, soup, x + s * .28, .885, z, 0, 0, 12);
      b.box(.02, .01, .16, M.chrome, x + s * .46, .815, z); b.cyl(.03, .025, .09, M.glass, x + s * .1, .855, z - .2);
      if ((i + (s > 0)) % 3 === 0) { const st = new THREE.Mesh(new THREE.PlaneGeometry(.25, .5), additive({ map: TEX.glow, color: 0xffffff, opacity: .16 })); st.position.set(x + s * .28, 1.15, z); st.userData.ph = i; a.group.add(st); a.billboards.push(st); steam.push(st); }
    }
    for (const z of [-5, -8, -11]) { b.cyl(.02, .03, .25, M.brass, x, .93, z + .5); b.cyl(.012, .012, .12, dish, x, 1.1, z + .5); b.sph(.02, M.bulb, x, 1.19, z + .5, 1, 1.6, 1); }
  }
  a.updaters.push((dt, t) => { for (const s of steam) { const k = (t * .3 + s.userData.ph * .37) % 1; s.position.y = 1.0 + k * .5; s.material.opacity = .2 * Math.sin(k * PI); } });
  const dome = new THREE.LatheGeometry([[0, .2], [.08, .19], [.16, .13], [.2, .04], [.21, 0]].map(p => new THREE.Vector2(...p)), 16);
  for (const [x, z] of [[-2.2, -6.5], [-2.2, -10.5], [2.2, -5], [2.2, -9], [2.2, -12.6]]) {
    const m = new THREE.Mesh(dome, M.chrome); m.position.set(x, .82, z); const kn = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), M.brass); kn.position.y = .22; m.add(kn); a.group.add(m);
    b.cyl(.24, .24, .015, M.chrome, x, .815, z, 0, 0, 16); a.refs.cloches.push({ x, z, m });
  }
  const st = portrait(a, 1.2, 2.5, -15.97, 0, { s: 1.5, k: 3, lookAt: { x: 2.2, y: .9, z: -12.6 } }); a.refs.starer = { x: 1.2, z: -14.6, p: st };
  portrait(a, -4.97, 2.4, -6, H); portrait(a, -4.97, 2.4, -11, H);
  b.box(.3, 1.2, 2.4, M.woodDark, -4.84, 1.5, -2.8); b.box(.1, 1.0, 2.2, M.dark, -4.75, 1.5, -2.8); b.box(.5, .06, 2.6, M.wood, -4.7, .92, -2.8);        // the serving hatch
  a.refs.feather = [-4.2, -14.8];
  return done(a, sh, b, 180);
}
export function buildLibrary() {
  const { a, sh, b, S } = room('library', 'The Library', 12, 14, 6, { doors: [['S', 0, 'gallery', 'GALLERY']], lamps: [[-3.6, -3.5], [3.6, -3.5], [0, -7], [-3.6, -11], [3.6, -11]], drop: 2.4, lampI: 22, area: { music: 'records', hemi: [0xb4bcae, 0x4a4236, 1.5] } });
  reseed(206);
  shelves(b, S, -5.7, -7, 12.4, 5.4, H); shelves(b, S, 5.7, -7, 12.4, 5.4, H);
  for (const x of [-3.9, 0, 3.9]) shelves(b, S, x, -13.7, 3.5, 5.4);
  ['ALMANAC', 'ARCHIVE', 'ANTHOLOGY'].forEach((t, i) => { const s = sign(t, 1.5, .34, { w: 512, h: 116, font: 'bold 52px Georgia', bg: '#b99a4a', fg: '#1d1408', grime: false }); s.position.set((i - 1) * 3.9, 4.75, -13.42); a.group.add(s); });
  shelves(b, S, -2.6, -7.4, 4.6, 3.0, H, .6); shelves(b, S, 2.6, -7.4, 4.6, 3.0, H, .6);
  // card catalogue, returns desk, one reading table with the lamp left on
  b.box(1.2, 1.2, .5, M.woodDark, -3.8, .6, -1.6, 0, 0, 0, 1.5); for (let i = 0; i < 12; i++) { b.box(.26, .2, .02, M.wood, -4.25 + (i % 4) * .3, .3 + (i / 4 | 0) * .33, -1.34); b.sph(.018, M.brass, -4.25 + (i % 4) * .3, .3 + (i / 4 | 0) * .33, -1.32); }
  solidRect(S, -3.8, -1.6, 1.2, .5); a.refs.catalogue = { x: -3.8, z: -2.3 };
  table(b, S, 3.8, -1.7, 1.8, .7, .95, M.woodDark); b.box(.3, .06, .22, col(0x7a2a26), 3.5, 1.01, -1.7, .3); b.box(.24, .2, .02, M.paper, 4.3, 1.08, -1.7, -.4);
  table(b, S, 0, -4, 1.6, .9); b.box(.3, .03, .22, M.paper, -.3, .81, -4, .2); b.box(.3, .03, .22, M.paper, .25, .81, -3.9, -.3); b.cyl(.04, .06, .3, M.brass, .6, .94, -4.2); b.sph(.09, M.bulb, .6, 1.12, -4.2, 1, .7, 1);
  chair(b, S, -.4, -3.2, PI); chair(b, null, .5, -3.05, PI + .5);
  // a ladder that doesn't quite reach
  for (const s of [-.25, .25]) b.box(.05, 3.6, .05, M.wood, 4.9 + s, 1.75, -10.6, 0, 0, 0); for (let i = 0; i < 8; i++) b.box(.5, .04, .04, M.wood, 4.9, .4 + i * .42, -10.6);
  a.refs.shelf = { x: 0, z: -12.6 }; a.refs.feather = [4.4, -12.4];
  a.lights.push({ x: 0, y: 4.6, z: -12.6, color: 0xffe2b0, intensity: 16, dist: 9 });
  return done(a, sh, b, 260);
}
export function buildVane() {
  const { a, sh, b, S } = room('vane', 'The Headmistress\u2019s Office', 8, 8, 3.6, { st: 'rose', doors: [['S', 0, 'gallery', 'GALLERY']], windows: [['N', 0]], lamps: [[0, -2.6], [0, -5.6]], lampI: 19 });
  reseed(207);
  table(b, S, 0, -5.4, 2.3, .9, .8, M.woodDark); chair(b, S, 0, -6.6, 0, M.woodDark); chair(b, S, -.7, -4.2, PI + .2); chair(b, S, .8, -4.25, PI - .15);
  b.box(.5, .04, .36, M.paper, -.4, .85, -5.4); b.cyl(.09, .09, .2, M.glass, 1.0, .93, -5.3, 0, 0, 12); for (const [c, i] of [[0xb02222, 0], [0x2f6a4a, 1], [0xd8a020, 2]]) b.add(new THREE.TorusGeometry(.05, .008, 5, 12), col(c), 1.0, .87 + i * .03, -5.3, H);
  a.refs.jar = { x: 1.8, z: -4.6 };
  // the inkwell shelf (west wall): count them
  b.box(.3, .05, 3.4, M.woodDark, -3.8, 1.25, -4); b.box(.3, .05, 3.4, M.woodDark, -3.8, 1.95, -4);
  for (let i = 0; i < INKWELLS; i++) { const z = -5.4 + i * .46; b.cyl(.07, .085, .13, col(0x14182c, .25, .3), -3.78, 1.34, z, 0, 0, 10); b.cyl(.04, .04, .04, M.brass, -3.78, 1.42, z, 0, 0, 8); }
  for (let i = 0; i < 5; i++) b.box(.2, .3 + (i % 2) * .06, .07, col([0x7a2a26, 0x2f5a48, 0x27405e][i % 3]), -3.82, 2.13 + (i % 2) * .03, -5.2 + i * .1);
  for (let i = 0; i < 4; i++) b.cyl(.1, .1, .26, M.glass, -3.8, 2.11, -3.9 + i * .4, 0, 0, 10);
  label(a, 'INKWELLS ( ? )', -3.64, 1.12, -4, H, .7); label(a, 'JARS (4)', -3.64, 1.84, -3.3, H, .45); label(a, 'BOOKS (5)', -3.64, 1.84, -5, H, .45);
  a.refs.inkwells = { x: -3.1, z: -4 };
  // contraband (east wall)
  b.box(.3, .05, 2.2, M.woodDark, 3.8, 1.25, -4.4); label(a, 'CONTRABAND (3)', 3.64, 1.1, -4.4, -H, .75);
  ['glove', 'broom', 'bedpan'].forEach((k, i) => { const m = junkMesh(k); m.userData.halo.visible = false; m.position.set(3.78, 1.42, -5.1 + i * .7); m.rotation.y = -H; a.group.add(m); });
  a.refs.contraband = { x: 3.0, z: -4.4 };
  label(a, 'DESK (1)', 0, .5, -4.94, 0, .5); label(a, 'WINDOW (1)', 1.5, 1.0, -7.97, 0, .55); label(a, 'DOOR (1)', -1.2, 2.0, -.03, PI, .5); label(a, 'LABELS (118)', 2.2, 2.3, -7.97, 0, .6); label(a, 'CHAIRS (3)', -2.2, 2.3, -7.97, 0, .55);
  table(b, S, 2.9, -1.6, .7, .7, .8); for (let r = 0; r < 4; r++) { b.cyl(.006, .006, .5, M.iron, 2.9, .98 + r * .08, -1.6, 0, H, 5); for (let i = 0; i < 6; i++) b.sph(.03, col([0xb02222, 0xd8a020, 0x2f6a4a, 0x2244aa][r]), 2.68 + i * .06, .98 + r * .08, -1.6); }
  for (const s of [-.27, .27]) b.box(.03, .46, .05, M.woodDark, 2.9 + s, 1.07, -1.6);
  a.refs.vane = { x: 0, z: -6.15 }; a.refs.feather = [-3.2, -7.2];
  return done(a, sh, b, 90);
}
export function buildPool() {
  const { a, sh, b, S } = room('pool', 'The Empty Swimming Pool', 12, 18, 5, { st: 'tile', noFloor: true, doors: [['S', 0, 'gallery', 'GALLERY']], windows: [['W', -5], ['W', -9.5], ['W', -14]], win: { sill: 2.2, h: 1.8 },
    lamps: [[-4.7, -3.5], [4.7, -3.5], [-4.7, -12], [4.7, -12], [0, -16.6]], lampI: 20, area: { music: 'xray', hemi: [0xb6c8c4, 0x3c4a48, 1.5] } });
  reseed(208);
  const T = M2.poolTile, x0 = -3.2, x1 = 3.2, z0 = -15, z1 = -4.5, D = 1.6;
  sh.slab(-6, -18, 6, z0, 0, T, 1.2); sh.slab(-6, z1, 6, 0, 0, T, 1.2); sh.slab(-6, z0, x0, z1, 0, T, 1.2); sh.slab(x1, z0, 6, z1, 0, T, 1.2);
  sh.slab(x0, z0, x1, z1, -D, T, 1.2);
  sh.box(.1, D, z1 - z0, M.tile, x0 - .05, -D / 2, (z0 + z1) / 2); sh.box(.1, D, z1 - z0, M.tile, x1 + .05, -D / 2, (z0 + z1) / 2); sh.box(x1 - x0, D, .1, M.tile, 0, -D / 2, z0 - .05); sh.box(x1 - x0, D, .1, M.tile, 0, -D / 2, z1 + .05);
  for (const x of [-1.6, 0, 1.6]) sh.box(.12, .01, z1 - z0 - .6, col(0x1c3c5a), x, -D + .01, (z0 + z1) / 2);
  for (const [w, d, x, z] of [[x1 - x0 + .5, .22, 0, z0 - .1], [x1 - x0 + .5, .22, 0, z1 + .1], [.22, z1 - z0, x0 - .1, (z0 + z1) / 2], [.22, z1 - z0, x1 + .1, (z0 + z1) / 2]]) b.box(w, .05, d, M.enamel, x, .025, z);
  solid(S, x0, z0, x1, z1, false);
  // down in the deep end: one deckchair, one towel, one duck, and footprints
  const p = b.sub(1.0, -D, -12.4, .5); p.box(.6, .04, 1.3, col(0xd8c060, .9), 0, .36, 0, 0, -.25); p.box(.6, .04, .6, col(0xd8c060, .9), 0, .75, -.75, 0, -1.0); for (const s of [-.28, .28]) { p.box(.04, .5, .04, M.wood, s, .25, .4); p.box(.04, .9, .04, M.wood, s, .45, -.6, 0, -.3); }
  b.box(.5, .08, .35, col(0xe8e4f0, .95), 1.9, -D + .04, -11.6, .3); b.sph(.09, col(0xf0c820, .4), 2.1, -D + .09, -12.6, 1, .85, 1.2); b.sph(.055, col(0xf0c820, .4), 2.1, -D + .2, -12.52);
  const wet = new THREE.MeshBasicMaterial({ color: 0x24403e, transparent: true, opacity: .55 });
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.12, .26), wet); f.rotation.set(-H, 0, .35); f.position.set(.8 - i * .42 + (i % 2) * .08, -D + .012, -11.6 + i * .5 + (i % 2) * .16); a.group.add(f); }
  // diving board, steps, lifebelt, the rope
  b.box(.5, .06, 2.6, col(0x3a6a8a, .6), 0, .62, -15.4); b.box(.4, .6, .5, M.enamel, 0, .3, -16.3); solidRect(S, 0, -16.3, .5, .6);
  for (const [x, z] of [[x0, z1 - .7], [x1, z1 - .7]]) for (const s of [-.25, .25]) b.add(new THREE.TorusGeometry(.4, .025, 6, 14, PI), M.chrome, x, .1, z + s, 0, H);
  b.add(new THREE.TorusGeometry(.32, .09, 8, 20), M.red, 5.9, 1.7, -8, 0, H); b.add(new THREE.TorusGeometry(.32, .092, 8, 4, .5), M.enamel, 5.9, 1.7, -8, 0, H);
  b.cyl(.02, .02, .3, M.brass, 5.9, 1.55, -9.2, 0, H); bench(b, S, 5.4, -4.6, -H); bench(b, S, -5.4, -11.8, H);
  label(a, 'NO RUNNING', 5.83, 2.6, -11.5, -H, 1.0); label(a, 'NO SWIMMING', 5.83, 2.25, -11.5, -H, 1.0); label(a, 'NO WATER', 5.83, 1.9, -11.5, -H, 1.0);
  a.refs.junk = { rope: [4.7, -9.2] }; a.refs.feather = [-4.7, -16.6];
  a.cam = { dist: 4.6, pitch: .36 };
  return done(a, sh, b, 160);
}
export function buildAssembly() {
  const { a, sh, b, S } = room('assembly', 'The Assembly Hall', 14, 20, 6, { doors: [['S', 0, 'gallery', 'GALLERY', 2.0]], windows: [['N', -4.2], ['N', 4.2]], win: { sill: 2.6, h: 2.4 }, lamps: [[-3.5, -3.5], [3.5, -3.5], [-3.5, -10], [3.5, -10], [0, -16.4]], drop: 1.8, lampI: 24, area: { music: 'assembly', hemi: [0xb8bcae, 0x4a4236, 1.5] } });
  reseed(209);
  sh.box(14, .6, 5, M.planks, 0, .3, -17.5, 0, 0, 0, 2); b.box(14, .08, .1, M.woodDark, 0, .6, -15); solid(S, -7, -20, 7, -15, false);
  b.box(.7, 1.1, .5, M.woodDark, 0, 1.15, -15.7, 0, 0, 0, 1.5); b.box(.8, .05, .6, M.woodDark, 0, 1.72, -15.7, 0, .25);
  curtain(a, -6.2, -15.2, 0, 1.6, { h: 4.6, top: 5.2, color: 0xa02a36 }); curtain(a, 6.2, -15.2, 0, 1.6, { h: 4.6, top: 5.2, color: 0xa02a36 });
  b.box(14, .5, .2, M2.cloth, 0, 5.4, -15.1);
  for (let r = 0; r < 8; r++) { const z = -3.2 - r * 1.3; for (const sg of [-1, 1]) { for (let i = 0; i < 6; i++) chair(b, null, sg * (1.2 + i * .82), z, PI); solidRect(S, sg * 3.25, z, 4.6, .5); } }
  sh.slab(-.7, -14.6, .7, -.8, .012, M2.carpet, 1);
  for (let i = 0; i < 6; i++) for (const sg of [-1, 1]) portrait(a, sg * 6.97, 2.7, -2.4 - i * 2.2, -sg * H, { s: 1.35, k: i + (sg > 0 ? 3 : 0) });
  a.refs.stage = { x: 0, y: .6, z: -16.8 }; a.refs.windows = [[-4.2, 3.8, -20], [4.2, 3.8, -20]];
  a.spawns.finale = { x: 0, z: -9.5, yaw: 0 };
  return done(a, sh, b, 260);
}

// =====================================================================================================
// UPSTAIRS: dormitory, music room, clock tower, the Principal's office
// =====================================================================================================
export function buildDorm() {
  const { a, sh, b, S } = room('dorm', 'The Dormitory', 10, 20, 3.8, { st: 'warm', doors: [['S', 0, 'landing', 'LANDING']], windows: [['W', -4.7], ['W', -9.9], ['W', -15.1]], lamps: [[0, -3], [0, -8], [0, -13], [0, -18]], area: { music: 'ward' } });
  reseed(210);
  const slip = col(0x6a4a5a, .9);
  [-3.4, -6, -8.6, -11.2, -13.8, -16.4].forEach((z, i) => {
    bed(a, b, -4.85, z, 0, i + 1); bed(a, b, 4.85, z, PI, i + 7);
    for (const sg of [-1, 1]) for (const d of [-.07, .07]) b.sph(.06, slip, sg * 2.45, .04, z + .3 + d, 1.5, .6, 1);
  });
  [-2.4, 0, 2.4].forEach((x, i) => { bed(a, b, x, -19.85, -H, 13 + i); b.box(.2, .01, .13, M.paper, x, .78, -19.35, .2); for (const d of [-.07, .07]) b.sph(.06, slip, x + .35 + d, .04, -17.5, 1, .6, 1.5); });
  // the cracked looking-glass and the bed list, either side of the door
  b.box(.9, 1.3, .06, M.brass, 3, 1.7, -.03); const gl = new THREE.Mesh(new THREE.PlaneGeometry(.78, 1.18), M2.mirror); gl.position.set(3, 1.7, -.07); gl.rotation.y = PI; a.group.add(gl);
  for (const [x1, y1, r] of [[0, 0, .5], [.1, .2, -.6], [-.15, -.1, 1.9], [.05, -.3, 1.2]]) b.box(.012, .7, .005, M.dark, 3 + x1, 1.7 + y1, -.075, 0, 0, r);
  b.box(.4, .55, .03, M.woodDark, -2.2, 1.5, -.03); b.box(.34, .46, .01, M.paper, -2.2, 1.48, -.05); b.box(.14, .05, .03, M.chrome, -2.2, 1.76, -.05);
  a.refs.list = { x: -2.2, z: -1.1 }; a.refs.cards = { x: 0, z: -17.1 }; a.refs.junk = { mirror: [3, -1.3] }; a.refs.feather = [-3.4, -4.7];
  portrait(a, 0, 2.5, -19.97, 0, { s: 1.2, spots: [[0, 2.5, -19.97, 0], [-4.97, 2.3, -7.3, H], [4.97, 2.3, -12.5, -H]] });
  return done(a, sh, b, 200);
}
export function buildMusic() {
  const { a, sh, b, S } = room('music', 'The Music Room', 8, 9, 3.8, { st: 'rose', doors: [['S', 0, 'landing', 'LANDING']], windows: [['W', -3], ['W', -6.5]], lamps: [[0, -2.8], [0, -6.4]], lampI: 19, area: { music: 'silence' } });
  reseed(211);
  // the piano against the far wall
  const P = b.sub(0, 0, -8.35); P.box(1.7, 1.3, .55, M.woodDark, 0, .65, 0, 0, 0, 0, 1.5); P.box(1.7, .1, .34, M.woodDark, 0, .74, .42); P.box(1.5, .03, .22, M.enamel, 0, .8, .42);
  for (let i = 0; i < 20; i++) if (i % 7 !== 2 && i % 7 !== 6) P.box(.035, .03, .13, M.dark, -.7 + i * .0735, .82, .38);
  for (const s of [-.78, .78]) P.box(.08, .74, .3, M.woodDark, s, .37, .42);
  solidRect(S, 0, -8.2, 1.8, .9);
  const key = a.refs.key = new THREE.Mesh(new THREE.BoxGeometry(.07, .035, .22), std({ color: 0xfff8e0, emissive: 0xffe0a0, emissiveIntensity: .5 })); key.position.set(.18, .815, -7.93); a.group.add(key);
  const cover = a.refs.cover = new THREE.Group(), cb = new Batch(); cb.box(1.9, .5, .75, M2.cloth, 0, 1.15, -8.3, 0, 0, 0, .8); cb.box(1.9, .9, .06, M2.cloth, -.3, .75, -7.9, 0, -.08, .04, .8); cb.box(.5, 1.1, .7, M2.cloth, -.9, .6, -8.2, 0, 0, .1, .8); cb.build(cover); a.group.add(cover);
  b.box(.5, .06, .3, M.woodDark, 0, .48, -7.3); for (const s of [-.2, .2]) b.box(.04, .48, .26, M.woodDark, s, .24, -7.3);                // piano stool
  // two rows of chairs and music stands, an instrument waiting on each
  for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = sg * 2.5, z = -2.6 - i * 1.15; chair(b, S, x, z, -sg * H);
    b.cyl(.012, .012, 1.1, M.iron, x - sg * .7, .55, z, 0, 0, 5); b.box(.03, .3, .42, M.iron, x - sg * .7, 1.15, z, 0, 0, sg * .3); b.box(.01, .26, .36, M.paper, x - sg * .72, 1.16, z, 0, 0, sg * .3);
    if ((i + (sg > 0)) % 2) { b.box(.1, .05, .5, col(0x8a4a22, .4), x, .5, z, .4); b.cyl(.012, .012, .34, M.dark, x, .53, z + .1, H, 0, 5, .4); } else b.cyl(.03, .02, .5, M.dark, x, .5, z, H, 0, 8, .3);
  }
  b.add(new THREE.LatheGeometry([[.05, 0], [.06, .3], [.1, .5], [.26, .7], [.3, .72]].map(p => new THREE.Vector2(...p)), 14), M.brass, -2.5, .5, -2.6, .3, 0, 0); b.add(new THREE.TorusGeometry(.16, .04, 6, 14), M.brass, -2.5, .62, -2.6, 0, 0, 0);
  table(b, S, 3.3, -1.4, .6, .6, .8); b.box(.12, .26, .1, M.woodDark, 3.3, .96, -1.4);
  const tick = a.refs.tick = new THREE.Mesh(new THREE.BoxGeometry(.012, .24, .012), M.chrome); tick.geometry.translate(0, .12, 0); tick.position.set(3.3, .92, -1.34); a.group.add(tick);
  a.updaters.push((dt, t) => { tick.rotation.z = Math.sin(t * 3.2) * .5; });
  portrait(a, 3.97, 2.3, -5, -H);
  a.refs.piano = { x: 0, z: -7.0 }; a.refs.feather = [3.3, -8.2];
  return done(a, sh, b, 100);
}
export function buildTower() {
  const { a, sh, b, S } = room('tower', 'The Clock Tower', 7, 7, 9, { doors: [['S', 0, 'landing', 'LANDING']], lamps: [[-2.2, -2], [2.2, -2], [0, -5.4]], drop: 5.6, lampI: 26, area: { music: 'records', hemi: [0xb4bcae, 0x4a4236, 1.6] } });
  reseed(212);
  // the clock face, seen from behind, and the works
  const face = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), new THREE.MeshBasicMaterial({ map: TEX.clock, color: 0xfff0c8, side: THREE.DoubleSide })); face.scale.x = -1; face.position.set(0, 5.2, -6.94); a.group.add(face);
  b.add(new THREE.TorusGeometry(2.15, .1, 8, 40), M.iron, 0, 5.2, -6.92);
  a.lights.push({ x: 0, y: 5, z: -5.6, color: 0xffe8b0, intensity: 30, dist: 14 });
  const gears = a.refs.gears = [[-3.2, 2.4, -3, 1.0, 1], [-3.2, 4.0, -4.2, .7, -1.43], [-3.2, 3.5, -1.8, .5, -2], [3.2, 5.6, -3.4, .9, .6]].map(([x, y, z, r, sp]) => {
    const g = new THREE.Group(), gb = new Batch(); gb.cyl(r, r, .12, M.brass, 0, 0, 0, 0, H, 20); gb.cyl(.08, .08, .5, M.iron, 0, 0, 0, 0, H, 8);
    for (let i = 0; i < 12; i++) { const an = i / 12 * PI * 2; gb.box(.12, r * .22, r * .22, M.brass, 0, Math.cos(an) * r, Math.sin(an) * r, 0, an); }
    gb.build(g, { cast: false }); g.position.set(x, y, z); g.userData.sp = sp; a.group.add(g); return g;
  });
  // the bell
  const bell = a.refs.bell = new THREE.Group(), bb = new Batch();
  bb.add(new THREE.LatheGeometry([[.12, 0], [.3, -.1], [.55, -.6], [.7, -1.15], [1.0, -1.5], [1.05, -1.6]].map(p => new THREE.Vector2(...p)), 24), std({ color: 0x9a7a3a, roughness: .35, metalness: .85, side: THREE.DoubleSide })); bb.sph(.16, M.iron, 0, -1.55, 0); bb.cyl(.03, .03, 1.5, M.iron, 0, -.8, 0);
  bb.build(bell, { cast: false }); bell.position.set(0, 7.2, -3.6); a.group.add(bell);
  b.box(6.6, .3, .3, M.woodDark, 0, 7.35, -3.6, 0, 0, 0, 1.5);
  a.refs.still = false; let sw = 0;
  a.updaters.push((dt, t) => { sw += ((a.refs.still ? 0 : 1) - sw) * Math.min(1, dt * .8); bell.rotation.z = Math.sin(t * 1.9) * .32 * sw; for (const g of gears) g.rotation.x += dt * g.userData.sp * .5 * (.25 + .75 * sw); });
  // four ropes, each a different length, each with a numbered brass tag
  ROPES.forEach((tag, rank) => {
    const x = (tag - 2.5) * 1.05, low = 2.9 - rank * .62, len = 7.3 - low;
    b.cyl(.03, .03, len, col(0xc8b078, .95), x, low + len / 2, -4.7, 0, 0, 6); b.cyl(.06, .05, .3, M.red, x, low + .15, -4.7, 0, 0, 8);
    const s = sign(String(tag), .34, .34, { w: 128, h: 128, font: 'bold 84px Georgia', bg: '#c8a23c', fg: '#1d1408', grime: false }); s.position.set(x, low - .2, -4.68); a.group.add(s);
  });
  const pl = sign([['TO STILL THE BELL', 'bold 30px Georgia'], ['shortest to longest', 'italic 26px Georgia']], .9, .34, { w: 384, h: 144 }); pl.position.set(3.33, 1.5, -3); pl.rotation.y = -H; a.group.add(pl);
  a.refs.plate = { x: 2.7, z: -3 }; a.refs.ropes = { x: 0, z: -3.6 }; a.refs.feather = [-2.6, -5.9];
  for (let i = 0; i < 3; i++) b.box(.14, .14, 7, M.woodDark, -3 + i * 3, 8.2, -3.5, 0, 0, 0, 1.5);
  a.cam = { dist: 4.4, pitch: .08 };
  return done(a, sh, b, 140);
}
export function buildOffice() {
  const { a, sh, b, S } = room('office', 'The Principal\u2019s Office', 8, 9, 3.8, { doors: [['S', 0, 'landing', 'LANDING']], windows: [['N', 0]], lamps: [[0, -2.8], [0, -6.2]], lampI: 19, area: { music: 'theatre' } });
  reseed(213);
  crowsAt(a, 0, -9, 0, 3, true);
  sh.slab(-2.4, -7.4, 2.4, -2, .012, M2.carpet, 1);
  table(b, S, 0, -5.6, 2.5, 1.0, .82, M.woodDark); b.box(.9, 1.7, .12, M2.cloth, 0, .95, -6.9); b.box(.8, .1, .7, M2.cloth, 0, .5, -6.6); solidRect(S, 0, -6.75, .9, .5);
  b.box(.5, .012, .65, M.paper, 0, .86, -5.45, .05); b.cyl(.012, .004, .5, M.dark, .5, 1.05, -5.5, .2, .5, 5); b.cyl(.05, .06, .1, col(0x4a2a6a, .3), .6, .9, -5.7);
  b.box(.2, .03, .08, M.brass, -.8, .87, -5.3); label(a, 'PRINCIPAL', -.8, .93, -5.25, 0, .3);
  table(b, S, -2.6, -2.4, .7, .7, .7); b.cyl(.2, .14, .03, M.enamel, -2.6, .75, -2.4, 0, 0, 14); for (let i = 0; i < 5; i++) b.cyl(.05, .05, .015, col(0xc89a50, .8), -2.6 + Math.cos(i * 1.3) * .09, .775, -2.4 + Math.sin(i * 1.3) * .09, 0, 0, 5);
  // perch, key hook, a bookcase of things that are not books
  b.cyl(.03, .03, 1.7, M.iron, 3.2, .85, -6.6); b.cyl(.02, .02, .9, M.woodDark, 3.2, 1.7, -6.6, 0, H); b.cyl(.2, .25, .05, M.iron, 3.2, .03, -6.6); solidRect(S, 3.2, -6.6, .4, .4);
  for (const dx of [-.3, .25]) { const c = makeCrow(); c.position.set(3.2 + dx, 1.72, -6.6); c.rotation.y = -1.2 + dx; a.group.add(c); }
  b.box(.3, .3, .03, M.woodDark, -3.97, 1.65, -6.4, H); b.cyl(.012, .012, .12, M.brass, -3.9, 1.65, -6.4, 0, H);
  const key = a.refs.keyMesh = junkMesh('key'); key.scale.setScalar(1.9); key.position.set(-3.82, 1.42, -6.4); key.rotation.y = H; a.group.add(key); a.billboards.push(key.userData.halo);
  a.refs.key = { x: -3.2, z: -6.4 };
  shelves(b, S, 3.72, -2.6, 2.4, 2.6, H);
  portrait(a, -3.97, 2.3, -3.5, H, { k: 2 });
  a.refs.desk = { x: 0, z: -4.5 }; a.refs.feather = [3.1, -4.6];
  a.spawns.caught = { x: 0, z: -3.6, yaw: 0 };
  return done(a, sh, b, 90);
}

export const BUILD2 = { gallery: buildGallery, landing: buildLanding, classroom: buildClassroom, dinner: buildDinner, library: buildLibrary, vane: buildVane, pool: buildPool, assembly: buildAssembly, dorm: buildDorm, music: buildMusic, tower: buildTower, office: buildOffice };
export const CEIL2 = { gallery: 4.2, landing: 3.8, classroom: 3.8, dinner: 4.4, library: 6, vane: 3.6, pool: 5, assembly: 6, dorm: 3.8, music: 3.8, tower: 9, office: 3.8 };
