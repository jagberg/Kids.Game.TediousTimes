// play4.mjs — automated playthrough of Chapter 4 ("Wailing Window House") in headless Chrome, from the arrival to "Chapter Four: Complete".
// Like play.mjs it walks with the real controls, so collisions, doors, pickups and puzzles are all exercised.
// Run from game/ with the server up:  node tools/play4.mjs        (add SHOTS=1 to save screenshots as screenshots/ch4-*.jpg)
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9339 }), page = await b.open(BASE + '?reset&auto&chapter=4');
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a), t0 = Date.now();
const shot = async name => { if (process.env.SHOTS) { await sleep(700); await page.shot(join(OUT, 'ch4-' + name + '.jpg')); } };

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
  window.__state = () => JSON.stringify({ area: G.area.id, pos: [+G.malina.pos.x.toFixed(1), +G.malina.pos.z.toFixed(1)], heart: G.S.heart, proof: G.S.proof, junk: G.S.junk, gadgets: G.S.gadgets, stage: G.S.stage, opened: G.S.opened.length, words: G.S.words.length, flags: Object.keys(G.S.flags).join(',') });
  window.__area = G.area.id; G.noSee = true;
})()`);
const ev = async js => { try { return await page.eval(js); } catch (e) { await page.shot(join(OUT, 'fail-play4.jpg')); console.log('STATE', await page.eval('__state()').catch(() => '?')); for (const x of page.errors) console.log('  ERROR', x); throw e; } };
const area = async id => { await page.waitFor(`__tt.game.area?.id === '${id}'`, 60000, 'area ' + id); await ev(`(window.__area = '${id}', __idle())`); log('in', id, await ev('__state()')); await shot(id); };
const go = (pts, r) => ev(`__go(${JSON.stringify(pts)}, ${r || .45})`);
const act = want => ev(`__act(${JSON.stringify(want || '')})`);
const idle = () => ev('__idle()');
const click = sel => ev(`__click(${JSON.stringify(sel)})`);
const flag = (expr, what, ms = 60000) => page.waitFor(expr, ms, what);
const invent = async g => { await idle(); await ev(`void __tt.ui.handlers.invent()`); await click(`[data-b="${g}"]`); await sleep(1300); await idle(); log('invented', g); };
const door = async (pts, to) => { await go(pts); await act('Go to'); await area(to); };
const keys = async seq => { for (const k of seq) { await click(`[data-k="${k}"]`); await sleep(120); } };
process.on('uncaughtException', async e => { console.log('FAILED:', e.message); for (const x of page.errors.filter(x => !x.includes('favicon'))) console.log('  ERROR', x); console.log('STATE', await page.eval('__state()').catch(() => '?')); await page.shot(join(OUT, 'fail-play4.jpg')).catch(() => {}); b.close(); process.exit(1); });

// The marionette's eyes and the ghosts' chill are switched off (G.noSee) while the script walks about at night, so the route is the same every run.
// They are switched on for the fair-play checks: not caught from behind, caught (after a warning) face to face, and chilled by a ghost on night one.
const talk = async (pts, want) => { await go(pts, .45); await act(want); await idle(); };
const stage = async s => { await page.waitFor(`__tt.game.S.stage === '${s}' && __tt.game.area?.id === 'bunk'`, 60000, 'stage ' + s); await ev(`(window.__area = 'bunk', __idle())`); await flag(`__tt.game.S.flags['wake${s}']`, 'waking scene ' + s); await idle(); log('stage', s, await ev('__state()')); };
const pick = async (...is) => { for (const i of is) { await page.waitFor('__tt.ui.panelOpen', 60000, 'a question'); await click(`[data-i="${i}"]`); await sleep(350); } };
const has = (k, what) => ev(`if (!(${k})) throw new Error(${JSON.stringify(what)})`);
// routes
const hallUp = [[1.6, -3], [1.6, -6], [0, -7.7]], hallDown = [[1.6, -6], [1.6, -3], [0, -1.4]];
const toCottage = [[-3, -6.4], [5.8, -6.4]], cottageToJetty = [[5.6, -10], [6.2, -14.5], [11.5, -18], [13.7, -18]], jettyToTower = [[11.5, -18], [6.2, -14.5], [5.6, -10], [-3, -6.6], [-4.8, -9]];
const pier = [[0, -7.5], [0, -28.2]], pierBack = [[0, -7.5], [0, -1.3]];
const outOfBunk = () => door([[1.8, -2.5]], 'stairs'), toBed = async () => { await go([[0, -2.6]]); await act('Go to bed'); };
const downstairs = async () => { await door([[0, -9], [0, -1.3]], 'lhall'); }, upToBunk = async () => { await door(hallUp, 'stairs'); await door([[0, -9], [-2.2, -9]], 'bunk'); };
const outside = async (pts = hallDown) => { await door(pts, 'rocks'); await idle(); };
const nan = async () => { await door(toCottage, 'cottage'); await go([[-.6, -3.7], [1.0, -3.75]]); await act('Talk to Nan Tilly'); };
const leaveCottage = async () => { await idle(); await door([[1.5, -3.6], [-.6, -3.8], [-1.6, -2.5]], 'rocks'); await idle(); };
const splash = async () => { await ev(`(() => { const G = __tt.game, P = G.pat; P.down = 0; P.wound = 99; P.mar.pos.set(G.malina.pos.x, 0, G.malina.pos.z - 2.5); })()`); await act('Splash it'); await idle(); await has(`__tt.game.S.flags.seized === __tt.game.S.stage && !__tt.game.pat`, 'salt water did not stop the marionette'); log('salt water stopped the marionette'); };

// --- Day One: arrival, Nan Tilly, the wreck, the Rescue line, the diver ---
await area('lhall'); await flag('__tt.game.S.flags.intro4', 'the arrival scene'); await idle(); await shot('lhall-day');
await go([[3.0, -3.6]]); await act('Open the cupboard'); await idle();
await outside(); await shot('rocks-day');
await nan(); await pick(0, 1); await idle(); await shot('cottage'); await has(`__tt.game.S.junk.includes('corks')`, 'no corks from Nan Tilly');
await go([[1.6, -3.4], [1.6, -1.6]], .4); await act('Open the dresser drawer'); await idle();
await leaveCottage(); await flag('__tt.game.S.flags.wreck', 'the wreck'); await idle();
await door(cottageToJetty, 'jetty'); await shot('jetty-day');
await go([[3.0, -5.9]], .8); await idle();                                           // rope
await door([[0, -1.3]], 'rocks'); await go([[11, -18.6], [6.5, -20.8], [3.3, -23.2]], .8); await idle();   // anchor
await invent('rescue');
await door([[6.5, -20.8], [11, -18.6], [13.7, -18]], 'jetty'); await go(pier); await act('Throw the Rescue line');
await area('lhall'); await idle(); await has(`__tt.game.S.flags.rescued && __tt.game.villain.root.visible`, 'the diver was not rescued'); await shot('diver');
await door([[0, -7.8]], 'stairs'); await shot('stairs-day'); await door([[0, -9], [-2.2, -9]], 'bunk'); await shot('bunk'); await toBed();
// --- Night One: the marionette, the ghosts, Hazel ---
await stage('n1'); await outOfBunk(); await flag('__tt.game.S.flags.marSeen', 'the marionette'); await idle(); await shot('stairs-night');
log(await ev(`(async () => {                                // fair play with the marionette's eyesight ON
  const G = __tt.game, m = G.malina, P = G.pat, V = P.mar, raf = () => new Promise(r => requestAnimationFrame(r));
  const hold = async (ms, at, what) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { at(); await raf(); if (G.ui.talking || P.eyes.k > 0) throw new Error('the marionette saw her from behind: ' + what); } };
  G.noSee = false; P.grace = -1; P.down = 0; P.wound = 99; P.pause = 0; P.to = -27; V.pos.set(0, 0, -10); V.root.rotation.y = Math.PI;
  await hold(2500, () => m.pos.set(V.pos.x + 1.3, 0, V.pos.z + 1.0), 'beside it, a step behind'); await hold(3000, () => m.pos.set(V.pos.x, 0, V.pos.z + 3.5), 'following');
  P.down = 5; V.pos.set(0, 0, -18); V.root.rotation.y = 0; m.pos.set(0, 0, -15.5); await hold(2000, () => {}, 'right in front of it while it has run down'); P.down = 0;
  P.to = -3.5; const t0 = performance.now(); let warned = 0;
  while (!G.ui.talking) { await raf(); if (P.eyes.k > 0 && !warned) warned = performance.now() - t0; if (performance.now() - t0 > 8000) throw new Error('the marionette never noticed her in front of it'); }
  G.noSee = true; return 'marionette: not caught from behind, nor while run down; face to face, ' + ((performance.now() - t0 - warned) / 1000).toFixed(1) + ' s of warning';
})()`));
await area('bunk'); log('caught on the stairs: back in the bunk room, nothing lost');
await outOfBunk(); await downstairs(); await shot('lhall-night'); await outside(); await flag('__tt.game.S.flags.ghostsSeen', 'the ghosts'); await idle(); await shot('rocks-night');
await ev(`(async () => { const G = __tt.game, raf = () => new Promise(r => requestAnimationFrame(r)); G.noSee = false; G.gh.A.pos.set(G.malina.pos.x + .5, 0, G.malina.pos.z); const t0 = performance.now(); while (!G.ui.talking) { await raf(); if (performance.now() - t0 > 4000) throw new Error('a ghost touched her and nothing happened'); } G.noSee = true; })()`);
await idle(); await has(`Math.hypot(__tt.game.malina.pos.x + 4.6, __tt.game.malina.pos.z + 9) < 1.5 && __tt.game.area.id === 'rocks'`, 'chilled, but not put back by the lighthouse door'); log('chilled by a ghost: back at the lighthouse door, nothing lost');
await ev(`(() => { const b = __tt.ui.btn.vanish; if (b.hidden) throw new Error('no Vanish button outdoors at night'); b.click(); if (__tt.game.vanish) throw new Error('the Reflector hid them from ghosts'); })()`);
await door(cottageToJetty.slice(0).map(p => p), 'jetty').catch(async () => { throw new Error('could not reach the jetty'); });
await go([[0, -7.5], [0, -20.1]]); await ev(`void (__tt.game.malina.pos.z = -20.9)`); await pick(0, 2); await flag('__tt.game.S.flags.hazel', 'Hazel'); await idle(); await shot('hazel');
await door(pierBack, 'rocks'); await idle(); await has(`__tt.game.gh.hz.root.visible`, 'Hazel is not following outdoors');
await door(jettyToTower, 'lhall'); await has(`!__tt.game.gh.hz.root.visible`, 'Hazel came indoors at night'); await upToBunk(); await toBed();
// --- Day Two: nobody believes us (except one); the sea chest; the cove; two inventions ---
await stage('d2'); await outOfBunk(); await downstairs();
await talk([[-1.6, -6.4], [-1.7, -2.7]], 'Talk to Cousin Barnaby'); await has(`__tt.game.S.flags.told2`, 'Barnaby was not told');
await outside([[-1.4, -1.6], [0, -1.4]]); await nan(); await pick(1, 0); await idle(); await has(`__tt.game.S.flags.bucket && __tt.game.S.junk.includes('lantern')`, 'no bucket or lantern');
await has(`!__tt.game.gh.hz.root.visible`, 'Hazel came into the cottage'); await leaveCottage();
await go([[5.6, -10], [4.6, -16], [.6, -19.6], [-.5, -21.0]], .8); await idle(); await invent('printlight');
await go([[-1.6, -19.6]]); await act('Fill the bucket'); await idle();
await go([[-5, -21], [-10, -22.6], [-13.6, -23]]); await act('Go to'); await area('cove'); await has(`__tt.game.S.flags.seaDoor`, 'Hazel did not open the sea door'); await shot('cove-day');
await go([[7.4, -6.2], [7.2, -10.4], [4.2, -13.4], [1.8, -13.6]], .8); await idle(); await has(`__tt.game.S.junk.includes('foghorn')`, 'no foghorn');
await door([[7.2, -10.4], [7.4, -6.2], [9.6, -6]], 'rocks');
await door([[-10, -22.6], [-5, -20.6], [-5, -13.4], [-4.9, -9.2]], 'lhall'); await has(`__tt.game.gh.hz.root.visible`, 'Hazel did not come into the big room by day');
await door(hallUp, 'stairs'); await door([[0, -19], [2.2, -19]], 'guest'); await has(`!__tt.game.gh.hz.root.visible`, 'Hazel came into a tiny room');
await go([[-.3, -3.3]]); await act('Open the sea chest'); await idle(); await has(`__tt.game.S.flags.chest`, 'the chest'); await shot('guest');
await go([[1.0, -3.4]]); await act('Open the wardrobe'); await idle();                 // locked: the key is on the jetty
await door([[-1.8, -2.5]], 'stairs'); await door([[0, -19], [0, -28.6]], 'lamp'); await shot('lamp');
await go([[1.55, -1.7], [1.55, -3.3]], .8); await idle(); await invent('speaker');
await door([[1.5, -1.5], [0, -1.3]], 'stairs'); await downstairs();
await talk([[-1.6, -6.4], [-1.7, -2.7]], 'Talk to Cousin Barnaby'); await has(`__tt.game.S.flags.bedtime`, 'not sent to bed');
await door([[-1.6, -6.4], [0, -7.7]], 'stairs'); await door([[0, -9], [-2.2, -9]], 'bunk'); await toBed();
// --- Night Two: footprints, the bosun, the cove, the list, Captain Lisa ---
await stage('n2'); await outOfBunk(); await idle();
await go([[0, -9], [0, -18.6], [1.2, -18.8]]); await act('Shine the Footprint light'); await idle(); await shot('prints');
await splash();
await door([[0, -18.6], [0, -1.3]], 'lhall'); await outside();
await go([[-4.4, -12.5]]); await ev(`(() => { const G = __tt.game; G.gh.B.pos.set(G.malina.pos.x + 1.2, 0, G.malina.pos.z); })()`); await act('Ask the ghost'); await idle(); await has(`__tt.game.S.flags.asked`, 'the bosun was not asked');
await go([[-5, -13.4], [-5, -19.6], [-10, -22.6], [-13.6, -23]]); await act('Go to'); await area('cove'); await has(`__tt.game.S.flags.seaDoorN`, 'the sea door at night'); await go([[7.4, -6.6]]);
await flag('__tt.game.S.flags.heard', 'overhearing the plan'); await idle(); await shot('cove-night');
await go([[7.6, -10.4], [8.2, -13.4]]); await act('Open the yellow bag'); await idle(); await has(`__tt.game.S.clues.includes('mystery4')`, 'the list was not found');
await door([[7.6, -10.4], [7.4, -6.2], [9.6, -6]], 'rocks');
await door([[-10, -22.6], [-5, -19.6], [1, -18.8], [4, -18.4], [11.5, -18], [13.7, -18]], 'jetty');
await go([[0, -7.5], [-.2, -28.2]], .3); await act('Use the Ghost-speaker'); await pick(0, 2); await flag('__tt.game.S.flags.lisa', 'Captain Lisa'); await idle(); await shot('jetty-night');
await go([[1.2, -28.2]], .3); await act('Ask Hazel to fetch the key'); await idle(); await has(`__tt.game.S.flags.wardKey`, 'no wardrobe key');
await door(pierBack, 'rocks'); await door(jettyToTower, 'lhall'); await upToBunk(); await toBed();
// --- Day Three: the offer, the kitchen floor, the wardrobe ---
await stage('d3'); await outOfBunk();
await door([[0, -19], [2.2, -19]], 'guest'); await go([[1.0, -3.4]]); await act('Open the wardrobe'); await idle(); await has(`__tt.game.S.clues.includes('wardrobe')`, 'the wardrobe did not open with its key');
await door([[-1.8, -2.5]], 'stairs'); await door([[0, -19], [0, -1.3]], 'lhall'); await flag('__tt.game.S.flags.offer', 'the offer'); await idle();
await go([[1.6, -6], [1.6, -3], [.3, -2.3]]); await act('Look at the wet footprints'); await idle(); await shot('wet-prints');
await outside([[0, -1.4]]); await nan(); await idle(); await has(`__tt.game.S.flags.nan3`, 'Nan Tilly was not told'); await leaveCottage();
await go([[5.6, -10], [4.6, -16], [.6, -19.2], [-1.6, -19.6]]); await act('Fill the bucket'); await idle();
await door([[-5, -19.6], [-5, -13.4], [-4.9, -9.2]], 'lhall'); await talk([[-1.7, -2.7]], 'Talk to Cousin Barnaby');
await door([[-1.6, -6.4], [0, -7.7]], 'stairs'); await door([[0, -9], [-2.2, -9]], 'bunk'); await toBed();
// --- The Worst Night: the stairs, the door, Hazel, and everything after ---
await stage('n3'); await outOfBunk(); await idle(); await go([[0, -9], [0, -13]]); await splash();
await go([[0, -28.4]]); await act('Try the Lamp Room door');
await pick(0, 1, 0); await shot('finale-door'); await pick(2, 1, 1);                                // one wrong answer first, then the five right ones
await page.waitFor(`__tt.game.area?.id === 'rocks'`, 60000, 'area rocks'); await ev(`void (window.__area = 'rocks')`); log('in rocks (finale)');   // finale2 asks at once, so no idle wait here
await pick(0, 1); await shot('finale-rocks');
await page.waitFor(`document.getElementById('complete').style.display === 'flex'`, 180000, 'chapter complete'); await sleep(900);
await shot('complete');
log('COMPLETE', await ev('__state()'), await ev(`document.getElementById('cStats').textContent + ' | ' + document.getElementById('cTitle').textContent`));
const errs = page.errors.filter(e => !e.includes('favicon'));
for (const e of errs) console.log('  ERROR', e);
b.close();
process.exit(errs.length ? 1 : 0);
