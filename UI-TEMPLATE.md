# Unified Play-UI Template (campaign P — round-13b pilot)

One template for every game's play UI, so chrome feels identical across the collection.
Status 2027-01-01: **pilot = 37 Whack-a-Mole, behavior-verified on OP5**. B1a/B1b COMPLETE
(nine pause games uniform; open cosmetic nit: 18's Resume 97×44); chevron-only pass COMPLETE
(15/16/19/25 + 03/04/07/36); B2 batches 1–7 COMPLETE except the documented deferrals
(26 click-to-start design question; 07/11 composed title screens → per-screen pass;
35/41/42 deferred by choice); **B3 open — re-probe before opening a batch** (see below).

## Elements (icon-only pills, ≥44px, z-index above the board)

| Slot | Control | Behaviour |
|---|---|---|
| top-left | 🏠 home | → launcher (`../../index.html`) |
| top-right | ❓ help | help overlay = **single source of all info** (controls, rules, scoring); freezes a live game; closing restores exactly (G2 pattern) |
| top-right | ♪ sound | mute toggle, icon-only on phones |
| top-right | ⏸ pause | pause overlay: Resume / ❓ Help / Menu (+ Restart where the game has one) |
| top-edge | ˄ chevron | visible only in play/paused; returns to the menu (pause cleared first) |

## Behaviour contract

- **Menu/title hidden once play starts.** It returns via the chevron or pause → Menu.
- **Landing stays decluttered and iconized:** compact mode/start controls only — no rules
  paragraphs (the help card owns them).
- **Board full-bleed:** chrome floats over the canvas, never pushes it (landscape
  `data-mob-land` blocks are the house pattern; portrait fit-caps where the stack clips).
- **Untouched by the template:** geometry, hit-testing, physics, scoring, RNG order,
  state-machine semantics, storage keys. Pause hooks freeze the loop through the game's
  existing paused path; container `pointerdown` keeps its BUTTON/A guard.
- **Ids stay per-game** (JS wiring differs); the template standardizes *look, placement,
  behaviour*, not selector names.

## Pilot delta applied to 37 (round-13b)

- `#btnChev` top-edge pill (44×44, fixed top-center): play/paused only; click → `setPaused(false); showMenu()`.
- Pause overlay gained `#pause-help-btn` (❓ Help) next to Resume / Main Menu.
- Landing decluttered: the five `.instructions` paragraphs deleted — the help card already
  carried every rule/scoring line (single source of truth).
- On-device sequence verified: play → menu `none`, chevron `flex` 44×44; pause → pause
  screen `flex`; pause-help → helpOv `flex`; chevron → `gameState menu`, chevron hidden.

## Rollout batches (open)

- **B1 — games without a pause pill** (≈33 of 43): add ⏸ + pause overlay + chevron on each
  game's existing paused path (or a new one where absent).
  - **B1a pattern (pills + chevron, established on 13 Blokfall):** pause pill joins the
    toolbar's right cluster; chevron is a fixed top-center pill; a `show()` wrapper (or the
    game's screen switch) syncs visibility to the play screen; handlers ride the game's
    existing paused path. 13 verified on OP5: play → both pills flex; ⏸ → paused + overlay;
    ˄ → menu screen, unpause, pills hidden.
  - **Second application (21 Domino Yard, round 13d):** no existing pause path — the B1
    note's "new one where absent" applies. A `paused` flag joins the game's existing
    `curScreen!=="sPlay"` gate in `frame()` (the fall-sim is the only real-time segment);
    the ⏸ pill toggles ⏸/▶, the chevron rides `show("sMenu")`, and the `show()` wrapper
    resets pause on menu return. CDP-verified incl. synthetic-sim freeze/resume.
  - **Third application (24 Sky Hop, round 13e):** pause rides the existing
    `state!=="play"` frame gate (the `helpOpen` freeze-gate precedent). Lesson: the
    chevron must ride the game's own menu-exit handler, not raw `show()` — 24's
    `btnMenu` carries the mid-run best-save, so `tpChev` dispatches `btnMenu.click()`.
  - **Turn-based games get chevron-only** (no pause pill): 15 Bog Lights' own help hook
    states "no freeze needed" — pause would freeze nothing.
  - **Chevron-only rollout batch 1 (round 13v): 15/16/19/25** — top-edge ˄ pill only,
    riding each game's `btnMenu` (15's stops the timer), `show()` wrapper syncs
    visibility. First-try green on all four.
  - **Chevron-only rollout batch 2 (round 13w): 03/04/07/36** — mixed families, each riding
    its own mid-play exit (13v lesson), `show()` wrapper syncs to the play screen:
    03 → `btnLevels` (levels hub), 04 → `btnMenu`, 07 → `btnHome2` (the run screen has no
    exit button; `btnHome2` carries abandon-run semantics — `run=null` + resume-box offer,
    runs auto-save via `afterAction`), 36 → `playBack()` (play → levels), **guarded to a
    no-op while the level-complete `#ovCard` is up** — the overlay sits outside the
    sections so a screen switch would not hide it (the Escape path is shaped the same).
    03/04 have no `$` helper → `getElementById`. First-try green on all four (44×44).
    Chevron-only rollout now covers every mapped game with a mid-play exit.
  - **Fourth application (06 Rhythm Cache, round 13o):** the loop is audio-clock driven
    (`currentNow()` = `AC.currentTime`), so pause = `AC.suspend()` / resume = `AC.resume()`
    plus the frame-gate flag; chevron rides `btnMenu` (best-save); the ⏸ handler also
    defers to the game-over overlay. Verification limit recorded: under untrusted CDP
    gestures Android Chrome keeps the AudioContext `suspended`, so the clock freeze is
    not observable in-harness — flag/icon/gate/chevron sequence verified, audio path is
    standard suspend/resume.
  - **Fifth application (08 Wire Golf, round 13p):** `paused` joins the frame gate beside
    `helpOpen`; the ⏸ handler defers to the game-over overlay; the chevron rides
    `btnLevels` (the mid-play menu-exit that rebuilds the level grid). Freeze verified by
    counting `update()` calls across the pause window (monkey-patched in-eval only).
  - **Sixth application (17 Tumble Pin, round 13q):** pinball physics gate — `paused`
    joins the `curScreen` gate before the dt/`last` update; chevron rides `btnMenu`
    (state reset + menu). Freeze verified via the `last` timestamp.
  - **B1b (pause-menu overlay: Resume / ❓ Help / Menu) applies uniformly next** — 37 has it,
    the rest of B1 gets the same component so pause reads identically everywhere.
  - **B1b batch 2b (round 13u): 06 + 08 + 13 — B1b COMPLETE (nine games).** 06 keeps its
    audio-clock suspend/resume inside the new Resume handler; 08's ⌂ rides `btnLevels`;
    **13 folded**: its old "Paused / Press P to resume" card (game-over overlay reused)
    is replaced by pzOv inside `togglePause()`, which also gained the missing pill-icon
    sync the verify caught (icon read ⏸ while paused). ⌂ on 13 rides the chevron handler.
    Device sequence green on all three after the 13 icon fix.
  - **B1b batch 2a (round 13t): 21 + 20 + 17** — same component, first-try green on all
    three (pause → overlay → help-over-pause → resume → menu-reset; Resume 180×44 — the
    round-13r 97px nit did not reproduce here). Batch 2b remains: 13 (has its own pause
    overlay — fold ❓ Help into it or replace), 06, 08.
  - **B1b batch 1 (round 13r): 24 + 18.** Component: `#pzOv` fixed overlay (z 1100, above
    the chevron) + `#pzCard` column of ≥44px buttons; ⏸ now pauses AND opens it; Resume
    unpauses+closes; ❓ opens the game's help over the pause (its close leaves pzOv up);
    ⌂ Menu rides the game's menu-exit and closes pzOv; the `show()` wrapper hides pzOv on
    menu return. **Placement lesson (caught by the first verify run):** the pzOv markup
    must precede the game script — placed after `</script>`, `$("#pzResume")` is null at
    registration and the TypeError kills the script tail (24 lost its wrapper, 18 its
    handlers). Moved to just after `<body>`. Re-verify green on both. Open nit: 18's
    Resume button measured 97×44 vs 24's 180×44 despite the identical `min-width:180px`
    rule in source — cause unresolved, cosmetic (tap target passes), revisit in a visual
    pass. Remaining B1b: 13, 21, 20, 06, 08, 17.
- **B2 — landing declutter + iconize** per game (move rules text into the help card),
  restyled to the **centered-landing template (ref 01 Neon Drift, round-13f pilot on 24)**:
  - game name `<h1>` centered and prominent (≈30px, letter-spaced);
  - one-line tagline/hint centered under it;
  - `#playRow` holds the single primary **▶ Play** `.playbtn` (min-height 56px, weight 900);
  - secondary modes (daily, levels…) as smaller centered buttons — the "sequenced steps at
    the center": play → options → info, stacked in a centered column (`#sMenu` flex column);
  - rules text never lives on the landing (help card owns it); render-only markup+CSS,
    no JS/handler changes. Screenshot-verified on OP5 for the 24 pilot.
  - **No duplicate name on the landing (user ask, round 13s):** twelve games carried the
    name twice on the landing — toolbar `<b>NAME</b>` plus the centered `h1`. Uniform
    render-only fix on all twelve (13–25 sMenu family): `body:has(#sMenu:not(.hidden))
    #toolbar b{display:none}` — the toolbar title returns in play/overlay states where it
    is the only name. Screenshot-verified on 24. Games whose name lives at body level
    (01/03/04/06/08/10…) or in an overlay title (27–34) never duplicated and are skipped.
  - **Rollout batch 1 (round 13g):** 17 Tumble Pin + 19 Rune Keys (`▶ Play` / `▶ Descend`
    playbtn, info line re-sequenced below), 25 Merge Yard (24's shape), 16 Crate Cascade
    (centered only — its entry is the level-select row, no playRow). 17+25 screenshots
    verified on OP5. Remaining landings (03/04/06/07/08/36 + rest) are different
    structural families — later batches.
  - **Rollout batch 2 (round 13h):** 06 Rhythm Cache — `#playRow` ▶ Run (new song)
    playbtn with Daily run centered below, howto already centered, body-level `h1`
    centered; screenshot-verified. 03 Combo Canvas + 08 Wire Golf — level-select
    family with the name at body level: `h1{text-align:center}` + centered `#menu`
    column + `#lvsel` auto margins. Note: 03 is game-first (its landing menu is the
    levels overlay behind the Levels button); the CSS centers the overlay + name,
    hide mechanisms unaffected (verified in shot: no double-render).
  - **Rollout batch 3 (round 13i):** 14 Graze + 15 Bog Lights — play-button family with
    multi-entry menus: primary becomes the ▶ playbtn (Random meadow / Small · kids' pick),
    secondaries centered below, info line re-sequenced last; 14 screenshot-verified.
    10 Verdant — CSS-only centered menu column (map-select entry, `#mapBtns` centered).
    Surveyed-but-deferred: 04 (tier-button toolbar), 09 (mode-button row), 07/11/12
    (menu markup didn't match the section grep — different family).
  - **Rollout batch 4 (round 13j):** 04 Signal Lost + 09 Solitaire Crawler — CSS-only
    centered menu columns (`#menu` flex column; `#menu .toolbar` / `#menu .modeBtns`
    centered); 04 screenshot-verified (name → tagline → tier steps → bests). Family
    map completed: 07/11 are composed `#title.screen` title screens (class/mode cards —
    components already designed; deferred to a per-screen pass), 12 Caravan Idle is
    game-first (idle loop is the page; like 03).
  - **Rollout batch 5 (round 13k):** 13 Blokfall (▶ Play + centered hidden Resume step),
    18 Spire Sprint (▶ Ascend), 21 Domino Yard (▶ Start level 1 above the centered
    level grid), 20 Hook-and-Line (CSS-only centered column — its menu carries the
    species table). 13 screenshot-verified. 28/33 didn't match the section grep —
    joined 07/11/12 in the deferred-family list.
  - **Test-plan decision (user, 2026-12-31):** the M34 cross-check is **out of scope** —
    real-device verification stays on the OnePlus 5; do not re-add M34 to checklists.
  - **Rollout batch 6 (round 13l):** 22 Ember Vector (▶ Launch), 23 Prism Break (▶ Play)
    play-button family; 05 Cell Arena CSS-only centered column (difficulty toolbar
    centered). Screenshot deferred this batch — shapes are identical to screenshot-
    verified 13/17/19 and 10/04; fold a spot-check into the next device round.
    26/27/29 didn't match the section grep — deferred-family list grows.
  - **Family-map finding (round 13m, docs-only):** the late-game slice splits in two.
    **27/28/29/31/32/33/34** use the canvas+`#overlay`-as-title family (`h1#ov-title` +
    `.sub` + `▶ PLAY`/daily btnrow, overlay already a centered flex column) — these
    **already satisfy the centered-landing template**; no changes needed. **26/35/38/39/
    40/41/42** carry neither marker — a family still unmapped; probe each body opening
    before styling (the `<section id="menu|sMenu">` grep and the overlay-title probe both
    miss them).
  - **Unmapped-seven resolved (round 13x):** 38 Counting Garden + 40 Word Garden are
    `#game-container > #menu-screen` families (already centered flex columns) whose
    `.instructions` paragraphs duplicated the help card line-for-line — B2 batch 7 applied:
    instructions → one `.tagline` line, ▶-iconized `.playbtn` primaries (Start Learning /
    Start Growing), screenshot-verified. 39 Rainbow Blocks' landing is `#tutorial-screen`
    (one rule line + ❓ pointer — already compliant); only its two primaries got ▶ +
    `.playbtn`, screenshot-verified. **Deferred, documented, not styled:** 35 Zenga is
    art-first (canvas scene with %-positioned ▶ 1P/⚔ 2P buttons over the artwork —
    moving them would fight the scene), 41 Math Meadow is tab-panel (tabs are the entry;
    game intentionally hidden from the launcher), 42 Cube Tic-Tac-Toe is game-first (the
    board is the landing; h1 + ❓ pointer already house pattern), 26 keeps its open
    click-to-start design question. The unmapped-seven list is now empty.
  - **Unmapped-seven probe (round 13n, docs-only):** 26 is the overlay-title family with
    a variant twist — `h1#title-text` + subtitle, but **no start button**: "press any key
    or click to start". Adding a ▶ button there is a behavior change, not render-only →
    open design question, do not touch blindly. 35 is a `#wrap`+`#topbar` family; 38/39/
    40/41/42 open with bare body-level `#home-btn` + `#tb-right` (menus sit deeper in the
    DOM) — each needs its own body probe before styling.
- **B3 — full-bleed portrait pass** where the portrait stack clips the board.
  **Status 2027-01-01: no known targets left — re-probe before opening a batch.** Round 13's
  portrait play-state sweep measured zero canvas clips across all 43 games, and the
  historical short-screen blockers (17 flipper pads, 06 lane keys, 42 canvas clip) were
  fixed 2026-12-29. The only candidate surface left is menu-state DOM stacks — probe with
  `device-probe.mjs metrics/sweep` first, don't style blind.
- **Excluded:** 02 / 43 rotate-locked chrome (template N/A; they carry no help overlay at
  all — separate open design question, see REAL-DEVICE-TESTING.md item 10).

Each batch: edit → device-verify (`tools/device-probe.mjs sweep --set state=play --set tag=<batch>`)
→ PROGRESS.md dated paragraph → commit with the Claude Code trailer.