// ui.js — everything that is HTML: dialogue, HUD, buttons, the notebook, the inventing bench and the puzzles.
import { WORDS, WORD_ORDER, WORD_CH, CLUES, GADGETS, JUNK, JUNK_ICON, NAMES, T, shift } from './story.js';
import { clean, voiceId, recorded } from './voice.js';
import { WORDS2 } from './story2.js';
import { WORDS3 } from './story3.js';
import { WORDS4 } from './story4.js';
import { WORDS5 } from './story5.js';
import { WORDS6 } from './story6.js';
import { WORDS7 } from './story7.js';

const SHELF = [['One', 'St. Shiver\u2019s Infirmary'], ['Two', 'Grimstone Grammar'], ['Three', 'The Serpentarium'], ['Four', 'Wailing Window House'], ['Five', 'The Clockwork Works'], ['Six', 'The Moonlight Rattler'], ['Seven', 'Little Shade'], ['Eight']];      // the chapter shelf on the title screen
const EXTRA = { 11: 'The Longest Night', 12: 'Presley\u2019s Night Out', 13: 'The Smallest House in the World', 14: 'The Gallery After Dark', 15: 'The Day That Wouldn\u2019t End', 16: 'The Hotel for Ghosts' };        // the bonus chapters
const titleOf = n => EXTRA[n] ? `Bonus chapter \u00b7 ${EXTRA[n]}` : `Chapter ${SHELF[n - 1].join(' \u00b7 ')}`;
const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const tap = (el, fn) => el.addEventListener('click', e => { e.stopPropagation(); fn(e); });

export class UI {
  constructor(audio) {
    this.audio = audio; this.faces = {}; this.thumbs = {}; this.handlers = {}; this.talking = false; this.panelOpen = false; this.bubbles = []; this.chapter = 1;
    for (const [id, name] of [['btnAction', 'action'], ['btnLouis', 'louis'], ['btnPresley', 'presley'], ['btnInvent', 'invent'], ['btnSqueak', 'squeak'], ['btnVanish', 'vanish'], ['btnHeart', 'heart'], ['btnBook', 'book'], ['btnMute', 'mute'], ['btnClue', 'clue'], ['btnAlia', 'alia']])
      tap($(id), () => { this.audio.tap(); this.handlers[name]?.(); });
    tap($('toast'), () => $('toast').classList.remove('on'));
    // read-aloud narration with the iPad's built-in voices; choice remembered on the device
    this.voiceOn = localStorage.getItem('tt-voice') !== '0';
    const vb = $('btnVoice'), label = () => { vb.innerHTML = this.voiceOn ? 'Voice<br>on' : 'Voice<br>off'; };
    label();
    tap(vb, () => { this.audio.tap(); this.voiceOn = !this.voiceOn; try { localStorage.setItem('tt-voice', this.voiceOn ? '1' : '0'); } catch { /* private browsing */ } label(); if (!this.voiceOn) this.stopVoice(); });
    this.btn = { action: $('btnAction'), louis: $('btnLouis'), presley: $('btnPresley'), invent: $('btnInvent'), squeak: $('btnSqueak'), vanish: $('btnVanish'), heart: $('btnHeart'), book: $('btnBook'), mute: $('btnMute'), clue: $('btnClue') };
  }
  on(name, fn) { this.handlers[name] = fn; }

  // ----- title / fades / film bars -----
  setLoad(k) { $('loadfill').style.width = (k * 100 | 0) + '%'; }
  // One big button carries on where the player left off. Every other chapter lives behind "Choose a chapter", where a tap only
  // looks at a chapter: starting it takes a second button, and wiping a saved place asks first. Resolves with the mode for Game.start.
  title({ chapters, last }) {
    const cur = chapters.find(c => c.n === last && c.started && !c.done) || chapters.filter(c => c.open && c.n < 10).pop(), name = c => titleOf(c.n), extra = chapters.filter(c => c.n > 10 && c.open);
    const play = $('btnPlay'), fresh = !chapters.some(c => c.started || c.done);
    $('loadbar').hidden = true; $('titleBtns').hidden = false; $('titleSub').textContent = name(cur);
    play.hidden = cur.done; play.textContent = cur.started ? 'Carry on' : cur.n === 1 ? 'Begin, if you must' : 'Start Chapter ' + SHELF[cur.n - 1][0]; $('btnShelf').hidden = fresh; $('btnBonus').hidden = !extra.length || extra.every(c => c.done);
    $('loadmsg').textContent = cur.done ? 'The next chapter has not been written yet. Unfortunately.' : fresh ? 'Best played with the sound on.' : 'Your place has been kept. Unfortunately.';
    return new Promise(res => {
      // iOS only lets sound start inside a tap, so the audio begins right here in the handler
      const go = (c, again) => { this.audio.start(); this.speak(''); res(c.n === 1 ? (again || !c.started ? 'new' : 'continue') : 'ch' + c.n + (again ? 'new' : '')); };
      tap(play, () => go(cur)); this.shelf(chapters, name, go); tap($('btnBonus'), () => { $('btnShelf').click(); $('bonusHead').scrollIntoView({ block: 'start' }); });
    });
  }
  shelf(chapters, name, go) {
    let sel = null, sure = false;
    const draw = () => {
      const card = (n, label, title) => {
        const c = chapters.find(c => c.n === n), open = c?.open, is = !c ? 'Not written yet' : !open ? 'Not open yet' : c.done ? '\u2713 Finished' : c.started ? 'In progress' : 'Ready to start';
        return `<button class="card${open ? '' : ' shut'}${c?.done ? ' done' : ''}" data-n="${n}" aria-pressed="${!!open && sel === c}"${open ? '' : ' disabled'}><small>${label}</small><b>${open ? title : '?'}</b><i>${is}</i></button>`;
      };
      const any = chapters.some(c => c.n > 10 && c.open); $('bonusHead').hidden = $('bonus').hidden = !any;
      $('cards').innerHTML = SHELF.map(([num, title], i) => card(i + 1, 'Chapter ' + num, title)).join(''); $('bonus').innerHTML = any ? Object.entries(EXTRA).map(([n, title]) => card(+n, 'Bonus', title)).join('') : '';
      const b = (does, label, cls = '') => `<button class="tbtn ${cls}" data-do="${does}">${label}</button>`;
      $('pick').innerHTML = !sel ? '<p>Tap a chapter to look at it. Nothing starts until you press its button.</p>'
        : sure ? `<p>Start ${name(sel)} again from the very beginning? <b>Your place in it will be lost.</b></p>${b('again', 'Yes, start again')}${b('keep', 'No, keep my place', 'main')}`
        : `<p>${name(sel)}</p>` + (sel.done ? b('again', 'Play it again', 'main') : sel.started ? b('go', 'Carry on', 'main') + b('ask', 'Start again\u2026') : b('go', 'Start', 'main'));
    };
    const show = on => { sel = null; sure = false; $('shelf').hidden = !on; if (on) draw(); };
    tap($('btnShelf'), () => show(true)); tap($('shelfX'), () => show(false));
    for (const id of ['cards', 'bonus']) tap($(id), e => { const k = e.target.closest('.card'); if (!k || k.disabled) return; sel = chapters.find(c => c.n === +k.dataset.n); sure = false; draw(); $('pick').scrollIntoView({ block: 'nearest' }); });
    tap($('pick'), e => { const d = e.target.closest('[data-do]')?.dataset.do; if (d === 'go') go(sel); else if (d === 'again') go(sel, true); else if (d) { sure = d === 'ask'; draw(); } });
  }
  hideTitle() { $('title').style.display = 'none'; }
  fade(dark, ms = 450) { const f = $('fade'); f.style.transitionDuration = ms + 'ms'; f.style.opacity = dark ? 1 : 0; return wait(ms + 30); }
  cine(on) { document.body.classList.toggle('cine', on); }
  hud(on) { for (const id of ['hud', 'topRight', 'buttons', 'stick']) $(id).hidden = !on; }
  setArea(name) { $('areaName').textContent = name; }
  setGoal(text) { $('goal').textContent = text; }
  setHeart(k, gained) {
    const w = $('heartWrap'); w.hidden = k <= 0; $('hrect').setAttribute('y', 92 * (1 - k)); w.classList.toggle('full', k >= 1);
    if (gained) { w.classList.remove('gain'); void w.offsetWidth; w.classList.add('gain'); }
  }
  setAction(label) { const b = this.btn.action; if (label) { if (b.textContent !== label) b.textContent = label; b.hidden = false; } else b.hidden = true; }
  timer(text) { const t = $('timer'); t.style.display = text === null ? 'none' : 'block'; if (text !== null) t.textContent = text; }

  // ----- narrator asides (don't stop play) -----
  toast(html, ms = 7000, tip = false) {
    this.speak(html, 'N');
    const t = $('toast'); t.innerHTML = html; t.classList.toggle('tip', tip); t.classList.add('on');
    clearTimeout(this._tt); this._tt = setTimeout(() => t.classList.remove('on'), ms);
  }
  wordBanner(word) {
    const b = $('wordBanner'); b.innerHTML = `<div class="s">New word for the Word Book</div><div class="w">${word}</div>`; b.classList.add('on');
    clearTimeout(this._wt); this._wt = setTimeout(() => b.classList.remove('on'), 2600);
    this.btn.book.classList.add('new');
  }

  // ----- dialogue (stops play until tapped through) -----
  async say(lines) {
    if (typeof lines === 'string' || (lines.length === 2 && typeof lines[0] === 'string' && lines[0].length === 1 && typeof lines[1] === 'string')) lines = [lines];
    const d = $('dialog'); this.talking = true; document.body.classList.add('talk'); $('toast').classList.remove('on');
    for (const line of lines) {
      const [who, html] = typeof line === 'string' ? ['N', line] : line;
      d.classList.toggle('narr', who === 'N'); $('dlgName').textContent = NAMES[who] || ''; $('dlgText').innerHTML = html;
      if (this.faces[who]) $('dlgFace').src = this.faces[who];
      d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
      this.audio.talk(who); this.onLine?.(who); if (!this.fast) this.speak(html, who);
      if (this.fast) { await wait(20); continue; }
      await wait(280);
      await new Promise(res => { this._adv = res; const h = e => { e.stopPropagation(); d.removeEventListener('click', h); res(); }; d.addEventListener('click', h); this._advOff = () => d.removeEventListener('click', h); });
      this._advOff?.();
    }
    this.stopVoice(); d.classList.remove('on'); this.talking = false; this._adv = null; document.body.classList.remove('talk'); this.onLine?.(null);
  }
  advance() { this._adv?.(); }

  // ----- read-aloud voice (Web Speech API, built into Safari; iOS needs the first call inside a tap) -----
  speak(html, who = 'N') {
    this.stopVoice();
    const s = window.speechSynthesis; if (!s) return;
    if (!this.voiceOn && html) return;
    const text = clean(html);
    if (text && recorded(who, text)) { this.playRecording(voiceId(who, text), () => this.speakSynth(text, who)); return; }
    this.speakSynth(text, who);
  }
  stopVoice() { window.speechSynthesis?.cancel(); try { this._vsrc?.stop(); } catch { /* already finished */ } this._vsrc = null; this._vtok = (this._vtok || 0) + 1; }
  // recorded narration plays through the game's audio context, which iOS has already unlocked on the title tap
  // (no-cache: a line recorded again in a new voice keeps its file name, so Safari must check for a newer one)
  async playRecording(id, fallback) {
    const ctx = this.audio.ctx, tok = this._vtok;
    if (!ctx) return fallback();
    try {
      const buf = await ctx.decodeAudioData(await (await fetch(`voice/${id}.mp3`, { cache: 'no-cache' })).arrayBuffer());
      if (tok !== this._vtok) return;                // the player tapped on before it loaded
      const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.start(); this._vsrc = src;
    } catch { if (tok === this._vtok) fallback(); }
  }
  speakSynth(text, who) {
    const s = window.speechSynthesis; if (!s) return;
    const u = new SpeechSynthesisUtterance(text);
    const vs = s.getVoices(), find = f => vs.find(f);
    const v = find(x => /daniel|uk english male/i.test(x.name)) || find(x => x.lang === 'en-GB') || find(x => x.lang?.startsWith('en'));
    if (v) u.voice = v; u.lang = v?.lang || 'en-GB';
    // [pitch, rate] per speaker. The narrator speaks normally (playtest: low and slow was annoying); the others differ only a little.
    // ponytail: tuned by ear on the Mac only; a recorded human voice is the better long-term fix
    const P = { N: [1, 1], M: [1.1, 1.02], L: [1.15, 1.04], P: [1.35, 1.06], H: [.9, .98], V: [.85, .96], R: [.9, .98], W: [1, .98] }[who] || this.voices?.[who] || [1, 1];
    u.pitch = P[0]; u.rate = P[1]; u.volume = text ? 1 : 0;
    s.speak(u);
  }                                     // keyboard / automated play

  // ----- Presley's Courageous Clue bubble (game.js places it over her head) -----
  clue(html) { const b = this.clueEl ||= Object.assign(document.createElement('div'), { className: 'bubble clue' }); if (!b.parentNode) document.body.append(b); if (html) b.innerHTML = html; b.style.display = html ? 'block' : 'none'; return b; }

  // ----- thought bubbles -----
  bubble(i) { while (this.bubbles.length <= i) { const b = document.createElement('div'); b.className = 'bubble'; document.body.append(b); this.bubbles.push(b); } return this.bubbles[i]; }
  hideBubbles(from = 0) { for (let i = from; i < this.bubbles.length; i++) this.bubbles[i].style.display = 'none'; }

  // ----- panels -----
  open(html, cls = '') {
    const box = $('panelBox'); box.className = cls; box.innerHTML = html; $('panel').classList.add('on'); this.panelOpen = true; box.scrollTop = 0; return box;
  }
  close() { $('panel').classList.remove('on'); this.panelOpen = false; this._closeFn?.(); this._closeFn = null; }
  closable(box, res) { const x = document.createElement('button'); x.className = 'pclose'; x.textContent = '\u2715'; box.prepend(x); tap(x, () => { this.close(); res?.(null); }); }

  book(S, tabName = 'words') {
    this.btn.book.classList.remove('new');
    const render = tab => {
      const tabs = [['words', 'Word Book'], ['clues', 'Clues'], ['gadgets', 'Inventions'], ...(this.chapter === 6 && S.flags.olivia ? [['board', 'Secrets Board']] : []), ...(this.chapter === 7 && S.flags.page ? [['suspects', 'Suspects']] : []), ...(this.tabs || []).filter(t => !t[2] || t[2](S))].map(([k, n]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('');
      let body = '';
      if (tab === 'words') body = WORD_ORDER.filter(w => S.words.includes(w) || (this.chapter > 10 || WORD_CH[w] ? WORD_CH[w] === this.chapter : this.chapter > 1 || !(w in WORDS2))).map(w => S.words.includes(w) ? `<div class="entry"><span class="k">${w}</span> &mdash; ${WORDS[w]}</div>` : `<div class="entry locked">? ? ? &mdash; a word Louis hasn\u2019t explained yet</div>`).join('');
      if (tab === 'clues') body = S.clues.length ? S.clues.map(c => `<div class="entry"><span class="k">${CLUES[c][0]}</span><br>${CLUES[c][1]}</div>`).join('') : '<p><i>No clues yet. Read things. Louis likes reading things.</i></p>';
      if (tab === 'gadgets') body = Object.entries(GADGETS).filter(([, g]) => this.chapter > 10 ? g.ch === this.chapter : (g.ch || 1) <= this.chapter).map(([k, g]) => S.gadgets.includes(k) ? `<div class="entry"><span class="k">${g.name}</span> &mdash; ${g.does}</div>` : `<div class="entry locked">? ? ? &mdash; not invented yet</div>`).join('');
      const box = this.open(`<h3>The Weissman Notebook</h3><div class="tabs">${tabs}</div>${body}`); this.closable(box);
      box.querySelectorAll('.tab').forEach(t => tap(t, () => { this.audio.page(); if (t.dataset.t === 'board' || t.dataset.t === 'suspects' || this.tabs?.some(x => x[0] === t.dataset.t)) { this.close(); this.handlers[t.dataset.t]?.(); return; } render(t.dataset.t); }));
    };
    this.audio.page(); render(tabName);
  }

  partHtml(j, have) {
    const pic = this.thumbs[j] ? `<img src="${this.thumbs[j]}" alt="">` : `<span style="font-size:30px">${JUNK_ICON[j]}</span>`;
    return have ? `<div class="part have">${pic}${JUNK[j]}</div>` : `<div class="part"><span class="q">?</span></div>`;
  }
  invent(S) {
    return new Promise(res => {
      const rows = Object.entries(GADGETS).filter(([, g]) => (g.ch || 1) === this.chapter).map(([k, g]) => {
        const made = S.gadgets.includes(k), ready = !made && g.parts.every(p => S.junk.includes(p));
        const known = made || g.parts.some(p => S.junk.includes(p));
        return `<div class="recipe ${ready ? 'ready' : ''} ${made ? 'made' : ''}" data-g="${k}"><div class="nm">${known ? g.name : '? ? ?'}<small>${made ? 'Built! ' + g.does : known ? g.does : 'Malina hasn\u2019t thought of this yet.'}</small></div>
          ${g.parts.map(p => this.partHtml(p, made || S.junk.includes(p))).join('')}
          ${ready ? `<button class="pbtn" data-b="${k}">Build it!</button>` : ''}</div>`;
      }).join('');
      const box = this.open(`<h3>Malina\u2019s Inventing Bench</h3><p>Collect the right junk, and Malina can build it.</p>${rows}`); this.closable(box, res);
      box.querySelectorAll('[data-b]').forEach(b => tap(b, async () => {
        b.disabled = true; box.querySelector(`[data-g="${b.dataset.b}"]`).classList.add('shake'); this.audio.invent();
        await wait(900); this.close(); res(b.dataset.b);
      }));
    });
  }
  choice(prompt, options, who) {
    return new Promise(res => {
      this.speak(prompt, 'N');
      const box = this.open(`<h3>${who || 'Louis asks\u2026'}</h3><p>${prompt}</p><div class="choices">${options.map((o, i) => `<button class="pbtn" data-i="${i}">${o}</button>`).join('')}</div>`);
      box.querySelectorAll('[data-i]').forEach(b => tap(b, () => { this.close(); res(+b.dataset.i); }));
    });
  }
  // A row of buttons to press in the right order (piano keys, bell ropes). Resolves true when solved, null if closed.
  keypad({ title, text, keys, code, gags = [], onKey }) {
    return new Promise(res => {
      let seq = [], busy = false, gag = 0;
      this.speak(text, 'N');
      const box = this.open(`<h3>${title}</h3><p>${text}</p><div class="lamps">${code.map((_, i) => `<div class="lampd" data-l="${i}"></div>`).join('')}</div>
        <div class="choices" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">${keys.map(k => `<button class="pbtn" data-k="${k}" style="min-width:64px;font-size:26px">${k}</button>`).join('')}</div><div class="lmsg" id="lmsg"></div>`);
      this.closable(box, res);
      const lamps = () => box.querySelectorAll('.lampd').forEach((l, i) => { l.textContent = seq[i] ?? ''; });
      box.querySelectorAll('[data-k]').forEach(b => tap(b, async () => {
        if (busy) return; seq.push(b.dataset.k); lamps(); onKey?.(b.dataset.k, keys.indexOf(b.dataset.k)); if (!onKey) this.audio.clunk();
        if (seq.length < code.length) return;
        busy = true; await wait(450);
        if (seq.join() === code.join()) { this.audio.right(); await wait(500); this.close(); res(true); return; }
        this.audio.wrong(); box.classList.add('shake'); const g = gags[gag++ % gags.length] || ''; box.querySelector('#lmsg').innerHTML = g; this.speak(g, 'N'); await wait(700); box.classList.remove('shake'); seq = []; lamps(); busy = false;
      }));
    });
  }
  cipher(plain, key, title = 'Patient File W-7') {
    return new Promise(res => {
      let n = 0, done = false;
      const coded = plain.map(l => shift(l, key));
      const box = this.open(`<h3>${title}</h3><p>Turn the wheel until the top word is a word you know.</p>
        <div class="cipher" id="cw"></div><div class="wheel"><button class="pbtn" id="cL">\u25C0</button><div class="dial" id="cd">0</div><button class="pbtn" id="cR">\u25B6</button></div>
        <div id="crest"></div>`);
      const draw = () => {
        box.querySelector('#cw').textContent = shift(coded[0], -n); box.querySelector('#cd').textContent = n; box.querySelector('#cd').style.transform = `rotate(${n * 13.846}deg)`;
        box.querySelector('#crest').innerHTML = coded.slice(1).map(l => `<div class="cipher rest">${shift(l, -n)}</div>`).join('');
        if (n === key && !done) {
          done = true; box.querySelector('#cw').classList.add('ok'); box.querySelectorAll('.rest').forEach(e => e.classList.add('ok')); this.audio.right();
          setTimeout(() => { this.close(); res(true); }, 1900);
        }
      };
      const turn = d => { if (done) return; n = (n + d + 26) % 26; this.audio.click(); draw(); };
      tap(box.querySelector('#cL'), () => turn(-1)); tap(box.querySelector('#cR'), () => turn(1));
      this._cipherTurn = turn; draw();
    });
  }
  liftPanel({ code, note }) {
    return new Promise(res => {
      let seq = [], lit = false, busy = false, gag = 0;
      const box = this.open(`<h3>Lift</h3><div class="lamps">${[0, 1, 2, 3].map(i => `<div class="lampd" data-l="${i}"></div>`).join('')}</div>
        <div class="lift">${[5, 4, 3, 2, 1].map(f => `<button class="lbtn" data-f="${f}">${f}</button>`).join('')}<button class="lbtn x13" data-f="13">13</button></div>
        <div class="lmsg" id="lmsg">${note ? 'Louis\u2019s note says: <b style="color:#2a0a00">' + code.join(' \u2013 ') + '</b>' : 'Five floors, and one button somebody has scratched out.'}</div>`, 'brass');
      this.closable(box, res);
      const msg = t => { box.querySelector('#lmsg').innerHTML = t; }, lamps = () => box.querySelectorAll('.lampd').forEach((l, i) => { l.textContent = seq[i] ?? ''; });
      box.querySelectorAll('.lbtn').forEach(b => tap(b, async () => {
        if (busy) return; const f = +b.dataset.f;
        if (f === 13) {
          if (lit) { this.audio.ding(); this.close(); res('go'); }
          else { this.audio.wrong(); msg('That button has been scratched out. It does nothing, and it does it very firmly.'); }
          return;
        }
        this.audio.clunk(); seq.push(f); lamps();
        if (seq.length < 4) return;
        busy = true; await wait(350);
        if (seq.join() === code.join()) { lit = true; box.querySelector('.x13').classList.add('lit'); this.audio.eerie(); msg(T.lift13); }
        else { this.audio.wrong(); box.classList.add('shake'); msg(T.liftGags[gag++ % T.liftGags.length]); await wait(700); box.classList.remove('shake'); seq = []; lamps(); }
        busy = false;
      }));
    });
  }
  // markers floating over Dr. Hollow; game.js moves them every frame
  spots(ids, onPick) {
    const root = $('spots'); root.innerHTML = ''; root.style.display = ids ? 'block' : 'none'; this.spotEls = {};
    for (const id of ids || []) { const e = document.createElement('div'); e.className = 'spot'; root.append(e); this.spotEls[id] = e; tap(e, () => onPick(id)); }
  }
  // o (Chapter 2 onwards): { c: title/sub/sign, clue, extra: html for one more statistic, next: show "On to Chapter Two" }
  complete(S, mins, o = {}) {
    const c = o.c || T.complete, ch = this.chapter, mine = w => (WORD_CH[w] || (w in WORDS7 ? 7 : w in WORDS6 ? 6 : w in WORDS5 ? 5 : w in WORDS4 ? 4 : w in WORDS3 ? 3 : w in WORDS2 ? 2 : 1)) === ch, words = WORD_ORDER.filter(mine);
    const gs = Object.entries(GADGETS).filter(([, g]) => (g.ch || 1) === ch), made = gs.filter(([k]) => S.gadgets.includes(k)).length;
    $('cTitle').textContent = c.title; $('cSub').textContent = c.sub; $('cSign').textContent = c.sign;
    $('cStats').innerHTML = `<div><b>${S.words.filter(mine).length}/${words.length}</b>big words</div><div><b>${made}/${gs.length}</b>inventions</div><div><b>${S.clues.length}</b>clues</div>${o.extra || ''}<div><b>${mins}</b>minutes of gloom</div>`;
    $('cClue').innerHTML = `New in the notebook &mdash; ${CLUES[o.clue || 'mystery'][1]}`;
    $('btnNext').hidden = !o.next; $('btnNext').textContent = o.nextLabel || 'On to Chapter Two'; $('complete').style.display = 'flex';
    return new Promise(res => { tap($('btnAgain'), () => res('again')); tap($('btnNext'), () => { this.audio.start(); res('next'); }); tap($('btnCBook'), () => this.book(S, 'clues')); });
  }
  hideComplete() { $('complete').style.display = 'none'; }
}
