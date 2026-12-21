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
  // Chapter Four: offered on the title once Chapter 3 is done, and the Chapter 3 complete screen leads straight into it
  await page.eval(`(localStorage.setItem('tt-save-ch3', JSON.stringify({ ...__tt.game.fresh(), done: true })), localStorage.setItem('tt-ch3', '1'), location.replace('${BASE}'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title, Chapter 3 done');
  assert.equal(await page.eval(`document.getElementById('btnCh4').hidden`), false, 'Chapter Four offered once Chapter 3 is done');
  assert.match(await page.eval(`document.querySelector('#title .small').textContent`), /eight chapters.*version 5 \(chapters 1 to 5\)/);
  await page.eval(`(document.getElementById('btnCh4').click(), 0)`);
  await page.waitFor(`__tt.game.area?.id === 'lhall' && __tt.game.chapN === 4`, 60000, 'chapter 4 started from the title');
  await page.eval(`(localStorage.removeItem('tt-save-ch4'), localStorage.removeItem('tt-ch4'), location.replace('${BASE}?chapter=3'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && __tt.game.chapN === 3 && __tt.game.area`, 60000, 'chapter 3');
  await page.eval(`(import('./js/chapter3.js').then(m => m.showComplete(__tt.game)), 0)`);
  await page.waitFor(`document.getElementById('complete').style.display === 'flex' && !document.getElementById('btnNext').hidden`, 30000, 'Chapter 3 complete screen');
  assert.match(await page.eval(`document.getElementById('btnNext').textContent`), /Chapter Four/);
  await page.eval(`(document.getElementById('btnNext').click(), 0)`);
  await page.waitFor(`__tt.game.chapN === 4 && __tt.game.area?.id === 'lhall'`, 60000, 'chapter 4 started from the Chapter 3 complete screen');
  // Chapter Five: offered once Chapter 4 is done, and starts in the Market Square
  await page.eval(`(localStorage.setItem('tt-save-ch4', JSON.stringify({ ...__tt.game.fresh(), done: true })), localStorage.setItem('tt-ch4', '1'), location.replace('${BASE}'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title, Chapter 4 done');
  assert.equal(await page.eval(`document.getElementById('btnCh5').hidden`), false, 'Chapter Five offered once Chapter 4 is done');
  await page.eval(`(document.getElementById('btnCh5').click(), 0)`);
  await page.waitFor(`__tt.game.area?.id === 'market' && __tt.game.chapN === 5`, 60000, 'chapter 5 started from the title');
  const errs = page.errors.filter(x => !x.includes('favicon')); assert.deepEqual(errs, []);
  console.log('OK title chapter choice (chapters 2, 4 and 5), and Chapter 3 complete leads to Chapter 4');
} catch (e) { console.log('FAILED', e.message); process.exitCode = 1; } finally { b.close(); }
