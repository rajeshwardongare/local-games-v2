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

## Juice round — batch 6 (2026-12-28)
Render/audio-only feedback pass; trench generation, collision, scoring,
seeded RNG order (dailies stay deterministic) and the dt clamp untouched;
new decorative randomness is `Math.random`-only.
- **Resource warnings:** O₂/lamp meters pulse below threshold; one-shot warn
  toast + throttled (1.5 s) two-tone alarm under 25% O₂, hysteresis-reset.
- **Milestones:** every 100 m toasts with a chime and pops the depth readout.
- **Impact feedback:** rock hits add a trauma-squared screen shake (8 px
  overdraw on full-screen fills) + brief red flash.
- **Death beat:** 700 ms fade-to-black before the overlay, so the loss reads
  instead of snapping; overlay show is guarded (`G.dead` still true).
- All motion gated behind `prefers-reduced-motion`.

## Mobile-first pass (m1, 2026-12-29)
- Drag-steer was already single-pointer with client-px thresholds and window-level release; the lamp already has a toolbar button.
- **Readable toasts on phones:** the 14px canvas toast text now scales up (cached `cvS`, house 01/26 pattern) as the 720px canvas CSS-scales down — "OXYGEN LOW" was ~6.7px on a 360px phone.
- **Haptics (guarded `buzz`, brief):** buzz(10) pickup, buzz(20) wall scrape (0.25 s cooldown throttles), buzz(30) rock hit, buzz(15) 100 m milestone, buzz(8) lamp toggle, buzz(90) death / buzz([25,45,25]) new best (`nb` captured before `best` updates).
- **Rotate hint:** portrait-only footer line for the 720×480 trench view.
- Render/audio-only: trench generation, collision, scoring, seeded-RNG order (dailies deterministic) and storage keys untouched.

## Mobile UX mux (2026-12-30)
Render/input-only pass; trench generation, collision, scoring, seeded-RNG
order (dailies deterministic), drain rates and storage keys untouched.
- **Pause/resume:** toolbar ❚❚ button (44px, in-game only) + `P` key; centered
  PAUSED card with Resume button, tap-outside and `Escape` to resume. Shares the
  G2 help-freeze contract (`helpOpen||paused` rAF gate — dt consumed, no spike
  on close); lamp toggle and canvas drag-steer are frozen while paused and held
  steer keys are dropped on pause so resume is clean.
- **Auto-pause on tab/app blur:** `visibilitychange` pauses mid-dive — phones
  background constantly and O₂ was draining off-screen.
- **Safe areas:** `viewport-fit=cover` + `env(safe-area-inset-*)` padding on
  body, help overlay and rotate hint; `100dvh` fallback after `100vh`.
- **Overlay resilience:** death overlay gets padding + `overflow:auto` so the
  card can never clip on short landscape screens.
- Help overlay documents the pause key; verified in browser (pause freezes
  depth, resume restores control, Menu-from-paused returns cleanly).
- **Narrow-screen guard:** `h1`/`.sub`/`.toolbar` capped at `max-width:96vw`
  with centered text and `overflow-x:hidden` on body. Verified via headless
  iframe probes at 320×568, 360×640, 390×844, 568×320 and 768×1024 —
  `scrollWidth == innerWidth` at every size, no element overflows.

## Mobile-perf pass (b2, 2026-12-29) — no change (audited)
Audited all three `shadowBlur` sites and kept them live: pickup glows are
≤6/frame (only visible bands draw) and each halo carries a per-item animated
alpha — splitting orb and halo into sprites would shift the rim compositing,
not worth it at that entity count; motes are 14 tiny blurs (r ≤ 2.2, blur 8);
the message text shadow is transient (1 call). Snow (64) and drift specks
carry no shadow. Trench generation, collision, scoring, seeded-RNG order and
storage untouched.
