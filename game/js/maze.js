// maze.js — the Records Room, as a map. '#' is a block of filing cabinets, 'F' is the cabinet that holds file W-7.
// Row 0 is the north side (the lift); row 8 is the south side (the door from Ward 7).
export const MAZE = [
  '...#.#...',
  '.#.#.#.#.',
  '.#.....#.',
  '.#####.#.',
  '...F#....',
  '.####.##.',
  '......#..',
  '.###.##.#',
  '...#.....',
];
export const CELL = 2.4, COLS = 9, ROWS = 9, Z0 = 5.0;
export const START = [4, 8], EXIT = [4, 0], FILE_STAND = [2, 4];   // FILE_STAND: where you stand to open the W-7 drawer
export const cellX = c => (c - (COLS - 1) / 2) * CELL;
export const cellZ = r => Z0 + CELL / 2 + r * CELL;
export const open = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && MAZE[r][c] === '.';

// Shortest path between two cells (used for Presley's glowing-footprints bonus, and for the self-check below).
export function path(from, to) {
  const key = (c, r) => c + ',' + r, prev = new Map([[key(...from), null]]), q = [from];
  while (q.length) {
    const [c, r] = q.shift();
    if (c === to[0] && r === to[1]) { const out = []; for (let k = key(c, r); k; k = prev.get(k)) out.unshift(k.split(',').map(Number)); return out; }
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = [c + dc, r + dr]; if (open(...n) && !prev.has(key(...n))) { prev.set(key(...n), key(c, r)); q.push(n); }
    }
  }
  return null;
}
