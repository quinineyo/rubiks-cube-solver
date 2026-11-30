# Rubik's Cube Solver

Entry for make.fun's **rubiks-cube-solver-01-run-20261129** bounty ($175):
one program that solves 10 scrambled 3x3x3 cubes. Each instance is a
`cube.txt` facelet string (Kociemba order, faces U, R, F, D, L, B); the
program writes a `solution.txt` move string per cube (half-turn metric,
space-separated, e.g. `R U R' U2 ...`).

## Approach

Herbert Kociemba's **two-phase algorithm** as cubejs 1.3.2 implements it
(`cube.mjs` + `twophase.mjs`, copied verbatim from the kit's
`baselines/two-phase/`).

The house baseline runs the same solver at its **first** solution
(`solve(cube, { maxLength: 22, first: true })`) — about 21–22 moves,
~565,000 points. This entry instead runs it with **`first: false` and a
fixed 50,000,000-node budget**, so it keeps searching after its first
solution for shorter ones until the budget is spent. That finds
**16–20-move** solutions on the practice set and scores **~670,000**.

Why 50M nodes and not 100M: 100M buys only ~+6k points but doubles the
wall time to ~42s, too close to the 60s limit on a possibly slower grading
container. 50M takes ~21s for all 10 cubes.

The run is **deterministic**: no randomness, no clock, a fixed node budget —
two runs write identical bytes. If a cube ever returned no solution at
maxLength 22 (it never does in practice), the program falls back to the
first solution so every cube always gets a valid answer.

## Files

- `main.ts` — the entry: reads `MAKEFUN_INPUT_DIR` (default `/input`),
  solves each cube id in sorted order, writes `solution.txt` per id into
  `MAKEFUN_OUTPUT_DIR` (default `/output`).
- `cube.mjs`, `twophase.mjs` — cubejs 1.3.2 (MIT), verbatim from the kit.
- `LICENSE` — MIT.

## Run locally

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

(`practice/` is the kit's practice set, not included in this repo.)
Each `out/<id>/solution.txt` then holds one space-separated move string.

## Expected score (practice set)

| cube | moves | par | points |
| ---- | ----- | --- | ------ |
| i001 | 16 | 14 | 812.500 |
| i002 | 20 | 15 | 650.000 |
| i003 | 19 | 14 | 634.349 |
| i004 | 20 | 14 | 592.000 |
| i005 | 19 | 16 | 767.313 |
| i006 | 20 | 14 | 592.000 |
| i007 | 20 | 14 | 592.000 |
| i008 | 19 | 15 | 698.615 |
| i009 | 20 | 16 | 712.000 |
| i010 | 20 | 15 | 650.000 |

Mean 670.078 points, **total score 670,078** (1000 × mean, rounded half up),
well above the house baseline's ~565,000. A solution that solves earns
200 + 800 × min(1, par/moves)² points per cube.
