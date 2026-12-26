# River Cross

**Genre:** arcade · crossing (Frogger-style)

**One-liner:** Hop your frog across four lanes of traffic and three rivers of drifting logs into seven goal slots — three lives, one board, scores that compound as the world speeds up.

## Core loop

1. Frog starts at the bottom row. **Arrow keys / WASD** hop one cell per press (short 0.12 s lerp).
2. **Road rows (4 lanes):** cars/trucks sweep at different speeds and directions — any overlap costs a life.
3. **River rows (3 lanes):** logs drift; stand on one and the frog rides it (carried each frame). Step off a log into water → drown, lose a life.
4. **Goal row:** land in an empty slot → +10 and the slot fills. All seven filled → +100 bonus, slots reset, vehicle speed multiplier ×1.2, level++.
5. Lives = 3. Zero lives → results screen (score vs best). Any key restarts (normal) or returns to menu (daily).

## Controls

- **Arrows / WASD** — hop one cell (up into goal, sideways to dodge).
- **ESC** — menu · **Enter/Space/D** — play normal / daily (menu) · any key on results.

## Scoring

- +10 per goal slot · +100 per full crossing · speed multiplier compounds per crossing.
- `rc_best` — best score (normal). `rc_daily_<date>` — today's seeded board score.

## Design notes

- **Time-based motion** with dt clamp (`min(0.05, …)`) — no catch-up loops on tab return; vehicles wrap deterministically (no rng draws after setup, so daily boards are reproducible).
- Collision is geometric AABB every frame (vehicles vs frog box), not hop-based — sweeping cars are caught mid-hop.
- River band check uses the frog's *pixel* row, so stepping into water without a log drowns immediately.
- Riding: frog x is carried by the containing log's speed each frame while not hopping.
- Goal-slot occupancy blocks the hop up-front (no soft-lock: slots always reset on full crossing).
- All sound synthesized; storage try/catch-wrapped.

## Offline

Single file, zero network. Canvas 420×580 (HUD 40 + 9 rows × 60). Date-seeded daily via FNV-1a + Mulberry32.

## Scope

~370 lines. 4 road lanes (2–3 vehicles each), 3 river lanes (1–2 logs each), 7 goal slots.