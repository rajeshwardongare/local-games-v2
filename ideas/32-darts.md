# 32 — Darts

**Genre:** sports arcade (throwing / aim-charge skill game) · local multiplayer hot-seat

**One-liner:** Throw darts at a real proportioned board — steady your charge, read the rings, chase trebles and the bull.

## Core loop

1. AIM — pointer position sets where the dart will land (clamped to the board area); keys nudge it.
2. CHARGE — hold Click/Space: a "steady" meter fills. Releasing inside the green sweet-spot band gives tight scatter; early/late releases spray the dart further. This is the skill: timing, not raw power.
3. THROW — the dart flies (short animated arc) to `aim + scatter`, where scatter is a random offset scaled by how far the charge was from the sweet spot.
4. SCORE — ring × segment: inner bull 50, outer bull 25, singles 1–20, double ring ×2, triple ring ×3, beyond the board = 0.
5. Turns alternate (2P hot-seat) or one player throws 15 darts (1P). Highest total wins; ties flash "DRAW".

## Controls

- Pointer: hover to aim, hold to charge, release to throw.
- Keys: ↑/W/↓/S nudge aim · hold Space to charge · release Space to throw · Enter/Space on menu · D for daily-ish seed · ESC menu.
- 2P hot-seat: same controls, screens announce PLAYER 1 / PLAYER 2 turns.

## Conditions & physics

- Dartboard: 20 standard segments (20 at 12 o'clock, clockwise 1/18/5/16/11/13/9/12/8/14/7/19/6/15/3/10/2/17/4), radii as board fractions in real-board order: bull ≤0.07R, outer bull ≤0.16R, single ≤0.40R, treble band 0.40–0.48R, single 0.48–0.58R, double band 0.58–0.66R, miss beyond 0.66R.
- Scatter: uniform-direction random offset, magnitude = base + (1 − steadiness)·spread; steadiness peaks in the sweet band (0.72–0.92 of charge time).
- No wind in darts — the challenge is the timing band + ring geometry.

## Scoring

- 1P: 15 darts, one running total, `darts_best` persisted.
- 2P: 15 darts each, alternating; winner screen + `darts_2p` wins tally.

## Design notes

- No daily variant — darts is a pure skill game; scatter uses `Math.random` and nothing persists mid-run.
- All storage via guarded `loadNum`/`saveNum`; dt clamped; dart animation bounded (lands within ~1s or clamps).
- Overlay buttons guarded against container pointerdown swallow (BUTTON/A check).
- Synthesized Web Audio: throw whoosh, hit chime by ring, bull fanfare, miss thud.

## Offline

Single file, canvas 640×600, no assets. FNV-1a + Mulberry32 for the daily seed.

## Scope

~380 lines. Stretch: 501 countdown with double-out and bust logic.