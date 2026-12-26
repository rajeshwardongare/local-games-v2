# Hook & Line

**Genre:** fishing timing game
**One-liner:** cast into a still pond, read the float, and keep a fighting fish inside the reel bar.

## Core loop
1. Cast: a power meter oscillates — click to set distance (farther = bigger fish).
2. Wait: the float dips at a random time; click within 500 ms to hook.
3. Reel: a tension bar — keep the fish marker inside your moving window by holding/releasing; fill the reel gauge to land it, or the line snaps.

## Controls
Click / Space through all three phases.

## Scoring
Landed fish score by species (12 species from Minnow 10 to Old Tom 500). Collection persists in `hl_fish`; best cast in `hl_best`.

## Design notes
- Species table with min-distance + rarity weights; bite-window shrinks with species fight strength.
- Reel bar: fish wanders with smoothed noise; window follows your hold state (hold = rise, release = sink).
- One screen, calm palette, duck-call SFX.

## Offline
Single file, canvas, synthesized SFX (prefix `hl_`), no network.
