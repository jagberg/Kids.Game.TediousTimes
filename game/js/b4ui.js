// b4ui.js — the Living Pencil: the drawing panel, wax crayon on paper, how a drawing is kept, and the Sketchbook.
// A drawing is a list of strokes in page units (1000 x 750): { c: colour 0-9 | 'r' rubber | 'g' googly eye, w: size 0-2, p: [x, y, ...] }.
// pack() turns it into a short string (about 2 letters a point) and unpack() brings back exactly the same drawing.
import { TB } from './b4story.js';
import { rand, reseed } from './gfx.js';

export const PW = 1000, PH = 750, Q = 2, SIZES = [10, 24, 50], RUB = [22, 48, 96], EYE = [15, 25, 40], STEP = 7, CAP = 4300;
export const WAX = ['#2a2430', '#c8232c', '#ea6a1f', '#f3b71c', '#3c8f34', '#1b8a8c', '#2a55bd', '#7c3aa0', '#e0528f', '#7d4a24'];
const tap = (el, fn) => el.addEventListener('click', e => { e.stopPropagation(); fn(e); }), $c = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// ---------- keeping a drawing ----------
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', N64 = Object.fromEntries([...A64].map((c, i) => [c, i]));
const two = n => A64[n >> 6] + A64[n & 63], clampQ = (v, m) => Math.max(0, Math.min(m / Q, Math.round(v / Q)));
// evenly spaced points: no corner is cut by more than half a step, and a scribble stays small
export function space(p, step = STEP) {
  const out = [p[0], p[1]]; let x = p[0], y = p[1], need = step;
  for (let i = 2; i < p.length; i += 2) { let dx = p[i] - x, dy = p[i + 1] - y, d = Math.hypot(dx, dy); while (d >= need) { x += dx / d * need; y += dy / d * need; out.push(x, y); dx = p[i] - x; dy = p[i + 1] - y; d = Math.hypot(dx, dy); need = step; } need -= d; x = p[i]; y = p[i + 1]; if (need <= 0) need = step; }
  const n = p.length; if (n > 2 && Math.hypot(out[out.length - 2] - p[n - 2], out[out.length - 1] - p[n - 1]) > 1.5) out.push(p[n - 2], p[n - 1]); return out;
}
const one = s => { let o = '' + s.c + s.w, px = clampQ(s.p[0], PW), py = clampQ(s.p[1], PH); o += two(px) + two(py); for (let i = 2; i < s.p.length; i += 2) { const x = clampQ(s.p[i], PW), y = clampQ(s.p[i + 1], PH), dx = x - px, dy = y - py; if (!dx && !dy) continue; o += Math.abs(dx) < 32 && Math.abs(dy) < 32 ? A64[dx + 31] + A64[dy + 31] : '~' + two(x) + two(y); px = x; py = y; } return o; };
export const quant = s => ({ ...s, ...parse(one(s)) });
export function pack(strokes) { let step = STEP, o = strokes.map(one).join('.'); while (o.length > CAP && step < 60) { step *= 1.35; o = strokes.map(s => one(s.p.length > 4 ? { ...s, p: space(s.p, step) } : s)).join('.'); } while (o.length > CAP * 1.3) { strokes = strokes.filter((s, i) => s.c === 'g' || i % 5); o = strokes.map(s => one(s.p.length > 4 ? { ...s, p: space(s.p, step) } : s)).join('.'); } return o; }
function parse(t) { const c = t[0], p = []; let i = 2, x = N64[t[i]] * 64 + N64[t[i + 1]], y = N64[t[i + 2]] * 64 + N64[t[i + 3]]; p.push(x * Q, y * Q); i += 4; while (i < t.length) { if (t[i] === '~') { x = N64[t[i + 1]] * 64 + N64[t[i + 2]]; y = N64[t[i + 3]] * 64 + N64[t[i + 4]]; i += 5; } else { x += N64[t[i]] - 31; y += N64[t[i + 1]] - 31; i += 2; } p.push(x * Q, y * Q); } return { c: c === 'r' || c === 'g' ? c : +c, w: +t[1], p }; }
export const unpack = d => { try { return (d || '').split('.').filter(t => /^[0-9rg][0-2][\w-]{4}/.test(t)).map(parse).filter(s => s.p.every(Number.isFinite)); } catch { return []; } };

// ---------- wax on paper ----------
// The tooth of the paper: wax only catches on the high places. The grain belongs to the paper, so a line can be drawn a piece at a time and never shows a join.
let TOOTH; const tooth = () => TOOTH ||= (() => { reseed(4144); const n = 256, a = new Float32Array(n * n), b = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = rand(); const at = (x, y) => a[((y + n) % n) * n + (x + n) % n]; let lo = 9, hi = -9; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += at(x + i, y + j) * (i || j ? .5 : 1.2); let q = 0; for (let j = -3; j <= 3; j += 3) for (let i = -3; i <= 3; i += 3) q += at((x >> 1) + i + 91, (y >> 1) + j + 37); const v = b[y * n + x] = s + q * .16; lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < b.length; i++) b[i] = (b[i] - lo) / (hi - lo); return b; })();
const TILES = {}, tile = (c, k) => TILES[c + '_' + k] ||= (() => { const n = 256, cv = $c(n, n), g = cv.getContext('2d'), im = g.createImageData(n, n), t = tooth(), v = parseInt(WAX[c].slice(1), 16), R = v >> 16, G = v >> 8 & 255, B = v & 255, th = [.56, .43, .3][k]; for (let i = 0; i < t.length; i++) { const q = t[i], l = .9 + q * .26; im.data[i * 4] = Math.min(255, R * l + 8); im.data[i * 4 + 1] = Math.min(255, G * l + 6); im.data[i * 4 + 2] = Math.min(255, B * l + 6); im.data[i * 4 + 3] = Math.max(0, Math.min(1, (q - th) / .09 + .5)) * 255; } g.putImageData(im, 0, 0); return cv; })();
const path = (g, p) => { g.beginPath(); g.moveTo(p[0], p[1]); if (p.length < 4) g.lineTo(p[0] + .01, p[1]); else { let i = 2; for (; i < p.length - 2; i += 2) g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); g.lineTo(p[i], p[i + 1]); } };
export function stroke(g, s, solid) {
  if (s.c === 'g') return; g.lineCap = g.lineJoin = 'round'; path(g, s.p);
  if (s.c === 'r') { g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = RUB[s.w]; g.stroke(); g.globalCompositeOperation = 'source-over'; return; }
  const w = SIZES[s.w]; if (solid) { g.strokeStyle = solid === true ? WAX[s.c] : solid; g.lineWidth = w; g.stroke(); return; }
  for (const [k, f] of [[0, 1.12], [1, .86], [2, .55]]) { g.strokeStyle = g.createPattern(tile(s.c, k), 'repeat'); g.lineWidth = Math.max(3, w * f); g.stroke(); }
}
// the googly eyes nobody has rubbed out
export function eyesOf(strokes) { return strokes.map((s, i) => s.c === 'g' ? { x: s.p[0], y: s.p[1], r: EYE[s.w], i } : null).filter(e => e && !strokes.some((s, j) => { if (j < e.i || s.c !== 'r') return false; for (let k = 0; k < s.p.length; k += 2) if (Math.hypot(s.p[k] - e.x, s.p[k + 1] - e.y) < RUB[s.w] * .5 + e.r * .3) return true; return false; })); }
export function eye2(g, { x, y, r }) { g.save(); g.fillStyle = 'rgba(40,24,30,.28)'; g.beginPath(); g.arc(x + r * .06, y + r * .12, r * 1.04, 0, 7); g.fill(); const k = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); k.addColorStop(0, '#fff'); k.addColorStop(1, '#d9d6dc'); g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#4a4450'; g.lineWidth = r * .08; g.stroke(); g.fillStyle = '#141018'; g.beginPath(); g.arc(x + r * .16, y + r * .22, r * .52, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .13, 0, 7); g.fill(); g.restore(); }
export function paint(g, strokes, { eyes = true, solid = false } = {}) { for (const s of strokes) stroke(g, s, solid); if (eyes) for (const e of eyesOf(strokes)) eye2(g, e); }
let PAPER; export const paperTile = () => PAPER ||= (() => { reseed(77); const n = 256, cv = $c(n, n), g = cv.getContext('2d'); g.fillStyle = '#f4ebd6'; g.fillRect(0, 0, n, n); const im = g.getImageData(0, 0, n, n), t = tooth(); for (let i = 0; i < t.length; i++) { const v = (t[i] - .5) * 15; im.data[i * 4] += v; im.data[i * 4 + 1] += v; im.data[i * 4 + 2] += v; } g.putImageData(im, 0, 0); for (let i = 0; i < 70; i++) { g.strokeStyle = i % 2 ? 'rgba(150,110,60,.16)' : 'rgba(255,255,255,.5)'; g.lineWidth = .8; const x = rand() * n, y = rand() * n, a = rand() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + Math.cos(a + .6) * 15, y + Math.sin(a + .6) * 15); g.stroke(); } return cv; })();
export const paperFill = (g, w, h, s = 1) => { g.save(); g.scale(s, s); g.fillStyle = g.createPattern(paperTile(), 'repeat'); g.fillRect(0, 0, w / s, h / s); g.restore(); };
// a finished picture of a drawing, w pixels wide. region: [x, y, w, h] in page units; plain: no paper behind it
export function picture(d, w = 400, { region = [0, 0, PW, PH], plain = false, eyes = true } = {}) { const s = w / region[2], cv = $c(w, region[3] * s), g = cv.getContext('2d'); if (!plain) paperFill(g, cv.width, cv.height, s); const layer = plain ? cv : $c(cv.width, cv.height), l = layer.getContext('2d'); l.scale(s, s); l.translate(-region[0], -region[1]); paint(l, typeof d === 'string' ? unpack(d) : d, { eyes }); if (!plain) g.drawImage(layer, 0, 0); return cv; }

// ---------- what is really in it: colours, size, eyes, pieces ----------
export function facts(d) {
  const S = typeof d === 'string' ? unpack(d) : d, w = 200, h = 150, cv = $c(w, h), g = cv.getContext('2d', { willReadFrequently: true }); g.scale(w / PW, h / PH); paint(g, S, { eyes: false, solid: true }); const im = g.getImageData(0, 0, w, h).data, n = WAX.map(() => 0), rgb = WAX.map(c => { const v = parseInt(c.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }); let x0 = w, y0 = h, x1 = -1, y1 = -1, all = 0;
  for (let i = 0; i < w * h; i++) if (im[i * 4 + 3] > 100) { all++; const x = i % w, y = i / w | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); let b = 0, bd = 1e9; for (let c = 0; c < 10; c++) { const q = rgb[c], e = (q[0] - im[i * 4]) ** 2 + (q[1] - im[i * 4 + 1]) ** 2 + (q[2] - im[i * 4 + 2]) ** 2; if (e < bd) { bd = e; b = c; } } n[b]++; }
  const eyes = eyesOf(S).length, cols = n.map((v, c) => [c, v]).filter(v => v[1] > Math.max(3, all * .02)).sort((a, b) => b[1] - a[1]).map(v => v[0]);
  return { cols, main: cols[0] ?? 0, eyes, wax: all, cover: all / (w * h), tall: (y1 - y0) / Math.max(1, x1 - x0), size: x1 < 0 ? 0 : Math.max((x1 - x0) / w, (y1 - y0) / h), strokes: S.filter(s => typeof s.c === 'number').length, empty: !all && !eyes };
}
// Somebody admires it: something true about it, in their own order. n picks a different line each time.
export function admire(f, n = 0) { const A = TB.admire, one = l => l[(n * 7 + f.strokes + f.wax) % l.length], out = []; if (f.eyes) { const e = A.eyes[Math.min(f.eyes, A.eyes.length) - 1]; out.push(e[n % e.length]); }; if (f.cols.length >= 5) out.push(one(A.many)); else out.push(A.col[f.main][(n + f.strokes) % A.col[f.main].length]); if (f.cover > .45) out.push(one(A.huge)); else if (f.size < .16) out.push(one(A.tiny)); else if (f.tall > 2.4) out.push(one(A.tall)); else if (f.tall < .42) out.push(one(A.wide)); else if (f.strokes > 60) out.push(one(A.busy)); else if (f.strokes <= 2) out.push(one(A.few)); return out; }

// ---------- the drawing panel ----------
// resolves with a packed drawing, or null if she would rather do it later. o: { key, start, guide(g), title, text, ideas, keep(d), scratch }
export function draw(ui, o) {
  return new Promise(res => {
    const sw = WAX.map((c, i) => `<button class="b4wax" data-c="${i}" style="--c:${c}" aria-label="${TB.colours[i]}"></button>`).join('');
    const box = ui.open(`<div class="b4top"><h3>${o.title}</h3><p>${o.text}</p></div><div class="b4desk"><div class="b4page"><canvas class="b4guide"></canvas><canvas class="b4ink"></canvas><p class="b4empty">${TB.panel.start}</p></div><div class="b4tools"><div class="b4waxes">${sw}</div>
      <div class="b4row3">${SIZES.map((s, i) => `<button class="b4size" data-w="${i}" aria-label="${TB.panel.sizes[i]}"><i style="width:${8 + s * .52}px;height:${8 + s * .52}px"></i></button>`).join('')}</div>
      <div class="b4row2"><button class="b4tool" data-t="rub"><span>🧽</span>${TB.panel.rub}</button><button class="b4tool" data-t="eye"><span>👀</span>${TB.panel.eyes}</button></div>
      <div class="b4row2"><button class="b4tool" data-t="undo"><span>↩️</span>${TB.panel.undo}</button><button class="b4tool" data-t="again"><span>🗒️</span>${TB.panel.again}</button></div>
      <button class="b4go" data-go>${o.go || TB.panel.go}</button><button class="b4later" data-later>${TB.panel.later}</button></div></div>`, 'b4draw'), $ = q => box.querySelector(q), ink = $('.b4ink'), guide = $('.b4guide'), page = $('.b4page');
    let S = unpack(o.start), tool = 'wax', col = o.colour ?? 1, size = 1, cur = null, pid = null, off = false, base, bg, vg, dirty = false, lastScratch = 0;
    const undone = [];                                                               // "Start again" can be undone too
    const fit = () => { const r = page.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); for (const c of [ink, guide]) { c.width = Math.round(r.width * k); c.height = Math.round(r.height * k); } base = $c(ink.width, ink.height); bg = base.getContext('2d'); vg = ink.getContext('2d'); const g = guide.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); paperFill(g, guide.width, guide.height, guide.width / PW); g.setTransform(guide.width / PW, 0, 0, guide.width / PW, 0, 0); g.save(); g.strokeStyle = 'rgba(90,130,180,.5)'; g.fillStyle = 'rgba(90,130,180,.12)'; g.lineWidth = 4; g.setLineDash([14, 11]); g.lineCap = 'round'; o.guide?.(g); g.restore(); whole(); };
    const scale = g => g.setTransform(ink.width / PW, 0, 0, ink.width / PW, 0, 0), whole = () => { bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, base.width, base.height); scale(bg); for (const s of S) stroke(bg, s); dirty = true; };
    const show = () => { if (off) return; requestAnimationFrame(show); if (!dirty) return; dirty = false; vg.setTransform(1, 0, 0, 1, 0, 0); vg.clearRect(0, 0, ink.width, ink.height); vg.drawImage(base, 0, 0); scale(vg); if (cur) stroke(vg, cur); for (const e of eyesOf(cur ? [...S, cur] : S)) eye2(vg, e); };
    const at = e => { const r = ink.getBoundingClientRect(); return [Math.max(0, Math.min(PW, (e.clientX - r.left) / r.width * PW)), Math.max(0, Math.min(PH, (e.clientY - r.top) / r.height * PH))]; };
    const keep = () => { $('.b4empty').hidden = S.length > 0; $('[data-go]').disabled = !S.some(s => s.c !== 'r'); $('[data-t="undo"]').disabled = !S.length && !undone.length; o.keep?.(pack(S)); };
    const commit = more => { if (!cur) return; const q = quant({ ...cur, p: space(cur.p) }); if (cur.j) q.j = true; S.push(q); stroke(bg, q); const n = cur.p.length; cur = more ? { c: cur.c, w: cur.w, p: [cur.p[n - 2], cur.p[n - 1]], j: true } : null; dirty = true; };
    const mark = () => { box.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', tool === 'wax' && +b.dataset.c === col)); box.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('on', +b.dataset.w === size)); box.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tool)); box.style.setProperty('--now', tool === 'wax' ? WAX[col] : '#8a7a6a'); };
    const stop = e => { e.preventDefault(); e.stopPropagation(); };
    ink.addEventListener('pointerdown', e => { stop(e); if (pid !== null || e.button > 0) return; const [x, y] = at(e); undone.length = 0; if (tool === 'eye') { S.push(quant({ c: 'g', w: size, p: [x, y] })); ui.audio.pop?.(); dirty = true; return keep(); } pid = e.pointerId; try { ink.setPointerCapture(pid); } catch { /* a made-up pointer in a test */ } cur = { c: tool === 'rub' ? 'r' : col, w: size, p: [x, y] }; dirty = true; });
    ink.addEventListener('pointermove', e => { stop(e); if (e.pointerId !== pid || !cur) return; let L = e.getCoalescedEvents?.() || []; if (!L.length) L = [e]; let far = 0; for (const q of L) { const [x, y] = at(q), n = cur.p.length, d = Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]); if (d < 1.2) continue; far += d; cur.p.push(x, y); } dirty = true; const now = performance.now(); if (far && now - lastScratch > 55 && ui.audio.ctx) { lastScratch = now; ui.audio.noise(ui.audio.ctx.currentTime, .07, { type: 'bandpass', f: tool === 'rub' ? 700 : 2100 + Math.min(1600, far * 22), q: .8, gain: Math.min(.05, .012 + far * .0007) }); } if (cur.p.length > 900) commit(true); });
    const up = e => { if (e.pointerId !== pid) return; stop(e); pid = null; commit(); keep(); }; ink.addEventListener('pointerup', up); ink.addEventListener('pointercancel', up); ink.addEventListener('lostpointercapture', e => { if (e.pointerId === pid) up(e); });
    for (const ev of ['touchstart', 'touchmove', 'touchend']) box.addEventListener(ev, e => { if (e.target === ink || ev === 'touchmove') e.preventDefault(); }, { passive: false });
    box.querySelectorAll('[data-c]').forEach(b => tap(b, () => { tool = 'wax'; col = +b.dataset.c; ui.audio.click?.(); mark(); })); box.querySelectorAll('[data-w]').forEach(b => tap(b, () => { size = +b.dataset.w; ui.audio.click?.(); mark(); }));
    box.querySelectorAll('[data-t]').forEach(b => tap(b, () => { const t = b.dataset.t; if (t === 'undo') { if (!S.length && undone.length) S = undone.pop(); else while (S.pop()?.j) ; whole(); keep(); ui.audio.page(); } else if (t === 'again') { if (S.length) undone.push(S); S = []; whole(); keep(); ui.audio.page(); } else { tool = tool === t ? 'wax' : t; ui.audio.click?.(); mark(); } }));
    const end = v => { if (off) return; if (pid !== null) { pid = null; commit(); } off = true; removeEventListener('resize', fit); ui.close(); res(v); };
    tap($('[data-go]'), () => { const d = pack(S); if (facts(d).empty) { $('.b4top p').textContent = TB.panel.empty; $('.b4top p').classList.add('b4shout'); return ui.audio.womp?.(); } end(d); }); tap($('[data-later]'), () => end(null)); ui._closeFn = () => { if (!off) { off = true; removeEventListener('resize', fit); res(null); } };
    addEventListener('resize', fit); fit(); mark(); keep(); requestAnimationFrame(show); ui.speak(o.text, 'N');
    box.b4 = { get strokes() { return S; }, set strokes(v) { S = v; whole(); keep(); } };      // (for the play script)
  });
}

// ---------- what is it called? ----------
export function nameIt(ui, d, kind) {
  return new Promise(res => {
    const pool = [...TB.titles[kind], ...TB.titles.any], seed = d.length; let at = seed % pool.length, off = false; const pick = () => [0, 1, 2, 3].map(i => pool[(at + i * 5) % pool.length]).filter((v, i, a) => a.indexOf(v) === i);
    const box = ui.open(`<h3>${TB.nameT}</h3><div class="b4name"><div class="b4shot"></div><div><p>${TB.nameP}</p><div class="b4chips"></div><button class="b4tool wide" data-more><span>🎲</span>${TB.nameMore}</button><form class="b4own"><input maxlength="26" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="${TB.nameOwn}" aria-label="${TB.nameOwn}"><button class="pbtn">${TB.nameOk}</button></form></div></div>`, 'b4namer'), $ = q => box.querySelector(q), done = v => { if (off) return; off = true; ui.close(); res(v); };
    $('.b4shot').append(picture(d, 480)); const chips = () => { $('.b4chips').innerHTML = pick().map(t => `<button class="b4chip">${t}</button>`).join(''); box.querySelectorAll('.b4chip').forEach(b => tap(b, () => done(b.textContent))); }; chips(); tap($('[data-more]'), () => { at = (at + 3) % pool.length; ui.audio.page(); chips(); });
    const inp = $('input'); for (const ev of ['keydown', 'keyup', 'keypress']) inp.addEventListener(ev, e => e.stopPropagation()); $('form').addEventListener('submit', e => { e.preventDefault(); const v = inp.value.replace(/\s+/g, ' ').trim(); if (v) { inp.blur(); done(v); } else inp.focus(); }); ui._closeFn = () => { if (!off) { off = true; res(pool[at]); } }; ui.speak(TB.nameP, 'N');
  });
}
export const ask = (ui, q, list, text = '', cls = '') => new Promise(res => { let off = false; const box = ui.open(`<h3>${q}</h3>${text ? `<p>${text}</p>` : ''}<div class="b4ask">${list.map((t, i) => `<button class="b4opt" data-a="${i}">${t}</button>`).join('')}</div>`, cls); box.querySelectorAll('[data-a]').forEach(b => tap(b, () => { if (off) return; off = true; ui.close(); res(+b.dataset.a); })); ui._closeFn = () => { if (!off) { off = true; res(-1); } }; ui.speak(q + ' ' + text, 'N'); });

// ---------- the Sketchbook: a tab in the notebook ----------
export function sketchbook(ui, S, redo, down) {
  const all = [...TB.order.filter(k => S.art[k]).map(k => ({ k, ...S.art[k] })), ...S.more.map((m, i) => ({ k: 'more' + i, ...m }))];
  const box = ui.open(`<h3>${TB.sketchT}</h3><p>${all.length ? TB.sketchP : TB.sketchNone}</p><div class="b4sheets">${all.map((a, i) => `<figure><div class="b4pic" data-i="${i}"></div><figcaption><b>${esc(a.t || TB.untitled)}</b><small>${a.k.startsWith('more') ? TB.sketchMore : TB.kinds[a.k]}</small></figcaption><button class="b4redo" data-r="${i}">${TB.sketchRedo}</button>${a.k.startsWith('more') ? `<button class="b4redo" data-d="${a.k.slice(4)}">${TB.free.down}</button>` : ''}</figure>`).join('')}</div>`, 'b4book'); ui.closable(box);
  box.querySelectorAll('.b4pic').forEach(e => e.append(picture(all[+e.dataset.i].d, 300))); box.querySelectorAll('[data-r]').forEach(b => tap(b, () => { ui.close(); redo(all[+b.dataset.r].k); })); box.querySelectorAll('[data-d]').forEach(b => tap(b, () => { if (!b.sure) { b.sure = true; b.textContent = TB.free.downSure; return; } down(+b.dataset.d); sketchbook(ui, S, redo, down); }));
}
