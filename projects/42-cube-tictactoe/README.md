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
- Single HTML file, canvas 640×720, ~600 lines, zero dependencies
- Shared guarded AudioContext (place/win/draw tones)
- No persistence needed (hot-seat sessions)
- `window.__ttt` debug hook exposes board/lines/moves for headless testing

## Status
- **Type**: Strategy / board game (2-player hot-seat)
- **Age Range**: 6+ (all ages with help)
- **Skills**: spatial reasoning, planning, 3D visualization
- **Scope**: Medium
- **Verification**: headless-tested (49-line count, win on every line family,
  draw, undo, occupied-cell rejection); browser playtest pending