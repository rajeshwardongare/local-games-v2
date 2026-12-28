# 39 - Rainbow Blocks (Kids Learning)

## Overview
A simplified, kid-friendly Tetris-style block matching game for ages 3-6. Colorful blocks fall from the top and players arrange them to complete rows. Builds spatial reasoning, pattern recognition, and strategic thinking through bright, cheerful visuals.

## How to Play
- **Goal**: Stack blocks to complete full rows and clear them
- **Blocks**: 7 different tetromino shapes, each with a unique color
- **Game Over**: When blocks reach the top of the board

## Controls
- **Mobile/Touch**: 
  - Swipe left/right to move
  - Swipe down to drop faster
  - Tap to rotate
- **Keyboard**:
  - ← → Arrow keys: Move left/right
  - ↑ Arrow or Space: Rotate
  - ↓ Arrow: Drop faster
- **Gamepad**: D-pad to move, A/X to rotate

## Features
- Simplified for young kids:
  - Constant gravity (no acceleration)
  - No hold piece feature
  - No combo system
  - Larger cells (30px vs typical 20px)
  - Smaller board (8×14 vs 10×20)
- Bright, high-contrast color palette
- Clear visual feedback
- Star ratings based on lines cleared
- Tutorial screen with instructions
- Mobile-optimized with swipe gestures

## Technical Details
- Single HTML file, ~700 lines
- Canvas-based rendering at 400×600
- 8×14 grid with 30px cells
- 7 tetromino shapes (I, J, L, O, S, T, Z)
- Simple collision detection
- Line clearing when row is complete
- Synthesized sound effects (Web Audio API)
- All graphics procedurally drawn

## Design Document
See [`ideas/39-rainbow-blocks.md`](../../ideas/39-rainbow-blocks.md) for complete game design and mechanics.

## Status
- **Type**: Puzzle/Spatial
- **Age Range**: 3-6 years
- **Skills**: Spatial reasoning, pattern recognition, strategic thinking
- **Scope**: Medium
- **Verification**: headless-tested (rotation bounds for all 7 shapes, line-clear logic, gravity sim to game-over, top-out detection); browser playtest pending

## Differences from 13 Blokfall
This is a simplified version designed specifically for young children:
- No advanced features (hold, kicks, combos)
- Slower, constant gravity
- Larger, more visible blocks
- Simpler scoring (just count lines)
- More encouraging feedback
- Tutorial-first approach

## Mobile-first pass (m4, 2026-12-29)
- **Haptics** (`navigator.vibrate`, guarded `buzz()`): lock-in `10`; line clear `15`, tetris-scale (4+) clear `[25,45,25]`; results screen `[25,45,25]` on a new best vs flat `60` otherwise.
- Render/controls-only: board geometry, piece RNG, gravity and swipe/pad controls untouched. Already mobile-first (portrait board, fixed `#touch-controls` pad, canvas CSS scaling) — no rotate hint needed.

## Reduced-motion pass (p7, 2026-12-29)
- CSS-only: `#home-btn` and `.btn` transitions snap under `prefers-reduced-motion:reduce`.
- The brief line-clear flash (0.2s single fade) stays — localized feedback, house call from 13. Block fall/rotation and swipe controls are gameplay — untouched.

## Sound-controls pass (c4, 2026-12-29)
Sound control added (no gameplay/render change): a fixed light-blue mute pill
(♪/🔇 + on/off) stacked under the home pill (top:64 left:12 — home is
border-box, bottom edge y=56, + 8px gap), `z-index:1000`; the fixed
`#touch-controls` pad is bottom-center, so top-left is the only clear slot.
State persists under `rb_sound` (guarded, house pattern — matching the
existing `rb_best_lines` prefix). Every sound routes through the single
`playSound(type, lines)` choke point (one `createOscillator` per cue, the
clear-line ladder included), so one `if(muted)return;` gate at its top covers
all cues. Haptics (`buzz`) stay independent of mute, per house precedent. The
pill carries no transition/scale — the p7 reduced-motion block gates the
listed selectors only. No container-level pointerdown handler exists, so
nothing can swallow the pill.