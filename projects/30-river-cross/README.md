# River Cross

Frogger-style crossing arcade (game 30). Hop across 4 traffic lanes and 3 log rivers into 7 goal slots.

## Controls

- **Arrows / WASD** — hop one cell (0.12 s lerp).
- **ESC** — menu · **Enter/Space** play · **D** daily (menu) · any key on results — restart (normal) or menu (daily).

## Rules

- 3 lives. Car overlap → HIT. River row with no log under you → DROWNED. Both respawn at start.
- Goal slots fill on landing (+10 each). All seven filled → +100 bonus, slots reset, vehicle speed ×1.2, level++.
- Standing on a log carries the frog with it (log wraps carry the frog too).

## Storage keys

- `rc_best` — best score (normal).
- `rc_daily_<date>` — today's seeded board score.

## Implementation notes

- rng is used **only** in `setupRun()`; all motion is time-based with a clamped dt, so vehicles wrap deterministically and daily boards are reproducible.
- Car collisions are geometric AABB checks every frame (catches sweeps mid-hop); drowning is checked only when the frog is planted, so mid-hop jumps over water are fair.
- Occupied goal slots block the hop up front — no soft-lock, and a full crossing always resets the row.
- All audio synthesized (hop, hit, drown, goal chime, bonus fanfare); every `localStorage` access try/catch-wrapped.