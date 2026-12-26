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
