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