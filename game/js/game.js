// game.js — the engine room: saving, areas, walking about, followers, pickups, the action button,
// Presley's mind-reading and the heart meter. The story itself is in chapter1.js.
import * as THREE from 'three';
import { buildCorridor, buildWard, buildRecords, buildFloor13, buildLift } from './areas.js';
import { makeMalina, makeLouis, makePresley, makeVillain, junkMesh } from './characters.js';
import { T, WORDS, GADGETS, JUNK } from './story.js';
import { damp, clamp, additive, TEX, glowMat, dustTime } from './gfx.js';
import * as ch1 from './chapter1.js';
import * as ch2 from './chapter2.js';
import * as ch3 from './chapter3.js';
import { BUILD3, CEIL3 } from './areas3.js';
import * as ch4 from './chapter4.js';
import { BUILD4, CEIL4 } from './areas4.js';
import * as ch5 from './chapter5.js';
import { BUILD5, CEIL5 } from './areas5.js';
import * as ch6 from './chapter6.js';
import { BUILD6, CEIL6 } from './areas6.js';
import * as ch7 from './chapter7.js';
import { BUILD7, CEIL7 } from './areas7.js';
import { FloorTrail } from './trail.js';
import * as b1 from './bonus1.js';
import * as b2 from './bonus2.js';
import * as b3 from './bonus3.js';
import * as b4 from './bonus4.js';
import * as b5 from './bonus5.js';
import * as b6 from './bonus6.js';
import { BUILD2, CEIL2 } from './areas2.js';
import { makeVane } from './characters.js';

// Each chapter keeps its own save, so starting Chapter Two never touches the Chapter One save (same format as ever).
import { SAVE_VER, restore } from './save.js';
const SAVE_KEYS = { 1: 'tt-save-v1', 2: 'tt-save-ch2', 3: 'tt-save-ch3', 4: 'tt-save-ch4', 5: 'tt-save-ch5', 6: 'tt-save-ch6', 7: 'tt-save-ch7', 11: 'tt-save-b1', 12: 'tt-save-b2', 13: 'tt-save-b3', 14: 'tt-save-b4', 15: 'tt-save-b5', 16: 'tt-save-b6' }, MIND_KEY = 'tt-mind', CHAPTERS = { 1: ch1, 2: ch2, 3: ch3, 4: ch4, 5: ch5, 6: ch6, 7: ch7, 11: b1, 12: b2, 13: b3, 14: b4, 15: b5, 16: b6 }, BONUS = [11, 12, 13, 14, 15, 16];      // a bonus chapter brings its own rooms (BUILD, CEIL), its last place (END) and its notebook tabs (TABS)
const fresh = () => ({ v: 1, area: 'corridor', spawn: 'start', flags: {}, words: [], clues: [], junk: [], gadgets: [], heart: 0, t: 0, done: false });
const BUILD = { corridor: () => buildCorridor(), ward: () => buildWard(), records: G => buildRecords(G.lift), floor13: G => buildFloor13(G.lift) };
const CEIL = { corridor: () => 3.8, ward: () => 4.4, records: z => z < 1.3 ? 2.7 : z < 5 ? 3.0 : 3.6, floor13: z => z < 1.3 ? 2.7 : z < 9.4 ? 3.4 : z < 23.2 ? 4.2 : z < 24.6 ? 2.6 : 6 };
for (const k of Object.keys(BUILD2)) { BUILD[k] = BUILD2[k]; CEIL[k] = () => CEIL2[k]; }
for (const k of Object.keys(BUILD3)) { BUILD[k] = BUILD3[k]; CEIL[k] = () => CEIL3[k]; }
for (const k of Object.keys(BUILD4)) { BUILD[k] = BUILD4[k]; CEIL[k] = () => CEIL4[k]; }
for (const k of Object.keys(BUILD5)) { BUILD[k] = BUILD5[k]; CEIL[k] = () => CEIL5[k]; }
for (const k of Object.keys(BUILD6)) { BUILD[k] = BUILD6[k]; CEIL[k] = () => CEIL6[k]; }
for (const k of Object.keys(BUILD7)) { BUILD[k] = BUILD7[k]; CEIL[k] = () => CEIL7[k]; }
for (const b of [b1, b2, b3, b4, b5, b6]) for (const k of Object.keys(b.BUILD)) { BUILD[k] = b.BUILD[k]; CEIL[k] = typeof b.CEIL[k] === 'function' ? b.CEIL[k] : () => b.CEIL[k]; }
const today = () => new Date().toDateString();
const stored = n => { try { return JSON.parse(localStorage.getItem(SAVE_KEYS[n])); } catch { return null; } };

export class Game {
  constructor(ctx) {
    Object.assign(this, ctx);                    // scene, camera, cam, rig, ui, audio, input, grade, renderer, thumb
    this.areas = {}; this.area = null; this.lock = 0; this.acts = []; this.reads = []; this.trigs = []; this.pickups = []; this.tickers = [];
    this.trail = []; this.mind = 0; this.timeScale = 1; this.t = 0; this.quipped = new Set(); this.afterMind = []; this.speed = 3.5; this.playing = false;
    this.fast = false; this.chase = null; this.tmp = new THREE.Vector3(); this.npcs = []; this.chapN = 1; this.chap = ch1;
  }
  // ---------- saving ----------
  load() {                                     // rules for carrying old saves across updates live in save.js
    const r = restore(stored(this.chapN), this.fresh(), SAVE_VER[this.chapN], id => !!BUILD[id]);
    this.restarted = r.restarted; return r.S;
  }
  fresh() { const f = this.chapN > 10 ? this.chap.fresh(stored(7) || stored(6) || stored(5)) : this.chapN === 7 ? ch7.fresh(stored(6)) : this.chapN === 6 ? ch6.fresh(stored(5)) : this.chapN === 5 ? ch5.fresh(stored(4)) : this.chapN === 4 ? ch4.fresh(stored(3)) : this.chapN === 3 ? ch3.fresh(stored(2)) : this.chapN === 2 ? ch2.fresh(stored(1)) : fresh(); f.v = SAVE_VER[this.chapN]; return f; }
  save() { try { localStorage.setItem(SAVE_KEYS[this.chapN], JSON.stringify(this.S)); localStorage.setItem('tt-last', this.chapN); } catch { /* private browsing: play on without saving */ } }
  hasSave() { const s = this.load(); return s.done || s.area !== 'corridor' || Object.keys(s.flags).length > 1; }
  flagOn(k) { try { return localStorage.getItem(k) === '1'; } catch { return false; } }
  // What the title screen needs to know about each chapter. open: can be chosen. started: has a saved place. done: finished.
  // Finishing a chapter sets the next one's tt-ch flag, and its own save is cleared if the player then picks "Play it again".
  titleInfo() {
    const has = n => n === 1 ? this.hasSave() : !!stored(n), done = n => !!stored(n)?.done || (!has(n) && this.flagOn('tt-ch' + (n + 1)));
    const open = n => n === 1 || this.flagOn('tt-ch' + n) || !!stored(n) || done(n - 1) || (n === 6 && this.flagOn('tt-ch5') && !stored(5));      // (6: Chapter Five was finished before that flag existed)
    let last = 0; try { last = +localStorage.getItem('tt-last'); } catch { /* private browsing */ }
    return { last, chapters: [1, 2, 3, 4, 5, 6, 7].map(n => ({ n, open: open(n), started: has(n), done: done(n) })).concat(BONUS.map(n => ({ n, open: this.flagOn('tt-ch7') || !!stored(7) || !!stored(n) || done(6), started: !!stored(n), done: !!stored(n)?.done }))) };
  }
  setChapter(n) { this.chapN = n; this.chap = CHAPTERS[n]; this.ui.chapter = n; this.ui.tabs = this.chap.TABS || []; this.S = this.load(); if (n > 1 && n < 10) try { localStorage.setItem('tt-ch2', '1'); if (n > 2) localStorage.setItem('tt-ch3', '1'); if (n > 3) localStorage.setItem('tt-ch4', '1'); if (n > 4) localStorage.setItem('tt-ch5', '1'); if (n > 5) localStorage.setItem('tt-ch6', '1'); if (n > 6) localStorage.setItem('tt-ch7', '1'); } catch { /* private browsing */ } }
  // from a "complete" screen, straight on into the next chapter
  async nextChapter(n = 2) {
    await this.ui.fade(true, 600); this.ui.hideComplete(); this.lock = 0;
    this.setChapter(n); this.save(); this.setArea(this.S.area, this.S.spawn); this.refreshHud(); this.ui.hud(true);
    await this.ui.fade(false, 900);
  }
  // a dialogue picture for a supporting character (taken once, the first time they appear)
  faceOf(p, key) {
    if (this.ui.faces[key]) return; p.update(.5, 0);
    const R = p.c.R * p.c.s, hy = (p.c.hipY + p.c.neckY + p.c.headY) * p.c.s, vis = p.root.visible; p.root.visible = true;
    this.ui.faces[key] = this.thumb(p.root, [R * 1.4, hy + R * .2, R * 8.5], [0, hy + R * .05, 0], 30, 0x1c2a22); p.root.visible = vis;
  }
  mindUsed() { try { return localStorage.getItem(MIND_KEY) === today(); } catch { return this._mindUsed === today(); } }

  init() {
    this.lift = buildLift(); this.scene.add(this.lift.group); this.lift.group.visible = false;
    const mk = (make, face, key) => {
      const p = make(); p.update(.5, 0); if (face) p.setFace(face);
      const R = p.c.R * p.c.s, hy = (p.c.hipY + p.c.neckY + p.c.headY) * p.c.s;
      this.ui.faces[key] = this.thumb(p.root, [R * 1.4, hy + R * .2, R * 8.5], [0, hy + R * .05, 0], 30, 0x1c2a22);
      return p;
    };
    this.malina = mk(makeMalina, 'calm', 'M'); this.louis = mk(makeLouis, 'calm', 'L'); this.presley = mk(makePresley, 'happy', 'P');
    this.villain = mk(makeVillain, 'sly', 'H');
    this.villain.setDisguise(false); this.villain.setFace('rage'); this.villain.update(.5, 0);
    { const p = this.villain, R = p.c.R, hy = p.c.hipY + p.c.neckY + p.c.headY; this.ui.faces.V = this.thumb(p.root, [R * 1.6, hy + R * .2, R * 9.5], [0, hy + R * .15, 0], 30, 0x241c2e); }
    this.villain.setDisguise(true, 'principal'); this.villain.setFace('sly'); this.villain.update(.5, 0);
    { const p = this.villain, R = p.c.R, hy = p.c.hipY + p.c.neckY + p.c.headY; this.ui.faces.R = this.thumb(p.root, [R * 1.6, hy + R * .5, R * 10.5], [0, hy + R * .4, 0], 30, 0x1c2a22); }
    this.villain.setDisguise(true); this.villain.setFace('sly');
    this.vane = mk(makeVane, 'calm', 'W'); this.vane.root.visible = true;
    for (const k of Object.keys(JUNK)) {
      const m = junkMesh(k); m.userData.halo.visible = false; this.ui.thumbs[k] = this.thumb(m, [.25, .3, .75], [0, 0, 0], 30, 0xe2d8b8);
    }
    this.party = [this.malina, this.louis, this.presley];
    for (const p of [...this.party, this.villain]) { this.scene.add(p.root); p.prev = new THREE.Vector3(); p.root.visible = false; }
    this.lantern = new THREE.PointLight(0xffe8c8, 3.2, 8, 1.5); this.scene.add(this.lantern);
    this.malina.onStep = () => this.audio.step(); this.villain.onStep = () => { if (this.villain.root.visible && this.villain.pos.distanceTo(this.malina.pos) < 14) this.audio.step(true); };
    // Malina's torch-on-a-stick (appears in her hand once invented)
    const torch = this.torch = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .7, 6), new THREE.MeshStandardMaterial({ color: 0xb88a50, roughness: .8 })); stick.position.y = -.1;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), glowMat(0xffe2b0, 1.5)); bulb.position.y = .3;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), additive({ map: TEX.glow, color: 0xffd9a0, opacity: .2 })); halo.position.y = .3; this.torchHalo = halo;
    torch.add(stick, bulb, halo); torch.position.set(0, -.21, .02); torch.rotation.x = -1.2; this.malina.J.foreR.add(torch); torch.visible = false;
    this.S = this.load();
    const u = this.ui;
    u.on('action', () => this.doAction()); u.on('louis', () => this.doLouis()); u.on('presley', () => this.doMind()); u.on('invent', () => this.doInvent()); u.on('clue', () => this.doClue());
    u.on('book', () => { if (!this.ui.talking) u.book(this.S); });
    u.on('mute', () => { const m = this.audio.toggleMute(); u.btn.mute.innerHTML = m ? 'Sound<br>off' : 'Sound<br>on'; });
    this.input.onKey = code => {
      if (u.talking) { if (code === 'Space' || code === 'Enter' || code === 'KeyE') u.advance(); return; }
      if (u.panelOpen) { if (code === 'Escape') u.close(); return; }
      ({ KeyE: () => this.doAction(), Space: () => this.doAction(), KeyQ: () => this.doLouis(), KeyR: () => this.doMind(), KeyI: () => this.doInvent(), KeyC: () => this.doClue(), KeyB: () => u.book(this.S), KeyF: () => this.ui.handlers.squeak?.(), KeyH: () => this.ui.handlers.heart?.(), KeyV: () => this.ui.handlers.vanish?.() })[code]?.();
    };
  }

  // ---------- the title screen: the three of them waiting in the corridor, behind the title card ----------
  preview() {
    const a = this.areas.corridor ||= (() => { const ar = BUILD.corridor(this); this.scene.add(ar.group); return ar; })();
    a.group.visible = true; this.area = a; a.ceil = CEIL.corridor; this.lock = 1;            // lock: no narrator asides on the title screen
    this.scene.fog.color.set(a.fog[0]); this.scene.fog.density = a.fog[1]; this.rig.setArea(a);
    const [m, l, p] = this.party; m.pos.set(0, 0, -5.2); l.pos.set(-.85, 0, -4.9); p.pos.set(.8, 0, -4.8);
    for (const k of this.party) { k.root.visible = true; k.root.rotation.y = Math.PI; k.prev.copy(k.pos); }
    this.lantern.position.set(0, 2.3, -6.4); this.previewing = true;
    this.renderer.compile(this.scene, this.camera);
  }
  previewUpdate(dt) {
    this.t += dt; dustTime.value = this.t; const t = this.t, a = this.area, cam = this.cam;
    cam.cut([Math.sin(t * .11) * .8, 1.45 + Math.sin(t * .08) * .12, -9.9 + Math.sin(t * .06) * .5], [0, 1.2, -4.9], 44);
    for (const k of this.party) k.update(dt, 0, { x: cam.pos.x, y: 1.4, z: cam.pos.z });
    for (const f of a.updaters) f(dt, t, this);
    this.rig.update(0, -5, dt); if (a.storm) this.rig.hemi.intensity = a.hemi[2] + (a.flash || 0) * 1.3;
    cam.update(dt, this.malina.pos, () => false, 3.8);
  }

  // ---------- start ----------
  async start(mode) {
    if (this.previewing) { await this.ui.fade(true, 450); this.previewing = false; this.lock = 0; }
    if (mode.startsWith('ch2')) this.setChapter(2);
    if (mode.startsWith('ch3')) this.setChapter(3);
    if (mode.startsWith('ch4')) this.setChapter(4);
    if (mode.startsWith('ch5')) this.setChapter(5);
    if (mode.startsWith('ch6')) this.setChapter(6);
    if (mode.startsWith('ch7')) this.setChapter(7);
    for (const n of BONUS) if (mode.startsWith('ch' + n)) this.setChapter(n);
    await this.chap.prepare?.(this);                                       // a bonus chapter loads its scans while the screen is dark
    if (mode === 'new' || mode.endsWith('new')) { this.S = this.fresh(); this.save(); }
    this.ui.hideTitle(); this.playing = true;
    if (this.S.done) { this.setArea(...({ 1: ['floor13', 'lift'], 2: ['assembly', 'finale'], 3: ['shed', 'start'], 4: ['lhall', 'start'], 5: ['market', 'start'], 6: ['halt', 'end'], 7: ['station', 'street'] })[this.chapN] || this.chap.END); return this.chap.showComplete(this); }
    this.setArea(this.S.area, this.S.spawn);
    this.refreshHud(); this.ui.hud(true);
    if (this.restarted && !mode.endsWith('new')) { this.save(); this.ui.toast('This chapter has changed a great deal since you last played, so it begins again. Your big words have been kept.', 10000); }
    this.restarted = false;
    await this.ui.fade(false, 900);
  }
  refreshHud() {
    const S = this.S, u = this.ui;
    u.setHeart(S.heart / 5);
    const ready = Object.entries(GADGETS).some(([k, g]) => (g.ch || 1) === this.chapN && !S.gadgets.includes(k) && g.parts.every(p => S.junk.includes(p)));
    u.btn.invent.classList.toggle('glow', ready);
    const used = this.mindUsed(); u.btn.presley.innerHTML = used ? 'Presley<small>is sleepy</small>' : 'Presley<small>read minds</small>'; u.btn.presley.classList.toggle('on', this.mind > 0);
    this.torch.visible = S.gadgets.includes('torch');
    this.chap.hud?.(this);
  }
  goal(key) { this.ui.setGoal(T.goals[key] || key); }
  wait(ms) { return new Promise(r => setTimeout(r, this.fast ? Math.min(ms, 30) : ms)); }

  // ---------- areas ----------
  async goto(id, spawn, fade = true) {
    this.lock++;
    if (fade) await this.ui.fade(true, 380);
    this.setArea(id, spawn);
    if (fade) { await this.wait(200); await this.ui.fade(false, 600); }
    this.lock--;
  }
  setArea(id, spawn, keepPos = false) {
    if (this.area) this.area.group.visible = false;
    for (const p of this.pickups) p.holder.removeFromParent();
    for (const n of this.npcs) n.root.removeFromParent();
    this.clueT = 0; this.ui.clue(null); if (this.beacon) this.beacon.visible = false; this.trailLine?.hide();
    this.pickups = []; this.acts = []; this.reads = []; this.trigs = []; this.tickers = []; this.npcs = []; this.thinkers = [];
    const a = this.areas[id] ||= (() => { const ar = BUILD[id](this); this.scene.add(ar.group); return ar; })();
    a.group.visible = true; this.area = a; this.lift.group.visible = !!a.lift; a.ceil = CEIL[id];
    this.scene.fog.color.set(a.fog[0]); this.scene.fog.density = a.fog[1];
    this.rig.setArea(a); this.audio.setMood(a.music); this.ui.setArea(a.name);
    this.audio.bed('rain', a.storm ? 1 : 0); this.audio.bed('whisper', 0); this.audio.bed('hum', 0);
    this.villain.root.visible = false; this.villain.go = null; this.villain.pos.y = 0; this.villain.lookOverride = undefined; this.villain.setPose(null);
    for (const p of this.party) { p.root.visible = true; p.go = null; p.setPose(null); p.basePose = null; p.stay = false; p.lookOverride = undefined; }
    if (!keepPos) this.place(a.spawns[spawn] || Object.values(a.spawns)[0]);
    this.S.area = id; this.S.spawn = spawn; this.save();
    this.chap.enter(this, id);
    this.refreshHud();
    this.renderer.compile(this.scene, this.camera);
  }
  place(sp) {
    const fx = -Math.sin(sp.yaw), fz = -Math.cos(sp.yaw), m = this.malina;
    m.pos.set(sp.x, 0, sp.z); m.root.rotation.y = Math.atan2(fx, fz);
    this.trail = []; for (let i = 14; i >= 0; i--) this.trail.push({ x: sp.x - fx * i * .2, z: sp.z - fz * i * .2 });
    this.louis.pos.set(sp.x - fx * 1.0 - fz * .55, 0, sp.z - fz * 1.0 + fx * .55); this.presley.pos.set(sp.x - fx * 1.1 + fz * .55, 0, sp.z - fz * 1.1 - fx * .55);
    for (const p of [this.louis, this.presley]) p.root.rotation.y = m.root.rotation.y;
    for (const p of this.party) p.prev.copy(p.pos);
    this.cam.yaw = sp.yaw; this.cam.pitch = this.area.cam?.pitch ?? .25; this.cam.dist = this.area.cam?.dist ?? 4.2; this.cam.lead = this.area.cam?.lead ?? 0; this.cam.mode = 'follow'; this.cam.snap(m.pos);
  }

  // ---------- collision ----------
  blocked(x, z, r, tallOnly = false) {
    for (const s of this.area.solids) { if (!s.on || (tallOnly && !s.tall)) continue; if (x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) return true; }
    return false;
  }
  moveCircle(p, dx, dz, r = .32) {
    if (this.blocked(p.x, p.z, r - .01)) for (let d = .1; d < 2.5; d += .1) { let out = null; for (let k = 0; k < 16 && !out; k++) { const x = p.x + Math.sin(k * Math.PI / 8) * d, z = p.z + Math.cos(k * Math.PI / 8) * d; if (!this.blocked(x, z, r)) out = [x, z]; } if (out) { [p.x, p.z] = out; break; } }   // a scene may have left somebody standing inside a table: step out of it, never get stuck
    if (!this.blocked(p.x + dx, p.z, r)) p.x += dx;
    if (!this.blocked(p.x, p.z + dz, r)) p.z += dz;
    this.area.constrain?.(p);
  }
  turnTo(obj, dx, dz, dt, k = 10) { let d = Math.atan2(dx, dz) - obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); obj.rotation.y += d * Math.min(1, dt * k); }
  face(pup, x, z) { pup.root.rotation.y = Math.atan2(x - pup.pos.x, z - pup.pos.z); }
  // scripted walking (cut-scenes): straight line, no collision
  walk(pup, x, z, speed = 2.2, faceTo = null) { if (pup === this.louis || pup === this.presley) pup.stay = true;      // hold the mark until the scene lets go
    return new Promise(res => { pup.go = { x, z, speed, res, faceTo }; if (this.fast) { pup.pos.set(x, 0, z); } }); }
  stepGo(p, dt) {
    const g = p.go, dx = g.x - p.pos.x, dz = g.z - p.pos.z, d = Math.hypot(dx, dz);
    if (d < .08) { p.go = null; if (g.faceTo) this.face(p, g.faceTo[0], g.faceTo[1]); g.res(); return; }
    const st = Math.min(d, g.speed * dt); p.pos.x += dx / d * st; p.pos.z += dz / d * st; this.turnTo(p.root, dx, dz, dt, 8);
  }

  addNpc(p) { p.prev = new THREE.Vector3().copy(p.pos); this.scene.add(p.root); this.npcs.push(p); return p; }
  tick(fn) { this.tickers.push(fn); return fn; }
  // run fn(k) with k going 0..1 over `sec` seconds; resolves when done
  tween(sec, fn) { if (this.fast) sec *= .1; return new Promise(res => { let t = 0; this.tick((dt, rdt) => { t = Math.min(1, t + rdt / sec); fn(t * t * (3 - 2 * t), t); if (t >= 1) { res(); return true; } }); }); }
  // ---------- pickups / interactions ----------
  addPickup(kind, x, z, { y = .55, auto = true } = {}) {
    if (this.S.junk.includes(kind) || kind === 'key' && this.S.flags.key) return null;
    const holder = new THREE.Group(), m = junkMesh(kind); holder.position.set(x, y, z); holder.add(m); holder.add(m.userData.halo);
    m.scale.setScalar(1.5); this.scene.add(holder);
    const p = { kind, holder, m, x, z, y, auto }; this.pickups.push(p); return p;
  }
  removePickup(kind) { const i = this.pickups.findIndex(p => p.kind === kind); if (i >= 0) { this.pickups[i].holder.removeFromParent(); this.pickups.splice(i, 1); } }
  async collect(kind) {
    if (this.S.junk.includes(kind)) return;
    this.removePickup(kind); this.S.junk.push(kind); this.audio.pickup(); this.save(); this.refreshHud();
    await this.say(T.junk[kind]);
    const g = Object.entries(GADGETS).find(([k, gd]) => !this.S.gadgets.includes(k) && gd.parts.includes(kind));
    if (g && g[1].parts.every(p => this.S.junk.includes(p))) { await this.say([T.idea]); this.ui.toast(T.tipInvent, 6000, true); this.goal('invent'); }
    this.chap.onCollect?.(this, kind);
  }
  act(o) { this.acts.push(o); return o; }                 // {x, z, r, label, when?, run, last?}   last: only offered when nothing else is in reach
  nearest(list) {
    let best = null, bd = 1e9; const m = this.malina.pos;
    for (const a of list) { if (a.when && !a.when()) continue; const d = Math.hypot(a.x - m.x, a.z - m.z), rank = d + (a.last ? 1e3 : 0); if (d < a.r && rank < bd) { bd = rank; best = a; } }
    return best;
  }
  async run(fn) { if (this.lock) return; this.lock++; try { await fn(); } finally { this.lock--; } }
  doAction() { if (this.lock || this.ui.panelOpen) return; const a = this.nearest(this.acts); if (a) this.run(a.run); }
  doLouis() {
    if (this.lock || this.ui.panelOpen || this.chap.onLouis?.(this)) return;
    const a = this.nearest(this.reads);
    this.run(a ? a.run : () => this.say([['L', this.chap.hint(this)]]));
  }
  async doInvent() {
    if (this.lock || this.ui.panelOpen) return;
    this.lock++;
    const g = await this.ui.invent(this.S);
    if (g) {
      const S = this.S; S.gadgets.push(g); this.save(); this.refreshHud();
      await this.say(GADGETS[g].built); this.chap.onInvent?.(this, g);
    }
    this.lock--;
  }
  // ---------- Presley's Courageous Clues: as often as you like, a thought bubble with the exact place to go next ----------
  // A chapter may give clue(G) => { icon, text, x?, z? }; x/z puts a gold beacon on the spot (or on the door to take first).
  doClue() {
    if (this.lock || this.ui.panelOpen) return;
    const c = this.chap.clue?.(this) || { text: this.chap.hint(this) };
    this.ui.clue(`<span class="ci">${c.icon || '\uD83D\uDCA1'}</span>${c.text}`); this.clueT = 7; this.audio.word();
    this.presley.setPose('cheer', 1.2);
    if (c.x === undefined) { if (this.beacon) this.beacon.visible = false; return; }
    const b = this.beacon ||= (() => {
      const g = new THREE.Group(), gold = 0xffa830;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, 3.2, 16, 1, true), additive({ color: gold, opacity: .16 })); beam.position.y = 1.6;
      const ring = new THREE.Mesh(new THREE.RingGeometry(.45, .7, 24), additive({ color: gold, opacity: .45 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .05;
      g.add(beam, ring); g.userData = { beam, ring }; this.scene.add(g); return g;
    })();
    b.position.set(c.x, 0, c.z); b.visible = true; this.showTrail(c.x, c.z);
  }
  // a glowing trail along the floor from Malina to a spot: round the walls and the furniture, never through them (trail.js)
  showTrail(x, z, secs = 14, color = 0xffb040) { (this.trailLine ||= new FloorTrail(this.scene)).show(this, x, z, secs, color); }
  updateClue(rdt) {
    if (this.cam.mode !== 'follow') { this.trailLine?.hide(); this.clueT = Math.min(this.clueT || 0, .001); }              // a scene has started: put the lights out
    this.trailLine?.update(this, rdt);
    if (!(this.clueT > 0)) return;
    this.clueT -= rdt;
    if (this.clueT <= 0) { this.ui.clue(null); if (this.beacon) this.beacon.visible = false; return; }
    const p = this.presley.pos, v = this.tmp.set(p.x, 1.45, p.z).project(this.camera), el = this.ui.clueEl;
    el.style.left = Math.min(innerWidth - 140, Math.max(140, (v.x + 1) / 2 * innerWidth)) + 'px'; el.style.top = Math.max(90, (1 - v.y) / 2 * innerHeight) + 'px';
    el.style.opacity = Math.min(1, this.clueT * 1.5);
    if (this.beacon?.visible) { const k = .5 + .5 * Math.sin(this.t * 4); this.beacon.userData.ring.scale.setScalar(1 + k * .25); this.beacon.userData.beam.material.opacity = .1 + k * .1; }
  }

  // ---------- words, clues, heart ----------
  async say(lines) {
    this.lock++;
    await this.ui.say(lines);
    const all = typeof lines === 'string' ? [] : (typeof lines[0] === 'string' && lines[0].length === 1 ? [lines] : lines);
    for (const l of all) if (Array.isArray(l) && l[0] === 'L') for (const m of l[1].matchAll(/<b>([A-Za-z]+)[^<]*<\/b>/g)) this.teach(m[1].toLowerCase());
    this.lock--;
  }
  teach(w) { if (!WORDS[w] || this.S.words.includes(w)) return; this.S.words.push(w); this.ui.wordBanner(w); this.audio.word(); this.save(); }
  clue(c) { if (this.S.clues.includes(c)) return; this.S.clues.push(c); this.ui.btn.book.classList.add('new'); this.save(); }
  brave(n = 1) { const S = this.S; if (S.heart >= 5) return; S.heart = Math.min(5, S.heart + n); this.ui.setHeart(S.heart / 5, true); this.audio.heartbeat(); this.save(); if (!S.flags.heartTip) { S.flags.heartTip = 1; this.ui.toast(T.tipHeart, 7000, true); } }
  quip(name) { if (this.quipped.has(name) || this.lock) return; this.quipped.add(name); this.ui.toast(T.quips[name]); }
  flag(k, v = true) { this.S.flags[k] = v; this.save(); }

  // ---------- Presley's mind-reading: 10 seconds, once per real day, never required ----------
  doMind() {
    if (this.lock || this.ui.panelOpen || this.mind > 0) return;
    if (this.mindUsed()) return this.ui.toast(T.quips.mindUsed, 4500);
    this.startMind();
  }
  startMind() {
    try { localStorage.setItem(MIND_KEY, today()); } catch { this._mindUsed = today(); }
    this.mind = 10; this.audio.whoosh(); this.audio.duck(true); this.presley.setGlow(1); this.presley.setPose('cheer', 4); this.refreshHud();
  }
  endMind() {
    this.mind = 0; this.ui.timer(null); this.ui.hideBubbles(); this.audio.duck(false); this.presley.setGlow(0); this.presley.setPose(null); this.refreshHud();
    const q = this.afterMind; this.afterMind = []; if (q.length) this.run(async () => { for (const f of q) await f(); });
  }
  updateBubbles() {
    let n = 0; const cam = this.camera, v = this.tmp;
    for (const th of this.thinkers) {
      const o = th.obj; if (o.visible === false || (o.root && !o.root.visible)) continue;
      const text = typeof th.text === 'function' ? th.text() : th.text; if (!text) continue;
      const p = o.pos || o.position || o; v.set(p.x, (p.y || 0) + th.y, p.z);
      if (v.distanceTo(this.malina.pos) > (th.range || 24)) continue;
      v.project(cam); if (v.z > 1 || Math.abs(v.x) > .95 || Math.abs(v.y) > .95) continue;
      const b = this.ui.bubble(n++); if (b.textContent !== text) b.textContent = text;
      b.style.display = 'block'; b.style.left = (v.x + 1) / 2 * innerWidth + 'px'; b.style.top = (1 - v.y) / 2 * innerHeight + 'px';
      if (th.seen && !th._seen) { th._seen = true; th.seen(); }
    }
    this.ui.hideBubbles(n);
  }
  onScreen(x, y, z, margin = 1) { const v = this.tmp.set(x, y, z).project(this.camera); return v.z < 1 && Math.abs(v.x) < margin && Math.abs(v.y) < margin; }

  // ---------- every frame ----------
  update(rdt) {
    if (!this.playing) return;
    const S = this.S, inp = this.input, m = this.malina, cam = this.cam, a = this.area;
    this.updateClue(rdt);
    if (this.mind > 0) { this.mind -= rdt; this.ui.timer(Math.ceil(Math.max(this.mind, 0))); this.updateBubbles(); if (this.mind <= 0) this.endMind(); }
    const reading = this.mind > 0;
    this.timeScale = damp(this.timeScale, reading ? .3 : 1, 4, rdt);
    const g = this.grade.uniforms; g.magic.value = damp(g.magic.value, reading ? .8 : 0, 4, rdt); g.flash.value = damp(g.flash.value, 0, 5, rdt);
    const dt = rdt * this.timeScale; this.t += dt; dustTime.value = this.t; if (!S.done) S.t += rdt;
    const free = !this.lock && !this.ui.panelOpen && !this.ui.talking;

    // look + walk
    const [ldx, ldy] = inp.takeLook(), [ix, iy, mag] = inp.move();
    let moving = false;
    if (free && cam.mode === 'follow') {
      cam.yaw -= ldx * .006; cam.pitch = clamp(cam.pitch + ldy * .004, -.1, .8);
      if (mag > .08) {
        if (!inp.looking) cam.yaw -= ix * 1.15 * dt;                       // the camera drifts round as you steer
        const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
        const mx = rx * ix - fx * iy, mz = rz * ix - fz * iy, sp = this.speed * dt;
        this.moveCircle(m.pos, mx * sp, mz * sp); this.turnTo(m.root, mx, mz, dt); moving = true;
        if (!S.flags.moved) this.flag('moved');
      }
    }
    if (m.go) this.stepGo(m, dt);
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(m.pos.x - last.x, m.pos.z - last.z) > .2) { this.trail.push({ x: m.pos.x, z: m.pos.z }); if (this.trail.length > 60) this.trail.shift(); }
    // Louis and Presley follow in Malina's footsteps
    for (const [p, back, maxSp] of [[this.louis, 6, 4.6], [this.presley, 10, 4.8]]) {
      if (p.go) { this.stepGo(p, dt); continue; }
      if (p.stay) continue;
      const tg = this.trail[Math.max(0, this.trail.length - 1 - back)], dx = tg.x - p.pos.x, dz = tg.z - p.pos.z, d = Math.hypot(dx, dz);
      if (d > 9) { p.pos.set(tg.x, 0, tg.z); continue; }
      if (d > .12) { const st = Math.min(d, Math.min(maxSp, .6 + d * 3.2) * dt); p.pos.x += dx / d * st; p.pos.z += dz / d * st; if (d > .3) this.turnTo(p.root, dx, dz, dt, 8); }
      else if (!moving) this.turnTo(p.root, m.pos.x - p.pos.x, m.pos.z - p.pos.z, dt, 2);
    }
    const V = this.villain; if (V.go) this.stepGo(V, dt);
    for (const n of this.npcs) if (n.go) this.stepGo(n, dt);
    // animate everybody
    const poi = this.poi || (V.root.visible && V.pos.distanceTo(m.pos) < 13 ? { x: V.pos.x, y: 2, z: V.pos.z } : null);
    for (const p of [...this.party, V, ...this.npcs]) {
      if (!p.root.visible) continue;
      const sp = dt > 0 ? Math.hypot(p.pos.x - p.prev.x, p.pos.z - p.prev.z) / dt : 0; p.prev.copy(p.pos);
      p.update(dt, Math.min(sp, 6), p.lookOverride !== undefined ? p.lookOverride : (p === V ? { x: m.pos.x, y: 1.2, z: m.pos.z } : p === m ? poi : poi || { x: m.pos.x, y: 1.3, z: m.pos.z }));
    }
    this.lantern.position.set(m.pos.x + Math.sin(cam.yaw) * .9, 2.3, m.pos.z + Math.cos(cam.yaw) * .9);
    // followers step out of the picture when the camera ends up inside them (the lift is a tight fit)
    // ponytail: hard pop via layers, fade instead if it ever looks abrupt
    for (const p of [this.louis, this.presley]) {
      const cp = this.camera.position, h = cam.mode !== 'cine' && Math.hypot(p.pos.x - cp.x, p.pos.z - cp.z) < 1 && cp.y < 2.2;
      if (h !== !!p.hid) { p.hid = h; p.root.traverse(o => o.layers.set(h ? 1 : 0)); }
    }

    // junk: spin, bob, glow; walk over it to pick it up
    for (const p of this.pickups) {
      p.m.rotation.y += dt * 1.6; p.holder.position.y = p.y + Math.sin(this.t * 2 + p.x) * .07; p.m.userData.halo.quaternion.copy(this.camera.quaternion);
      p.m.userData.halo.material.opacity = .45 + .2 * Math.sin(this.t * 3);
      if (free && p.auto && Math.hypot(p.x - m.pos.x, p.z - m.pos.z) < 1.05) { this.run(() => this.collect(p.kind)); break; }
    }
    for (const b of a.billboards) b.quaternion.copy(this.camera.quaternion);
    if (this.torch.visible) { const q = this.torch.getWorldQuaternion(this.tmpQ ||= new THREE.Quaternion()).invert(); this.torchHalo.quaternion.copy(q).multiply(this.camera.quaternion); }

    // story triggers and the action button
    if (free && !this.lock) {                             // (a pickup just above may have taken the lock this very frame)
      for (const tr of this.trigs) if (!tr.done && tr.when()) { tr.done = true; tr.run(); if (this.lock) break; }
      const act = this.nearest(this.acts); this.ui.setAction(act ? (typeof act.label === 'function' ? act.label() : act.label) : null);
      const rd = this.nearest(this.reads); this.ui.btn.louis.classList.toggle('glow', !!rd);
    } else this.ui.setAction(null);
    for (const f of [...this.tickers]) if (f(dt, rdt) === true) { const i = this.tickers.indexOf(f); if (i >= 0) this.tickers.splice(i, 1); }
    for (const f of a.updaters) f(dt, this.t, this);
    this.lift.update(dt);
    this.rig.update(m.pos.x, m.pos.z, dt);
    if (a.storm) this.rig.hemi.intensity = a.hemi[2] + (a.flash || 0) * 1.3;
    cam.update(rdt, m.pos, (x, z) => this.blocked(x, z, .12, true) || !!a.camBlocked?.(x, z), a.ceil(m.pos.z), this.eye ?? 1.25);
  }
}
