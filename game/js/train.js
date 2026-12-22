// train.js — the Moonlight Rattler's motion, and the world rushing past it (Chapter Six).
//
// ONE clock (`train`) drives everything: the carriage's rocking, the swinging lamps, sliding plates, the clatter you hear,
// the tunnels and stations outside, and the loud and quiet spells the night sneaking depends on. Nothing keeps its own time,
// so what you see, what you hear and what the Sleepwalker hears always agree.
//
// The carriage itself never moves (feet and walls stay where they are): the camera and the outside world lean instead.
import * as THREE from 'three';
import { Batch, canvasTex, rr, reseed, clamp, damp, smooth, glowMat, textTex, TEX } from './gfx.js';

const PI = Math.PI, H = PI / 2;
// what the line does next, for how many seconds. `loud` = how well the rattling covers footsteps (0 silent .. 1 deafening)
const KINDS = { quiet: { loud: .08 }, points: { loud: 1 }, bend: { loud: .95 }, tunnel: { loud: 1 }, station: { loud: .75 }, stopped: { loud: 0 } };
const LINE = [['quiet', 7], ['points', 8], ['quiet', 8], ['bend', 8], ['quiet', 7], ['tunnel', 10], ['quiet', 8], ['points', 8], ['quiet', 7], ['bend', 8], ['quiet', 8], ['station', 9]];
export const NAMES6 = ['LITTLE DREAD', 'UPPER SNEEZE', 'MUCH WHINGING', 'DAMP HOLLOW', 'NETHER GLOOM'];

export const train = {
  t: 0, dist: 0, speed: 15, cruise: 15, kind: 'quiet', e: 0, dur: 7, i: 0, loud: .08, lean: 0, leanTo: 0, side: 1, roll: 0, bob: 0, bobV: 0, swing: 0, swingV: 0, slide: 0, dark: 0, lit: 0,
  joint: 0, hold: null, stations: 0, still: false,
  // jump straight to a kind of track (cut-scenes and the roof ask for tunnels and stations when they need them)
  force(kind, dur) { this.kind = kind; this.e = 0; this.dur = dur || LINE.find(l => l[0] === kind)?.[1] || 8; this.enter(); },
  enter() { if (this.kind === 'bend') { this.side = -this.side; } if (this.kind === 'station') this.stations++; this.ev = this.kind; this.whistled = false; },
  reset() { Object.assign(this, { kind: 'quiet', e: 0, dur: 7, i: 0, loud: .08, lean: 0, dark: 0, lit: 0, hold: null, cruise: 15, speed: 15, swing: 0, swingV: 0, slide: 0 }); },
};
// comfort: how much of the rocking reaches the camera. Small on purpose, and none at all if the iPad asks for reduced motion.
const calmEyes = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const COMFORT = calmEyes ? 0 : .5;

export function stepTrain(dt, audio) {
  const T = train; T.t += dt; T.e += dt;
  if (T.e > T.dur && !T.hold) { T.i = (T.i + 1) % LINE.length; [T.kind, T.dur] = LINE[T.i]; T.e = 0; T.enter(); }
  const K = KINDS[T.kind];
  T.speed = damp(T.speed, T.kind === 'station' && !T.still ? Math.min(T.cruise, 11) : T.cruise, 1.2, dt); T.dist += T.speed * dt;
  T.loud = damp(T.loud, T.still ? 0 : K.loud * (T.cruise < 6 ? .3 : 1), 2.6, dt);
  T.lean = damp(T.lean, T.kind === 'bend' && T.e < T.dur - 1.5 && !T.still ? T.side * .055 : 0, 1.1, dt);
  // the wheels cross a rail joint: a double thump you hear and a bump you see, at the same moment
  T.joint -= T.speed * dt;
  if (T.joint < 0 && T.speed > .5) { T.joint += T.loud > .6 ? 9 : 14; T.bobV -= .05 + .13 * T.loud; T.swingV += (T.i % 2 ? 1 : -1) * (.1 + .75 * T.loud) * (rr(.6, 1.2)); audio?.rail(.25 + .75 * T.loud, T.dark); }
  T.bobV += (-T.bob * 260 - T.bobV * 14) * dt; T.bob = clamp(T.bob + T.bobV * dt, -.04, .04);
  T.roll = T.lean + (Math.sin(T.t * 2.3) * .5 + Math.sin(T.t * 3.7 + 1) * .5) * (.0035 + .011 * T.loud) * Math.min(1, T.speed / 10);
  // everything that hangs is one pendulum: it leans with the bend, and the joints keep it going
  T.swingV += (-(T.swing - T.lean * 3.2) * 16 - T.swingV * .9) * dt; T.swing = clamp(T.swing + T.swingV * dt, -.5, .5);
  // everything loose on a table slides downhill once the lean beats the friction
  const push = T.lean + T.swing * .12; if (Math.abs(push) > .02) T.slide = clamp(T.slide + push * 22 * dt, -1, 1);
  if (audio && T.kind === 'tunnel' && !T.whistled && T.e > .15) { T.whistled = true; audio.whistle(.5); }
  audio?.railBed(T.still ? 0 : Math.min(1, T.speed / 12) * (.35 + .65 * T.loud), T.dark, T.outside);
}
export const railCover = () => smooth(.35, .7, train.loud);           // 0: every footstep can be heard .. 1: none can

// ---------- the world outside ----------
// colours are plain (unlit) and tinted by the time of day, so they cost nothing and never catch the carriage's lamps
const PAL = {
  dusk:  { top: 0x141c3c, bot: 0x8a5a6a, fog: 0x43405e, ground: 0x7c82a6, pine: 0x6a7698, hill: 0x3a3e62, hill2: 0x2a2f4e, built: 0x8a86a0, moon: .35, stars: .3 },
  night: { top: 0x050914, bot: 0x223458, fog: 0x142040, ground: 0x46598a, pine: 0x34466e, hill: 0x16213f, hill2: 0x0f1830, built: 0x4a5880, moon: 1, stars: 1 },
  day:   { top: 0x6f86a6, bot: 0xb8c0c8, fog: 0x98a4b4, ground: 0xc2c8d0, pine: 0xb4bcc4, hill: 0x8492a6, hill2: 0x6c7a90, built: 0xb8b4b0, moon: 0, stars: 0 },
  dawn:  { top: 0x3c4c80, bot: 0xf0a070, fog: 0xa88088, ground: 0xc8a8b0, pine: 0xa08a98, hill: 0x74608a, hill2: 0x54486e, built: 0xc0a0a0, moon: .15, stars: .1 },
};
const basic = o => new THREE.MeshBasicMaterial(o);
export const W = { mouth: null, stz: null };

const railTexture = () => canvasTex([128, 64], (c, w, h) => { c.fillStyle = '#6a7084'; c.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { c.fillStyle = `rgba(${rr(150, 235) | 0},${rr(155, 240) | 0},${rr(170, 255) | 0},.5)`; c.fillRect(rr(0, w), rr(0, h), rr(1, 5), rr(1, 3)); } c.fillStyle = '#2a211c'; c.fillRect(14, 20, w - 28, 22); c.fillStyle = '#cfd6ea'; c.fillRect(14, 20, w - 28, 4); c.fillStyle = '#a8b0c4'; c.fillRect(33, 0, 5, h); c.fillRect(w - 38, 0, 5, h); });
export function buildWorld(scene) {
  if (W.group) return W;
  reseed(606);
  const g = W.group = new THREE.Group(); scene.add(g); g.visible = false;
  // sky: gradient, stars and moon in one draw call, always centred on the camera
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(76, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, moon: { value: 1 }, stars: { value: 1 }, md: { value: new THREE.Vector3(.86, .3, -.42).normalize() } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, bot, md; uniform float moon, stars;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.71))) * 43758.55); }
      void main(){ vec3 n = normalize(d); float y = clamp(n.y * 1.6 + .06, 0., 1.);
        vec3 c = mix(bot, top, pow(y, .55));
        vec3 q = floor(n * 95.); float s = h(q); vec3 f = fract(n * 95.) - .5; c += stars * step(.986, s) * smoothstep(.42, .05, length(f)) * vec3(.75, .85, 1.) * smoothstep(.05, .4, n.y);
        float m = dot(n, md); vec2 cr = vec2(dot(n, normalize(cross(md, vec3(0., 1., 0.)))), n.y - md.y);
        float disc = smoothstep(.9972, .9977, m), crater = .16 * smoothstep(.022, .0, length(cr - vec2(.018, .012))) + .12 * smoothstep(.016, .0, length(cr + vec2(.02, .008)));
        c = mix(c, vec3(.92, .93, .84) * (1. - crater), disc * moon); c += moon * vec3(.34, .42, .62) * (pow(max(m, 0.), 90.) * .55 + pow(max(m, 0.), 9.) * .16);
        gl_FragColor = vec4(c, 1.); }` }));
  W.sky.renderOrder = -10; W.sky.frustumCulled = false; g.add(W.sky);
  // two ranges of hills on a half-cylinder each side, sliding past slowly (far away, so they follow the camera)
  const ridge = (hue, trees) => canvasTex([1024, 128], (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, h);
    const y = x => { const u = x / w * PI * 2; return h * (.46 - .17 * Math.sin(u * 2 + hue) - .1 * Math.sin(u * 5 + hue * 2) - .05 * Math.sin(u * 11)); };
    for (let x = 0; x <= w; x += 4) c.lineTo(x, y(x)); c.lineTo(w, h); c.fill();
    if (trees) for (let x = 0; x < w; x += rr(5, 13)) { const t = rr(9, 22), yy = y(x) + 4; c.beginPath(); c.moveTo(x - t * .3, yy); c.lineTo(x, yy - t); c.lineTo(x + t * .3, yy); c.fill(); }
  });
  W.hills = [];
  for (const [r, ht, hue, trees, sp] of [[70, 17, 1.3, false, .00045], [62, 11, 4.1, true, .0011]]) { const img = ridge(hue, trees); for (const side of [1, -1]) {
    const tex = side > 0 ? img : img.clone(); tex.repeat.set(side * 1.5, 1);        // the west side mirrors the east, so the two meet without a step ahead and behind
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, ht, 24, 1, true, side > 0 ? 0 : PI, PI), basic({ map: tex, alphaTest: .5, side: THREE.BackSide, fog: false })); m.position.y = ht / 2 - 4.5; m.renderOrder = -9 + (trees ? 1 : 0); m.frustumCulled = false; g.add(m); W.hills.push({ m, tex, sp, side, trees });
  } }
  // snowy ground, and the railway line down the middle of it
  W.groundTex = canvasTex(256, (c, s) => { c.fillStyle = '#fff'; c.fillRect(0, 0, s, s); for (let i = 0; i < 90; i++) { const x = rr(0, s), y = rr(0, s), r = rr(8, 34); const k = c.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(${rr(0, 1) < .5 ? '150,165,200' : '255,255,255'},.22)`); k.addColorStop(1, 'rgba(150,165,200,0)'); c.fillStyle = k; c.fillRect(0, 0, s, s); } });
  W.groundTex.repeat.set(10, 10);
  W.ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), basic({ map: W.groundTex })); W.ground.rotation.x = -H; W.ground.position.y = -1.34; g.add(W.ground);
  const railTex = railTexture(); railTex.repeat.set(1, 200); W.railTex = railTex; W.rails = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 160), basic({ map: railTex })); W.rails.rotation.x = -H; W.rails.position.y = -1.32; g.add(W.rails);
  // pines: one shape, three repeats of the same 90 m of forest, so moving the group is all it takes
  const tree = pineGeo(), P = 90, N = 170, im = new THREE.InstancedMesh(tree, basic({ vertexColors: true }), N * 3), d = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const sd = i % 2 ? 1 : -1, far = Math.pow(rr(0, 1), 1.25), x = sd * (9 + far * 44), z = rr(0, P), s = rr(.75, 1.5) * (1 + far * .35), ry = rr(0, 6), k = rr(.75, 1.1);
    for (let c = 0; c < 3; c++) { d.position.set(x, -1.4, z - c * P); d.rotation.set(0, ry, 0); d.scale.set(s, s * rr(.95, 1.02), s); d.updateMatrix(); im.setMatrixAt(i * 3 + c, d.matrix); im.setColorAt(i * 3 + c, col.setRGB(k, k, k)); }
  }
  im.frustumCulled = false; W.pines = im; g.add(im);
  // telegraph poles with sagging wires on the east side, and a low snow-bank either side of the line
  const near = W.near = new THREE.Group(), nb = new Batch(), wood = W.built = basic({ color: 0xffffff, vertexColors: false }), bank = W.bank = basic({ color: 0xffffff });
  for (let i = -3; i <= 3; i++) { const z = i * 30; nb.cyl(.09, .12, 6.4, wood, 7.4, 1.8, z, 0, 0, 6); nb.box(1.7, .12, .12, wood, 7.4, 4.5, z); nb.box(1.3, .1, .1, wood, 7.4, 4.0, z);
    for (const wx of [-.75, .75]) for (let k = 0; k < 10; k++) { const a = k / 10, b = (k + 1) / 10, sag = u => 4.62 - 4 * .75 * u * (1 - u), y0 = sag(a), y1 = sag(b), len = Math.hypot(3, y1 - y0); nb.box(.025, .025, len, wood, 7.4 + wx, (y0 + y1) / 2, z + (a + b) / 2 * 30, 0, -Math.atan2(y1 - y0, 3)); } }
  for (let i = -18; i < 18; i++) for (const sd of [-1, 1]) { const s = 1 + .5 * Math.sin((i % 6) * 2.4 + sd); nb.sph(1, bank, sd * (4.6 + .3 * Math.sin(i % 6)), -1.5, i * 5, 1.1 * s, .55 * s, 3.2, 8); }
  nb.build(near, { cast: false, receive: false }); for (const m of near.children) m.frustumCulled = false; g.add(near);
  buildTunnel(g); buildStation(g); buildSnow(g);
  return W;
}
function pineGeo() {                                                        // three snowy skirts and a trunk, shaded by hand (the light comes from the east)
  const pos = [], col = [], c = new THREE.Color();
  const cone = (y0, y1, r, n = 7) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, lit = .5 + .5 * Math.sin((a + b) / 2);
    pos.push(Math.sin(a) * r, y0, Math.cos(a) * r, Math.sin(b) * r, y0, Math.cos(b) * r, 0, y1, 0);
    const lo = .16 + .16 * lit, hi = .62 + .5 * lit; for (const k of [lo, lo, hi]) { c.setRGB(k * .9, k, k * 1.02); col.push(c.r, c.g, c.b); } } };
  cone(.5, 2.4, 1.25); cone(1.5, 3.4, .98); cone(2.5, 4.6, .68);
  for (let i = 0; i < 4; i++) { const a = i * H, b = a + H, r = .13; pos.push(Math.sin(a) * r, 0, Math.cos(a) * r, Math.sin(b) * r, 0, Math.cos(b) * r, 0, 1, 0); for (let k = 0; k < 3; k++) col.push(.12, .1, .1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
export const TUN = 104;                                                           // metres of tunnel (about 7 seconds at full speed)
function buildTunnel(g) {
  const t = W.tunnel = new THREE.Group(), b = new Batch(), brick = W.tunnelMat = basic({ side: THREE.DoubleSide, map: canvasTex(256, (c, s) => { c.fillStyle = '#0c0b0e'; c.fillRect(0, 0, s, s); for (let r = 0; r < 16; r++) for (let k = -1; k < 8; k++) { const v = rr(20, 38) | 0; c.fillStyle = `rgb(${v + 4},${v},${v + 2})`; c.fillRect(k * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(rr(0, s), 0, rr(2, 9), s); } }) });
  const wall = (x, y, w, h, rx, ry, rz) => { const p = new THREE.PlaneGeometry(w, h), uv = p.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 4, uv.getY(i) * h / 4); b.add(p, brick, x, y, -TUN / 2, rx, ry, rz); };
  wall(3.7, 1.4, TUN, 6, 0, -H, 0); wall(-3.7, 1.4, TUN, 6, 0, H, 0);
  { const p = new THREE.PlaneGeometry(TUN, 7.6), uv = p.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * TUN / 4, uv.getY(i) * 1.9); p.rotateZ(H); p.rotateX(H); b.add(p, brick, 0, 4.4, -TUN / 2); }
  // the mouth: a stone arch in a snowy hillside
  const stone = W.stone = basic({ color: 0xffffff }), sh = new THREE.Shape(); sh.moveTo(-26, -2); sh.lineTo(26, -2); sh.lineTo(17, 9.5); sh.lineTo(-15, 11); sh.closePath();
  const hole = new THREE.Path(); hole.moveTo(-3.7, -2); hole.lineTo(-3.7, 2.4); hole.quadraticCurveTo(-3.4, 4.4, 0, 4.4); hole.quadraticCurveTo(3.4, 4.4, 3.7, 2.4); hole.lineTo(3.7, -2); hole.closePath(); sh.holes.push(hole);
  b.add(new THREE.ShapeGeometry(sh, 8), W.hillside = basic({ color: 0xffffff }), 0, 0, .05); for (const [x, y, s] of [[-13, 9, 1.4], [-8, 9.6, 1], [-3, 9.9, 1.2], [4, 9.8, .9], [9, 9.7, 1.5], [14, 9.2, 1.1], [-19, 5, 1.6], [20, 5, 1.7]]) for (let k = 0; k < 3; k++) b.add(new THREE.ConeGeometry((1.3 - k * .3) * s, 1.7 * s, 6), W.hillpine = W.hillpine || basic({ color: 0xffffff }), x, y + (.6 + k * .95) * s, -.6); for (let i = 0; i <= 12; i++) { const a = PI * i / 12; b.box(1.04, .95, .5, stone, Math.cos(a) * 4.2, 1.9 + Math.sin(a) * 3.0, .15, 0, 0, a - H); } for (const sx of [-4.2, 4.2]) for (let y = -1; y < 2; y += .8) b.box(1, .72, .5, stone, sx, y, .15);
  const lampM = glowMat(0xc87a30, 1.3); for (let z = -8; z > -TUN; z -= 16) for (const sx of [-3.6, 3.6]) b.box(.08, .3, .18, lampM, sx, 1.9, z);
  b.build(t, { cast: false, receive: false }); for (const m of t.children) m.frustumCulled = false; t.visible = false; g.add(t);
}
function buildStation(g) {
  const s = W.station = new THREE.Group(), b = new Batch(), st = W.stationMat = basic({ color: 0xffffff }), dark = basic({ color: 0x14141c }), warm = glowMat(0xd8903c, 1.15), bulb = glowMat(0xf0b060, 1.6);
  b.box(4.6, 1.1, 46, st, 5.6, -.72, 0); b.box(4.6, .12, 46, W.bank, 5.6, -.12, 0);
  b.box(2.4, 3.6, 20, st, 8.2, 1.6, 0); b.box(4.4, .16, 21, dark, 7.2, 3.5, 0, 0, 0, .12); for (let i = 0; i < 5; i++) b.box(.06, 1.5, 1.8, warm, 6.98, 1.4, -8 + i * 4);
  for (let i = -3; i <= 3; i++) { b.cyl(.05, .07, 3, dark, 4.1, 1.3, i * 7, 0, 0, 6); b.sph(.16, bulb, 4.1, 2.85, i * 7); }
  // the people who have been waiting: hats, umbrellas, and one fist
  for (let i = 0; i < 9; i++) { const z = -18 + i * 4.4, k = rr(.85, 1.12), x = rr(4.6, 6); b.cyl(.12, .3, 1.2 * k, dark, x, .55 * k, z, 0, 0, 7); b.sph(.15, dark, x, 1.3 * k, z); b.cyl(i % 2 ? .13 : .2, .14, i % 2 ? .28 : .1, dark, x, 1.48 * k, z); b.cyl(.2, .2, .02, dark, x, 1.38 * k, z);
    if (i % 3 === 0) { b.cyl(.012, .012, 1.0, dark, x - .25, 1.6, z, 0, .25, 4); b.cyl(.03, .52, .24, dark, x - .37, 2.1, z, 0, .25, 8); } if (i % 3 === 1) b.cyl(.035, .035, .6, dark, x - .2, 1.35, z, 0, .7, 5); }
  b.build(s, { cast: false, receive: false }); for (const m of s.children) m.frustumCulled = false;
  W.boards = NAMES6.map(n => textTex(n, { w: 512, h: 96, font: 'bold 58px Georgia', bg: '#1c3028', fg: '#e8dcb0', border: '#b0904a', grime: false }));
  W.board = basic({ map: W.boards[0] }); for (const z of [-15, 15]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, .94), W.board); m.position.set(6.9, 2.55, z); m.rotation.y = -H; s.add(m); }
  s.visible = false; g.add(s);
}
function buildSnow(g) {                                                    // streaks of snow; never inside the carriage (xmin)
  const n = 900, pos = new Float32Array(n * 3), ph = new Float32Array(n); for (let i = 0; i < n; i++) { pos[i * 3] = rr(-1, 1); pos[i * 3 + 1] = rr(0, 1); pos[i * 3 + 2] = rr(0, 1); ph[i] = rr(0, 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  W.snow = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, dist: { value: 0 }, xmin: { value: 2.7 }, tint: { value: new THREE.Color(0xffffff) }, op: { value: .8 } },
    vertexShader: `attribute float ph; uniform float t, dist, xmin; varying float a;
      void main(){ vec3 p; float s = sign(position.x + .0001); p.x = s * (xmin + abs(position.x) * 15.); p.x += sin(t * 1.3 + ph * 40.) * .25 * s * step(.1, xmin) + sin(t * .9 + ph * 30.) * .3 * (1. - step(.1, xmin));
        p.y = mod(position.y * 10. - t * (1.1 + ph), 10.) - 1.6; p.z = mod(position.z * 60. + dist * (.8 + ph * .35), 60.) - 30. + cameraPosition.z;
        if (abs(p.x) < xmin) p.x = s * xmin; vec4 mv = viewMatrix * vec4(p.x, p.y, p.z, 1.); gl_Position = projectionMatrix * mv; a = smoothstep(.5, 2., -mv.z) * (1. - smoothstep(18., 32., -mv.z)); gl_PointSize = clamp((22. + 22. * ph) / -mv.z, 1.5, 13.); }`,
    fragmentShader: 'uniform vec3 tint; uniform float op; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(tint, smoothstep(.5, .15, d) * a * op); }' }));
  W.snow.frustumCulled = false; g.add(W.snow);
}
export function setTime(name, scene) {                                      // 'dusk' | 'night' | 'day' | 'dawn'
  const p = PAL[name]; W.time = name; W.pal = p;
  W.sky.material.uniforms.top.value.set(p.top); W.sky.material.uniforms.bot.value.set(p.bot); W.sky.material.uniforms.moon.value = p.moon; W.sky.material.uniforms.stars.value = p.stars;
  W.ground.material.color.set(p.ground); W.rails.material.color.set(p.ground); W.pines.material.color.set(p.pine).multiplyScalar(1.5); for (const h of W.hills) h.m.material.color.set(h.trees ? p.hill2 : p.hill);
  W.built.color.set(p.hill2); W.bank.color.set(p.ground).multiplyScalar(.92); W.stone.color.set(p.hill).lerp(new THREE.Color(p.ground), .22); W.hillside.color.set(p.ground).lerp(new THREE.Color(p.hill2), .45); W.hillpine.color.set(p.hill2); W.stationMat.color.set(p.built).multiplyScalar(.55); W.snow.material.uniforms.tint.value.set(p.ground).lerp(new THREE.Color(0xffffff), .35);
  scene.fog.color.set(p.fog);
}
// put a thing that repeats every P metres at the copy nearest to c
const near = (d, P, c) => { const v = ((d % P) + P) % P; return v + Math.round((c - v) / P) * P; };
// o: { y: how far below the floor the world sits, xmin: keeps the snow outside, far: tunnels and stations start further off (when you can see ahead) }
export function updateWorld(cam, dt, o) {
  const T = train, g = W.group; if (!g.visible) return;
  const cz = o.cz ?? cam.position.z, step = T.speed * dt;
  g.position.y = o.y || 0; g.rotation.z = -T.roll * .8;
  W.sky.position.set(cam.position.x, cam.position.y - g.position.y, cam.position.z);
  for (const h of W.hills) { { const o = T.dist * h.sp % 1; h.tex.offset.x = h.side > 0 ? o : 1.5 + o; } h.m.position.x = cam.position.x; h.m.position.z = cam.position.z; }
  W.ground.position.z = W.rails.position.z = Math.round(cz / 16) * 16; W.groundTex.offset.y = (T.dist / 16) % 1; W.railTex.offset.y = (T.dist / .8) % 1;
  W.pines.position.z = o.shore ? 142 : near(T.dist, 90, cz + 45); W.near.position.z = o.shore ? 52 : near(T.dist, 30, cz); W.rails.visible = !o.norails; for (const h of W.hills) h.m.visible = !o.shore;      // shore: the forest stops where the sea begins
  // a tunnel's mouth, or a station, comes from ahead (-z) and sweeps back past the windows
  if (T.ev === 'tunnel') W.mouth = cz - (o.far ? 74 : 32); if (T.ev === 'station') { W.stz = cz - 62; W.board.map = W.boards[T.stations % W.boards.length]; W.board.needsUpdate = true; } T.ev = null;
  if (W.mouth !== null) { W.mouth += step; if (W.mouth - TUN > cz + 50) W.mouth = null; }
  W.tunnel.visible = W.mouth !== null; W.tunnel.position.z = W.mouth || 0;
  T.dark = W.tunnel.visible ? smooth(cz - 5, cz + 6, W.mouth) * (1 - smooth(cz - 6, cz + 5, W.mouth - TUN)) : 0;
  if (W.stz !== null) { W.stz += step; if (W.stz > cz + 70) W.stz = null; }
  W.station.visible = W.stz !== null; W.station.position.z = W.stz || 0; T.litZ = W.stz || 0; T.lit = W.station.visible ? smooth(34, 18, Math.abs(W.stz - cz)) : 0;
  const u = W.snow.material.uniforms; u.t.value = T.t; u.dist.value = T.dist; u.xmin.value = o.xmin ?? 2.7; u.op.value = .85 * (1 - T.dark);
}
export function railStrip(len) { const t = railTexture(); t.repeat.set(1, len / .8); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, len), new THREE.MeshBasicMaterial({ map: t })); m.rotation.x = -H; return m; }
export function clearLine() { W.mouth = W.stz = null; train.ev = null; train.dark = train.lit = 0; }

// ---------- the train from outside ----------
const LIV = {};
function livery() {
  if (LIV.side) return LIV; const std = o => new THREE.MeshStandardMaterial(o);
  const paint = night => canvasTex([1024, 192], (c, w, h) => {
    if (night) { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); } else { c.fillStyle = '#4e1a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8a070'; c.fillRect(0, h * .2, w, h * .42); c.fillStyle = '#4e1a22'; c.fillRect(0, h * .22, w, h * .38); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, h * .9, w, h * .1); c.strokeStyle = '#c8a24a'; c.lineWidth = 3; c.strokeRect(6, 8, w - 12, h - 18);
      c.fillStyle = '#d8b860'; c.font = 'bold 26px Georgia'; c.textAlign = 'center'; c.fillText('T H E   M O O N L I G H T   R A T T L E R', w / 2, h * .78); }
    for (let i = 0; i < 9; i++) { const x = 40 + i * 108; c.fillStyle = night ? (i === 6 ? '#201408' : '#e09a48') : '#e0b070'; c.fillRect(x, h * .24, 78, h * .34); if (night && i % 4 === 1) { c.fillStyle = '#3a2008'; c.beginPath(); c.arc(x + 40, h * .44, 11, 0, 7); c.fill(); c.fillRect(x + 26, h * .5, 28, h * .08); } c.fillStyle = night ? '#000' : '#3a1218'; c.fillRect(x + 37, h * .24, 4, h * .34); }
  }, { repeat: false });
  LIV.side = std({ map: paint(false), emissiveMap: paint(true), emissive: 0xffffff, emissiveIntensity: .95, roughness: .45, metalness: .15 });
  LIV.end = std({ color: 0x43161d, roughness: .5 }); LIV.black = std({ color: 0x17181c, roughness: .4, metalness: .5 }); LIV.snow = std({ color: 0x9aa4bc, roughness: 1 }); LIV.red = std({ color: 0x7a1c1c, roughness: .5 }); LIV.brass = std({ color: 0xb08a3c, roughness: .3, metalness: .85 });
  return LIV;
}
export function makeCoach(len = 15) {
  const L = livery(), g = new THREE.Group(), b = new Batch();
  for (const sd of [1, -1]) b.add(new THREE.PlaneGeometry(len, 2.7), L.side, sd * 1.61, 1.2, 0, 0, sd * H);
  b.box(3.2, 2.7, len, L.end, 0, 1.2, 0); b.add(new THREE.CylinderGeometry(1.75, 1.75, len + .3, 14, 1, false, -H, PI), L.black, 0, 2.3, 0, -H, 0, 0, 1, 1, .46);
  b.add(new THREE.CylinderGeometry(1.7, 1.7, len, 14, 1, false, -.85, 1.7), L.snow, 0, 2.36, 0, -H, 0, 0, 1, 1, .47); for (const z of [-4.5, 0, 4.5]) b.cyl(.12, .14, .4, L.black, 0, 3.24, z, 0, 0, 8);
  b.box(2.6, .3, len - 1, L.black, 0, -.3, 0); b.build(g, { receive: false });
  const wh = new THREE.Group(); g.userData.wheels = []; for (const z of [-len / 2 + 1.6, -len / 2 + 3.2, len / 2 - 3.2, len / 2 - 1.6]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 2.7, 12), L.black); w.rotation.z = H; w.position.set(0, -.88, z); wh.add(w); g.userData.wheels.push(w); } g.add(wh); return g;
}
export function makeLoco(cab = true) {                                     // faces -z
  const L = livery(), g = new THREE.Group(), b = new Batch(), bk = L.black;
  b.cyl(1.05, 1.05, 7, bk, 0, 1.15, -3.2, H, 0, 20); b.cyl(1.12, 1.12, .9, bk, 0, 1.15, -7.0, H, 0, 20); for (const z of [-1, -3, -5]) b.cyl(1.08, 1.08, .12, L.brass, 0, 1.15, z, H, 0, 20);
  b.cyl(.36, .26, 1.3, bk, 0, 2.6, -6.6, 0, 0, 14); b.cyl(.42, .42, .16, L.brass, 0, 3.2, -6.6, 0, 0, 14); b.sph(.42, L.brass, 0, 2.2, -3.8, 1, .9, 1); b.cyl(.12, .14, .6, L.brass, .2, 2.4, -1.8);
  if (cab) { b.box(3.0, 2.8, 2.4, L.end, 0, 1.3, 1.4); b.add(new THREE.CylinderGeometry(1.7, 1.7, 3, 14, 1, false, -H, PI), bk, 0, 2.62, 1.3, -H, 0, 0, 1, 1, .4); } b.box(2.9, .3, 10, L.red, 0, -.25, -2.6);
  b.add(new THREE.ConeGeometry(1.9, 1.9, 4, 1), L.red, 0, -.75, -8.0, -H, PI / 4, 0, 1, 1, .55); b.box(3.2, .5, .3, L.snow, 0, -.35, -7.8);
  b.cyl(.3, .3, .35, L.brass, 0, 1.5, -7.6, H, 0, 14); b.build(g, { receive: false });
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(.25, 16), glowMat(0xffd890, 2)); lamp.position.set(0, 1.5, -7.8); lamp.rotation.y = PI; g.add(lamp);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.3, 5, 22, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd890, map: TEX.shaft, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.rotation.x = H; beam.position.set(0, 1.0, -18.8); g.add(beam);
  g.userData.wheels = []; for (const [z, r] of [[-6, .5], [-4, .82], [-2.1, .82], [-.2, .82], [1.6, .5]]) { const w = new THREE.Group(), wb = new Batch(); wb.cyl(r, r, 2.75, bk, 0, 0, 0, 0, H, 18); for (let k = 0; k < 5; k++) for (const sx of [-1.4, 1.4]) wb.box(.05, r * 1.7, .1, L.red, sx, 0, 0, 0, k * PI / 5); wb.build(w, { receive: false }); w.position.set(0, -1.3 + r, z); g.add(w); w.userData.r = r; g.userData.wheels.push(w); }
  const rod = g.userData.rod = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, 4.2), L.brass); const rod2 = rod.clone(); g.userData.rod2 = rod2; g.add(rod, rod2);
  g.userData.smoke = makeSmoke(); g.userData.smoke.position.set(0, 3.4, -6.6); g.add(g.userData.smoke); return g;
}
export function rollWheels(g, dist) {
  for (const w of g.userData.wheels) { if (w.isMesh) w.rotation.x = -dist / .42; else w.rotation.x = -dist / w.userData.r; }
  if (g.userData.rod) { const a = -dist / .82; for (const [r, x, ph] of [[g.userData.rod, 1.5, 0], [g.userData.rod2, -1.5, H]]) r.position.set(x, -.48 + Math.cos(a + ph) * .38, -2.1 + Math.sin(a + ph) * .38); }
}
export function makeSmoke(n = 46) {                                        // puffs from the chimney, laid back by the wind of the train
  const ph = new Float32Array(n), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { ph[i] = i / n; pos.set([rr(-1, 1), rr(-1, 1), rr(-1, 1)], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, wind: { value: 15 }, tint: { value: new THREE.Color(0x707890) }, op: { value: .5 } },
    vertexShader: `attribute float ph; uniform float t, wind; varying float a; void main(){ float k = fract(t * .32 + ph); vec3 p = vec3(position.x * k * 1.6, k * (2.6 + (1. - min(wind, 14.) / 14.) * 6.) + position.y * k * .8, k * wind * 2.1 + position.z * k);
      vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; a = (1. - k) * smoothstep(0., .06, k); gl_PointSize = min(260., (260. + 1500. * k) / -mv.z); }`,
    fragmentShader: 'uniform vec3 tint; uniform float op; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(tint, smoothstep(.5, .05, d) * a * op); }' }));
  m.frustumCulled = false; return m;
}
