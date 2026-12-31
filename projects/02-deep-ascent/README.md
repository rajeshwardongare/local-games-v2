# Deep Ascent — The Miner's Journey

Open `index.html` directly. One file, fully offline, no assets or network.

## Premise
You start at **1,000 m** deep and climb to **0 m (the surface)** through a
procedurally generated vertical mine. Dig, bridge, and fight past three
mini-bosses across five biomes. Campfires every 200 m save your run and
open an upgrade drawer.

## Controls (mobile-first)
- **Floating joystick (left thumb):** touch anywhere on the left 55% of the
  screen to spawn a virtual thumbstick. Pushing horizontally walks *and*
  auto-swings the pickaxe into adjacent dirt/rock (no dig button needed).
  Diagonal up pushes aim the pickaxe upward for staircase tunnels.
- **JUMP button (right thumb):** with coyote time (100 ms grace after
  leaving a ledge) and jump buffering (120 ms early press fires on landing).
- **BRIDGE button:** spends 3 wood to place a platform step for crossing
  open caverns.
- **Tap-to-mine / tap-to-build:** a short tap (<250 ms, <10 px) on a tile
  within 2 blocks mines it; tapping empty air places a bridge block.
- **Keyboard fallback:** arrows/WASD move, Space/Z jump, X bridge.

## World
- 15 columns × 540 rows, TILE = 32 px, seeded (mulberry32, seed 20261231).
- `rowDepth(row) = row * 2` — row 0 is the 0 m surface, row 500 is the
  1,000 m spawn pocket.
- **Biomes by depth:** Magma Core (800–1000 m), Crystal Caves (600–800 m),
  Fungal Grotto (400–600 m), Sunken Ruins (200–400 m), Upper Topsoil
  (0–200 m) — each with its own tile palette, hazards, and ore richness.
- **Hazards:** lava pools, falling boulders with 1.2 s dust telegraphs,
  unstable ceilings.
- **Mini-bosses** at 600 m (Stone Golem), 400 m (Crystal Wyrm), 200 m
  (Fungal Titan): telegraphed slams, top health bar, reward gold + gems.
  The miner's attack runs on its own cooldown (`dmgCd`) so contact damage
  can never lock the player out of fighting back.
- **Campfires** at 800/600/400/200 m: restore health, save the run, and
  open a bottom-sheet upgrade drawer (Pickaxe Power, Swing Speed, Lantern
  Radius, Max Health) with scaling costs.

## Game feel
- Hit-stop: 25 ms freeze on heavy rock breaks, 40 ms on hurt.
- Screen shake + `navigator.vibrate(15)` on impacts (haptics toggleable).
- Forgiving hitboxes, particle bursts, floating score text.
- Dynamic cave lighting: flickering lantern radial gradient over darkness,
  glowing crystals, bubbling lava.
- Smooth lerp camera with upward look-ahead while climbing.

## Audio
Procedural Web Audio synth (unlocked on first gesture): pickaxe strikes
climb an ascending scale as a block nears breaking, gem chimes, campfire
crackles, ambient underground drone. Mute toggle persisted in
`localStorage`.

## Persistence (localStorage keys)
`da2_mute`, `da2_coach`, `da2_save`, `da2_depth`, `da2_gold`, `da2_gems`,
`da2_wood`, `da2_up`, `da2_hp`, `da2_maxhp`, `da2_time`, `da2_best`,
`da2_hap` — all reads guarded through a try/catch loader.

## Technical notes
- `requestAnimationFrame` loop with clamped dt (`<= 0.05 s`) — backgrounding
  the app never breaks physics; `visibilitychange` auto-pauses gameplay.
- Canvas DPR capped at 2; `visualViewport` resize with `window.resize`
  fallback.
- Portrait-locked with a rotate-back overlay on small landscape screens.
- Landing screen hides in-game chrome (`body:not(.playing)` rule) per the
  game-juice-pass skill.

## Verification
- Headless vm smoke harness: 25/25 tests passed (world gen, mining,
  bridge, physics, coyote/buffer, hazards, win, campfire, upgrades, boss
  damage/kill, biomes, depth mapping, HUD, newRun reset).
- `tools/audit.js`: 43/43 OK.
- Physical-device testing not performed.