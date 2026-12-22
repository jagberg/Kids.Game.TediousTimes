// shots.mjs — load each stage in headless Chrome, report console errors, and save screenshots.
// Run from game/:  python3 -m http.server 8791 &   then   node tools/shots.mjs [stage ...]
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
// name -> [query, [ [label, js to run before the shot (optional), settle ms] ... ]]
const tp = (x, z, yaw, pitch = .25) => `(() => { const g = __tt.game; g.malina.pos.set(${x}, 0, ${z}); g.trail.length = 0; g.louis.pos.set(${x} - .9, 0, ${z} + Math.cos(${yaw}) * 1.1); g.presley.pos.set(${x} + .8, 0, ${z} + Math.cos(${yaw}) * 1.3); __tt.cam.yaw = ${yaw}; __tt.cam.pitch = ${pitch}; __tt.cam.snap(g.malina.pos); })()`;
const SHOTS = {
  corridor: ['?reset&auto', [['corridor-1-start', null, 2500], ['corridor-2-mid', tp(0, -14, 0), 1500], ['corridor-3-kids', tp(0, -9, Math.PI, .1), 1500]]],
  ward: ['?reset&auto&stage=ward', [['ward-1-door', null, 2500], ['ward-2-beds', tp(0, -9, .6), 1500], ['ward-3-records-door', tp(2.6, -17, -.3), 1500], ['ward-4-back', tp(0, -12, Math.PI, .15), 1500]]],
  records: ['?reset&auto&stage=records', [['records-1-door', null, 3000], ['records-2-maze', tp(0, 20.6, .8), 1500]]],
  lift: ['?reset&auto&stage=lift', [['records-3-lift-lobby', null, 3000], ['lift-1-inside', `(() => { __tt.game.lift.setOpen(1); __tt.game.lift.target = 1; })(), ${tp(0, 0, Math.PI, .1)}`, 1500]]],
  floor13: ['?reset&auto&stage=floor13', [['f13-1-lobby', null, 3000], ['f13-2-xray', tp(0, 13, Math.PI), 1800], ['f13-3-xray-back', tp(0, 20, 0), 1500], ['f13-4-hand', tp(3.2, 18.5, -1.2, .2), 1500]]],
  theatre: ['?reset&auto&stage=theatre', [['f13-5-theatre-door', null, 3000],
    ['theatre-1-inside', `(() => { const g = __tt.game, d = g.area.refs.theatreDoor; d.set(1); d.target = 1; d.blocker.on = false; })(), ${tp(0, 27, Math.PI, .3)}`, 2000], ['theatre-2-hollow', tp(0, 30.2, Math.PI, .1), 1500]]],
  chase: ['?reset&auto&stage=chase', [['chase-1', null, 3500]]],
};

const want = process.argv.slice(2), b = await launch();
let bad = 0;
for (const [name, [query, shots]] of Object.entries(SHOTS)) {
  if (want.length && !want.includes(name)) continue;
  const page = await b.open(BASE + query);
  try {
    await page.waitFor(`document.getElementById('titleBtns') && (!document.getElementById('titleBtns').hidden || window.__tt?.game.playing)`, 30000, 'title');
    if (!await page.eval('__tt.game.playing')) await page.click('#btnPlay');
    await page.waitFor('__tt.game.playing && __tt.game.area', 20000, 'playing');
    if (process.env.PRE) await page.eval(process.env.PRE);            // e.g. PRE='__tt.renderer.toneMappingExposure=1' for quick tuning
    for (const [label, js, ms] of shots) {
      if (js) await page.eval(js);
      await sleep(ms);
      await page.shot(join(OUT, label + '.jpg'));
    }
    const info = await page.eval(`JSON.stringify({ calls: __tt.renderer.info.render.calls, tris: __tt.renderer.info.render.triangles, tex: __tt.renderer.info.memory.textures, geo: __tt.renderer.info.memory.geometries, progs: __tt.renderer.info.programs.length })`);
    console.log(name, info);
  } catch (e) { bad++; console.log(name, 'FAILED:', e.message); await page.shot(join(OUT, 'fail-' + name + '.jpg')).catch(() => {}); }
  for (const e of page.errors) { bad++; console.log('  ERROR', e); }
  for (const l of page.logs.filter(l => l.startsWith('[warning]')).slice(0, 6)) console.log('  ', l.slice(0, 300));
  await page.send('Page.close').catch(() => {});
}
b.close();
process.exit(bad ? 1 : 0);
