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

## Mobile UX validation pass (mux, 2026-12-29)
Experience-engine interface/input audit from the mobile point of view. One
input bugfix + render-only additions; physics, spline geometry, lap/ghost
logic, RNG order and storage keys untouched.
- **Drift-release bugfix (input):** `hbEnd` now tracks the drift pointer id —
  previously *any* window `pointerup` (e.g. lifting the steering finger)
  cancelled a held handbrake, breaking the two-thumb steer+drift grip.
- **Touch indicator (render):** while dragging, the canvas draws an origin
  ring + vector to the finger, coloured by the active axis (cyan steer,
  green thrust, orange brake) using the same 24-client-px thresholds as the
  input, so visual and physics never disagree. Drag-steering had zero
  feedback before.
- **Countdown onboarding (render):** touch devices get a one-line control
  hint (`drag ⟷ steer · ↑ gas · ↓ brake`) under the 3-2-1-GO countdown —
  invisible training instead of a modal.
- **Landscape-phone fit (CSS):** at `pointer:coarse` + landscape ≤500px the
  title/sub/footer are hidden and the vh reserve rebalanced — the race no
  longer overflows into page-scroll mid-race on a 360px-tall phone.
- **Safe-area Drift button (CSS):** `env(safe-area-inset-*)` keeps the
  thumb-zone handbrake clear of the iOS home indicator / Android gestures.
- **HUD + menu compression ≤480px (CSS):** tighter gaps/font so the five
  HUD chips wrap cleanly; `touch-action:manipulation` kills double-tap zoom.

## Space-utilization pass (mux2, 2026-12-29)
Render-only; physics, spline geometry, lap/ghost logic, RNG order and storage
keys untouched.
- **HUD floats over the canvas** as chips (`pointer-events:none`, so drags
  pass through) — the separate HUD row is gone; on ≤480px the ghost chip
  hides (redundant: menu shows ghost ✓, Δ shows pace).
- **Bigger canvas:** width cap 960→1160px with rebalanced vh reserves
  (120px base / 96px ≤900h / 66px landscape-phone).
- **Per-track view zoom (`fitZoom`):** each track's bounding box (+ road
  margin) is fitted to the canvas via a render transform — the ~20–30%
  world-space dead margins around the splines are gone. World pass draws
  under the zoom; overlays (indicator, countdown, toasts) draw in screen
  space. The road cache rasterizes at zoom resolution so it stays crisp.
- **Fullscreen:** ⛶ button (SVG corners icon) / `F` key; title, sub and
  footer hide in `:fullscreen`; guarded no-op on iOS (unsupported).
- **Menu track thumbnails:** each card renders its spline as a mini
  route-map preview (150×96 @2x) — read-only over built geometry.

## Portrait race guard + icon alignment (mux3, 2026-12-29)
- **Rotate prompt:** starting a race on a portrait phone shows a full-screen
  guard (the web cannot force orientation — iOS has no API). "Fullscreen
  landscape" requests fullscreen then `screen.orientation.lock('landscape')`
  (Android honors it; iOS silently falls back); "Play in portrait anyway"
  downgrades to the small rotate hint for the rest of the race. The race
  auto-pauses while the guard shows (help-overlay pattern) and resumes on
  dismiss/rotate. Re-arms on every new race.
- **Icon alignment:** ⏸/♪ unified to 1.05rem on flex-centered buttons so
  the mixed emoji/glyph/SVG top bar reads as one row.
- **Race chrome hides + canvas expands (mux7, superseding mux4's 22% dim):**
  during live play (phase "run", unpaused) the toolbar, title and sub
  collapse away and the canvas width rule re-reserves the freed strip
  (0.25s width transition; `updateCvScale` re-runs after it settles). A
  floating ⏸ button (top-right, 44px) keeps pause reachable on touch; the
  thumb-zone Drift button survives the collapsed toolbar because
  `position:fixed` isn't clipped by a `height:0;overflow:visible` parent.
  Countdown, pause, menu and overlays restore the full chrome.
- **Centered pause message + tap-to-resume (mux4):** "PAUSED" is optically
  centered (`textBaseline:middle`, the old alphabetic baseline sat high)
  with a resume hint line — "tap the track to resume" on touch, "press P or
  ▶" on desktop. A canvas tap/click resumes the race (the help & portrait
  overlays cover the canvas, so this can't misfire; the resuming tap never
  starts a steer-drag).
- **OFF ROAD warning pill (mux4 → mux10):** amber pill on a dark chip, now
  **screen-centre** like every other message (PAUSED owns the centre while
  paused, so the warning waits for resume); the old top/bottom anchors read
  as disconnected from the action.

## Play options (mux5, 2026-12-29)
User-requested feature batch: input-option and HUD/storage-only changes —
physics, spline geometry, lap-advance logic and RNG order untouched. All new
storage reads/writes use the guarded pattern (`nd_easy`, `nd_mode`,
`nd_last`); corrupt or blocked values fall back to defaults.
- **▶ PLAY button:** big glowing primary action on the menu (house
  title-screen pattern) — starts the last raced track (`nd_last`, set by any
  Race tap). The per-track Race buttons remain.
- **Mode toggle — Time Trial / Practice:** Practice runs free: ghost hidden,
  best/Δ/ghost HUD chips hidden, a magenta `practice` chip shows instead,
  and laps only raise a plain `LAP x.xxx` toast — bests, ghosts and
  `localStorage` are never touched, so time-trial records stay clean.
- **Controls toggle — Normal / Easy (auto-gas):** Easy injects throttle
  during the live run phase only (`up()` feeds the same THR term the drag
  path uses); the brake drag cancels auto-gas so ↓ still slows the car.
  Countdown, menu and keyboard paths unaffected.
- **Dynamic controls summary** under the menu reflects device (touch vs
  keyboard) × mode, so the current scheme is always visible before racing.
- Help overlay documents both toggles.

## Menu wizard (mux8 → mux9, 2026-12-29)
Render-only DOM/CSS plus step swapping; the option setters are the same
guarded-storage calls as mux5.
- **One step on screen at a time** (user request — "don't show all at once"):
  step 1 = ▶ PLAY only; step 2 = "Pick your run" (segmented `MODE [Time
  Trial | Practice]` + `CONTROLS [Easy | Normal]` pick rows, both options
  always visible, active one highlighted, 44px targets) + Back/Next;
  step 3 = "Pick your track" cards; tapping a card starts the race.
- **Whole card is the tap target** in step 3 (no separate Race button);
  the per-track `clear` button stops propagation so wiping a record never
  launches a race.
- Menu button and boot both reset the wizard to step 1.
- Controls summary line lives under the pick rows so the active scheme is
  readable before committing to a track.

## Wide-screen side rails (mux6, 2026-12-29)
Render-only; render/DOM only — physics, lap logic and storage untouched.
- **Side rails claim the dead screen edges** on roomy desktops
  (`min-width:1480px`): left rail = LAP / BEST / Δ, right rail = SPEED /
  GHOST / practice-mode chip. Rails sit at the screen edges (auto margins),
  the canvas stays centred.
- **Canvas chips retire at that width** (`#hud{display:none}`) — the same
  numbers live in the rails instead of duplicating on screen.
- **One writer, two homes:** the loop's `hudSet`/`hudDelta` helpers write
  every value to both the chip and its rail mirror, so the two can never
  diverge; practice-mode hide/show classes apply to both automatically.
- Narrow screens, tablets and phones keep the floating canvas chips
  (no side space to claim there).
- **mux8 — the chip row splits to the sides below that width:** a flexible
  `#hud .hudGap` spacer pushes lap+best to the left edge and Δ+ghost+spd to
  the right edge, so the top-centre strip (countdown, OFF ROAD pill, lap
  toasts) and the track beneath it stay clear. Chip backgrounds moved from
  `#hud span` to `#hud > span` so inner value spans render as plain text
  inside their chip instead of nested pills.
