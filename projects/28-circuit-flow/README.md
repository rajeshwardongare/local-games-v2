# Circuit Flow

Pipe-rotation connection puzzle (game 28). Rotate scrambled wires so current flows from the gold source node to every green sink.

## Controls

- **Left-click** a pipe — rotate clockwise.
- **Right-click** a pipe — rotate counter-clockwise.
- **R** — regenerate the current level (normal mode).
- **ESC** — menu · **Enter/Space** play · **D** daily (menu) · any key advances after a win.

## Rules

- Grid sizes grow with level: 5×5 (levels 1–3), 6×6 (4–6), 7×7 (7+).
- 2–5 sinks per board (grows with level); source is fixed at center.
- Win when every sink is powered. Stars: 3 if moves ≤ par, 2 if ≤ 1.5×par, else 1.
- Par is the minimum number of clockwise clicks to unscramble (computed per tile).

## Storage keys

- `cf_level` — next level (normal).
- `cf_stars` — JSON array of best stars per level.
- `cf_daily_<date>` — best stars on today's seeded puzzle.

## Implementation notes

- **Solvability by construction:** puzzles are spanning trees grown from the source, then scrambled by rotation only — a solution always exists.
- Bitmask pipes: U=1, R=2, D=4, L=8; clockwise rotation is `((m<<1)|(m>>3))&15`.
- One shared `powerFlow()` flood fills both the live board glow and the generator's "already solved?" re-scramble check.
- Win-overlay dismissal sets a `suppressClick` flag so the pointer-down that closes the overlay can't fire a stray tile rotation; overlay button clicks are guarded via `tagName==='BUTTON'`.
- All audio synthesized (rotate click, link chime, win fanfare); every `localStorage` access try/catch-wrapped.