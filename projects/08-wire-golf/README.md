# Wire Golf

Soft-body golf puzzle in one file. The ball is a Verlet-integrated blob — it deforms, squashes through slots, and sloshes into the cup. 8 hand-built holes, slingshot drag controls, par/stars scoring, `R` to reset. Blueprint-style rendering, synthesized squeaks and thunk physics-feedback audio. Open `index.html`.

## Visuals
Pseudo-3D look (2026-12-27): sky gradient with sun, two receding hill rows, horizon
haze and time-drifting clouds; depth-shaded fairway with mow stripes; wires drawn as
extruded rails; gradient conveyor belts with glowing arrows; shaded flag and cup-recess
shadow; the blob is a radial-gradient sphere with a clipped specular and a cosmetic
ground shadow; vignette for focus. Render-only — verlet physics, cup/stroke logic, hole
layouts and the decor's `Math.random` (never read by gameplay) are unchanged.
