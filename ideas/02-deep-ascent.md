# 02 — Deep Ascent

**Genre:** Roguelike descent / resource management · **Scope:** Medium–Large (~4–6 weeks)

## Pitch

You pilot a small submersible downward into an infinitely deep trench. Oxygen, hull integrity, and lamp battery are all consumables. Each dive run you salvage relics and bioluminescent samples, surface to spend them on upgrades, and go deeper. *Downwell* structure, *Subnautica* mood, all tile-based.

## Core loop

1. Descend through procedurally generated depth bands (each 500m has its own fauna, hazards, palette).
2. Manage three meters: O₂, hull, lamp charge. Lamp reveals things but attracts predators.
3. Salvage relics → return to surface (the risk: ascending costs fuel and is when damaged subs usually die).
4. Between dives: buy hull plating, bigger tanks, sonar, harpoons; unlock new vertical biomes.

## Controls

Arrow keys to move (water resistance makes it floaty — momentum matters), Space for lamp pulse/sonar, E to grab salvage. One-button ascend hold as the panic option.

## How to build it offline

- **World gen:** seeded noise (value noise or a tiny Perlin port) per depth band; caves, vents, kelp forests all from noise thresholds. Runs identically every time for a given seed — a "trench of the day" mode needs no server.
- **Rendering:** small tile grid (16px tiles) drawn to an offscreen canvas per band, camera-scrolling. Light = radial gradient masks composited over a darkness layer — this single trick carries the whole atmosphere.
- **Fauna AI:** 5–6 creature types, each a tiny state machine (wander / flee / investigate-lamp / hunt). No pathfinding beyond greedy steering; the dark and fog of war do the scary work.
- **Meta-save:** upgrade tree + deepest-depth record in `localStorage`.

## Art & audio

Black → indigo → abyssal violet gradient by depth; everything visible is bioluminescent or lamp-lit. Web Audio: low filtered noise bed that swells with depth, pings for sonar (echo delay = distance readout), heartbeat drone when O₂ < 20%.

## Stretch goals

- Distress-flare async: game exports a shareable "last words" replay string of your death run.
- Pressure system: hull layers buckle visibly at depth thresholds.
- New game+ with mutated trench seeds.
