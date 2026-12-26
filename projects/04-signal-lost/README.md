# Signal Lost

Solo deduction puzzle in one file. Probe cells to learn their grid-distance to hidden emitters; mark and reason until every emitter is located. Every board is generated with a brute-force check that the solution is **unique** — no luck needed. Cadet/Operator/Handler tiers, daily puzzle seeded by date, best-probe records in `localStorage`. Open `index.html`.

## Visuals

Pseudo-3D look (2026-12-27): CSS-only pass — radial gradient backdrop with
vignette over the scanlines, the board is an extruded slab (gradient face,
drop shadow, lit top lip, recessed inner shading), cells get top-lit bevels
and revealed cells sit recessed, emitters glow with a radial pulse, buttons
and the result card get bevel/depth shadows. Render-only — generator,
uniqueness check, tiers, dailies, input, storage, and all layout/touch math
are untouched (no JS changes at all).
