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

## Saved
- `ev_best` — best score
- `ev_sound` — sound preference
