# 40 - Word Garden (Kids Learning English)

## Overview
An English vocabulary building game for ages 5-10 where children learn spelling and word recognition by growing a virtual garden. Each correct word answer helps flowers bloom, creating a nurturing environment for language learning. Perfect for primary school students learning English as a second language.

## How to Play
- **Goal**: Listen to words and choose the correct spelling to grow your garden
- **Gameplay**: 
  - Hear a word pronounced aloud
  - Choose from 4 spelling options (1 correct, 3 common misspellings)
  - A correct answer blooms that question's flower outright; a question missed
    twice still sprouts — effort grows, nothing is punished
  - Complete all 8 flowers to finish the round

## Levels
- **Beginner**: Simple words (cat, dog, red, blue, one, two, mom, dad)
- **Intermediate**: Common words (apple, banana, book, teacher, tree, flower)
- **Advanced**: Complex words (sunny, cloudy, school, store, read, swim)

## Features
- **Audio pronunciation**: Web Speech API speaks each word clearly
- **Visual garden**: Watch flowers grow as you answer correctly
- **Gentle hints**: First wrong answer shows a hint, second shows correct spelling
- **Streak bonus**: 5 correct in a row earns +20 bonus points
- **Perfect round bonus**: All 8 correct = +50 bonus points
- **Three difficulty levels**: Progress from simple to complex vocabulary
- **48 words total**: 16 words per level across different categories
- **Encouraging feedback**: Positive reinforcement, no pressure
- **Mobile-optimized**: Large touch targets, responsive layout

## Controls
- **Mobile/Tap**: Tap answer buttons, tap speaker to replay audio
- **Keyboard**: 
  - Number keys 1-4: Quick select answer
  - Space/Enter: Replay audio pronunciation
  - Arrow keys: Navigate options
- **Mouse**: Click answer buttons or speaker icon

## Learning Objectives
- **Spelling accuracy**: Practice correct letter sequences
- **Listening skills**: Recognize words when spoken
- **Vocabulary building**: Learn 48+ common English words
- **Phonemic awareness**: Connect sounds to letters
- **Confidence building**: Positive reinforcement environment

## Technical Details
- Single HTML file, ~800 lines
- DOM-based rendering with CSS animations
- Web Speech API for audio pronunciation
- Procedurally drawn flower graphics (CSS)
- Responsive layout adapts to screen size
- localStorage for progress tracking (future enhancement)

## Design Document
See [`ideas/40-word-garden.md`](../../ideas/40-word-garden.md) for complete game design and mechanics.

## Status
- **Type**: Educational/English Learning
- **Age Range**: 5-10 years
- **Skills**: English spelling, listening, vocabulary
- **Scope**: Medium
- **Verification**: headless-tested (all 48 words have unique valid misspellings, garden growth stages, round setup); browser playtest pending (Web Speech API needs a real browser)

## Hybrid audit pass (m10, 2026-12-29)

Experience-engine workflow-2 audit + haptics pass. Render-only changes (kids tier —
encouragement only, never punishing):
- **H — unreachable reward fiction:** each question gave a flower ONE chance and
  `updateFlower` advanced a single stage, so flowers topped out at 'sprout' — 'bud'/'mature'
  (and the menu's "Complete all flowers to win!") could never happen, and the mature-flower
  petal CSS never rendered. A correct answer now **blooms the flower outright** (matching the
  menu's promise); two wrongs still **sprout** it (consolation — effort rewarded, zero
  punishment; hint-then-correct still blooms). `gardenState` is purely visual — scoring/flow
  untouched.
- **Haptics:** correct `[15,30,15]`, streak-5 bonus `[25,45,25]`, wrong 25 (gentler than house
  30), level-select 8, results `[30,50,30]` for 3 stars else `[15,30,15]` (0 stars still gets a
  gentle buzz).
- Audit strengths confirmed unchanged: timers cleared on load/menu (no stale hint/advance),
  double-tap guard, `speechSynthesis.cancel()` before speak, ☆ star placeholders.
- L (by design, unchanged): no persistence (learning game — the doc's storage idea is a future
  enhancement); audio replay has no extra cue (the speech IS the feedback).

## Adaptation Notes
Adapted from [tamakiramimy/kids-learning-games](https://github.com/tamakiramimy/kids-learning-games) repository's "Word Garden" (单词花园) concept:
- Simplified for standalone single-file implementation
- Removed complex bridge-building mechanics
- Added garden growth visualization (seed → sprout/bloom)
- Made more suitable for English learners (not just Chinese)
- Added emoji hints for younger kids
- Implemented Web Speech API for pronunciation

## Sound-controls pass (c4, 2026-12-29) — no change (speech IS the gameplay)
Audited for the campaign-C sound-controls sweep and documented keep-as-is, in
the same category as 26's no-audio entry: the game's only sound output is the
speechSynthesis pronunciation of the target word — the exercise is "listen and
choose" (the word is never shown as text; the 🔊 button and Space/Enter replay
it on demand, and the m10 audit notes the speech IS the feedback). A mute pill
would silence the question itself and make the exercise unplayable, and there
are no chimes to gate (zero Web Audio; haptics stay as they are). No change.