// trail.js — a glowing trail along the floor to wherever the Courageous Clue (or Alia's nose) is pointing.
// It walks round walls and furniture the way the player has to, never through them: a small A* over the area's own collision boxes.
import * as THREE from 'three';
import { additive, canvasTex } from './gfx.js';

const STEP = .35, R = .34;                                                          // grid size, and how much room Malina needs
// The way from (x0,z0) to (x1,z1) as a list of [x, z], or null if there isn't one. blocked(x, z) says where she cannot stand.
export function findPath(blocked, x0, z0, x1, z1, { step = STEP, max = 90000 } = {}) {
  const key = (i, j) => i * 100003 + j, cell = (i, j) => [x0 + i * step, z0 + j * step], shut = new Map(), solid = (i, j) => { const k = key(i, j); let v = shut.get(k); if (v === undefined) { v = blocked(...cell(i, j)); shut.set(k, v); } return v; };
  let gi = Math.round((x1 - x0) / step), gj = Math.round((z1 - z0) / step);
  if (solid(gi, gj)) { let best = null, bd = 1e9; for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) { const d = a * a + b * b; if (d < bd && !solid(gi + a, gj + b)) { bd = d; best = [gi + a, gj + b]; } } if (!best) return null; [gi, gj] = best; }   // the spot itself is often inside a door or a table: go to the nearest place to stand
  const h = (i, j) => { const a = Math.abs(i - gi), b = Math.abs(j - gj); return Math.max(a, b) + .414 * Math.min(a, b); }, g = new Map([[key(0, 0), 0]]), from = new Map(), done = new Set(), heap = [[h(0, 0), 0, 0]];
  const push = n => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  let n = 0; while (heap.length && n++ < max) {
    const [, i, j] = pop(), k = key(i, j); if (done.has(k)) continue; done.add(k); if (i === gi && j === gj) { const out = [[i, j]]; let c = k; while (from.has(c)) { const p = from.get(c); out.push(p); c = key(...p); } const pts = out.reverse().map(p => cell(...p)); return smooth(blocked, pts); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const ni = i + a, nj = j + b, nk = key(ni, nj); if (done.has(nk) || solid(ni, nj) || (a && b && (solid(i + a, j) || solid(i, j + b)))) continue; const ng = g.get(k) + (a && b ? 1.414 : 1); if (ng < (g.get(nk) ?? 1e9)) { g.set(nk, ng); from.set(nk, [i, j]); push([ng + h(ni, nj), ni, nj]); } }
  }
  return null;
}
const clear = (blocked, [ax, az], [bx, bz]) => { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / .15); for (let i = 1; i < n; i++) if (blocked(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
function smooth(blocked, pts) { const out = [pts[0]]; let i = 0; while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 60); while (j > i + 1 && !clear(blocked, pts[i], pts[j])) j--; out.push(pts[j]); i = j; } return out; }

let tex;
export class FloorTrail {
  constructor(scene) {
    tex ||= canvasTex([64, 128], (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#000'); k.addColorStop(.5, '#444'); k.addColorStop(1, '#000'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 8; for (const y of [22, 86]) { g.beginPath(); g.moveTo(w / 2, y - 14); g.lineTo(w / 2 + 17, y + 14); g.lineTo(w / 2, y + 6); g.lineTo(w / 2 - 17, y + 14); g.fill(); } });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), additive({ map: tex, color: 0xffb040, opacity: 0 })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.visible = false; scene.add(this.mesh); this.left = 0;
  }
  hide() { this.left = 0; this.mesh.visible = false; }
  show(G, x, z, secs, color) {
    G.moveCircle(G.malina.pos, 0, 0); const a = G.area, m = G.malina.pos, off = a.trailBlocked || a.camBlocked, B = a.bounds, blocked = (px, pz) => (B && (px < B[0] || px > B[2] || pz < B[1] || pz > B[3])) || G.blocked(px, pz, R) || !!off?.(px, pz), here = (px, pz) => Math.hypot(px - m.x, pz - m.z) < .5 ? G.blocked(px, pz, .315) && Math.hypot(px - m.x, pz - m.z) > .05 : blocked(px, pz);   // she may be squeezed up against something: near her feet only her real width counts
    const p = this.path = findPath(here, m.x, m.z, x, z); if (!p || p.length < 2) return this.hide();
    const pts = []; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / .6)); for (let k = i > 1 ? 1 : 0; k <= n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
    const w = a.far ? .34 : .24, pos = [], uv = [], idx = []; let L = 0; pts.forEach(([px, pz], i) => { const [ax, az] = pts[Math.max(0, i - 1)], [bx, bz] = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / d * w, nz = (bx - ax) / d * w; if (i) L += Math.hypot(px - ax, pz - az); pos.push(px + nx, .055, pz + nz, px - nx, .055, pz - nz); uv.push(1, L / 1.5, 0, L / 1.5); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    const g = this.mesh.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); this.mesh.material.color.set(color); this.mesh.visible = true; this.left = secs; this.t = 0;
  }
  update(G, dt) { if (!this.mesh.visible) return; this.left -= dt; this.t += dt; if (this.left <= 0) return this.hide(); tex.offset.y = -this.t * 1.1 % 1; this.mesh.material.opacity = Math.min(1, this.left / 1.5, this.t * 3) * .85; }
}
