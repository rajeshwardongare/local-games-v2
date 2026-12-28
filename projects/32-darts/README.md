# 32 — Darts

Sports arcade throwing game. Aim with the pointer, hold to charge a steadiness meter, release in the green band for a tight dart.

## Controls
- **Pointer move** — aim the crosshair on the board (clamped to the rim zone).
- **Hold Click / Space** — charge builds 0 → 1.0s; a sweet band (0.72–0.92) is highlighted green.
- **Release** — throw. Steady inside the band → near-zero scatter; outside → dart lands further off aim.
- **Arrows / WASD** — nudge aim ±5px (keyboard alternative to the pointer).
- **Enter / Space (menu)** — start 1-player; **2** — start 2-player hot-seat.
- **ESC** — back to menu.

## Rules
- Real-board ring geometry: bull 50 (r ≤ 0.07R), outer bull 25 (≤ 0.16R), singles, treble ×3 (0.40–0.48R), double ×2 (0.58–0.66R); misses beyond 0.66R.
- 20 segments in real order (SEG array), wedges drawn alternately white/black, treble/double bands red/green.
- **1P:** 15 darts, total score; best is saved.
- **2P hot-seat:** 15 darts each, turn indicator, wins tally kept across games.

## Storage (guarded `loadNum`)
- `darts_best` — 1-player best score.
- `darts_w1`, `darts_w2` — win tallies.
- `dt_sound` — mute preference (`"off"` when muted).

## Implementation notes
- **Pseudo-3D board & darts (2026-12-26 pilot):** the board gains an extruded rim (dark depth peeking below the face) plus a domed radial-gradient sheen with an upper-left catch-light; in-flight darts scale with perspective (1.5→0.8) over a converging shadow ellipse; landed darts render embedded, angled toward the viewer. Render-only: ring geometry and scoring untouched.
- Dart flight: 0.55s ease-out lerp with an arc lift (`-sin(t·π)·30`), then ring-scored and flashed ('MISS', 'BULL 50!', 'TREBLE n!', …).
- Scatter is a uniform disc (`sqrt(rng)` on radius) scaled by steadiness — pure skill game, no daily seed; rng is seeded per game from `Math.random`.
- Charge meter renders the sweet band as a translucent green overlay; fill turns green while inside it.
- dt clamped; wrap `pointerdown` guards BUTTON/A so the home link navigates.
- All audio synthesized via `tone()` (throw whoosh, hit pitch by value, bull sting, miss, win).

## Mobile-first pass (m1, 2026-12-29)
- The game already shipped a full touch system (drag-aim with `TOUCH_AIM_LIFT=50` reticle-above-finger, bottom-right `#hold-btn` charge-and-release, wrap-tap to start) — this pass hardened input rather than adding controls.
- **Single-pointer tracking:** `aimId`/`chargeId` — only the finger that claims the canvas aims; extra fingers are ignored; window-level `pointerup` releases aim and fires the throw only for the charging pointer; `pointercancel` resets charge without forcing a throw.
- **Haptics (guarded `buzz`, brief):** buzz(8) hold press, buzz(12) throw, buzz([20,40,20]) bull/treble, buzz([15,30,15]) double.
- Render-only: geometry, scoring, RNG order and storage keys untouched.

## Reduced-motion pass (p5, 2026-12-29)
CSS-only gating: press-scale snaps under `prefers-reduced-motion:reduce`.
Dart flight lerp, board geometry, scoring and input untouched — everything
else in this game is gameplay motion.

## Sound-controls pass (c2, 2026-12-29)
Sound control added (no gameplay/render change): a mute pill (♪/🔇 + on/off)
parks bottom-left — `#menu-btn` owns top-right and `#hold-btn` bottom-right
during play, and the canvas bottom strip is text-free; state persists under
`dt_sound` (guarded, house pattern). Every sound routes through the single
`tone()` choke point, so one `if(muted)return;` gate covers all sfx — throw,
hit pitch, bull sting, miss, win. Haptics (`buzz`) stay independent of mute,
per house precedent. The wrap `pointerdown` already guards BUTTON targets, so
the pill can't be swallowed by tap-to-start (the canvas is the aim surface).