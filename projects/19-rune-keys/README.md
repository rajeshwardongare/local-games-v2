# Rune Keys

Typing arcade: word-runes drift down a well-shaft. Type a rune to shatter it before
it reaches the water; each missed rune burns one of three wards. Every 8 shatters
starts a new wave — faster runes, more frequent spawns, bigger score multiplier.
Today's rune sequence is the same for everyone (seeded by date).

**Play it:** open `index.html` directly in any browser (no server, fully offline).

**Controls:** just type a–z; a letter matches the lowest rune it continues. A wrong
letter shakes the lowest rune. Backspace releases the current rune. Enter restarts.

**Scoring:** shatter = word length × 10 × wave.

## Visuals
Pseudo-3D look (2026-12-27): arcane gradient well shaft with side-wall depth shading,
three parallax mote layers plus faint carved glyphs, runes as extruded key plates with
spawn glow and a typed-progress bar, shimmering water, shatter bursts, wave-up flash
and a vignette. Render-only — typing/matching logic, ward/wave generation, daily
seeding, scoring and input handling are unchanged.

**Saved:** best score `rk_best`, sound `rk_sound`.
