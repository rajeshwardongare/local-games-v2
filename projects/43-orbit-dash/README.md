# 43 - Orbit Dash

Single-file mobile-first arcade game: a glowing energy core orbits a central
ring; **tap anywhere** is context-routed — hops between the inner and outer
track when a shard baits the other track, otherwise reverses direction. Dodge
spikes, chain energy shards into a combo multiplier, and skim a spike without
hitting it for a **near-miss bonus** (+5 × combo).

Merged 2026-12-31 with the sibling Pulse Orbit build (former game 44, since
deleted): the merged game keeps Orbit Dash branding and storage keys
(`od_best`/`od_sound`) and carries the stricter mobile-browser spec.

## Files
- `index.html` — the whole game (HTML + CSS + JS + Web Audio synth). No assets, no network.

## Mobile browser engineering
1. **Viewport & safe areas:** `viewport-fit=cover`; `100dvh` (with `100vh`
   fallback), `overflow:hidden`, `overscroll-behavior:none`; safe-area padding
   on body and overlays.
2. **Touch & input:** unified `pointerdown` input; text selection, callouts,
   and context menu disabled; all buttons ≥48×48 px; toolbar in the lower
   thumb zone.
3. **Canvas & performance:** `visualViewport` resize listener (with
   `window.resize`/`orientationchange` fallback); `devicePixelRatio` capped at
   2; dt clamped to ≤0.05 s.
4. **Lifecycle & orientation:** `visibilitychange` + `pagehide` auto-pause
   with a Resume overlay (clock reset on resume, no dt spike); landscape on a
   small screen shows a rotate-back-to-portrait overlay and pauses.
5. **Audio & haptics:** procedural Web Audio synth unlocked on first gesture;
   mute toggle persisted (`od_sound`); `navigator.vibrate(15)` on collisions
   where supported.
6. **Juice:** 75% forgiving hitboxes, particle bursts, camera shake, 60 ms
   hit-stop on impact, instant restart button.

## Gameplay
- Two tracks (inner `R=92`, outer `R=168`), angular speed ramps 1.5 → 3.4 rad/s.
- Spikes ride the tracks with a slow field rotation; shard patterns: singles,
  arcs, cross-track zigzags.
- Combo ×1 → ×8 (2.5 s chain window); pentatonic ladder chime per link.
- Near-miss: +5 × combo with a floating text when a spike passes just outside
  your hitbox on your track.
- Best score persisted (`od_best`, guarded try/catch).

## Status
`complete` — headless-verified (18/18 assertions on the merged build);
browser/phone playtest of the merged build still recommended.