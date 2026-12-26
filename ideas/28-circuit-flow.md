# Circuit Flow

**Genre:** puzzle · circuit (pipe rotation)

**One-liner:** Rotate scrambled wire segments until current flows from the source node to every sink — a "Net/Flow" style connection puzzle with a par-based star rating.

## Core loop

1. A grid (5×5 → 7×7 as levels climb) is generated as a **spanning tree** grown from a central source node — every puzzle is solvable by construction.
2. Tree cells become pipe tiles with 1–4 arms; leaf cells far from the source become **sinks** (2–5 depending on level). All pipes are then randomly rotated (scrambled), with a re-scramble guard so the board never starts already solved.
3. Player **clicks** a pipe to rotate it clockwise, **right-clicks** to rotate counter-clockwise. Fixed tiles: source (gold), sinks (green when powered), empty cells.
4. Power floods from the source through connected arms each move; powered pipes glow bright cyan. When every sink is linked, the level is won.
5. Stars: **3** if moves ≤ par, **2** if ≤ 1.5×par, else **1**. Par = minimum clockwise clicks to undo the scramble (brute-forced per tile). Win → next level (size grows), stars and level progress saved.

## Controls

- **Click / left-click** a pipe — rotate clockwise (moves++).
- **Right-click** a pipe — rotate counter-clockwise.
- **R** — regenerate current level (normal mode only).
- **ESC** — back to menu. **Enter/Space/D** on menu — play normal / daily. Any key on win screen — next level (or menu after daily).

## Scoring

- Per-level stars (1–3) based on moves vs par; best star per level kept in `cf_stars` (JSON array, invalid entries mapped to 0 to preserve indices).
- `cf_level` — next level to play (normal mode).
- `cf_daily_<date>` — best stars earned on today's seeded puzzle (daily mode is level 1, one shot per day).

## Design notes

- **Solvability by construction:** spanning-tree growth guarantees a connected solution; scrambling only rotates, never removes edges.
- **Pure `powerFlow`** is shared by the generator (already-solved check) and the game (live glow), so both see identical rules.
- **Par** uses the same rotation math (`rotMask`) — no separate solver needed.
- Bitmask rotations: U→R→D→L→U via `((m<<1)|(m>>3))&15`; connection test `(myMask&d.bit)&&(nm&d.opp)`.
- Overlay-button click swallowing guarded (`pointerdown` ignores BUTTON targets) + `suppressClick` flag so dismissing the win overlay never fires a stray tile rotation.
- All sound synthesized; `localStorage` every access wrapped in try/catch.

## Offline

Single file, zero network. Date-seeded daily via FNV-1a hash + Mulberry32.

## Scope

~380 lines. Canvas 560×600. Generation is O(n) tree growth + O(n) BFS; flood is O(n) per move — trivial at 7×7.