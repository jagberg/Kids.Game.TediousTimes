// Generate recorded narration with ElevenLabs, once. Lines that already have an mp3 are skipped, so re-running is cheap.
//
//   node tools/voice-gen.mjs                 dry run: count the lines and characters (credits), send nothing
//   node tools/voice-gen.mjs --go [--limit 20] [--last-first]
//
// The key is read from ELEVENLABS_API_KEY or ~/.elevenlabs_key; never put it in a file in this repo.
// VOICE_ID overrides the default voice. Output goes to game/voice/ (git-ignored), plus voice/index.json for the game.
import { readdirSync, writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { VOICED, clean, voiceId } from '../js/voice.js';

//   --source edge [--out /tmp/liam-voice/]   use the free edge-tts program (en-CA-LiamNeural, default rate/pitch/volume) instead of ElevenLabs;
//                                             EDGE_TTS (default ~/.venvs/edge-tts/bin/edge-tts) and EDGE_VOICE override. Text is passed via a file, never a shell string.
const oi = process.argv.indexOf('--out');
const DIR = oi > 0 ? new URL(process.argv[oi + 1].replace(/\/?$/, '/'), 'file:///') : new URL('../voice/', import.meta.url);
const edge = process.argv.includes('--source') && process.argv[process.argv.indexOf('--source') + 1] === 'edge';
const VOICE = process.env.VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';   // George, "Warm, Captivating Storyteller" (ElevenLabs premade; free plans can use it)
const MODEL = process.env.MODEL_ID || 'eleven_multilingual_v2';
const go = process.argv.includes('--go');
const li = process.argv.indexOf('--limit'), limit = li > 0 ? +process.argv[li + 1] : Infinity;

// Collect what the game says: ['N', text] pairs anywhere, and bare strings inside arrays of dialogue lines
// (say() reads a bare string as the narrator). Bare strings that are object values (toasts, labels) are left to the iPad voice.
const lines = new Map();
const isPair = v => Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && v[0].length <= 5 && typeof v[1] === 'string';
function walk(v, seen = new Set()) {
  if (!v || typeof v !== 'object' || seen.has(v)) return; seen.add(v);
  if (isPair(v)) { add(v[0], v[1]); return; }
  if (Array.isArray(v)) {
    const strs = v.filter(x => typeof x === 'string');      // ['TITLE', 'text'] notebook entries are not dialogue
    const dialogue = strs.length > 0 && v.every(x => typeof x === 'string' || isPair(x)) && (v.some(isPair) || strs.every(x => clean(x).length > 25));
    for (const x of v) typeof x === 'string' ? dialogue && add('N', x) : walk(x, seen);
  } else for (const x of Object.values(v)) walk(x, seen);
}
function add(who, html) { if (!VOICED.has(who)) return; const t = clean(html); if (t.length > 1) lines.set(voiceId(who, t), t); }
// --last-first records the newest chapter first, so a limited free allowance covers the latest chapters
const files = ['story.js', 'story2.js', 'story3.js', 'story4.js', 'story5.js', 'story6.js', 'story7.js', 'b1story.js', 'b2story.js', 'b3story.js', 'b4story.js', 'b5story.js', 'b6story.js'];
if (process.argv.includes('--last-first')) files.reverse();
for (const f of files) walk(await import(`../js/${f}`));
// The free source has no character allowance to save, so it also records the narrator's tips, questions, puzzle text and "look at" lines,
// and those written straight into the chapter files. Whatever this still misses is read by the iPad's own voice.
if (edge) {
  const SILENT = /^(goals|hints|thoughts|places|names|complete|CLUES|CIPHER\d?|JUNK|NAMES|WORDS\d?|SAID7|ODD7|WHO7|SUSPECTS7|scaleAsk|hopP|hopHere|hopShut|page[A-Z]\w*)$/;   // shown on screen, never spoken
  const whole = v => /[.!?\u2026\u201d)]$/.test(clean(v)) && clean(v).includes(' ');                         // a sentence, not a button label
  const wide = (v, seen) => {
    if (typeof v === 'string') return void (whole(v) && add('N', v));
    if (!v || typeof v !== 'object' || seen.has(v)) return; seen.add(v);
    if (isPair(v) && v[0] !== 'N') return;                                                                   // somebody else is talking
    for (const [k, x] of Object.entries(v)) if (!SILENT.test(k)) wide(x, seen);
  };
  for (const f of files) wide({ ...await import(`../js/${f}`) }, new Set());
  const js = f => readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8');
  for (const f of ['game', 'chapter1', 'chapter2', 'chapter3', 'chapter4', 'chapter5', 'chapter6', 'chapter7', 'bonus1', 'bonus2', 'bonus3', 'bonus4', 'bonus5', 'bonus6'])
    for (const m of js(f).matchAll(/(?:toast\(|choice\(|\['N', )('(?:[^'\\\n]|\\.)*')/g)) add('N', new Function(`return ${m[1]}`)());
  // lines the chapters put together as they go
  const [{ T2 }, { T3 }, { T4 }, { T5 }, { T6 }, { T7 }] = await Promise.all([2, 3, 4, 5, 6, 7].map(n => import(`../js/story${n}.js`))), each = (list, fn) => list.forEach(x => add('N', fn(x)));
  each([1, 2, 3, 4, 5], T2.proofGot); each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], T2.feather); add('N', T2.crowDoor + ' ' + T2.crowSaw);
  each([['One', 'Explore the Serpentarium.', T3.night1], ['Two', 'Another cage is empty.', T3.night2], ['Three', 'One more night to go.', '']], ([d, day, night]) => `Day ${d}. ${day}`);
  each([['One', T3.night1], ['Two', T3.night2], ['Three', '']], ([d, night]) => `Night ${d}. ${night}`);
  for (const T of [T2, T3, T4, T5, T6, T7]) each(T.scared, x => x + ' ' + T.tipCalm);
  for (const T of [T4, T5, T6, T7]) each(Object.keys(T.card), k => T.card[k] + '. ' + T.cardSub[k]);
  each(['tilda', 'ozzie', 'wren', 'gus', 'pip'], T5.tradeAsk); for (const toy of ['doll', 'car']) { walk(T5.muffle(toy)); walk(T5.swapped(toy)); }
  each(js('train').match(/NAMES6 = \[(.*?)\]/)[1].match(/[A-Z][A-Z ]+/g), n => T6.station(n.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())));
  for (const n of [1, 2, 3, 4, 5, 6]) { const { TB = {}, SPOKEN = [] } = await import(`../js/b${n}story.js`); each(SPOKEN, x => Array.isArray(x) ? x[1] : x); if (TB.scared && TB.tipCalm) each(TB.scared, x => x + ' ' + TB.tipCalm); }      // the bonus chapters list their composed lines themselves
  each([7, 11, 16], n => T7.scaleAsk.replace('{n}', n));
  add('N', T6.vanishOn + ' ' + T6.vanishWalk); each(['one', 'two', 'three', 'four', 'five', 'all six'], n => `Pinned to the Secrets Board. That\u2019s ${n}.`);
}

if (!existsSync(DIR)) mkdirSync(DIR);
const todo = [...lines].filter(([id]) => !existsSync(new URL(`${id}.mp3`, DIR)));
const chars = todo.reduce((n, [, t]) => n + t.length, 0);
console.log(`${lines.size} narrator lines, ${todo.length} still to record, ${chars} characters (about ${chars} credits)`);
if (edge && go) {
  const bin = process.env.EDGE_TTS || `${process.env.HOME}/.venvs/edge-tts/bin/edge-tts`, voice = process.env.EDGE_VOICE || 'en-CA-LiamNeural';
  const tmp = new URL('.line.txt', DIR); let done = 0, fails = 0;
  for (const [id, text] of todo.slice(0, limit)) {
    writeFileSync(tmp, text);
    for (let attempt = 1; ; attempt++) {
      try { execFileSync(bin, ['--voice', voice, '--file', tmp.pathname, '--write-media', new URL(`${id}.mp3.part`, DIR).pathname], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 60000 });
        execFileSync('mv', [new URL(`${id}.mp3.part`, DIR).pathname, new URL(`${id}.mp3`, DIR).pathname]); break; }
      catch (e) {
        if (attempt < 4) { await new Promise(res => setTimeout(res, 3000 * attempt)); continue; }
        console.error(`Stopped at line ${done + 1} (${id}): ${String(e.stderr || e.message).slice(0, 300)}`); writeIndex(); process.exit(1);
      }
    }
    if (++done % 25 === 0) console.log(`${done} recorded`);
    await new Promise(res => setTimeout(res, 500));   // polite pause, one request at a time
  }
  console.log(`${done} recorded`);
} else if (!go) { console.log('Dry run. Sample:'); for (const [, t] of todo.slice(0, 5)) console.log('  -', t.slice(0, 100)); console.log('Run with --go and ELEVENLABS_API_KEY set to record.'); }
else {
  // the key comes from the environment, or from ~/.elevenlabs_key (outside this repo, so it can never be committed)
  const keyFile = `${process.env.HOME}/.elevenlabs_key`;
  const key = process.env.ELEVENLABS_API_KEY || (existsSync(keyFile) ? readFileSync(keyFile, 'utf8').trim() : '');
  if (!key) { console.error('No key: set ELEVENLABS_API_KEY or put it in ~/.elevenlabs_key'); process.exit(1); }
  let done = 0;
  for (const [id, text] of todo.slice(0, limit)) {
    for (let attempt = 1; ; attempt++) {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`, {
        method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: MODEL }),
      });
      if (r.ok) { writeFileSync(new URL(`${id}.mp3`, DIR), Buffer.from(await r.arrayBuffer())); break; }
      const msg = (await r.text()).slice(0, 300);
      if ((r.status === 429 || r.status >= 500) && attempt < 4) { await new Promise(res => setTimeout(res, 3000 * attempt)); continue; }
      console.error(`Stopped at line ${done + 1}: HTTP ${r.status} ${msg}`); writeIndex(); process.exit(1);
    }
    if (++done % 10 === 0) console.log(`${done} recorded`);
  }
  console.log(`${done} recorded`);
}
writeIndex();
function writeIndex() {
  const ids = readdirSync(DIR).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4));
  writeFileSync(new URL('index.json', DIR), JSON.stringify(ids));
}
