# Pip Parley

**Genre:** dice · poker (Yahtzee-style)

**One-liner:** Roll five dice up to three times per turn and bank thirteen categories across thirteen turns — classic dice-poker scoring with a daily seeded variant.

## Core loop

1. Turn *t* of 13: press **R / Space / Enter** (or click ROLL) to roll all un-held dice.
2. **Click a die** (or press **1–5**) to hold it between rolls. Up to 3 rolls per turn.
3. **Click a category row** to bank the current dice into it (potential score shown per row after the first roll). Scored rows lock; unused categories may score 0.
4. After the 13th bank, the game ends: total = sum of banks + Yahtzee bonus.

## Controls

- **Click die / keys 1–5** — toggle hold (after a roll, rolls remaining).
- **Click ROLL / R / Space / Enter** — roll (rolls left > 0; after the last roll you must bank a category).
- **Click a table row** — bank that category.
- **ESC** — menu · **Enter/Space/D** — play normal / daily · any key on results — menu.

## Scoring

Categories: Ones–Sixes (sum of matching faces) · 3 of a Kind / 4 of a Kind (total of all dice if present) · Full House 25 · Small Straight 30 (4 consecutive) · Large Straight 40 (5 consecutive) · Yahtzee 50 · Chance (total).

- **Yahtzee bonus:** roll a second five-of-a-kind after banking Yahtzee → +100, once per game.
- Stars on results: 3★ ≥ 280, 2★ ≥ 220, 1★ ≥ 150.
- `pp_best` — best total (normal). `pp_daily_<date>` — today's seeded run score.

## Design notes

- Dice are `1+floor(rng()*6)`; daily mode seeds Mulberry32 with FNV-1a of `pp_<date>` so everyone shares one puzzle per day.
- Potential scores are recomputed from live dice each frame — the table doubles as a decision aid.
- Forced-bank guard: rolling with 0 rolls left flashes "MUST SCORE" instead of dead-rolling.
- Overlay-dismiss click swallowing guarded (`suppressClick` + BUTTON target check), same class as other games.

## Offline

Single file, zero network. All sound synthesized; storage fully try/catch-wrapped.

## Scope

~380 lines. Canvas 560×640: dice zone, ROLL button, 13-row score table, footer total.