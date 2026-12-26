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

## Saved
- `my_best` — best score (free play)
- `my_daily` — best score (daily)
- `my_sound` — sound preference