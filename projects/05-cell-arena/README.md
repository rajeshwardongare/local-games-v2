# Cell Arena — Conway's Game of Life duel

Open `index.html` directly. One file, fully offline, no assets or network.

## Premise
One shared 40×22 lattice, two colours. Green is yours, red is the foe.
Living cells follow standard Life survival rules; **a new birth takes the
majority colour of its three parents** — so crowding an empty cell with your
cells captures it, and the same goes for the enemy.

## How to play
- Pick a difficulty (Chill / Standard / Ruthless — the AI's energy income).
- You and the foe both start with a single block. Patterns cost ⚡; you gain
  ⚡ per tick plus a little per cell you hold, so territory pays for itself.
- Click a pattern in the tray, aim with the mouse (ghost preview turns red
  when illegal), click to drop it **in your left half only**. `R` rotates.
- Catalogue: block 1⚡ (still life), blinker 2⚡ / toad 2⚡ (oscillators),
  glider 3⚡ / LWSS 4⚡ (spaceships — rotate them toward the enemy),
  R-pentomino 6⚡ (chaotic methuselah, a coin flip for both sides).
- Win by wiping red off the board, or by holding more cells at tick 240.
  Pause with `space`; speed button runs the sim at 1×/2×/4×.

## Design notes
- The simulation is a strict per-tick synchronous double-buffered step at
  8 ticks/s base; placement happens between ticks in the same frame, so you
  can never desync the board.
- Extinction is permanent: a colour with zero cells can never be born again
  (births need parents), so the win check is exact, not heuristic.
- The AI aims spaceships toward your half and drops cheap oscillators along
  its front line, with a per-tick energy budget.
- Win/loss record persists in `localStorage` (`ca_wins`, `ca_losses`);
  Web Audio SFX toggle under `ca_sound`.

## Visuals
Pseudo-3D look (2026-12-27): gradient arena-floor backdrop with faint grid
texture, drifting spore motes (`Math.random` only), living cells drawn as
extruded slabs — drop shadow, team-coloured glow halo, lit top face, dark
right side, gradient front with top-lip catch-light and seam shading — plus a
vignette for focus. Render-only — Life rules, pattern/AI logic, hit-testing,
energy/tick state and the save keys are unchanged.

## Ideas if extended
Shared-energy mode, pattern unlocks per difficulty, a "quiescence" bonus
when your region stops changing.

## Juice round — batch 6 (2026-12-28)
Render/audio-only feedback pass; Life rules, pattern/AI logic, hit-testing,
energy/tick state and save keys unchanged.
- **Birth/death fx:** per-tick grid diff spawns capped (300) particles —
  expanding rings on births, fading squares on deaths, 300 ms life.
- **Deny cue:** clicking with too little energy or an illegal spot shakes the
  ⚡ readout red + soft blip (350 ms throttle) instead of failing silently.
- **AI energy is visible:** `⚡ foe` HUD span mirrors the AI budget, so the
  enemy's economy is readable instead of magic.
- Shake gated behind `prefers-reduced-motion`.
