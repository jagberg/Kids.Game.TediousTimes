// areas3.js — the Serpentarium (Chapter Three): Great-Aunt Ottilie's glasshouse, her potting shed and the Dim Wing.
// Built with Chapter Two's room() helper, but the walls and roof are glass: an iron grid of panes, some cracked.
// The panes are one material whose colour chapter3.js changes for day and night. Rooms run from z = 0 back to z = -depth.
import * as THREE from 'three';
import { M, Batch, rr, reseed, additive, glowMat, lightPool, canvasTex, TEX } from './gfx.js';
import { solidRect, sign, pendant, crate, cobweb } from './build.js';
import { room, done, crowsAt } from './areas2.js';

const PI = Math.PI, H = PI / 2;
const std = o => new THREE.MeshStandardMaterial(o);
export const M3 = {};
function mats() {
  if (M3.pane) return M3;
  // glass panes in an iron frame, with a few cracks (the Serpentarium has seen better centuries)
  const panes = cracked => canvasTex(256, (g, s) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s);
    const gr = g.createLinearGradient(0, 0, s, s); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    g.fillStyle = '#2a3330'; for (const k of [0, s / 2]) { g.fillRect(k, 0, 7, s); g.fillRect(0, k, s, 7); }
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2;
    for (let i = 0; i < (cracked ? 4 : 1); i++) {
      const cx = rr(20, s - 20), cy = rr(20, s - 20);
      for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(cx, cy); let x = cx, y = cy; const a = rr(0, 7); for (let k = 0; k < 4; k++) { x += Math.cos(a + rr(-.5, .5)) * rr(8, 22); y += Math.sin(a + rr(-.5, .5)) * rr(8, 22); g.lineTo(x, y); } g.stroke(); }
    }
  });
  M3.pane = new THREE.MeshBasicMaterial({ map: panes(false), color: 0xb8d8cc, fog: false });
  M3.paneCracked = new THREE.MeshBasicMaterial({ map: panes(true), color: 0xb8d8cc, fog: false });
  M3.brick = M.tile.clone(); M3.brick.color.set(0xb07a5a);
  M3.terra = M.tile.clone(); M3.terra.color.set(0xc89a78);
  M3.gravel = M.floor.clone(); M3.gravel.color.set(0xd8ccb0);
  M3.soil = std({ color: 0x4a3424, roughness: 1 });
  M3.leaf = std({ color: 0x5aa04a, roughness: .65, side: THREE.DoubleSide });
  M3.leaf2 = std({ color: 0x3f8a52, roughness: .65, side: THREE.DoubleSide });
  M3.leafDead = std({ color: 0x8a7a3a, roughness: .8, side: THREE.DoubleSide });
  M3.trunk = std({ color: 0x8a6a4a, roughness: .9 });
  M3.water = std({ color: 0x3a7a7a, roughness: .05, metalness: .3, envMapIntensity: 2 });
  M3.pot = std({ color: 0xc0704a, roughness: .8 });
  M3.twine = std({ color: 0xc8b078, roughness: .9 });
  M3.frog = std({ color: 0x7ac04a, roughness: .4 });
  M3.frogBelly = std({ color: 0xe8e0a0, roughness: .5 });
  M3.styles = { glass: { low: M3.brick, high: M3.pane, wains: .9, cornice: false, trim: M.iron }, cracked: { low: M3.brick, high: M3.paneCracked, wains: .9, cornice: false, trim: M.iron }, shed: { low: M.woodDark, high: M.planks, wains: 1.0 } };
  return M3;
}

// ---------- plants, cages, creatures ----------
function plant(b, x, z, s = 1, mat = M3.leaf) {                           // a big-leafed thing, taller than a child
  b.cyl(.04 * s, .06 * s, 1.2 * s, M3.trunk, x, .6 * s, z);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * PI * 2 + rr(-.3, .3), up = rr(.6, 1.4) * s, out = rr(.35, .6) * s;
    b.add(new THREE.SphereGeometry(.5, 10, 6), i % 3 ? mat : M3.leaf2, x + Math.sin(a) * out, up, z + Math.cos(a) * out, rr(-.5, .5), a, rr(.4, .9), .5 * s, .05 * s, 1.0 * s);
  }
}
function palm(b, x, z, h = 6) {
  b.cyl(.12, .2, h, M3.trunk, x, h / 2, z); for (let i = 0; i < 6; i++) b.cyl(.21, .21, .06, M3.trunk, x, .6 + i * h / 7, z);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; b.add(new THREE.SphereGeometry(1, 10, 6), i % 2 ? M3.leaf : M3.leaf2, x + Math.sin(a) * 1.1, h - .2, z + Math.cos(a) * 1.1, .5, a, 0, .35, .04, 1.4); }
}
function bed(a, b, x0, x1, z0, z1, dense = 1) {                         // a raised bed full of plants (blocks sight: a good place to sneak behind)
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  b.box(w, .4, Math.abs(d), M.woodDark, cx, .2, cz); b.box(w - .1, .05, Math.abs(d) - .1, M3.soil, cx, .42, cz);
  solidRect(a.solids, cx, cz, w, Math.abs(d), 0, true);
  const n = Math.max(2, Math.round(Math.abs(d) / 1.6 * dense));
  for (let i = 0; i < n; i++) plant(b, cx + rr(-w / 4, w / 4), z0 + (i + .5) / n * d, rr(1.0, 1.5), i % 4 ? M3.leaf : M3.leafDead);
}
export function cage(b, x, z, { s = 1, open = false, stand = 1.0, ry = 0, hang = false } = {}) {    // round iron cage; open: the door hangs off its hinge
  const r = .38 * s, h = .8 * s, y = stand;
  if (stand > 0 && !hang) { b.cyl(.04, .06, stand, M.iron, x, stand / 2, z); b.cyl(.3, .3, .04, M.iron, x, .02, z); }
  b.cyl(r + .03, r + .03, .05, M.iron, x, y, z); b.cyl(r + .03, r + .03, .04, M.iron, x, y + h, z); b.sph(r, M.iron, x, y + h, z, 1, .5, 1, 10);
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + ry; if (open && i < 3) continue; b.cyl(.012, .012, h, M.iron, x + Math.sin(a) * r, y + h / 2, z + Math.cos(a) * r, 0, 0, 4); }
  if (open) b.box(.5 * s, h * .9, .02, M.iron, x + Math.sin(ry + .3) * (r + .25), y + h * .45, z + Math.cos(ry + .3) * (r + .25), ry + 1.2, 0, .2);
  b.cyl(.015, .015, .4, M.iron, x, y + h + .38 * s, z); b.add(new THREE.TorusGeometry(.06, .012, 6, 12), M.iron, x, y + h + .6 * s, z);
}
function label(a, text, x, y, z, ry, w = .55) { const s = sign(text, w, w * .3, { w: 384, h: 116, font: 'bold 36px Georgia', bg: '#e8dcb4', fg: '#2a1a10' }); s.position.set(x, y, z); s.rotation.y = ry; a.group.add(s); return s; }
export function frog(s = 1) {                                             // an echo-frog: cushion-sized, all throat and eyes
  const g = new THREE.Group(), b = new Batch();
  b.sph(.28, M3.frog, 0, .2, 0, 1.15, .75, 1); b.sph(.2, M3.frogBelly, 0, .14, .1, 1, .6, 1);
  for (const sg of [-1, 1]) { b.sph(.09, M3.frog, sg * .15, .38, .12); b.sph(.11, M3.frog, sg * .26, .06, .1, 1.2, .4, 1.6); }
  b.build(g); for (const sg of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), glowMat(0xfff2a0, 1.2)); e.position.set(sg * .15, .41, .17); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0x101010 })); p.position.set(sg * .15, .42, .215); g.add(p); }
  const throat = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 8), std({ color: 0xd8e890, roughness: .3 })); throat.position.set(0, .12, .2); g.add(throat); g.userData.throat = throat;
  g.scale.setScalar(s); return g;
}
// star-lizards: tiny lights clinging to the glass roof. They all blink at once.
function starLizards(a, x0, x1, z0, z1, y, n) {
  const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([rr(x0, x1), y - rr(0, .4), rr(z0, z1)], i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: TEX.glow, color: 0xfff0a0, size: .55, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pts = new THREE.Points(geo, mat); a.group.add(pts); a.refs.stars = pts;
  // little bodies, so they read as lizards up close
  const b = new Batch(); for (let i = 0; i < n; i += 3) { const [x, yy, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]; b.add(new THREE.SphereGeometry(.05, 6, 4), M.dark, x, yy + .02, z, 0, rr(0, 6), 0, 1, .4, 2.4); } b.build(a.group, { cast: false });
  a.starLevel = 1;                                                        // chapter3.js sets this: dim by day, bright at night, blazing in the finale
  a.updaters.push((dt, t) => { const blink = Math.sin(t * 2.1) > .93 ? .15 : 1; mat.opacity = Math.min(1, a.starLevel * blink); mat.size = .4 + .25 * a.starLevel; });
}
function leafHide(a, b, x, z) {                                           // a clump of huge leaves with the blue glow in front: crouch here and you are hidden
  plant(b, x - .55, z - .2, 1.6, M3.leaf2); plant(b, x + .55, z + .2, 1.5);
  solidRect(a.solids, x - .75, z - .2, .35, .35, 0, true); solidRect(a.solids, x + .75, z + .2, .35, .35, 0, true);
  const p = lightPool(0x58a8ff, 1.0, .55); p.position.set(x, .05, z); a.group.add(p);
  a.updaters.push((dt, t) => { p.material.opacity = .45 + .2 * Math.sin(t * 2.5); });
  a.hides.push({ x, z });
}
function vine(b, x, y, z, len) { for (let i = 0; i < len * 4; i++) b.add(new THREE.SphereGeometry(.12, 6, 4), i % 3 ? M3.leaf : M3.leafDead, x + Math.sin(i * 1.7) * .08, y - i * .25, z, 0, i, 0, 1, .15, .7); }
function footprints(a, pts) {                                             // the thief's prints: long and pointed. Only the Glow-jar shows them up.
  const tex = canvasTex([64, 128], (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 2); g.quadraticCurveTo(54, 60, 46, 100); g.quadraticCurveTo(32, 126, 18, 100); g.quadraticCurveTo(10, 60, 32, 2); g.fill(); }, { repeat: false });
  const mat = additive({ map: tex, color: 0xb0ffb0, opacity: 0 }), grp = new THREE.Group();
  pts.forEach(([x, z, ry], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.16, .4), mat); m.rotation.set(-H, 0, ry); m.position.set(x + (i % 2 ? .12 : -.12), .03, z); grp.add(m); });
  a.group.add(grp); a.refs.prints = mat; return grp;
}

// =====================================================================================================
// THE GREAT GLASSHOUSE (the hub): a central path, raised beds, a frog pond, cages along the walls
// =====================================================================================================
export function buildGlasshouse() {
  mats(); reseed(301);
  const { a, sh, b, S } = room('glasshouse', 'The Great Glasshouse', 14, 36, 7, { st: M3.styles.glass, floor: M3.terra, ceilMat: M3.pane,
    doors: [['S', 0, 'shed', 'POTTING SHED'], ['N', 0, 'dimwing', 'THE DIM WING'], ['W', -8, 'yard', 'DELIVERIES']],
    lamps: [[0, -4], [0, -11], [0, -18], [0, -25], [0, -32]], lampI: 26, drop: 3.2, area: { hemi: [0xdce8d8, 0x7a7a5a, 2.9], fog: [0x2a3a34, .012], music: 'glass' } });
  sh.slab(-1.6, -35.8, 1.6, -.2, .012, M3.gravel, 2);
  // raised beds: left and right of the path, with gaps to cross through at z -11..-14 and -22..-25
  for (const [z0, z1] of [[-2.6, -11], [-14, -22], [-25, -33.4]]) { bed(a, b, -4.3, -1.9, z0, z1); if (z0 !== -14) bed(a, b, 1.9, 4.3, z0, z1); }
  // the frog pond, where a right-hand bed would be
  const pond = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28), M3.water); pond.rotation.x = -H; pond.position.set(3.1, .06, -18); a.group.add(pond);
  for (let i = 0; i < 16; i++) { const t = i / 16 * PI * 2; b.sph(.22, M.plaster, 3.1 + Math.cos(t) * 1.6, .1, -18 + Math.sin(t) * 1.6, 1, .5, 1); }
  solidRect(S, 3.1, -18, 3.0, 3.0); a.refs.pond = { x: 3.1, z: -18 };
  a.refs.frogs = [[2.2, -17.0, .7], [3.9, -16.9, -.5], [3.3, -19.3, PI], [2.0, -18.9, 2.3]].map(([x, z, ry], i) => { const f = frog(i ? .85 : 1.15); f.position.set(x, .05, z); f.rotation.y = ry; a.group.add(f); return f; });
  for (let i = 0; i < 4; i++) { const lp = new THREE.Mesh(new THREE.CircleGeometry(.3, 12), M3.leaf2); lp.rotation.x = -H; lp.position.set(3.1 + rr(-.8, .8), .07, -18 + rr(-.8, .8)); a.group.add(lp); }
  // cages along both walls; the empty ones have their doors hanging open
  const names = [['MOON-MOTHS', 0], ['GLOW-SNAILS', 1], ['STAR-LIZARD NURSERY', 0], ['LANTERN BEETLES', 0], ['WHISPER-BATS', 0], ['TEACUP NEWTS', 0]];
  [-4.5, -9.5, -16, -21, -27.5, -32.5].forEach((z, i) => { for (const sg of [-1, 1]) { const k = i * 2 + (sg > 0); const [n, empty] = names[k % names.length]; cage(b, sg * 6.3, z, { open: !!(empty && sg < 0) }); if (sg < 0 || i % 2) label(a, n + (empty && sg < 0 ? ' (EMPTY)' : ''), sg * 6.95, 2.3, z, -sg * H, .7); } });
  a.refs.cages = { emptied: [] };
  // big palms and hanging vines; the roof is a sky of star-lizards
  for (const [x, z] of [[-5.6, -1.2], [5.6, -1.2], [-5.6, -34.8], [5.6, -34.8], [-5.8, -23.5], [5.8, -12.4]]) palm(b, x, z, rr(5.2, 6.4));
  for (const [x, z] of [[-1.7, -7], [1.7, -15], [-1.7, -29], [1.8, -27]]) vine(b, x, 6.9, z, 2.5);
  starLizards(a, -6.6, 6.6, -35.5, -.5, 6.9, 150);
  // blue hiding spots: big-leaf clumps in the side aisles and the gaps between beds
  leafHide(a, b, -5.4, -12.5); leafHide(a, b, 5.4, -23.5); leafHide(a, b, -5.4, -28.5); leafHide(a, b, 5.4, -6.5); leafHide(a, b, -5.4, -19);
  // the delivery corner: crates with air holes, and Mr. Pike's spot
  for (const [x, z, r] of [[-6.25, -6.0, .1], [-6.3, -10.3, -.1]]) crate(b, S, x, z, r, .75, "LIVE FOOD");
  a.refs.boots = new THREE.Group(); { const bb = new Batch(); for (const dx of [-.12, .12]) { bb.cyl(.085, .08, .38, M.rubber, dx, .19, 0); bb.sph(.08, M.rubber, dx, .03, .08, 1, .6, 1.6); } bb.build(a.refs.boots); a.refs.boots.position.set(-6.3, 0, -7.0); a.refs.boots.visible = false; a.group.add(a.refs.boots); }
  // crows sit on the roof glass above Mr. Pike's corner, looking down (chapter3.js shows them by day)
  b.box(.14, .14, 3.4, M.iron, -6.2, 5.45, -8); a.refs.roofCrows = crowsAt(a, -6.2, -8, H, 4, true); a.refs.roofCrows.position.y = 4.45;
  // the cage trap, once Malina has hung it from the roof (chapter3.js shows it)
  const trap = a.refs.trap = new THREE.Group(); { const tb = new Batch(); cage(tb, 0, 0, { s: 2.6, stand: 0 }); tb.build(trap); } trap.position.set(0, 3.2, -18); trap.visible = false; a.group.add(trap);
  const rope = a.refs.trapRope = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 1, 5), M3.twine); rope.visible = false; a.group.add(rope);
  // the movement alarm: twine across the Dim Wing doorway, flower pots hanging from it
  const al = a.refs.alarm = new THREE.Group(); { const ab = new Batch(); ab.cyl(.01, .01, 2.6, M3.twine, 0, .45, 0, 0, H); for (const x of [-1, -.35, .35, 1]) { ab.cyl(.11, .08, .16, M3.pot, x, .3, 0); ab.cyl(.004, .004, .1, M3.twine, x, .41, 0); } ab.build(al); } al.position.set(0, 0, -34.6); al.visible = false; a.group.add(al);
  for (const [x, z, ry] of [[-7, -.02, 0], [7, -.02, -H], [-7, -35.98, H], [7, -35.98, PI]]) cobweb(a, x, 6.8, z, ry, 1.8);
  // Professor Gorringe's specimen cabinet, in the gap between the left-hand beds. Its doors open (chapter3.js).
  { const cx = -3.1, cz = -24.72, wood = M.woodDark; b.box(1.0, 1.7, .4, wood, cx, .85, cz); for (const y of [.55, 1.0, 1.45]) b.box(.92, .03, .36, M.wood, cx, y, cz + .03);
    for (let i = 0; i < 6; i++) b.cyl(.06, .06, .16, M.glass, cx - .3 + (i % 3) * .3, (i < 3 ? 1.1 : 1.55), cz + .08);
    b.box(.2, .12, .16, M.red, cx + .2, .63, cz + .08); b.box(.26, .04, .2, M.paper, cx - .2, .59, cz + .08);
    solidRect(S, cx, cz, 1.0, .4, 0, true);
    const doors = [-1, 1].map(sg => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.5, .03), wood); m.position.set(-sg * .25, .9, 0); g.add(m); const k = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), M.brass); k.position.set(-sg * .44, .9, .03); g.add(k); g.position.set(cx + sg * .5, 0, cz + .22); a.group.add(g); return g; });
    label(a, 'PROF. GORRINGE. PRIVATE.', cx, 1.84, cz + .21, 0, .8); a.refs.cab = { x: cx, z: cz + 1.0, doors }; }
  a.spawns.start = { x: 0, z: -2.6, yaw: 0 };
  a.cam = { dist: 4.4, pitch: .26 };
  return done(a, sh, b, 260);
}

// =====================================================================================================
// GREAT-AUNT OTTILIE'S POTTING SHED: beds for the children, the inventing bench, and Laura's hiding place
// =====================================================================================================
export function buildShed() {
  mats(); reseed(302);
  const { a, sh, b, S } = room('shed', 'The Potting Shed', 8, 7, 3.4, { st: M3.styles.shed, floor: M.planks, doors: [['S', 0, 'glasshouse', 'GLASSHOUSE']],
    lamps: [[-1.8, -2.4], [1.8, -4.4]], lampI: 20, area: { hemi: [0xe8dcc0, 0x6a5a44, 2.4], fog: [0x2a241c, .02], music: 'glass' } });
  // three camp beds along the back wall
  for (const x of [-2.4, -1.2, 0]) { b.box(.8, .3, 1.7, M.woodDark, x, .25, -6.0); b.box(.74, .1, 1.6, M.sheet, x, .44, -6.0); b.box(.5, .1, .3, M.wool, x, .52, -6.6); solidRect(S, x, -6.0, .8, 1.7); }
  a.refs.beds = { x: -1.2, z: -4.7 };
  // the bench, shelves of jam jars, stacks of flower pots, a ball of twine
  b.box(2.4, .08, .8, M.wood, 2.6, .9, -5.9); for (const [dx, dz] of [[-1.1, -.3], [1.1, -.3], [-1.1, .3], [1.1, .3]]) b.box(.08, .9, .08, M.woodDark, 2.6 + dx, .45, -5.9 + dz); solidRect(S, 2.6, -5.9, 2.4, .8);
  b.box(.3, 1.6, 2.6, M.woodDark, 3.8, 1.6, -2.6); for (const y of [1.0, 1.6, 2.2]) b.box(.32, .04, 2.6, M.wood, 3.75, y, -2.6); solidRect(S, 3.8, -2.6, .35, 2.6, 0, true);
  const jar = new THREE.CylinderGeometry(.07, .07, .16, 10); for (let i = 0; i < 9; i++) b.add(jar, M.glass, 3.7, 1.1 + (i % 3) * .6, -3.6 + (i / 3 | 0) * .8);
  for (let i = 0; i < 5; i++) b.cyl(.14 - i * .004, .1, .2, M3.pot, 1.6, .1 + i * .07, -6.3);
  for (let i = 0; i < 4; i++) b.cyl(.14, .1, .2, M3.pot, 3.4 - i * .3, 1.04, -6.1);
  a.refs.jar = [3.2, -3.0]; a.refs.pots = [1.6, -5.4];
  // Laura's hiding place: a big pile of sacks and a barrel (she likes to pop out of it)
  b.cyl(.45, .4, 1.0, M.woodDark, -3.2, .5, -1.4); for (const [x, z] of [[-3.3, -2.4], [-2.8, -2.7], [-3.4, -3.1]]) b.sph(.4, M.sheet, x, .3, z, 1, .7, 1.2);
  solidRect(S, -3.2, -2.2, 1.0, 2.0);
  for (const [x, z] of [[-3.7, -5], [3.7, -.6]]) plant(b, x, z, 1, M3.leafDead);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), M3.pane); win.position.set(0, 1.8, -6.84); a.group.add(win);
  a.spawns.start = { x: 0, z: -2, yaw: 0 };
  return done(a, sh, b, 80);
}

// =====================================================================================================
// THE DIM WING: the nocturnal house. Cracked glass, vines, cages left open, the biggest cage of all
// =====================================================================================================
export function buildDimwing() {
  mats(); reseed(303);
  const { a, sh, b, S } = room('dimwing', 'The Dim Wing', 10, 16, 5, { st: M3.styles.cracked, floor: M3.terra, ceilMat: M3.paneCracked, doors: [['S', 0, 'glasshouse', 'GLASSHOUSE']],
    lamps: [[-2.5, -3.5], [2.5, -8], [-2.5, -12.5]], lampI: 24, drop: 1.6, area: { hemi: [0xc8d8e0, 0x5a5a6a, 2.5], fog: [0x26303a, .016], music: 'glassnight' } });
  sh.slab(-1.2, -15.8, 1.2, -.2, .012, M3.gravel, 2);
  // cages hanging from the roof at odd angles, doors open; some on stands, toppled
  for (const [x, z, y] of [[-3.2, -4, 2.6], [3.4, -5.5, 2.9], [-3.6, -9, 2.4], [3.0, -12.5, 2.7]]) { cage(b, x, z, { open: true, stand: y, hang: true, ry: rr(0, 6) }); const top = y + 1.4; b.cyl(.012, .012, 5 - top, M.iron, x, (5 + top) / 2, z); }
  for (const [x, z] of [[-4.2, -6.5], [4.2, -10], [-4.2, -14]]) cage(b, x, z, { open: true, ry: rr(0, 6) });
  // THE biggest cage, at the far end, empty
  const big = a.refs.bigCage = new THREE.Group(); { const bb = new Batch(); cage(bb, 0, 0, { s: 2.6, stand: 0 }); bb.build(big); } big.position.set(0, 0, -14.3); a.group.add(big);
  solidRect(S, 0, -14.3, 2.2, 2.2, 0, true); a.refs.big = { x: 0, z: -12.6 };
  label(a, 'NOCTURNAL HOUSE: ON NO ACCOUNT LET THEM OUT', 0, 3.1, -15.96, 0, 1.6);
  // overgrown: dead and living plants, vines through the cracks, shards of glass on the floor
  for (const [x, z] of [[-4, -2], [4, -2.5], [-4.2, -11.5], [4.1, -7.5], [3.8, -14.6], [-3.9, -15]]) plant(b, x, z, rr(1.1, 1.6), rr(0, 1) > .5 ? M3.leafDead : M3.leaf);
  for (const [x, z] of [[-1.5, -3], [1.6, -6.5], [-1.4, -10], [1.4, -13.2], [-4.6, -8], [4.6, -4]]) vine(b, x, 4.9, z, 3);
  for (let i = 0; i < 14; i++) b.add(new THREE.ConeGeometry(.06, .2, 3), M.glass, rr(-4, 4), .03, rr(-1, -15), H, rr(0, 6), 0, 1, 1, .1);
  for (const [x, z] of [[-2.2, -7.2], [2.8, -3.2]]) { b.cyl(.14, .1, .2, M3.pot, x, .1, z, H, .3); b.sph(.12, M3.soil, x + .15, .05, z, 1.4, .3, 1); }
  starLizards(a, -4.5, 4.5, -15.5, -.5, 4.9, 70);
  // the star-lizard roost, and the glowing scale one of them dropped
  a.refs.scale = [2.6, -9.6];
  footprints(a, [[-1.0, -6, .1], [-.9, -7, .05], [-.95, -8, 0], [-1.1, -9, -.1], [-1.4, -10, -.25], [-2.0, -10.9, -.5], [-2.7, -11.4, -.8]]);
  a.refs.printsAt = { x: -1.2, z: -8.5 };
  for (const [x, z, ry] of [[-5, -.02, 0], [5, -.02, -H], [-5, -15.98, H], [5, -15.98, PI]]) cobweb(a, x, 4.8, z, ry, 1.5);
  return done(a, sh, b, 160);
}

// =====================================================================================================
// THE DELIVERIES YARD: behind the "KEEP OUT" door. It is unlocked on day three (somebody was in a hurry).
// =====================================================================================================
export function buildYard() {
  mats(); reseed(304);
  const { a, sh, b, S } = room('yard', 'The Deliveries Yard', 8, 7, 3.6, { st: M3.styles.shed, floor: M3.brick, doors: [['E', -3.5, 'glasshouse', 'GLASSHOUSE']],
    lamps: [[0, -3.5]], lampI: 22, area: { hemi: [0xd8d0c0, 0x5a5044, 2.2], fog: [0x26221c, .02], music: 'glass' } });
  // Mr. Pike's delivery cart: a box on two wheels, with a lid
  b.box(1.5, .7, .9, M.wood, -1.6, .75, -5.6); b.box(1.56, .06, .96, M.woodDark, -1.6, 1.13, -5.6); for (const sg of [-1, 1]) b.cyl(.38, .38, .08, M.iron, -1.6 + sg * .5, .38, -5.1, H); b.box(.06, .06, 1.3, M.woodDark, -2.5, .9, -4.6, .3);
  solidRect(S, -1.6, -5.6, 1.6, 1.0);
  const c1 = crate(b, S, -3.2, -1.6, .1, .8, 'LIVE FOOD'), c2 = crate(b, S, 1.4, -6.1, -.1, .8, 'EMPTIES'); crate(b, S, 2.5, -6.1, .05, .8); b.box(.8, .7, .66, M.wood, 1.9, 1.08, -6.1, 0, .2);
  for (const [c, x, z, ry] of [[c1, -3.2, -1.25, .1], [c2, 1.4, -5.76, -.1]]) if (c) { c[0].position.set(x, .4, z); c[0].rotation.y = ry; a.group.add(c[0]); }
  for (const [x, z] of [[3.2, -1.2], [2.7, -1.7], [3.3, -2.3]]) b.sph(.4, M.sheet, x, .3, z, 1, .7, 1.2); solidRect(S, 3.1, -1.7, 1.2, 1.6);
  crowsAt(a, 1.9, -6.3, 0, 3, true).position.y = .38;                     // three crows on the crate stack, keeping an eye on things
  a.refs.opens = { cart: [-1.6, -4.6], crickets: [-3.0, -2.6], empties: [1.4, -5.0] };
  for (const [x, z, ry] of [[-4, -.02, 0], [4, -6.98, PI]]) cobweb(a, x, 3.4, z, ry, 1.4);
  return done(a, sh, b, 60);
}

export const BUILD3 = { glasshouse: buildGlasshouse, shed: buildShed, dimwing: buildDimwing, yard: buildYard };
export const CEIL3 = { glasshouse: 7, shed: 3.4, dimwing: 5, yard: 3.6 };
