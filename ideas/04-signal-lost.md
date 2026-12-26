# 04 — Signal Lost

**Genre:** Logic deduction · **Scope:** Small (a weekend–1 week)

## Pitch

*Battleship* meets *Mastermind*, played solo against a deterministic puzzle instead of an opponent. A hidden signal source sits on a grid; your probes return clue symbols, and you deduce the source (and later, a whole network of relays) from the clues. Pure pencil-and-paper logic, rendered beautifully.

## Core loop

1. A grid (starts 6×6) hides one emitter; every cell adjacent within range pings with a numbered hint.
2. Spend probes: each probe costs points and returns the distance-ring or a hot/cold direction arrow (mode-dependent).
3. Mark suspected empty cells; the puzzle is solved by reasoning, not luck — every puzzle is guaranteed uniquely solvable.
4. Score = par probes − used probes. Difficulty ramps: 2 emitters, decoys, jammers that invert clues.

## Controls

Click/tap to probe, right-click/long-press to mark. Undo always available. All puzzle state is small enough to fit in the URL hash — puzzles can be shared as links between offline players.

## How to build it offline

- **Puzzle generator:** place emitters randomly, then run a solver that counts solutions; re-generate until exactly one exists (fast at these grid sizes). Seed everything → infinite daily/weekly puzzles offline.
- **Rendering:** CSS grid or one small canvas; clues as iconography (rings, arrows) rather than text for elegance.
- Save: per-puzzle bests + a "streak of dailies" in `localStorage`.

## Art & audio

Cold-war radio-station mood: amber-on-dark-green CRT aesthetic, scanline overlay in CSS. Sounds: probe = sine ping with decay proportional to distance; solve = a station ident chime. All synthesized.

## Stretch goals

- Campaign of 100 puzzles with a story told in intercepted transmissions (pure text).
- "Blind mode": no marking, fewer probes, leaderboard-free personal bests.
- Puzzle editor + hash-link export.
