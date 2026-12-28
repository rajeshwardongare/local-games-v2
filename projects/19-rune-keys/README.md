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

## Hybrid audit pass (m7, 2026-12-29)
Experience-engine audit (Workflow 2) + haptics pass. The best score is now also
persisted when you leave mid-run via the toolbar Menu (previously only
`endGame()` saved, so a menu exit lost the run). Lost wards stay visible as
hollow ♡ placeholders instead of silently vanishing from the HUD. The game-over
overlay announces NEW BEST when the score beats the record (the best was
overwritten before comparison). Discrete events buzz: shatter `[15,30,15]`,
ward lost 40, wrong key 30, game over `[25,45,25]` on a new best else 60.
Deliberately no per-key buzz — this is real-time typing; key buzz is fatigue
noise. Render/feedback changes only — typing matcher, daily seeding, ward/wave
logic and input handling untouched.
