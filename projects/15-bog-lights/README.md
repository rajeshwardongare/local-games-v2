# Bog Lights

Hex-grid minesweeper on a moonlit bog. Lantern numbers count the will-o'-the-wisps
in the six surrounding hexes. Reveal every safe hex to cross; the first step is
always safe and opens a region. Tonight's bog is seeded from the date, so it is the
same bog for everyone.

**Play it:** open `index.html` directly in any browser (no server, fully offline).

**Controls:** left-click reveal · right-click flag · "Flag mode" button for touch ·
no question marks, flags only.

**Sizes:** Small radius 3 (37 hexes, 5 wisps) · Medium 4 (61, 10) · Large 5 (91, 16).

## Visuals
Pseudo-3D look (2026-12-27): night-bog gradient backdrop with drifting mist
layers, distant wisp glows and reed silhouettes; hex tiles are extruded with
lit top faces and catch-light rims (revealed cells read sunken); flags and
wisps glow via `shadowBlur`, plus a vignette and win/lose flash. Decor uses
`Math.random` only. Render-only — hex geometry, picking, mine placement,
safe-first-click, flood fill, daily seeding, scoring and storage unchanged.

**Saved:** best time per size in `bl_best` (JSON), sound `bl_sound`.

## Hybrid audit pass (m6, 2026-12-29)
Experience-engine Workflow 2 audit + fixes. **Haptics:** reveal 8 (one tick per gesture,
not per flooded cell), flag 10, death flat 60, win `[25,45,25]` — a new best time gets
`[30,50,30]` and the overlay now says "— NEW BEST!" (the old overlay always read
"Best for this size", hiding the achievement). Audit confirmed the touch story is
complete: first-click safety, Flag-mode toggle, right-click flag, rect-mapped hex
picking.

## Reduced-motion pass (p2, 2026-12-29)
Render-only gating: under `prefers-reduced-motion:reduce` the lose flash +
expanding ring and the win flash + rising spark lights are skipped — the
overlay and SFX still carry the outcome — and the overlay fade-in snaps.
Hex geometry, picking, mine placement, flood fill, daily seeding and storage
untouched.

## Mobile-perf pass (b1, 2026-12-29)
Render-only, visually equivalent: the per-frame cell-decor glows become
pre-rendered sprites with the same draw ops baked in — flag cells (radial
lantern gradient + blurred ⚑) and mine cells (radial wisp gradient + blurred
✦) each get one cached sprite, and number glows (the most numerous blurred
draws, one per revealed adjacency) are memoized per (number, font size).
Kept as-is: the 8 tiny wisp blurs (animated fill alpha) and mist/reed/spark
fills (no shadow). Hex geometry, picking, mine placement, flood fill, daily
seeding and storage untouched.
