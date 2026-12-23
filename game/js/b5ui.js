// b5ui.js — the panels of "The Day That Wouldn't End": the Good Day List, the sun dial, the hand bell, and three small things done with a finger (the letter, the tune, the rope).
import { TB, CARD, WHO, STEPS, PARTS, AIM } from './b5story.js';
import { BELL5, ring5 } from './b5music.js';
const tap = (el, fn) => el.addEventListener('click', e => { e.stopPropagation(); fn(e); }), $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- pictures ----------
const STAR = 'M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.2L12 17.7l-6.4 3.6L7 14.1l-5.3-5 7.2-.9z';
export const star5 = (on, cls = '') => `<svg class="b5star${on ? ' on' : ''} ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg>`;
const SUN = [[17, 36], [38, 14], [62, 14], [83, 36]], SKY5 = [['#9cc4d8', '#f0d8b0'], ['#5c9ccc', '#c4e0ea'], ['#7fa6c0', '#f0c474'], ['#3c3c6c', '#e0764a']];
export const sky5 = (p, cls = '') => `<svg class="b5sky ${cls}" viewBox="0 0 100 60" aria-hidden="true"><defs><linearGradient id="b5g${p}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY5[p][0]}"/><stop offset="1" stop-color="${SKY5[p][1]}"/></linearGradient></defs><rect width="100" height="60" rx="9" fill="url(#b5g${p})"/><path d="M12 45 A38 38 0 0 1 88 45" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="2 4"/>${SUN.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === p ? 9.5 : 2.6}" fill="${i === p ? (p === 3 ? '#ffb060' : '#ffe27a') : '#fff'}" ${i === p ? 'stroke="#fff8d8" stroke-width="2"' : 'opacity=".75"'}/>`).join('')}<path d="M0 60 V49 Q25 41 50 47 T100 45 V60Z" fill="#4a6a3a"/><path d="M46 47 V31 L50 24 L54 31 V47Z" fill="#54483c"/></svg>`;

// ---------- always on screen: the aim, the list button, and the dial ----------
export function chrome5(on, { gold = 0, part = 0, list = false, aim = 0, tomorrow = false } = {}, cb) {
  let w = $('b5bar'); if (!on) { if (w) w.hidden = true; $('b5aim')?.remove(); return; }
  if (!w) { w = Object.assign(document.createElement('div'), { id: 'b5bar', innerHTML: '<button id="b5list" aria-label="The Good Day List"></button><button id="b5dial" aria-label="The sun dial"></button>' }); $('hud').append(w); tap($('b5list'), () => w.cb.list()); tap($('b5dial'), () => w.cb.dial()); }
  w.hidden = false; w.cb = cb; const L = $('b5list'), D = $('b5dial'); L.hidden = !list; D.hidden = tomorrow;
  L.innerHTML = `<span class="b5stars">${WHO.map((_, i) => star5(i < gold)).join('')}</span><b>Good Day List</b><i>${TB.of6(gold)}</i>`; D.innerHTML = `${sky5(part)}<b>${PARTS[part]}</b>`; D.dataset.part = part;
  let a = $('b5aim'); if (!list && !tomorrow) return a?.remove(); if (!a) { a = Object.assign(document.createElement('div'), { id: 'b5aim' }); $('goal').before(a); } a.textContent = AIM[aim];
}

// ---------- the Good Day List ----------
// model: { faces, done(who) -> how many steps ticked (0..3), lock(who) -> why it is shut, or '', next(who) -> the next thing to do, now: { text } for everything that isn't a person, cur, notes(who) }
export function list5(ui, M) {
  return new Promise(res => {
    let sel = M.cur; const box = ui.open('', 'b5page'), gold = WHO.filter(w => M.done(w) > 2).length;
    const draw = () => {
      const c = sel && CARD[sel], n = sel ? M.done(sel) : 0, shut = sel ? M.lock(sel) : '', tile = w => { const k = M.done(w); return `<button class="b5tile${w === sel ? ' sel' : ''}${k > 2 ? ' gold' : ''}${M.lock(w) ? ' shut' : ''}" data-w="${w}">${k > 2 ? star5(1, 'big') : ''}<img src="${M.faces[CARD[w].face] || ''}" alt=""><b>${CARD[w].name}</b><span class="b5dots">${[0, 1, 2].map(i => `<u class="${i < k ? 'on' : ''}">${i < k ? '&#10003;' : i + 1}</u>`).join('')}</span></button>`; };
      box.innerHTML = `<h3>${TB.listT} <span class="b5count">${star5(1)} ${TB.of6(gold)}</span></h3><p class="b5aimP">${AIM[gold > 5 ? 1 : 0]}</p><div class="b5tiles">${WHO.map(tile).join('')}</div>`
        + (c ? `<div class="b5card${n > 2 ? ' gold' : ''}"><div class="b5who"><img src="${M.faces[c.face] || ''}" alt=""><div><h4>${c.name}, ${c.job}</h4><p>${c.wrong} <span class="b5when">${sky5(c.part, 'mini')}${PARTS[c.part]}</span></p></div></div>
          <ol class="b5steps">${STEPS.map((t, i) => `<li class="${i < n ? 'ok' : i === n && !shut ? 'now' : ''}"><u>${i < n ? '&#10003;' : i + 1}</u><div><b>${t}</b>${i < n ? `<span>${c.done[i]}</span>` : ''}</div></li>`).join('')}</ol>
          ${n > 2 ? `<p class="b5yes">${star5(1)} ${TB.gold}</p>` : shut ? `<p class="b5no">${shut}</p>` : `<div class="b5next"><div><i>${TB.next}</i>${M.next(sel)}</div><button class="pbtn" data-go="${sel}">${TB.showMe}</button></div>`}</div>`
          : `<div class="b5card"><div class="b5next"><div><i>${TB.next}</i>${M.now}</div><button class="pbtn" data-go="">${TB.showMe}</button></div></div>`);
      ui.closable(box, () => res(null)); box.querySelectorAll('[data-w]').forEach(b => tap(b, () => { sel = b.dataset.w; ui.audio.page(); draw(); })); box.querySelectorAll('[data-go]').forEach(b => tap(b, () => { ui.close(); res({ go: b.dataset.go }); }));
    }; ui.audio.page(); draw();
  });
}

// ---------- the hand bell: four parts of the day, each with the faces of the people who need something then ----------
export function bell5(ui, { now, faces, need, only = -1, wantText }) {
  return new Promise(res => {
    const box = ui.open(`<h3>${TB.bellT0}</h3><p>${TB.bellNow(PARTS[now])}</p>${wantText ? `<p class="b5want">${wantText}</p>` : ''}<div class="b5parts">${PARTS.map((p, i) => { const list = faces[i], label = i === now ? TB.bellHere + ' ' + p : i > now ? TB.bellGo[i] : TB.bellAgain[i]; return `<button class="b5part${i === need ? ' want' : ''}${i === now ? ' here' : ''}" data-p="${i}"${i === now ? ' disabled' : ''}>${sky5(i)}<b>${p}</b><span class="b5faces">${list.length ? list.map(f => `<img src="${f}" alt="">`).join('') : `<em>${TB.bellNobody}</em>`}</span><i>${label}</i>${i === need ? `<strong>${TB.bellPick}</strong>` : ''}</button>`; }).join('')}</div><p class="b5foot">${only < 0 ? TB.bellFoot : ''}</p>`, 'b5page b5bellP');
    ui.closable(box, () => res(null)); box.querySelectorAll('[data-p]').forEach(b => tap(b, () => { const p = +b.dataset.p; if (only >= 0 && p !== only) { ui.audio.wrong(); const f = box.querySelector('.b5foot'); f.innerHTML = `<b>${TB.bellFirst(PARTS[only])}</b>`; ui.speak(TB.bellFirst(PARTS[only]), 'N'); return; } ui.close(); res(p); }));
  });
}
export const ask5 = (ui, q, list) => new Promise(res => { ui.speak(q, 'N'); const box = ui.open(`<h3>${q}</h3><div class="b5ask">${list.map((t, i) => `<button class="b5opt" data-a="${i}">${t}</button>`).join('')}</div>`, 'b5page'); box.querySelectorAll('[data-a]').forEach(b => tap(b, () => { ui.close(); res(+b.dataset.a); })); });
export const big5 = ui => new Promise(res => { const box = ui.open(`<div class="b5row6">${Array.from({ length: 6 }, (_, i) => star5(1, 's' + i)).join('')}</div><h3>${TB.bigT}</h3><p>${TB.bigP}</p><button class="pbtn" data-ok>${TB.bigB}</button>`, 'b5page b5big'); ui.speak(TB.bigT + ' ' + TB.bigP, 'N'); tap(box.querySelector('[data-ok]'), () => { ui.close(); res(); }); });

// ---------- things done with a finger. Pointer events, touch-action: none, and nothing underneath moves. ----------
function drag(el, move, up) { let id = null, x = 0, y = 0; el.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; try { el.setPointerCapture(id); } catch { /* a synthetic pointer */ } e.preventDefault(); e.stopPropagation(); }); el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; e.preventDefault(); move(e.clientX - x, e.clientY - y); }); for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, e => { if (e.pointerId !== id) return; id = null; up(); }); }

// their mother's letter: two torn halves, to be pushed together. Near enough is good enough.
export function letter5(ui) {
  return new Promise(res => {
    const half = (s, l) => `<div class="b5half ${s}" data-half="${s}">${l.map(t => `<p>${t}</p>`).join('')}</div>`, box = ui.open(`<h3>${TB.letterT}</h3><div class="b5desk">${half('l', TB.letterL)}${half('r', TB.letterR)}</div><p class="b5foot">&nbsp;</p>`, 'b5page b5letter'), desk = box.querySelector('.b5desk'), P = {}; let over = false; ui.speak(TB.letterT, 'N');
    for (const s of ['l', 'r']) { const el = box.querySelector('.b5half.' + s), p = P[s] = { el, x: s === 'l' ? -70 : 70, y: s === 'l' ? -18 : 22, a: s === 'l' ? -5 : 6, bx: 0, by: 0 }; p.bx = p.x; p.by = p.y; const put = () => { el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.a}deg)`; }; put(); p.put = put; drag(el, (dx, dy) => { if (over) return; const W = desk.clientWidth / 2 - 60, H = 90; p.x = Math.max(-W, Math.min(W, p.bx + dx)); p.y = Math.max(-H, Math.min(H, p.by + dy)); put(); check(); }, () => { p.bx = p.x; p.by = p.y; }); }
    const check = async () => { const dx = P.r.x - P.l.x, dy = P.r.y - P.l.y; if (Math.abs(dx) > 34 || Math.abs(dy) > 34) return; over = true; for (const s of ['l', 'r']) { const p = P[s]; p.x = p.y = p.a = 0; p.el.classList.add('snap'); p.put(); } ui.audio.page(); ui.audio.right(); box.querySelector('.b5foot').innerHTML = `<b>${TB.letterOk}</b>`; await sleep(ui.fast ? 200 : 2600); ui.close(); res(true); };
  });
}

// Minnow's tune on five coloured bells. The colours are written down, so there is nothing to remember; a wrong bell only means starting again.
export function tune5(ui) {
  const C = { red: '#c8443c', yellow: '#e2b23c', blue: '#3c78b8', green: '#4a9450' }, SEQ = ['red', 'yellow', 'blue', 'blue', 'green'];
  return new Promise(res => {
    let at = 0, over = false; const box = ui.open(`<h3>${TB.tuneT}</h3><p class="b5say">${TB.tuneSay}</p><div class="b5seq">${SEQ.map(c => `<u style="--c:${C[c]}"></u>`).join('')}</div><div class="b5bells">${Object.keys(C).map(c => `<button class="b5bell" data-c="${c}" style="--c:${C[c]}"><svg viewBox="0 0 100 110"><path d="M44 4h12v12h-12z" fill="#6a4a2a"/><path d="M50 14c24 0 27 22 29 46 1 14 7 20 13 27H8c6-7 12-13 13-27 2-24 5-46 29-46z" fill="${C[c]}" stroke="#2a1a10" stroke-width="3"/><path d="M34 26c-6 12-7 24-8 40" stroke="#fff" stroke-opacity=".55" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="50" cy="96" r="9" fill="#e8c060" stroke="#2a1a10" stroke-width="3"/></svg>${c}</button>`).join('')}</div>`, 'b5page b5tuneP'), dots = [...box.querySelectorAll('.b5seq u')], lit = () => dots.forEach((d, i) => d.className = i < at ? 'on' : i === at ? 'now' : ''); lit(); ui.speak(TB.tuneSay, 'N'); ui.closable(box, () => res(false));
    box.querySelectorAll('[data-c]').forEach(b => b.addEventListener('pointerdown', async e => { e.preventDefault(); e.stopPropagation(); if (over) return; const c = b.dataset.c; ring5(ui.audio, BELL5[c]); b.classList.remove('swing'); void b.offsetWidth; b.classList.add('swing'); if (c !== SEQ[at]) { at = 0; lit(); box.querySelector('.b5say').textContent = TB.tuneNo; return; } at++; lit(); if (at < SEQ.length) return; over = true; await sleep(ui.fast ? 100 : 900); ui.close(); res(true); }));
  });
}

// the rope of the Big Bell: pulled right down, three times. The room stays in view; pull(k) moves the real bell. ring(i) rings it.
export function rope5(ui, { pull, ring }) {
  return new Promise(res => {
    document.body.classList.add('b5roping'); const box = ui.open(`<div class="b5ropeT">${TB.bellT}</div><div class="b5ropeW"><div class="b5rope" data-rope><i></i></div></div>`, 'b5ropeP'), el = box.querySelector('[data-rope]'), T = box.querySelector('.b5ropeT'), D = 150; let n = 0, y = 0, armed = true, over = false, bk = 0; ui.speak(TB.bellT, 'N');
    const set = v => { y = Math.max(0, Math.min(D, v)); el.style.transform = `translateY(${y}px)`; pull(y / D); };
    drag(el, (dx, dy) => { if (over) return; clearInterval(bk); set(dy); if (y < D * .3) armed = true; if (y >= D * .92 && armed) { armed = false; ring(n); T.innerHTML = TB.bellN[n]; ui.speak(TB.bellN[n], 'N'); n++; box.dataset.n = n; if (n === 3) { over = true; setTimeout(() => { document.body.classList.remove('b5roping'); ui.close(); res(); }, ui.fast ? 200 : 2600); } } }, () => { const a = y; let k = 0; clearInterval(bk); bk = setInterval(() => { k += .12; set(a * (1 - k)); if (k >= 1) { clearInterval(bk); set(0); armed = true; } }, 16); });
  });
}
