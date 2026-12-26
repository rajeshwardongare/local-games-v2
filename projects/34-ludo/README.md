# 34 — Ludo (2P / 4P hot-seat)

Classic Indian Ludo on a 15×15 cross board, simplified to a verified **56-cell ring** track. Hot-seat multiplayer: play 2 players (Red vs Cyan, opposite yards) or all 4 (Red, Green, Cyan, Gold).

## Controls

- **Menu:** click ▶ 2 PLAYER or ⚔ 4 PLAYER (or press 1 / 2, Enter, Space).
- **Play:** click the board or press Space/Enter to roll the die. Moves resolve automatically (best-legal-move chooser).
- **ESC** returns to the menu. After a game ends, any key/click restarts the same mode.
- **← Back to Launcher** top-left on every screen.

## Rules

- Each player has 4 tokens in their yard. Roll a **6** to release a token onto its start cell.
- A 6 grants an extra roll. Tokens advance around the 56-cell ring (each player's start is 14 cells apart), then into their 6-cell home column, then finish at the centre.
- **Exact roll to finish:** inside the home column you need the exact number to land on finish (progress 62); overshoots are refused. Entering the column from ring progress 55 never overshoots.
- **Capture:** landing on a rival ring token sends it back to its yard — except on **safe cells** (the four start cells), where tokens coexist.
- **Win:** all 4 of your tokens reach finish. Wins persist per player (`ludo_w0`…`ludo_w3`).
- Auto-move priority: capture > release on a 6 > furthest-along token. No legal move → "NO MOVE" and the turn passes.

## Board geometry (verified)

The ring is the boundary cycle of the cross: 4 arms × 14 cells including the arm-end middle cells `(7,0)`, `(14,7)`, `(7,14)`, `(0,7)` — every step is orthogonally adjacent and the loop closes (55→0). Starts at ring indices 0/14/28/42, each adjacent to its own yard. Each 6-cell home column enters from the relative-55 ring cell and ends adjacent to the centre `(7,7)`.

## Implementation notes

- Single-file HTML5 canvas game, no build step, no network. Web Audio synthesized SFX only.
- Progress model per token: `-1` yard, `0–55` ring-relative, `56–61` home column, `62` finish.
- Dice use `Math.random` (chance game — no daily seed needed).
- Phase machine: `idle → roll (0.55s flicker) → hold (0.45s) → idle/turn-pass`; `wait (0.7s)` for refused moves. All paths terminate in idle/over — no soft-locks.
- `requestAnimationFrame` loop with clamped dt (`Math.min(0.05, Math.max(0, …))`) — tab-return safe.
- Storage via guarded `loadNum`/`saveNum` (try/catch + type/finite validation).
- Container `pointerdown` guards `BUTTON`/`A` targets so the launcher link isn't swallowed.
- Tokens sharing a cell fan out with diagonal offsets; home-finished tokens get a gold ring.