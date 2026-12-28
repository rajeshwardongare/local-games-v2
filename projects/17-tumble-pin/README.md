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

## Mobile-first pass (m1, 2026-12-29)
- Already natively portrait: 420×600 canvas + a bottom FLIP / LAUNCH / FLIP pad row — no rotate hint needed.
- **Deny cue parity:** the keyboard flipper path already said "Plunge first…"; the pad path now shows the same message in the event strip (touch-first kids were flipping with nothing explaining why the ball wouldn't move).
- **Haptics (guarded `buzz`, brief):** buzz(8) flipper press, buzz(12) plunge/rollover, buzz(10) bumper/slingshot, buzz([20,40,60]) top-arch bonus, buzz(40) ball drained, buzz(90) game over / buzz([25,45,25]) new best.
- Render/audio-only: SEG/BUMP/ROLL geometry, physics, scoring, input routing and storage keys untouched.

## Reduced-motion pass (p2, 2026-12-29)
Render-only gating: the bumpers' idle shimmer holds a steady glow under
`prefers-reduced-motion:reduce`; the brief 300 ms bumper-hit glow stays (short
localized feedback, house call from 05). Overlay fade + press-scale snap.
Ball physics, SEG/BUMP/ROLL geometry, scoring and pad controls untouched.
