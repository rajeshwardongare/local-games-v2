# 08 — Wire Golf

**Genre:** Physics puzzle · **Scope:** Small–Medium (~1–2 weeks)

## Pitch

Golf, but the ball is a chain of connected nodes (a Verlet rope-ball) and the courses are made of wire walls, spinning bars, and conveyor lines. You drag to aim a slingshot and the ball's *deformability* is the puzzle — a soft ball squirts through gaps a rigid one couldn't. Par is in 1–4 shots. Think *Angry Birds* if the bird were pudding.

## Core loop

1. Hand-built course: tee, obstacles, hole. Ball is a small verlet blob (6–10 particles + distance constraints).
2. Drag from the ball to set impulse, release to launch.
3. Blob must settle inside the cup with its centroid inside and low velocity — "sink" plays as the blob drains down.
4. Strokes vs par; collect optional rings for bonus.

## Controls

Mouse/touch drag-and-release. R = reset ball to last rest spot.

## How to build it offline

- **Physics:** classic Verlet integration with ~8 iterations of constraint relaxation handles everything (walls, balls, links). 30–40 lines of core code, deterministic and stable. Static geometry stored as line segments per level.
- **Levels:** coordinates in JS literals; a debug editor (place segments, test, copy JSON out) keeps authoring fast.
- Rendering: one canvas; the ball drawn as a smoothed blob outline is satisfying and cheap. Sub-step physics at 1/4 render frame for stability.
- Save: strokes per hole.

## Art & audio

Blueprint style: pale blue lines on grid-paper white. Sproing on launch, rubbery squeak on wall hits (pitch = impact velocity), cup drop = wet gulp — all synthesized, and velocity-mapped so physical feel is audible.

## Stretch goals

- "Tweaky" daily level: seeded obstacle placement.
- Wind and one-shot powerups (freeze ball rigid, make it bouncy).
- Ghost of your par run replayed for self-competition.
