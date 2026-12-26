# Lumen Maze

**Genre:** maze · chase
**One-liner:** eat every lumen-dot in a generated maze while four wraiths hunt you — or flip the hunt with power flares.

## Core loop
A procedurally carved maze (recursive backtracker, braided with extra loops for chase routes). Eat all dots to clear the level: score carries over, the maze regenerates, and everyone gets a step faster. Three lives; a wraith touch costs one and resets positions. Power flares (4 per maze, pulsing bright) make wraiths flee and edible for 8 seconds — each wraith eaten in one flare window doubles the bounty (100 → 200 → 400 → 800). Fill the maze, survive the wraiths, chase your best. A daily mode seeds maze + dots + flares from the date.

## Controls
Arrows or WASD — move (direction is held; turns apply at cell steps). Enter/Space or PLAY — normal run. D or DAILY — daily run. ESC — menu. On game over, any key restarts.

## Scoring
Dot 10 · flare 25 · wraith 100×2^(chain in one flare window, capped 800) · level clear 100+50×level. Best normal run `lm_best`; daily best `lm_daily_<date>`.

## Design notes
- Wraith AI: BFS distance maps — one re-flood from the player per player step (chase), four pre-flooded corner maps (scatter), random legal moves (fright). Mode cycle scatter 5s / chase 15s per wraith, staggered; no reversing except when forced.
- Discrete cell-step movement with lerped drawing; dt clamped so tab-return never fast-forwards. Swap-collision checked (player and wraith exchanging cells in one step still collides).
- Maze generation is seed-driven (mulberry32): daily = FNV-1a of the date, everyone shares one maze per day.
- HUD: score, best, lives (icons), level, flare timer bar.

## Offline
Single file, canvas, synthesized SFX (dot blips, flare sweep, wraith-hunt chirps, death slide, clear fanfare), no network.

## Scope
Small–Medium. Stretch: ghost-house pen walls, bonus fruit items, difficulty toggle (2 vs 4 wraiths).