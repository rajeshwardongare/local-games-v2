# Solitaire Crawler — one trail, 40 cards, 3 modes

Open `index.html` directly. One file, fully offline, no assets or network.

## Premise
A single-deck solitaire (4 suits × ranks 1–10) built around one **trail** pile
that every card must eventually walk onto in order. Upgraded (2026-12-26) to an
advanced version: three game modes, scoring with personal best, hints,
auto-play, a timer — plus a full 3D dark-felt visual overhaul.

## Modes
- **Classic (×1):** trail counts up 1→10, then loops back to 1.
- **Cursed (×1.5):** trail must also **alternate colors** (red/black); the first card is any color.
- **Reverse (×1.25):** trail counts down 10→1, then loops back to 10.

The mode is part of the deal seed, so daily deals are deterministic per mode.
"Modes" button returns to the picker; the chosen mode persists (`sc_mode`).

## Rules (core unchanged)
- Tableau: 8 columns of 4, all face up. Move a top card onto a card exactly
  **one rank higher** (suits don't matter) or onto an empty column — empty
  columns are now clickable drop targets.
- Trail: accepts the next needed rank (Classic starts at 1, Reverse at 10).
  The HUD always tells you what it wants.
- Reserve: 8 cards, dealt one at a time into a single **hand** slot
  (draw = the face-down pile; hand must be empty first).
- Win = all 40 cards on the trail.

## Advanced features
- **Scoring:** +2 per column move, +25 per trail card; on win, a time bonus
  `max(0, 600 − seconds)` is added and the total is multiplied by the mode
  multiplier. Personal best persists in `sc_best`.
- **Hint (H):** green glow marks one legal move (trail moves first) for 1.5s;
  with no moves it suggests drawing from the reserve.
- **Auto-play (A):** plays trail moves and draws automatically until stuck
  (capped at 80 steps); any manual click or undo stops it.
- **Timer:** HUD shows elapsed time; the win screen shows moves / time / mode /
  final score (and NEW BEST when applicable).
- **Undo (U):** unlimited (300-deep snapshot stack), unchanged.
- **Daily deal:** same shuffle for everyone that day, per mode (date-seeded).
- **Mid-run autosave:** close the tab mid-game and reopening resumes the deal
  (`sc_run`; older saves backfill mode/score defaults). Note: the timer
  restarts on resume — the deal itself is preserved.

## 3D visuals
Dark felt table (radial green glow over near-black), gradient paper cards with
layered shadows, deck-thickness edge shadows on face-down reserve cards,
hover/selected card lift, green hint glow, gold "hot" trail-slot glow while a
hint is up, a stamp animation when a card lands on the trail, and a 3D
flip-in for drawn hand cards.

## Design notes
- State is a small JSON object; undo is a snapshot stack (300 deep) and the
  whole state round-trips to `localStorage` (`sc_run`) after every move —
  resume can't desync because the save *is* the game.
- Deal uses the same seeded mulberry32 shuffle as the other projects, so daily
  deals are reproducible forever (seed includes the mode).
- Wins tally in `sc_wins`, best score in `sc_best`, SFX toggle `sc_sound`;
  every storage read/write goes through a try/catch wrapper.

## Ideas if extended
Concept card explaining the trail logic after a win; per-mode daily leaderboard
via shared seed strings; a fourth "colorblind" mode using suit symbols instead
of colors.

## Hybrid audit pass (m5, 2026-12-29)
Experience-engine Workflow 2 audit + fixes. **Deny cues:** an invalid trail tap
was fully silent — now flashes "CAN'T PLACE THERE — NEXT RANK IS n" + soft
buzz; drawing with a full hand now flashes "HAND IS FULL — PLAY IT FIRST"
(an empty reserve already shows its count, so it stays silent). **Haptics**
(turn-based, per-action safe): trail placement 15, column move 8, draw 8, win
[30,50,30]. Known oddity noted, NOT touched (state): undo history resets on
mid-run resume (`hist=[]` on reload) — the deal resumes, undos don't.

## Reduced-motion pass (p1, 2026-12-29)
CSS-only gating: under `prefers-reduced-motion:reduce` the trail stamp and
hand flip-in keyframes are disabled, and card/button transform transitions
(including the press-scale) snap instead of animating. Hint glows, deny
flashes, buzzes and all DOM game logic untouched — zero JS changes.