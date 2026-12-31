# Offline Browser Game Ideas

A collection of game concepts designed to run **entirely in the browser, with no internet connection required** — open an `index.html` file and play.

## Ground rules for every idea here

- **Zero network dependencies** — no CDNs, no external assets, no APIs. Everything ships in local files (ideally one HTML file per game).
- **No downloaded media** — sound is synthesized with the Web Audio API; art is drawn with Canvas/SVG/CSS, not image files.
- **Local persistence** — high scores and save states via `localStorage` (or IndexedDB for bigger saves).
- **Deterministic when needed** — seeded PRNG so "daily challenge" modes work without a server.

## The ideas

| # | Idea | Genre | Scope |
|---|------|-------|-------|
| 01 | [Neon Drift](01-neon-drift.md) | Arcade racing / time trial | Medium |
| 02 | [Deep Ascent](02-deep-ascent.md) | Roguelike descent / resource management | Medium–Large |
| 03 | [Combo Canvas](03-combo-canvas.md) | Drawing puzzle | Small |
| 04 | [Signal Lost](04-signal-lost.md) | Logic deduction | Small |
| 05 | [Cell Arena](05-cell-arena.md) | Cellular-automata strategy sandbox | Medium |
| 06 | [Rhythm Cache](06-rhythm-cache.md) | Rhythm action | Medium |
| 07 | [One-Button Dungeon](07-one-button-dungeon.md) | Minimal roguelike | Small |
| 08 | [Wire Golf](08-wire-golf.md) | Physics puzzle | Small–Medium |
| 09 | [Solitaire Crawler](09-solitaire-crawler.md) | Deck-building roguelike | Large |
| 10 | [Verdant](10-verdant.md) | Tower defense | Medium |
| 11 | [Seedwords](11-seedwords.md) | Word puzzle, daily challenges | Small |
| 12 | [Caravan Idle](12-caravan-idle.md) | Idle / management sim with offline progress | Small–Medium |
| 13 | [Blokfall](13-blokfall.md) | Block puzzle (Tetris-style) | Medium |
| 14 | [Graze](14-graze.md) | Snake / survival | Small–Medium |
| 15 | [Bog Lights](15-bog-lights.md) | Minesweeper (hex grid) | Medium |
| 16 | [Crate Cascade](16-crate-cascade.md) | Sokoban | Small–Medium |
| 17 | [Tumble Pin](17-tumble-pin.md) | Pinball | Large |
| 18 | [Spire Sprint](18-spire-sprint.md) | One-button arcade climber | Small |
| 19 | [Rune Keys](19-rune-keys.md) | Typing arcade | Small–Medium |
| 20 | [Hook & Line](20-hook-and-line.md) | Fishing / collection | Medium |
| 21 | [Domino Yard](21-domino-yard.md) | Physics chain puzzle | Large |
| 22 | [Ember Vector](22-ember-vector.md) | Asteroids arcade | Medium |
| 23 | [Prism Break](23-prism-break.md) | Brick breaker | Small–Medium |
| 24 | [Sky Hop](24-sky-hop.md) | Doodle-jump climber | Small–Medium |
| 25 | [Merge Yard](25-merge-yard.md) | Merge puzzle (2048-style) | Small |
| 26 | [Space Invaders](26-space-invaders.md) | Fixed shooter (classic wave defense) | Medium |
| 27 | [Lumen Maze](27-lumen-maze.md) | Maze chase (Pac-Man-style) | Medium |
| 28 | [Circuit Flow](28-circuit-flow.md) | Pipe-rotation circuit puzzle | Medium |
| 29 | [Pip Parley](29-pip-parley.md) | Dice poker (Yahtzee-style) | Small–Medium |
| 30 | [River Cross](30-river-cross.md) | Crossing arcade (Frogger-style) | Medium |
| 31 | [Windshot](31-windshot.md) | Archery range shooter (wind physics) | Medium–Large |
| 32 | [Darts](32-darts.md) | Darts scoring (charge-and-release) | Medium |
| 33 | [Snakes & Ladders](33-snakes-ladders.md) | Board race (classic dice game) | Medium |
| 34 | [Ludo](34-ludo.md) | Board race (Pachisi-style) | Large |
| 35 | [Zenga](35-zenga.md) | Dexterity tower (Jenga-style) | Medium |
| 36 | [Brain Lab](36-brain-lab.md) | STEM teaching arcade (physics · math · science) | Large |
| 37 | [Whack-a-Mole](37-whack-mole.md) | Kids learning · reaction (ages 3-6) | Medium |
| 38 | [Counting Garden](38-counting-garden.md) | Kids learning · math (ages 3-6) | Small-Medium |
| 39 | [Rainbow Blocks](39-rainbow-blocks.md) | Kids learning · puzzle (ages 3-6) | Medium |
| 40 | [Word Garden](40-word-garden.md) | Kids learning · English (ages 5-10) | Medium |
| 41 | [Math Meadow](41-math-meadow.md) | Calm math playground · manipulatives (ages 4-10) — **hidden**, not on launcher | Medium |
| 42 | [Cube Tic Tac Toe](42-cube-tictactoe.md) | Strategy · 3D board (two players) | Medium |
| 43 | [Orbit Dash](43-orbit-dash.md) | Arcade · one-tap hyper-casual orbit runner (near-miss bonus) | Small |

*#26 Space Invaders was integrated from a standalone Python+Pygame experiment (2026-12-26); its design doc is retroactive — written after the build — and the folder was renamed to `projects/26-space-invaders/` to match the catalog.*

## Suggested order if you want to build one

Start with **Combo Canvas**, **Signal Lost**, or **Seedwords** (a weekend each), then graduate to **Wire Golf** or **Verdant**. Save **Solitaire Crawler** and **Deep Ascent** for when you want a multi-week project with real depth.

Each file follows the same shape: pitch, core loop, controls, how to build it offline, art & audio direction, scope estimate, and stretch goals.
