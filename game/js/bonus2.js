// bonus2.js — "Presley’s Night Out", the second bonus chapter. For one night you play as the baby.
// The game always treats G.malina as the player and G.louis / G.presley as the two who follow. Here those three places belong to
// Presley, Glim (a newly hatched, glowing thing) and Alia. The real Malina and Louis are in bed. Or at least, one of them is.
//   Sneaking: Great-Aunt Ottilie only sees a light (PEEKABOO: Glim goes dark for ten seconds); sleepwalking Malina only hears footsteps.
//   Every step of the story is a flag in S.flags, in the order of ORDER; WHERE says exactly where each one happens.
import * as THREE from 'three';
import { TB as T } from './b2story.js';
import * as A2 from './b2areas.js';
import * as P2 from './b2people.js';
import * as U from './b2ui.js';
import { FX } from './b2music.js';
import { NAMES } from './story.js';
import { makeAlia } from './people7.js';
import { POSES } from './characters.js';
import { watcher, listener } from './sneak.js';
import { polishCast, bakeEnv, film, preload } from './look.js';
import { additive, TEX, damp } from './gfx.js';
export { BUILD, CEIL } from './b2areas.js';
const { POND, TREE, CAN, GRATE, PIPEY, TIN, HILL } = A2, PI = Math.PI, H = PI / 2, EGG = [1.0, -5.35];
void POND; void CAN; void HILL;

export const TABS = [], END = ['b2nursery', 'home'];
export const fresh = prev => ({ v: 1, area: 'b2nursery', spawn: 'start', flags: {}, words: [...(prev?.words || [])], clues: [...(prev?.clues || [])], junk: [], gadgets: [...(prev?.gadgets || [])], heart: 1, t: 0, done: false, hops: 3, opened: [], signs: [], visited: ['b2nursery'], tale: [], foods: [], catches: 0, byO: 0, byM: 0 });
const has = (G, k) => !!G.S.flags[k], say = async (G, lines) => { if (!lines.length) return; await G.say(lines); for (const l of lines) for (const m of l[1].matchAll(/<b>([A-Za-z]+)/g)) G.teach(m[1].toLowerCase()); };

// ================= the way through the story =================
export const ORDER = ['cot', 'egg', 'bottle', 'hatch', 'alia', 'flap', 'jungle', 'frog', 'can', 'frog2', 'tree', 'dark', 'grate', 'kitchen', 'mouse', 'tin', 'cupboard', 'feed', 'hurry', 'post', 'blip1', 'blip2', 'lost', 'star', 'song', 'door', 'under', 'lamp', 'chair', 'book', 'hill', 'tale', 'sleep'];
export const next = G => ORDER.find(k => !G.S.flags[k]) || 'sleep';
const N1 = 'b2nursery', J1 = 'b2jungle', P1 = 'b2pipes', K1 = 'b2kitchen', L1 = 'b2loft', U1 = 'b2under', DOOR = [TREE[0], TREE[1] + 2.75];
const LEFT = A2.LEFT, BLIP = [PIPEY.twinkle, [-.35, -8.75], [-4.85, -15.7]], blipAt = F => BLIP[!F.blip1 ? 0 : !F.blip2 ? 1 : 2];
const WHERE = {
  cot: [N1, 2.3, -6.15, '🎀'], egg: [N1, EGG[0], EGG[1] - .75, '🥚'], bottle: [N1, -3.3, -1.05, '♨️'], hatch: [N1, EGG[0], EGG[1] - .75, '🥚'], alia: [N1, .5, -7.65, '🧺'], flap: [N1, -1, -.75, '🚪'], jungle: [N1, -1, -.75, '🚪'],
  frog: [J1, -2.9, -11.25, '🐸'], can: [J1, 5.95, -9.6, '🪣'], frog2: [J1, -2.9, -11.25, '🐸'], tree: [J1, ...DOOR, '🌳'], dark: [J1, ...DOOR, '🙈'], grate: [J1, GRATE[0] + 1.15, GRATE[1], '🕳️'],
  kitchen: [P1, 5.85, -8.55, '🍪'], mouse: [K1, 3.45, -5.2, '🐭'], tin: [K1, 2.05, -7.55, '🍪'], cupboard: [K1, .7, -10.15, '🚪'], feed: [K1, .3, -5.0, '🍯'],
  hurry: [P1, PIPEY.snail[0] - .75, PIPEY.snail[1], '🐌'], post: [L1, 0, -4.45, '✉️'], blip1: [P1, PIPEY.twinkle[0] - .1, PIPEY.twinkle[1] + .75, '✨'], blip2: [P1, .2, -8.05, '✨'], lost: [P1, -4.35, -15.15, '✨'], star: [L1, 0, -4.45, '⭐'], song: [L1, 0, -7.45, '🎵'],
  door: [J1, ...DOOR, '🌳'], under: [J1, ...DOOR, '⬇️'], lamp: [U1, LEFT.lamp[0] - .7, LEFT.lamp[1], '🏮'], chair: [U1, LEFT.chair[0] + .75, LEFT.chair[1], '🪑'], book: [U1, LEFT.book[0] - .75, LEFT.book[1], '📖'], hill: [U1, 0, -16.7, '⛰️'], tale: [U1, 0, -16.7, '📖'], sleep: [N1, 1.35, -6.6, '🛏️'],
};
const LINKS = { [N1]: [J1], [J1]: [N1, P1, U1], [P1]: [J1, K1, L1], [K1]: [P1], [L1]: [P1], [U1]: [J1] };
const hopTo = (from, to) => { const prev = { [from]: null }, q = [from]; while (q.length) { const r = q.shift(); if (r === to) break; for (const n of LINKS[r]) if (!(n in prev)) { prev[n] = r; q.push(n); } } let r = to; while (prev[r] && prev[r] !== from) r = prev[r]; return r; };
export const hint = G => T.hints[next(G)];
export function clue(G) {
  const k = next(G), [ar, x, z, icon] = WHERE[k], here = G.area.id, text = T.goals[k]; G.malina.setPose('cheer', 9); G.b2.cheer = 1.1;
  if (ar === here) return { icon, text, x, z }; const to = hopTo(here, ar), d = G.area.doors.find(d => d.to === to); return { icon, text: `${text} First, ${T.arrow[to].replace(/^./, c => c.toLowerCase())}: ${T.goTo}.`, x: d.x, z: d.z };
}
const goal = G => G.ui.setGoal(T.goals[next(G)]);
const done = (G, ...ks) => { for (const k of ks) G.S.flags[k] = 1; G.save(); goal(G); hud(G); };
const gadget = (G, k) => { if (!G.S.gadgets.includes(k)) { G.S.gadgets.push(k); G.ui.btn.book.classList.add('new'); G.save(); } };
export function onLouis(G) { if (has(G, 'alia') && !has(G, 'tale')) G.run(async () => { wave(G, G.b2.A); G.b2.cheer = 1.1; G.audio.sniff?.(); await say(G, [['al', hint(G)]]); }); return true; }

// ================= the cast =================
const VOICES = { al: [1.45, 1.05], O: [1.02, .97], b2gl: [1.75, 1.08], b2fg: [.62, .9], b2ec: [1.0, 1.15], b2mo: [1.6, 1.22], b2sn: [1.12, 1.3], b2lz: [1.2, .84], b2bl: [1.85, 1.15], b2mm: [.4, .68] };
const RINGS = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 176"><rect width="176" height="176" fill="#1c3a3a"/><g fill="none" stroke="#9fe8d8" stroke-linecap="round"><path d="M52 60q26 28 0 56" stroke-width="10"/><path d="M80 42q46 46 0 92" stroke-width="8" opacity=".75"/><path d="M108 26q66 62 0 124" stroke-width="6" opacity=".5"/><path d="M134 14q84 74 0 148" stroke-width="4" opacity=".3"/></g></svg>');
export async function prepare(G) {
  await preload('wool_boucle', 'forest_ground_04', 'mossy_rock', 'bark_brown_02', 'old_wood_floor', 'wood_table_001', 'plastered_wall_04', 'knitted_fleece'); if (G.b2) return;
  polishCast(G); const M = G.malina, L = G.louis, P = G.presley, A = makeAlia(), gl = P2.makeGlim(1.15), b = G.b2 = { M, L, P, A, gl, cast: {}, hold: 0, peek: 0, rest: 0, idle: 0, crawl: 0, sees: 0 };
  { const old = M.root.children[0], coat = G.presley.root; void old; let cloth; coat.traverse(o => { if (o.isMesh && o.material.vertexColors && o.material.sheen) cloth ||= o.material; }); if (cloth) A.root.traverse(o => { if (o.isMesh && o.material.vertexColors && o.material.roughness > .8 && o.material !== cloth) o.material = cloth; }); }
  for (const p of [M, L]) { p.root.removeFromParent(); p.root.visible = false; p.onStep = null; }
  G.malina = P; G.louis = gl; G.presley = A; P2.aliaHair(A); [P, gl, A, M, L].forEach(p => P2.thrift(p)); G.party = [P, gl, A]; for (const p of [gl, A]) { G.scene.add(p.root); p.prev = new THREE.Vector3(); p.root.visible = false; } A.setGlow = k => P.setGlow(k);
  P.onStep = () => FX.pat(G.audio, b.crawl > .5 ? .55 : 1); G.faceOf(A, 'al'); face(G, gl, [.3, .5, 1.05], [0, .29, .08], 26); G.ui.faces.b2ec = RINGS; G.ui.voices = VOICES;
  G.ui.onLine = who => { b.talk = who; if (who === 'b2fg' && b.cast.frog) { b.cast.frog.croak = 1.1; FX.croak(G.audio, .8); } if (who === 'b2ec') FX.croak(G.audio, .3, .35); if (who === 'b2gl') FX.peep(G.audio); if (who === 'b2mo') FX.peep(G.audio, .5); if (who === 'b2bl') FX.peep(G.audio, .9); if (who === 'b2mm') FX.big(G.audio); };
  G.ui.btn.louis.innerHTML = 'Alia<small>sniff out a hint</small>';
}
function face(G, p, cam, look, fov, bg = 0x1c2a2a, key = p.key) { if (G.ui.faces[key]) return; for (let i = 0; i < 6; i++) p.update(.1, 0, null); const v = p.root.visible, y = p.root.position.clone(), r = p.root.rotation.y; p.root.visible = true; p.root.position.set(0, 0, 0); p.root.rotation.y = 0; G.ui.faces[key] = G.thumb(p.root, cam, look, fov, bg); p.root.visible = v; p.root.position.copy(y); p.root.rotation.y = r; }
const MAKE = {
  beat: t => { const k = t % 2.4; return k < .35 || (k > .65 && k < 1.0) ? 1 : .03; },
  frog: () => P2.makeFrog(), mouse: () => P2.makeMouse(), snail: () => P2.makeSnail(), O: () => P2.makeOttilie(), nurse: () => { const p = P2.starLizard({ s: 1.5, nurse: true, hue: 0xffd8a0 }); p.key = 'b2lz'; return p; }, blip: () => { const p = P2.starLizard({ s: 1.05, hue: 0xfff0a0 }); p.key = 'b2bl'; p.beat = MAKE.beat; return p; },
};
const FACE = { frog: [[.22, .42, 1.15], [0, .2, .05], 27], mouse: [[.3, .5, 1.2], [0, .28, .05], 25], snail: [[.5, .35, 1.1], [0, .16, .05], 28], nurse: [[.35, .3, .9], [0, .1, .05], 30], blip: [[.3, .35, .7], [0, .06, .03], 28] };
function cast(G, k, x, y, z, ry = 0) { const C = G.b2.cast, p = C[k] ||= P2.thrift(MAKE[k]()); if (k === 'O') G.faceOf(p, 'O'); else if (FACE[k]) face(G, p, ...FACE[k]); if (!G.npcs.includes(p)) G.addNpc(p); p.root.visible = true; p.go = null; p.setPose(null); p.basePose = null; p.lookOverride = undefined; p.root.rotation.set(0, ry, 0); p.pos.set(x, y, z); p.prev.copy(p.pos); return p; }
const gone = p => { if (p) p.root.visible = false; };
function sibling(G, p, s, x, z, ry) { p.root.scale.setScalar((p.c.s || 1) * s); if (!G.npcs.includes(p)) G.addNpc(p); p.root.visible = true; p.go = null; p.setPose(null); p.basePose = null; p.lookOverride = undefined; p.root.rotation.set(0, ry, 0); p.pos.set(x, 0, z); p.prev.copy(p.pos); p.lid = p.c.lid ?? -.75; p.blob.visible = true; return p; }
function inBed(G, p, x, z) { sibling(G, p, 1.25, x, z, 0); p.root.rotation.x = -H; p.pos.y = 1.28; p.blob.visible = false; p.setFace('sleepy'); p.lid = 1.0; p.lookOverride = null; p.basePose = { armL: [0, 0, .1], armR: [0, 0, -.1], head: [.1, .1, 0] }; return p; }
let hat; const colander = () => hat ||= (() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: .28, metalness: .9, side: THREE.DoubleSide }), c = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#000'; for (let i = 0; i < 8; i++) for (let j = 1; j < 7; j++) { q.beginPath(); q.arc(i * 32 + (j % 2) * 16 + 8, j * 34, 7, 0, 7); q.fill(); } return c; })()); m.alphaMap = c; m.alphaTest = .5; const o = new THREE.Mesh(new THREE.SphereGeometry(.2, 48, 24, 0, PI * 2, 0, H), m); o.scale.y = .85; g.add(o); const s = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: .22, metalness: .95 }), r = new THREE.Mesh(new THREE.TorusGeometry(.205, .013, 12, 56), s); r.rotation.x = H; g.add(r); for (const k of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.045, .011, 10, 24, PI), s); h.rotation.set(H, 0, k * -H); h.position.x = k * .205; g.add(h); } g.rotation.x = -.12; return g; })();
function wearHat(p, on) { const h = colander(); if (on) { p.J.head.add(h); h.position.set(0, p.c.headY + p.c.R * .35, -.01); } else h.removeFromParent(); }

// ---------- how babies get about ----------
const sit = c => ({ legL: [-1.42, 0, .32], legR: [-1.42, 0, -.32], shinL: [.3, 0, 0], shinR: [.3, 0, 0], armL: [-.45, 0, .16], armR: [-.45, 0, -.16], foreL: [-.5, 0, 0], foreR: [-.5, 0, 0], bodyY: -(c.hipY - .075) });
const TILT = c => Math.acos(Math.max(-.2, Math.min(.95, ((c.upper + c.fore) * .98 + .03 - c.thigh - .05) / c.shY)));
function crawlPose(p) { const c = p.c, q = p._cr ||= { torso: [0, 0, 0], head: [0, 0, 0], armL: [0, 0, .06], armR: [0, 0, -.06], foreL: [-.05, 0, 0], foreR: [-.05, 0, 0], legL: [0, 0, .06], legR: [0, 0, -.06], shinL: [1.5, 0, 0], shinR: [1.5, 0, 0], bodyY: c.thigh + .055 - c.hipY }, th = TILT(c), s = Math.sin(p.phase), k = Math.cos(p.phase), w = Math.min(1, p.w * 2.2); q.torso[0] = th; q.torso[2] = s * .07 * w; q.torso[1] = s * .09 * w; q.head[0] = -th * .86; q.legL[0] = -s * .5 * w; q.legR[0] = s * .5 * w; q.armL[0] = -th + s * .5 * w; q.armR[0] = -th - s * .5 * w; q.foreL[0] = -.05 - Math.max(0, k) * .4 * w; q.foreR[0] = -.05 - Math.max(0, -k) * .4 * w; return q; }
const isLow = (G, x, z) => { const a = G.area; return a.under(x, z) || a.overs.some(q => q.y0 < 1.7 && x > q.x0 - .1 && x < q.x1 + .1 && z > q.z0 - .1 && z < q.z1 + .1); };
const roof = (G, x, z) => { const a = G.area; if (a.id === P1) return 1.36; let y = A2.CEIL[a.id]; for (const q of a.overs) if (q.y0 > .4 && x > q.x0 - .3 && x < q.x1 + .3 && z > q.z0 - .3 && z < q.z1 + .3) y = Math.min(y, q.y0 + .16); return y; };
function gait(G, p, low, dt) { if (low) { if (p.basePose !== p._cr || !p._cr) p.poseK = 16; p.basePose = crawlPose(p); } else if (p.basePose === p._cr) { p.basePose = null; } void dt; }

// Glim and Alia keep beside her, not behind: the camera is behind.
const SIDE = [[[.66, .3], [-.66, .3], [.3, 1.0], [-.3, 1.0], [0, -.75]], [[-1.0, .1], [1.0, .1], [-.55, 1.1], [.55, 1.2], [0, -1.15]]];
function company(G, dt) {
  const b = G.b2, m = G.malina.pos, y = G.cam.yaw, fx = -Math.sin(y), fz = -Math.cos(y);
  [b.gl, b.A].forEach((p, i) => {
    if (!p.root.visible || p.go || b.hold || b['park' + i]) return; const tight = G.area.id === P1, C = SIDE[i], ok = ([r, f]) => { const x = m.x - fz * r + fx * f, z = m.z + fx * r + fz * f; return !G.blocked(x, z, i ? .22 : .16) && !G.blocked((x + m.x) / 2, (z + m.z) / 2, .1) ? [x, z] : null; };
    p.spotT = (p.spotT || 0) - dt; if (p.spotT < 0 || !p.want) { p.spotT = .35; p.pick = C.findIndex(c => ok(tight ? [c[0] * .7, c[1]] : c)); } const c = C[p.pick]; const tg = c ? ok(tight ? [c[0] * .7, c[1]] : c) || p.want : p.want; if (!tg) return; p.want = tg;
    const dx = tg[0] - p.pos.x, dz = tg[1] - p.pos.z, d = Math.hypot(dx, dz); if (d > 5) { p.pos.set(tg[0], 0, tg[1]); return; } if (d > .34) p.moving = true; else if (d < .07) p.moving = false; if (p.moving) { const st = Math.min(d, Math.min(4.2, .5 + d * 3.4) * dt); p.pos.x += dx / d * st; p.pos.z += dz / d * st; if (d > .15) G.turnTo(p.root, dx, dz, dt, 9); } else G.turnTo(p.root, m.x - p.pos.x, m.z - p.pos.z, dt, 2);
  });
}

// ---------- feelings, and the light they make ----------
const mood2 = F => !F.hatch ? 'shy' : F.song && !F.door ? 'blue' : F.feed ? 'gold' : 'shy';
const feel = (G, f) => { const b = G.b2; b.feel = f; b.gl.setFeel(b.peek > 0 ? 'out' : f); };
const LAMP = { shy: .75, gold: 1.5, blue: 1.25, pink: 1.2, out: .0 };
function glowLight(G, dt) {
  const b = G.b2, g = b.gl, L = G.lantern, on = g.root.visible, f = on ? (b.peek > 0 ? 'out' : g.feel) : 'none', want = on ? LAMP[f] ?? .75 : .75, p = on ? g.pos : G.malina.pos, c = b.lc ||= new THREE.Color(0xffc890);
  b.li = damp(b.li ?? want, want + .3, 6, dt); c.lerp(on && f !== 'out' ? g.now.c : b.moonC ||= new THREE.Color(0x9ab8f0), 1 - Math.exp(-5 * dt)); L.color.copy(c).lerp(b.warm ||= new THREE.Color(0xffd8b0), f === 'shy' ? .45 : .2); L.intensity = b.li * (G.area.id === P1 ? .6 : 1) * (1 + Math.sin(G.t * 2.3) * .03); L.distance = 7.5;
  const cam = G.camera.position, dx = cam.x - p.x, dz = cam.z - p.z, d = Math.hypot(dx, dz) || 1; const r = b.hold ? (G.area.id === P1 ? .6 : .95) : .25; L.position.set(p.x + dx / d * r, (p.y || 0) + (G.area.id === P1 ? .8 : b.hold ? 1.15 : 1.55), p.z + dz / d * r);
  if (b.key && b.hold) { L.position.set(b.key[0], b.key[1], b.key[2]); L.intensity = Math.max(L.intensity, b.key[3]) * (f === 'out' ? .7 : 1); L.color.set(0xffdcb8); }
}

// ================= peekaboo =================
const canPeek = G => has(G, 'jungle') && !has(G, 'tale');
export function peek(G, on = !(G.b2.peek > 0)) {
  const b = G.b2; if (on && (G.lock || G.ui.panelOpen || !canPeek(G))) return; if (on) { if (b.rest > 0) return G.ui.toast(T.booRest, 2500); b.peek = 10; b.gl.setFeel('out'); b.gl.setFace('asleep'); FX.boo(G.audio); FX.dim(G.audio); if (!b.booSaid) { b.booSaid = 1; G.ui.toast(T.booOn, 3500); }
    if (has(G, 'tree') && !has(G, 'dark') && G.area.id === J1 && Math.hypot(G.malina.pos.x - DOOR[0], G.malina.pos.z - DOOR[1]) < 2.4) { b.peek = 99; G.run(() => darkScene(G)); } }
  else if (b.peek > 0) { b.peek = 0; b.rest = 4; b.gl.setFeel(b.feel); b.gl.setFace('happy'); FX.unboo(G.audio); }
  hud(G);
}
function peekStep(G, dt) { const b = G.b2; if (b.peek > 0 && !G.lock) { b.peek -= dt; if (b.peek <= 0) { b.peek = .01; peek(G, false); if (!b.lateSaid) { b.lateSaid = 1; G.ui.toast(T.booLate, 3500); } } } if (b.rest > 0) { b.rest -= dt; if (b.rest <= 0) hud(G); } if (b.peek > 0 && Math.ceil(b.peek) !== b.pk) { b.pk = Math.ceil(b.peek); hud(G); } if (b.peek > 0 && !b.hold) G.malina.setPose(G.malina.w < .15 && !b.low ? 'b2peek' : null, 14); else if (b.peekPose) G.malina.setPose(null); b.peekPose = b.peek > 0; }

// ================= the buttons =================
const pop = document.getElementById('btnAlia');
export function hud(G) {
  const B = G.ui.btn, b = G.b2, S = G.S; if (!b || !G.area) return; B.invent.hidden = B.vanish.hidden = B.heart.hidden = true; B.louis.hidden = !has(G, 'alia') || has(G, 'tale');
  B.squeak.hidden = !canPeek(G); B.squeak.disabled = b.rest > 0 && !(b.peek > 0); const l = `<span class="big">${b.peek > 0 ? '🙈' : '🫣'}</span>${b.peek > 0 ? 'Shh… ' + Math.min(10, Math.ceil(b.peek)) : b.rest > 0 ? 'Breathing' : 'Peekaboo'}`; if (B.squeak.innerHTML !== l) B.squeak.innerHTML = l; B.squeak.classList.toggle('glow', b.sees > 0 && !(b.peek > 0));
  if (pop) { pop.hidden = !has(G, 'jungle') || has(G, 'tale') || G.area.id === U1; pop.innerHTML = `<span class="big">💨</span>Alia<small>${S.hops ? 'pop ×' + S.hops : 'only hiccups'}</small>`; }
}

// ================= getting about =================
const allowed = (G, id) => id !== U1 && G.S.visited.includes(id);
async function hop(G) {
  const S = G.S; if (G.lock || G.ui.panelOpen || !has(G, 'jungle') || G.area.id === U1 || has(G, 'tale')) return; if (!S.hops) return G.ui.toast(T.hopNone, 5000, true);
  await G.run(async () => { const list = [N1, J1, P1, K1, L1].filter(k => allowed(G, k)).map(id => ({ id, state: id === G.area.id ? 'here' : 'ok' })), to = await U.places(G.ui, list, S.hops); if (!to) return; S.hops--; G.save(); await popTo(G, to, 'pop'); G.ui.toast(T.hopped[2 - S.hops], 3500); }); hud(G);
}
const HOME = { [N1]: 'home', [J1]: N1, [P1]: J1, [K1]: P1, [L1]: P1, [U1]: J1 };
async function popTo(G, id, spawn) {
  const m = G.malina.pos, b = G.b2; if (b.peek > 0) peek(G, false); b.hold++; b.A.setPose('cheer', 12); G.audio.hic?.(); await G.wait(520); G.audio.pop7?.(); puff(G, m.x, m.z); for (const p of G.party) p.body.visible = false; await G.wait(260); await G.ui.fade(true, 200); for (const p of G.party) p.body.visible = true; b.A.setPose(null); b.hold--;
  G.setArea(id, spawn === 'pop' ? HOME[id] : spawn); roomy(G); puff(G, G.malina.pos.x, G.malina.pos.z); await G.wait(150); await G.ui.fade(false, 450);
}
// one puff, used again and again: changing areas drops its ticker, so a new one each time would leave the old one behind for good
function puff(G, x, z) {
  const N = 20, b = G.b2, m = b.puffMesh ||= (() => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), additive({ map: TEX.glow, opacity: .8 }), N), c = new THREE.Color(); for (let i = 0; i < N; i++) m.setColorAt(i, c.set(i % 3 ? 0xffe0a0 : 0xffa0c8)); m.frustumCulled = false; G.scene.add(m); return m; })();
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(); let t = 0; m.position.set(x, 0, z); m.visible = true;
  const step = (dt, rdt) => { t += rdt * 1.4; const k = 1 - (1 - Math.min(1, t)) ** 3; for (let i = 0; i < N; i++) { const a = i * 2.4, r = (.4 + (i * 7 % 10) / 9) * k, h = .1 + (i * 3 % 10) / 7; m.setMatrixAt(i, M.compose(P.set(Math.cos(a) * r, .15 + h * k, Math.sin(a) * r), G.camera.quaternion, S.setScalar((.12 + (i * 5 % 10) / 38) * (1 + k)))); } m.instanceMatrix.needsUpdate = true; m.material.opacity = 1 - Math.min(1, t); if (t >= 1) { m.visible = false; return true; } };
  step(0, 0); G.tick(step);
}
async function through(G, to) {
  if (to === L1 && !has(G, 'hurry')) return say(G, T.loftShut); G.audio.whoosh?.(); await G.goto(to, G.area.id);
}

// ================= filming =================
const at = (G, p, x, z, fx, fz) => { if (G.b2.cheat?.p === p) uncheat(G); p.go = null; p.pos.set(x, 0, z); p.prev.copy(p.pos); if (fx !== undefined) G.face(p, fx, fz); };
const eye = (p, y) => ({ x: p.pos.x, y, z: p.pos.z });
// cut to a view, then keep moving in, very slowly
const shot = (G, c, l, fov = 44, push = .07, sec = 9) => { uncheat(G); G.cam.cut(c, l, fov); if (push && !G.fast) G.cam.move(c.map((v, i) => v + (l[i] - v) * push), l, sec, fov); };
// the view of somebody's face: ang is how far round from straight ahead, d how far off, h the lens height, ly where to look.
// If anything is in the way it looks for a clear side, and then, as actors do, whoever is talking turns a little towards the camera.
const near = (G, p, { d = 1.0, h = .55, ly = .5, ang = .4, fov = 40, y0 = 0 } = {}) => {
  uncheat(G); const b = G.b2, kid = p === b.P || p === b.A, own = kid || p === b.gl || p === b.cast.mouse; if (kid) { d = d * 1.05 + .32; h += .14; ly = p.basePose ? .34 : .5; if (p.J?.head.children.some(c => c.userData.rider)) { d += .25; ly += .14; } } else if (p === b.gl) { d += .26; ly = (p.pos.y || 0) + .19; }
  const crowd = [...G.party, ...G.npcs].filter(q => q !== p && q.root.visible && q.root.parent === G.scene), y = p.root.rotation.y, was = G.area.camH; G.area.camH = y0 + h;
  const at1 = a => [p.pos.x + Math.sin(y + a) * d, p.pos.z + Math.cos(y + a) * d], cost = a => { const [x, z] = at1(a), B = G.area.bounds; let c = Math.abs(a - ang) * .4 + Math.abs(a) * .3; for (const q of crowd) { const ux = (p.pos.x - x) / d, uz = (p.pos.z - z) / d, t = (q.pos.x - x) * ux + (q.pos.z - z) * uz, o = Math.abs((q.pos.x - x) * uz - (q.pos.z - z) * ux), w = .16 + (q === b.A && ly < .7 ? .22 : 0) + (q.c.R || .15) * (q.c.s || 1); if (t > -.35 && t < d - .12 && o < w) c += 2.4; } if (B && (x < B[0] - .1 || x > B[2] + .1 || z < B[1] - .1 || z > B[3] + .1)) c += 5; for (const k of [0, .3, .55, .8]) { const X = x + (p.pos.x - x) * k, Z = z + (p.pos.z - z) * k; if (G.blocked(X, Z, k ? .03 : .16, true)) c += 4; else if (h < .95 && G.blocked(X, Z, k ? .02 : .14)) c += 1.5; if (G.area.id === J1 && Math.hypot(X - TREE[0], Z - TREE[1]) < 2.55) c += 4; if (G.area.camBlocked?.(X, Z)) c += 3; } if (G.area.wild?.some(([X, Z]) => Math.hypot(X - x, Z - z) < .55)) c += 2; return c; };
  let best = ang, bc = 1e9; for (const a of [ang, -ang, ...[.8, 1.25, 1.7, 2.2, 2.7, 3.14].flatMap(k => [k, -k])]) { const c = cost(a); if (c < bc) { bc = c; best = a; } } G.area.camH = was; const [x, z] = at1(best); shot(G, [x, y0 + h, z], [p.pos.x, y0 + ly, p.pos.z], fov);
  if (own) { const r = Math.abs(best) > .55 ? y + best - Math.sign(best) * .45 : y, s = Math.sign(best) || 1, look = { x: x - Math.cos(y + best) * .3 * s, y: Math.max(.3, h - .06), z: z + Math.sin(y + best) * .3 * s }; b.cheat = { p, y, r, look, old: p.lookOverride }; p.root.rotation.y = r; if (p.lookOverride !== null) p.lookOverride = look; }
  b.key = [x + (p.pos.x - x) * .25 + Math.cos(y + best) * .45, y0 + ly + .5, z + (p.pos.z - z) * .25 - Math.sin(y + best) * .45, p === b.gl ? .55 : d > 1.6 ? 2.2 : 1.35];
};
const uncheat = G => { G.b2.key = null; const c = G.b2.cheat; if (!c) return; G.b2.cheat = null; if (Math.abs(c.p.root.rotation.y - c.r) < .001) c.p.root.rotation.y = c.y; if (c.p.lookOverride === c.look) c.p.lookOverride = c.old; };
// afterwards, look from wherever there is most room behind her
// how far the view runs from m, in the direction y, before a wall or somebody's leaves
const freeAt = (G, m, y, D) => { for (let d = .35; d <= D; d += .12) { const x = m.x + Math.sin(y) * d, z = m.z + Math.cos(y) * d, B = G.area.bounds; if (G.blocked(x, z, .14, true) || G.area.camBlocked?.(x, z) || (B && (x < B[0] || x > B[2] || z < B[1] || z > B[3])) || (G.area.wild?.some(([X, Z, s]) => Math.hypot(X - x, Z - z) < .3 + .2 * s))) return d; } return D; };
const roomy = G => { const m = G.malina.pos, D = G.area.cam.dist + .2, y0 = G.cam.yaw, was = G.area.camH; G.area.camH = .95; const free = y => freeAt(G, m, y, D); if (free(y0) >= D * (G.area.id === P1 ? .55 : .8)) { G.area.camH = was; return; } let best = y0, bs = -9; for (const a of [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, PI]) { const s = free(y0 + a) - Math.abs(a) * .12 - (G.area.id === P1 && m.x + Math.sin(y0 + a) * 1.4 < -4.75 && m.z > -5.4 ? .7 : 0); if (s > bs + .01) { bs = s; best = y0 + a; } } G.cam.yaw = best; G.area.camH = was; };
const wave = (G, p, sec = 1.3) => { p.setPose('cheer', 9); G.wait(sec * 1000).then(() => { if (p.pose === POSES.cheer) p.setPose(null); }); };
async function play(G, lines, cuts = {}) { let run = []; for (let i = 0; i < lines.length; i++) { if (cuts[i]) { await say(G, run); run = []; await cuts[i](); } run.push(lines[i]); } await say(G, run); }
async function scene(G, fn) {
  const b = G.b2; b.hold++; if (b.peek > 0 && b.peek < 50) peek(G, false); G.ui.cine(true); const P = G.malina; P.basePose = null; P.setPose(null); if (b.pat) { b.pat.stop(); const w = b.pat.w, q = G.area.patrol.slice().sort((c, e) => Math.hypot(e[0] - P.pos.x, e[1] - P.pos.z) - Math.hypot(c[0] - P.pos.x, c[1] - P.pos.z))[0]; if (Math.hypot(w.pos.x - P.pos.x, w.pos.z - P.pos.z) < 11) { w.pos.set(q[0], 0, q[1]); w.prev.copy(w.pos); } }
  try { await fn(b); } finally { b.hold--; for (const p of G.party) { p.basePose = null; p.setPose(null); p.lookOverride = undefined; if (!b['park' + (p === b.gl ? 0 : 1)]) p.pos.y = 0; } P.pos.y = 0; b.want = 0; uncheat(G); roomy(G); G.cam.release(); G.cam.snap(P.pos); fixLook(G); G.ui.cine(false); hud(G); }
}
const fixLook = G => { if (G.cam._l) G.cam._l.y = G.eye; };
// show another place for a moment, without going there
async function elsewhere(G, id, fn) {
  const was = G.area, vis = [...G.party, ...G.npcs].filter(p => p.root.visible), li = G.lantern.intensity; await G.ui.fade(true, 350); for (const p of vis) p.root.visible = false; was.group.visible = false; const a = G.areas[id] ||= (() => { const r = A2.BUILD[id](G); G.scene.add(r.group); return r; })(); a.group.visible = true; a.ceil ||= () => A2.CEIL[id]; G.area = a; G.rig.setArea(a); look2(G, a); for (let i = 0; i < 40; i++) G.rig.update(...(id === J1 ? [0, -24] : [0, -8]), .05); G.b2.far = true;
  try { await fn(a); } finally { await G.ui.fade(true, 350); a.group.visible = false; was.group.visible = true; G.area = was; G.rig.setArea(was); look2(G, was); for (const p of vis) p.root.visible = true; for (let i = 0; i < 40; i++) G.rig.update(G.malina.pos.x, G.malina.pos.z, .05); G.b2.far = false; G.lantern.intensity = li; }
}

// ================= the nursery =================
const inCot = { x: 2.7, z: -6.4 };
async function introScene(G) {
  await scene(G, async ({ P, A }) => {
    at(G, P, inCot.x, inCot.z, 0, -6.1); P.basePose = sit(P.c); shot(G, [-2.4, 2.5, -1.5], [1.2, .75, -7.2], 50, .13, 14); await say(G, T.intro.slice(0, 1)); shot(G, [-1.5, 2.1, -6.0], [-3.6, 1.2, -8.8], 42); await G.wait(400);
    G.audio.snore?.(); await play(G, T.intro.slice(1), { 1: () => shot(G, [1.3, .62, -5.9], [2.7, .42, -6.45], 40), 2: () => { wave(G, P); } }); void A;
    G.cam.shake = .05; FX.breath(G.audio); G.audio.bed('rumble', .5); shot(G, [.9, 1.0, -5.0], [2.75, 1.75, -6.7], 46); await G.wait(1500); await play(G, T.breath, { 1: () => { G.audio.bed('rumble', 0); }, 2: () => { P.lookOverride = { x: 1.2, y: 0, z: -5.5 }; near(G, P, { d: 1.25, ang: .25, h: .62, ly: .4 }); } });
  }); done(G, 'intro');
}
async function cotScene(G) {
  const R = G.area.refs; await scene(G, async ({ P }) => {
    at(G, P, 2.25, -6.05, 1.8, -5.77); shot(G, [.62, .86, -6.35], [2.1, .55, -5.98], 42); await say(G, T.cot.slice(0, 1)); await G.tween(.35, k => { P.J.torso.rotation.x += k * .1; }); FX.chomp(G.audio); await play(G, T.cot.slice(1, 2)); R.cot.side(.03); await say(G, T.cot.slice(2)); G.audio.creak?.(.4); await G.tween(.8, k => R.cot.side(.03 + k * .97)); G.audio.thud?.(.3);
    shot(G, [-.4, .85, -7.3], [1.5, .35, -5.7], 48); await G.walk(P, 1.0, -6.15, 1.5, EGG); gadget(G, 'b2bite');
    const e = egg(G), pts = new THREE.CatmullRomCurve3([[4.35, -4.6], [3.4, -4.1], [2.2, -4.1], [1.3, -4.6], EGG].map(([x, z]) => new THREE.Vector3(x, 0, z))); e.visible = true; FX.roll(G.audio); shot(G, [.35, .5, -6.75], [2.6, .15, -4.6], 50, .03); const v = new THREE.Vector3(); P.lookOverride = e.position; let last = 0;
    await G.tween(2.3, (k, t) => { pts.getPointAt(t, v); const d = (t - last) * 6.5; last = t; e.position.set(v.x, .035 + Math.sin(Math.min(1, t * 1.02) * PI) * .0, v.z); e.userData.roll.rotation.z -= d * 5.4; }); e.userData.roll.rotation.z = 0; shot(G, [EGG[0] + 1.35, .62, EGG[1] + .75], [EGG[0], .38, EGG[1] - .4], 42); await say(G, T.roll);
  }); done(G, 'cot');
}
function egg(G) { const b = G.b2; if (!b.egg) { const g = new THREE.Group(), r = new THREE.Group(), e = A2.makeEgg(); g.add(r); r.add(e); e.position.y = -.2; r.position.y = .2; g.userData = { roll: r, e }; b.egg = g; } G.area.group.add(b.egg); b.egg.position.set(EGG[0], .035, EGG[1]); return b.egg; }
function bottle(G) { const b = G.b2; b.bottle ||= A2.makeBottle(); G.area.group.add(b.bottle); return b.bottle; }
async function eggScene(G) {
  await scene(G, async ({ P, egg: e }) => {
    at(G, P, EGG[0], EGG[1] - .55, ...EGG); P.lookOverride = { x: EGG[0], y: .1, z: EGG[1] }; const view = () => shot(G, [EGG[0] + 1.15, .6, EGG[1] + 1.1], [EGG[0], .38, EGG[1] - .22], 40); view(); FX.tick(G.audio);
    await play(G, T.egg, { 2: () => { shot(G, [EGG[0] - .45, .3, EGG[1] + .6], [EGG[0], .22, EGG[1]], 36); FX.tick(G.audio); setTimeout(() => FX.tick(G.audio), 700); }, 3: async () => { view(); P.basePose = sit(P.c); shot(G, [EGG[0] + 1.45, .85, EGG[1] + 1.35], [EGG[0], .56, EGG[1]], 44); await G.tween(.5, k => { P.pos.set(EGG[0], .035 + Math.sin(k * PI) * .3 + k * .33, EGG[1] - .55 + k * .55); }); G.face(P, EGG[0] + 1, EGG[1] + 1); }, 4: async () => { await G.tween(.35, k => { P.pos.set(EGG[0] - k * .55, .365 * (1 - k * k), EGG[1] - k * .1); P.root.rotation.z = Math.sin(k * PI) * .5; }); P.root.rotation.z = 0; G.audio.thud?.(.35); shot(G, [-1.5, .9, -.3], [-3.25, .7, -1.45], 44); } }); void e; at(G, P, EGG[0], EGG[1] - .7, ...EGG);
  }); done(G, 'egg');
}
async function bottleScene(G) {
  const h = bottle(G); await scene(G, async ({ P }) => {
    at(G, P, -3.3, -1.05, -3.3, -3); shot(G, [-1.95, .95, -.3], [-3.25, .72, -1.4], 44); await say(G, T.bottle.slice(0, 1)); FX.chomp(G.audio); const y0 = h.position.y, z0 = h.position.z; await G.tween(.6, k => { h.position.y = y0 + (.02 - y0) * k * k; h.position.z = z0 + k * .28; h.rotation.x = -k * 1.4; P.pos.z = -1.05 + Math.sin(k * PI) * .12; }); G.audio.thud?.(.35);
    await play(G, T.bottle.slice(1), { 0: () => shot(G, [-1.7, 1.75, -1.2], [-3.4, 1.15, -3.6], 48), 1: () => { at(G, P, -2.3, -1.25, -1, -2.6); near(G, P, { ang: -.3, h: .6, ly: .45 }); } });
  }); done(G, 'bottle');
}
async function hatchScene(G) {
  const h = bottle(G); await scene(G, async ({ P, gl, egg: e, A }) => {
    at(G, P, EGG[0] + .05, EGG[1] - .68, ...EGG); h.position.set(EGG[0], .1, EGG[1] + .28); h.rotation.set(-H, 0, 0); h.position.z = EGG[1] + .3; e.position.set(EGG[0], .16, EGG[1]); P.basePose = { ...sit(P.c), torso: [.35, 0, 0] }; P.lookOverride = { x: EGG[0], y: .1, z: EGG[1] };
    shot(G, [EGG[0] + .95, .5, EGG[1] + .85], [EGG[0], .3, EGG[1] - .2], 36); await say(G, T.hatch.slice(0, 1)); const m = e.userData.e; for (let i = 0; i < 3; i++) { FX.tick(G.audio); await G.tween(.22, k => { e.userData.roll.rotation.z = Math.sin(k * PI * 2) * .09 * (i + 1); }); await G.wait(200); } await say(G, T.hatch.slice(1, 2)); shot(G, [EGG[0] - .5, .42, EGG[1] + .72], [EGG[0], .32, EGG[1]], 34, .12, 3); m.m.emissiveIntensity = .15; FX.crack(G.audio); await say(G, T.hatch.slice(2));
    FX.crack(G.audio); at(G, gl, EGG[0], EGG[1], P.pos.x, P.pos.z); gl.pos.y = .16; gl.root.visible = true; gl.setFace('sleepy'); feel(G, 'shy'); await G.tween(.9, k => { m.top.position.set(k * .34, Math.sin(k * PI) * .3 - k * .14, k * .3); m.top.rotation.set(k * 2.6, 0, k * -.7); m.low.scale.setScalar(1 - k * .02); }); await G.wait(250); at(G, P, EGG[0] + .02, EGG[1] - 1.18, ...EGG); await G.tween(.55, k => { gl.pos.set(EGG[0], .16 * (1 - k) + Math.sin(k * PI) * .14, EGG[1] - .46 * k); }); G.audio.thud?.(.15); gl.prev.copy(gl.pos); gl.setFace('happy');
    gl.lookOverride = eye(P, .5); P.basePose = sit(P.c); shot(G, [P.pos.x + .62, .55, P.pos.z - .05], [EGG[0] - .02, .2, EGG[1] - .46], 40); await play(G, T.born, { 1: () => { gl.setPose('cheer'); }, 2: () => near(G, P, { d: 1.0, ang: -.45, h: .42, ly: .42 }) });
    feel(G, 'gold'); FX.glow(G.audio); gl.setPose('cheer'); shot(G, [EGG[0] - 1.25, .6, EGG[1] - .2], [EGG[0] + .05, .33, EGG[1] - .85], 42); gl.lookOverride = { x: EGG[0] - .75, y: .42, z: EGG[1] - .95 }; await play(G, T.glow, { 4: () => { gl.setPose(null); gl.setFace('worried'); near(G, gl, { d: .85, h: .5, ly: .4, ang: .3 }); } });
    FX.breath(G.audio); G.cam.shake = .06; await G.wait(700); feel(G, 'out'); FX.dim(G.audio); gl.setFace('shock'); await play(G, T.glimOut, { 1: () => { feel(G, 'shy'); gl.setFace('worried'); }, 2: () => { wave(G, P); shot(G, [-.45, .95, -4.5], [.95, .42, -6.9], 48); } }); void A;
  }); G.b2.gl.pos.y = 0; e2(G); G.brave(); G.clue('b2egg'); done(G, 'hatch');
}
const e2 = G => { const e = egg(G).userData.e, h = bottle(G); egg(G).position.set(EGG[0], .16, EGG[1]); e.top.position.set(.34, -.14, .3); e.top.rotation.set(2.6, 0, -.7); h.position.set(EGG[0], .1, EGG[1] + .3); h.rotation.set(-H, 0, 0); };
async function aliaScene(G) {
  await scene(G, async ({ P, gl, A }) => {
    const [x, z] = G.area.refs.basket; at(G, P, x + .25, z + 1.05, x, z); at(G, gl, x - .4, z + 1.0, x, z); gl.pos.y = 0; shot(G, [x + 1.25, .85, z + 1.75], [x, .5, z + .2], 44); await say(G, T.alia.slice(0, 1)); G.b2.park1 = 0; A.root.rotation.set(0, 0, 0); A.pos.set(x, .3, z); A.basePose = sit(A.c); A.setFace('happy'); A.lid = A.c.lid ?? -.75; A.setPose('cheer', 14); G.audio.hic?.(); await G.wait(300); A.setPose(null);
    A.lookOverride = eye(gl, .3); await play(G, T.alia.slice(1), { 1: () => { at(G, P, x + .95, z + 1.1, x, z); near(G, gl, { ang: .5, d: .8, h: .5, ly: .28 }); }, 3: async () => { G.audio.sniff?.(); await G.tween(.4, k => { A.pos.set(x - .1 * k, .3 * (1 - k) + Math.sin(k * PI) * .35, z + k * .92); }); A.basePose = null; at(G, A, x - .05, z + .95, gl.pos.x, gl.pos.z); at(G, P, x + .75, z + 1.25, A.pos.x, A.pos.z); at(G, gl, x + .1, z + 1.6, A.pos.x, A.pos.z); shot(G, [x + 1.1, .62, z + 2.5], [x + .1, .4, z + 1.1], 42); }, 4: () => near(G, A, { d: 1.2, ang: .3, h: .6 }), 6: () => shot(G, [x - .6, 1.5, z + 4.3], [-.6, .35, z + .9], 46) });
  }); done(G, 'alia');
}
async function flapScene(G) {
  const R = G.area.refs; await scene(G, async ({ P, gl, A }) => { at(G, P, -1.0, -.72, -1, 0); at(G, gl, -.35, -.85, -1, 0); at(G, A, -1.75, -1.05, -1, 0); shot(G, [.35, .62, -1.9], [-1.05, .42, -.35], 46); await say(G, T.flap.slice(0, 2)); FX.chomp(G.audio); await say(G, T.flap.slice(2)); R.string.visible = false; G.audio.creak?.(.4); await G.tween(.8, k => R.door.userData.flap(k)); }); done(G, 'flap');
}
async function sleepScene(G) {
  const R = G.area.refs, b = G.b2; await scene(G, async ({ P, A }) => {
    b.hold++; await G.walk(P, 2.5, -6.5, 1.6); P.root.rotation.set(0, -H, 0); G.tween(1, k => R.cot.side(1 - k)); at(G, A, .4, -9.0); A.pos.y = .32; A.basePose = sit(A.c); A.setFace('sleepy'); A.lid = .9; shot(G, [.9, .95, -5.2], [2.7, .35, -6.7], 44); P.pos.set(2.75, .14, -6.25); P.root.rotation.set(-H, 0, 0); P.lid = .95; await say(G, T.sleep); await G.ui.fade(true, 900); await G.wait(500);
    const O = cast(G, 'O', .9, 0, -3.6, PI + .3); O.lookOverride = undefined; const M = sibling(G, b.M, 1.25, -.9, -4.6, 2.2), L = sibling(G, b.L, 1.2, -1.7, -5.6, 1.9); wearHat(M, true); M.setFace('happy'); L.setFace('calm'); at(G, A, .3, -7.3, 1, -5); A.pos.y = 0; A.basePose = null; A.setFace('happy'); A.lid = A.c.lid ?? -.75; P.root.rotation.set(0, -H - .3, 0); P.pos.set(2.3, .05, -6.5); P.lid = P.c.lid ?? -.75; P.basePose = null; R.string.visible = true;
    const wide = () => shot(G, [3.7, 1.7, -8.6], [.0, 1.35, -4.4], 60); wide(); G.audio.setMood('b2morning'); await G.ui.fade(false, 900);
    const kid = (p, o = {}) => near(G, p, { d: 1.7, h: 1.25, ly: 1.12, ang: .3, fov: 40, ...o }); await play(G, T.morn1, { 1: () => kid(L), 2: () => kid(M, { h: 1.4, ly: 1.3 }), 3: () => { wave(G, P); near(G, P, { d: 1.35, ang: .2, h: .75, ly: .5 }); }, 4: () => kid(L), 5: () => { shot(G, [2.1, 1.5, -6.7], [.9, 2.05, -3.6], 48); }, 6: () => { wave(G, A); G.audio.hic?.(); near(G, A, { d: 1.2, h: .6, ly: .5 }); }, 7: () => { wide(); } });
    await G.ui.fade(true, 500); gone(O); P.setPose(null); L.pos.set(.3, .1, -2.9); L.root.rotation.set(-H, 0, 0); L.blob.visible = false; L.basePose = { legR: [-1.3, 0, 0], shinR: [1.5, 0, 0], armL: [-1.1, 0, .2], armR: [-1.1, 0, -.2], foreL: [-.6, 0, 0], foreR: [-.6, 0, 0] }; L.lookOverride = null; at(G, M, -1.1, -4.8, .3, -4); R.prints.visible = true; shot(G, [1.7, 1.5, -5.6], [.2, .25, -3.7], 46); await G.ui.fade(false, 500);
    await play(G, T.morn2, { 1: () => { L.setFace('shock'); shot(G, [.3, 1.95, -3.0], [.3, .1, -4.05], 44); } }); M.lookOverride = { x: 2.7, y: 5, z: -6.6 }; FX.glow(G.audio); shot(G, [.2, .75, -3.7], [3.6, 3.7, -5.6], 62, .1, 10); await play(G, T.morn3, { 1: () => shot(G, [2.2, .9, -7.9], [2.9, 4.4, -6.2], 60, .12, 9), 2: () => { P.setPose('b2peek', 14); G.wait(900).then(() => P.setPose('cheer', 12)); P.setFace('happy'); near(G, P, { d: 1.25, ang: .15, h: .7, ly: .48 }); } }); await G.wait(900);
    G.flag('sleep'); b.end = true;
  }).catch(e => { throw e; }); await showComplete(G);
}

// ================= the glasshouse =================
async function jungleScene(G) {
  const path = G.area.path; await scene(G, async ({ P, gl, A }) => {
    at(G, P, -.25, -2.2, 0, -9); at(G, gl, .55, -2.35, 0, -9); at(G, A, -1.0, -1.9, 0, -9); for (const p of [P, gl, A]) p.lookOverride = { x: 0, y: 3, z: -9 }; shot(G, [.75, .5, -.75], [0, 1.9, -9], 60, .05, 14); await play(G, T.jungle, { 2: () => { gl.lookOverride = undefined; shot(G, [.5, .5, -4.1], [-.05, .5, -1.5], 42); }, 3: () => { A.lookOverride = { x: -5, y: 2, z: -5 }; } });
    const O = cast(G, 'O', path(-10.5), 0, -10.5, 0); O.basePose = POSES.b2lamp; O.lookOverride = { x: 0, y: .8, z: -1 }; const l = lampLight(G, O); G.audio.setMood('b2sneak'); FX.slipper(G.audio, .5); G.walk(O, path(-7), -7, 1.0, [0, -1.5]); G.poi = null; gl.lookOverride = A.lookOverride = P.lookOverride = eye(O, 2.2); shot(G, [.9, .5, -.7], [-.2, 1.35, -9], 44); await G.wait(1400); FX.slipper(G.audio, .7);
    await play(G, T.ott1, { 1: () => shot(G, [path(-7) + .8, 1.0, -2.3], [path(-7), 1.62, -7], 50), 2: () => { gl.setFace('shock'); near(G, gl, { d: .9, h: .5, ly: .3, ang: -.35 }); }, 3: () => { near(G, P, { d: 1.2, h: .58, ly: .48, ang: .25 }); }, 4: () => P.setPose('b2peek', 14) });
    feel(G, 'out'); gl.setFace('asleep'); FX.boo(G.audio); FX.dim(G.audio); shot(G, [1.5, .55, -3.6], [0, .45, -1.7], 44); await play(G, T.ott2, { 2: () => { O.lookOverride = { x: 1, y: 3, z: -3 }; shot(G, [.9, .5, -.9], [-.1, 1.4, -8], 44); } }); O.lookOverride = undefined; G.walk(O, path(-13), -13, 1.5); await G.wait(1500); FX.slipper(G.audio, .4); feel(G, 'shy'); gl.setFace('happy'); FX.unboo(G.audio); void l; at(G, P, path(-3.6), -3.6, path(-7), -7);
  }); gadget(G, 'b2boo'); done(G, 'jungle'); G.audio.setMood(G.area.music); G.ui.toast(T.tipBoo, 9000, true); ottilie(G);
}
const frogCam = G => shot(G, [-2.2, .72, -9.95], [-3.45, .42, -11.3], 44), group = G => { const { P, gl, A } = G.b2, F = [-3.95, -11.35]; at(G, P, -2.75, -11.25, ...F); at(G, gl, -2.55, -10.55, ...F); at(G, A, -2.6, -11.95, ...F); };
async function frogScene(G) {
  const fr = G.b2.cast.frog; await scene(G, async ({ A, gl }) => { group(G); frogCam(G); await play(G, T.frog, { 1: () => near(G, A, { d: 1.2, ang: .4, h: .6, ly: .5 }), 2: () => { shot(G, [-2.9, .62, -10.6], [-3.95, .55, -11.35], 40); }, 4: () => { near(G, gl, { d: .9, ang: .45, h: .5, ly: .3 }); }, 5: () => frogCam(G), 6: () => { G.audio.sniff?.(); near(G, A, { d: 1.2, ang: .4, h: .6, ly: .5 }); } }); }); void fr; done(G, 'frog');
}
async function canScene(G) {
  const R = G.area.refs; await scene(G, async ({ P, gl, A }) => {
    at(G, P, 5.95, -9.6, 7.5, -9.6); at(G, gl, 5.7, -8.95, 7.5, -9.6); at(G, A, 5.5, -10.2, 7.5, -9.6); shot(G, [4.7, .85, -8.2], [6.9, .6, -9.6], 46); FX.croak(G.audio, .12, .5); await say(G, T.can.slice(0, 1)); FX.croak(G.audio, .12, .5); FX.chomp(G.audio); await say(G, T.can.slice(1)); G.audio.clunk(); await G.tween(.5, k => R.can(k)); rings(G, 6.6, .7, -9.6); P.lookOverride = gl.lookOverride = A.lookOverride = { x: 4, y: 5, z: -10 };
    await play(G, T.canOut, { 1: () => { at(G, P, 4.9, -9.6, 7.5, -9.6); at(G, gl, 4.7, -8.9, 7.5, -9.6); at(G, A, 4.5, -10.35, 7.5, -9.6); near(G, P, { d: 1.25, ang: .25, h: .55, ly: .5 }); }, 2: () => rings(G, 5.6, 1.6, -9.6), 3: () => { G.audio.hic?.(); near(G, A, { d: 1.2, ang: .5, h: .6, ly: .5 }); }, 4: () => rings(G, 5.2, 1.2, -10), 5: () => { for (let i = 0; i < 4; i++) G.wait(i * 420).then(() => { rings(G, [3, -3, -6, -4][i], 3 + i, [-11, -14, -10, -11.5][i]); FX.croak(G.audio, .22 - i * .04, .4); }); shot(G, [5.2, .5, -8.6], [-1, 4.8, -13], 62); } });
  }); G.brave(); done(G, 'can');
}
function rings(G, x, y, z) { const g = new THREE.Group(), m = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .02, 8, 64), additive({ color: 0x9ff0d8, opacity: 0 })); g.add(r); return r; }); g.position.set(x, y, z); G.area.group.add(g); let t = 0; FX.croak(G.audio, .3, .4); G.tick((dt, rdt) => { t += rdt; g.quaternion.copy(G.camera.quaternion); m.forEach((r, i) => { const k = Math.max(0, Math.min(1, t * .8 - i * .2)); r.scale.setScalar(.05 + k * 1.3); r.material.opacity = Math.sin(k * PI) * .55; }); if (t > 2.2) { g.removeFromParent(); return true; } }); }
async function frog2Scene(G) {
  await scene(G, async ({ gl, A }) => { group(G); frogCam(G); await play(G, T.frog2, { 1: () => { rings(G, -4.2, 1.2, -11.6); shot(G, [-2.6, .5, -10.6], [-4.4, 1.3, -12], 50); }, 2: () => shot(G, [-3.0, .6, -10.75], [-3.95, .52, -11.35], 38), 4: () => { FX.breath(G.audio); G.cam.shake = .05; shot(G, [-2.0, 1.3, -9.4], [-6, .1, -11.6], 50); }, 5: () => shot(G, [-3.2, .5, -11.0], [-3.95, .52, -11.35], 36, .12), 6: () => near(G, A, { d: 1.2, ang: -.4, h: .6, ly: .5 }), 7: () => frogCam(G), 8: () => { gl.setPose('cheer'); near(G, gl, { d: .9, ang: .45, h: .5, ly: .3 }); } }); }); G.brave(); G.clue('b2awake'); done(G, 'frog2');
}
const byTree = G => { const { P, gl, A } = G.b2; at(G, P, 0, -26.45, 0, -29); at(G, gl, .7, -26.5, 0, -29); at(G, A, -.85, -26.3, 0, -29); }, treeCam = (G, y = 1.25) => shot(G, [1.15, .7, -24.2], [0, y, -28], 50);
async function treeScene(G) { const fl = G.area.refs.flowers; await scene(G, async ({ gl, A }) => { byTree(G); treeCam(G, 1.7); await play(G, T.tree, { 1: () => { near(G, A, { d: 1.25, ang: .5, h: .6, ly: .5 }); }, 2: () => { near(G, gl, { d: 1.0, ang: -.45, h: .5, ly: .3 }); }, 3: () => shot(G, [0, 1.15, -25.9], [0, 1.5, -28], 46), 4: () => near(G, gl, { d: .9, ang: .4, h: .5, ly: .3 }) }); }); void fl; done(G, 'tree'); }
async function darkScene(G) {
  const fl = G.area.refs.flowers, b = G.b2; await scene(G, async ({ P, gl, A }) => { byTree(G); P.setPose('b2peek', 14); treeCam(G); await G.wait(700); fl[2].set(1); FX.glow(G.audio); shot(G, [.25, 1.05, -25.75], [.95, 1.25, -27.75], 42); await say(G, T.dark.slice(0, 1)); await G.wait(700); P.setPose(null); b.peek = 0; b.rest = 3; feel(G, 'shy'); gl.setFace('happy'); FX.unboo(G.audio); treeCam(G); await play(G, T.dark.slice(1), { 1: () => { gl.setFace('worried'); near(G, gl, { d: .9, ang: .4, h: .5, ly: .3 }); }, 2: () => { G.audio.sniff?.(); near(G, A, { d: 1.25, ang: .5, h: .6, ly: .5 }); }, 3: () => { wave(G, P); near(G, P, { d: 1.1, ang: .35, h: .55, ly: .5 }); } }); }); done(G, 'dark');
}
async function grateScene(G) { const R = G.area.refs, [x, z] = GRATE; await scene(G, async ({ P, gl, A }) => { at(G, P, x + 1.0, z, x, z); at(G, gl, x + 1.3, z + .7, x, z); at(G, A, x + 1.5, z - .75, x, z); shot(G, [x + 2.3, .75, z + 1.5], [x + .3, .55, z], 44); await say(G, T.grate.slice(0, 1)); FX.chomp(G.audio); await G.wait(350); FX.chomp(G.audio); await say(G, T.grate.slice(1)); R.grate.open(.03); G.audio.creak?.(.5); await G.tween(.9, k => R.grate.open(.03 + k * .97)); }); done(G, 'grate'); }
async function doorScene(G) { const R = G.area.refs; feel(G, 'gold'); await scene(G, async ({ gl, A }) => { byTree(G); treeCam(G, 1.5); await play(G, T.door.slice(0, 1)); G.audio.creak?.(.5); G.audio.bed('rumble', .4); await G.tween(2.2, k => R.tree.open(k)); G.audio.bed('rumble', 0); G.audio.thud?.(.5); await play(G, T.door.slice(1), { 0: () => near(G, A, { d: 1.25, ang: 2.4, h: .6, ly: .5 }), 1: () => { gl.setPose('cheer'); near(G, gl, { d: .95, ang: -.4, h: .5, ly: .3 }); } }); }); done(G, 'door'); }

// ================= the pipes =================
async function pipesScene(G) { await scene(G, async ({ P, gl, A }) => { at(G, P, -5.0, -1.8, -4.5, -4); at(G, gl, -4.6, -2.3, -4.5, -4); at(G, A, -5.6, -1.75, -4.6, -3); P.basePose = crawlPose(P); A.basePose = crawlPose(A); at(G, A, -5.0, -2.55, -4.5, -5); at(G, P, -4.6, -2.05, -4.5, -5); at(G, gl, -4.55, -3.0, -4.5, -5); shot(G, [-5.15, .78, -1.35], [-4.6, .36, -4.4], 60, .1); await play(G, T.pipes, { 1: () => { A.lookOverride = eye(P, .4); at(G, A, -5.3, -1.85, -4.3, -2.2); at(G, P, -4.45, -3.2, -4.6, -5); near(G, A, { d: .75, ang: .5, h: .3 }); }, 2: () => { at(G, P, -4.7, -2.3, -4.95, -4.75); at(G, gl, -4.75, -3.95, -4.95, -4.75); G.cam.yaw = 0; shot(G, [-4.15, .5, -3.3], [-4.85, .3, -4.55], 46); } }); }); done(G, 'pipes'); }
async function hurryScene(G) {
  const sn = G.b2.cast.snail; await scene(G, async ({ P, gl, A }) => { const [x, z] = PIPEY.snail; at(G, P, x - .7, z + .1, x, z); at(G, gl, x - .75, z + .55, x, z); at(G, A, x - 1.15, z - .3, x, z); P.basePose = sit(P.c); A.basePose = sit(A.c); const c = () => shot(G, [x + .2, .5, z + .85], [x - .3, .3, z], 50); c(); await play(G, T.hurry, { 2: () => { shot(G, [x + .5, .42, z + .72], [x - .15, .26, z], 44); }, 5: async () => { c(); await G.tween(.6, k => { sn.pos.set(x - .7 * k, k * .62 + Math.sin(k * PI) * .15, z + .1 * k); }); ride(G, sn); near(G, P, { d: 1.15, ang: .4, h: .5, ly: .42 }); } }); }); done(G, 'hurry');
}
// somebody small rides on Presley's hat
function ride(G, p, on = true) { const P = G.b2.P; if (!on) { p.root.removeFromParent(); G.scene.add(p.root); p.root.scale.setScalar(p.c.s); p.riding = false; return; } if (!G.npcs.includes(p)) G.addNpc(p); p.root.visible = true; P.J.head.add(p.root); p.root.scale.setScalar(p.c.s * .72); p.root.userData.rider = 1; p.root.position.set(0, P.c.headY + P.c.R * 1.12, -.03); p.root.rotation.set(-.12, 0, 0); p.lookOverride = null; p.riding = true; p.prev.copy(p.pos); }
// Blip is playing hide-and-seek, and has been since yesterday
async function blipScene(G, k) {
  const bl = G.b2.cast.blip, F = G.S.flags, i = ['blip1', 'blip2', 'lost'].indexOf(k), [x, z] = BLIP[i], [sx, sz] = [WHERE[k][1], WHERE[k][2]], d = Math.hypot(sx - x, sz - z) || 1, ux = (sx - x) / d, uz = (sz - z) / d;
  await scene(G, async ({ P, gl, A }) => {
    at(G, P, x + ux * .95 - uz * .3, z + uz * .95 + ux * .3, x, z); at(G, gl, x + ux * .8 + uz * .45, z + uz * .8 - ux * .45, x, z); at(G, A, x + ux * 1.6, z + uz * 1.6, x, z); P.basePose = sit(P.c); A.basePose = crawlPose(A);
    const c = () => shot(G, [x + ux * .85 + uz * .5, .55, z + uz * .85 - ux * .5], [x, .25, z - .05], 44), me = () => near(G, P, { d: .85, ang: -.5, h: .45, ly: .42 }), g = () => near(G, gl, { d: .75, ang: .4, h: .42, ly: .28 }), lit = () => { bl.beat = t => .75 + .25 * Math.sin(t * 6); FX.glow(G.audio); c(); }; c();
    const run = async () => { c(); const [nx, nz] = BLIP[i + 1], a = Math.atan2(sx - x, sz - z); G.audio.whoosh?.(); bl.root.rotation.y = a; await G.tween(.7, q => { bl.pos.set(x + ux * q * 1.7, .3 * (1 - q) + Math.sin(q * PI) * .25, z + uz * q * 1.7); }); bl.pos.set(nx, .3, nz); bl.prev.copy(bl.pos); bl.root.rotation.y = 0; bl.beat = MAKE.beat; };
    if (i === 0) await play(G, T.blip1, { 1: me, 2: lit, 3: () => { gl.setPose('cheer'); g(); }, 4: () => { gl.setPose(null); c(); }, 5: async () => { await run(); P.setPose('b2peek', 14); me(); }, 6: () => P.setPose(null) });
    else if (i === 1) await play(G, T.blip2, { 0: () => near(G, A, { d: .85, ang: .4, h: .4 }), 1: me, 2: lit, 3: g, 4: () => { bl.root.rotation.y += 1.6; c(); }, 5: async () => { await G.tween(.9, q => { bl.root.rotation.y += .05 * (q < 1); }); } });
    else await play(G, T.lost, { 1: me, 2: lit, 3: g, 4: c, 5: g, 6: async () => { c(); await G.tween(.5, q => { bl.pos.y = .3 + Math.sin(q * PI) * .3; }); ride(G, bl); near(G, P, { d: 1.05, ang: .35, h: .55, ly: .48 }); } });
    if (i === 1) await run();
  }); done(G, k); void F;
}

// ================= the kitchen =================
async function kitchenScene(G) { await scene(G, async ({ P, gl, A }) => { at(G, P, -3.8, -9.9, 0, -5); at(G, gl, -3.4, -9.5, 0, -5); at(G, A, -4.2, -9.3, 0, -5); shot(G, [-4.4, .5, -10.9], [.4, 1.5, -5.0], 60, .06, 12); await say(G, T.kitchen); }); done(G, 'kitchen'); }
async function mouseScene(G) {
  const mo = G.b2.cast.mouse; await scene(G, async ({ P, gl, A }) => { const X = mo.pos; at(G, P, 3.35, -5.2, X.x, X.z); at(G, gl, 3.5, -4.6, X.x, X.z); at(G, A, 3.3, -5.95, X.x, X.z); const two = () => shot(G, [2.9, .75, -3.15], [3.75, .42, -5.2], 46), toast = () => near(G, mo, { d: .95, ang: .45, h: .42, ly: .3 }); toast(); await play(G, T.mouse, { 1: () => near(G, P, { d: 1.1, ang: .45, h: .55, ly: .48 }), 2: toast, 3: () => { near(G, gl, { d: .85, ang: .4, h: .45, ly: .3 }); }, 4: two, 6: toast, 7: () => { wave(G, P); near(G, P, { d: .95, ang: .2, h: .5, ly: .5 }); } }); }); done(G, 'mouse');
}
async function tinScene(G) {
  const R = G.area.refs, b = G.b2, [x, z] = TIN; await scene(G, async ({ P, gl, A }) => {
    at(G, P, x - .75, z + .6, x, z); at(G, gl, x + .35, z + 1.05, x, z); at(G, A, x - 1.35, z + .25, x, z); shot(G, [x - .05, .95, z + 2.25], [x - .25, .46, z], 48); await say(G, T.tin.slice(0, 1)); FX.chomp(G.audio); await say(G, T.tin.slice(1)); FX.clang(G.audio); G.cam.shake = .05; await G.tween(.7, k => R.tin.open(k)); await play(G, T.tinOpen, { 1: () => { near(G, b.cast.mouse, { d: .95, ang: .45, h: .42, ly: .3 }); b.cast.mouse.setFace('shock'); } });
    const M = walker(G, 3.3, -1.0); M.basePose = POSES.b2sleepwalk; at(G, P, 2.5, -6.9, 3.2, -2); at(G, gl, 3.05, -7.1, 3.2, -2); at(G, A, 2.0, -7.2, 3.2, -2); for (const p of [P, gl, A]) p.lookOverride = eye(M, 1.3); G.audio.setMood('b2sneak'); G.walk(M, 3.25, -3.1, .75, [3.2, -6]); shot(G, [3.75, .5, -7.8], [3.1, 1.0, -2.6], 48); await G.wait(1100); G.audio.snore?.();
    await play(G, T.walk1, { 1: () => near(G, M, { d: 2.0, ang: .3, h: 1.3, ly: 1.35, fov: 40 }), 2: () => near(G, A, { d: 1.2, ang: -.4, h: .6, ly: .5 }), 3: () => near(G, M, { d: 2.0, ang: -.3, h: 1.2, ly: 1.35, fov: 40 }), 4: () => near(G, b.cast.mouse, { d: .95, ang: .45, h: .42, ly: .3 }) }); b.cast.mouse.setFace('happy');
  }); G.audio.setMood(G.area.music); done(G, 'tin'); malina(G); G.ui.toast(T.tipCreep, 9000, true);
}
function walker(G, x, z) { const M = sibling(G, G.b2.M, 1.25, x, z, PI); wearHat(M, true); M.basePose = POSES.b2sleepwalk; M.setFace('sleepy'); M.lid = 1.0; M.lookOverride = null; return M; }
async function cupboardScene(G) {
  const o = G.area.opens.find(o => o.key === 'cupboard'); await scene(G, async ({ P, gl, A }) => { at(G, P, o.x, o.z, o.x - .2, o.z - 2); at(G, gl, o.x + .65, o.z + .15, o.x, o.z - 2); at(G, A, o.x - .8, o.z + .2, o.x, o.z - 2); shot(G, [o.x + 1.6, .95, o.z + 1.9], [o.x - .1, .5, o.z - .6], 46); G.audio.creak?.(.5); await G.tween(.9, k => o.set(k)); await play(G, T.cupboard, { 1: () => { const m = G.b2.cast.mouse; at(G, m, o.x - .55, o.z + .35, o.x, o.z - 2); m.setPose('cheer'); near(G, m, { d: 1.0, ang: .4, h: .5, ly: .35 }); }, 2: () => shot(G, [o.x + .9, .6, o.z + .9], [o.x - .1, .5, o.z - .8], 44), 3: () => near(G, G.b2.cast.mouse, { d: .9, ang: .5, h: .45, ly: .32 }) }); at(G, P, o.x - .25, o.z + 1.0, o.x, o.z - 2); }); if (!G.S.opened.includes('cupboard')) G.S.opened.push('cupboard'); done(G, 'cupboard'); G.b2.cast.mouse.pos.set(...G.area.refs.mouseAt);
}
async function feedScene(G) {
  const b = G.b2, R = G.area.refs, S = G.S; b.pat?.end(); gone(b.M); b.M.root.visible = false; G.audio.setMood(G.area.music); await scene(G, async ({ P, gl, A }) => {
    const c = [.3, -5.75], mo = b.cast.mouse; b.feast ||= A2.makeFeast(); G.area.group.add(b.feast); b.feast.position.set(c[0], 0, c[1] + .25); at(G, gl, c[0], c[1] - .3, c[0], c[1] + 3); at(G, P, c[0] - .85, c[1] + .05, c[0], c[1] + .1); at(G, A, c[0] + .95, c[1] - .15, c[0], c[1] + .2); at(G, mo, c[0] + .62, c[1] + .75, c[0], c[1]); P.basePose = sit(P.c); A.basePose = sit(A.c); const all = () => shot(G, [c[0] + .15, .72, c[1] + 2.35], [c[0], .4, c[1] - .1], 46), g = () => near(G, gl, { d: 1.2, ang: .15, h: .46, ly: .27 }); all(); await G.wait(500);
    let ask = T.feedAsk; while (!S.foods.includes(3)) { all(); const left = [0, 1, 2, 3].filter(i => !S.foods.includes(i)), i = left[await G.ui.choice(ask, left.map(i => T.foods[i]), 'A Midnight Feast')]; ask = T.feedAgain; S.foods.push(i); G.save(); const it = b.feast.items[i], y = it.position.clone(); g(); if (i === 0) { await G.tween(.6, k => { it.position.set(y.x * (1 - k), k * .425 + Math.sin(k * PI) * .1, y.z + (-.55 - y.z) * k * .98); }); gl.setPose('cheer'); } else { FX.chomp(G.audio); await G.tween(.4, k => { it.scale.setScalar(1 - k * .45); }); if (i === 1) { gl.setFace('asleep'); G.wait(1500).then(() => gl.setFace('shock')); } if (i === 2) { gl.setFeel('pink'); gl.setFace('shock'); } }
      await say(G, T.fed[i].slice(0, 1)); if (i === 3) { gl.setFace('happy'); } await say(G, T.fed[i].slice(1)); if (i !== 3) { gl.setPose(null); gl.setFace('happy'); gl.setFeel('shy'); if (i === 0) { it.position.copy(y); } } }
    feel(G, 'gold'); FX.glow(G.audio); gl.setPose('cheer'); const l = { x: c[0], y: .75, z: c[1] + .2, color: 0xffb040, intensity: 3.6, dist: 5, bias: 9, mult: 0 }; G.area.lights.push(l); G.tween(1.2, k => { l.mult = k; }); shot(G, [c[0] - .3, .3, c[1] + 2.0], [c[0] + .05, .72, c[1] - .2], 58); await play(G, T.gold, { 1: () => near(G, mo, { d: .95, ang: -.4, h: .35, ly: .35 }), 2: () => near(G, P, { d: 1.1, ang: -.4, h: .5, ly: .4 }) });
    await flower(G, 0, T.goldFlower); all(); await G.ui.fade(false, 400); await play(G, T.goldAfter, { 0: () => near(G, A, { d: 1.1, ang: .3, h: .5, ly: .4 }), 1: g, 4: () => shot(G, [c[0] + .1, .5, c[1] + 1.1], [c[0] - .35, .33, c[1] - .1], 44), 5: () => near(G, mo, { d: .95, ang: .4, h: .4, ly: .33 }) }); G.area.lights = G.area.lights.filter(q => q !== l); G.rig.defs = G.area.lights; at(G, mo, 0, 0); mo.pos.set(...R.mouseAt);
  }); G.brave(); done(G, 'feed');
}
// a flower opens on the door under the Oldest Tree, a long way off
async function flower(G, i, lines) { await elsewhere(G, J1, async a => { const f = a.refs.flowers[i], p = f.g.position; f.snap(0); const n = new THREE.Vector3(.18, 0, 1).applyQuaternion(f.g.getWorldQuaternion(new THREE.Quaternion())); shot(G, [p.x + n.x * 1.7, p.y - .3, p.z + n.z * 1.7], [p.x, p.y - .1, p.z], 40, .15, 6); await G.ui.fade(false, 450); await G.wait(500); f.set(1); FX.glow(G.audio); await say(G, lines); await G.wait(400); }); }

// ================= the loft =================
async function loftScene(G) { const nu = G.b2.cast.nurse; await scene(G, async ({ P, gl, A }) => { at(G, P, 0, -1.5, 0, -6); at(G, gl, .65, -1.6, 0, -6); at(G, A, -.8, -1.3, 0, -6); shot(G, [.5, .5, -.6], [0, 1.7, -6], 60, .08, 12); await play(G, T.loft, { 1: () => near(G, nu, { d: 1.2, ang: .3, h: .28, ly: .1, y0: nu.pos.y }) }); at(G, P, 0, -2.75, 0, -6); }); done(G, 'loftIn'); }
const atDesk = G => { const { P, gl, A } = G.b2; at(G, P, 0, -4.5, 0, -5.6); at(G, gl, 1.45, -5.0, 0, -5.6); at(G, A, -.85, -4.55, 0, -5.6); }, deskCam = G => shot(G, [1.15, .95, -3.5], [-.05, .5, -5.0], 46);
async function postScene(G) {
  const { nurse: nu, snail: sn } = G.b2.cast; await scene(G, async ({ P, A }) => { atDesk(G); deskCam(G); const nan = () => near(G, nu, { d: 1.05, ang: .35, h: .3, ly: .1, y0: nu.pos.y }), hu = () => near(G, sn, { d: .95, ang: .7, h: .4, ly: .17 }); ride(G, sn, false); sn.pos.set(.62, 0, -4.95); sn.root.rotation.set(0, -.5, 0); sn.lookOverride = undefined; hu(); await play(G, T.post, { 1: nan }); sn.letter.visible = false; await U.letter(G.ui); deskCam(G);
    await play(G, T.letter, { 1: () => near(G, A, { d: 1.2, ang: .4, h: .6, ly: .5 }), 2: nan, 3: hu, 4: nan, 5: () => { FX.breath(G.audio); G.cam.shake = .05; shot(G, [0, .8, -2.0], [0, 1.6, -7], 60); swing(G); } }); await play(G, T.blip, { 0: nan, 1: () => { G.audio.sniff?.(); near(G, A, { d: 1.2, ang: -.4, h: .6, ly: .5 }); }, 2: nan }); void P;
  }); G.clue('b2letter'); done(G, 'post');
}
const swing = G => { const hs = G.area.refs.hammocks; let t = 0; G.tick((dt, rdt) => { t += rdt; for (const h of hs) h.g.rotation.z = Math.sin(t * 1.6) * .12 * Math.exp(-t * .35); if (t > 9) return true; }); };
async function starScene(G) {
  const { nurse: nu, blip: bl } = G.b2.cast, h = G.area.refs.hammocks[2]; await scene(G, async ({ P }) => { atDesk(G); deskCam(G); const nan = () => near(G, nu, { d: 1.05, ang: .35, h: .3, ly: .1, y0: nu.pos.y }); ride(G, bl, false); bl.pos.set(.3, .75, -4.7); bl.root.rotation.set(0, 0, 0); await say(G, T.star.slice(0, 1)); shot(G, [1.5, 1.05, -1.4], [h.x, h.y, h.z], 40); bl.root.scale.setScalar(bl.c.s); await G.tween(1.0, k => bl.pos.set(.3 + (h.x - .3) * k, .75 + (h.y - .75) * k + Math.sin(k * PI) * .5, -4.7 + (h.z + 4.7) * k)); bl.setFace?.('sleepy'); await play(G, T.star.slice(1), { 1: nan }); void P; }); G.brave(); done(G, 'star');
}
async function songScene(G) {
  const R = G.area.refs, b = G.b2; await scene(G, async ({ P, gl, A }) => { at(G, P, 0, -7.35, 0, -8.3); at(G, gl, .75, -7.2, 0, -8.3); at(G, A, -.85, -7.1, 0, -8.3); shot(G, [1.5, 1.0, -5.9], [0, .75, -8.2], 48); G.audio.setMood(null); await U.chimes(G.ui, i => { R.chimes[i].k = 1; }); feel(G, 'blue'); FX.dim(G.audio); gadget(G, 'b2song'); G.audio.setMood('b2stars'); for (const p of [P, gl]) p.lookOverride = undefined;
    G.face(gl, 0, -5); G.face(P, 0, -5); at(G, P, .05, -7.0, .4, -4); P.basePose = sit(P.c); at(G, gl, .62, -6.95, .4, -4); gl.setFace('worried'); shot(G, [.5, 1.1, -3.9], [.2, .8, -8], 54); await play(G, T.blue, { 1: () => near(G, gl, { d: .95, ang: .2, h: .42, ly: .27 }), 3: () => { gl.lookOverride = eye(P, .4); P.lookOverride = eye(gl, .25); shot(G, [.36, .5, -5.55], [.33, .33, -7], 40); } }); await flower(G, 1, T.blueFlower); at(G, A, -.7, -6.6, .4, -4); near(G, A, { d: 1.2, ang: .3, h: .6, ly: .5 }); await G.ui.fade(false, 400); await play(G, T.blueAfter, { 1: () => near(G, b.cast.nurse, { d: 1.05, ang: .35, h: .3, ly: .1, y0: b.cast.nurse.pos.y }) });
  }); G.brave(); done(G, 'song');
}

// ================= the Under-Garden =================
async function underScene(G) { await scene(G, async ({ P, gl, A }) => { at(G, P, 0, -1.7, 0, -8); at(G, gl, .65, -1.9, 0, -8); at(G, A, -.8, -1.5, 0, -8); shot(G, [.6, .6, -.7], [0, 1.6, -9], 62, .07, 14); FX.breath(G.audio); await play(G, T.under, { 1: () => shot(G, [2.0, 1.4, -4.2], [0, 1.2, -12], 58, .1), 2: () => { const s = G.b2.sign; near(G, A, { d: 1.2, ang: .4, h: .6, ly: .5 }); void s; }, 3: () => near(G, P, { d: 1.1, ang: -.3, h: .55, ly: .5 }) }); at(G, P, 0, -3.1, 0, -8); }); done(G, 'under'); }
// what somebody left behind, a hundred years ago: a lantern, a chair and a book with no ending
function leftBehind(G) { const a = G.area, F = G.S.flags, l = a.b2left ||= { x: LEFT.lamp[0] - .15, y: 1.15, z: LEFT.lamp[1] + .1, color: 0xffb050, intensity: 6, dist: 8, bias: 5, mult: 0 }; if (!a.lights.includes(l)) a.lights.push(l); l.mult = F.lamp ? 1 : 0; a.refs.left.light(F.lamp ? 1 : 0); }
const trio = (G, [x, z], s) => { const { P, gl, A } = G.b2; at(G, P, x + s * .8, z + .1, x, z); at(G, gl, x + s * .75, z + .75, x, z); at(G, A, x + s * 1.25, z - .5, x, z); };
async function lampScene(G) {
  const R = G.area.refs, at0 = LEFT.lamp, l = G.area.b2left; await scene(G, async ({ gl, A, P }) => { trio(G, at0, -1); const [x, z] = at0, c = () => shot(G, [x - 1.15, .85, z + 1.45], [x - .2, .58, z], 44); c(); await play(G, T.lamp, { 1: () => near(G, P, { d: 1.1, ang: .4 }), 2: () => near(G, A, { d: 1.2, ang: .4, h: .6 }), 3: () => { feel(G, 'gold'); gl.setPose('cheer'); near(G, gl, { d: .9, ang: .4, h: .45 }); }, 4: async () => { c(); FX.glow(G.audio); await G.tween(1.1, k => { R.left.light(k); l.mult = k; }); shot(G, [x - 2.4, 1.15, z + 2.6], [x - .4, .7, z - 1.2], 54, .1, 12); } }); }); done(G, 'lamp');
}
async function chairScene(G) {
  await scene(G, async ({ gl, A, P }) => { trio(G, LEFT.chair, 1); const [x, z] = LEFT.chair, c = () => shot(G, [x + 1.35, .8, z + 1.55], [x + .1, .42, z], 44); c(); await play(G, T.chair, { 1: () => near(G, A, { d: 1.2, ang: .4, h: .6 }), 2: () => near(G, gl, { d: .9, ang: .4, h: .45 }), 3: async () => { c(); P.basePose = sit(P.c); await G.tween(.5, k => { P.pos.set(x + .8 * (1 - k), .3 * k + Math.sin(k * PI) * .15, z + .1 * (1 - k)); }); P.root.rotation.y = PI - .4; shot(G, [x + 1.0, .85, z - 1.5], [x, .62, z], 42); }, 4: async () => { FX.breath(G.audio); shot(G, [x + .75, 1.0, z + 1.0], [0, 1.35, -19], 40, .12, 10); } }); at(G, P, x + .95, z, x + .3, z - 5); }); done(G, 'chair');
}
async function bookScene(G) {
  const R = G.area.refs; await scene(G, async ({ gl, A, P }) => { trio(G, LEFT.book, -1); const [x, z] = LEFT.book, c = () => shot(G, [x - .55, 1.2, z + .75], [x, .42, z], 40); c(); await play(G, T.book, { 1: () => near(G, A, { d: 1.2, ang: .4, h: .6 }), 2: () => { gl.setFace('shock'); near(G, gl, { d: .9, ang: .4, h: .45 }); }, 3: c, 4: () => { gl.setFace('happy'); near(G, P, { d: 1.1, ang: .4 }); }, 5: async () => { FX.breath(G.audio); G.cam.shake = .05; c(); G.tween(1.8, k => R.left.pages(Math.sin(k * PI))); } }); }); G.brave(); done(G, 'book');
}
const byHer = G => { const { P, gl, A } = G.b2; at(G, P, 0, -16.5, 0, -20); at(G, gl, .8, -16.6, 0, -20); at(G, A, -1.0, -16.2, 0, -20); };
async function hillScene(G) {
  const R = G.area.refs, M = R.mother; mumFace(G); await scene(G, async ({ P, gl, A }) => {
    byHer(G); shot(G, [2.6, 1.0, -11.6], [0, 1.9, -19], 54, .1, 10); await play(G, T.hill, { 1: () => { wave(G, P); near(G, P, { d: 1.3, ang: .6, h: .55, ly: .5 }); }, 3: async () => { P.basePose = crawlPose(P); at(G, P, 0, -17.2, 0, -20); shot(G, [1.7, .7, -15.0], [0, .8, -17.9], 44); FX.breath(G.audio); G.audio.bed('rumble', .7); G.cam.shake = .12; M.lift(.35); } });
    G.audio.setMood(null); M.setGlow(.35, 0xffa040); G.tween(3, k => { R.faceLight.mult = .12 + k * .5; }); for (const p of [P, gl, A]) p.lookOverride = { x: 1.6, y: 2.4, z: -20 }; byHer(G); P.basePose = null; shot(G, [.55, 1.75, -15.6], [1.5, 2.35, -18.9], 38, .12, 7); M.blanket(false); crumbs(G); await G.wait(500); M.open(.12, 1); G.audio.creak?.(.2); await G.wait(900); M.lookAt({ x: 0, y: .5, z: -16.5 }); await say(G, T.eye1); shot(G, [0, 1.5, -13.6], [0, 1.9, -19.5], 52, .05); M.open(.05, .05); await G.wait(600); await say(G, T.eye2);
    G.audio.bed('rumble', 0); G.cam.shake = .1; await play(G, T.eye3, { 1: () => { A.setFace('shock'); near(G, A, { d: 1.2, ang: .3, h: .6, ly: .5 }); }, 2: () => near(G, P, { d: 1.2, ang: .3, h: .5, ly: .5 }), 4: () => { gl.setFace('shock'); feel(G, 'shy'); near(G, gl, { d: .95, ang: -.2, h: .42, ly: .28 }); } });
    A.setFace('happy'); gl.setFace('happy'); M.setGlow(.8, 0xffb050); G.audio.setMood('b2tale'); G.tween(4, k => { R.faceLight.mult = .62 + k * .38; }); const her = () => shot(G, [.3, 1.15, -13.7], [0, 2.0, -19.3], 50, .08, 10); her(); await play(G, T.eye4, { 1: () => { feel(G, 'gold'); FX.glow(G.audio); shot(G, [2.7, 1.1, -14.6], [-.3, 1.5, -18.5], 48, .1); G.walk(gl, .75, -17.4, 1.6, [0, -20]); }, 3: () => { tears(G); shot(G, [-1.3, 1.6, -15.4], [-1.5, 2.0, -19], 42); }, 4: her, 5: () => near(G, P, { d: 1.1, ang: -.3, h: .5, ly: .5 }), 6: her, 7: () => { near(G, A, { d: 1.2, ang: .3, h: .6, ly: .5 }); }, 8: () => shot(G, [1.8, 1.3, -14.6], [.2, 2.0, -19.3], 46, .1), 9: () => { wave(G, A); near(G, A, { d: 1.2, ang: -.2, h: .6, ly: .5 }); }, 11: her, 12: () => { wave(G, P); near(G, P, { d: 1.0, ang: .1, h: .5, ly: .5 }); } });
  }); G.brave(); G.clue('b2hill'); done(G, 'hill'); awake(G);
}
function mumFace(G) { if (G.ui.faces.b2mm) return; const M = G.area.refs.mother, g = M.group, p = g.parent, pos = g.position.clone(), s = g.scale.x, bl = M.isBlanket(); M.blanket(false); M.open(0, 0); for (let i = 0; i < 40; i++) M.update(.1, 1); g.position.set(0, 0, 0); g.scale.setScalar(.2); G.ui.faces.b2mm = G.thumb(g, [.12, .3, 1.35], [0, .24, .1], 30, 0x16302c); g.scale.setScalar(s); g.position.copy(pos); p.add(g); M.open(1, 1); for (let i = 0; i < 40; i++) M.update(.1, 1); M.blanket(bl); }
// bits of moss, shaken off
function crumbs(G) { const n = 60, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07, 0), new THREE.MeshStandardMaterial({ color: 0x4a6a34, roughness: 1 }), n), M = new THREE.Matrix4(), L = Array.from({ length: n }, (_, i) => [(i * 7 % 23) / 23 * 5 - 2.5, 1.2 + (i * 5 % 11) / 6, -18.4 - (i * 3 % 7) * .1, (i * 11 % 17) / 17 - .5, .6 + (i % 5) * .3]); m.frustumCulled = false; G.area.group.add(m); let t = 0; G.tick((dt, rdt) => { t += rdt; L.forEach(([x, y, z, v, w], i) => { const k = Math.max(.03, y + w * t - 3.4 * t * t); m.setMatrixAt(i, M.makeRotationY(i + t * 4 * (k > .03)).setPosition(x + v * t, k, z + t * .5)); }); m.instanceMatrix.needsUpdate = true; if (t > 3.5) { m.removeFromParent(); m.dispose(); return true; } }); }
function awake(G) { const R = G.area.refs, M = R.mother; M.open(.08, .08); M.setGlow(.8, 0xffb050); M.lift(.35); M.lookAt({ x: 0, y: .5, z: -16.5 }); R.faceLight.mult = 1; G.audio.setMood('b2tale'); }
function tears(G) { const n = 10, g = new THREE.SphereGeometry(.05, 18, 14), m = new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, roughness: .02, transparent: true, opacity: .75, emissive: 0x5a90c0, emissiveIntensity: .35 }), t = Array.from({ length: n }, (_, i) => { const q = new THREE.Mesh(g, m); q.scale.y = 1.35; q.userData = { x: (i % 2 ? 1.75 : -1.75) + (i % 3) * .05, o: i * .33 }; G.area.group.add(q); return q; }); let T0 = 0; G.tick((dt, rdt) => { T0 += rdt; for (const q of t) { const k = Math.max(0, T0 - q.userData.o); q.visible = k > 0 && k < 1.5; q.position.set(q.userData.x, 1.95 - k * k * .9, -18.05 + k * .1); } if (T0 > 6) { for (const q of t) q.removeFromParent(); return true; } }); }
async function taleScene(G) {
  const S = G.S, R = G.area.refs, M = R.mother, b = G.b2; mumFace(G); awake(G); await scene(G, async ({ P, gl, A }) => {
    b.hold++; try {
    byHer(G); P.pos.set(-.25, 0, -15.6); at(G, gl, .45, -15.8, 0, -20); at(G, A, -1.0, -15.6, 0, -20); P.basePose = sit(P.c); A.basePose = sit(A.c); const L = b.lights ||= new U.Lights(), PIC = [0, 4.35, -16.6]; L.want = 1; L.mesh.position.set(...PIC); G.scene.add(L.mesh); G.tick(dt => { L.update(dt, G); return !L.mesh.parent; }); const wide = () => shot(G, [.25, 1.0, -10.9], [.05, 2.95, -17.4], 58, .04, 14); for (const p of [P, gl, A]) p.lookOverride = { x: 0, y: 3, z: -18 }; M.lookAt({ x: 0, y: 4.2, z: -15 }); wide(); G.ui.toast(T.taleTip, 2500);
    if (S.tale.length) { L.show(ids(S), 4.6); await G.wait(1200); }
    for (let i = S.tale.length; i < T.tale.length; i++) { const pg = T.tale[i], k = await U.page(G.ui, pg, i, T.tale.length), o = pg.opts[k]; S.tale.push(k); G.save(); L.show(ids(S), 4.6); G.audio.chime ? 0 : 0; FX.glow(G.audio); await say(G, [['N', o[2]]]); await G.wait(500); const lid = [.1, .16, .3, .45, .62][i]; M.open(lid, lid); shot(G, [i % 2 ? 1.3 : -1.1, 1.15, -13.4], [0, 2.35, -19.2], 50, .06); await say(G, [['b2mm', o[3]]]); wide(); }
    M.lookAt({ x: 0, y: .5, z: -16 }); M.open(.75, .78); L.want = 0; shot(G, [.5, 1.2, -13.6], [0, 2.0, -19.3], 48, .1); await play(G, T.asleep, { 1: () => near(G, P, { d: 1.15, ang: .3, h: .5, ly: .4 }), 2: () => { shot(G, [.3, 1.4, -14.2], [0, 1.9, -19.3], 44, .1); M.open(.9, .92); }, 3: () => { M.open(1, 1); M.lift(0); M.setGlow(.5, 0xffa860); FX.breath(G.audio); } }); await G.wait(700); L.mesh.removeFromParent();
    G.audio.setMood('b2bloom'); shot(G, [.5, 1.7, -8.4], [-.1, 1.3, -19], 58, .16, 16); G.tween(6, k => R.bloom(k)); FX.glow(G.audio); await say(G, T.bloom.slice(0, 1)); await elsewhere(G, J1, async a => { shot(G, [a.path(-3.4), 1.75, -3.4], [a.path(-11), .75, -13], 62, .22, 16); a.refs.bloom(.0001); await G.ui.fade(false, 500); G.tween(4, k => a.refs.bloom(k)); FX.glow(G.audio); await G.wait(1800); await say(G, T.bloom.slice(1)); }); b.bloomed = 1;
    at(G, gl, .95, -17.55, 0, -15); gl.setFace('happy'); gl.lookOverride = eye(P, .4); at(G, P, .4, -16.4, .95, -17.6); at(G, A, -.6, -16.0, .9, -17.6); P.basePose = null; A.basePose = null; P.lookOverride = eye(gl, .3); A.lookOverride = eye(gl, .3); shot(G, [2.4, .8, -14.7], [.4, .6, -17.4], 44); await G.ui.fade(false, 500);
    await play(G, T.bye, { 1: () => near(G, gl, { d: .95, ang: .3, h: .42, ly: .28 }), 2: () => { P.setPose('b2peek', 14); near(G, P, { d: 1.1, ang: .3, h: .5, ly: .48 }); G.wait(700).then(() => P.setPose('hands', 9)); }, 4: () => { gl.setPose('cheer'); shot(G, [2.0, .75, -15.0], [.5, .5, -17.2], 42); }, 5: () => near(G, A, { d: 1.25, ang: -.3, h: .6, ly: .5 }) });
    done(G, 'tale'); G.S.area = N1; G.S.spawn = 'home'; G.save(); } finally { b.hold--; }
  }); await popTo(G, N1, 'home'); await say(G, T.home);
}
const ids = S => S.tale.map((k, i) => T.tale[i].opts[k][0]);

// ================= somebody is up =================
function lampLight(G, O) { const a = G.area, l = a.b2lamp ||= { x: 0, y: 1.6, z: 0, color: 0xffa850, intensity: 1.5, dist: 6, bias: 3 }; if (!a.lights.includes(l)) a.lights.push(l); G.tick(() => { if (!O.root.visible || !O.root.parent) { l.on = false; return true; } l.on = true; const y = O.root.rotation.y; l.x = O.pos.x + Math.sin(y) * 1.15; l.z = O.pos.z + Math.cos(y) * 1.15; }); return l; }
function patrol(G, w, W, { speed, sound, caught, reach, tense }) {
  const b = G.b2, a = G.area, pts = a.patrol, m = G.malina.pos; let i = 0, bd = -1; pts.forEach(([x, z], k) => { const d = Math.hypot(x - m.x, z - m.z); if (d > bd) { bd = d; i = k; } }); const near0 = Math.hypot(w.pos.x - m.x, w.pos.z - m.z) < 7 || w.fresh; if (near0) { w.pos.set(pts[i][0], 0, pts[i][1]); w.prev.copy(w.pos); } else { i = 0; let q = 1e9; pts.forEach(([x, z], k) => { const d = Math.hypot(x - w.pos.x, z - w.pos.z); if (d < q) { q = d; i = k; } }); } w.fresh = false;
  const Q = b.pat = { w, W, grace: 5, rest: .5, on: true, stop: () => { w.go = null; W.reset(); b.sees = 0; }, end: () => { Q.on = false; w.go = null; W.reset(); b.sees = 0; b.pat = null; w.onStep = null; } }; w.onStep = () => { const d = Math.hypot(w.pos.x - m.x, w.pos.z - m.z); if (!b.far && d < 12) sound((1 - d / 12) ** 1.4); };
  G.tick(dt => { if (!Q.on || b.pat !== Q) return true; const d = Math.hypot(w.pos.x - m.x, w.pos.z - m.z), free = !G.lock && !G.ui.panelOpen && !G.ui.talking; if (!free) { w.go = null; W.update(0, true); return; }   /* being moved about by a scene is not a footstep */ Q.grace -= dt; const was = b.sees; b.sees = W.k; if ((was > 0) !== (W.k > 0)) hud(G); const t = d < (Q.t ? 11 : 8); if (t !== Q.t) { Q.t = t; G.audio.setMood(t ? tense : a.music); }
    if (W.k > 0) { w.go = null; if (w === b.cast.O) G.turnTo(w.root, m.x - w.pos.x, m.z - w.pos.z, dt, 2.2); Q.rest = 1.2; } else if (!w.go) { Q.rest -= dt; if (Q.rest <= 0) { i = (i + 1) % pts.length; w.go = { x: pts[i][0], z: pts[i][1], speed, res: () => { Q.rest = .6 + (i % 3) * .5; } }; } }
    const hid = Q.grace > 0 || G.noSee || reach(b); if (W.update(dt, hid)) { Q.on = false; G.run(() => caught(G)); return true; } });
}
function ottilie(G) { const b = G.b2, path = G.area.path, had = b.cast.O?.root.visible && G.npcs.includes(b.cast.O), O = had ? b.cast.O : cast(G, 'O', path(-16), 0, -16); if (!had) O.fresh = true; O.basePose = POSES.b2lamp; O.lookOverride = null; lampLight(G, O); const W = watcher(G, O, { range: 7, cone: .7, y: 2.75, onNotice: () => { if (!b.noted) { b.noted = 1; G.ui.toast(T.tipBoo, 6000, true); } } }); patrol(G, O, W, { speed: 1.1, sound: g => FX.slipper(G.audio, g), caught: caughtBy('O'), tense: 'b2sneak', reach: q => q.peek > 0 || q.low }); }
function malina(G) { const b = G.b2, had = b.M.root.visible && G.npcs.includes(b.M), M = had ? b.M : walker(G, -2.4, -1.6); if (!had) M.fresh = true; M.basePose = POSES.b2sleepwalk; const W = listener(G, M, { range: 7.5, y: 1.95, onNotice: () => { if (!b.heard) { b.heard = 1; G.ui.toast(T.tipCreep, 6000, true); } } }); patrol(G, M, W, { speed: .85, sound: g => FX.pat(G.audio, 1.4 * g), caught: caughtBy('M'), tense: 'b2sneak', reach: q => q.low }); }
const caughtBy = who => async G => {
  const b = G.b2, S = G.S, w = who === 'O' ? b.cast.O : b.M, k = who === 'O' ? 'byO' : 'byM', L = who === 'O' ? T.caughtO : T.caughtM, lines = L[S[k] ? 1 + (S[k] - 1) % (L.length - 1) : 0], back = [G.area.id, HOME[G.area.id]], first = !S.catches; S[k]++; S.catches++; G.save(); b.pat = null; b.sees = 0; w.onStep = null; w.mark.visible = false; G.audio.womp?.();
  await scene(G, async ({ P }) => { const s = w.c.s * (who === 'M' ? 1.25 : 1), y = Math.atan2(P.pos.x - w.pos.x, P.pos.z - w.pos.z); w.root.rotation.y = y; w.pos.set(P.pos.x - Math.sin(y) * .62, 0, P.pos.z - Math.cos(y) * .62); w.prev.copy(w.pos); w.setPose('b2scoop', 9); w.lookOverride = P.pos; P.root.rotation.y = y + PI; const X = P.pos.x, Z = P.pos.z, big = who === 'O', D = big ? 3.5 : 2.7, ty = big ? 1.15 : .8, r = [1.25, -1.25, .9, -.9, 1.7, -1.7, .55, -.55, 2.2, -2.2, 2.7, -2.7].map(k => y + k).reduce((a, q) => freeAt(G, { x: X, z: Z }, q, D) > freeAt(G, { x: X, z: Z }, a, D) + .1 ? q : a), side = [X + Math.sin(r) * D, Z + Math.cos(r) * D]; shot(G, [side[0], big ? 1.4 : 1.1, side[1]], [X, big ? 1.2 : .95, Z], 48); await say(G, lines.slice(0, 1)); w.setPose('b2hold', 6); await G.tween(.8, k => { P.pos.y = k * ty; P.root.rotation.z = Math.sin(k * PI) * .15; }); shot(G, [side[0], ty + .55, side[1]], [X, ty + (big ? .5 : .35), Z], 46); void s; await say(G, lines.slice(1)); await G.ui.fade(true, 500); w.setPose(null); });
  wearHat(b.M, false); G.setArea(N1, 'caught'); await G.ui.fade(false, 600); G.audio.hic?.(); await say(G, T.caughtBack[first ? 0 : 1]); await popTo(G, ...back);
};

// ================= everything in its place =================
const LOOK = { [N1]: [{ exposure: 1.18, tint: [1, 1, 1.03] }, [0, 1.6, -5]], [J1]: [{ exposure: 1.24, tint: [.97, 1.01, 1.03], bloom: .2 }, [0, 1.8, -11]], [P1]: [{ exposure: 1.16, tint: [1.03, 1, .96], bloom: .3 }, [-.1, .7, -6]], [K1]: [{ exposure: 1.18, tint: [1, 1, 1.02] }, [-1.8, 1.2, -4]], [L1]: [{ exposure: 1.18, tint: [1.01, 1, 1.02], bloom: .24 }, [0, 1.6, -4.5]], [U1]: [{ exposure: 1.2, tint: [.96, 1.02, 1.03], bloom: .34 }, [0, 2, -11]] };
function look2(G, a) { const [f, e] = LOOK[a.id]; film(G, a.dawn ? { exposure: 1.02, tint: [1.03, 1, .96], bloom: .16 } : f); G.scene.fog.color.set(a.fog[0]); G.scene.fog.density = a.fog[1]; bakeEnv(G, a, e, { k: .7, again: a.dawn && !a.dawnEnv }); if (a.dawn) a.dawnEnv = true; }
const SIGN = { [J1]: ['tree', 1.75, -25.6, -.35], [P1]: ['pipes', -4.25, -2.35, -1.2], [K1]: ['kitchen', -3.2, -11.2, .5], [L1]: ['loft', 1.15, -1.75, -.35], [U1]: ['under', 1.55, -3.1, -.45] };
function props(G, a) {
  if (a.b2props) return; a.b2props = true; a.trailBlocked ||= () => false; const s = SIGN[a.id]; if (s) { const [k, x, z, ry] = s, m = A2.makeSign(T.signs[k][0], 3 + Object.keys(T.signs).indexOf(k) * 2, a.id === P1 ? .72 : 1); m.position.set(x, 0, z); m.rotation.y = ry; a.group.add(m); a.solids.push({ x0: x - .22, x1: x + .22, z0: z - .16, z1: z + .16, on: true, tall: false }); }
  if (a.id === K1) { const r = a.refs.mouse; a.refs.mouseAt = Array.isArray(r) ? (r.length > 2 ? r : [r[0], 0, r[1]]) : [4.35, 0, -5.2]; } }
export function enter(G, id) {
  const a = G.area, S = G.S, F = S.flags, b = G.b2, R = a.refs, ui = G.ui; ui.voices = VOICES; ui.timer(null); G.poi = null; G.chase = null; b.pat = null; b.sees = 0; b.peek = 0; b.rest = 0; b.idle = 0; b.far = false; b.park0 = b.park1 = 0; for (const p of [b.M, b.L, b.cast.O]) if (p) p.root.visible = false; wearHat(b.M, false); props(G, a); if (!S.visited.includes(id)) S.visited.push(id);
  const P = b.P, gl = b.gl, A = b.A; for (const p of G.party) { p.stay = true; p.root.scale.setScalar(p.c.s); p.pos.y = 0; p.root.rotation.x = p.root.rotation.z = 0; p.want = null; p.lid = p.c.lid ?? -.75; } P.setFace('happy'); A.setFace('happy'); gl.root.visible = !!F.hatch && (!F.tale || id === U1); feel(G, mood2(F)); gl.setFace('happy'); G.cam.baseFov = id === P1 ? 68 : 60; if (G.camera.far !== 80) { G.camera.far = 80; G.camera.updateProjectionMatrix(); }
  if (id === N1) {
    R.cot.side(F.cot && !F.sleep ? 1 : 0); R.string.visible = !F.flap; R.door.userData.flap(F.flap ? 1 : 0); R.prints.visible = !!F.sleep; if (!F.sleep) { inBed(G, b.L, -3.5, -7.85); } if (F.tale && !a.dawn) { R.dawn(); G.rig.setArea(a); }
    const h = bottle(G), e = egg(G); e.visible = !!F.cot; if (F.hatch) e2(G); else if (!F.bottle) { h.position.set(-3.3, .66, -1.52); h.rotation.set(0, 0, .06); } if (F.sleep) { const M = sibling(G, b.M, 1.25, -1.1, -4.8, 1.4); wearHat(M, true); sibling(G, b.L, 1.2, -1.7, -5.8, 1.6); P.pos.set(2.5, .05, -6.5); }
    if (!F.alia) { b.park1 = 1; A.pos.set(.4, .33, -9.05); A.root.rotation.set(0, .5, 0); A.basePose = { ...sit(A.c), torso: [.25, 0, .12], head: [.35, 0, .2] }; A.setFace('sleepy'); A.lid = 1; A.lookOverride = null; }
    const act = (k, run, r = .95) => G.act({ x: WHERE[k][1], z: WHERE[k][2], r, label: T.labels[k], when: () => next(G) === k && F.intro, run: () => run(G) }); act('cot', cotScene, 1.2); act('egg', eggScene); act('bottle', bottleScene); act('hatch', hatchScene); act('alia', aliaScene); act('flap', flapScene); act('sleep', sleepScene, 1.1); if (!F.intro) G.trigs.push({ when: () => true, run: () => G.run(() => introScene(G)) });
  }
  if (id === J1) {
    const wake = F.tale; R.flowers[0].snap(F.feed ? 1 : 0); R.flowers[1].snap(F.song ? 1 : 0); R.flowers[2].snap(F.dark ? 1 : 0); R.tree.open(F.door ? 1 : 0); R.can(F.can ? 1 : 0); R.grate.open(F.grate ? 1 : 0); R.bloom(wake ? 1 : 0); const fr = cast(G, 'frog', ...R.frogAt, 1.35); void fr;
    const act = (k, run, when, r = 1.05, label = T.labels[k]) => G.act({ x: WHERE[k][1], z: WHERE[k][2], r, label, when: () => F.jungle && when(), run: () => run(G) }); act('frog', frogScene, () => !F.frog); act('can', canScene, () => F.frog && !F.can); act('frog2', frog2Scene, () => F.can && !F.frog2); act('tree', treeScene, () => !F.tree, 1.4); act('grate', grateScene, () => F.dark && !F.grate); act('door', doorScene, () => F.tree && F.dark && F.feed && F.song && !F.door, 1.4);
    act('frog', () => say(G, F.frog2 ? T.frogAfter[b.fa = ((b.fa ?? -1) + 1) % T.frogAfter.length] : T.frog0[0].length ? T.frog0 : []), () => F.frog && !F.can || F.frog2, 1.05, T.labels.frog2); if (!F.jungle) G.trigs.push({ when: () => true, run: () => G.run(() => jungleScene(G)) }); else if (!F.tale) ottilie(G); G.thinkers.push({ obj: b.cast.O || { visible: false }, y: 2.7, text: T.thoughts.ott });
  }
  if (id === P1) {
    if (!F.hurry) { const s = cast(G, 'snail', PIPEY.snail[0], 0, PIPEY.snail[1], -H); s.letter.visible = true; } if (!F.lost) { const w = blipAt(F), l = cast(G, 'blip', w[0], .3, w[1], 0); l.lookOverride = null; l.root.scale.setScalar(l.c.s * .85); }
    G.act({ x: WHERE.hurry[1], z: WHERE.hurry[2], r: 1, label: () => F.feed ? T.labels.hurry : T.labels.hurry.replace('Pick up', 'Talk to'), when: () => !F.hurry, run: () => F.feed ? hurryScene(G) : say(G, T.snail0) }); for (const k of ['blip1', 'blip2', 'lost']) G.act({ x: WHERE[k][1], z: WHERE[k][2], r: .95, label: T.labels[k], when: () => next(G) === k, run: () => blipScene(G, k) }); if (!F.pipes) G.trigs.push({ when: () => true, run: () => G.run(() => pipesScene(G)) });
  }
  if (id === K1) {
    cast(G, 'mouse', ...R.mouseAt, -H); R.tin.open(F.tin ? 1 : 0); const act = (k, run, when, r = 1) => G.act({ x: WHERE[k][1], z: WHERE[k][2], r, label: T.labels[k], when, run: () => run(G) }); act('mouse', mouseScene, () => F.kitchen && !F.mouse); act('tin', tinScene, () => F.mouse && !F.tin); act('cupboard', cupboardScene, () => F.mouse && !F.cupboard); act('feed', feedScene, () => F.tin && F.cupboard && !F.feed, 1.2); act('mouse', () => say(G, T.mouseAfter[b.ma = ((b.ma ?? -1) + 1) % 3]), () => F.feed);
    if (!F.kitchen) G.trigs.push({ when: () => true, run: () => G.run(() => kitchenScene(G)) }); if (F.tin && !F.feed) malina(G); G.thinkers.push({ obj: b.M, y: 2.0, text: T.thoughts.mal });
  }
  if (id === L1) {
    cast(G, 'nurse', ...R.nurse, 0); R.hammocks.forEach((h, i) => { if (i === 2 && !F.star) return; const l = (b.liz ||= [])[i] ||= (() => { const p = P2.starLizard({ s: 1.0, hue: [0xffe9a0, 0xffc0a0, 0xc8d8ff, 0xd8ffc0][i % 4] }); p.beat = t => .35 + .3 * Math.sin(t * .8 + i); return p; })(); G.addNpc(l); l.root.visible = true; l.pos.set(h.x, h.y, h.z); l.prev.copy(l.pos); l.root.rotation.y = i * 1.3; l.lookOverride = null; }); if (F.post) { const s = cast(G, 'snail', .62, 0, -4.95, -.5); s.letter.visible = false; }
    const act = (k, run, when, r = 1.1, label = T.labels[k]) => G.act({ x: WHERE[k][1], z: WHERE[k][2], r, label, when, run: () => run(G) }); act('post', postScene, () => F.hurry && F.loftIn && !F.post); act('star', starScene, () => F.lost && !F.star); act('song', songScene, () => F.star && !F.song); [[0, .55, .1], [4, .6, .1], [5, -.6, .1]].forEach(([i, dx, dz], n) => { const h = R.hammocks[i]; G.act({ x: h.x + dx, z: h.z + dz, r: .7, last: true, label: T.labels.dream, when: () => F.loftIn, run: async () => { const k = 'dream' + n; if (F[k]) return say(G, T.dreamAfter); F[k] = 1; G.save(); G.audio.snore?.(); await say(G, T.dreams[n]); } }); }); act('post', () => say(G, (F.song ? T.nurseAfter : F.star ? T.nurseSong : T.nurseWait)[F.song ? (b.na = ((b.na ?? -1) + 1) % 2) : 0]), () => F.post && !(F.lost && !F.star), 1.1, 'Talk to Nan Pin'); if (!F.loftIn) G.trigs.push({ when: () => true, run: () => G.run(() => loftScene(G)) });
  }
  if (id === U1) {
    const M = R.mother; R.bloom(F.tale ? 1 : 0); M.lookAt(null); M.blanket(!F.hill); if (F.hill && !F.tale) awake(G); else { M.open(1, 1); M.lift(0); M.setGlow(F.tale ? .5 : .1, 0xffa860); R.faceLight.mult = F.tale ? .8 : .12; } const act = (k, run, when) => G.act({ x: WHERE[k][1], z: WHERE[k][2], r: 1.3, label: T.labels[k], when, run: () => run(G) }); leftBehind(G); for (const [k, f] of [['lamp', lampScene], ['chair', chairScene], ['book', bookScene]]) act(k, f, () => next(G) === k); act('hill', hillScene, () => F.book && !F.hill); act('tale', taleScene, () => F.hill && !F.tale); if (!F.under) G.trigs.push({ when: () => true, run: () => G.run(() => underScene(G)) }); if (F.tale) { b.park0 = 1; at(G, gl, .95, -17.55, 0, -10); }
  }
  if (F.hurry && !F.post) ride(G, cast(G, 'snail', 0, 0, 0)); if (F.lost && !F.star) { const l = cast(G, 'blip', 0, 0, 0); l.beat = t => .75 + .25 * Math.sin(t * 6); ride(G, l); }
  // doors, signs, and everything that opens
  const open = { [J1]: () => id !== N1 || !!F.flap, [P1]: () => id !== J1 || !!F.grate, [U1]: () => !!F.door && !F.tale }; for (const d of a.doors) G.act({ x: d.x, z: d.z, r: id === J1 && d.to === U1 ? 1.2 : .95, label: d.to === U1 ? T.labels.down : id === N1 ? T.labels.door : T.arrow[d.to], when: () => (open[d.to]?.() ?? true) && !(id === N1 && F.tale), run: () => through(G, d.to) });
  if (SIGN[id]) { const [k, x, z, ry] = SIGN[id]; G.act({ x: x + Math.sin(ry) * .55, z: z + Math.cos(ry) * .55, r: .8, last: true, label: T.labels.sign, when: () => !b.pat || b.sees === 0, run: async () => { if (!S.signs.includes(k)) S.signs.push(k); G.save(); await U.sign(ui, T.signs[k], 3 + Object.keys(T.signs).indexOf(k)); } }); }
  for (const o of a.opens) { o.set(S.opened.includes(o.key) ? 1 : 0); if (o.key === 'cupboard') continue; G.act({ x: o.x, z: o.z, r: .95, last: true, label: T.opens[o.key][0], when: () => !S.opened.includes(o.key) && (id !== N1 || F.cot), run: async () => { G.audio.creak?.(.4); await G.tween(.8, k => o.set(k)); S.opened.push(o.key); G.save(); await say(G, T.opens[o.key][1]); } }); }
  G.thinkers.push({ obj: A, y: .95, text: () => F.alia ? T.thoughts.ali : 'Zzz.' }, { obj: b.L, y: .4, text: T.thoughts.lou }); ui.on('squeak', () => peek(G)); ui.on('alia', () => hop(G)); G.tick((dt, rdt) => every(G, dt, rdt)); a.ceil = () => roof(G, G.malina.pos.x, G.malina.pos.z); eyes(G, 1); G.cam.snap(P.pos); fixLook(G); goal(G); hud(G); look2(G, a); if (a.dawn) G.audio.setMood('b2morning');
}
// how the world is filmed from down here
function eyes(G, dt) { const b = G.b2, m = G.malina.pos, low = b.low = isLow(G, m.x, m.z), k = dt >= 1 ? 1 : 1 - Math.exp(-4 * dt), c = G.cam, pen = G.area.id === N1 && m.x > 1.9 && m.x < 3.5 && m.z < -5.7 && m.z > -7.5, D = low ? Math.min(1.75, G.area.cam.dist) : pen ? 2.0 : G.area.cam.dist, B = low ? .36 : pen ? 1.22 : .68, to = (o, key, v) => { o[key] = (o[key] ?? v) + (v - (o[key] ?? v)) * k; }; if (dt >= 1) { G.eye = low ? .4 : .62; c.base = B; c.dist = D; } to(G, 'eye', low ? .4 : .62); to(c, 'base', B); to(c, 'dist', D); G.area.camH = G.camera.position.y; }
// pictures that only areas out of sight are using come off the graphics chip; three.js puts them back by itself when she returns
const texOf = (root, set = new Set()) => { root.traverse(o => { for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture) set.add(m[k]); for (const k in m.uniforms || {}) if (m.uniforms[k].value?.isTexture) set.add(m.uniforms[k].value); } }); return set; };
function lighten(G) {
  const gone = Object.values(G.areas).filter(a => a !== G.area && a.group && !a.group.visible), used = new Set(), old = new Set();
  for (const c of G.scene.children) if (!gone.some(a => a.group === c)) texOf(c, used);
  // four photographs that are only ever seen small, dark or at a slant: half the size is a quarter of the memory
  const half = new Map(); for (const t of used) { const im = t.image; if (im?.width > 600 && /(knitted_fleece_(diff|nor)|mossy_rock_(diff|nor)|bark_brown_02_nor|plastered_wall_04_nor)\./.test(im.currentSrc || im.src || '')) half.set(t.source, im); }
  for (const [src, im] of half) { const c = document.createElement('canvas'); c.width = im.width >> 1; c.height = im.height >> 1; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); src.data = c; src.needsUpdate = true; }
  if (half.size) for (const c of G.scene.children) for (const t of texOf(c)) if (half.has(t.source)) t.dispose();
  for (const a of gone) texOf(a.group, old); for (const t of old) if (!used.has(t) && !t.isRenderTargetTexture) t.dispose();
}
function every(G, dt, rdt) {
  if (G.b2.texFor !== G.area) { G.b2.texFor = G.area; lighten(G); }
  const b = G.b2, P = b.P; for (const p of G.party) P2.lodStep(p, G.camera.position); for (const p of G.npcs) if (p.lods || p === b.cast.O) P2.lodStep(p, G.camera.position);
  { const s = A2.SEE, on = b.hold || b.far || G.ui.panelOpen ? 0 : 1; s.a.value.copy(G.camera.position); s.b.value.set(P.pos.x, P.pos.y + .55, P.pos.z); s.k.value = on ? Math.min(1, s.k.value + rdt * 4) : 0; }
  G.rig.spot.shadow.autoUpdate = G.area.id !== J1 || !!(b.odd ^= 1);   /* the moon shadows in the garden are the dearest thing here: every other frame is plenty */ if (b.far) return; eyes(G, rdt); G.speed = b.low ? 1.65 : 2.6; b.crawl = damp(b.crawl, b.low ? 1 : 0, 8, dt);
  if (!b.hold && !P.go) { const still = P.w < .05 && !G.lock; b.idle = still ? b.idle + dt : 0; if (b.low) gait(G, P, true, dt); else if (b.idle > 6 && !(b.peek > 0)) { P.basePose = P._sit ||= sit(P.c); P.poseK = 5; } else if (P.basePose === P._sit || P.basePose === P._cr) P.basePose = null; if (!b.park1) gait(G, b.A, isLow(G, b.A.pos.x, b.A.pos.z), dt); }
  if (b.cheer > 0) { b.cheer -= dt; if (b.cheer <= 0) { P.setPose(null); b.A.setPose(null); } }
  company(G, dt); peekStep(G, dt); glowLight(G, dt); if (has(G, 'bottle') && !has(G, 'hatch') && !b.hold && G.area.id === N1) { const h = bottle(G), dx = P.pos.x - h.position.x, dz = P.pos.z - h.position.z, d = Math.hypot(dx, dz); if (d > .62) { h.position.x += dx / d * (d - .62); h.position.z += dz / d * (d - .62); } h.position.y = .07; h.rotation.order = 'YXZ'; h.rotation.set(-H, Math.atan2(-dx, -dz), 0); }
  if (G.clueT > 0 && G.ui.clueEl) { const v = G.tmp.set(P.pos.x, b.low ? .75 : 1.0, P.pos.z).project(G.camera), e = G.ui.clueEl.style; e.left = Math.min(innerWidth - 150, Math.max(150, (v.x + 1) / 2 * innerWidth)) + 'px'; e.top = Math.max(120, (1 - v.y) / 2 * innerHeight) + 'px'; }
  if (G.mind > 0 && !b.minded) { b.minded = 1; if (!(b.pat)) G.ui.toast(T.mindBaby, 5000); } if (!(G.mind > 0)) b.minded = 0;
  b.br = (b.br ?? 9) - dt; if (b.br < 0) { b.br = 13 + (G.t % 5); if (G.S.flags.intro && !G.S.flags.tale && !G.lock) FX.breath(G.audio, G.area.id === U1 ? .8 : .28); }
}

export async function showComplete(G) {
  const S = G.S, b = G.b2; S.done = true; G.clue('b2hill'); G.save(); G.lock++; if (pop) pop.hidden = true; G.ui.cine(false); G.ui.hud(false); G.audio.setMood('complete'); b.hold++; G.cam.cut([3.4, 1.5, -8.2], [.6, 1.3, -4.6], 52); G.cam.move([1.0, .8, -3.6], [3.3, 3.8, -5.8], 14, 60);
  const n = Object.keys(T.opens).length; await G.ui.complete(S, Math.max(1, Math.round(S.t / 60)), { c: T.complete, clue: 'b2hill', extra: `<div><b>${S.opened.length}/${n}</b>things opened</div><div><b>${3 - S.hops}</b>pops</div>` }); try { localStorage.removeItem('tt-save-b2'); } catch { /* private browsing */ } location.reload();
}
void NAMES;
