// play5.mjs — automated playthrough of Chapter 5 ("The Clockwork Works") in headless Chrome, from the Market Square to "Chapter Five: Complete".
// Like play4.mjs it walks with the real controls, so collisions, doors, pickups, questions and inventions are all exercised.
// Run from game/ with the server up:  node tools/play5.mjs        (add SHOTS=1 to save screenshots as screenshots/ch5-*.jpg)
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9340 }), page = await b.open(BASE + '?reset&auto&chapter=5');
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a), t0 = Date.now();
const shot = async name => { if (process.env.SHOTS) { await sleep(900); await page.shot(join(OUT, 'ch5-' + name + '.jpg')); } };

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
  window.__state = () => JSON.stringify({ area: G.area.id, pos: [+G.malina.pos.x.toFixed(1), +G.malina.pos.z.toFixed(1)], stage: G.S.stage, heart: G.S.heart, junk: G.S.junk, gadgets: G.S.gadgets, knocked: G.S.knocked, traded: G.S.traded, opened: G.S.opened.length, words: G.S.words.length, goal: document.getElementById('goal').textContent, flags: Object.keys(G.S.flags).join(',') });
  window.__area = G.area.id; G.noSee = true;
})()`);
const ev = async js => { try { return await page.eval(js); } catch (e) { await page.shot(join(OUT, 'fail-play5.jpg')); console.log('STATE', await page.eval('__state()').catch(() => '?')); for (const x of page.errors) console.log('  ERROR', x); throw e; } };
const arrive = async id => { await page.waitFor(`__tt.game.area?.id === '${id}'`, 60000, 'area ' + id); await ev(`void (window.__area = '${id}')`); };
const area = async id => { await arrive(id); await ev('__idle()'); log('in', id, await ev('__state()')); };
const go = (pts, r) => ev(`__go(${JSON.stringify(pts)}, ${r || .45})`);
const act = want => ev(`__act(${JSON.stringify(want || '')})`);
const idle = () => ev('__idle()');
const click = sel => ev(`__click(${JSON.stringify(sel)})`);
const flag = (expr, what, ms = 60000) => page.waitFor(expr, ms, what);
const invent = async g => { await idle(); await ev(`void __tt.ui.handlers.invent()`); await click(`[data-b="${g}"]`); await sleep(1300); await idle(); log('invented', g); };
const door = async (pts, to, quiet) => { await go(pts); await act('Go to'); if (quiet) await arrive(to); else await area(to); };
const pick = async (...is) => { for (const i of is) { await page.waitFor('__tt.ui.panelOpen', 60000, 'a question'); await click(`[data-i="${i}"]`); await sleep(350); } };
const has = (k, what) => ev(`if (!(${k})) throw new Error(${JSON.stringify(what)})`);
const F = k => `__tt.game.S.flags.${k}`;
const stage = async s => { await page.waitFor(`__tt.game.S.stage === '${s}' && __tt.game.area?.id === 'mend'`, 60000, 'stage ' + s); await ev(`void (window.__area = 'mend')`); await flag(F('wake' + s), 'waking scene ' + s); await idle(); log('stage', s, await ev('__state()')); };
const clueCheck = async (want, what) => { await idle(); const t = await ev(`(__tt.game.doClue(), document.querySelector('.bubble.clue').textContent)`); if (!t.includes(want)) throw new Error(`Courageous Clue for ${what} says "${t}", wanted "${want}"`); log('clue:', t); };
process.on('uncaughtException', async e => { console.log('FAILED:', e.message); for (const x of page.errors.filter(x => !x.includes('favicon'))) console.log('  ERROR', x); console.log('STATE', await page.eval('__state()').catch(() => '?')); await page.shot(join(OUT, 'fail-play5.jpg')).catch(() => {}); b.close(); process.exit(1); });

// routes
const marketToMend = [[-2.6, -8], [-2.6, -26], [-6, -29.4]], mendToMarket = [[0, -1.2]];
const laneFromMarket = [[-2.6, -26], [-2.6, -12.4], [12.6, -15]], mendFromLaneSide = [[-2.6, -12.4], [-2.6, -26], [-6, -29.4]];
const mendToFloor = [[0, -4.6], [2.2, -4.7]], floorToMend = [[0, -3], [0, -1.2]];
const toBed = async () => { await go([[-1.0, -1.9]]); await act('Go to bed'); };
const lorinda = async () => { await go([[-1.0, -3.4]]); await act('Lorinda'); };
const quinnFromLane = async () => { await door([[0, -33]], 'quinn', true); };

// --- Day One: the town, Lorinda, the factory by day, Quinn's mum, every door in Bobbin Lane ---
await area('market'); await flag(F('intro5'), 'the arrival scene'); await idle(); await shot('town');
await clueCheck('Lorinda', 'the first goal');
await door(marketToMend, 'mend', true); await pick(1); await flag(F('lo1'), 'Lorinda believes them'); await idle(); await has(`__tt.game.S.clues.includes('ear')`, 'no brass ear clue'); await shot('workshop');
await go([[-1.3, -4.6]]); await act('Open the tea caddy'); await idle();
await clueCheck('through the door', 'a part in another room');
await door(mendToFloor, 'floor'); await shot('floor-day');
await door([[0, -3], [-6.6, -3], [-6.6, -9], [-10, -9]], 'dolls'); await go([[2.6, -4.6]], .8); await go([[-2.6, -6.4]], .8); await idle(); await shot('dolls');
await go([[-3.4, -2.2]]); await act('Open the trunk'); await idle();
await door([[3.4, -6]], 'floor');
await door([[-6.6, -9], [-6.6, -3], [6.6, -3], [6.6, -23], [10, -23]], 'parts');
await go([[-3.6, -3.8]], .8); await idle(); await invent('teddy');
await go([[-3, -2.4], [3.0, -2.4], [3.4, -3.4]], .8); await idle();
await go([[3.0, -2.4], [-3, -2.4], [-3.4, -10], [.5, -10.2]], .8); await idle();
await door([[-3.4, -10], [-3.4, -6]], 'floor');
await door([[6.6, -23], [6.6, -9], [10, -9]], 'musicbox'); await go([[-3.6, -5.6]], .8); await idle(); await go([[-4, -9.4], [3.8, -9.4], [3.8, -10.8]], .8); await idle();
await invent('muffler'); await door([[3.8, -9.4], [-4, -9.4], [-5, -6]], 'floor');
await door([[6.6, -9], [6.6, -31.5], [0, -31.5], [0, -33]], 'boiler'); await go([[4.2, -4.6]], .8); await idle(); await go([[2.2, -9.8], [1.6, -10.4]], .8); await idle();
await invent('clicker'); await invent('squishy');
await door([[2.2, -9.8], [2.4, -4], [0, -1.4]], 'floor');
await door([[0, -31.5], [-6.6, -31.5], [-6.6, -23], [-10, -23]], 'puppets'); await go([[3.2, -2.0]], .8); await idle(); await go([[2, -5], [-2, -5], [-3.9, -7.6], [-2.4, -10.6]], .8); await idle();
await door([[-3.9, -7.6], [-2, -5], [2, -5], [3.4, -6]], 'floor');
await door([[-6.6, -23], [-6.6, -3], [0, -3], [0, -1.2]], 'mend'); await lorinda(); await idle(); await has(F('teddyShown'), 'Lorinda never saw the teddy');
await door(mendToMarket, 'market'); await door(laneFromMarket, 'lane'); await shot('lane');
await quinnFromLane(); await pick(0, 1); await flag(F('mum1'), 'Quinn\u2019s mum'); await idle(); log('met Quinn\u2019s mum', await ev('__state()')); await shot('quinn');
await has(`__tt.game.qu.root.visible && __tt.game.qu.follow`, 'Quinn is not following');
await door([[0, -.9]], 'lane');
for (const [pts, no] of [[[[0, -25], [-1.2, -25]], 5], [[[1.2, -25]], 6], [[[0, -16], [-1.2, -16]], 3], [[[1.2, -16]], 4], [[[0, -7], [-1.2, -7]], 1], [[[1.2, -7]], 2]]) { await go(pts); await act('Knock at No. ' + no); await idle(); }
await has(`__tt.game.S.clues.includes('list5') && __tt.game.S.list.length === 5`, 'Quinn\u2019s list is not complete'); log('the list', await ev(`JSON.stringify(__tt.game.S.list)`));
await door([[0, -1.2]], 'market'); await door(mendFromLaneSide, 'mend'); await toBed();

// --- Night One: the factory is awake ---
await stage('n1'); await clueCheck('Factory Floor', 'night one');
await door(mendToFloor, 'floor'); await has(F('belts'), 'the night factory scene'); await shot('floor-night');
log(await ev(`(async () => {                               // fair play with the marionettes' eyesight ON
  const G = __tt.game, m = G.malina, [P, Q] = G.pat, V = P.mar, raf = () => new Promise(r => requestAnimationFrame(r));
  const hold = async (ms, at, what) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { at(); await raf(); if (G.ui.talking || P.eyes.k > 0) throw new Error('the marionette saw her from behind: ' + what); } };
  Q.down = 999; Q.mar.pos.set(-9, 0, -33); G.noSee = false; P.down = 0; P.wound = 99; P.i = 1; P.pause = 0; V.pos.set(0, 0, -10); V.root.rotation.y = Math.PI;
  await hold(2500, () => m.pos.set(V.pos.x + 1.3, 0, V.pos.z + 1.0), 'beside it, a step behind'); await hold(2500, () => m.pos.set(V.pos.x, 0, V.pos.z + 3.5), 'following');
  P.down = 5; V.pos.set(0, 0, -20); V.root.rotation.y = 0; m.pos.set(0, 0, -17.5); await hold(2000, () => {}, 'right in front of it while it has run down'); P.i = 0; P.down = 0;
  const t0 = performance.now(); let warned = 0;
  while (!G.ui.talking) { await raf(); if (P.eyes.k > 0 && !warned) warned = performance.now() - t0; if (performance.now() - t0 > 8000) throw new Error('the marionette never noticed her in front of it'); }
  G.noSee = true; return 'marionette: not caught from behind, nor while run down; face to face, ' + ((performance.now() - t0 - warned) / 1000).toFixed(1) + ' s of warning';
})()`));
await area('mend'); log('caught on the factory floor: back in Lorinda\u2019s Workshop, nothing lost');
await door(mendToFloor, 'floor');
await ev(`(() => { const b = __tt.ui.btn.vanish; if (b.hidden) throw new Error('no Vanish button on the factory floor at night'); })()`);
await door([[0, -3], [6.6, -3], [6.6, -9], [10, -9]], 'musicbox'); await has(`${F('backwards')} && __tt.game.S.words.includes('mechanism')`, 'the backwards music box');
await door([[-5, -6]], 'floor');
await door([[6.6, -9], [6.6, -31.5], [0, -31.5], [0, -33]], 'boiler'); await has(F('birdsSeen'), 'the tin birds'); await shot('boiler-night');
await go([[2.4, -4], [2.2, -9.8], [3, -10.6]]); await act('Try the red ROOF door'); await idle();
await door([[2.2, -9.8], [2.4, -4], [0, -1.4]], 'floor'); await door([[0, -3], [0, -1.2]], 'mend'); await toBed();

// --- Day Two: swap day, dusk, the shoes ---
await stage('d2'); await has(`__tt.game.S.clues.includes('orderbook')`, 'the order book');
await door(mendToMarket, 'market'); await door(laneFromMarket, 'lane');
await clueCheck('No. 1', 'the first swap');
for (const [pts, no, want] of [[[[0, -7], [-1.2, -7]], 1, 0], [[[0, -16], [-1.2, -16]], 3, 1], [[[1.2, -16]], 4, 2], [[[0, -25], [1.2, -25]], 6, 1]]) {
  await go(pts); await act('Swap the toy at No. ' + no); await pick(want === 0 ? 1 : 0, want); await idle();     // one wrong guess each time first
}
await quinnFromLane(); await idle(); await go([[-.4, -2.4]], .3); await act('Swap Pip'); await pick(2); await idle();
await has(`__tt.game.S.traded.length === 5`, 'not every toy was swapped'); log('swapped', await ev('__state()'));
await door([[0, -.9]], 'lane'); await door([[0, -1.2]], 'market'); await door(mendFromLaneSide, 'mend');
await lorinda(); await idle(); await has(`${F('toysIn')} && __tt.game.S.junk.includes('wool')`, 'the toys to Lorinda, and the wool');
await invent('socks'); await invent('net');
await door(mendToMarket, 'market'); await shot('market-dusk-before'); await go([[-2.6, -26], [-2.6, -12.6]]); await flag(F('dusk'), 'the dusk scene'); await idle(); await shot('dusk');
await go([[-7.8, -14], [-8.6, -16]]); await act('Look under the balloon cart'); await idle(); await has(`__tt.game.S.clues.includes('shoes5')`, 'the shoes');
await go([[-2.6, -14], [-2.6, -26]]); await door([[-6, -29.4]], 'mend'); await toBed();

// --- Night Two: the key, the roof, the nest ---
await stage('n2');
await door(mendToFloor, 'floor');
await door([[0, -3], [-6.6, -3], [-6.6, -23], [-10, -23]], 'puppets'); await has(F('keySeen'), 'the big marionette'); await shot('puppets-night');
await go([[2, -5], [-2, -5], [-3.9, -7]]); await act('Pull a string'); await pick(0, 2); await flag(F('roofKey'), 'the roof key'); await idle();
await door([[-2, -5], [2, -5], [3.4, -6]], 'floor');
await door([[-6.6, -23], [-6.6, -31.5], [0, -31.5], [0, -33]], 'boiler');
await go([[2.4, -4], [2.2, -9.8], [3, -10.6]]); await act('Go to the roof'); await area('roof'); await has(F('roofIn'), 'the rooftop scene'); await shot('rooftop');
await clueCheck('nest', 'the nest');
await go([[0, -10], [7, -10], [7, -22], [-5, -22], [-5, -25.6]], .4); await flag(F('nestSeen'), 'the nest'); await idle();
await act('Throw the Magnet Net'); await idle(); await act('Look inside the nest'); await idle(); await has(`__tt.game.S.clues.includes('mystery5')`, 'the rusty bird'); await shot('nest');
await door([[-5, -22], [7, -22], [7, -10], [0, -10], [0, -1.2]], 'boiler');
await door([[2.2, -9.8], [2.4, -4], [0, -1.4]], 'floor'); await door([[0, -3], [0, -1.2]], 'mend'); await toBed();

// --- The Last Morning: everybody listen ---
await stage('d3');
await door(mendToMarket, 'market'); await door(laneFromMarket, 'lane'); await quinnFromLane(); await idle();
await go([[0, -3], [1.2, -3.7]]); await act('mum'); await idle(); await has(F('mum3'), 'Quinn\u2019s mum has the recordings');
await door([[0, -.9]], 'lane'); await door([[0, -1.2]], 'market');
await clueCheck('music box', 'the finale');
await go([[-2.6, -12.4], [0, -12.8]]); await act('Play the recording'); await pick(0, 1); await shot('finale');
await page.waitFor(`document.getElementById('complete').style.display === 'flex'`, 180000, 'chapter complete'); await sleep(900);
await shot('complete');
log('COMPLETE', await ev('__state()'), await ev(`document.getElementById('cStats').textContent + ' | ' + document.getElementById('cTitle').textContent`));
const errs = page.errors.filter(e => !e.includes('favicon'));
for (const e of errs) console.log('  ERROR', e);
b.close();
process.exit(errs.length ? 1 : 0);
