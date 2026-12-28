# Merge Yard

Slide-and-merge puzzle in the 2048 family: four by four tiles, one idea — equal
neighbours become one bigger tile. Fully offline — open `index.html` directly.

## Controls
- **Arrow keys** or **WASD** — slide the board
- **Z** or the **UNDO** button — take back the last move (64 deep)
- **Touch:** swipe on the board

## Rules
- Every slide moves all tiles as far as they go; equal neighbours merge into
  their sum. A new 2 (90%) or 4 (10%) spawns after each move.
- Score is the sum of all merges. Reach **2048** for the win banner — then keep
  going as long as you like. Game over when the board is full and nothing merges.

## Modes
- **Play** — random spawns.
- **Daily Yard** — spawns seeded from today's date; same sequence for everyone.
  Its own best score is kept.

## Visuals
Pseudo-3D look (2026-12-27 wave): vignette; the yard is an extruded tray with
rim thickness and inset cells; tiles render as gradient slabs with drop
shadows and an easeOutBack pop-scale on merge (visual only — animations are
read inside `draw()`, progressed outside it); glossy button/canvas chrome via
CSS. Render-only — board logic, undo depth, swipe input and the daily RNG
order are unchanged.

## Saved
- `my_best` — best score (free play)
- `my_daily` — best score (daily)
- `my_sound` — sound preference

## Hybrid audit pass (m8, 2026-12-29)
Experience-engine audit (Workflow 2) + haptics pass. The best score is now
also persisted when you leave mid-run via the toolbar Menu (previously only
the 2048-win and game-over paths saved). Both overlays announce NEW BEST
(captured before the best updates — the game-over line used to always read
"Best N"). Haptics: slide-only move 8, merge `[15,30,15]`, win `[30,50,30]`,
game over `[25,45,25]` new-best vs 60, plus 30 on the two deny paths ("Nothing
moves that way" / "Nothing to undo" — the text cues already existed; the buzz
supplements). Turn-based puzzle, so per-move buzz is fine (16 Sokoban
precedent). Board logic, undo depth, swipe input and the daily RNG order
untouched. L noted: swipe threshold is 28 canvas-px ≈ 24 client-px at full
size — inside house range.

## Reduced-motion pass (p4, 2026-12-29)
Render-only gating: under `prefers-reduced-motion:reduce` the merge pop-scale
holds final tile size immediately and the pop flash is skipped — merges still
read through score, SFX and haptics. Board logic, undo depth, swipe input and
the daily RNG order untouched; no CSS motion existed to gate.

## Mobile-perf pass (b3, 2026-12-29)
Render-only steady-state split: at rest (`tt≥1`, i.e. no pop animating — the
common case for all 16 cells every frame) the slab's drop shadow (blur 8,
offsetY 3) + darker slab side are blitted from a per-colour `slabSpr`, and the
value label + its depth shadow from a per-value `labelSpr` (same glyph, font,
baseline y+CELL/2+11, anchored blit). Mid-pop tiles keep the live animated
shadow ops (blur 8→14, offsetY 3→6 swell) — the transient is ~0.3s per merge,
not worth quantizing. The front-face gradient, edge lights, pop flash and
border stroke stay live draws. The sprite paths never touch `c2` state (the
old code's `textAlign` set/reset pair is gone; nothing else in the file reads
or writes it). Board logic, undo depth, swipe input and the daily RNG order
untouched.