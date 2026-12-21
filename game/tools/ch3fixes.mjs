// ch3fixes.mjs — quick check of the Chapter 3 fixes from her playthrough: Professor Gorringe's cabinet opens with something inside,
// and the DELIVERIES door opens (on day three) with something worth finding behind it. Also saves a close-up of Professor Gorringe.
// Run from game/ with the server up:  node tools/ch3fixes.mjs     (writes screenshots/ch3-gorringe.jpg)
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const b = await launch({ port: 9340 }), page = await b.open((process.env.BASE || 'http://127.0.0.1:8791/') + '?reset&auto&chapter=3');
const fail = async e => { console.log('FAILED:', e.message); for (const x of page.errors.filter(x => !x.includes('favicon'))) console.log('  ERROR', x); await page.shot(join(OUT, 'fail-ch3fixes.jpg')).catch(() => {}); b.close(); process.exit(1); };
try {
  await page.waitFor(`window.__tt && __tt.game.playing && __tt.game.area?.id === 'glasshouse'`, 30000, 'game start');
  await page.waitFor(`__tt.game.S.flags.intro3`, 90000, 'the arrival scene');
  await page.eval(`(() => {
    const { game: G, ui, cam } = __tt, raf = () => new Promise(r => requestAnimationFrame(r));
    window.__idle = async () => { let calm = 0; const t = performance.now(); while (calm < 12) { calm = G.lock > 0 || ui.talking || ui.panelOpen || cam.mode !== 'follow' ? 0 : calm + 1; await raf(); if (performance.now() - t > 60000) throw new Error('never idle'); } };
    window.__actAt = async (x, z, want) => { await __idle(); G.malina.pos.set(x, 0, z); for (let i = 0; i < 20; i++) await raf(); const b = ui.btn.action;
      if (b.hidden || !b.textContent.includes(want)) throw new Error('wanted "' + want + '" at ' + x + ',' + z + ', got "' + (b.hidden ? '' : b.textContent) + '"'); b.click(); await raf(); await __idle(); };
  })()`);
  // the cabinet
  await page.eval(`(async () => { const G = __tt.game, c = G.area.refs.cab; await __actAt(c.x, c.z, 'cabinet'); if (!G.S.flags.cab || !G.S.clues.includes('cabinet')) throw new Error('the cabinet did not open'); })()`);
  console.log('cabinet: opens, notebook clue added');
  // Professor Gorringe, close up
  await page.eval(`(() => { const G = __tt.game, g = G.cast3.gor; G.malina.pos.set(g.pos.x + 3, 0, g.pos.z + 5); __tt.cam.cut([g.pos.x + .9, 1.75, g.pos.z + 2.0], [g.pos.x, 1.55, g.pos.z], 34); })()`);
  await sleep(4500); await page.shot(join(OUT, "ch3-gorringe.jpg")); await page.eval(`__tt.cam.release()`);
  // the DELIVERIES door: locked before day three, open on day three, and the cart has the hood in it
  await page.eval(`(async () => { const G = __tt.game, d = G.area.doors.find(d => d.to === 'yard'); await __actAt(d.x, d.z, 'Go to'); if (G.area.id !== 'glasshouse') throw new Error('the yard opened on day one');
    G.S.stage = 'd3'; G.setArea('glasshouse', 'start'); await __actAt(d.x, d.z, 'Go to'); for (let i = 0; i < 300 && G.area.id !== 'yard'; i++) await new Promise(r => requestAnimationFrame(r));
    if (G.area.id !== 'yard') throw new Error('the yard did not open on day three'); const o = G.area.refs.opens.cart; await __actAt(o[0], o[1], 'cart');
    if (!G.S.flags.yardHood || !G.S.clues.includes('yard')) throw new Error('nothing found in the cart'); })()`);
  console.log('yard: locked on day one, opens on day three, the cart has the hood');
} catch (e) { await fail(e); }
const errs = page.errors.filter(e => !e.includes('favicon')); for (const e of errs) console.log('  ERROR', e);
b.close(); process.exit(errs.length ? 1 : 0);
