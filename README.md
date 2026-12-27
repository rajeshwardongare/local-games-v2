# Local Games Collection

42 offline browser game projects — single-file HTML5 games with zero network dependencies. Each game opens directly from disk and stores saves in `localStorage`. The launcher displays 41 cards; Math Meadow is intentionally hidden and can be opened directly.

## Overview

- **No build system** — all games are self-contained HTML files
- **No network dependencies** — everything runs offline
- **42 project directories** — 41 cards in the launcher, spanning puzzles, arcade, roguelike, tower defense, and more
- **1 intentionally hidden project** — Math Meadow is available at `projects/41-math-meadow/index.html`

## Structure

```
index.html                    # Root launcher — grid of 41 game cards + search filter
PROGRESS.md                   # Status tracker (todo → built → complete) + dated update rounds
tools/audit.js                # Static audit script for code quality and link validation
ideas/                        # Design docs — one per game
  README.md                   # Idea catalog with scope estimates
  NN-gamename.md              # Per-game design doc (pitch, loop, controls, scope)
projects/                     # Game implementations
  NN-gamename/                # NN = catalog number, matching ideas/NN-name.md
    README.md                 # Per-game implementation notes
    index.html                # Single-file game (HTML + CSS + JS + Web Audio)
```

## Getting Started

Open `index.html` in any modern browser to access the game launcher. Each game card links to its standalone implementation.

### Game List

The collection includes games like:
- Neon Drift (racing/drifting)
- Deep Ascent (submarine exploration)
- Combo Canvas (puzzle)
- Signal Lost (logic puzzles)
- Cell Arena (cellular automata combat)
- Rhythm Cache (music game)
- One-Button Dungeon (roguelike)
- Wire Golf (physics golf)
- Solitaire Crawler (card game)
- Verdant (tower defense)
- Seedwords (word puzzles)
- Caravan Idle (idle game)
- Blokfall (Tetris variant)
- Graze (snake variant)
- Bog Lights (Minesweeper)
- Crate Cascade (puzzle)
- Tumble Pin (pinball)
- Spire Sprint (climber)
- Rune Keys (typing game)
- Hook & Line (fishing)

And 22 more games in the `projects/` directory. Math Meadow is the one hidden project and is opened directly from `projects/41-math-meadow/index.html`.

## Technical Details

- **Rendering**: Canvas API
- **Audio**: Web Audio API (synthesized, no audio files)
- **Persistence**: localStorage
- **Randomness**: Seeded PRNG (FNV-1a hash + Mulberry32 for dailies)
- **Physics**: Verlet integration (Wire Golf), semi-implicit Euler flight physics (Windshot arrows)

## Development

Each game is self-contained in `projects/NN-name/index.html`. Design documents live in `ideas/NN-name.md`. Status tracking is in `PROGRESS.md`.

### Audit Script

Run `node tools/audit.js` to perform static code analysis across all games. This checks:
- JavaScript syntax validity
- Launcher link resolution
- Unlinked projects
- Missing closing tags
- Common error patterns

### Adding a New Game

1. Create `ideas/NN-name.md` with design doc
2. Create `projects/NN-name/` with `README.md` and `index.html`
3. Add card link to `index.html`'s game grid
4. Add row to `ideas/README.md` catalog table
5. Update `PROGRESS.md` status table
6. Run audit script for validation

## License

No license specified — use freely for personal projects and learning.