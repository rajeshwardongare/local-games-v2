# 43 - Orbit Dash

## Pitch
One-thumb hyper-casual arcade: a glowing core orbits a central ring. **Tap
anywhere** to reverse its direction or hop between the inner and outer track,
dodging incoming spikes and collecting energy shards. Speed escalates, shard
patterns get riskier, chaining shards builds a combo multiplier, and skimming
a spike without hitting it pays a **near-miss bonus**. Converted from a
hyper-casual game-dev prompt into the single-file, mobile-first house style.
Merged 2026-12-31 with the sibling Pulse Orbit build (44, since deleted) —
the merged game keeps Orbit Dash branding and adds the stricter mobile spec.

## Core mechanic
- The core orbits the ring center at angular speed `w` (direction `dir` = ±1).
- Two tracks: **inner** (radius `Ri`) and **outer** (radius `Ro`).
- **Tap** = one action, two outcomes by context (same-finger exclusivity —
  one gesture, mutually exclusive results):
  - core on a track and no shard "bait" nearby → **reverse direction**;
  - a shard sits within the hop window on the other track → **hop tracks**
    (short tween, ~120 ms) and collect it.
  This keeps the single tap readable: the game hops *for* you when hopping is
  the rewarding read, otherwise it reverses. (Nudging/priming: shard placement
  teaches the rule without text.)
- **Spikes** ride the tracks at fixed angular positions, rotating slowly with
  the field. Hitting one = run over (hit-stop + shake + bass drop).
- **Shards** spawn in patterns: singles, arcs along one track, and
  cross-track zigzags that force hop-decisions under time pressure.

## Escalation
- Angular speed ramps with elapsed time (capped); spike density and rotation
  speed ramp too; shard patterns shift from singles → arcs → zigzags.
- Combo: each shard within 2.5 s of the previous raises the multiplier (×1 →
  ×8 cap); the chain chime climbs a pentatonic ladder with each link. Chain
  break resets it. Variable-rhythm reward track (shard cadence is irregular)
  layered over the fixed-interval speed ramp.
- **Near-miss bonus:** a spike passing within a tight angular window just
  outside your hitbox on your own track pays +5 × combo with a floating text
  and a rising blip — risk-reward scoring.

## Controls
- **Tap / click anywhere** on the canvas — the only input. Keyboard: Space or
  Enter mirrors a tap (desktop parity).
- No drag, no hold — pure one-button. 44px+ touch surface = the whole canvas.

## Juice
- Particle burst on shard collect; glowing trail behind the core (fading
  polyline of past positions); screen shake + 60 ms hit-stop on collision;
  ring pulse on hop; `navigator.vibrate(15)` haptic on collisions where
  supported.
- Forgiving hitboxes: 75% of visual size for both spikes and shards.
- All motion gated behind `prefers-reduced-motion`.

## Procedural audio (Web Audio, no files)
- Shard chime: pentatonic ladder step per combo link (rises with the chain).
- Hop: soft blip. Reverse: lower blip.
- Game over: bass drop (descending saw + noise thud).
- AudioContext created/resumed inside the first tap (iOS gesture rule);
  mute toggle persisted (`od_sound`).

## Loop & state
- Start overlay (title + best + Tap to start) → run → game-over overlay
  (score, best, instant retry). High score in `localStorage` (`od_best`,
  guarded try/catch).
- `requestAnimationFrame` with clamped dt (`min(0.05, …)`) — identical speed
  on 60 Hz and 120 Hz screens; tab-return never catch-up loops.

## Visuals
- Portrait-first canvas scaled by `devicePixelRatio` for crisp Retina
  rendering; CSS-scaled layout (`width:min(96vw,…)`) with pointer coords
  mapped through `getBoundingClientRect()`.
- Dark space backdrop, glowing ring, neon core + trail, spike triangles,
  shard diamonds with halo; vignette. House pseudo-3D glow idiom.

## Mobile browser engineering (merged spec)
- `viewport-fit=cover`; `100dvh` with `100vh` fallback; `overflow:hidden`;
  `overscroll-behavior:none`; safe-area padding on body and overlays.
- Unified `pointerdown` input; selection/callouts/context menu disabled;
  ≥48px buttons in the lower thumb zone.
- `visualViewport` resize listener with `window.resize`/`orientationchange`
  fallback; DPR capped at 2; dt clamped ≤0.05 s.
- `visibilitychange` + `pagehide` auto-pause with a Resume overlay (clock
  reset on resume — no dt spike); landscape-on-small-screen rotate-back
  overlay that also pauses.
- Web Audio synth unlocked on first gesture; persisted mute (`od_sound`).

## Scope
- Single HTML file, canvas rendering, ~470 lines.
- Mobile: viewport meta, `touch-action:none` on canvas only, no page-level
  scroll traps, 48px buttons, safe-area padding.

## Status
`complete` — implemented + headless-verified (17/17 original assertions;
18/18 on the merged build: DPR cap, tap routing, combo, near-miss bonus,
spike death, 60 ms hit-stop, haptics, persistence, pause/resume, landscape
guard, mute). Browser playtest of the merged build still recommended.
