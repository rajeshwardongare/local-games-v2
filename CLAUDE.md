# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

36 offline browser games — single-file HTML5 games with zero network dependencies. Each game opens directly from disk and stores saves in `localStorage`. No build system, no tests, no linting — but there is a static audit script (`tools/audit.js`).

## Structure

```
index.html                    # Root launcher — grid of 36 game cards + search filter
PROGRESS.md                   # Status tracker (todo → built → complete) + dated update rounds
tools/audit.js                # Static audit: vm.Script-parses every game's <script> blocks,
                              #   resolves launcher hrefs, flags unlinked projects.
                              #   User-run via `! node tools/audit.js` (agent Bash usually blocked)
ideas/                        # Design docs — one per game (#26's doc is retroactive;
                              #   integration noted in ideas/README.md)
  README.md                   # Idea catalog with scope estimates
  NN-gamename.md              # Per-game design doc (pitch, loop, controls, scope)
projects/                     # Game implementations
  NN-gamename/                # NN = catalog number, matching ideas/NN-name.md
    README.md                 # Per-game implementation notes
    index.html                # Single-file game (HTML + CSS + JS + Web Audio)
```

## Working with a game

- Each game is a self-contained `projects/NN-name/index.html` — open it in a browser to play/test.
- Design docs live in `ideas/NN-name.md` — read before implementing or modifying a game.
- `PROGRESS.md` tracks status per game: `todo` → `built` (static-reviewed) → `complete` (runtime-verified).
- Games use: Canvas rendering, Web Audio API (synthesized sound), `localStorage` (persistence), seeded PRNG (FNV-1a hash + Mulberry32 for dailies), Verlet integration (Wire Golf), semi-implicit Euler flight physics (Windshot arrows).

## Common patterns across games

- **Title screen → game → results flow** — most games follow this pattern.
- **`requestAnimationFrame` game loop** — standard game loop structure.
- **Web Audio oscillators** — no audio files; all sound synthesized.
- **Date-seeded dailies** — FNV-1a hash of a prefix + today's date seeds Mulberry32; keep ALL gameplay rng draws inside level/shot setup so the daily is deterministic. Visual-only randomness (particles, streaks) must use `Math.random`, never the seeded rng.
- **← Back to Launcher** — every game has a top-left `#home-btn` anchor to `../../index.html`. Container `pointerdown` handlers that advance past menu/over screens must guard `if(e.target.tagName==='BUTTON'||e.target.tagName==='A') return;` or the click gets swallowed.
- **Clamped dt** — `Math.min(0.05, Math.max(0, (now-last)/1000))` in the rAF loop; tab-return must never trigger catch-up loops.
- **Guarded storage** — all `localStorage` reads go through a try/catch `loadNum(key,dflt)` wrapper with type/finite validation; an unguarded `JSON.parse` at load kills the whole script (menu renders, buttons dead — game 04's failure class).
- **`<body>` ends with `</body></html>`** — audit round found missing `</html>` in game 10.

## Adding a new game

1. Create `ideas/NN-name.md` with design doc (pitch, core loop, controls, scope) — design first, implement second.
2. Create `projects/NN-name/` folder with `README.md` and `index.html`.
3. Add a card link to `index.html`'s `<div id="grid">` (match existing card markup; `built` dot until runtime-verified).
4. Add a row to `ideas/README.md`'s catalog table.
5. Update `PROGRESS.md`: new row + a dated paragraph describing the addition.
6. Ask the user to run `! node tools/audit.js` (parser + link check) — agent-side Bash is usually blocked.

## Runtime verification

Open `projects/NN-name/index.html` in a browser to test. No test framework — but `tools/audit.js` is the automated static check (user-run via `! node tools/audit.js`): it vm.Script-parses every `<script>` block of every game and validates launcher links. For audit rounds, scan for:
- Missing closing tags (`</body>`, `</html>`)
- Syntax errors that kill the whole script — e.g. a ternary `:` inside a `?(` paren group (game 04's bug); eyeball tracing is unreliable, the parser check is the defense
- Uncaught exceptions on game-over paths (post-game input crash)
- Infinite loops on tab-return (catch-up loops) — always clamp dt
- Out-of-bounds physics (ball escaping canvas)
- Soft-lock conditions (death states with no recovery)
- Overlay/button click-swallowing (container `pointerdown` firing before the button's `click`)
- Set-vs-render inversion — drawing the *consumed* set instead of the *remaining* set (Lumen Maze's inverted dot render); sets hold remaining items, render draws `if(set.has(...))`

## Permission mode note

Bash/Agent/Workflow/WebSearch tools may be blocked ("Auto mode is unavailable" — retrying won't help). Finish what you can without them, tell the user what was blocked, and note they can switch permission mode. Verification is then manual browser testing (`projects/NN-name/index.html`) plus user-run `! node tools/audit.js`.

## Verification Contract



## Verification Contract



## Verification Contract



## Verification Contract



## Verification Contract

<!-- airlock:verification -->
<!-- This block is auto-generated by airlock bootstrap. Do not edit manually. -->

### Detected Toolchain

- No automated test commands detected
- Ask the user how to verify changes

### Verification Steps

**Before declaring work complete:**

1. Run the detected test/lint commands above
2. Report what passed and what failed — with evidence, not assumptions
3. If tests fail, fix the issues before proceeding
4. Document any skipped tests and why

**Evidence format:**
```
✅ Command: <command>
   Exit code: 0
   Output: <relevant summary>

❌ Command: <command>
   Exit code: 1
   Error: <error message>
```

<!-- End airlock verification block -->

