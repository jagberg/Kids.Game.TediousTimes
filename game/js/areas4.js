// areas4.js — Wailing Window House (Chapter Four): a crooked lighthouse on the rocks, in a storm.
// Indoors: the Round Room, the Winding Stairs, the Bunk Room, the Guest Room, the Lamp Room, and a small cottage next door.
// Outdoors: three walled stretches of shore built with the same room() helper; their "walls" are low wet rock with sky above,
// and the sky is one material whose colour chapter4.js changes for day and night. Rooms run from z = 0 back to z = -depth.
import * as THREE from 'three';
import { M, Batch, rr, reseed, additive, glowMat, lightPool, canvasTex, TEX } from './gfx.js';
import { solid, solidRect, sign, crate, cobweb, doorLeaf, pendant } from './build.js';
import { room, done } from './areas2.js';

const PI = Math.PI, H = PI / 2;
const std = o => new THREE.MeshStandardMaterial(o);
export const M4 = {};
function mats() {
  if (M4.sky) return M4;
  M4.sky = new THREE.MeshBasicMaterial({ color: 0x56606e, fog: false });
  // rain running down glass (the offset is animated)
  M4.glass = new THREE.MeshBasicMaterial({ fog: false, color: 0x8fa4c0, map: canvasTex([128, 256], (g, w, h) => {
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = rr(0, w), y = rr(0, h), l = rr(10, 60); g.strokeStyle = `rgba(255,255,255,${rr(.15, .6)})`; g.lineWidth = rr(1, 2.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y + l); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x, y + l, 2, 0, 7); g.fill(); }
  }) });
  M4.cliff = M.plaster.clone(); M4.cliff.color.set(0x5c6672);
  M4.rock = M.plaster.clone(); M4.rock.color.set(0x7a8490); M4.rock.roughness = .6;
  M4.boulder = std({ color: 0x4e5864, roughness: .7 });
  M4.sand = M.plaster.clone(); M4.sand.color.set(0xc8b48c); M4.sand.roughness = .95;   // not M.floor: that is chequered tiles
  M4.water = std({ color: 0x123448, roughness: .08, metalness: .5, envMapIntensity: 2.5 });
  M4.white = M.peel.clone(); M4.white.color.set(0xf2efe6);
  M4.tower = std({ roughness: .8, map: canvasTex([64, 256], (g, w, h) => { g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8322a'; for (const y of [30, 110, 190]) g.fillRect(0, y, w, 34); g.fillStyle = 'rgba(40,50,40,.25)'; for (let i = 0; i < 40; i++) g.fillRect(rr(0, w), rr(0, h), 2, rr(6, 30)); }, { repeat: false }) });
  M4.roof = std({ color: 0x6a3a34, roughness: .8 });
  M4.rope = std({ color: 0xc8b078, roughness: .9 });
  M4.rust = std({ color: 0x8a4a2a, roughness: .9, metalness: .3 });
  M4.wet = std({ color: 0x1a1c20, roughness: .15, metalness: .3 });
  M4.yellow = std({ color: 0xe0b020, roughness: .5 });
  M4.knit = [0xc86a8a, 0x6aa0c8, 0xe0c060, 0x7ab87a, 0xb07ad0].map(c => std({ color: c, roughness: 1, map: TEX.wool }));
  M4.ghost = new THREE.MeshBasicMaterial({ color: 0x9fe8d8, transparent: true, opacity: .4, depthWrite: false, fog: false, side: THREE.DoubleSide });
  M4.paper = std({ roughness: .95, map: canvasTex(64, (g, w) => {        // the cottage's wallpaper: cream stripes and little pink flowers
    g.fillStyle = '#c8b4a0'; g.fillRect(0, 0, w, w); g.fillStyle = '#bca690'; g.fillRect(0, 0, w / 4, w); g.fillRect(w / 2, 0, w / 4, w);
    for (const [x, y] of [[16, 12], [48, 44]]) { g.fillStyle = '#b8607a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.26) * 3.5, y + Math.sin(i * 1.26) * 3.5, 2.6, 0, 7); g.fill(); } g.fillStyle = '#e0c060'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  }) }); M4.paper.color.set(0xa09080); M4.paper.map.repeat.set(9, 3);
  M4.styles = {
    out: { low: M4.cliff, high: M4.sky, wains: 2.7, cornice: false, trim: M.iron },
    house: { low: M.woodDark, high: M4.white, wains: 1.1 },
    lamp: { low: M.woodDark, high: M4.glass, wains: 1.0, cornice: false, trim: M.brass },
    cosy: { low: M.planks, high: M4.paper, wains: .9 },
  };
  return M4;
}
export const OUT4 = ['rocks', 'jetty', 'cove'], TINY4 = ['bunk', 'guest', 'lamp', 'cottage'];

// ---------- shared pieces ----------
function storm(a) {                                                       // thunder now and then; game.js flares the light when a.flash > 0
  let next = rr(6, 12), flash = 0; a.storm = true;
  a.updaters.push((dt, t, G) => { next -= dt; if (next < 0) { next = rr(10, 24); flash = 1; G.audio.thunder(rr(.25, 1.1)); } flash = Math.max(0, flash - dt * 2.2); a.flash = flash > .55 || (flash > .2 && flash < .4) ? 1 : flash * .4; });
}
function rain(a, w, d, h = 9, n = 700) {                                  // one cloud of drops, drawn twice so it can fall for ever
  const pos = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = rr(-w / 2, w / 2), y = rr(0, h), z = rr(-d, 0); pos.set([x, y, z, x, y + h, z], i * 6); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb8ccec, size: .07, transparent: true, opacity: .6, depthWrite: false })); pts.frustumCulled = false; a.group.add(pts);
  a.updaters.push((dt, t) => { pts.position.y = -((t * 11) % h); });
}
export function post(a, b, x, z, color = 0xffd9a0) {                             // a lamp post: the paths are lamp-lit at night
  b.cyl(.05, .07, 2.5, M.iron, x, 1.25, z); b.cyl(.2, .2, .04, M.iron, x, 2.72, z); b.cyl(.14, .1, .22, M.iron, x, 2.5, z);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), glowMat(color, 2.4)); bulb.position.set(x, 2.58, z);
  const pool = lightPool(color, 3.2, .3); pool.position.set(x, .04, z); a.group.add(bulb, pool);
  a.lights.push({ x, y: 2.3, z, color, intensity: 26, dist: 13 }); solidRect(a.solids, x, z, .2, .2);
}
function boulder(a, b, x, z, r, tall = r > .9) { b.sph(r, M4.boulder, x, r * .35, z, rr(.9, 1.3), rr(.7, 1), rr(.9, 1.3), 9); solidRect(a.solids, x, z, r * 1.6, r * 1.6, 0, tall); }
function win(a, x, y, z, ry, w = 1.1, h = 1.3, round = false) {            // a window with rain on it
  const m = new THREE.Mesh(round ? new THREE.CircleGeometry(w / 2, 20) : new THREE.PlaneGeometry(w, h), M4.glass); m.position.set(x, y, z); m.rotation.y = ry; a.group.add(m);
  const f = new THREE.Mesh(round ? new THREE.TorusGeometry(w / 2, .05, 6, 24) : new THREE.BoxGeometry(w + .14, h + .14, .04), M.woodDark); f.position.copy(m.position); f.rotation.y = ry; if (!round) f.translateZ(-.03); a.group.add(f);
}
export function label(a, text, x, y, z, ry, w = .7) { const s = sign(text, w, w * .3, { w: 384, h: 116, font: 'bold 34px Georgia', bg: '#e8dcb4', fg: '#2a1a10' }); s.position.set(x, y, z); s.rotation.y = ry; a.group.add(s); return s; }
// Something that opens: a box with a hinged lid (or a door, for tall things). chapter4.js lifts the lid and says what is inside.
export function opens(a, b, key, x, z, ry, { w = .9, h = .6, d = .6, mat = M.wood, lidMat = M.woodDark, r = .75 } = {}) {
  const p = b.sub(x, 0, z, ry); p.box(w, h, d, mat, 0, h / 2, 0); for (const sx of [-w / 2 + .03, w / 2 - .03]) p.box(.05, h, d + .02, lidMat, sx, h / 2, 0);
  const g = new THREE.Group(), tall = h > 1.2, lid = new THREE.Mesh(tall ? new THREE.BoxGeometry(w - .08, h - .1, .04) : new THREE.BoxGeometry(w + .04, .07, d + .04), lidMat);
  if (tall) { lid.position.set((w - .08) / 2, h / 2, 0); g.position.set(-w / 2 + .04, 0, d / 2 + .02); } else { lid.position.set(0, .035, d / 2 + .02); g.position.set(0, h, -d / 2 - .02); }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), M.brass); knob.position.copy(lid.position); if (tall) knob.position.set(w - .2, h / 2, .04); else knob.position.z += d / 2 + .03; g.add(lid, knob);
  const piv = new THREE.Group(); piv.position.set(x, 0, z); piv.rotation.y = ry; piv.add(g); a.group.add(piv);
  solidRect(a.solids, x, z, w, d, ry, tall);
  (a.opens ||= []).push({ key, x: x + Math.sin(ry) * (d / 2 + r), z: z + Math.cos(ry) * (d / 2 + r), set: k => { if (tall) g.rotation.y = -k * 1.9; else g.rotation.x = -k * 1.25; } });
}
export function hide(a, x, z) { const p = lightPool(0x58a8ff, 1.0, .55); p.position.set(x, .05, z); a.group.add(p); a.updaters.push((dt, t) => { p.material.opacity = .45 + .2 * Math.sin(t * 2.5); }); a.hides.push({ x, z }); }
// Wet flipper prints. The flipper is a faint fan; inside it, bright and clear, is the print of a long pointed shoe.
function prints(a, pts, name = 'prints') {
  const tex = canvasTex([64, 128], (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#444'; g.beginPath(); g.moveTo(22, 126); g.lineTo(42, 126); g.lineTo(62, 30); g.quadraticCurveTo(32, 4, 2, 30); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 26); g.quadraticCurveTo(46, 70, 42, 104); g.quadraticCurveTo(32, 122, 22, 104); g.quadraticCurveTo(18, 70, 32, 26); g.fill(); }, { repeat: false });
  const mat = additive({ map: tex, color: 0x9fffd0, opacity: 0 });
  pts.forEach(([x, z, ry], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .6), mat); m.rotation.set(-H, 0, ry); m.position.set(x + (i % 2 ? .16 : -.16) * Math.cos(ry), .035, z + (i % 2 ? -.16 : .16) * Math.sin(ry)); a.group.add(m); });
  a.refs[name] = mat;
}
const path = (x0, z0, x1, z1, n) => Array.from({ length: n }, (_, i) => { const k = i / (n - 1); return [x0 + (x1 - x0) * k, z0 + (z1 - z0) * k, Math.atan2(-(x1 - x0), -(z1 - z0))]; });
function portal(a, to, x, z, ry, sx, sz, yaw, text) {                      // a door in a building that stands inside an outdoor area
  const leaf = doorLeaf(1.1, 2.2, { mat: M.doorPaint, win: 'port', glow: 0xffc870 }); leaf.position.set(x - Math.cos(ry) * .55, 0, z + Math.sin(ry) * .55); leaf.rotation.y = ry; a.group.add(leaf);
  label(a, text, x + Math.sin(ry) * .04, 2.45, z + Math.cos(ry) * .04, ry, 1.0);
  a.doors.push({ to, x: x + Math.sin(ry) * .9, z: z + Math.cos(ry) * .9, d: { set() {}, target: 0 } }); a.spawns[to] = { x: sx, z: sz, yaw };
}
function outdoor(id, name, w, d, h, o) {
  mats(); const r = room(id, name, w, d, h, { st: M4.styles.out, floor: M4.rock, ceilMat: M4.sky, ...o, area: { hemi: [0x9fb0c8, 0x4a5058, 2.0], fog: [0x56606e, .022], music: 'sea', ...o.area } });
  storm(r.a); rain(r.a, Math.min(w, 26), Math.min(d, 30)); r.a.spot = null; return r;
}
function sea(a, x0, z0, x1, z1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M4.water); m.rotation.x = -H; m.position.set((x0 + x1) / 2, .05, (z0 + z1) / 2); a.group.add(m); solid(a.solids, x0, z0, x1, z1, false); a.updaters.push((dt, t) => { m.position.y = .05 + Math.sin(t * .9) * .03; }); }

// ---------- ghosts: sea-fog and candle-smoke, a little storm-lantern where the heart should be, hair that floats up as if still under water ----------
export function makeGhost({ s = 1, heart = 0xffc860, hat = false, plaits = false } = {}) {
  mats(); const g = new THREE.Group(), body = new THREE.Group(), mat = M4.ghost.clone(), dark = new THREE.MeshBasicMaterial({ color: 0x06141c, transparent: true, opacity: .85, depthWrite: false, fog: false });
  const add = (geo, m, x, y, z, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.scale.set(sx, sy, sz); o.renderOrder = 5; body.add(o); return o; };
  add(new THREE.LatheGeometry([[.03, 1.42], [.2, 1.34], [.25, 1.0], [.21, .72], [.3, .38], [.4, .14], [.3, .02]].map(p => new THREE.Vector2(...p)), 14), mat, 0, 0, 0);
  for (let i = 0; i < 7; i++) { const t = i / 7 * PI * 2; add(new THREE.ConeGeometry(.09, .34, 5), mat, Math.sin(t) * .3, -.1, Math.cos(t) * .3, PI); }      // ragged hem, no feet
  add(new THREE.SphereGeometry(.18, 14, 10), mat, 0, 1.62, 0, 0, 0, 1, 1.15, 1);
  for (const sg of [-1, 1]) { add(new THREE.SphereGeometry(.055, 8, 6), dark, sg * .075, 1.66, .15, 0, 0, 1, 1.3, .5); add(new THREE.SphereGeometry(.016, 6, 4), glowMat(0xffffff, 2), sg * .075, 1.66, .18); add(new THREE.ConeGeometry(.07, .7, 5), mat, sg * .27, .95, 0, PI, sg * .25); }
  add(new THREE.SphereGeometry(.04, 8, 6), dark, 0, 1.5, .16, 0, 0, 1.2, 1.6, .5);                                                                         // a mouth like an "o"
  const hair = []; for (let i = 0; i < (plaits ? 2 : 6); i++) { const t = plaits ? (i ? 1 : -1) * 1.2 : i / 6 * PI * 2; hair.push(add(new THREE.ConeGeometry(plaits ? .05 : .03, plaits ? .6 : .5, 4), mat, Math.sin(t) * .13, 1.95, Math.cos(t) * .1 - .05, 0, -Math.sin(t) * (plaits ? .9 : .4))); }
  if (hat) { add(new THREE.CylinderGeometry(.36, .4, .03, 14), mat, 0, 1.8, -.03, -.12); add(new THREE.SphereGeometry(.2, 12, 8, 0, PI * 2, 0, H), mat, 0, 1.8, -.02); for (const sg of [-1, 1]) add(new THREE.BoxGeometry(.05, .5, .02), mat, sg * .12, 1.15, .24, 0, sg * .08); }
  const glow = add(new THREE.PlaneGeometry(.8, .8), additive({ map: TEX.glow, color: heart, opacity: .8 }), 0, 1.12, .05); add(new THREE.SphereGeometry(.05, 8, 6), glowMat(heart, 2.5), 0, 1.12, .2);
  body.scale.setScalar(s); g.add(body);
  const G = { root: g, pos: g.position, mat, s, ph: rr(0, 6), update(dt, t, cam, look) {
    body.position.y = .25 + Math.sin(t * 1.3 + G.ph) * .1; hair.forEach((h, i) => { h.rotation.x = Math.sin(t * 1.7 + i) * .25; });
    glow.material.opacity = .6 + .3 * Math.sin(t * 3 + G.ph); if (cam) glow.quaternion.copy(cam.quaternion).premultiply(g.quaternion.clone().invert());
    if (look) { let d = Math.atan2(look.x - g.position.x, look.z - g.position.z) - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, dt * 4); }
  } };
  return G;
}
// The ghost ship: ribs showing like a whale's, three masts, sails in tatters, and one small light for every member of the crew.
function ship(a, x, z, s = 1) {
  const g = new THREE.Group(), m = M4.ghost.clone(); m.opacity = .3;
  const add = (geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); g.add(o); return o; };
  add(new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, H, H), 0, 1.6, 0, 0, 0, 0, 5.5, 1.7, 1.5);
  for (let i = -4; i <= 4; i++) add(new THREE.TorusGeometry(1.45 * Math.sqrt(1 - (i / 5.2) ** 2), .05, 5, 12, PI), i * 1.05, 1.6, 0, 0, H, PI);
  for (const [mx, h] of [[-2.6, 5.5], [0, 7], [2.8, 5]]) { add(new THREE.CylinderGeometry(.06, .09, h, 6), mx, 1.6 + h / 2, 0); for (const k of [.45, .78]) add(new THREE.PlaneGeometry(.2, h * .32), mx, 1.6 + h * k, 0).scale.x = 11 - k * 6; }
  add(new THREE.ConeGeometry(.07, 2.6, 5), 6.3, 2.5, 0, 0, 0, -1.2); add(new THREE.SphereGeometry(.16, 8, 6), 7.5, 3.05, 0, 0, 0, 0, 1.6, .8, .8);       // the heron's long neck, at the bow
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), additive({ map: TEX.glow, color: 0xffc860, opacity: .7 })); l.position.set(-4.4 + i * 1.1, 2.0 + (i % 2) * .15, 0); g.add(l); a.billboards.push(l); }
  g.position.set(x, -.4, z); g.scale.setScalar(s); g.rotation.y = .5; a.group.add(g); a.refs.ship = g; g.visible = false;
  a.updaters.push((dt, t) => { g.position.y = -.4 + Math.sin(t * .6) * .15; g.rotation.z = Math.sin(t * .45) * .03; });
}

// =====================================================================================================
// THE ROUND ROOM: the bottom of the lighthouse. Kitchen, table, Cousin Barnaby's chair by the window.
// =====================================================================================================
function buildHall() {
  mats(); reseed(401);
  const { a, sh, b, S } = room('lhall', 'The Round Room', 9, 9, 4, { st: M4.styles.house, floor: M.planks, doors: [['S', 0, 'rocks', 'OUTSIDE'], ['N', 0, 'stairs', 'STAIRS']],
    lamps: [[0, -4.5], [-2.8, -7], [2.8, -2]], lampI: 20, area: { hemi: [0xd8d4c8, 0x5a5448, 2.2], fog: [0x242830, .02], music: 'sea' } });
  storm(a); for (const [x, z, ry] of [[-4.48, -3, H], [4.48, -6, -H], [-4.48, -6.6, H]]) win(a, x, 1.9, z, ry, 1.2, 1.4);
  b.cyl(.85, .85, .07, M.wood, 0, .82, -4.5, 0, 0, 18); b.cyl(.1, .16, .8, M.woodDark, 0, .4, -4.5); solidRect(S, 0, -4.5, 1.5, 1.5);
  for (const [x, z] of [[-1.25, -4.5], [1.25, -4.5], [0, -5.75]]) { b.cyl(.2, .2, .05, M.wood, x, .48, z); b.cyl(.04, .06, .46, M.woodDark, x, .23, z); }
  for (const [x, z] of [[-.3, -4.3], [.35, -4.7], [.1, -4.1]]) { b.cyl(.06, .05, .09, M.enamel, x, .9, z); } b.cyl(.13, .1, .2, M.enamelGreen, -.1, .96, -4.75);
  opens(a, b, 'stove', -3.9, -8.1, 0, { w: 1.0, h: .95, d: .7, mat: M.iron, lidMat: M.iron }); b.cyl(.09, .09, 3, M.iron, -3.9, 2.45, -8.3); b.cyl(.17, .14, .22, M.brass, -3.7, 1.08, -8.1);
  opens(a, b, 'cupboard', 3.95, -3.6, -H, { w: 1.1, h: 2.0, d: .5 });
  b.box(.8, .5, .8, M4.knit[1], -3.7, .45, -2.9); b.box(.8, .7, .16, M4.knit[1], -4.1, .95, -2.9, H); solidRect(S, -3.8, -2.9, .9, .9);                    // Barnaby's chair
  for (let i = 0; i < 4; i++) { b.box(.3, 1.0, .1, i % 2 ? M4.yellow : M.dark, 2.2 + i * .45, 1.5, -.4); b.sph(.03, M.brass, 2.2 + i * .45, 2.05, -.38); }      // oilskins on hooks
  for (let i = 0; i < 5; i++) { b.cyl(.07, .09, .2, M.brass, -3.0 + i * .4, 2.2, -8.85); } b.box(2.2, .04, .2, M.woodDark, -2.2, 2.08, -8.8);                 // a shelf of ship's lanterns
  b.cyl(.2, .2, .04, M.brass, 4.42, 1.8, -7.6, 0, H, 16); a.refs.baro = { x: 3.7, z: -7.6 };
  prints(a, [...path(0, -1.2, 0, -3.0, 4), ...path(.4, -3.2, 1.6, -4.3, 3)]);
  a.spawns.start = { x: 0, z: -2.4, yaw: 0 };
  for (const [x, z, ry] of [[-4.5, -.02, 0], [4.5, -8.98, PI]]) cobweb(a, x, 3.8, z, ry, 1.4);
  return done(a, sh, b, 80);
}

// =====================================================================================================
// THE WINDING STAIRS: round and round and up. Broad, shallow steps; things to hide behind; three doors off it.
// =====================================================================================================
function buildStairs() {
  mats(); reseed(402);
  const { a, sh, b, S } = room('stairs', 'The Winding Stairs', 7, 30, 6, { st: M4.styles.house, floor: M.planks, doors: [['S', 0, 'lhall', 'DOWN'], ['N', 0, 'lamp', 'LAMP ROOM'], ['W', -9, 'bunk', 'BUNK ROOM'], ['E', -19, 'guest', 'GUEST ROOM']],
    lamps: [[0, -5], [0, -13], [0, -21], [0, -27]], lampI: 18, drop: 2.4, area: { hemi: [0xd0d0c8, 0x545048, 2.0], fog: [0x20242c, .02], music: 'sea' } });
  storm(a); for (const [x, z, ry] of [[-3.48, -16, H], [3.48, -6, -H], [-3.48, -25, H], [3.48, -26, -H]]) win(a, x, 2.4, z, ry, 1.0, 1.8);
  for (let z = -1.5; z > -29; z -= 1.5) b.box(6.6, .05, .22, M.woodDark, 0, .025, z);                                                                       // the treads
  for (const sx of [-3.3, 3.3]) for (let z = -2; z > -29; z -= 4.5) b.cyl(.04, .04, 1.0, M.brass, sx, .5, z);
  // things to hide behind (tall: they block the marionette's glass eyes), each with a blue spot tucked in beside it
  for (const [sx, z] of [[-1, -5], [1, -12.5], [-1, -22], [1, -26]]) {
    crate(b, S, sx * 2.5, z, rr(-.1, .1), 1.0); b.box(.9, .8, .7, M.wood, sx * 2.5, 1.3, z, rr(-.3, .3)); b.cyl(.36, .32, .9, M.woodDark, sx * 1.55, .45, z - .1); solidRect(S, sx * 2.2, z, 1.9, .9, 0, true);
    hide(a, sx * 2.75, z - 1.25);
  }
  for (let i = 0; i < 6; i++) b.add(new THREE.TorusGeometry(.2, .035, 6, 14), M4.rope, -3.3, 1.5, -12 - i * .02, 0, H, 0);
  prints(a, [...path(2.6, -19, .3, -19.4, 4), ...path(0, -20.2, 0, -28.4, 8)], 'printsUp'); prints(a, path(0, -18.4, 0, -1.6, 12), 'printsDown');
  a.refs.printsAt = { x: 1.8, z: -19 };
  for (const [x, z, ry] of [[-3.5, -.02, 0], [3.5, -29.98, PI]]) cobweb(a, x, 5.8, z, ry, 1.6);
  a.cam = { dist: 4.2, pitch: .28 };
  return done(a, sh, b, 160);
}

// ---------- three small rooms off the stairs (too small for Hazel) ----------
function buildBunk() {
  mats(); reseed(403);
  const { a, sh, b, S } = room('bunk', 'The Bunk Room', 6, 5, 3, { st: M4.styles.house, floor: M.planks, doors: [['E', -2.5, 'stairs', 'STAIRS']], lamps: [[0, -2.5]], lampI: 18, area: { hemi: [0xd8d0c0, 0x5a5044, 2.1], fog: [0x242428, .02], music: 'sea' } });
  storm(a); win(a, 0, 1.8, -4.98, 0, 1.0, 1.0, true);
  for (const [z, k] of [[-1.1, 0], [-2.6, 1], [-4.1, 2]]) { b.box(1.8, .3, .85, M.woodDark, -2.0, .3, z); b.box(1.7, .12, .8, M.sheet, -2.0, .5, z); b.box(.4, .1, .5, M.wool, -2.6, .6, z); b.box(1.2, .06, .82, M4.knit[k], -1.6, .58, z); solidRect(S, -2.0, z, 1.8, .85); }
  a.refs.beds = { x: -.6, z: -2.6 };
  opens(a, b, 'trunk', 1.6, -4.4, 0, { w: 1.0, h: .5, d: .55, mat: M.leather });
  b.box(.9, .05, .5, M.wood, 2.4, .8, -.5); for (const dx of [-.4, .4]) b.box(.05, .8, .05, M.woodDark, 2.4 + dx, .4, -.5); solidRect(S, 2.4, -.5, .9, .5);
  a.spawns.start = { x: .2, z: -2.6, yaw: -H };
  return done(a, sh, b, 40);
}
function buildGuest() {
  mats(); reseed(404);
  const { a, sh, b, S } = room('guest', 'The Guest Room', 6, 5, 3, { st: M4.styles.house, floor: M.planks, doors: [['W', -2.5, 'stairs', 'STAIRS']], lamps: [[0, -2.5]], lampI: 18, area: { hemi: [0xd8d0c0, 0x5a5044, 2.1], fog: [0x242428, .02], music: 'sea' } });
  storm(a); win(a, 2.98, 1.8, -1.2, -H, 1.0, 1.0, true);
  b.box(.9, .3, 1.9, M.woodDark, 2.3, .3, -3.6); b.box(.84, .12, 1.8, M.sheet, 2.3, .5, -3.6); b.box(.5, .1, .35, M.wool, 2.3, .6, -4.3); solidRect(S, 2.3, -3.6, .9, 1.9);
  opens(a, b, 'chest', -.3, -4.4, 0, { w: 1.2, h: .6, d: .6, mat: M.woodDark, lidMat: M.iron });
  opens(a, b, 'wardrobe', 1.0, -4.6, 0, { w: 1.1, h: 2.1, d: .5 });
  const pud = new THREE.Mesh(new THREE.CircleGeometry(.6, 16), M4.wet); pud.rotation.x = -H; pud.position.set(1.0, .02, -2.4); a.group.add(pud);
  for (const dx of [0, .5]) { b.box(.3, .9, .03, M4.yellow, 1.2 + dx, 1.5, -.18); }                                                                         // spare flippers on the wall
  b.cyl(.14, .14, .6, M4.yellow, 2.6, .3, -.6); b.sph(.14, M4.yellow, 2.6, .6, -.6);                                                                         // an air tank
  return done(a, sh, b, 40);
}
function buildLamp() {
  mats(); reseed(405);
  const { a, sh, b, S } = room('lamp', 'The Lamp Room', 4.4, 4.4, 3.4, { st: M4.styles.lamp, floor: M.planks, doors: [['S', 0, 'stairs', 'STAIRS']], area: { hemi: [0xe8e0c8, 0x5a5448, 2.2], fog: [0x242830, .02], music: 'sea' } });
  storm(a);
  b.cyl(.5, .6, .9, M.iron, 0, .45, -2.7, 0, 0, 14); b.cyl(.62, .62, .06, M.brass, 0, .92, -2.7, 0, 0, 16); b.cyl(.2, .5, .5, M.brass, 0, 2.7, -2.7, 0, 0, 14); solidRect(S, 0, -2.7, 1.2, 1.2);
  const lens = a.refs.lens = new THREE.Mesh(new THREE.LatheGeometry([[.12, 0], [.42, .3], [.5, .75], [.42, 1.2], [.12, 1.5]].map(p => new THREE.Vector2(...p)), 16), glowMat(0xffe8a0, 2.2)); lens.position.set(0, .95, -2.7); a.group.add(lens);
  a.refs.lampLight = { x: 0, y: 1.8, z: -2.7, color: 0xffe0a0, intensity: 40, dist: 9 }; a.lights.push(a.refs.lampLight);
  opens(a, b, 'lampbox', -1.5, -3.95, 0, { w: .7, h: .5, d: .4, mat: M.enamelGreen, r: .6 }); a.refs.scope = [1.55, -3.4];
  a.cam = { dist: 2.6, pitch: .4 };
  return done(a, sh, b, 20);
}

// =====================================================================================================
// THE COTTAGE (a surprise: see SECRET.md). Small, warm, and knitted.
// =====================================================================================================
function buildCottage() {
  mats(); reseed(406);
  const { a, sh, b, S } = room('cottage', 'The Cottage', 5.6, 5, 2.7, { st: M4.styles.cosy, floor: M.planks, doors: [['W', -2.5, 'rocks', 'OUTSIDE']], 
    area: { hemi: [0xffe6c0, 0x7a5a3c, 1.55], fog: [0x2a2018, .015], music: 'seacosy' } });
  pendant(a, b, .4, -2.6, 2.7, { drop: .5, real: false, coneR: .55 });          // lampshade only, with a narrow glow over the teapot: a wide, low one washes out everybody at the table
  a.lights.push({ x: -1.4, y: 1.3, z: -4.0, color: 0xffb468, intensity: 12, dist: 8 });   // the warm glow is the stove's
  storm(a); win(a, 1.0, 1.6, -4.98, 0, .9, .9, true); win(a, 2.78, 1.6, -3.0, -H, .9, .9, true);
  for (let i = -2; i <= 2; i++) b.box(.1, .16, 5, M.woodDark, i * 1.1, 2.62, -2.5);                                                                          // the ceiling is an upturned boat: here are its ribs
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), std({ roughness: 1, color: 0x7a7a7a, map: canvasTex(128, (g, s) => { const c = ['#c86a8a', '#6aa0c8', '#e0c060', '#7ab87a', '#b07ad0']; for (let i = 0; i < 64; i++) { g.fillStyle = c[(i * 7 + (i >> 3) * 3) % 5]; g.fillRect((i % 8) * 16, (i >> 3) * 16, 16, 16); } }) })); rug.rotation.x = -H; rug.position.set(.3, .015, -2.6); a.group.add(rug);
  b.cyl(.6, .6, .06, M.wood, .4, .72, -2.6, 0, 0, 16); b.cyl(.08, .14, .7, M.woodDark, .4, .35, -2.6); solidRect(S, .4, -2.6, 1.0, 1.0);
  b.sph(.16, M4.knit[0], .4, .9, -2.6, 1, .9, 1); b.sph(.04, M4.knit[2], .4, 1.06, -2.6); for (let i = 0; i < 4; i++) { const t = i * H + .5; b.cyl(.05, .04, .07, M.enamel, .4 + Math.cos(t) * .38, .79, -2.6 + Math.sin(t) * .38); }   // teapot in its cosy
  b.cyl(.2, .2, .05, M.enamel, .75, .78, -2.3); for (let i = 0; i < 5; i++) b.cyl(.05, .05, .02, M.card, .75 + Math.cos(i * 1.3) * .1, .82, -2.3 + Math.sin(i * 1.3) * .1);
  b.box(.9, .9, .6, M.iron, -1.6, .45, -4.6); b.cyl(.08, .08, 1.8, M.iron, -1.6, 1.8, -4.75); b.sph(.14, M.brass, -1.6, 1.02, -4.6, 1, .8, 1); b.cyl(.02, .04, .16, M.brass, -1.45, 1.06, -4.6, 0, -1); solidRect(S, -1.6, -4.6, .9, .6);   // stove and kettle
  b.box(.6, .1, .6, M4.knit[3], 2.1, .45, -3.9); b.box(.6, .8, .08, M.woodDark, 2.1, .85, -4.2); for (const dx of [-.28, .28]) b.box(.05, .08, .9, M.woodDark, 2.1 + dx, .04, -3.9); solidRect(S, 2.1, -4.0, .7, .7);                  // the rocking chair
  opens(a, b, 'drawer', 2.45, -1.2, -H, { w: 1.1, h: .8, d: .5, r: .65 }); for (let i = 0; i < 4; i++) b.cyl(.07, .07, .16, M.glass, 2.5, .9, -1.6 + i * .25);
  opens(a, b, 'tin', -1.9, -.45, PI, { w: .5, h: .75, d: .4, mat: M.wood, lidMat: M.red, r: .6 });
  b.box(.4, .5, .12, M.woodDark, -.2, 1.9, -4.9); b.cyl(.13, .13, .02, M.enamel, -.2, 1.95, -4.83, H, 0, 14); b.sph(.05, M.dark, -.2, 1.74, -4.8, 1, 1.2, 1); a.refs.clock = { x: -.2, z: -4.0 };   // the puffin clock
  for (let i = 0; i < 6; i++) b.box(.22, .34, .03, M4.knit[i % 5], -2.3 + i * .3, 1.9 - Math.abs(i - 2.5) * .04, -.12);                                      // socks drying over the door wall
  a.refs.nan = [1.9, -3.4];
  return done(a, sh, b, 40);
}

// =====================================================================================================
// OUTDOORS (surprises: see SECRET.md)
// =====================================================================================================
function buildRocks() {
  reseed(407);
  const { a, sh, b, S } = outdoor('rocks', 'The Rocks', 30, 40, 16, { doors: [['E', -18, 'jetty', 'THE JETTY'], ['W', -23, 'cove', 'SEA DOOR']] });
  // the lighthouse: crooked, striped, with the great lamp at the top
  const tw = new THREE.Group(); tw.position.set(-9.4, 0, -9); tw.rotation.z = .06; a.group.add(tw);
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.1, 12, 20), M4.tower); tower.position.y = 6; tw.add(tower);
  const gal = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.5, .25, 20), M.iron); gal.position.y = 12.1; const cap = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.5, 12), M4.roof); cap.position.y = 14.6; tw.add(gal, cap);
  const lampOn = a.refs.lampOn = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.7, 12), glowMat(0xffe8a0, 2.4)); lampOn.position.y = 13.05; tw.add(lampOn);
  const beam = a.refs.beam = new THREE.Group(); beam.position.y = 13.1; tw.add(beam);
  for (const r of [0, H]) { const g = new THREE.PlaneGeometry(34, 3.2); g.translate(17, 0, 0); const m = new THREE.Mesh(g, additive({ map: TEX.shaft, color: 0xffe8b0, opacity: .16 })); m.rotation.x = r; beam.add(m); }
  a.updaters.push((dt, t) => { beam.rotation.y = t * .7; });
  solidRect(S, -9.4, -9, 6.2, 6.2, 0, true);
  for (const [dx, y] of [[.6, 4], [-.9, 7.5], [.4, 10]]) win(a, -9.4 + 3.1 - y / 12 - y * .06 + .05, y, -9 + dx, H, .6, .9);
  portal(a, 'lhall', -6.25, -9, H, -4.6, -9, -H, 'WAILING WINDOW HOUSE'); a.spawns.start = a.spawns.lhall;
  // the cottage: small, with a smoking chimney and a round window lit like a ship's lantern
  b.box(6, 2.6, 5, M4.white, 10.4, 1.3, -6); b.add(new THREE.CylinderGeometry(.02, 3.6, 1.8, 4, 1), M4.roof, 10.4, 3.5, -6, 0, PI / 4, 0, 1.2, 1, 1); b.box(.5, 1.4, .5, M4.cliff, 12, 4.2, -6.6); solidRect(S, 10.4, -6, 6, 5, 0, true);
  const cw = new THREE.Mesh(new THREE.CircleGeometry(.4, 20), glowMat(0xffc060, 1.6)); cw.position.set(7.38, 1.6, -4.6); cw.rotation.y = -H; a.group.add(cw); a.lights.push({ x: 6.6, y: 1.8, z: -5.4, color: 0xffc070, intensity: 22, dist: 9 });
  portal(a, 'cottage', 7.38, -6.4, -H, 5.8, -6.4, H, 'THE COTTAGE');
  const smoke = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), additive({ map: TEX.glow, color: 0x8a96a8, opacity: .25 })); a.group.add(m); a.billboards.push(m); return m; });
  a.updaters.push((dt, t) => smoke.forEach((m, i) => { const k = (t * .25 + i / 3) % 1; m.position.set(12 + k * 1.6, 5 + k * 2.6, -6.6); m.scale.setScalar(.6 + k * 1.6); m.material.opacity = .28 * (1 - k); }));
  opens(a, b, 'letterbox', 6.3, -3.2, PI, { w: .45, h: 1.1, d: .4, mat: M.red, lidMat: M.red, r: .6 });
  for (const x of [8.2, 12.6]) b.cyl(.04, .04, 2, M.woodDark, x, 1, -2.4); b.cyl(.008, .008, 4.4, M4.rope, 10.4, 1.9, -2.4, 0, H); for (let i = 0; i < 7; i++) b.box(.2, .36, .02, M4.knit[i % 5], 8.7 + i * .55, 1.7, -2.4, 0, 0, rr(-.15, .15));   // washing line of knitted socks
  // paths, lamp posts, boulders, the sea
  for (const [x, z] of [[-4.2, -7.2], [0.6, -8.2], [4.6, -8.4], [8.8, -15.4], [13.2, -15.6], [-5.6, -19.4], [-12.6, -20.6], [2.2, -19.6]]) post(a, b, x, z);
  for (const [x, z, r] of [[-1.8, -13, 1.3], [3.4, -13.6, 1.2], [-8, -16.6, 1.4], [8.4, -11.6, 1.1], [-0.4, -17.4, .7], [12.4, -22.6, 1.5], [-13, -15, 1.2], [6.5, -22.8, .8], [-4, -24.4, 1.0], [13.6, -11.2, .8], [-13.6, -2, 1.3], [1, -2.2, .9]]) boulder(a, b, x, z, r);
  sea(a, -15, -40, 15, -26); ship(a, 3, -35, 1.0);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20), M4.water); pool.rotation.x = -H; pool.position.set(-2.4, .04, -21.6); a.group.add(pool); for (let i = 0; i < 12; i++) { const t = i / 12 * PI * 2; b.sph(.24, M4.boulder, -2.4 + Math.cos(t) * 1.4, .08, -21.6 + Math.sin(t) * 1.4, 1, .5, 1, 7); }
  solidRect(S, -2.4, -21.6, 2.2, 2.2); a.refs.pool = { x: -2.4, z: -19.9 }; a.refs.shell = [-.6, -21.2]; a.refs.anchor = [3.2, -23.4];
  opens(a, b, 'pot', 6.2, -19.4, 0, { w: .8, h: .5, d: .6, mat: M4.rope, lidMat: M4.rust });
  prints(a, [...path(-4.8, -9.6, -5.2, -17, 6), ...path(-5.8, -18, -13.4, -22.6, 6)]);
  a.refs.ghostA = [[-2.6, -10.6], [4.2, -17], [10.4, -13.4], [2.4, -10.4]]; a.refs.ghostB = [[-8.6, -20.4], [5.2, -22]];
  a.cam = { dist: 4.6, pitch: .22 };
  return done(a, sh, b, 120);
}
function buildJetty() {
  reseed(408);
  const { a, sh, b, S } = outdoor('jetty', 'The Crooked Jetty', 14, 44, 12, { doors: [['S', 0, 'rocks', 'THE ROCKS']] });
  sea(a, -7, -44, -1.6, -7); sea(a, 1.6, -44, 7, -7); sea(a, -1.6, -44, 1.6, -29.6);
  sh.slab(-1.6, -29.6, 1.6, -7, .07, M.planks, 2); for (let z = -8; z > -30; z -= 3.6) for (const sx of [-1.5, 1.5]) { b.cyl(.11, .13, 1.7, M.woodDark, sx, .5, z + rr(-.1, .1), rr(-.06, .06), rr(-.06, .06)); }
  for (const sx of [-1.5, 1.5]) b.cyl(.02, .02, 22, M4.rope, sx, 1.2, -18.4, H);
  // the boathouse (its locker opens), a barrel (so does that), a coil of rope
  b.box(3.4, 2.5, 2.6, M.woodDark, -4.6, 1.25, -4.9); b.add(new THREE.CylinderGeometry(.02, 2.5, 1.2, 4, 1), M4.roof, -4.6, 3.1, -4.9, 0, PI / 4); solidRect(S, -4.6, -4.9, 3.4, 2.6, 0, true); label(a, 'BOATHOUSE', -4.6, 2.0, -3.58, 0, .9);
  opens(a, b, 'locker', -4.4, -3.2, 0, { w: 1.1, h: .7, d: .6, mat: M.enamelGreen, lidMat: M.iron });
  opens(a, b, 'barrel', 4.6, -4.6, 0, { w: .8, h: .95, d: .8, mat: M.woodDark, lidMat: M.wood });
  a.refs.line = [3.0, -6.0]; a.refs.end = { x: 0, z: -28.4 };
  // the bell post at the very end, and a hook out over the water where somebody once hung a key
  b.cyl(.07, .08, 2.4, M.woodDark, 1.2, 1.3, -29.2); b.box(.7, .07, .07, M.woodDark, .95, 2.4, -29.2); b.cyl(.06, .16, .26, M.brass, .7, 2.2, -29.2); b.box(.9, .05, .05, M.iron, 1.9, 1.5, -29.2);
  a.refs.hook = new THREE.Mesh(new THREE.TorusGeometry(.07, .018, 6, 12), M.brass); a.refs.hook.position.set(2.4, 1.36, -29.2); a.group.add(a.refs.hook);
  for (const [x, z] of [[1.9, -9], [-1.9, -18.4], [1.9, -27.6], [-2.6, -2.4]]) post(a, b, x, z);
  // the rock the little boat is stuck on
  b.sph(1.5, M4.boulder, 5.2, .1, -24.6, 1.3, .6, 1.1, 9); const boat = a.refs.boat = new THREE.Group(); { const bb = new Batch(); bb.add(new THREE.SphereGeometry(1, 12, 6, 0, PI * 2, H, H), M4.yellow, 0, .55, 0, 0, 0, 0, 1.5, .55, .6); bb.box(.9, .05, .7, M.wood, 0, .4, 0); bb.cyl(.03, .03, 1.6, M.wood, .6, .6, .5, 0, 1.2); bb.build(boat); } boat.position.set(5.2, .7, -24.6); boat.rotation.set(.2, .5, .25); a.group.add(boat);
  for (const [x, z, r] of [[-5.6, -1.8, 1.1], [5.8, -2.2, .9], [5.4, -6.2, .7]]) boulder(a, b, x, z, r);
  ship(a, -1, -38.5, 1.25);
  a.cam = { dist: 4.6, pitch: .2 };
  return done(a, sh, b, 80);
}
function buildCove() {
  reseed(409);
  const { a, sh, b, S } = outdoor('cove', 'Figurehead Cove', 22, 24, 12, { floor: M4.sand, doors: [['E', -6, 'rocks', 'SEA DOOR']] });
  sea(a, -11, -24, 11, -18.5);
  // old ships' figureheads, planted in the sand like a row of very surprised statues
  const fig = (x, z, ry, col, kind) => { const p = b.sub(x, 0, z, ry); p.cyl(.22, .3, 1.3, M.woodDark, 0, .65, 0); p.add(new THREE.LatheGeometry([[.3, 0], [.36, .5], [.26, .9], [.3, 1.2], [.14, 1.4]].map(q => new THREE.Vector2(...q)), 10), std({ color: col, roughness: .9 }), 0, 1.2, .08, .25);
    p.sph(.24, std({ color: 0xd8c8a8, roughness: .9 }), 0, 2.85, .5); if (kind === 'lion') for (let i = 0; i < 8; i++) p.sph(.14, M4.rust, Math.sin(i * .8) * .26, 2.85 + Math.cos(i * .8) * .26, .42); if (kind === 'owl') for (const sg of [-1, 1]) { p.sph(.09, M.enamel, sg * .1, 2.9, .7); p.add(new THREE.ConeGeometry(.06, .16, 4), M.woodDark, sg * .16, 3.12, .5); }
    if (kind === 'maid') p.sph(.27, M4.knit[3], 0, 2.82, .42, 1.1, 1.3, .9); solidRect(S, x, z, .8, .8, 0, true); };
  fig(-6.2, -5.4, .4, 0x5a8a9a, 'maid'); fig(-2.4, -10, -.2, 0x9a7a3a, 'owl'); fig(6.4, -13.2, -.6, 0x8a3a2a, 'lion'); fig(-8.4, -13.4, .7, 0x4a6a4a, 'owl'); fig(3.2, -3.6, -.3, 0x6a4a7a, 'maid');
  opens(a, b, 'hatch', -6.0, -4.7, .4, { w: .5, h: .6, d: .3, mat: M.woodDark, lidMat: M.brass, r: .7 });                                                    // the first figurehead has a little door in her middle
  opens(a, b, 'treasure', -8.6, -16.6, .5, { w: 1.0, h: .6, d: .6, mat: M.woodDark, lidMat: M4.rust });
  opens(a, b, 'drybag', 7.4, -14.4, .9, { w: .6, h: .5, d: .5, mat: M4.yellow, lidMat: M.dark, r: .7 }); a.refs.bagAt = a.opens[a.opens.length - 1];
  // the great cracked bell, and the deckhouse of a wreck with the old foghorn still bolted to it
  b.add(new THREE.LatheGeometry([[.1, 1.5], [.5, 1.3], [.75, .5], [1.0, 0]].map(q => new THREE.Vector2(...q)), 14), M4.rust, 5.2, 0, -7.6, 0, 0, .12); solidRect(S, 5.2, -7.6, 1.9, 1.9, 0, true); a.refs.bell = { x: 5.2, z: -6.0 };
  b.box(3, 2, 2.2, M.woodDark, -.4, .9, -15.6, .2, 0, .12); b.box(3.2, .1, 2.4, M.wood, -.3, 1.95, -15.6, .2, 0, .12); solidRect(S, -.4, -15.6, 3.2, 2.4, 0, true); a.refs.horn = [1.6, -13.6];
  b.cyl(.04, .04, .8, M.iron, 10.4, .7, -4.4, 0, .5); b.sph(.07, M.red, 10.6, 1.05, -4.4); a.refs.lever = { x: 9.8, z: -4.6 };
  for (const [x, z, r] of [[-9.6, -2, 1.2], [9.4, -10, 1.1], [0, -6.4, .6], [-4.6, -15.8, .8], [9.6, -16.6, 1.2]]) boulder(a, b, x, z, r);
  for (const [x, z] of [[8.6, -7.8], [-3.6, -7.4], [2.6, -12.2], [-7.4, -10.4]]) post(a, b, x, z, 0xbfe8d8);
  a.refs.diver = [2.6, -16.4]; a.refs.listen = { x: 4.4, z: -11.2 };
  a.cam = { dist: 4.6, pitch: .22 };
  return done(a, sh, b, 80);
}

export const BUILD4 = { lhall: buildHall, stairs: buildStairs, bunk: buildBunk, guest: buildGuest, lamp: buildLamp, cottage: buildCottage, rocks: buildRocks, jetty: buildJetty, cove: buildCove };
export const CEIL4 = { lhall: 4, stairs: 6, bunk: 3, guest: 3, lamp: 3.4, cottage: 2.7, rocks: 16, jetty: 12, cove: 12 };
