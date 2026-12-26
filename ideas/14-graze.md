# Graze

**Genre:** snake with a closing meadow
**One-liner:** nibble the glowing weeds before the fence lines creep in.

## Core loop
A turtle-snake roams a 24×18 meadow eating weeds. Every 5 weeds eaten, the safe rectangle shrinks one cell from a random side. Walls and your own body kill; the shrinking fence kills on contact.

## Controls
Arrows / WASD set direction. No reverse. Enter restarts, Esc menu.

## Scoring
Weed = 10 + safe-zone bonus (smaller meadow = more per weed). Best score in `gr_best`, plus longest run of weeds.

## Design notes
- Speed: 8 ticks/s, +0.5 per shrink, capped.
- Shrink order is random per round, seeded daily option for a shared meadow (`hashStr("graze:"+date)`).
- The next shrink side is telegraphed with a shimmering fence for 2 seconds before it closes.

## Offline
Single file, canvas, synthesized SFX (prefix `gr_`), no network.
