// play.mjs — automated playthrough of Chapter 1 in headless Chrome, start to "Chapter Complete".
// It walks with the real controls (W key + camera yaw), so collisions, triggers, pickups and puzzles are all exercised.
// Run from game/ with the server up:  node tools/play.mjs        (add SHOTS=1 to save story screenshots)
// SLOW=1 plays at real speed (dialogue tapped through once a second) and saves a frame every 2 s to /tmp/tt_cine2/.
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9336 }), page = await b.open(BASE + '?reset' + (process.env.SLOW ? '' : '&auto') + (process.env.STAGE ? '&stage=' + process.env.STAGE : ''));
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a), t0 = Date.now();
const shot = name => process.env.SHOTS ? page.shot(join(OUT, name + '.jpg')) : null;

await page.waitFor(`window.__tt && (!document.getElementById('titleBtns').hidden || __tt.game.playing)`, 30000, 'title screen');
await page.eval(`(() => {
  const { game: G, ui, cam } = __tt, raf = () => new Promise(r => requestAnimationFrame(r));
  const busy = () => G.lock > 0 || ui.talking || ui.panelOpen || cam.mode !== 'follow';
  window.__idle = async (ms = 60000) => { const t = performance.now(); let calm = 0; while (calm < 12) { calm = busy() ? 0 : calm + 1; await raf(); if (performance.now() - t > ms) throw new Error('never became idle: lock=' + G.lock + ' talking=' + ui.talking + ' panel=' + ui.panelOpen + ' cam=' + cam.mode); } };
  // walk towards each point by turning the camera and holding W
  window.__go = async (pts, r = .45, ms = 25000) => {
    for (const [x, z] of pts) {
      const t = performance.now();
      for (;;) {
        if (G.area.id !== window.__area) { G.input.keys.KeyW = false; return 'area changed'; }
        const p = G.malina.pos, dx = x - p.x, dz = z - p.z;
        if (Math.hypot(dx, dz) < r || G.chase?.fin) break;
        if (busy()) G.input.keys.KeyW = false; else { cam.yaw = Math.atan2(-dx, -dz); G.input.keys.KeyW = true; }
        if (performance.now() - t > ms) { G.input.keys.KeyW = false; throw new Error('stuck at ' + p.x.toFixed(2) + ',' + p.z.toFixed(2) + ' heading for ' + x + ',' + z + ' in ' + G.area.id); }
        await raf();
      }
    }
    G.input.keys.KeyW = false; return 'ok';
  };
  window.__act = async (want) => {
    await __idle(); const b = ui.btn.action; for (let i = 0; i < 30 && b.hidden; i++) await raf();
    if (b.hidden) throw new Error('no action here (wanted "' + want + '") at ' + G.malina.pos.x.toFixed(2) + ',' + G.malina.pos.z.toFixed(2));
    if (want && !b.textContent.includes(want)) throw new Error('action is "' + b.textContent + '", wanted "' + want + '"');
    b.click(); await raf(); await raf();
  };
  window.__click = async (sel, ms = 8000) => { const t = performance.now(); for (;;) { const e = document.querySelector(sel); if (e && e.offsetParent !== null) { e.click(); return; } if (performance.now() - t > ms) throw new Error('nothing to click: ' + sel); await raf(); } };
  window.__state = () => JSON.stringify({ area: G.area.id, pos: [+G.malina.pos.x.toFixed(1), +G.malina.pos.z.toFixed(1)], heart: G.S.heart, words: G.S.words.length, junk: G.S.junk, gadgets: G.S.gadgets, clues: G.S.clues, flags: Object.keys(G.S.flags).join(',') });
  Object.defineProperty(window, '__area', { get: () => window.___a, set: v => { window.___a = v; } });
})()`);
const ev = async js => { try { return await page.eval(js); } catch (e) { await page.shot(join(OUT, 'fail-play.jpg')); console.log('STATE', await page.eval('__state()').catch(() => '?')); for (const x of page.errors) console.log('  ERROR', x); throw e; } };
const area = async id => { await page.waitFor(`__tt.game.area?.id === '${id}'`, 30000, 'area ' + id); await ev(`(window.__area = '${id}', __idle())`); log('in', id, await ev('__state()')); };
const go = (pts, r) => ev(`__go(${JSON.stringify(pts)}, ${r || .45})`);
const act = want => ev(`__act(${JSON.stringify(want || '')})`);
const idle = () => ev('__idle()');
const invent = async g => { await idle(); await ev(`void __tt.ui.handlers.invent()`); await ev(`__click('[data-b="${g}"]')`); await sleep(1200); await idle(); log('invented', g); };

process.on('uncaughtException', async e => { console.log('FAILED:', e.message); for (const x of page.errors.filter(x => !x.includes('favicon'))) console.log('  ERROR', x); console.log('STATE', await page.eval('__state()').catch(() => '?')); await page.shot(join(OUT, 'fail-play.jpg')).catch(() => {}); b.close(); process.exit(1); });
if (process.env.SLOW) {
  const { mkdirSync } = await import('node:fs'); mkdirSync("/tmp/tt_cine2", { recursive: true }); let n = 0;
  await page.eval(`setInterval(() => { if (__tt.ui.talking) __tt.ui.advance(); }, 1100), 0`);
  setInterval(() => page.shot(`/tmp/tt_cine2/${process.env.STAGE || 'corridor'}-${String(n++).padStart(3, '0')}.jpg`).catch(() => {}), 2000);
}
const stage = process.env.STAGE || 'corridor';
const order = ['corridor', 'ward', 'records', 'lift', 'floor13', 'theatre', 'chase'], from = order.indexOf(stage);
if (!await page.eval('__tt.game.playing')) await page.click('#btnPlay');

if (from <= 0) {
  await area('corridor'); await shot('story-01-corridor');
  await go([[-1.45, -7.4]], 1.0); await idle();
  await go([[0, -10.5], [1.5, -14]], 1.0); await idle();
  await go([[0, -16], [0, -21], [-1.2, -24.2]], 1.0); await idle();          // passes Dr. Hollow: the meeting plays
  await go([[0, -25]]); await idle();
  log('after hollow', await ev('__state()'));
  await invent('glove'); await shot('story-02-glove');
  await go([[-1.2, -32.3]]); await act('Reach'); await idle();
  await go([[0, -32.6]]); await act('Open the doors');
}
if (from <= 1) {
  await area('ward'); await shot('story-03-ward');
  await go([[0, -17.5], [-3.1, -19.6]], .95); await idle();                   // battery
  await go([[0, -17.5], [0, -3], [5.5, -1.6]], .95); await idle();            // broom
  await go([[3.2, -5], [3.4, -7.4]]); await act('Read the chart'); await idle();
  await go([[4.6, -9.6]], .6); await act('Reach for the bulb'); await idle();
  await invent('torch');
  await go([[2.6, -12], [3.4, -19.6]]); await act('Open the door');
  await ev(`__click('[data-i="0"]')`); await sleep(900);                           // wrong answer first: Louis explains, the question comes back
  await ev(`__click('[data-i="1"]')`);
}
if (from <= 2) {
  await area('records'); await shot('story-04-records');
  const cells = await ev(`(async () => { const M = await import('/js/maze.js'); window.__MZ = M; return JSON.stringify(M.path(M.START, M.FILE_STAND).map(([c, r]) => [M.cellX(c), M.cellZ(r)])); })()`);
  await go(JSON.parse(cells), .5); await shot('story-05-file');
  await act('Open drawer'); await page.waitFor('__tt.ui._cipherTurn && __tt.ui.panelOpen', 15000, 'cipher');
  for (let i = 0; i < 3; i++) { await ev('__tt.ui._cipherTurn(1)'); await sleep(150); }
  await sleep(2200); await idle(); log('file solved', await ev('__state()'));
}
if (from <= 3) {
  if (from === 3) await area('records');
  const cells = await ev(`(async () => { const M = window.__MZ || await import('/js/maze.js'); const p = __tt.game.malina.pos; if (p.z < 5) return '[]'; const c = [Math.round((p.x - M.cellX(0)) / M.CELL), Math.round((p.z - M.cellZ(0)) / M.CELL)]; return JSON.stringify((M.path(M.open(...c) ? c : M.FILE_STAND, M.EXIT) || []).map(([c, r]) => [M.cellX(c), M.cellZ(r)])); })()`);
  await go([...JSON.parse(cells), [0, 3.6]], .5);
  await act('Call the lift'); await sleep(1500); await shot('story-06-lift');
  await go([[0, 2.2], [.3, .3]], .35); await act('Lift buttons');
  for (const f of [3, 3, 3, 3]) { await ev(`__click('.lbtn[data-f="${f}"]')`); await sleep(120); }   // a wrong code first: gag, then reset
  await sleep(1400);
  for (const f of [4, 1, 5, 2]) { await ev(`__click('.lbtn[data-f="${f}"]')`); await sleep(120); }
  await sleep(700); await ev(`__click('.lbtn[data-f="13"]')`);
}
if (from <= 4) {
  await area('floor13'); await shot('story-07-floor13');
  await go([[1.3, 5.6]], 1.0); await idle();
  await go([[0, 8.6], [0, 11.2]]); await idle();                               // into the X-ray room
  await go([[1.9, 12.9]], 1.0); await idle();
  await invent('squeak');
  await go([[0, 14], [0, 18.5], [3.9, 18.5]]); await act('Look at the X-ray'); await idle(); await shot('story-08-xray');
}
if (from <= 5) {
  if (from === 5) await area('floor13');
  await go([[0, 19.5], [0, 21.2]]); await act('Open the doors');
  await page.waitFor('__tt.ui.spotEls?.ring', 90000, 'spot-the-giveaway'); await sleep(600); await shot('story-09-offer');
  await ev(`__tt.ui.spotEls.mask.click()`); await sleep(400); await page.waitFor('!__tt.ui.talking', 8000);
  await ev(`__tt.ui.spotEls.ring.click()`);
  await ev(`__click('[data-i="1"]', 20000)`);
  await page.waitFor('__tt.game.S.flags.unmasked', 90000, 'unmasking'); await shot('story-10-unmasked');
}
if (from <= 6) {
  if (from === 6) await area('floor13');
  await idle(); log('chase begins', await ev('__state()'));
  await go([[0, 22.5], [0, 20.6]]);
  await page.waitFor(`__tt.game.chase?.troupe === 'guard'`, 30000, 'troupe drops'); await shot('story-11-troupe');
  await ev('__tt.ui.btn.squeak.click()');
  await page.waitFor(`__tt.game.chase?.troupe === 'distracted'`, 15000, 'squeak lands'); await shot('story-12-squeak');
  await go([[0, 12], [0, 8.8], [0, 3], [0, .2]]);
  await page.waitFor(`!__tt.ui.btn.heart.hidden`, 40000, 'heart button'); await sleep(500); await shot('story-13-lift-doors');
  await ev('__tt.ui.btn.heart.click()');
  await page.waitFor(`document.getElementById('timer').style.display === 'block'`, 30000, 'telekinesis timer'); await shot('story-14-telekinesis');
  for (let i = 0; i < 40; i++) { await ev(`__tt.game.input.swipe += innerWidth * .06`); await sleep(40); }
  await page.waitFor(`document.getElementById('complete').style.display === 'flex'`, 60000, 'chapter complete'); await sleep(800);
  await shot('story-15-complete');
  log('COMPLETE', await ev('__state()'), await ev(`document.getElementById('cStats').textContent`));
}
for (const e of page.errors.filter(e => !e.includes('favicon'))) console.log('  ERROR', e);
b.close();
process.exit(page.errors.filter(e => !e.includes('favicon')).length ? 1 : 0);
