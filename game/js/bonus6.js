// bonus6.js — the story of the bonus chapter "The Hotel for Ghosts". She runs the hotel for one night: decorates the rooms, signs the guests in, and finds out who Room 9 is.
// next(G) is the single source of what happens next: goal, hint and clue all read it.
// Save: S.rooms (every room exactly as she made it), S.guests (who has which key), S.inside / S.tried / S.suits (guests), S.gifts (Room 9's own things), S.name (the sign).
import * as THREE from 'three';
import { BUILD, CEIL, SETS6, NUM, K, bx, lat, sp, cy, candle } from './b6areas.js';
import { TB, LIKES } from './b6story.js';
import { NAMES } from './story.js';
import { furnish, decorate, frame, nightBg, def, poof, bedIn, checkIn, guestBook, signName } from './b6ui.js';
import { LAMP, makes, portrait, lampStep, secret, footprints } from './b6people.js';
import { dressBaron } from './b1people.js';
import { JUNKMESH, POSES } from './characters.js';
import { watcher } from './sneak.js';
import { Batch, additive, TEX, lightPool } from './gfx.js';
import { preload, polishCast, film, bakeEnv } from './look.js';
import './b6music.js';
export { BUILD, CEIL };

const PI = Math.PI, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), has = G => G.S.gadgets.includes('b6lamp'), ORDER = ['b6wi', 'b6ro', 'b6pe', 'b6ag', 'b6kn'], ROOM5 = ['b6turret', 'b6long', 'b6bay', 'b6attic', 'b6cellar'];
const GIFT = { b6wi: 'hlamp', b6ro: 'hrug', b6pe: 'hplan', b6ag: 'hchair', b6kn: 'hbed', b6st: 'hcup' }, VISIT = ['b6v1', 'b6v2', 'b6v3'];
export const TABS = [['b6book', TB.bookT, S => S.flags.turret]], END = ['b6garden', 'end'];
export const prepare = () => preload(...SETS6);
export const fresh = prev => ({ v: 1, area: 'b6garden', spawn: 'start', flags: {}, words: [...(prev?.words || [])], clues: [...(prev?.clues || [])], junk: [], gadgets: [], heart: 5, t: 0, done: false, rooms: {}, guests: {}, inside: [], tried: [], suits: [], gifts: [], opened: [], said: {}, lead: null, name: null, catches: 0, vn: 0 });

// ---------- what to do next ----------
const PARTS = ['b6blue', 'b6wick', 'b6wire'], guestStep = (S, k) => !S.guests[k] ? 'in_' + k : !bedIn(S.rooms[S.guests[k]]) || !S.inside.includes(k) ? 'make_' + k : !S.tried.includes(k) ? 'try_' + k : null;
export function next(G) {
  const S = G.S, F = S.flags, g = k => guestStep(S, k), run = (...l) => l.find(k => !F[k]);
  if (!F.pumble) return G.area?.id === 'b6garden' ? 'door' : 'pumble';
  return run('turret', 'supper', 'bell1') || (!has(G) && ((p => p ? 'get_' + p : 'invent')(PARTS.find(p => !S.junk.includes(p))))) || run('reveal') || g('b6wi') || run('bell2') || g('b6ro') || g('b6pe') || run('stout1', 'flag', 'er_pe', 'er_ro', 'insp', 'bell3') || g('b6ag') || g('b6kn')
    || run('baron', 'stout2', 'moon', 'er_kn', 'nine_bell', 'key9', 'nine', 'nine_in') || (k => k && 'g_' + k)(Object.keys(GIFT).find(k => !S.gifts.includes(GIFT[k]))) || (!bedIn(S.rooms.b6nine) && 'make_co') || run('try_co', 'gran', 'dawn') || 'free';
}
const AT = {                                                                       // step: area, x, z, label, icon
  door: ['b6garden', 1.55, -2.6, 'The red front door', '🚪'], pumble: ['b6hall', -1.6, -.5, 'Mr. Pumble, at the desk', '🤧'], turret: ['b6turret', 0, .4, 'Room 1, the Turret Room', '🛏️'], supper: ['b6kitchen', -1.1, -.35, 'Mrs. Stout, by the range', '🥞'], bell1: ['b6hall', -.4, .3, 'The desk in the hall', '🛎️'],
  get_b6blue: ['b6linen', .55, -.8, 'The blue bottle, on the little round table', '🧪'], get_b6wick: ['b6garden', -6.2, .3, 'The candle stub, by the lamp post', '🕯️'], get_b6wire: ['b6kitchen', 1.95, .6, 'The egg whisk, on the big table', '🥣'], reveal: ['b6hall', 1.9, .1, 'The settee, with the dent in it', '💙'],
  bell2: ['b6hall', -.6, .4, 'The desk in the hall', '🛎️'], stout1: ['b6kitchen', -1.1, -.35, 'Mrs. Stout, by the range', '🔔'], flag: ['b6linen', -.4, 1.0, 'The washing basket', '🧺'], insp: ['b6hall', .4, .2, 'The front door, in the hall', '✊'], bell3: ['b6hall', -.6, .4, 'The desk in the hall', '🛎️'], baron: ['b6hall', -.6, .5, 'The desk in the hall', '👻'], stout2: ['b6kitchen', -1.1, -.35, 'Mrs. Stout, by the range', '🔔'],
  moon: ['b6garden', 5.7, -1.6, 'The glowing flower bed', '🌼'], nine_bell: ['b6kitchen', -1.1, -.35, 'Mrs. Stout, by the range', '🍲'], key9: ['b6hall', -1.0, -2.35, 'The key board, behind the desk', '🗝️'], nine: ['b6nine', 0, 0, 'Room 9, at the end of the corridor', '🚪'], nine_in: ['b6nine', 0, .3, 'Room 9', '💙'], g_b6st: ['b6kitchen', -1.1, -.35, 'Mrs. Stout, by the range', '🫖'], make_co: ['b6nine', 0, .4, 'Room 9', '🛏️'], try_co: ['b6nine', 0, .8, 'Miss Crumpet, by the door', '💛'], gran: ['b6hall', .6, .2, 'Breakfast, in the hall', '🍞'], dawn: ['b6garden', 1.3, .2, 'The sign, over the front door', '🌅'],
};
const who = k => k.includes('_b6') ? k.slice(k.indexOf('_') + 1) : k === 'er_pe' ? 'b6pe' : k === 'er_ro' ? 'b6ro' : k === 'er_kn' ? 'b6kn' : null;
const where = (G, k) => { const co = k === 'try_co' && G.area.id === 'b6nine' && G.npcs.find(n => n.key === 'b6co'); if (co) return ['b6nine', ...near(G, co.pos.x, co.pos.z), AT[k][3], AT[k][4]]; if (AT[k]) return AT[k]; const w = who(k); if (!w) return null; if (k.startsWith('in_')) return ['b6hall', -1.6, -.55, 'The register, on the desk', '🖋️']; const p = G.npcs.find(n => n.key === w), at = p ? [p.pos.x, p.pos.z] : [0, .3]; return [G.S.guests[w], ...(k.startsWith('make_') ? [0, .3] : near(G, ...at)), k.startsWith('make_') ? TB.places[G.S.guests[w]] : NAMES[w] + ', in ' + TB.places[G.S.guests[w]].split(',')[0], k.startsWith('make_') ? '🛏️' : '💬']; };
const LINKS = { b6garden: ['b6hall'], b6hall: ['b6garden', 'b6kitchen', 'b6linen', 'b6up'], b6kitchen: ['b6hall', 'b6cellar'], b6linen: ['b6hall'], b6cellar: ['b6kitchen'], b6up: ['b6hall', 'b6turret', 'b6long', 'b6bay', 'b6attic', 'b6nine'], b6turret: ['b6up'], b6long: ['b6up'], b6bay: ['b6up'], b6attic: ['b6up'], b6nine: ['b6up'] };
function hop(from, to) { const prev = { [from]: null }, q = [from]; while (q.length) { const r = q.shift(); if (r === to) break; for (const n of LINKS[r]) if (!(n in prev)) { prev[n] = r; q.push(n); } } let r = to; while (prev[r] && prev[r] !== from) r = prev[r]; return r; }
const text6 = (G, set) => { const k = next(G), w = who(k); return (set[k] || set[k.split('_')[0]] || '').replace('%', w ? NAMES[w] : '').replace('#', w && G.S.guests[w] ? TB.places[G.S.guests[w]] : ''); };
export const hint = G => text6(G, TB.hints);
export function clue(G) {
  const k = next(G); if (k === 'invent') return { icon: '🔧', text: TB.invent }; if (k === 'free') { const v = visitor(G); return v && G.area.id === 'b6hall' ? { icon: '👋', text: `${NAMES[v]}, in the hall`, x: .35, z: .9 } : v ? { icon: '👋', text: 'Somebody new is in the hall. ' + (G.area.id === 'b6hall' ? '' : `First: ${TB.places[hop(G.area.id, 'b6hall')]}.`), ...doorTo(G, 'b6hall') } : { icon: '🏨', text: TB.hints.free }; }
  const [ar, x, z, text, icon] = where(G, k); if (ar === G.area.id) return (k === 'turret' || k.startsWith('make_')) ? { icon: '🎨', text: `${text}. Press Decorate` } : k === 'nine_in' ? { icon, text: 'Press Blue Lamp' } : k === 'reveal' && dist({ x, z }, G.malina.pos) < 1.2 ? { icon, text: 'Press Blue Lamp', x, z } : { icon, text, x, z };
  return { icon, text: `${text}. First: ${TB.places[hop(G.area.id, ar)]}.`, ...doorTo(G, ar) };
}
const doorTo = (G, ar) => { const h = hop(G.area.id, ar), d = G.area.doors.find(q => q.to === h); return { x: d?.x, z: d?.z }; };
const goal = G => { G.ui.setGoal(new DOMParser().parseFromString(text6(G, TB.goals), 'text/html').body.textContent); G.ui.btn.invent.classList.toggle('glow', next(G) === 'invent'); };
const step = (G, k) => { G.flag(k); goal(G); hud(G); };

// ---------- the camera: every place is an open doll's house, seen from the front ----------
function dollCamera(G) {                                                           // (cam.update is wrapped on the camera object, and only does anything in this chapter's places; camera.js is untouched)
  const cam = G.cam; if (cam.b6) return; cam.b6 = 1; const was = cam.update.bind(cam); let last = null, f = null, w = 0;
  cam.update = (dt, t, ...r) => {
    const a = G.area, on = a?.doll && cam.mode === 'follow', c = G.camera, deco = document.body.classList.contains('b6on');
    if (a?.doll && !a.open) { const v = a.X1 ? !on && Math.abs(cam.pos.z) < 1.2 : !on && !deco && inside(a, cam.pos); for (const o of [a.front, a.lid, ...(a.fronts || [])]) o.visible = v; }
    if (!on) { last = null; return was(dt, t, ...r); } cam.yaw = 0; let P, L; const k = last === a ? 1 - Math.exp(-4 * dt) : 1;
    if (a.guest) { if (last !== a || w !== innerWidth) { f = frame(G, a, { top: .8, bot: -.97, side: .94 }); w = innerWidth; } const lx = t.x * .08, lz = t.z * .08; P = [f.pos[0] + lx, f.pos[1], f.pos[2] + lz]; L = [f.look[0] + lx, f.look[1], f.look[2] + lz]; cam.fov = f.fov; }
    else { const q = a.cam6, fov = 32, asp = innerWidth / innerHeight, half = q.w / 2, d = half / Math.tan(fov * PI / 360) / asp, [x0, z0, x1, z1] = a.box, x = x1 - x0 < q.w ? (x0 + x1) / 2 + t.x * .12 : clamp(t.x, x0 + half - .35, x1 - half + .35), zc = (z0 + z1) / 2 + (t.z - (z0 + z1) / 2) * .25, y = 1.05 + (q.up || 0); L = [x, y, zc]; P = [x, y + Math.sin(q.pitch) * d, zc + Math.cos(q.pitch) * d]; cam.fov = fov; }
    last = a; cam.pos.set(...P); c.position.lerp(cam.pos, k); cam.look.set(...L); cam._l = (cam._l || cam.look.clone()).lerp(cam.look, k); if (k === 1) cam._l.copy(cam.look); if (c.fov !== cam.fov) { c.fov = cam.fov; c.updateProjectionMatrix(); } c.lookAt(cam._l);
  };
}
const inside = (a, p) => a.edges.every(e => (p.x - e.mx) * e.nx + (p.z - e.mz) * e.nz > 0);

// ---------- where people stand ----------
function near(G, x, z, r = .36, taken = []) {                                      // the free spot nearest to (x, z)
  const b = G.area.box, ok = (X, Z) => X > b[0] + r && X < b[2] - r && Z > b[1] + r && Z < b[3] - r && !G.blocked(X, Z, r) && !taken.some(t => Math.hypot(t[0] - X, t[1] - Z) < .6); if (ok(x, z)) return [x, z];
  for (let d = .1; d < 5; d += .1) for (let k = 0; k < 20; k++) { const X = x + Math.sin(k * PI / 10) * d, Z = z + Math.cos(k * PI / 10) * d; if (ok(X, Z)) return [X, Z]; } return [x, z];
}
function set(p, x, z, ry) { p.go = null; p.pos.x = x; p.pos.y = 0; p.pos.z = z; p.prev.copy(p.pos); if (ry !== undefined) p.root.rotation.y = ry; }
function gang(G, x, z, ry, side = 1) {                                             // the three of them in a row, so that nobody hides anybody
  const t = []; [[0, 0], [.72, -.08], [1.32, .16]].forEach(([dx, dz], i) => { const p = near(G, x + dx * side, z + dz, .3, t); t.push(p); set(G.party[i], ...p, ry); });
  trail(G);
}
const trail = G => { const [m, l, p] = G.party.map(q => q.pos), mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }); G.trail = Array.from({ length: 11 }, (_, i) => i < 4 ? mix(p, l, i / 4) : mix(l, m, (i - 4) / 6)); };
function beside(G) { const m = G.malina.pos, n = G.area.doorN, t = [-n[1], n[0]], took = [[m.x, m.z]]; for (const [p, s] of [[G.louis, .7], [G.presley, -.66]]) { const q = near(G, m.x + t[0] * s - n[0] * .2, m.z + t[1] * s - n[1] * .2, .28, took); took.push(q); set(p, ...q); } trail(G); }
const VOX = { b6pu: [.95, .92], b6st: [1.1, .95], b6qu: [1.15, 1.12], b6bs: [.7, .85], b6ba: [.75, .92], b6wi: [.6, .84], b6ro: [1.35, .95], b6pe: [1.7, 1.1], b6ag: [1.1, .86], b6kn: [.8, 1.02], b6gr: [1.3, .92], b6co: [1.25, .88], b6v1: [1.15, 1], b6v2: [.7, .9], b6v3: [.9, .95], b6xx: [1.3, .9] };
const think = k => TB.thoughts[k] || TB.guests[k]?.think;
function put(G, k, x, z, ry = 0) {
  const p = makes(k); if (!G.npcs.includes(p)) { G.addNpc(p); G.thinkers.push({ obj: p, y: k === 'b6pe' ? 1.0 : p.c.eyeH * (p.c.s || 1) + .35, text: () => p.root.visible ? think(k) : '' }); if (p.bag) G.b6cases.add(p.bag); }
  p.root.visible = true; set(p, x, z, ry); p.stage = null; p.bagDown = true; if (p.bag) p.bag.userData.in = 0; p.noBag = false; if (p.ghost) p.ghost.own.value = 0; p.lookOverride = undefined; p.basePose = null; p.setPose?.(null); portrait(G, k, p); return p;
}
const drop = (G, p) => { const i = G.npcs.indexOf(p); if (i >= 0) G.npcs.splice(i, 1); p.root.removeFromParent(); p.bag?.removeFromParent(); G.thinkers = G.thinkers.filter(t => t.obj !== p); };
function baronIn(G, x, z, ry, pose = null) { const V = G.villain; V.root.visible = true; V.setDisguise(false); dressBaron(V); V.setFace('sleepy'); set(V, x, z, ry); V.basePose = pose; V.setPose(null); V.lookOverride = undefined; if (!G.ui.faces.b6ba) { V.update(.3, 0, null); const R = V.c.R, hy = V.c.hipY + V.c.neckY + V.c.headY; G.ui.faces.b6ba = G.thumb(V.root, [x + Math.sin(ry + .15) * R * 9.5, hy + R * .2, z + Math.cos(ry + .15) * R * 9.5], [x, hy + R * .15, z], 30, 0x33404a); } if (!G.thinkers.some(t => t.obj === V)) G.thinkers.push({ obj: V, y: 2.4, text: TB.thoughts.b6ba }); return V; }

// ---------- filming ----------
async function scene(G, fn) {
  const [m, l, p] = G.party; G.ui.cine(true); l.stay = p.stay = true; G.b6scene = true; try { await fn(G.cam); } finally { G.b6scene = false; l.stay = p.stay = false; for (const k of G.party) { k.root.visible = true; k.basePose = null; k.setPose(null); k.lookOverride = undefined; } trail(G); G.cam.release(); G.ui.cine(false); hud(G); goal(G); }
}
const height = p => p.key === 'b6pe' ? 1.12 : p === G0.villain ? 2.0 : (p.c.hipY + p.c.neckY + p.c.headY) * (p.c.s || 1) + (p.key === 'b6kn' ? .22 : p.ghost ? .1 : 0);
let G0 = null;
function shot(G, p, h, d, fov, dir = 1, pref = .45) {                                          // from the front of the doll's house, past the furniture
  const it = (G.area.deco?.items || []).filter(o => o.d.w && o.d.cat !== 'pic' && !o.d.rug && !o.d.ceil), hits = s => { let n = 0; for (let k = .1; k < .92; k += .06) { const x = p.x + s * d * (1 - k) * .55 * k ** 0, z = p.z + d * (1 - k), y = h + .1 * (1 - k); for (const o of it) { const c = Math.cos(o.r), q = Math.sin(o.r), dx = x - o.x, dz = z - o.z; if (Math.abs(dx * c - dz * q) < o.d.w / 2 + .12 && Math.abs(dx * q + dz * c) < o.d.D / 2 + .12 && (o.base || 0) + o.d.h > y - .28) n++; } } return n; };
  let s = .45 * dir, best = 99; for (const q of [pref, .45, -.45, .9, -.9, 0, 1.4, -1.4, 2, -2]) { const n = hits(q * dir) + Math.abs(q - pref) * .1; if (n < best) { best = n; s = q * dir; } }
  const x = p.x + s * d * .55, dz = Math.sqrt(Math.max(.4, 1 - (s * .55) ** 2)) * d; G.cam.cut([x, h + .1, p.z + dz], [p.x, h - .2, p.z], fov); G.cam.move([x - s * .06, h + .08, p.z + dz * .95], [p.x, h - .19, p.z], 9, fov);
}
function wide(G, a = G.area) {
  if (a.guest) { const f = frame(G, a, { top: .9, bot: -.62, side: .94 }); G.cam.cut(f.pos, f.look, f.fov); G.cam.move([f.pos[0], f.pos[1] - .1, f.pos[2] - .5], f.look, 10, f.fov); return; }
  const all = [...G.party, ...G.npcs, ...(G.villain.root.visible ? [G.villain] : [])].filter(p => p.root.visible && dist(p.pos, G.malina.pos) < 4.2).map(p => p.pos), x0 = Math.min(...all.map(p => p.x)), x1 = Math.max(...all.map(p => p.x)), z = Math.max(...all.map(p => p.z)), x = (x0 + x1) / 2, d = Math.max(3.6, (x1 - x0 + 1.4) * 1.12); G.cam.cut([x + .5, 1.75, z + d], [x, .95, z - .5], 36); G.cam.move([x + .2, 1.7, z + d - .25], [x, .97, z - .5], 9, 36);
}
POSES.b6say = { armL: [-.5, 0, .3], foreL: [-1.1, 0, 0], armR: [-.15, 0, -.12], foreR: [-.45, 0, 0], torso: [.06, 0, 0] };   // one hand out, politely
const way = p => Math.sin(p.root.rotation.y) >= 0 ? 1 : -1;                           // film people from the side they are facing
async function talk(G, lines, shots = {}) {                                        // whoever speaks gets the camera; the narrator gets everybody
  let last = null; for (const l of lines) {
    const kid = 'MLP'.includes(l[0]), p = kid ? null : l[0] === 'b6ba' ? G.villain : G.npcs.find(n => n.key === l[0]), key = shots[l[0]] ? 'x' + l[0] : kid ? 'kids' : p ? l[0] : 'wide';
    if (key !== last) { last = key; for (const k of G.party) k.root.visible = !p || !!shots[l[0]]; if (shots[l[0]]) shots[l[0]](); else if (kid) { const c = G.party.map(q => q.pos); shot(G, { x: (Math.min(...c.map(q => q.x)) + Math.max(...c.map(q => q.x))) / 2, z: Math.max(...c.map(q => q.z)) }, 1.12, 2.9, 36, way(G.malina), 1.05); } else if (p) { const h = height(p); shot(G, p.pos, h, p.key === 'b6pe' ? 1.7 : 2.2, 32, way(p), Math.abs(Math.sin(p.root.rotation.y)) > .5 ? 1 : .45); } else wide(G); }
    const says = p?.setPose && p.ghost && !p.pose && l[1].length > 60; if (says) p.setPose('b6say', 2.5); await G.say([l]); if (says) p.setPose(null, 2.5); if (lines.at(-1) === l) for (const k of G.party) k.root.visible = true;
  }
}

// ---------- buttons ----------
export function hud(G) {
  const b = G.ui.btn, S = G.S, F = S.flags, a = G.area, al = document.getElementById('btnAlia'); b.squeak.hidden = b.heart.hidden = true; if (!a) return;
  b.vanish.hidden = !(a.guest && (a.id === 'b6nine' ? S.gifts.length > 5 : F.turretIn)); b.vanish.innerHTML = '<span class="big">🎨</span>Decorate'; b.vanish.classList.toggle('glow', /^(turret|make_)/.test(next(G)) && !b.vanish.hidden);
  if (al) { al.hidden = !has(G); al.innerHTML = `<span class="big">${LAMP.on ? '💙' : '🔦'}</span>Blue Lamp<small>${LAMP.on ? 'is on' : 'is off'}</small>`; al.classList.toggle('glow', has(G) && !LAMP.on && ['reveal', 'nine_in'].includes(next(G))); }
}
function lampTo(G, on, quiet) { if (!has(G) || LAMP.on === on) return; LAMP.on = on; if (!quiet) { G.audio[on ? 'whoosh' : 'click']?.(); if (!G.S.said.lamp || !on && !G.S.said.dark) { G.S.said[on ? 'lamp' : 'dark'] = 1; G.ui.toast(on ? TB.lampOn : TB.lampOff, 6000, true); } } hud(G); }
const lampBtn = G => { if (G.lock || G.ui.panelOpen || G.ui.talking) return; lampTo(G, !LAMP.on); };
async function deco(G) {
  if (G.lock || G.ui.panelOpen || G.ui.talking || !G.area.guest) return; const S = G.S, F = S.flags, a = G.area, k = next(G);
  await G.run(async () => {
    const hers = k === 'make_co', lit = LAMP.on; LAMP.on = false; LAMP.r.value = 0; await decorate(G, a, hers ? { cat: 'bed' } : {}); LAMP.on = lit; hud(G); beside(G); settleIn(G); const w = Object.keys(S.guests).find(q => S.guests[q] === a.id && S.inside.includes(q)); if (w) placeGuest(G, w);
    if (!bedIn(S.rooms[a.id])) { if (k === 'turret' || k.startsWith('make_')) await G.say(TB.noBed); goal(G); return; }
    if (!F.turret && a.id === 'b6turret') { await scene(G, async () => { gang(G, .1, 1.2, PI * .1); await talk(G, TB.turretDone); }); beside(G); G.audio.creak?.(.3); step(G, 'turret'); G.brave(); G.ui.toast(TB.tipDeco, 7000, true); }
    else if (hers) goal(G);
    else if (w && !S.said.tipG) { S.said.tipG = 1; G.save(); G.ui.toast(TB.tipGuest, 8000, true); }
    goal(G); hud(G);
  });
}
const settleIn = G => { const m = G.malina; if (G.blocked(m.pos.x, m.pos.z, .3)) { const s = G.area.spawns.door; set(m, s.x, s.z); beside(G); } };
export const onInvent = (G, g) => { if (g === 'b6lamp') { G.audio.right?.(); lampTo(G, false, true); } goal(G); hud(G); }, onCollect = G => goal(G), onLouis = () => false;

// ---------- guests ----------
const pick = (l, i) => l[i % l.length], said = (G, k, n) => { const s = G.S.said, i = s[k] || 0; s[k] = i + 1; G.save(); return i % n; };
const pieces = R => [...['w', 'f', 'c'].filter(c => R[c]).map(c => def(c + ':' + R[c][0])), ...R.i.map(r => def(r[0]))].filter(Boolean);
export function judge(S, k, id = S.guests[k]) { const L = LIKES[k], ds = pieces(S.rooms[id]), hit = ds.filter(d => d.tags.some(t => L.includes(t))); return { ds, hit, ok: hit.length >= (k === 'b6kn' ? 5 : 4) && L.every(t => ds.some(d => d.tags.includes(t))) }; }
function remarks(G, k, J) {                                                        // two things they say about what is really there
  const g = TB.guests[k], L = LIKES[k], used = new Set(), out = [], some = l => l.length && l[Math.random() * l.length | 0]; for (const t of L) { const d = some(J.hit.filter(d => d.tags.includes(t) && !used.has(d))); if (d && g.like[t]) { used.add(d); out.push([k, g.like[t].replace('%', d.name)]); } }
  if (out.length < 2) { const d = some(J.ds.filter(d => !used.has(d) && !J.hit.includes(d))); if (d) out.push([k, g.like.any.replace('%', d.name)]); } return out;
}
function placeGuest(G, k) { const a = G.area, p = put(G, k, 0, 0, 0), b = a.box, bed = a.deco?.items.find(i => i.d.cat === 'bed'), [x, z] = near(G, bed ? clamp(bed.x + (bed.x > (b[0] + b[2]) / 2 ? -1.3 : 1.3), b[0] + .5, b[2] - .5) : 0, (b[1] + b[3]) / 2 - .1, .4, G.party.map(q => [q.pos.x, q.pos.z])); set(p, x, z, .1); if (p.bag && k !== 'b6pe') p.noBag = true; return p; }
function guestActs(G, k) {
  const S = G.S, F = S.flags, spot = { get x() { return makes(k).pos.x; }, get z() { return makes(k).pos.z; } }, base = { get x() { return spot.x; }, get z() { return spot.z; }, r: 1.75 };
  G.act({ ...Object.getOwnPropertyDescriptors({}), get x() { return base.x; }, get z() { return base.z; }, r: 1.75, when: () => bedIn(S.rooms[S.guests[k]]), label: () => { const n = next(G), t = NAMES[k]; return n === 'try_' + k ? `Ask ${t} about the room` : n === 'er_pe' && k === 'b6pe' ? 'Give Dr. Pell the flag' : n === 'er_ro' && k === 'b6ro' ? 'Give her the shoe' : n === 'er_kn' && k === 'b6kn' ? 'Give him the light' : canGift(G, k) ? `Ask ${t} what they found` : S.tried.includes(k) && !S.suits.includes(k) ? `Ask ${t} about the room` : 'Talk to ' + t; }, run: () => guestTalk(G, k) });
}
const canGift = (G, k) => G.S.flags.nine_in && !G.S.gifts.includes(GIFT[k]);
const facing = (G, p) => { const s = p.pos.x > (G.area.box[0] + G.area.box[2]) / 2 ? -1 : 1; gang(G, p.pos.x + s * 1.15, p.pos.z + .35, -s * 1.0, s); p.root.rotation.y = s * .75; };
async function guestTalk(G, k) {
  const S = G.S, F = S.flags, n = next(G), g = TB.guests[k], p = makes(k); lampTo(G, true, true);
  const plain = async (lines, post) => { await scene(G, async cam => { facing(G, p); await talk(G, lines); await post?.(cam); }); };
  if (n === 'er_pe' && k === 'b6pe') { await plain(TB.er_pe); step(G, 'er_pe'); G.audio.pickup(); G.ui.toast('👠 One silver shoe', 2600); return; }
  if (n === 'er_ro' && k === 'b6ro') { await dance(G, p); step(G, 'er_ro'); G.brave(); return; }
  if (n === 'er_kn' && k === 'b6kn') { await scene(G, async () => { facing(G, p); const ag = put(G, 'b6ag', 0, 0, 0); ag.noBag = true; ag.root.visible = false; await talk(G, TB.er_kn.slice(0, 3)); const e = p.pos.x > 0 ? 1 : -1, [x, z] = near(G, p.pos.x + e * .95, p.pos.z - .1, .3); set(ag, x, z, -e * .6); ag.root.visible = true; G.audio.whoosh(); poof(G, x, 1, z, .6, 8, 0x9ab4ff); await G.wait(500); await talk(G, TB.er_kn.slice(3)); await G.ui.fade(true, 400); drop(G, ag); await G.ui.fade(false, 400); }); step(G, 'er_kn'); G.brave(); return; }
  if (canGift(G, k)) { await plain(g.gift); S.gifts.push(GIFT[k]); G.save(); G.audio.pickup(); G.ui.toast(TB.giftSee, 5000, true); goal(G); hud(G); return; }
  if (S.suits.includes(k)) return plain(pick(g.talk, said(G, 'talk' + k, 3)));
  const J = judge(S, k), first = !S.tried.includes(k); if (!J.ok) { const i = S.said['wish' + k] || 0; S.said['wish' + k] = i + 1; await plain([...remarks(G, k, J), g.wish[Math.min(i, 2)], ...(!first && i > 2 ? pick(g.talk, i) : [])]); if (first) { S.tried.push(k); G.save(); G.ui.toast(TB.tipDeco, 6000, true); } goal(G); return; }
  await plain([...remarks(G, k, J), ...g.suits], async () => { G.audio.right(); poof(G, p.pos.x, 1.1, p.pos.z, .9, 14, p.ghost ? 0xcfe4ff : 0xffe0a0); }); S.suits.push(k); if (first) S.tried.push(k); G.save(); G.brave(); G.ui.toast(`🎁 ${g.keep[0]} is on the shelf in the hall`, 5500); goal(G);
}
async function dance(G, p) {
  await scene(G, async cam => {
    facing(G, p); await talk(G, TB.er_ro.slice(0, 3)); const a = G.area, b = a.box, f = frame(G, a, { top: .92, bot: -.6, side: .95 }); G.audio.setMood('b6dance'); LAMP.all.value = 1; cam.cut(f.pos, f.look, f.fov); cam.move([f.pos[0], f.pos[1] - .3, f.pos[2] - 1], f.look, 14, f.fov); const x0 = p.pos.x, z0 = p.pos.z, rx = Math.min(1.6, (b[2] - b[0]) / 2 - .7), rz = Math.min(1.1, (b[3] - b[1]) / 2 - .7), cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2; p.setPose('cheer', 14); for (const q of G.party) q.lookOverride = p.pos; let done = false;
    const go = G.tween(13, (e, k) => { const t = k * PI * 5, w = Math.min(1, k * 6, (1 - k) * 6), h = Math.sin(k * PI) ** 2 * 1.25; p.pos.x = x0 + (cx + Math.sin(t) * rx - x0) * w; p.pos.z = z0 + (cz + Math.cos(t) * rz - z0) * w; p.pos.y = h * w; p.root.rotation.y = t * 1.6; p.root.rotation.z = Math.sin(t) * .25 * w; if (!done && Math.random() < .12) sparkAt(G, p.pos.x, p.pos.y + .5, p.pos.z); }); await G.say(TB.er_ro.slice(3)); done = true; await go; p.pos.y = 0; p.root.rotation.z = 0; set(p, x0, z0, .1); LAMP.all.value = F0(G); G.audio.setMood(a.music); });
}
const sparkAt = (G, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.22, .22), additive({ map: TEX.glow, color: 0xffd8ec, opacity: .9 })); m.position.set(x, y, z); G.area.group.add(m); G.tween(1.4, k => { m.position.y = y - k * .5; m.material.opacity = .9 * (1 - k); m.quaternion.copy(G.camera.quaternion); }).then(() => m.removeFromParent()); };
const F0 = G => G.S.flags.gran ? 1 : 0;                                              // after the Inspector has met his gran, nobody needs to hide

// a guest who has signed in follows Malina, with luggage, until she shows them their room
function follow(G, k) {
  const m = G.malina, s = G.area.spawns[G.S.spawn] || m.pos, p = put(G, k, m.pos.x + .9, m.pos.z + .2, 0); p.bagDown = false; G.tick(dt => { if (G.S.lead !== k || !G.npcs.includes(p)) return true; if (G.b6scene) return; const i = Math.max(0, G.trail.length - 1 - 15), t = G.trail[i], dx = t.x - p.pos.x, dz = t.z - p.pos.z, d = Math.hypot(dx, dz), near1 = dist(p.pos, m.pos); if (d > 7) { set(p, t.x, t.z); return; } if (d > .15 && near1 > 1.1) { const st = Math.min(d, (.5 + d * 2) * dt); p.pos.x += dx / d * st; p.pos.z += dz / d * st; G.turnTo(p.root, dx, dz, dt, 5); } }); return p;
}
async function arrive(G, k) {                                                      // the first time they see their room
  const S = G.S; S.inside.push(k); S.lead = null; G.save(); lampTo(G, true, true); const p = placeGuest(G, k); p.noBag = false; p.bagDown = true; await scene(G, async () => { facing(G, p); await talk(G, [...TB.guests[k].enter, ...(bedIn(S.rooms[G.area.id]) ? [] : TB.bare)]); }); p.noBag = k !== 'b6pe'; beside(G); goal(G); hud(G);
}

// ---------- Mr. Quibble. Fair eyes (sneak.js): the "!" always comes first, he only sees what is in front of him, and in the blue moonlight he sees nothing. ----------
export const EYE6 = { lampOn: 7.5, lampOff: 4.6, cone: .7, speed: 1.35 };           // calibration for a child on an iPad
const HIDES = [-5.35, -2.95, .05, 3.05, 6.2, 9.2, 12.4];
function patrol(G) {
  const a = G.area, S = G.S, m = G.malina, q = put(G, 'b6qu', 0, .62, 0), X0 = a.X0 + 2.6, X1 = a.X1 - (a.shift6 ? 5 : 1.4), beat = [X0, X1]; let i = Math.abs(m.pos.x - X0) > Math.abs(m.pos.x - X1) ? 0 : 1; set(q, beat[i] + (i ? -1.5 : 1.5), .62, i ? -PI / 2 : PI / 2); i = 1 - i;
  if (!a.pools6) a.pools6 = HIDES.map(x => { const p = lightPool(0x58a8ff, .95, .5); p.position.set(x, .045, -.4); a.group.add(p); return p; }); a.pools6.forEach((p, j) => { p.visible = HIDES[j] < a.X1 - .6; });
  const P = G.pat = { q, grace: 3.5, wait: 0, W: watcher(G, q, { y: 2.3, range: EYE6.lampOff, cone: EYE6.cone }), turn(far) { i = Math.abs(beat[0] - m.pos.x) > Math.abs(beat[1] - m.pos.x) === far ? 0 : 1; } }; if (S.lead) G.audio.setMood('b6quib'); if (S.lead && !S.said.sneak) { S.said.sneak = 1; G.save(); G.ui.toast(TB.tipSneak, 11000, true); }
  G.act({ get x() { return q.pos.x; }, get z() { return q.pos.z; }, r: 1.3, last: true, label: 'Talk to Mr. Quibble', when: () => !S.lead && !LAMP.on, run: () => scene(G, async () => { gang(G, q.pos.x + 1.1, .3, -1); q.root.rotation.y = .8; await talk(G, pick(TB.quTalk, said(G, 'qu', 4))); }) });
  G.tick(dt => {
    if (G.pat !== P) return true; if (G.lock || G.ui.panelOpen || G.ui.talking) return; P.grace = Math.max(0, P.grace - dt); P.hid = HIDES.some(x => x < a.X1 - .6 && Math.hypot(x - m.pos.x, (-.4 - m.pos.z) * .8) < .95); if (P.hid !== P.was) { P.was = P.hid; for (const k of G.party) k.b6pose = k.basePose = P.hid && S.lead ? POSES.crouch : null; if (P.hid && S.lead && !S.said.hide) { S.said.hide = 1; G.ui.toast(TB.hide, 4500, true); } }
    if (P.wait > 0) P.wait -= dt; else { const dx = beat[i] - q.pos.x, st = Math.min(Math.abs(dx), (P.W.k > 0 ? .3 : 1) * EYE6.speed * dt); if (Math.abs(dx) < .1) { i = 1 - i; P.wait = 1.4; } else { q.pos.x += Math.sign(dx) * st; G.turnTo(q.root, dx, 0, dt, 3); } }
    const show = !!S.lead || LAMP.on; P.W.range = LAMP.on ? EYE6.lampOn : EYE6.lampOff; if (show && !S.said.near && dist(q.pos, m.pos) < 6 && P.grace <= 0) { S.said.near = 1; G.ui.toast(TB.near, 4000, true); }
    if (P.W.update(dt, !show || P.hid || P.grace > 0)) G.run(() => caught(G, P));
  });
}
async function caught(G, P) {                                                      // costs nothing but a very silly question
  const S = G.S, q = P.q, first = !S.catches, lit = LAMP.on; P.W.reset(); await scene(G, async cam => {
    q.setFace('shock'); q.setPose('shock', 2); G.audio.squeak?.(.4); const s = q.pos.x > G.malina.pos.x ? 1 : -1; set(q, clamp(G.malina.pos.x + s * 1.8, G.area.X0 + 2, G.area.X1 - .6), .3, -s * 1.0); gang(G, q.pos.x - s * 1.5, .1, s * .9, -s); LAMP.on = false; await talk(G, first ? (lit ? TB.caughtL : TB.caught1) : [['b6qu', pick(TB.caught, S.catches)]]); const [ask, opts, ans] = pick(TB.quiz, S.catches); q.setPose('read', 60); const i = await G.ui.choice(ask, opts, 'Mr. Quibble asks&hellip;'); S.catches++; G.save(); G.audio.click?.(); shot(G, q.pos, height(q), 2.2, 32); await G.say([['b6qu', ans[i]], ...TB.quizEnd]); q.setPose(null); q.setFace('worried'); });
  P.turn(true); P.grace = 7; P.wait = 0; hud(G);
}

// ---------- every time a place is entered ----------
const LOOK = { b6garden: [1.12, .5, [1, 1, 1.04]], b6hall: [1.12, .45, [1.02, 1, .98]], b6kitchen: [1.1, .4, [1.02, 1, .97]], b6linen: [1.1, .4, [1.01, 1, 1]], b6up: [1.18, .5, [1.02, 1, 1]] };
export function enter(G, id) {
  G0 = G; const a = G.area, S = G.S, F = S.flags, ui = G.ui; dollCamera(G); polishCast(G); const [ex, bl, tint] = LOOK[id] || [1.2, .55, [1.04, 1, .95]]; film(G, { exposure: ex, bloom: bl, tint, grain: .012 }); G.speed = a.guest ? 2.5 : id === 'b6garden' ? 3.5 : 3.0; if (F.free && S.spawn !== 'end') S.at = id;
  G.scene.background = a.open ? null : nightBg(); const far = a.far || 80; if (G.camera.far !== far) { G.camera.far = far; G.camera.updateProjectionMatrix(); }
  G.b6cases ||= new THREE.Group(); G.b6cases.clear(); if (!G.b6cases.parent) G.scene.add(G.b6cases); G.pat = null; G.b6scene = false; G.poi = null; ui.voices = VOX; LAMP.all.value = F0(G); for (const p of G.party) p.b6pose = null; G.presley.setFace('happy'); G.malina.setFace('calm'); G.torch.visible = false;
  const L = G.lantern, at = new THREE.Vector3(); G.tick(dt => { lampStep(G, dt, G.b6scene); if (G.cam.mode !== 'cine') { L.intensity = a.guest ? 1.1 : a.open ? 3.2 : 2.0; return; } at.set(.6, .5, -.2).applyQuaternion(G.camera.quaternion); L.position.copy(G.camera.position).add(at); L.intensity = .62 * clamp(G.cam.pos.distanceTo(G.cam.look), 1.4, 4.5) ** 1.5; });      // in a scene the lantern becomes the soft light beside the camera, so that faces can be seen
  ui.on('vanish', () => deco(G)); ui.on('alia', () => lampBtn(G)); ui.on('b6book', () => guestBook(G, NAMES, S.suits.map(k => TB.guests[k].keep))); G.thinkers = [{ obj: G.malina, y: 1.8, text: TB.thoughts.M }, { obj: G.louis, y: 1.75, text: TB.thoughts.L }];
  if (id === 'b6up') a.stretch(!F.nine_in && (S.tried.length % 2 === 1 || !!F.key9)); if (id === 'b6up' && S.spawn === 'b6nine') G.place(a.spawns.b6nine);
  if (a.stairs && !a.doors.some(d => d.stair)) a.doors.push({ stair: true, to: id === 'b6hall' ? 'b6up' : 'b6hall', x: a.stairs.x, z: a.stairs.z, d: { set() {}, target: 0 } });
  for (const d of a.doors) { d.d.set(0); d.d.target = 0; G.act({ get x() { return d.x; }, get z() { return d.z; }, r: d.stair ? 1.1 : id === 'b6garden' ? 1.3 : .95, label: () => id === 'b6garden' ? 'Go in' : d.stair ? (id === 'b6hall' ? 'Go upstairs' : 'Go down to the hall') : d.to === 'b6up' ? 'Go out to the corridor' : d.to === 'b6garden' ? 'Go outside' : 'Go to ' + TB.places[d.to].split(',')[0], run: () => go(G, d) }); }
  for (const o of a.opens || []) { o.set(0); G.act({ x: o.x, z: o.z, r: .95, last: true, label: () => o.key === 'b6basket' && next(G) === 'flag' ? 'Look for something red' : TB.opens[o.key][0], run: () => openIt(G, o) }); }
  for (const [x, z, label, lines, cl] of TB.looks[id] || []) G.act({ x, z, r: .85, last: true, label, run: async () => { await G.say(lines); if (cl) G.clue(cl); if (!S.opened.includes(label)) { S.opened.push(label); G.save(); } } });
  if (F.bell1) for (const [s, [ar, x, z]] of Object.entries(AT)) if (s.startsWith('get_') && ar === id) { const p = s.slice(4), [X, Z, y] = { b6blue: [.52, -1.32, .82], b6wick: [-6.2, .1, .4], b6wire: [1.12, .6, .98] }[p]; G.addPickup(p, X, Z, { y }); }
  if (S.lead && !(a.guest && S.guests[S.lead] === id)) follow(G, S.lead);
  if (a.guest) room(G, a); else ({ b6garden: garden, b6hall: hall, b6kitchen: kitchen, b6linen: linen, b6up: upstairs })[id](G, a);
  const dawn = !!F.dawn; bakeEnv(G, a, [id === 'b6up' ? -1 : 0, 1.4, a.open ? 1 : 0], { k: .5, again: a.lit6 !== undefined && a.lit6 !== dawn, hide: [...G.npcs.map(n => n.root), G.b6cases] }); a.lit6 = dawn; hud(G); goal(G);
}
async function openIt(G, o) {
  const S = G.S; if (o.key === 'b6basket' && next(G) === 'flag') { await G.tween(.6, k => o.set(k)); await G.say(TB.flag); step(G, 'flag'); G.audio.pickup(); G.ui.toast('🚩 One red handkerchief', 2600); await G.tween(.4, k => o.set(1 - k)); return; }
  G.audio.creak(.4); await G.tween(.6, k => o.set(k)); await G.say(TB.opens[o.key][1]); if (!S.opened.includes(o.key)) { S.opened.push(o.key); G.save(); } await G.tween(.4, k => o.set(1 - k));
}
async function go(G, d) {
  const S = G.S, F = S.flags, from = G.area.id, id = d.to; if (from === 'b6hall' && !F.pumble) return G.say(TB.notYet); if (id === 'b6nine' && !F.key9) { G.audio.click?.(); return G.say(TB.nineShut); }
  G.pat = null; G.audio.door?.(); if (d.d.leaves) { d.d.target = 1; await G.wait(300); } await G.goto(id, from);
}

// ---------- the guest rooms ----------
function room(G, a) {
  const S = G.S, F = S.flags, id = a.id, D = furnish(G, a); settleIn(G); beside(G); if (id === 'b6nine') return nine(G, a); const k = Object.keys(S.guests).find(q => S.guests[q] === id);
  if (id === 'b6turret' && !F.turretIn) G.trigs.push({ when: () => true, run: () => G.run(async () => { await G.say(TB.turretIn); step(G, 'turretIn'); }) });
  if (k) { if (S.lead === k) { placeGuest(G, k); guestActs(G, k); G.trigs.push({ when: () => true, run: () => G.run(() => arrive(G, k)) }); } else if (S.inside.includes(k)) { placeGuest(G, k); guestActs(G, k); } }
  uses(G, D);
}
const uses = (G, D) => { for (const [k, [label, lines]] of Object.entries(TB.use)) G.act({ get x() { return D.items.find(i => i.d.k === k)?.x ?? 99; }, get z() { return D.items.find(i => i.d.k === k)?.z ?? 99; }, r: 1.35, last: true, label, run: async () => { const a = G.audio; if (k === 'piano') [60, 64, 67, 72].forEach((n, i) => setTimeout(() => a.piano?.(n), i * 170)); else if (k === 'box') a.ok && [79, 76, 72, 74].forEach((n, i) => a.box(n, a.now + i * .28, .5, .14)); else a.creak?.(.25); await G.say(lines); } }); };

function nine(G, a) {
  const S = G.S, F = S.flags, co = put(G, 'b6co', -.9, -1.3, .5); if (F.key9 && !F.nine) { F.nine = true; G.save(); }
  if (!a.wrote6) { a.wrote6 = 1; const w = [[-1.95, 1.75, -2.4, 0, 1.3, .95, ['Room 1. Round.', 'Stairs: 11 (12 down)', 'Soup for nine', 'More pillows!']], [1.95, 1.75, -2.4, 0, 1.3, .95, ['A lamp for No. 2', 'My chair for No. 4', 'The bed for the man', 'who walked. (Done.)']], [-2.7, 1.6, .3, PI / 2, 2.6, 1.2, ['One window to look out of.', 'One door to come in at.', 'Always one room left.']], [2.7, 1.6, .3, -PI / 2, 2.6, 1.2, ['They laughed tonight.', 'In every single room.', 'I counted.']]]; for (const [x, y, z, ry, W, H, t] of w) { const m = secret((g, gw, gh) => { g.font = `italic ${Math.round(gh / (t.length + 1.2))}px Georgia`; t.forEach((s, i) => g.fillText(s, gw * .04, gh * (i + 1.05) / (t.length + .4), gw * .92)); g.lineWidth = 3; g.beginPath(); g.moveTo(gw * .04, gh * .97); g.bezierCurveTo(gw * .3, gh * .9, gw * .6, gh * 1.02, gw * .9, gh * .94); g.stroke(); }, W, H, 512); m.position.set(x, y, z); m.rotation.y = ry; a.group.add(m); (a.wr6 ||= []).push(m); } const b = new Batch(), g = new THREE.Group(); lat(b, K.brass, [[0, 0], [.09, 0], [.095, .02], [.03, .035]], 0, 0, 0, { seg: 18 }); candle(b, g, 0, .03, 0, 1.3, .16); b.build(g); g.position.set(-1.6, .68, -2.28); a.group.add(g); a.cand6 = { x: -1.5, y: 1.1, z: -1.9, color: 0xffc070, intensity: 5, dist: 6, bias: 4 }; a.lights.push(a.cand6); }
  a.cand6.mult = bedIn(S.rooms.b6nine) ? .4 : 1; for (const m of a.wr6) m.visible = !bedIn(S.rooms.b6nine); if (F.try_co) placeCo(G, co); else if (F.nine_in) { const [x, z] = near(G, 1.6, 1.5, .35); set(co, x, z, .4); }
  if (!F.nine_in) { G.trigs.push({ when: () => !S.said.nineIn, run: () => G.run(async () => { await scene(G, async () => { gang(G, .4, .9, PI * .85); const f = frame(G, a, { top: .9, bot: -.62, side: .94 }); G.cam.cut(f.pos, f.look, f.fov); await talk(G, TB.nineIn); }); S.said.nineIn = 1; G.save(); beside(G); goal(G); }) }); G.trigs.push({ when: () => S.said.nineIn && LAMP.on, run: () => G.run(() => meetCo(G, a, co)) }); }
  G.act({ get x() { return co.pos.x; }, get z() { return co.pos.z; }, r: 1.7, when: () => F.nine_in, label: () => next(G) === 'try_co' ? 'Ask Miss Crumpet to look' : 'Talk to Miss Crumpet', run: () => coTalk(G, co) }); uses(G, a.deco);
}
const placeCo = (G, co) => { const b = G.area.deco.items.find(i => i.d.cat === 'bed') || { x: 0, z: 0 }, [x, z] = near(G, b.x + (b.x > 0 ? -1.4 : 1.4), -.5, .4, G.party.map(q => [q.pos.x, q.pos.z])); set(co, x, z, .2); };
async function meetCo(G, a, co) {
  const L = TB.nine; await scene(G, async cam => { gang(G, .75, .35, -2.4); set(co, -.9, -1.55, PI); LAMP.all.value = 1; cam.cut([1.9, 1.7, 4.2], [-.3, 1.45, -1.6], 40); cam.move([.6, 1.6, 2.4], [-.6, 1.4, -1.8], 9, 38); G.audio.eerie?.(); await G.say(L.slice(0, 1)); await G.tween(1.4, k => { co.root.rotation.y = PI - k * (PI - .5); }); gang(G, .55, -.7, -.75); await talk(G, L.slice(1, 11)); G.clue('b6co'); await talk(G, L.slice(11, 13)); co.root.rotation.y = .5; await talk(G, L.slice(13, 14)); G.tween(1.6, k => { co.root.rotation.y = .5 + k * (PI - .7); }); wide(G); await G.say(L.slice(14, 15)); G.tween(1.2, k => { co.root.rotation.y = PI - .2 - k * (PI - .7); }); await talk(G, L.slice(15)); LAMP.all.value = 0; }); step(G, 'nine_in'); { const [x, z] = near(G, 1.6, 1.5, .35); set(co, x, z, .4); } beside(G); G.brave();
}
async function coTalk(G, co) {
  const S = G.S, F = S.flags; if (next(G) !== 'try_co') return scene(G, async () => { facing(G, co); await talk(G, F.try_co ? pick(TB.freeTalk.b6co, said(G, 'co', 3)) : TB.coWait); }); lampTo(G, true, true);
  await scene(G, async () => { const L = TB.try_co; for (const m of G.area.wr6) m.visible = false; facing(G, co); co.root.rotation.y = 2.4; await talk(G, L.slice(0, 1)); await G.tween(1.2, k => { co.root.rotation.y = 2.4 - k * 2; }); shot(G, co.pos, height(co), 2.2, 32); await G.say(L.slice(1, 2)); G.audio.setMood('b6dawn'); placeCo(G, co); gang(G, co.pos.x + (co.pos.x > 0 ? -1.1 : 1.1), co.pos.z + .5, co.pos.x > 0 ? 1 : -1, co.pos.x > 0 ? -1 : 1); LAMP.all.value = 1; await talk(G, L.slice(2, 9)); G.audio.creak?.(.5); wide(G); poof(G, co.pos.x, 1, co.pos.z, 1.1, 16, 0xffe0a0); await talk(G, L.slice(9)); LAMP.all.value = 0; }); step(G, 'try_co'); G.brave(); beside(G);
}

// ---------- the hall ----------
const KEEP = {                                                                     // what each guest leaves behind, for the shelf
  b6wi: b => { lat(b, K.brass, [[0, 0], [.08, 0], [.085, .02], [.03, .04]], 0, 0, 0, { seg: 20 }); lat(b, K.glass(0x8ac4e8, .6), [[.03, .04], [.075, .12], [.06, .2], [.02, .25], [.018, .32]], 0, 0, 0, { seg: 20 }); }, b6ro: b => { bx(b, .16, .22, .012, K.flat(0xf4e4ec), 0, .125, 0, .2, { rx: -.2 }); bx(b, .012, .2, .014, K.gold, -.07, .125, .004, .2, { rx: -.2 }); sp(b, .025, K.flat(0xd86a8a), .05, .2, .03, 1, 1, .6, 10); },
  b6pe: b => { cy(b, .055, .06, .02, K.dark, 0, .01, 0); sp(b, .075, K.flat(0x4a86a8, .4), 0, .12, 0, 1, 1, 1, 22); bx(b, .1, .07, .006, K.paper, .1, .04, .05, .3); }, b6ag: b => { lat(b, K.brass, [[.09, .02], [.085, .05], [.05, .09], [0, .1]], 0, 0, 0, { seg: 24 }); cy(b, .1, .1, .02, K.dark, 0, .01, 0); sp(b, .014, K.brass, 0, .11, 0, 1, 1, 1, 8); }, b6kn: (b, g) => { lat(b, K.steel, [[0, 0], [.08, 0], [.085, .015], [.025, .03]], 0, 0, 0, { seg: 20 }); candle(b, g, 0, .03, 0, 1.1, .12); },
};
function hall(G, a) {
  const S = G.S, F = S.flags, r = a.refs, n = next(G), T = (when, run) => G.trigs.push({ when, run: () => G.run(run) }); r.cushion.scale.y = F.bell1 && !F.reveal ? .5 : 1;
  for (const [id, num] of Object.entries(NUM)) if (r.keys[num]) r.keys[num].visible = !Object.values(S.guests).includes(id) && !(id === 'b6nine' && F.key9); if (r.keepG) r.keepG.removeFromParent(); r.keepG = new THREE.Group(); a.group.add(r.keepG); ORDER.forEach((k, i) => { if (!S.suits.includes(k)) return; const g = new THREE.Group(), b = new Batch(); KEEP[k](b, g); b.build(g); g.position.copy(r.shelf[i]); r.keepG.add(g); });
  { const h = F.bell1 ? (F.dawn ? 6.6 : 12.5 + S.tried.length * .8) : F.supper ? 12 : 9; r.handH.rotation.z = -h / 12 * PI * 2; r.handM.rotation.z = -(h % 1) * PI * 2; }
  if (!F.turret || F.dawn) { const pu = put(G, 'b6pu', -1.6, -2.1, 0); G.act({ x: -1.6, z: -.6, r: 1.2, label: 'Talk to Mr. Pumble', when: () => F.pumble, run: () => scene(G, async () => { gang(G, -1.3, -.55, PI, 1); await talk(G, F.dawn ? pick(TB.freeTalk.b6pu, said(G, 'pu', 2)) : pick(TB.pumbleAgain, said(G, 'pu', 2)), { b6pu: () => overDesk(G, pu) }); }) }); if (!F.pumble) T(() => true, () => pumble(G, pu)); }
  G.act({ x: -1.6, z: -.55, r: .9, last: true, label: 'Read the register', when: () => F.pumble && !n.startsWith('in_'), run: async () => { await G.say(TB.register); G.clue('b6nine'); } });
  G.act({ x: -1.0, z: -2.3, r: 1.0, label: 'Take the key to Room 9', when: () => next(G) === 'key9', run: async () => { await scene(G, async cam => { gang(G, -1.35, -2.25, .3); cam.cut([-1.25, 1.86, -1.7], [-.94, 1.72, -3.0], 36); cam.move([-1.1, 1.82, -2.0], [-.94, 1.72, -3.0], 7, 34); G.audio.eerie?.(); await G.say(TB.key9.slice(0, 1)); r.keys[9].visible = false; G.audio.pickup(); cam.cut([-.5, 1.85, .7], [-1.0, 1.3, -2.3], 32); await G.say(TB.key9.slice(1)); }); step(G, 'key9'); } });
  if (n === 'bell1') T(() => true, () => bell1(G, a)); if (F.bell1 && !F.reveal) { const w = put(G, 'b6wi', 2.35, -.62, 0); G.act({ x: 2.2, z: -.1, r: 1.5, label: 'Look at the dent', when: () => !F.reveal && !LAMP.on, run: () => G.say(TB.seeNobody) }); T(() => LAMP.on && dist(G.malina.pos, { x: 2.35, z: -.6 }) < 3.0, () => reveal(G, w)); }
  if (n === 'bell2') T(() => true, () => two(G, 'b6ro', 'b6pe', TB.bell2, 'bell2')); if (n === 'insp') T(() => true, () => inspector(G)); if (n === 'bell3') T(() => true, () => two(G, 'b6ag', 'b6kn', TB.bell3, 'bell3')); if (n === 'baron') T(() => true, () => sheet(G)); if (n === 'gran') T(() => true, () => gran(G));
  const wait = F.reveal && !S.guests.b6wi ? ['b6wi'] : F.bell2 && !S.guests.b6pe ? ['b6ro', 'b6pe'] : F.bell3 && !S.guests.b6kn ? ['b6ag', 'b6kn'] : []; wait.forEach((k, i) => { if (!S.guests[k] && !(k === 'b6wi' && !F.reveal)) put(G, k, .1 + i * 1.32, -.72 + i * .32, -.5); }); desk(G);
  if (F.free) { put(G, 'b6gr', 2.9, -.5, -.3); put(G, 'b6qu', 3.6, -.35, -.5); for (const k of ['b6gr', 'b6qu']) G.act({ x: makes(k).pos.x, z: .1, r: .8, last: true, label: 'Talk to ' + NAMES[k], run: () => scene(G, async () => { gang(G, 1.6, .2, .8, -1); await talk(G, pick(TB.freeTalk[k], said(G, k, TB.freeTalk[k].length))); }) }); const v = visitor(G); if (v) { const p = put(G, v, .1, .2, .3); G.act({ x: .1, z: .2, r: 1.8, label: 'Say good evening', when: () => visitor(G) === v && G.npcs.includes(p), run: () => visit(G, v, p) }); } }
}
const overDesk = (G, p) => { G.cam.cut([p.pos.x + .7, 1.75, p.pos.z + 3.1], [p.pos.x, 1.35, p.pos.z], 30); G.cam.move([p.pos.x + .5, 1.72, p.pos.z + 2.9], [p.pos.x, 1.36, p.pos.z], 9, 30); };
const visitor = G => { const S = G.S; return S.flags.free && (S.vAt || 0) <= S.t2 ? VISIT[S.vn % 3] : null; };
async function visit(G, v, p) {                                                    // somebody new, with something kind to say about a real thing in a real room
  const S = G.S, ids = ROOM5.filter(id => S.rooms[id]?.i.length), id = ids[Math.random() * ids.length | 0], J = judge(S, v, id), d = pick(J.hit.length ? J.hit : J.ds, Math.random() * 99 | 0); await scene(G, async () => { gang(G, 1.35, .45, -.9); p.root.rotation.y = .8; await talk(G, TB.visit[v].say.map(([w, t]) => [w, t.replace('#', TB.places[id].split(',').pop().trim()).replace('%', d.name)])); }); S.vn++; S.vAt = S.t2 + 4; G.save(); goal(G);
}
function desk(G) {
  G.ui.faces.b6xx ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#141c3a'; g.fillRect(0, 0, 96, 96); g.font = '50px serif'; g.textAlign = 'center'; g.fillText('🛎️', 48, 65); return c.toDataURL(); })();
  G.act({ x: -1.6, z: -.55, r: 1.1, label: () => 'Sign in ' + NAMES[who(next(G))], when: () => next(G).startsWith('in_') && !G.S.lead, run: async () => {
    const S = G.S, k = who(next(G)), p = makes(k); lampTo(G, true, true); await scene(G, async () => { set(p, .15, -.55, .5); gang(G, -1.45, -.35, 1.1, -1); await talk(G, TB.guests[k].check, k === 'b6kn' ? { N: () => { const [x, , z] = [G.presley.pos.x, 0, G.presley.pos.z]; set(p, x - .45, z - .5, .9); G.audio.clatter(); G.presley.pos.z += .1; G.cam.cut([x + 1.6, 1.8, z + 4.1], [x + .3, 1.15, z - .3], 36); } } : {}); }); G.audio.page?.(); const id = await checkIn(G, k, NUM, NAMES); S.guests[k] = id; S.lead = k; G.save(); G.area.refs.keys[NUM[id]].visible = false; G.audio.ding?.(); G.tween(.5, t => { G.area.refs.bell.scale.y = 1 - Math.sin(t * PI) * .3; }); G.brave(); G.ui.toast(`🗝️ ${TB.rooms[id][0]}. ${pick(TB.readyIn, ORDER.indexOf(k))}`, 4500); const q = p; drop(G, q); follow(G, k); goal(G); hud(G);
  } });
}
async function pumble(G, pu) { await scene(G, async cam => { gang(G, -1.55, -.45, PI, 1); cam.cut([2.4, 1.9, 5.2], [-1.2, 1.2, -1.2], 38); cam.move([.4, 1.7, 3.6], [-1.4, 1.2, -1.6], 5, 36); pu.setPose('b6say', 2); const kids = () => { G.cam.cut([-.2, 1.5, -2.35], [-1.05, 1.0, -.4], 44); }; await talk(G, TB.pumble, { b6pu: () => overDesk(G, pu), M: kids, L: kids, P: kids }); }); step(G, 'pumble'); G.brave(); }
async function bell1(G, a) {
  const w = put(G, 'b6wi', .2, 2.5, PI); w.bagDown = false; await scene(G, async cam => { gang(G, -2.9, .1, .7, -1); cam.cut([-1.6 + .3, 1.55, .9], [-.9, 1.1, -1.4], 32); G.audio.ding?.(); await G.say(TB.bell1.slice(0, 2)); cam.cut([-1.2, 2.5, 5.2], [.7, .35, .6], 38); cam.move([-.5, 2.2, 4.4], [1.3, .4, .1], 12, 36); await G.say(TB.bell1.slice(2, 3)); footprints(G, [[.1, 2.6], [.5, 1.2], [2.35, -.4]], { secs: .42, size: 1.9, step: .46 }); await G.say(TB.bell1.slice(3, 5)); await G.walk(w, .6, 1.2, 1.1); G.walk(w, 2.35, -.62, 1.1, [2.35, 3]); await G.say(TB.bell1.slice(5, 6)); cam.cut([1.7, 1.45, 1.6], [2.35, .62, -1.1], 34); G.audio.creak(.4); G.tween(.5, k => { a.refs.cushion.scale.y = 1 - k * .5; }); await G.say(TB.bell1.slice(6, 7)); w.bagDown = true; await talk(G, TB.bell1.slice(7)); }); G.clue('b6feet'); step(G, 'bell1'); G.setArea('b6hall', 'desk');
}
async function reveal(G, w) { await scene(G, async cam => { gang(G, .9, .05, 1.0, -1); set(w, 2.3, -.45, -.5); cam.cut([1.7, 1.5, 3.3], [2.0, 1.15, -.4], 34); cam.move([1.9, 1.5, 2.6], [2.15, 1.25, -.4], 6, 32); G.audio.eerie?.(); await G.wait(900); await talk(G, TB.reveal); }); step(G, 'reveal'); set(w, .1, -.72, -.5); G.brave(); desk; }
async function two(G, p, q, lines, flag) { const A = put(G, p, .1, -.72, -.4), B = put(G, q, 1.42, -.4, -.5); await scene(G, async cam => { gang(G, -1.4, .1, .9, -1); cam.cut([.9, 1.9, 4.4], [.2, .7, -.4], 36); cam.move([.6, 1.6, 3.4], [.3, .7, -.4], 7, 34); G.audio.ding?.(); await talk(G, lines, { N: () => {}, b6xx: () => {} }); }); step(G, flag); }
async function inspector(G) {
  lampTo(G, false, true); const q = put(G, 'b6qu', .2, 2.3, PI); await scene(G, async cam => { gang(G, -1.2, .35, .9, -1); G.audio.knock(false); await G.wait(500); G.audio.door?.(); cam.cut([2.2, 1.7, -2.0], [.1, 1.3, 1.9], 40); await G.walk(q, .35, .3, 1.3, [-1.4, 1.2]); q.root.rotation.y = -.7; await talk(G, TB.insp.slice(0, 9)); await talk(G, TB.insp.slice(9, 10)); G.walk(q, 1.3, -2.1, 1.6); wide(G); await G.say(TB.insp.slice(10, 11)); q.root.visible = false; await talk(G, TB.insp.slice(11)); }); drop(G, q); step(G, 'insp'); G.setArea('b6hall', 'desk');
}
async function sheet(G) {
  lampTo(G, false, true); const b = put(G, 'b6bs', .3, -.4, -.4); await scene(G, async cam => {
    const L = TB.baron; gang(G, -1.3, .15, .9, -1); cam.cut([1.4, 1.8, 4.0], [0, 1.2, -.4], 36); b.setPose('wail', 1); await talk(G, L.slice(0, 5)); const ps = [['b6wi', 2.0, -.7, -.7], ['b6ro', 3.0, -.3, -.8], ['b6ag', 1.3, -1.15, -.4], ['b6kn', 3.9, .1, -.9], ['b6pe', 1.55, .15, -.8]].map(([k, x, z, ry]) => { const p = put(G, k, x, z, ry); p.noBag = k !== 'b6pe'; return p; }); LAMP.all.value = 1; G.audio.whoosh(); for (const p of ps) poof(G, p.pos.x, .9, p.pos.z, .5, 6, 0x9ab4ff); await talk(G, L.slice(5, 15)); wide(G); const s = b.root; G.tween(1.5, k => { s.scale.y = Math.max(.06, 1 - k); s.scale.x = s.scale.z = 1 + k * .5; }); setTimeout(() => baronIn(G, .3, -.4, -.3, POSES.clasp), G.fast ? 60 : 650); await G.say(L.slice(15, 16)); if (!G.villain.root.visible) baronIn(G, .3, -.4, -.3, POSES.clasp); await talk(G, L.slice(16, 22)); await G.ui.fade(true, 400); s.scale.setScalar(1); for (const p of ps) drop(G, p); drop(G, b); G.villain.root.visible = false; LAMP.all.value = 0; });
  G.clue('b6sheet'); G.S.said.wash = 1; step(G, 'baron'); G.brave(); G.setArea('b6kitchen', 'b6hall'); await G.wait(150); await G.ui.fade(false, 500);
}
async function gran(G) {
  const L = TB.gran, S = G.S; await G.wait(300); await scene(G, async cam => {
    LAMP.on = true; LAMP.all.value = 1; const row = [['b6co', -3.35, -.35, .35], ['b6wi', -2.6, -.7, .3], ['b6ag', -1.75, -.55, .2], ['b6ro', -.95, -.75, .15], ['b6kn', -.1, -.6, .1], ['b6pe', -.45, .25, .2]].map(([k, x, z, ry]) => { const p = put(G, k, x, z, ry); p.noBag = k !== 'b6pe'; return p; }); gang(G, 2.75, .75, -.8); const q = put(G, 'b6qu', 1.25, -2.0, 0); q.setFace('shock'); cam.cut([-1.2, 1.9, 6.6], [-.4, 1.0, -.3], 40); cam.move([-.4, 1.8, 5.8], [-.2, 1.0, -.3], 9, 40); await G.say(L.slice(0, 1)); await G.walk(q, 1.55, .15, 1.4, [-1, 1.4]); q.root.rotation.y = -.75; q.lookOverride = { x: -1.2, y: 1.4, z: .3 }; await talk(G, L.slice(1, 6)); const g = put(G, 'b6gr', .75, .35, .9); g.lookOverride = { x: 1.55, y: 1.9, z: .15 }; G.audio.whoosh(); poof(G, .75, .8, .35, .6, 10, 0xe0c0ff); await talk(G, L.slice(6, 9)); q.lookOverride = { x: .75, y: 1.15, z: .5 }; await talk(G, L.slice(9, 11)); q.root.rotation.y = -1.1; g.root.rotation.y = 1.1; q.setFace('worried'); await talk(G, L.slice(11, 19)); q.setPose('read', 8); q.setFace('happy'); await talk(G, L.slice(19)); });
  S.flags.gran = true; G.clue('b6gran'); step(G, 'gran'); G.brave();
}

// ---------- the kitchen, the linen room, the garden, the corridor ----------
function kitchen(G, a) {
  const S = G.S, F = S.flags, st = put(G, 'b6st', -1.35, -1.12, .35), T = { stout1: TB.stout1, stout2: TB.stout2, nine_bell: TB.nine_bell, supper: TB.supper }; if (F.baron) { const V = baronIn(G, -2.75, -1.42, PI, POSES.lectern); G.act({ x: -2.75, z: -1.1, r: .95, label: 'Talk to Baron Vexmoor', run: () => scene(G, async () => { V.root.rotation.y = .4; gang(G, -2.0, -.55, -.7); await talk(G, pick(TB.baTalk, said(G, 'ba', 4))); set(V, -2.75, -1.42, PI); }) }); }
  if (S.said.wash === 1) G.trigs.push({ when: () => true, run: () => G.run(async () => { S.said.wash = 2; await scene(G, async cam => { gang(G, -.3, -.2, -1.0); cam.cut([.5, 1.9, 3.4], [-1.7, 1.15, -1.1], 36); cam.move([.1, 1.8, 2.7], [-1.9, 1.15, -1.2], 8, 34); await G.say(TB.baron.slice(22)); }); G.save(); }) });
  const stage = () => gang(G, -.55, -.62, -.85); G.act({ x: -1.35, z: -.8, r: 1.35, label: () => T[next(G)] ? (next(G) === 'supper' ? 'Say hello to Mrs. Stout' : 'Ask Mrs. Stout') : canGift(G, 'b6st') ? 'Ask about the blue teacup' : 'Talk to Mrs. Stout', run: async () => {
    const n = next(G); if (T[n]) { await scene(G, async cam => { stage(); const L = T[n], cut = { stout1: 0, stout2: 0, nine_bell: 1, supper: 0 }[n], bells = m => { const x = .4 + m * .21; cam.cut([x - .55, 2.0, -.95], [x - .1, 2.16, -2.45], 42); cam.move([x - .45, 2.02, -1.15], [x - .06, 2.17, -2.45], 7, 40); a.refs.ring(m); G.audio.bell?.(); };
      if (n === 'nine_bell') { await talk(G, L.slice(0, 1)); a.ringN = 9; bells(9); const k = G.tick(() => { if (a.ringT < .2) a.ringT = .7; }); await G.say(L.slice(1, 4)); await talk(G, L.slice(4)); const i = G.tickers.indexOf(k); if (i >= 0) G.tickers.splice(i, 1); } else { if (n !== 'supper') { bells(NUM[S.guests[n === 'stout1' ? 'b6ro' : 'b6kn']]); await G.wait(1100); } await talk(G, L); if (n === 'supper') G.audio.ding?.(); } });
      if (n === 'stout2') { G.audio.pickup(); G.ui.toast('🫙 One pot of goose fat', 2600); } step(G, n); G.brave(); return; }
    if (canGift(G, 'b6st')) { await scene(G, async () => { stage(); await talk(G, TB.giftSt); }); S.gifts.push('hcup'); G.save(); G.audio.pickup(); G.ui.toast(TB.giftSee, 5000, true); goal(G); hud(G); return; }
    await scene(G, async () => { stage(); await talk(G, pick(TB.stTalk, said(G, 'st', 5))); });
  } }); if (['stout1', 'stout2'].includes(next(G))) { const n = NUM[S.guests[next(G) === 'stout1' ? 'b6ro' : 'b6kn']]; a.refs.ring(n); G.tick(() => { if (!['stout1', 'stout2'].includes(next(G))) return true; if (a.ringT <= 0 && !G.lock) a.refs.ring(n); }); }
}
function linen(G, a) {
  const S = G.S, F = S.flags, bed = !!F.turret && !F.dawn; a.refs.quilt.visible = true; if (!bed) return; const p = put(G, 'b6pu', 1.55, -1.42, 0), g = p.root; p.setFace('sleepy'); p.lookOverride = null; g.rotation.set(-PI / 2 + .2, 0, 0); g.position.set(1.55, .5, -.06); p.blob && (p.blob.visible = false); G.tick(() => { if (!G.npcs.includes(p)) return true; g.rotation.set(-PI / 2 + .2, 0, 0); g.position.set(1.55, .5, -.06); });
  G.act({ x: .85, z: -.45, r: 1.2, last: true, label: 'Look at Mr. Pumble', run: () => G.say(pick(TB.puSleep, said(G, 'pus', 3))) });
}
function garden(G, a) {
  const S = G.S, F = S.flags, r = a.refs, glow = { b6hall: 0xffc070, b6kitchen: 0xffa850 }; a.dawn(!!F.dawn); for (const [id, ms] of Object.entries(r.win)) { const R = S.rooms[id], l = R && bedIn(R) ? (R.i.map(q => def(q[0])).find(d => d?.light)?.light[1] ?? 0xffc878) : F.pumble ? glow[id] : null; for (const m of ms) { m.color.set(l ?? 0x24365c); if (l != null) m.color.multiplyScalar(F.dawn ? 1.2 : 1.6); } } a.nameIt(S.name || 'The Crooked Crumpet', !!S.name);
  if (!S.said.arrive) G.trigs.push({ when: () => true, run: () => G.run(async () => { await scene(G, async cam => { gang(G, -7.2, 1.0, 1.0, -1); cam.cut([-7.5, 3.4, 15], [.2, 3.9, -5], 42); cam.move([-3.5, 2.9, 12.5], [.8, 3.9, -5], 13, 40); await G.say(TB.arrive.slice(0, 2)); await talk(G, TB.arrive.slice(2, 4)); cam.cut([1.2, 2.2, 1.8], [.2, 2.1, -4], 34); await G.say(TB.arrive.slice(4, 5)); await talk(G, TB.arrive.slice(5)); }); S.said.arrive = 1; G.save(); goal(G); }) });
  G.act({ x: 5.7, z: -1.6, r: 1.3, label: () => next(G) === 'moon' ? 'Pick a moonflower' : 'Look at the moonflowers', run: async () => { if (next(G) !== 'moon') return G.say(TB.moonLook); await G.say(TB.moon); step(G, 'moon'); G.audio.pickup(); G.ui.toast('🌼 One moonflower, glowing', 2600); } });
  if (next(G) === 'dawn') G.trigs.push({ when: () => true, run: () => G.run(() => dawn(G, a)) });
}
function upstairs(G, a) {
  const S = G.S, F = S.flags, r = a.refs, T = (when, run) => G.trigs.push({ when, run: () => G.run(run) }), h1 = S.tried.includes('b6wi'), h2 = S.tried.includes('b6pe'), h3 = S.tried.includes('b6kn'); r.lit.visible = h1; r.litF.visible = h1; r.torn.visible = !h2; r.mended.visible = h2; r.tray.visible = h3 && !F.dawn;
  if (h1 && !F.helps1) T(() => true, async () => { await scene(G, async cam => { gang(G, G.malina.pos.x, .1, 1.3, -1); const x = 6.9 + a.shift6; cam.cut([x - 4.6, 1.7, 3.2], [x + .3, 1.15, -.8], 34); cam.move([x - 2.6, 1.6, 2.6], [x + .2, 1.1, -.8], 8, 34); await G.say(TB.helps1.slice(0, 1)); await talk(G, TB.helps1.slice(1, 3)); cam.cut([G.malina.pos.x - 1.6, 1.8, .4], [G.malina.pos.x + 6, 1.0, -.1], 46); await G.say(TB.helps1.slice(3)); }); G.clue('b6candle'); step(G, 'helps1'); });
  else if (h2 && !F.helps2) T(() => true, async () => { await scene(G, async cam => { gang(G, .9, .2, -.6); cam.cut([1.1, 1.8, 3.4], [.1, 1.5, -1.1], 34); cam.move([.6, 1.7, 2.4], [.2, 1.55, -1.1], 7, 32); await G.say(TB.helps2.slice(0, 2)); await talk(G, TB.helps2.slice(2)); }); G.clue('b6mend'); step(G, 'helps2'); });
  else if (h3 && !F.helps3) T(() => true, async () => { await scene(G, async cam => { gang(G, -1.55, .15, -.8); cam.cut([-2.2, 1.5, 1.5], [-2.95, .85, -.93], 32); cam.move([-2.4, 1.4, 1.0], [-2.95, .86, -.93], 7, 30); await G.say(TB.helps3.slice(0, 1)); await talk(G, TB.helps3.slice(1)); }); G.clue('b6tray'); step(G, 'helps3'); });
  if (next(G) === 'nine' && !S.said.longer) T(() => G.malina.pos.x > 5.6, async () => { await scene(G, async cam => { gang(G, 5.9, .2, 1.2, -1); cam.cut([4.6, 1.9, 1.0], [12, 1.0, -.2], 46); cam.move([5.6, 1.8, .8], [13, 1.1, -.2], 9, 44); await talk(G, TB.longer, { N: () => { cam.cut([4.9, 1.9, .5], [13, .9, -.2], 46); cam.move([6.6, 1.8, .4], [14, 1.0, -.2], 9, 44); } }); }); S.said.longer = 1; G.save(); });
  if (F.insp && !F.gran) { patrol(G); if (S.inside.includes('b6ag') && !F.collar && F.helps1) T(() => G.t > 0 && !S.lead && dist(G.pat?.q.pos || { x: 99, z: 0 }, G.malina.pos) < 5, async () => { const q = G.pat.q; LAMP.on = false; await scene(G, async cam => { const s = q.pos.x > G.malina.pos.x ? 1 : -1; gang(G, q.pos.x - s * 1.9, -.1, s * .9, -s); q.root.rotation.y = s * .5; cam.cut([q.pos.x + s * 1.1, 2.6, 5.0], [q.pos.x + s * .7, .85, .2], 34); cam.move([q.pos.x + s * .9, 2.5, 4.5], [q.pos.x + s * .7, .85, .2], 8, 33); footprints(G, [[q.pos.x + s * 1.9, .3], [q.pos.x + s * .45, .3]], { size: .9, step: .26 }); await G.say(TB.collar.slice(0, 1)); await talk(G, TB.collar.slice(1)); }); G.clue('b6gran'); step(G, 'collar'); }); }
}
async function dawn(G, a) {
  const S = G.S; await scene(G, async cam => {
    await G.ui.fade(true, 300); a.dawn(true); G.rig.setArea(a); G.scene.fog.color.set(a.fog[0]); LAMP.all.value = 1; LAMP.on = false; G.audio.setMood('b6dawn'); gang(G, 2.7, -.1, -.5); const all = [['b6co', 1.6, -.95, .25], ['b6wi', -.2, -1.0, .3], ['b6ag', -1.0, -.75, .3], ['b6ro', -1.8, -.4, .4], ['b6kn', -2.7, -.55, .4], ['b6pe', -.55, .1, .3], ['b6gr', 5.0, -.35, -.4], ['b6qu', 5.8, -.1, -.4], ['b6st', 6.7, -.3, -.4]].map(([k, x, z, ry]) => { const p = put(G, k, x, z, ry); p.noBag = k !== 'b6pe'; return p; }); baronIn(G, 7.7, -.2, -.5, POSES.clasp); cam.cut([-9, 2.2, 9], [-20, 3.4, -60], 44); await G.ui.fade(false, 900); cam.move([-3, 2.4, 12.6], [1.6, 3.7, -5], 7, 42); await G.say(TB.dawn.slice(0, 1)); await talk(G, TB.dawn.slice(1)); const n = await signName(G); S.name = n; G.save(); a.nameIt(n, false); cam.cut([1.9, 2.0, 4.2], [1.6, 3.0, -3.4], 34); cam.move([1.7, 2.2, 2.6], [1.6, 3.0, -3.4], 5, 34); await G.wait(900); a.nameIt(n, true); G.audio.ding?.(); G.audio.right(); G.grade.uniforms.flash.value = .35; for (const p of all) p.setPose?.('cheer', 3); for (const p of G.party) p.setPose('cheer', 3); await G.say(TB.lit.slice(0, 1)); set(makes('b6co'), .75, -.45, .3); cam.cut([1.4, 3.0, 14.5], [1.6, 3.4, -4], 42); cam.move([1.4, 2.6, 12.5], [1.6, 3.4, -4], 10, 42); await G.say(TB.lit.slice(1, 2)); const pu = put(G, 'b6pu', 1.6, -2.6, 0); G.audio.door?.(); G.walk(pu, 1.7, -1.4, 1.1, [2, 3]); pu.setPose('b6say', 2); await talk(G, TB.lit.slice(2)); cam.cut([1.4, 2.6, 13.5], [1.6, 3.4, -4], 42); for (const p of [...all, ...G.party]) p.setPose?.('cheer', 6); await G.wait(700); });
  S.flags.dawn = S.done = true; G.save(); await showComplete(G);
}
export async function showComplete(G) {                                            // the end card, once. After that the hotel is simply hers
  const S = G.S; S.done = true; S.t2 ||= 0; G.save(); if (S.flags.free) { G.setArea(S.at || 'b6hall', 'start'); G.refreshHud(); G.ui.hud(true); play2(G); await G.ui.fade(false, 700); return; } G.ui.hud(false); await G.ui.fade(false, 500); const r = await G.ui.complete(S, Math.max(1, Math.round(S.t / 60)), { c: TB.end, clue: 'b6co', extra: `<div><b>${S.suits.length}/5</b>keepsakes</div>`, next: true, nextLabel: 'Back to the hotel' });
  if (r === 'again') { try { localStorage.removeItem('tt-save-b6'); } catch { /* private browsing */ } location.reload(); return; } S.flags.free = true; S.vAt = 0; G.save(); await G.ui.fade(true, 500); G.ui.hideComplete(); G.setArea('b6hall', 'start'); G.ui.hud(true); play2(G); await G.ui.fade(false, 700); G.ui.toast(TB.hints.free, 9000, true);
}
const play2 = G => { if (G.b6clock) return; G.b6clock = setInterval(() => { if (G.playing && G.chap?.END === END && !document.hidden) { G.S.t2 = (G.S.t2 || 0) + .1; } }, 6000); };      // minutes spent in the finished hotel: a new visitor every few of them

Object.assign(JUNKMESH, {
  b6blue: (p, sh) => { p.cyl(.07, .07, .2, 0x3f7cff, 0, -.03, 0, 0, 0, sh); p.cyl(.028, .062, .09, 0x3f7cff, 0, .11, 0, 0, 0, sh); p.cyl(.03, .03, .05, 0xb88a5a, 0, .18, 0); p.box(.1, .08, .004, 0xf0e4c4, 0, -.03, .071); },
  b6wick: p => { p.cyl(.045, .05, .13, 0xf2e6c8, 0, -.02, 0); p.cyl(.006, .006, .05, 0x2a2018, 0, .07, 0); }, b6wire: (p, sh) => { p.cyl(.018, .02, .2, 0xb88a5a, 0, -.12, 0); for (let i = 0; i < 4; i++) p.add(new THREE.TorusGeometry(.065, .006, 6, 20).scale(1, 1.5, 1).rotateY(i * PI / 4), 0xd0d6dc, new THREE.Matrix4().makeTranslation(0, .06, 0), sh); },
});

