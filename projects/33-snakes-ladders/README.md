# 33 — Snakes & Ladders

Classic board race. Roll one die, hop up to 6 squares, climb ladders, dodge snakes — first to exactly 100 wins. 1P vs CPU or 2-player hot-seat.

## Controls
- **Click / Space / Enter** — roll the die on your turn (dice flickers ~0.55s, face settles).
- **Menu:** Enter/Space/`1` — 1P vs CPU; `2` — hot-seat. **ESC** — menu. **Any key on results** — replay.
- CPU (cyan pawn, 1P mode) auto-rolls after a 0.8s beat.

## Rules
- 10×10 boustrophedon board; square 1 bottom-left, 100 top.
- Classic link set — ladders `1→38, 4→14, 9→31, 28→84, 36→44, 69→87`; snakes `16→6, 49→11, 64→42, 80→39, 87→46, 91→63, 95→78, 99→22`.
- **Chains:** landing on 87 via the 69 ladder immediately slides to 46 (classic behavior) — resolved with a depth-5 guard.
- Overshoot past 100 → stay put ('NEED n EXACT'). Roll of **6** → roll again.
- Win = land on exactly 100. Wins tally persists per player across games and modes.

## Storage (guarded `loadNum`)
- `slr_p1wins`, `slr_p2wins` — win tallies (shown on HUD and results screen).
- `sn_sound` — mute preference (`"off"` when muted).

## Implementation notes
- Dice from `Math.random` (pure chance — no daily seed); flicker face is visual-only.
- Pawn display position lerps (`dt*10` smoothing) toward its square; step queue advances every 110ms; link rides take 380ms.
- **3D themed visuals (2026-12-26 rework):** cells get bevel shading (lit top/left edges, shaded bottom/right) over a vertical gradient; ladder-foot cells tint green, snake-head cells tint red, square 100 tints gold; extruded board frame with shadow rim. Ladders are real wood graphics — shadow rails, dark-wood rungs with bright tops, outlined bright rails. Snakes are real — sinusoidal wavy body (wave count scales with length), tapering head→tail width, dark outline + bright body + belly-highlight dashes, drop shadow, and a head with eyes and forked tongue facing away from the body. Pieces are classic pawn silhouettes (ground shadow, gradient base ellipse + highlight band, tapered stem, sphere head with highlight) — color identifies the player, no letter labels. Dice got a 3D bevel too. Gameplay logic untouched.
- Phases: `idle → roll → move → link/wait → idle`; every path terminates in idle or over (no soft-locks).
- dt clamped; wrap `pointerdown` guards BUTTON/A; all audio synthesized (roll click, step tick, climb riser, slide faller, win arpeggio).

## Mobile-first pass (m4, 2026-12-29)
- **Haptics** (`navigator.vibrate`, guarded `buzz()`): roll `10`; ladder lift `[15,30,15]` vs snake bite `40`; win `[30,50,30]` for humans — a CPU win in 1P mode gets the flat `60` cue instead.
- Render/controls-only: board geometry, link resolution, RNG order and phases untouched. Tap-only game already mobile-ready (canvas `pointerdown` → `doRoll`); near-square 640×680 board so no rotate hint.

## Reduced-motion pass (p6, 2026-12-29)
- CSS media block: overlay fade-in (`uipFadeIn`) and button press-scale transition snap under `prefers-reduced-motion:reduce`.
- Dice flicker skipped — the committed face shows immediately at roll start (flicker was presentation-only; the 0.55s roll timing and resolve order are unchanged).
- Render-only: board geometry, link resolution, pawn step queue, snake body curves (spatial sine, not time-based), RNG order, phases and storage untouched.

## Sound-controls pass (c2, 2026-12-29)
Sound control added (no gameplay/render change): a mute pill (♪/🔇 + on/off)
parks bottom-right — the board ends at y=596 of 680 and the bottom strip is
text-free; `z-index:5` sits over the z-4 overlay so the pill also works on
menu/results screens; state persists under `sn_sound` (guarded, house
pattern). Every sound routes through the single `tone()` choke point, so one
`if(muted)return;` gate covers all sfx — roll click, step tick, climb riser,
slide faller, win arpeggio. Haptics (`buzz`) stay independent of mute, per
house precedent. The wrap `pointerdown` already guards BUTTON targets, so the
pill can't be swallowed by tap-to-roll (the canvas is the roll surface).