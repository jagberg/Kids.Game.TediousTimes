// Self-check: the Records maze must be solvable. Run: node tools/check-maze.mjs
import assert from 'node:assert';
import { MAZE, COLS, ROWS, START, EXIT, FILE_STAND, path, open } from '../js/maze.js';
assert.equal(MAZE.length, ROWS); for (const row of MAZE) assert.equal(row.length, COLS);
assert(open(...START) && open(...EXIT) && open(...FILE_STAND));
assert.equal(MAZE[FILE_STAND[1]][FILE_STAND[0] + 1], 'F', 'file cabinet must be east of the standing cell');
const a = path(START, FILE_STAND), b = path(FILE_STAND, EXIT);
assert(a && b, 'door -> file -> lift must be walkable');
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (open(c, r)) assert(path(START, [c, r]), `cell ${c},${r} is sealed off`);
console.log(`maze ok: door->file ${a.length - 1} steps, file->lift ${b.length - 1} steps`);
