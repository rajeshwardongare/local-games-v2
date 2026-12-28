# Verdant — garden tower defense

Open `index.html` directly. One file, fully offline, no assets or network.

## Premise
Blight crawls the dirt path toward the last gate of your garden. Plant
defences on the grass, survive 20 waves across 4 hand-built maps.

## How to play
- Pick a map on the menu (star rating = leftover lives at the end).
- Click a plant button in the tray, then click a grass tile to plant it:
  - **Thorn (40☀)** — fast single-target arrows, long range.
  - **Spore (70☀)** — slow lobbed pods that splash an area. Best vs swarm.
  - **Snare (45☀)** — no damage; aura slows walkers inside its ring. Stacks hard with Thorn.
  - **Fern (30☀)** — generates sun over time. Pay for it early.
- Click a placed plant to **upgrade** (2 extra levels, cost scales) or **sell** (70% refund).
- Right-click-free design: the tray toggles off when you click the same button again.
- Between waves you get 15s of prep. `Enter` or "Start next wave" begins it early and
  you keep the remaining seconds ×1 as bonus sun.
- `Space` pauses. Flyers (purple) ignore the path and the snares — keep Thorns/Spores for them.

## Design notes
- Fixed 768×448 canvas on a 24×14 grid; maps are waypoint lists on the same grid,
  path cells marked so towers can't be dropped on them.
- Enemy scaling: `hp × (1 + 0.15·(wave−1)) × (1 + 0.4·mapIndex)`; waves 10 and 20
  include bosses (6 armor — Spore splash still lands 1 minimum per tick).
- Targeting is furthest-along-the-path, which makes snare + thorn chokepoint
  placement the core strategy.
- Stars (1–3 per map, by leftover lives) persist in `localStorage` (`vd_stars`).
- SFX are Web Audio oscillators (`vd_sound` toggle).

## Ideas if extended
More maps, a fifth tower (chain lightning vine), enemy speed-up waves,
endless mode past wave 20.

## Mobile-first pass (m1, 2026-12-29)
Controls/render-only; grid, pathing, hit areas, targeting, economy and
persistence untouched.
- **Deny cues for silent dead ends**: tapping a path tile, an occupied tile or
  a plant you can't afford used to do nothing — now a soft refusal thud +
  one-line explanation in the info strip ("The blight walks there — pick
  grass." / "Not enough sun — ferns grow it."), auto-cleared after 1.5 s.
- **Haptics**: 10ms on planting, 50ms on a leak, [20,40,20] on wave clear,
  win/lose stingers — guarded, never looping.
- **Rotate hint** in portrait on touch devices (the 768×448 garden reads
  better in landscape).

## Pseudo-3D visuals
Render-only depth pass (house style: light from upper-left, like Zenga/Darts/
Space Invaders pilots). Grass tiles get a subtle bevel grid; the dirt path reads
as a sunken track (dark inner top/left walls, lit inner bottom/right walls, worn
rut along the waypoints); towers sit on extruded dirt mounds with ground shadows
and dome-shaded bodies; enemies and projectiles cast drop shadows (flyers cast a
farther, softer one — they're airborne); two slow cloud-shadow layers drift over
the map as a parallax backdrop, and a light vignette frames the garden. The
static ground is baked once per map into an offscreen canvas and blitted each
frame. Decorative texture (pebbles, tufts) uses `Math.random` only. No gameplay,
grid, pathing, hit-area, RNG-order or state change — `update()`, input and
persistence are untouched.

## Reduced-motion pass (p1, 2026-12-29)
Render-only gating: the overlay fade-in is disabled, and the two parallax
cloud-shadow layers freeze in place (drift and sway both key off the clock,
which a reduced-motion `RM` const zeroes). Grid, pathing, hit areas,
targeting, economy and persistence untouched.
