// passengers6.js — everybody aboard the Moonlight Rattler (Chapter Six). Each has their own outline, face, clothes and way of moving.
// They are built with makePerson (characters.js); `deco` adds what makes each one themselves, and `idle` keeps them moving.
import * as THREE from 'three';
import { makePerson, POSES } from './characters.js';
import { mat4, glowMat, additive, TEX } from './gfx.js';

const PI = Math.PI, H = PI / 2, SH = { kind: 'shiny', jitter: .05 }, SK = { kind: 'skin', jitter: .03 }, GL = { kind: 'gloss', jitter: .08 };
Object.assign(POSES, {
  sit: { legL: [-1.5, 0, .1], legR: [-1.5, 0, -.1], shinL: [1.45, 0, 0], shinR: [1.45, 0, 0], armL: [-.45, 0, .12], armR: [-.45, 0, -.12], foreL: [-.9, 0, 0], foreR: [-.9, 0, 0], bodyY: -.42 },
  sitUp: { legL: [-1.5, 0, .06], legR: [-1.2, 0, -.06], shinL: [1.5, 0, 0], shinR: [.5, 0, 0], armL: [-.35, 0, .2], armR: [-1.0, 0, -.1], foreL: [-.8, 0, 0], foreR: [-1.3, 0, 0], bodyY: -.42 },      // one foot up, teacup in hand
  sleepwalk: { armL: [-1.5, 0, -.06], armR: [-1.5, 0, .06], foreL: [-.06, 0, 0], foreR: [-.06, 0, 0], torso: [-.05, 0, 0] },
  stoop: { torso: [.2, 0, 0], head: [.05, 0, 0], armL: [.25, 0, .12], armR: [.25, 0, -.12], foreL: [-.9, 0, 0], foreR: [-.9, 0, 0] },
  cradle: { torso: [.25, 0, 0], armL: [-.8, 0, -.25], armR: [-.8, 0, .25], foreL: [-1.0, 0, -.3], foreR: [-1.0, 0, .3], head: [.25, 0, 0] },
  measure: { armL: [-1.5, 0, .55], armR: [-1.5, 0, -.55], foreL: [-.15, 0, 0], foreR: [-.15, 0, 0] },
  paint: { armR: [-1.2, 0, -.25], foreR: [-.7, 0, 0], armL: [-.5, 0, .25], foreL: [-1.5, 0, 0], torso: [.08, .1, 0] },
  tray: { armL: [-.55, 0, .18], foreL: [-1.45, 0, 0], armR: [-.05, 0, -.06], foreR: [-.2, 0, 0] },
  wave: { armR: [-2.75, 0, -.3], foreR: [-.25, 0, 0] },
  pull: { armL: [-1.35, 0, -.15], armR: [-1.25, 0, .15], foreL: [-.3, 0, 0], foreR: [-.35, 0, 0], torso: [-.32, 0, 0], legL: [-.45, 0, .1], legR: [.25, 0, -.1], shinL: [.2, 0, 0], shinR: [.1, 0, 0], bodyY: -.06 },
  packed: { legL: [-2.5, 0, .3], legR: [-2.5, 0, -.3], shinL: [2.5, 0, 0], shinR: [2.5, 0, 0], torso: [.9, 0, 0], armL: [-1.2, 0, -.6], armR: [-1.2, 0, .6], foreL: [-1.6, 0, 0], foreR: [-1.6, 0, 0], head: [-.6, 0, 0], bodyY: -1.1 },
  underDoor: { legL: [-2.3, 0, .5], legR: [-2.3, 0, -.5], shinL: [2.5, 0, 0], shinR: [2.5, 0, 0], torso: [.95, 0, 0], armL: [-2.0, 0, .35], foreL: [-.9, 0, 0], armR: [-.95, 0, -.1], foreR: [-.05, 0, 0], head: [-.7, .5, 0], bodyY: -1.12 },
  bow: { torso: [.7, 0, 0], armL: [.3, 0, .9], armR: [-.6, 0, -.3], head: [-.3, 0, 0] },
});

export const cheeks = (P, c, col = 0xd08a74) => { for (const sg of [1, -1]) P.head.sph(.24 * c.R, col, sg * .52 * c.R, c.headY - .3 * c.R, .68 * c.R, 1, .75, .4, SK); };
export const nose = (P, c, col, r, len, drop = .35, y = -.1) => P.head.add(new THREE.ConeGeometry(r * c.R, len * c.R, 9), col, mat4(0, c.headY + y * c.R, (.85 + len * .35) * c.R, H + drop), SK);
// a skirt that knows how to sit down: a long one for standing, and a lap that drapes over the knees for sitting (idle swaps them)
export const skirts = (P, c, pup, col, dark, r) => {
  const mk = (geos) => { const g = new THREE.Group(); for (const [geo, color, m] of geos) { const x = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .92, side: THREE.DoubleSide, bumpMap: TEX.fabric, bumpScale: 1 })); x.applyMatrix4(m); x.castShadow = true; g.add(x); } pup.J.hips.add(g); return g; };
  pup.stand = mk([[new THREE.LatheGeometry([[r * 1.45, -.86], [r * 1.25, -.5], [r, 0], [r * .9, .06]].map(v => new THREE.Vector2(...v)), 20), col, mat4(0, 0, 0, 0, 0, 0, 1, 1, .85)]]);
  pup.lap = mk([[new THREE.CapsuleGeometry(r * .62, .34, 5, 12), col, mat4(0, -.02, .24, H, 0, 0, 1.45, 1, .8)], [new THREE.CylinderGeometry(r * .86, r * .98, .4, 16, 1, true), dark, mat4(0, -.24, .43, .05, 0, 0, 1.05, 1, .62)], [new THREE.SphereGeometry(r, 14, 10), col, mat4(0, .0, .02, 0, 0, 0, 1, .7, .9)]]);
  pup.lap.visible = false; pup.extras.push(() => { const sit = pup.pose === POSES.sit || pup.pose === POSES.sitUp || pup.basePose === POSES.sit || pup.basePose === POSES.sitUp; pup.lap.visible = sit; pup.stand.visible = !sit; });
};
export const button = (P, c, col, r = .17, y = -.12) => P.head.sph(r * c.R, col, 0, c.headY + y * c.R, 1.0 * c.R, 1.1, .95, .9, SK);

const CAST = {
  // Mrs Claire: small, soft and round, in a rose cardigan; her ankle is bandaged, so she stays in her armchair or by the window
  cl: { s: .93, wide: 1.22, skin: 0xd8a888, coat: 0x9a5a62, coatD: 0x6a3a48, len: 0, hair: 0x8a6448, style: 'curly', scarf: 0xb89878, shoe: 'slipper', shoeC: 0x6a4a6a, legs: 0x6a5a6a, iris: 0x5a7a9a,
    deco(P, c, pup) { cheeks(P, c); button(P, c, 0xd89a80); const t = P.torso; skirts(P, c, pup, 0x6a5678, 0x4e3e5a, .27); t.box(.16, .5, .012, 0x7a6488, 0, .3, .176, -.05); for (const y of [.3, .16, .02]) t.sph(.022, 0xc89a4a, .05, y, .2, 1, 1, .6, SH); t.sph(.03, 0xc8a050, 0, .5, .16, 1, 1.2, .5, SH);
      P.head.sph(.45 * c.R, 0x8a6448, 0, c.headY + 1.15 * c.R, -.25 * c.R, 1.1, .85, 1, { jitter: .14 }); P.shinR.cyl(.075, .07, .2, 0xb8a890, 0, -.36, .01); P.shinR.cyl(.078, .078, .03, 0x9a8a72, 0, -.32, .01); } },
  // Miss Purl: as wide as she is tall, a bun with needles through it, and a scarf that has got out of hand
  pu: { s: .84, wide: 1.5, skin: 0xcfa284, coat: 0x4a4466, coatD: 0x2a2640, len: 0, hair: 0x6c6a72, style: 'bun', glasses: 0x9a7a3a, shoe: 'slipper', shoeC: 0x3a3450, iris: 0x7a8a6a,
    deco(P, c, pup) { const R = c.R, cy = c.headY, h = P.head, t = P.torso; skirts(P, c, pup, 0x3e3858, 0x2a2640, .33); cheeks(P, c, 0xc07868); button(P, c, 0xcf9080, .2); h.sph(.52 * R, 0x6c6a72, 0, cy + 1.25 * R, -.4 * R, 1.1, .95, 1.05, { jitter: .15 });
      for (const sg of [1, -1]) { h.cyl(.012, .012, 2.5 * R, 0xb88a4a, 0, cy + 1.3 * R, -.4 * R, .1, sg * 1.0); h.sph(.09 * R, 0x9a2a2a, sg * 1.02 * R, cy + 1.95 * R, -.42 * R); }
      t.sph(.3, 0x7a3a44, 0, .4, -.02, 1.02, .5, .78, { jitter: .2 }); for (let i = 0; i < 12; i++) t.box(.012, .07, .012, 0x9a5a5a, Math.sin(i / 12 * PI * 2) * .3, .27, Math.cos(i / 12 * PI * 2) * .23);
      // the knitting in her lap: stripes of grey, and hardly any red left
      const k = pup.knit = new THREE.Group(); k.position.set(0, .2, .5); k.rotation.x = -.5; pup.J.torso.add(k); const cols = [0x8a2a2a, 0x6a6a74, 0x9a9688, 0x6a6a74, 0x9a9688, 0x6a6a74];
      cols.forEach((col, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, .075, .05), new THREE.MeshStandardMaterial({ color: col, roughness: 1, map: TEX.wool })); m.position.y = -i * .075; k.add(m); });
      for (const sg of [1, -1]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .42, 5), new THREE.MeshStandardMaterial({ color: 0xc89a5a, roughness: .5 })); n.position.set(sg * .08, .1, .02); n.rotation.z = sg * .9; k.add(n); (pup.needles ||= []).push(n); } } },
  // Mr. Crake: tall, stooped and thin, in a long dark coat; hair like an old nest, a long nose, long pointed shoes
  ck: { s: 1.16, wide: .86, skin: 0xb0927a, coat: 0x2c3038, coatD: 0x14161c, len: .92, hair: 0x3a3a3e, style: 'curly', glasses: 0x4a4a52, shoe: 'point', shoeC: 0x121216, legs: 0x1a1a1e, iris: 0x8a8468,
    deco(P, c) { const R = c.R, cy = c.headY, h = P.head, t = P.torso; nose(P, c, 0xb0806a, .16, 1.05, .5); for (const [x, y, z, rz, rx] of [[.7, .9, -.2, -.7, 0], [-.8, .8, 0, .9, .2], [.2, 1.2, -.5, .1, -.6], [-.3, 1.25, .1, .4, .5], [.95, .3, -.3, -1.3, 0], [-1, .3, -.2, 1.3, 0]]) h.add(new THREE.ConeGeometry(.17 * R, .7 * R, 5), 0x3a3a3e, mat4(x * R, cy + y * R, z * R, rx, 0, rz), { jitter: .25 });
      h.box(.03 * R, .75 * R, .16 * R, 0x0e0e16, -.75 * R, cy + 1.15 * R, .25 * R, .2, 0, .5, GL);                                    // a black feather, stuck in his hair
      for (const sg of [1, -1]) { t.box(.075, .24, .016, 0x30343c, sg * .07, .5, .125, -.2, 0, sg * .3); t.box(.16, .2, .02, 0x1a1c22, sg * .1, .62, -.02, .1, sg * 1.2, sg * -.15); t.box(.16, .02, .05, 0x101216, sg * .11, .02, .17); } t.box(.05, .3, .012, 0x5a5a48, 0, .42, .15, -.1);
      t.tor(.075, .02, 0x5a5a48, 0, .6, .02, H, 0, 0); for (const [x, y] of [[.12, .3], [-.14, .1], [.08, -.2]]) t.box(.02, .1, .008, 0x0e0e16, x, y, .165, 0, 0, x * 5, GL); } },
  // Madame Vesper: a great hat, a veil to her elbows, a dress like a bell; she glides
  ve: { s: 1.1, wide: .92, skin: 0xb8a0a0, coat: 0x2e2038, coatD: 0x150d1c, len: 1, hair: 0x1a141e, style: 'bun', shoe: 'none', gloves: 0x1a141e, iris: 0x8a6ab0, c: { stride: 3, swing: .05, walk: 3 },
    deco(P, c, pup) { const R = c.R, cy = c.headY, h = P.head, t = P.torso; h.sph(.11 * R, 0x7a2a3a, 0, cy - .56 * R, .84 * R, 1.5, .6, .5, SK); nose(P, c, 0xb8a0a0, .11, .4, .3);
      t.lathe([[.52, -.98], [.44, -.86], [.3, -.45], [.16, -.02]], 0x2e2038, 0, 0, 0, .95, { bottom: 0x120a18 }); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; t.sph(.05, 0x1c1224, Math.sin(a) * .5, -.95, Math.cos(a) * .47, 1, .6, 1); }
      h.cyl(3.2 * R, 3.3 * R, .07 * R, 0x140e18, 0, cy + .82 * R, 0, -.1, .06, undefined, 28); h.cyl(.95 * R, 1.05 * R, .8 * R, 0x140e18, 0, cy + 1.2 * R, 0, -.1, .06, undefined, 18); h.cyl(1.08 * R, 1.08 * R, .2 * R, 0x5a3a6a, 0, cy + .96 * R, 0, -.1, .06, undefined, 18);
      for (const [x, z, s, col] of [[1.1, .7, .36, 0x4a2a58], [1.5, .3, .3, 0x6a3a4a], [.9, 1.1, .26, 0x3a3450]]) h.sph(s * R, col, x * R, cy + 1.1 * R, z * R, 1, .8, 1, { jitter: .3 }); h.add(new THREE.ConeGeometry(.1 * R, 1.9 * R, 5), 0x2a2030, mat4(1.4 * R, cy + 1.9 * R, -.3 * R, -.5, 0, -.6), GL);
      t.tor(.11, .012, 0xc8a840, 0, .57, .02, H - .2, 0, 0); for (const sg of [1, -1]) t.box(.03, .5, .008, 0xc8a840, sg * .075, .33, .155 + (sg > 0 ? .01 : 0), -.12, 0, sg * .05);                          // a tape measure round her neck
      const v = new THREE.Mesh(new THREE.CylinderGeometry(3.0 * R, 2.5 * R, 4.6 * R, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1022, transparent: true, opacity: .34, side: THREE.DoubleSide, roughness: 1, depthWrite: false, map: TEX.fabric })); v.position.y = cy - 1.45 * R; v.renderOrder = 4; pup.J.head.add(v); pup.veil = v; } },
  // Mr. Fold: all arms and legs, in stripes and patches; he lives in a suitcase
  fo: { s: .98, wide: .74, skin: 0xc0946c, coat: 0x8a4a2a, coatD: 0x5a2c1c, len: 0, hair: 0x8a4a1a, style: 'bald', legs: 0x3a5a5a, shoe: 'slipper', shoeC: 0x7a5a2a, iris: 0x4a8a8a, c: { hipY: 1.5, thigh: .77, shin: .72, upper: .52, fore: .5, stride: 1.9, walk: 2.6, shW: .15, neckY: .74, eyeH: 2.4, swing: .5 },
    deco(P, c) { const R = c.R, cy = c.headY, h = P.head, t = P.torso; h.cyl(.2 * R, .24 * R, 1.3 * R, 0xc0946c, 0, -.05, 0, 0, 0, SK); button(P, c, 0xc88058, .22); h.add(new THREE.ConeGeometry(.12 * R, .8 * R, 6), 0xa85a1a, mat4(0, cy + 1.35 * R, 0, -.2, 0, .25), { jitter: .2 }); h.tor(.44 * R, .045 * R, 0x6a2020, 0, cy - .36 * R, .72 * R, .15, 0, PI + .25, undefined, PI * .84);
      for (const [x, y, col] of [[.07, .3, 0x4a6a4a], [-.08, .12, 0xb08a3a], [.05, 0, 0x6a3a5a], [-.05, .42, 0x3a5a7a]]) t.box(.09, .09, .012, col, x, y, .135, 0, 0, x * 3); t.tor(.09, .03, 0xb08a3a, 0, .58, 0, H, 0, 0);
      for (const s of ['L', 'R']) { for (let i = 0; i < 7; i++) { P['leg' + s].cyl(.064, .064, .05, 0xa89a72, 0, -.06 - i * .105, 0); P['shin' + s].cyl(.053, .053, .045, 0xa89a72, 0, -.04 - i * .09, 0); } for (let i = 0; i < 4; i++) P['fore' + s].cyl(.05, .05, .04, 0xb08a3a, 0, -.06 - i * .1, 0); } } },
  // Miss Umber: short, in a smock covered in paint, with enormous spectacles and candles burning round the brim of her hat
  um: { s: .82, wide: 1.12, skin: 0x9a6a4a, coat: 0x6a5a40, coatD: 0x3e3426, len: .75, hair: 0x2a1a12, style: 'curly', shoe: 'boot', shoeC: 0x2a2018, legs: 0x3a3a30, iris: 0x7a5a2a,
    deco(P, c, pup) { const R = c.R, cy = c.headY, h = P.head, t = P.torso; button(P, c, 0x9a5a3e, .2); for (const sg of [1, -1]) { h.tor(.42 * R, .06 * R, 0x1c1814, sg * .43 * R, cy + .1 * R, 1.0 * R, 0, sg * .2, 0, SH); } h.box(.14 * R, .05 * R, .05 * R, 0x1c1814, 0, cy + .12 * R, 1.08 * R);
      h.cyl(1.75 * R, 1.8 * R, .1 * R, 0x4a3a20, 0, cy + .82 * R, 0, -.08, 0, { jitter: .2 }, 22); h.cyl(.85 * R, .98 * R, .65 * R, 0x4a3a20, 0, cy + 1.15 * R, 0, -.08, 0, { jitter: .2 }); h.cyl(1.0 * R, 1.0 * R, .14 * R, 0x7a2a1a, 0, cy + .95 * R, 0, -.08, 0);
      pup.flames = []; for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + .2, x = Math.sin(a) * 1.5 * R, z = Math.cos(a) * 1.5 * R, ht = (.3 + (i % 3) * .14) * R; h.cyl(.1 * R, .13 * R, ht, 0xb8a888, x, cy + .86 * R + ht / 2 - z * .08, z); const f = new THREE.Mesh(new THREE.ConeGeometry(.07 * R, .28 * R, 6), glowMat(0xf09030, 1.5)); f.position.set(x, cy + 1.0 * R + ht - z * .08, z); pup.J.head.add(f); pup.flames.push(f); }
      const cols = [0x8a2a2a, 0x2a5a7a, 0xb08a2a, 0x3a6a3a, 0x7a4a7a]; for (let i = 0; i < 22; i++) { const a = -1.1 + (i * .37 % 2.2), y = .45 - (i * .173 % .95), r = .2 + (y < 0 ? -y * .1 : 0); t.sph(.018 + (i % 3) * .009, cols[i % 5], Math.sin(a) * r, y, Math.cos(a) * r * .83, 1.2, 1, .4); }
      const br = P.foreR; br.cyl(.009, .009, .34, 0x9a7a4a, 0, -.34, .08, H - .3, 0); br.sph(.018, 0x8a2a2a, 0, -.29, .24, 1, 1, 1.8); } },
  // Mr. Drowse, the Sleepwalker: a great round nightshirt, a nightcap down to his waist, arms out in front
  dr: { s: 1.12, wide: 1.42, skin: 0xb89a8c, coat: 0x5e6a86, coatD: 0x3a4460, len: .74, hair: 0x5a4a3a, style: 'short', shoe: 'none', legs: 0xb08e80, iris: 0x7a9ab0, beard: undefined, c: { stride: 1.0, walk: 2, swing: .18, lid: .75, waddle: .1 },
    deco(P, c, pup) { const R = c.R, cy = c.headY, h = P.head, t = P.torso; h.sph(.62 * R, 0xb89a8c, 0, cy - .72 * R, .3 * R, 1.25, .7, .9, SK); button(P, c, 0xc07a6a, .26); for (const sg of [1, -1]) h.sph(.3 * R, 0x5a4a3a, sg * .3 * R, cy - .42 * R, .95 * R, 1.3, .5, .6, { jitter: .2 });
      for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; for (const [y, r, tl] of [[-.2, .286, .1], [-.44, .318, .16], [-.66, .352, .16]]) t.box(.026, .25, .01, 0x3e4866, Math.sin(a) * r, y, Math.cos(a) * r * .8, -tl, a, 0); } t.sph(.3, 0x5e6a86, 0, .08, .06, 1, 1, .85); t.tor(.1, .035, 0x7a849c, 0, .6, 0, H, 0, 0);
      h.add(new THREE.SphereGeometry(1.14 * R, 16, 9, 0, PI * 2, 0, 1.35), 0x7a3040, mat4(0, cy + .12 * R, -.02 * R, -.2)); h.tor(1.05 * R, .13 * R, 0x9a8a80, 0, cy + .4 * R, .03 * R, H - .2, 0, 0, { jitter: .2 });
      const cap = pup.nightcap = new THREE.Group(); cap.position.set(0, cy + 1.05 * R, -.25 * R); pup.J.head.add(cap); const mat = new THREE.MeshStandardMaterial({ color: 0x7a3040, roughness: .9 }); let par = cap; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.y = i ? .17 : 0; const r0 = (.62 - i * .11) * R, m = new THREE.Mesh(new THREE.CylinderGeometry(r0 * .8, r0, .19, 9), mat); m.position.y = .085; g.add(m); g.rotation.z = [.3, .95, .85, .6, .3][i]; par.add(g); par = g; (pup.capBits ||= []).push(g); }
      const pom = new THREE.Mesh(new THREE.SphereGeometry(.4 * R, 10, 8), new THREE.MeshStandardMaterial({ color: 0x9a8a80, roughness: 1 })); pom.position.y = .22; par.add(pom);
      for (const s of ['L', 'R']) { const S = P['shin' + s]; S.sph(.1, 0x8a7060, 0, -.42, .08, 1, .7, 1.7, { jitter: .2 }); S.sph(.035, 0x2a1a1a, 0, -.4, .25, 1.2, .9, .8); for (const sg of [1, -1]) S.sph(.05, 0x8a7060, sg * .045, -.33, .02, .5, 2.0, .3, { jitter: .2 }); } } },       // rabbit slippers
  // the steward: neat, plain and helpful
  py: { s: 1.0, wide: 1.1, skin: 0xd0a082, coat: 0x2e3f5c, coatD: 0x223048, len: .16, hair: 0x7a5c3c, style: 'short', gloves: 0xb8b0a0, legs: 0x26262e, shoe: 'none', iris: 0x6a7a80,
    deco(P, c) { const R = c.R, cy = c.headY, h = P.head, t = P.torso; cheeks(P, c, 0xc88a70); button(P, c, 0xcc9072, .16); for (const x of [-.5, -.2, .1, .4]) h.sph(.3 * R, 0x7a5c3c, x * R, cy + .82 * R, .5 * R, 1.1, .38, .7, { jitter: .1 });
      for (const sg of [1, -1]) { t.box(.06, .2, .012, 0x26364e, sg * .055, .47, .155, -.14, 0, sg * .35); for (const y of [.34, .2, .06]) t.sph(.016, 0xa8a8a0, sg * .07, y, .185, 1, 1, .6, SH); } t.box(.05, .035, .02, 0x1a1a20, 0, .575, .115); t.box(.11, .07, .01, 0xa09a8c, 0, .52, .125, -.2);
      const f = P.foreL; f.box(.1, .3, .07, 0xa09c90, 0, -.14, -.055, 0, 0, 0, { jitter: .04 });                                                       // a folded towel over his arm
      for (const s of ['L', 'R']) { const S = P['shin' + s]; S.sph(.066, 0x5a4a3c, 0, -.43, .015, 1.05, .72, 1.5); S.sph(.066, 0x5a4a3c, 0, -.435, .13, 1.0, .6, 2.0); S.tor(.052, .014, 0x7a6a54, 0, -.4, -.01, H, 0, 0); } } },   // felt slippers, as everybody wears on this train
  // Olivia: a mustard raincoat, a black bob, binoculars, red boots
  ol: { kid: true, s: 1.08, skin: 0x8a5a3e, coat: 0xa87c22, coatD: 0x74520f, len: .5, hair: 0x15121a, style: 'short', legs: 0x2a3448, shoe: 'welly', shoeC: 0x8a2420, iris: 0x4a2f1a,
    deco(P, c) { const R = c.R, cy = c.headY, h = P.head, t = P.torso, o = { bottom: 0x0a080c, jitter: .1 }; h.add(new THREE.SphereGeometry(1.1 * R, 18, 12, H + .95, PI * 2 - 1.9, 0, 2.15), 0x15121a, mat4(0, cy, 0), o); for (let i = -3; i <= 3; i++) h.sph(.2 * R, 0x15121a, i * .23 * R, cy + .58 * R, (.93 - Math.abs(i) * .07) * R, 1, 1.1, .4, o); button(P, c, 0x7a4a34, .13);
      t.box(.02, .42, .012, 0x5a4010, 0, .12, .15); t.add(new THREE.ConeGeometry(.14, .2, 12, 1, true), 0xa87c22, mat4(0, .4, -.1, 2.4)); t.tor(.17, .012, 0x3a2a1a, 0, .24, .04, H - .75, 0, 0); for (const sg of [1, -1]) { t.cyl(.032, .04, .1, 0x1a1a1e, sg * .04, .16, .19, .35, 0, GL); t.cyl(.034, .034, .012, 0xa88a4a, sg * .04, .115, .205, .35, 0, SH); }
      t.box(.05, .05, .012, 0x15121a, .09, .3, .14, 0, 0, .2); } },
  // the driver: very small, in blue overalls, with coal on her nose
  dt: { s: .74, wide: 1.0, skin: 0xb88a6c, coat: 0x34507a, coatD: 0x2a4266, len: 0, hair: 0x55535c, style: 'curly', scarf: 0x8a2a24, legs: 0x2e466c, shoe: 'boot', shoeC: 0x1a1614, gloves: 0x5a4028, iris: 0x4a7a5a, hat: 0x20283a, hatKind: 'cap', noHair: true,
    deco(P, c) { const R = c.R, cy = c.headY, h = P.head, t = P.torso; cheeks(P, c, 0xb86a54); button(P, c, 0xa86a54, .2); for (let i = 0; i < 9; i++) { const a = 1.2 + i / 8 * (PI * 2 - 2.4); h.sph(.26 * R, 0x55535c, Math.sin(a) * .92 * R, cy + .12 * R, Math.cos(a) * .9 * R, 1, 1, 1, { jitter: .2 }); } h.sph(.13 * R, 0x2a2422, .5 * R, cy - .1 * R, .78 * R, 1.2, .7, .4); h.sph(.1 * R, 0x2a2422, -.1 * R, cy - .02 * R, 1.13 * R, 1, .8, .4); t.box(.24, .3, .02, 0x2a4470, 0, .2, .18, -.03); for (const sg of [1, -1]) { t.box(.045, .36, .02, 0x2a4470, sg * .1, .42, .15, -.3); t.sph(.022, 0xb08a3c, sg * .1, .33, .19, 1, 1, .6, SH); } t.box(.1, .08, .02, 0x20365c, 0, .18, .195); t.cyl(.014, .014, .18, 0x8a8a90, .15, .05, .2, 0, .3, SH); } },
};
export const CAST6 = Object.keys(CAST);

// what each of them does with their hands and head when nobody is asking them anything (runs after the pose, every frame)
const IDLE = {
  pu: p => (dt, t) => { const k = Math.sin(t * 7); p.J.foreL.rotation.x += k * .1; p.J.foreR.rotation.x -= k * .1; if (p.needles) { p.needles[0].rotation.z = .9 + k * .14; p.needles[1].rotation.z = -.9 + k * .14; } },
  ck: p => (dt, t) => { const j = Math.floor(t * 1.4); p.J.head.rotation.z += Math.sin(j * 12.9) * .22; p.J.head.rotation.y += Math.sin(j * 7.3) * .25; },              // quick, tilting, like a bird
  ve: p => (dt, t) => { p.J.head.rotation.z += Math.sin(t * .4) * .16; if (p.veil) { p.veil.rotation.y = Math.sin(t * .5) * .1; p.veil.scale.x = 1 + Math.sin(t * .9) * .025; } },
  fo: p => (dt, t) => { p.J.armL.rotation.z += Math.sin(t * 1.1) * .16; p.J.armR.rotation.z += Math.cos(t * 1.3) * .16; p.J.torso.rotation.z += Math.sin(t * .8) * .14; p.J.head.rotation.z -= Math.sin(t * .8) * .2; },
  um: p => (dt, t) => { if (p.pose === POSES.paint) p.J.foreR.rotation.z += Math.sin(t * 3.1) * .25; p.flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 11 + i * 2) * .22; f.rotation.z = Math.sin(t * 6 + i) * .16; }); },
  dr: p => (dt, t) => { (p.capBits || []).forEach((g, i) => { g.rotation.x = Math.sin(t * 1.6 - i * .5) * .1; }); if (p.eyeOpen !== undefined && p.face.lids) p.face.lids[0].rotation.x = p.eyeOpen ? -.75 : p.lidNow; },
  cl: p => (dt, t) => { p.J.head.rotation.z += Math.sin(t * .7) * .06; },
  py: () => null, ol: p => (dt, t) => { p.J.head.rotation.y += Math.max(0, Math.sin(t * .5)) ** 8 * .5; }, dt: () => null,
};
export function makePassenger(key) {
  const p = makePerson(CAST[key]), f = IDLE[key](p); if (f) p.extras.push(f);
  if (key === 'um') { const g = p.glow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), additive({ map: TEX.glow, color: 0xe08830, opacity: .22 })); g.position.y = p.c.headY + .16; p.J.head.add(g); p.extras.push(() => { g.material.opacity = .19 + Math.sin(p.t * 9) * .03; }); }
  if (key === 'dr') { p.setFace('sleepy'); p.lid = p.c.lid; p.eyeOpen = false; p.setFace = () => {}; }
  p.key = key; return p;
}
// a person's shadow on frosted glass, a hand round a curtain, and other small pieces the story needs are in areas6.js
