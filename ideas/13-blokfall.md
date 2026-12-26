# Blokfall

**Genre:** falling-block puzzle (stack-clearing)
**One-liner:** the classic well — seven-bag randomizer, hold piece, and a soft "how fast do you want it" ramp.

## Core loop
Tetrominoes fall down a 10×18 well. Rotate, slide, hard-drop. Complete rows vanish and everything above shifts down. Speed grows every 10 lines.

## Controls
- ← / → move, ↓ soft drop, Space hard drop
- ↑ / X rotate clockwise, Z counter-clockwise
- C hold piece
- P pause

## Scoring
1/2/3/4 lines = 40/100/300/1200 × level. Combo +50×combo×level. Soft drop +1/cell, hard drop +2/cell. Best score in `bf_best`.

## Design notes
- 7-bag randomizer (each bag contains all 7 pieces shuffled) — no dry spells.
- Simple wall kicks: try offsets 0, ±1, ±2 on rotation; if none fit, refuse the rotation.
- Spawn collision = game over (with a short "top out" flash).
- Ghost piece shows hard-drop landing spot.
- Next-piece preview (3 deep) + hold slot with one-swap-per-drop rule.

## Offline
Single file, canvas rendering, synthesized SFX (prefix `bf_`), no network.
