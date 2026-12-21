// Generate recorded narration with ElevenLabs, once. Lines that already have an mp3 are skipped, so re-running is cheap.
//
//   node tools/voice-gen.mjs                 dry run: count the lines and characters (credits), send nothing
//   node tools/voice-gen.mjs --go [--limit 20] [--last-first]
//
// The key is read from ELEVENLABS_API_KEY or ~/.elevenlabs_key; never put it in a file in this repo.
// VOICE_ID overrides the default voice. Output goes to game/voice/ (git-ignored), plus voice/index.json for the game.
import { readdirSync, writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { VOICED, clean, voiceId } from '../js/voice.js';

const DIR = new URL('../voice/', import.meta.url);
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
const files = ['story.js', 'story2.js', 'story3.js', 'story4.js'];
if (process.argv.includes('--last-first')) files.reverse();
for (const f of files) walk(await import(`../js/${f}`));

if (!existsSync(DIR)) mkdirSync(DIR);
const todo = [...lines].filter(([id]) => !existsSync(new URL(`${id}.mp3`, DIR)));
const chars = todo.reduce((n, [, t]) => n + t.length, 0);
console.log(`${lines.size} narrator lines, ${todo.length} still to record, ${chars} characters (about ${chars} credits)`);
if (!go) { console.log('Dry run. Sample:'); for (const [, t] of todo.slice(0, 5)) console.log('  -', t.slice(0, 100)); console.log('Run with --go and ELEVENLABS_API_KEY set to record.'); }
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
