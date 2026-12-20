// characters.js — the Weissmans, Dr. Hollow / Baron Vexmoor and the Mothball Troupe.
// Stop-motion-puppet style: big heads, thin limbs, felt-like colours. Each bone is one or two merged meshes.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat4, rand, rr, canvasTex, blobShadow, damp, clamp, additive, TEX, textTex } from './gfx.js';

const PI = Math.PI, H = PI / 2;
const MAT = {};
function mats() {
  if (MAT.cloth) return MAT;
  MAT.cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84, side: THREE.DoubleSide });
  MAT.skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, emissive: 0x4a2418, emissiveIntensity: .12 });
  MAT.shiny = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .85 });
  MAT.cloth.bumpMap = TEX.fabric; MAT.cloth.bumpScale = 1.0;                    // woven, not plastic
  MAT.gloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, envMapIntensity: .6 });
  return MAT;
}

// Collects coloured geometry for one bone and merges it per material kind.
class Part {
  constructor() { this.k = { cloth: [], skin: [], shiny: [], gloss: [] }; }
  add(geo, color, m, { kind = 'cloth', bottom = null, jitter = .07 } = {}) {
    const g = geo.clone(); if (m) g.applyMatrix4(m);
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    const p = g.attributes.position, n = p.count, col = new Float32Array(n * 3), c = new THREE.Color(color), c2 = bottom !== null ? new THREE.Color(bottom) : null;
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, span = (g.boundingBox.max.y - y0) || 1;
    for (let i = 0; i < n; i++) {
      const j = 1 + (rand() - .5) * jitter, t = c2 ? 1 - (p.getY(i) - y0) / span : 0;
      col[i * 3] = (c.r + ((c2?.r ?? c.r) - c.r) * t) * j; col[i * 3 + 1] = (c.g + ((c2?.g ?? c.g) - c.g) * t) * j; col[i * 3 + 2] = (c.b + ((c2?.b ?? c.b) - c.b) * t) * j;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.k[kind].push(g); return this;
  }
  sph(r, color, x, y, z, sx = 1, sy = sx, sz = sx, o) { return this.add(new THREE.SphereGeometry(r, 16, 12), color, mat4(x, y, z, 0, 0, 0, sx, sy, sz), o); }
  cap(r, len, color, x = 0, y = 0, z = 0, rx = 0, rz = 0, o) {      // capsule hanging down from (x,y,z)
    const g = new THREE.CapsuleGeometry(r, len, 4, 10); g.translate(0, -len / 2, 0);
    return this.add(g, color, mat4(x, y, z, rx, 0, rz), o);
  }
  box(w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0, o) { return this.add(new THREE.BoxGeometry(w, h, d), color, mat4(x, y, z, rx, ry, rz), o); }
  cyl(rt, rb, h, color, x, y, z, rx = 0, rz = 0, o, seg = 12) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, mat4(x, y, z, rx, 0, rz), o); }
  tor(r, tube, color, x, y, z, rx = 0, ry = 0, rz = 0, o, arc = PI * 2, sx = 1, sy = 1, sz = 1) {
    return this.add(new THREE.TorusGeometry(r, tube, 8, 20, arc), color, mat4(x, y, z, rx, ry, rz, sx, sy, sz), o);
  }
  lathe(pts, color, x, y, z, sz = 1, o, seg = 20) {
    return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), color, mat4(x, y, z, 0, 0, 0, 1, 1, sz), o);
  }
  build(parent, cast = true) {
    const M = mats(), out = [];
    for (const kind of Object.keys(this.k)) {
      if (!this.k[kind].length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(this.k[kind], false), M[kind]);
      mesh.castShadow = cast; parent.add(mesh); out.push(mesh); this.k[kind] = [];
    }
    return out;
  }
}

function eyeTex(iris, glow = false) {
  return canvasTex([128, 64], (g) => {
    const bg = g.createRadialGradient(32, 32, 8, 32, 32, 60); bg.addColorStop(0, '#fbf8f0'); bg.addColorStop(1, '#d9c8c0');
    g.fillStyle = bg; g.fillRect(0, 0, 128, 64);
    const c = new THREE.Color(iris), css = k => `rgb(${c.r * 255 * k | 0},${c.g * 255 * k | 0},${c.b * 255 * k | 0})`;
    const ig = g.createRadialGradient(32, 32, 2, 32, 32, 13); ig.addColorStop(0, css(1.5)); ig.addColorStop(.7, css(1)); ig.addColorStop(1, css(.35));
    g.fillStyle = ig; g.beginPath(); g.arc(32, 32, 13, 0, 7); g.fill();
    g.fillStyle = glow ? '#fff' : '#0a0808'; g.beginPath(); g.arc(32, 32, 6, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(27, 27, 3, 0, 7); g.fill(); g.beginPath(); g.arc(36, 36, 1.3, 0, 7); g.fill();
  }, { repeat: false });
}

// Named joint poses for cut-scenes: [rx, ry, rz] per joint. Anything not listed keeps its walk/idle motion.
export const POSES = {
  torch: { armR: [-1.2, 0, -.12], foreR: [-.35, 0, 0] },
  doctor: { armL: [-.55, 0, .3], foreL: [-1.6, 0, 0], armR: [-.3, 0, -.12], foreR: [-1.3, 0, 0] },
  akimbo: { armL: [.1, 0, .6], armR: [.1, 0, -.6], foreL: [-.5, 0, -1.5], foreR: [-.5, 0, 1.5] },
  point: { armR: [-1.45, 0, -.15], foreR: [-.1, 0, 0] },
  aim: { armR: [-1.5, 0, .1], foreR: [-.05, 0, 0], armL: [-.9, 0, -.5], foreL: [-1.0, 0, 0], torso: [.05, .25, 0] },
  shock: { armL: [-.3, 0, 1.3], armR: [-.3, 0, -1.3], foreL: [-1.2, 0, 0], foreR: [-1.2, 0, 0], torso: [-.12, 0, 0] },
  cheer: { armL: [-2.7, 0, .35], armR: [-2.7, 0, -.35], foreL: [-.2, 0, 0], foreR: [-.2, 0, 0] },
  kneelHug: { legL: [-1.35, 0, 0], legR: [.15, 0, 0], shinL: [1.5, 0, 0], shinR: [1.55, 0, 0], armL: [-1.15, 0, -.55], armR: [-1.15, 0, .55], foreL: [-.9, 0, 0], foreR: [-.9, 0, 0], torso: [.3, 0, 0], bodyY: -.3 },
  hugged: { armL: [-1.6, 0, .7], armR: [-1.6, 0, -.7], foreL: [-.6, 0, 0], foreR: [-.6, 0, 0], head: [-.25, 0, 0] },
  reachUp: { armL: [-2.5, 0, .2], armR: [-2.5, 0, -.2], foreL: [0, 0, 0], foreR: [0, 0, 0], head: [-.4, 0, 0] },
  read: { armL: [-.9, 0, -.35], armR: [-.9, 0, .35], foreL: [-1.3, 0, 0], foreR: [-1.3, 0, 0], head: [.35, 0, 0] },
  clasp: { armL: [-.35, 0, -.3], armR: [-.35, 0, .3], foreL: [-1.25, 0, -.5], foreR: [-1.25, 0, .5] },
  offer: { armL: [-.5, 0, 1.2], armR: [-.5, 0, -1.2], foreL: [-.6, 0, 0], foreR: [-.6, 0, 0], torso: [.12, 0, 0] },
  rage: { armL: [-2.6, 0, .5], armR: [-2.6, 0, -.5], foreL: [-1.0, 0, 0], foreR: [-1.0, 0, 0], torso: [-.1, 0, 0] },
  grab: { armL: [-1.45, 0, -.1], armR: [-1.45, 0, .1], foreL: [-.25, 0, 0], foreR: [-.25, 0, 0], torso: [.3, 0, 0] },
  squash: { armL: [-1.5, 0, 1.0], armR: [-1.5, 0, -1.0], foreL: [-.4, 0, 0], foreR: [-.4, 0, 0], torso: [-.2, 0, 0], head: [-.3, 0, 0] },
  crouch: { legL: [-1.25, 0, .1], legR: [-1.25, 0, -.1], shinL: [1.9, 0, 0], shinR: [1.9, 0, 0], torso: [.35, 0, 0], armL: [-.5, 0, .2], armR: [-.5, 0, -.2], foreL: [-1.4, 0, 0], foreR: [-1.4, 0, 0], bodyY: -.26 },
  hold: { armR: [-2.2, 0, -.2], foreR: [-.5, 0, 0], armL: [.1, 0, .5], torso: [-.08, 0, 0] },
  sign: { armR: [-1.25, 0, -.15], foreR: [-.35, 0, 0], armL: [.6, 0, -.3], foreL: [-.6, 0, 0], torso: [.1, 0, 0] },
  lectern: { armL: [-.9, 0, .25], armR: [-.9, 0, -.25], foreL: [-.5, 0, 0], foreR: [-.5, 0, 0], torso: [.1, 0, 0] },
  limp: { armL: [0, 0, .12], armR: [0, 0, -.12], head: [.55, 0, .15], torso: [.1, 0, 0], legL: [.05, 0, .05], legR: [-.05, 0, -.05] },
};
const JOINTS = ['torso', 'head', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR'];

export class Puppet {
  constructor(c, deco) {
    this.c = c;
    const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(), J = this.J = {};
    const G = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
    root.add(body);
    J.hips = G(body, 0, c.hipY, 0); J.torso = G(J.hips, 0, 0, 0); J.head = G(J.torso, 0, c.neckY, 0);
    for (const [s, sg] of [['L', 1], ['R', -1]]) {                       // L is the character's left (+x when facing +z)
      J['arm' + s] = G(J.torso, sg * c.shW, c.shY, 0); J['fore' + s] = G(J['arm' + s], 0, -c.upper, 0);
      J['leg' + s] = G(J.hips, sg * c.hipW, 0, 0); J['shin' + s] = G(J['leg' + s], 0, -c.thigh, 0);
    }
    const P = {}; for (const k of Object.keys(J)) P[k] = new Part();
    this.extras = []; this.face = {};
    deco(P, c, this);
    for (const k of Object.keys(J)) P[k].build(J[k]);
    this.blob = blobShadow(c.blob || 1); root.add(this.blob);
    root.scale.setScalar(c.s || 1);
    this.phase = rand() * 6; this.t = rand() * 10; this.w = 0; this.pose = null; this.basePose = null; this.poseK = 7;
    this.blinkT = rr(1, 4); this.lid = c.lid ?? -.75; this.lidNow = this.lid;
    this.look = null; this.headYaw = 0; this.headPitch = 0;
    this.st = {}; for (const j of JOINTS) this.st[j] = new THREE.Vector3();
    this.bodyY = 0; this.stepped = c.stepped || 0; this.acc = 0; this.onStep = null; this.lastSin = 0;
  }
  get pos() { return this.root.position; }
  // --- face ---
  addEyes(P, c, { iris, r, x, y, z, lidColor, glowIris = false, liner = 0x2a1a14, brow = null, browY = .36, browLen = .2 }) {
    const R = c.R, head = this.J.head, cy = c.headY, f = this.face;
    const tex = eyeTex(iris, glowIris);
    f.eyeMat = new THREE.MeshStandardMaterial({ map: tex, roughness: .12, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .1 });
    f.eyes = []; f.lids = []; f.brows = [];
    const eg = new THREE.SphereGeometry(r * R, 16, 12), lg = new THREE.SphereGeometry(r * R * 1.07, 14, 8, 0, PI * 2, 0, H);
    const lidMat = new THREE.MeshStandardMaterial({ color: lidColor, roughness: .6 });
    for (const sg of [1, -1]) {
      const e = new THREE.Mesh(eg, f.eyeMat); e.position.set(sg * x * R, cy + y * R, z * R); head.add(e); f.eyes.push(e);
      const l = new THREE.Mesh(lg, lidMat); l.position.copy(e.position); l.rotation.x = this.lid; head.add(l); f.lids.push(l);
      P.head.tor(r * R * .7, r * R * .09, liner, sg * x * R, cy + y * R, (z + r * .78) * R, 0, sg * .28, 0, { jitter: 0 });
      if (brow !== null) {
        const bm = new THREE.Mesh(new THREE.CapsuleGeometry(.035 * R, browLen * R, 3, 6), new THREE.MeshStandardMaterial({ color: brow, roughness: .9 }));
        bm.rotation.z = H; const bg = new THREE.Group(); bg.add(bm); bg.position.set(sg * x * R, cy + (y + browY) * R, (z + r * .72) * R); bg.userData.sg = sg;
        head.add(bg); f.brows.push(bg);
      }
    }
  }
  addMouth(c, { y = -.42, z = .88, w = .13, color = 0x6a2626 }) {
    const R = c.R, f = this.face;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: .5 });
    f.mouth = new THREE.Mesh(new THREE.TorusGeometry(w * R, .024 * R, 6, 12, PI * .7), mat);
    f.mouthO = new THREE.Mesh(new THREE.TorusGeometry(w * R * .5, .03 * R, 6, 12), mat);
    for (const m of [f.mouth, f.mouthO]) { m.position.set(0, c.headY + y * R, z * R); m.rotation.x = -.3; this.J.head.add(m); }
    f.mouthO.visible = false; f.mouthY = c.headY + y * R; f.mouthW = w * R; f.mouthZ = z * R; this.setFace('calm');
  }
  setFace(name) {
    const f = this.face, R = this.c.R; if (!f.mouth) return;
    const E = { // mouth: 1 smile, -1 frown, 0 'o'.  lid: eyelid angle.  brow: inner-end tilt (+ worried, - cross)
      calm: [1, this.c.lid ?? -.75, 0], happy: [1, -.6, .1], worried: [-1, -.85, .35], brave: [-1, -.45, -.35],
      shock: [0, -.95, .3], sleepy: [1, -.1, 0], sly: [1, -.45, -.3], rage: [-1, -.55, -.55],
    }[name] || [1, -.75, 0];
    f.mouthO.visible = E[0] === 0; f.mouth.visible = !f.mouthO.visible;
    const smile = E[0] >= 0;
    f.mouth.rotation.z = smile ? PI + .15 * PI : .15 * PI;
    f.mouth.position.y = f.mouthY + .06 * R - (smile ? 0 : f.mouthW * 1.7); f.mouth.position.z = f.mouthZ + (smile ? 0 : .07 * R);
    this.lid = E[1];
    for (const b of f.brows || []) b.rotation.z = b.userData.sg * E[2];
    this.faceName = name;
  }
  setPose(name, k = 7) { this.pose = name ? POSES[name] : null; this.poseK = k; }
  // --- animation ---
  update(dt, speed, lookAt) {
    if (this.stepped) {                              // marionettes move "on twos", like stop-motion
      this.acc += dt; this.spd = speed; this.lk = lookAt;
      if (this.acc < this.stepped) return; dt = this.acc; this.acc = 0;
    }
    const c = this.c, J = this.J, st = this.st; this.t += dt;
    const w = this.w = damp(this.w, clamp(speed / (c.walk || 2.4), 0, 1.25), 10, dt);
    this.phase += dt * speed / (c.stride || 1.1) * PI * 2;
    const ph = this.phase, s = Math.sin(ph), co = Math.cos(ph), A = (c.swing ?? .55) * w, t = this.t;
    if (this.onStep && w > .3 && Math.sign(s) !== Math.sign(this.lastSin)) this.onStep(); this.lastSin = s;
    const tg = {
      legL: [-s * A, 0, 0], legR: [s * A, 0, 0],
      shinL: [Math.max(0, co) * 1.1 * w + .04, 0, 0], shinR: [Math.max(0, -co) * 1.1 * w + .04, 0, 0],
      armL: [s * A * .85, 0, .07 + (c.armOut || 0) + Math.sin(t * 1.3) * .012], armR: [-s * A * .85, 0, -.07 - (c.armOut || 0) - Math.sin(t * 1.3 + 1) * .012],
      foreL: [-.15 - .45 * w - Math.max(0, -s) * .55 * w, 0, 0], foreR: [-.15 - .45 * w - Math.max(0, s) * .55 * w, 0, 0],
      torso: [.1 * w + Math.sin(t * 1.6) * .012, s * .16 * w, (c.waddle || 0) * s * w], head: [0, 0, 0],
    };
    const pose = this.pose || this.basePose;
    for (const j of JOINTS) {
      const v = (pose && pose[j]) || tg[j], q = st[j], k = pose && pose[j] ? this.poseK : 16;
      q.set(damp(q.x, v[0], k, dt), damp(q.y, v[1], k, dt), damp(q.z, v[2], k, dt));
      if (j !== 'head') J[j].rotation.set(q.x, q.y, q.z);
    }
    this.bodyY = damp(this.bodyY, pose?.bodyY ?? 0, this.poseK, dt);
    // standing about: breathe, shift weight from foot to foot, rock on the heels now and then
    const idle = pose ? 0 : 1 - Math.min(1, w * 4), br = Math.sin(t * 1.7), sway = Math.sin(t * .55) * idle, rock = Math.max(0, Math.sin(t * .31 + 2)) ** 10 * idle;
    J.torso.scale.set(1 + br * .012, 1 + br * .016, 1 + br * .022);
    J.torso.rotation.z += -sway * .05; J.torso.rotation.x += -rock * .07; J.legL.rotation.z += sway * .04; J.legR.rotation.z += sway * .04;
    this.body.position.y = this.bodyY - Math.abs(co) * .045 * w + Math.sin(t * 1.7) * .004 + rock * .018;
    this.body.position.x = sway * .014;
    this.body.rotation.z = s * .04 * w - sway * .03; J.hips.rotation.y = -s * .1 * w;
    // head: follow a look target, or drift about gently
    let yaw = Math.sin(t * .37) * .18 * (1 - w), pitch = Math.sin(t * .29) * .05;
    lookAt = lookAt ?? this.look;
    if (lookAt) {
      const dx = lookAt.x - this.root.position.x, dz = lookAt.z - this.root.position.z;
      let a = Math.atan2(dx, dz) - this.root.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a));
      if (Math.abs(a) < 1.9) { yaw = clamp(a, -1.0, 1.0); pitch = clamp(-((lookAt.y ?? 1.2) - c.eyeH * (c.s || 1)) / Math.max(.6, Math.hypot(dx, dz)), -.5, .5); }
    }
    this.headYaw = damp(this.headYaw, yaw, 5, dt); this.headPitch = damp(this.headPitch, pitch, 5, dt);
    J.head.rotation.set(st.head.x + this.headPitch * .8 + Math.sin(ph * 2) * .045 * w, this.headYaw * .8, st.head.z + Math.sin(t * .55) * .03 * (1 - Math.min(1, w * 4)) - s * .03 * w);
    const f = this.face;
    if (f.eyes) {
      this.blinkT -= dt; if (this.blinkT < 0) this.blinkT = rr(2, 5.5);
      this.lidNow = damp(this.lidNow, this.blinkT < .11 ? .9 : this.lid, 30, dt);
      for (const l of f.lids) l.rotation.x = this.lidNow;
      for (const e of f.eyes) e.rotation.set(this.headPitch * .3, clamp(yaw - this.headYaw, -.4, .4) + this.headYaw * .2, 0);
    }
    for (const fn of this.extras) fn(dt, t, w, s);
  }
}

// A hand with a palm, four fingers and a thumb (hanging at the wearer's side, thumb forwards).
function hand(f, skin, y, k = 1, o = { kind: 'skin', jitter: .03 }) {
  f.sph(.036 * k, skin, 0, y, 0, .7, 1.1, 1, o);
  for (let i = 0; i < 4; i++) f.cap(.0105 * k, .036 * k, skin, 0, y - .026 * k, (i - 1.5) * .0185 * k, (i - 1.5) * -.12, 0, o);
  f.cap(.012 * k, .03 * k, skin, 0, y - .004 * k, .034 * k, -.85, 0, o);
}

// ---------- the Weissman children ----------
const KID = { hipY: .60, thigh: .29, shin: .27, hipW: .075, shW: .158, shY: .385, neckY: .462, upper: .2, fore: .19, R: .163, headY: .185, eyeH: 1.25, stride: 1.15, walk: 2.6, blob: .95 };

function kidHead(P, c, pup, { skin, blush, iris, hairLiner = 0x2a1a14, eye = { r: .25, x: .38, y: .02, z: .74 }, brow, freckles = false }) {
  const R = c.R, cy = c.headY, h = P.head, sk = { kind: 'skin', jitter: .03 };
  h.cyl(.2 * R, .24 * R, .5 * R, skin, 0, 0, 0, 0, 0, sk);
  h.sph(R, skin, 0, cy, 0, 1, 1.05, .98, sk);
  h.sph(.8 * R, skin, 0, cy - .3 * R, .1 * R, 1, .9, .95, sk);                               // chin and cheeks
  h.sph(.3 * R, skin, 0, cy - .92 * R, .34 * R, 1.2, .7, .9, sk);                            // a proper little chin
  for (const sg of [1, -1]) {
    h.sph(.22 * R, skin, sg * .98 * R, cy - .05 * R, -.05 * R, .5, 1, .8, sk);                // ears
    h.sph(.2 * R, blush, sg * .58 * R, cy - .32 * R, .66 * R, 1, .7, .4, sk);                 // rosy cheeks
    h.sph(.1 * R, blush, sg * .98 * R, cy - .05 * R, .0, .4, .7, .5, sk);                     // inside of the ear
  }
  h.sph(.1 * R, skin, 0, cy - .06 * R, .95 * R, .8, 1.5, .9, sk); h.sph(.1 * R, blush, 0, cy - .16 * R, 1.02 * R, 1.05, .85, .9, sk);   // a nose with a bridge
  if (freckles) for (const [fx, fy] of [[.2, -.1], [.3, -.16], [.42, -.08], [-.22, -.12], [-.34, -.07], [-.4, -.17], [.08, -.03], [-.1, -.04]]) h.sph(.022 * R, 0xb07a58, fx * R, cy + fy * R, Math.sqrt(1 - fx * fx) * .93 * R, 1, 1, .3, sk);
  for (const sg of [1, -1]) h.tor(eye.r * R * 1.0, eye.r * R * .055, hairLiner, sg * eye.x * R, cy + (eye.y + .03) * R, (eye.z + eye.r * .62) * R, -.15, sg * .28, 0, { jitter: 0 }, PI);   // lashes
  pup.addEyes(P, c, { iris, ...eye, lidColor: skin, liner: hairLiner, brow });
  pup.addMouth(c, {});
}

export function makeMalina() {
  const c = { ...KID, s: 1 }, TEAL = 0x2f8580, TEAL_D = 0x1d5556, HAIR = 0x5a321a, SKIN = 0xecc7a8;
  return new Puppet(c, (P, c, pup) => {
    const R = c.R, cy = c.headY;
    kidHead(P, c, pup, { skin: SKIN, blush: 0xe8a898, iris: 0x4f8a5a, brow: HAIR, freckles: true });
    const h = P.head, hair = { bottom: 0x2e170c };
    h.add(new THREE.SphereGeometry(1.07 * R, 20, 14, H + 1.0, PI * 2 - 2.0, 0, 2.0), HAIR, mat4(0, cy, 0), hair);       // bob: back and sides
    h.add(new THREE.SphereGeometry(1.08 * R, 20, 8, 0, PI * 2, 0, 1.0), HAIR, mat4(0, cy, 0, -.42), hair);              // crown
    for (const [x, rz] of [[-.5, .5], [-.12, .2], [.3, -.3], [.62, -.6]]) h.sph(.36 * R, HAIR, x * R, cy + .72 * R, .66 * R, 1, .42, .55, hair);
    h.sph(.36 * R, HAIR, 0, cy + .95 * R, -.62 * R, 1, .9, 1, hair);                                                    // messy bun…
    h.cyl(.012, .012, .5 * R * 2, 0xd9b25f, 0, cy + .98 * R, -.62 * R, .3, 1.1);                                        // …with a pencil through it
    // brass goggles pushed up on the forehead
    const sh = { kind: 'shiny', jitter: .02 };
    for (const sg of [1, -1]) {
      h.tor(.3 * R, .075 * R, 0xc89b3c, sg * .37 * R, cy + .66 * R, .78 * R, -.55, sg * .2, 0, sh);
      h.cyl(.29 * R, .29 * R, .05 * R, 0x1c4d50, sg * .37 * R, cy + .66 * R, .775 * R, H - .55, 0, sh, 14);
    }
    h.box(.16 * R, .08 * R, .06 * R, 0xc89b3c, 0, cy + .66 * R, .86 * R, -.55, 0, 0, sh);
    h.tor(1.07 * R, .05 * R, 0x4a2c18, 0, cy + .52 * R, 0, H - .28, 0, 0);
    // teal coat
    const t = P.torso;
    t.lathe([[.215, -.235], [.21, -.22], [.185, -.05], [.165, .08], [.16, .2], [.172, .32], [.15, .4], [.085, .45], [.07, .47]], TEAL, 0, 0, 0, .8, { bottom: TEAL_D });
    t.tor(.085, .03, 0x4aa39c, 0, .435, 0, H, 0, 0, undefined, PI * 2, 1, 1, .9);
    for (const sg of [1, -1]) t.box(.07, .13, .012, 0x4aa39c, sg * .05, .36, .128, -.12, 0, sg * .5);                   // lapels
    for (const [y, z] of [[.26, .136], [.17, .13], [.08, .134], [-.02, .148]]) t.sph(.016, 0xd9b25f, 0, y, z, 1, 1, .6, sh);
    t.tor(.172, .024, 0x5a3a22, 0, .075, 0, H, 0, 0, undefined, PI * 2, 1, .8, 1);                                      // tool belt
    t.tor(.214, .014, TEAL_D, 0, -.225, 0, H, 0, 0, undefined, PI * 2, 1, .8, 1);                                       // hem, pocket flaps, a seam down the back
    for (const sg of [1, -1]) t.box(.07, .03, .012, TEAL_D, sg * .1, -.07, .148, 0, 0, sg * -.08);
    t.box(.008, .5, .01, TEAL_D, 0, .1, -.14); t.box(.06, .07, .01, 0x8a5a34, -.1, -.14, .155, -.1, 0, .2);
    t.box(.05, .055, .02, 0xd9b25f, 0, .075, .15, 0, 0, 0, sh);
    t.box(.075, .1, .05, 0x6b4428, .125, .03, .095, 0, -.5); t.box(.075, .1, .05, 0x6b4428, -.125, .03, .095, 0, .5);
    t.box(.018, .15, .012, 0xaab0ac, -.19, -.02, .02, 0, 0, .1, sh); t.tor(.022, .008, 0xaab0ac, -.19, .07, .02, 0, H, 0, sh);   // spanner
    t.cyl(.016, .016, .09, 0xd8a020, .19, .03, .02); t.cyl(.006, .006, .09, 0xaab0ac, .19, -.05, .02, 0, 0, sh);        // screwdriver
    for (const s of ['L', 'R']) {
      P['arm' + s].cap(.041, c.upper, TEAL); P['arm' + s].sph(.052, TEAL, 0, -.01, 0, 1, .8, 1); P['fore' + s].cap(.037, c.fore - .04, TEAL, 0, 0, 0, 0, 0, { bottom: TEAL_D });
      P['fore' + s].box(.05, .06, .012, 0x8a5a34, 0, -.02, -.036);                                                       // elbow patch
      P['fore' + s].cyl(.047, .045, .035, 0x4aa39c, 0, -.165, 0); hand(P['fore' + s], SKIN, -.215);
      P['leg' + s].cap(.048, c.thigh, 0x34343c); P['shin' + s].cap(.04, .14, 0x34343c); P['shin' + s].sph(.046, 0x34343c, 0, 0, .012, 1, 1, .9);
      for (const y of [-.17, -.2, -.23]) P['shin' + s].box(.05, .006, .012, 0xd8c8a0, 0, y, .052);                        // boot laces
      P['shin' + s].tor(.057, .012, 0x3a2414, 0, -.135, 0, H, 0, 0);
      P['shin' + s].cyl(.056, .052, .14, 0x5a3a22, 0, -.2, 0); P['shin' + s].cap(.055, .1, 0x5a3a22, 0, -.26, -.03, -H, 0, { bottom: 0x2a1a10 });
      P['shin' + s].box(.11, .025, .21, 0x1c120c, 0, -.3, .03);
    }
  });
}

export function makeLouis() {
  const c = { ...KID, s: .92, eyeH: 1.25 }, BROWN = 0x8a5c3a, BROWN_D = 0x553622, HAIR = 0x2a1c14, SKIN = 0xe6bd9c, RED = 0xb02222;
  return new Puppet(c, (P, c, pup) => {
    const R = c.R, cy = c.headY;
    kidHead(P, c, pup, { skin: SKIN, blush: 0xe09a8a, iris: 0x7a5230, brow: HAIR, freckles: true });
    const h = P.head, hair = { bottom: 0x120c08 };
    h.add(new THREE.SphereGeometry(1.06 * R, 20, 10, 0, PI * 2, 0, 1.2), HAIR, mat4(0, cy, 0, -.3), hair);
    h.add(new THREE.SphereGeometry(1.05 * R, 20, 10, H + 1.25, PI * 2 - 2.5, .9, 1.0), HAIR, mat4(0, cy, 0), hair);
    for (let i = 0; i < 9; i++) {                                                             // unbrushable tufts
      const a = rr(0, PI * 2), el = rr(.15, .75), x = Math.sin(el) * Math.cos(a), z = Math.sin(el) * Math.sin(a) - .15, y = Math.cos(el);
      h.add(new THREE.ConeGeometry(.16 * R, .42 * R, 6), HAIR, mat4(x * R, cy + y * R * 1.05, z * R, z * .9, 0, -x * .9), hair);
    }
    h.sph(.3 * R, HAIR, .35 * R, cy + .82 * R, .62 * R, 1.2, .4, .6, hair); h.sph(.3 * R, HAIR, -.2 * R, cy + .86 * R, .6 * R, 1.3, .4, .6, hair);
    const t = P.torso, sh = { kind: 'shiny', jitter: .02 };
    t.lathe([[.2, -.13], [.195, -.11], [.175, .02], [.162, .12], [.16, .2], [.172, .32], [.15, .4], [.085, .45], [.07, .47]], BROWN, 0, 0, 0, .8, { bottom: BROWN_D });
    for (const y of [.27, .17, .07]) t.sph(.015, 0x2a1c14, .03, y, .134, 1, 1, .6);
    t.box(.09, .07, .012, BROWN_D, -.09, .02, .142, 0, 0, 0);                                 // pocket
    t.tor(.2, .013, BROWN_D, 0, -.125, 0, H, 0, 0, undefined, PI * 2, 1, .8, 1); t.box(.008, .4, .01, BROWN_D, 0, .1, -.135);      // hem and back seam
    for (const sg of [1, -1]) t.box(.075, .11, .012, BROWN_D, sg * .06, .37, .125, -.15, 0, sg * .55);                  // collar turned up against the weather
    t.tor(.1, .045, RED, 0, .44, 0, H, 0, 0, undefined, PI * 2, 1, 1, 1.25);                  // red scarf
    t.tor(.215, .014, 0x4a2e1a, 0, .2, 0, H - .78, H, 0, undefined, PI * 2, .82, 1, 1);           // satchel strap
    t.box(.2, .17, .075, 0x6b4428, .2, -.06, .04, 0, -.25); t.box(.21, .09, .08, 0x7d5232, .2, 0, .045, 0, -.25);
    t.sph(.014, 0xd9b25f, .215, -.04, .088, 1, 1, 1, sh); t.box(.13, .06, .03, 0x2f6a4a, .19, .05, 0, 0, -.25, .1);     // a book, obviously
    // scarf tails swing as he walks
    const tail = new THREE.Group(); tail.position.set(-.06, .42, .1); pup.J.torso.add(tail);
    const tp = new Part(); tp.box(.075, .3, .02, RED, 0, -.15, 0, .08, 0, .1); tp.box(.075, .24, .02, 0x8e1a1a, .06, -.12, -.012, .05, 0, -.12);
    for (const x of [-.02, 0, .02]) tp.box(.012, .04, .012, 0xd8c8a0, x - .015, -.31, .02); tp.build(tail);
    pup.extras.push((dt, time, w, s) => { tail.rotation.x = -.1 - w * .25 + Math.sin(time * 2) * .03; tail.rotation.z = s * .18 * w; });
    for (const s of ['L', 'R']) {
      P['arm' + s].cap(.041, c.upper, BROWN); P['arm' + s].sph(.052, BROWN, 0, -.01, 0, 1, .8, 1); P['fore' + s].cap(.037, c.fore - .04, BROWN, 0, 0, 0, 0, 0, { bottom: BROWN_D });
      P['fore' + s].box(.052, .065, .012, 0x3a5a4a, 0, -.02, -.036); P['fore' + s].cyl(.045, .043, .03, BROWN_D, 0, -.165, 0); hand(P['fore' + s], SKIN, -.215);
      P['leg' + s].cap(.054, c.thigh - .03, 0x4a4640); P['leg' + s].tor(.056, .012, 0x3a3630, 0, -c.thigh + .03, 0, H, 0, 0); P['shin' + s].cap(.037, .17, 0x9a988a); P['shin' + s].cyl(.047, .047, .03, 0xb02222, 0, -.04, 0);
      P['shin' + s].cap(.055, .1, 0x2a2420, 0, -.265, -.03, -H); P['shin' + s].box(.11, .025, .2, 0x14100c, 0, -.3, .03);
    }
  });
}

export function makePresley() {
  const c = { hipY: .25, thigh: .12, shin: .1, hipW: .065, shW: .125, shY: .235, neckY: .285, upper: .11, fore: .1, R: .17, headY: .16, eyeH: .72, s: .98,
    stride: .5, walk: 2.2, swing: .7, waddle: .12, armOut: .45, blob: .7 };
  const LILAC = 0xc9aef0, LILAC_D = 0x9a7fd0, HAT = 0x9370d0, SKIN = 0xf0cdb2;
  const p = new Puppet(c, (P, c, pup) => {
    const R = c.R, cy = c.headY;
    kidHead(P, c, pup, { skin: SKIN, blush: 0xf0a0a0, iris: 0x6a62e0, eye: { r: .28, x: .38, y: -.02, z: .72 }, brow: null });
    const h = P.head, knit = { bottom: 0x7556b0, jitter: .16 };
    h.add(new THREE.SphereGeometry(1.1 * R, 20, 12, 0, PI * 2, 0, 1.5), HAT, mat4(0, cy, 0, -.3), knit);               // knitted hat
    h.tor(1.09 * R, .11 * R, 0xb898e8, 0, cy + .02 * R, -.03 * R, H - .3, 0, 0, { jitter: .16 });
    for (const sg of [1, -1]) {                                                                                         // …with ears
      h.sph(.33 * R, HAT, sg * .68 * R, cy + .92 * R, -.1 * R, 1, 1, .5, knit); h.sph(.2 * R, 0xf0dcff, sg * .68 * R, cy + .92 * R, -.02 * R, 1, 1, .4);
      h.cyl(.012, .012, .5 * R, 0xb898e8, sg * 1.02 * R, cy - .5 * R, 0); h.sph(.12 * R, 0xf0dcff, sg * 1.02 * R, cy - .8 * R, 0, 1, 1, 1, { jitter: .2 });
    }
    h.tor(.1 * R, .035 * R, 0xc9a060, .1 * R, cy + .52 * R, .93 * R, 0, 0, 0);                                           // one curl escaping
    const t = P.torso;
    t.lathe([[.04, -.06], [.12, -.05], [.165, .03], [.16, .13], [.125, .23], [.07, .28], [.055, .3]], LILAC, 0, 0, 0, .9, { bottom: LILAC_D });
    t.tor(.075, .022, 0xf0e6ff, 0, .275, 0, H, 0, 0); t.sph(.022, 0xf0e6ff, 0, .18, .148, 1, 1, .5);
    t.sph(.022, 0xf0e6ff, 0, .1, .152, 1, 1, .5);
    for (let i = 0; i < 12; i++) t.sph(.014, i % 2 ? 0xf0e6ff : HAT, Math.sin(i * PI / 6) * .166, .045, Math.cos(i * PI / 6) * .15, 1, 1, .5);     // knitted pattern
    for (const y of [.55, .75]) P.head.tor(Math.sqrt(1 - y * y) * 1.11 * R, .03 * R, 0x8460c4, 0, cy + y * R * .95, -.3 * y * R, H - .3, 0, 0, { jitter: .16 });
    for (const s of ['L', 'R']) {
      P['arm' + s].cap(.042, c.upper, LILAC); P['fore' + s].cap(.04, c.fore - .03, LILAC); P['fore' + s].sph(.043, HAT, 0, -.12, 0, .8, 1.1, 1, { jitter: .16 }); P['fore' + s].sph(.02, HAT, 0, -.11, .04, 1, 1.3, 1, { jitter: .16 }); P['fore' + s].tor(.04, .012, 0xf0e6ff, 0, -.085, 0, H, 0, 0);
      P['leg' + s].cap(.052, c.thigh, LILAC, 0, 0, 0, 0, 0, { bottom: LILAC_D }); P['shin' + s].cap(.046, c.shin - .04, LILAC_D);
      P['shin' + s].sph(.06, 0xf0e6ff, 0, -.095, .025, 1, .75, 1.35);
    }
  });
  p.setGlow = k => { p.face.eyeMat.emissive.setRGB(1 + k * 1.2, 1 + k * .2, 1 + k * 2.5); p.face.eyeMat.emissiveIntensity = .1 + k * 1.6; };
  return p;
}

// ---------- Dr. Hollow, who is Baron Vexmoor, who is a terrible actor ----------
export function makeVillain() {
  const c = { hipY: 1.08, thigh: .54, shin: .5, hipW: .09, shW: .215, shY: .62, neckY: .705, upper: .36, fore: .34, R: .165, headY: .21, eyeH: 2.0, s: 1,
    stride: 1.9, walk: 2.6, swing: .26, lid: -.45, blob: 1.5 };
  const SKIN = 0xd9c9b6, BLACK = 0x18151f, PURPLE = 0x2c2244, WHITE = 0xbfbbac, GREY = 0x8f8d7e;
  const dis = [], feathers = [];                                          // meshes that make up the disguise / the feathers it hides
  const fg = new THREE.ConeGeometry(.062, .3, 5), FCOL = [BLACK, PURPLE, 0x122430, 0x0a0a10];
  const ring = (t, y, r, n, tilt, len = 1, a0 = 0, a1 = PI * 2) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (i + rand() * .5) / n;
      t.add(fg, FCOL[i % 4], mat4(Math.sin(a) * r, y, Math.cos(a) * r * .72, tilt, a, 0, 1, len * rr(.8, 1.2), .3), i % 3 ? undefined : { kind: 'gloss' });
    }
  };
  const v = new Puppet(c, (P, c, pup) => {
    const R = c.R, cy = c.headY, h = P.head, sk = { kind: 'skin', jitter: .03 }, sh = { kind: 'shiny', jitter: .1 };
    h.cyl(.3 * R, .34 * R, .5 * R, SKIN, 0, .02, 0, 0, 0, sk);
    h.sph(R, SKIN, 0, cy, 0, .92, 1.22, .95, sk);
    h.sph(.55 * R, SKIN, 0, cy - .98 * R, .22 * R, .8, 1.05, .8, sk);                                                   // pointed chin
    h.add(new THREE.ConeGeometry(.2 * R, .75 * R, 8), SKIN, mat4(0, cy - .2 * R, 1.12 * R, H + .25), sk);               // a nose built for poking into things
    for (const sg of [1, -1]) { h.sph(.26 * R, SKIN, sg * .9 * R, cy, -.05 * R, .4, 1.2, .8, sk); h.sph(.26 * R, 0x8a7a8a, sg * .34 * R, cy + .12 * R, .74 * R, 1, .8, .5, sk); }
    pup.addEyes(P, c, { iris: 0xc8a820, r: .2, x: .36, y: .16, z: .7, lidColor: 0xb8a6a0, liner: 0x1a1016, brow: null });
    pup.addMouth(c, { y: -.62, z: .82, w: .2, color: 0x4a2020 });
    // THE eyebrow. Just the one, over his right eye, and bushy enough for two.
    for (let i = 0; i < 9; i++) {
      const k = i / 8; h.sph(rr(.085, .12) * R, 0x0c0a0e, (-.66 + k * .56) * R, cy + (.4 + Math.sin(k * PI) * .12) * R, (.84 + Math.sin(k * PI) * .1) * R, 1.2, .9, .8, { jitter: .3 });
      if (i % 2) h.add(new THREE.ConeGeometry(.04 * R, .22 * R, 4), 0x0c0a0e, mat4((-.66 + k * .56) * R, cy + .58 * R, .88 * R, .3, 0, rr(-.4, .4)));
    }
    for (const sg of [1, -1]) {                                                                                        // waxed moustache, curling up at the tips
      h.add(new THREE.SphereGeometry(.16 * R, 10, 8), 0x0c0a0e, mat4(sg * .3 * R, cy - .47 * R, .9 * R, 0, sg * .35, sg * -.22, 1.9, .5, .6));
      h.add(new THREE.ConeGeometry(.07 * R, .42 * R, 6), 0x0c0a0e, mat4(sg * .66 * R, cy - .33 * R, .74 * R, 0, 0, sg * -.55));
    }
    h.add(new THREE.SphereGeometry(1.1 * R, 18, 10, 0, PI * 2, 0, 1.32), 0x0c0a0e, mat4(0, cy, 0, -.3, 0, 0, .94, 1.22, .98), { kind: 'gloss', jitter: .1 });   // slick hair
    h.add(new THREE.ConeGeometry(.2 * R, .4 * R, 5), 0x0c0a0e, mat4(0, cy + .74 * R, .78 * R, PI - .45), { kind: 'gloss' });
    // crow-feather coat
    const t = P.torso;
    t.lathe([[.31, -.8], [.275, -.6], [.2, -.2], [.172, .1], [.19, .45], [.2, .58], [.12, .68], [.075, .72]], BLACK, 0, 0, 0, .7, { bottom: PURPLE });
    ring(t, -.76, .29, 22, PI - .35, 1.1);                                                                             // the hem (pokes out under any disguise)
    for (const s of ['L', 'R']) {
      P['arm' + s].cap(.05, c.upper, BLACK); P['fore' + s].cap(.045, c.fore - .05, BLACK, 0, 0, 0, 0, 0, { bottom: PURPLE });
      P['fore' + s].sph(.05, SKIN, 0, -.37, 0, .9, 1.4, .7, sk);
      for (let i = 0; i < 4; i++) P['fore' + s].cap(.011, .09, SKIN, (i - 1.5) * .022, -.41, .01, -.2, 0, sk);
      P['leg' + s].cap(.06, c.thigh, 0x121016); P['shin' + s].cap(.05, c.shin - .1, 0x121016);
      P['shin' + s].cap(.045, .2, 0x0a0a0c, 0, -.5, -.04, -H, 0); P['shin' + s].add(new THREE.ConeGeometry(.045, .16, 8), 0x0a0a0c, mat4(0, -.5, .28, H));   // pointy shoes
    }
  });
  // --- the disguise: separate meshes so each piece can come off ---
  const J = v.J, R = c.R, cy = c.headY;
  const piece = (bone, fn, list = dis) => { const p = new Part(); fn(p); const out = p.build(J[bone]); list.push(...out); return out; };
  piece('torso', t => {                                                    // the crow-feather coat proper: layered, glossy, moulting
    ring(t, .6, .2, 18, PI - 1.05, 1.1); ring(t, .55, .215, 18, PI - .65, 1.05); ring(t, .44, .2, 16, PI - .38, 1);
    ring(t, .72, .11, 9, .4, 1.7, PI * .55, PI * 1.45);                    // tall collar behind the head
    ring(t, .26, .19, 14, PI - .3, .9); ring(t, .05, .19, 14, PI - .3, .9); ring(t, -.16, .21, 15, PI - .3, .95); ring(t, -.37, .24, 16, PI - .3, 1); ring(t, -.57, .27, 18, PI - .32, 1.05);
  }, feathers);
  for (const s of ['L', 'R']) piece('fore' + s, p => { for (let i = 0; i < 7; i++) p.add(fg, FCOL[i % 2], mat4(Math.sin(i) * .05, -.25, Math.cos(i) * .05, PI - .3, i, 0, .75, .6, .35)); }, feathers);
  v.labCoat = piece('torso', p => {
    p.lathe([[.335, -.72], [.3, -.5], [.235, -.2], [.205, .1], [.22, .45], [.228, .6], [.135, .69], [.095, .715]], WHITE, 0, 0, 0, .72, { bottom: GREY });
    for (const sg of [1, -1]) p.box(.07, .22, .012, 0xd0cdc0, sg * .055, .5, .158, -.1, 0, sg * .35);
    for (const y of [.3, .12, -.06]) p.sph(.016, 0x8a887a, .02, y, .16, 1, 1, .5);
    p.box(.1, .09, .012, 0xd0cdc0, -.1, .34, .158); p.cyl(.007, .007, .07, 0xb02222, -.12, .4, .165); p.cyl(.007, .007, .07, 0x2244aa, -.095, .4, .165);
    p.tor(.115, .013, 0x1a1a1e, 0, .64, .02, H - .3, 0, 0); p.cyl(.012, .012, .26, 0x1a1a1e, .05, .47, .15, .1, .25);
    p.cyl(.035, .035, .015, 0xc8ccc8, .085, .34, .168, H, 0, { kind: 'shiny' });
  });
  for (const s of ['L', 'R']) {
    piece('arm' + s, p => p.cap(.062, c.upper, WHITE));
    piece('fore' + s, p => { p.cap(.058, c.fore - .07, WHITE, 0, 0, 0, 0, 0, { bottom: GREY }); p.sph(.06, 0xc8d8a0, 0, -.37, 0, .95, 1.45, .8); for (let i = 0; i < 4; i++) p.cap(.016, .09, 0xc8d8a0, (i - 1.5) * .026, -.41, .01, -.2); });
  }
  v.cap = piece('head', p => {
    p.add(new THREE.SphereGeometry(1.12 * R, 18, 12, 0, PI * 2, 0, 1.4), 0xa9bcac, mat4(0, cy + .05 * R, 0, -.38, 0, 0, .98, 1.25, 1.03), { bottom: 0x8aa090 });
    p.tor(.98 * R, .05 * R, 0x3a2a1a, 0, cy + .6 * R, 0, H - .25, 0, 0); p.cyl(.42 * R, .42 * R, .05 * R, 0xdfe6e2, 0, cy + .78 * R, .95 * R, H - .4, 0, { kind: 'shiny' }, 16);   // head mirror
  });
  v.mask = piece('head', p => {
    p.sph(.66 * R, 0xbcc8c0, 0, cy - .52 * R, .5 * R, 1.25, .9, 1.05, { bottom: 0x98a8a0 });
    p.add(new THREE.ConeGeometry(.3 * R, .75 * R, 8), 0xbcc8c0, mat4(0, cy - .24 * R, 1.1 * R, H + .25));               // the nose makes a tent of it
    for (const sg of [1, -1]) p.cyl(.006, .006, 1.1 * R, 0xdfe8e0, sg * .78 * R, cy - .3 * R, .1 * R, H - .2, 0);
  });
  // clipboard (right hand) and THE RING (left hand, worn over the rubber glove, which no doctor would do)
  v.clip = piece('foreR', p => { p.box(.2, .28, .012, 0x6b4a2a, 0, -.44, .06, -.5); p.box(.17, .23, .006, 0xe9e4d0, 0, -.44, .07, -.5); p.box(.08, .03, .02, 0xaab0ac, 0, -.33, .13, -.5, 0, 0, { kind: 'shiny' }); });
  const ringG = v.ring = new THREE.Group(); ringG.position.set(.04, -.43, .035); ringG.scale.setScalar(1.6); J.foreL.add(ringG);
  const rp = new Part(); rp.tor(.022, .007, 0xc8ccd0, 0, 0, 0, H, 0, 0, { kind: 'shiny' });
  rp.add(new THREE.ConeGeometry(.026, .13, 4), 0x08080c, mat4(.01, 0, .05, H, 0, .3, 1, 1, .3), { kind: 'shiny' });
  rp.add(new THREE.ConeGeometry(.02, .05, 4), 0x08080c, mat4(.01, 0, -.02, -H, 0, .3, 1, 1, .3), { kind: 'shiny' }); rp.build(ringG);
  v.ringGlow = new THREE.Mesh(new THREE.PlaneGeometry(.32, .32), additive({ map: TEX.glow, color: 0xb070ff, opacity: 0 })); ringG.add(v.ringGlow);
  // Chapter 2's disguise: Principal Roomxev. A gown, a mortarboard, spectacles, white gloves and a name badge.
  const dis2 = [], GOWN = 0x26352f, GOWN_D = 0x121a17, MAROON = 0x6a1f2a, GOLD = 0xc8a23c, GLOVE = 0xe8e4d6;
  piece('torso', p => {
    p.lathe([[.37, -.78], [.32, -.5], [.245, -.2], [.212, .1], [.226, .45], [.234, .6], [.14, .69], [.1, .715]], GOWN, 0, 0, 0, .72, { bottom: GOWN_D });
    for (const sg of [1, -1]) p.box(.07, .95, .014, MAROON, sg * .075, .12, .168, -.07, 0, sg * .04);
    p.tor(.105, .03, 0xe8e4d8, 0, .7, 0, H, 0, 0); p.box(.05, .09, .012, 0xe8e4d8, 0, .62, .15, -.2);
    p.box(.15, .06, .012, GOLD, -.125, .4, .168, -.08, 0, 0, { kind: 'shiny' });
  }, dis2);
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(.135, .045), new THREE.MeshBasicMaterial({ map: textTex('ROOMXEV', { w: 256, h: 86, font: 'bold 46px Georgia', grime: false }) }));
  badge.position.set(-.125, .4, .176); badge.rotation.x = -.08; J.torso.add(badge); dis2.push(badge);
  for (const s of ['L', 'R']) {
    piece('arm' + s, p => p.cap(.066, c.upper, GOWN), dis2);
    piece('fore' + s, p => { p.lathe([[.06, 0], [.075, -.12], [.11, -.27], [.1, -.275]], GOWN, 0, 0, 0, 1, { bottom: MAROON }); }, dis2);
  }
  const glove = p => { p.sph(.06, GLOVE, 0, -.37, 0, .95, 1.45, .8); for (let i = 0; i < 4; i++) p.cap(.016, .09, GLOVE, (i - 1.5) * .026, -.41, .01, -.2); p.cyl(.058, .052, .05, GLOVE, 0, -.3, 0); };
  v.gloveL = piece('foreL', glove, dis2); piece('foreR', glove, dis2);
  piece('head', p => {
    p.cyl(.72 * R, .8 * R, .42 * R, 0x101014, 0, cy + 1.0 * R, -.05 * R); p.box(2.1 * R, .06 * R, 2.1 * R, 0x101014, 0, cy + 1.24 * R, -.05 * R, -.08, .5);
    p.cyl(.008, .008, .6 * R, GOLD, .8 * R, cy + .95 * R, .5 * R, 0, 0, { kind: 'shiny' }); p.sph(.1 * R, GOLD, .8 * R, cy + .62 * R, .5 * R, 1, 1.6, 1, { kind: 'shiny' });
    for (const sg of [1, -1]) p.tor(.25 * R, .028 * R, GOLD, sg * .36 * R, cy + .16 * R, .9 * R, 0, sg * .2, 0, { kind: 'shiny' });
    p.box(.2 * R, .03 * R, .03 * R, GOLD, 0, cy + .2 * R, .95 * R, 0, 0, 0, { kind: 'shiny' });
  }, dis2);
  for (const m of dis2) m.visible = false;
  v.disguised = true;
  // kind: 'doctor' (Chapter 1) or 'principal' (Chapter 2). gloveOff: his left glove has been torn, and the ring shows.
  v.setDisguise = (on, kind = 'doctor', gloveOff = false) => {
    v.disguised = on; for (const m of dis) m.visible = on && kind === 'doctor'; for (const m of dis2) m.visible = on && kind === 'principal'; for (const m of feathers) m.visible = !on;
    if (gloveOff) for (const m of v.gloveL) m.visible = false;
    ringG.visible = !(on && kind === 'principal' && !gloveOff);
  };
  v.disguiseMeshes = dis;
  return v;
}

// ---------- the Mothball Troupe ----------
// Headmistress Vane: counts everything, never blinks.
export function makeVane() {
  const c = { hipY: .98, thigh: .5, shin: .46, hipW: .07, shW: .175, shY: .52, neckY: .62, upper: .31, fore: .29, R: .15, headY: .2, eyeH: 1.78, s: 1, stride: 1.1, walk: 2.2, swing: .12, lid: -1.15, blob: 1.2 };
  const SKIN = 0xe4d2c2, PLUM = 0x4a2a44, PLUM_D = 0x2a1626, GREY = 0x8a8c92, LACE = 0xe8e2d2;
  const p = new Puppet(c, (P, c, pup) => {
    const R = c.R, cy = c.headY, h = P.head, sk = { kind: 'skin', jitter: .03 }, sh = { kind: 'shiny', jitter: .05 };
    h.cyl(.2 * R, .24 * R, .7 * R, SKIN, 0, -.02, 0, 0, 0, sk);
    h.sph(R, SKIN, 0, cy, 0, .86, 1.18, .92, sk); h.sph(.5 * R, SKIN, 0, cy - .9 * R, .2 * R, .8, .9, .8, sk);
    h.add(new THREE.ConeGeometry(.12 * R, .5 * R, 6), SKIN, mat4(0, cy - .12 * R, 1.0 * R, H + .5), sk);
    for (const sg of [1, -1]) h.sph(.2 * R, SKIN, sg * .84 * R, cy, -.05 * R, .4, 1.1, .8, sk);
    pup.addEyes(P, c, { iris: 0x7f96a8, r: .24, x: .36, y: .14, z: .68, lidColor: SKIN, liner: 0x2a2228, brow: GREY, browY: .42, browLen: .26 });
    pup.addMouth(c, { y: -.56, z: .8, w: .12, color: 0x7a3a3a });
    h.add(new THREE.SphereGeometry(1.06 * R, 18, 10, 0, PI * 2, 0, 1.45), GREY, mat4(0, cy + .04 * R, -.02 * R, -.35, 0, 0, .9, 1.2, .96), { bottom: 0x5a5c62, jitter: .12 });
    h.sph(.42 * R, GREY, 0, cy + 1.32 * R, -.35 * R, 1, 1, 1, { jitter: .12 }); h.cyl(.01, .01, .6 * R, 0x2a1626, 0, cy + 1.35 * R, -.35 * R, 0, 1.2);   // a bun, skewered
    for (const sg of [1, -1]) h.tor(.26 * R, .022 * R, 0xb8bcc0, sg * .36 * R, cy + .13 * R, .88 * R, 0, sg * .2, PI, sh, PI);                  // half-moon spectacles
    const t = P.torso;
    t.lathe([[.3, -.97], [.27, -.9], [.2, -.5], [.13, -.05], [.12, .1], [.165, .4], [.17, .5], [.1, .58], [.062, .64]], PLUM, 0, 0, 0, .75, { bottom: PLUM_D });
    t.tor(.068, .028, LACE, 0, .62, 0, H, 0, 0); t.tor(.066, .02, LACE, 0, .66, 0, H, 0, 0);
    for (let i = 0; i < 6; i++) t.sph(.012, 0x1a0e18, 0, .5 - i * .07, .13 - i * .007, 1, 1, .6);
    t.tor(.15, .012, 0x1a0e18, 0, .0, 0, H, 0, 0, undefined, PI * 2, 1, .78, 1);
    for (let i = 0; i < 5; i++) t.sph(.018, [0xb02222, 0xd8a020, 0x2f6a4a, 0x2244aa, 0xe8e2d2][i], .09 + i * .008, -.04 - i * .034, .1, 1, 1, 1, sh);   // counting beads on her belt
    for (const s of ['L', 'R']) {
      P['arm' + s].cap(.045, c.upper, PLUM); P['arm' + s].sph(.062, PLUM, 0, -.02, 0, 1, .9, 1); P['fore' + s].cap(.038, c.fore - .05, PLUM, 0, 0, 0, 0, 0, { bottom: PLUM_D });
      P['fore' + s].cyl(.045, .042, .03, LACE, 0, -.25, 0); hand(P['fore' + s], SKIN, -.3, 1.15);
      P['leg' + s].cap(.05, c.thigh, PLUM_D); P['shin' + s].cap(.04, c.shin - .1, 0x1a1016); P['shin' + s].cap(.04, .16, 0x0e0a0e, 0, -.44, -.03, -H, 0);
    }
  });
  p.blinkT = 1e9;                                                         // never. Not once.
  return p;
}

// A crow. They turn up wherever the Baron does.
export function makeCrow() {
  const g = new THREE.Group(), p = new Part(), B = 0x0c0c12, o = { kind: 'gloss', jitter: .2 };
  p.sph(.1, B, 0, .13, 0, .8, .85, 1.5, o); p.sph(.065, B, 0, .24, .1, 1, 1, 1.1, o);
  p.add(new THREE.ConeGeometry(.025, .1, 5), 0x2a2a30, mat4(0, .235, .2, H), o); p.add(new THREE.ConeGeometry(.06, .22, 4), B, mat4(0, .1, -.2, -H - .3, 0, 0, 1, 1, .3), o);
  for (const sg of [1, -1]) { p.sph(.012, 0xe8c840, sg * .04, .26, .14, 1, 1, 1, { kind: 'shiny' }); p.cyl(.006, .006, .08, 0x2a2a30, sg * .03, .03, 0); }
  p.build(g, false);
  g.userData.wings = [1, -1].map(sg => { const w = new THREE.Group(), wp = new Part(); wp.sph(.11, B, sg * .09, 0, -.02, 1, .12, .7, o); wp.build(w, false); w.position.set(sg * .05, .16, 0); g.add(w); w.userData.sg = sg; return w; });
  return g;
}

export function makeMarionette(jacket = 0xa02a26) {
  const c = { hipY: .5, thigh: .24, shin: .22, hipW: .07, shW: .15, shY: .3, neckY: .37, upper: .17, fore: .16, R: .13, headY: .14, eyeH: 1.0, s: 1,
    stride: .7, walk: 2, swing: .9, waddle: .2, armOut: .3, lid: -.9, stepped: 1 / 9, blob: .8 };
  const WOOD = 0xc09058, WOOD_D = 0x8a5e34;
  const m = new Puppet(c, (P, c, pup) => {
    const R = c.R, cy = c.headY, h = P.head, w = { jitter: .12 };
    h.cyl(.03, .03, .08, WOOD_D, 0, .0, 0); h.sph(R, WOOD, 0, cy, 0, 1, 1.05, 1, w);
    for (const sg of [1, -1]) h.sph(.24 * R, 0xc8403a, sg * .55 * R, cy - .28 * R, .68 * R, 1, .9, .5);                 // painted cheeks
    h.add(new THREE.ConeGeometry(.09 * R, .5 * R, 6), WOOD, mat4(0, cy - .1 * R, 1.1 * R, H), w);
    pup.addEyes(P, c, { iris: 0xffb030, r: .27, x: .4, y: .08, z: .7, lidColor: WOOD, liner: 0x1a1008, glowIris: false });
    pup.face.eyeMat.emissiveIntensity = .9;
    h.cyl(.55 * R, .7 * R, .12 * R, 0x1a1a22, 0, cy + 1.0 * R, 0); h.cyl(.4 * R, .46 * R, .7 * R, 0x1a1a22, 0, cy + 1.36 * R, 0, 0, .12); h.cyl(.47 * R, .47 * R, .1 * R, jacket, 0, cy + 1.1 * R, 0);   // moth-eaten top hat
    const jaw = new THREE.Group(); jaw.position.set(0, cy - .45 * R, .3 * R); pup.J.head.add(jaw);
    const jp = new Part(); jp.box(.5 * R, .3 * R, .5 * R, WOOD_D, 0, -.12 * R, .3 * R); jp.box(.4 * R, .04 * R, .1 * R, 0xf0e8d0, 0, .02 * R, .5 * R); jp.build(jaw);
    pup.jaw = jaw;
    const t = P.torso;
    t.cyl(.13, .15, .36, jacket, 0, .17, 0, 0, 0, { bottom: 0x601818 }); t.sph(.13, jacket, 0, .34, 0, 1, .5, 1);
    for (const y of [.28, .18, .08]) t.sph(.018, 0xd9b25f, 0, y, .14, 1, 1, .6, { kind: 'shiny' });
    for (const s of ['L', 'R']) {
      P['arm' + s].sph(.05, WOOD_D, 0, 0, 0); P['arm' + s].cyl(.03, .026, c.upper, jacket, 0, -c.upper / 2, 0);
      P['fore' + s].sph(.036, WOOD_D, 0, 0, 0); P['fore' + s].cyl(.026, .022, c.fore, WOOD, 0, -c.fore / 2, 0, 0, 0, w); P['fore' + s].box(.05, .07, .03, WOOD, 0, -c.fore - .03, 0, 0, 0, 0, w);
      P['leg' + s].sph(.05, WOOD_D, 0, 0, 0); P['leg' + s].cyl(.036, .03, c.thigh, 0x2f4a3a, 0, -c.thigh / 2, 0);
      P['shin' + s].sph(.04, WOOD_D, 0, 0, 0); P['shin' + s].cyl(.03, .026, c.shin - .03, WOOD, 0, -c.shin / 2, 0, 0, 0, w); P['shin' + s].box(.07, .05, .14, 0x1a1a22, 0, -c.shin, .03);
    }
  });
  // wind-up key and strings
  const key = new THREE.Group(); key.position.set(0, .2, -.16); m.J.torso.add(key);
  const kp = new Part(); kp.cyl(.012, .012, .1, 0xc09a45, 0, 0, 0, H, 0, { kind: 'shiny' });
  for (const sg of [1, -1]) kp.tor(.045, .012, 0xc09a45, sg * .05, 0, -.06, 0, 0, 0, { kind: 'shiny' }); kp.build(key);
  m.key = key;
  const sg = new THREE.CylinderGeometry(.004, .004, 5, 4); sg.translate(0, 2.5, 0);
  const strings = new THREE.Group(), smat = additive({ color: 0xcfd8d0, opacity: .35 });
  for (const [x, y, z] of [[0, 1.2, 0], [.25, .7, .1], [-.25, .7, .1], [.1, .3, .15], [-.1, .3, .15]]) { const s = new THREE.Mesh(sg, smat); s.position.set(x, y, z); strings.add(s); }
  m.root.add(strings); m.strings = strings;
  m.extras.push((dt, t, w) => { key.rotation.z += dt * (1 + w * 9); m.jaw.rotation.x = w > .2 ? Math.abs(Math.sin(t * 9)) * .35 : 0; });
  m.setFace = () => {};
  return m;
}

// Small glowing thing that floats and spins: junk waiting to be picked up.
export function junkMesh(kind) {
  const g = new THREE.Group(), p = new Part(), sh = { kind: 'shiny', jitter: .05 };
  const make = {
    spring: () => p.add(new THREE.TorusKnotGeometry(.1, .018, 80, 6, 1, 9), 0xc8ccc0, mat4(0, 0, 0, H), sh),
    glove: () => { p.sph(.09, 0xe8d060, 0, 0, 0, 1, 1.2, .5); p.cyl(.07, .08, .1, 0xe8d060, 0, -.12, 0, 0, 0, undefined); for (let i = 0; i < 4; i++) p.cap(.022, .09, 0xe8d060, (i - 1.5) * .045, .17, 0, 0, 0); p.cap(.022, .07, 0xe8d060, -.1, .05, 0, 0, .9); },
    tape: () => { p.add(new THREE.TorusGeometry(.085, .04, 8, 20), 0xe8e2d0, mat4(0, 0, 0, H)); },
    bulb: () => { p.sph(.085, 0xfff0b0, 0, .03, 0, 1, 1.1, 1, sh); p.cyl(.04, .035, .07, 0xa0a4a0, 0, -.08, 0, 0, 0, sh); },
    battery: () => { p.cyl(.05, .05, .2, 0x2a6a4a, 0, 0, 0, 0, 0, sh); p.cyl(.05, .05, .05, 0xc09a45, 0, .1, 0, 0, 0, sh); p.cyl(.018, .018, .03, 0xc8ccc8, 0, .14, 0, 0, 0, sh); },
    broom: () => { p.cyl(.02, .02, .9, 0xb88a50, 0, 0, 0, 0, .5); },
    bedpan: () => { p.sph(.14, 0xe8e8e0, 0, 0, 0, 1, .4, 1.25, sh); p.cyl(.03, .04, .14, 0xe8e8e0, 0, 0, .2, H, 0, sh); },
    mouse: () => { p.sph(.07, 0x8a8a92, 0, 0, 0, .8, .75, 1.3); p.sph(.03, 0xe8a0a8, .04, .05, .05, 1, 1, .3); p.sph(.03, 0xe8a0a8, -.04, .05, .05, 1, 1, .3); p.cyl(.006, .006, .12, 0xe8a0a8, 0, 0, -.14, H); p.tor(.03, .008, 0xc09a45, 0, .07, -.02, 0, H, 0, sh); },
    rope: () => { p.tor(.11, .03, 0xc8b078, 0, 0, 0, H, 0, 0); p.tor(.085, .03, 0xb89a60, 0, .05, 0, H, 0, 0); p.tor(.06, .03, 0xc8b078, 0, .1, 0, H, 0, 0); },
    fork: () => { p.cyl(.012, .016, .2, 0xc8ccd0, 0, -.06, 0, 0, 0, sh); for (let i = 0; i < 3; i++) p.cyl(.006, .006, .12, 0xc8ccd0, (i - 1) * .022, .1, .03, .7, 0, sh); p.box(.07, .02, .01, 0xc8ccd0, 0, .04, 0, 0, 0, 0, sh); },
    ruler: () => { p.box(.05, .5, .008, 0xd8b060, 0, 0, 0, 0, 0, .4); for (let i = 0; i < 9; i++) p.box(.02, .004, .01, 0x2a1a10, .05 - i * .021, .19 - i * .048, 0, 0, 0, .4); },
    bands: () => { for (const [x, y, c] of [[0, 0, 0xb02222], [.05, .04, 0x2f6a4a], [-.04, .06, 0xd8a020]]) p.tor(.07, .008, c, x, y, 0, .3, x * 5, 0); },
    curtain: () => { p.box(.3, .22, .12, 0x7a1f2a, 0, 0, 0); p.box(.31, .03, .13, 0xc8a23c, 0, -.08, 0); p.sph(.07, 0x8a2530, .1, .1, 0, 1.6, .5, .8); },
    mirror: () => { for (const [x, y, r] of [[0, 0, .5], [.09, .05, -.4], [-.07, .08, 1.2]]) p.add(new THREE.ConeGeometry(.07, .16, 3), 0xdfe8f0, mat4(x, y, 0, 0, 0, r, 1, 1, .08), sh); },
    feather: () => { p.cyl(.004, .004, .3, 0x3a3a44, 0, 0, 0, 0, .3); p.sph(.05, 0x0c0c14, .02, .05, 0, .8, 2.2, .1, { kind: 'gloss' }); },
    key: () => { p.tor(.05, .014, 0xc09a45, 0, .08, 0, 0, 0, 0, sh); p.cyl(.012, .012, .2, 0xc09a45, 0, -.04, 0, 0, 0, sh); p.box(.05, .02, .012, 0xc09a45, .03, -.12, 0, 0, 0, 0, sh); p.box(.04, .02, .012, 0xc09a45, .025, -.08, 0, 0, 0, 0, sh); },
  };
  make[kind]?.(); p.build(g, false);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), additive({ map: TEX.glow, color: 0xffd080, opacity: .55 })); halo.userData.billboard = true; g.add(halo);
  g.userData.halo = halo; return g;
}

// A rat, because every hospital should have one thing that is doing well.
export function makeRat() {
  const g = new THREE.Group(), p = new Part();
  p.sph(.07, 0x5a5048, 0, .06, 0, .8, .8, 1.5); p.sph(.04, 0x5a5048, 0, .07, .1, 1, 1, 1.2); p.sph(.012, 0xe8a0a8, 0, .065, .15);
  for (const s of [1, -1]) { p.sph(.022, 0xd8a0a0, s * .03, .11, .08, 1, 1, .3); p.sph(.008, 0x000000, s * .02, .085, .13); }
  p.cyl(.006, .002, .18, 0xd8a0a0, 0, .04, -.18, H); p.build(g, false);
  return g;
}
