# Graze

A turtle-snake nibbles glowing weeds in a 24×18 meadow. Every fifth weed the safe
rectangle shrinks one cell from a random side — a shimmering fence warns you two
seconds before it closes. Walls, your own body, and the closing fence kill.

**Play it:** open `index.html` directly in any browser (no server, fully offline).

**Controls:** arrows or WASD steer (no reversing) · Enter restarts · Esc menu.

**Scoring:** weed = 10 + number of shrinks so far (smaller meadow = more per weed).
Speed: 8 ticks/s, +0.5 per shrink, capped at 14.

## Visuals
Pseudo-3D look (2026-12-27): dusk-pasture gradient backdrop with drifting cloud
haze and distant bushes; the meadow is a graded slab with checker tiles, grass
tufts and a cast shadow, the fence gains lit posts and rail shading (the warning
line and its 2 s shimmer stay exactly where gameplay puts them); snake and weed
get radial-gradient volume, rim light and drop shadows; vignette for focus.
Render-only — grid geometry, movement, shrink timing, daily seed and touch
steering are unchanged.

**Saved:** best score `gr_best`, longest weed run `gr_weeds`, sound `gr_sound`.
Today's meadow is seeded from the date (`hashStr("graze:"+date)`) — everyone gets the
same fence order.

## Mobile-first pass (m1, 2026-12-29)
- Drag-steer was already mobile-solid (threshold in *screen* px via the canvas rect, one-cell chainable swipes, window-level `pointerup`/`pointercancel`, `touch-action:none`, canvas capped by `128vh`) — this pass adds feel only.
- **Haptics (guarded `buzz`, brief):** buzz(10) weed eaten, buzz([15,30,15]) fence-warning shimmer, buzz(40) fence closes, buzz(90) death / buzz([25,45,25]) new best (captured before `best` updates).
- **Rotate hint:** portrait-only footer line (the 4:3 meadow gets narrow in portrait; swipe threshold shrinks with it).
- Render/audio-only: grid, movement, shrink order, daily seed (`Math.random` never touches the seeded rng) and storage keys untouched.

## Reduced-motion pass (p2, 2026-12-29)
Render-only gating: the fence-warning shimmer pulsed at roughly 8 Hz — under
`prefers-reduced-motion:reduce` it now holds a steady alpha, and the weed wobble
radius stops oscillating; the overlay fade-in and press-scale snap. Grid,
movement, shrink order, daily seed and storage keys untouched.

## Mobile-perf pass (b4, 2026-12-29)
Render-only sprite bake: the snake redraws every segment every frame — a
radial gradient per segment plus a blurred glow on the head, for up to ~30
segments. Segments sit on grid cells with no interpolation, so head (r=10,
glow blur 10) and body (r=8.5) bake once into two `segSpr` sprites: contact
shadow + gradient sphere + highlight arc, head glow wrapped in save/restore
exactly as before. The tail→head draw order is unchanged; the eyes stay live
draws (two plain arcs, direction-dependent). Weed gradients (1/frame) and the
fence kept as-is. Grid, movement, shrink order, daily seed and storage keys
untouched.
