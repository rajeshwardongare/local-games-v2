# Seedwords

A fully-offline Wordle-style word puzzle in one file. Open `index.html` in any browser — no internet needed, ever.

- **Daily** puzzle is derived from the date, so everyone offline gets the same word.
- **Practice** and **Quick Streak** (5 rounds) modes.
- Correct Wordle duplicate-letter scoring, on-screen + physical keyboard.
- Stats, streaks, and sound preference live in `localStorage`. Results card copies to clipboard.

## Visuals
Pseudo-3D look (2026-12-27): garden-sky gradient backdrop with vignette and faint
seed-dust speckle; tiles and keys are extruded bevels with lit-top highlights,
drop shadows and press depth on `:active`, colored states get gradients + lit lips;
board, stats and help sit on raised cards. Render-only — word generation, daily
seeding, duplicate-letter scoring, streak logic, input wiring and localStorage are
unchanged.

## Hybrid audit pass (m5, 2026-12-29)
Experience-engine Workflow 2 audit + fixes. **CSS syntax error found:** the
`.toolbar` rule was missing its closing brace — modern browsers masked it via
CSS nesting (`.toolbar button` parsed as a nested rule), pre-nesting parsers
lost the intent; brace restored. **Touch target:** on-screen keys measured
~41px against the house 44px minimum — `min-height:44px` added. **Haptics:**
per-key 8 (flipper-pad idiom), invalid submit 40 (alongside the existing
shake + message + bad sound), round win [15,30,15] (fires per streak round),
loss 60 on results. The game's deny/feedback layer was already exemplary
(staged flips, word-list validation, streak ladder) — audit confirmed, nothing
removed.
