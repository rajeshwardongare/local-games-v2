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

## Visuals

Pseudo-3D look (2026-12-27 wave): vignette + backdrop gradient; the board is an
extruded slab with gradient face, lit top lip and faint circuit-grid texture;
cells are recessed bevelled tiles; pipes render as 3D conduits (casing, gradient
barrel, lit lip, dark underside) with shaded junction hubs, and source/sink
endpoints as radial-gradient sockets — energized circuits pulse-glow while
unpowered pipes sit visibly dim. Render-only — rotation, hit-testing, power
flood, par scoring and the daily RNG order are unchanged.

## Storage keys

- `cf_level` — next level (normal).
- `cf_stars` — JSON array of best stars per level.
- `cf_daily_<date>` — best stars on today's seeded puzzle.
- `cf_sound` — mute preference (`"off"` when muted).

## Implementation notes

- **Solvability by construction:** puzzles are spanning trees grown from the source, then scrambled by rotation only — a solution always exists.
- Bitmask pipes: U=1, R=2, D=4, L=8; clockwise rotation is `((m<<1)|(m>>3))&15`.
- One shared `powerFlow()` flood fills both the live board glow and the generator's "already solved?" re-scramble check.
- Win-overlay dismissal sets a `suppressClick` flag so the pointer-down that closes the overlay can't fire a stray tile rotation; overlay button clicks are guarded via `tagName==='BUTTON'`.
- All audio synthesized (rotate click, link chime, win fanfare); every `localStorage` access try/catch-wrapped.

## Hybrid audit pass (m8, 2026-12-29)
Experience-engine audit (Workflow 2) + haptics pass. Persistence was already
sound — progress is per-level stars + `cf_level`, saved on every win, so a
mid-level menu leave loses nothing. The win overlay now announces star
improvement (`· NEW BEST ★N`) — `winLevel` captured `prev` before updating but
said nothing about beating it, in both normal and daily mode. Haptics:
rotate 8 (turn-based puzzle, 16 Sokoban precedent), sink link `[15,30,15]`
once per link event (not per staggered chime), win `[30,50,30]`. Rotation,
hit-testing, power flood, par scoring and the daily RNG order untouched.
L noted, not implemented: taps on non-pipe cells are silent (source/sink/empty
have strong visual affordances; a deny buzz during board exploration would be
noise) and the 13px canvas HUD text gets tight at high move counts on phones
(a font pass risks column collisions — needs visual verification).

## Reduced-motion pass (p4, 2026-12-29)
Render-only gating: the energized-circuit pulse-glow holds a steady value
under `prefers-reduced-motion:reduce`; press-scale snaps. Rotation, hit-testing,
power flood, par scoring and the daily RNG order untouched.

## Mobile-perf pass (b2, 2026-12-29)
Render-only, pixel-equivalent except one quantization noted below: a pipe arm
is a deterministic function of (direction, on, glow colour, pulse step), so
the whole arm — casing + gradient tube + glow + lit lip + dark underside, four
strokes plus a gradient plus a blur — is baked once into an offscreen sprite
and blitted. Up to ~100 powered arms/frame previously blurred live. Glow blur
is quantized to 3 pulse steps (8/11/14 vs 8–14 continuous — ≤1.5px on a soft
halo, imperceptible); every other op is identical, in the same order.
Junction-hub gradients are cached per variant (were created per cell per
frame). Kept live: endpoint halos + ring glows (≤3 endpoints) and ambient
motes. Rotation, hit-testing, power flood, par scoring and daily RNG order
untouched.

## Sound-controls pass (c1, 2026-12-29)
Sound control added (no gameplay/render change): a mute pill joins the
Restart/Menu buttons in the `#playtools` row (so it shows during play, like
its siblings — styled by the existing `#playtools button` rule, ≥44px); state
persists under `cf_sound` (guarded, house pattern). Every sound routes through
the single `tone()` choke point — one `if(muted)return;` gate covers
rotate/link/win/chirp (verified: `audio()` has no callers besides `tone()`).
Haptics (`buzz`) stay independent of mute. The wrap `pointerdown` BUTTON
guard keeps the pill from double-firing a menu action.