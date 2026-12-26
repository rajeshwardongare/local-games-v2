# Windshot

**Genre:** arcade · archery (physics range shooter)

**One-liner:** Charge your bow, read the wind, and drop arrows onto a drifting ring target — gravity, drag, wind speed and direction bend every shot; five arrows per level, three lives, bullseyes pay.

## Core loop

1. Aim with the pointer (or ↑/↓/W/S keys). Bow angle clamped to ±72°.
2. Hold Click or Space to charge (1 s to full power); release to shoot. Power maps to arrow speed 200–620 px/s.
3. The arrow integrates every frame: gravity 430 px/s² down, acceleration from the current wind vector, mild drag. One arrow in flight at a time.
4. Land inside the target ring → score by ring: bullseye (within 12% of the radius) = 10, otherwise 10 − floor(ratio×10), minimum 1. Miss (ground, overshoot, off-canvas) → lose a life.
5. After every shot the wind re-rolls and a new target appears at the level's distance. Every 5 arrows → level up.
6. Level scaling: wind speed 16 + 8·level + jitter (cap 130); target radius 32 − 2·level (min 13); distance 230 + 24·level + jitter; from level 3 targets drift vertically.
7. Lives = 3 misses. Zero → results screen (score vs best). Any key restarts (normal) or returns to menu (daily).

## Controls

- **Pointer move** — aim · **hold Click / Space** — charge · **release** — shoot.
- **↑/W, ↓/S** — fine aim adjustment · **ESC** — menu · **Enter/Space/D** — play normal / daily (menu) · any key on results.

## Conditions (the weather engine)

- **Wind:** full 360° direction + speed per shot, shown on the HUD as a rotating arrow. Wind acts as an acceleration on the arrow (speed × 1.5 px/s²), so crosswinds push sideways and head/tailwinds stretch or shorten the arc.
- **Gravity & drag:** fixed constants (430 px/s², drag 0.15/s) — every shot arcs and decays; aim high, charge hard.
- **Distance:** 230 + 24·level + jitter px from the bow — long shots need more power and a higher arc.
- **Target motion:** vertical drift from level 3 (speed scales with level), bouncing inside the play bounds.

## Scoring

- Bullseye +10 (chime) · ring points 9→1 by hit distance · misses cost lives, not points.
- `ws_best` — best score (normal). `ws_daily_<date>` — today's seeded wind/target sequence.

## Design notes

- **Deterministic daily:** all rng draws happen at shot setup (wind + target rolls); flight physics is pure integration, so daily runs reproduce exactly.
- dt clamp (`min(0.05, …)`) — no catch-up loops on tab return.
- Charging is gated while an arrow is in flight (one shot at a time — no soft-lock, no double-fire).
- Overlay pointerdown guard skips BUTTON/A targets so the Back-to-Launcher link navigates on its own.
- All sound synthesized; storage reads try/catch-wrapped with number validation.

## Offline

Single file, zero network. Canvas 640×600 (HUD 48 + play field). Date-seeded daily via FNV-1a + Mulberry32.

## Scope

~420 lines. Physics (gravity + wind accel + drag), ring scoring, charge meter, wind HUD, 5 arrows/level, 3 lives, moving targets, daily seed.