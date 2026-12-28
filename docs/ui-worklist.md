# UI standardization worklist (2026-12-28)

Companion to `UI-STANDARD.md`. Evidence from a mechanical grep sweep of all 42
games (Agent/Bash tooling was blocked this session, so the sweep is pattern-based;
"missing" below means *not detected by pattern*, not proven absent by reading).

## Batch 0 — done this round

- `UI-STANDARD.md` written (the standard itself).
- **23 Prism Break**: paddle drag now continues outside the canvas — drag-gated
  window `pointermove` (`padDrag` flag), window-level `pointerup`/`pointercancel`
  release, canvas hover path kept. Input-semantics fix, no physics/RNG touched.
- `tools/ui-juice-pass.js` written (idempotent, marker-guarded) — covers:
  - tap-highlight suppression (0/42 games had it — every mobile tap flashed)
  - iOS canvas touch-callout off, `canvas{user-select:none}`
  - `button{touch-action:manipulation}` (removes double-tap-zoom delay on mashing)
  - button/anchor press feedback `:active{scale(.96)}` — **only in the 30 games
    lacking any `:active` rule**; the 12 that have one (03,06,07,10,11,22,25,37,38,39,40,41) keep theirs.

## Batch 1 — user-run (agent Bash blocked) — DONE (applied 42/42, merged via PR #22, `0868ca0`)

1. `! node tools/ui-juice-pass.js` → expect "changed 42" first run, "changed 0" re-run.
2. `! node tools/audit.js` → expect 0 broken / 0 warnings / 42 OK.
3. Commit the batch (branch `worktree-ui-standardization-pass`), then merge decision.

## Batch 2 — sound pitch variation (P-09) — DONE (applied 2026-12-28)

Applied via `tools/ui-pitch-pass.js` (idempotent, marker-guarded): **39 games
changed** — 1 site each, except 37 Whack-a-Mole (5) and 39 Rainbow Blocks (4);
±5% per play at each game's tone() chokepoint; slide/sweep sounds share one
factor per play so the pitch ratio survives; `Math.random` only (seeded-daily
RNG untouched). **Intentional skips:** 06 (already varies percussion; its
midi-melody must stay in tune), 26 (no audio by design), 40 (speechSynthesis).
Audit after apply: 0 broken / 0 warnings / 42 OK. Original survey evidence:

Only **06 Rhythm Cache** and **20 Hook & Line** show any pitch randomization
(`detune` appears in 0/42 files). Repeated identical oscillator sounds read as
flat/dead — the cheapest feel upgrade in the collection. Per game: add ±5–10%
random pitch per play inside the tone/SFX helper (audio-only hunks; RNG draws
must NOT enter seeded-daily paths — use `Math.random`). Candidates: all games
with a synthesized-SFX helper except 06/20 (verify each).

## Batch 3 — pointerdown guard review (bug class, 20 candidates) — DONE (2026-12-28): all 20 clean, no changes

Games with a `pointerdown` listener but no `tagName==='BUTTON'` guard:
01, 02, 03, 05, 06, 08, 09, 13, 14, 16, 17, 22, 23, 24, 25, 26, 37, 39, 41, 42.
Guard is only required where the handler sits on a **container that advances past
menu/over screens** (would swallow button clicks); canvas drag handlers with
`curScreen` guards are fine. Review each, fix only real swallow paths. (23 was
reviewed this round: canvas-only handler, guarded by `curScreen!=="sPlay"` — clean.)

**Review verdict (read of every handler site):** canvas-only drag/tap handlers with
screen-state guards — 01, 02, 03, 05, 08, 13, 14, 23, 24, 25, 37, 39, 42. Dedicated
control-pad/button elements (not screen containers) — 06 (lane buttons), 17 (plunger/
flipper pads), 22 (virtual pad buttons), 41 (Number Friends bar). Audio-unlock-only
`{once:true}` document listeners — 09, 14. Guarded `#grid` container with the button
overlay outside it — 16. **26 turned out already-guarded** — its `e.target.tagName ===
'BUTTON'` uses spaced `===`, which the round-1 sweep regex missed. No swallow paths
found; **zero code changes**. Lesson: the candidate list was pattern-derived; spaced
comparison operators defeat naive greps — future sweeps should allow `\s*===?\s*`.

## Batch 4 — UI easing & number feedback, 18 "static" games — overlay fade DONE (2026-12-28); number-pop → batch 5

No CSS transition/keyframes/easing detected in: 01, 02, 03, 05, 08, 10, 13, 14,
15, 17, 18, 20, 21, 22, 23, 24, 33, 34. Caveat: several are canvas games whose
*gameplay* animation is JS-driven (01, 22, 24…) — what's missing is **UI-layer**
easing: overlay fade/slide-in (250–500 ms), score/number pop on change, results
screen settle. Per game add only what its DOM actually has.

**Applied:** `tools/ui-ease-pass.js` (marker `data-uip-ease`, idempotent) injects a
280 ms opacity-only fade on `#overlay:not(.hidden)` — **15 games** via script;
**33/34** hide with `.hide` instead of `.hidden` and got the `:not(.hide)` variant
by hand; **01** has no DOM overlay (canvas-drawn screens → batch 5). Opacity-only
by design (a transform on the container would create a containing block and could
break `position:fixed` children mid-animation); zero JS changes; scoped to games
with no existing easing so nothing is overridden. Score/number pops and results
settle need per-game JS — deferred to batch 5's per-game pass.

## Batch 5 — per-game juice priorities (genre-tiered, P-23) — DONE (5a+5b+5c)

**5a DONE (2026-12-28): streak pitch ladders.** A collection-wide grep for
combo/streak mechanics found them in only 10 of 42 games; within the action tier
just three. **37 Whack-a-Mole** and **13 Blokfall** got the P-09/P-11 ladder:
from the 3rd consecutive success the cue climbs +1 semitone/step (2^(n/12)),
capped +4, resetting with the combo; in 13 the whole staggered clear-arpeggio
moves together; in 37 only good-mole sounds ladder (crack/explosion are failure
cues). Audio-only hunks — combo state is read, never mutated; seeded RNG
untouched. **31 Windshot excluded**: its 9 "streak" hits are all wind-streak
*particles* (visual decor), not a combo mechanic — adding one would be a
gameplay change, out of scope for a juice pass. Remaining ladder candidates
(RESOLVED in 5b): 11 Seedwords ✓ applied; 27 Lumen Maze ✓ applied (missed by
the 5a grep — its combo variable is named `chain`; sweeps must include
`chain|multiplier`); 39 Rainbow Blocks ✓ applied (clear-size ladder, not a
streak); 36 Brain Lab and 04 Signal Lost ✗ (streak = localStorage daily
streak, not in-session); 40 Word Garden ✗ (real streak, but audio is
speechSynthesis-only — pitch-shifting spoken words is unacceptable for kids);
06 Rhythm Cache ✗ (the per-catch sound IS the melodic pluck; kick/snare/hat
are sequencer background — no percussive channel fires on catch).

**5b DONE (2026-12-28): action-tier two-channel verification + remaining
ladders.** Ladders (same P-09/P-11 spec, audio-only, state read-never-mutated):
**11 Seedwords** — Quick-Streak win arpeggio climbs +1 semitone/round
(`streakRound` read before its increment; practice/daily pass 0; lose cue
never ladders); **27 Lumen Maze** — `sfx.hunt()` two-note cue scales with
`G.chain` (+1 semitone/wraith, chain caps 3 → cap +2; resets on hit/flare
expiry, matching the doubling point award); **39 Rainbow Blocks** —
`playSound('clear', lines)` scales the clear cue +1 semitone/extra line,
cap +4 (a tetris now sounds bigger than a single). **01 Neon Drift** —
batch-4 carry-over resolved: it has NO game-over screen (endless time trial;
the `"over"` phase guards are dead code), so the fade went on its `#menu`/
`#game` section toggles instead (`data-uip-ease` block, opacity-only).
**Two-channel verdict** — every hit/score/fail has visual+audio: 05 (overlay
+ win/lose), 08 (sink → results overlay; thud/launch → physics visuals),
13/37 (5a), 14 (overlay + SFX.over; eat → weed removal + HUD), 17 (`ev()`
text + bumpFlash + SFX on every scoring event), 22 (`explode()` particles +
boom/die + score), 23 (`ev()` text + brick/crack visuals), 24 (`ev()` +
fall → overlay), 30 (`flash()` text pairs goal/bonus/miss; over → showOver),
31 (`flash()` + `pulseT` + SFX on every hit/miss), 01 (no fail states;
countdown + offroad warning are visual). **26 Space Invaders: zero audio
confirmed** (no AudioContext/oscillator/speech anywhere in the file) —
visual-only is by design; adding an SFX layer is a feature, not a juice
pass — accepted as-is. Audit: 0 broken / 0 warnings / 42 OK.

- **Action** (01,05,08,13,14,17,22,23,24,26,27,30,31,37,39) — **DONE
  (5a+5b, 2026-12-28)**: two-channel verified game-by-game (verdict above);
  ladders in 13/37 (5a) + 11/27/39 (5b); killing-blow cues fire before the
  results overlay in every game checked.
- **Board/dice** (09,29,33,34,35,42) — **DONE (5c, 2026-12-28)**: 33 and 34
  already stage everything (0.55 s die tumble with 80 ms face flicker, 110
  ms/step pawn walk + step sfx, snake/ladder link anim, turn banners, hold/
  wait settle phases); 34 also lerps tokens (`dt*8`); 09 has card flip-in +
  hint flash; 35 has wobble + flash; 42 has turn pill + pulsing gold win state
  + winning-line glow. **Gap found + fixed: 29 Pip Parley** — dice snapped to
  their faces instantly; added a 0.45 s display-only tumble (unheld dice
  flicker every 80 ms via `Math.random`, committed faces + seeded `G.rng`
  draws untouched, pips gated by `rolledOnce` so a new turn can't leak the
  flicker). Presentation goals only — no control-goal changes anywhere.
- **Puzzle** (03,04,11,15,16,19,21,28) — **DONE (5c, 2026-12-28)**: 19 Rune
  Keys and 11 Seedwords were already exemplary (nearest-rune shake + miss
  sound with reduced-motion guard; message + SFX.bad + shake on refused
  submit). **Gap found + fixed: 16 Crate Cascade** — blocked moves returned
  in silence; now `refused()` fires a low `bump` thud + 0.18 s shake on the
  player cell (re-triggered classList idiom, reduced-motion guarded; no state
  mutated, no render()/hud() call — both keyboard and drag paths route
  through `move()`). **28 Circuit Flow**: multi-sink link chimes now stagger
  ~110 ms apart (audio-only). N/A after review: 15 Minesweeper-style and 04
  probe/mark have no refused inputs; 21's silent returns are phase guards
  during sim playback (correct); 03 captures are sequential by design and its
  win overlay already reveals stars.
- **Idle/management** (10,12,20) — **DONE (5c, 2026-12-28)**: 12 Caravan
  Idle's coin readout and 20 Hook & Line's score now pulse (0.22 s scale
  1.18, diff-guarded so only discrete increases pop — spends don't;
  reduced-motion guarded; markers `data-uip-pop`). **10 Verdant considered
  and declined**: its sun ticks continuously from fern income, so a
  per-change pop would be noise (P-15 restraint); kills already carry
  SFX.pop + death VFX and wave bonuses an overlay.
- **Kids learning** (36,37,38,39,40,41) — **DONE (5c, 2026-12-28), verified,
  zero changes needed**: 38/40 pair every correct answer with a soft-green
  feedback banner + button state and every wrong answer with a soft (not
  red-alarm) banner + the gentle first-wrong hint system; 41 blooms a flower
  on correct splits and only wobbles wrong pairs; 36's fail path is the
  teaching ghost-line (non-punishing by design); 37/39 got their reward
  ladders in 5a/5b. No looping flashes near 3 Hz anywhere in the tier; 40's
  meaning is carried visually (flower bloom + banner), never sound-only.

## Verification per batch (standard §5)

`node tools/audit.js` clean → `git diff` hunk scan render-only → browser
spot-check (title → play → results, 390px width) → PROGRESS.md paragraph.