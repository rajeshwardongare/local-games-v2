# Tumble Pin

A small hand-drawn pinball table: two flippers, three bumpers, a slingshot pair and
three rollover lights under the top arch. Segment-vs-circle physics (same idea as
Wire Golf), flippers add tangential velocity at contact.

**Play it:** open `index.html` directly in any browser (no server, fully offline).

**Controls:** ← or A = left flipper · → or L = right flipper · hold Space to charge
the plunger, release to plunge. 3 balls per game.

**Scoring:** bumper 100 · slingshot 25 · rollover 50 (first pass each) · lighting all
three rollovers pays +300 and resets them.

**Saved:** best score `tp_best`, sound `tp_sound`.

**Pseudo-3D visuals (2026-12-26):** render-only pass — extruded rails for walls/slings
(dark side face + lit top bevel, 35-zenga style), bumpers as extruded glowing cylinders
with domed sheen and catch-light caps (32-darts style), domed rollover lenses,
bevel-shaded flippers with metal pivot domes, shaded plunger rod with lane depth cues,
radial-shaded ball with a soft moving shadow, and a table-surface gradient + vignette.
No physics, geometry, scoring, RNG or input changes.
