# Ember Vector

**Genre:** asteroids
**One-liner:** a glowing ship, a field of cold rocks, and Newton agreeing to everything.

## Core loop
Rotate, thrust, shoot. Rocks split into smaller rocks when shot; every wave adds rocks. Rocks, your bullets, and your ship all wrap around screen edges. Three ships, no continues.

## Controls
← / → rotate, ↑ thrust, Space fire (auto-repeat while held), P pause.

## Scoring
Rock: 50 / 20 / 10 by size. Wave bonus 500×wave. Best in `ev_best`, wave reached too.

## Design notes
- Pure inertia: velocity persists, drag ~0.995; thrust is a heading vector.
- Bullets live 0.9 s; fire cooldown 0.28 s. Ship has 0.5 s post-respawn invulnerability blink.
- Wave n spawns n+3 big rocks at random edges, away from the ship.

## Offline
Single file, canvas (vector strokes), synthesized SFX (prefix `ev_`), no network.
