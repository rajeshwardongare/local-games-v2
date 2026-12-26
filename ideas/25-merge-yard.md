# Merge Yard

**Genre:** slide-and-merge puzzle (2048 family)
**One-liner:** four by four tiles, one idea — equal tiles become one bigger tile.

## Core loop
Slide the whole board in one of four directions; every tile travels as far as it can, and equal neighbours merge into their sum. A new 2 (90%) or 4 (10%) spawns after each move. Score is the sum of all merges. Reach 2048 for the win banner (then keep going); game over when the board is full and nothing can merge. Unlimited undo of the last 64 moves.

## Controls
Arrow keys or WASD — slide. Z or the UNDO button — take back a move. Touch: swipe on the board.

## Scoring
Merge sum per move (a 2→4 is +4, a 64→128 is +128…). Best `my_best`; daily yard keeps `my_daily`.

## Design notes
- Compress-and-merge per line, written back in the slide direction; a move only counts if the board actually changed.
- Undo snapshots store board + score; capped at 64 deep.
- Daily mode: FNV-1a hash of the date seeds the spawn PRNG — everyone gets the same spawn sequence.
- Tile pop animation on spawn/merge; colors warm up as values climb.

## Offline
Single file, canvas, synthesized SFX (prefix `my_`), no network.

## Scope
Small. Stretch: 5×5 size toggle, save/restore mid-game board.