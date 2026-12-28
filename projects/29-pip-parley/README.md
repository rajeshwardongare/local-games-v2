# Pip Parley

Dice-poker game in the Yahtzee mold (game 29). Five dice, three rolls per turn, thirteen categories, thirteen turns.

## Controls

- **Click a die / keys 1–5** — hold it between rolls.
- **Click ROLL / R / Space / Enter** — roll (while rolls remain; with none left you must bank a category).
- **Click a score-table row** — bank the current dice into that category.
- **ESC** — menu · **Enter/Space** play · **D** daily (menu) · any key on results — menu.
- **Touch** — fully tap-playable: tap dice to hold, tap ROLL, tap a score row; the board scales to the phone viewport (tap coords are rect-mapped).

## Rules

- Categories: Ones–Sixes (face sum) · 3/4 of a Kind (all-dice sum if present) · Full House 25 · Small Straight 30 · Large Straight 40 · Yahtzee 50 · Chance (sum).
- Banking a category ends the turn: dice reset, 3 fresh rolls, next turn. Unused categories can still be banked for 0.
- **Yahtzee bonus:** a second five-of-a-kind rolled after banking Yahtzee awards +100 once per game.
- Stars: 3★ ≥ 280, 2★ ≥ 220, 1★ ≥ 150.

## Storage keys

- `pp_best` — best total (normal mode).
- `pp_daily_<date>` — score of today's seeded run.
- `pp_sound` — mute preference (`"off"` when muted).

## Implementation notes

- Daily mode seeds Mulberry32 with FNV-1a of `pp_<date>` — same dice sequence for everyone that day.
- Score-table rows show each category's *potential* score from the live dice after the first roll, doubling as a decision aid.
- `catScore` is a pure function shared by the table display and the bank action.
- Forced-bank guard flashes "MUST SCORE" instead of dead-rolling; overlay dismissal uses a `suppressClick` flag + BUTTON-target guard.
- All audio synthesized; every `localStorage` access try/catch-wrapped.

## Visuals

Pseudo-3D look (2026-12-27 wave): the table is a felt-green gradient with a warm centre
light wash, a baked speckle texture and a soft vignette; dust motes drift over it
(`Math.random` only, positions a pure function of clock time). Dice render as 3D cubes
in the zenga idiom — lit gradient top face, dark right face, gradient front with lip
catch-light and seam shading, contact shadow on the felt tray floor; held dice lift 4px
with a gold lit rim (visual only — tap boxes unchanged). Pips stay at their exact
positions as radial-gradient inset dots on the light face, so faces remain readable
while scoring. The roll button is an extruded slab with a lit lip and actionable glow;
the score sheet is a beveled card with recessed banked rows and a gradient total strip.
Render-only: dice logic, hold/reroll rules, scoring evaluation, RNG order and hit boxes
are untouched. Mobile: canvas CSS-scales to `min(96vw,560px)` with `touch-action:none`,
44px buttons, wrapping button row.

## Hybrid audit pass (m9, 2026-12-29)

Experience-engine workflow-2 audit + haptics/deny-cue pass. Render-only changes:
- **NEW BEST** now announced on game over (both modes) — `nb` captured before best updates, "NEW BEST!" replaces the flat "best N" line, `buzz(nb?[30,50,30]:[15,30,15])`.
- **Dead taps get a voice:** hold before first roll → "ROLL FIRST — THEN HOLD"; hold with no rolls left → "NO ROLLS LEFT — BANK A CATEGORY"; bank before first roll → "ROLL FIRST"; forced-bank deny (click/R/Space/Enter paths) → flash + `buzz(30)`.
- **Haptics** (`navigator.vibrate`, guarded, sparing): hold 8, bank `[15,30,15]`, Yahtzee bonus `[25,45,25]`, end-game as above. Turn-based game — per-action buzz is fatigue-safe.
- L (by design, unchanged): ESC mid-run discards the run; bests count completed games only.

## Reduced-motion pass (p5, 2026-12-29)
Render-only gating: under `prefers-reduced-motion:reduce` the dice tumble
flicker is skipped (committed faces show immediately — the flicker was always
presentation-only), dust motes hold still, and press-scale snaps. Dice logic,
hold/reroll rules, scoring, RNG order and hit boxes untouched.

## Mobile-perf pass (b3, 2026-12-29) — no change (audited)
Full glow audit: only two live `shadowBlur` call sites remain — the held-die
gold rim (blur 10, ≤5 dice, one stroke each) and the ROLL button glow (blur
8, one call). Both are single-digit-per-frame draws whose animated state
(hold lift, button pulse) would complicate sprite keys for no measurable win;
the felt table, dice faces and score sheet are already gradient/speckle bakes.
Kept as-is per house convention.

## Sound-controls pass (c1, 2026-12-29)
Sound control added (no gameplay/render change): an icon-only mute pill (♪ /
🔇 — the icon carries the state, no on/off text) stacks under the home pill,
top-left. Top-right was rejected (it would cover the DAILY RUN label at
canvas y=24) and the bottom corners hit the bank-row tap targets. State
persists under `pp_sound` (guarded, house pattern). Every sound routes through
the single `tone()` choke point — one `if(muted)return;` gate covers
roll/hold/score/yahtzee/end/chirp (verified: `audio()` has no callers besides
`tone()`). Haptics (`buzz`) stay independent of mute. The wrap `pointerdown`
BUTTON guard keeps the pill from starting/restarting a run.