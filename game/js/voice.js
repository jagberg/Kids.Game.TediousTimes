// voice.js — recorded narration. A spoken line maps to voice/<id>.mp3, where the id is a hash of who said it and what.
// Shared by the game (ui.js) and the generator (tools/voice-gen.mjs) so both always agree on file names.
// Lines without a recording fall back to the iPad's built-in voice.
export const VOICED = new Set(['N']);            // only the narrator is recorded for now; add speaker codes to record more

export const clean = html => html.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

export function voiceId(who, text) {             // FNV-1a, 32-bit: short, stable file names
  let h = 0x811c9dc5;
  for (const ch of who + '|' + text) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

let have = new Set();
export async function loadVoiceIndex() {          // voice/index.json lists the ids that have an mp3
  try { const r = await fetch('voice/index.json', { cache: 'no-cache' }); if (r.ok) have = new Set(await r.json()); } catch { /* no recordings yet */ }
}
export const recorded = (who, text) => VOICED.has(who) && have.has(voiceId(who, text));
