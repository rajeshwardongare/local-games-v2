# Prism Break

Brick breaker: a beam of light, one paddle, and tiers of glass. Fully offline —
open `index.html` directly in any browser.

## Controls
- **← / →** (or **A / D**, or mouse/finger drag) — move the paddle
- **Space** or **tap the canvas** — launch the beam
- **P** — pause / resume

## Rules
- The beam bounces off walls, paddle, and bricks. Where it hits the paddle decides the angle (up to 60° from vertical).
- Bricks are 10 × tier points. From tier 3 on, some bricks take two hits.
- Clearing a tier pays +250 and builds the next one — more rows, tougher bricks, faster beam.
- Falling boosts pay +50 on catch: **W** wide paddle (12s), **S** slow beam (10s), **L** extra life (max 5).
- Three lives. The beam drains when it falls past the paddle.

## Visuals
Pseudo-3D look (2026-12-27 wave): background gradient; bricks drawn as
extruded glass slabs (drop shadow, extruded bottom face for thickness, lit
top lip, side shading, front-face gradient); the paddle is an extruded slab
with a lit lip and soft glow; the beam is a glowing shaded sphere with a
render-only fading trail; boosts fall as glowing shaded orbs; vignette for
depth focus. Render-only — physics, collision, tier scaling and scoring are
unchanged.

## Saved
- `pb_best` — best score
- `pb_sound` — sound preference

## Mobile-first pass (m1, 2026-12-29)
- Already the most mobile-ready of the batch: portrait 420×560 canvas, drag steering that keeps tracking outside the canvas (window `pointermove` while dragging, window-level release — the round-1 fix), tap-to-launch, and a toolbar Pause button for the keyboard-only `P` key.
- **Haptics (guarded `buzz`, brief):** buzz(10) launch/brick break, buzz(8) paddle save, buzz([15,30,15]) boost catch, buzz(40) beam drained, buzz([20,40,60]) tier cleared, buzz(90) game over / buzz([25,45,25]) new best (`nb` captured before `best` updates).
- Render/audio-only: physics, collision, tier scaling, scoring, drop RNG and storage keys untouched.

## Reduced-motion pass (p3, 2026-12-29)
CSS-only gating: the overlay fade-in and press-scale snap under
`prefers-reduced-motion:reduce`. Ball/paddle physics, bricks, boosts and
scoring untouched — everything else in this game is gameplay motion.

## Mobile-perf pass (b2, 2026-12-29)
Render-only, visually equivalent: drops are static per type (colour, shaded
orb gradient, blur 10), so the orb + glow bake once per colour into a 64×64
sprite and blit (the type letter stays live — plain fill). Kept live: paddle
edge glow and ball glow (1 call/frame each). Physics, bricks, boosts,
scoring and storage untouched.