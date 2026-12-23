// save.js — how a save from an older version of the game is carried into a newer one.
//
// Saves are meant to survive updates. When the game changes:
//   - new fields simply take their default from a fresh save;
//   - a saved spawn point that no longer exists falls back to the room's first one (see Game.setArea).
// Bump a chapter's number below ONLY when its rooms or story order change so much that an old save
// no longer makes sense. That chapter then starts again, keeps the player's learned words, and tells them why.
export const SAVE_VER = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 16: 1 };      // 11 to 16: the bonus chapters

// s: stored save (or null), f: a fresh save for this chapter, ver: current version, areaExists: id => boolean
export function restore(s, f, ver, areaExists) {
  if (!s) return { S: f, restarted: false };
  if (s.v === ver && areaExists(s.area)) return { S: { ...f, ...s }, restarted: false };
  const words = [...new Set([...f.words, ...(Array.isArray(s.words) ? s.words : [])])];
  return { S: { ...f, words }, restarted: true };
}
