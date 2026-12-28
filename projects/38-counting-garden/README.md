# 38 - Counting Garden (Kids Learning)

## Overview
A gentle, encouraging math game for kids aged 3-6. Count colorful objects and solve simple addition/subtraction problems with visual aids and multiple-choice answers. Builds number sense and basic arithmetic skills through positive reinforcement.

## How to Play
- **Goal**: Answer 8 questions correctly per level
- **Problem Types**:
  - Counting: Count objects in a group
  - Addition: Add two groups together
  - Subtraction: Subtract from a group
  - Mixed: Combination of operations

## Levels
- **Level 1**: Easy counting (1-5 objects)
- **Level 2**: Simple addition (sums up to 10)
- **Level 3**: Subtraction (differences up to 5)
- **Level 4**: Mixed operations (up to 16)

## Controls
- **Mobile/Tap**: Tap answer buttons
- **Keyboard**: Number keys 1-4, or arrow keys + Enter
- **Mouse**: Click answer buttons

## Features
- Visual dot representations (green and orange dots)
- Four multiple-choice answers per question
- Gentle hint system: first wrong answer shows hint, second shows correct answer
- Encouraging feedback with star ratings
- No time pressure - learning-focused
- Progress tracking through questions
- Mobile-optimized with large touch targets

## Technical Details
- Single HTML file, ~600 lines
- DOM-based rendering (not canvas)
- Math generator creates random problems per level
- Dot groups rendered as CSS circles
- Responsive layout adapts to screen size
- All graphics procedurally generated

## Design Document
See [`ideas/38-counting-garden.md`](../../ideas/38-counting-garden.md) for complete game design and mechanics.

## Status
- **Type**: Educational/Math
- **Age Range**: 3-6 years
- **Skills**: Counting, addition, subtraction, number recognition
- **Scope**: Small-Medium
- **Verification**: headless-tested (1200 generated questions across all 4 levels — unique options, valid subtraction, non-negative answers); browser playtest pending

## Hybrid audit pass (m9, 2026-12-29)

Experience-engine workflow-2 audit + haptics pass. Render-only changes (kids tier — encouragement only, never punishing):
- **Haptics** (guarded): correct answer `[15,30,15]`, wrong answer 25 (gentler than the house 30), level-select tap 8, results screen `[30,50,30]` for 3 stars else `[15,30,15]`.
- Audit strengths confirmed unchanged: timers cleared on reset/advance/menu (no stale-answer leaks), double-tap guard on `pendingCheck`, `SFX.unlock` inside a user gesture, `speechSynthesis.cancel()` before speak, no persistence by design (learning game — nothing to lose).

## Reduced-motion pass (p6, 2026-12-29)
- CSS-only: the four transition rules (home pill, level-select buttons, main buttons, answer buttons) snap under `prefers-reduced-motion:reduce`. DOM-based game — no canvas motion to gate; answer feedback is color/class-based.
- Render-only: question generation, hint system, star scoring and level flow untouched.

## Sound-controls pass (c3, 2026-12-29)
Sound control added (no gameplay change): a fixed light-green mute pill
(♪/🔇 + on/off) stacked under the home pill (top:64 left:12 — home is
border-box, bottom edge y=56, + 8px gap), `z-index:1000`. DOM game with TWO
sound outputs, so TWO gates: `if(muted)return;` at the top of the SFX IIFE's
`tone()` (all chimes — click, correct, wrong) AND at the top of `speak()`
(the speechSynthesis voice — questions and feedback). The stray
`speechSynthesis.cancel()` stays ungated (cancel is silent), and `SFX.unlock()`
still creates the context on Start tap (harmless when muted). State persists
under `cg_sound` (guarded, house pattern) — a preference, not game state, so
the m9 "no persistence by design" note (scores/progress) is unaffected.
Haptics (`buzz`) stay independent of mute, per house precedent. No
container-level pointerdown handler exists, so nothing can swallow the pill.