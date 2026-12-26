# Pip Parley

Dice-poker game in the Yahtzee mold (game 29). Five dice, three rolls per turn, thirteen categories, thirteen turns.

## Controls

- **Click a die / keys 1–5** — hold it between rolls.
- **Click ROLL / R / Space / Enter** — roll (while rolls remain; with none left you must bank a category).
- **Click a score-table row** — bank the current dice into that category.
- **ESC** — menu · **Enter/Space** play · **D** daily (menu) · any key on results — menu.

## Rules

- Categories: Ones–Sixes (face sum) · 3/4 of a Kind (all-dice sum if present) · Full House 25 · Small Straight 30 · Large Straight 40 · Yahtzee 50 · Chance (sum).
- Banking a category ends the turn: dice reset, 3 fresh rolls, next turn. Unused categories can still be banked for 0.
- **Yahtzee bonus:** a second five-of-a-kind rolled after banking Yahtzee awards +100 once per game.
- Stars: 3★ ≥ 280, 2★ ≥ 220, 1★ ≥ 150.

## Storage keys

- `pp_best` — best total (normal mode).
- `pp_daily_<date>` — score of today's seeded run.

## Implementation notes

- Daily mode seeds Mulberry32 with FNV-1a of `pp_<date>` — same dice sequence for everyone that day.
- Score-table rows show each category's *potential* score from the live dice after the first roll, doubling as a decision aid.
- `catScore` is a pure function shared by the table display and the bank action.
- Forced-bank guard flashes "MUST SCORE" instead of dead-rolling; overlay dismissal uses a `suppressClick` flag + BUTTON-target guard.
- All audio synthesized; every `localStorage` access try/catch-wrapped.