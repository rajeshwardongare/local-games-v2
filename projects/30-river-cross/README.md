# River Cross

Frogger-style crossing arcade (game 30). Hop across 4 traffic lanes and 3 log rivers into 7 goal slots.

## Controls

- **Arrows / WASD** — hop one cell (0.12 s lerp).
- **Swipe** — hop one cell in the swiped direction (touch; chained swipes work without lifting).
- **ESC** — menu · **Enter/Space** play · **D** daily (menu) · any key on results — restart (normal) or menu (daily). Tap advances menu/results screens.

## Rules

- 3 lives. Car overlap → HIT. River row with no log under you → DROWNED. Both respawn at start.
- Goal slots fill on landing (+10 each). All seven filled → +100 bonus, slots reset, vehicle speed ×1.2, level++.
- Standing on a log carries the frog with it (log wraps carry the frog too).

## Storage keys

- `rvc_best` — best score (normal).
- `rvc_daily_<date>` — today's seeded board score.
- `rvc_sound` — mute preference (`"off"` when muted).

## Implementation notes

- rng is used **only** in `setupRun()`; all motion is time-based with a clamped dt, so vehicles wrap deterministically and daily boards are reproducible.
- Car collisions are geometric AABB checks every frame (catches sweeps mid-hop); drowning is checked only when the frog is planted, so mid-hop jumps over water are fair.
- Occupied goal slots block the hop up front — no soft-lock, and a full crossing always resets the row.
- All audio synthesized (hop, hit, drown, goal chime, bonus fanfare); every `localStorage` access try/catch-wrapped.

## Visuals

Pseudo-3D look (2026-12-27 wave): dusk-bank scene with per-lane layered water gradients
(shallow lit edges, dark deep channel), animated flow streaks and pulsing ripple arcs
(time-based only, low alpha so no rideable edge is ever obscured), a lit far shoreline,
a road/river curb, and a reeded grass start bank. Goal slots are extruded lily-pad discs
(dark underside, gradient face, lit rim, notch) — empty pads pulse a target ring, filled
pads carry the frog with eyes at the original slot coords. Logs render as extruded wood
slabs with lit top lip, seam shade, end-cap rings and grain at the old divider positions,
plus a waterline shadow and wake ripples trailing the drift direction; vehicles are
extruded slabs with lit roof band, gradient glass windshield, headlight glow and ground
shadow, all silhouetted exactly on their collision rects. The frog is a radial-gradient
sphere with lit eyes and limb hints; hop squash/stretch and the contact shadow are
visual-only (position, timing and the 0.12 s lerp untouched). Vignette, fireflies and
flow decor use `Math.random`-seeded static positions animated purely from clock time.
HUD is beveled stat chips with extruded life orbs. Render-only: spawn logic, speeds,
hop/collision/ride rules, RNG order and storage are unchanged. Mobile: canvas CSS-scales
to `min(96vw,420px)` with `touch-action:none`, 44px buttons, wrapping button row, and
swipe steering (24 client-px threshold, chained swipes without lifting, window-level
release).

## Hybrid audit pass (m9, 2026-12-29)

Experience-engine workflow-2 audit + haptics/persistence pass. Render-only changes:
- **NEW BEST** now announced on game over (both modes) — `nb` captured before best updates; daily line gains " · NEW BEST!", normal line swaps "best N" for "NEW BEST!"; `buzz(nb?[25,45,25]:60)`.
- **ESC mid-run save:** leaving to the menu mid-game now folds the running score into the daily/normal best (guarded compares; `gameOver()` remains the primary save path) — the score is no longer silently lost.
- **Menu best readout** is mode-aware: daily runs were showing the normal-mode best (always 0 after a daily start).
- **Haptics** (guarded, sparing): goal `[15,30,15]`, all-across `[25,45,25]`, life lost 40 (hit + drown), game over as above. **No per-hop buzz** — real-time hopping is too frequent (fatigue exclusion precedent).
- L (unchanged): hop into an occupied goal slot stays silently blocked (the slot ring already reads as occupied).

## Reduced-motion pass (p5, 2026-12-29)
Render-only gating: the ambient decor clock freezes under
`prefers-reduced-motion:reduce` — reed sway, flow streaks, ripple arcs, goal
rings and fireflies hold their offsets; gameplay clocks (hop lerp, vehicle
drift, ride carry) are untouched. Press-scale snaps. Spawn logic, speeds,
collision/ride rules and RNG order unchanged.

## Sound-controls pass (c2, 2026-12-29)
Sound control added (no gameplay/render change): a mute pill (♪/🔇 + on/off)
stacks under the home button (top-left) — the top-right corner carries the
canvas BEST readout; state persists under `rvc_sound` (guarded, house
pattern). Every sound routes through the single `tone()` choke point, so one
`if(muted)return;` gate covers all sfx — hop, hit, drown, goal chime, bonus
fanfare. Haptics (`buzz`) stay independent of mute, per house precedent. The
wrap `pointerdown` already guards BUTTON targets, so the pill can't be
swallowed by tap-to-start (the canvas is the swipe surface).

## Docs-alignment pass (d1, 2026-12-29) — key rename
The persisted score keys renamed `rc_best` → `rvc_best` and
`rc_daily_<date>` → `rvc_daily_<date>`: 06-rhythm-cache owns `rc_best` on the
shared file:// localStorage origin (Chrome gives every file:// page one
origin), so the two games' bests overwrote each other — the same collision
class as 36's `bl2_sound` fix (c4), with 16's `cs2_sound` as the earlier
precedent. The daily RNG seed prefix `'rc_'` in `startGame` is intentionally
unchanged: renaming it would re-seed every daily board. Side effect: a
previous river-cross best/daily score resets to 0 once; rhythm-cache is
unaffected. Storage-keys section above updated to match.