# 41 - Math Meadow (HIDDEN GAME)

> **Not linked from the launcher.** Open `index.html` directly to play.
> This is intentional — the audit's "UNLINKED PROJECTS" notice for this
> folder is expected.

## Overview
A calm, self-paced math playground inspired by
[Meadow Math](https://github.com/alsatianco/meadowmath) — "a wide, calm place
where math exists naturally" — for ages 4–10. No timers, no scores, no fail
states. Children learn by doing, not by being told.

## Activities
1. **🧱 Number Friends** — a number bar (3–12) you pull apart: tap anywhere on
   it to split into two parts, or nudge with ◀ ▶. The equation `a + b = N`
   assembles below; a flower blooms the first time you split each number.
   "🌱 New Number" grows a fresh bar.
2. **🔟 Make Ten** — six number tiles; tap two that sum to 10. They twinkle
   away and two new tiles grow in (the row always stays solvable). A wrong
   pair just wobbles — nothing is lost. Endless pair counter.
3. **🎨 Pattern Trail** — a trail of colored shapes following AB, ABC, or AAB
   patterns. Tap the next shape from three choices; correct answers extend
   the trail forever.

## Controls
- All-tap (mobile-first): tap bar / tiles / choices. ≥44px targets.
- Keyboard bonus: ← → nudge split, N new number, 1/2/3 pattern choices.

## Technical
- Single-file HTML, DOM/CSS (no canvas), zero dependencies
- Soft synthesized chimes via one shared guarded AudioContext
- No localStorage — pure exploration, nothing to persist
- `#home-btn` launcher pill still present (usable if opened directly)

## Status
- **Type**: Educational / calm exploration
- **Age Range**: 4–10 years
- **Skills**: number sense, part-whole decomposition, addition, patterns
- **Scope**: Medium
- **Visibility**: hidden from launcher by request