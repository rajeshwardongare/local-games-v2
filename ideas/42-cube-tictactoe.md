# 42 - Cube Tic Tac Toe (3D, two players)

## Pitch
Classic tic tac toe grown into three dimensions: a 3×3×3 cube of cells where two
players (hot-seat) take turns claiming cells. First to align **three in a row**
wins — along rows, columns, pillars, or any diagonal through space. Converted
from a C++ console-program prompt into our single-file, mobile-friendly HTML
house style with the pseudo-3D extruded-slab look.

## Board & winning lines
- 3×3×3 grid (27 cells), coordinates (x, y, z) each 0–2.
- **All 49 winning lines** are generated programmatically (not hard-coded):
  for every cell treated as a line's midpoint, every one of the 13 nonzero
  direction vectors (dx,dy,dz ∈ {-1,0,1}³) whose two endpoints also lie in the
  grid forms exactly one line — 27 axis lines + 12 face diagonals + 4 space
  diagonals + 6 more diagonal families = 49. Each line has exactly one
  midpoint, so enumeration never double-counts.

## Gameplay flow (mirrors the C++ prompt)
1. Start screen: Player 1 chooses marker **X or O**; Player 2 gets the other.
2. Players alternate tapping any empty cell (any of the three layers).
3. The board redraws after every move showing all three layers.
4. Invalid taps (occupied cell) are ignored with a soft buzz — no crash.
5. Win → the winning triple glows and a banner announces the winner.
   Board full → "It's a draw!".
6. **Restart** always available; **Undo** pops the last move (kid-friendly).

## Controls
- **Tap/click** a cell on any layer to place your mark.
- Hit-testing maps pointer coords through `getBoundingClientRect()` ×
  canvas/rect ratio (canvas is CSS-scaled on phones).
- Buttons: Undo ↩, Restart ↻, plus the standard 🏠 launcher pill.

## Visuals (pseudo-3D house style)
- Three layers drawn as **extruded slabs** (lit top lip, dark side face,
  gradient front), stacked top-to-bottom with a small oblique offset so the
  cube reads as 3D — same `shade()`/gradient idiom as the 3D games.
- Marks drawn as bold X strokes and O rings with a soft drop shadow.
- Winning line: pulsing golden glow across the three cells + light beam.
- Meadow-dark backdrop with vignette, matching collection aesthetics.

## Scope
- Single HTML file, canvas rendering, ~700–800 lines
- Two-player hot-seat → launcher card carries the `data-mp="1"` MP badge
- Mobile: responsive canvas (`min(96vw, 640px)`), 44px+ buttons, flex-wrap HUD

## Status
`built` — implemented + headless-tested (49-line enumeration, win detection on
every line family, draw detection, undo, occupied-cell rejection).