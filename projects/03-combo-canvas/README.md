# Combo Canvas

Drawing/enclosure puzzle in one file. Drag a stroke from your home cell; whatever the loop encloses flips to your color. 30 levels, par strokes, 1–3 stars. Open `index.html` — no network, ever.

## Visuals
Pseudo-3D look (2026-12-27): cells are extruded slabs lit from above (`TILE_D` depth —
lit top face, dark bottom extrusion, catch-light lip, seam shade) with soft drop shadows;
gradient board backdrop with a center halo, glowing teal live preview, shadowed stroke,
vignette; beveled buttons and a page gradient. Render-only — grid geometry, stroke/path
handling, enclosure preview math, level generation (seeded RNG order) and scoring are unchanged.

## Juice round — batch 6 (2026-12-28)
Render-only feedback pass; capture rules, enclosure math, seeded level generation and
star scoring unchanged; spark randomness is `Math.random`-only, capped (120).
- **Capture stagger:** claimed tiles keep their enemy face until a distance-based flip
  moment (35 ms/cell from the stroke start, capped 420 ms), then pop-scale in with teal
  sparks — a temporary rAF loop runs only while the anim is alive (the game is event-driven).
  State commits instantly as before; only the visual replay is deferred.
- **Star ceremony:** results stars pop in staggered (CSS keyframes); clearing at or under
  par titles the card `PERFECT` in teal.
- All motion gated behind `prefers-reduced-motion`.

## Mobile-perf pass (b4, 2026-12-29)
Render-only sprite bake: the live enclosure preview (teal wash + blurred rim
stroke, blur 12) is drawn per preview cell — an enclosure can span dozens of
cells, each re-rasterizing its glow every frame. The wash+stroke pair bakes
once per cell size (`previewSpr`, keyed on `w|rad`; `w = s−6` varies by level,
`rad` is 8), and the preview block is now a single blit. Tile faces, capture
stagger pops, home rings, stroke and enclosure math untouched.
