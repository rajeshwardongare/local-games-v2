# Blokfall

The classic falling-block well: seven-bag pieces, hold slot, ghost block, and a speed
ramp every ten lines.

**Play it:** open `index.html` directly in any browser (no server, fully offline).

**Controls:** ← / → move · ↓ soft drop (+1/cell) · Space hard drop (+2/cell) ·
↑ or X rotate CW · Z rotate CCW · C hold piece · P pause · Enter restarts.

**Scoring:** 1/2/3/4 lines = 40/100/300/1200 × level; consecutive-clear combos add
50 × combo × level.

**Saved:** best score in `bf_best`, sound toggle in `bf_sound`.

**Pseudo-3D visuals (render-only):** falling and settled cells are Zenga-style extruded
cubes (lit top face, shaded right side, gradient front, catch-light); the well is a recessed
box with inset side-wall shading; the ghost piece is a hollow outline; line clears squeeze-fade
with a white depth flash and additive sparks (Math.random only). Gameplay — 7-bag, kicks,
hit-testing, scoring, touch swipes — is untouched.
