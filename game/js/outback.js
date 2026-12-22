// outback.js — the desert round Little Shade (Chapter Seven): one sky, one sun, one horizon, shared by every outdoor area.
//
// The areas in areas7.js only build what you can walk up to. Everything further off (the sky, the Milky Way, the flat-topped
// hills, the scrub, the haze) lives here and is laid out again round whichever area you are in. One palette per time of day
// sets the sky, the fog, the sunlight, the bounce off the red dirt and the film look together, so they always agree.
//
// The sun is the rig's one shadow-casting spotlight, placed 300 m away (its rays are as good as parallel). Its shadow map only
// covers the ground near the player (shadow.focus), which is what keeps the shadows long AND sharp on an iPad.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Batch, canvasTex, rr, rand, reseed, clamp, smooth, additive, TEX, mat4 } from './gfx.js';

const PI = Math.PI, H = PI / 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const basic = o => new THREE.MeshBasicMaterial(o), lam = o => new THREE.MeshLambertMaterial(o);
export const FAR = 420;                                                            // how far the camera sees outdoors here (everywhere else it is 80 m)

// ---------- times of day ----------
// sun: direction towards the light (sun or moon). tint/drain/vig: the film look (main.js). heat: how much the horizon wobbles.
export const PAL = {
  day:   { top: 0x2f6fb4, mid: 0x7fb0d4, bot: 0xd8c09c, fog: 0xd0b492, fogD: .0078, sun: [.52, .74, .42], sunC: 0xffedcc, sunI: 3.3, hemi: [0xbcd2ea, 0xb5653a, 1.35], glow: 1, stars: 0, moon: 0, mesa: 0xc08a68, mesa2: 0xa8644a, scrub: 0xffffff, cloud: .5, cloudC: 0xffffff, heat: 1, tint: [1.05, 1.0, .9], drain: .05, vig: .6, lantern: 0 },
  dawn:  { top: 0x4a6a9e, mid: 0xc89aa0, bot: 0xf4b478, fog: 0xd8a07c, fogD: .009, sun: [.86, .3, .28], sunC: 0xffb070, sunI: 3.0, hemi: [0xb0a8cc, 0x9a5a44, 1.25], glow: 1.5, stars: .12, moon: 0, mesa: 0xb07a78, mesa2: 0x8c5450, scrub: 0xffe0cc, cloud: .8, cloudC: 0xffc09a, heat: .15, tint: [1.05, .97, .92], drain: .06, vig: .75, lantern: .6 },
  dusk:  { top: 0x2a2a5e, mid: 0xa85a78, bot: 0xf08a48, fog: 0xb06a5c, fogD: .0095, sun: [-.84, .24, .36], sunC: 0xff8a4a, sunI: 2.9, hemi: [0x9a86b8, 0x7a3c34, 1.15], glow: 1.7, stars: .25, moon: 0, mesa: 0x7a4a62, mesa2: 0x5a3048, scrub: 0xffc8b0, cloud: .9, cloudC: 0xff9a78, heat: .1, tint: [1.05, .96, .94], drain: .06, vig: .8, lantern: 1.2 },
  night: { top: 0x040816, mid: 0x0c1838, bot: 0x26386a, fog: 0x141f42, fogD: .011, sun: [-.46, .62, -.56], sunC: 0xa8c0ff, sunI: 1.75, hemi: [0x5a74c0, 0x2a2238, .92], glow: .5, stars: 1, moon: 1, mesa: 0x1c2850, mesa2: 0x131c3c, scrub: 0xa8b8e8, cloud: 0, cloudC: 0x8090c0, heat: 0, tint: [.8, .95, 1.2], drain: .42, vig: 1, lantern: 1.5, dirt: [.46, .82, 1.6] },
};
export const O = { time: null, heat: 0 };
const hx = (c, h) => c.set(h);

// ---------- textures ----------
function dirtTex() {                                                                // red dirt: grains, pebbles, faint ripples. Tiles seamlessly.
  return canvasTex(512, (g, s) => {
    g.fillStyle = '#b0623c'; g.fillRect(0, 0, s, s);
    const wrap = (x, y, r, f) => { for (const ox of [0, -s, s]) for (const oy of [0, -s, s]) if (x + ox > -r && x + ox < s + r && y + oy > -r && y + oy < s + r) f(x + ox, y + oy); };
    for (let i = 0; i < 90; i++) { const x = rand() * s, y = rand() * s, r = rr(20, 90), c = rand() < .5 ? '150,74,44' : '204,124,78', a = rr(.06, .2); wrap(x, y, r, (px, py) => { const k = g.createRadialGradient(px, py, 0, px, py, r); k.addColorStop(0, `rgba(${c},${a})`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(px - r, py - r, r * 2, r * 2); }); }
    for (let i = 0; i < 26; i++) { const y = rand() * s, a = rr(.03, .09); g.strokeStyle = `rgba(230,160,110,${a})`; g.lineWidth = rr(2, 5); g.beginPath(); for (let x = 0; x <= s; x += 16) g.lineTo(x, y + Math.sin(x / s * PI * 2 * 3 + i) * 5); g.stroke(); }
    for (let i = 0; i < 520; i++) { const x = rand() * s, y = rand() * s, r = rr(.8, 3.4), k = rr(.6, 1.25); wrap(x, y, r + 2, (px, py) => { g.fillStyle = 'rgba(70,28,16,.35)'; g.beginPath(); g.ellipse(px + 1, py + 1.4, r, r * .7, 0, 0, 7); g.fill(); g.fillStyle = `rgb(${clamp(176 * k, 0, 235) | 0},${clamp(106 * k, 0, 190) | 0},${clamp(72 * k, 0, 160) | 0})`; g.beginPath(); g.ellipse(px, py, r, r * .75, 0, 0, 7); g.fill(); }); }
    const d = g.getImageData(0, 0, s, s), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (rand() - .5) * 26; p[i] += n; p[i + 1] += n * .8; p[i + 2] += n * .7; } g.putImageData(d, 0, 0);
  }, { aniso: 8 });
}
const ridgeTex = far => canvasTex([1024, 160], (g, w, h) => {                       // flat-topped hills with banded cliffs, drawn pale so the palette can tint them
  g.clearRect(0, 0, w, h); const base = h * .82;
  const mesa = (x, bw, tw, top) => { for (const ox of [0, -w, w]) { const X = x + ox; g.beginPath(); g.moveTo(X - bw, h); g.lineTo(X - bw, base); g.quadraticCurveTo(X - tw * 1.08, base - (base - top) * .45, X - tw, top + 5); g.lineTo(X - tw * .96, top); g.lineTo(X + tw * .96, top + 1); g.lineTo(X + tw, top + 5); g.quadraticCurveTo(X + tw * 1.08, base - (base - top) * .45, X + bw, base); g.lineTo(X + bw, h); g.closePath(); const k = g.createLinearGradient(0, top, 0, base); k.addColorStop(0, '#fff'); k.addColorStop(.32, '#d8d0cc'); k.addColorStop(.36, '#f4ece6'); k.addColorStop(1, '#c4bab6'); g.fillStyle = k; g.fill();
    g.save(); g.clip(); for (let i = 0; i < tw / 3; i++) { g.fillStyle = `rgba(60,30,30,${rr(.05, .2)})`; g.fillRect(X - tw + rand() * tw * 2, top + 4, rr(1, 4), (base - top) * rr(.2, .5)); } g.fillStyle = 'rgba(255,240,225,.25)'; g.fillRect(X - bw, top, bw * .9, h); g.restore(); } };
  if (far) { mesa(120, 90, 54, 66); mesa(330, 60, 26, 84); mesa(560, 130, 96, 58); mesa(700, 40, 14, 74); mesa(880, 80, 50, 90); } else { mesa(230, 120, 70, 88); mesa(760, 160, 104, 78); mesa(930, 50, 22, 100); }
  g.fillStyle = '#d0c6c0'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, base + 6 - 5 * Math.sin(x / w * PI * 2 * 3) - 3 * Math.sin(x / w * PI * 2 * 7 + 1)); g.lineTo(w, h); g.fill();
}, { aniso: 4 });
const cloudTex = () => canvasTex([1024, 128], (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 15; i++) { const x = rand() * w, y = rr(h * .25, h * .8), L = rr(60, 190); for (let k = 0; k < 26; k++) { const px = x + (rand() - .5) * L * 2, py = y + (rand() - .5) * 9, r = rr(6, 20) * (1 - Math.abs(px - x) / (L * 1.3)); if (r < 2) continue; for (const ox of [0, -w, w]) { const q = g.createRadialGradient(px + ox, py, 0, px + ox, py, r * 2.2); q.addColorStop(0, 'rgba(255,255,255,.16)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.save(); g.translate(0, py * .62); g.scale(1, .38); g.fillRect(px + ox - r * 2.2, py - r * 2.2, r * 4.4, r * 4.4); g.restore(); } } } });
const milkyTex = () => canvasTex([1024, 256], (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
  const mid = x => h * (.5 + .06 * Math.sin(x / w * PI * 2) + .03 * Math.sin(x / w * PI * 6));
  for (let i = 0; i < 900; i++) { const x = rand() * w, sp = (rand() + rand() + rand() - 1.5) * h * .24, y = mid(x) + sp, core = 1 + 1.6 * Math.exp(-(((x / w) - .55) ** 2) * 40), r = rr(8, 34), a = .085 * core * (1 - Math.abs(sp) / (h * .42)); const c = rand() < .3 ? '255,200,160' : rand() < .5 ? '170,190,255' : '220,210,240'; for (const ox of [0, -w, w]) { const q = g.createRadialGradient(x + ox, y, 0, x + ox, y, r); q.addColorStop(0, `rgba(${c},${Math.max(0, a)})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x + ox - r, y - r, r * 2, r * 2); } }
  for (let i = 0; i < 1600; i++) { const x = rand() * w, y = mid(x) + (rand() + rand() - 1) * h * .3; g.fillStyle = `rgba(255,255,255,${rr(.1, .5)})`; g.fillRect(x, y, 1, 1); }
  g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 160; i++) { const x = rand() * w, y = mid(x) + (rand() - .5) * h * .1 + Math.sin(x / 60) * 6, r = rr(6, 26); const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(4,5,12,.24)'); q.addColorStop(1, 'rgba(4,5,12,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }           // dark dust lanes down the middle
  const edge = g.createLinearGradient(0, 0, 0, h); edge.addColorStop(0, '#000'); edge.addColorStop(.2, 'rgba(0,0,0,0)'); edge.addColorStop(.8, 'rgba(0,0,0,0)'); edge.addColorStop(1, '#000'); g.fillStyle = edge; g.fillRect(0, 0, w, h);
});

// ---------- plants and stones (one shape each, instanced) ----------
const tintGeo = (g, lo, hi, y0, y1) => { const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), a = new THREE.Color(lo), b = new THREE.Color(hi), q = new THREE.Color(); for (let i = 0; i < n; i++) { q.copy(a).lerp(b, clamp((p.getY(i) - y0) / (y1 - y0), 0, 1)).multiplyScalar(rr(.85, 1.12)); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); if (g.index) { const u = g.toNonIndexed(); return u; } return g; };
function spinifexGeo() {                                                           // a spiky round tuft
  const pos = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .07 + .16 * rand(), t = .16 + .3 * rand(), L = rr(.42, .72), x = Math.cos(a) * r, z = Math.sin(a) * r, w = .032, tx = x + Math.cos(a) * L * t * 1.7, tz = z + Math.sin(a) * L * t * 1.7; pos.push(x - Math.sin(a) * w, 0, z + Math.cos(a) * w, x + Math.sin(a) * w, 0, z - Math.cos(a) * w, tx, L * (1.05 - t * .6), tz); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * .3, .9, n.getZ(i) * .3); return tintGeo(g, 0x6a5a30, 0xc8b468, 0, .6);
}
function bushGeo() { const gs = []; for (const [x, y, z, r] of [[0, .3, 0, .42], [.34, .22, .1, .3], [-.3, .24, -.12, .32], [.05, .2, -.34, .28]]) { const g = new THREE.IcosahedronGeometry(r, 1); g.applyMatrix4(mat4(x, y, z, 0, x * 9, 0, 1, .72, 1)); gs.push(tintGeo(g, 0x4c5236, 0x98a07a, 0, .55)); } return mergeGeometries(gs); }
function treeGeo() {                                                               // a pale gum: a leaning trunk that forks, with loose clumps of leaves
  const gs = [], limb = (x0, y0, z0, x1, y1, z1, r0, r1) => { const d = V3(x1 - x0, y1 - y0, z1 - z0), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, 6, 1, true); g.applyMatrix4(new THREE.Matrix4().compose(V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(1, 1, 1))); gs.push(tintGeo(g, 0x9a8474, 0xe0d4c4, 0, 2.5)); };
  limb(0, 0, 0, .22, 1.7, .05, .17, .12); limb(.22, 1.7, .05, -.5, 3.3, .2, .1, .05); limb(.22, 1.7, .05, .95, 3.5, -.2, .1, .05); limb(-.05, 2.3, .1, -.2, 3.7, -.7, .06, .03);
  for (const [x, y, z, r] of [[-.6, 3.6, .25, .7], [1.1, 3.8, -.25, .8], [-.25, 4.1, -.8, .62], [.35, 4.3, .2, .66], [1.55, 3.4, .2, .45], [-1.15, 3.3, -.1, .42]]) { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .28 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7 + y); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .6, p.getZ(i) * k); } g.computeVertexNormals(); g.translate(x, y, z); gs.push(tintGeo(g, 0x4a5a38, 0x8a9a62, y - r * .6, y + r * .6)); }
  return mergeGeometries(gs);
}
function rockGeo() { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .82 + .3 * Math.sin(p.getX(i) * 4.1 + p.getY(i) * 3.3) * Math.cos(p.getZ(i) * 3.7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .62 + .3, p.getZ(i) * k); } g.computeVertexNormals(); return tintGeo(g, 0x7a3c28, 0xd08a60, -.2, .9); }
function moundGeo() { const g = new THREE.LatheGeometry([[.62, 0], [.55, .5], [.42, 1.1], [.26, 1.7], [.1, 2.1], [0, 2.2]].map(v => new THREE.Vector2(...v)), 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .2 * Math.sin(a * 4 + y * 2); p.setX(i, p.getX(i) * k + y * .08); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return tintGeo(g, 0x8a452c, 0xc87a50, 0, 2); }

export function buildOutback(scene) {
  if (O.group) return O;
  reseed(707); const g = O.group = new THREE.Group(); scene.add(g); g.visible = false;
  // the sky: three colours from the horizon up, a sun or a moon, all in one draw call centred on the camera
  O.sky = new THREE.Mesh(new THREE.SphereGeometry(390, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { mirror: { value: 0 }, top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sd: { value: V3(0, 1, 0) }, glow: { value: 1 }, moon: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, mid, bot, sunC, sd; uniform float glow, moon, mirror;
      void main(){ vec3 n = normalize(d); n.y = mix(n.y, abs(n.y), mirror); float y = max(n.y, 0.);
        vec3 c = mix(bot, mid, smoothstep(.015, .24, y)); c = mix(c, top, smoothstep(.16, .8, y));
        float s = max(dot(n, sd), 0.); c += sunC * glow * (pow(s, 40.) * .22 + pow(s, 5.) * .1 * (1. - y * .6));
        float disc = smoothstep(.99935, .99955, s); c = mix(c, sunC * 1.7, disc * (1. - moon));
        vec3 u = normalize(cross(sd, vec3(0., 1., 0.))), v = cross(u, sd); vec2 q = vec2(dot(n, u), dot(n, v)) * 34.;
        float md = smoothstep(1.0, .95, length(q)) * step(0., dot(n, sd)), cr = .2 * smoothstep(.42, .0, length(q - vec2(.3, .2))) + .16 * smoothstep(.34, .0, length(q + vec2(.32, .1))) + .13 * smoothstep(.26, .0, length(q - vec2(-.05, -.5)));
        c = mix(c, vec3(.95, .95, .86) * (1. - cr), md * moon);
        gl_FragColor = vec4(c, 1.); }` }));
  O.sky.renderOrder = -20; O.sky.frustumCulled = false; g.add(O.sky);
  // the Milky Way: one tilted band; and fifteen hundred stars, a few of them bright, that twinkle a little
  O.milky = new THREE.Mesh(new THREE.SphereGeometry(385, 48, 10, 0, PI * 2, 1.08, 1.0), additive({ map: milkyTex(), opacity: 0, side: THREE.BackSide })); O.milky.rotation.set(.62, .2, .28); O.milky.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 1.5));   // the bright end stands over the far end of the street, and over the door on the lake
  O.milky.renderOrder = -19; O.milky.frustumCulled = false; g.add(O.milky);
  { const n = 1500, pos = new Float32Array(n * 3), sz = new Float32Array(n); for (let i = 0; i < n; i++) { const a = rand() * PI * 2, y = Math.pow(rand(), .8), r = Math.sqrt(1 - y * y); pos.set([Math.cos(a) * r * 380, y * 380 + 4, Math.sin(a) * r * 380], i * 3); sz[i] = rand() < .05 ? rr(4, 6.5) : rr(1.4, 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
    O.stars = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'attribute float sz; uniform float k, t; varying float a; varying float b; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p; b = fract(sz * 7.3); a = k * smoothstep(4., 60., position.y) * (.72 + .28 * sin(t * (1.5 + b * 3.) + sz * 40.)); gl_PointSize = sz; }', fragmentShader: 'varying float a, b; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(mix(vec3(.75, .85, 1.), vec3(1., .86, .7), step(.75, b)), smoothstep(.5, .1, d) * a); }' }));
    O.stars.renderOrder = -18; O.stars.frustumCulled = false; g.add(O.stars); }
  // the same stars again, upside down, for the Salt Lake
  O.under = new THREE.Group(); { const st = new THREE.Points(O.stars.geometry, O.stars.material.clone()), mk = O.milky.clone(); st.material.uniforms.k.value = .8; st.scale.y = -1; const w = new THREE.Group(); w.scale.y = -1; mk.material = O.milky.material.clone(); mk.material.side = THREE.DoubleSide; w.add(mk); st.frustumCulled = mk.frustumCulled = false; st.renderOrder = -18; mk.renderOrder = -19; O.under.add(st, w); O.under.userData = { st, mk }; } O.under.visible = false; g.add(O.under);
  // two rings of flat-topped hills, and a ring of thin cloud
  O.ridges = []; for (const [r, ht, y, far, ry] of [[360, 62, 21, true, .4], [320, 40, 12.5, false, 2.2]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, ht, 48, 1, true), basic({ map: ridgeTex(far), transparent: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.material.map.repeat.set(2, 1); m.material.map.wrapT = THREE.ClampToEdgeWrapping; m.position.y = y; m.rotation.y = ry; m.renderOrder = far ? -16 : -15; m.frustumCulled = false; g.add(m); O.ridges.push(m); }
  O.cloud = new THREE.Mesh(new THREE.CylinderGeometry(374, 374, 130, 48, 1, true), basic({ map: cloudTex(), transparent: true, side: THREE.BackSide, fog: false, depthWrite: false })); O.cloud.position.y = 112; O.cloud.renderOrder = -17; O.cloud.frustumCulled = false; g.add(O.cloud);
  // the ground: red dirt with great soft patches of lighter and darker sand (vertex colours), out to where the haze swallows it
  O.dirtTex = dirtTex(); O.dirtTex.repeat.set(56, 56);
  { const pg = new THREE.PlaneGeometry(448, 448, 56, 56); pg.rotateX(-H); const p = pg.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = .96 + .1 * Math.sin(x * .043 + 1) * Math.sin(z * .037) + .07 * Math.sin(x * .11 + z * .07); c.set([k, k * (.98 + .03 * Math.sin(x * .05)), k * .98], i * 3); } pg.setAttribute('color', new THREE.BufferAttribute(c, 3));
    O.ground = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: O.dirtTex, vertexColors: true, roughness: 1, envMapIntensity: .3 })); O.ground.receiveShadow = true; O.ground.position.y = -.004; g.add(O.ground); }
  // scrub. The counts are the budget: about 60,000 triangles all together
  const im = (geo, n, cast, o = {}) => { const m = new THREE.InstancedMesh(geo, lam({ vertexColors: true, side: THREE.DoubleSide, ...o }), n); m.castShadow = cast; m.receiveShadow = false; m.frustumCulled = false; m.userData.n = n; g.add(m); return m; };
  O.plants = { spin: im(spinifexGeo(), 900, false), bush: im(bushGeo(), 190, false), tree: im(treeGeo(), 38, true), rock: im(rockGeo(), 150, true, { side: THREE.FrontSide }), mound: im(moundGeo(), 14, true) };
  // three real hills, close enough for the haze to come in front of their feet
  { const b = new Batch(), m = O.hillMat = new THREE.MeshStandardMaterial({ fog: false, roughness: 1, envMapIntensity: .3, map: canvasTex([64, 256], (c, w, h) => { const k = c.createLinearGradient(0, 0, 0, h); [[0, '#c8785a'], [.16, '#a8543c'], [.2, '#d49470'], [.34, '#9c4c36'], [.4, '#c07858'], [1, '#a45a40']].forEach(([a, x]) => k.addColorStop(a, x)); c.fillStyle = k; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(60,20,14,${rr(.05, .22)})`; c.fillRect(rand() * w, rand() * h * .5, rr(1, 4), rr(20, 90)); } }) });
    for (const [x, z, r, ht] of [[-150, -150, 38, 26], [-96, -190, 20, 17], [165, -120, 46, 22], [150, 120, 30, 18], [-170, 90, 34, 24]]) { const pts = [[r * 1.7, 0], [r * 1.25, ht * .34], [r * 1.02, ht * .55], [r * .98, ht * .97], [r * .9, ht], [0, ht * 1.02]].map(v => new THREE.Vector2(...v)), q = new THREE.LatheGeometry(pts, 22), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .1 * Math.sin(a * 5 + x) + .05 * Math.sin(a * 11); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .8); } q.computeVertexNormals(); b.add(q, m, x, -.2, z); }
    b.build(g, { cast: false, receive: false }); }
  buildAir(g);
  return O;
}
// ---------- the air: dust on the wind, and flies ----------
function buildAir(g) {
  const n = 220, pos = new Float32Array(n * 3), ph = new Float32Array(n); for (let i = 0; i < n; i++) { pos.set([rand(), rand(), rand()], i * 3); ph[i] = rand(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  O.dust = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, tint: { value: new THREE.Color() }, op: { value: .3 }, c: { value: V3(0, 0, 0) } },
    vertexShader: `attribute float ph; uniform float t; uniform vec3 c; varying float a; void main(){ float gust = .6 + .4 * sin(t * .23 + ph * 2.); vec3 p = vec3(mod(position.x * 46. + t * (1.6 + ph * 2.2) - c.x, 46.) - 23. + c.x, .08 + position.y * position.y * 3.2 + sin(t * .9 + ph * 20.) * .15, mod(position.z * 46. + sin(t * .3 + ph * 9.) * 1.5 - c.z, 46.) - 23. + c.z);
      vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float d = -mv.z; a = smoothstep(1., 4., d) * (1. - smoothstep(16., 23., d)) * gust; gl_PointSize = clamp((120. + 620. * ph * ph) / d, 2., 170.); }`,
    fragmentShader: 'uniform vec3 tint; uniform float op; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(tint, smoothstep(.5, .0, d) * a * op); }' }));
  O.dust.frustumCulled = false; g.add(O.dust);
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9 * 3), 3)); O.flies = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0x120c0a, size: .02, sizeAttenuation: true, fog: false, alphaTest: .5, map: canvasTex([32, 32], (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(16, 18, 8, 12, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(16 + s * 9, 11, 7, 4, s * .5, 0, 7); c.fill(); } }) })); O.flies.frustumCulled = false; g.add(O.flies);
}
// A willy-willy: a tall twist of red dust. set(k) shows it, spin is up to the caller's clock.
export function makeWilly(h = 6, r = 1.3) {
  O.swirl ||= canvasTex([256, 128], (g, w, hh) => { g.clearRect(0, 0, w, hh); for (let i = 0; i < 70; i++) { const y = rand() * hh, x = rand() * w, L = rr(30, 120), a = rr(.05, .28) * Math.sin(y / hh * PI); for (const ox of [0, -w]) { const k = g.createLinearGradient(x + ox, 0, x + ox + L, 0); k.addColorStop(0, 'rgba(255,255,255,0)'); k.addColorStop(.5, `rgba(255,255,255,${a})`); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.beginPath(); g.ellipse(x + ox + L / 2, y, L / 2, rr(2, 7), -.08, 0, 7); g.fill(); } } });
  const g = new THREE.Group(), ms = []; g.userData.layers = ms;
  for (let i = 0; i < 3; i++) { const t = O.swirl.clone(); t.repeat.set(1 + i, 2); const m = new THREE.Mesh(new THREE.CylinderGeometry(r * (1.25 - i * .2), r * (.3 - i * .07), h * (1 - i * .08), 18, 8, true), basic({ map: t, color: 0xc87a50, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0 })); m.position.y = h / 2; m.renderOrder = 3 + i; g.add(m); ms.push(m); }
  g.userData.step = (t, k) => { ms.forEach((m, i) => { m.material.opacity = k * (.75 - i * .12); m.rotation.y = -t * (5 + i * 2.2); m.material.map.offset.y = -t * (.35 + i * .1); m.scale.x = 1 + .1 * Math.sin(t * 2.3 + i); m.position.x = Math.sin(t * 1.7 + i) * .12 * r; }); g.visible = k > .01; }; g.visible = false; return g;
}

// ---------- laying the world out round an area ----------
// a.out = { keep(x, z): is this spot part of the place you walk about in (so nothing grows there), seed, trees (0..1), salt }
const D = new THREE.Object3D(), C = new THREE.Color();
export function scatter(a) {
  const o = a.out, box = a.bounds, cx = (box[0] + box[2]) / 2, cz = (box[1] + box[3]) / 2; reseed(o.seed); O.cx = cx; O.cz = cz; O.ground.position.x = cx; O.ground.position.z = cz; O.group.children.forEach(m => { if (m === O.sky || m === O.milky || m === O.stars || m === O.cloud || O.ridges.includes(m)) return; });
  const put = (m, near, far, s0, s1, frac = 1, sink = 0) => { const N = Math.floor(m.userData.n * frac); let i = 0, tries = 0; while (i < N && tries++ < N * 12) { const an = rand() * PI * 2, k = Math.pow(rand(), 1.55), R = near + (far - near) * k, x = cx + Math.cos(an) * (R + (box[2] - box[0]) * .5), z = cz + Math.sin(an) * (R + (box[3] - box[1]) * .5); if (o.keep(x, z)) continue; const s = rr(s0, s1) * (1 + k * .35); D.position.set(x, -.02 - sink * s, z); D.rotation.set(0, rand() * 6.3, 0); D.scale.set(s, s * rr(.85, 1.15), s); D.updateMatrix(); m.setMatrixAt(i, D.matrix); const v = rr(.82, 1.14); m.setColorAt(i, C.setRGB(v, v * rr(.95, 1.03), v * rr(.9, 1))); i++; } m.count = i; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; };
  const P = O.plants, bare = o.bare ?? 1; put(P.spin, -6, 95, .7, 1.7, bare); put(P.bush, -3, 120, .7, 1.6, bare); put(P.tree, 4, 120, .8, 1.45, (o.trees ?? 1) * bare); put(P.rock, 0, 130, .16, .8, bare); put(P.mound, 10, 80, .6, 1.2, bare);
}
const mirror = on => { O.sky.material.uniforms.mirror.value = on ? 1 : 0; O.under.visible = on && O.pal.stars > .5; O.under.userData.mk.material.opacity = .6; };
export function setOutback(G, a, time) {
  buildOutback(G.scene); const p = O.pal = PAL[time], sm = time !== O.time; O.time = time; O.group.visible = true; if (O.area !== a.id) { O.area = a.id; scatter(a); }
  const u = O.sky.material.uniforms; hx(u.top.value, p.top); hx(u.mid.value, p.mid); hx(u.bot.value, p.fog); hx(u.sunC.value, p.sunC); u.sd.value.set(...p.sun).normalize(); u.glow.value = p.glow; u.moon.value = p.moon;
  O.stars.material.uniforms.k.value = p.stars; O.stars.visible = p.stars > .05; O.milky.material.opacity = p.moon ? 1 : 0; O.milky.visible = p.moon > 0; hx(O.ridges[0].material.color, p.mesa); hx(O.ridges[1].material.color, p.mesa2); { const n = time === 'night'; hx(O.hillMat.emissive, p.fog).multiplyScalar(n ? .55 : .5); O.hillMat.color.set(p.mesa).lerp(new THREE.Color(0xffffff), .3).multiplyScalar(n ? .35 : .5); }   // the haze is painted into them, so that they never fade away altogether and leave a hole in the hills behind
  O.cloud.visible = p.cloud > 0; O.cloud.material.opacity = p.cloud; hx(O.cloud.material.color, p.cloudC);
  hx(O.dust.material.uniforms.tint.value, p.fog); O.dust.material.uniforms.op.value = time === 'night' ? .07 : .17; O.flies.visible = time === 'day' || time === 'dusk'; O.ground.material.color.setRGB(...(p.dirt || [1, 1, 1])); O.ground.visible = !a.out.salt; mirror(!!a.out.salt);
  a.fog = [p.fog, p.fogD * (a.out.haze ?? 1)]; G.scene.fog.color.set(p.fog); G.scene.fog.density = a.fog[1]; a.hemi = [...p.hemi];
  const s = u.sd.value; a.spot = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, color: p.sunC, intensity: p.sunI, angle: .46, penumbra: 0, dist: 900, decay: 0, dir: s.clone() };
  const sp = G.rig.spot, sc = sp.shadow; sc.focus = .165; sc.bias = -.00022; sc.normalBias = .035; if (sc.camera.near !== 240) { sc.camera.near = 240; sc.camera.updateProjectionMatrix(); }
  film(G, p); return sm;
}
// the film look for a time of day (null: back to the gloomy green the rest of the game uses)
export function film(G, p) { const g = G.grade.uniforms; g.tint.value.set(...(p?.tint || [.94, 1, .9])); g.drain.value = p?.drain ?? .22; g.vig.value = p?.vig ?? 1; O.heat = p?.heat || 0; if (!p) g.heat.value = 0; }
const F = V3(0, 0, 0);
export function updateOutback(G, a, dt) {
  // two savings nobody can see: the sun's shadows are redrawn every other frame, and little things a long way off are not drawn at all
  const n = O.n = (O.n || 0) + 1, sm = G.renderer.shadowMap; sm.autoUpdate = false; if (n & 1) sm.needsUpdate = true;
  if (a.small && n % 8 === 0) for (const o of a.small) { const far = o.position.distanceToSquared(G.camera.position) > 2100; if (o.userData.far !== far) { o.userData.far = far; for (const c of o.children) c.visible = !far; } }
  const cam = G.camera, m = G.cam.mode === 'cine' ? G.cam.look : G.malina.pos, t = O.t = (O.t || 0) + dt, sd = a.spot;
  for (const k of [O.sky, O.milky, O.stars, O.under]) k.position.copy(cam.position); for (const r of O.ridges) { r.position.x = cam.position.x * .8 + O.cx * .2; r.position.z = cam.position.z * .8 + O.cz * .2; } O.cloud.position.x = cam.position.x; O.cloud.position.z = cam.position.z; O.cloud.rotation.y = t * .0012;
  O.stars.material.uniforms.t.value = O.under.userData.st.material.uniforms.t.value = t; const du = O.dust.material.uniforms; du.t.value = t; du.c.value.set(cam.position.x, 0, cam.position.z);
  // the sun keeps its distance from whoever we are looking at. Four-metre steps, so shadow edges do not crawl as you walk.
  if (sd?.dir) { const q = v => Math.round(v / 4) * 4, fx = -Math.sin(G.cam.yaw) * 6, fz = -Math.cos(G.cam.yaw) * 6, tx = q(m.x + (G.cam.mode === 'cine' ? 0 : fx)), tz = q(m.z + (G.cam.mode === 'cine' ? 0 : fz)); sd.tx = tx; sd.tz = tz; sd.x = tx + sd.dir.x * 300; sd.y = sd.dir.y * 300; sd.z = tz + sd.dir.z * 300; }
  // heat shimmer, strongest along the horizon
  cam.getWorldDirection(F); F.y = 0; F.normalize().multiplyScalar(200).add(cam.position); F.project(cam); const g = G.grade.uniforms; g.hz.value = (F.y + 1) / 2; g.heat.value += ((G.lock && G.cam.mode === 'cine' ? .6 : 1) * O.heat - g.heat.value) * Math.min(1, dt * 2);
  if (O.flies.visible) { const p = O.flies.geometry.attributes.position, h = G.malina.pos; for (let i = 0; i < 9; i++) { const k = i * 1.7; p.setXYZ(i, h.x + Math.sin(t * (2.1 + i * .17) + k) * (.34 + .1 * Math.sin(t * 3 + k)), 1.55 + Math.sin(t * (3.3 + i * .2) + k * 2) * .2, h.z + Math.cos(t * (1.9 + i * .23) + k) * .34); } p.needsUpdate = true; }
}
export function hideOutback(G) { G.renderer.shadowMap.autoUpdate = true; if (O.group) O.group.visible = false; if (O.time) film(G, null); O.time = null; }

// ---------- big things you can see from anywhere ----------
// The windmill over the creek: a steel tower, a slow creaking wheel and a tail. userData.wheel turns; a point on its rim is at radius 2.
export function makeWindmill(M7) {
  const g = new THREE.Group(), b = new Batch(), st = M7.steel, h = 10;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const L = Math.hypot(h, 1.1), a = Math.atan(1.1 / h); b.add(new THREE.CylinderGeometry(.045, .07, L, 6), st, sx * .85, h / 2, sz * .85, -sz * a * .72, 0, sx * a * .72); }
  for (let i = 0; i < 5; i++) { const y = 1 + i * 1.9, w = 2.6 * (1 - y / h * .78); for (const s of [-1, 1]) { b.box(w, .05, .05, st, 0, y, s * w / 2); b.box(.05, .05, w, st, s * w / 2, y, 0); const dl = Math.hypot(w, 1.9); b.box(dl, .03, .03, st, 0, y + .95, s * w * .47, 0, 0, Math.atan2(1.9, w) * s); b.box(.03, .03, dl, st, s * w * .47, y + .95, 0, 0, -Math.atan2(1.9, w) * s); } }
  b.cyl(.16, .16, .9, M7.rust, 0, h + .1, .1, H); b.build(g);
  const wheel = g.userData.wheel = new THREE.Group(), wb = new Batch(); wheel.position.set(0, h + .1, .75); g.add(wheel);
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; wb.add(new THREE.BoxGeometry(.42, 1.15, .02), M7.tin, Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0, .5, 0, a - H); } for (const r of [.86, 1.86]) wb.add(new THREE.TorusGeometry(r, .025, 5, 32), st, 0, 0, 0); for (let i = 0; i < 8; i++) wb.box(1.9, .03, .03, st, Math.cos(i * PI / 4) * .95, Math.sin(i * PI / 4) * .95, .03, 0, 0, i * PI / 4); wb.cyl(.13, .13, .2, M7.rust, 0, 0, .04, H); wb.build(wheel);
  const tail = g.userData.tail = new THREE.Group(), tb = new Batch(); tail.position.set(0, h + .1, 0); tb.box(.04, .04, 2.0, st, 0, 0, -1.1); tb.box(.03, .75, 1.0, M7.tin, 0, .05, -2.2); tb.build(tail); g.add(tail); return g;
}
export { smooth };
