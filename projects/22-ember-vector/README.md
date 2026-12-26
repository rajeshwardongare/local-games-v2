# Ember Vector

Vector-style asteroids, drawn with nothing but canvas lines. Fully offline — open `index.html`.

## Controls
- **← / →** (or **A / D**) — rotate
- **↑** (or **W**) — thrust (momentum carries; there is space drag, but not much)
- **Space** — fire (short cooldown)
- **P** — pause

## Rules
- The screen wraps: everything leaving one edge returns on the opposite one.
- Big rocks split into two medium, medium into two small (50 / 20 / 10 pts).
- Clearing a wave pays a bonus of 500 × wave, then a bigger wave spawns at the edges.
- Three ships; respawn briefly blinks you invulnerable.

## Visuals
Pseudo-3D space look (2026-12-27 wave): nebula glows and a depth-layered
parallax starfield that drifts opposite the ship's velocity (per-layer depth
drives size, alpha and drift speed, with gentle twinkle); rocks keep their
exact polygon geometry but gain shaded volume and drop shadows; bullets
become glowing bolts with short trails; the ship gains a glowing hull and
thruster glow; vignette for depth focus. Render-only — wrap, collision,
splitting and scoring are unchanged; all decor randomness uses `Math.random`.

## Saved
- `ev_best` — best score
- `ev_sound` — sound preference
