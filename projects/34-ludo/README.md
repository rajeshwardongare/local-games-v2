# 34 — Ludo (2P / 4P hot-seat)

Classic Indian Ludo on a 15×15 cross board, simplified to a verified **56-cell ring** track. Hot-seat multiplayer: play 2 players (Red vs Cyan, opposite yards) or all 4 (Red, Green, Cyan, Gold).

## Controls

- **Menu:** click ▶ 2 PLAYER or ⚔ 4 PLAYER (or press 1 / 2, Enter, Space).
- **Play:** click the board or press Space/Enter to roll the die. Moves resolve automatically (best-legal-move chooser).
- **Touch:** fully tap-driven — tap the board to roll, tap the menu buttons; no keyboard needed at any point.
- **ESC** returns to the menu. After a game ends, any key/click restarts the same mode.
- 🏠 Launcher home link (icon + label; icon-only pill on phones) top-left on every screen.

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

## Visuals

Pseudo-3D look (2026-12-27 wave): the board is an extruded slab in the circuit-flow idiom
(drop shadow, dark depth edge, gradient face, lit top lip) on a radial table wash, with a
soft vignette drawn under the HUD and die so chrome stays crisp. Yard territories are
tinted gradient panels with lit borders and recessed slot sockets; track and home-column
cells are beveled tiles (lit top edge, bottom/right seam shade) with the original crisp
outlines kept — start cells owner-tinted with a glowing star, home columns ramping tint
toward the centre. The centre diamond gains a gold gradient and a time-based pulsing halo.
Tokens are radial-gradient spheres with contact shadow, lit rim arc and the original dark
silhouette — radius, fan offsets and lerp waypoints untouched. The die is a 3D cube in the
pip-parley idiom (lit top face, dark right face, gradient front, inset radial pips at their
exact coords); a soft team-colour halo plus pulsing hint mark the roll affordance, and the
active player's HUD chip pulses in team colour. Render-only: dice/move/capture/turn logic,
RNG order and input semantics untouched. Mobile: viewport meta added, canvas CSS-scales to
`min(96vw,640px)` with `touch-action:none`, 44px wrapping buttons, min() title.

## Mobile-first pass (m4, 2026-12-29)
- **Haptics** (`navigator.vibrate`, guarded `buzz()`): roll `10`; capture `40`; token release `12`; token home `[15,30,15]`; win `[30,50,30]`.
- Render/controls-only: 56-cell ring, auto-move chooser, RNG order and phase machine untouched. Already fully tap-driven (board tap = roll); near-square board so no rotate hint.

## Reduced-motion pass (p6, 2026-12-29)
- CSS media block: overlay fade-in (`uipFadeIn`) and button press-scale transition snap under `prefers-reduced-motion:reduce`.
- Dice flicker skipped — the committed face shows immediately at roll start (0.55s timing and resolve order unchanged); the centre-diamond decor pulse holds steady (0.75) instead of oscillating.
- Render-only: 56-cell ring, auto-move chooser, capture rules, token lerps, RNG order, phase machine and storage untouched.

## Mobile-perf pass (b2, 2026-12-29)
Render-only, visually equivalent: the safe-cell star glyph + glow (4 cells/frame, blurred ★ text) is memoized per player colour into a 40×40 sprite and blitted. Kept live: the HUD player-name glow and the turn-flash text shadow (1 transient call each). 56-cell ring, auto-move chooser, capture rules, token lerps, RNG order and phase machine untouched.

## Sound-controls pass (c3, 2026-12-29)
Sound control added (no gameplay/render change): a mute pill (♪/🔇 + on/off)
parks bottom-right inside `#stage` — the board frame ends at y=604 of 680 and
the bottom strip is text-free (the roll hint sits bottom-left, the flash
centers); `z-index:5` sits over the z-4 overlay so the pill also works on
menu/results screens; state persists under `ld_sound` (guarded, house
pattern). 34 uses 33's compressed one-line `tone(f,d,t,v,s)` — the gate goes
at its top, covering every sfx (roll, hop, capture, home, win arpeggio,
chirp). Haptics (`buzz`) stay independent of mute, per house precedent. The
container `pointerdown` already guards BUTTON targets, so the pill can't be
swallowed by tap-to-roll.