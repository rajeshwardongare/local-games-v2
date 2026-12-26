# 10 — Verdant

**Genre:** Tower defense · **Scope:** Medium (~2–3 weeks)

## Pitch

A hand-crafted tower defense with a botanical theme: you're defending a garden from waves of blight-creatures crawling fixed paths. Towers are plants — thorn turrets, spore splashers, snare vines, solar ferns that generate "sun" currency. Clean, readable, and built around one design rule: **every tower must counter at least one enemy in a visible way** (slow, splash, pierce, armor-shred), so strategy is legible at a glance.

## Core loop

1. Pick a map (6 hand-authored paths on shared grid sizes) and a wave set.
2. Spend sun on towers on buildable tiles; towers can be sold for 70% or upgraded twice.
3. Waves spawn in readable patterns; between waves there's prep time with a "start next wave early" bonus payout.
4. 20 waves per map; leak limit of 10 lives; 1–3 stars from leftover lives + sun efficiency.

## Controls

Click tower type in tray, click tile to place (hover preview shows range and valid tiles). Right-click tower for upgrade/sell menu. Space to pause, Enter to start next wave.

## How to build it offline

- **Maps:** path waypoint arrays + buildable-tile bitmasks stored as JS literals; a simple in-game editor (place path points, toggle tiles, export JSON) makes authoring cheap.
- **Sim:** fixed-timestep update loop; enemies walk waypoint polylines; towers scan range via squared distance; projectiles as homing dots. A typed-array/object-pool approach keeps 200 enemies at 60fps easily.
- **Enemy variety:** 6 base types (runner, armored, swarm, flyer, splitter, boss) with per-map stat scaling — combos are where the fun is.
- **Rendering:** one canvas; plants drawn procedurally (circles, leaves, arcs) — charming and asset-free.
- Save: stars per map, best scores in `localStorage`.

## Art & audio

Garden sketchbook: parchment background, ink outlines, green/coral palette. Web Audio: pops for shots, wet squelch for splashes, rising chime when a wave is cleared.

## Stretch goals

- Challenge modes (no upgrades / one tower type) with seeded wave modifiers.
- Day-night cycle affecting solar economy.
- Sandbox build mode with infinite sun.
