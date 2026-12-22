// ui6.js — the small games of Chapter Six: the Secrets Board, Miss Umber's two pictures, standing still for Madame Vesper,
// the crow's call, the big pull, and the "rattling / quiet" sign for the night corridor. Each one resolves when it is done,
// none of them can be lost, and all of them work with taps alone.
import { SECRETS6, SAYS6, PAIRS6, T6 as T } from './story6.js';
import { NAMES } from './story.js';
import { train } from './train.js';

const tap = (el, fn) => el.addEventListener('click', e => { e.stopPropagation(); fn(e); });
const wait = ms => new Promise(r => setTimeout(r, ms));
const pick = (list, k) => list[k % list.length];

// ---------- the Secrets Board: what people saw on the left, what people told us on the right; join two that can't both be true ----------
// Always open to look at from the notebook. S.pairs keeps the red strings already tied.
let slips = 0;                                                                        // (so the gentle wrong answers take turns)
export function board(ui, S, { onPair, note } = {}) {
  return new Promise(res => {
    const secs = Object.keys(SECRETS6).filter(k => S.secrets.includes(k)), says = Object.keys(SAYS6).filter(k => S.says.includes(k)); let sel = null;
    const box = ui.open(`<h3>${T.boardTitle}</h3><p class="btip">${note || T.boardTip}</p><div class="board"><svg class="strings"></svg>
      <div class="bcol"><h4>${T.boardL}</h4>${secs.map(k => `<button class="bcard saw" data-s="${k}">${ui.faces[k] ? `<img src="${ui.faces[k]}" alt="">` : ''}<span><i>${NAMES[k]}</i>${SECRETS6[k]}</span></button>`).join('') || `<p><i>${T.boardNone}</i></p>`}</div>
      <div class="bcol"><h4>${T.boardR}</h4>${says.map(k => `<button class="bcard told" data-t="${k}"><span>${SAYS6[k]}</span></button>`).join('') || `<p><i>${T.boardNone}</i></p>`}</div></div>
      <div class="lmsg" id="bmsg">${secs.length < 6 ? T.boardMore(6 - secs.length) : ''}</div>`, 'cork');
    ui.closable(box, () => { removeEventListener('resize', strings); res(S.pairs.length); });
    const $ = q => box.querySelector(q), svg = $('.strings'), msg = t => { $('#bmsg').innerHTML = t; };
    function strings() {
      const r = $('.board'); svg.setAttribute('width', r.offsetWidth); svg.setAttribute('height', r.offsetHeight);
      svg.innerHTML = S.pairs.map(k => { const a = $(`[data-s="${k}"]`), b = $(`[data-t="${PAIRS6[k]}"]`); if (!a || !b) return ''; const at = (e, right) => [e.offsetLeft + e.offsetParent.offsetLeft * (e.offsetParent !== r) + (right ? e.offsetWidth - 6 : 6), e.offsetTop + (e.offsetParent !== r ? e.offsetParent.offsetTop : 0) + e.offsetHeight / 2], [x0, y0] = at(a, true), [x1, y1] = at(b, false);
        return `<path d="M${x0} ${y0} Q${(x0 + x1) / 2} ${Math.max(y0, y1) + 16} ${x1} ${y1}"/><circle cx="${x0}" cy="${y0}" r="6"/><circle cx="${x1}" cy="${y1}" r="6"/>`; }).join('');
      for (const k of S.pairs) { $(`[data-s="${k}"]`)?.classList.add('done'); $(`[data-t="${PAIRS6[k]}"]`)?.classList.add('done'); }
    }
    const choose = () => { box.querySelectorAll('.bcard').forEach(c => c.classList.toggle('sel', c.dataset.s !== undefined && c.dataset.s === sel)); };
    box.querySelectorAll('[data-s]').forEach(c => tap(c, () => { if (S.pairs.includes(c.dataset.s)) return; ui.audio.tap(); sel = sel === c.dataset.s ? null : c.dataset.s; choose(); if (sel) ui.speak(SECRETS6[sel], 'N'); }));
    box.querySelectorAll('[data-t]').forEach(c => tap(c, () => {
      const t = c.dataset.t; if (c.classList.contains('done')) return;
      if (!sel) { ui.audio.tap(); ui.speak(SAYS6[t], 'N'); msg('Now tap one of the strange things on the left first.'); return; }
      if (PAIRS6[sel] === t) { S.pairs.push(sel); sel = null; choose(); ui.audio.right(); ui.audio.twang(); strings(); msg(S.pairs.length === 6 ? T.boardAll : T.boardFit); ui.speak(S.pairs.length === 6 ? T.boardAll : T.boardFit, 'N'); onPair?.(); if (S.pairs.length === 6) setTimeout(() => { if (box.isConnected && ui.panelOpen) { ui.close(); removeEventListener('resize', strings); res(6); } }, ui.fast ? 60 : 2600); return; }
      ui.audio.wrong(); c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 600); const g = T.boardWrongFor[t] || pick(T.boardWrong, slips++); msg(g); ui.speak(g, 'N');
    }));
    addEventListener('resize', strings); requestAnimationFrame(strings);
  });
}
// a row of faces: who told us?
export function accuse(ui, prompt, keys) {
  return new Promise(res => { ui.speak(prompt, 'N'); const box = ui.open(`<h3>Who?</h3><p>${prompt}</p><div class="faces">${keys.map(k => `<button class="face" data-f="${k}"><img src="${ui.faces[k]}" alt=""><span>${NAMES[k]}</span></button>`).join('')}</div>`, 'cork'); box.querySelectorAll('[data-f]').forEach(b => tap(b, () => { ui.close(); res(b.dataset.f); })); });
}

// ---------- two pictures of the same corridor, painted at nine o'clock and at midnight ----------
export const SPOTS6 = [[.18, .3], [.79, .66], [.47, .8], [.33, .5]];                // lamp, bucket, wool, cupboard door (fractions of the picture)
export function corridorPicture(night) {
  const c = document.createElement('canvas'); c.width = 520; c.height = 340; const g = c.getContext('2d'), W = 520, HH = 340, vx = 270, vy = 118;
  const poly = (pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); }, bristle = (n, a) => { for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${i % 2 ? '150,170,230' : '10,14,40'},${a})`; g.lineWidth = 1 + (i * 7 % 3); const x = (i * 97) % W, y = (i * 61) % HH; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + (i % 5) - 2, x + 26 + i % 17, y + (i % 7) - 3); g.stroke(); } };
  poly([[0, 0], [W, 0], [W, HH], [0, HH]], '#1c2650'); poly([[0, 0], [W, 0], [vx + 34, vy - 34], [vx - 34, vy - 34]], '#2a2c48'); poly([[0, 0], [vx - 34, vy - 34], [vx - 34, vy + 34], [0, HH]], '#28405a'); poly([[W, 0], [vx + 34, vy - 34], [vx + 34, vy + 34], [W, HH]], '#223254'); poly([[0, HH], [vx - 34, vy + 34], [vx + 34, vy + 34], [W, HH]], '#3a2c44'); poly([[190, HH], [vx - 12, vy + 34], [vx + 12, vy + 34], [380, HH]], '#6a2a3e'); poly([[vx - 34, vy - 34], [vx + 34, vy - 34], [vx + 34, vy + 34], [vx - 34, vy + 34]], '#141a38');
  const wallX = k => vx - 34 - (vx - 34) * k, top = k => vy - 34 - (vy - 34) * k, bot = k => vy + 34 + (HH - vy - 34) * k, door = (k0, k1, f, open) => { const x0 = wallX(k0), x1 = wallX(k1), t0 = top(k0) + (bot(k0) - top(k0)) * .22, t1 = top(k1) + (bot(k1) - top(k1)) * .22; poly([[x0, t0], [x1, t1], [x1, bot(k1)], [x0, bot(k0)]], open ? '#0a0c1c' : f); g.strokeStyle = '#a8823c'; g.lineWidth = 3; g.stroke(); if (!open) { g.fillStyle = '#d8b050'; g.beginPath(); g.arc(x1 + (x0 - x1) * .84, (t1 + bot(k1)) / 2 + 6, 3.4, 0, 7); g.fill(); } return [x0, x1, t0, t1, bot(k0), bot(k1)]; };
  door(.08, .2, '#5a3038'); const d = door(.3, .52, '#5a3038', night); door(.72, .98, '#5a3038');
  if (night) { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.fillStyle = ['#8a92b8', '#6a7298', '#9aa0b8'][(i + j) % 3]; g.fillRect(d[1] + 10 + j * 15, d[2] + 26 + i * 34, 13, 12); } poly([[d[0], d[2]], [d[0] + 34, d[2] + 16], [d[0] + 34, d[4] + 24], [d[0], d[4]]], '#6a3a42'); g.strokeStyle = '#a8823c'; g.stroke(); }
  const winK = [[.1, .24], [.36, .56], [.72, .98]]; for (const [k0, k1] of winK) { const x0 = vx + 34 + (W - vx - 34) * k0, x1 = vx + 34 + (W - vx - 34) * k1, a = k => top(k) + (bot(k) - top(k)) * .22, b = k => top(k) + (bot(k) - top(k)) * .56; poly([[x0, a(k0)], [x1, a(k1)], [x1, b(k1)], [x0, b(k0)]], '#7a9ad8'); g.strokeStyle = '#8a4a50'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#e8ecff'; for (let i = 0; i < 5; i++) g.fillRect(x0 + (x1 - x0) * ((i * .37 + .1) % 1), a(k0) + 8 + i * 5, 2.4, 2.4); }
  const lampAt = (x, y, s, lit) => { if (lit) { const gr = g.createRadialGradient(x, y, 0, x, y, 54 * s); gr.addColorStop(0, 'rgba(255,200,110,.75)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(x - 60 * s, y - 60 * s, 120 * s, 120 * s); } poly([[x - 9 * s, y - 10 * s], [x + 9 * s, y - 10 * s], [x + 17 * s, y + 9 * s], [x - 17 * s, y + 9 * s]], lit ? '#e8a050' : '#3a3440'); g.fillStyle = lit ? '#fff0c0' : '#1c1a24'; g.beginPath(); g.ellipse(x, y + 10 * s, 13 * s, 3.4 * s, 0, 0, 7); g.fill(); }; lampAt(94, 102, 1.1, !night); lampAt(219, 92, .55, true);
  const bucket = (x, y, s) => { poly([[x - 15 * s, y - 18 * s], [x + 15 * s, y - 18 * s], [x + 10 * s, y + 16 * s], [x - 10 * s, y + 16 * s]], '#b03030'); g.fillStyle = '#e8d0a0'; g.font = `bold ${13 * s}px Georgia`; g.textAlign = 'center'; g.fillText('FIRE', x, y + 4 * s); g.strokeStyle = '#c8a050'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 18 * s, 14 * s, Math.PI, 0); g.stroke(); }; if (night) { bucket(411, 224, 1.15); } else bucket(478, 286, 1.45);
  if (night) { g.strokeStyle = '#d83838'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(212, 262); g.bezierCurveTo(236, 286, 250, 250, 268, 274); g.bezierCurveTo(284, 294, 262, 300, 292, 262); g.stroke(); }
  bristle(210, .07); g.strokeStyle = '#8a6a34'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, HH - 12); return c;
}
export function spotDiff(ui) {
  return new Promise(res => {
    const found = new Set(); let slip = 0; ui.speak(T.diffText, 'N');
    const box = ui.open(`<h3>${T.diffTitle}</h3><p>${T.diffText}</p><div class="pics"><div class="pic" data-p="0"></div><div class="pic" data-p="1"></div></div><div class="lamps">${SPOTS6.map((_, i) => `<div class="lampd" data-l="${i}"></div>`).join('')}</div><div class="lmsg" id="dmsg"></div>`, 'cork wide');
    box.querySelectorAll('.pic').forEach((el, i) => { el.append(corridorPicture(i === 1)); el.addEventListener('click', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = SPOTS6.findIndex(([sx, sy], n) => !found.has(n) && Math.hypot((x - sx) * 1.5, y - sy) < .17);
      if (k < 0) { if (!SPOTS6.some(([sx, sy]) => Math.hypot((x - sx) * 1.5, y - sy) < .17)) { ui.audio.wrong(); const m = pick(T.diffMiss, slip++); box.querySelector('#dmsg').textContent = m; } return; }
      found.add(k); ui.audio.right(); box.querySelectorAll('.pic').forEach(p => { const m = document.createElement('i'); m.className = 'ring'; m.style.left = SPOTS6[k][0] * 100 + '%'; m.style.top = SPOTS6[k][1] * 100 + '%'; p.append(m); }); box.querySelector(`[data-l="${found.size - 1}"]`).textContent = '✓';
      if (found.size === SPOTS6.length) setTimeout(() => { ui.close(); res(true); }, ui.fast ? 60 : 1300);
    }); });
  });
}

// ---------- stand still on a stool, on a train: the train's own swing pushes the marker, the arrows push back ----------
export function balance(ui, need = 6) {
  return new Promise(res => {
    ui.speak(T.balText, 'N'); const box = ui.open(`<h3>${T.balTitle}</h3><p>${T.balText}</p><div class="bal"><div class="ok"></div><div class="mk"></div></div><div class="meas"><div></div></div><div class="balb"><button class="pbtn" data-b="-1">◀</button><button class="pbtn" data-b="1">▶</button></div>`);
    let x = 0, v = 0, got = 0, hold = 0, last = performance.now(), t = 0; const mk = box.querySelector('.mk'), bar = box.querySelector('.meas div');
    box.querySelectorAll('[data-b]').forEach(b => { const s = +b.dataset.b; b.addEventListener('pointerdown', e => { e.preventDefault(); hold = s; }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { if (hold === s) hold = 0; }); });
    const key = e => { hold = e.type === 'keyup' ? 0 : e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : e.code === 'ArrowRight' || e.code === 'KeyD' ? 1 : hold; }; addEventListener('keydown', key); addEventListener('keyup', key);
    const step = now => {
      if (!box.isConnected || !ui.panelOpen) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      v += (train.swing * 1.5 + Math.sin(t * 1.1) * .34 + Math.sin(t * 2.3 + 1) * .2 + hold * 1.35 - x * .12 - v * 1.5) * dt; x = Math.max(-1, Math.min(1, x + v * dt)); if (Math.abs(x) === 1) v = 0;
      const good = Math.abs(x) < .4; if (good) got += dt; mk.style.left = 50 + x * 47 + '%'; mk.classList.toggle('good', good); mk.style.transform = `translate(-50%,-50%) rotate(${x * 24}deg)`; bar.style.width = Math.min(100, got / need * 100) + '%'; window.__bal = x;
      if (got >= need) { removeEventListener('keydown', key); removeEventListener('keyup', key); ui.audio.right(); ui.close(); res(true); return; } requestAnimationFrame(step);
    }; requestAnimationFrame(step);
  });
}

// ---------- listen, then sing it back ----------
export function echo(ui, code, rounds = [3, 4, 5]) {
  return new Promise(res => {
    const keys = [['Krr', 57], ['Kaa', 62], ['Kee', 66], ['Kwit', 69]]; let round = 0, at = 0, busy = true, gag = 0;
    const box = ui.open(`<h3>${T.crowTitle}</h3><p>${T.crowText}</p><div class="lamps">${rounds.map((_, i) => `<div class="lampd" data-l="${i}"></div>`).join('')}</div><div class="notes">${keys.map(([n], i) => `<button class="note n${i}" data-k="${i}">${n}</button>`).join('')}</div><div class="choices"><button class="pbtn" data-again>Hear it again</button></div><div class="lmsg" id="emsg"></div>`);
    const btn = i => box.querySelector(`[data-k="${i}"]`), light = async (i, ms) => { ui.audio.chirp(keys[i][1] + 12); btn(i).classList.add('lit'); await wait(ms); btn(i).classList.remove('lit'); await wait(ms * .3); };
    const play = async () => { busy = true; at = 0; await wait(ui.fast ? 20 : 500); for (const k of code.slice(0, rounds[round])) { if (!box.isConnected) return; await light(k, ui.fast ? 15 : 430); } busy = false; };
    ui.speak(T.crowText, 'N'); box.querySelectorAll('[data-k]').forEach(b => tap(b, async () => {
      if (busy) return; const k = +b.dataset.k; light(k, 160);
      if (code[at] !== k) { busy = true; ui.audio.wrong(); const g = pick(T.crowGags, gag++); box.querySelector('#emsg').textContent = g; ui.speak(g, 'N'); await wait(ui.fast ? 30 : 1900); return play(); }
      if (++at < rounds[round]) return; box.querySelector(`[data-l="${round}"]`).textContent = '♪'; ui.audio.right(); box.querySelector('#emsg').textContent = '';
      if (++round < rounds.length) { busy = true; await wait(ui.fast ? 20 : 900); return play(); } busy = true; await wait(ui.fast ? 20 : 900); ui.close(); res(true);
    })); tap(box.querySelector('[data-again]'), () => { if (!busy) play(); }); play();
  });
}

// ---------- everybody pull: tap, tap, tap. It slips back a little, but never far. onPull(0..1) moves the picture. ----------
export function pull(ui, onPull) {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'pull'; w.innerHTML = `<div class="ptip">${T.pullAsk}</div><div class="prope"><div></div></div><button class="btn act big">PULL!</button>`; document.body.append(w); ui.speak(T.pullAsk, 'N');
    let k = 0, best = 0, n = 0, last = performance.now(); const bar = w.querySelector('.prope div'), b = w.querySelector('button');
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); k = Math.min(1, k + .058); best = Math.max(best, k); if (n++ % 3 === 0) { const s = document.createElement('div'); s.className = 'shout'; s.textContent = pick(T.pullShout, n / 3 | 0); s.style.left = 18 + (n * 37 % 60) + '%'; w.append(s); setTimeout(() => s.remove(), 900); } ui.audio.creak(.25); ui.audio.thud(.35); onPull(k, true); });
    const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (k >= 1) { w.remove(); res(); return; } k = Math.max(best - .12, k - dt * .07, 0); bar.style.width = k * 100 + '%'; onPull(k, false); requestAnimationFrame(step); }; requestAnimationFrame(step);
  });
}

// ---------- the corridor at night: is the train loud enough to cover our feet? ----------
let sign;
export function hush(state, k = 0) {                                                 // null | 'loud' | 'quiet'
  sign ||= (() => { const d = document.createElement('div'); d.id = 'hush'; d.innerHTML = '<span></span><b></b><i><u></u></i>'; document.body.append(d); return d; })();
  if (sign.dataset.s !== String(state)) { sign.dataset.s = String(state); sign.style.display = state ? 'flex' : 'none'; if (state) { sign.children[0].textContent = state === 'loud' ? '🚂' : '🤫'; sign.children[1].textContent = state === 'loud' ? T.loud : T.quiet; } }
  if (state) sign.querySelector('u').style.width = k * 100 + '%';
}
