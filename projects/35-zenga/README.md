# 35 — Zenga (Jenga-style tower stacking)

Pull a block from anywhere in a 54-block tower (18 levels × 3) and stack it on top. Every pull adds wobble; when the stability meter fills — or you empty a level that still supports blocks above — the tower comes down. 1P endurance score, 2P hot-seat where the player who topples it loses.

## Controls

- **Mouse:** hover highlights a block (gold outline), click pulls it out and stacks it on top.
- **Keys:** arrows move the blue selection cursor, Space/Enter pulls the cursor block.
- **Menu:** click ▶ 1 PLAYER / ⚔ 2 PLAYER (or press 1 / 2, Enter, Space). **ESC** → menu.
- **Over screen:** click or any key restarts the same mode.
- 🏠 Launcher home link (icon + label; icon-only pill on phones) top-left on every screen.

## Rules

- Pull any occupied block; it flies (0.55s bezier arc) to the top of the tower. You always stack above everything — `top = max(topLvl(), pulledLevel+1)`, so even pulling the last crown block grows the tower instead of swapping it in place.
- Each commit adds **wobble**: base +1, +1 for the middle column, +2 if the level is left with a single supporter, +1 for level ≥ 12, −1 (min 1) for crown pulls, and +`top−18` once the tower grows past its original 18 levels (an over-tall tower is ever more unstable).
- **Collapse:** wobble ≥ 36, or a level emptied while blocks remain above it. Blocks then tumble with gravity, bounce, and spin for 1.8s before results.
- **1P:** score = pulls survived; best persisted (`zenga_best`) with a 'NEW BEST' flash.
- **2P:** players alternate; the puller who causes the collapse loses. Win tallies in `zenga_w1` / `zenga_w2`.
- Live feedback: HUD **stability bar** (green → gold → red) and flash warnings at wobble 12 ('STEADY…'), 24 ('WOBBLY!'), 30 ('CRITICAL!'). The tower visibly sways — amplitude grows with wobble.

## Implementation notes

- Single-file HTML5 canvas game, no build step, no network. Web Audio synthesized SFX only (pull click, place thud, warn saw, fall rumble, win arpeggio).
- **Deterministic gameplay:** no dice, no RNG in any state change — the collapse *trigger* is pure arithmetic; only the tumbling debris uses `Math.random` (visual-only).
- Phase machine: `idle → pull (anim) → commit → idle | fall (1.8s) → over`. Every path terminates in idle/over — no soft-locks. `endGame` resets phase and clears the tower grid so the results screen can't crash or show an intact tower.
- Worst-case tower height is bounded (~26 levels via the growth penalty) and fits under the HUD with the 20px block height.
- `requestAnimationFrame` loop with clamped dt (`Math.min(0.05, Math.max(0, …))`) — tab-return safe.
- Storage via guarded `loadNum`/`saveNum` (try/catch + type/finite validation).
- Container `pointerdown` guards `BUTTON`/`A` targets so the launcher link isn't swallowed.
- **Pseudo-3D blocks (2026-12-26 pilot):** every block renders as an oblique cuboid — `DX=15, DY=-11` extrusion vector gives a lit top-face gradient, a dark right face, a gradient front face, top-lip catch-light, bottom seam shade, wood grain and silhouette/seam strokes. Collapsing debris tumbles as rotated cuboids too. Render-only: grid geometry, hit-testing and the stability model are unchanged.