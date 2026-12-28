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
Brake-zone hints, online-shareable ghost codes (already compact enough
to paste).

## Juice round — batch 6 (2026-12-28)
Render/audio-only feedback pass (experience-engine audit of games 01–05);
physics, spline geometry, lap/ghost logic, RNG order, input and storage keys
untouched; all decorative randomness is `Math.random`-only.
- **Live delta HUD:** `Δ` readout between best and ghost — green when the
  estimate is ahead of best-lap pace, magenta behind; estimated from current
  progress × best time, so it reads as pace, not a lie.
- **Engine hum:** persistent oscillator (saw → lowpass) pitched/gained to
  speed, silenced on pause, menu and tab-hide (`visibilitychange`).
- **Lap toasts:** `NEW BEST` (gold + two-note chime) or `+x.xxx vs best`
  (green <3 s, amber beyond) fading up over the track.
- **Drift dust/tyre smoke:** capped particle pool spawned off-road or under
  big lateral slip while moving.

## Mobile-first pass (m1, 2026-12-29)
Controls/render-only; physics, spline geometry, lap/ghost logic, RNG order and
storage keys untouched.
- **Thumb-zone Drift button** on touch devices: the handbrake (`#btnHb`) becomes
  a fixed 84px round button bottom-right under `pointer:coarse` — the most-held
  control moves to the thumb; desktop keeps it in the toolbar. Drag-steering,
  window-level release and the 24 client-px thresholds are unchanged.
- **Readable canvas text on phones**: countdown / OFF ROAD / lap-toast fonts
  scale up as the canvas CSS-scales down (cached on resize/orientationchange);
  OFF ROAD was ~6px on a 375px phone before.
- **Haptics**: 10ms tick on drift press, [25,45,25] on a new best — guarded, never looping.
- **Rotate hint** in portrait on touch devices (the 800×520 track wants landscape).

## Visuals
Pseudo-3D look (2026-12-27 wave): deep gradient backdrop with a faint neon
grid, the road rendered as a slab with an offset drop-shadow under-layer and
gradient asphalt, and a drop-shadow copy under the car for volume.
Render-only — physics, spline geometry, lap/ghost logic and touch steering
are unchanged.

## Mobile-perf pass (b1, 2026-12-29)
Render-only, visually equivalent: the road layer — slab drop-shadow stroke,
gradient surface stroke and the two full-perimeter glowing edge strokes — is
static in screen space per run (tracks are built once at load and never
mutated), so those four full-perimeter strokes (two shadow-blurred over the
whole track bounding box) are now drawn once into an offscreen canvas keyed on
the track object and blitted with a single `drawImage` per frame. Track
switching rebuilds the cache. Kept as-is (≤2 calls/frame): car glow and the
lap-toast text shadow. Physics, spline geometry, lap/ghost logic, checkpoints
and touch steering untouched.
