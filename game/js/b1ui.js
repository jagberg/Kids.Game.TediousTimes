// b1ui.js — the music-box puzzle for "The Longest Night": listen to the lullaby, then set its pins. The lamps show it too, so it works with the sound off.
const tap = (el, fn) => el.addEventListener('click', e => { e.stopPropagation(); fn(e); });
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEYS = [[73, '\u2744\uFE0F', 'low'], [74, '\u{1F319}', ''], [76, '\u2B50', ''], [78, '\u{1F54A}\uFE0F', 'high']];
// tune: midi notes, all of them in KEYS. Resolves true when it has been played right, null if the player closes it.
export function lullaby(G, tune, words) {
  const ui = G.ui, A = G.audio; return new Promise(res => {
    const box = ui.open(`<h3>${words.title}</h3><p class="b1say">${words.text}</p><div class="b1pins">${tune.map((_, i) => `<i data-i="${i}"></i>`).join('')}</div><div class="b1keys">${KEYS.map(([m, e, h]) => `<button class="b1key" data-m="${m}"><b>${e}</b><small>${h}</small></button>`).join('')}</div><div class="choices"><button class="pbtn" data-h>${words.again}</button></div>`, 'b1tune'); ui.closable(box, res);
    const pins = [...box.querySelectorAll('.b1pins i')], keys = [...box.querySelectorAll('.b1key')], say = box.querySelector('.b1say'); let at = 0, busy = false;
    const ring = (m, d = 420) => { A.box(m, A.now || 0, .9, .3); const k = keys.find(b => +b.dataset.m === m); k.classList.add('on'); setTimeout(() => k.classList.remove('on'), d); }, ok = f => { if (A.ok) f(); };
    const play = async () => { if (busy) return; busy = true; for (const m of tune) { ok(() => A.box(m, A.now, .9, .3)); const k = keys.find(b => +b.dataset.m === m); k.classList.add('on'); await wait(ui.fast ? 30 : 480); k.classList.remove('on'); await wait(ui.fast ? 10 : 130); } busy = false; };
    const reset = () => { at = 0; pins.forEach(p => p.className = ''); };
    keys.forEach(b => tap(b, async () => {
      if (busy) return; const m = +b.dataset.m; ok(() => A.box(m, A.now, .9, .3)); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 260);
      if (m === tune[at]) { pins[at].className = 'on'; at++; if (at === tune.length) { busy = true; await wait(ui.fast ? 40 : 700); A.right(); ui.close(); res(true); } }
      else { busy = true; pins[at].className = 'no'; say.textContent = words.oops; await wait(ui.fast ? 30 : 650); reset(); busy = false; play(); }       // no penalty: she simply hums it again
    })); tap(box.querySelector('[data-h]'), () => { reset(); play(); }); setTimeout(play, ui.fast ? 10 : 700); void ring;
  });
}
