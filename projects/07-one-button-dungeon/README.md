# One-Button Dungeon

Minimal turn-based roguelike in one file. Space = attack/continue, D = defend, I = item, F = flee. 14 seeded floors per run; replay any seed to master the exact same dungeon. Autosaves every action to `localStorage`. Open `index.html`.

## Visuals
Pseudo-3D look (2026-12-27): candlelit paper backdrop (radial gradient), flickering torch glows and edge vignette via `pointer-events:none` page overlays, extruded button slabs with press-down depth, and beveled statbar/log cards. CSS-only — render-only: state machine, combat math, seeded rng order, save/repair and input wiring are unchanged.

## Hybrid audit pass (m5, 2026-12-29)
Experience-engine Workflow 2 audit + fixes. **Damage feedback (was H):** hits were log-only — one red line among ten scrolling lines, easy to miss on a phone while dying; the HP readout now flashes red (CSS animation, class-retrigger idiom, reduced-motion guarded). **Haptics** (turn-based, so per-action is safe): attack 10, being hit 25, foe downed 15, item use 8 (only when an item exists — the deny path stays silent + log cue), run end [25,45,25] win / 60 death. Already-strong deny coverage (boss-flee / no-items / bomb-out-of-combat all log + re-render), heavy-attack telegraph, per-action autosave. Known oddity noted, NOT touched (state): `defend()` double-increments the display-only `run.turn` counter, and a bomb used out of combat is still consumed (the crush message is the deny).
