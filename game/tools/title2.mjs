// title2.mjs — checks the title screen: one big button that carries on, and the chapter shelf. Which chapters are open, that a tap on a
// chapter only looks at it, that starting again asks first, and that no other chapter's save is ever touched. Run from game/ with the server up:  node tools/title2.mjs
import { launch, sleep } from './cdp.mjs';
import assert from 'node:assert';
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9338 }), page = await b.open(BASE + '?reset');
const el = id => `document.getElementById('${id}')`, card = n => `document.querySelectorAll('.card')[${n - 1}]`, state = n => page.eval(`${card(n)}.querySelector('i').textContent`);
const shelf = () => page.eval(`(${el('btnShelf')}.click(), 0)`), look = n => page.eval(`(${card(n)}.click(), 0)`), press = d => page.eval(`(document.querySelector('[data-do="${d}"]').click(), 0)`);
const openCh = n => page.eval(`(${el('btnShelf')}.click(), !${card(n)}.disabled)`);
try {
  await page.waitFor(`!document.getElementById('titleBtns').hidden`, 60000, 'title');
  assert.deepEqual(await page.eval(`[${el('btnPlay')}.textContent, ${el('btnShelf')}.hidden]`), ['Begin, if you must', true], 'a fresh game has one button');
  await page.eval(`(localStorage.setItem('tt-save-v1', JSON.stringify({ ...__tt.game.fresh(), done: true, marker: 7 })), localStorage.setItem('tt-ch2', '1'), location.replace('${BASE}'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title again');
  assert.equal(await openCh(2), true, 'Chapter Two offered once Chapter 1 is done');
  assert.equal(await state(1), '\u2713 Finished'); assert.equal(await openCh(3), false, 'Chapter Three still shut'); await look(3); await look(2); await sleep(400);
  assert.equal(await page.eval(`__tt.game.playing`), false, 'tapping a chapter only looks at it'); await press('go');
  await page.waitFor(`__tt.game.area?.id === 'gallery'`, 60000, 'chapter 2 started');
  assert.equal(await page.eval(`__tt.game.chapN`), 2);
  await sleep(1500);
  assert.equal(await page.eval(`JSON.parse(localStorage.getItem('tt-save-v1')).marker`), 7, 'Chapter 1 save untouched');
  // Chapter Four: offered on the title once Chapter 3 is done, and the Chapter 3 complete screen leads straight into it
  await page.eval(`(localStorage.setItem('tt-save-ch3', JSON.stringify({ ...__tt.game.fresh(), done: true })), localStorage.setItem('tt-ch3', '1'), location.replace('${BASE}'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title, Chapter 3 done');
  assert.equal(await openCh(4), true, 'Chapter Four offered once Chapter 3 is done');
  assert.match(await page.eval(`document.querySelector('#title .small').textContent`), /eight chapters.*version 8 \(chapters 1 to 7, and three bonus chapters\)/);
  await look(4); await press('go');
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
  assert.equal(await openCh(5), true, 'Chapter Five offered once Chapter 4 is done');
  await look(5); await press('go');
  await page.waitFor(`__tt.game.area?.id === 'market' && __tt.game.chapN === 5`, 60000, 'chapter 5 started from the title');
  // Chapter Six: offered once Chapter 5 is done, whether its finished save is still there or was cleared by "Play it again"; and the Chapter 5 complete screen leads into it
  for (const kept of [true, false]) {
    await page.eval(`(localStorage.removeItem('tt-save-ch6'), localStorage.removeItem('tt-ch6'), localStorage.setItem('tt-ch5', '1'), ${kept ? `localStorage.setItem('tt-save-ch5', JSON.stringify({ ...__tt.game.fresh(), done: true, marker: 5 }))` : `localStorage.removeItem('tt-save-ch5')`}, location.replace('${BASE}?n=${kept}'), 0)`);
    await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title, Chapter 5 done');
    assert.equal(await openCh(6), true, 'Chapter Six offered once Chapter 5 is done (save kept: ' + kept + ')');
  }
  await look(6); await press('go');
  await page.waitFor(`['halt', 'sleeping'].includes(__tt.game.area?.id) && __tt.game.chapN === 6`, 60000, 'chapter 6 started from the title');
  await page.eval(`(localStorage.removeItem('tt-save-ch6'), localStorage.removeItem('tt-ch6'), location.replace('${BASE}?chapter=5'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && __tt.game.chapN === 5 && __tt.game.area`, 60000, 'chapter 5');
  await page.eval(`(import('./js/chapter5.js').then(m => m.showComplete(__tt.game)), 0)`);
  await page.waitFor(`document.getElementById('complete').style.display === 'flex' && !document.getElementById('btnNext').hidden`, 30000, 'Chapter 5 complete screen');
  assert.match(await page.eval(`document.getElementById('btnNext').textContent`), /Chapter Six/);
  await page.eval(`(document.getElementById('btnNext').click(), 0)`);
  await page.waitFor(`__tt.game.chapN === 6 && ['halt', 'sleeping'].includes(__tt.game.area?.id)`, 60000, 'chapter 6 started from the Chapter 5 complete screen');
  // Chapter Seven: the same again, from the title and from the Chapter 6 complete screen
  for (const kept of [true, false]) {
    await page.eval(`(localStorage.removeItem('tt-save-ch7'), localStorage.removeItem('tt-ch7'), localStorage.setItem('tt-ch6', '1'), localStorage.setItem('tt-save-ch6', JSON.stringify({ ...__tt.game.fresh(), done: true, marker: 6 })), location.replace('${BASE}?m=${kept}'), 0)`);
    await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title, Chapter 6 done');
    if (!kept) { await page.eval(`(localStorage.setItem('tt-ch7', '1'), localStorage.removeItem('tt-save-ch6'), location.replace('${BASE}?m2'), 0)`); await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title, Chapter 6 done and cleared'); }
    assert.equal(await openCh(7), true, 'Chapter Seven offered once Chapter 6 is done (save kept: ' + kept + ')');
  }
  await look(7); await press('go');
  await page.waitFor(`__tt.game.area?.id === 'street' && __tt.game.chapN === 7`, 60000, 'chapter 7 started from the title');
  await page.eval(`(localStorage.removeItem('tt-save-ch7'), localStorage.removeItem('tt-ch7'), location.replace('${BASE}?chapter=6'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && __tt.game.chapN === 6 && __tt.game.area`, 60000, 'chapter 6');
  await page.eval(`(import('./js/chapter6.js').then(m => m.showComplete(__tt.game)), 0)`);
  await page.waitFor(`document.getElementById('complete').style.display === 'flex' && !document.getElementById('btnNext').hidden`, 30000, 'Chapter 6 complete screen');
  assert.match(await page.eval(`document.getElementById('btnNext').textContent`), /Chapter Seven/);
  await page.eval(`(document.getElementById('btnNext').click(), 0)`);
  await page.waitFor(`__tt.game.chapN === 7 && __tt.game.area?.id === 'street'`, 60000, 'chapter 7 started from the Chapter 6 complete screen');
  await page.eval(`(localStorage.removeItem('tt-save-ch7'), localStorage.removeItem('tt-ch7'), 0)`);
  // the big button carries on with the last chapter played, not simply the newest one; starting again asks first, and "keep" keeps
  await page.eval(`(() => { const s = (k, o) => localStorage.setItem(k, JSON.stringify({ ...__tt.game.fresh(), ...o })); for (const n of [2, 3, 4, 5, 6]) localStorage.setItem('tt-ch' + n, '1'); localStorage.removeItem('tt-ch7');
    __tt.game.save = () => {}; s('tt-save-v1', { done: true }); localStorage.removeItem('tt-save-ch2'); s('tt-save-ch4', { done: true }); s('tt-save-ch5', { done: true, marker: 5 }); localStorage.removeItem('tt-save-ch3'); localStorage.removeItem('tt-save-ch6'); localStorage.removeItem('tt-save-ch7'); location.replace('${BASE}?chapter=3'); })()`);
  await sleep(1500); await page.waitFor(`window.__tt && __tt.game.chapN === 3 && __tt.game.area`, 60000, 'chapter 3 in progress');
  await page.eval(`(__tt.game.S.marker = 33, __tt.game.save(), __tt.game.save = () => {}, location.replace('${BASE}'), 0)`);
  await sleep(1500); await page.waitFor(`window.__tt && !document.getElementById('titleBtns').hidden`, 60000, 'title, mixed'); await sleep(1500); if (process.env.SHOTS) await page.shot('screenshots/title-home.jpg');
  assert.deepEqual(await page.eval(`[${el('btnPlay')}.textContent, ${el('titleSub')}.textContent]`), ['Carry on', 'Chapter Three \u00b7 The Serpentarium']);
  await shelf(); assert.deepEqual(await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(state)), ['\u2713 Finished', '\u2713 Finished', 'In progress', '\u2713 Finished', '\u2713 Finished', 'Ready to start', 'Not open yet', 'Not written yet']);
  if (process.env.SHOTS) await page.shot('screenshots/title-shelf.jpg'); await look(3); if (process.env.SHOTS) await page.shot('screenshots/title-pick.jpg');
  await press('ask'); if (process.env.SHOTS) await page.shot('screenshots/title-sure.jpg'); assert.match(await page.eval(`${el('pick')}.textContent`), /will be lost/); await press('keep');
  assert.equal(await page.eval(`JSON.parse(localStorage.getItem('tt-save-ch3')).marker`), 33, 'place kept'); await page.eval(`(${el('shelfX')}.click(), 0)`); assert.equal(await page.eval(`${el('shelf')}.hidden && !__tt.game.playing`), true, 'the cross goes back');
  await shelf(); await look(3); await press('ask'); await press('again'); await page.waitFor(`__tt.game.playing && __tt.game.chapN === 3 && __tt.game.area`, 60000, 'chapter 3 again');
  assert.deepEqual(await page.eval(`[JSON.parse(localStorage.getItem('tt-save-ch3')).marker ?? null, JSON.parse(localStorage.getItem('tt-save-ch5')).marker]`), [null, 5], 'only Chapter Three was wiped');
  const errs = page.errors.filter(x => !x.includes('favicon')); assert.deepEqual(errs, []);
  console.log('OK title screen: carry on, chapter shelf (2, 4, 5, 6 and 7), start again asks first, and Chapters 3, 5 and 6 lead on to the next');
} catch (e) { console.log('FAILED', e.message); process.exitCode = 1; } finally { b.close(); }
