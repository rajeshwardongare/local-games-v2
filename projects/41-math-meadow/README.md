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
- No game-state localStorage — pure exploration, nothing to persist; the only stored key is the `mm_sound` mute preference (c4)
- `#home-btn` launcher pill still present (usable if opened directly)

## Status
- **Type**: Educational / calm exploration
- **Age Range**: 4–10 years
- **Skills**: number sense, part-whole decomposition, addition, patterns
- **Scope**: Medium
- **Visibility**: hidden from launcher by request

## Hybrid audit pass (m10, 2026-12-29)

Experience-engine workflow-2 audit + haptics pass. Render-only changes (calm kids tier —
gentle values throughout):
- **Haptics:** bar split / ◀ ▶ nudge / new-number 8 (one tick per interaction; when a split
  triggers the first bloom, `nfMaybeBloom` now returns whether it bloomed so the celebration
  `[25,45,25]` wins over the plain tick), tile select 8, Make-Ten pair found `[15,30,15]`,
  wrong pair 25 (joins the existing wobble + "Try another friend!"), Pattern-Trial correct
  `[15,30,15]` / wrong 25 (joins "You can try once more!").
- Audit strengths confirmed unchanged: the deny layer was already exemplary (wobble
  animation + gentle messages, nothing lost), rect-mapped bar taps, keyboard bonus path,
  zero timers/scores/game-state persistence by design (the only stored key is the c4 `mm_sound` mute preference).
- L (unchanged): edge nudges silent (bar ends are visually obvious); the 420 ms tile-replace
  timeout can fire while another panel is open (harmless state update, grid rebuilds on return).

## Reduced-motion pass (p7, 2026-12-29)
- CSS-only: every transition (home pill, tabs, meadow buttons, flower, tiles, pattern choices, number-bar halves + divider) snaps under `prefers-reduced-motion:reduce`, and the three effect animations (flower `bloom`, tile `wobble`, trail `pop`) are disabled.
- The deny cue still reads without the wobble: gentle message + soft tone + buzz 25 remain (the wobble was paired with them, not load-bearing alone); bloom/pop are celebration-only — the equation and messages carry the result.
- No JS changes: bar math, pair checking, pattern generation and panel flow untouched.

## Sound-controls pass (c4, 2026-12-29)
Sound control added (no gameplay change): a fixed light-sage mute pill
(♪/🔇 + on/off) stacked under the home pill (top:64 left:12 — home is
border-box, bottom edge y=56, + 8px gap), `z-index:1000`; the page content
(title, subtitle, tabs) is centered, so the left edge is clear. State
persists under `mm_sound` (guarded, house pattern). Every sound routes through
the single multi-line `tone()` — the `sndPop`/`sndYay`/`sndSoft` wrappers all
call it and the file has one `createOscillator` — so one `if(muted)return;`
gate after its signature covers all cues. Haptics (`buzz`) stay independent
of mute, per house precedent. DOM game — no container pointerdown handler, so
nothing can swallow the pill.