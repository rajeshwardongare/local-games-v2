# Wire Golf

Soft-body golf puzzle in one file. The ball is a Verlet-integrated blob — it deforms, squashes through slots, and sloshes into the cup. 8 hand-built holes, slingshot drag controls, par/stars scoring, `R` to reset. Blueprint-style rendering, synthesized squeaks and thunk physics-feedback audio. Open `index.html`.

## Visuals
Pseudo-3D look (2026-12-27): sky gradient with sun, two receding hill rows, horizon
haze and time-drifting clouds; depth-shaded fairway with mow stripes; wires drawn as
extruded rails; gradient conveyor belts with glowing arrows; shaded flag and cup-recess
shadow; the blob is a radial-gradient sphere with a clipped specular and a cosmetic
ground shadow; vignette for focus. Render-only — verlet physics, cup/stroke logic, hole
layouts and the decor's `Math.random` (never read by gameplay) are unchanged.

## Mobile-first pass (m1, 2026-12-29)
Controls/render-only; verlet physics, cup/stroke logic and scoring untouched.
- **Multi-touch aim robustness**: the drag now tracks one `pointerId` — a second
  finger touching or lifting mid-drag can no longer move the aim or fire the shot
  early (window-level release still matches the aiming pointer only).
- **Hole-in-one celebration**: `HOLE IN ONE!` title + staggered star-pop ceremony
  on the results card (reduced-motion gated).
- **Haptics**: 15ms tick on launch, [20,40,60] on sinking — guarded, never looping.
- **Rotate hint** in portrait on touch devices (the 900×540 course wants landscape).

## Mobile-perf pass (b3, 2026-12-29)
Render-only sprite bake: conveyor arrows (identical triangle fill + glow,
blur 7) are baked once per direction into `arrowSpr` — two 41×42 canvases
total, memoized — and blitted along the belt instead of re-filling each arrow
with `shadowBlur` every frame. The per-conveyor `shadowColor`/`shadowBlur`
set/reset pair goes away with the loop (no live shadow state left to reset).
Physics (Verlet), cup/stroke logic, hole layouts and belt geometry untouched.
