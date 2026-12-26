# 05 — Cell Arena

**Genre:** Cellular-automata strategy sandbox · **Scope:** Medium (~2–3 weeks)

## Pitch

Conway's Game of Life as a real-time duel. You and an AI opponent place live cells on a shared board using a limited "glider budget," and your patterns fight — gliders vs guns vs growing breeders. Whoever owns the most live cells when the round timer ends wins. The game teaches players an entire vocabulary of spaceships, guns, and still lifes without ever feeling like homework.

## Core loop

1. Draft phase: pick 6 patterns from a catalog (glider, LWSS, pulsar, glider gun, r-pentomino…) with costs.
2. Duel: a 60–90s real-time round; click to deploy your patterns onto the board, each with a cooldown.
3. Physics is literally Life's rules (or a tuned variant with adjustable birth/survive rules).
4. Territory score = live cells inside your half at time-up; ties go to remaining budget.

## Controls

Mouse: select pattern from a side tray, hover for a live preview (including its first few generations — the key teaching tool), click to place.

## How to build it offline

- **Simulation:** hashed/universe sparse-set Life for up to ~100k cells at 60fps is well within reach in plain JS; a fixed grid with typed arrays also works fine at 200×200.
- **AI:** dumb-but-effective: it samples your board's hotspots and deploys counters (guns against clusters, gliders against slow movers). A table of matchup heuristics, no search needed.
- **Catalog data:** each pattern stored as a coordinate bitmask, a few lines each.
- Save: win/loss record, unlocked patterns in `localStorage`.

## Art & audio

Monospace-terminal purity: one phosphor color, cell age shown by brightness (older cells glow hotter). Web Audio: each pattern type has a signature blip when deployed; gun fire becomes percussive rhythm — a good duel is literally a drum track.

## Stretch goals

- Sandbox mode with rule-editor (B36/S23 etc.) and pattern library browser.
- "Find the pattern" challenge levels: reproduce a target shape in N placements.
- Community pattern import via JSON paste.
