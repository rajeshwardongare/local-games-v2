# 33 — Snakes & Ladders

**One-liner:** Race two pawns up a 10×10 boustrophedon board — climb ladders, dodge snakes, roll exactly 100 to win. Single-player vs CPU or 2-player hot-seat.

## Core loop
1. Current player rolls one die (click / Space). Dice flickers ~0.55s, face settles.
2. Pawn hops step-by-step up to 6 squares (110ms per hop, lerp-smoothed).
3. Overshoot past 100 → pawn stays, flash 'NEED n EXACT'.
4. Landing on a ladder foot → climb animation to the top; landing on a snake head → slide back to the tail.
5. **Chains allowed:** a ladder landing on a snake head (classic 69→87→46) immediately slides — resolved with a depth-5 guard so no infinite loop is possible.
6. Roll of **6** → same player rolls again (classic rule).
7. First pawn to land on **exactly 100** wins; tally saved.

## Controls
- **Click / Space / Enter** — roll the die (on your turn).
- **2 / Digit2** on the menu — 2-player hot-seat instead of CPU.
- **ESC** — back to menu; on the results screen any key replays.
- CPU (P2 in 1P mode) auto-rolls after a 0.8s beat — its moves animate the same as yours.

## Board & links
- 10×10, boustrophedon: square 1 bottom-left, rows alternate direction; square 100 top.
- Classic curated link set (bottom→top ladders, head→tail snakes):
  - **Ladders:** 1→38, 4→14, 9→31, 28→84, 36→44, 69→87
  - **Snakes:** 16→6, 49→11, 64→42, 80→39, 87→46, 91→63, 95→78, 99→22
- Every foot/head is unique across the two sets except the deliberate 87 chain (ladder top that is also a snake head) — verified, no ambiguous squares.

## Scoring & persistence
- Win = first to exactly 100. **1P:** CPU wins count too — tally is per-player regardless of mode.
- Storage: `slr_p1wins`, `slr_p2wins` via guarded `loadNum`; shown on HUD (wins) and results screen.

## Design notes
- **No daily seed** — dice is pure chance, drawn from `Math.random`; nothing gameplay-critical persists mid-run.
- Dice pips drawn from face value (classic 3-dot layouts); flicker face is visual-only.
- **Visuals reworked 2026-12-26 into a 3D style:** bevel-shaded gradient cells (lit top/left edges, shaded bottom/right) with tinted special squares — ladder feet green, snake heads red, 1 & 100 gold — plus an extruded board frame. Ladders are wood graphics (shadow rails, dark-wood rungs with bright tops, outlined bright rails); snakes are wavy bodies (sinusoidal perpendicular offset, tapering width, outline + belly highlights, drop shadow) with a head facing away from the body — eyes and forked tongue included. Pieces are classic pawn silhouettes (ground shadow, gradient base + highlight band, tapered stem, sphere head), gold (P1) / cyan (P2) — color identifies the player, no letter labels; same-square overlap offsets diagonally by ±10px. Dice got a 3D bevel too. Gameplay logic untouched.
- Guarded storage, clamped dt (tab-return safe), wrap `pointerdown` guards BUTTON/A for the home link, all audio synthesized (roll click, step tick, climb riser, slide faller, win sting).

## Offline
Single-file `projects/33-snakes-ladders/index.html`; no network, no assets.

## Scope
~450 lines, 3 chunks. Stretch: dice 3D tumble (skip — flicker suffices).