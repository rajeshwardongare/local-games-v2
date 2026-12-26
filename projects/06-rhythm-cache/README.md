# Rhythm Cache — the song plays what you catch

Open `index.html` directly. One file, fully offline, no assets or network.

## Premise
A 4-lane falling-note game where the notes **are** the melody. The backing
band (kick/snare/hat/bass) is always scheduled ahead by the Web Audio
clock; the lead line only exists if you hit its notes. Miss one and it's
just gone — the phrase loses a note forever.

## How to play
- `D F J K` for the four lanes (lane colour = pitch register: low→high),
  or tap the four pads for touch play.
- Windows: ±60 ms = PERFECT (100 × mult), ±130 ms = good (50 × mult).
  Hitting when nothing is in range plays a quiet dud — no penalty.
- Combo raises the multiplier by 1 every 10 notes (cap ×5); a miss busts
  combo and costs one of 3 hearts.
- Every 25 caught notes **secures a cache**: +500 and a jingle (the gold
  bar fills).
- Endless: every bar the seeded generator gets denser (up to 50% of steps).
- **Daily run** shares the same song for everyone that day (date-seeded
  scale, drum fills and melody); "new song" rerolls everything.

## Design notes
- All audio is synthesized: kick = pitch-dropping sine, snare = filtered
  square, hat = scatter of high square blips, bass = triangle on the
  minor-pentatonic root, lead = filtered saw pluck (pentatonic keeps every
  hit consonant no matter the combo chaos).
- Notes are judged and pitched on `AudioContext.currentTime`, never
  `performance.now()`, so hit feel never drifts.
- If the tab is hidden the scheduler resyncs on return and stale notes are
  forgiven — you can't get instant-busted by backgrounding the tab.
- Best score persists in `localStorage` (`rc_best`); SFX toggle `rc_sound`.

## Visuals
Pseudo-3D look (2026-12-27): gradient backdrop with a three-layer parallax
starfield drifting on the audio clock; lanes shaded as a depth highway with
lit dividers and colored edge-flash on press; notes are glowing bolts with
fading trails and a lit top lip; beat-pulsing gold hit line; glowing pops and
vignette. DOM chrome gets button/pad bevels and card shadows. Render-only —
AudioContext scheduling, hit windows, note positions, scoring and the daily
seed are unchanged (decor uses Math.random only).

## Ideas if extended
Per-lane strum patterns, a "hot streak" section that doubles the loot bar,
shareable daily seed strings.
