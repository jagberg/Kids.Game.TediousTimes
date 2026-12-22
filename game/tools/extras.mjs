// extras.mjs — the checks the straight playthrough doesn't cover: mind-reading (bonus only), save + continue,
// touch joystick, failing the finale and being caught, audio actually making sound, render cost per area, UI panels.
// Run from game/ with the server up:  node tools/extras.mjs [test ...]
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const BASE = process.env.BASE || 'http://127.0.0.1:8791/';
const b = await launch({ port: 9338 });
const results = [], want = process.argv.slice(2);
const ok = (name, pass, detail = '') => { results.push([name, pass]); console.log(pass ? 'PASS' : 'FAIL', name, detail); };
const start = async (query, click = '#btnPlay') => {
  const page = await b.open(BASE + query);
  await page.waitFor(`window.__tt && (!document.getElementById('titleBtns').hidden || __tt.game.playing)`, 30000, 'title');
  if (click && !await page.eval('__tt.game.playing')) await page.click(click);
  if (click) await page.waitFor('__tt.game.playing && __tt.game.area && !__tt.game.lock', 30000, 'playing');
  return page;
};
const done = async page => { const errs = page.errors.filter(e => !e.includes('favicon')); for (const e of errs) console.log('   ERROR', e); await page.send('Page.close').catch(() => {}); return errs.length === 0; };
const tests = {
  async title() {
    const page = await start('?reset', null); await sleep(600); await page.shot(join(OUT, 'ui-1-title.jpg'));
    ok('title screen shows', await page.eval(`!document.getElementById('titleBtns').hidden && document.getElementById('btnShelf').hidden && document.getElementById('btnPlay').textContent.startsWith('Begin')`)); ok('title: no errors', await done(page));
  },
  async mind() {      // Presley reads Dr. Hollow's mind in the corridor: bonus clue, never required
    const page = await start('?reset&auto');
    await page.eval(`(() => { const g = __tt.game; g.malina.pos.set(0, 0, -17); g.trail.length = 0; __tt.cam.yaw = 0; __tt.cam.snap(g.malina.pos); })()`); await sleep(1200);
    await page.eval(`document.getElementById('toast').classList.remove('on'); __tt.ui.btn.presley.click()`); await sleep(2500); await page.shot(join(OUT, 'ui-2-mind-reading.jpg'));
    ok('mind-reading starts, timer shows', await page.eval(`__tt.game.mind > 0 && document.getElementById('timer').style.display === 'block'`));
    ok('a thought bubble is on screen', await page.eval(`[...document.querySelectorAll('.bubble')].some(b => b.style.display === 'block' && b.textContent.includes('VEXMOOR'))`));
    await page.waitFor('__tt.game.mind <= 0', 15000, 'mind-reading ends'); await sleep(1500);
    ok('bonus clue recorded', await page.eval(`__tt.game.S.flags.knowsVexmoor && __tt.game.S.clues.includes('vexmoor')`));
    await page.waitFor('!__tt.game.lock', 8000); await page.eval(`__tt.ui.btn.presley.click()`); await sleep(300);
    ok('second use the same day is refused', await page.eval(`__tt.game.mind <= 0 && document.getElementById('toast').textContent.includes('yawned')`));
    ok('mind: no errors', await done(page));
  },
  async save() {      // progress survives a reload, and "Carry on" resumes in the right room
    let page = await start('?reset&auto&stage=lift'); await sleep(500); await page.send('Page.close');
    page = await start('', null);
    ok('title offers Carry on', await page.eval(`document.getElementById('btnPlay').textContent === 'Carry on'`)); await page.shot(join(OUT, 'ui-3-title-continue.jpg'));
    await page.click('#btnPlay'); await page.waitFor('__tt.game.playing && __tt.game.area', 20000);
    ok('resumes in the Records Room with gadgets', await page.eval(`__tt.game.area.id === 'records' && __tt.game.S.gadgets.length === 2 && __tt.game.S.flags.file`));
    ok('audio context running after the tap', await page.eval(`__tt.audio.ctx?.state === 'running'`));
    ok('save: no errors', await done(page));
  },
  async touch() {     // the floating joystick (left half) walks, a drag on the right half turns the camera
    const page = await start('?reset&auto&stage=ward');
    await page.send('Emulation.setTouchEmulationEnabled', { enabled: true }); await sleep(300);
    const z0 = await page.eval('__tt.game.malina.pos.z'), yaw0 = await page.eval('__tt.cam.yaw');
    await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 600, id: 1 }] }); await sleep(60);
    await page.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 200, y: 530, id: 1 }] }); await sleep(900);
    await page.shot(join(OUT, 'ui-4-touch-joystick.jpg'));
    await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(100);
    const z1 = await page.eval('__tt.game.malina.pos.z');
    ok('joystick walks Malina forward', z1 < z0 - 1, `z ${z0.toFixed(2)} -> ${z1.toFixed(2)}`);
    await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 800, y: 300, id: 2 }] }); await sleep(60);
    for (let i = 1; i <= 5; i++) { await page.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 800 + i * 30, y: 300, id: 2 }] }); await sleep(30); }
    await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(100);
    const yaw1 = await page.eval('__tt.cam.yaw');
    ok('right-side drag turns the camera', Math.abs(yaw1 - yaw0) > .3, `yaw ${yaw0.toFixed(2)} -> ${yaw1.toFixed(2)}`);
    ok('touch: no errors', await done(page));
  },
  async keys() {      // desktop: WASD walks, mouse drag looks
    const page = await start('?reset&auto&stage=ward');
    const z0 = await page.eval('__tt.game.malina.pos.z');
    await page.send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyW', key: 'w', windowsVirtualKeyCode: 87 }); await sleep(800);
    await page.send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyW', key: 'w', windowsVirtualKeyCode: 87 });
    const z1 = await page.eval('__tt.game.malina.pos.z'), yaw0 = await page.eval('__tt.cam.yaw');
    ok('W walks forward', z1 < z0 - 1, `z ${z0.toFixed(2)} -> ${z1.toFixed(2)}`);
    await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 600, y: 300, button: 'left', clickCount: 1 });
    for (let i = 1; i <= 5; i++) await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 600 + i * 30, y: 300, button: 'left', buttons: 1 });
    await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 750, y: 300, button: 'left' }); await sleep(100);
    ok('mouse drag turns the camera', Math.abs(await page.eval('__tt.cam.yaw') - yaw0) > .3);
    ok('keys: no errors', await done(page));
  },
  async finaleFail() {   // not swiping in time is not the end: the doors slide back and you try again. Being caught resets the chase.
    const page = await start('?reset&auto&stage=chase'); await sleep(400);
    await page.eval(`(() => { const g = __tt.game; g.villain.pos.set(0, 0, 22.6); g.chase.wait = 0; })()`);
    await page.waitFor(`__tt.game.malina.pos.z > 21.9 && !__tt.game.lock && __tt.game.chase.wait > 1`, 15000, 'caught and reset');
    ok('caught by the Baron: back to the theatre doors, chase goes on', await page.eval(`!!__tt.game.chase && !__tt.game.S.done`));
    await page.eval(`(() => { const g = __tt.game; g.chase.troupe = 'distracted'; g.malina.pos.set(0, 0, 1.0); })()`);
    await page.waitFor(`!__tt.ui.btn.heart.hidden`, 30000, 'heart button'); await page.eval('__tt.ui.btn.heart.click()');
    await page.waitFor(`document.getElementById('timer').style.display === 'block'`, 30000, 'timer');
    await page.waitFor(`document.getElementById('timer').style.display !== 'block'`, 9000, 'timer runs out');
    await page.waitFor(`!__tt.ui.btn.heart.hidden`, 20000, 'heart button again');
    ok('telekinesis timed out: can try again', await page.eval(`!__tt.game.S.done && __tt.game.lift.open > .5`));
    ok('finaleFail: no errors', await done(page));
  },
  async audio() {     // every mood actually produces sound (measured, since nobody is listening)
    const page = await start('?reset&auto&stage=ward');
    await page.eval(`(() => { const a = __tt.audio, an = a.ctx.createAnalyser(); an.fftSize = 2048; a.master.connect(an); const buf = new Float32Array(2048);
      window.__rms = async (ms) => { let peak = 0, t = performance.now(); while (performance.now() - t < ms) { an.getFloatTimeDomainData(buf); for (const v of buf) peak = Math.max(peak, Math.abs(v)); await new Promise(r => setTimeout(r, 40)); } return peak; }; })()`);
    const out = [];
    for (const mood of ['waltz', 'ward', 'records', 'lift', 'xray', 'theatre', 'chase', 'magic', 'complete']) {
      await page.eval(`__tt.audio.setMood('${mood}')`); await sleep(1200);
      const p = await page.eval('__rms(2200)'); out.push(`${mood} ${p.toFixed(2)}`); if (p < .02 || p > 1.2) ok('music mood ' + mood + ' audible and not clipping', false, 'peak ' + p);
    }
    ok('all nine music moods make sound', out.length === 9, out.join(', '));
    await page.eval(`__tt.audio.setMood('silence')`); await sleep(1500);
    const sfx = [];
    for (const s of ['step', 'creak', 'door', 'slam', 'ding', 'thunder', 'pickup', 'invent', 'squeak', 'heartbeat', 'sproing', 'whoosh', 'clatter', 'womp']) {
      await page.eval(`__tt.audio.${s}()`); const p = await page.eval('__rms(700)'); sfx.push(`${s} ${p.toFixed(2)}`); if (p < .005) ok('sfx ' + s, false, 'silent'); await sleep(900);
    }
    ok('sound effects make sound', true, sfx.join(', '));
    ok('audio: no errors', await done(page));
  },
  async perf() {      // draw calls / triangles / frame time per area
    for (const [stage, pos] of [['', null], ['ward', null], ['records', null], ['floor13', null], ['theatre', [0, 27]]]) {
      const page = await start('?reset&auto' + (stage ? '&stage=' + stage : '')); await sleep(1500);
      if (pos) await page.eval(`(() => { const g = __tt.game; g.malina.pos.set(${pos[0]}, 0, ${pos[1]}); g.trail.length = 0; __tt.cam.snap(g.malina.pos); })()`);
      const r = await page.eval(`(async () => { const i = __tt.renderer.info; i.autoReset = false; const raf = () => new Promise(r => requestAnimationFrame(r)); await raf(); i.reset(); await raf(); const calls = i.render.calls, tris = i.render.triangles;
        const t = performance.now(); let n = 0; while (performance.now() - t < 2000) { await raf(); n++; } i.autoReset = true;
        return JSON.stringify({ area: __tt.game.area.id, calls, tris, fps: Math.round(n / 2), textures: i.memory.textures, geometries: i.memory.geometries, gl: __tt.renderer.getContext().getParameter(__tt.renderer.getContext().RENDERER) }); })()`);
      console.log('   ', r); await done(page);
    }
    ok('perf numbers collected', true);
  },
  async panels() {    // screenshots of the notebook, inventing bench and the puzzles
    const page = await start('?reset&auto&stage=theatre'); await sleep(800);
    await page.eval(`__tt.ui.book(__tt.game.S, 'words')`); await sleep(400); await page.shot(join(OUT, 'ui-5-word-book.jpg'));
    await page.eval(`__tt.ui.book(__tt.game.S, 'clues')`); await sleep(400); await page.shot(join(OUT, 'ui-6-clues.jpg')); await page.eval(`__tt.ui.close()`);
    await page.eval(`void __tt.ui.invent({ ...__tt.game.S, gadgets: ['glove', 'torch'] })`); await sleep(400); await page.shot(join(OUT, 'ui-7-inventing.jpg')); await page.eval(`__tt.ui.close()`);
    await page.eval(`(async () => { const S = await import('/js/story.js'); void __tt.ui.cipher(S.CIPHER.plain, S.CIPHER.key); __tt.ui._cipherTurn(1); })()`); await sleep(400); await page.shot(join(OUT, 'ui-8-cipher.jpg')); await page.eval(`__tt.ui.close()`);
    await page.eval(`(async () => { const S = await import('/js/story.js'); void __tt.ui.choice(S.T.riddleAsk, ['OMINOUS', 'DILAPIDATED', 'INFIRMARY'], 'The riddle door'); })()`); await sleep(400); await page.shot(join(OUT, 'ui-9-riddle.jpg')); await page.eval(`__tt.ui.close()`);
    await page.eval(`void __tt.ui.liftPanel({ code: [4, 1, 5, 2], note: true })`); await sleep(300);
    for (const f of [4, 1, 5, 2]) { await page.click(`.lbtn[data-f="${f}"]`); await sleep(100); } await sleep(700); await page.shot(join(OUT, 'ui-10-lift-panel.jpg')); await page.eval(`__tt.ui.close()`);
    ok('panels: no errors', await done(page));
  },
};
for (const [name, fn] of Object.entries(tests)) {
  if (want.length && !want.includes(name)) continue;
  try { await fn(); } catch (e) { ok(name, false, e.message); }
}
b.close();
const failed = results.filter(r => !r[1]).length; console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
