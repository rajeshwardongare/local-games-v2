# Rune Keys

**Genre:** typing arcade
**One-liner:** runes drift down the shaft of a well; type each one before it reaches the water.

## Core loop
A rune (3–5 letters, from a rune-vocabulary: "eld", "fyr", "storm", …) spawns at the top and descends. Type its letters to shatter it. A rune that touches the waterline costs a ward (3 wards). Speeds and density ramp.

## Controls
Just type — correct letters apply instantly, a wrong letter shakes the nearest rune. Backspace releases the current prefix. Enter shatters nothing; no menus to touch mid-run.

## Scoring
Shatter = word length × 10 × wave. Best in `rk_best`, daily run seeded by date.

## Design notes
- DOM elements for runes (crisp text), one absolutely-positioned div each.
- Multiple runes can fall at once; typing targets the rune whose prefix you're matching — ambiguous words highlighted.
- Wave every 8 runes: fall speed +8%.

## Offline
Single file, DOM, synthesized SFX (prefix `rk_`), no network.
