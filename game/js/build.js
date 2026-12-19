// build.js — walls, doors, lamps, windows and furniture. Everything static goes through a Batch.
import * as THREE from 'three';
import { M, TEX, Batch, boxGeo, rand, rr, lightCone, lightPool, lightShaft, additive, textTex, glowMat } from './gfx.js';

const PI = Math.PI, H = PI / 2;
const std = o => new THREE.MeshStandardMaterial(o);

// ---------- collision boxes ----------
export function solid(solids, x0, z0, x1, z1, tall = true) {
  const s = { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), tall, on: true };
  solids.push(s); return s;
}
export function solidRect(solids, x, z, w, d, ry = 0, tall = false) {
  const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hw = (c * w + s * d) / 2, hd = (s * w + c * d) / 2;
  return solid(solids, x - hw, z - hd, x + hw, z + hd, tall);
}

// ---------- walls ----------
// A wall runs along 'x' (at fixed z = at) or along 'z' (at fixed x = at). inward = +1/-1: which side the room is on.
export function wall(b, solids, axis, at, a0, a1, inward, h, openings = [], st = {}) {
  const { low = M.tile, high = M.plaster, wains = 1.3, t = .3, trim = M.woodDark, tl = 1.5, th = 3, cornice = true } = st;
  const put = (len, hh, tt, mat, along, y, across, tile) => axis === 'x'
    ? b.box(len, hh, tt, mat, along, y, across, 0, 0, 0, tile) : b.box(tt, hh, len, mat, across, y, along, 0, 0, 0, tile);
  const seg = (s0, s1) => {
    const len = s1 - s0, mid = (s0 + s1) / 2, ac = at - inward * t / 2;
    if (len <= .001) return;
    if (low) { put(len, wains, t, low, mid, wains / 2, ac, tl); put(len, h - wains, t, high, mid, wains + (h - wains) / 2, ac, th); }
    else put(len, h, t, high, mid, h / 2, ac, th);
    put(len, .16, .05, trim, mid, .08, at + inward * .025, 1.5);
    if (low) put(len, .07, .06, trim, mid, wains + .02, at + inward * .03, 1.5);
    if (cornice) put(len, .14, .1, trim, mid, h - .07, at + inward * .05, 1.5);
    if (axis === 'x') solid(solids, s0, at - inward * t, s1, at); else solid(solids, at - inward * t, s0, at, s1);
  };
  let cur = a0;
  for (const o of [...openings].sort((p, q) => p.c - q.c)) {
    seg(cur, o.c - o.w / 2);
    put(o.w, h - o.h, t, high, o.c, o.h + (h - o.h) / 2, at - inward * t / 2, th);            // lintel
    // door frame
    for (const s of [-1, 1]) put(.1, o.h, t + .08, trim, o.c + s * (o.w / 2 + .03), o.h / 2, at - inward * t / 2, 1.5);
    put(o.w + .26, .12, t + .08, trim, o.c, o.h + .05, at - inward * t / 2, 1.5);
    cur = o.c + o.w / 2;
  }
  seg(cur, a1);
}

// ---------- doors ----------
// Leaf hinged at local x=0, extending +x, thickness along z.
export function doorParts(b, w, h, { mat = M.doorPaint, win = 'port', glow = 0x6b7a4a } = {}) {
  b.box(w, h, .05, mat, w / 2, h / 2, 0, 0, 0, 0, 1.2);
  for (const z of [-.03, .03]) {
    b.box(w * .72, h * .3, .012, mat, w / 2, h * .22, z, 0, 0, 0, .9);
    if (win !== 'port' && win !== 'rect') b.box(w * .72, h * .34, .012, mat, w / 2, h * .7, z, 0, 0, 0, .9);
    b.box(w - .04, .22, .008, M.brass, w / 2, .13, z);                                        // kick plate
    b.box(.07, .26, .012, M.brass, w - .11, 1.08, z);                                         // push plate
    b.sph(.035, M.brass, w - .11, 1.0, z + Math.sign(z) * .04);
  }
  if (win === 'port') {
    b.add(new THREE.TorusGeometry(.19, .025, 8, 20), M.brass, w / 2, h * .7, .03);
    b.add(new THREE.TorusGeometry(.19, .025, 8, 20), M.brass, w / 2, h * .7, -.03);
    b.add(new THREE.CylinderGeometry(.185, .185, .056, 20), glowMat(glow, .9), w / 2, h * .7, 0, H);
  } else if (win === 'rect') {
    b.box(w * .5, h * .26, .056, glowMat(glow, .9), w / 2, h * .72, 0);
    for (const s of [-1, 1]) b.box(.03, h * .26, .07, mat, w / 2 + s * w * .25, h * .72, 0);
    for (const s of [-1, 1]) b.box(w * .5 + .06, .03, .07, mat, w / 2, h * .72 + s * h * .13, 0);
  }
}
export function doorLeaf(w, h, opts) {
  const g = new THREE.Group(), b = new Batch(); doorParts(b, w, h, opts); b.build(g); return g;
}
export function sign(text, w, h, opts = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: textTex(text, opts), roughness: .6 }));
  return m;
}

// ---------- lamps ----------
const shadeGeo = new THREE.LatheGeometry([[.03, .14], [.07, .11], [.27, 0], [.285, -.03]].map(p => new THREE.Vector2(...p)), 20);
const shadeMat = () => M.shade || (M.shade = std({ color: 0x35584a, roughness: .35, metalness: .3, side: THREE.DoubleSide, emissive: 0x554422, emissiveIntensity: .35 }));
export function pendant(area, b, x, z, h, { color = 0xffd9a8, intensity = 18, drop = 1.0, real = true, dist = 14, coneR = 1.9 } = {}) {
  const y = h - drop;
  b.cyl(.012, .012, drop, M.dark, x, h - drop / 2, z, 0, 0, 5);
  b.add(shadeGeo, shadeMat(), x, y, z);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), M.bulb.clone()); bulb.position.set(x, y - .03, z);
  const cone = lightCone(color, coneR, y - .05, .1); cone.position.set(x, y - .02, z);
  const pool = lightPool(color, coneR * 1.25, .2); pool.position.set(x, .02, z);
  area.group.add(bulb, cone, pool);
  const def = real ? { x, y: y - .35, z, color, intensity, dist } : null;
  if (def) area.lights.push(def);
  const base = bulb.material.color.clone();
  return {
    def, x, z, set(k) {
      if (def) def.mult = k; bulb.material.color.copy(base).multiplyScalar(.08 + .92 * k);
      cone.material.opacity = .1 * k; pool.material.opacity = .2 * k;
    },
  };
}
export function bareBulb(area, b, x, y, z, ceil, { color = 0xffd9a8, intensity = 0, dist = 9 } = {}) {
  b.cyl(.008, .008, ceil - y, M.dark, x, (ceil + y) / 2, z, 0, 0, 5);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), M.bulb.clone()); bulb.position.set(x, y, z);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), additive({ map: TEX.glow, color, opacity: .35 }));
  halo.position.copy(bulb.position); halo.userData.billboard = true;
  area.group.add(bulb, halo); area.billboards.push(halo);
  const def = intensity ? { x, y: y - .1, z, color, intensity, dist } : null; if (def) area.lights.push(def);
  const base = bulb.material.color.clone();
  return { def, set(k) { if (def) def.mult = k; bulb.material.color.copy(base).multiplyScalar(.08 + .92 * k); halo.material.opacity = .35 * k; } };
}

// ---------- windows (a glowing recessed pane, a moonbeam and a patch of light on the floor) ----------
const MOON = 0x9dbcff;
export function windowUnit(area, b, x, z, ry, { w = 1.5, h = 2.3, sill = 1.05, tilt = .85, shaft = true } = {}) {
  const p = b.sub(x, 0, z, ry);
  p.add(new THREE.PlaneGeometry(w, h), M.window, 0, sill + h / 2, .015);
  const fm = M.enamel;
  for (const s of [-1, 1]) p.box(.1, h + .2, .12, fm, s * (w / 2 + .05), sill + h / 2, .03);
  p.box(w + .2, .1, .12, fm, 0, sill + h + .05, .03); p.box(w + .34, .07, .22, fm, 0, sill - .03, .07);
  p.box(.045, h, .06, fm, 0, sill + h / 2, .03);
  for (const k of [1 / 3, 2 / 3]) p.box(w, .045, .06, fm, 0, sill + h * k, .03);
  if (!shaft) return;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  const top = sill + h * .55, len = top / Math.cos(tilt);
  const sh = lightShaft(MOON, w * .95, len, .17); sh.position.set(0, top + .5, .1); sh.rotation.x = -tilt; g.add(sh);
  const reach = Math.tan(tilt);
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.1, h * reach * .9), additive({ map: TEX.windowPatch, color: MOON, opacity: .5 }));
  patch.rotation.x = -H; patch.position.set(0, .025, (sill + h / 2) * reach * .82); g.add(patch);
  area.group.add(g); area.moon.push(sh.children[0].material, sh.children[1].material, patch.material);
}

// ---------- furniture ----------
export function gurney(b, solids, x, z, ry = 0) {
  const p = b.sub(x, 0, z, ry);
  for (const sx of [-.3, .3]) for (const sz of [-.8, .8]) {
    p.cyl(.02, .02, .7, M.chrome, sx, .43, sz); p.cyl(.06, .06, .04, M.rubber, sx, .06, sz, 0, H);
  }
  for (const sx of [-.3, .3]) p.cyl(.015, .015, 1.6, M.chrome, sx, .28, 0, H);
  p.box(.72, .04, 1.9, M.iron, 0, .79, 0); p.box(.68, .1, 1.84, M.ticking, 0, .86, 0);
  p.box(.7, .035, 1.15, M.sheet, 0, .925, .32); p.sph(.2, M.sheet, 0, .95, -.66, 1.1, .35, .75);
  p.cyl(.015, .015, .72, M.chrome, 0, .98, -.97, 0, H);
  solidRect(solids, x, z, .76, 1.95, ry);
}
export function dripStand(b, x, z) {
  b.cyl(.016, .016, 1.9, M.chrome, x, .95, z);
  for (let i = 0; i < 4; i++) b.cyl(.012, .012, .5, M.chrome, x + Math.cos(i * H) * .12, .03, z + Math.sin(i * H) * .12, H, 0, 6, -i * H);
  b.cyl(.01, .01, .3, M.chrome, x, 1.88, z, 0, H);
  b.box(.14, .22, .05, M.glass, x + .12, 1.72, z); b.cyl(.004, .004, .7, M.glass, x + .12, 1.28, z);
}
export function wheelchair() {
  const g = new THREE.Group(), b = new Batch();
  b.box(.46, .05, .42, M.leather, 0, .5, 0); b.box(.46, .5, .04, M.leather, 0, .8, -.22, 0, -.12);
  for (const s of [-1, 1]) {
    b.add(new THREE.TorusGeometry(.3, .022, 8, 24), M.rubber, s * .28, .32, -.08, 0, H);
    b.add(new THREE.TorusGeometry(.26, .01, 6, 24), M.chrome, s * .31, .32, -.08, 0, H);
    for (let i = 0; i < 4; i++) b.cyl(.006, .006, .58, M.chrome, s * .28, .32, -.08, i * PI / 4, 0, 5);
    b.cyl(.07, .07, .03, M.rubber, s * .22, .07, .34, 0, H);
    b.cyl(.012, .012, .45, M.chrome, s * .22, .3, .3); b.box(.12, .02, .16, M.iron, s * .16, .14, .44);
    b.box(.04, .03, .36, M.wood, s * .25, .7, -.02); b.cyl(.012, .012, .22, M.chrome, s * .25, .6, .14);
    b.cyl(.014, .014, .35, M.chrome, s * .22, 1.02, -.27, -.25); b.cyl(.02, .02, .1, M.rubber, s * .22, 1.16, -.34, H);
  }
  b.build(g); return g;
}
export function radiator(b, x, z, ry) {
  const p = b.sub(x, 0, z, ry);
  for (let i = 0; i < 9; i++) { p.box(.06, .62, .13, M.enamel, (i - 4) * .09, .45, .1); p.sph(.035, M.enamel, (i - 4) * .09, .77, .1, 1, .7, 1.8); }
  p.cyl(.02, .02, .9, M.iron, 0, .16, .1, 0, H); p.cyl(.02, .02, .3, M.iron, .44, .08, .1);
}
export function bench(b, solids, x, z, ry) {
  const p = b.sub(x, 0, z, ry);
  p.box(1.6, .05, .4, M.wood, 0, .46, 0, 0, 0, 0, 1); p.box(1.6, .32, .04, M.wood, 0, .82, -.2, 0, -.1, 0, 1);
  for (const s of [-.7, .7]) { p.box(.04, .46, .36, M.iron, s, .23, 0); p.box(.04, .5, .04, M.iron, s, .7, -.2); }
  solidRect(solids, x, z, 1.6, .45, ry);
}
export function framed(b, x, y, z, ry, w, h, mat) {
  const p = b.sub(x, y, z, ry);
  p.box(w + .12, h + .12, .04, M.woodDark, 0, 0, .02); p.add(new THREE.PlaneGeometry(w, h), mat, 0, 0, .045);
}
export function papers(b, x0, z0, x1, z1, n) {
  for (let i = 0; i < n; i++) b.add(new THREE.PlaneGeometry(.21, .3), M.paper, rr(x0, x1), .006 + i * .0004, rr(z0, z1), -H, 0, rand() * 6.3);
}
export function crate(b, solids, x, z, ry, s = 1, label) {
  const p = b.sub(x, 0, z, ry, s);
  p.box(1, .9, .8, M.wood, 0, .45, 0, 0, 0, 0, .8);
  for (const y of [.08, .82]) { p.box(1.04, .1, .84, M.woodDark, 0, y, 0, 0, 0, 0, .8); }
  for (const sx of [-.48, .48]) p.box(.08, .9, .84, M.woodDark, sx, .45, 0, 0, 0, 0, .8);
  solidRect(solids, x, z, 1.04 * s, .84 * s, ry);
  if (label) { const m = sign(label, .7 * s, .35 * s, { bg: '#b89a6a', fg: '#2a1a0a', border: null, font: 'bold 40px Georgia', w: 512, h: 256 }); return [m, p]; }
}
export function trolley(b, solids, x, z, ry) {
  const p = b.sub(x, 0, z, ry);
  for (const sx of [-.3, .3]) for (const sz of [-.2, .2]) { p.cyl(.015, .015, .8, M.chrome, sx, .44, sz); p.cyl(.04, .04, .03, M.rubber, sx, .04, sz, 0, H); }
  p.box(.66, .025, .46, M.chrome, 0, .82, 0); p.box(.66, .025, .46, M.chrome, 0, .3, 0);
  p.cyl(.05, .04, .16, M.glass, -.18, .92, .05); p.cyl(.035, .035, .2, M.glass, -.05, .94, -.08); p.box(.26, .03, .16, M.enamel, .15, .85, 0);
  solidRect(solids, x, z, .7, .5, ry);
}
// Iron hospital bed. Head at local x=0 (against the wall), foot at x=2.1.
export function bed(area, b, x, z, ry, number) {
  const p = b.sub(x, 0, z, ry), fr = M.enamel;
  for (const [fx, fh] of [[.04, 1.35], [2.08, .95]]) {
    for (const s of [-.48, .48]) { p.cyl(.03, .03, fh, fr, fx, fh / 2, s); p.sph(.045, M.brass, fx, fh + .02, s); p.cyl(.035, .035, .05, M.rubber, fx, .03, s); }
    p.cyl(.022, .022, .96, fr, fx, fh - .06, 0, H); p.cyl(.018, .018, .96, fr, fx, fh * .52, 0, H);
    for (let i = -2; i <= 2; i++) p.cyl(.01, .01, fh * .42, fr, fx, fh * .73, i * .16, 0, 0, 6);
  }
  for (const s of [-.48, .48]) p.box(2.04, .06, .035, M.iron, 1.06, .42, s);
  p.box(1.98, .2, .92, M.ticking, 1.06, .55, 0, 0, 0, 0, .9);
  p.box(1.32, .07, .99, M.wool, 1.4, .675, 0, 0, 0, 0, 1.3);
  for (const s of [-.5, .5]) p.box(1.32, .26, .02, M.wool, 1.4, .56, s, 0, 0, 0, 1.3);
  p.box(.24, .085, .99, M.sheet, .64, .675, 0, 0, 0, 0, .5);
  p.sph(.25, M.sheet, .32, .72, 0, 1, .36, 1.45, 14);
  solidRect(area.solids, x + Math.cos(ry) * 1.05, z - Math.sin(ry) * 1.05, 2.15, 1.02, ry);
  if (number) {
    const m = sign(String(number), .2, .16, { w: 128, h: 96, font: 'bold 64px Georgia', bg: '#ded7bd' });
    m.position.set(x + Math.cos(ry) * 2.13, .7, z - Math.sin(ry) * 2.13); m.rotation.y = ry + H; area.group.add(m);
  }
}
export function bedside(b, solids, x, z, ry) {
  const p = b.sub(x, 0, z, ry);
  p.box(.44, .62, .4, M.wood, 0, .31, 0, 0, 0, 0, .8); p.box(.48, .03, .44, M.woodDark, 0, .635, 0);
  p.box(.36, .16, .01, M.woodDark, 0, .48, .2); p.sph(.02, M.brass, 0, .48, .22);
  p.cyl(.03, .035, .12, M.glass, .1, .71, 0); p.cyl(.04, .035, .07, M.enamel, -.1, .685, .05);
  solidRect(solids, x, z, .48, .44, ry);
}
// A block of filing cabinets (one maze cell). `faces` = which sides are visible: [+x, -x, +z, -z].
export function cabinetBlock(b, x, z, s, h, faces) {
  const n = Math.round(s / .55);
  const face = (ry) => {
    const g = new THREE.PlaneGeometry(s, h), uv = g.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) * n);
    g.translate(0, h / 2, s / 2); b.add(g, M.cabinet, x, 0, z, 0, ry);
  };
  if (faces[0]) face(H); if (faces[1]) face(-H); if (faces[2]) face(0); if (faces[3]) face(PI);
  b.slab(x - s / 2, z - s / 2, x + s / 2, z + s / 2, h, M.cabMetal, 1.2);
  // clutter on top
  const k = rand();
  if (k < .5) b.box(rr(.3, .6), rr(.15, .3), rr(.25, .4), M.card, x + rr(-.5, .5), h + .12, z + rr(-.5, .5), rand() * 3);
  if (k > .3 && k < .8) for (let i = 0; i < 4; i++) b.box(.24, .012, .32, M.sheet, x + rr(-.6, .6), h + .01 + i * .012, z + rr(-.6, .6), rand() * 3);
}
export function cobweb(area, x, y, z, ry, s = 1.2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), M.web); m.geometry.translate(s / 2, -s / 2, 0);
  m.position.set(x, y, z); m.rotation.set(0, ry, 0); m.scale.y = 1; area.group.add(m);
}
export function pipeRun(b, axis, x, y, z, len, r = .045) {
  if (axis === 'z') { b.cyl(r, r, len, M.iron, x, y, z, H, 0, 8); for (let k = -len / 2 + 1; k < len / 2; k += 3.5) b.box(r * 3, .03, .05, M.iron, x, y + r, z + k); }
  else { b.cyl(r, r, len, M.iron, x, y, z, 0, H, 8); for (let k = -len / 2 + 1; k < len / 2; k += 3.5) b.box(.05, .03, r * 3, M.iron, x + k, y + r, z); }
}
// Privacy curtain on a rail: a pleated cloth that sways. Returns {mesh, update(t), solid-free}.
export function curtain(area, x, z, ry, w, { h = 2.0, top = 2.15, color = 0xffffff } = {}) {
  const seg = Math.max(8, Math.round(w * 10)), g = new THREE.PlaneGeometry(w, h, seg, 4);
  const base = g.attributes.position.array.slice();
  const mat = std({ map: TEX.curtain, color, roughness: .95, side: THREE.DoubleSide });
  const m = new THREE.Mesh(g, mat); m.position.set(x, top - h / 2, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true;
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, w + .1, 6), M.chrome); rail.rotation.z = H; rail.position.set(x, top + .02, z); rail.rotation.y = ry;
  area.group.add(m, rail);
  const ph = rand() * 6;
  const c = {
    mesh: m, gust: 0, open: 1,
    update(t) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const bx = base[i * 3], by = base[i * 3 + 1], hang = (.5 - by / h);       // 0 at the rail, 1 at the hem
        const fold = Math.sin(bx * 16) * .05;
        p.setZ(i, fold + Math.sin(t * 1.3 + bx * 2.2 + ph) * (.03 + .16 * c.gust) * hang + Math.sin(t * .7 + ph) * .04 * hang);
        p.setX(i, (bx + w / 2) * c.open - w / 2);
      }
      p.needsUpdate = true; g.computeVertexNormals();
      c.gust *= .985;
    },
  };
  return c;
}
