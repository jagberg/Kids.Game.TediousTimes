// look.js — the art kit for the bonus chapters: scanned surfaces, soft edges, reflections taken from the room itself, and film settings.
// Chapters 1 to 7 never call any of this, so they look exactly as they always have.
// Surfaces are CC0 scans from polyhaven.com, in assets/b/<name>_{diff,nor,rough}.jpg.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mats } from './characters.js';
import { TEX, canvasTex } from './gfx.js';

const waits = [], loader = new THREE.TextureLoader(), SETS = {}, MATS = {};
const load = (file, srgb) => { let t; waits.push(new Promise(res => { t = loader.load('assets/b/' + file, res, undefined, () => { console.warn('missing texture', file); res(); }); })); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
export const surface = name => SETS[name] ||= { map: load(name + '_diff.jpg', true), normalMap: load(name + '_nor.jpg'), roughnessMap: load(name + '_rough.jpg') };
// A real surface. UVs are in metres when the geometry comes from rbox() or slab(); tile: how many metres one copy of the scan covers.
export function pbr(name, { color = 0xffffff, rough = 1, metal = 0, normal = 1, tile = 1, rot = 0, plain = false, key = '', ...more } = {}) {
  const id = [name, color, rough, metal, normal, tile, rot, plain, key].join(); if (MATS[id]) return MATS[id];
  const s = surface(name), fit = t => { if (tile === 1 && !rot) return t; const c = t.clone(); if (!t.image) c.version = 0; c.repeat.setScalar(1 / tile); c.rotation = rot; waits.push(Promise.all(waits.slice()).then(() => { c.image = t.image; c.needsUpdate = true; })); return c; };
  return MATS[id] = new THREE.MeshStandardMaterial({ map: plain ? null : fit(s.map), normalMap: fit(s.normalMap), roughnessMap: fit(s.roughnessMap), normalScale: new THREE.Vector2(normal, normal), color, roughness: rough, metalness: metal, ...more });
}
// In a chapter:  export const prepare = () => preload('snow_02', 'wood_table_001');   at most 8, each costs about 14 MB on the iPad's graphics chip
export const preload = (...names) => { names.forEach(surface); return Promise.all(waits); };

// Nothing real has a perfectly sharp edge. UVs in metres on every side.
export function rbox(w, h, d, r = .02, seg = 2) {
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const g = new RoundedBoxGeometry(w, h, d, seg, r), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i)); if (y >= x && y >= z) u.setXY(i, p.getX(i), p.getZ(i)); else if (x >= z) u.setXY(i, p.getZ(i), p.getY(i)); else u.setXY(i, p.getX(i), p.getY(i)); }
  return g;
}
export function slab(w, d, sx = 1, sz = 1) { const g = new THREE.PlaneGeometry(w, d, sx, sz); g.rotateX(-Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); return g; }
// the soft dark patch where something meets the floor (lay one under every piece of furniture)
export function contact(w, d, opacity = .55) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, d * 1.5), new THREE.MeshBasicMaterial({ map: TEX.blob, transparent: true, depthWrite: false, opacity, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = .006; return m; }

// Reflections and soft light from the place itself: photographs the area once from (x, y, z) and lights everything with it.
// Call at the end of enter(), after lights and materials are set. again: true after the light changes (day to night).
export function bakeEnv(G, area, [x, y, z] = [0, 1.5, 0], { k = .55, again = false, size = 128, hide = [] } = {}) {
  const S = G.scene; if (again && area.env) { area.env.dispose(); area.env = null; }
  if (!area.env) {
    const off = [...G.party, G.villain, ...G.npcs].map(p => p.root).concat(hide).filter(o => o.visible), rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.1, 90, rt), was = S.environment;
    for (const o of off) o.visible = false; const lit = G.rig.slots.map(s => s.l.intensity), sp = G.rig.spot.intensity; for (let i = 0; i < 60; i++) G.rig.update(x, z, .05);   // let the lamps reach full strength first
    S.environment = null; cc.position.set(x, y, z); S.add(cc); cc.update(G.renderer, S); S.remove(cc); S.environment = was; for (const o of off) o.visible = true;
    G.rig.slots.forEach((s, i) => { s.l.intensity = lit[i]; }); G.rig.spot.intensity = sp;
    const pm = new THREE.PMREMGenerator(G.renderer), out = pm.fromCubemap(rt.texture); area.env = out.texture; area.env.dispose = () => out.dispose(); pm.dispose(); rt.dispose();
  }
  S.environment = area.env; S.environmentIntensity = k;
}

// Film settings for a place. The old rooms bleach every white thing: keep bloom low and its threshold above 1, so only real lights glow.
export function film(G, { exposure = 1.2, bloom = .28, radius = .6, threshold = 1.15, tint = [1, 1, 1], drain = .04, vig = .75, heat = 0, grain = .45 } = {}) {
  G.renderer.toneMappingExposure = exposure; if (G.bloom) { G.bloom.strength = bloom; G.bloom.radius = radius; G.bloom.threshold = threshold; }
  const u = G.grade.uniforms; u.tint.value.set(...tint); u.drain.value = drain; u.vig.value = vig; u.heat.value = heat; u.grain.value = grain;
}

// The cast, dressed for close-ups: felted cloth that catches the light at its edges, softer skin, wet eyes.
export function polishCast(G) {
  const M = mats(); if (M.polished) return; const old = M.cloth, wool = surface('wool_boucle').normalMap.clone(); wool.repeat.set(5, 5); waits.push(Promise.all(waits.slice()).then(() => { wool.image = surface('wool_boucle').normalMap.image; wool.needsUpdate = true; }));
  M.cloth = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .92, side: THREE.DoubleSide, normalMap: wool, normalScale: new THREE.Vector2(1.1, 1.1), sheen: .6, sheenRoughness: .55, sheenColor: new THREE.Color(0xfff0e0), envMapIntensity: .8 }); M.polished = true;
  M.skin.roughness = .58; M.skin.emissiveIntensity = .07; M.shiny.roughness = .24; M.shiny.envMapIntensity = 1.4;
  const dress = o => { if (o.material === old) o.material = M.cloth; }; for (const p of [...G.party, G.villain, G.vane]) { p.root.traverse(dress); if (p.face?.eyeMat) { p.face.eyeMat.roughness = .04; p.face.eyeMat.envMapIntensity = 1.6; } }
  brushHair(G.malina, 'bun'); brushHair(G.louis, 'mop');
}

// ---------- hair ----------
// A lock: a flat, tapering strand of hair laid along a path. path(t) gives [direction from the middle of the head, distance from it].
export function lock(path, width, { seg = 12, thick = .42, root = 0x4a2814, tip = 0x7a4a28, taper = 1.4 } = {}) {
  const pos = [], uv = [], col = [], idx = [], N = 6, a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3(), s = new THREE.Vector3(), c0 = new THREE.Color(root), c1 = new THREE.Color(tip), c = new THREE.Color();
  const at = (k, out) => { const [d, r] = path(k); return out.copy(d).normalize().multiplyScalar(r); };
  for (let i = 0; i <= seg; i++) {
    const k = i / seg; at(k, a); at(Math.min(1, k + .02), b); if (k > .98) { b.copy(a); at(k - .02, t); t.subVectors(a, t); } else t.subVectors(b, a); t.normalize(); n.copy(a).normalize(); s.crossVectors(t, n).normalize(); n.crossVectors(s, t).normalize();
    const w = width * Math.min(1, .55 + k * 3) * Math.pow(1 - Math.pow(k, 3.2), 1 / taper) + width * .02; c.lerpColors(c0, c1, Math.sin(Math.min(1, k * 1.15) * Math.PI) * .8 + k * .2);
    for (let j = 0; j <= N; j++) { const q = j / N * Math.PI * 2, x = Math.cos(q) * w, y = Math.sin(q) * w * thick; pos.push(a.x + s.x * x + n.x * y, a.y + s.y * x + n.y * y, a.z + s.z * x + n.z * y); uv.push(j / N, k); const e = .72 + .28 * Math.abs(Math.sin(q)); col.push(c.r * e, c.g * e, c.b * e); }
    if (i) for (let j = 0; j < N; j++) { const p = (i - 1) * (N + 1) + j, q = i * (N + 1) + j; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
let hairM = null;
// Fine strands running from root to tip. Colours come from the locks themselves.
export const hairMat = () => hairM ||= (() => {
  const strands = canvasTex([128, 64], (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x++) { const v = 90 + Math.random() * 90 | 0; g.fillStyle = `rgba(${v},${v},${v},.8)`; g.fillRect(x, 0, 1, h); } }, { srgb: false }); strands.repeat.set(2, 1);
  return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, bumpMap: strands, bumpScale: 1.6, envMapIntensity: .9, side: THREE.DoubleSide });
})();
const dir = (az, th) => new THREE.Vector3(Math.sin(th) * Math.sin(az), Math.cos(th), Math.sin(th) * Math.cos(az));     // az 0 is the face, PI the back; th 0 is the top
export function brushHair(p, style) {
  if (!p || p.brushed) return; p.brushed = true; const { R, headY } = p.c, geos = []; let seed = 11; const r = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; }, PI = Math.PI;
  const lay = (d0, d1, w, lift, o) => { const q = new THREE.Vector3(); geos.push(lock(k => [q.copy(d0).lerp(d1, k).clone(), R * (1.085 + lift * Math.sin(k * PI) + (o?.flick || 0) * k * k)], w * R, o)); };
  // the old hair is part of the head's merged mesh: take out every triangle of it that isn't the face, and lay a scalp of the same colour underneath
  const shave = keep => { for (const m of p.J.head.children) { if (!m.isMesh || m.material !== mats().cloth) continue; const P = m.geometry.attributes.position, C = m.geometry.attributes.color, I = m.geometry.index.array, out = []; for (let i = 0; i < I.length; i += 3) { const a = I[i], x = P.getX(a) / R, y = (P.getY(a) - headY) / R, z = P.getZ(a) / R; if ((z > .72 && y < .42) || keep(x, y, z, C.getX(a), C.getY(a))) out.push(I[i], I[i + 1], I[i + 2]); } m.geometry.setIndex(out); } };
  const scalp = (hem, color) => { const pos = [], uv = [], col = [], idx = [], c = new THREE.Color(color), A = 40, B = 12; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const az = i / A * PI * 2 - PI, d = dir(az, hem(az) * j / B).multiplyScalar(1.06 * R); pos.push(d.x, d.y, d.z); uv.push(i / A * 6, j / B); col.push(c.r, c.g, c.b); if (i && j) { const q = i * (B + 1) + j, w = q - B - 1; idx.push(w - 1, w, q - 1, q - 1, w, q); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g); };
  if (style === 'bun') {
    shave((x, y, z, cr, cg) => cg > .3); scalp(az => { const a = Math.abs(az); return a < 1.1 ? .74 + a * .3 : Math.min(1.95, 1.07 + (a - 1.1) * 2.4); }, 0x4a2a16);
    { const strap = new THREE.Mesh(new THREE.TorusGeometry(1.135 * R, .05 * R, 8, 48, PI * 2 - 1.35).rotateZ(PI / 2 + .675), new THREE.MeshStandardMaterial({ color: 0x3a2010, roughness: .6 })); strap.position.set(0, headY + .4 * R, -.03 * R); strap.rotation.x = PI / 2 - .3; strap.scale.set(.96, 1, 1.5); strap.castShadow = true; p.J.head.add(strap); }
    const o = { root: 0x4a2a16, tip: 0x8a5630 }, knot = new THREE.Vector3(0, .84, -.54);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 26; i++) { const az = PI + (i / 25 - .5) * 4.05 + r(-.05, .05), back = Math.abs(az - PI) / 2.02; lay(knot, dir(az, 2.12 - back * .42 + r(-.05, .06) - pass * .3), r(.13, .17), .035 + pass * .03, { ...o, flick: pass ? 0 : r(0, .05) }); }          // back and sides, drawn up into the bun
    for (let i = 0; i < 15; i++) { const az = (i / 14 - .5) * 2.5; lay(knot, dir(az + r(-.05, .05), .8 + Math.abs(az) * .3 + r(-.04, .05)), r(.13, .17), .05, o); }                                     // over the crown to the forehead, under the goggles
    for (const s of [1, -1]) { geos.push(lock(k => [dir(s * (1.12 + k * .2), 1.0 + k * 1.0), R * (1.07 + .07 * Math.sin(k * PI))], .1 * R, o)); }                    // a loose strand in front of each ear
    const B = new THREE.Vector3(0, 1.0 * R, -.64 * R), up = new THREE.Vector3(0, .84, -.54).normalize(), sx = new THREE.Vector3(1, 0, 0), sy = new THREE.Vector3().crossVectors(up, sx);
    for (let i = 0; i < 9; i++) { const a0 = i * .7, tilt = r(-.35, .35), rad = r(.2, .33) * R, h = r(-.02, .2) * R; geos.push(lock(k => { const a = a0 + k * 4.6, rr = rad * (1 - k * .25), v = B.clone().addScaledVector(sx, Math.cos(a) * rr).addScaledVector(sy, Math.sin(a) * rr).addScaledVector(up, h + Math.sin(a + tilt * 4) * .07 * R + k * .05 * R); return [v, v.length()]; }, .13 * R, { ...o, seg: 18, thick: .6 })); }                                                            // the bun itself, wound round and round
  } else {
    const o = { root: 0x20140d, tip: 0x5a3c28, taper: 1.2 }, whorl = dir(PI - .4, .3), hem = az => { const f = Math.cos(az); return f > .35 ? 1.02 - (f - .35) * .18 : f > -.1 ? 1.62 : 1.98; };          // hem: how far down the hair comes, all the way round
    shave(() => false); scalp(az => hem(az) * .93, 0x20140d);
    for (let i = 0; i < 40; i++) { const az = i / 40 * PI * 2; lay(whorl, dir(az, hem(az)), r(.15, .19), .03, o); }                                                                            // the hair itself
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 30; i++) {                                                                                                                       // and what it does by itself
      const az = i / 30 * PI * 2 + pass * .1 + r(-.08, .08), th = hem(az), d0 = whorl.clone().lerp(dir(az, th), pass ? .12 : .34).normalize(), d1 = dir(az + r(.12, .34), th * r(pass ? .55 : .86, pass ? .8 : 1.04)); lay(d0, d1, r(.09, .13), r(.05, .1), { ...o, flick: r(.03, .16) }); }
    for (let i = 0; i < 7; i++) { const az = (i / 6 - .5) * 1.5; lay(dir(az - .35, .35), dir(az + .2, 1.06 + r(-.06, .08)), r(.12, .15), .12, { ...o, flick: r(.02, .08) }); }                  // a fringe nobody has ever managed to brush
  }
  const g = mergeGeometries(geos), m = new THREE.Mesh(g, hairMat()); m.position.y = headY; m.castShadow = true; p.J.head.add(m);
}
