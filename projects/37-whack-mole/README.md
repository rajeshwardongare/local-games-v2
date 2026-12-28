# 37 - Whack-a-Mole (Kids Learning)

## Overview
A fast-paced reaction and recognition game for kids aged 3-6. Tap moles that pop up from holes in a 3×3 grid. Different mole types give different points and effects, building hand-eye coordination and quick decision-making.

## How to Play
- **Goal**: Tap as many moles as possible before time runs out
- **Mole Types**:
  - 🐹 Normal mole: 1 point
  - ✨ Gold mole: 3 points (appears faster!)
  - 🪖 Helmet mole: 2 points (needs 2 hits)
  - ⏰ Clock mole: 1 point + adds 3 seconds to timer
  - 💣 Bomb: -2 points (don't tap!)

## Controls
- **Mobile/Tap**: Tap directly on the mole or hole
- **Keyboard**: Arrow keys to select hole, Enter/Space to hit
- **Mouse**: Click on holes

## Features
- Three difficulty levels (Easy 60s, Normal 45s, Hard 35s)
- Combo system: every 4 consecutive hits increases multiplier
- Accuracy tracking
- Star ratings based on score
- Bright, cheerful visuals with procedural mole designs
- Synthesized sound effects (Web Audio API)
- Mobile-optimized with large touch targets

## Technical Details
- Single HTML file, ~800 lines
- Canvas-based rendering at 800×600
- 3×3 grid with 9 holes
- Mole state machine: idle → rising → up → hiding
- Particle effects on hit
- Screen shake on bomb
- All graphics procedurally drawn (no external assets)

## Design Document
See [`ideas/37-whack-mole.md`](../../ideas/37-whack-mole.md) for complete game design and mechanics.

## Mobile-first pass (m4, 2026-12-29)
- **Haptics** (`navigator.vibrate`, guarded `buzz()`): good mole `12`, helmet-mole crack `10`, bomb `60`, miss `30`; results screen buzzes `[25,45,25]` on a new best vs flat `60` otherwise.
- **Rotate hint**: landscape 4:3 board — a portrait-phone nudge (fixed bottom strip, `pointer:coarse` + portrait media query only).
- Render/controls-only: grid geometry, mole state machine, combo/score logic and rect-mapped taps untouched.

## Status
- **Type**: Reaction/Arcade
- **Age Range**: 3-6 years
- **Skills**: Hand-eye coordination, decision making, reaction time
- **Scope**: Medium
- **Verification**: headless-tested (full-round sim, all 5 mole types, combo multiplier, spawn bounds); browser playtest pending

## Sound-controls pass (c3, 2026-12-29)
Sound control added (no gameplay/render change): a fixed light-theme mute pill
(♪/🔇 + on/off) stacked under the home pill (top:64 left:12 — home is
border-box, bottom edge y=56, + 8px gap), `z-index:1000` above the z-900
overlays so it works on menu/results/pause screens too; pause-btn owns
top-right during play and the rotate hint is bottom-center, so under-home is
the only clear slot. State persists under `wm_sound` (guarded, house
pattern — matching the existing `wm_best_` prefix). Every sound routes through
the single `playSound(type)` choke point (one `createOscillator`, no speech),
so one `if(muted)return;` gate at its top covers all cues including the
combo pitch ladder. Haptics (`buzz`) stay independent of mute, per house
precedent. No container-level pointerdown handler exists, so nothing can
swallow the pill.