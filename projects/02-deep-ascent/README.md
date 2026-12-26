# Deep Ascent — descend the unnamed trench

Open `index.html` directly. One file, fully offline, no assets or network.

## Premise
An infinite procedurally-generated trench. You have an oxygen supply,
a hull, and a lamp — all three can end the run. Depth in metres is the
score; the trench narrows the deeper you go.

## How to play
- Arrows / WASD to thrust. Water has inertia and a slight sink; `↓`
  descends faster and riskier.
- `L` toggles the lamp. Lamp off ≈ 3 m visibility; on ≈ 17 m scaled by
  battery. The screen literally goes dark outside that radius.
- Pickups scattered along the trench:
  - **air pockets** (cyan) +20 O₂ — O₂ drains steadily, so you must keep moving down
  - **lantern cells** (gold) +35 lamp battery
  - **scrap patches** (orange) +18 hull
- Rock hits bounce you off and cost 14 hull (with a short collision
  cooldown so scraping a wall grinds instead of shredding).
- Every dive is seeded; **Daily trench** gives everyone the same trench
  for the day.

## Design notes
- Walls are pure functions of world depth — layered sines with a
  seed-derived phase offset — so the trench is infinite with zero memory:
  any depth band can be re-evaluated exactly, anywhere, anytime.
- Item bands are cached per run (`bandCache`), so grabbed pickups stay
  grabbed; new runs re-seed the cache.
- Darkness is a radial gradient painted over the world — cheap and it
  makes the lamp a real resource instead of a cosmetic.
- Best depth persists in `localStorage` (`da_best`); SFX toggle `da_sound`.

## Ideas if extended
Pressure crush past 2 km, current pushes, a sonar ping that briefly
reveals the map at battery cost.

## Pseudo-3D visuals (2026-12-26)
Render-only depth pass — trench generation, collision, scoring, seeded RNG,
and the dt clamp are untouched; all new decorative randomness is
`Math.random`-only.
- **Parallax trench walls:** two receding rock layers behind the play wall
  sample the same pure `wallXs()` at 0.5×/0.72× camera speed, inset inward so
  they peek through the trench gap; near walls keep the exact collision
  geometry plus a graded fill and a lamp-lit rim edge.
- **Water & light:** depth-graded water column (black → indigo → abyssal
  violet per the design doc); surface light shafts sway and fade out by
  ~260 m; marine snow (back/front passes) and bioluminescent motes below
  ~120 m scale size/alpha/speed per-particle z.
- **Volume:** rocks, pickups, and the vessel get drop shadows + lit radial
  gradients (drawn radii/footprints unchanged — hitboxes stay honest); the
  lamp-punch radius formula is untouched, only its colour follows the depth
  grade; a vignette deepens with depth for tunnel vision.
- **UI chrome (CSS only):** meter fills get gradients + glow; canvas and
  title get a soft cyan glow.
