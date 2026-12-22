// ui7.js — the panels and small games of Chapter Seven: the suspects page, Alia's "where to?", Mrs. Gribble's scales, sliding the
// lemonade, the windmill brake, everybody heaving together, and the photograph. None of them can be lost, and all of them work with taps alone.
import { SUSPECTS7, WHO7, SAID7, ODD7, T7 as T } from './story7.js';
import { NAMES } from './story.js';

const tap = (el, fn) => el.addEventListener('click', e => { e.stopPropagation(); fn(e); });
const pick = (list, k) => list[k % list.length];

// ---------- the suspects page ----------
// S.heard: ids of SAID7 the player has actually heard. S.odd: strange things found. S.solved: strange things explained. S.guess: her own mark.
// S.cleared: suspects who have turned out to be innocent. The page never says more than the player has been told.
export function suspects(ui, S, { onMark, photo } = {}) {
  return new Promise(res => {
    let who = S.guess || SUSPECTS7[0], view = 'who';
    const draw = () => {
      const heard = Object.entries(SAID7).filter(([k, v]) => v[1] === who && S.heard.includes(k)), odd = Object.keys(ODD7).filter(k => S.odd.includes(k));
      const row = SUSPECTS7.map(k => `<button class="susp${k === who && view === 'who' ? ' on' : ''}${S.cleared.includes(k) ? ' clear' : ''}" data-w="${k}"><img src="${ui.faces[k] || ''}" alt=""><b>${NAMES[k]}</b>${S.guess === k ? '<i class="star">★</i>' : ''}${S.cleared.includes(k) ? `<em>${T.pageOut}</em>` : ''}</button>`).join('');
      const left = view === 'odd' ? `<h4>${T.pageOdd}</h4><ul class="odd">${odd.map(k => `<li class="${S.solved.includes(k) ? 'done' : ''}">${ODD7[k].t}${S.solved.includes(k) ? `<b>${ODD7[k].ans}</b>` : ''}</li>`).join('')}</ul>`
        : `<h4>${NAMES[who]} <small>${WHO7[who]}</small></h4>${heard.map(([, [by, , t]]) => `<p class="said">${ui.faces[by] ? `<img src="${ui.faces[by]}" alt="">` : ''}<span>“${t}”<i>${NAMES[by]}</i></span></p>`).join('') || `<p class="said"><span>${T.pageNone}</span></p>`}<div class="mark"><button class="pbtn" data-m>${S.guess === who ? T.pageMarked : T.pageMark}</button></div>`;
      const box = ui.open(`<h3>${T.pageT}</h3><p class="btip">${T.pageTip}</p><div class="susps">${row}</div><div class="stabs"><button class="tab${view === 'odd' ? ' on' : ''}" data-odd>${T.pageOdd} (${odd.length})</button>${photo ? `<button class="tab" data-photo>${T.pagePhoto}</button>` : ''}</div><div class="spage">${left}</div>`, 'cork page7');
      ui.closable(box, () => res(S.guess));
      box.querySelectorAll('[data-w]').forEach(b => tap(b, () => { who = b.dataset.w; view = 'who'; ui.audio.page(); draw(); }));
      tap(box.querySelector('[data-odd]'), () => { view = view === 'odd' ? 'who' : 'odd'; ui.audio.page(); draw(); });
      const p = box.querySelector('[data-photo]'); if (p) tap(p, async () => { ui.close(); await showPhoto(ui, photo); draw(); });
      const m = box.querySelector('[data-m]'); if (m) tap(m, () => { S.guess = S.guess === who ? null : who; ui.audio.clunk(); onMark?.(); draw(); });
    };
    draw();
  });
}
// the photograph, held up close
export function showPhoto(ui, src) { return new Promise(res => { ui.speak(T.photoP, 'N'); const box = ui.open(`<h3>${T.photoT}</h3><div class="photo7"><img src="${src}" alt="Four children in the dark. Somebody is standing behind them."></div><p>${T.photoP}</p>`, 'cork'); ui.closable(box, () => res()); }); }
// five faces: which of them is it?
export function accuse7(ui, S) {
  return new Promise(res => { ui.speak(T.accuseAsk, 'N'); const box = ui.open(`<h3>${T.accuseT}</h3><p>${T.accuseAsk}</p><div class="faces">${SUSPECTS7.map(k => `<button class="face" data-f="${k}"><img src="${ui.faces[k]}" alt=""><span>${NAMES[k]}${S.guess === k ? ' ★' : ''}</span></button>`).join('')}</div><p class="btip">${T.accuseWhy}</p><div class="choices"><button class="pbtn" data-look>${T.pageT}</button></div>`, 'cork'); box.querySelectorAll('[data-f]').forEach(b => tap(b, () => { ui.close(); res(b.dataset.f); })); tap(box.querySelector('[data-look]'), () => { ui.close(); res('look'); }); });
}

// ---------- Alia: where to? places: [{ id, state: 'ok' | 'here' | 'shut' }] ----------
export function places7(ui, places, left) {
  return new Promise(res => { const box = ui.open(`<h3>${T.hopT}</h3><p>${T.hopP.replace('{n}', left)}</p><div class="hops">${places.map(p => `<button class="hop" data-p="${p.id}"${p.state === 'ok' ? '' : ' disabled'}><span>${T.icons[p.id]}</span>${T.places[p.id]}<small>${p.state === 'here' ? T.hopHere : p.state === 'shut' ? T.hopShut : ''}</small></button>`).join('')}</div>`); ui.closable(box, res); box.querySelectorAll('.hop:not([disabled])').forEach(b => tap(b, () => { ui.close(); res(b.dataset.p); })); });
}

// ---------- Mrs. Gribble's scales: add tins until both sides are level. Three goes, each a little heavier. ----------
export function scales(ui) {
  const ROUNDS = [[7, [1, 2, 4, 5]], [11, [2, 3, 5, 6]], [16, [1, 4, 5, 7, 9]]];
  return new Promise(res => {
    let r = 0; const go = () => {
      const [need, tins] = ROUNDS[r], on = new Set(); let done = false; const ask = T.scaleAsk.replace('{n}', need); ui.speak(ask, 'N');
      const box = ui.open(`<h3>${T.scaleT} <small>${r + 1} / ${ROUNDS.length}</small></h3><p>${ask}</p><div class="scale"><div class="beam"><div class="pan sug"><u>SUGAR</u><b>${need}</b></div><div class="pan tin"><div class="on"></div><b>0</b></div></div><div class="stand"></div></div><div class="tins">${tins.map((t, i) => `<button class="tinb" data-t="${i}">${t}</button>`).join('')}</div><div class="lmsg"></div>`), beam = box.querySelector('.beam'), msg = box.querySelector('.lmsg');
      const show = () => { const sum = [...on].reduce((n, i) => n + tins[i], 0); beam.style.setProperty('--a', Math.max(-14, Math.min(14, (sum - need) * 2.2)) + 'deg'); box.querySelector('.tin > b').textContent = sum; box.querySelector('.on').innerHTML = [...on].map(i => `<s>${tins[i]}</s>`).join(''); box.querySelectorAll('.tinb').forEach(b => b.classList.toggle('used', on.has(+b.dataset.t))); msg.innerHTML = sum > need ? T.scaleOver : ''; if (sum === need && !done) { done = true; ui.audio.right(); msg.innerHTML = T.scaleDone; setTimeout(() => { if (++r < ROUNDS.length) go(); else { ui.close(); res(true); } }, ui.fast ? 60 : 1500); } };
      box.querySelectorAll('.tinb').forEach(b => tap(b, () => { if (done) return; const i = +b.dataset.t; on.has(i) ? on.delete(i) : on.add(i); ui.audio.clunk(); show(); })); show();
    }; go();
  });
}
// ---------- the lemonade: stop the marker in the green. onSlide(k): 0 soft .. 1 too hard, ok ----------
export function slide(ui, onSlide, need = 3) {
  return new Promise(res => {
    document.getElementById('toast').classList.remove('on'); ui.speak(T.slideAsk, 'N'); const w = document.createElement('div'); w.className = 'pull slide7'; w.innerHTML = `<div class="ptip">${T.slideAsk}</div><div class="shot7"><i></i><u></u></div><div class="smsg7"></div><button class="btn act big">${T.slideBtn}</button>`; document.body.append(w);
    let k = 0, dir = 1, n = 0, hits = 0, busy = false, last = performance.now(), lo = .52, hi = .78; const mk = w.querySelector('u'), z = w.querySelector('i'), msg = w.querySelector('.smsg7'); const zone = () => { z.style.left = lo * 100 + '%'; z.style.width = (hi - lo) * 100 + '%'; }; zone();
    const step = now => { if (!w.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (!busy) { k += dir * dt * (.62 + hits * .1); if (k > 1) { k = 1; dir = -1; } if (k < 0) { k = 0; dir = 1; } mk.style.left = k * 100 + '%'; } window.__slide = { k, lo, hi, busy }; requestAnimationFrame(step); }; requestAnimationFrame(step);
    w.querySelector('button').addEventListener('pointerdown', async e => { e.preventDefault(); e.stopPropagation(); if (busy) return; busy = true; const ok = k >= lo && k <= hi, t = ok ? pick(T.slideHit, hits) : k < lo ? pick(T.slideSoft, n) : pick(T.slideHard, n); n++; ui.audio.slide(); await onSlide(k < lo ? .5 : ok ? .8 : 1.15, ok); msg.textContent = t; ui.speak(t, 'N'); if (ok) { hits++; ui.audio.right(); lo = [.52, .3, .62][hits % 3]; hi = lo + .24; } else ui.audio.wrong(); setTimeout(() => { if (hits >= need) { w.remove(); res(true); return; } zone(); msg.textContent = ''; busy = false; }, ui.fast ? 60 : 1500); });
  });
}
// ---------- the windmill brake: at(): true while the boot hangs low enough. onPull(ok) plays what happens ----------
export function brake(ui, at, onPull) {
  return new Promise(res => { document.getElementById('toast').classList.remove('on'); ui.speak(T.millAsk, 'N'); const w = document.createElement('div'); w.className = 'pull'; w.innerHTML = `<div class="ptip">${T.millAsk}</div><button class="btn act big">${T.millBtn}</button>`; document.body.append(w); let busy = false, n = 0; const tip = w.querySelector('.ptip'); w.querySelector('button').addEventListener('pointerdown', async e => { e.preventDefault(); e.stopPropagation(); if (busy) return; busy = true; const ok = at(); if (!ok) { const t = pick(T.millMiss, n++); tip.textContent = t; ui.speak(t, 'N'); } await onPull(ok); if (ok) { w.remove(); return res(); } tip.innerHTML = T.millAsk; busy = false; }); });
}
// ---------- everybody together: tap to heave. It never slips back far. ----------
export function heave(ui, { ask, btn, shout, onPull, step: st = .056 }) {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'pull heave7'; w.innerHTML = `<div class="ptip">${ask}</div><div class="prope"><div></div></div><button class="btn act big">${btn}</button>`; document.getElementById('toast').classList.remove('on'); document.body.append(w); ui.speak(ask, 'N'); let k = 0, best = 0, n = 0, last = performance.now(); const bar = w.querySelector('.prope div');
    w.querySelector('button').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); k = Math.min(1, k + st); best = Math.max(best, k); if (n++ % 3 === 0) { const s = document.createElement('div'); s.className = 'shout'; s.textContent = pick(shout, n / 3 | 0); s.style.left = 18 + (n * 37 % 60) + '%'; w.append(s); setTimeout(() => s.remove(), 900); } onPull(k, true); });
    const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (k >= 1) { w.remove(); res(); return; } k = Math.max(best - .12, k - dt * .07, 0); bar.style.width = k * 100 + '%'; onPull(k, false); requestAnimationFrame(step); }; requestAnimationFrame(step);
  });
}
