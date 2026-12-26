# Neon Drift — vector time trial

Open `index.html` directly. One file, fully offline, no assets or network.

## Premise
Three hand-authored tracks drawn as glowing closed Catmull-Rom splines.
You vs the clock and your own ghost, forever.

## How to play
- `↑`/`W` thrust, `↓`/`S` brake & reverse, `←→`/`AD` steer, `Space` **handbrake**.
- The handbrake drops lateral grip so the tail slides — the core skill is
  holding a drift through a corner and straightening early.
- Going off the asphalt halves your thrust and bleeds speed (car turns
  amber, "OFF ROAD" shows).
- Cross the start line to set a lap. Any lap faster than your best becomes
  the new best **and** the new ghost that races alongside you.
- `P` pauses (timer freezes too). Menu shows per-track bests; `clear`
  deletes a track's record.

## The three tracks
1. **Green Ring** — sweepers, teaches throttle control.
2. **Figure Eight** — one crossing; the path-following logic only walks
   forward along the spline, so the crossroads never confuses lap progress.
3. **Sprint Twist** — tight S-sections; handbrake territory.

## Design notes
- Car model: velocity split into forward/lateral components each step;
  forward gets thrust + mild drag, lateral gets strong grip decay (weak on
  handbrake), heading turns with speed-scaled rate. That split *is* the drift.
- Lap logic is progress-along-spline (`prog` in sample units, only forward
  motion counts) so shortcuts and wiggling can't fake a lap.
- Ghosts recorded at 20 Hz, arc-length-uniform track samples (~24 px),
  persisted per track in `localStorage` (`nd_best_<track>`, `nd_ghost_<track>`).
- Countdown 3-2-1-GO before each race; SFX minimal (`nd_sound`).

## Ideas if extended
Engine hum pitched to speed, brake-zone hints, online-shareable ghost
codes (already compact enough to paste).

## Visuals
Pseudo-3D look (2026-12-27 wave): deep gradient backdrop with a faint neon
grid, the road rendered as a slab with an offset drop-shadow under-layer and
gradient asphalt, and a drop-shadow copy under the car for volume.
Render-only — physics, spline geometry, lap/ghost logic and touch steering
are unchanged.
