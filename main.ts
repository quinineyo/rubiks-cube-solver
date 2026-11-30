// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261129.
// Herbert Kociemba's two-phase algorithm as cubejs 1.3.2 implements it
// (cube.mjs / twophase.mjs, MIT — see the NOTICE in the kit's
// baselines/two-phase), run with a fixed 50,000,000-node budget and
// first:false, so it keeps searching after its first solution for shorter
// ones until the budget is spent. The house baseline stops at its first
// solution (first:true, ~21-22 moves, ~565,000 points); searching longer
// finds 16-20-move solutions and scores ~670,000 on the practice set.
// Deterministic: no randomness, no clock, fixed node budget — two runs write
// identical bytes. 50M nodes takes ~21s for 10 cubes, well under the 60s
// limit; 100M would take ~42s, too close to the limit on a possibly slower
// grading container for only ~+6k points.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_LENGTH = 22;
const NODES = 50_000_000;
initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES, first: false });
  if (!moves) {
    // Should not happen at maxLength 22, but never leave a cube unanswered:
    // fall back to the first solution, which is always valid (if longer).
    ({ moves } = solve(cube, { maxLength: MAX_LENGTH, first: true }));
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
