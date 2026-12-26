# 11 — Seedwords

**Genre:** Word deduction puzzle (daily challenges, fully offline) · **Scope:** Small (a weekend)

## Pitch

Wordle-class word guessing where the "daily" never needs a server: the word list is bundled and the daily puzzle is derived deterministically from the date, so everyone offline gets the same word on the same day. Around that core: endless practice, hard mode, streaks, and a results card you can copy to your clipboard as text.

## Core loop

1. Guess a 5-letter word in 6 tries; tiles flip green/amber/gray with the duplicate-letter rules.
2. Modes: **Daily** (seed = date), **Practice** (any word in the list), **Mini-streak** (5 quick rounds).
3. Keyboard input with an on-screen keyboard showing used-letter states.
4. Results card: emoji tile grid + stats, copyable to clipboard.

## Controls

Physical keyboard (letters, Enter, Backspace) + clickable on-screen keyboard. All results persisted to `localStorage` (streaks, win%, distribution histogram).

## How to build it offline

- **Word list:** ~1,500 common 5-letter words as a single JS string split on spaces (~10 KB). Guess validator = same list (a slightly loose allowlist is fine offline).
- **Determinism:** `word = list[hashCode(dateString) % list.length]` — pure function, no network, shareable between machines.
- **Rendering:** DOM + CSS grid; flip animations are pure CSS. No canvas needed at all.
- Keep the whole game under a single `index.html` of ~500 lines.

## Art & audio

Typography-forward: big high-contrast tiles, system-ui font stack. Minimal Web Audio: key clack, tile flip tick, fanfare arpeggio on win. Sound toggle persisted.

## Stretch goals

- Word lengths mode (4–7 letters, list included at those lengths).
- "Seed challenge": share a number, both play the same word — paste-the-seed play.
- Theme packs bundled as extra word strings (science words, etc.).
