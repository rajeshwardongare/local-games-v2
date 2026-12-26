# Combo Canvas

Drawing/enclosure puzzle in one file. Drag a stroke from your home cell; whatever the loop encloses flips to your color. 30 levels, par strokes, 1–3 stars. Open `index.html` — no network, ever.

## Visuals
Pseudo-3D look (2026-12-27): cells are extruded slabs lit from above (`TILE_D` depth —
lit top face, dark bottom extrusion, catch-light lip, seam shade) with soft drop shadows;
gradient board backdrop with a center halo, glowing teal live preview, shadowed stroke,
vignette; beveled buttons and a page gradient. Render-only — grid geometry, stroke/path
handling, enclosure preview math, level generation (seeded RNG order) and scoring are unchanged.
