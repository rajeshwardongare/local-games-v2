# Bog Lights

**Genre:** hex-grid minesweeper
**One-liner:** sweep a moonlit bog where the lanterns show how many will-o'-the-wisps lurk in the six surrounding hexes.

## Core loop
Click hexes to reveal. Numbers count wisps among the six hex-neighbours. Flag wisps with right-click (mode button on touch). Reveal every safe hex to win. First reveal is always safe and opens a region.

## Controls
Left-click reveal, right-click flag (mode toggle for touch). Sizes: radius 3 (37 cells, 5 wisps), radius 4 (61, 10), radius 5 (91, 16).

## Scoring
Time to clear. Best per size in `bl_best`. Daily bog seeded by date.

## Design notes
- Pointy-top hexes, cube-coordinate rounding for pointer picking.
- Flood fill through zero-cells.
- Wisp placement after first click, avoiding it (classic first-click safety).
- No question marks — flags only, keeps the hex UI clean.

## Offline
Single file, canvas, synthesized SFX (prefix `bl_`), no network.
