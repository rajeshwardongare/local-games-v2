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