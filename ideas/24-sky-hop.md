# Sky Hop

**Genre:** endless vertical jumper (doodle-jump style)
**One-liner:** a hoppy ember that never stops bouncing — until it misses a platform.

## Core loop
The ember auto-bounces off platforms; steer left/right to land on the next one. The camera scrolls up as you climb, new platforms generate above, and the screen wraps horizontally. Platforms come in three kinds: solid, drifting (moving sideways), and brittle (crumbles on landing — you fall through). Fall below the bottom and it's over.

## Controls
← / → or A / D — steer. Touch: press-hold the left or right half of the canvas.

## Scoring
Altitude in metres (px ÷ 10). Best altitude `sh_best`; daily-seeded run keeps its own best `sh_daily`.

## Design notes
- Gravity 1300, jump impulse 640 → ~157px apex; platform gaps 55–90px stay reachable.
- Camera scroll threshold 240px; everything shifts down together, platforms below the screen are culled.
- Landing test: previous bottom above the platform line, new bottom below it, horizontal overlap — checked per substep so fast falls can't skip platforms.
- Daily mode: FNV-1a hash of the date seeds a Mulberry32 PRNG — same platform layout for everyone that day.

## Offline
Single file, canvas, synthesized SFX (prefix `sh_`), no network.

## Scope
Small–Medium. Stretch: spring platforms, wind gusts, left/right hazard zones.