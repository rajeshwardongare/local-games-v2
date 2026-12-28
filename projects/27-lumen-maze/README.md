# Lumen Maze

Pac-Man-style maze chase on a procedurally generated, braided maze. Eat every lumen-dot to clear the level while four wraiths hunt you; grab power flares to turn the hunt around. Open `index.html` in a browser to play.

## Controls
- **Arrow keys / WASD** — move (direction held between steps; turns apply at cell boundaries)
- **Swipe** — touch steering: swipe in a direction to set the move direction (chain swipes without lifting); tap starts or restarts a run
- **Enter / Space** or the PLAY button — normal run
- **D** or the DAILY button — daily run (same maze + dot layout for everyone today)
- **ESC** — back to the menu
- On game over: **any key** restarts, **ESC** returns to the menu

## Rules
- Eat all dots to clear the level — score carries over, maze regenerates, speed increases.
- A wraith touch costs one of three lives and resets positions.
- Power flares (the four big pulsing dots) make wraiths flee and edible for 8 seconds; eating wraiths in one window pays 100, 200, 400, then 800.
- Wraiths cycle between scatter (corner patrol) and chase (BFS toward you); frightened wraiths wander randomly.

## Storage keys (localStorage)
- `lm_best` — best score, normal mode
- `lm_daily_YYYY-MM-DD` — best score for that day's daily run
- `lm_sound` — mute preference (`"off"` when muted)

All storage reads are try/catch-wrapped with type validation; corrupt or blocked storage falls back to defaults instead of killing the script.

## Implementation notes
- Single file, canvas rendering, zero network dependencies.
- Maze: recursive-backtracker carve on the odd-cell lattice, then ~6% of interior walls braided out to create loops (chase routes, no dead-end traps everywhere).
- Wraith AI: BFS distance maps — chase re-floods from the player each step, scatter uses four pre-flooded corner maps, fright picks random legal moves. No reversing unless forced.
- Movement is discrete cell-steps with interpolated drawing; `dt` is clamped (max 50 ms) so a backgrounded tab never fast-forwards the maze. Swap-collisions (player and wraith exchanging cells) are detected.
- Daily mode: FNV-1a hash of the date seeds a mulberry32 PRNG driving maze, dots, and flares.
- Sound is synthesized Web Audio (oscillators + gain envelopes), AudioContext created lazily on first gesture.

## Visuals
Pseudo-3D look (2026-12-27 wave): maze walls render as extruded slabs —
lit top face on corridor-facing edges, dark side face, gradient front with
seam shading and soft cast shadows into the corridors; the floor is a
gradient with a faint cell grid. Lumen dots and power flares are glowing
radial spheres with soft halos (flares pulse, time-based only); player and
wraiths keep their exact positions and sizes but gain team-colour glow halos
and shaded bodies. Drifting lumen motes, a vignette and glossy CSS chrome
finish the mood — decor uses `Math.random` only. Render-only: maze geometry,
hit-testing, BFS wraith AI, scoring and the daily seed's RNG order are
unchanged.

## Hybrid audit pass (m8, 2026-12-29)
Experience-engine audit (Workflow 2) + haptics pass. Persistence was already
exemplary — `maybeSave()` runs live on every dot/flare/wraith, so a mid-run
menu leave loses nothing (no fix needed). Two feedback gaps fixed: the
game-over line could never announce a record because live-saving had already
raised `best` → run-start `startBest` snapshot (house 06 Rhythm Cache pattern)
+ "NEW BEST!" in the overlay; and lost lives were invisible (the orb row just
shrank) → hollow placeholder rings at the same positions. Haptics: flare
`[15,30,15]`, wraith eaten `[15,30,15]`, hit 40, level clear `[30,50,30]`,
game over `[25,45,25]` new-best vs 60; deliberately NO per-dot buzz (dots are
eaten several times per second while moving — metronome fatigue). Maze
geometry, hit-testing, BFS AI, scoring and the daily seed untouched. Swipe
steering audited exemplary (24 client-px threshold, pointerId tracking,
chained swipes, window-level release, BUTTON guard).

## Reduced-motion pass (p4, 2026-12-29)
Render-only gating: pellet/flare pulse and the player's mouth flap hold steady
values, and decor motes stop drifting under `prefers-reduced-motion:reduce`;
press-scale snaps. Maze geometry, hit-testing, BFS AI, scoring and the daily
seed untouched.

## Mobile-perf pass (b5, 2026-12-29) — closes campaign B
Render-only sprite bakes on top of the existing caches (wall/floor/HUD/vignette
gradients were already lazy-cached, halos already use `glowSprite`):
- **Wraith bodies** — each ghost drew a per-frame radial gradient plus dome,
  skirt and eyes at fixed relative offsets, and that gradient is
  translation-invariant, so the whole body bakes into one `ghostBodySpr` per
  colour+fright state (≤8 sprites). Blitted under the same `globalAlpha` flow
  (unreleased ghosts stay 0.35); the halo sprite and draw order are unchanged.
- **Lives orbs** — three identical fixed-position radial gradients per frame
  bake into one 18×18 `orbSpr`, blitted at the same positions.
- Kept as-is: the flash-text glow (blur 12, transient single `fillText` while
  `flashT>0`) and the player wedge gradient (the mouth flap re-aims the arc
  every frame, so it can't bake). Maze geometry, hit-testing, BFS AI, scoring
  and the daily seed untouched.

## Sound-controls pass (c1, 2026-12-29)
Sound control added (no gameplay/render change): a mute pill (♪/🔇 + on/off)
parks bottom-right next to the pause button; state persists under `lm_sound`
(guarded, house pattern). Every sound routes through the single `tone()`
choke point, so one `if(muted)return;` gate covers all sfx — dots, flares, the
chain ladder, hit, clear fanfare, game over (verified: `audio()` has no
callers besides `tone()`). Haptics (`buzz`) stay independent of mute, per
house precedent. The wrap `pointerdown` already guards BUTTON targets, so the
pill can't be swallowed by tap-to-start.