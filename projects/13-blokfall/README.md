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

## Hybrid audit pass (m6, 2026-12-29)
Experience-engine Workflow 2 audit + fixes. **Hold-used deny cue:** pressing Hold (key or
button) when the slot was already used was a silent dead press — now a soft buzz, mirroring
the game's never-silent philosophy. **NEW BEST:** the top-out overlay overwrote `best`
before it could be compared — now captured up front and celebrated ("— NEW BEST!" in the
overlay). **Haptics** (action game — deliberately NO move/rotate buzz to avoid fatigue):
lock 10, hold 8, line clear `[15,30,15]` (tetris-scale `[25,45,25]`), top-out
`[25,45,25]` new best / flat 60. Touch swipe system audited and confirmed solid
(rect-mapped cell thresholds, window-level release, tap-to-rotate).

## Reduced-motion pass (p1, 2026-12-29)
Render-only gating: the line-clear squeeze-fade and additive sparks are
skipped (the white band fade still draws), the full-screen red top-out flash
is suppressed, and the overlay fade-in plus press-scale transitions snap.
7-bag, kicks, hit-testing, scoring and touch input untouched.
