// areas5.js — The Clockwork Works (Chapter Five): a sleepy town under an old toy factory.
// Town: the Market Square, Bobbin Lane (six houses and Quinn's at the end), and the inside of Quinn's house.
// Factory: Lorinda's Workshop (built into the factory wall), the Great Factory Floor, and five rooms off it, plus the roof.
// Outdoors uses the same trick as Chapter Four: low walls with a "sky" material above, one material that chapter5.js recolours for night.
// Rooms run from z = 0 back to z = -depth, x centred on 0.
import * as THREE from 'three';
import { M, Batch, rr, reseed, additive, glowMat, lightPool, canvasTex, TEX } from './gfx.js';
import { solid, solidRect, sign, pendant, cobweb, crate, doorLeaf } from './build.js';
import { room, done } from './areas2.js';
import { opens, hide, post, label } from './areas4.js';

const PI = Math.PI, H = PI / 2;
const std = o => new THREE.MeshStandardMaterial(o);
export const M5 = {};
function mats() {
  if (M5.sky) return M5;
  M5.sky = new THREE.MeshBasicMaterial({ color: 0x8a9cb0, fog: false });
  M5.brick = std({ roughness: .9, map: canvasTex(128, (g, s) => {
    g.fillStyle = '#5a3a30'; g.fillRect(0, 0, s, s);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const x = c * 32 + (r % 2) * 16, y = r * 16; g.fillStyle = `rgb(${130 + rr(-20, 20) | 0},${70 + rr(-12, 12) | 0},${54 + rr(-10, 10) | 0})`; g.fillRect(x + 1, y + 1, 30, 14); g.fillRect(x - 127, y + 1, 30, 14); }
  }) }); M5.brick.map.repeat.set(1, 1);
  M5.brickDark = M5.brick.clone(); M5.brickDark.color.set(0x6a6068);
  M5.cobble = std({ roughness: .85, map: canvasTex(256, (g, s) => {                              // worn setts: one grey stone, each a little lighter or darker, never a different colour
    g.fillStyle = '#34322f'; g.fillRect(0, 0, s, s);
    for (let r = 0; r < 12; r++) { const y = r * s / 12, h = s / 12; let x = (r % 2) * -11;
      while (x < s) { const w = rr(17, 27), k = rr(.78, 1.08); for (const ox of [0, s, -s]) {
        g.fillStyle = `rgb(${98 * k | 0},${95 * k | 0},${89 * k | 0})`; g.beginPath(); g.roundRect(x + ox + 1.2, y + 1.2, w - 2.4, h - 2.4, 5); g.fill();
        g.fillStyle = 'rgba(255,250,235,.07)'; g.beginPath(); g.roundRect(x + ox + 3, y + 2.5, w - 7, h * .35, 4); g.fill(); g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.roundRect(x + ox + 2, y + h * .7, w - 4, h * .2, 3); g.fill(); }
        x += w; } }
  }) });
  M5.concrete = M.plaster.clone(); M5.concrete.color.set(0x6e6c66); M5.concrete.roughness = .95;
  M5.tin = std({ color: 0xb8bcc4, roughness: .3, metalness: .85 });
  M5.rust = std({ color: 0x8a4a2a, roughness: .85, metalness: .3 });
  M5.copper = std({ color: 0xb8733a, roughness: .35, metalness: .85 });
  M5.green = std({ color: 0x3a6a4a, roughness: .5 }); M5.blue = std({ color: 0x2a5a9a, roughness: .5 });
  M5.belt = std({ roughness: .8, map: canvasTex([64, 64], (g, w, h) => { g.fillStyle = '#26262a'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3a40'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 6); }) });
  M5.belt.map.repeat.set(1, 6);
  M5.doll = std({ color: 0xd4bcac, roughness: .55 });
  M5.silver = std({ color: 0xc8ccd8, roughness: .35, metalness: .4 });
  M5.slate = std({ roughness: .8, map: canvasTex(64, (g, s) => { g.fillStyle = '#2a2e36'; g.fillRect(0, 0, s, s); g.strokeStyle = '#1a1c22'; g.lineWidth = 2; for (let y = 0; y < s; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke(); for (let x = (y / 16 % 2) * 8; x < s; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } } }) });
  M5.paper = std({ roughness: .95, map: canvasTex(64, (g, w) => { g.fillStyle = '#d8c8a8'; g.fillRect(0, 0, w, w); g.fillStyle = '#c8a888'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(8 + i * 16, 8 + j * 16, 3, 0, 7); g.fill(); } }) });
  M5.paper.color.set(0xb0a088); M5.paper.map.repeat.set(8, 3);
  M5.stripe = std({ roughness: .8, side: THREE.DoubleSide, map: canvasTex(64, (g, s) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e8e0cc' : '#b8445a'; g.fillRect(i * 8, 0, 8, s); } }) });
  M5.styles = {
    town: { low: M5.brick, high: M5.sky, wains: 2.6, cornice: false, trim: M.iron },
    works: { low: M5.brickDark, high: M5.brickDark, wains: 1.6, trim: M.iron },
    cosy: { low: M.planks, high: M5.paper, wains: .9 },
    house: { low: M.woodDark, high: M5.paper, wains: 1.0 },
    roof: { low: M5.brickDark, high: M5.sky, wains: 1.2, cornice: false, trim: M.iron },
  };
  return M5;
}
export const OUT5 = ['market', 'lane', 'roof'], FACTORY5 = ['floor', 'dolls', 'musicbox', 'puppets', 'parts', 'boiler', 'roof'];

// ---------- pieces ----------
// A tin messenger bird: a wind-up sparrow with a key in its back. Wings are separate so they can flap.
export function makeTinBird() {
  mats(); const g = new THREE.Group(), b = new Batch();
  b.sph(.09, M5.tin, 0, 0, 0, .85, .8, 1.5); b.sph(.06, M5.tin, 0, .07, .12); b.add(new THREE.ConeGeometry(.022, .08, 5), M.brass, 0, .065, .2, H);
  b.add(new THREE.ConeGeometry(.05, .16, 4), M5.tin, 0, .02, -.17, -H - .3, 0, 0, 1, 1, .3);
  for (const sg of [-1, 1]) b.sph(.013, M.dark, sg * .04, .09, .16);
  b.add(new THREE.TorusGeometry(.03, .008, 5, 10), M.brass, 0, .11, -.04, 0, H); b.cyl(.006, .006, .06, M.brass, 0, .08, -.04);
  b.build(g, { cast: false });
  g.userData.wings = [-1, 1].map(sg => { const w = new THREE.Group(), wb = new Batch(); wb.box(.16, .012, .1, M5.tin, sg * .08, 0, 0); wb.build(w, { cast: false }); w.position.set(sg * .05, .03, 0); g.add(w); w.userData.sg = sg; return w; });
  g.scale.setScalar(1.5); return g;
}
export function flapBird(g, t, k = 1) { for (const w of g.userData.wings) w.rotation.z = w.userData.sg * Math.sin(t * 28 + g.id) * .8 * k; }
// A cogwheel that can turn: built into its own group.
function cog(a, x, y, z, r, ry, mat = M.iron, speed = .2) {
  const g = new THREE.Group(), b = new Batch(), n = Math.round(r * 8);
  b.cyl(r, r, .2, mat, 0, 0, 0, H, 0, 24); b.cyl(r * .25, r * .25, .3, M.brass, 0, 0, 0, H, 0, 12);
  for (let i = 0; i < n; i++) { const t = i / n * PI * 2; b.add(new THREE.BoxGeometry(.26, .2, .3), mat, Math.cos(t) * (r + .1), Math.sin(t) * (r + .1), 0, 0, 0, t); }
  for (let i = 0; i < 5; i++) { const t = i / 5 * PI * 2; b.add(new THREE.BoxGeometry(r * 1.4, .14, .14), mat, Math.cos(t) * r * .5, Math.sin(t) * r * .5, 0, 0, 0, t); }
  b.build(g); g.position.set(x, y, z); g.rotation.y = ry; a.group.add(g);
  const c = { g, speed, on: true }; (a.cogs ||= []).push(c);
  a.updaters.push(dt => { if (c.on) g.rotateZ(dt * c.speed); });
  return c;
}
// every lamp bulb in this chapter burns amber, never white
function fin(a, sh, b, n) { const r = done(a, sh, b, n); for (const o of a.group.children) if (o.isMesh && o.material?.color?.getHex() === 0xffe2b0) o.material.color.set(0xd88a40); return r; }
function town(id, name, w, d, h, o) { mats(); return room(id, name, w, d, h, { st: M5.styles.town, floor: M5.cobble, ceilMat: M5.sky, ...o, area: { hemi: [0xd8d4c8, 0x5a5448, 2.0], fog: [0x8a9cb0, .012], music: 'toys', ...o.area } }); }
function works(id, name, w, d, h, o) { mats(); const r = room(id, name, w, d, h, { st: M5.styles.works, floor: M5.concrete, ...o, area: { hemi: [0xc8c4b8, 0x4a4438, 1.9], fog: [0x2a2622, .02], music: 'toys', ...o.area } }); r.a.spot = null; return r; }
function shelfToys(b, x, z, w, ry, rows = 3) {                       // a shelf unit with small toys on it
  const p = b.sub(x, 0, z, ry); p.box(w, 2.2, .45, M.woodDark, 0, 1.1, -.05);
  const cols = [0xc8443c, 0x3a7aa8, 0xd8b030, 0x5a9a5a, 0xa86ab0, 0xe8e0cc];
  for (let r = 0; r < rows; r++) for (let i = 0; i < Math.floor(w / .3); i++) {
    const tx = -w / 2 + .18 + i * .3, ty = .45 + r * .62, c = std({ color: cols[(i + r * 2) % 6], roughness: .7 });
    if ((i + r) % 3 === 0) { p.sph(.1, c, tx, ty + .1, .1); p.sph(.06, c, tx, ty + .25, .1); } else if ((i + r) % 3 === 1) p.box(.16, .18, .14, c, tx, ty + .09, .1); else { p.cyl(.06, .07, .22, c, tx, ty + .11, .1); p.sph(.05, M5.doll, tx, ty + .27, .1); }
  }
}
function lampLow(a, b, x, y, z, color = 0xffb878, intensity = 5, dist = 6) {  // a little lamp on a bench or shelf
  b.cyl(.05, .08, .3, M.brass, x, y + .15, z); const s = new THREE.Mesh(new THREE.ConeGeometry(.16, .18, 12, 1, true), std({ color: 0x6a8a5a, side: THREE.DoubleSide, roughness: .5, emissive: 0x332211 })); s.position.set(x, y + .38, z); a.group.add(s);
  const pool = lightPool(color, 1.2, .18); pool.position.set(x, y + .02, z); a.group.add(pool);
  a.lights.push({ x, y: y + .5, z, color, intensity, dist });
}
function facade(b, S, x0, z0, x1, z1, h, mat, roofMat = M5.rust, solidIt = true) {   // a plain building block with a pitched roof
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  b.box(Math.abs(w), h, Math.abs(d), mat, cx, h / 2, cz);
  b.add(new THREE.CylinderGeometry(.02, 1, 1, 4, 1), roofMat, cx, h + 1, cz, 0, PI / 4, 0, Math.abs(w) * .72, 2, Math.abs(d) * .72);
  if (solidIt) solid(S, x0, z0, x1, z1, true);
}
function houseWin(a, x, y, z, ry, w = .9, h = 1.1) {                   // a window that glows warm at night (chapter5 sets the colour)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M5.win ||= new THREE.MeshBasicMaterial({ color: 0x3a3a40 })); m.position.set(x, y, z); m.rotation.y = ry; a.group.add(m);
  const f = new THREE.Mesh(new THREE.BoxGeometry(w + .12, h + .12, .04), M.woodDark); f.position.copy(m.position); f.rotation.y = ry; f.translateZ(-.03); a.group.add(f);
}

// =====================================================================================================
// THE MARKET SQUARE
// =====================================================================================================
function buildMarket() {
  reseed(501);
  // the square is open to the sky: tall enough for the factory chimney, and deep enough for the factory itself, up the hill at the back
  const { a, sh, b, S } = town('market', 'The Market Square', 28, 46, 34, { doors: [['E', -15, 'lane', 'BOBBIN LANE']] });
  a.spawns.start = { x: 0, z: -3, yaw: 0 };
  // the Clockwork Works fills the back of the square, with its one tall chimney. Lorinda's green door is built into its wall.
  facade(b, S, -14, -46, 14, -31, 15, M5.brickDark, M.iron, true);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) if (!(j === 0 && (i === 2 || i === 3))) houseWin(a, -11.1 + i * 3.7, 5 + j * 4.5, -30.97, 0, 1.2, 2);
  b.cyl(1.2, 1.6, 30, M5.brick, 8, 15, -38, 0, 0, 16); b.cyl(1.5, 1.5, .8, M.iron, 8, 30, -38, 0, 0, 16); a.refs.chimney = { x: 8, y: 30, z: -38 };
  const ml = doorLeaf(1.15, 2.3, { mat: M5.green, win: 'rect', glow: 0xffc870 }); ml.position.set(-6.575, 0, -30.96); a.group.add(ml);
  label(a, 'LORINDA \u00b7 TOY MENDER', -6, 2.6, -30.95, 0, 1.4);
  a.doors.push({ to: 'mend', x: -6, z: -30.1, d: { set() {}, target: 0 } }); a.spawns.mend = { x: -6, z: -29.4, yaw: PI };
  // the other buildings round the square, their fronts just inside its edges
  facade(b, S, -14, -29, -12.4, -19, 7, std({ color: 0xc8b89a, roughness: .9 })); facade(b, S, -14, -14, -12.4, -2, 6, std({ color: 0xa8b8a0, roughness: .9 }));
  facade(b, S, 12.4, -29, 14, -19, 6.5, std({ color: 0xc8a8a0, roughness: .9 })); facade(b, S, 12.4, -11, 14, -1.2, 6, std({ color: 0xb8a8c0, roughness: .9 }));
  facade(b, S, -14, -1.2, -3, 0, 6, std({ color: 0xb8a898, roughness: .9 })); facade(b, S, 3, -1.2, 14, 0, 6, std({ color: 0xa8a0b8, roughness: .9 }));
  for (const [x, z, ry] of [[-12.38, -22, H], [-12.38, -26, H], [-12.38, -6, H], [-12.38, -10, H], [12.38, -22, -H], [12.38, -26, -H], [12.38, -5, -H], [-8, -1.22, PI], [-5, -1.22, PI], [6, -1.22, PI], [10, -1.22, PI]]) houseWin(a, x, 3.4, z, ry);
  // Madame Pennywhistle's stall: a striped canopy and a counter of free dolls and cars
  const st = b.sub(-9.6, 0, -9, H);
  st.box(3.2, 1.0, 1.0, M.wood, 0, .5, 0); for (const sx of [-1.5, 1.5]) for (const sz of [-.5, .9]) st.cyl(.04, .04, 2.6, M.woodDark, sx, 1.3, sz);
  st.box(3.6, .06, 1.8, M5.stripe, 0, 2.6, .2, 0, -.15);
  for (let i = 0; i < 6; i++) { const tx = -1.3 + i * .52; if (i % 2) { st.cyl(.05, .07, .42, std({ color: 0xc86a9a, roughness: .5 }), tx, 1.21, .1); st.sph(.07, M5.doll, tx, 1.5, .1); st.sph(.075, M5.silver, tx, 1.53, .08, 1, .9, 1); } else { st.box(.3, .1, .16, std({ color: [0x3a6aa8, 0xc8443c, 0xd8b030][i / 2], roughness: .3, metalness: .5 }), tx, 1.06, .1); } }
  solidRect(S, -9.6, -9, 1.0, 3.2, 0, false);
  const sg = sign('FREE TOYS! FREE!', 1.6, .4, { w: 512, h: 128, font: 'bold 56px Georgia', bg: '#e8dcb4', fg: '#8a2030' }); sg.position.set(-9.05, 1.6, -9); sg.rotation.y = H; a.group.add(sg);
  opens(a, b, 'stall', -9.4, -6.3, H, { w: .7, h: .5, d: .6, r: .6 });
  // the balloon cart, up on its wheels (so whatever stands behind it shows its feet)
  const ct = b.sub(-9.6, 0, -16, H);
  ct.box(1.8, .5, .9, std({ color: 0x3a6a9a, roughness: .6 }), 0, .85, 0); ct.box(1.9, .06, 1.0, M.wood, 0, 1.12, 0);
  for (const sx of [-.7, .7]) ct.cyl(.32, .32, .08, M.woodDark, sx, .32, .48, H, 0, 14), ct.cyl(.32, .32, .08, M.woodDark, sx, .32, -.48, H, 0, 14);
  ct.cyl(.03, .03, 1.6, M.brass, 0, 1.15, .8, 0, H); for (const sx of [-.8, .8]) ct.cyl(.03, .03, .5, M.brass, sx, .95, .65, -.6, 0);
  a.refs.perch = { x: -8.8, y: 1.18, z: -16 };
  solidRect(S, -9.6, -16, 1.0, 1.9, 0, false);
  const bl = a.refs.balloons = new THREE.Group(); bl.position.set(-9.6, 0, -16); a.group.add(bl);
  const bcol = [0xc8443c, 0x3a8ac8, 0xe8c040, 0x5ab06a, 0xc86ab0, 0xe8884a];
  for (let i = 0; i < 16; i++) { const t = i * 2.4, r = .3 + (i % 3) * .2, y = 2.8 + (i % 4) * .35, bx = Math.cos(t) * r, bz = Math.sin(t) * r;
    const m = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 9), std({ color: bcol[i % 6], roughness: .25, metalness: .05 })); m.scale.y = 1.2; m.position.set(bx, y, bz); bl.add(m);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, y - 1.1, 3), M.dark); s.position.set(bx / 2, (y + 1.1) / 2, bz / 2); s.lookAt(bx, y, bz); s.rotateX(H); bl.add(s); }
  a.updaters.push((dt, t) => { bl.rotation.y = Math.sin(t * .4) * .08; });
  // the baker's stall
  const bk = b.sub(9.8, 0, -22, -H); bk.box(2.6, 1.0, 1.0, M.wood, 0, .5, 0); for (let i = 0; i < 9; i++) bk.sph(.1, std({ color: 0xc8904a, roughness: .7 }), -1 + (i % 5) * .45, 1.08, (i > 4 ? .2 : -.15), 1.2, .7, 1);
  for (const sx of [-1.2, 1.2]) bk.cyl(.04, .04, 2.4, M.woodDark, sx, 1.2, .4); bk.box(3, .06, 1.4, std({ color: 0x5a8a6a, roughness: .8 }), 0, 2.4, .1);
  solidRect(S, 9.8, -22, 1.0, 2.6, 0, false);
  // the big town music box, on a stone plinth in the middle of the square
  b.box(3.2, .4, 2.4, M5.concrete, 0, .2, -15.6); b.box(2.4, 2.0, 1.5, std({ color: 0x2a3a6a, roughness: .5 }), 0, 1.4, -15.6);
  for (let i = 0; i < 12; i++) b.sph(.05, M.brass, -1.0 + (i % 6) * .4, 1.2 + (i > 5 ? .6 : 0), -14.84);
  b.add(new THREE.LatheGeometry([[.08, 0], [.12, .5], [.3, 1.0], [.7, 1.4], [.78, 1.45]].map(p => new THREE.Vector2(...p)), 16, 0, PI * 2), M.brass, 0, 2.4, -15.9, -.5);
  b.cyl(.05, .05, .6, M.brass, 1.5, 1.4, -15.6, 0, H); b.cyl(.04, .04, .4, M.brass, 1.8, 1.2, -15.6); b.box(.1, .1, .3, M.woodDark, 1.8, .95, -15.6);
  solidRect(S, 0, -15.6, 3.2, 2.4, 0, true); a.refs.mbox = { x: 0, z: -13.6 };
  const card = sign('PLAYS ANY CYLINDER', 1.3, .26, { w: 512, h: 100, font: 'bold 40px Georgia', bg: '#e8dcb4', fg: '#2a1a10' }); card.position.set(0, 2.2, -14.84); a.group.add(card);
  opens(a, b, 'bins', 12.6, -5, -H, { w: .6, h: .9, d: .6, mat: M.iron, lidMat: M.iron, r: .6 });
  for (const [x, z] of [[-5, -5], [5, -5], [-5, -24], [5, -26], [11, -12], [-11.6, -16.5]]) post(a, b, x, z);
  for (const [x, z] of [[4.5, -9.5], [-4.5, -20]]) { b.box(1.6, .1, .5, M.wood, x, .45, z); for (const sx of [-.6, .6]) b.box(.08, .45, .45, M.iron, x + sx, .22, z); solidRect(S, x, z, 1.6, .5); }
  a.cam = { dist: 4.6, pitch: .22 };
  return fin(a, sh, b, 0);
}

// =====================================================================================================
// BOBBIN LANE: houses 1, 3, 5 on the left, 2, 4, 6 on the right, and Quinn's blue door at the end
// =====================================================================================================
const HOUSES = { 1: [-1, -7], 2: [1, -7], 3: [-1, -16], 4: [1, -16], 5: [-1, -25], 6: [1, -25] };
function buildLane() {
  reseed(502);
  const { a, sh, b, S } = town('lane', 'Bobbin Lane', 16, 40, 14, { doors: [['S', 0, 'market', 'MARKET SQUARE']] });
  const cols = [0xd8c8a0, 0xa8c0b0, 0xd0a8a0, 0xb8b0d0, 0xe0d0b0, 0xa8b8c8];
  a.refs.houses = {};
  for (const [no, [side, z]] of Object.entries(HOUSES)) {
    const x0 = side * 8, x1 = side * 3; facade(b, S, Math.min(x0, x1), z - 3.4, Math.max(x0, x1), z + 3.4, 5.2, std({ color: cols[no - 1], roughness: .9 }));
    const dx = side * 2.97, leaf = doorLeaf(1.0, 2.1, { mat: std({ map: TEX.wood, roughness: .5, color: [0x8a3a3a, 0x3a6a4a, 0x6a4a8a][no % 3] }), win: 'rect', glow: 0xffc870 });
    const g = new THREE.Group(); g.position.set(dx, 0, z - side * .5); g.rotation.y = side < 0 ? H : -H; g.add(leaf); a.group.add(g);
    label(a, 'No. ' + no, dx + side * .02, 2.45, z, side < 0 ? H : -H, .5);
    for (const dz of [-2, 2]) houseWin(a, dx + side * .02, 2.9, z + dz, side < 0 ? H : -H);
    a.refs.houses[no] = { x: side * 2.0, z, door: g, base: g.rotation.y, side };
    b.box(.6, .15, 1.2, M5.concrete, side * 2.75, .07, z); b.box(.02, 2.1, 1.0, M.dark, side * 2.99, 1.05, z);                                       // doorstep
  }
  // Quinn's house, square across the end of the lane, with a blue door
  facade(b, S, -6, -40, 6, -34.5, 5.6, std({ color: 0xe8e0d0, roughness: .9 }));
  const ql = doorLeaf(1.1, 2.2, { mat: M5.blue, win: 'port', glow: 0xffc870 }); ql.position.set(-.55, 0, -34.45); a.group.add(ql);
  label(a, 'No. 7 \u00b7 QUINN', 0, 2.5, -34.44, 0, .9); for (const x of [-3.5, 3.5]) houseWin(a, x, 2.8, -34.44, 0);
  a.doors.push({ to: 'quinn', x: 0, z: -33.6, d: { set() {}, target: 0 } }); a.spawns.quinn = { x: 0, z: -32.4, yaw: PI };
  for (const [x, z] of [[-2.4, -3], [2.4, -11.5], [-2.4, -20.5], [2.4, -29.5]]) post(a, b, x, z);
  const sgn = sign('BOBBIN LANE', 1.6, .36, { w: 512, h: 116, font: 'bold 52px Georgia', bg: '#20362c', fg: '#e6dcb4', border: '#b99a4a' }); sgn.position.set(-1.2, 2.6, -3.2); a.group.add(sgn); b.cyl(.04, .04, 2.6, M.iron, -2.0, 1.3, -3.2); solidRect(S, -2.0, -3.2, .2, .2);
  a.cam = { dist: 4.4, pitch: .22 };
  return fin(a, sh, b, 0);
}

// =====================================================================================================
// QUINN'S HOUSE: maps, magnifying glasses, and a detective's board with red string
// =====================================================================================================
function buildQuinn() {
  mats(); reseed(503);
  const { a, sh, b, S } = room('quinn', 'Quinn\u2019s House', 7, 6, 3, { st: M5.styles.house, floor: M.planks, doors: [['S', 0, 'lane', 'BOBBIN LANE']], lamps: [[0, -3]], lampI: 16, area: { hemi: [0xffe0c0, 0x6a5040, 1.7], fog: [0x2a2018, .015], music: 'seacosy' } });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), std({ roughness: .9, map: canvasTex([256, 160], (g, w, h) => {
    g.fillStyle = '#8a6a4a'; g.fillRect(0, 0, w, h); const pts = [];
    for (let i = 0; i < 9; i++) { const x = 20 + (i % 3) * 85 + rr(-8, 8), y = 18 + (i / 3 | 0) * 48 + rr(-5, 5); pts.push([x + 22, y + 16]); g.fillStyle = '#e8e0cc'; g.fillRect(x, y, 44, 32); g.fillStyle = ['#5a6a8a', '#8a5a5a', '#5a8a6a'][i % 3]; g.fillRect(x + 4, y + 4, 36, 20); }
    g.strokeStyle = '#c82020'; g.lineWidth = 2; g.beginPath(); for (const [x, y] of [pts[0], pts[4], pts[2], pts[4], pts[6], pts[4], pts[8]]) g.lineTo(x, y); g.stroke();
    g.fillStyle = '#c82020'; g.font = 'bold 30px Georgia'; g.fillText('?', pts[4][0] - 6, pts[4][1] + 10);
  }, { repeat: false }) }));
  board.position.set(3.46, 1.6, -4.2); board.rotation.y = -H; a.group.add(board);
  b.box(.9, .45, 2.0, std({ color: 0x8a4a4a, roughness: .9 }), -2.8, .3, -3.2); b.box(.25, .55, 2.0, std({ color: 0x8a4a4a, roughness: .9 }), -3.25, .7, -3.2); solidRect(S, -2.8, -3.2, .9, 2.0);   // sofa
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.2, 20), std({ color: 0x6a8aa8, roughness: 1, map: TEX.wool })); rug.rotation.x = -H; rug.position.set(-.4, .012, -3.2); a.group.add(rug);
  b.box(1.0, .05, .6, M.wood, .9, .72, -2.0); for (const [dx, dz] of [[-.45, -.25], [.45, -.25], [-.45, .25], [.45, .25]]) b.box(.05, .72, .05, M.woodDark, .9 + dx, .36, -2.0 + dz); solidRect(S, .9, -2.0, 1.0, .6);
  b.cyl(.06, .06, .01, M.glass, .8, .76, -2.0); b.cyl(.008, .008, .14, M.woodDark, .92, .76, -2.0, H, .4);
  opens(a, b, 'spycupboard', -2.2, -5.7, 0, { w: 1.4, h: 2.2, d: .5, mat: M.woodDark });
  for (let i = 0; i < 4; i++) b.box(1.3, .04, .45, M.wood, -2.2, .5 + i * .5, -5.7);
  opens(a, b, 'toybox', 2.5, -1.2, -H, { w: .9, h: .5, d: .5, mat: std({ color: 0xd8b030, roughness: .6 }), r: .6 });
  a.refs.mum = [2.0, -4.2]; a.refs.pip = [-.4, -3.0];
  return fin(a, sh, b, 30);
}

// =====================================================================================================
// LORINDA'S WORKSHOP: tiny, warm, full of mended toys, with a window over the factory floor
// =====================================================================================================
function buildMend() {
  mats(); reseed(504);
  const { a, sh, b, S } = room('mend', 'Lorinda\u2019s Workshop', 7, 6, 3.2, { st: M5.styles.cosy, floor: M.planks, doors: [['S', 0, 'market', 'THE MARKET'], ['N', 2.2, 'floor', 'FACTORY FLOOR']],
    area: { hemi: [0xffe6c0, 0x7a5a3c, 1.5], fog: [0x2a2018, .015], music: 'seacosy' } });
  pendant(a, b, .6, -3.0, 3.2, { drop: .6, real: false, coneR: .6 });
  a.lights.push({ x: -2.9, y: .7, z: -4.6, color: 0xff9040, intensity: 3.6, dist: 6 });          // the stove's glow
  // the big window: the factory floor beyond, dim
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex([256, 150], (g, w, h) => {
    g.fillStyle = '#121418'; g.fillRect(0, 0, w, h); g.fillStyle = '#26282e'; for (let i = 0; i < 5; i++) g.fillRect(20 + i * 50, 40 + (i % 2) * 10, 30, 110);
    g.strokeStyle = '#3a3a40'; g.lineWidth = 6; for (const [x, y, r] of [[60, 50, 30], [190, 40, 40]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
    g.fillStyle = '#5a4020'; g.fillRect(0, 120, w, 6);
  }, { repeat: false }) }));
  a.refs.winMat = win.material; win.position.set(-.6, 1.75, -5.97); a.group.add(win);
  for (const [w, h, x, y] of [[2.6, .1, -.6, 2.5], [2.6, .1, -.6, 1.0], [.1, 1.5, -1.85, 1.75], [.1, 1.5, .65, 1.75], [.06, 1.4, -.6, 1.75]]) b.box(w, h, .08, M.woodDark, x, y, -5.95);
  // the stove and kettle
  b.box(.9, .9, .7, M.iron, -2.9, .45, -5.3); b.cyl(.08, .08, 2.3, M.iron, -2.9, 2.05, -5.5); b.sph(.15, M.brass, -2.8, 1.02, -5.2, 1, .8, 1); b.cyl(.02, .04, .16, M.brass, -2.65, 1.06, -5.2, 0, -1); solidRect(S, -2.9, -5.3, .9, .7);
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(.4, .25), glowMat(0xe8601c, .85)); fire.position.set(-2.9, .4, -4.94); a.group.add(fire);
  // Lorinda's armchair
  b.box(.8, .45, .8, std({ color: 0x8a5a7a, roughness: 1, map: TEX.wool }), -2.7, .3, -3.6); b.box(.8, .7, .16, std({ color: 0x8a5a7a, roughness: 1, map: TEX.wool }), -3.05, .85, -3.6, H); solidRect(S, -2.8, -3.6, .9, .9);
  // three camp beds by the stove wall
  for (const z of [-.75, -1.55, -2.35]) { b.box(1.6, .3, .62, M5.green, -2.5, .25, z); b.box(1.5, .1, .56, M5.quilt ||= std({ color: 0x9a6a5a, roughness: .95, map: TEX.wool }), -2.5, .43, z); b.box(.35, .08, .4, M.wool, -3.1, .5, z); solidRect(S, -2.5, z, 1.6, .62); }
  a.refs.beds = { x: -1.3, z: -1.55 };
  // the workbench, and shelves of mended toys
  b.box(2.0, .08, .8, M.wood, 1.2, .9, -3.2); for (const [dx, dz] of [[-.9, -.32], [.9, -.32], [-.9, .32], [.9, .32]]) b.box(.06, .9, .06, M.woodDark, 1.2 + dx, .45, -3.2 + dz); solidRect(S, 1.2, -3.2, 2.0, .8);
  lampLow(a, b, 1.8, .94, -3.4); b.sph(.12, std({ color: 0xa87a4a, roughness: 1, map: TEX.wool }), .7, 1.05, -3.1); b.sph(.07, std({ color: 0xa87a4a, roughness: 1 }), .7, 1.22, -3.1);
  shelfToys(b, 3.25, -2.2, 2.2, -H); shelfToys(b, 3.25, -4.6, 1.6, -H); solid(S, 3.0, -5.6, 3.5, -1.0, true);
  b.add(new THREE.ConeGeometry(.08, .9, 6), std({ color: 0xd8b04a, roughness: .8 }), 2.3, .45, -1.0); b.sph(.12, std({ color: 0xd8b04a, roughness: .8 }), 2.3, 1.0, -1.0);   // the giraffe
  opens(a, b, 'tea', -1.3, -5.65, 0, { w: .6, h: 1.0, d: .45, mat: M.wood, r: .6 });
  opens(a, b, 'toolbox', 1.0, -2.2, PI, { w: .7, h: .35, d: .4, mat: M.red, lidMat: M.red, r: .55 });
  opens(a, b, 'crate', .6, -5.5, 0, { w: .9, h: .5, d: .6, r: .6 });
  a.refs.lorinda = [-1.8, -4.3]; a.spawns.bed = { x: -1.1, z: -2.2, yaw: -H };
  return fin(a, sh, b, 30);
}

// =====================================================================================================
// THE GREAT FACTORY FLOOR: belts, presses, giant cogs; ticking marionettes at night
// =====================================================================================================
function buildFloor() {
  reseed(505);
  const { a, sh, b, S } = works('floor', 'The Great Factory Floor', 22, 34, 9, { doors: [['S', 0, 'mend', 'LORINDA\u2019S'], ['W', -9, 'dolls', 'DOLL ROOM'], ['W', -23, 'puppets', 'MARIONETTES'], ['E', -9, 'musicbox', 'MUSIC BOXES'], ['E', -23, 'parts', 'PARTS STORE'], ['N', 0, 'boiler', 'BOILER ROOM']],
    lamps: [[0, -6], [0, -17], [0, -28], [-7.5, -12], [7.5, -12], [-7.5, -26], [7.5, -26]], lampI: 22, drop: 3.2 });
  // the belts: two long lines, with a gap halfway so you can cross
  const toys = a.refs.toys = new THREE.Group(); a.group.add(toys); toys.visible = false;
  const belts = [];
  for (const bx of [-4, 4]) for (const [z0, z1] of [[-5, -14.5], [-17.5, -29]]) {
    const len = z0 - z1, cz = (z0 + z1) / 2; b.box(1.5, .8, len, M.iron, bx, .4, cz); for (const sx of [-.8, .8]) b.box(.1, .18, len, M.woodDark, bx + sx, .88, cz);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1.3, len), M5.belt); top.rotation.x = -H; top.position.set(bx, .81, cz); a.group.add(top);
    solid(S, bx - .8, z1, bx + .8, z0, false); belts.push({ bx, z0, z1 });
    for (let i = 0; i < 4; i++) { const k = (i + .5) / 4, m = i % 2 ? dollMesh() : carMesh(); m.position.set(bx, .86, z0 - k * len); m.userData = { bx, z0, z1, k }; toys.add(m); }
  }
  a.refs.belts = belts;
  // brass arms over the belts, that pop an ear into each toy
  const arms = a.refs.arms = [];
  for (const [bx, z] of [[-4, -10], [4, -10], [-4, -23], [4, -23]]) {
    b.cyl(.12, .16, 3.2, M.iron, bx + Math.sign(bx) * 1.3, 1.6, z); const g = new THREE.Group(); g.position.set(bx + Math.sign(bx) * 1.3, 3.0, z); a.group.add(g);
    const ab = new Batch(); ab.box(1.4, .12, .12, M.brass, -Math.sign(bx) * .7, 0, 0); ab.cyl(.04, .02, .4, M.brass, -Math.sign(bx) * 1.35, -.2, 0); ab.build(g); arms.push(g); solidRect(S, bx + Math.sign(bx) * 1.3, z, .4, .4, 0, true);
  }
  // machines along the walls (tall: things to hide behind), with presses that thump
  const presses = a.refs.presses = [];
  for (const [x, z] of [[-9.6, -4.2], [9.6, -4.2], [-9.6, -15.8], [9.6, -15.8], [-9.6, -28.8], [9.6, -28.8]]) {
    b.box(2.2, 3.0, 2.6, M.iron, x, 1.5, z); b.box(2.4, .2, 2.8, M5.rust, x, 3.1, z); b.cyl(.3, .3, .3, M.brass, x - Math.sign(x) * 1.1, 2.2, z - .6, 0, H); solidRect(S, x, z, 2.2, 2.6, 0, true);
    const p = new THREE.Mesh(new THREE.BoxGeometry(.9, .9, .9), M5.copper); p.position.set(x - Math.sign(x) * 1.6, 1.8, z); a.group.add(p); presses.push({ m: p, y0: 1.8, t: 0, x: x - Math.sign(x) * 1.6, z });
    b.cyl(.08, .08, 1.0, M.iron, x - Math.sign(x) * 1.6, 2.7, z);
  }
  for (const [x, z] of [[-7.6, -6.6], [7.6, -6.6], [-7.6, -18.2], [7.6, -18.2], [-7.6, -31.2], [7.6, -31.2], [-2.2, -16], [2.2, -16]]) hide(a, x, z);
  // giant cogwheels in the far wall and high on the side walls
  a.cogs = [];
  cog(a, -6.5, 4.6, -33.6, 2.8, 0, M.iron, .15); cog(a, -2.4, 6.4, -33.5, 1.4, 0, M.brass, -.3); cog(a, 6.5, 4.6, -33.6, 2.8, 0, M.iron, -.15);
  for (const z of [-12, -26]) { cog(a, -10.8, 6.2, z, 1.6, H, M5.rust, .2); cog(a, 10.8, 6.2, z, 1.6, -H, M5.rust, -.2); }
  for (const x of [-6, 0, 6]) { b.cyl(.15, .15, 34, M5.copper, x, 8.2, -17, H, 0, 8); }
  for (const [x, z, ry] of [[-11, -.02, 0], [11, -33.98, PI]]) cobweb(a, x, 8.8, z, ry, 1.8);
  a.cam = { dist: 4.6, pitch: .24 };
  // updaters: belts, toys and arms move only while the factory is running (chapter5 sets a.running)
  a.updaters.push((dt, t) => {
    if (!a.running) return;
    M5.belt.map.offset.y = (M5.belt.map.offset.y + dt * .35) % 1;
    for (const m of toys.children) { const u = m.userData, len = u.z0 - u.z1; u.k = (u.k + dt * .45 / len) % 1; m.position.z = u.z0 - u.k * len; }
    arms.forEach((g, i) => { g.rotation.y = Math.sin(t * 2.2 + i) * .35; });
    for (const p of presses) p.m.position.y = p.y0 - Math.max(0, Math.sin(t * 2.6 + p.x)) * .7;
  });
  return fin(a, sh, b, 140);
}
function dollMesh() {                                                       // a fashion doll lying on the belt
  const g = new THREE.Group(), b = new Batch(); b.cyl(.06, .07, .4, std({ color: 0xc86a9a, roughness: .5 }), 0, .06, 0, H); b.sph(.07, M5.doll, 0, .06, -.26); b.sph(.075, M5.silver, 0, .08, -.3, 1, .8, 1); b.build(g, { cast: false }); return g;
}
function carMesh() { const g = new THREE.Group(), b = new Batch(); b.box(.22, .1, .38, std({ color: 0x3a6aa8, roughness: .3, metalness: .5 }), 0, .07, 0); b.box(.18, .08, .18, M5.tin, 0, .15, .02); b.build(g, { cast: false }); return g; }

// =====================================================================================================
// THE HALF-FINISHED DOLL ROOM: rows of faceless dolls, and five tall ones whose heads follow you
// =====================================================================================================
function buildDolls() {
  reseed(506);
  const { a, sh, b, S } = works('dolls', 'The Half-Finished Doll Room', 10, 12, 4, { doors: [['E', -6, 'floor', 'FACTORY FLOOR']], lamps: [[0, -3.5], [0, -6.8]], lampI: 9, drop: .8,
    area: { hemi: [0xc8c0c0, 0x4a4040, 1.6], fog: [0x241e22, .025] } });
  // shelves of small unfinished dolls, all along the west wall and the back wall
  for (const [x, z, w, ry] of [[-4.75, -4, 5, H], [-1.5, -11.75, 5, 0]]) {
    const p = b.sub(x, 0, z, ry); p.box(w, 2.6, .5, M.woodDark, 0, 1.3, -.05);
    for (let r = 0; r < 3; r++) for (let i = 0; i < Math.floor(w / .32); i++) { const tx = -w / 2 + .2 + i * .32, ty = .5 + r * .75; p.cyl(.05, .07, .3, i % 4 ? M5.doll : std({ color: 0xc86a9a, roughness: .5 }), tx, ty + .15, .15); p.sph(.065, M5.doll, tx, ty + .38, .15); if (i % 3) p.sph(.07, M5.silver, tx, ty + .41, .13, 1, .8, 1); }
    solidRect(S, x, z, ry ? .6 : w, ry ? w : .6, 0, true);
  }
  // the tall dolls: life-size, silver-haired, without faces. Their heads turn to watch.
  const heads = a.refs.heads = [];
  for (let i = 0; i < 5; i++) {
    const x = -3.2 + i * 1.6, z = -9.6;
    b.cyl(.3, .35, .08, M.iron, x, .04, z); b.cyl(.025, .025, .4, M.iron, x, .25, z); b.cyl(.04, .05, .9, M5.doll, x - .09, .9, z); b.cyl(.04, .05, .9, M5.doll, x + .09, .9, z);
    b.cyl(.17, .14, .6, std({ color: [0xc86a9a, 0x8a6ac8, 0x6aa8c8, 0xe8c06a, 0xc84a4a][i], roughness: .6 }), x, 1.65, z); b.sph(.17, M5.doll, x, 1.42, z, 1, .6, 1);
    if (i !== 2) for (const sx of [-1, 1]) b.cyl(.03, .03, .62, M5.doll, x + sx * .21, 1.55, z, 0, sx * .12);
    b.cyl(.04, .04, .14, M5.doll, x, 2.0, z); solidRect(S, x, z, .7, .6, 0, true);
    const h = new THREE.Group(); h.position.set(x, 2.18, z); a.group.add(h);
    const hb = new Batch(); hb.sph(.13, M5.doll, 0, 0, 0, .95, 1.2, 1); hb.sph(.145, M5.silver, 0, .04, -.03, 1, 1.15, 1, 14); hb.cyl(.13, .02, .45, M5.silver, 0, -.2, -.1, -.2); hb.build(h, { cast: false });
    const face = new THREE.Mesh(new THREE.CircleGeometry(.1, 16), std({ color: 0xcfc2ba, roughness: .5 })); face.position.set(0, -.01, .125); face.scale.y = 1.25; h.add(face);
    heads.push(h);
  }
  a.updaters.push((dt, t, G) => { const m = G.malina.pos; for (const h of heads) { let d = Math.atan2(m.x - h.position.x, m.z - h.position.z) - h.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); h.rotation.y += d * Math.min(1, dt * .8); } });
  // the sewing table
  b.box(1.6, .06, .8, M.wood, 1.8, .8, -3.0); for (const [dx, dz] of [[-.7, -.32], [.7, -.32], [-.7, .32], [.7, .32]]) b.box(.05, .8, .05, M.woodDark, 1.8 + dx, .4, -3 + dz); solidRect(S, 1.8, -3, 1.6, .8);
  b.box(.3, .25, .2, M.iron, 1.4, .95, -3.1); b.cyl(.03, .03, .2, M.iron, 1.55, 1.0, -2.95);
  opens(a, b, 'wigs', -3.4, -1.0, PI, { w: 1.0, h: .6, d: .6, mat: M.leather, r: .6 });
  opens(a, b, 'heads', -4.1, -7.6, H, { w: .6, h: .5, d: .6, mat: std({ color: 0xc8a8b8, roughness: .7 }), lidMat: std({ color: 0x8a6a7a, roughness: .7 }), r: .6 });
  opens(a, b, 'sewing', 3.0, -1.0, PI, { w: .7, h: .4, d: .4, mat: std({ color: 0x8a4a6a, roughness: .7 }), r: .55 });
  a.refs.fabric = [2.6, -4.6]; a.refs.fluff = [-2.6, -6.4];
  return fin(a, sh, b, 50);
}

// =====================================================================================================
// THE MUSIC-BOX HALL: hundreds of music boxes, and one as big as a wardrobe that plays backwards
// =====================================================================================================
function buildMusic() {
  reseed(507);
  const { a, sh, b, S } = works('musicbox', 'The Music-Box Hall', 12, 14, 5, { doors: [['W', -6, 'floor', 'FACTORY FLOOR']], lamps: [[0, -4], [0, -10]], lampI: 15, drop: 1.4,
    area: { hemi: [0xd0c0b0, 0x4a4038, 1.7], fog: [0x2a2420, .022] } });
  const cols = [0x8a3a4a, 0x3a5a8a, 0x5a8a4a, 0x8a6a3a, 0x6a4a8a];
  const dancers = a.refs.dancers = [];
  for (const [tx, tz] of [[-1.6, -3.6], [2.4, -3.6], [-1.6, -7.4], [2.4, -7.4]]) {
    b.box(2.6, .08, 1.1, M.wood, tx, .8, tz); for (const [dx, dz] of [[-1.2, -.45], [1.2, -.45], [-1.2, .45], [1.2, .45]]) b.box(.06, .8, .06, M.woodDark, tx + dx, .4, tz + dz); solidRect(S, tx, tz, 2.6, 1.1);
    for (let i = 0; i < 4; i++) { const x = tx - .9 + i * .6, c = std({ color: cols[(i + (tz | 0)) % 5], roughness: .4 }); b.box(.34, .18, .26, c, x, .93, tz + .1); b.box(.34, .22, .03, c, x, 1.12, tz - .03, 0, -.3);
      const d = new THREE.Group(), db = new Batch(); db.cyl(.012, .04, .1, std({ color: 0xf0d8e0, roughness: .5 }), 0, .05, 0); db.sph(.02, M5.doll, 0, .12, 0); db.build(d, { cast: false }); d.position.set(x, 1.02, tz + .1); a.group.add(d); dancers.push(d); }
  }
  for (const z of [-3, -6, -9]) { b.box(.5, 2.4, 2.4, M.woodDark, 5.7, 1.2, z); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) b.box(.3, .2, .3, std({ color: cols[(i + r) % 5], roughness: .4 }), 5.35, .55 + r * .75, z - .9 + i * .6); solidRect(S, 5.7, z, .6, 2.4, 0, true); }
  // the great music box, at the far end
  b.box(3.0, .3, 1.8, M.woodDark, 0, .15, -12.6); b.box(2.6, 2.4, 1.5, std({ color: 0x4a2a3a, roughness: .5 }), 0, 1.5, -12.6); b.box(2.7, .12, 1.6, M.brass, 0, 2.76, -12.6);
  const drum = a.refs.drum = new THREE.Group(); drum.position.set(0, 1.5, -11.8); a.group.add(drum);
  { const db = new Batch(); db.cyl(.35, .35, 2.0, M.brass, 0, 0, 0, 0, H, 20); for (let i = 0; i < 40; i++) { const t = rr(0, PI * 2); db.cyl(.02, .02, .06, M.iron, rr(-.9, .9), Math.sin(t) * .38, Math.cos(t) * .38, t + H, 0, 4); } db.build(drum, { cast: false }); }
  for (let i = 0; i < 18; i++) b.box(.06, .5, .02, M.chrome, -.85 + i * .1, 1.1, -11.4);
  a.updaters.push(dt => { drum.rotation.x -= dt * .4; for (const d of dancers) d.rotation.y += dt * 2; });
  solidRect(S, 0, -12.6, 3.0, 1.8, 0, true); a.refs.big = { x: 0, z: -10.6 };
  opens(a, b, 'mbox1', -4.6, -2.2, H, { w: .5, h: .3, d: .4, mat: std({ color: 0x8a3a4a, roughness: .4 }), lidMat: M.brass, r: .55 });
  opens(a, b, 'mbox2', -4.6, -10.6, H, { w: .6, h: .35, d: .45, mat: std({ color: 0x3a5a8a, roughness: .4 }), lidMat: M.brass, r: .55 });
  a.refs.coil = [3.8, -10.8]; a.refs.velvet = [-3.6, -5.6];
  return fin(a, sh, b, 60);
}

// =====================================================================================================
// THE OLD MARIONETTE WORKSHOP: rows of hanging puppets whose strings sway when nobody is near
// =====================================================================================================
function buildPuppets() {
  reseed(508);
  const { a, sh, b, S } = works('puppets', 'The Old Marionette Workshop', 10, 12, 6, { doors: [['E', -6, 'floor', 'FACTORY FLOOR']], lamps: [[-2, -4], [2, -9]], lampI: 13, drop: 2.2,
    area: { hemi: [0xb8b8c8, 0x403848, 1.5], fog: [0x1e1c24, .028] } });
  const hung = a.refs.hung = [], cols = [0xa02a26, 0x2a4a7a, 0x3a6a3a, 0x6a3a6a];
  for (const z of [-2.6, -10.4]) b.cyl(.05, .05, 9, M.iron, 0, 5.8, z, 0, H);
  for (const x of [-3.8, 3.8]) b.cyl(.05, .05, 11, M.iron, x, 5.8, -6, H);
  const spots = [];
  for (let i = 0; i < 7; i++) { spots.push([-3.6 + i * 1.2, -2.6]); spots.push([-3.6 + i * 1.2, -10.4]); }
  for (let i = 0; i < 4; i++) { spots.push([-3.8, -4.4 - i * 1.3]); }
  spots.forEach(([x, z], i) => {
    const g = new THREE.Group(), pb = new Batch(), c = std({ color: cols[i % 4], roughness: .7 });
    pb.sph(.13, M.wood, 0, -1.55, 0); pb.cyl(.12, .14, .42, c, 0, -1.9, 0); for (const sx of [-1, 1]) { pb.cyl(.03, .03, .42, M.wood, sx * .18, -1.95, 0, 0, sx * .2); pb.cyl(.035, .035, .5, M.wood, sx * .07, -2.35, 0); }
    pb.cyl(.1, .12, .1, M.dark, 0, -1.4, 0); pb.cyl(.07, .08, .18, M.dark, 0, -1.3, 0);
    for (const [sx, sy] of [[0, -1.42], [-.2, -1.75], [.2, -1.75]]) pb.cyl(.004, .004, -sy, M.chrome, sx, sy / 2, 0);
    pb.build(g, { cast: false }); g.position.set(x, 5.8, z); g.userData.ph = rr(0, 6); a.group.add(g); hung.push(g);
  });
  a.updaters.push((dt, t, G) => { const m = G.malina.pos; for (const g of hung) { const far = Math.hypot(g.position.x - m.x, g.position.z - m.z) > 2.6, k = far ? 1 : 0; g.userData.k = (g.userData.k ?? 1) + (k - (g.userData.k ?? 1)) * Math.min(1, dt * 2); g.rotation.z = Math.sin(t * .9 + g.userData.ph) * .12 * g.userData.k; g.rotation.x = Math.cos(t * .7 + g.userData.ph) * .06 * g.userData.k; } });
  // the three pull-strings for the big marionette, by the west wall, with labels
  b.box(.12, 2.0, 1.4, M.woodDark, -4.84, 1.4, -7); for (const [i, t] of ['HEAD', 'R. HAND', 'L. HAND'].entries()) { b.cyl(.006, .006, 4, M.chrome, -4.7, 3.4, -7.5 + i * .5); b.sph(.05, M.red, -4.7, 1.4, -7.5 + i * .5); label(a, t, -4.76, 1.15 - (i % 2) * .22, -7.5 + i * .5, H, .36); }
  a.refs.pull = { x: -3.9, z: -7 }; a.refs.bigAt = { x: .6, z: -6.6 }; solidRect(S, .6, -6.6, 1.6, 1.2, 0, true);
  b.box(1.6, .06, .8, M.wood, 2.8, .85, -7.4); for (const [dx, dz] of [[-.7, -.32], [.7, -.32], [-.7, .32], [.7, .32]]) b.box(.05, .85, .05, M.woodDark, 2.8 + dx, .42, -7.4 + dz); solidRect(S, 2.8, -7.4, 1.6, .8);
  opens(a, b, 'paint', 4.2, -10.6, -H, { w: .8, h: 1.3, d: .45, mat: M.woodDark });
  opens(a, b, 'eyes', -4.1, -1.3, H, { w: .5, h: .35, d: .4, mat: M.leather, r: .55 });
  a.refs.felt = [3.2, -2.0]; a.refs.strings = [-2.4, -10.6];
  a.cam = { dist: 4.0, pitch: .3 };
  return fin(a, sh, b, 50);
}

// =====================================================================================================
// THE PARTS STORE: tall shelves of bins, and drawers labelled with everything a toy is made of
// =====================================================================================================
function buildParts() {
  reseed(509);
  const { a, sh, b, S } = works('parts', 'The Parts Store', 10, 12, 5, { doors: [['W', -6, 'floor', 'FACTORY FLOOR']], lamps: [[0, -3.5], [0, -8.5]], lampI: 16, drop: 1.4 });
  const cols = [0x8a6a3a, 0x5a6a7a, 0x7a4a3a, 0x4a6a4a];
  for (const x of [-1.2, 2.2]) { b.box(.7, 3.2, 5.4, M.woodDark, x, 1.6, -6.2); for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) for (const sx of [-1, 1]) b.box(.08, .4, .65, std({ color: cols[(r + i) % 4], roughness: .8 }), x + sx * .38, .35 + r * .62, -3.8 - i * .75); solidRect(S, x, -6.2, .7, 5.4, 0, true); }
  // the drawer wall at the back
  b.box(8, 2.2, .5, M.wood, 0, 1.1, -11.7); for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) { b.box(.58, .36, .04, M.woodDark, -3.6 + i * .65, .25 + r * .42, -11.43); b.sph(.025, M.brass, -3.6 + i * .65, .25 + r * .42, -11.4); }
  solid(S, -4, -12, 4, -11.45, true);
  opens(a, b, 'drawer1', -3.2, -10.9, 0, { w: .6, h: .45, d: .4, r: .6 }); opens(a, b, 'drawer2', -1.8, -10.9, 0, { w: .6, h: .45, d: .4, r: .6 });
  opens(a, b, 'cabinet', 3.9, -9.6, -H, { w: .9, h: 1.4, d: .5, mat: std({ color: 0x5a6a5a, roughness: .5, metalness: .3 }) });
  b.box(1.0, .06, .5, M.wood, 4.2, .9, -2.4); b.box(.25, .32, .02, M.card, 4.2, .94, -2.4, 0, -1.3);     // a desk with a clipboard
  solidRect(S, 4.2, -2.4, 1.0, .5);
  a.refs.buttons = [-3.6, -3.8]; a.refs.clip = [3.6, -3.4]; a.refs.magnet = [.5, -10.2];
  return fin(a, sh, b, 60);
}

// =====================================================================================================
// THE BOILER ROOM: hissing, banging, a fire behind an iron door, the flue the birds fly up, and the red ROOF door
// =====================================================================================================
function buildBoiler() {
  reseed(510);
  const { a, sh, b, S } = works('boiler', 'The Boiler Room', 12, 12, 6, { doors: [['S', 0, 'floor', 'FACTORY FLOOR'], ['N', 3, 'roof', 'ROOF \u00b7 KEEP LOCKED']], lamps: [[3, -3]], lampI: 12, drop: 1.6,
    area: { hemi: [0xd0b8a0, 0x4a3828, 1.7], fog: [0x2a2018, .022] } });
  b.cyl(1.6, 1.6, 4.6, M5.copper, -1.5, 1.7, -7, 0, H, 24); for (const x of [-3.8, .8]) b.cyl(1.65, 1.65, .12, M.brass, x, 1.7, -7, 0, H, 24);
  b.box(4.4, .4, 2.6, M.iron, -1.5, .2, -7); solidRect(S, -1.5, -7, 4.8, 3.4, 0, true);
  b.box(1.2, 1.0, .3, M.iron, -1.5, .9, -5.25); const fire = new THREE.Mesh(new THREE.PlaneGeometry(.7, .5), glowMat(0xe8581a, .85)); fire.position.set(-1.5, .85, -5.08); a.group.add(fire); a.refs.fire = fire;
  a.lights.push({ x: -1.5, y: 1.0, z: -4.4, color: 0xff8a40, intensity: 16, dist: 8 });
  // the flue: a great iron pipe from the boiler up through the roof
  b.cyl(.6, .6, 6, M.iron, -4.6, 3, -9.8, 0, 0, 16); b.cyl(.3, .3, 3, M.iron, -3.6, 3.4, -8.6, 0, -.8); solidRect(S, -4.6, -9.8, 1.3, 1.3, 0, true); a.refs.flue = { x: -4.6, z: -9.8 };
  b.box(.1, .7, 1.0, M.dark, -5.92, 3.4, -3); for (let i = 0; i < 5; i++) b.box(.12, .06, 1.0, M.iron, -5.9, 3.1 + i * .14, -3); a.refs.vent = { x: -5.6, y: 3.4, z: -3 };
  for (const [x, y, z, len, ax] of [[0, 5.2, -6, 12, 'x'], [3.8, 5.4, -6, 12, 'z'], [-5.6, 4.6, -6, 12, 'z']]) b.cyl(.12, .12, len, M5.copper, x, y, z, ax === 'z' ? H : 0, ax === 'x' ? H : 0, 8);
  const puffs = [[1.2, 4.8, -4], [3.8, 5.0, -8], [-5.4, 4.2, -5]].map(([x, y, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), additive({ map: TEX.glow, color: 0x9098a0, opacity: 0 })); m.position.set(x, y, z); a.group.add(m); a.billboards.push(m); return { m, t: rr(0, 4), y }; });
  a.updaters.push((dt, t, G) => { for (const p of puffs) { p.t -= dt; if (p.t < 0) { p.t = rr(3, 7); if (G.area === a) G.audio.hiss?.(); } const k = p.t < 1.2 ? 1.2 - p.t : 0; p.m.material.opacity = k ? .2 * (1 - k / 1.2) : 0; p.m.scale.setScalar(1 + k); p.m.position.y = p.y + k * .5; } });
  opens(a, b, 'coal', -4.9, -2.0, H, { w: 1.0, h: .7, d: .8, mat: M.iron, lidMat: M.iron, r: .6 });
  opens(a, b, 'locker', 5.4, -2.2, -H, { w: .7, h: 1.6, d: .45, mat: std({ color: 0x4a5a4a, roughness: .5, metalness: .3 }) });
  // the red roof door's own paint (the doorway leaf is the room's own)
  a.refs.cap = [4.2, -4.6]; a.refs.rubber = [1.6, -10.4];
  a.cam = { dist: 4.2, pitch: .26 };
  return fin(a, sh, b, 50);
}

// =====================================================================================================
// THE ROOFTOP CATWALKS: narrow iron walkways between the chimneys, all the way to the nest
// =====================================================================================================
export const WALKS = [[-.9, -10.9, .9, -.2], [-.9, -10.9, 7.9, -9.1], [6.1, -22.9, 7.9, -9.1], [-5.9, -22.9, 7.9, -21.1], [-5.9, -26, -4.1, -21.1], [-8, -31, -2, -25.4]];
function buildRoof() {
  mats(); reseed(511);
  const { a, sh, b, S } = room('roof', 'The Rooftop Catwalks', 26, 34, 20, { st: M5.styles.roof, floor: M5.slate, ceilMat: M5.sky, doors: [['S', 0, 'boiler', 'DOWN']],
    area: { hemi: [0x5068a8, 0x101420, 1.0], fog: [0x0a0e1a, .02], music: 'toynight' } });
  a.spot = null;
  for (const [x0, z0, x1, z1] of WALKS) { sh.slab(x0, z0, x1, z1, .06, M.planks, 1); }
  for (const [x0, z0, x1, z1] of WALKS.slice(0, 5)) for (const [ax, at, a0, a1] of [['x', z0, x0, x1], ['x', z1, x0, x1], ['z', x0, z0, z1], ['z', x1, z0, z1]]) {
    const len = a1 - a0; if (len < 2.5) continue; const mid = (a0 + a1) / 2;
    if (ax === 'x') b.cyl(.025, .025, len, M.iron, mid, .9, at, 0, H, 5); else b.cyl(.025, .025, len, M.iron, at, .9, mid, H, 0, 5);
  }
  a.constrain = p => {                                                     // stay on the catwalks: snap back to the nearest one
    let best = null, bd = 1e9;
    for (const [x0, z0, x1, z1] of WALKS) { const x = Math.min(x1 - .3, Math.max(x0 + .3, p.x)), z = Math.min(z1 - .3, Math.max(z0 + .3, p.z)), d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; best = [x, z]; } }
    if (bd > 0) { p.x = best[0]; p.z = best[1]; }
  };
  // chimney stacks to hide behind, and the great chimney
  for (const [x, z, w, h] of [[2.6, -7.6, 1.6, 3], [4.6, -12.6, 1.6, 2.6], [9.6, -16, 2, 3.4], [2.6, -19.4, 1.6, 2.8], [-3, -19.4, 1.6, 3], [-8, -22, 1.6, 2.4], [-3, -12, 2, 3]]) {
    b.box(w, h, w, M5.brick, x, h / 2, z); for (const dx of [-.35, .35]) b.cyl(.18, .2, .6, M5.rust, x + dx, h + .3, z); solidRect(S, x, z, w, w, 0, true);
  }
  b.cyl(2.2, 2.6, 16, M5.brick, 12, 8, -26, 0, 0, 16);
  for (const [x, z] of [[1.6, -9.6], [6.6, -14], [6.6, -20], [-2.4, -21.6]]) hide(a, x, z);
  // the nest: wire, springs, old clock hands, and the birds that guard it
  const nest = new THREE.Group(); nest.position.set(-5, 0, -28.6); a.group.add(nest);
  { const nb = new Batch(); for (let i = 0; i < 5; i++) nb.add(new THREE.TorusGeometry(1.6 - i * .12, .14, 6, 20), i % 2 ? M5.rust : M.iron, 0, .25 + i * .14, 0, H);
    for (let i = 0; i < 30; i++) { const t = rr(0, PI * 2), r = rr(1.1, 1.8); nb.cyl(.025, .025, rr(.6, 1.2), i % 3 ? M5.rust : M.brass, Math.cos(t) * r, .5, Math.sin(t) * r, rr(-1.2, 1.2), rr(-1.2, 1.2), 4); }
    nb.cyl(1.3, 1.1, .3, M.dark, 0, .2, 0, 0, 0, 16);
    for (let i = 0; i < 26; i++) nb.cyl(.05, .05, .2, M.brass, rr(-.9, .9), .44, rr(-.9, .9), H, rr(0, 3), 6);
    nb.build(nest, { cast: false }); }
  solidRect(S, -5, -28.6, 3.2, 3.2, 0, false);
  const birds = a.refs.nestBirds = [];
  for (let i = 0; i < 10; i++) { const t = i / 10 * PI * 2, g = makeTinBird(); g.position.set(-5 + Math.cos(t) * 1.55, 1.0, -28.6 + Math.sin(t) * 1.55); g.rotation.y = -t + H; a.group.add(g); birds.push(g); }
  a.refs.nest = { x: -5, z: -26.2 };
  opens(a, b, 'nestbox', 1.65, -7.6, -H, { w: .5, h: .5, d: .3, mat: M5.brick, lidMat: M.iron, r: .55 });
  // the moon, a lamp on the far chimney, and the town's lights far below
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 12), new THREE.MeshBasicMaterial({ color: 0x8890a8, fog: false })); moon.position.set(-14, 16, -40); a.group.add(moon);
  a.lights.push({ x: 0, y: 3, z: -8, color: 0x8aa0d8, intensity: 10, dist: 14 }, { x: -4, y: 3, z: -26, color: 0x8aa0d8, intensity: 10, dist: 14 });
  const red = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), glowMat(0xc83020, 1.2)); red.position.set(12, 16.3, -26); a.group.add(red);
  a.cam = { dist: 4.0, pitch: .3 };
  return fin(a, sh, b, 0);
}

export const BUILD5 = { market: buildMarket, lane: buildLane, quinn: buildQuinn, mend: buildMend, floor: buildFloor, dolls: buildDolls, musicbox: buildMusic, puppets: buildPuppets, parts: buildParts, boiler: buildBoiler, roof: buildRoof };
export const CEIL5 = { market: 34, lane: 14, quinn: 3, mend: 3.2, floor: 9, dolls: 4, musicbox: 5, puppets: 6, parts: 5, boiler: 6, roof: 20 };
export const HOUSE_NOS = Object.keys(HOUSES).map(Number);
