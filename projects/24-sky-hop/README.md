# Sky Hop

Endless vertical jumper: a hoppy ember bounces up a stack of platforms until it
misses one. Fully offline — open `index.html` directly in any browser.

## Controls
- **← / →** (or **A / D**) — steer left / right
- **Touch:** press and hold the left or right half of the canvas

## Rules
- The ember bounces automatically off platforms; you only steer.
- Platform kinds: **solid** (green), **drifting** (blue — slides sideways, wraps),
  and **brittle** (brown — crumbles when you land, and you fall through).
- The screen wraps left/right; the camera scrolls up as you climb.
- Fall below the bottom of the screen and the run ends.

## Modes
- **Play** — random platforms each run.
- **Daily Hop** — platforms are seeded from today's date, so everyone gets the
  same layout. Its own best score is kept.

## Visuals
Pseudo-3D look (2026-12-27 wave): sky gradient with three parallax star
layers and drifting cloud bands; platforms are extruded slabs (`PLAT_D`
depth) with drop shadows, lit top lips and side shading via a `shade()`
helper; the ember is a glowing radial-gradient sphere with a contact shadow;
vignette for depth focus. Render-only — physics, platform spawning (including
the daily seed) and touch steering are unchanged.

## Saved
- `sh_best` — best altitude (free play)
- `sh_daily` — best altitude (daily)
- `sh_sound` — sound preference

## Hybrid audit pass (m8, 2026-12-29)
Experience-engine audit (Workflow 2) + haptics pass. **Bug fix:** the mile
chime + "N m!" event fired on *every meter* gained past a hundred, not every
100 m (`m>lastMile` with `lastMile=m-m%100` never advanced between hundreds) —
now fires on milestone crossing only. Best altitude is now also persisted when
you leave mid-run via the toolbar Menu (previously only the fall handler
saved). The "You fell" overlay announces NEW BEST (captured before the best
updates). Haptics: crumble 30, mile `[15,30,15]`, fall `[25,45,25]` new-best
vs 60; no per-bounce buzz (the ember bounces ~1×/s — metronome fatigue).
Physics, spawning (incl. the daily seed) and touch steering untouched. L
noted: any-finger pointerup clears steering (same multi-touch class as 18).

## Reduced-motion pass (p3, 2026-12-29)
CSS-only gating: the overlay fade-in and press-scale snap under
`prefers-reduced-motion:reduce`. The cloud/star parallax is climb-camera-linked
and stays (house call from 18); platform drift/crumble and physics untouched.

## Mobile-perf pass (b4, 2026-12-29) — no change (audited)
Full glow audit: exactly one live `shadowBlur` site — the player ember's glow
(blur 14, one blurred gradient fill per frame, single entity; sibling pattern
to 18's kept ember). Platform slabs use plain drop-shadow-free lips and
`shade()` fills; sky gradient is one per-frame creation. Sprite-baking a
single moving entity would add cache machinery for one draw — kept as-is per
house convention. Physics, platform spawning (incl. the daily seed) and touch
steering untouched.