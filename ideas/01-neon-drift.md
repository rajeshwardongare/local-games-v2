# 01 — Neon Drift

**Genre:** Top-down arcade racer / time trial · **Scope:** Medium (~2–3 weeks)

## Pitch

A vector-graphics racing game in the spirit of *Geometry Wars* meets classic arcade drift racers. You race a glowing ship around hand-built tracks against the clock, chaining drifts to build a speed multiplier. Pure Canvas 2D with heavy glow effects — no textures, no images.

## Core loop

1. Pick a track (12–20 hand-authored courses, each a closed spline).
2. Race against a ghost of your best lap.
3. Drifting through colored gates builds a combo multiplier; crashing resets it and costs ~1s.
4. Beat target times to earn 1–3 stars; stars unlock faster ship variants.

## Controls

Keyboard: arrows/WASD. Hold Space to drift (tightens turn radius, adds sideways slide). Gamepad support via the Gamepad API is a natural stretch goal.

## How to build it offline

- **Track = data:** courses stored as arrays of points + road width, serialized as JS literals in the file. Track editor mode (click to place spline points, export JSON) makes authoring cheap.
- **Physics:** simple arcade model — velocity vector, heading, lateral friction that drops while drifting. Tune by feel, not realism.
- **Visuals:** one `<canvas>`, `shadowBlur` + additive blending for neon glow, camera follows and slightly leads the ship. Starfield/grid background drawn procedurally.
- **Ghost replay:** record ship position every frame into a compact array (~10 KB/lap), store in `localStorage`.

## Art & audio

Synthwave palette (magenta/cyan on black). Web Audio: engine hum as a pitch-modulated sawtooth oscillator that tracks speed; gate hits as short filtered noise bursts. A generated arpeggiated bassline per track gives each course a "theme" for free.

## Stretch goals

- Split-screen 2-player on one keyboard.
- "Daily time trial": track + conditions seeded from the date (fully offline via deterministic PRNG).
- Drift-physics tuning slider (arcade ↔ simulation-ish).
