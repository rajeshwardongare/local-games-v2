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

## Hybrid audit pass (m7, 2026-12-29)
Experience-engine audit (Workflow 2) + haptics pass. Best altitude is now also
persisted when you leave mid-run via the toolbar Menu (previously only `die()`
saved `ss_best`, so a menu exit lost a record run). The crash overlay announces
NEW BEST when the run beats the record, and discrete events buzz: band pass 8,
spark 12, crash `[25,45,25]` on a new best else 60. No buzz on the continuous
hold-to-rise input (fatigue). Render/gesture changes only — physics, collision
order, RNG and storage keys untouched.

## Reduced-motion pass (p2, 2026-12-29)
Render-only gating: star twinkle, arrow-slit pulse and soot-spark dot pulse hold
steady values under `prefers-reduced-motion:reduce`; the climb camera and its
parallax stay (that is the game's motion, not decor). Overlay fade +
press-scale snap. Hold-to-rise physics, band collision/scoring and input
untouched.

## Mobile-perf pass (b4, 2026-12-29) — no change (audited)
Full glow audit: exactly one live `shadowBlur` site — the player ember's glow
(blur 14, one blurred gradient fill per frame, single entity). The trail loop
draws plain alpha arcs (no shadows); sky/mist gradients are per-frame but
few and cheap relative to the blur. Sprite-baking a single moving entity
would add cache machinery for one 14px-radius draw — kept as-is per house
convention. Physics, collision order, camera and input untouched.
