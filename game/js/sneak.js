// sneak.js — fair eyesight for anyone keeping watch: the Principal (Chapter 2) and the night thief (Chapter 3).
// The rules, from playtesting: if he cannot see you, he cannot catch you. He only sees what is in FRONT of him,
// within range, with nothing tall in between. Even then he doesn't catch you at once: a yellow "!" over his head grows
// (with a "hm?" sound) and turns red, so there is always time to step out of sight or duck into a hiding spot.
import * as THREE from 'three';
import { additive, TEX } from './gfx.js';

// Calibration knobs (tuned for a child on an iPad).
export const EYES = { range: 7, cone: .64, fillFar: 1 / 2.6, fillNear: 1 / 1.1, drain: .5 };

// Is Malina in w's sight? Returns how close she is (0..1), or 0 if he cannot see her.
export function canSee(G, w, range = EYES.range, cone = EYES.cone) {
  const m = G.malina.pos, dx = m.x - w.pos.x, dz = m.z - w.pos.z, d = Math.hypot(dx, dz);
  if (d > range) return 0;
  const ry = w.root.rotation.y;
  if (d > .3 && (Math.sin(ry) * dx + Math.cos(ry) * dz) / d < cone) return 0;       // behind him, or off to the side
  for (let k = .15; k < .9; k += .25 / d) if (G.blocked(w.pos.x + dx * k, w.pos.z + dz * k, 0, true)) return 0;   // a pillar, a wall, a big plant
  return 1 - d / range;
}

let markTex;
function mark() {
  markTex ||= (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#1a1410'; g.stroke();
    g.fillStyle = '#1a1410'; g.font = 'bold 84px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: markTex, color: 0xffe066, depthTest: false, transparent: true, fog: false }));
  s.renderOrder = 10; s.visible = false; return s;
}

// A watcher for one character. update(dt, hidden) returns true at the moment he catches her.
// o.y: height of the warning mark above his feet. o.onNotice: called once each time he first notices something.
export function watcher(G, w, o = {}) {
  const W = { k: 0, y: o.y ?? 2.75, range: o.range ?? EYES.range, cone: o.cone ?? EYES.cone };
  W.mark = w.mark ||= mark(); w.root.add(W.mark); W.mark.position.set(0, W.y / (w.c?.s || 1), 0);
  W.reset = () => { W.k = 0; W.mark.visible = false; };
  W.update = (dt, hidden) => {
    const near = hidden ? 0 : canSee(G, w, W.range, W.cone), was = W.k;
    if (near > 0) W.k = Math.min(1, W.k + dt * (EYES.fillFar + (EYES.fillNear - EYES.fillFar) * near));
    else W.k = Math.max(0, W.k - dt * EYES.drain);
    if (was === 0 && W.k > 0) { G.audio.notice?.(); o.onNotice?.(); }
    const m = W.mark; m.visible = W.k > 0;
    if (m.visible) { const s = .35 + .45 * W.k; m.scale.set(s, s, 1); m.material.color.setRGB(1, 1 - .75 * W.k, .4 - .3 * W.k); m.material.opacity = Math.min(1, .3 + W.k * 2); }
    return W.k >= 1;
  };
  return W;
}

// ---------- a watcher who LISTENS (the Sleepwalker, Chapter Six). His eyes are shut: he only hears footsteps. ----------
// The same promises as the eyes above: standing still is always safe, however close he is; walking softly is nearly silent;
// a loud train (o.cover: 0 quiet .. 1 deafening) hides everything; and the "!" always grows for over a second before a catch.
export const EARS = { range: 9, soft: 1.5, full: 3.6, far: .16, near: .82, drain: .55 };
// How well he can hear her right now, 0..1. speed is how fast she is walking.
export function canHear(G, w, speed, cover = 0, range = EARS.range) {
  const m = G.malina.pos, d = Math.hypot(m.x - w.pos.x, m.z - w.pos.z);
  if (d > range || cover >= .95) return 0;
  const step = Math.max(0, Math.min(1, (speed - EARS.soft) / (EARS.full - EARS.soft)));
  return step * (1 - cover) * (1 - d / range * .85);
}
export function listener(G, w, o = {}) {
  const W = watcher(G, w, { ...o, range: 0 }), last = { x: G.malina.pos.x, z: G.malina.pos.z }; W.heard = 0; W.speed = 0;
  W.update = (dt, hidden, cover = 0) => {
    const m = G.malina.pos, sp = dt > 0 ? Math.hypot(m.x - last.x, m.z - last.z) / dt : 0; last.x = m.x; last.z = m.z;
    W.speed += (Math.min(sp, 6) - W.speed) * Math.min(1, dt * 9);                       // smoothed, so one jerky frame is not a stamp
    const h = W.heard = hidden ? 0 : canHear(G, w, W.speed, cover, o.range), was = W.k;
    if (h > .02) W.k = Math.min(o.cap?.() ?? 1, W.k + dt * (EARS.far + (EARS.near - EARS.far) * h)); else W.k = Math.max(0, W.k - dt * EARS.drain);
    if (was === 0 && W.k > 0) { G.audio.notice?.(); o.onNotice?.(); }
    const mk = W.mark; mk.visible = W.k > 0;
    if (mk.visible) { const s = .35 + .45 * W.k; mk.scale.set(s, s, 1); mk.material.color.setRGB(1, 1 - .75 * W.k, .4 - .3 * W.k); mk.material.opacity = Math.min(1, .3 + W.k * 2); }
    return W.k >= 1;
  };
  return W;
}

// ---------- the Vanishing Reflector (Chapters 2 and 3): works only while Presley is brave ----------
export function setVanish(G, on) {
  G.vanish = on;
  G.sparks ||= G.party.map(() => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.7), additive({ map: TEX.glow, color: 0xbfe0ff, opacity: .3 })); s.visible = false; G.scene.add(s); return s; });
  G.party.forEach((p, i) => { p.body.visible = !on; G.sparks[i].visible = on; });
}
export function sparkle(G) { for (let i = 0; i < 3; i++) { const p = G.party[i], s = G.sparks?.[i]; if (s?.visible) { s.position.set(p.pos.x, .9 * (p.c.s || 1) * (i === 2 ? .6 : 1), p.pos.z); s.quaternion.copy(G.camera.quaternion); s.material.opacity = .22 + .1 * Math.sin(G.t * 7 + i * 2); } } }
export function scare(G, msg) {
  setVanish(G, false); G.scared = true; G.presley.setFace('worried'); G.presley.setPose('shock'); G.audio.squeak(1); G.ui.setHeart(.5);
  G.ui.toast(msg, 10000, true); G.chap.hud?.(G);
}
export function calm(G, how, msg) {
  if (!G.scared || G.lock) return;
  G.scared = false; G.presley.setFace('happy'); G.presley.setPose(how === 'hug' ? 'hugged' : null);
  if (how === 'hug') { G.face(G.malina, G.presley.pos.x, G.presley.pos.z); G.malina.setPose('kneelHug'); setTimeout(() => { G.malina.setPose(null); G.presley.setPose(null); }, 1300); }
  G.ui.setHeart(1, true); G.audio.heartbeat(); G.ui.toast(msg, 6000); G.chap.hud?.(G);
}
