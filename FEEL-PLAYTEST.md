# Feel playtest sheet — the human layer

Companion to `REAL-DEVICE-TESTING.md` item 11. Static audits and device
screenshots prove games *run*; this sheet is the pass that proves they *play*.
One sitting per batch of games, on a real phone (OP5 class), portrait **and**
landscape, 2–3 minutes per game. Record findings as dated lines in
`SWEEP-LOG-*.md` (games-android workspace) — `✓ ok · ✗ broken · ~ note`.

## Global checks (every game, before the per-game row)

- **Feel:** first input teaches the loop without reading anything.
- **Listen:** synthesized SFX land on the primary action; the ♪/mute pill
  toggles mid-play and survives an app restart (background via HOME, not
  force-stop — see the P0 policy in games-android TODO.md).
- **Phone:** controls ≥44px effective; nothing important below the landscape
  fold; home pill top-left (icon-only on phones); no page scroll while playing.
- **Shell:** save persists across a graceful restart; logcat `GameBox` tag
  clean (no page JS errors).

## Per-game rows

| # | Game | Feel test | Listen for | Phone watch |
|---|------|-----------|------------|-------------|
| 01 | Neon Drift | Drift feels like weight + grip, not ice skating; racing line readable | Engine/tone cues on throttle + laps | steering touch target comfort |
| 02 | Deep Ascent | Descent tension: every dig costs, every campfire pays | dig/break tiles, campfire upgrade cue | standard |
| 03 | Combo Canvas | Loop-enclosure flips feel instant + fair at par strokes | stroke place/complete tones | standard |
| 04 | Signal Lost | Deduction never guesses — every probe narrows the set | probe beeps distinct | standard |
| 05 | Cell Arena | Rounds survive an early bloom (four far seeds); you feel you can steer | place/deny tones | seeds visible at tick 1 (round-i verified) |
| 06 | Rhythm Cache | The notes ARE the melody — a caught run plays a tune; misses walk on | melody vs backing band separation | notes visible a full FALL before hit time (round-i verified) |
| 07 | One-Button Dungeon | One key = full vocabulary; death feels earned, seed replay teaches | combat/level cues | Resume sub-label on own line (round-i verified) |
| 08 | Wire Golf | The blob deforms/squashes believably; cup slosh reads as goal | bounce/cup tones | standard |
| 09 | Solitaire Crawler | Trail-pile twist stays solvable; runs teach deck pressure | card play/discard cues | standard |
| 10 | Verdant | TD pacing: blight wave readable, plants feel consequential | plant/wave cues | standard |
| 11 | Seedwords | Daily = same word everywhere; feedback teaches the letter states | key feedback tones | menu home pill present (13bb fix) |
| 12 | Caravan Idle | Offline report feels like a payoff, not a chore; route choice matters | coin/upgrade cues | standard |
| 13 | Blokfall | Stack-clear loop reads at speed; hold + ramp feel right | clear/line tones | standard |
| 14 | Graze | Meadow closing feels like pressure, not punishment | nibble/fence cues | standard |
| 15 | Bog Lights | Hex sweep logic stays deducible (no guess-must) | lantern ping cues | standard |
| 16 | Crate Cascade | Pushes feel precise; corner-wedge teaches gently | push/plate cues | standard |
| 17 | Tumble Pin | Live score updates the instant a ball scores (13aa fix) | bumper/sling/rollover tones distinct | score HUD live mid-ball (v3 verified) |
| 18 | Spire Sprint | Hold = balloon rise, not flap; swing slits threadable | thrust/spark cues | death reachable + best saves (13aa fix) |
| 19 | Rune Keys | Typing-under-pressure stays fair; runes readable | per-rune tones | key latency feel |
| 20 | Hook and Line | Float read + reel bar tension = skill, not luck | cast/reel cues | standard |
| 21 | Domino Yard | Chain reaction reads as cause→effect; near-misses teach spacing | topple ticks | standard |
| 22 | Ember Vector | Newton agrees: thrust/drift intuitive, rocks legible | thrust hum + deny tone on occupied cell | standard |
| 23 | Prism Break | Glass tiers shatter satisfying; paddle control precise | break/bounce tones | standard |
| 24 | Sky Hop | Bounce rhythm predictable; platform misses feel fair | hop/land tones | landscape canvas centered (13aa fix) |
| 25 | Merge Yard | Merge chain reads at a glance; slide feels committed | merge tone rising with tile | landscape centering (13aa fix) |
| 26 | Space Invaders | Wave ramp fair; cannon glide precise | shoot/step tones (classic march feel) | click-to-start design question OPEN (13x deferral); results-screen CTA is the home link |
| 27 | Lumen Maze | Wraith hunt readable; power-flare flip feels like a weapon | dot/wraith tones | render draws REMAINING set (set-vs-render inversion check) |
| 28 | Circuit Flow | Rotation puzzle stays deducible; par stars motivate | connect/current cues | landscape pills in gutters (13bb fix) |
| 29 | Pip Parley | Banking a roll into 13 categories feels fair; dice hold readable | roll/bank tones | bank rows ~21px BY DESIGN (decision recorded); ROLL 44px; mis-tap rate = the feel question |
| 30 | River Cross | Traffic/log reads at speed; lives feel earned | hop/splash cues | landscape pills in gutters (13bb fix) |
| 31 | Windshot | Wind read + charge = skill arc; five arrows feel precious | draw/impact tones | landscape pills in gutters (13bb fix) |
| 32 | Darts | Charge steady-feel; rings legible at size | throw/impact tones | single dock row in landscape (13bb fix) |
| 33 | Snakes and Ladders | Race feels luck-but-kind; climb/dodge moments land | roll/climb/snake cues | single dock row (13bb fix) |
| 34 | Ludo | Pinwheel track reads; capture moments feel fair | roll/capture cues | gutter pills (34 pattern) |
| 35 | Zenga | Wobble meter = tension curve; pulls feel like choices | creak/fall cues | B2 styling deferred (art-first) — feel only |
| 36 | Brain Lab | Show→try→explain loop teaches; failure never punishes | per-track cues | landscape Launch above fold (13bb fix) |
| 37 | Whack-a-Mole | Ages 3–6: reaction window generous; mole types readable | pop/boing tones | chevron bottom-center portrait (13bb fix) |
| 38 | Counting Garden | Gentle math: encouragement never punishing; countables legible | correct/wrong tones gentle | standard |
| 39 | Rainbow Blocks | Kid-Tetris: rows complete feel achievable; colors distinct | place/row tones | standard |
| 40 | Word Garden | Spoken word + hint together teach spelling; garden grows per win | spoken word per question | MUTED = hint-only still solvable (13cc fix); replay dims |
| 41 | Math Meadow | (hidden from launcher by design — play directly if testing) | — | skip in phone rounds unless unhidden |
| 42 | Cube Tictactoe | 3D lines readable across three layers; hot-seat turns clear | claim/win tones | cells effective 46 CSS (analysis recorded); hud top band (13bb fix) |
| 43 | Orbit Dash | Tap-anywhere routing never surprises; shard bait readable | hop/reverse tones | 48px buttons exceed bar |

## After the pass

- `✗` items become TODO entries with the failure reproduced once more.
- `~` items are judgment calls — discuss before changing feel (feel changes are
  gameplay changes: physics, RNG order, input thresholds are NOT render-only).
- Flip the REAL-DEVICE-TESTING item-11 checkbox per batch as batches close.