// bonus1.js — bonus chapter one, "The Longest Night": six friends, six presents, one snowman who keeps getting nearer, and a night walk through a wreck full of crows.
// Places are in b1areas.js, people in b1people.js, every word in b1story.js, the music-box puzzle in b1ui.js, the tunes in b1music.js.
import * as THREE from 'three';
import { TB, FR, FNAME, HUTC, PARTK, LOOKS, VOICES1 } from './b1story.js';
import { polishCast, bakeEnv, film, preload, contact, rbox } from './look.js';
import { TEX, additive, canvasTex, glowMat, lightPool, rr } from './gfx.js';
import { JUNKMESH, POSES } from './characters.js';
import { watcher, setVanish, sparkle, scare as scareS, calm as calmS } from './sneak.js';
import { SCANS, OUT1, VB, TREE, COTPEOPLE, POSTS, NEST, M1, tk, tube, lump, cap, drift, mats as mats1, yarn, pillow, wool, shellInto, table, stool, plate, mitten, hutFace, walkable, giftMesh, makeSnowman, makeCrow1, present, lanternGeo, glows, thin } from './b1areas.js';
import { dressParty, dressBaron, makeGuest } from './b1people.js';
import { lullaby } from './b1ui.js';
import { LULLABY } from './b1music.js';
export { BUILD, CEIL } from './b1areas.js';

const PI = Math.PI, H = PI / 2, V3 = (x, y, z) => new THREE.Vector3(x, y, z), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
export const TABS = [], END = ['b1head', 'start'];
export const prepare = () => preload(...SCANS);
export const fresh = prev => ({ v: 1, area: 'b1head', spawn: 'start', flags: {}, words: [...(prev?.words || [])], clues: [...(prev?.clues || [])], junk: [], gadgets: ['b1cape'], heart: 2, t: 0, done: false, cur: null, gave: [], opened: [], snow: 0, snowAt: [3.7, -5.4], ck: null, catches: 0, tries: 0, end: null, photo: null });
const has = (G, g) => G.S.gadgets.includes(g), got = (G, j) => G.S.junk.includes(j), hutOf = id => id?.startsWith('b1h_') ? id.slice(4) : null, hutId = k => 'b1h_' + k, OPENS = Object.keys(TB.opens).length;

// ---------- where the parts lie, and how to get there ----------
const PLACE = {
  b1lid: ['b1cot', -.5, -2.16], b1wool: ['b1cot', -.78, -1.6], b1pillow: ['b1cot', 1.9, 4.05], b1spoon: ['b1cot', -1.02, -2.02], b1comb: ['b1h_lo', -.87, -.33], b1velvet: ['b1h_qu', .7, -.85],
  b1pebbles: ['b1cove', -7.85, -1.6], b1shell: ['b1cove', 6.4, -.1], b1twine: ['b1cove', 6.7, 1.1], b1elastic: ['b1cove', -6.4, -.2],
}, ICON = { b1lid: '🥫', b1wool: '🧶', b1pillow: '☁️', b1spoon: '🥄', b1comb: '🎵', b1velvet: '🟣', b1pebbles: '🟢', b1shell: '🐚', b1twine: '🪢', b1elastic: '🥽' };
const SILL = [-7.9, -5.05], TREEACT = [0, -7.5], PARCEL = [.95, -7.7];

// ---------- what to do next. The goal line, Louis's hints and the Courageous Clue all ask here. ----------
function stage(G, k) {
  const S = G.S, F = S.flags; if (S.gave.includes(k)) return null; if (!F['met_' + k]) return 'meet'; if (!F['see_' + LOOKS[k][0].id]) return 'look0'; if (!F['see_' + LOOKS[k][1].id]) return 'look1'; if (!F['idea_' + k]) return 'idea'; return got(G, PARTK[k]) ? 'give' : 'get';
}
function focus(G) {                                                                // whose present are we busy with?
  const S = G.S, left = FR.filter(k => !S.gave.includes(k)), here = hutOf(G.area?.id); if (!left.length) return null;
  if (here && left.includes(here) && stage(G, here) !== 'get') return here; return left.includes(S.cur) ? S.cur : left[0];
}
export function next(G) {
  const S = G.S, F = S.flags, at = G.area?.id; if (!F.atTree) return 'intro'; if (!F.party) return 'cot'; if (!F.gone) return 'tree';
  const k = focus(G); if (k) return stage(G, k) + ':' + k; if (!F.window) return 'window'; if (!F.sill) return 'sill'; if (!F.hole) return at === 'b1cove' ? 'hole' : 'cove';
  if (!F.nest) {
    if ([['b1slip', 'b1pillow', 'b1twine'], ['b1cat', 'b1spoon', 'b1elastic']].some(([g, a, b]) => !has(G, g) && got(G, a) && got(G, b))) return 'invent';
    const need = ['b1twine', 'b1elastic', 'b1pillow', 'b1spoon'].filter(p => !got(G, p)); if (need.length) return 'get_' + (need.find(p => PLACE[p][0] === at) || need[0]);
    return at !== 'b1wreck' ? 'enter' : !F.w1 ? 's1' : !F.w2 ? 's2' : !F.w3 ? 's3' : 'nest';
  }
  if (!F.man) return at === 'b1wreck' ? 'out' : 'man'; if (!F.lights) return 'lights'; if (!F.ours) return 'ours'; if (!F.last) return 'last_' + S.end; return 'parcel';
}
const look = k => k.match(/^look(\d):(\w+)$/), part = k => k.split(':');
export function hint(G) {
  const k = next(G), [a, w] = part(k), h = TB.hints[a.replace(/\d$/, '')] ?? TB.hints[a]; return w ? h(w) : TB.hints[k];
}
function goalText(G) {
  const k = next(G), l = look(k), [a, w] = part(k); if (!w) return TB.goals[k]; const n = G.S.gave.length, t = l ? TB.goals.look(l[2], +l[1]) : TB.goals[a](w); return n ? `${t} (${n} of 6 done)` : t;
}
const goal = G => G.ui.setGoal(goalText(G));
function spotOf(G, k) {
  const l = look(k), [a, w] = part(k), F = G.S.flags; if (l) { const s = SPOT[LOOKS[l[2]][+l[1]].id]; return [hutId(l[2]), s[0], s[1], '👀']; }
  if (a === 'meet' || a === 'idea' || a === 'give') return [hutId(w), ...PERSON[w], { meet: '🚪', idea: '💡', give: '🎁' }[a]]; if (a === 'get') return [...PLACE[PARTK[w]], ICON[PARTK[w]]]; if (a.startsWith('get_')) return [...PLACE[a.slice(4)], ICON[a.slice(4)]];
  return { intro: ['b1head', 0, -4.6, '🌳'], cot: ['b1cot', 0, 2.5, '🏠'], tree: ['b1head', ...TREEACT, '🎁'], window: ['b1cot', 0, 2.5, '☕'], sill: ['b1head', ...SILL, '🪶'], cove: ['b1cove', 0, -7.6, '🐾'], hole: ['b1cove', 0, -7.6, '🕳️'], enter: ['b1wreck', 0, 1.2, '🌙'], s1: ['b1wreck', F.hid1 ? -1.75 : 1.7, F.hid1 ? -7.4 : -1.6, '🔵'], s2: ['b1wreck', F.hid2 ? 1.75 : -1.75, F.hid2 ? -13 : -7.4, '🔵'], s3: ['b1wreck', 0, -17.9, '✨'], nest: ['b1wreck', 0, -18.4, '🪺'], out: ['b1cove', 0, 1, '🚪'], man: ['b1cove', 0, -.6, '⛄'], lights: ['b1head', ...TREEACT, '🏮'], ours: ['b1head', ...TREEACT, '🏮'], last_in: ['b1cot', 0, 2.5, '🎂'], last_out: ['b1head', ...TREEACT, '🎂'], parcel: ['b1head', ...PARCEL, '📦'] }[k];
}
const PERSON = { qu: [-.5, .35], ol: [-.1, .25], al: [0, .75], cl: [-.1, .75], lo: [.2, 1.4], hz: [0, .65] }, SPOT = { qu1: [.32, -.57], qu2: [1.05, .3], ol1: [-.72, .75], ol2: [1.05, .55], al1: [-.62, 1.62], al2: [-.78, -1], cl1: [-.95, -1], cl2: [.8, .4], lo1: [1, -.97], lo2: [.3, -1], hz1: [.95, .85], hz2: [-.05, .95] };
export function clue(G) {
  const k = next(G), text = goalText(G).replace(/ \(\d of 6 done\)$/, ''); if (k === 'invent') return { icon: '🔧', text }; const [ar, x, z, icon] = spotOf(G, k), here = G.area.id; if (ar === here) return { icon, text, x, z };
  const to = here === 'b1head' ? (ar === 'b1wreck' ? 'b1cove' : ar) : here === 'b1cove' && ar === 'b1wreck' ? ar : here === 'b1wreck' ? 'b1cove' : 'b1head', d = G.area.doors.find(q => q.to === to); return { icon, text, x: d?.x, z: d?.z };
}
export function onInvent(G) { goal(G); hud(G); }
export function onCollect(G) { goal(G); }
export function onLouis(G) { if (G.scared) { calm(G); return true; } }

// ---------- the buttons ----------
export function hud(G) {
  const b = G.ui.btn, w = G.wr; b.vanish.hidden = !w || !w.on; b.vanish.innerHTML = `<span class="big">✨</span>${G.vanish ? 'Reappear' : 'Vanish'}`; b.vanish.classList.toggle('glow', !!w?.on && next(G) === 's3' && !G.vanish && !G.scared);
  b.squeak.hidden = !w || !w.on || !has(G, 'b1cat'); b.squeak.innerHTML = '<span class="big">🥄</span>Fling a crumb'; b.squeak.classList.toggle('glow', !!w?.on && next(G) === 's2' && !!w.hid); b.heart.hidden = !G.scared; b.heart.classList.toggle('glow', !!G.scared);
}
const scare = G => scareS(G, TB.scaredMsg), calm = (G, how = 'hug') => calmS(G, how, TB.calmMsg);
function vanish(G) { if (G.lock || !G.wr?.on) return; if (G.vanish) { setVanish(G, false); return hud(G); } if (G.scared) return G.ui.toast(TB.tipCalm, 6000, true); if (G.S.heart < 5) return G.ui.toast(TB.vanishNoHeart, 7000, true); setVanish(G, true); G.audio.whoosh(); G.ui.toast(TB.vanishOn, 6000); hud(G); }

// ---------- the time of night ----------
const LIGHT = {
  dusk: { hemi: [0xa8b4e0, 0x7a6a78, 1.35], fog: [0x4a4868, .011], sun: [0xffa070, 1.5, [-16, 9, -10]], film: { exposure: 1.15, tint: [1.02, .99, 1.0] } },
  night: { hemi: [0x7f9ad8, 0x35405e, 1.15], fog: [0x121d36, .013], sun: [0xa8c4ff, 1.9, [11, 15, -14]], film: { exposure: 1.2, tint: [.98, 1, 1.05] } },
  dawn: { hemi: [0xc8cce8, 0x9a8a88, 1.6], fog: [0x9a90a0, .009], sun: [0xffc090, 2.4, [-18, 9, -12]], film: { exposure: .92, tint: [1.02, 1, 1] } },
};
const timeOf = G => { const F = G.S.flags; return F.last ? 'dawn' : F.gone ? 'night' : 'dusk'; };
export function light(G, a, time) {
  if (G.camera.far !== (a.far || 80)) { G.camera.far = a.far || 80; G.camera.updateProjectionMatrix(); }
  G.rig.spot.shadow.autoUpdate = OUT1.includes(a.id) || !!a.spot;                                          // indoors nothing shines from the moon, so its shadows need not be drawn
  if (!OUT1.includes(a.id)) { a.refs.sky?.userData.set('night', 0); film(G, a.id === 'b1wreck' ? { exposure: 1.25, tint: [.97, 1, 1.05] } : { exposure: .9, bloom: .2, threshold: 1.25, tint: [.98, 1, 1.03] }); return; }
  const L = LIGHT[time]; a.hemi = L.hemi; a.fog = L.fog; G.scene.fog.color.set(L.fog[0]); G.scene.fog.density = L.fog[1]; a.refs.sky?.userData.set(time, G.aurora || 0);
  const [c, i, d] = L.sun; a.spot = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, color: c, intensity: i, angle: .5, penumbra: .8, dist: 90, decay: 0 }; a.sun = d; const sc = G.rig.spot.shadow; sc.camera.near = 8; sc.camera.far = 60; sc.bias = -.0006; sc.normalBias = .04; sc.camera.updateProjectionMatrix(); G.rig.setArea(a); sun(G, a); film(G, L.film);
}
function sun(G, a) { const m = G.malina.pos, d = a.sun, s = a.spot; if (!d) return; const k = 1.35; s.x = m.x + d[0] * k; s.y = d[1] * k; s.z = m.z + d[2] * k; s.tx = m.x; s.ty = .5; s.tz = m.z; }

// ---------- people ----------
function place(G, k, x, z, ry = 0, pose = null) {
  const p = (G.cast1 ||= {})[k] ||= makeGuest(k); if (k === 'hz') {                // Hazel is a ghost: she floats, and is driven by hand
    p.root.visible = true; G.area.group.add(p.root); p.pos.set(x, 0, z); p.root.rotation.y = ry; p.look1 = undefined; p.update(.01, 0, null, null); G.ui.faces.hz ||= still(G, p.root, 1.16, 1.25); G.tick(dt => { p.update(dt, G.t, G.camera, p.look1 === undefined ? { x: G.malina.pos.x, z: G.malina.pos.z } : p.look1); }); return p;
  }
  G.faceOf(p, k); if (!G.npcs.includes(p)) G.addNpc(p); p.root.visible = true; p.go = null; p.setPose(null); p.basePose = pose; p.lookOverride = undefined; p.pos.set(x, 0, z); p.prev.copy(p.pos); p.root.rotation.set(0, ry, 0); return p;
}
const portrait = (G, obj, y, r = 1.5, h = 0) => { const o = obj.clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); return G.thumb(o, [r * .25, y + .05 + h, r], [0, y, 0], 30, 0x1c2a3a); };
const still = (G, o, y, r) => { const q = o.position.clone(), t = o.rotation.y; o.position.set(0, 0, 0); o.rotation.y = 0; const pic = G.thumb(o, [r * .25, y + .05, r], [0, y, 0], 30, 0x1c2a3a); o.position.copy(q); o.rotation.y = t; return pic; };      // somebody made of bones cannot be copied, only borrowed
const guest = (G, k) => G.cast1[k], cot = (G, ...ks) => ks.map(k => place(G, k, ...COTPEOPLE[k]));
const mark = (G, i, x, z, ry, pose = null) => { const p = G.party[i]; p.go = null; p.pos.set(x, 0, z); p.prev.copy(p.pos); p.root.rotation.y = ry; p.basePose = pose; };
function gang(G, x, z, ry, w = .62) { const c = Math.cos(ry), s = Math.sin(ry), at = (i, r, f) => mark(G, i, x + c * r + s * f, z - s * r + c * f, ry); at(0, .05, 0); at(1, -w, -.1); at(2, w * .95, .14); G.trail = Array.from({ length: 15 }, (_, i) => ({ x: x - s * (14 - i) * .1, z: z - c * (14 - i) * .1 })); }
async function scene(G, fn) {
  const { ui, cam } = G, [m, l, p] = G.party; ui.cine(true); l.stay = p.stay = true; G.shot = 1;
  try { await fn(cam); } finally { G.shot = 0; l.stay = p.stay = false; for (const k of [m, l, p]) { k.basePose = null; k.setPose(null); k.lookOverride = undefined; } m.setFace('calm'); p.setFace('happy'); l.setFace?.('calm'); cam.release(); cam.snap(m.pos); ui.cine(false); hud(G); }
}
const KID = { M: 0, L: 1, P: 2 }, eye = p => p.eyeY ? p.eyeY : p.J ? p.J.head.getWorldPosition(V3()).y + p.c.headY * p.c.s : 1.55, free = (G, x, z) => !G.blocked(x, z, .15, true) && !G.area.camBlocked?.(x, z);
// Film a conversation: whoever speaks gets the camera. shots: { who: [pos, look, fov] } or a function giving one; 'kids' and 'wide' are the other two set-ups.
async function talk(G, lines, { shots = {}, npcs = [], fov = 40 } = {}) {
  let last = null; const cam = G.cam, set = s => { const [p, l, f] = typeof s === 'function' ? s() : s; cam.cut(p, l, f); const d = V3(...l).sub(V3(...p)).multiplyScalar(.045); cam.move([p[0] + d.x, p[1] + d.y, p[2] + d.z], l, 9, f - 1); };
  for (const line of lines) {
    const w = line[0], key = w in KID ? (shots[w] ? w : 'kids') : w === 'N' ? 'wide' : w;
    if (key !== last && !(key === 'wide' && !shots.wide)) { last = key; if (shots[key]) set(shots[key]); else { const n = npcs.find(p => p.key === key); if (n) set(face(G, n, fov)); else if (key === 'kids') set(kids(G, npcs[0], fov + 10)); } }
    await G.say([line]);
  }
}
function face(G, n, fov = 40, r = 1.25, side = .45) {                               // a face, from where the children are
  const m = G.malina.pos, d = V3(m.x - n.pos.x, 0, m.z - n.pos.z).normalize(), e = eye(n), s = n.c.s || 1; for (const q of [side, -side, 0]) { const x = n.pos.x + d.x * r - d.z * q, z = n.pos.z + d.z * r + d.x * q; if (free(G, x, z) || !q) return [[x, e + .06, z], [n.pos.x, e - .13 * s, n.pos.z], fov]; }
}
function kids(G, n, fov = 50) {                                                     // the three of them, from beside whoever they are talking to
  const a = G.malina.pos, b = G.presley.pos, l = G.louis.pos, cx = (a.x + b.x + l.x) / 3, cz = (a.z + b.z + l.z) / 3, f = n ? V3(n.pos.x - a.x, 0, n.pos.z - a.z).normalize() : V3(Math.sin(G.malina.root.rotation.y), 0, Math.cos(G.malina.root.rotation.y));
  for (const [r, s] of [[1.95, .7], [1.95, -.7], [1.65, .5], [1.65, -.5], [1.5, 0], [1.25, 0]]) { const x = cx + f.x * r - f.z * s, z = cz + f.z * r + f.x * s; if (free(G, x, z)) return [[x, 1.34, z], [cx, .9, cz], fov + (r < 1.6 ? 12 : 0)]; } return [[cx + f.x * 1.1, 1.4, cz + f.z * 1.1], [cx, .9, cz], 66];
}
const act = (G, x, z, label, run, o = {}) => G.act({ x, z, r: o.r ?? .9, label, when: o.when, run, last: o.last });
const soon = (G, fn, s = 0) => { let t = 0; G.trigs.push({ when: () => (t += 1 / 60) > (G.fast ? 0 : s), run: () => G.run(fn) }); };        // as soon as everybody is free to look (a door may still be fading in)
const rot = (F, k, list) => list[(F[k] = (F[k] ?? -1) + 1) % list.length];

// ---------- little things that make it winter ----------
function puff(G, x, y, z, { n = 12, size = .5, up = .5, c = 0xffffff, sec = 1.1, spread = 1 } = {}) {          // a puff of snow or a pop
  const m = additive({ map: TEX.glow, color: c, opacity: .5 }), bits = Array.from({ length: n }, () => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); s.userData = { a: rr(0, 6.3), r: rr(.2, .9) * spread, h: rr(-.2, 1) * up, s: rr(.5, 1) * size }; G.scene.add(s); return s; });
  G.tween(sec, (k, t) => { for (const b of bits) { const u = b.userData, e = 1 - (1 - t) ** 3; b.position.set(x + Math.cos(u.a) * u.r * e, y + u.h * e, z + Math.sin(u.a) * u.r * e); b.scale.setScalar(u.s * (.4 + e)); b.quaternion.copy(G.camera.quaternion); } m.opacity = .5 * (1 - t); if (t >= 1) for (const b of bits) b.removeFromParent(); }); setTimeout(() => bits.forEach(b => b.removeFromParent()), 4000);
}
let printMat, birdMat; const PR = 260, zero = new THREE.Matrix4().makeScale(0, 0, 0);
const flat = (map, op) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -3 });
const inkTex = (w, h, draw) => canvasTex([w, h], (g, W, Hh) => { g.clearRect(0, 0, W, Hh); draw(g, W, Hh); }, { repeat: false });
function footprints(G, a) {                                                         // pressed into the snow behind all three of them
  printMat ||= flat(inkTex(64, 128, g => { g.filter = 'blur(2px)'; g.fillStyle = 'rgba(36,52,92,.85)'; g.beginPath(); g.ellipse(32, 42, 19, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 98, 15, 19, 0, 0, 7); g.fill(); g.filter = 'none'; g.strokeStyle = 'rgba(220,232,255,.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(33, 42, 22, 34, 0, -.4, 2.4); g.stroke(); }), .55);
  const M = a.prints ||= (() => { const g = new THREE.PlaneGeometry(.17, .3); g.rotateX(-H); g.rotateY(PI); const m = new THREE.InstancedMesh(g, printMat, PR); m.frustumCulled = false; m.count = 0; m.userData = { i: 0, noCam: true }; m.renderOrder = 1; a.group.add(m); return m; })();
  const st = G.party.map(p => ({ x: p.pos.x, z: p.pos.z, s: 1 })), q = new THREE.Object3D();
  G.tick(() => G.party.forEach((p, i) => { const s = st[i], dx = p.pos.x - s.x, dz = p.pos.z - s.z, d = Math.hypot(dx, dz), gap = i === 2 ? .3 : .42; if (d > 2) { s.x = p.pos.x; s.z = p.pos.z; return; } if (d < gap || !p.root.visible) return; const y = a.height(p.pos.x, p.pos.z); s.x = p.pos.x; s.z = p.pos.z; s.s = -s.s; if (y === null) return; const r = Math.atan2(dx, dz), o = s.s * (i === 2 ? .055 : .085); q.position.set(p.pos.x + Math.cos(r) * o, Math.max(y, -.02) + .022, p.pos.z - Math.sin(r) * o); q.rotation.set(0, r + s.s * .12, 0); q.scale.setScalar(i === 2 ? .62 : i ? .95 : 1); q.updateMatrix(); const u = M.userData; M.setMatrixAt(u.i % PR, q.matrix); u.i++; M.count = Math.min(PR, u.i); M.instanceMatrix.needsUpdate = true; }));
}
function birdPrints(G, a, pts, n = 150) {                                           // hundreds of little three-toed ones, hopping along a line
  if (a.birds) { a.birds.visible = true; return; } birdMat ||= flat(inkTex(64, 64, g => { g.strokeStyle = 'rgba(30,44,84,.95)'; g.lineCap = 'round'; g.lineWidth = 5; for (const [x, y] of [[32, 4], [12, 14], [52, 14], [32, 60]]) { g.beginPath(); g.moveTo(32, 38); g.lineTo(x, y); g.stroke(); } }), .7);
  const g = new THREE.PlaneGeometry(.13, .13); g.rotateX(-H); g.rotateY(PI); const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V3(x, 0, z))), m = a.birds = new THREE.InstancedMesh(g, birdMat, n), q = new THREE.Object3D(); for (let i = 0; i < n; i++) { const t = i / n, p = c.getPoint(t), d = c.getTangent(t), o = rr(-.55, .55); p.x += d.z * o; p.z -= d.x * o; q.position.set(p.x, Math.max(-.02, a.height(p.x, p.z) ?? .0) + .02, p.z); q.rotation.set(0, Math.atan2(d.x, d.z) + rr(-.5, .5), 0); q.scale.setScalar(rr(.8, 1.25)); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.renderOrder = 1; m.userData.noCam = true; a.group.add(m);
}
function breath(G) {                                                                // you can see that it is cold
  const W = G.party.map((p, i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), additive({ map: TEX.glow, color: 0xb8c8e8, opacity: 0 })); s.userData = { t: i * 1.1 }; G.area.group.add(s); return s; });
  G.tick(dt => { if (!G.area.group.visible) return true; W.forEach((s, i) => { const p = G.party[i], u = s.userData; u.t += dt; const t = u.t % 3.4 / 1.5; s.visible = t < 1 && !G.vanish; if (!s.visible) { u.p = null; return; } if (!u.p) { const r = p.root.rotation.y, e = eye(p) - .08; u.p = V3(p.pos.x + Math.sin(r) * .2, e, p.pos.z + Math.cos(r) * .2); u.d = [Math.sin(r) * .25, Math.cos(r) * .25]; } s.position.set(u.p.x + u.d[0] * t, u.p.y + t * .1, u.p.z + u.d[1] * t); s.scale.setScalar(.1 + t * .24); s.material.opacity = .17 * Math.sin(Math.min(1, t * 1.15) * PI); s.quaternion.copy(G.camera.quaternion); }); });
  G.area.breaths?.forEach(s => s.removeFromParent()); G.area.breaths = W;
}

// ---------- entering anywhere ----------
export function enter(G, id) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, m = G.malina, out = OUT1.includes(id), hut = hutOf(id); polishCast(G); dressParty(G);
  document.getElementById('wordBanner').style.top = '17%';                                      // above the faces, not across them
  G.speed = id === 'b1wreck' ? 2.9 : out ? 3.7 : 2.7; G.poi = null; G.scared = false; G.wr = null; setVanish(G, false); ui.timer(null); G.presley.setFace('happy'); m.setFace('calm'); ui.voices = VOICES1; G.cam.roll = G.cam.bob = 0; G.villain.root.scale.setScalar(G.villain.c.s || 1); G.villain.basePose = null;
  ui.on('vanish', () => vanish(G)); ui.on('heart', () => calm(G)); ui.on('squeak', () => fling(G)); G.thinkers = [{ obj: G.louis, y: 1.75, text: TB.thoughts.L }, { obj: m, y: 1.9, text: TB.thoughts.M }];
  light(G, a, timeOf(G)); G.lantern.color.set(out || id === 'b1wreck' ? 0xc8d4ff : 0xffdcb0); G.lantern.intensity = 1.2;
  G.tick(() => { sun(G, a); a.refs.flakes?.userData.u.c.value.copy(G.camera.position); a.refs.sky?.position.copy(G.camera.position); });
  bakeEnv(G, a, id === 'b1head' ? [0, 2.2, -5] : id === 'b1wreck' ? [0, 1.8, -8] : [0, 1.5, .5], { k: a.sky ? .7 : .6, again: true });
  if (out) { footprints(G, a); breath(G); }
  for (const o of a.opens || []) { o.set(0); G.act({ x: o.x, z: o.z, r: .85, label: OPENL[o.id], when: () => !(o.id === 'cot_dresser' && F.hole && !got(G, 'b1spoon')), run: () => openIt(G, o) }); }
  for (const d of a.doors) { d.d.set(0); d.d.target = 0; G.act({ x: d.x, z: d.z, r: d.to === 'b1wreck' ? 2 : out ? 1.4 : 1.0, label: () => doorLabel(G, d.to), run: () => door(G, d) }); }
  G.audio.bed('wind', out ? .26 : id === 'b1wreck' ? .16 : 0); G.audio.setMood(moodOf(G));
  if (hut) enterHut(G, hut); else ({ b1head: headland, b1cot: cottage, b1cove: cove, b1wreck: wreck })[id](G); goal(G); hud(G);
}
const moodOf = G => { const id = G.area.id, F = G.S.flags; if (id === 'b1wreck') return F.nest ? 'b1hut' : 'b1wreck'; if (hutOf(id)) return 'b1hut'; if (F.lights) return 'b1end'; if (id === 'b1cot') return F.party && !F.window ? 'b1hut' : 'b1cot'; if (id === 'b1cove') return F.nest ? 'b1hush' : 'b1snow'; return F.gone && G.S.snow > 2 && !F.sill ? 'b1hush' : 'b1snow'; };
const PLACES = { b1head: 'Go outside', b1cot: 'Go into Nan Tilly’s cottage', b1cove: 'Go down to the frozen cove', b1wreck: 'Creep into the wreck' };
function doorLabel(G, to) { const k = hutOf(to), F = G.S.flags, S = G.S; if (k) return shutHut(G) ? `Knock at the ${HUTC[k]} hut` : F['met_' + k] ? `Go into ${FNAME[k]}’s hut` : `Knock at the ${HUTC[k]} hut`; if (to === 'b1wreck' && !(has(G, 'b1slip') && has(G, 'b1cat')) && !F.nest) return F.sill ? 'Look into the hole' : 'Look at the wreck'; if (G.area.id === 'b1wreck') return 'Go out to the cove'; if (G.area.id === 'b1cove' && to === 'b1head') return 'Go up to the headland'; void S; return PLACES[to]; }
const shutHut = G => !G.S.flags.gone || !!G.S.flags.man;
async function door(G, d) {
  const S = G.S, F = S.flags, to = d.to, k = hutOf(to); if (k && shutHut(G)) { G.audio.thud(.3); await G.wait(300); G.audio.thud(.3); return G.say(F.man ? TB.atTreeAll : TB.notHome); }
  if (to === 'b1cove' && !F.gone) return G.say(TB.coveLater); if (to === 'b1cove' && F.man) return G.say(TB.coveDone); if (to === 'b1head' && G.area.id === 'b1cove' && F.nest && !F.man) return G.say(TB.manFirst);
  if (to === 'b1wreck') { if (F.nest) return G.say(TB.wreckDone); if (!F.sill) return G.say(TB.sign); if (!F.hole) return holeScene(G); if (!has(G, 'b1slip') || !has(G, 'b1cat')) return G.say([['L', hint(G)]]); }
  if (to === 'b1head' && G.area.id === 'b1cot' && F.lights && S.end === 'in' && !F.last) return;
  const from = G.area.id; if (d.d.target !== undefined && !OUT1.includes(from)) { G.audio.creak(.5); await G.tween(.35, k1 => d.d.set(k1)); } else if (to !== 'b1cove' && to !== 'b1head' && to !== 'b1wreck') { G.audio.door?.(); } await G.goto(to, to === 'b1wreck' ? S.ck || 'b1cove' : from);
}
const OPENL = { qu_trunk: 'Open the trunk', ol_cup: 'Open the cupboard', al_box: 'Open the box', cl_chest: 'Open the blanket chest', lo_cup: 'Open the little cupboard', hz_chest: 'Open the sea chest', cot_dresser: 'Open the dresser', wr_chest: 'Open the ship’s chest' };
async function openIt(G, o) {
  const S = G.S; G.audio.creak(.5); await G.tween(.6, t => o.set(t)); if (!S.opened.includes(o.id)) { S.opened.push(o.id); G.save(); await G.say(TB.opens[o.id]); } else await G.say([TB.opens[o.id][0]]);
  if (o.id === 'lo_cup' && S.flags.idea_cl) await G.collect('b1comb'); if (o.id === 'qu_trunk' && S.flags.idea_lo) await G.collect('b1velvet'); await G.tween(.4, t => o.set(1 - t)); goal(G);
}

// ---------- the snowman. He never moves while she is looking. ----------
const snowman = G => G.snow1 ||= makeSnowman();
function putSnowman(G) {
  const S = G.S, F = S.flags, a = G.area, s = snowman(G); a.group.add(s); s.visible = true; s.scale.setScalar(1); s.rotation.set(0, 0, 0); const [x, z] = S.snowAt; s.position.set(x, a.height?.(x, z) ?? 0, z); s.rotation.y = Math.atan2(G.malina.pos.x - x, G.malina.pos.z - z); s.userData.pose(F.gone ? Math.min(1.6, S.snow * .3) : 0);
  const b = a.snowSolid ||= (() => { const q = { x0: 0, x1: 0, z0: 0, z1: 0, on: true, tall: false }; a.solids.push(q); return q; })(); const fit = () => { b.x0 = s.position.x - .42; b.x1 = s.position.x + .42; b.z0 = s.position.z - .42; b.z1 = s.position.z + .42; b.on = s.visible; }; fit(); s.userData.fit = fit;
  G.act({ get x() { return s.position.x; }, get z() { return s.position.z; }, r: 1.55, label: 'Look at the snowman', when: () => s.visible, run: () => { G.face(G.malina, s.position.x, s.position.z); return G.say([['N', rot(F, 'snowN', TB.snowAgain)]]); } });
  let unseen = 0; if (F.gone) G.tick(dt => {
    if (!s.visible || G.lock || G.ui.talking || G.ui.panelOpen) return; if (G.onScreen(s.position.x, 1.2, s.position.z, 1.2)) { unseen = 0; return; } unseen += dt; const m = G.malina.pos, d = dist(s.position, m); if (unseen > .4) s.rotation.y = Math.atan2(m.x - s.position.x, m.z - s.position.z);
    if (unseen > 5 && d > 6.5 && S.snow) { unseen = 0; const k = Math.min(1.6, d - 5.5) / d, nx = s.position.x + (m.x - s.position.x) * k, nz = s.position.z + (m.z - s.position.z) * k; if (standable(G, nx, nz)) { groove(G, s.position.x, s.position.z, nx, nz); s.position.set(nx, a.height(nx, nz), nz); S.snowAt = [nx, nz]; fit(); G.audio.creak(.25); G.save(); } }
  });
}
const standable = (G, x, z) => { const s = G.area.snowSolid, on = s?.on; if (s) s.on = false; const ok = !G.blocked(x, z, .55) && Math.hypot(x - TREE[0], z - TREE[1]) > 2.6 && walkable(x, z) < .5 && !FR.some(k => { const f = hutFace(k); return Math.hypot(x - f.dx, z - f.dz) < 1.5; }) && Math.hypot(x + 8, z + 6.2) > 1.6; if (s) s.on = on; return ok; };
let grooveMat; function groove(G, x0, z0, x1, z1) {                                  // the long smooth mark he leaves
  grooveMat ||= flat(inkTex(64, 64, (g, w) => { const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, 'rgba(40,56,96,0)'); k.addColorStop(.2, 'rgba(40,56,96,.8)'); k.addColorStop(.5, 'rgba(60,76,120,.35)'); k.addColorStop(.8, 'rgba(40,56,96,.8)'); k.addColorStop(1, 'rgba(40,56,96,0)'); g.fillStyle = k; g.fillRect(0, 0, w, w); }), .5);
  const a = G.area, L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.ceil(L / .3)), pos = [], uv = [], ix = [], nx = -(z1 - z0) / L * .45, nz = (x1 - x0) / L * .45; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t); for (const s of [-1, 1]) { const px = x + nx * s, pz = z + nz * s; pos.push(px, (a.height(px, pz) ?? 0) + .03, pz); uv.push(s > 0 ? 1 : 0, t); } if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new THREE.Mesh(g, grooveMat); m.material.side = THREE.DoubleSide; m.renderOrder = 1; a.group.add(m); (a.grooves ||= []).push(m); if (a.grooves.length > 5) a.grooves.shift().removeFromParent();
}
// every time they come out of a new friend's hut it is somewhere else, and nearer
function nextSnow(G, from) {
  const S = G.S, a = G.area, f = hutFace(from), n = S.snow, D = [8.5, 7.2, 6, 5, 4.2, 3.5][n], old = [...S.snowAt], base = Math.atan2(TREE[0] - f.dx, TREE[1] - f.dz); let at = null;
  for (let r = D; r > 2.6 && !at; r -= .5) for (const o of [.42, -.42, .62, -.62, .25, -.25, .85, -.85]) { const x = f.dx + Math.sin(base + o) * r, z = f.dz + Math.cos(base + o) * r; if (standable(G, x, z)) { at = [x, z]; break; } } at ||= [f.dx + Math.sin(base + .5) * 3, f.dz + Math.cos(base + .5) * 3];
  S.snowAt = at; S.snow++; const s = snowman(G); s.position.set(at[0], a.height(...at), at[1]); s.rotation.y = Math.atan2(f.dx - at[0], f.dz - at[1]); s.userData.pose(Math.min(1.6, S.snow * .3)); s.userData.fit(); const L = Math.hypot(at[0] - old[0], at[1] - old[1]), k = Math.min(1, 3 / L); if (L > .5) groove(G, at[0] + (old[0] - at[0]) * k, at[1] + (old[1] - at[1]) * k, ...at); G.save(); return n;
}
async function snowScene(G, n) {
  const s = snowman(G), p = s.position, m = G.malina.pos; await scene(G, async cam => {
    const d = V3(p.x - m.x, 0, p.z - m.z), L = d.length(); d.normalize(); const S1 = V3(-d.z, 0, d.x); G.face(G.malina, p.x, p.z); G.face(G.louis, p.x, p.z); G.face(G.presley, p.x, p.z); for (const q of G.party) q.lookOverride = { x: p.x, y: 1.5, z: p.z };
    G.audio.eerie?.(); cam.cut([m.x - d.x * 1.7 + S1.x * .95, 1.75, m.z - d.z * 1.7 + S1.z * .95], [p.x, 1.05, p.z], 50); await G.wait(500); await cam.move([m.x + d.x * L * .35 + S1.x * .5, 1.55, m.z + d.z * L * .35 + S1.z * .5], [p.x, 1.35, p.z], 2.4, 38); if (n === 4) steam(G, s);
    G.presley.setFace('worried'); const T = TB.snow[n], end = T.length - 1, both = [[m.x - d.x * 1.75 + S1.x * 1.0, 1.75, m.z - d.z * 1.75 + S1.z * 1.0], [p.x - S1.x * .35, 1.05, p.z - S1.z * .35], 50], N = { wide: () => [[p.x - d.x * 1.75 + S1.x * .45, 1.62, p.z - d.z * 1.75 + S1.z * .45], [p.x, 1.56, p.z], 34], kids: () => [[m.x + d.x * 2.3 - S1.x * .8, 1.35, m.z + d.z * 2.3 - S1.z * .8], [m.x - d.x * .3, .95, m.z - d.z * .3], 48] }; await talk(G, T.slice(0, 1), { shots: T[0][0] === 'N' ? N : { ...N, [T[0][0]]: both } }); await talk(G, T.slice(1, end), { shots: N }); await talk(G, T.slice(end), { shots: n < 3 ? { ...N, [T[end][0]]: N.wide } : N });
  }); goal(G);
}
const steam = (G, s) => { const r = s.rotation.y; puff(G, s.position.x + Math.sin(r) * .4, s.position.y + 1.62, s.position.z + Math.cos(r) * .4, { n: 7, size: .22, up: .12, c: 0x8898b8, sec: 2.4, spread: .35 }); };

// ---------- the headland ----------
function headland(G) {
  const a = G.area, S = G.S, F = S.flags, ui = G.ui, from = hutOf(S.spawn), L = a.refs.lanterns; a.refs.presents.visible = !F.gone || !!F.lights; for (const k in L) L[k].userData.lit(F.ours || (F.lights && k !== 'us') ? 1 : 0); for (const s of a.refs.small) s.material.emissiveIntensity = F.ours ? 1.1 : 0; if (a.birds) a.birds.visible = false; G.aurora = 0; if (a.feast) a.feast.visible = false; if (a.parcel) a.parcel.visible = false; if (a.remains) a.remains.visible = false;
  if (!F.window) putSnowman(G); else { snowman(G).removeFromParent(); if (a.snowSolid) a.snowSolid.on = false; }
  if (F.window && !F.man) birdPrints(G, a, [[-8.3, -4.6], [-6.4, -7.6], [-2.6, -6.6], [1.5, -3.4], [7, .6], [12, 4.6], [14.6, 6.6]]);
  if (!F.intro) return void soon(G, () => introScene(G));
  if (!F.atTree) G.trigs.push({ when: () => dist(G.malina.pos, { x: TREE[0], z: TREE[1] }) < 6.1, run: () => G.run(() => treeScene(G)) });
  else if (!F.party) act(G, ...TREEACT, 'Look at the presents', () => G.say([['P', 'Eight. I counted by smelling.']]), { r: 1.7 });
  else if (!F.gone) { act(G, ...TREEACT, 'Look under the tree', () => goneScene(G), { r: 1.9 }); G.trigs.push({ when: () => dist(G.malina.pos, { x: TREE[0], z: TREE[1] }) < 4.6, run: () => G.run(() => goneScene(G)) }); }
  else if (!F.man) act(G, ...TREEACT, 'Look at the lanterns', () => G.say([['L', TB.done1[S.gave.length - 1] || 'Seven lanterns, and not one of them happy.']]), { r: 1.7 });
  if (F.gone && !F.window && from && !F['out_' + from] && S.snow < 6) { F['out_' + from] = 1; const n = nextSnow(G, from); soon(G, () => snowScene(G, n), .7); }
  if (F.window && !F.sill) { act(G, ...SILL, 'Look at the window ledge', () => sillScene(G), { r: 1.3 }); if (!F.sillGo) { F.sillGo = 1; soon(G, () => G.say(TB.sillGo), .6); } }
  if (F.man && !F.lights) { everybody(G); act(G, ...TREEACT, 'Join everybody at the tree', () => lightsScene(G), { r: 2.2, when: () => !F.lights }); G.trigs.push({ when: () => dist(G.malina.pos, { x: TREE[0], z: TREE[1] }) < 5.2, run: () => G.run(() => lightsScene(G)) }); }
  else if (F.lights && !F.last) { everybody(G); if (!F.ours) act(G, ...TREEACT, 'Light your own lantern', () => oursScene(G), { r: 2.2 }); else { G.aurora = 1; a.refs.sky.userData.set('night', 1); ships(G, a, 1); if (S.end === 'out') { feast(G, a); baron(G, -2.55, -7.35, .75); act(G, ...TREEACT, 'Bring him his cake', () => lastScene(G), { r: 2.2 }); } } }
  else if (F.last) dawnSet(G); void ui;
}
async function introScene(G) {
  const m = G.malina; await scene(G, async cam => {
    gang(G, 0, 8.2, PI); cam.cut([15, 7.5, 12], [-3, 2, -9], 46); const go = cam.move([4.6, 3.1, 10.8], [-1.2, 1.7, -8.5], 13, 50); G.ui.toast(`<b>${TB.complete.title}</b>`, 5000); await G.say(TB.intro.slice(0, 2)); void go;
    await talk(G, TB.intro.slice(2), { shots: { kids: [[-.5, 1.4, 5.3], [.02, .98, 8.3], 44] } }); cam.cut([2.6, 1.9, 10.6], [-.8, 1.2, 0], 52); for (const [i, x] of [[0, 0], [1, -.7], [2, .6]]) G.walk(G.party[i], x, 6.2 + i * .3, 1.6); await G.wait(1200); m.pos.set(0, 0, 6.2);
  }); G.flag('intro'); headTrig(G); goal(G);
}
const headTrig = G => { G.trigs.push({ when: () => !G.S.flags.atTree && dist(G.malina.pos, { x: TREE[0], z: TREE[1] }) < 6.1, run: () => G.run(() => treeScene(G)) }); };
async function treeScene(G) {
  const [tx, tz] = TREE, sp = snowman(G).position; await scene(G, async cam => {
    gang(G, 0, tz + 4.6, PI); cam.cut([2.3, 1.2, tz + 6.4], [tx, 2.5, tz], 58); cam.move([1.4, 1.35, tz + 5.4], [tx, 2.3, tz], 10, 52); await talk(G, TB.atTree.slice(0, 2), { shots: { kids: () => [[1.9, 1.3, tz + 6.8], [-.2, 1.9, tz], 58] } }); await talk(G, TB.atTree.slice(2), { shots: { kids: [[-.9, 1.25, tz + 1.95], [.05, .95, tz + 4.6], 46] } });
    G.audio.eerie?.(); for (const q of G.party) { G.face(q, sp.x, sp.z); q.lookOverride = { x: sp.x, y: 1.5, z: sp.z }; } const d = V3(sp.x, 0, sp.z - (tz + 4.6)).normalize(); { const s = snowman(G); s.rotation.y = Math.atan2(-sp.x, tz + 4.6 - sp.z); } await talk(G, TB.snow0, { shots: { kids: [[-d.x * 1.9 + d.z * 1.15, 1.75, tz + 4.6 - d.z * 1.9 - d.x * 1.15], [sp.x + d.z * .3, 1.2, sp.z - d.x * .3], 46], P: [[sp.x - d.x * 1.8, 1.6, sp.z - d.z * 1.8 + .4], [sp.x, 1.5, sp.z], 36] } });
  }); G.flag('atTree'); goal(G);
}
async function goneScene(G) {
  const [tx, tz] = TREE, a = G.area, S = G.S; if (S.flags.gone) return; const back = { qu: [-2.5, -6.6, 2.4], ol: [-1.6, -5.4, 2.7], al: [1.95, -5.1, -2.6], cl: [2.75, -6.2, -2.3], lo: [-3.0, -7.7, 1.9], hz: [3.2, -7.4, -1.9], nan: [1.0, -4.2, PI] }; for (const k in back) place(G, k, ...back[k]); await scene(G, async cam => {
    gang(G, 0, tz + 3.0, PI); G.presley.setFace('worried'); startle(G.malina); G.audio.sting?.(); cam.cut([0, 1.0, tz + .9], [0, 1.1, tz + 3.2], 58); cam.move([.2, 2.5, tz + 1.0], [0, .5, tz + 2.8], 4, 60); await G.say(TB.gone.slice(0, 1));
    const F1 = { wide: [[4.6, 2.9, -2.4], [-.4, .9, -7], 54], kids: [[-.7, 1.35, tz + .9], [.05, .92, tz + 3.0], 48] }; for (const k in back) { const g = guest(G, k), e = eye(g); F1[k] = [[g.pos.x + Math.sin(back[k][2]) * 1.35 + .2, e + .05, g.pos.z + Math.cos(back[k][2]) * 1.35], [g.pos.x, e - .1, g.pos.z], 40]; } await talk(G, TB.gone.slice(1, 7), { shots: F1 });
    cam.cut([5.2, 3.6, -1.2], [-.5, .4, -9], 54); cam.move([6.4, 5.2, .8], [-.5, .4, -9.5], 10, 54); for (const k of FR) { const f = hutFace(k), g = guest(G, k); if (k === 'hz') { const x0 = g.pos.x, z0 = g.pos.z; g.look1 = { x: f.dx, z: f.dz }; G.tween(8, (q, t) => { g.pos.x = lerp(x0, f.dx, t); g.pos.z = lerp(z0, f.dz, t); }); } else G.walk(g, f.dx, f.dz, 1.35); } await G.say(TB.gone.slice(7)); for (const k of FR) guest(G, k).root.visible = false;
    const n = guest(G, 'nan'); mark(G, 0, 0, -6.2, .4); n.pos.set(.75, 0, -4.7); n.root.rotation.y = PI + .4; G.face(G.louis, .75, -4.7); G.face(G.presley, .75, -4.7); await talk(G, TB.promise.slice(0, 5), { npcs: [n] }); const s = snowman(G), p = s.position; s.rotation.y = Math.atan2(n.pos.x - p.x, n.pos.z - p.z); await talk(G, TB.promise.slice(5), { npcs: [n] }); await G.say([['N', TB.nobody]]); G.audio.eerie?.(); const d = V3(p.x - .4, 0, p.z + 5.4).normalize(); cam.cut([p.x - d.x * 2.5, 1.5, p.z - d.z * 2.5], [p.x, 1.45, p.z], 40); await cam.move([p.x - d.x * 1.7, 1.55, p.z - d.z * 1.7], [p.x, 1.55, p.z], 2.4, 32);
  }); guest(G, 'nan').root.visible = false; G.clue('b1gone'); G.clue('b1snow'); G.flag('gone'); a.refs.presents.visible = false; await G.ui.fade(true, 300); G.setArea('b1head', 'tree'); await G.ui.fade(false, 500); G.ui.toast(TB.tips.six, 9000, true);
}
async function sillScene(G) {
  const F = G.S.flags, a = G.area, W = [-8.68, 1.235, -4.88], lamps = a.lights.filter(l => Math.hypot(l.x + 8.5, l.z + 5.4) < 1.2), g = new THREE.Group(), b = new VB(); b.add(featherGeo(), tk('gloss', 0x14161e), 0, 0, 0, 0, .7, 0); b.add(tube([[.08, .004, .02], [.16, .012, .05], [.2, .004, -.02], [.28, .01, .03]], .004, .004, 5, 14), tk('gloss', 0xb03a34)); b.build(g); g.position.set(W[0] + .1, W[1], W[2] - .1); a.group.add(g);
  const n = place(G, 'nan', -6.9, -7.1, -.9); n.root.visible = false; await scene(G, async cam => {
    for (const l of lamps) l.mult = .3; mark(G, 0, -7.3, -4.7, -H); mark(G, 1, -6.95, -5.4, -H); mark(G, 2, -7.45, -5.3, -H + .3); cam.cut([-7.75, 1.72, -5.25], [W[0] + .1, W[1] + .06, W[2] + .02], 40); cam.move([-7.95, 1.62, -5.1], [W[0] + .1, W[1] + .04, W[2] + .02], 5, 34); await G.say(TB.sill.slice(0, 1)); for (const l of lamps) l.mult = 1; cam.cut([-6.6, 2.0, -7.2], [-7.6, 0, -4.9], 50); cam.move([-6.0, 1.7, -7.0], [-1, .2, -5.5], 6, 52); await G.say(TB.sill.slice(1, 4)); n.root.visible = true; await talk(G, TB.sill.slice(4), { npcs: [n] });
    n.root.rotation.y += PI; await G.wait(700); }); n.root.visible = false; g.removeFromParent(); G.clue('b1feather'); F.sill = 1; G.save(); G.presley.setFace('happy'); goal(G);
}
const featherGeo = () => { const s = [], ix = [], N = 16; for (let i = 0; i <= N; i++) { const t = i / N, w = .022 * Math.sin(Math.pow(t, .7) * PI) + .0015; for (const q of [-1, 0, 1]) s.push(q * w, .006 * Math.sin(t * 3) + (q ? 0 : .003), t * .24 - .12); if (i) { const k = i * 3; ix.push(k - 3, k, k - 2, k - 2, k, k + 1, k - 2, k + 1, k - 1, k - 1, k + 1, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(s, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(s.map(() => 0).slice(0, s.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };

// ---------- the cottage ----------
function cottage(G) {
  const a = G.area, S = G.S, F = S.flags, sp = a.spots; a.refs.tinlid.visible = !got(G, 'b1lid'); G.tick(() => a.refs.cat?.userData.update(G.t)); act(G, sp.cat.x, sp.cat.z, 'Stroke Biscuit', () => G.say(rot(F, 'catN', [TB.cat, TB.cat2])), { r: sp.cat.r, when: () => a.refs.cat.visible });
  const take = (k, id, label, when) => act(G, PLACE[k][1], PLACE[k][2], label, async () => { if (k === 'b1lid') a.refs.tinlid.visible = false; await G.collect(k); goal(G); }, { r: k === 'b1spoon' ? .8 : sp[id].r, when: () => !got(G, k) && when() });
  take('b1lid', 'tin', 'Take the biscuit-tin lid', () => F.idea_qu); take('b1wool', 'wool', 'Take some red wool', () => F.idea_al); take('b1pillow', 'pillow', 'Take the yellow pillow', () => F.hole); take('b1spoon', 'spoon', 'Take the long spoon', () => F.hole);
  if (!F.party) return void soon(G, () => partyScene(G)); if (F.lights && S.end === 'in') { if (!F.last) soon(G, () => lastScene(G)); return; }
  if (F.gone && !F.nest) { const n = place(G, 'nan', ...COTPEOPLE.nan); G.thinkers.push({ obj: n, y: 1.7, text: TB.thoughts.nan }); act(G, n.pos.x - .7, n.pos.z + .55, 'Talk to Nan Tilly', async () => { const o = S.gave.length; await talk(G, !o && !F.nan0 ? (F.nan0 = 1, TB.nanMid0) : o > 1 && !F.nan1 ? (F.nan1 = 1, TB.nanMid) : TB.nanTalk, { npcs: [n] }); G.cam.release(); G.cam.snap(G.malina.pos); G.save(); }, { r: 1.1 }); }
  if (S.gave.length === 6 && !F.window) soon(G, () => windowScene(G), .8);
}
const COTSHOT = G => { const o = { wide: [[.95, 1.95, 3.75], [-.1, .95, -.4], 60], kids: [[.2, 1.5, .1], [.05, .92, 2.4], 52] }; for (const k in COTPEOPLE) if (G.cast1?.[k]?.root.visible) { const p = guest(G, k), e = eye(p); o[k] = k === 'al' ? [[.62, 1.42, 2.15], [p.pos.x, e - .1, p.pos.z], 40] : k === 'nan' ? [[.55, e + .1, -.75], [p.pos.x, e - .1, p.pos.z], 42] : k === 'hz' ? [[.35, e, -1.05], [p.pos.x, e - .12, p.pos.z], 44] : [[p.pos.x * .12, e + .12, p.pos.z + .5], [p.pos.x, e - .1, p.pos.z], 44]; } return o; };
async function partyScene(G) {
  const F = G.S.flags; cot(G, 'nan', ...FR); await scene(G, async cam => {
    gang(G, 0, 2.35, PI); cam.cut([1.3, 2.15, 4.3], [-.2, 1, -.6], 62); cam.move([.8, 1.8, 3.6], [-.1, 1, -.6], 8, 56); await talk(G, TB.party, { shots: COTSHOT(G) }); await talk(G, TB.party2, { shots: COTSHOT(G) });
    cam.cut([.95, 1.95, 3.75], [-.1, .95, -.4], 60); G.audio.flap(14); cam.shake = .12; for (const p of [...G.party, ...FR.filter(k => k !== 'hz').map(k => guest(G, k))]) startle(p); await G.wait(500); G.audio.flap(18); await talk(G, TB.crash, { shots: { ...COTSHOT(G), L: [[-1.0, 1.5, 1.2], [-.6, 1.1, 2.4], 44], M: [[.45, 1.45, .95], [.05, 1.12, 2.4], 38] } });
  }); F.party = 1; G.save(); goal(G); for (const k of FR) if (k !== 'hz') act(G, guest(G, k).pos.x * .55, guest(G, k).pos.z, 'Talk to ' + FNAME[k], () => G.say([['nan', 'Go and look, my lambs! We’ll be right behind you.']]), { r: .8 });
}
async function windowScene(G) {
  const F = G.S.flags, a = G.area, s = snowman(G), [wx, , wz] = a.refs.watcherAt, n = guest(G, 'nan') || place(G, 'nan', 1.2, .4, -H); n.pos.set(.8, 0, 1.2); G.face(n, 0, 2.4); const mugs = new THREE.Group(); a.group.add(s); s.scale.setScalar(1); s.position.set(wx, .02, wz); s.rotation.set(0, PI, 0); s.userData.pose(1.4); s.visible = true; await scene(G, async cam => {
    gang(G, -.35, 2.6, PI - .5); await talk(G, TB.window.slice(0, 4), { npcs: [n], shots: { kids: [[.05, 1.5, .75], [-.5, .95, 2.65], 52], nan: [[.3, 1.5, 2.45], [n.pos.x, eye(n) - .12, n.pos.z], 44] } }); G.presley.setFace('worried'); cam.cut([.3, 1.05, 1.7], [G.presley.pos.x, .82, G.presley.pos.z], 34); await G.say(TB.window.slice(4));
    for (const p of [...G.party, n]) { p.lookOverride = { x: wx, y: 1.6, z: wz }; G.face(p, wx, wz); } G.audio.sting?.(); const mist = fogUp(G, wx, 1.62, wz - .55); cam.cut([wx + 1.5, 1.45, 2.5], [wx, 1.62, wz - .5], 46); cam.move([wx + .55, 1.6, 3.6], [wx, 1.63, wz - .5], 5, 40); await G.wait(1500); await talk(G, TB.window2, { npcs: [n], shots: { wide: [[wx + .18, 1.62, 4.15], [wx, 1.66, wz - .4], 40], kids: [[wx + .75, 1.45, 4.35], [-.35, .95, 2.7], 50], nan: [[.3, 1.5, 2.45], [n.pos.x, eye(n) - .12, n.pos.z], 44] } }); mist.removeFromParent();
  }); s.removeFromParent(); mugs.removeFromParent(); F.window = 1; G.brave(1); G.save(); goal(G); G.setArea('b1cot', 'table');
}
const fogUp = (G, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .4), new THREE.MeshBasicMaterial({ map: TEX.glow, color: 0x9aa8c0, transparent: true, opacity: .3, depthWrite: false })); m.position.set(x, y - .02, z); m.rotation.y = PI; m.renderOrder = 4; G.area.group.add(m); return m; };

// ---------- the six huts ----------
function enterHut(G, k) {
  const S = G.S, F = S.flags, a = G.area, [px, pz] = a.person, p = place(G, k, px, pz, 0), gave = S.gave.includes(k); G.thinkers.push({ obj: p, y: 1.7, text: TB.thoughts[k] });
  if (gave) { leaveGift(G, k); if (k === 'ol') bookGlow(G); if (k === 'cl') place(G, 'cl', px, pz, .2); if (k === 'hz') lightPrints(G); }
  for (const [i, L] of LOOKS[k].entries()) { const s = SPOT[L.id]; G.act({ x: s[0], z: s[1], r: a.spots[L.id].r, label: L.label, get last() { return !!F['see_' + L.id]; }, when: () => !!F['met_' + k], run: () => lookAt(G, k, i) }); }
  G.act({ x: PERSON[k][0], z: PERSON[k][1], r: 1.05, when: () => !!F['met_' + k], get last() { return /^look/.test(stage(G, k)); }, label: () => { const st = stage(G, k); return st === 'idea' ? `Tell ${FNAME[k]} your idea` : st === 'give' ? `Make a present for ${FNAME[k]}` : 'Talk to ' + FNAME[k]; }, run: async () => { const st = stage(G, k); if (st === 'idea') return idea(G, k); if (st === 'give') return give(G, k); if (st && st !== 'get') return say1(G, k, TB.notYet(k)); return say1(G, k, st ? TB.wait[k] : TB.after[k]); } });
  if (!F['met_' + k]) soon(G, () => meet(G, k)); else { if (!gave) S.cur = stage(G, S.cur || k) === 'get' && S.cur !== k && got(G, PARTK[S.cur]) ? S.cur : S.cur || k; }
}
const say1 = async (G, k, lines) => { const p = guest(G, k); await scene(G, async () => { G.face(G.malina, p.pos.x, p.pos.z); await talk(G, lines, { npcs: [p] }); }); };
const hutGang = (G, k) => { const [px, pz] = G.area.person; gang(G, clamp(px * .4 + .1, -.2, .3), Math.min(1.75, pz + 1.55), PI, .5); G.face(G.malina, px, pz); };
const hutShot = (G, k) => { const p = guest(G, k), side = k === 'qu' || k === 'ol' || k === 'cl' || k === 'al' ? 1 : -1; return { ...(k === 'hz' ? { hz: [[.62, 1.3, .7], [p.pos.x + .02, 1.12, p.pos.z], 42] } : {}), wide: [[1.25 * side, 1.72, 1.75], [p.pos.x * .7, .85, p.pos.z + .3], 62] }; };
async function meet(G, k) { const p = guest(G, k); G.S.cur = k; await scene(G, async cam => { hutGang(G, k); const [c, l, f] = hutShot(G, k).wide; cam.cut(c, l, f); await G.wait(500); const T = TB.hutKnock[k], o = { npcs: [p], shots: hutShot(G, k) }; if (k === 'al') { await talk(G, T.slice(0, 1), o); cam.cut(c, l, f); const off = await hop(G, p, .85, -.4, true); await talk(G, T.slice(1), o); off(); } else await talk(G, T, o); }); G.flag('met_' + k); goal(G); if (!G.S.flags.tipMind) { G.flag('tipMind'); G.ui.toast(TB.tips.mind, 7000, true); } }
async function lookAt(G, k, i) {
  const L = LOOKS[k][i], s = SPOT[L.id], a = G.area, F = G.S.flags, aim = LOOKAT[L.id], first = !F['see_' + L.id], hidden = []; await scene(G, async cam => {
    if (L.id === 'qu1') seaBlink(G); { const [c, t] = aim, dx = t[0] - c[0], dz = t[2] - c[2], n = dx * dx + dz * dz; for (const q of [...G.party, guest(G, k)]) { const u = clamp(((q.pos.x - c[0]) * dx + (q.pos.z - c[2]) * dz) / n, 0, .95); if (Math.hypot(q.pos.x - c[0] - dx * u, q.pos.z - c[2] - dz * u) < .62) { q.root.visible = false; hidden.push(q); } } }        // nobody stands in front of the camera
    cam.cut(...aim); const [p, l, f] = aim, d = V3(...l).sub(V3(...p)).multiplyScalar(.14); cam.move([p[0] + d.x, p[1] + d.y, p[2] + d.z], l, 6, f - 3); await G.say(first ? TB.looks[L.id] : TB.looks[L.id].slice(0, 1)); }).finally(() => { for (const q of hidden) q.root.visible = true; }); void a; F['see_' + L.id] = 1; G.S.cur = G.S.gave.includes(k) ? G.S.cur : k; G.save(); goal(G); if (first && L.id === 'qu1') { /* the telescope shows the sea, then gives the room back */ }
}
// where the camera goes for each thing they look at: close, and from where a child would stand
const LOOKAT = { qu1: [[.55, 1.45, -.55], [.05, 1.62, -1.72], 40], qu2: [[.95, 1.5, .1], [1.55, .78, .12], 38], ol1: [[-.3, 1.0, 1.35], [-1.05, .06, .68], 38], ol2: [[.95, 1.5, .1], [1.6, .75, -.1], 38], al1: [[.25, 1.0, .95], [-.55, .16, 1.78], 42], al2: [[-.5, 1.5, -.35], [-.85, 1.35, -1.72], 46], cl1: [[-.6, 1.42, -.5], [-.95, 1.24, -1.72], 46], cl2: [[.1, 1.3, 1.1], [1.35, .55, .35], 48], lo1: [[.75, 1.55, -.55], [1.0, 2.05, -1.65], 40], lo2: [[.35, 1.3, -.8], [.38, 1.06, -1.72], 38], hz1: [[.5, 1.25, 1.5], [1.35, .15, .75], 48], hz2: [[1.0, 1.6, .9], [-.15, .02, -.1], 50] };
function seaBlink(G) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.2, .2), additive({ map: TEX.glow, color: 0xfff0b0, opacity: 0 })); m.position.set(-.06, 1.66, G.area.refs.pane ?? -1.66); G.area.group.add(m); let t = 0; const end = () => { m.removeFromParent(); return true; }; G.tick((dt, r) => { t += r; const q = t % 3.2; m.material.opacity = q < 1.5 && q % .5 < .25 ? .95 : .06; if (t > 9 && !G.shot) return end(); }); return m; }
async function idea(G, k) {
  const S = G.S, F = S.flags, p = guest(G, k); await scene(G, async () => {
    hutGang(G, k); const [c, l, f] = face(G, p, 44); G.cam.cut(c, l, f); const i = await G.ui.choice(TB.ask[k], TB.ideas[k], 'What do you think?'); if (i !== TB.right[k]) { S.tries++; G.audio.wrong(); await talk(G, TB.wrong[k][i], { npcs: [p], shots: hutShot(G, k) }); return; }
    G.audio.right(); F['idea_' + k] = 1; S.cur = k; G.save(); await talk(G, TB.yes[k], { npcs: [p], shots: { kids: () => kids(G, p, 44) } });
  }); goal(G);
}
// she makes it, there and then
async function making(G, k) {
  const m = G.malina, g = giftMesh(k), a = G.area, ry = m.root.rotation.y, x = m.pos.x + Math.sin(ry) * .42, z = m.pos.z + Math.cos(ry) * .42; g.position.set(x, .82, z); g.rotation.y = ry + (k === 'lo' ? 0 : .4); g.scale.setScalar(.01); a.group.add(g); m.setPose('read', 9); m.lookOverride = { x, y: .8, z };
  G.cam.cut([x + Math.sin(ry + 1) * .95, 1.3, z + Math.cos(ry + 1) * .95], [x, .95, z], 40); for (let i = 0; i < 4; i++) { [() => G.audio.clunk?.(), () => G.audio.creak(.2), () => G.audio.clunk?.(), () => G.audio.pickup()][i](); puff(G, x, .95, z, { n: 5, size: .16, up: .2, c: 0xffd890, sec: .5, spread: .3 }); g.scale.setScalar(.35 + i * .3); await G.wait(420); } await G.tween(.4, t => { g.scale.setScalar(1.25 + .1 * Math.sin(t * PI)); g.rotation.y = ry + .4 + t * 6.28; }); await G.wait(500); m.setPose(null); m.lookOverride = undefined; return g;
}
const leaveGift = (G, k) => { const a = G.area; if (a.gift) return a.gift; const g = a.gift = giftMesh(k); g.position.set(...a.refs.giftAt); g.scale.setScalar(k === 'lo' ? 1.25 : 1.15); a.group.add(g); if (k === 'qu') g.userData.open(1); if (k === 'cl' || k === 'lo') g.rotation.y = -.5; return g; };
function bookGlow(G) { const a = G.area, [x, y, z] = a.refs.giftAt; if (a.book) return; a.book = { x, y: y + .3, z, color: 0x7affd0, intensity: 2, dist: 4, decay: 1.4 }; a.lights.push(a.book); }
const dim = (G, k) => { const a = G.area; for (const l of a.lights) if (l !== a.book) l.mult = 1 - k * .9; if (a.spot) a.spot.mult = 1 - k * .9; G.rig.hemi.intensity = a.hemi[2] * (1 - k * .62); };
let soleMat; const sole = () => soleMat ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, 1.35, 2.3), transparent: true, depthWrite: false, map: canvasTex([64, 128], (g, w, h) => { g.clearRect(0, 0, w, h); g.filter = 'blur(1.5px)'; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(33, 60, 15, 24, .08, 0, 7); g.fill(); g.beginPath(); g.ellipse(31, 102, 12, 15, 0, 0, 7); g.fill(); [[20, 24, 7], [32, 17, 5.5], [41, 20, 5], [48, 27, 4.4], [53, 36, 4]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r, r * 1.25, 0, 0, 7); g.fill(); }); }, { repeat: false }) });
function bareFoot(G, x, z, ry, s) { const g = new THREE.PlaneGeometry(.15, .27); g.rotateX(-H); const m = new THREE.Mesh(g, sole()); m.position.set(x + Math.cos(ry) * .075 * s, .035, z - Math.sin(ry) * .075 * s); m.rotation.y = ry + PI; m.scale.x = s; m.renderOrder = 2; G.area.group.add(m); return m; }
function hazelWalks(G, laps = 1) {                                                   // round the room, looking over her shoulder at them
  const p = guest(G, 'hz'), a = G.area, c = [0, -.12], R = [.92, .72], prints = a.soles ||= []; let last = 0, n = prints.length, s = 1; const T1 = 9 * laps, a0 = Math.atan2(p.pos.x - c[0], p.pos.z - c[1]); return G.tween(T1, (e, t) => { const q = a0 + t * PI * 2 * laps, x = c[0] + Math.sin(q) * R[0], z = c[1] + Math.cos(q) * R[1], k = Math.min(1, t * 9 * laps), ry = q + H; p.pos.x = lerp(p.pos.x, x, k); p.pos.z = lerp(p.pos.z, z, k); p.look1 = null; p.root.rotation.y = ry + (t > .3 ? .9 * Math.sin(t * 20) : 0); if (t * T1 - last > (G.fast ? 0 : .42)) { last = t * T1; if (n < 24) { prints.push(bareFoot(G, p.pos.x, p.pos.z, ry, s = -s)); G.audio.box?.(78 + (n * 5) % 12, G.audio.now, .5, .1); n++; } } });
}
function lightPrints(G) { const a = G.area; if (a.soles?.length) return; a.soles = []; for (let i = 0; i < 16; i++) { const q = i / 16 * PI * 2, x = Math.sin(q) * .92, z = -.12 + Math.cos(q) * .72; a.soles.push(bareFoot(G, x, z, q + H, i % 2 ? 1 : -1)); } }
async function give(G, k) {
  const S = G.S, F = S.flags, a = G.area, p = guest(G, k), sh = hutShot(G, k); await scene(G, async cam => {
    hutGang(G, k); G.audio.setMood('b1hut'); let g; const N = { npcs: [p], shots: sh }, near = (r = .72, h = .35, f = 42) => { const [x, y, z] = a.refs.giftAt; return [[x * .3 + (x > 1 ? 0 : .3), y + h + .1, z + r], [x, y + .12, z], f]; }, close = () => { const [c, l, f] = near(); cam.cut(c, l, f); };
    if (k === 'cl') { await talk(G, TB.give.cl.slice(0, 1), N); g = await making(G, k); await talk(G, TB.give.cl.slice(1), N); let ok = null; while (!ok) { ok = await lullaby(G, LULLABY, TB.tune); if (!ok) await G.say([['M', TB.tune.stay]]); } }
    else { g = await making(G, k); if (k === 'lo') { G.cam.cut(...face(G, p, 42)); } }
    if (k === 'ol') { await talk(G, TB.give.ol, N); G.audio.whoosh(); await G.tween(1.2, t => dim(G, t)); g.position.set(...a.refs.giftAt); bookGlow(G); a.book.intensity = 0; close(); await G.tween(1.6, t => { a.book.intensity = 3.4 * t; g.userData.halo.material.opacity = .55 * t; }); await talk(G, TB.give.ol2, { ...N, shots: { ...sh, wide: near(.85, .45, 48) } }); await G.tween(1.2, t => { dim(G, 1 - t); a.book.intensity = 3.4 - 1.4 * t; }); }
    else if (k === 'al') { await talk(G, TB.give.al, N); { const [c, l, f] = sh.wide; cam.cut(c, l, f); } await hop(G, p, .85, -.4); await talk(G, TB.give.al2.slice(0, 2), N); for (const [x, z] of [[-.75, -.2], [.35, -.8], [-.15, -.35]]) { await hop(G, p, x, z); await G.wait(250); } await talk(G, TB.give.al2.slice(2), N); }
    else if (k === 'qu') { await talk(G, TB.give.qu.slice(0, 3), N); g.position.set(...a.refs.giftAt); close(); for (let i = 0; i < 3; i++) { G.audio.clunk?.(); await G.tween(.25, t => g.userData.open(t)); await G.wait(260); await G.tween(.25, t => g.userData.open(1 - t)); } await G.say(TB.give.qu.slice(3)); const pane = [[.45, 1.55, -.7], [-.02, 1.63, -1.72], 34]; cam.cut(...pane); await G.say(TB.give.qu2.slice(0, 1)); const b = seaBlink(G); b.scale.setScalar(1.7); let t = 0; const mad = G.tick((d, r) => { t += r; b.material.opacity = Math.sin(t * 31) * Math.sin(t * 13) > -.1 ? 1 : .1; return !G.shot; }); void mad; G.audio.right(); await G.say(TB.give.qu2.slice(1, 2)); p.setPose('cheer', 2.5); await talk(G, TB.give.qu2.slice(2), N); g.userData.open(1); }
    else if (k === 'hz') { await talk(G, TB.give.hz, N); g.position.set(...a.refs.giftAt); const W = [[1.3, 1.6, -.62], [-.3, .2, .32], 66]; cam.cut(...W); G.tween(1.2, t => dim(G, t * .7)); const w = hazelWalks(G, 1); await G.wait(1400); await talk(G, TB.give.hz2.slice(0, 2), { shots: { wide: W, hz: W } }); await talk(G, TB.give.hz2.slice(2, 3), {}); await w; await G.tween(.8, t => dim(G, .7 * (1 - t))); p.look1 = undefined; await talk(G, TB.give.hz2.slice(3), N); }
    else if (k === 'cl') { cam.cut(...near(.75, .3, 40)); g.position.set(...a.refs.giftAt); g.rotation.y = -.4; await playTune(G); await talk(G, TB.give.cl2.slice(0, 3), { ...N, shots: { ...sh, wide: near(.8, .32, 40) } }); await talk(G, TB.give.cl2.slice(3), N); }
    else { await talk(G, TB.give[k], N); G.cam.cut([1.0, 1.22, -.95], [1.5, .94, -.15], 34); g.position.set(...a.refs.giftAt); g.rotation.y = -.5; await G.say(TB.give[k + '2'].slice(0, 1)); await talk(G, TB.give[k + '2'].slice(1), N); }
    g.removeFromParent(); leaveGift(G, k); a.refs.oldRabbit && k === 'lo' && (a.refs.oldRabbit.visible = false); p.setPose('cheer', 1.6);
  }); S.gave.push(k); S.cur = null; G.brave(1); G.audio.right(); void F; G.save(); goal(G); G.ui.toast(TB.done1[S.gave.length - 1], 6000);
}
async function hop(G, p, x, z, lose = false) {                                    // lose: everything she isn't tied to stays where it was
  G.audio.hic?.(); p.setPose('shock', .5); await G.wait(280); puff(G, p.pos.x, .7, p.pos.z, { c: 0xffc890, size: .4 }); G.audio.pop?.(); p.root.visible = false; const hat = lose && p.hat ? p.hat.clone(true) : null; if (hat) { hat.position.set(p.pos.x, .02 + .12 * p.c.R * p.c.s, p.pos.z); hat.rotation.set(0, p.root.rotation.y, 0); hat.scale.setScalar(p.c.s); G.area.group.add(hat); p.hat.visible = false; } await G.wait(240); p.pos.set(x, 0, z); p.prev.copy(p.pos); p.root.visible = true; G.face(p, G.malina.pos.x, G.malina.pos.z); puff(G, x, .7, z, { c: 0xffc890, size: .4 }); G.audio.pop?.(); return () => { hat?.removeFromParent(); if (p.hat) p.hat.visible = true; }; }
const playTune = async G => { for (const m of [...LULLABY, 0, ...LULLABY.slice(0, 4), 74]) { if (m && G.audio.ok) G.audio.box(m, G.audio.now, 1.2, .26); await G.wait(430); } };

// ---------- the frozen cove ----------
function cove(G) {
  const a = G.area, S = G.S, F = S.flags, sp = a.spots; act(G, sp.sign.x, sp.sign.z, 'Read the sign', () => G.say(TB.sign), { r: sp.sign.r });
  act(G, PLACE.b1pebbles[1], PLACE.b1pebbles[2], () => F.idea_ol && !got(G, 'b1pebbles') ? 'Take some glow pebbles' : 'Look at the glowing pools', async () => { if (F.idea_ol && !got(G, 'b1pebbles')) { await G.collect('b1pebbles'); return goal(G); } return G.say(TB.pools); }, { r: 1.15 });
  act(G, PLACE.b1shell[1], PLACE.b1shell[2], () => F.idea_hz && !got(G, 'b1shell') ? 'Take a scallop shell' : 'Look at the shells', async () => { if (F.idea_hz && !got(G, 'b1shell')) { await G.collect('b1shell'); return goal(G); } return G.say(TB.shells); }, { r: 1.05 });
  if (F.hole) for (const k of ['b1twine', 'b1elastic']) G.addPickup(k, PLACE[k][1], PLACE[k][2], { y: .5 }); if (F.window && !F.man) birdPrints(G, a, [[0, 11], [.4, 7], [-.5, 3], [.6, -2], [0, -6], [0, -9.5]]);
  if (!F.coveFirst) soon(G, async () => { await scene(G, async cam => { gang(G, 0, 7.4, PI); cam.cut([2.2, 1.9, 9.6], [-.4, 2.3, -8], 56); cam.move([1.0, 1.7, 7.9], [-.2, 2.6, -9], 12, 50); await G.say(TB.coveFirst.slice(0, 3)); cam.cut([0, 1.5, 1.5], [0, 3.4, -9], 40); G.audio.flap(3); cam.move([0, 1.5, 0], [0, 3.6, -9], 8, 34); await G.say(TB.coveFirst.slice(3)); }); G.flag('coveFirst'); goal(G); });
  if (F.nest && !F.man) { const s = snowman(G); a.group.add(s); s.visible = true; s.scale.setScalar(1); s.position.set(0, 0, 1.6); s.rotation.set(0, PI, 0); s.userData.pose(.5); act(G, 0, .4, 'Talk to the snowman', () => manScene(G), { r: 1.9, when: () => !F.man }); G.trigs.push({ when: () => G.malina.pos.z > -2.6, run: () => G.run(() => manScene(G)) }); G.audio.eerie?.(); }
  else if (F.nest) { snowman(G).removeFromParent(); }
}
async function holeScene(G) {
  await scene(G, async cam => { gang(G, 0, -7.7, PI); cam.cut([1.5, 1.6, -5.6], [0, 1.1, -9.4], 50); cam.move([.9, 1.4, -6.5], [0, .9, -9.8], 7, 44); await G.say(TB.hole.slice(0, 1)); G.audio.creak(1.1); G.cam.shake = .1; setTimeout(() => G.audio.flap(8), 500); cam.cut([-.6, 1.25, -9.0], [.05, .95, -7.6], 54); await G.say(TB.hole.slice(1, 3)); await talk(G, TB.hole.slice(3), { shots: { kids: [[-.5, 1.35, -9.3], [.05, .92, -7.7], 50] } }); });
  G.flag('hole'); for (const k of ['b1twine', 'b1elastic']) G.addPickup(k, PLACE[k][1], PLACE[k][2], { y: .5 }); goal(G);
}

// ---------- the wreck: past the crows ----------
const FAN = { r: [6, 4.7, 5, 5], c: .64 }; let fanG;
const fan = () => { const A = Math.acos(FAN.c), N = 26, p = [], c = [], ix = []; for (let i = 0; i <= N; i++) { const t = lerp(-A, A, i / N), e = 1 - Math.pow(Math.abs(i / N * 2 - 1), 4) * .75; for (const [r, k] of [[.12, .9], [.55, .5], [1, 0]]) { p.push(Math.sin(t) * r, 0, Math.cos(t) * r); c.push(k * e, k * e, k * e); } if (i) for (let j = 0; j < 2; j++) { const q = i * 3 + j; ix.push(q - 3, q, q - 2, q - 2, q, q + 1); } } fanG ||= (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; })(); return new THREE.Mesh(fanG, Object.assign(additive({ color: 0xffd878, opacity: .34 }), { vertexColors: true, side: THREE.DoubleSide })); };
const CRACKS = [[.1, .6, .75], [-.2, -5.6, .8], [.2, -12.0, .8]];
let crackMat; function cracks(a) { if (a.cracks) return; crackMat ||= new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -3, map: inkTex(256, 256, g => { const k = g.createRadialGradient(128, 128, 10, 128, 128, 124); k.addColorStop(0, 'rgba(225,240,250,.6)'); k.addColorStop(1, 'rgba(225,240,250,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(245,252,255,.95)'; for (let i = 0; i < 9; i++) { let x = 128, y = 128, t = i * .7 + Math.random() * .4; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { t += (Math.random() - .5) * .9; x += Math.cos(t) * 16; y += Math.sin(t) * 16; g.lineTo(x, y); } g.stroke(); } }) }); a.cracks = CRACKS.map(([x, z, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.5, r * 2.5), crackMat); m.rotation.set(-H, 0, x * 9); m.position.set(x, .03, z); m.renderOrder = 1; a.group.add(m); return m; }); }
function wreck(G) {
  const a = G.area, S = G.S, F = S.flags, m = G.malina; a.refs.presents.visible = a.refs.tuck.visible = true; cracks(a);
  const cr = a.crows1 ||= POSTS.map(([x, z], i) => { const c = makeCrow1(1.75); c.position.set(x, 1.56, z); a.group.add(c); const f = fan(); f.position.set(x, .07, z); f.scale.setScalar(FAN.r[i]); a.group.add(f); return { root: c, pos: c.position, c: { s: 1.75 }, fan: f, base: i === 1 ? 0 : i === 2 ? 1.25 : -1.15 }; });
  const W = cr.map((w, i) => watcher(G, w, { y: .95, range: FAN.r[i], cone: FAN.c, onNotice: () => { G.audio.caw(1); if (!F.tipSneak) { G.flag('tipSneak'); G.ui.toast(TB.tips.sneak, 9000, true); } } })), R = G.wr = { on: !F.nest, W, cr, hid: false, crumb: 0, grace: 2.4, t: 0, scareT: rr(14, 20), creakT: 0, lx: m.pos.x, lz: m.pos.z, sp: 0 };
  for (const w of cr) { w.root.rotation.y = w.base; w.fan.visible = R.on; if (F.nest) w.root.userData.fold(0); } W.forEach(w => w.reset());
  if (F.nest) { G.tick(() => cr.forEach((c, i) => { c.root.rotation.y = Math.atan2(m.pos.x - c.pos.x, m.pos.z - c.pos.z); c.root.userData.head.rotation.x = .2 * Math.sin(G.t * 2 + i); })); return; }
  act(G, NEST[0], NEST[1] + 2.7, 'Look into the enormous nest', () => nestScene(G), { r: 1.5 }); G.trigs.push({ when: () => m.pos.z < -18.1, run: () => G.run(() => nestScene(G)) });
  for (const [f, z, l] of [['sc1', 9, TB.wreck1], ['sc2', -6.6, TB.wreck2], ['sc3', -12.3, TB.wreck3]]) if (!F[f]) G.trigs.push({ when: () => m.pos.z < z && (f === 'sc1' || R.hid || f === 'sc3' && m.pos.z < -13.4), run: () => { F[f] = 1; G.run(async () => { const w = cr[f === 'sc1' ? 0 : f === 'sc2' ? 1 : 2]; await scene(G, async cam => { const y = 1.95; cam.cut([w.pos.x * .1 + .2, 1.5, w.pos.z + 3.6], [w.pos.x, y, w.pos.z], 46); cam.move([w.pos.x * .3 + .1, 1.6, w.pos.z + 2.7], [w.pos.x, y, w.pos.z], 6, 40); G.audio.caw(1); await G.say(l.slice(0, 1)); await talk(G, l.slice(1), {}); }); if (f === 'sc3') G.ui.toast(TB.tips.cape, 7000, true); hud(G); }); } });
  G.tick(dt => {
    sparkle(G); R.t += dt; const hs = a.hides.find(h => Math.hypot(h.x - m.pos.x, h.z - m.pos.z) < 1.0); cr.forEach((w, i) => {                                         // heads and light
      let y = w.base; if (i === 0) { const c = R.t % 7.6; y = c < 3.4 ? 1.2 : c < 4.2 ? lerp(1.2, -1.45, (c - 3.4) / .8) : c < 6.8 ? -1.45 : lerp(-1.45, 1.2, (c - 6.8) / .8); } else if (i === 1) y = R.crumb > 0 ? -2.0 : .12 * Math.sin(R.t * .8); else y = w.base + .3 * Math.sin(R.t * 1.1 + i * 3);
      w.root.rotation.y += clamp(y - w.root.rotation.y, -dt * 5, dt * 5); w.fan.rotation.y = w.root.rotation.y; w.root.userData.head.rotation.z = .25 * Math.sin(R.t * 1.7 + i * 2); w.fan.material.color.setRGB(1, .85 - .55 * W[i].k, .47 - .35 * W[i].k); w.root.userData.fold(R.crumb > 0 && i === 1 ? .5 + .4 * Math.sin(R.t * 18) : W[i].k * .8);
    });
    if (G.lock || G.ui.talking || G.ui.panelOpen) { R.lx = m.pos.x; R.lz = m.pos.z; return; } R.grace -= dt; if (R.crumb > 0 && (R.crumb -= dt) <= 0) hud(G); const sp = Math.min(6, Math.hypot(m.pos.x - R.lx, m.pos.z - R.lz) / Math.max(dt, .001)); R.lx = m.pos.x; R.lz = m.pos.z; R.sp += (sp - R.sp) * Math.min(1, dt * 7);
    if (!!hs !== R.hid) { R.hid = !!hs; for (const p of G.party) p.basePose = hs ? POSES.crouch : null; if (hs) { const i = a.hides.indexOf(hs); if (i === 0) F.hid1 = 1; if (i === 1 || i === 2) F.hid2 = 0; G.ui.toast(TB.hidden, 1800); } hud(G); }
    for (const [f, z, ck] of [['w1', -6.5, 'w2'], ['w2', -12.1, 'w3'], ['w3', -17.0, 'w3']]) if (!F[f] && m.pos.z < z) { F[f] = 1; S.ck = ck; G.save(); goal(G); hud(G); }
    if (CRACKS.some(([x, z, r]) => Math.hypot(x - m.pos.x, z - m.pos.z) < r) && R.sp > 2.2 && !G.vanish) { if ((R.creakT += dt) > .3) { R.creakT = -3; G.audio.creak(.8); G.ui.toast(TB.creak, 3500, true); const i = cr.findIndex((w, j) => dist(w.pos, m.pos) < FAN.r[j] + 1); if (i >= 0 && !hs) W[i].k = Math.min(.8, W[i].k + .3); } } else if (R.creakT > 0) R.creakT = 0; else R.creakT = Math.min(0, R.creakT + dt);
    for (let i = 0; i < 4; i++) if (W[i].update(dt, !!hs || G.vanish || R.grace > 0)) return void caught(G);
    if (G.vanish) { R.scareT -= dt; if (cr.some(w => dist(w.pos, m.pos) < 1.3) || R.scareT < 0) { R.scareT = rr(14, 20); G.audio.caw(1); scare(G); } }
  });
}
function fling(G) {
  const R = G.wr, F = G.S.flags, m = G.malina.pos; if (G.lock || !R?.on || !has(G, 'b1cat')) return; if (!R.hid) return G.ui.toast(TB.crumbAim, 5000, true); if (R.crumb > 0) return; const c = R.cr[1], to = V3(-3.1, .1, -11.6), b = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), glowMat(0xffd8a0, 1.2)); G.scene.add(b); G.audio.whoosh(); G.malina.setPose('aim', .8);
  const x0 = m.x, z0 = m.z; G.tween(.8, (k, t) => { b.position.set(lerp(x0, to.x, t), 1 + Math.sin(t * PI) * 1.6 - t * .9, lerp(z0, to.z, t)); if (t >= 1) { b.removeFromParent(); puff(G, to.x, .2, to.z, { n: 6, size: .25, up: .3 }); } }); if (dist(c.pos, m) < 9) { R.crumb = 6.5; F.hid2 = 1; R.W[1].reset(); G.audio.caw(2); G.ui.toast(TB.crumb, 5000); } hud(G);
}
function caught(G) {
  const S = G.S; if (G.lock) return; G.lock++; G.wr.W.forEach(w => w.reset()); (async () => { G.malina.setFace('shock'); G.presley.setFace('worried'); G.audio.caw(4); G.audio.flap(14); G.cam.shake = .25; await G.ui.fade(true, 420); const n = S.catches++; S.flags.hid1 = 0; S.flags.hid2 = 0; G.save(); G.setArea('b1cove', 'b1wreck'); gang(G, 0, -6.4, 0); G.cam.yaw = PI; G.cam.snap(G.malina.pos); puff(G, 0, .3, -6.4, { n: 20, size: .8, up: .8, spread: 1.6 }); await G.ui.fade(false, 500); await G.say(n % 2 ? TB.caught2 : TB.caught); G.lock--; G.ui.toast(TB.caughtTip, 7000, true); })();
}
async function nestScene(G) {
  const S = G.S, F = S.flags, a = G.area, R = G.wr, [nx, nz] = NEST; if (F.nest) return; R.on = false; R.W.forEach(w => w.reset()); R.cr.forEach(c => { c.fan.visible = false; }); setVanish(G, false); G.scared = false; hud(G); G.audio.setMood('b1hush'); await scene(G, async cam => {
    gang(G, 0, nz + 3.05, PI); cam.cut([1.9, 2.4, nz + 3.9], [nx, .7, nz], 52); cam.move([1.2, 2.2, nz + 3.0], [nx, .6, nz], 9, 48); await talk(G, TB.nest.slice(0, 1), {}); const top = [[.55, 2.3, nz + 1.9], [nx, .55, nz], 46], K = [[-.5, 1.6, nz + 1.35], [0, .95, nz + 3.1], 50]; await talk(G, TB.nest.slice(1), { shots: { wide: top, kids: K } });
    const c = makeCrow1(3.0); a.group.add(c); c.position.set(1.25, 3.4, nz - .6); G.ui.faces.b1c ||= portrait(G, c, .95, 2.6); c.rotation.y = -.45; G.audio.flap(9); let fl = 1; const h = G.tick(() => { c.userData.fold(fl ? .9 + .8 * Math.sin(G.t * 16) : 0); c.userData.head.rotation.x = .15 * Math.sin(G.t * 1.3); if (!G.shot) { c.removeFromParent(); return true; } }); void h; cam.cut([-.9, 1.5, nz + 2.6], [1.0, 1.7, nz - .3], 52); await G.tween(1.6, t => { c.position.set(lerp(2.0, 1.15, t), lerp(3.6, 1.12, t), lerp(nz - 2, nz + .35, t)); }); fl = 0; G.audio.thud(.25); const C = [[-.45, 1.65, nz + 2.35], [1.1, 1.75, nz + .35], 46]; await talk(G, TB.nest2.slice(0, 3), { shots: { wide: C, kids: K } });
    const pr = buttonGift(), hand = V3(0, 0, 0), hold = () => { G.malina.J.foreR.localToWorld(hand.set(0, -(G.malina.c.fore || .2) - .03, .05)); pr.position.copy(hand); pr.rotation.y = G.t * .5; }; let held = 1; a.group.add(pr); G.malina.basePose = { armR: [-1.15, 0, -.1], foreR: [-.55, 0, 0] }; G.tick(() => { if (!held || !G.shot) return true; hold(); }); for (let i = 0; i < 90 && (hold(), hand.y < 1); i++) await new Promise(f => requestAnimationFrame(f)); hold(); cam.cut([hand.x - .28, hand.y + .24, hand.z - .5], [hand.x, hand.y + .01, hand.z], 34); await G.say(TB.nest2.slice(3, 4)); G.walk(G.malina, .35, nz + 2.75, 1); await talk(G, TB.nest2.slice(4, 5), { shots: { M: K } }); held = 0; hold(); cam.cut(...C); { const f = pr.position.clone(); await G.tween(1, t => { pr.position.set(lerp(f.x, .98, t), lerp(f.y, 1.24, t) + .15 * Math.sin(t * PI), lerp(f.z, nz + .74, t)); pr.scale.setScalar(1 + t * .7); pr.rotation.y = -.5; }); } await talk(G, TB.nest2.slice(5, 7), { shots: { wide: [[-.25, 1.75, nz + 2.35], [1.1, 1.62, nz + .45], 46], b1c: [[-.1, 1.85, nz + 2.1], [1.12, 1.85, nz + .4], 42] } }); G.audio.right(); c.userData.head.rotation.x = .5; await talk(G, TB.nest2.slice(7), { shots: { M: K } });
    cam.cut([0, 1.3, nz + 2.2], [0, 3.0, nz + 9], 60); G.audio.caw(3); await talk(G, TB.nest3, { shots: { wide: [[.4, 1.7, nz + 1.3], [0, 1.9, nz + 9], 60], kids: K } }); G.audio.flap(18); pr.removeFromParent();
  }); G.clue('b1nest'); F.nest = 1; S.ck = 'nest'; G.brave(1); G.save(); await G.ui.fade(true, 300); G.setArea('b1wreck', 'nest'); G.area.refs.presents.visible = G.area.refs.tuck.visible = false; G.cam.yaw = PI; G.cam.snap(G.malina.pos); await G.ui.fade(false, 500); goal(G);
}

// a brass button, tied in a thread of ribbon
function buttonGift() { const g = new THREE.Group(), b = new VB(), R = tk('gloss', 0xb03a34); b.add(new THREE.LatheGeometry([[0, .006], [.026, .006], [.03, .011], [.036, .011], [.038, .005], [.036, 0], [0, 0]].map(v => new THREE.Vector2(...v)), 36), M1.brass, 0, 0, 0, H - .35); for (const s of [-1, 1]) { b.add(tube([[0, .004, .016], [s * .03, .034, .018], [s * .055, .024, .016], [s * .032, .002, .018], [0, .004, .016]], .0035, .0035, 6, 22), R); b.add(tube([[0, .004, .016], [s * .018, -.03, .022], [s * .03, -.062, .014]], .0035, .003, 6, 10), R); } b.sph(.007, R, 0, .004, .018); b.add(tube([[-.038, 0, .008], [0, .002, .014], [.038, 0, .008]], .003, .003, 6, 10), R); b.build(g); return g; }

// ---------- the snowman, face to face ----------
function baron(G, x, z, ry, pose = null) { const V = G.villain; V.root.visible = true; V.setDisguise(false); dressBaron(V); V.setFace('sleepy'); V.pos.set(x, 0, z); V.prev.copy(V.pos); V.root.rotation.y = ry; V.basePose = pose; V.setPose(null); V.lookOverride = undefined; return V; }
async function manScene(G) {
  const S = G.S, F = S.flags, a = G.area, s = snowman(G), z0 = 1.6, hd = s.userData.head; if (F.man) return; G.ui.faces.b1s ||= portrait(G, s, 1.72, 1.75); const eyeS = 1.68; let biscuit = null; await scene(G, async cam => {
    gang(G, 0, z0 - 2.4, 0); s.rotation.y = PI; const sm = [[-.55, 1.5, z0 - 1.75], [0, 1.55, z0], 42], K = [[.75, 1.4, z0 - .75], [0, .95, z0 - 2.5], 50], wide = [[3.4, 1.7, z0 - 2.9], [0, 1.05, z0 - 1.0], 48], N = { wide, kids: K, b1s: sm };
    cam.cut([.9, 1.5, z0 - 5.1], [0, 1.3, z0], 46); cam.move([.6, 1.5, z0 - 4.2], [0, 1.35, z0], 6, 42); await G.say(TB.man.slice(0, 2)); await talk(G, TB.man.slice(2, 4), { shots: { kids: K } }); cam.cut(...sm); await G.say(TB.man.slice(4, 5)); steam(G, s); await G.wait(600); await talk(G, TB.man.slice(5), { shots: N }); s.userData.pose(1.2); await talk(G, TB.man2, { shots: N });
    s.userData.pose(.2); hd.rotation.x = .35; await talk(G, TB.man3, { shots: { ...N, wide: [[-.4, 1.35, z0 - 1.35], [0, 1.4, z0], 40] } }); hd.rotation.x = 0;
    const p = G.presley, arm = s.userData.arms[0]; s.userData.pose(0); s.updateMatrixWorld(true); const tip = arm.localToWorld(V3(-.74, .1, .1)); cam.cut([1.9, 1.2, z0 - 2.3], [.55, .95, z0 - .4], 46); G.walk(p, tip.x - .05, tip.z - .62, 1.2, [tip.x - .1, z0]); await G.wait(1500); biscuit = new THREE.Group(); { const b = new VB(); b.add(new THREE.CylinderGeometry(.05, .052, .016, 26), tk('cloth', 0xb8803c, .05), 0, 0, 0, H - .3); for (let i = 0; i < 6; i++) b.sph(.006, tk('gloss', 0x3a2010), Math.cos(i * 1.7) * .028, Math.sin(i * 1.7) * .028, .01); b.build(biscuit); } a.group.add(biscuit); p.setPose('reachUp', 4); await G.tween(1.1, t => biscuit.position.set(tip.x, lerp(.72, tip.y + .04, t), lerp(tip.z - .45, tip.z - .03, t))); arm.attach(biscuit); G.tween(1.2, t => s.userData.pose(t * .55)); await G.say(TB.man4.slice(0, 1)); await talk(G, TB.man4.slice(1, 2), { shots: { P: [[-.35, 1.2, z0 - 1.25], [tip.x - .05, .82, tip.z - .62], 42] } });
    const tear = new THREE.Mesh(new THREE.SphereGeometry(.028, 16, 12), M1.ice); tear.scale.set(.8, 1.3, .8); hd.add(tear); cam.cut([-.45, 1.6, z0 - 1.05], [0, 1.68, z0], 34); G.tween(3.2, t => { tear.position.set(-.1, .24 - t * .28, .275 + Math.sin(t * PI) * .012); hd.rotation.z = Math.sin(t * 40) * .02; }); await G.say(TB.man4.slice(2)); tear.removeFromParent();
    const V = baron(G, 0, z0, PI, POSES.clasp); V.lookOverride = null; G.audio.noise && G.audio.whoosh(); cam.cut([1.5, 1.5, z0 - 2.6], [0, 1.15, z0], 46); puff(G, 0, 1.2, z0, { n: 16, size: .7, up: .8, sec: 1.6 }); const heap = new THREE.Mesh(drift(1.05, .3, 5), M1.snow); heap.position.set(0, -.02, z0); a.group.add(heap); await G.tween(2.0, t => { s.scale.set(1 + t * .5, Math.max(.05, 1 - t * .95), 1 + t * .5); heap.scale.y = Math.max(.01, t); }); s.visible = false; a.group.add(biscuit); biscuit.position.set(.16, 1.16, z0 - .4); biscuit.rotation.set(0, 0, 0); biscuit.scale.setScalar(1);
    const VS = { wide: wide, kids: K, P: [[-.55, 1.3, z0 - 1.0], [p.pos.x, .84, p.pos.z], 46], V: () => { const e = eye(V); return [[-.55, e - .05, z0 - 1.6], [0, e - .16, z0], 40]; } }; await talk(G, TB.man5.slice(0, 3), { shots: VS }); V.setFace('sly'); await talk(G, TB.man5.slice(3), { shots: VS });
    cam.cut(...K); const i = await G.ui.choice(TB.choice, TB.choices, 'Malina, what will you say?'); S.end = i ? 'out' : 'in'; await talk(G, i ? TB.chOut : TB.chIn, { shots: VS }); heap.removeFromParent();
  }); biscuit?.removeFromParent(); s.removeFromParent(); G.villain.root.visible = false; F.man = 1; G.save(); await G.ui.fade(true, 400); G.setArea('b1head', 'b1cove'); await G.ui.fade(false, 600); goal(G);
}

// ---------- midnight ----------
const ringAt = (k, r = 2.9) => { const l = LANT[k], t = Math.atan2(l[1], l[0]); return [TREE[0] + Math.cos(t) * r, TREE[1] + Math.sin(t) * r, Math.atan2(-Math.cos(t), -Math.sin(t))]; }, LANT = Object.fromEntries(['qu', 'ol', 'al', 'cl', 'lo', 'hz', 'us'].map((k, i) => { const t = i / 7 * PI * 2 + .35; return [k, [Math.cos(t), Math.sin(t)]]; }));
const START = { armL: [-.55, 0, .3], armR: [-.55, 0, -.3], foreL: [-1.75, 0, 0], foreR: [-1.75, 0, 0], torso: [-.1, 0, 0] }, startle = p => { p.pose = START; p.poseK = 10; };      // hands flying up, elbows in: in a crowd nobody hits anybody
const HOLD = { armL: [-.72, 0, -.06], armR: [-.72, 0, .06], foreL: [-.95, 0, 0], foreR: [-.95, 0, 0] };
function everybody(G) { for (const k of FR) { const [x, z, ry] = ringAt(k); place(G, k, x, z, ry); } place(G, 'nan', -2.35, -6.35, PI - .4); if (G.S.end && !G.S.flags.last) baron(G, ...(G.S.end === 'in' ? [3.0, -7.2, -2.32] : [-5.2, -9.6, 1.65]), POSES.clasp); }
const lampShot = (G, k) => { const l = G.area.refs.lanterns[k].position, d = LANT[k], [x, z] = ringAt(k), lo = eye(guest(G, k) || G.presley) - .45, hi = l.y + .35, at = (r, q) => [TREE[0] + d[0] * r - d[1] * q, TREE[1] + d[1] * r + d[0] * q], [cx, cz] = at(1.15, 1.75); return [[cx, 1.35, cz], [(x + l.x) / 2, (lo + hi) / 2, (z + l.z) / 2], clamp(2 * Math.atan((hi - lo) / 2 / 1.75) / .76 * 57.3, 46, 72)]; };
async function lightsScene(G) {
  const S = G.S, F = S.flags, a = G.area, L = a.refs.lanterns, [tx, tz] = TREE; if (F.lights) return; G.audio.setMood('b1end'); await scene(G, async cam => {
    gang(G, 0, tz + 3.9, PI); const V = G.villain; cam.cut([3.4, 1.6, -3.0], [-1, 5.5, -16], 56); cam.move([2.6, 1.7, -3.4], [0, 1.6, tz], 9, 54); G.audio.flap(16); const cr = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(), c = makeCrow1(1.7), p = present(i, .34, .26, .3); p.position.set(0, -.36, 0); g.add(c, p); g.traverse(o => { o.castShadow = false; }); a.group.add(g); const t = i / 7 * PI * 2; return { g, c, p, x: tx + Math.cos(t) * (1.0 + i % 2 * .4), z: tz + .3 + Math.sin(t) * 1.1, s: i }; });
    const fly = G.tween(6.5, (e, t) => { for (const b of cr) { const k = clamp(t * 1.7 - b.s * .09, 0, 1), q = 1 - (1 - k) ** 2; b.g.position.set(lerp(14 - b.s * 1.6, b.x, q), lerp(8 + b.s % 3, .45, q) + Math.sin(k * PI) * 1.2, lerp(16 + b.s, b.z, q)); b.g.rotation.y = Math.atan2(b.x - 14, b.z - 16); b.c.userData.fold(1 + .9 * Math.sin(t * 90 + b.s)); } }); await G.say(TB.lights.slice(0, 1)); await fly; a.refs.presents.visible = true; for (const b of cr) b.p.visible = false; cr.forEach(b => { b.c.userData.fold(0); });
    G.tween(3, (e, t) => { for (const b of cr) { b.g.position.y = .45 + e * (4 + b.s % 3); b.g.position.x = b.x * (1 + e * 1.5); b.c.userData.fold(t < 1 ? 1 + .9 * Math.sin(t * 60) : 0); } if (t >= 1) cr.forEach(b => b.g.removeFromParent()); }); const C = {}; for (const k of [...FR, 'nan']) { const p = guest(G, k), e = eye(p), ry = p.root.rotation.y; C[k] = [[p.pos.x + Math.sin(ry + .45) * 1.3, e + .02, p.pos.z + Math.cos(ry + .45) * 1.3], [p.pos.x, e - .13, p.pos.z], 44]; } C.wide = [[3.2, 2.2, -3.0], [0, 1.2, tz], 54]; for (const k of [...FR, 'nan']) { const [c] = C[k]; guest(G, k).lookOverride = { x: c[0], y: c[1], z: c[2] }; } await talk(G, TB.lights.slice(1), { shots: C });
    G.audio.right(); const boxes = FR.map((k, i) => { const p = guest(G, k), b = present(i, .26, .2, .22), h = [V3(), V3()]; a.group.add(b); if (p.J) { p.pose = HOLD; p.poseK = 9; } else p.setPose('offer', 60);        // each holds a present, and the present goes where the hands go
      const put = () => { const ry = p.root.rotation.y; if (p.J) { h.forEach((q, j) => p.J[j ? 'foreR' : 'foreL'].localToWorld(q.set(0, -p.c.fore - .01, 0))); const w = h[0].distanceTo(h[1]), s = clamp((w - .045 * (p.c.s || 1)) / .26, .55, 1.3); b.scale.setScalar(s); b.position.copy(h[0]).add(h[1]).multiplyScalar(.5); b.position.x += Math.sin(ry) * .075 * s; b.position.z += Math.cos(ry) * .075 * s; b.position.y -= .1 * s; } else b.position.set(p.pos.x + Math.sin(ry) * .34, .74, p.pos.z + Math.cos(ry) * .34); b.rotation.y = ry; }; G.tick(() => { if (b.parent) put(); }); put(); return b; }); await G.wait(500);
    await talk(G, TB.opened, { shots: C }); boxes.forEach(b => b.removeFromParent()); for (const k of FR) guest(G, k).setPose(null); void V; for (const k of [...FR, 'nan']) guest(G, k).lookOverride = undefined;
    for (const [i, k] of FR.entries()) { cam.cut(...lampShot(G, k)); guest(G, k).setPose?.('reachUp', 9); G.audio.bell?.(.12); if (G.audio.ok) G.audio.box([62, 66, 69, 71, 74, 78][i], G.audio.now, 1.6, .28); G.tween(1.3, t => L[k].userData.lit(t + .25 * Math.sin(t * PI))); await G.wait(500); await G.say(TB.lit[k]); guest(G, k).setPose?.(null); }
  }); F.lights = 1; for (const k of FR) L[k].userData.lit(1); G.save(); act(G, ...TREEACT, 'Light your own lantern', () => oursScene(G), { r: 2.2, when: () => !F.ours }); goal(G);
}
function ships(G, a, k) {                                                            // the Grey Heron with every lamp lit, and a small boat that will not stop blinking
  const g = a.ships ||= (() => { const q = new THREE.Group(), all = [], pt = (x, y, z, s, c) => all.push([x, y, z, s, c, 1]); const X = 13, Z = -62; for (let i = 0; i <= 10; i++) pt(X + i * 1.05 - 5.2, 1.0 + Math.abs(i - 5) ** 2 * .035, Z, 1.0, 0xffc070); for (const [mx, h] of [[-3, 6], [0, 7.6], [3, 5.6]]) for (let i = 1; i < 6; i++) { pt(X + mx + i * .42, 1.2 + (h - 1) * (1 - i / 6), Z, .75, 0xffd890); pt(X + mx - i * .42, 1.2 + (h - 1) * (1 - i / 6), Z, .75, 0xffd890); } const hs = new THREE.Shape(); [[-6.6, 2.1], [-5.9, .1], [-4.6, -.8], [4.4, -.8], [5.6, .2], [8.4, 2.3], [6.2, 1.5], [3.4, .95], [0, .8], [-3.8, 1.0], [-5.0, 1.75]].forEach(([x, y], i) => hs[i ? 'lineTo' : 'moveTo'](x, y)); const dark = new THREE.MeshBasicMaterial({ color: 0x0a1020, fog: false, side: THREE.DoubleSide }), hull1 = new THREE.Mesh(new THREE.ShapeGeometry(hs), dark); for (const [mx, h] of [[-3, 6], [0, 7.6], [3, 5.6]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.13, h + .3), dark); m.position.set(X + mx, h / 2 + .5, Z - .15); q.add(m); } hull1.position.set(X, .1, Z - .2); q.add(hull1); q.add(glows(all)); q.add(q.userData.b = glows([[-15, 1.2, -58, 1.7, 0xfff0c0, 1]])); a.group.add(q); return q; })(); g.visible = k > 0;
  G.tick(() => { g.userData.b.material.opacity = Math.sin(G.t * 17) * Math.sin(G.t * 7) > 0 ? 1 : .1; });
}
async function oursScene(G) {
  const S = G.S, F = S.flags, a = G.area, [tx, tz] = TREE; if (F.ours) return; await scene(G, async cam => {
    const d = LANT.us, [x, z, ry] = ringAt('us', 3.0), l = a.refs.lanterns.us.position; mark(G, 0, x, z, ry); mark(G, 1, x - d[1] * .6, z + d[0] * .6, ry); mark(G, 2, x + d[1] * .5, z - d[0] * .5, ry); for (const p of G.party) p.lookOverride = { x: l.x, y: l.y, z: l.z }; const shot = lampShot(G, 'us'); await talk(G, TB.ours.slice(0, 2), { shots: { kids: shot } }); G.malina.setPose('reachUp', 7); G.audio.box?.(81, G.audio.now, 2, .3); G.audio.bell?.(.2); G.tween(1.6, t => a.refs.lanterns.us.userData.lit(t)); await G.say(TB.ours.slice(2)); for (const s of a.refs.small) s.material.emissiveIntensity = 1.1; G.malina.setPose(null);
    for (const p of G.party) p.lookOverride = { x: 0, y: 9, z: -30 }; cam.cut([.9, 1.25, -2.2], [0, 2.7, tz], 62); await G.say(TB.sky.slice(0, 1)); G.audio.glass?.(74, G.audio.now, 4, .12); const up = G.tween(7, t => { G.aurora = t; a.refs.sky.userData.set('night', t); }); cam.move([.5, 1.3, -1.2], [0, 6.2, -14], 6, 68); await G.wait(1200); guest(G, 'qu')?.setPose('point'); guest(G, 'al')?.setPose('cheer'); await G.say(TB.sky.slice(1, 2)); await up; gang(G, 0, tz + 4.6, PI); G.presley.setPose('cheer', 3); await talk(G, TB.sky.slice(2, 4), { shots: { kids: [[-.6, 1.05, tz + 2.6], [.05, 1.0, tz + 4.7], 50] } }); ships(G, a, 1); cam.cut([1.5, 3.2, -25], [6, 3.0, -60], 44); cam.move([.4, 3.6, -26.5], [2, 3.4, -60], 9, 46); await G.say(TB.sky.slice(4)); await G.wait(900);
  }); F.ours = 1; G.save(); await G.ui.fade(true, 300); G.setArea('b1head', 'tree'); await G.ui.fade(false, 500); goal(G);
}
const SIT = { legL: [-1.45, .12, 0], legR: [-1.45, -.12, 0], shinL: [1.4, 0, 0], shinR: [1.4, 0, 0], armL: [-.7, 0, .1], armR: [-.9, 0, -.1], foreL: [-1.0, 0, 0], foreR: [-1.35, 0, 0], bodyY: -.42 };
function cakeInto(b) { const L = (m, pts, n = 44) => b.add(new THREE.LatheGeometry(pts.map(v => new THREE.Vector2(...v)), n), m), W = tk('cloth', 0xd8d0c0, .08); L(tk('gloss', 0xb8b0a0), [[0, 0], [.19, 0], [.195, .01], [0, .012]]); L(tk('cloth', 0x6a3c20, .1), [[0, .012], [.14, .012], [.145, .02], [.145, .1], [.138, .11], [0, .11]]); L(W, [[.146, .085], [.15, .105], [.14, .122], [0, .126]]); for (let i = 0; i < 16; i++) { const t = i / 16 * PI * 2; b.add(lump(.014, i, .1, 10), W, Math.cos(t) * .147, .08 - (i % 3) * .014, Math.sin(t) * .147, 0, 0, 0, 1, 1.8, .7); b.sph(.009, tk('gloss', 0xa02428), Math.cos(t) * .118, .13, Math.sin(t) * .118, 1, 1, 1, 12); } }
const sat = V => V.root.position.y + (V.J.head.getWorldPosition(V3()).y - V.pos.y > 1.45 ? eye(V) - .42 * (V.c.s || 1) : eye(V));      // his eyes, once he is sitting down
function feast(G, a) {                                                               // the whole party, carried out into the snow
  const f = a.feast ||= (() => { const g = new THREE.Group(), b = new VB(), fake = { solids: [], group: g, lights: [], billboards: [] }, T1 = table(fake, b, -1.5, -6.35, .5, 1.5, .8, .74, M1.woodL); cakeInto(T1.sub(0, .004, 0)); for (const [x, z] of [[-.5, .2], [.5, .2], [-.5, -.2], [.48, -.22]]) plate(T1, x, .002, z, .1); lanternGeo(T1, .6, 0, 0, 1, M1.brass); stool(fake, b, -.2, -5.2); stool(fake, b, -3.0, -5.4); b.cyl(.19, .16, .36, M1.tin, -2.55, .18, -7.35, 0, 0, 32); b.add(new THREE.TorusGeometry(.19, .012, 8, 36), M1.tin, -2.55, .36, -7.35, H); b.build(g); const pool = lightPool(0xffb060, 2.4, .3); pool.position.set(-1.5, .05, -6.35); g.add(pool); for (const m of g.children) if (m.material.name) m.castShadow = m.material.name === 'b1wood'; a.group.add(g); thin(g, walkable); g.userData.light = { x: -1.3, y: 1.15, z: -6.2, color: 0xffb868, intensity: 7, dist: 8, decay: 1.4 }; return g; })(); f.visible = true; if (!a.lights.includes(f.userData.light)) a.lights.push(f.userData.light);
}
async function lastScene(G) {
  const S = G.S, F = S.flags, a = G.area, inn = S.end === 'in', V = baron(G, 0, 0, 0); if (F.last) return; G.audio.setMood('b1end'); await scene(G, async cam => {
    const cat = a.refs.cat, slice = new THREE.Group(); { const b = new VB(); plate(b, 0, 0, 0, .1); b.add(new THREE.CylinderGeometry(.11, .11, .08, 12, 1, false, 0, .7), tk('cloth', 0x6a3c20, .1), -.03, .055, -.05); b.add(new THREE.CylinderGeometry(.112, .112, .014, 12, 1, false, 0, .7), tk('cloth', 0xd8d0c0, .08), -.03, .1, -.05); b.build(slice); } a.group.add(slice);
    if (inn) {
      cot(G, 'nan', ...FR); baron(G, -.95, 2.55, 2.5, SIT); const st = new THREE.Group(), b = new VB(); stool({ solids: [], group: st }, b, -.95, 2.5, M1.wood, .46, .19); b.build(st); a.group.add(st); const c0 = cat.position.clone(), r0 = cat.rotation.y; cat.position.set(-.8, .58, 2.28); cat.rotation.y = 2.4; gang(G, .55, 2.9, PI + .5, .55); G.face(G.presley, -.95, 2.55); slice.position.set(-.55, .98, 2.2); const C = COTSHOT(G); C.wide = [[1.7, 1.9, 4.1], [-.5, .9, .8], 62]; const e = sat(V); C.V = [[.1, e + .02, 1.45], [-.95, e - .16, 2.55], 46]; C.P = [[-.35, 1.15, 1.75], [G.presley.pos.x, .8, G.presley.pos.z], 44]; cam.cut(...C.wide); await G.wait(700); await talk(G, TB.lastIn, { shots: C });
      cam.cut(...C.wide); await G.wait(500); S.photo = photo(G); G.save(); await G.wait(1400); cat.position.copy(c0); cat.rotation.y = r0; st.removeFromParent();
    } else {
      feast(G, a); everybody(G); const spot = { nan: [-3.35, -5.5, 1.8], qu: [.45, -7.65, -1.0], ol: [.2, -6.2, -1.5], al: [-.45, -4.9, -2.4], cl: [-2.35, -4.55, 2.75], lo: [-3.95, -6.65, 1.4], hz: [1.2, -6.4, -1.6] }; for (const k in spot) place(G, k, ...spot[k]); baron(G, -2.55, -7.3, .95, SIT); mark(G, 0, -1.15, -7.55, -1.4); mark(G, 1, -.55, -8.05, -1.2); mark(G, 2, -1.6, -7.85, -1.1); slice.position.set(-2.15, .95, -6.95); const cr = [-.42, .42].map((q, i) => { const c = makeCrow1(1.25); c.position.set(-2.55 + Math.cos(.95) * q, 1.42, -7.3 - Math.sin(.95) * q); c.rotation.y = .95; a.group.add(c); return c; });
      const e = sat(V), C = { wide: [[1.7, 1.9, -2.7], [-1.6, 1.15, -7.0], 56], V: [[-1.45, e + .05, -6.15], [-2.55, e - .2, -7.3], 46], nan: [[-1.8, 1.55, -6.2], [-3.3, 1.35, -5.6], 44], P: [[-1.82, .93, -7.13], [-1.62, .74, -7.85], 46] }; cam.cut(...C.wide); await G.wait(700); await talk(G, TB.lastOut, { shots: C }); cam.cut(...C.wide); await G.wait(500); S.photo = photo(G); G.save(); await G.wait(1400); cr.forEach(c => c.removeFromParent());
    } slice.removeFromParent(); await G.ui.fade(true, 900);
  }); V.root.visible = false; for (const k of [...FR, 'nan']) { const p = guest(G, k); if (p) p.root.visible = false; } F.last = 1; S.ck = null; G.save(); G.setArea('b1head', 'tree'); await G.wait(500); await G.ui.fade(false, 1600); await dawnScene(G);
}
// a snapshot of the last party, for the page at the end
function photo(G) { try { const r = G.renderer, c = document.createElement('canvas'), w = 420, h = 260; c.width = w; c.height = h; r.render(G.scene, G.camera); const s = r.domElement, k = Math.max(w / s.width, h / s.height); c.getContext('2d').drawImage(s, (w - s.width * k) / 2, (h - s.height * k) / 2, s.width * k, s.height * k); return c.toDataURL('image/jpeg', .72); } catch { return null; } }
function dawnSet(G) {
  const a = G.area, F = G.S.flags; if (a.feast) a.feast.visible = false; for (const k in a.refs.lanterns) a.refs.lanterns[k].userData.lit(.35); if (a.ships) a.ships.visible = false; const p = a.parcel ||= (() => { const g = new THREE.Group(), b = new VB(); b.add(new THREE.BoxGeometry(.42, .26, .34), tk('cloth', 0x9a7a4c, .3), 0, .13, 0); for (const r of [0, 1]) b.add(tube([[r ? 0 : -.215, .13, r ? -.175 : 0], [r ? 0 : -.21, .268, r ? -.17 : 0], [0, .27, 0], [r ? 0 : .21, .268, r ? .17 : 0], [r ? 0 : .215, .13, r ? .175 : 0]], .006, .006, 6, 18), M1.rope); b.add(rbox(.15, .004, .09), M1.paper, .1, .28, .09, .1, .3, 0); b.build(g); g.add(contact(.42, .34, .5)); g.position.set(PARCEL[0], .02, PARCEL[1] - .6); g.rotation.y = -.3; a.group.add(g); return g; })(); p.visible = true;
  const r = a.remains ||= (() => { const g = new THREE.Group(), b = new VB(); b.add(drift(.85, .24, 6), M1.snow, 0, -.03, 0); b.add(tube([[.02, .19, .22], [.09, .185, .34], [.16, .15, .45]], .04, .014, 14, 10), M1.carrot); b.add(new THREE.LatheGeometry([[0, .24], [.15, .24], [.165, .22], [.155, .05], [.27, .01], [.25, 0], [.16, .004]].map(v => new THREE.Vector2(...v)), 40), tk('cloth', 0x23202a, .1), -.2, .21, -.05, .25, 0, .3); for (let i = 0; i < 3; i++) b.add(lump(.036, i * 9, .3, 14), M1.coal, .24 - i * .1, .225, -.12 + i * .05); b.build(g); g.position.set(-2.45, .02, -6.9); a.group.add(g); return g; })(); r.visible = true;
  if (!F.parcel) act(G, ...PARCEL, 'Look at the parcel', () => parcelScene(G), { r: 1.6 });
}
async function dawnScene(G) { const S = G.S, r = G.area.remains.position; await scene(G, async cam => { gang(G, 0, -5.4, PI); cam.cut([6, 4.5, 1], [-2, 2, -14], 52); cam.move([4.4, 3.2, -1.2], [-1, 1.7, -12], 9, 50); await G.say(TB.dawn.slice(0, 1)); cam.cut([r.x + 1.3, 1.2, r.z + 1.5], [r.x, .15, r.z], 44); await G.say(TB.dawn.slice(1, 2)); await talk(G, TB.dawn.slice(2), { shots: { M: [[-.6, 1.35, -7.9], [.05, 1.0, -5.4], 46] } }); }); void S; goal(G); }
async function parcelScene(G) {
  const F = G.S.flags, a = G.area, p = a.parcel.position; await scene(G, async cam => { gang(G, p.x, p.z + 1.25, PI, .55); cam.cut([p.x + .55, 1.15, p.z + .95], [p.x, .2, p.z], 36); await G.say(TB.parcel.slice(0, 1)); G.audio.clunk?.(); const g = new THREE.Group(), b = new VB(); [0xb04a40, 0x4a7a74, 0xc8a040].forEach((c, i) => { for (const s of [-1, 1]) mitten(b, (i - 1) * .145 - .012, .272, s * .078 + .02, [.12, -.1, .06][i] * s, c); }); mitten.thumb(b, -.062, .292, .098, -.6, 0x4a7a74); for (let i = 0; i < 9; i++) { const t = -1.9 + i * .47; mitten.thumb(b, .133 + Math.sin(t) * .05, .292, .095 + Math.cos(t) * .068, t, 0xc8a040, .62); } b.build(g); a.parcel.add(g); g.scale.setScalar(.2); G.tween(.8, t => { g.scale.setScalar(.2 + .8 * t); g.position.y = Math.sin(t * PI) * .15; }); G.audio.right(); G.presley.setPose('cheer', 2);
    const K = [[p.x - .5, 1.25, p.z - .85], [p.x, .92, p.z + 1.25], 48], M = [[p.x + .3, .85, p.z + .65], [p.x, .3, p.z], 38]; await talk(G, TB.parcel.slice(1, 2), { shots: { P: K } }); await talk(G, TB.parcel.slice(2, 4), { shots: { M, L: K } }); cam.cut([2.6, 1.7, -3.2], [p.x, .8, p.z + .6], 50); cam.move([3.4, 2.4, -1.8], [0, 1.6, -10], 12, 52); G.party.forEach((q, i) => { for (const S of ['L', 'R']) { const m = new THREE.Group(), mb = new VB(); mitten(mb, 0, 0, 0, 0, [0x4a7a74, 0xb04a40, 0xc8a040][i], 0); mb.build(m); m.rotation.x = H; m.position.set(0, -(q.c.fore || .2) - .01, .02); m.scale.setScalar(i === 2 ? .85 : 1); q.J['fore' + S].add(m); } q.setPose('cheer', 2.5); }); g.visible = false; await G.say(TB.parcel.slice(4)); }); F.parcel = 1; await showComplete(G);
}
export async function showComplete(G) {
  const S = G.S, ui = G.ui; S.done = true; G.clue('b1end'); G.save(); G.lock++; G.audio.bed('wind', 0); ui.cine(false); ui.hud(false); G.audio.setMood('complete');
  await ui.complete(S, Math.max(1, Math.round(S.t / 60)), { c: TB.complete, clue: 'b1end', extra: `<div><b>6/6</b>presents made</div><div><b>${S.opened.length}/${OPENS}</b>things opened</div>${S.catches ? `<div><b>${S.catches}</b>snowdrifts</div>` : ''}${S.photo ? `<img class="b1photo" src="${S.photo}" alt="">` : ''}` }); try { localStorage.removeItem('tt-save-b1'); } catch { /* nothing to clear */ } location.reload();
}

// ---------- what the parts look like in your hand ----------
const J = fn => (p, sh, g) => { mats1(); const b = new VB(), q = new THREE.Group(); fn(b); b.build(q, { cast: false }); g.add(q); };
Object.assign(JUNKMESH, {
  b1lid: J(b => { b.cyl(.1, .1, .02, M1.tin, 0, 0, 0, H, 0, 40); b.add(new THREE.TorusGeometry(.1, .008, 8, 40), M1.tin); b.add(new THREE.TorusGeometry(.06, .004, 6, 36), tk('gloss', 0x9a3430), 0, 0, .011); }),
  b1wool: J(b => yarn(b, 0xb03028, 0, 0, 0, .1)), b1pillow: J(b => pillow(b, wool(0xc8a040, .2), 0, -.05, 0, .3, .32, .24, .11)), b1shell: J(b => shellInto(b.sub(0, 0, 0, 0, 2.1))),
  b1comb: J(b => { b.add(rbox(.24, .03, .02), M1.brass, 0, .06, 0); for (let i = 0; i < 15; i++) b.add(rbox(.011, .11 - i * .003, .006), M1.tin, -.105 + i * .015, -.005 + i * .0015, 0); }),
  b1velvet: J(b => { for (let i = 0; i < 3; i++) b.add(lump(.1, i, .22, 22), tk('cloth', 0x5a2450, .1), (i - 1) * .06, i % 2 * .03, 0, 0, i, 0, 1, .45, .9); b.add(tube([[-.13, .02, .07], [0, .06, .09], [.13, .02, .07]], .006, .006, 6), tk('gloss', 0xc8a040)); }),
  b1pebbles: J(b => { for (let i = 0; i < 7; i++) b.add(lump(rr(.03, .045), i, .14, 16), M1.pebble ||= glowMat(0x8affd0, 1.25), Math.cos(i * .9) * .065 * (i ? 1 : 0), i % 2 * .03 - .03, Math.sin(i * .9) * .065 * (i ? 1 : 0), 0, i, 0, 1.2, .7, 1); }),
  b1twine: J(b => { for (let i = 0; i < 5; i++) b.add(new THREE.TorusGeometry(.085 + (i % 2) * .008, .013, 8, 34), M1.rope, 0, (i - 2) * .021, 0, H, 0, 0); b.add(tube([[.09, 0, 0], [.14, -.03, .04], [.15, -.08, .02]], .01, .008, 7), M1.rope); }),
  b1spoon: J(b => { b.add(tube([[0, -.17, 0], [0, 0, .004], [0, .12, 0]], .01, .012, 12, 10), M1.wood); b.sph(.045, M1.wood, 0, .16, 0, .85, 1.3, .32, 22); }),
  b1elastic: J(b => { for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(.045, .012, 10, 28), tk('gloss', 0x2a6a8a), s * .055, 0, .05, 0, s * .2, 0, 1.1, .85, 1); b.add(tube([[-.1, 0, .04], [-.14, .01, -.03], [0, .03, -.1], [.14, .01, -.03], [.1, 0, .04]], .009, .009, 8, 26), tk('cloth', 0x24242c, .05)); b.add(rbox(.03, .012, .012), tk('gloss', 0x2a6a8a), 0, .01, .055); }),
});
