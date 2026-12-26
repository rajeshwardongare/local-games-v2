# Crate Cascade

**Genre:** sokoban (push-the-crates puzzle)
**One-liner:** ten hand-cut cellars; push every crate onto a pressure plate without wedging it in a corner.

## Core loop
Grid warehouse. Push one crate at a time (never pull). All crates on plates → cellar cleared. Undo unlimited, reset per level.

## Controls
Arrows / WASD move & push. U undo, R reset, Enter next (when cleared).

## Scoring
Moves + pushes per level; both shown, best per level in `cc2_best`. Levels unlock in order; a level-select menu.

## Design notes
- 10 hand-authored 10×8 maps — each teaches one idea (corner, hallway, two-crates-cross, S-bend, dead-pit of plates, etc.).
- Levels defined as ASCII strings; `#` wall, `$` crate, `.` plate, `*` crate-on-plate, `@`/`+` player, space floor.
- Undo is a snapshot stack (moves array), no persistence mid-level.

## Offline
Single file, DOM grid (like Signal Lost), synthesized SFX (prefix `cs2_`), no network.
