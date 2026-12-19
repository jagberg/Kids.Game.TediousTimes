// gfx.js — textures, materials, static-geometry batching, light pool and cheap "film" effects.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------- deterministic random (so the hospital looks the same every visit) ----------
let seed = 20261;
export function rand() {
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
export const rr = (a, b) => a + rand() * (b - a);
export const reseed = s => { seed = s; };
export const clamp = THREE.MathUtils.clamp;
export const lerp = THREE.MathUtils.lerp;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- canvas textures ----------
export function canvasTex(size, draw, { srgb = true, repeat = true, aniso = 4 } = {}) {
  const [w, h] = Array.isArray(size) ? size : [size, size];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}
function speckle(g, w, h, n, rgb, a, r = .1) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${rgb},${rand() * a})`;
    g.beginPath(); g.arc(rand() * w, rand() * h, rand() * w * r + 1, 0, 7); g.fill();
  }
}
function noise(g, w, h, amt) {
  const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const n = (rand() - .5) * amt; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
  g.putImageData(d, 0, 0);
}

export const TEX = {};
const FILES = { // [file, isColour]  — CC0 scans from polyhaven.com
  floor: ['floor_tiles_06_diff.jpg', 1], floorN: ['floor_tiles_06_nor.jpg', 0],
  plaster: ['blue_plaster_weathered_diff.jpg', 1], plasterN: ['blue_plaster_weathered_nor.jpg', 0],
  tile: ['long_white_tiles_diff.jpg', 1], tileN: ['long_white_tiles_nor.jpg', 0],
  peel: ['peeling_painted_wall_diff.jpg', 1], peelN: ['peeling_painted_wall_nor.jpg', 0],
  planks: ['dark_wooden_planks_diff.jpg', 1], planksN: ['dark_wooden_planks_nor.jpg', 0],
  wood: ['dark_wood_diff.jpg', 1], rust: ['green_metal_rust_diff.jpg', 1],
};
export function loadTextures(onProgress) {
  const loader = new THREE.TextureLoader();
  let done = 0; const total = Object.keys(FILES).length;
  return Promise.all(Object.entries(FILES).map(([k, [file, colour]]) => new Promise(res => {
    const finish = t => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
      if (colour) t.colorSpace = THREE.SRGBColorSpace;
      TEX[k] = t; onProgress?.(++done / total); res();
    };
    // If a scan fails to load, fall back to a flat tone so the game still runs.
    loader.load('assets/' + file, finish, undefined, () => finish(canvasTex(8, (g, w) => {
      g.fillStyle = colour ? '#8a9488' : '#8080ff'; g.fillRect(0, 0, w, w);
    }, { srgb: !!colour })));
  })));
}

export function textTex(lines, { w = 512, h = 128, bg = '#e9e2c9', fg = '#1d1a14', font = 'bold 54px Georgia', border = '#3a2a1a', grime = true, align = 'center' } = {}) {
  return canvasTex([w, h], g => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(4, h * .05); g.strokeRect(g.lineWidth, g.lineWidth, w - g.lineWidth * 2, h - g.lineWidth * 2); }
    g.fillStyle = fg; g.textAlign = align; g.textBaseline = 'middle';
    lines = [].concat(lines);
    lines.forEach((l, i) => {
      const [txt, f] = Array.isArray(l) ? l : [l, font];
      g.font = f; g.fillText(txt, align === 'center' ? w / 2 : h * .15, h * (i + .5) / lines.length + 2);
    });
    if (grime) speckle(g, w, h, 30, '70,60,30', .12, .08);
  }, { repeat: false });
}

function buildProceduralTextures() {
  TEX.blob = canvasTex(128, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(0,0,0,.8)'); gr.addColorStop(.6, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  }, { repeat: false });
  TEX.glow = canvasTex(128, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  }, { repeat: false });
  TEX.shaft = canvasTex([64, 256], (g, w, h) => { // bright at the top (v=1), fading down, soft at the sides
    const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / (w - 1), v = y / (h - 1);
      const a = Math.pow(1 - v, 1.3) * Math.pow(Math.sin(u * Math.PI), 1.5) * (.75 + .25 * Math.sin(u * 23) * Math.sin(u * 7));
      const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255;
    }
    g.putImageData(im, 0, 0);
  }, { repeat: false });
  TEX.ceiling = canvasTex(512, (g, s) => {
    g.fillStyle = '#8e9486'; g.fillRect(0, 0, s, s);
    speckle(g, s, s, 160, '60,62,40', .16); speckle(g, s, s, 40, '40,30,10', .2, .05);
    g.strokeStyle = 'rgba(30,30,20,.25)'; g.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) { // cracks
      let x = rand() * s, y = rand() * s; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 9; k++) { x += rr(-30, 30); y += rr(-30, 30); g.lineTo(x, y); } g.stroke();
    }
    noise(g, s, s, 14);
  });
  TEX.fabric = canvasTex(256, (g, s) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 2) { g.fillStyle = `rgba(0,0,0,${.04 + rand() * .05})`; g.fillRect(i, 0, 1, s); g.fillRect(0, i, s, 1); }
    speckle(g, s, s, 40, '90,80,50', .08);
  });
  TEX.ticking = canvasTex(256, (g, s) => { // striped mattress
    g.fillStyle = '#d8d2c2'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 32) { g.fillStyle = '#5f6f86'; g.fillRect(i + 6, 0, 5, s); g.fillRect(i + 14, 0, 2, s); }
    speckle(g, s, s, 60, '80,60,30', .14); noise(g, s, s, 12);
  });
  TEX.wool = canvasTex(256, (g, s) => {
    g.fillStyle = '#7d8c7c'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${rand() < .5 ? '40,50,40' : '170,180,160'},.18)`; g.beginPath(); const x = rand() * s, y = rand() * s; g.moveTo(x, y); g.lineTo(x + rr(-5, 5), y + rr(-5, 5)); g.stroke(); }
    g.fillStyle = 'rgba(160,40,40,.55)'; g.fillRect(0, s * .1, s, 10); g.fillRect(0, s * .1 + 16, s, 4);
  });
  TEX.curtain = canvasTex(256, (g, s) => {
    g.fillStyle = '#b9c2ad'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 4) { g.fillStyle = `rgba(0,0,0,${.03 + .03 * Math.sin(i * .3)})`; g.fillRect(i, 0, 2, s); }
    speckle(g, s, s, 50, '70,70,40', .12); noise(g, s, s, 10);
  });
  TEX.knit = canvasTex(128, (g, s) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2;
    for (let y = 0; y < s; y += 8) for (let x = 0; x < s; x += 8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 7); g.lineTo(x + 8, y); g.stroke(); }
  });
  TEX.paper = canvasTex([128, 160], (g, w, h) => {
    g.fillStyle = '#e4dcc4'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,40,60,.55)';
    for (let y = 22; y < h - 14; y += 11) g.fillRect(12, y, rr(50, 100), 2.5);
    g.fillStyle = 'rgba(120,30,30,.7)'; g.fillRect(12, 9, 60, 6); speckle(g, w, h, 12, '90,70,30', .2, .12);
  }, { repeat: false });
  // Filing cabinets: one cabinet column (4 drawers) per repeat, painted over the rusty-green scan.
  const cab = (g, w, h, bump) => {
    if (bump) { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); }
    else {
      const img = TEX.rust.image; if (img && img.width) g.drawImage(img, 0, 0, w, h); else { g.fillStyle = '#56644a'; g.fillRect(0, 0, w, h); }
      g.fillStyle = 'rgba(20,30,10,.12)'; g.fillRect(0, 0, w, h);
    }
    const dh = h / 4;
    for (let i = 0; i < 4; i++) {
      const y = i * dh;
      g.strokeStyle = bump ? '#202020' : 'rgba(10,14,8,.85)'; g.lineWidth = 5; g.strokeRect(5, y + 5, w - 10, dh - 10);
      g.fillStyle = bump ? '#a0a0a0' : 'rgba(255,255,240,.07)'; g.fillRect(9, y + 9, w - 18, 5);
      g.fillStyle = bump ? '#f0f0f0' : '#a89a6a'; g.fillRect(w * .32, y + dh * .56, w * .36, dh * .09); // handle
      g.fillStyle = bump ? '#c0c0c0' : '#d8d0b4'; g.fillRect(w * .34, y + dh * .22, w * .32, dh * .17);   // label card
      if (!bump) {
        g.strokeStyle = '#6d6440'; g.lineWidth = 2; g.strokeRect(w * .34, y + dh * .22, w * .32, dh * .17);
        g.fillStyle = '#3a3526'; g.font = `${dh * .11}px Georgia`; g.textAlign = 'center';
        g.fillText('ABCDEFGHJKLMNPRSTV'[Math.floor(rand() * 18)] + '-' + Math.floor(rr(1, 99)), w / 2, y + dh * .35);
        g.fillStyle = `rgba(60,35,10,${rr(.1, .3)})`; g.fillRect(rand() * w, y + dh * .6, rr(2, 6), dh * .4); // rust run
      }
    }
  };
  TEX.cabinet = canvasTex([256, 1024], (g, w, h) => cab(g, w, h, false));
  reseed(77); TEX.cabinetB = canvasTex([128, 512], (g, w, h) => cab(g, w, h, true), { srgb: false });
  // Night sky seen through a hospital window. Slightly over-bright so bloom makes it glow.
  TEX.window = canvasTex([128, 256], (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5b79b8'); gr.addColorStop(1, '#a9c1e6');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const mg = g.createRadialGradient(w * .7, h * .2, 2, w * .7, h * .2, 70); mg.addColorStop(0, 'rgba(255,255,255,.95)'); mg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = mg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(30,40,60,.5)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(rand() * w, h * rr(.3, .9), rr(30, 60), rr(8, 16), 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(220,235,255,.35)'; g.lineWidth = 1;
    for (let i = 0; i < 60; i++) { const x = rand() * w, y = rand() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + rr(8, 22)); g.stroke(); }
  }, { repeat: false });
  TEX.windowPatch = canvasTex([128, 256], (g, w, h) => { // moonlight on the floor, with glazing-bar shadows
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,.25)');
    g.fillStyle = gr; g.filter = 'blur(5px)';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) g.fillRect(14 + c * 54, 14 + r * 78, 46, 70);
  }, { repeat: false });
  TEX.web = canvasTex(256, (g, s) => {
    g.strokeStyle = 'rgba(230,235,225,.55)'; g.lineWidth = 1;
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.stroke(); }
    for (let r = 30; r < s; r += 26) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2, rr2 = r * (i % 2 ? .93 : 1); g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.stroke(); }
  }, { repeat: false });
  TEX.clock = canvasTex(256, (g, s) => { // thirteen hours. Nobody has complained.
    g.fillStyle = '#e8e2cc'; g.beginPath(); g.arc(s / 2, s / 2, s / 2 - 4, 0, 7); g.fill();
    g.strokeStyle = '#2a2218'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#2a2218'; g.font = 'bold 26px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 13; i++) { const a = i / 13 * Math.PI * 2 - Math.PI / 2; g.fillText(i, s / 2 + Math.cos(a) * 96, s / 2 + Math.sin(a) * 96); }
    g.lineWidth = 7; g.beginPath(); g.moveTo(s / 2, s / 2); g.lineTo(s / 2 - 8, s / 2 - 62); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(s / 2, s / 2); g.lineTo(s / 2 + 5, s / 2 - 92); g.stroke();
    speckle(g, s, s, 20, '90,70,30', .15, .08);
  }, { repeat: false });
  TEX.portrait = canvasTex([128, 160], (g, w, h) => {
    g.fillStyle = '#2a2a22'; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, h * .4, 5, w / 2, h * .4, 80); gr.addColorStop(0, '#5d5a44'); gr.addColorStop(1, '#1c1c16');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#b9a98a'; g.beginPath(); g.ellipse(w / 2, h * .38, 22, 28, 0, 0, 7); g.fill();
    g.fillStyle = '#15150f'; g.beginPath(); g.ellipse(w / 2, h * .95, 46, 50, 0, 0, 7); g.fill();
    g.fillStyle = '#e9e4d0'; g.fillRect(w / 2 - 14, h * .58, 28, 8);
    g.fillStyle = '#1a1712'; g.fillRect(w / 2 - 13, h * .33, 9, 3); g.fillRect(w / 2 + 4, h * .33, 9, 3); g.fillRect(w / 2 - 8, h * .47, 16, 2);
    g.fillStyle = '#3a372a'; g.beginPath(); g.ellipse(w / 2, h * .22, 24, 10, 0, 0, 7); g.fill();
    noise(g, w, h, 16);
  }, { repeat: false });
}

// X-ray plates: little skeletons in assorted poses. pose = joint angles, drawn glowing on dark film.
export function xrayTex(pose) {
  return canvasTex([192, 288], (g, w, h) => {
    const bgr = g.createLinearGradient(0, 0, 0, h); bgr.addColorStop(0, '#0c2026'); bgr.addColorStop(1, '#143038');
    g.fillStyle = bgr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#dff6ff'; g.fillStyle = '#dff6ff'; g.lineCap = 'round'; g.shadowColor = '#8fe6ff'; g.shadowBlur = 10;
    if (pose.hand) { // a left hand, wearing a ring that no doctor should
      g.lineWidth = 9;
      const base = [w * .5, h * .8];
      [[-.5, 70], [-.22, 105], [0, 118], [.2, 108], [.55, 60]].forEach(([a, len], i) => {
        const bx = base[0] + (i - 2) * 17, by = base[1] - 60 + Math.abs(i - 2) * 6;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.sin(a) * len, by - Math.cos(a) * len); g.stroke();
        if (i === 3) { // the ring
          const rx = bx + Math.sin(a) * 30, ry = by - Math.cos(a) * 30;
          g.save(); g.shadowColor = '#fff'; g.shadowBlur = 16; g.lineWidth = 5; g.beginPath(); g.ellipse(rx, ry, 11, 6, a, 0, 7); g.stroke();
          g.translate(rx + 14, ry - 6); g.rotate(.5); g.beginPath(); g.ellipse(8, 0, 16, 5, 0, 0, 7); g.fill();
          g.strokeStyle = '#0c2026'; g.lineWidth = 1.5; g.shadowBlur = 0; g.beginPath(); g.moveTo(-8, 0); g.lineTo(24, 0); g.stroke();
          for (let k = -4; k < 20; k += 5) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 4, -4); g.moveTo(k, 0); g.lineTo(k + 4, 4); g.stroke(); }
          g.restore();
        }
      });
      g.lineWidth = 30; g.beginPath(); g.moveTo(base[0], base[1] - 46); g.lineTo(base[0], base[1] - 10); g.stroke();
      g.lineWidth = 14; g.beginPath(); g.moveTo(base[0] - 8, base[1]); g.lineTo(base[0] - 10, h); g.moveTo(base[0] + 10, base[1]); g.lineTo(base[0] + 12, h); g.stroke();
    } else {
      const cx = w / 2 + (pose.dx || 0), top = 44 + (pose.dy || 0), sc = pose.s || 1;
      g.save(); g.translate(cx, top); g.scale(sc, sc); g.rotate(pose.lean || 0);
      g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill();                                  // skull
      g.fillRect(-11, 16, 22, 14);
      g.save(); g.fillStyle = '#0c2026'; g.shadowBlur = 0;
      g.beginPath(); g.arc(-9, -2, 6, 0, 7); g.arc(9, -2, 6, 0, 7); g.fill(); g.fillRect(-2, 6, 4, 6);
      for (let i = -8; i <= 8; i += 4) g.fillRect(i, 20, 1.5, 9); g.restore();
      g.lineWidth = 6; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 120); g.stroke();   // spine
      g.lineWidth = 3.5; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(0, 52 + i * 11, 26 - i * 2, 7, 0, 0, 7); g.stroke(); }
      g.lineWidth = 6; g.beginPath(); g.moveTo(-24, 42); g.lineTo(24, 42); g.stroke();  // shoulders
      g.beginPath(); g.ellipse(0, 124, 20, 10, 0, 0, 7); g.stroke();                    // pelvis
      const limb = (x, y, a1, a2, l1, l2) => {
        const ex = x + Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1, hx = ex + Math.sin(a2) * l2, hy = ey + Math.cos(a2) * l2;
        g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
        g.beginPath(); g.arc(ex, ey, 4.5, 0, 7); g.arc(hx, hy, 6, 0, 7); g.fill();
      };
      const [la1, la2, ra1, ra2] = pose.arms || [-.3, -.1, .3, .1], [ll, rl] = pose.legs || [-.12, .12];
      limb(-24, 42, la1, la2, 40, 38); limb(24, 42, ra1, ra2, 40, 38);
      limb(-12, 128, ll, ll * .5, 48, 46); limb(12, 128, rl, rl * .5, 48, 46);
      g.restore();
    }
    g.shadowBlur = 0; g.fillStyle = 'rgba(200,240,255,.6)'; g.font = '13px Georgia'; g.fillText(pose.label || '', 8, h - 9);
    const vg = g.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 190); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,14,.55)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
  }, { repeat: false });
}

// ---------- materials ----------
export const M = {};
const std = o => new THREE.MeshStandardMaterial(o);
export function initMaterials() {
  buildProceduralTextures();
  const ns = (x, y = x) => new THREE.Vector2(x, y);
  M.floor = std({ map: TEX.floor, normalMap: TEX.floorN, normalScale: ns(.8), roughness: .38, metalness: 0, color: 0xd0d0c8 });
  M.plaster = std({ map: TEX.plaster, normalMap: TEX.plasterN, roughness: .9, color: 0xa9b8a8 });
  M.tile = std({ map: TEX.tile, normalMap: TEX.tileN, roughness: .32, color: 0xc9ccb6 });
  M.peel = std({ map: TEX.peel, normalMap: TEX.peelN, normalScale: ns(1.3), roughness: .9, color: 0xc9d2c2 });
  M.planks = std({ map: TEX.planks, normalMap: TEX.planksN, roughness: .62, color: 0xd9cdb8 }); M.planks.color.multiplyScalar(1.6);
  M.wood = std({ map: TEX.wood, roughness: .55, color: 0xc8b8a0 });
  M.woodDark = std({ map: TEX.wood, roughness: .6, color: 0xa39280 });
  M.doorPaint = std({ map: TEX.wood, roughness: .5, color: 0x7fa08a });
  M.ceiling = std({ map: TEX.ceiling, roughness: 1 });
  M.cabinet = std({ map: TEX.cabinet, bumpMap: TEX.cabinetB, bumpScale: 2.5, roughness: .55, metalness: .15 }); M.cabinet.color.setScalar(1.8);
  M.cabMetal = std({ map: TEX.rust, roughness: .55, metalness: .2 }); M.cabMetal.color.setScalar(1.9);      // lifted: the Records Room must stay readable
  M.iron = std({ color: 0x2c322e, roughness: .5, metalness: .65 });
  M.enamel = std({ color: 0xe6e4d6, roughness: .3, metalness: .1 });
  M.enamelGreen = std({ color: 0x3f5f4c, roughness: .35, metalness: .2 });
  M.chrome = std({ color: 0xc2c8c4, roughness: .22, metalness: .95 });
  M.brass = std({ color: 0xc09a45, roughness: .3, metalness: .9 });
  M.sheet = std({ map: TEX.fabric, color: 0xe2dccb, roughness: .95 });
  M.ticking = std({ map: TEX.ticking, roughness: .95 });
  M.wool = std({ map: TEX.wool, roughness: 1 });
  M.rubber = std({ color: 0x1b1b1d, roughness: .7 });
  M.paper = std({ map: TEX.paper, roughness: 1, side: THREE.DoubleSide });
  M.card = std({ color: 0xa08a5c, roughness: .9 });
  M.leather = std({ color: 0x5a3a24, roughness: .6 });
  M.red = std({ color: 0xa02a22, roughness: .55 });
  M.dark = std({ color: 0x15171a, roughness: .8 });
  M.glass = std({ color: 0x9fb39a, roughness: .1, metalness: .2, transparent: true, opacity: .45 });
  M.clock = std({ map: TEX.clock, roughness: .5 });
  M.portrait = std({ map: TEX.portrait, roughness: .7 });
  M.bulb = new THREE.MeshBasicMaterial({ color: 0xffe2b0 });
  M.bulb.color.multiplyScalar(3);                       // HDR: bloom picks it up
  M.window = new THREE.MeshBasicMaterial({ map: TEX.window, fog: false });
  M.window.color.setScalar(1.05);
  M.blob = new THREE.MeshBasicMaterial({ map: TEX.blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  M.web = new THREE.MeshBasicMaterial({ map: TEX.web, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: .5 });
}
export const additive = (o) => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, ...o });
export const glowMat = (color, intensity = 2) => { const m = new THREE.MeshBasicMaterial({ color }); m.color.multiplyScalar(intensity); return m; };

// ---------- geometry with world-scale UVs ----------
export function boxGeo(w, h, d, tile = 1) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile);
  }
  return g;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function mat4(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
}

// Collects static geometry and merges it into one mesh per material: a whole ward becomes a dozen draw calls.
export class Batch {
  constructor() { this.items = new Map(); this.m = new THREE.Matrix4(); }
  sub(x = 0, y = 0, z = 0, ry = 0, s = 1) { const c = Object.create(this); c.m = this.m.clone().multiply(mat4(x, y, z, 0, ry, 0, s)); return c; }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.clone(); g.applyMatrix4(_m.copy(this.m).multiply(mat4(x, y, z, rx, ry, rz, sx, sy, sz)));
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!this.items.has(mat)) this.items.set(mat, []);
    this.items.get(mat).push(g); return this;
  }
  box(w, h, d, mat, x, y, z, ry = 0, rx = 0, rz = 0, tile = 1) { return this.add(boxGeo(w, h, d, tile), mat, x, y, z, rx, ry, rz); }
  cyl(rt, rb, h, mat, x, y, z, rx = 0, rz = 0, seg = 10, ry = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, rx, ry, rz); }
  sph(r, mat, x, y, z, sx = 1, sy = sx, sz = sx, seg = 12) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg * .7 | 0)), mat, x, y, z, 0, 0, 0, sx, sy, sz); }
  // flat rectangle on the floor (or ceiling when down=true) with world-position UVs so neighbouring pieces line up
  slab(x0, z0, x1, z1, y, mat, tile = 1, down = false) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv;
    g.rotateX(down ? Math.PI / 2 : -Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile);
    return this.add(g, mat);
  }
  build(group, { cast = true, receive = true } = {}) {
    const out = [];
    for (const [mat, geos] of this.items) {
      const mesh = new THREE.Mesh(mergeGeometries(geos, false), mat);
      mesh.castShadow = cast && !mat.transparent; mesh.receiveShadow = receive; mesh.matrixAutoUpdate = false;
      group.add(mesh); out.push(mesh); geos.forEach(g => g.dispose());
    }
    this.items.clear(); return out;
  }
}

// ---------- cheap cinema: light cones, shafts, pools, dust ----------
const coneGeo = new THREE.CylinderGeometry(.06, 1, 1, 20, 1, true); coneGeo.translate(0, -.5, 0);
export function lightCone(color, radius, height, opacity = .12) {
  const m = new THREE.Mesh(coneGeo, additive({ map: TEX.shaft, color, opacity }));
  m.scale.set(radius, height, radius); return m;
}
export function lightPool(color, radius, opacity = .22) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), additive({ map: TEX.glow, color, opacity }));
  m.rotation.x = -Math.PI / 2; return m;
}
export function lightShaft(color, w, len, opacity = .14) {       // hangs from its top edge; rotate to aim
  const g = new THREE.PlaneGeometry(w, len); g.translate(0, -len / 2, 0);
  const grp = new THREE.Group();
  for (const r of [0, Math.PI / 2]) { const m = new THREE.Mesh(g, additive({ map: TEX.shaft, color, opacity })); m.rotation.y = r; grp.add(m); }
  return grp;
}
export function blobShadow(size) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), M.blob); m.rotation.x = -Math.PI / 2; m.position.y = .012; m.renderOrder = 1; return m;
}
// Drifting dust motes in a box. One draw call, animated in the vertex shader.
export function dust(box, count, color = 0xfff2d8, size = 9) {
  const pos = new Float32Array(count * 3), ph = new Float32Array(count);
  for (let i = 0; i < count; i++) { pos[i * 3] = rr(box[0], box[3]); pos[i * 3 + 1] = rr(box[1], box[4]); pos[i * 3 + 2] = rr(box[2], box[5]); ph[i] = rand() * 6.28; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { time: dustTime, color: { value: new THREE.Color(color) }, size: { value: size } },
    vertexShader: `attribute float ph; uniform float time, size; varying float a;
      void main(){ vec3 p = position; p.x += sin(time*.21 + ph*3.)*.35; p.y += sin(time*.13 + ph)*.4; p.z += cos(time*.17 + ph*2.)*.35;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        a = (.35 + .65 * sin(time*.6 + ph*5.)) * smoothstep(.6, 2.5, -mv.z) * (1. - smoothstep(12., 20., -mv.z));
        gl_PointSize = size / -mv.z; }`,
    fragmentShader: `uniform vec3 color; varying float a;
      void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(color, smoothstep(.5, .1, d) * a * .5); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
}
export const dustTime = { value: 0 };

// ---------- light pool ----------
// A fixed set of real lights shared by every area. Each area just lists where its lamps are; the pool hands the
// nearest ones a real light and fades the rest. The light count never changes, so shaders never recompile mid-game.
export class LightRig {
  constructor(scene, nPoints = 5) {
    this.hemi = new THREE.HemisphereLight(0x8a9a8c, 0x1a1a18, 1.2); scene.add(this.hemi);
    this.slots = [];
    for (let i = 0; i < nPoints; i++) { const l = new THREE.PointLight(0xffffff, 0, 14, 1.6); scene.add(l); this.slots.push({ l, def: null }); }
    this.spot = new THREE.SpotLight(0xffffff, 0, 30, .6, .5, 1.2);
    this.spot.castShadow = true; this.spot.shadow.mapSize.set(1024, 1024); this.spot.shadow.bias = -.0012; this.spot.shadow.normalBias = .03;
    this.spot.shadow.camera.near = .3; this.spot.shadow.camera.far = 30;
    scene.add(this.spot, this.spot.target);
    this.defs = []; this.spotDef = null;
  }
  setArea(area) {
    this.defs = area.lights; this.spotDef = area.spot || null;
    for (const s of this.slots) { s.def = null; s.l.intensity = 0; }
    this.hemi.color.set(area.hemi[0]); this.hemi.groundColor.set(area.hemi[1]); this.hemi.intensity = area.hemi[2];
    this.spot.intensity = 0;
  }
  update(px, pz, dt) {
    const defs = this.defs;
    for (const d of defs) d._d = Math.hypot(d.x - px, d.z - pz) - (d.bias || 0);
    const want = defs.filter(d => d.on !== false).sort((a, b) => a._d - b._d).slice(0, this.slots.length);
    for (const s of this.slots) if (s.def && !want.includes(s.def)) s.def = null;
    for (const d of want) if (!this.slots.some(s => s.def === d)) { const free = this.slots.find(s => !s.def); if (free) { free.def = d; free.l.intensity = 0; } }
    for (const s of this.slots) {
      const d = s.def;
      if (!d) { s.l.intensity = damp(s.l.intensity, 0, 10, dt); continue; }
      s.l.position.set(d.x, d.y, d.z); s.l.color.set(d.color); s.l.distance = d.dist || 14; s.l.decay = d.decay || 1.6;
      const target = d.intensity * (d.mult ?? 1) * (1 - smooth(15, 22, d._d));
      s.l.intensity = d.snap ? target : damp(s.l.intensity, target, 12, dt);
    }
    const sd = this.spotDef, sp = this.spot;
    if (sd && sd.on !== false) {
      sp.position.set(sd.x, sd.y, sd.z); sp.target.position.set(sd.tx, sd.ty, sd.tz);
      sp.color.set(sd.color); sp.angle = sd.angle || .6; sp.penumbra = sd.penumbra ?? .5; sp.distance = sd.dist || 30; sp.decay = sd.decay ?? 1.2;
      sp.intensity = damp(sp.intensity, sd.intensity * (sd.mult ?? 1), 12, dt);
    } else sp.intensity = damp(sp.intensity, 0, 10, dt);
  }
}
