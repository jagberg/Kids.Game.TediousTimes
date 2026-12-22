// check-trail.mjs — the Courageous Clue's glowing floor trail, in every chapter: wherever the clue knows the place, there is a trail to it,
// and it goes round walls and furniture, never through them. Also that Chapter 6's coat-stand can't be confused with the reserved
// compartment. Run from game/ with the server up:  node tools/check-trail.mjs
import { launch, sleep } from './cdp.mjs';
const BASE = process.env.BASE || 'http://127.0.0.1:8791/', b = await launch({ port: 9343 }), page = await b.open(BASE + '?reset&auto'); let bad = 0;
for (const ch of [1, 2, 3, 4, 5, 6, 7]) {
  await page.eval(`(location.replace('${BASE}?reset&auto${ch > 1 ? '&chapter=' + ch : ''}'), 0)`).catch(() => {}); await sleep(1500);
  if (ch === 1) { await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'the title'); await page.eval(`(document.getElementById('btnPlay').click(), 0)`); }
  await page.waitFor(`window.__tt && __tt.game.chapN === ${ch} && __tt.game.playing && __tt.game.area`, 60000, 'chapter ' + ch);
  await page.waitFor(`__tt.game.lock === 0 && !__tt.ui.talking && !__tt.ui.panelOpen && __tt.cam.mode === 'follow'`, 120000, 'the opening of chapter ' + ch); await sleep(500);
  const r = await page.eval(`(async () => {
    const G = __tt.game; G.noSee = true; const out = []; let n = 0;
    const one = what => { G.doClue(); const c = G.chap.clue?.(G); if (!c || c.x === undefined) return; const p = G.trailLine?.path; if (!p) return out.push('no trail: ' + what); n++; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az); for (let k = 0; k <= L; k += .1) { const x = ax + (bx - ax) * k / L, z = az + (bz - az) * k / L; if (Math.hypot(x - G.malina.pos.x, z - G.malina.pos.z) > .5 && G.blocked(x, z, .2)) return out.push('through something at ' + x.toFixed(1) + ',' + z.toFixed(1) + ': ' + what); } } if (!G.trailLine.mesh.visible) out.push('trail not shown: ' + what); };
    one('the clue at the start');
    // and from every door of this place to every other
    const a = G.area, ds = (a.doors || []).filter(d => d.x !== undefined); for (const from of Object.values(a.spawns || {})) for (const d of ds) { G.malina.pos.set(from.x, 0, from.z); G.showTrail(d.x, d.z); const p = G.trailLine.path; if (!p) out.push('no way from ' + from.x + ',' + from.z + ' to the door to ' + d.to); else n++; }
    return [n, out]; })()`);
  console.log('chapter', ch, r[0], 'trails', r[1].length ? r[1].join('; ') : 'ok'); if (r[1].length || (!r[0] && ch > 1)) bad++;
}
const t6 = await page.eval(`(async () => { const { T6 } = await import('./js/story6.js'); const l = [...Object.entries(T6.goals), ...Object.entries(T6.hints)].filter(([, v]) => /coat.stand/i.test(v)).map(([, v]) => v); return l.length && l.every(v => /rusty door/i.test(v) && !/corner|reserved/i.test(v)) ? '' : JSON.stringify(l); })()`);
if (t6) { bad++; console.log('coat-stand:', t6); } else console.log('the coat-stand is named by the rusty door');
const errs = page.errors.filter(e => !e.includes('favicon')); for (const e of errs) console.log('  ERROR', e.slice(0, 300));
b.close(); console.log(bad || errs.length ? 'FAILED' : 'OK'); process.exit(bad || errs.length ? 1 : 0);
