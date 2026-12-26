# 34 — Ludo

**One-liner:** Four-token race around a verified 56-cell pinwheel track — roll a 6 to release, capture rivals on their start squares, first player to bring all four tokens home wins. Hot-seat for 2 or 4 players.

## Geometry (simplified Indian-Ludo cross — documented deviation)
- 15×15 grid, cell 36px, canvas 640×680. Four 6×6 corner yards: P0 red top-left, P1 green top-right, P2 cyan bottom-right, P3 gold bottom-left.
- **Track = the boundary cycle of the cross shape**: 56 cells (4 arms × 14), one closed ring, every step orthogonally adjacent — coordinates enumerated and adjacency/closure hand-verified before coding (the arm-end middle cells `(7,0),(14,7),(7,14),(0,7)` are kept *as* ring cells; this is the simplification vs the canonical 52-cell board).
- **Starts** are 14 apart on the ring: P0 `(6,0)`, P1 `(14,6)`, P2 `(8,14)`, P3 `(0,8)` — each adjacent to its own yard, pinwheel order.
- **Home columns** (6 cells each, leading to the center finish `(7,7)`):
  - P0: `(7,1)→(7,6)` (enter from ring `(6,1)`)
  - P1: `(13,7)→(8,7)` (enter from ring `(13,6)`)
  - P2: `(7,13)→(7,8)` (enter from ring `(8,13)`)
  - P3: `(1,7)→(6,7)` (enter from ring `(1,8)`)
  - Each entry cell's ring neighbor is exactly the first home cell; each last home cell is adjacent to `(7,7)`. Verified.
- Token progress: `0..55` = ring cells (relative to start), `56..61` = home column, `62` = home (finish). Total 63 steps from release.

## Core loop
1. Current player rolls one die (click / Space). A **6 releases** a token from its yard (or moves any token).
2. Legal moves: tokens not home where `progress + dice ≤ 62`. Entering the home column from ring progress 55 never overshoots (55+6=61 ≤ 62), but inside the column the **exact-roll rule** applies to reach finish 62 (progress 59 needs dice ≤ 3, etc.) — classic Ludo behaviour.
3. **Capture:** landing on a ring cell occupied by a rival token sends *that* token back to its yard (progress −1). Landing on your own start cell is safe.
4. **Safe cells:** the four start cells (ring indices 0, 14, 28, 42) — tokens there cannot be captured.
5. Roll of 6 → extra roll (same player). No legal move → turn passes (flash 'NO MOVE').
6. All 4 tokens at progress 62 → that player wins; tally saved.

## Controls
- **Click / Space / Enter** — roll on your turn.
- **Menu:** `1`/Enter — 2-player; `2` — 4-player hot-seat; ESC — menu.
- Token selection is automatic: the game picks the legal move that (a) captures if possible, (b) otherwise releases on a 6, (c) otherwise advances the furthest-along token. One click, no fiddly token picking — hot-seat friendly.

## Scoring & persistence
- Win = all four tokens home. Storage: `ludo_w0..ludo_w3` (guarded `loadNum`), shown on HUD and results.

## Design notes
- Dice from `Math.random` (pure chance). Turn phases: `idle → roll → move → idle` with a 0.45s hop animation (lerp like Snakes & Ladders).
- Auto-move chooser keeps hot-seat fast: capture > release > furthest token; ties broken by lowest index.
- No soft-locks: every roll ends in a move, a pass, or a win; 6-re-roll is bounded by the move legality check.
- Guarded storage, clamped dt, wrap `pointerdown` guards BUTTON/A, synthesized audio (roll, hop, capture sting, home chime, win arpeggio).

## Offline
Single-file `projects/34-ludo/index.html`; no network, no assets.

## Scope
~500 lines, 3 chunks. Stretch: manual token picking (skip — auto-move is the hot-seat-friendly choice).