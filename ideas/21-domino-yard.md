# Domino Yard

**Genre:** placement / chain-reaction puzzle
**One-liner:** set out a run of dominoes across the yard, give the first one a nudge, and hope the chain doesn't die.

## Core loop
Each level shows a yard (obstacles: barrels, puddles) and a goal ring far from the start. Click empty cells to lay dominoes; each new domino leans toward the previous one. Press Play: the first domino falls, and each toppled domino knocks the next if it's within reach *and* roughly in the fall direction. Topple a domino into the goal ring to win.

## Controls
Click/tap to place or remove a domino. Play, Undo-last, Reset.

## Scoring
Stars: ≤par placements = 3, par+2 = 2, else 1. Best per level in `dy_best`. 8 levels.

## Design notes
- Reach rule: next domino center within 1.6 cells and within ±60° of the current lean.
- Puddles make dominoes slide (skip a cell), barrels block placement — taught one per level.
- Render top-down; the fall animation is a simple rotation sweep, deterministic.

## Offline
Single file, canvas, synthesized SFX (prefix `dy_`), no network.
