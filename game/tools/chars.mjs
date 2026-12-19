// chars.mjs — character turnaround sheet: every puppet in a plain studio, front / three-quarter / back.
// Run from game/ with the server up:  node tools/chars.mjs
import { launch, sleep } from './cdp.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const b = await launch({ port: 9335 }), page = await b.open((process.env.BASE || 'http://127.0.0.1:8791/') + '?reset&auto&stage=ward');
await page.waitFor('window.__tt?.game.playing && __tt.game.area', 30000);
await sleep(800);
await page.eval(`(async () => {
  const { game, THREE, renderer, scene } = __tt, C = await import('/js/characters.js');
  game.playing = false; for (const id of ['hud', 'topRight', 'buttons', 'stick', 'toast', 'wordBanner', 'fade']) document.getElementById(id).style.display = 'none';
  const st = new THREE.Scene(); st.background = new THREE.Color(0x56625a); st.environment = scene.environment; st.environmentIntensity = .5;
  const key = new THREE.DirectionalLight(0xfff0dc, 2.4); key.position.set(2, 3, 4); const rim = new THREE.DirectionalLight(0x9dbcff, 1.6); rim.position.set(-3, 2, -3);
  st.add(new THREE.HemisphereLight(0xdfe8e0, 0x40382c, 1.2), key, rim);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x4a544c })); fl.rotation.x = -Math.PI / 2; st.add(fl);
  const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .1, 50);
  const mar = C.makeMarionette(); mar.pos.y = 0;
  const cast = [game.malina, game.louis, game.presley, game.villain, mar];
  for (const p of cast) { st.add(p.root); p.root.visible = true; p.setPose(null); p.basePose = null; }
  window.__sheet = (yaw, opts = {}) => {
    cast.forEach((p, i) => { p.pos.set((i - 2) * 1.05 + (i === 3 ? .15 : 0), 0, 0); p.root.rotation.y = yaw; if (opts.pose?.[i]) p.setPose(opts.pose[i], 99); else p.setPose(null, 99); if (opts.face?.[i]) p.setFace(opts.face[i]); for (let k = 0; k < 20; k++) p.update(.05, opts.speed || 0, null); });
    game.villain.setDisguise(!opts.unmasked);
    const [cx, cy, cz, ly, fov] = opts.cam || [0, 1.25, 8.2, 1.0, 30];
    cam.fov = fov; cam.position.set(cx, cy, cz); cam.lookAt(opts.lx ?? cx, ly, 0); cam.updateProjectionMatrix();
    renderer.setRenderTarget(null); renderer.render(st, cam);
  };
})()`);
const sheets = [
  ['chars-1-front', `__sheet(0)`], ['chars-2-quarter', `__sheet(.7)`], ['chars-3-back', `__sheet(Math.PI)`], ['chars-4-side-walk', `__sheet(1.57, { speed: 3 })`],
  ['chars-5-kids-close', `__sheet(.35, { cam: [-1.05, 1.0, 3.6, .85, 30], face: ['brave', 'worried', 'happy'] })`],
  ['chars-6-villain-close', `__sheet(.3, { cam: [1.2, 1.75, 3.0, 1.7, 30], unmasked: true, face: [0, 0, 0, 'rage'], pose: [0, 0, 0, 'rage'] })`],
  ['chars-7-hollow-close', `__sheet(-.3, { cam: [1.2, 1.6, 3.4, 1.5, 30], face: [0, 0, 0, 'sly'], pose: [0, 0, 0, 'clasp'] })`],
  ['chars-8-poses', `__sheet(.3, { pose: ['aim', 'read', 'cheer', 'offer', 'limp'], face: ['brave', 'calm', 'happy', 'sly'] })`],
];
for (const [name, js] of process.argv[2] ? sheets.filter(s => process.argv.slice(2).some(a => s[0].includes(a))) : sheets) { await page.eval(js); await sleep(150); await page.eval(js); await page.shot(join(OUT, name + '.jpg')); }
for (const e of page.errors) console.log('ERROR', e);
b.close();
