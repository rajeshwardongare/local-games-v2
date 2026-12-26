# Spire Sprint

One-button ascent: an ember climbs the inside of a ruined spire. Hold to burn
upward, release to fall, and thread the arrow-slit gap in each stone band. Bands get
tighter gaps the higher you climb; collect the sparks in the gaps for +5.

**Play it:** open `index.html` directly in any browser (no server, fully offline).

**Controls:** hold Space or the mouse/finger to rise; release to fall. Enter restarts
after a crash.

**Scoring:** altitude = courses (bands passed); sparks add +5 each to the score line.

**Saved:** best altitude `ss_best`, sound `ss_sound`.

## Visuals
Pseudo-3D look (2026-12-27): altitude-shifted sky gradient (warm spire dusk →
violet → deep space) with parallax mist bands and fading-in star layers; spire
walls get depth shading and scrolling masonry seams; stone bands are extruded
slabs with drop shadows, lit top lips and slit glow spill; the ember is a
radial-gradient sphere with drop shadow; vignette for focus. Render-only —
hold-to-rise physics, band collision/scoring, camera and input are unchanged.
