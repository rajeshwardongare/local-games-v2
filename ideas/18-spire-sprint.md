# Spire Sprint

**Genre:** one-button ascent (flappy-class)
**One-liner:** ride an updraft up the inside of a ruined spire — hold to rise, release to fall, thread the arrow-slit platforms.

## Core loop
The ember climbs endlessly upward. Hold Space/mouse to burn upward; gravity pulls down. Platforms are stone bands with a gap; pass the gap through the band to bank that floor's height. Clips a band edge = dead.

## Controls
Hold Space / hold mouse = thrust. One button only. Enter restarts.

## Scoring
Height in "courses" (floors passed). Best in `ss_best`. Bands narrow and gap offsets swing faster the higher you go.

## Design notes
- Camera scrolls; world = list of bands at increasing y with a random gap (seeded per run for shareability).
- Thrust is a smooth acceleration, not a flap impulse — holding feels like a balloon.
- Collect soot-sparks in the gaps for +5.

## Offline
Single file, canvas, synthesized SFX (prefix `ss_`), no network.
