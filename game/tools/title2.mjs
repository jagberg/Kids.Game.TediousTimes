// title2.mjs — checks the chapter choice: fresh title hides Chapter Two; after Chapter 1 is done it shows, and tapping it starts Chapter 2
// without touching the Chapter 1 save. Run from game/ with the server up:  node tools/title2.mjs
import { launch, sleep } from './cdp.mjs';
import assert from 'node:assert';
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9338 }), page = await b.open(BASE + '?reset');
try {
  await page.waitFor(`!document.getElementById('titleBtns').hidden`, 60000, 'title');
  assert.equal(await page.eval(`document.getElementById('btnCh2').hidden`), true, 'Chapter Two hidden on a fresh game');
  await page.eval(`(localStorage.setItem('tt-save-v1', JSON.stringify({ ...__tt.game.fresh(), done: true, marker: 7 })), localStorage.setItem('tt-ch2', '1'), location.replace('${BASE}'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title again');
  assert.equal(await page.eval(`document.getElementById('btnCh2').hidden`), false, 'Chapter Two offered once Chapter 1 is done');
  await page.eval(`(document.getElementById('btnCh2').click(), 0)`);
  await page.waitFor(`__tt.game.area?.id === 'gallery'`, 60000, 'chapter 2 started');
  assert.equal(await page.eval(`__tt.game.chapN`), 2);
  await sleep(1500);
  assert.equal(await page.eval(`JSON.parse(localStorage.getItem('tt-save-v1')).marker`), 7, 'Chapter 1 save untouched');
  const errs = page.errors.filter(x => !x.includes('favicon')); assert.deepEqual(errs, []);
  console.log('OK title chapter choice');
} catch (e) { console.log('FAILED', e.message); process.exitCode = 1; } finally { b.close(); }
