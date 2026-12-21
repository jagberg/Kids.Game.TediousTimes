// play2.mjs — automated playthrough of Chapter 2 ("Grimstone Grammar") in headless Chrome, from the arrival to "Chapter Two: Complete".
// Like play.mjs it walks with the real controls, so collisions, doors, pickups and puzzles are all exercised.
// Run from game/ with the server up:  node tools/play2.mjs        (add SHOTS=1 to save a screenshot of every room as screenshots/ch2-*.jpg)
// The Principal's eyesight is switched off (G.noSee) while the script crosses the corridors, so the route is the same every run;
// it is switched back on for the parts that test him: hiding by the mirror, being caught, the office, the crow and the Reflector.
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9337 }), page = await b.open(BASE + '?reset&auto&chapter=2');
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a), t0 = Date.now();
const shot = async name => { if (process.env.SHOTS) { await sleep(700); await page.shot(join(OUT, 'ch2-' + name + '.jpg')); } };

await page.waitFor(`window.__tt && __tt.game.playing && __tt.game.area`, 30000, 'game start');
await page.eval(`(() => {
  const { game: G, ui, cam } = __tt, raf = () => new Promise(r => requestAnimationFrame(r));
  const busy = () => G.lock > 0 || ui.talking || ui.panelOpen || cam.mode !== 'follow';
  window.__idle = async (ms = 60000) => { const t = performance.now(); let calm = 0; while (calm < 12) { calm = busy() ? 0 : calm + 1; await raf(); if (performance.now() - t > ms) throw new Error('never became idle: lock=' + G.lock + ' talking=' + ui.talking + ' panel=' + ui.panelOpen + ' cam=' + cam.mode); } };
  window.__go = async (pts, r = .45, ms = 30000) => {
    for (const [x, z] of pts) {
      const t = performance.now();
      for (;;) {
        if (G.area.id !== window.__area) { G.input.keys.KeyW = false; return 'area changed'; }
        const p = G.malina.pos, dx = x - p.x, dz = z - p.z;
        if (Math.hypot(dx, dz) < r) break;
        if (busy()) G.input.keys.KeyW = false; else { cam.yaw = Math.atan2(-dx, -dz); G.input.keys.KeyW = true; }
        if (performance.now() - t > ms) { G.input.keys.KeyW = false; throw new Error('stuck at ' + p.x.toFixed(2) + ',' + p.z.toFixed(2) + ' heading for ' + x + ',' + z + ' in ' + G.area.id); }
        await raf();
      }
    }
    G.input.keys.KeyW = false; return 'ok';
  };
  window.__act = async (want) => {
    await __idle(); const b = ui.btn.action; for (let i = 0; i < 30 && b.hidden; i++) await raf();
    if (b.hidden) throw new Error('no action here (wanted "' + want + '") at ' + G.malina.pos.x.toFixed(2) + ',' + G.malina.pos.z.toFixed(2) + ' in ' + G.area.id);
    if (want && !b.textContent.includes(want)) throw new Error('action is "' + b.textContent + '", wanted "' + want + '"');
    b.click(); await raf(); await raf();
  };
  window.__click = async (sel, ms = 12000) => { const t = performance.now(); for (;;) { const e = document.querySelector(sel); if (e && e.offsetParent !== null) { e.click(); return; } if (performance.now() - t > ms) throw new Error('nothing to click: ' + sel); await raf(); } };
  window.__state = () => JSON.stringify({ area: G.area.id, pos: [+G.malina.pos.x.toFixed(1), +G.malina.pos.z.toFixed(1)], heart: G.S.heart, proof: G.S.proof, junk: G.S.junk, gadgets: G.S.gadgets, feathers: G.S.feathers.length, caught: G.S.caught, words: G.S.words.length, flags: Object.keys(G.S.flags).join(',') });
  window.__area = G.area.id; G.noSee = true;
})()`);
const ev = async js => { try { return await page.eval(js); } catch (e) { await page.shot(join(OUT, 'fail-play2.jpg')); console.log('STATE', await page.eval('__state()').catch(() => '?')); for (const x of page.errors) console.log('  ERROR', x); throw e; } };
const area = async id => { await page.waitFor(`__tt.game.area?.id === '${id}'`, 60000, 'area ' + id); await ev(`(window.__area = '${id}', __idle())`); log('in', id, await ev('__state()')); await shot(id); };
const go = (pts, r) => ev(`__go(${JSON.stringify(pts)}, ${r || .45})`);
const act = want => ev(`__act(${JSON.stringify(want || '')})`);
const idle = () => ev('__idle()');
const click = sel => ev(`__click(${JSON.stringify(sel)})`);
const flag = (expr, what, ms = 60000) => page.waitFor(expr, ms, what);
const invent = async g => { await idle(); await ev(`void __tt.ui.handlers.invent()`); await click(`[data-b="${g}"]`); await sleep(1300); await idle(); log('invented', g); };
const door = async (pts, to) => { await go(pts); await act('Go to'); await area(to); };
const keys = async seq => { for (const k of seq) { await click(`[data-k="${k}"]`); await sleep(120); } };
process.on('uncaughtException', async e => { console.log('FAILED:', e.message); for (const x of page.errors.filter(x => !x.includes('favicon'))) console.log('  ERROR', x); console.log('STATE', await page.eval('__state()').catch(() => '?')); await page.shot(join(OUT, 'fail-play2.jpg')).catch(() => {}); b.close(); process.exit(1); });

// --- arrival: the Headmistress, the Principal, and off to class ---
await area('gallery'); await flag('__tt.game.S.flags.patrol', 'the arrival scene'); await idle();
// --- fair play: with his eyesight ON, he must NOT catch you from behind (playtest: "he caught me when his back was turned") ---
log(await ev(`(async () => {
  const G = __tt.game, V = G.villain, m = G.malina, P = G.pat, raf = () => new Promise(r => requestAnimationFrame(r));
  const hold = async (ms, at, what) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { at(); await raf(); if (G.ui.talking || G.area.id !== 'gallery' || P.eyes.k > 0) throw new Error('caught from behind: ' + what); } };
  G.noSee = false; P.lure = null; P.grace = -1; P.pause = 0; P.to = -41; V.pos.set(.2, 0, -12); V.root.rotation.y = Math.PI;
  await hold(2500, () => m.pos.set(V.pos.x + 1.3, 0, V.pos.z + 1.0), 'right beside him, a step behind');
  await hold(4000, () => m.pos.set(V.pos.x, 0, V.pos.z + 3.5), 'following 3.5 m behind');
  await hold(2500, () => m.pos.set(V.pos.x - 2.0, 0, V.pos.z + 5), 'behind and to one side');
  // and the other way round: face to face he notices, the warning fills, and only then is she caught
  V.pos.set(.2, 0, -12); V.root.rotation.y = Math.PI; P.to = -41; m.pos.set(.2, 0, -16);
  const t0 = performance.now(); let warned = 0;
  while (!G.ui.talking) { await raf(); if (P.eyes.k > 0 && !warned) warned = performance.now() - t0; if (performance.now() - t0 > 8000) throw new Error('never noticed her right in front of him'); }
  const caught = performance.now() - t0; G.noSee = true;
  if (caught - warned < 900) throw new Error('caught with too little warning: ' + (caught - warned).toFixed(0) + ' ms');
  return 'fair play: not caught from behind; face to face, warning ' + ((caught - warned) / 1000).toFixed(1) + ' s before being caught';
})()`));
await page.waitFor(`__tt.game.area?.id === 'office'`, 60000, 'sent to the office'); await ev(`(window.__area = 'office', 0)`);
await click('[data-i="0"]'); await sleep(600); await click('[data-i="1"]'); await idle();          // first visit: the whole scene and the word puzzle
await flag('__tt.game.office.t > 0', 'his back is turned', 20000);
await door([[0, -1.2]], 'landing'); await door([[0, -4], [1.55, -4]], 'gallery');
await door([[0, -4], [0, -7], [2.05, -7]], 'classroom');
await go([[0, -9], [1.6, -9.3]], 1.0); await idle();                              // the ruler
await go([[-4.2, -9.6]], 1.0); await idle();                                       // a feather
await go([[0, -9.8]]); await act('Look at the blackboard');
await page.waitFor('__tt.ui._cipherTurn && __tt.ui.panelOpen', 15000, 'cipher');
for (let i = 0; i < 5; i++) { await ev('__tt.ui._cipherTurn(1)'); await sleep(150); }
await sleep(2300); await idle(); log('chalk message read', await ev('__state()'));
await door([[0, -9], [0, -1.2]], 'gallery'); await idle();
// --- the Headmistress: count the inkwells ---
await door([[0, -7], [0, -31], [2.05, -31]], 'vane');
await go([[0, -3.4]]); await act('Talk'); await click('[data-i="4"]'); await idle();          // "I'll go and count"
await go([[-2.5, -3.8]]); await act('Count the inkwells'); await idle();
await go([[0, -3.4]]); await act('Talk'); await click('[data-i="0"]'); await sleep(600); await idle();   // 5: wrong
await act('Talk'); await click('[data-i="2"]'); await idle();                                   // 7
await go([[1.8, -3.7]]); await act('Borrow'); await idle();
await invent('thrower');
await go([[-2.8, -3.2], [-3.2, -6.9]], 1.0); await idle();
await door([[-2.8, -2.2], [0, -1.2]], 'gallery');
// --- the gallery: chalk, the mirror, and getting caught on purpose ---
await ev(`__tt.ui.btn.squeak.click()`); await flag('__tt.game.pat.lure', 'chalk lures the Principal', 8000); log('chalk thrown');
await ev(`(__tt.game.pat.lure = null, 0)`);
await go([[0, -31], [0, -11], [-2.45, -11]], .35);
await flag('__tt.game.hid', 'hidden in the niche', 5000); await shot('hiding');
await ev(`(() => { const G = __tt.game; G.noSee = false; G.villain.pos.z = -19; G.pat.to = -4; G.pat.lure = null; })()`);   // bring him along sooner; the rest is the real thing
await flag(`__tt.game.S.proof.includes('badge')`, 'the badge in the mirror', 40000); await idle(); log('badge read', await ev('__state()'));
await ev(`(() => { const G = __tt.game, V = G.villain; G.pat.lure = null; G.pat.to = -4; V.pos.set(.2, 0, -20); V.root.rotation.y = 0; G.malina.pos.set(.2, 0, -16); })()`);   // stand right in front of him
await page.waitFor(`__tt.game.area?.id === 'office'`, 60000, 'sent to the office'); await ev(`(window.__area = 'office', 0)`); log('caught', await ev('__state()'));
await idle(); await flag('__tt.game.office.t > 0', 'his back is turned (second visit: one line, no puzzle)', 20000);
await go([[-3.0, -4.6], [-3.1, -6.2]]); await act('Take the tower key'); await idle();
await go([[-2, -4.4], [0, -4.4]]); await act('Read the contract'); await idle();
await go([[3.0, -4.5]], 1.0); await idle();
await ev(`(__tt.game.noSee = true, 0)`);
await door([[0, -3], [0, -1.2]], 'landing');
// --- upstairs: dormitory, music room ---
await door([[0, -9], [-1.55, -9]], 'dorm');
await go([[-2.2, -1.5]]); await act('Read the bed list'); await idle();
await go([[3, -1.5]], 1.0); await idle();
await go([[0, -2.2], [-2.3, -4.7], [-3.2, -4.7]], 1.0); await idle();
await go([[0, -4.7], [0, -16.4]]); await act('Look at beds'); await idle();
await door([[0, -1.2]], 'landing');
await door([[0, -9], [0, -19], [-1.55, -19]], 'music');
await go([[0, -6.5]]); await act('Pull off the curtain'); await idle();
await invent('reflector');
await act('Play the piano'); await keys('ABCD'); await sleep(1500); await keys('CAGE'); await sleep(1200); await idle();
await go([[1.6, -7], [3.2, -7.5]], 1.0); await idle();
await door([[0, -6.5], [0, -1.2]], 'landing');
// --- the Vanishing Reflector: vanish, get scared, a hug, vanish again, and past the crow into his office ---
log('before vanish', await ev('__state()'));
await ev(`__tt.ui.btn.vanish.click()`); await flag('__tt.game.vanish', 'vanished', 5000); await shot('vanished');
await ev(`(__tt.game.pat.scareT = 0, 0)`); await flag('__tt.game.scared && !__tt.game.vanish', 'Presley scared', 5000);
await ev(`__tt.ui.btn.heart.click()`); await flag('!__tt.game.scared', 'hugged', 5000);
await go([[0, -19], [0, -27.6]]);
await ev(`(__tt.game.noSee = false, __tt.game.pat.cool = 0, 0)`); await flag('__tt.game.pat.lure', 'the crow raises the alarm', 8000);
await ev(`(() => { const G = __tt.game; G.noSee = true; G.pat.lure = null; G.villain.pos.z = -4; __tt.ui.btn.vanish.click(); })()`); await flag('__tt.game.vanish', 'vanished again', 5000);
await go([[0, -28.9]]); await act('Go to'); await area('office'); await flag('__tt.game.office.t > 30 && !__tt.game.office.in', 'sneaked in');
await door([[0, -1.2]], 'landing');
// --- the clock tower ---
await door([[0, -22], [1.55, -22]], 'tower');
await go([[2.3, -3]]); await act('Read the brass plate'); await idle();
await go([[0, -3.2]]); await act('Pull the bell ropes'); await keys('1234'); await sleep(1500); await keys('3142'); await sleep(1200); await idle();
await go([[-2.5, -5.6]], 1.0); await idle();
await door([[0, -3], [0, -1.2]], 'landing');
await door([[0, -22], [0, -4], [1.55, -4]], 'gallery');
// --- downstairs again: pool, dinner hall, library ---
await go([[0, -20], [0, -42], [-2.1, -42.3]], 1.0); await idle();
await door([[0, -39], [2.05, -39]], 'pool');
await go([[4.7, -2.2], [4.7, -8.8]], 1.0); await idle();
await go([[4.7, -17.3], [-4.7, -17.3], [-4.7, -16.8]], 1.0); await idle();
await door([[-4.7, -2.2], [0, -1.2]], 'gallery');
await door([[0, -39], [0, -15], [2.05, -15]], 'dinner');
await go([[-.8, -6.5]]); await act('Lift the lid'); await idle();
await go([[.8, -12.6]]); await idle(); await act('Lift the lid'); await idle();
await invent('hook');
await go([[0, -14.2], [-4.1, -14.6]], 1.0); await idle();
await door([[0, -14.2], [0, -1.2]], 'gallery');
await door([[0, -15], [0, -23], [2.05, -23]], 'library');
await go([[1.4, -2.4], [1.4, -11.5], [0, -12.2]]); await act('Reach the top shelf');
await click('[data-i="0"]'); await sleep(600); await click('[data-i="1"]'); await sleep(600); await idle();
await go([[4.2, -12.2]], 1.0); await idle();
log('five pieces of evidence', await ev('__state()'));
await door([[1.4, -11.5], [1.4, -2.4], [0, -1.2]], 'gallery');
// --- the Headmistress counts, and calls an assembly ---
await door([[0, -23], [0, -31], [2.05, -31]], 'vane');
await go([[0, -3.4]]); await act('Talk');
await page.waitFor(`__tt.game.area?.id === 'assembly'`, 60000, 'assembly'); await shot('assembly');
await click('[data-i="0"]'); await sleep(600); await click('[data-i="1"]');
await page.waitFor('__tt.ui.spotEls?.gloveL', 60000, 'what is he hiding?'); await sleep(500); await shot('assembly-spot');
await ev(`__tt.ui.spotEls.cap.click()`); await sleep(400); await page.waitFor('!__tt.ui.talking', 8000);
await ev(`__tt.ui.spotEls.gloveL.click()`);
await click('[data-i="0"]'); await sleep(600); await click('[data-i="1"]');
await page.waitFor(`document.getElementById('complete').style.display === 'flex'`, 90000, 'chapter complete'); await sleep(900);
await shot('complete');
log('COMPLETE', await ev('__state()'), await ev(`document.getElementById('cStats').textContent + ' | ' + document.getElementById('cTitle').textContent`));
const errs = page.errors.filter(e => !e.includes('favicon'));
for (const e of errs) console.log('  ERROR', e);
b.close();
process.exit(errs.length ? 1 : 0);
