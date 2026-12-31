# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

43 offline browser game projects — single-file HTML5 games with zero network dependencies. Each game opens directly from disk and stores saves in `localStorage`. The launcher displays 42 cards; `projects/41-math-meadow/` is intentionally hidden. No build system, no tests, no linting — but there is a static audit script (`tools/audit.js`).

## Structure

```
index.html                    # Root launcher — grid of 42 game cards + search filter
PROGRESS.md                   # Status tracker (todo → built → complete) + dated update rounds
REAL-DEVICE-TESTING.md        # Manual playbook for physical-phone testing: setup options
                              #   (Pages / LAN / file copy), Android+iOS remote debugging,
                              #   per-game checklist, prioritized real-device todo list
tools/audit.js                # Static audit: vm.Script-parses every game's <script> blocks,
                              #   resolves launcher hrefs, flags unlinked projects.
                              #   User-run via `! node tools/audit.js` (agent Bash usually blocked);
                              #   CI gate: static.yml runs it before every Pages deploy (f1)
tools/device-probe.mjs        # Parameterized real-device probe harness (real-device-only policy):
                              #   recipes metrics/sweep/bgpause/helpcharge/dialog/haptics/mine02/
                              #   climb02; `--list`, `<recipe> [game] [--set k=v]`; per-game specifics
                              #   in its REGISTRY or via --set — no new script file per round.
                              #   Needs adb + Chrome foreground + tunnels (header comments).
tools/clean-worktrees.sh      # Post-session worktree cleanup: prune stale registrations,
                              #   delete .claude/worktrees/* folders, -D leftover worktree-*
                              #   branches. Dry-run default; --run executes. User-run via `!`
ideas/                        # Design docs — one per game (#26's doc is retroactive;
                              #   integration noted in ideas/README.md)
  README.md                   # Idea catalog with scope estimates
  NN-gamename.md              # Per-game design doc (pitch, loop, controls, scope)
projects/                     # Game implementations
  NN-gamename/                # NN = catalog number, matching ideas/NN-name.md
    README.md                 # Per-game implementation notes
    index.html                # Single-file game (HTML + CSS + JS + Web Audio)
.github/workflows/            # static.yml — GitHub Pages deploy on push to main
                              #   (the only workflow; the deploy.yml duplicate was removed).
                              #   Runs tools/audit.js as a gate step (f1): exit 1 blocks the deploy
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
- **Mobile-compatible by default** — games must be playable by kids on phones: `<meta name="viewport">`, canvas scaled with CSS only (`width:min(96vw,<intrinsic>px); height:auto; touch-action:none`), pointer coords mapped through `getBoundingClientRect()` × (canvas.width/rect.width), tap/drag thresholds in CLIENT px (~12–24px), drag release at window-level `pointerup`/`pointercancel` (mouse has no implicit capture), 44px min touch targets, HUD/toolbar rows flex-wrap at ~360px. Every gameplay action needs a tap/touch path.
- **Pseudo-3D house style** — pilot `projects/35-zenga/index.html` (~line 198): oblique extrusion = lit gradient top face + dark right face + gradient front face by diagonal offset (DX,DY); `shade(hex,amt)`/`tint()` color helpers (e.g. 25-merge-yard ~line 175); glowing radial-gradient spheres, gradient floors, parallax, vignettes. Visual passes are RENDER-ONLY: geometry, hit-testing, physics, scoring, RNG order, state machines, input, and storage keys stay untouched; decor randomness uses `Math.random` only.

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
- Mobile touch bugs — pointer coords not scaled by `getBoundingClientRect()` once the canvas is CSS-scaled; drag tracking released only on the canvas (window-level `pointerup`/`pointercancel` missed); thresholds in game px instead of client px; missing viewport meta

For **real-device (phone)** testing — the collection's last unverified layer — follow `REAL-DEVICE-TESTING.md`: setup options, Android/iOS remote debugging, the per-game checklist, and the open real-device todo list.

## Permission mode note

Bash/Agent/Workflow/WebSearch tools may be blocked ("Auto mode is unavailable" — retrying won't help). Finish what you can without them, tell the user what was blocked, and note they can switch permission mode. Verification is then manual browser testing (`projects/NN-name/index.html`) plus user-run `! node tools/audit.js`.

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

