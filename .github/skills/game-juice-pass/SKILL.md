---
name: game-juice-pass
description: Use when adding or reviewing game feel ("juice") and mobile screen utilization in a game — audio gap-fill, haptics, hit-stop, particles, screen shake, coaching hints, immersion passes, or full-screen canvas layout — without touching gameplay systems.
---

# Game Juice Pass for Single-File HTML5 Games

Juice is a **separate, render/feedback-only pass**. It makes the game feel
alive without changing what the game *is*. Distilled from the Deep Ascent
passes (audio gap-fill, mf mobile-first UX, mf2 immersion, b6 feedback,
H2/H3 screen-utilization) and the Orbit Dash merge.

## Golden rule: the gameplay firewall

A juice pass must never touch:

- Level/trench generation, collision geometry, hitboxes, physics
- Scoring formulas, drain rates, win/lose conditions
- **Seeded-RNG draw order** — dailies break if a juice effect consumes a
  seeded rng draw. All decorative randomness (particles, bubbles, shake,
  audio pitch jitter) uses `Math.random` only.
- Storage keys (new keys are allowed only for pure UX flags like a
  first-run coaching flag, e.g. `da_seen`)

State the firewall explicitly in the pass's README section and commit
message ("render-only", "input/UX-only", "audio-only").

## Audio gap-fill

Walk the event list and find actions with **no sound**:

- Every damage/contact event (wall scrape, hull hit) — pair the existing
  `navigator.vibrate` buzz with a quiet synth tick.
- Every pickup — keep the base blip, add a themed layer (bubble cascade for
  air, electric flicker for battery, metallic knock for scrap).
- Ambient loops (engine, exhaust, waves) — short chirps gated by probability
  (~35%) **and** a time throttle (~450 ms) so they never machine-gun.
- Throttle repeating cues at the call site with a cooldown timestamp
  (`performance.now() - last > N`), not inside the synth.

Synth rules (house style):

- All sound is Web Audio oscillators — no files. Reuse the game's existing
  `SFX` module and its `b(freq, dur, type, vol)` helper where possible.
- Guard context creation in try/catch; create/resume inside a user gesture
  (`unlock()` on the start button).
- Add `<meta name="audio-session-activation" content="playback">` when cues
  fire **outside** button taps (iOS otherwise routes them through the
  ringer/silent switch).
- Mute toggle persisted in `localStorage`; every cue checks the mute flag.

## Haptics

- `navigator.vibrate` wrapped in try/catch via a `buzz(ms)` helper.
- Keep it sparing: ~8–20 ms for pickups/scrapes, longer only for death.
- Feature-detect — iOS Safari has no `vibrate`; absence must be silent.

## Impact feel (collision juice)

- **Hit-stop:** freeze the update loop 60–90 ms on impact
  (`if(hitStopT>0){hitStopT-=dt;return;}`) — before any state mutation.
- **Screen shake:** translate the canvas a few px, decaying with
  `shakeT`; amplitude scaled by impact severity.
- **Hit flash:** brief translucent red overlay, alpha decaying.
- **Forgiving hitboxes:** collision radii at ~75% of visual size so near
  misses read as skill, not cheating.
- Gate shake/flash/particles behind `prefers-reduced-motion` (`RM` flag);
  keep the *information* (toast text, color change) when motion is off.

## Invisible training (coaching hints)

- First-ever run only: a one-line hint pinned to the screen bottom that
  fades out and **yields the moment real input arrives**.
- Persist a seen-flag (`localStorage`, guarded try/catch) so returning
  players never see it. No popups, no flow breaks, no dismissal button.

## Immersion pass (chrome steps aside)

- During active play, hide page chrome (title, tagline, footer, menu/help
  buttons) via a body class toggled in the screen-switch function
  (`body.playing`); keep essential in-play controls (pause, primary action).
- **Both directions:** in-dive-only controls (lamp, pause, run-specific
  buttons) must also be hidden on the landing screen —
  `body:not(.playing) #btnLamp,body:not(.playing) #btnPause{display:none}`.
  A control that means nothing before the run starts is noise.
- Restore all chrome on menu/death screens. Render-only.

## Screen utilization (H2/H3 — the canvas earns the viewport)

Audit screenshots at 390×844 portrait and 568×320 landscape. Two failure
modes to hunt for:

- **Dead zone below the trench:** a fixed aspect-ratio cap
  (`width:min(96vw,880px)`) leaves most of a tall phone empty. During play,
  let the canvas claim the freed height:

  ```css
  @media(orientation:portrait){
    body.playing #game{flex:1;display:flex;flex-direction:column;min-height:0;width:100%;}
    body.playing canvas{flex:1;min-height:0;height:auto;object-fit:contain;}
  }
  ```

  `object-fit:contain` keeps the intrinsic bitmap undistorted (letterbox
  bars blend into the page background). Safe **only if** pointer input is
  delta-based (`clientX/Y` differences) or mapped through
  `getBoundingClientRect()`; absolute-position hit-testing would need the
  letterbox offset subtracted.
- **Chrome reserve mismatch:** when the immersion pass hides chrome, the
  canvas height term (`calc((100vh - Npx)*aspect)`) must shrink its reserve
  `N` to the *remaining* chrome (HUD + kept buttons + padding), not the
  menu-time total. Measure, don't guess.
- **Landing screen ergonomics:** center the primary CTAs vertically
  (`#menu{flex:1;justify-content:center}`) so they land in the thumb zone
  instead of stranding under the header; bump them to ~52px min-height.
- **Fixed-position hints collide with footers:** a `position:fixed` rotate
  hint or toast at the bottom overlaps the footer on the landing screen.
  Scope such hints to the one screen where they're advice (landing only),
  and give the footer bottom padding when they coexist.
- All of the above is CSS-only; the intrinsic canvas size, physics, and RNG
  stay untouched.

## Short-landscape chrome budget

On `max-height:480px` landscape phones, header + HUD + footer can exceed the
canvas reserve. Measure actual chrome height, hide `.sub`/footer, tighten
padding, and reserve extra px (browser chrome makes the visual viewport
shorter than the 100vh the media query keys off). Layout-only change.

## Verification

- Headless vm harness (stub DOM/canvas/audio, append a driver exposing
  internals): assert each new cue fires on its event, throttles hold,
  hit-stop duration, mute persistence, coach shows once and yields to input.
- Re-run `node tools/audit.js` (user-run via `!` when agent Bash is blocked).
- **Screenshot audit:** ask the user for landing-screen and in-game
  screenshots on their phone — dead zones, stranded CTAs, and overlapping
  fixed elements are invisible to headless checks. Iterate until both
  screens look right.
- Note in the README that physical-device testing was not performed when
  only emulation/headless checks ran.