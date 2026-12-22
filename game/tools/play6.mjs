// play6.mjs — automated playthrough of Chapter 6 ("The Moonlight Rattler") in headless Chrome, from Dreary Junction to "Chapter Six: Complete".
// Like play5.mjs it walks with the real controls. It also reloads the page at every stage (and at awkward moments in between) to prove a save
// resumes exactly where it was, checks the Sleepwalker's hearing is fair, and checks that every goal names an exact place.
// Run from game/ with the server up:  node tools/play6.mjs        (add SHOTS=1 to save screenshots as screenshots/ch6-*.jpg)
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9341 }), page = await b.open(BASE + '?reset&auto&chapter=6');
const t0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
const shot = async (name, ms = 900) => { if (process.env.SHOTS) { await sleep(ms); await page.shot(join(OUT, 'ch6-' + name + '.jpg')); } };
const HELPERS = `(() => {
  const { game: G, ui, cam } = __tt, raf = () => new Promise(r => requestAnimationFrame(r));
  const busy = () => G.lock > 0 || ui.talking || ui.panelOpen || cam.mode !== 'follow';
  window.__idle = async (ms = 90000) => { const t = performance.now(); let calm = 0; while (calm < 12) { calm = busy() ? 0 : calm + 1; await raf(); if (performance.now() - t > ms) throw new Error('never became idle: lock=' + G.lock + ' talking=' + ui.talking + ' panel=' + ui.panelOpen + ' cam=' + cam.mode); } };
  window.__go = async (pts, r = .4, ms = 40000) => {
    for (const [x, z] of pts) { const t = performance.now();
      for (;;) { if (G.area.id !== window.__area) { G.input.keys.KeyW = false; return 'area changed'; }
        const p = G.malina.pos, dx = x - p.x, dz = z - p.z; if (Math.hypot(dx, dz) < r) break;
        if (busy()) G.input.keys.KeyW = false; else { cam.yaw = Math.atan2(-dx, -dz); G.input.keys.KeyW = true; }
        if (performance.now() - t > ms) { G.input.keys.KeyW = false; throw new Error('stuck at ' + p.x.toFixed(2) + ',' + p.z.toFixed(2) + ' heading for ' + x + ',' + z + ' in ' + G.area.id); } await raf(); } }
    G.input.keys.KeyW = false; return 'ok'; };
  window.__act = async want => { await __idle(); const b = ui.btn.action; for (let i = 0; i < 40 && b.hidden; i++) await raf(); await raf(); await raf();
    if (b.hidden) throw new Error('no action here (wanted "' + want + '") at ' + G.malina.pos.x.toFixed(2) + ',' + G.malina.pos.z.toFixed(2) + ' in ' + G.area.id);
    if (want && !b.textContent.includes(want)) throw new Error('action is "' + b.textContent + '", wanted "' + want + '" at ' + G.malina.pos.x.toFixed(2) + ',' + G.malina.pos.z.toFixed(2)); b.click(); await raf(); await raf(); };
  window.__click = async (sel, ms = 15000) => { const t = performance.now(); for (;;) { const e = document.querySelector(sel); if (e && e.offsetParent !== null) { e.click(); return; } if (performance.now() - t > ms) throw new Error('nothing to click: ' + sel); await raf(); } };
  window.__state = () => JSON.stringify({ area: G.area.id, pos: [+G.malina.pos.x.toFixed(1), +G.malina.pos.z.toFixed(1)], stage: G.S.stage, heart: G.S.heart, junk: G.S.junk, gadgets: G.S.gadgets, secrets: G.S.secrets, pairs: G.S.pairs, opened: G.S.opened.length, words: G.S.words.length, goal: document.getElementById('goal').textContent, flags: Object.keys(G.S.flags).join(',') });
  window.__area = G.area.id; G.noSee = true; })()`;
process.on('uncaughtException', async e => { console.log('FAILED:', e.message); for (const x of page.errors.filter(x => !x.includes('favicon'))) console.log('  ERROR', x); console.log('STATE', await page.eval('__state()').catch(() => '?')); await page.shot(join(OUT, 'fail-play6.jpg')).catch(() => {}); b.close(); process.exit(1); });
const start = async () => { await page.waitFor(`window.__tt && __tt.game.playing && __tt.game.area`, 60000, 'game start'); await page.eval(HELPERS); };
await start();
const ev = async js => { try { return await page.eval(js); } catch (e) { await page.shot(join(OUT, 'fail-play6.jpg')); console.log('STATE', await page.eval('__state()').catch(() => '?')); for (const x of page.errors) console.log('  ERROR', x); throw e; } };
const arrive = async id => { await page.waitFor(`__tt.game.area?.id === '${id}'`, 60000, 'area ' + id); await ev(`void (window.__area = '${id}')`); };
const area = async id => { await arrive(id); await ev('__idle()'); log('in', id, '|', await ev(`document.getElementById('goal').textContent`)); };
const go = (pts, r) => ev(`__go(${JSON.stringify(pts)}, ${r || .4})`), act = want => ev(`__act(${JSON.stringify(want || '')})`), idle = () => ev('__idle()'), click = sel => ev(`__click(${JSON.stringify(sel)})`);
const F = k => `__tt.game.S.flags.${k}`, has = (k, what) => ev(`if (!(${k})) throw new Error(${JSON.stringify(what)})`), flag = (expr, what, ms = 90000) => page.waitFor(expr, ms, what);
const invent = async g => { await idle(); await ev(`void __tt.ui.handlers.invent()`); await click(`[data-b="${g}"]`); await sleep(1300); await idle(); log('invented', g); };
const door = async (pts, to, want = 'Go to') => { await go(pts); await act(want); await area(to); };
const pick = async (...is) => { for (const i of is) { await page.waitFor('__tt.ui.panelOpen', 60000, 'a question'); await click(`[data-i="${i}"]`); await sleep(350); } };
const stage = async s => { await page.waitFor(`__tt.game.S.stage === '${s}' && __tt.game.area?.id === 'home'`, 60000, 'stage ' + s); await ev(`void (window.__area = 'home')`); if (s !== 'd3') await flag(F('wake' + s), 'waking scene ' + s); await idle(); log('stage', s); };
const clueCheck = async (want, what) => { await idle(); const t = await ev(`(__tt.game.doClue(), document.querySelector('.bubble.clue').textContent)`); if (!t.includes(want)) throw new Error(`Courageous Clue for ${what} says "${t}", wanted "${want}"`); log('clue:', t); };
let reloads = 0;
const resume = async what => {                          // close the game here and open it again: everything must still be as it was
  await idle(); const pickState = `JSON.stringify((({ stage, area, junk, gadgets, secrets, says, pairs, opened, clues, words, heart }) => ({ stage, area, junk, gadgets, secrets, says, pairs, opened, clues, words, heart }))(__tt.game.S))`, before = await ev(pickState), flags = await ev(`Object.keys(__tt.game.S.flags).length`);
  await page.eval(`(location.replace('${BASE}?auto&chapter=6&r=${++reloads}'), 0)`).catch(() => {}); await sleep(1200); await start(); await idle(); const after = await ev(pickState), f2 = await ev(`Object.keys(__tt.game.S.flags).length`);
  if (before !== after || f2 < flags) throw new Error(`save did not resume (${what}):\n  before ${before}\n  after  ${after}`); log('reloaded and resumed:', what);
};

// every goal names an exact place, and nothing the player can read before the finale gives the disguise away
log(await ev(`(async () => { const { T6: T, SECRETS6 } = await import('./js/story6.js'), { CLUES } = await import('./js/story.js'); const vague = Object.entries(T.goals).filter(([k, g]) => k !== 'invent' && !/Cabin \\d|Carriage|Dining Car|Luggage Van|corridor|roof|engine|Dreary Junction/.test(g)); if (vague.length) throw new Error('vague goals: ' + JSON.stringify(vague));
  for (const k of Object.keys(T.goals)) if (!T.hints[k]) throw new Error('no hint for ' + k);
  const quiet = [...Object.values(T.goals), ...Object.values(T.hints), ...Object.values(T.claireNext), ...Object.values(T.claireSecret), ...Object.values(SECRETS6), T.thoughts.py, ...['rattler', 'scarfcut', 'redwool', 'peeps', 'slippers6', 'stash', 'lever', 'mystery6'].map(k => CLUES[k][1])].filter(t => /steward|pym/i.test(t)); if (quiet.length) throw new Error('gives him away: ' + quiet); return Object.keys(T.goals).length + ' goals all name a place; hints, notebook and thoughts stay silent'; })()`));

// a friend standing right beside Malina never takes the button away from a door that is also in reach
await has(`(() => { const G = __tt.game, m = G.malina.pos, friend = { x: m.x, z: m.z, r: 1, last: true }, door = { x: m.x + .9, z: m.z, r: 1 }; return G.nearest([friend, door]) === door && G.nearest([friend]) === friend; })()`, 'a following friend hides the door button');

// corridor doors: [x, z] of each action spot
const D = { home: [-1.0, -3.2], c6: [-1.0, -10], linen: [-.95, -13.4], c4: [-1.0, -16.8], c3: [-1.0, -20.2], c2: [-1.0, -23.6], c1: [-1.0, -27], luggage: [0, -.7], dining: [0, -29.3] };
const out = [[1.6, -1.5]], cabinOut = [[1.0, -2.0], [1.6, -2.3]], toC = (k, want) => door([[0, D[k][1]], D[k]], k, want);
const bunks = async () => { await go([[.6, -2.2], [-.7, -1.6]]); await act('Climb into the bunks'); };

// --- The First Evening ---
await flag(F('intro6'), 'the arrival scene'); await ev(`void (window.__area = 'sleeping')`); await idle(); await shot('corridor-evening'); await clueCheck('Cabin 7', 'the first goal');
await toC('home'); await flag(F('home1'), 'Mrs Claire at the window'); await idle(); await shot('cabin7');
await go([[.6, -2.6], [.55, -4.0]]); await act('Talk to Mrs Claire'); await pick(0); await idle(); await shot('claire'); await resume('Cabin 7, first evening');
await door([[.6, -2.4], ...out], 'sleeping'); await go([[0, -9.8], [-.9, -10]]); await act('Go to Cabin 6'); await idle(); await has(`${F('flu')} && __tt.game.S.says.includes('flu')`, 'the Train Flu');
await door([[0, -28], D.dining], 'dining'); await flag(F('supper'), 'supper'); await idle(); await has(`__tt.game.S.says.length === 7`, 'what people said at supper'); log('supper done', await ev('__state()')); await shot('dining-evening');
await go([[0, -5.6]], .9); await idle(); await door([[0, -.9]], 'sleeping'); await door([[0, -2], D.luggage], 'luggage'); await go([[0, -7.2]], .9); await idle(); await go([[0, -5.4]], .9); await flag(F('olivia'), 'Olivia'); await idle(); await shot('luggage'); await resume('Luggage Van, Olivia met');
await go([[0, -9]]); await door([[0, -14.2]], 'sleeping'); await toC('c2'); await go([[.6, -2.4]]); await act('Talk to Miss Purl'); await idle(); await shot('purl');
await door(cabinOut, 'sleeping'); await door([[0, -28], D.dining], 'dining'); await go([[.2, -8.6], [.55, -9.4]]); await act('Follow the scarf'); await idle();
await door([[0, -10], [0, -18.3]], 'books'); await shot('library-evening'); await go([[1.0, -3.6], [1.0, -5.0], [.5, -5.2]], .5); await idle(); await invent('rattle'); await go([[1.05, -5.2], [1.05, -9.4], [.1, -10], [.1, -16.1]]); await act('Look at the end of the scarf'); await idle(); await resume('Library Carriage, the end of the scarf');
await door([[0, -.9]], 'dining'); await door([[0, -.9]], 'sleeping'); await toC('c2'); await go([[.6, -2.4]]); await act('Talk to Miss Purl'); await idle(); await has(`__tt.game.S.secrets.includes('pu')`, 'the first secret');
await door(cabinOut, 'sleeping'); await toC('home'); await bunks();

// --- The First Night: the Sleepwalker listens ---
await stage('n1'); await resume('waking on the first night'); await clueCheck('Library Carriage', 'the first night');
await door([[.6, -2.4], ...out], 'sleeping'); await has(F('walker'), 'the Sleepwalker scene'); await shot('corridor-night');
log(await ev(`(async () => {                               // fair play with the Sleepwalker's ears ON
  const { train } = await import('./js/train.js'), G = __tt.game, m = G.malina, P = G.pat, dr = P.dr, raf = () => new Promise(r => requestAnimationFrame(r)); const out = [];
  const walk = async (ms, speed, kind, what, wantCaught) => { P.ears.reset(); P.helped = true; P.lure = 0; train.hold = true; train.force(kind, 1e9); for (let i = 0; i < 90; i++) { dr.pos.set(-.2, 0, -14); P.dir = 1; P.wait = 0; m.pos.set(1.0, 0, -12); await raf(); } P.ears.reset();
    let last = performance.now(), t0 = last, warned = 0, dir = 1; while (performance.now() - t0 < ms) { await raf(); const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; dr.pos.set(-.2, 0, -14); if (G.ui.talking || G.pat !== P) return { caught: true, warned: now - t0 - warned }; if (P.ears.k > 0 && !warned) warned = now - t0; if (speed) { m.pos.z += dir * speed * dt; if (m.pos.z < -15.5) dir = 1; if (m.pos.z > -11) dir = -1; } }
    if (wantCaught) throw new Error('he never heard her: ' + what); if (P.ears.k > .3) throw new Error('he heard ' + what + ' (k=' + P.ears.k.toFixed(2) + ')'); out.push(what); return { caught: false }; };
  G.noSee = false; await walk(2600, 0, 'quiet', 'standing still beside him in the quiet'); await walk(2600, 1.3, 'quiet', 'tiptoeing past him in the quiet'); await walk(3000, 3.6, 'points', 'running past him while the train rattles');
  G.rattleT = 9; await walk(1800, 3.6, 'quiet', 'running past him with the Rattle Box going'); G.rattleT = .001; await raf(); await raf(); G.rattleRest = 0;
  const r = await walk(12000, 3.6, 'quiet', 'running past him in the quiet', true); if (!r.caught) throw new Error('never caught'); if (r.warned < 1000) throw new Error('only ' + r.warned + ' ms of warning'); G.noSee = true; train.hold = null; train.force('quiet', 7);
  return 'Sleepwalker: never hears ' + out.join('; ') + '. Running in the quiet: ' + (r.warned / 1000).toFixed(1) + ' s of warning, then caught'; })()`));
await area('home'); log('caught: tucked up in Cabin 7, nothing lost'); await door([[.6, -2.4], ...out], 'sleeping'); await ev(`(() => { const u = __tt.ui.btn; if (u.vanish.hidden || u.squeak.hidden) throw new Error('no Vanish or Rattle button in the night corridor'); if (document.getElementById('hush').style.display !== 'flex') throw new Error('no rattling/quiet sign'); })()`);
await door([[.4, -4], [.6, -28], D.dining], 'dining'); await door([[0, -18.3]], 'books'); await has(F('booksN'), 'the humming and the bolt'); await shot('library-night'); await resume('Library Carriage at night');
await go([[1.05, -3.6], [1.05, -9.4], [.1, -10], [.2, -13.2]]); await act('Talk to Miss Umber');
await page.waitFor(`document.querySelectorAll('.pic canvas').length === 2`, 60000, 'the two pictures'); await shot('pictures'); await ev(`(async () => { const { SPOTS6 } = await import('./js/ui6.js'); for (const [x, y] of [[.95, .05], ...SPOTS6]) { const e = document.querySelectorAll('.pic')[1], r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + x * r.width, clientY: r.top + y * r.height })); await new Promise(r => setTimeout(r, 60)); } })()`);
await idle(); await has(`__tt.game.S.secrets.includes('um')`, 'Miss Umber\\u2019s secret'); await shot('umber'); await go([[.1, -17.0]]); await act('Try the engine door'); await idle(); await has(`__tt.game.S.clues.includes('redwool')`, 'the red wool');
await go([[.1, -10], [1.05, -9.4], [1.05, -3.6]]); await door([[0, -.9]], 'dining'); await door([[0, -.9]], 'sleeping'); await door([[.6, -28], [.6, -4], D.home], 'home'); await bunks();

// --- The Second Day: everybody knows one strange thing ---
await stage('d2'); await resume('waking on the second day'); await go([[.6, -1.4]], .6); await idle(); await door([[.6, -2.4], ...out], 'sleeping'); await flag(F('linen'), 'the linen cupboard'); await idle(); await shot('corridor-day');
await go([[0, -13.4], D.linen]); await act('Open the linen cupboard'); await idle(); await has(`__tt.game.S.clues.includes('slippers6')`, 'the spare slippers');
await go([[0, -16.8], D.c4]); await act('Knock at Cabin 4'); await idle(); await clueCheck('teacup', 'a part in another carriage');
await door([[0, -28], D.dining], 'dining'); await go([[.2, -2.2]], .7); await idle(); await shot('dining-day'); await go([[0, -15.0]], .7); await idle(); await door([[0, -18.3]], 'books'); await go([[1.0, -2.5]], .7); await idle(); await invent('cup'); await go([[1.05, -3.6], [1.05, -9.4], [.8, -12.2], [1.2, -12.9]], .4); await idle(); await invent('moon'); await shot('library-day');
await go([[.1, -10], [1.05, -9.4], [1.05, -3.6]]); await door([[0, -.9]], 'dining'); await go([[0, -9.9], [-.55, -10.1]]); await act('Test Mr. Drowse'); await pick(0, 1, 2); await idle(); await has(F('peeps'), 'the Sleepwalker is awake'); await shot('drowse');
await door([[0, -.9]], 'sleeping'); await toC('c1'); await go([[-1.2, -1.6]], .6); await idle(); await shot('cabin1'); await door(cabinOut, 'sleeping');
await toC('c3'); await go([[.3, -2.1]], .3); await act('Talk to Madame Vesper'); await page.waitFor(`!!document.querySelector('.bal')`, 60000, 'the balancing'); await shot('balance', 300); await ev(`(async () => { const b = s => document.querySelector('[data-b="' + s + '"]'); while (document.querySelector('.bal')?.offsetParent) { const x = window.__bal || 0, s = x > .12 ? -1 : x < -.12 ? 1 : 0; for (const q of [-1, 1]) b(q)?.dispatchEvent(new PointerEvent(q === s ? 'pointerdown' : 'pointerup')); await new Promise(r => requestAnimationFrame(r)); } })()`); await idle(); await has(`__tt.game.S.secrets.includes('ve')`, 'Madame Vesper\\u2019s secret'); await shot('vesper'); await resume('Cabin 3, second day');
await door(cabinOut, 'sleeping'); await go([[0, -16.8], D.c4]); await act('Listen at Cabin 4'); await idle(); await door([D.c4], 'c4'); await shot('crake-before'); await go([[.4, -2.6]]); await act('Talk to Mr. Crake');
await page.waitFor(`!!document.querySelector('.note')`, 60000, 'the crow\\u2019s call'); await shot('call', 200); await ev(`(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), code = [1, 2, 0, 3, 1]; await w(700); document.querySelector('[data-k="3"]').click(); await w(700); for (const n of [3, 4, 5]) { for (const k of code.slice(0, n)) { document.querySelector('[data-k="' + k + '"]').click(); await w(60); } await w(900); } })()`); await idle(); await has(`__tt.game.S.secrets.includes('ck')`, 'Mr. Crake\\u2019s secret'); await shot('crake');
await door(cabinOut, 'sleeping'); await toC('c6'); await shot('cabin6'); await go([[-.4, -2.6]]); await act('Listen with the Whisper Cup'); for (let i = 0; i < 5; i++) { await sleep(500); await page.waitFor(`__tt.ui.panelOpen || !__tt.game.lock`, 30000, 'questions'); if (await ev(`!__tt.ui.panelOpen`)) break; await click('[data-i="0"]'); await sleep(900); } await idle(); await has(`__tt.game.S.secrets.includes('wh')`, 'the whisperer\\u2019s secret');
await door(cabinOut, 'sleeping'); await door([[0, -2], D.luggage], 'luggage'); await idle(); await has(F('foldHint'), 'something is breathing'); await go([[0, -11.5], [-.8, -11.6]]); await act('Knock on the suitcase'); await idle(); await go([[0, -9.9], [.8, -9.9]]); await act('Knock on the suitcase'); await idle(); await has(`__tt.game.S.secrets.length === 6`, 'all six secrets'); await shot('fold'); await go([[-.4, -6]], .6); await idle(); await invent('boots');
await go([[0, -2], [0, -.9]]); await act('Try the rusty door'); await idle(); await door([[0, -9], [0, -14.2]], 'sleeping'); await toC('home');
await ev(`void __tt.ui.handlers.book()`); await click('[data-t="board"]'); await page.waitFor(`document.querySelectorAll('.bcard').length === 18`, 20000, 'the Secrets Board, full'); await shot('board'); await click('[data-s="pu"]'); await click('[data-t="cage"]'); await click('[data-t="mice"]'); await sleep(200); await has(`__tt.game.S.pairs.length === 1`, 'the first red string'); await click('.pclose'); await idle(); await resume('one red string tied');
await bunks();

// --- The Second Night: the back of the train, then the roof, then the engine ---
await stage('n2'); await resume('waking on the second night'); await door([[.6, -2.4], ...out], 'sleeping'); await door([[.3, -2.4], D.luggage], 'luggage'); await go([[0, -12.6], [.2, -2.4]], .5); await act('Ask Mr. Fold'); await idle(); await door([[0, -.75]], 'forgotten'); await has(F('forgotIn'), 'the Forgotten Carriage'); await shot('forgotten'); await clueCheck('coat-stand', 'the den'); await resume('the Forgotten Carriage');
await go([[0, -17.2], [.7, -16.6]]); await act('Look behind the coat-stand'); await idle(); await shot('den'); await go([[0, -15], [0, -4.6], [0, -2.2]]); await act('Look at the brass plate'); await idle(); await has(`__tt.game.S.clues.includes('mystery6')`, 'the brass plate'); await shot('family');
await door([[0, -4.6], [0, -20.3]], 'luggage'); await door([[0, -4], [0, -12.6], [0, -14.2]], 'sleeping'); await door([[.6, -2], [.6, -28], D.dining], 'dining'); await door([[.3, -3], [.2, -17], [0, -18.3]], 'books'); await go([[1.05, -3.6], [1.05, -9.4], [.1, -10], [-.2, -14.6], [-1.2, -15.6]]); await act('Climb the ladder'); await area('top'); await has(F('roofIn'), 'the roof'); await shot('roof');
log(await ev(`(async () => {                               // the tunnel: a long warning, ducking is safe, not ducking only costs a snowball
  const { train, W, TUN } = await import('./js/train.js'), G = __tt.game, raf = () => new Promise(r => requestAnimationFrame(r)); await __idle(); G.noSee = false; const until = async (f, ms, what) => { const t = performance.now(); while (!f()) { await raf(); if (performance.now() - t > ms) throw new Error('never: ' + what); } return performance.now() - t; };
  await until(() => !G.tunnelSoon, 20000, 'clear line'); await until(() => G.tunnelSoon, 20000, 'a tunnel'); const warn = await until(() => W.mouth > G.malina.pos.z + .3, 15000, 'the tunnel arriving'); if (warn < 3000) throw new Error('only ' + warn + ' ms of warning'); await until(() => G.ui.talking || G.lock, 3000, 'the snowball'); await __idle(); if (G.area.id !== 'top') throw new Error('left the roof');
  await until(() => G.tunnelSoon, 20000, 'the next tunnel'); G.ui.handlers.squeak(); await until(() => W.mouth > G.malina.pos.z + 1, 15000, 'inside'); window.__inTunnel = 1; await until(() => !G.tunnelSoon, 20000, 'out again'); if (G.ui.talking) throw new Error('hit while ducking'); G.noSee = true; return 'tunnel: ' + (warn / 1000).toFixed(1) + ' s of warning; ducking is safe; not ducking costs one snowball'; })()`));
await go([[.1, -3], [.2, -4.4], [-.5, -7.4], [.45, -10.2], [-.45, -13], [.5, -16.6], [0, -19.5]], .45); await page.waitFor(`!__tt.game.tunnelSoon`, 30000, 'clear line'); await act('Jump across'); await idle(); await shot('roof-front'); await resume('the front half of the roof');
await go([[.2, -23.8]], .5); await page.waitFor(`!__tt.game.tunnelSoon`, 30000, 'clear line'); await act('Look at the crows'); await idle(); await go([[-.4, -25], [.45, -28.2], [-.4, -31.6], [.45, -35], [-.35, -37.6]], .45); await door([[0, -39.9]], 'engine'); await has(F('engIn'), 'the engine'); await shot('engine'); await resume('the engine');
await go([[.4, -2.9]]); await act('Pull the lever'); await idle(); await go([[0, -1.6], [-.9, -1.35]], .25); await act('Read the map'); await idle(); await go([[-.55, -2.3]], .3); await act('Look at the little stool'); await idle(); await has(`${F('engDone')} && __tt.game.S.clues.includes('lever')`, 'the lever clue'); await shot('engine-dawn');
await door([[0, -.8]], 'books'); await go([[.1, -10], [1.05, -9.4], [1.05, -3.6]]); await door([[0, -.9]], 'dining'); await door([[0, -.9]], 'sleeping'); await go([[0, -4], D.home]); await act('Go to Cabin 7'); await arrive('home');

// --- Nearly Morning: six fibs, one voice ---
await flag(F('dawn1'), 'Mrs Claire at dawn'); await page.waitFor(`document.querySelectorAll('.bcard').length === 18`, 60000, 'the board'); await click('.pclose'); await resume('the board, half finished'); await go([[.6, -2.6], [.55, -4.0]]); await act('Open the Secrets Board');
for (const [s, t] of [['um', 'locked'], ['ve', 'beard'], ['ck', 'coal'], ['wh', 'flu'], ['fo', 'rust']]) { await click(`[data-s="${s}"]`); await click(`[data-t="${t}"]`); await sleep(120); } if (process.env.SHOTS) await page.shot(join(OUT, 'ch6-board-done.jpg'));
await page.waitFor(`!!document.querySelector('.face')`, 60000, 'who told us?'); await shot('who'); await click('[data-f="ck"]'); await sleep(900); await page.waitFor(`!!document.querySelector('.face')`, 60000, 'who, again'); await click('[data-f="py"]'); log('unmasked');
await page.waitFor(`!!document.querySelector('.pull')`, 240000, 'everybody pull'); await shot('pull', 500); await ev(`(async () => { while (document.querySelector('.pull')) { document.querySelector('.pull button')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 90)); } })()`); log('pulled');
await page.waitFor(`document.getElementById('complete').style.display === 'flex'`, 240000, 'chapter complete'); await sleep(900); await shot('complete');
log('COMPLETE', await ev('__state()'), await ev(`document.getElementById('cStats').textContent + ' | ' + document.getElementById('cTitle').textContent`), reloads + ' reloads survived');
const errs = page.errors.filter(e => !e.includes('favicon')); for (const e of errs) console.log('  ERROR', e); b.close(); process.exit(errs.length ? 1 : 0);
