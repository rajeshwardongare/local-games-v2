# 03 — Combo Canvas

**Genre:** Drawing / fill puzzle · **Scope:** Small (a weekend–1 week)

## Pitch

A grid of colored cells. You draw one continuous stroke from a start node, and whatever your stroke encloses flips to your color. Fewer strokes to dominate the board = better score. Think *Pop Quartz* meets one-line puzzle games. Instant, tactile, perfect for phone browsers too.

## Core loop

1. Level shows a grid, some cells enemy-colored, obstacles, and a home node.
2. Drag to draw a path; on release, the enclosed region floods your color.
3. Your own colored cells are safe; recapturing enemy territory scores, capturing your own wastes strokes.
4. 3-star par based on stroke count; 100+ levels hand-designed or procedurally seeded with a difficulty curve.

## Controls

Mouse drag or touch. The path follows cell centers with a rubber-band feel; a ghost preview of the enclosed region renders live — the moment of "ooh, that would catch everything" is the whole game.

## How to build it offline

- **Enclosure math:** path is a polygon on grid centers; point-in-polygon test per cell (ray casting). Grids are ≤ 16×16 so brute force is trivial.
- **Levels:** either ~60 hand-tuned JSON levels, or a seeded generator that places obstacles and validates solvability by a brute-force solver — generator guarantees par is reachable.
- **Rendering:** single canvas, fat round-joined strokes, cell flip as a 150ms scale animation. CSS handles the menu chrome.
- Save: highest stars per level in `localStorage` (~1 KB).

## Art & audio

Flat, high-contrast two-tone-plus-accent palettes per level pack (each pack gets a named palette). Sounds: soft pluck on start, ascending notes as the drag crosses cells, warm "thoom" on region fill — all Web Audio oscillators.

## Stretch goals

- Daily puzzle: one level, seed from date — everyone plays the same board offline.
- Movers/sliders and portals as level mechanics in later packs.
- Streak mode: fastest 10 levels in sequence.
