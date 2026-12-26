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
