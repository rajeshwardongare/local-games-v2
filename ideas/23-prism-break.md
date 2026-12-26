# Prism Break

**Genre:** brick breaker
**One-liner:** a beam of light, one paddle, and tiers of glass that shatter on contact.

## Core loop
Launch the prism beam from the paddle and bounce it off walls, paddle, and bricks. Each brick is 10 × tier points; tougher bricks need two hits. Clearing a tier pays +250 and starts the next — more rows, tougher bricks, faster beam. Three lives; the beam drains when it falls past the paddle. Falling boosts (wide paddle, slow beam, extra life) pay +50 on catch.

## Controls
← / → or A / D — move the paddle (mouse or finger drag works too). Space or tap — launch. P — pause.

## Scoring
Brick 10 × tier · boost catch +50 · tier clear +250. Best in `pb_best`.

## Design notes
- Beam speed = 240 + 20/tier, +12 per 10 bricks broken, capped at 420.
- Substepped motion with closest-point reflection so the beam never tunnels through bricks or the paddle.
- Paddle reflection angles by hit offset (up to 60° from vertical), so placement matters.
- Boosts fall at 130 px/s; wide/slow timers stack by refresh, never double-scale.

## Offline
Single file, canvas, synthesized SFX (prefix `pb_`), no network.

## Scope
Small–Medium. Stretch: multi-ball boost, laser paddle, per-tier bests.