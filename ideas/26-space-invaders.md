# 26 — Space Invaders

**Genre:** fixed shooter (classic wave defense) · single-player survival

**One-liner:** The 1978 arcade classic — a formation of aliens sweeps down row by row; slide your cannon, out-shoot them, and survive each faster wave.

> **Retroactive doc.** This game was integrated from a standalone experiment
> (`projects/space-invador-game/`, 2026-12-26) before any design doc existed;
> the folder was later renamed to `projects/26-space-invaders/` to match the
> catalog. What's below describes the shipped game — stretch goals are open work.

## Core loop

1. **START** — title overlay; any key or click drops you into wave 1.
2. **DEFEND** — a 5×11 alien grid sweeps left/right as one formation; hitting an
   edge flips its direction and drops every alien 22px. Clear all 55 to finish.
3. **SHOOT** — max 3 player bullets on screen; aliens return fire from the
   lowest alien of a random column (max 5 bullets in flight).
4. **ESCALATE** — each cleared wave spawns a fresh grid: score carries over and
   the formation moves 20% faster per wave (`45 × (1 + 0.2·(wave−1))` px/s).
5. **END** — one hit ends the run: an alien bullet touches you, or any alien
   reaches your row or the floor line. Game-over shows the final score; any key
   restarts from wave 1. Wave-cleared shows the score and advances on input.

## Controls

- **← / →** move the cannon (300 px/s, clamped to the canvas).
- **SPACE** fires — key-repeat suppressed, so one shot per press. Mouse click
  fires too.
- **Touch (mobile pass, 2026-12-26):** drag anywhere to move the cannon
  (relative drag, scaled by the canvas's rendered width); a stationary tap
  fires one shot — dragging never fires. The container scales to phone
  screens (`width:min(800px,96vw,128vh)`, 4:3 aspect) and titles clamp down.
- **ESC** bails out to the start screen mid-run.
- On game-over / wave-cleared screens **any key or click** advances (restart /
  next wave) — the `startOrAdvance` state machine means no soft-lock.
- **← Back to Launcher** button on every overlay, guarded against the container
  pointerdown swallowing it.

## Mechanics & conditions

- **Aliens:** 3 sprite kinds tinted pink/cyan/yellow by row, two-frame animation;
  AABB collision with an inset player hitbox so near misses feel fair.
- **Bullets:** player −450 px/s, aliens +200 px/s; both die off-screen. Alien
  fire rate ≈ 0.45 shots/second, dt-scaled.
- **Scoring:** 10 × wave per alien — later waves pay more for the same risk.
- Win/lose checks run every frame; the first trigger ends the run (no double
  game-over paths). dt clamped to 0.05s — tab-return never catch-up-loops.

## Art & audio

- Pixel-art sprites defined as ASCII grids, flattened into pixel buffers and
  drawn at 2× scale — crisp retro look, zero image files.
- Twinkling star field, flashing engine glow, expanding-ring explosions with
  8-spark particle bursts (all `Math.random` — visual only).
- **No audio yet** in the HTML5 version (stretch goal below); the Pygame twin
  is silent too.

## Offline

Single file `index.html`, canvas 800×600, no assets, no network. A parallel
Python+Pygame implementation (`space-invader-game.py` + venv setup scripts)
ships in the same folder for desktop play; both versions share the same rules.

## Scope

~760 lines HTML5. Stretch goals (none started):

- synthesized Web Audio SFX (shot pew, hit pop, wave fanfare) — repo convention;
- `localStorage` high score — the score is currently session-only;
- mystery UFO bonus alien (a vestigial `#mystery-ufo-point` style already sits
  in the file's CSS, waiting for it);
- multiple lives instead of one-hit death.