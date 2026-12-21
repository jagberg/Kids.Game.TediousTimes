// play3.mjs — automated playthrough of Chapter 3 ("The Serpentarium") in headless Chrome, from the arrival to "Chapter Three: Complete".
// Like play.mjs it walks with the real controls, so collisions, doors, pickups and puzzles are all exercised.
// Run from game/ with the server up:  node tools/play3.mjs        (add SHOTS=1 to save screenshots as screenshots/ch3-*.jpg)
// The thief's eyesight is switched off (G.noSee) while the script walks about at night, so the route is the same every run;
// it is switched on to check that it does not see you from behind and does catch you (fairly, after a warning) face to face.
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9338 }), page = await b.open(BASE + '?reset&auto&chapter=3');
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a), t0 = Date.now();
const shot = async name => { if (process.env.SHOTS) { await sleep(700); await page.shot(join(OUT, 'ch3-' + name + '.jpg')); } };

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
  window.__state = () => JSON.stringify({ area: G.area.id, pos: [+G.malina.pos.x.toFixed(1), +G.malina.pos.z.toFixed(1)], heart: G.S.heart, proof: G.S.proof, junk: G.S.junk, gadgets: G.S.gadgets, stage: G.S.stage, met: G.S.met, shoes: G.S.shoes, words: G.S.words.length, flags: Object.keys(G.S.flags).join(',') });
  window.__area = G.area.id; G.noSee = true;
})()`);
const ev = async js => { try { return await page.eval(js); } catch (e) { await page.shot(join(OUT, 'fail-play3.jpg')); console.log('STATE', await page.eval('__state()').catch(() => '?')); for (const x of page.errors) console.log('  ERROR', x); throw e; } };
const area = async id => { await page.waitFor(`__tt.game.area?.id === '${id}'`, 60000, 'area ' + id); await ev(`(window.__area = '${id}', __idle())`); log('in', id, await ev('__state()')); await shot(id); };
const go = (pts, r) => ev(`__go(${JSON.stringify(pts)}, ${r || .45})`);
const act = want => ev(`__act(${JSON.stringify(want || '')})`);
const idle = () => ev('__idle()');
const click = sel => ev(`__click(${JSON.stringify(sel)})`);
const flag = (expr, what, ms = 60000) => page.waitFor(expr, ms, what);
const invent = async g => { await idle(); await ev(`void __tt.ui.handlers.invent()`); await click(`[data-b="${g}"]`); await sleep(1300); await idle(); log('invented', g); };
const door = async (pts, to) => { await go(pts); await act('Go to'); await area(to); };
const keys = async seq => { for (const k of seq) { await click(`[data-k="${k}"]`); await sleep(120); } };
process.on('uncaughtException', async e => { console.log('FAILED:', e.message); for (const x of page.errors.filter(x => !x.includes('favicon'))) console.log('  ERROR', x); console.log('STATE', await page.eval('__state()').catch(() => '?')); await page.shot(join(OUT, 'fail-play3.jpg')).catch(() => {}); b.close(); process.exit(1); });


const talk = async (pts, want) => { await go(pts, .5); await act(want); await idle(); };
const stage = async s => { await page.waitFor(`__tt.game.S.stage === '${s}' && __tt.game.area?.id === 'shed'`, 60000, 'stage ' + s); await ev(`(window.__area = 'shed', __idle())`); log('stage', s, await ev('__state()')); };
const toShed = async from => { await door(from, 'shed'); };
const toGlass = async (pts = [[0, -1.6]]) => { await door([...pts, [0, -1.2]], 'glasshouse'); };

// --- Day One: arrival, the daytime people, Laura, the Glow-jar ---
await area('glasshouse'); await flag('__tt.game.S.flags.intro3', 'the arrival scene'); await idle(); await shot('glasshouse-day');
await talk([[0, -9.2], [1.0, -9.2]], 'Talk to Mr. Bramley');
await go([[0, -13.4], [-3.6, -13.0]], .5); await act('Talk to Laura'); await click('[data-i="0"]'); await sleep(500); await click('[data-i="1"]'); await idle();   // wrong, then CAMOUFLAGE
await talk([[-5.2, -13.4], [-5.2, -8.6]], 'Talk to Mr. Pike'); await shot('pike-corner');
await talk([[-5.2, -13.4], [0, -13.4], [0, -19.6], [0.6, -19.8]], 'Talk to Miss Lark');
await talk([[0, -24.5], [5.3, -24.5], [5.3, -29.0]], 'Talk to Mr. Crale');
await idle(); log('met everybody', await ev('__state()'));
await ev(`if (!__tt.game.S.clues.includes('suspects')) throw new Error('the four were not all met')`);
await go([[5.3, -24.5], [0, -24.5], [0, -2.0]]); await door([[0, -1.2]], 'shed'); await shot('shed');
await go([[0, -2], [3.1, -3.0]], 1.0); await idle();                                   // the jam jar
await door([[0, -2], [0, -1.2]], 'glasshouse');
await go([[0, -34.6]]); await act('Go to'); await click('[data-i="0"]'); await sleep(500); await click('[data-i="1"]');   // wrong, then NOCTURNAL
await area('dimwing');
await go([[0, -9.6], [2.6, -9.6]], 1.0); await idle();                                 // the star-lizard scale
await invent('glowjar');
await door([[0, -9], [0, -1.2]], 'glasshouse');
await talk([[0, -6], [-.9, -3.7]], 'Talk to Great-Aunt Ottilie');
await door([[0, -1.2]], 'shed'); await go([[-1.2, -4.4]]); await act('Go to bed');
// --- Night One: past the thief to the Dim Wing; the footprints ---
await stage('n1');
await door([[0, -1.2]], 'glasshouse'); await idle(); await shot('glasshouse-night');
log(await ev(`(async () => {                                // fair play with the thief's eyesight ON
  const G = __tt.game, V = G.villain, m = G.malina, P = G.pat, raf = () => new Promise(r => requestAnimationFrame(r));
  const hold = async (ms, at, what) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { at(); await raf(); if (G.ui.talking || P.eyes.k > 0) throw new Error('the thief saw her from behind: ' + what); } };
  G.noSee = false; P.lure = null; P.grace = -1; P.pause = 0; P.to = -33; V.pos.set(0, 0, -10); V.root.rotation.y = Math.PI;
  await hold(2500, () => m.pos.set(V.pos.x + 1.3, 0, V.pos.z + 1.0), 'beside it, a step behind'); await hold(3000, () => m.pos.set(V.pos.x, 0, V.pos.z + 3.5), 'following');
  V.pos.set(0, 0, -20); V.root.rotation.y = 0; P.to = -3.5; m.pos.set(0, 0, -15.5); const t0 = performance.now(); let warned = 0;
  while (!G.ui.talking) { await raf(); if (P.eyes.k > 0 && !warned) warned = performance.now() - t0; if (performance.now() - t0 > 8000) throw new Error('the thief never noticed her in front of it'); }
  G.noSee = true; return 'thief: not caught from behind; face to face, ' + ((performance.now() - t0 - warned) / 1000).toFixed(1) + ' s of warning';
})()`));
await stage('n1'); log('caught at night: back in the shed, nothing lost');
await door([[0, -1.2]], 'glasshouse');
await go([[0, -34.6]]); await act('Go to'); await area('dimwing'); await flag('__tt.game.S.flags.dimSeen', 'the thief in the Dim Wing'); await idle();
await go([[-.4, -8.5]]); await act('Hold up the Glow-jar'); await idle(); await shot('dimwing-prints');
await door([[0, -9], [0, -1.2]], 'glasshouse'); await door([[0, -2], [0, -1.2]], 'shed'); await go([[-1.2, -4.4]]); await act('Go to bed');
// --- Day Two: nobody believes us; the Movement alarm; everybody's shoes ---
await stage('d2'); await flag('__tt.game.S.flags.morning2', 'morning scene'); await idle();
await go([[1.6, -5.4]], 1.0); await idle();                                           // flower pots
await door([[0, -2], [0, -1.2]], 'glasshouse');
await go([[0, -23]]); await flag('__tt.game.S.flags.sciTold', 'the scientists scoff'); await idle();
await talk([[0, -9.2], [1.0, -9.2]], 'Talk to Mr. Bramley');                         // twine
await invent('alarm');
await go([[0, -33.6]]); await act('Set the movement alarm'); await idle();
await talk([[0, -9.2], [1.0, -9.2]], 'shoes');
await talk([[0, -13.4], [-5.2, -13.4], [-5.2, -8.6]], 'shoes');
await talk([[-5.2, -13.4], [0, -13.4], [0, -19.6], [0.6, -19.8]], 'shoes');
await talk([[0, -24.5], [5.3, -24.5], [5.3, -29.0]], 'shoes');
await ev(`if (!__tt.game.S.clues.includes('shoes')) throw new Error('shoes not all checked')`);
await go([[5.3, -24.5], [0, -24.5], [0, -6]]); await talk([[-.9, -3.7]], 'Talk to Great-Aunt Ottilie');
await door([[0, -1.2]], 'shed'); await go([[-1.2, -4.4]]); await act('Go to bed');
// --- Night Two: the echo-frogs, and the alarm ---
await stage('n2');
await door([[0, -1.2]], 'glasshouse'); await idle();
await ev(`(() => { const P = __tt.game.pat; P.cool = 0; P.lure = null; })()`);
await go([[0, -16], [.9, -17.4]], .4); await flag('__tt.game.pat.lure', 'the frogs copy her footsteps and the thief comes to look', 5000); log('frog echo lured the thief');
await go([[1.0, -18]], .5); await act('Ask the echo-frogs'); await click('[data-i="0"]'); await sleep(500); await click('[data-i="1"]');   // wrong, then MIMIC
await flag('__tt.game.S.flags.lightsUp', 'the alarm goes off', 30000); await sleep(400); await shot('alarm');
// --- Day Three: the trap ---
await stage('d3'); await flag('__tt.game.S.flags.morning3', 'morning scene'); await idle();
await door([[0, -1.2]], 'glasshouse');
await go([[0, -34.6]]); await act('Go to'); await area('dimwing');
await go([[0, -12.2]]); await act('Take the biggest cage'); await idle();
await door([[0, -9], [0, -1.2]], 'glasshouse');
await talk([[0, -24.5], [5.3, -24.5], [5.3, -29.0]], 'Talk to Mr. Crale');           // pulley
await invent('trap');
await go([[5.3, -24.5], [0, -24.5], [0, -6]]); await talk([[-.9, -3.7]], 'Talk to Great-Aunt Ottilie');   // bait
await talk([[0, -13.4], [-5.2, -13.4], [-5.2, -8.6]], 'Talk to Mr. Pike');            // the shoes, and a crate
await ev(`if (!__tt.game.S.clues.includes('forgot')) throw new Error('the forgotten boots were not noticed')`);
await go([[-5.2, -13.4], [0, -13.4], [0, -16.4]]); await act('Hang the cage trap'); await idle(); await shot('trap');
await talk([[0, -6], [-.9, -3.7]], 'Talk to Great-Aunt Ottilie');
await door([[0, -1.2]], 'shed'); await go([[-1.2, -4.4]]); await act('Go to bed');
// --- Night Three: the finale ---
await stage('n3'); await flag('__tt.game.S.flags.night3s', 'evening'); await idle();
await door([[0, -1.2]], 'glasshouse'); await idle();
await go([[0, -13.5], [-5.1, -13.5], [-5.3, -17.8]], .5);
await ev(`(async () => { const G = __tt.game, raf = () => new Promise(r => requestAnimationFrame(r)), t0 = performance.now();   // onto the blue spot, until the finale begins
  while (!G.lock && performance.now() - t0 < 10000) { const p = G.malina.pos; __tt.cam.yaw = Math.atan2(-(-5.4 - p.x), -(-19 - p.z)); G.input.keys.KeyW = Math.hypot(-5.4 - p.x, -19 - p.z) > .3; await raf(); }
  G.input.keys.KeyW = false; if (!G.lock) throw new Error('hidden by the trap, but the finale never began'); })()`);
await page.waitFor('__tt.ui.panelOpen', 90000, 'who is under the hood?'); await shot('finale-lights');
await click('[data-i="2"]'); await sleep(600); await click('[data-i="3"]');            // Mr. Crale (wrong), then Mr. Pike
await page.waitFor('__tt.ui.panelOpen', 60000, 'the culprit'); await click('[data-i="0"]'); await sleep(600); await click('[data-i="1"]');
await page.waitFor(`document.getElementById('complete').style.display === 'flex'`, 120000, 'chapter complete'); await sleep(900);
await shot('complete');
log('COMPLETE', await ev('__state()'), await ev(`document.getElementById('cStats').textContent + ' | ' + document.getElementById('cTitle').textContent`));
const errs = page.errors.filter(e => !e.includes('favicon'));
for (const e of errs) console.log('  ERROR', e);
b.close();
process.exit(errs.length ? 1 : 0);
