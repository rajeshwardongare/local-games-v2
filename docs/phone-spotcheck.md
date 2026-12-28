# Phone Spot-Check — real-device verification plan

The one item deferred across every UI campaign: **mobile-first M1–M4** and
**hybrid-audit M5–M10** were verified statically (audit.js, code review) and by
desktop reasoning — haptics, real touch feel, and small-screen layout have never
been confirmed on an actual phone. This is the test plan to close that out.

Goal: find regressions and feel problems, not re-audit. ~10 minutes per tier.

## How to test

- **Easiest path — the live deploy:** every push to main auto-deploys the whole
  repo via GitHub Actions (`static.yml`), and all campaign work is merged. On
  the phone, open the Pages URL for this repo (Settings → Pages shows it;
  typically `https://<user>.github.io/<repo>/`). The launcher lists 41 games;
  **41 Math Meadow is hidden by design** — test it via its direct URL:
  `<pages-url>/projects/41-math-meadow/index.html`.
- **Browser:** Android Chrome is the full-featured target. **iOS Safari has no
  `navigator.vibrate`** — every haptic in the collection is guarded, so buzzes
  silently skip there. That is expected behavior, not a bug. On iOS, test
  layout/touch/audio only.
- **Devices to try:** one small phone (~360px wide — the tightest common
  viewport) and, if available, one tablet/large phone. Portrait is primary;
  note any game that feels broken in landscape.

## Common checks (30-second pass, every game)

1. **Layout at ~360px:** no horizontal scroll, HUD wraps, home pill reachable,
   nothing overlaps the notch/safe areas.
2. **Touch:** every interactive element ≥44px, taps register first-try, no
   double-tap-zoom on buttons.
3. **Canvas games:** taps land where the picture shows (rect-mapped coords).
4. **Audio:** sound starts only after the first tap (gesture unlock); no
   autoplay errors; speech (38/40) doesn't stack stale words.
5. **Haptics (Android only):** buzz fires on the listed events; nothing loops
   or drags; nothing feels startling.
6. **Interruptions:** switch apps / lock screen mid-game and return — no
   catch-up jumps (dt clamped), no dead state.

## Tier 1 — most-recently-changed games (M9/M10). Run these first.

Seven games, ~15 min. Their haptics/deny-cue/bloom changes have never met a real device.

- [ ] **29 Pip Parley** — deny flashes in rapid bank attempts (three in a row —
      do they stack unreadably?); hold buzz alongside the die flicker; "NEW BEST!"
      line length on a narrow screen; keyboard deny paths (R/Space) on desktop.
- [ ] **30 River Cross** — goal buzz vs the goal chime (overlap or complement?);
      chained swipes without lifting the finger; menu "Best:" shows the *daily*
      best during a daily run; hops feel silent (no per-hop buzz, by design).
- [ ] **35 Zenga** — pull-vs-place buzz spacing during a fast double pull;
      WOBBLY/CRITICAL warn buzzes legible next to the flashes; 12px snap
      forgiveness — do near-misses on a swaying tower feel generous or sloppy?
- [ ] **38 Counting Garden** — wrong-answer buzz (25ms gentler tier): startle
      check on a first miss; rapid double-taps don't consume two attempts;
      speech + buzz overlap; results buzz at every star level (0 stars included).
- [ ] **40 Word Garden** — **new bloom semantics:** correct = full bloom visible;
      two wrongs = consolation sprout; streak-5 buzz + "+20 streak bonus!" text;
      word auto-replays ~0.5s after the question loads; audio button replays.
- [ ] **41 Math Meadow** *(direct URL)* — split-tap buzz vs first-bloom
      celebration (the celebration should win, not be cut off); pair-found flow;
      wrong-pair wobble + gentle buzz; tab switches; pattern trail extends forever.
- [ ] **42 Cube Tic-Tac-Toe** — place sound pitch matches the *placer* (X higher,
      O lower — audible check, recently fixed); occupied-cell deny tone + buzz;
      win-line glow + banner; undo; gutter-expanded hit targets (~46px effective)
      — are the small layers reliably tappable on a phone?

## Tier 2 — haptics-heavy M5–M8 games (16 games, ~30 min)

Each bullet is the playtest hypothesis logged in PROGRESS.md when the batch shipped.

- [ ] **06 Rhythm Cache** — MISS pop legibility at high note density; bust flow;
      deliberate NO per-note buzz (rhythm fatigue) — does it feel too quiet?
- [ ] **07 One-Button Dungeon** — HP flash vs the log's own motion; damage
      legibility; turn-based buzz frequency.
- [ ] **09 Solitaire Crawler** — "CAN'T PLACE THERE" deny-message timing during
      fast trails; full-hand-draw deny.
- [ ] **11 Seedwords** — per-key buzz frequency over a 6-guess round; 44px keys;
      layout sanity (the fixed `.toolbar` CSS brace).
- [ ] **12 Caravan Idle** — disabled trade buttons: does a greyed `+1` read as
      "can't afford" or "broken"? Event-buzz burst during offline catch-up.
- [ ] **13 Blokfall** — hold-used deny buzz frequency; NEW BEST overlay; no
      move/rot buzz (action fatigue) — confirm the silence feels right.
- [ ] **15 Bog Lights** — reveal tick is one per gesture, not per flooded cell —
      large floods; "— NEW BEST!" best-time overlay.
- [ ] **16 Crate Cascade** — refuse buzz joining the thud + cell shake;
      best-run capture celebration.
- [ ] **18 Spire Sprint** — toolbar-Menu mid-run leave saves the record;
      pass/spark buzzes; no buzz during continuous hold-to-rise.
- [ ] **19 Rune Keys** — hollow ♡ placeholders vs HUD width at ~440px;
      wrong-key buzz during real-time typing (fatigue check); shatter/ward buzzes.
- [ ] **20 Hook & Line** — cast/hooked/land/escape buzz ladder; NEW BEST on the
      landing overlay; no reel-hold buzz.
- [ ] **22 Ember Vector** — ship-lost buzz during multi-rock collisions (do they
      stack?); wave-clear buzz; menu-leave save.
- [ ] **24 Sky Hop** — mile chime now at true 100m cadence: does it still feel
      frequent enough? Crumble buzz; fall overlay NEW BEST.
- [ ] **25 Merge Yard** — per-move buzz during fast swipe streaks; deny flashes
      ("Nothing moves that way" / "Nothing to undo"); merge celebration.
- [ ] **27 Lumen Maze** — hollow life rings vs the 3-orb row width; flare/wraith
      buzzes; no per-dot buzz while moving; swipe steering.
- [ ] **28 Circuit Flow** — rotate buzz; link buzz once per event (not per
      staggered chime); "· NEW BEST ★N" inside the win line's length; 13px
      canvas HUD tightness at high move counts on phones (known L — eyeball it).

## Tier 3 — mobile-first M1–M4 + batch 6 games (19 games, quick pass, ~20 min)

Structural touch work already verified statically; this is a light feel/layout pass.

- [ ] **01 Neon Drift** — delta HUD legibility; engine hum; lap toasts; Drift
      button thumb zone; menu/game fades.
- [ ] **02 Deep Ascent** — warn pulses at the 25%/20% thresholds; milestone
      toast scaling; shake/flash intensity; death fade.
- [ ] **03 Combo Canvas** — capture stagger; star ceremony.
- [ ] **04 Signal Lost** — long-press-to-mark discoverability (the legend
      promised it); reveal pops; delayed win overlay.
- [ ] **05 Cell Arena** — birth/death FX at 4× density; AI energy HUD; deny cue.
- [ ] **08 Wire Golf** — single-pointer aim under multi-touch stress (two fingers).
- [ ] **10 Verdant** — M1 deny cues.
- [ ] **14 Graze** — rotate hint; haptics.
- [ ] **17 Tumble Pin** — pad-flip deny-cue parity; haptics.
- [ ] **21 Domino Yard** — barrel/start/goal tap deny cues; haptics.
- [ ] **23 Prism Break** — haptics-only batch; feel check.
- [ ] **26 Space Invaders** — pinch-zoom no longer locked (verify the page
      doesn't zoom during play); rotate hint.
- [ ] **31 Windshot** — packed HUD at +2px bumps; flash scaling; haptics.
- [ ] **32 Darts** — single-pointer aim/charge hardening: multi-touch stress test.
- [ ] **33 Snakes & Ladders** — roll buzz alongside the die flicker ("does it
      read as a die-thud?"); ladder-lift celebration vs snake-bite flat cue;
      1P human-win vs CPU-loss asymmetry.
- [ ] **34 Ludo** — capture / token-release / token-home / win buzzes; roll buzz.
- [ ] **36 Brain Lab** — aspect-ratio lock in odd viewports; DOM haptics.
- [ ] **37 Whack-a-Mole** — rotate hint (landscape 4:3 meadow); bomb buzz vs
      screen-shake intensity; portrait playability.
- [ ] **39 Rainbow Blocks** — per-lock buzz frequency during fast stacks;
      tetris-scale line-clear celebration.

## Recording results

For each game: **PASS** or **ISSUE** — note the game, what happened, steps to
reproduce, phone model + browser + orientation. Bring the list back to a
session; fixes follow the usual campaign rules (render/controls/audio-only,
render-only for visual passes).

## Notes

- Haptic values live in each game (`grep buzz(`) if something feels too strong
  or weak — they're deliberately sparing and never loop.
- If a game misbehaves on the phone but not desktop, the usual suspects are:
  CSS-scaled canvas coordinate mapping, client-px touch thresholds, safe-area
  insets, and iOS audio-gesture rules.
- 41 Math Meadow staying hidden from the launcher is intentional — its direct
  URL is part of the test, and the audit's "intentionally hidden" note covers it.