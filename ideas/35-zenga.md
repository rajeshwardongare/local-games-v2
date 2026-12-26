# 35 — Zenga (Jenga-style tower)

**One-liner:** Pull a block from anywhere in the tower and stack it on top — the tower sways more with every risky pull, and when the wobble meter fills, it comes down. Endurance score in 1P; last player standing wins in 2P hot-seat.

## Tower model
- 18 levels × 3 blocks = 54 blocks. Block 60×22px, 6px gaps, canvas 640×680, tower bottom at y = CH−64.
- Grid `blocks[level][col]` (level 0 = bottom). Click/hover any occupied block to pull it.
- Pulled block animates (~0.55s bezier arc, out-and-up) then commits to the top: `top = max(topLvl(), pulledLevel+1)` — so pulling the last block of the top level grows the tower instead of a no-op swap.
- Tower can grow past 18 levels; wobble collapse always arrives first in practice (min risk 1/pull → ≥36 pulls; 24 levels still fit under the HUD).

## Stability (deterministic — no RNG in gameplay)
After each commit, wobble increases:
- base **+1**
- **+1** if the middle column was pulled (classic Jenga danger)
- **+2** if the level is left with exactly 1 block (weakened support for everything above)
- **+1** if pulled from level ≥ 12 (top-heavy zone)
- −1 (min 1) if nothing was above the pulled block (top pulls feel safe)

Collapse triggers:
- **Immediate:** a level is emptied while blocks remain above it.
- **Wobble ≥ 36:** the meter fills. HUD stability bar (green → gold → red) gives live feedback; flash warnings at 12 ('STEADY…'), 24 ('WOBBLY!'), 30 ('CRITICAL!').
- Visual sway: `sin(now·0.0025) · min(8, wobble·0.25)` px, scaled by height — the tower visibly rocks as it gets dangerous.

## Collapse animation
All blocks get random velocities (visual-only `Math.random`), fall under gravity (900 px/s²), bounce off floor and side walls, spin; 1.8s then results screen. Collapse *trigger* is fully deterministic — only the tumbling looks chaotic.

## Modes
- **1P:** score = pulls survived; best saved (`zenga_best`), 'NEW BEST' flash on improvement.
- **2P hot-seat:** players alternate pulls; the player who causes the collapse loses (`zenga_w1`/`zenga_w2` win tallies).

## Controls
- **Mouse:** hover highlights a block (gold outline), click pulls it.
- **Keys:** arrows move a blue selection cursor, Space/Enter pulls the cursor block.
- **Menu:** click ▶ 1 PLAYER / ⚔ 2 PLAYER (or 1 / 2, Enter, Space). ESC → menu. Over screen: any key/click restarts the same mode.
- **← Back to Launcher** top-left on every screen.

## Audio (synthesized)
pull (click), place (thud), warn (low saw), fall (descending rumble), win (arpeggio).

## Design notes
- No dice anywhere — pure skill/endurance; all gameplay state changes deterministic, randomness only in the collapse tumble.
- Phase machine: `idle → pull (anim) → commit → idle | fall (1.8s) → over`. Every path terminates — no soft-locks.
- Clamped dt, guarded storage, wrap pointerdown BUTTON/A guard, single-file offline HTML5.

## Scope
~450 lines, 3 chunks.