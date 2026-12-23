// main.js — boot: renderer, film-look post-processing, loading, the title screen and the frame loop.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadTextures, initMaterials, LightRig } from './gfx.js';
import { Audio } from './audio.js';
import { UI } from './ui.js';
import { Input } from './input.js';
import { CameraRig } from './camera.js';
import { Game } from './game.js';
import { loadVoiceIndex } from './voice.js';
loadVoiceIndex(); document.addEventListener('visibilitychange', () => { if (!document.hidden) loadVoiceIndex(); });       // new recordings turn up without starting again

const Q = new URLSearchParams(location.search);
// Safari can keep an old index.html and load newer game code (or the reverse), which breaks the title screen.
// The page and the code each carry a build number; on a mismatch, reload once at a fresh address to fetch the page again.
// Bump BUILD here AND data-build in index.html together whenever a release changes both.
const BUILD = '9';
if (document.documentElement.dataset.build !== BUILD) {
  if (!sessionStorage.getItem('tt-rebuild')) { sessionStorage.setItem('tt-rebuild', '1'); Q.set('v', Date.now()); location.replace(location.pathname + '?' + Q); }
  else document.getElementById('loadmsg').textContent = 'The game has been updated. Please close this tab and open the game again.';
  throw new Error('stale page');
}
sessionStorage.removeItem('tt-rebuild');
if (Q.has('reset')) { try { for (const k of ['tt-save-v1', 'tt-save-ch2', 'tt-ch2', 'tt-save-ch3', 'tt-ch3', 'tt-save-ch4', 'tt-ch4', 'tt-save-ch5', 'tt-ch5', 'tt-save-ch6', 'tt-ch6', 'tt-save-ch7', 'tt-ch7', 'tt-ch8', 'tt-save-b1', 'tt-save-b2', 'tt-save-b3', 'tt-save-b4', 'tt-save-b5', 'tt-save-b6', 'tt-last', 'tt-mind']) localStorage.removeItem(k); } catch { /* nothing to clear */ } }
const showError = msg => { const m = document.getElementById('loadmsg'); if (m && document.getElementById('title').style.display !== 'none') m.textContent = 'Something went wrong: ' + msg; };
addEventListener('error', e => showError(e.message)); addEventListener('unhandledrejection', e => showError(e.reason?.message || e.reason));

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
// iPad: never more than 1.5x, and never more than about 1.7 million pixels (Safari closes tabs that use too much GPU memory)
const maxDpr = () => Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1.7e6 / (innerWidth * innerHeight)));
let dpr = maxDpr(), drop = 0;                                          // drop: how far the frame-rate guard has turned it down
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060807);
scene.fog = new THREE.FogExp2(0x1a201b, .04);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 80);
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .2; pm.dispose(); }

// Portraits and junk icons: render one object in a little studio and hand back a picture.
const studio = new THREE.Scene(); studio.environment = scene.environment; studio.environmentIntensity = .6;
{ const key = new THREE.DirectionalLight(0xfff0dc, 2.6); key.position.set(1.5, 2.5, 3); const rim = new THREE.DirectionalLight(0x9dbcff, 2.2); rim.position.set(-2, 2, -2.5);
  studio.add(new THREE.HemisphereLight(0xdfe8e0, 0x40382c, 1.5), key, rim); }
const thumbCam = new THREE.PerspectiveCamera(30, 1, .05, 30);
function thumb(obj, camPos, look, fov, bg) {
  const parent = obj.parent, pr = renderer.getPixelRatio(), sz = renderer.getSize(new THREE.Vector2()); studio.add(obj); studio.background = new THREE.Color(bg);
  thumbCam.fov = fov; thumbCam.position.set(...camPos); thumbCam.lookAt(...look); thumbCam.updateProjectionMatrix();
  renderer.setPixelRatio(1); renderer.setSize(176, 176, false); renderer.render(studio, thumbCam);
  const url = renderer.domElement.toDataURL('image/jpeg', .85);        // same task as the render, so the picture is still there
  studio.remove(obj); parent?.add(obj);
  renderer.setPixelRatio(pr); renderer.setSize(sz.x, sz.y, false);     // put the screen back (pictures are also taken mid-game)
  return url;
}

// ---------- film look: bloom, drained colour, vignette, grain ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .5, .5, .9); composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, magic: { value: 0 }, flash: { value: 0 }, tk: { value: 0 },
    tint: { value: new THREE.Vector3(.94, 1, .9) }, drain: { value: .22 }, vig: { value: 1 }, heat: { value: 0 }, hz: { value: .5 }, grain: { value: 1 } },          // the look of a place: Chapter Seven is dry and bright (outback.js)
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, magic, flash, tk, drain, vig, heat, hz, grain; uniform vec3 tint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv; if (heat > .01) { float b = exp(-pow((uv.y - hz) * 26., 2.)) * heat; uv.x += (sin(uv.y * 310. - time * 5.) + sin(uv.y * 190. + time * 3.3)) * .00036 * b; uv.y += sin(uv.x * 60. + time * 4.) * .0005 * b; }   // hot air, wobbling along the horizon
      vec3 c = texture2D(tDiffuse, uv).rgb;
      float l = dot(c, vec3(.299, .587, .114));
      c = mix(c, vec3(l), drain);                                 // drain the colour
      c *= tint;                                                  // sickly green, mostly
      c = mix(c, vec3(l) * vec3(.85, .65, 1.4), magic);           // mind-reading purple
      vec2 d = vUv - .5; float r = dot(d, d);
      c *= 1. - r * vig;                                          // vignette
      c += vec3(.75, .35, 1.) * tk * (r * .85 + .03 + .02 * sin(time * 9.));   // telekinesis glow, from the edges in
      c += flash * vec3(.8, .88, 1.);                             // lightning
      c += (h(floor(vUv * 900.) + time) - .5) * .06 * grain * (.4 + l);   // film grain
      gl_FragColor = vec4(max(c, 0.), 1.);
    }`,
});
composer.addPass(grade); composer.addPass(new OutputPass());

function resize() {
  dpr = Math.max(.75, maxDpr() - drop);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight); composer.setPixelRatio(dpr); composer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 300));

// ---------- debugging / testing shortcuts: ?stage=ward|records|lift|floor13|theatre|chase  ?chapter=2  ?auto  ?reset ----------
function stageState(name) {
  const S = { v: 1, area: 'corridor', spawn: 'start', flags: {}, words: [], clues: [], junk: [], gadgets: [], heart: 0, t: 0, done: false };
  const steps = [
    ['ward', s => { s.area = 'ward'; s.spawn = 'door'; Object.assign(s.flags, { intro: 1, moved: 1, sign: 1, metHollow: 1, hollowGone: 1, key: 1, heartTip: 1 }); s.junk.push('spring', 'glove', 'tape'); s.gadgets.push('glove'); s.words.push('infirmary', 'ominous', 'dilapidated', 'suspicious'); }],
    ['records', s => { s.area = 'records'; s.spawn = 'door'; Object.assign(s.flags, { wardSeen: 1, chart: 1, riddle: 1 }); s.junk.push('bulb', 'battery', 'broom'); s.gadgets.push('torch'); s.words.push('quarantine'); s.clues.push('chart'); s.heart = 1; }],
    ['lift', s => { s.spawn = 'lift'; Object.assign(s.flags, { recSeen: 1, file: 1 }); s.words.push('diagnosis'); s.clues.push('file'); s.heart = 2; }],
    ['floor13', s => { s.area = 'floor13'; s.spawn = 'lobby'; s.flags.f13 = 1; s.heart = 3; }],
    ['theatre', s => { s.spawn = 'theatreDoor'; Object.assign(s.flags, { xray: 1, ring: 1, qsign: 1, crate: 1 }); s.junk.push('bedpan', 'mouse'); s.gadgets.push('squeak'); s.words.push('sinister'); s.clues.push('troupe', 'ring'); }],
    ['chase', s => { s.spawn = 'chase'; s.flags.unmasked = 1; s.words.push('apprehensive'); s.clues.push('unmasked'); s.heart = 4; }],
  ];
  const n = steps.findIndex(([k]) => k === name); if (n < 0) return null;
  for (let i = 0; i <= n; i++) steps[i][1](S);
  return S;
}

// ---------- boot ----------
(async () => {
  const audio = new Audio(), ui = new UI(audio), input = new Input(renderer.domElement), cam = new CameraRig(camera), rig = new LightRig(scene);
  await loadTextures(k => ui.setLoad(k * .8));
  initMaterials();
  const game = new Game({ bloom, scene, camera, cam, rig, ui, audio, input, grade, renderer, thumb });
  game.init(); ui.setLoad(1);
  resize();
  const staged = stageState(Q.get('stage'));
  if (staged) { game.S = staged; game.save(); }
  if (Q.has('auto')) { ui.fast = game.fast = true; }
  window.__tt = { game, ui, cam, audio, renderer, THREE, scene, camera, grade, get dpr() { return dpr; } };

  let last = performance.now(), slow = 0, frames = 0;
  const frame = now => {
    requestAnimationFrame(frame);
    const raw = Math.max(0, now - last) / 1000, rdt = Math.min(raw, .05); last = now;
    if (!game.playing) { if (game.previewing) { game.previewUpdate(rdt); grade.uniforms.time.value = (grade.uniforms.time.value + rdt) % 100; composer.render(rdt); } return; }
    game.update(rdt); grade.uniforms.time.value = (grade.uniforms.time.value + rdt) % 100;
    composer.render(rdt);
    // If the iPad can't keep up, quietly render fewer pixels rather than drop frames.
    if (++frames > 120 && !document.hidden) { slow = slow * .97 + (raw > .024 ? .03 : 0); if (slow > .5 && dpr > 1) { drop += .2; slow = 0; frames = 0; resize(); } }
  };
  requestAnimationFrame(frame);

  const chq = !staged && ({ 2: 'ch2', 3: 'ch3', 4: 'ch4', 5: 'ch5', 6: 'ch6', 7: 'ch7', b1: 'ch11', b2: 'ch12', b3: 'ch13', b4: 'ch14', b5: 'ch15', b6: 'ch16' })[Q.get('chapter')];        // ?chapter=2 to 7 jumps straight in
  if (!staged && !chq) { game.preview(); ui.fade(false, 1400); }
  const mode = staged ? 'continue' : chq || await ui.title(game.titleInfo());
  if (staged || chq) audio.start();
  await game.start(mode);
})();
