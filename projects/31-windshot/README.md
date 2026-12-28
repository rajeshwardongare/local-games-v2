# Windshot (31)

Archery range shooter — charge the bow, read the wind, ring the target.

## Controls

- **Pointer move / ↑ W ↓ S** — aim the bow (±72° clamp)
- **Hold Click or Space** — charge power (1 s to full) · **release** — shoot
- **Enter / Space / D** (menu) — start normal / daily · **any key** (results) — retry · **ESC** — menu

## Rules

- One arrow in flight at a time; 5 arrows per level, then level up.
- Wind re-rolls every shot (random 360° direction + speed); it accelerates the arrow mid-flight alongside gravity (430 px/s²) and drag (0.15/s).
- Hit scoring: bullseye (≤12% of target radius) = 10, outer rings 9→1 by distance from center. Miss (ground / overshoot / off-canvas) = lose a life.
- Level scaling: wind 16+8·lvl+jitter (cap 130) · target radius 32−2·lvl (min 13) · distance 230+24·lvl+jitter · targets drift vertically from level 3.
- Lives = 3 misses → game over; score vs best shown on the results screen.

## Storage keys

- `ws_best` — best score (normal mode)
- `ws_daily_<date>` — best score for today's seeded run
- `ws_sound` — mute preference (`"off"` when muted).

## Implementation notes

- Canvas 640×600; single `<script>`; no build, no dependencies, no network.
- Arrow physics (semi-implicit Euler per frame): `vx += (windAx − vx·drag)·dt`, `vy += (gravity + windAy − vy·drag)·dt`. Wind acceleration = speed × 1.5 in the rolled direction.
- Daily mode: Mulberry32 seeded from FNV-1a of the date + `'ws_'` prefix; every rng draw happens in `rollWind`/`rollTarget`, so flight is fully deterministic and daily runs reproduce.
- dt clamped to 0.05 s (tab-return safe); audio synthesized via lazy Web Audio oscillators; localStorage guarded (`loadNum` validates type/range, `saveNum` try/catch).
- Charge gated while an arrow is in flight; `keyup`/`pointerup` release works from anywhere (window-level listeners).
- 🏠 Launcher home link (icon + "Launcher" label, label hidden ≤640px → icon-only ≥44px pill) to `../../index.html`; wrap pointerdown ignores BUTTON/A targets.

## Pseudo-3D visuals (render-only)

- **Background depth:** vertical sky gradient (deep overhead → hazy violet horizon), twinkling stars, slow time-drifting parallax clouds, two hill ridge layers (far hazier, near darker) sunk below the ground line, a horizon haze band, and a perspective ground gradient (lit at the horizon, dark near the camera).
- **Target:** stands on a pole with base plate + ground shadow; extruded dark rim disc, domed radial face gradient with upper-left catch-light sheen (darts-style), and distance haze scaled from the rolled `dist` — farther targets sit deeper in the atmosphere.
- **Arrow:** two-pass glow trail (wide soft pass + bright core), soft ground shadow that tightens as the arrow descends, plus head/fletching detail. Archer and stand get grounding shadow ellipses.
- All decor randomness (`initDecor`) uses `Math.random` only; hit-testing, physics, wind, scoring, RNG draw order, and the daily seed are untouched. Wind streaks, charge-preview dots, and the aim guide are unchanged for gameplay readability.

## Mobile-first pass (m1, 2026-12-29)
- Aiming/charging was already touch-solid (rect-scaled aim, pointerdown charge, window `pointerup`/`pointercancel` release, wrap-tap to start).
- **Readable HUD on phones:** modest fixed +2px bumps on the packed HUD fonts (15→17, 13→15, 12→14, 11→13 — fixed rather than `cvS`-scaled because the HUD columns are packed at 640px and would collide at 2×), and the centered flash message scales with a cached `cvS` (≤1.6×).
- **Haptics (guarded `buzz`, brief):** buzz(8) charge start, buzz(12) release, buzz(10) hit, buzz([20,40,20]) bullseye, buzz(40) miss, buzz([15,30,15]) level up, buzz(90) game over / buzz([25,45,25]) new best (`nb` captured before `maybeSave`).
- **Rotate hint:** portrait-only footer line for the 640×600 range.
- Render/audio-only: physics, wind, scoring, seeded-RNG order (dailies deterministic) and storage keys untouched.

## Reduced-motion pass (p5, 2026-12-29)
Render-only gating: wind-streak lines are skipped under
`prefers-reduced-motion:reduce` (the wind arrow readout still conveys
direction/strength), star twinkle and target pulse hold steady. Physics, wind
rolls, scoring, seeded-RNG order and storage untouched.

## Sound-controls pass (c2, 2026-12-29)
Sound control added (no gameplay/render change): a mute pill (♪/🔇 + on/off)
stacks under the home button (top-left) — the HUD row (SCORE/LV/DIST/ARROWS)
owns the right side; state persists under `ws_sound` (guarded, house
pattern). Every sound routes through the single `tone()` choke point, so one
`if(muted)return;` gate covers all sfx. Haptics (`buzz`) stay independent of
mute, per house precedent. The wrap `pointerdown` already guards BUTTON
targets, so the pill can't be swallowed by tap-to-start (the canvas is the
aim/charge surface).