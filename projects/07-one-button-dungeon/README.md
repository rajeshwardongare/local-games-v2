# One-Button Dungeon

Minimal turn-based roguelike in one file. Space = attack/continue, D = defend, I = item, F = flee. 14 seeded floors per run; replay any seed to master the exact same dungeon. Autosaves every action to `localStorage`. Open `index.html`.

## Visuals
Pseudo-3D look (2026-12-27): candlelit paper backdrop (radial gradient), flickering torch glows and edge vignette via `pointer-events:none` page overlays, extruded button slabs with press-down depth, and beveled statbar/log cards. CSS-only — render-only: state machine, combat math, seeded rng order, save/repair and input wiring are unchanged.
