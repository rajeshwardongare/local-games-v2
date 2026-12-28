# 42 - Cube Tic Tac Toe (3D, Two Players)

## Overview
Classic tic tac toe grown into three dimensions: a 3×3×3 cube where two
players (hot-seat) claim cells across three stacked layers. First to align
**three in a row** wins — rows, columns, pillars, or any diagonal through
space. Converted from a C++ console-program prompt into the collection's
single-file, mobile-friendly pseudo-3D house style.

## How to Play
1. Start screen: **Player 1 chooses X or O**; Player 2 gets the other.
2. Players alternate tapping any empty cell on any layer.
3. The board redraws after every move (all three layers always visible).
4. **Win** → the winning triple glows gold and a banner announces the winner.
   **Board full** → "It's a draw!"
5. **↩ Undo** pops the last move; **↻ Restart** starts fresh any time.

## The 49 Winning Lines
All winning lines are **generated programmatically**, not hard-coded:
every cell of the grid can be the *midpoint* of at most one winning line per
direction, so for each cell and each of the 13 nonzero direction vectors
(dx,dy,dz ∈ {-1,0,1}³), the line (c−d, c, c+d) is added when both endpoints
lie inside the grid. This yields exactly **49 lines** (27 axis lines + face
diagonals + space diagonals) with zero double-counting, and win-checking only
inspects lines through the freshly played cell.

## Controls
- **Tap/click** any cell — pointer coords are mapped through
  `getBoundingClientRect()` × canvas/rect ratio (canvas CSS-scales on phones).
- Occupied cells are ignored with a soft tone (the C++ prompt's "graceful
  invalid input" requirement, mobile edition).
- Undo / Restart / 🏠 launcher pill, all ≥44px.

## Visuals
- Three layers as **extruded slabs** (lit top face, dark right face, gradient
  front) stacked top-to-bottom with oblique offset — same pseudo-3D idiom as
  the rest of the collection.
- X strokes and O rings with colored glows; golden pulsing highlight on the
  winning line; canvas banner for win/draw with restart prompt.

## Technical
- Single HTML file, canvas 640×960, ~600 lines, zero dependencies
- Shared guarded AudioContext (place/win/draw tones)
- No game-state persistence (hot-seat sessions); the only stored key is the `ct_sound` mute preference (c4)
- `window.__ttt` debug hook exposes board/lines/moves for headless testing

## Status
- **Type**: Strategy / board game (2-player hot-seat)
- **Age Range**: 6+ (all ages with help)
- **Skills**: spatial reasoning, planning, 3D visualization
- **Scope**: Medium
- **Verification**: headless-tested (49-line count, win on every line family,
  draw, undo, occupied-cell rejection); browser playtest pending

## Hybrid audit pass (m10, 2026-12-29)

Experience-engine workflow-2 audit + haptics pass. Render-only changes:
- **Place-sound misattribution fixed:** `playMove` flipped `turn` *before* calling
  `sndPlace()`, so X's move played O's pitch — the sound announced the NEXT player.
  Statements swapped (sound first); audio-only, model untouched.
- **Deny cue now matches the README's promise:** occupied-cell taps were silent, but
  the Controls section always said "ignored with a soft tone" (the C++ prompt's graceful
  invalid-input requirement). Occupied taps now play a soft low tone + `buzz(30)`.
- **Haptics** (turn-based hot-seat — per-move buzz is fatigue-safe): place 8, undo 8,
  restart 8, marker pick 8, win `[25,45,25]`, draw `[15,30,15]`.
- Audit strengths confirmed unchanged: the 49-line generation with derivation comment,
  `window.__ttt` headless hook, undo with turn restore, gutter-expanded hit-testing
  (~46px effective targets), win-line gold glow, reduced-motion media query, audio
  unlock inside the start gesture.
- L (unchanged): taps outside any cell are silent; no win-tally persistence (hot-seat
  sessions — none needed).

## Mobile-perf pass (b3, 2026-12-29)
Render-only sprite bake — same draw ops, baked once per cell size instead of
every frame:
- **Marker sprites** (`markSpr`): the X strokes and O ring with their colored
  glows (blur 10, lineWidth 7) are baked into offscreen canvases keyed by
  kind + cell size; `drawCell` blits them centered on the cell. Up to 27 cells
  × 3 layers redraw every frame — this removes all per-frame marker
  `shadowBlur` rasterization.
- **Win-glow sprite** (`winSpr`): the golden winning-line rim (blur 18) baked
  per size, pad 40 to hold the glow spread.
- The recessed cell gradient, the faint non-win rim stroke and all hit-testing
  stay live; the sprites are keyed on the runtime `size` argument, so any
  future cell-size change stays correct.

## Sound-controls pass (c4, 2026-12-29)
Sound control added (no gameplay/render change): a fixed dark-theme mute pill
(♪/🔇 + on/off) stacked under the home pill (top:64 left:12 — home is
border-box, bottom edge y=56, + 8px gap), matching home's palette (dark
`rgba(26,26,43,.92)` bg, `#7d6ff0` border, `#a99ffb` text). The pill shares
home's `z-index:1000`, so the fullscreen `#start-screen` overlay (z-2000)
covers it exactly like the home button; during play the win/draw text is
canvas-drawn, so the pill stays visible and tappable. State persists under
`ct_sound` (guarded, house pattern). Every sound routes through the single
multi-line `tone()` — the `sndPlace`/`sndPop`/`sndWin`/`sndDraw` wrappers all
call it — so one `if(muted)return;` gate after its signature covers all cues.
Haptics (`buzz`) stay independent of mute, per house precedent. No
container-level pointerdown handler exists, so nothing can swallow the pill.