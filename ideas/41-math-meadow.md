# 41 - Math Meadow (hidden game)

> **HIDDEN GAME** — intentionally NOT linked from the root `index.html` launcher.
> Run it directly: open `projects/41-math-meadow/index.html`. The audit's
> "UNLINKED PROJECTS" notice for this folder is expected and intentional.

## Pitch
A calm, self-paced math playground inspired by [Meadow Math](https://github.com/alsatianco/meadowmath)
("a wide, calm place where math exists naturally") for ages 4–10. No timers, no
scores, no pressure — children understand math by doing, not by being told.
Three hands-on activities built around manipulatives:

1. **Number Friends** — a number bar you can pull apart and snap back together.
   Tap (or nudge with ◀ ▶) anywhere on the bar to split it into two parts and
   watch `N = a + b` assemble below. A flower blooms the first time you split
   each number. "New Number" grows a fresh bar.
2. **Make Ten** — a row of six number tiles. Tap two tiles that make 10; they
   twinkle away and two new tiles grow in their place. A wrong pair just wobbles
   — nothing is lost. Endless, gentle.
3. **Pattern Trail** — a trail of colored shapes (AB, ABC, AAB patterns). Tap the
   shape that comes next from three choices; correct answers extend the trail.

## Design principles (from Meadow Math)
- Hands-on interaction over explanation
- Visual thinking over text
- Curiosity over performance — no fail states, no timers, no streaks
- Calm exploration over pressure — soft pastels, slow animations, quiet SFX

## Controls
- Everything is tap/click: tap the bar to split, tap tiles to pair, tap choices.
- ◀ ▶ buttons nudge the split by one for fine control on phones.
- Keyboard: ← → nudge split, N new number, 1/2/3 pattern choices (bonus path).

## Technical
- Single-file HTML (DOM/CSS game — no canvas needed), zero dependencies
- Shared guarded AudioContext for soft synthesized chimes
- No localStorage needed (nothing to persist — pure exploration)
- Mobile: viewport meta, `touch-action:none`, ≥44px targets, flex-wrap chrome
- `#home-btn` back-to-launcher anchor kept (still navigable if opened directly)

## Status
`built` — implemented + headless-tested (split math, Make-Ten solvability,
pattern generation). Hidden from launcher by request.