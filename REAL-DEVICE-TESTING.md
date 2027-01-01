# Real-Device Testing Guide

Manual playbook for testing the collection on **physical phones/tablets**. This is the repo's last unverified layer — static audit, headless browser passes, and emulation device-range passes are all done (below). Everything in the todo list here can only be answered on real hardware.

Status: 2026-12-31 — all 42 launcher games (plus hidden #41) are `complete` on the PROGRESS.md tracker; the real-device spot-check is the open user-side item.

## What is already verified (don't re-do it)

| Layer | Date | Coverage | Result |
|---|---|---|---|
| Static audit (`node tools/audit.js`, CI-gated) | continuous | all 43 games parse; launcher links resolve | 0 broken, 0 warnings |
| Headless vm harnesses (07, 36, 37–40, 42, 43) | various | game logic with DOM/canvas/audio stubbed | green |
| Live play pass (headless Edge over CDP, 390×844) | 2026-12-28 | all 42 games: taps/swipes/keys/mouse, console + screenshots | 0 errors, every game reaches gameplay |
| Playwright device-range emulation | 2026-12-29 | 360×800 / 360×780 / 360×640, all 42 games | 3 vertical-fit blockers found & fixed (17, 06, 42); re-pass clean |

## What only a real device can tell you

- Real touch latency, finger occlusion, gesture conflicts (edge-swipe back, pull-to-refresh, notification shade)
- Web Audio unlock + audible output on real speakers — iOS requires a genuine user gesture
- Browser-chrome behavior: `100vh` vs `dvh`, URL-bar show/hide during scroll, safe-area insets (notch / Dynamic Island / home indicator)
- Actual CPU/GPU performance on low-end hardware (pseudo-3D gradient-heavy rendering)
- `localStorage` in real mobile browsers: private mode, `file://` origin quirks, storage eviction
- Haptics (`navigator.vibrate` — games 21, 02, 37, 43), screen lock/wake mid-game, interruptions
- Kid usability (37–41 target ages 3–6): discoverability, tutorial clarity, frustration tolerance

## Getting the games onto a phone

### Option A — GitHub Pages (recommended; already live)

- **URL:** https://rajeshwardongare.github.io/local-games-v2/ (verified live 2026-12-31)
- Auto-deploys on push to `main`; the `static.yml` audit gate blocks deploys on a broken script. Unmerged branches are NOT on Pages — use Option B for those.
- HTTPS = secure context, so every API is available (vibration, fullscreen, etc.).
- Note: the Pages origin and `file://` origin are **different** — saves/bests do not carry between them. Pick one origin per test round.

### Option B — LAN server (for local / uncommitted builds)

```bash
# from the repo root (c:\sandbox\games)
python -m http.server 8000
# find the LAN IP:  ipconfig   (Windows) → e.g. 192.168.1.x
```

- Phone on the same Wi-Fi → `http://<LAN-IP>:8000/`
- Caveat: plain-HTTP LAN is **not a secure context** — a few APIs are restricted. Fine for gameplay testing; prefer Pages for final sign-off.

### Option C — copy single files to the phone

- Every game is single-file, zero-network: `projects/NN-name/index.html` can be copied (USB / Drive / mail) and opened in the phone browser.
- Quick smoke-test only. `file://` localStorage is unreliable: Android Chrome gives every `file://` page one shared origin (cross-game save collisions — the `rc_best` lesson from the 2026-12-29 D1 batch), iOS Safari may block storage outright. Do not use this option for persistence testing.

## Remote debugging

### Android (free, full DevTools)

1. Phone: Settings → About phone → tap **Build number** 7× → Developer options enabled.
2. Developer options → enable **USB debugging**.
3. USB-connect to the dev machine; accept the "Allow USB debugging" prompt.
4. Desktop Chrome → `chrome://inspect/#devices` → device appears with its open tabs → **inspect** the game tab.
5. You get live console, breakpoints, DOM inspector, touch-event inspection, and CPU throttling (set 4–6× to simulate a low-end device).
- Wireless alternative (Android 11+): Developer options → Wireless debugging → pair with code → same `chrome://inspect` flow.
- **Agent-driven adb (used for round 1, 2026-12-31):** `winget install Google.PlatformTools`, then `adb shell input tap|swipe x y [dur]` and `adb exec-out screencap -p` let the dev session drive and watch the phone directly. `adb forward tcp:9222 localabstract:chrome_devtools_remote` + desktop Chrome at `http://localhost:9222` gives the phone's console without chrome://inspect. Caveat: chrome://inspect's own USB discovery can stick at *Pending authentication* — `adb kill-server` then replug clears it.

### iOS (Mac required for debugging)

1. iPhone: Settings → Safari → Advanced → toggle **Web Inspector** on.
2. USB-connect the iPhone to a Mac; tap "Trust this computer".
3. Mac: Safari → Settings → Advanced → enable "Show features for web developers" (Develop menu) → Develop menu → the phone → the game tab.
4. **No Mac?** Manual play-test only via the Option A/B URL — no console access.

### iOS-specific gotchas to watch

- **Audio unlock:** iOS starts an AudioContext only after a user gesture. House pattern resumes on first tap; games 09/14 got explicit unlocks in the 2026-12-28 campaign-A round — spot-check that sound actually plays after the first tap in every Web Audio game.
- **Speech:** 40 Word Garden is speechSynthesis-only — verify voices work on iOS Safari (silent-switch / audio-route quirks).
- **Safe areas:** notch/Dynamic Island and home indicator overlapping HUD pills. 43 Orbit Dash has safe-area padding; older games may clip.
- **Viewport units:** `100vh`-based math over/undersizes while Safari toolbars show/hide; 43 uses `100dvh` + `visualViewport` listeners as the modern reference.
- **Rubber-banding:** body bounce during drags — canvas `touch-action:none` should prevent it; verify on drag-heavy games (01, 02, 13, 14, 27, 30).

## Per-game checklist (~5 min per game)

1. **Launcher → game → back:** card opens the game; the 🏠 home pill (icon-only on phones, ≥44px) returns to the launcher; browser Back never soft-locks.
2. **Full flow:** title → gameplay → results → replay, with no dead ends and no swallowed taps (overlay BUTTON/A guards).
3. **Audio:** first tap unlocks sound; mute pill toggles it; mute preference + best score survive a reload.
4. **Touch controls:** every documented control works with a real finger — tap thresholds feel right (no misfires), swipes/drags chain without lifting, hold-buttons release when the finger slides off (window-level `pointerup`/`pointercancel`), no stuck input after releasing outside the canvas.
5. **Smallest-viewport fit (360×640 class):** no horizontal scroll; canvas AND every touch control above the fold; HUD wraps. (17 Tumble Pin flipper pads, 06 Rhythm Cache lane keys, 42 Cube TCT canvas were the historical blockers — re-verify.)
6. **Persistence:** play → kill the tab → reopen: bests/progress/dailies survive; resumable games (07, 09, 12) restore mid-run state.
7. **Tab-return / app-switch:** background 30+ s → return: no dt spike or catch-up jump; auto-pausing games (43, 02, 36…) show a resume overlay and resume cleanly.
8. **Orientation:** rotate to landscape and back; rotate-back overlays (43, 02) appear and pause; nothing else breaks layout.
9. **Performance:** playable frame rate on a mid-range device (OnePlus-5 class, or Chrome CPU 4× throttle); watch the pseudo-3D-heavy games (01, 02, 22, 30).
10. **No text selection / callout:** long-pressing HUD or menu text produces no highlight and no iOS callout (E1 guard, 2026-12-29).
11. **Top bar + help (G2 pattern):** ❓ opens the overlay mid-game, the game freezes per that game's mechanism, and closing restores exactly — timer fairness (09, 15), charge-cancel (31, 32).

## Priority todo list (open items as of 2027-01-01)

Ordered by risk / recency:

1. **02 Deep Ascent — The Miner's Journey (revamp 2026-12-31).** Round 1 (M34): title/HUD fit, joystick render + horizontal walk, jump, pause/resume, Back → launcher, reopen verified; rotate-back hint fix shipped. Round 5 (2026-12-31, OP5, CDP touch): tap-to-mine verified (three pocket-wall tiles broken, 4 taps each on T_HARD hp4), diagonal stair tap verified (diagonal hard rock → empty), JUMP verified (airborne rise), BRIDGE placement verified (wood 3→0 + plank tile at the feet — wood granted via a disclosed test hook because the hard-rock spawn pocket only drops stone, so the farm-to-3-wood path is RNG-bound), joystick engagement verified (active/moved/dy set on touch). Round 6/7 notes: a scripted climb (`tools/device-probe.mjs climb02`) cannot solve the stair navigation — the stick stays active+moved but the miner pins to a wall and falls; climb, campfire sheet, bosses and hit-stop feel remain human-only. Bridge-probe insight: at rest the spawn pocket has feet+ahead both solid, so a bare BRIDGE tap legitimately refuses there — the probe digs the ahead tile first (deterministic), and round 5's feet-plank success rode a mid-fall window, not a reproducible state. Still open on device: wood-farming path feel, full climb, campfire upgrade sheet, the 3 mini-bosses, hit-stop feel.
2. **43 Orbit Dash (merged build 2026-12-31).** Round 1 (M34): full title→play→RUN OVER→replay loop, near-miss floater, landscape rotate-back overlay verified. Round 5 (OP5): tap routing verified live — 12/12 taps fired the reverse branch (dir flip) and the ship survived the window; collision haptic verified (`navigator.vibrate(15)` on death). The hop branch needs a shard baiting the other track — none arose in the observation window (logic shared with the headless-verified build). Still open: feel (hop-vs-reverse readability), combo chime ladder audio, 60 ms hit-stop sensation.
3. **Background auto-pause — CLOSED 2026-12-31 (round 4, OnePlus 5), no code change.** Repro with a proper live-run methodology did not reproduce: 43 pauses on a HOME hide with a live run (PAUSED overlay shown, score frozen, clock reset on resume; an injected visibilitychange counter proved the event fires on this device), and 02 pauses on all three hide paths (HOME, app-switch over Settings, screen-off + wake). The round-1 M34 observations are measurement artifacts: an idle ship dies within seconds and `pauseGame()` no-ops on a dead run by design, and score drift (0→20 reproduced here) happens in the pre-hide foreground window, not during the hide. M34 stays an optional cross-check if the phone is handy.
4. **G2 top-bar + help runtime pass.** Shipped 2026-12-29 (code is on main); **device sweep COMPLETE 2026-12-31** (M34 partial round: 09/15/12/19-start; OnePlus 5 finish: 27/31/32/33/36/39/41 + 09/19 re-verify). Status per check:
   - **39** ✓ gesture-only pad confirmed on the deployed build (no virtual buttons); gravity resumes after help close
   - **27** ✓ fixed round 3b: home/❓/♪/⏸ wrapped in a `#pillrow` docked into the dead band above the board on portrait-touch
   - **33** ✓ fixed batch 5: home+mute docked in a row above the board, ❓ static off the corner
   - **15** ✓ timer fairness verified on M34 (t0 shift works); **09** help open/close ✓ on OP5 (fairness re-measure not done) — M34's "❓/♪ dead" was a coordinate artifact, withdrawn
   - **19** ✓ keypad taps + game-over Again work on OP5 (M34 blockers withdrawn as coordinate artifacts); glyph-leak-while-help-open not re-checked; fold fix shipped round 3b (item 7)
   - **12** ✓ pill/h1 clearance at 384 CSS; confirm() dialog verified round 4 (item 5)
   - **36** ✓ at 411 CSS; rotate-hint clearance fixed round 3; secondary-button fold check closed round 4 (item 5)
   - **41** ✓ home + ❓ pills covered the centered h1 at 411 CSS; 56px h1 top margin added at ≤480px (house pattern from 42); round-3 full sweep clean afterwards
   - **31** ✓ fixed round 3b: coin HUD moved clear of the LV label; home/♪/❓ docked as a row above the board
   - **31 + 32** ✓ charge-cancel-via-help verified round 4 with concurrent CDP touch: hold charging (chargeT 0.47) → ❓ opens → charge zeroed (32 also nulls `chargeId`) → release throws no arrow/dart; help closes clean
5. **Known notes — re-checked 2026-12-31 (round 4) unless noted:**
   - **42** Cube Tic Tac Toe — CLOSED: the real fold problem on OP5 was a 6px canvas clip + 32px dead scroll, not smallness; short-screen `#wrap` reserve raised 190→230px (real chrome: 139px top + ~24px footer; Chrome Android 100vh ≈ 707px here), re-measured cvBottom 657→617 and sh 683→651 on-device
   - **36** Brain Lab — CLOSED on device: Launch / Show me / Retry all sit above the fold at 411×651 (bottoms 513 / 571 / 625); the "below the 640 fold" note was emulation chrome, not device
   - **21** Domino Yard — call-side CLOSED round 5: every board tap fired `navigator.vibrate(8)` under CDP touch (the place-domino buzz); physical vibration feel remains a human check
   - **12** Caravan Idle — CLOSED: mid-route Retire raises the native confirm() (device screenshot, Cancel/OK), Cancel keeps the run intact, OK prestiges with the net-worth bonus
6. **iOS audio sweep:** first-tap sound unlock on every Web Audio game in real iOS Safari (most games never got an explicit unlock pass — only 09/14 did).
7. **19 Rune Keys — vertical fit CLOSED round 3b (2026-12-31).** An on-screen QWERTY pad exists and its taps work (verified on OP5), so the "desktop-only" framing is dead. The ~800px stack (toolbar + HUD + 560px shaft + pad) did not fit a 731-CSS-px screen; the render-only fix that shipped: portrait-touch docks `#keys` fixed to the viewport bottom and scales `#shaft` via transform + negative-margin layout compensation (`.58` ≤760px, `.5` ≤640px) — device-verified with pad bottom = viewport bottom and board + all 28 keys on-screen. `SHAFT_H=560` game geometry stayed untouched (runes are DOM children, not tap targets), so the feared design rebalance was not needed.
8. **Kid test (37–41, target ages 3–6):** if possible, hand real kids a device — tap-target discoverability, tutorial clarity, encouraging feedback landing, nothing punishing.
9. **Landscape survey — rounds 9–12 (2026-12-31, OP5), CLOSED in both menu and play states.** Full 43-game sweep (`device-probe.mjs sweep --set shots=1`, one `L9-<num>` shot per game): no horizontal overflow, no sub-36px tap targets, nothing off-right anywhere; vertical is the only landscape risk. **Fixed + re-measured:** 03/08/42 `data-mob-land` full-bleed caps switched `100vh`→`100dvh` (Chrome Android over-reports vh in landscape: ≈387 vs 331 visible — centered boards were clipped ~23px top+bottom; offB now −5/−6); 35 gained a last-in-head landscape block (dvh cap + 66px top reserve + edge-pinned mode buttons; offB +99 → −5, buttons no longer overlap). **Closed in round 10 (same day):** 26/33/34/37 got the full-bleed landscape block (dvh cap, reserves measured on device: 26 → 12, 33 → 12, 34 → 64 for the in-flow topbar, 37 → 84 for pill row + margin) — offB +39/+39/+20/+27 → −8/−5/−10/−3. 15's **play** state measured via `--set play=#btn3`: no JS canvas transform exists (the batch-3 rd3b note is stale — the canvas is plain in-flow under toolbar+hud), dvh cap + 116px reserve → offB +35 → −7. Corrections to round-9 wording: 26's body is `overflow:hidden`, so its pre-fix +39 clip was **unreachable** (not "page scrolls"); its residual `sh=414` is a phantom scrollHeight (content rects end at 325, nothing can scroll). menu-heavy DOM games (07/09/11/12/19/20/30/36/38/40/41) scroll in landscape — accepted; 02/43 portrait-locked by design (rotate-back overlay verified in survey shot). **Round 11 (same day) — play-state landscape sweep:** harness gained `sweep --set state=play` (start chain `REGISTRY.play[num]` > `--set play` > center tap; shots `P1-`); all 43 measured in-game: zero horizontal overflow, zero sub-36px targets. **Fixed:** 10 Verdant + 21 Domino — existing landscape full-bleed blocks capped the play-state canvas with `100vh` (same Chrome Android over-report): offB +23 → **−5** each after the `100dvh` token switch. **Not defects:** 43's play-state canvas measures behind the rotate-back overlay (by design); DOM games scroll in play by design; informational few-px scrolls remain on 28 (6px), 15 (10px), 37 (31px), 39 (7px, toolbar-state dependent) — canvases above the fold in all four. **Two carried nits dissolved under re-verification, no code change:** 12's idle log is already capped (40 entries in `logLine`; panel `max-height:160px; overflow-y:auto`) — landscape `sh 1125` is the town/trade column by design; 39's 7px re-measured live as `sh = ih = 444` (URL-bar-hidden state). **Round 12 (same day) closed the four informational few-px play-state scrolls:** 28 `#playtools{margin-top:2px}` (sh 337→331), 15 `#sPlay{padding-bottom:0}` (341→331), 37 + 39 `body{padding-bottom:0}` (343→332, 338→331 — in both, every visible element already sat above the fold; the scroll was bottom padding alone). Record corrections: 39 is **rainbow-blocks** (a one-off live probe briefly hit a nonexistent `39-gesture-garden` URL — 404 page, meaningless readings); 37's round-11 play-state number was actually menu state (its start chain is difficulty → `#start-btn`; `REGISTRY.play` now carries `#start-btn`, plus `28:'#btn-play'`, `39:'#start-btn'`) — 37's true play content was above the fold from the start (container 76–328).

10. **Play-UI audit — round 13 (2026-12-31, OP5 portrait play-state sweep).** Harness metrics gained the 44px band (`small44`/`small44List` — the old 36px threshold missed the 36–44 gap) and `--set tag` separates shot rounds; all 43 measured **in play state, portrait**: no 36px-class misses, no off-right elements, no canvas clips. Findings: **10** ⏸ pause pill measured 42×44 → `#btnPause{min-width:44px}`, re-measured `small44: 0`; **11** on-screen QWERTY keys 34×44 — height meets the house min, width is flex-bound on ≤411px screens (10 keys × 44px = 440px cannot fit 360) → accepted tradeoff, documented; **02/43 carry no help overlay at all** (rotate-locked chrome; the G2 rollout skipped them) — open design question, human call. A selector-only close-button audit was run and **voided**: sizing is frequently class-based (42's `helpClose` gets its 44px from `.hud-btn`), so grep false-positived 33 games; G2 shipped those overlays and rounds 3–4 tap-verified 9 of them.

11. **Consolidated per-game playtest (visuals / audio / feel) — OPEN.** Cross-cutting device rounds 1–13 covered fit, touch targets, landscape, pause/help chrome, auto-pause and haptics across all 43 games; the remaining layer is the human-side confirmation the headless harnesses stub: per-game visuals, audio and feel. PROGRESS.md rows carry the per-game "browser playtest pending/recommended" notes — work them via the per-game checklist at the top of this doc, OP5 only (M34 out of scope per the round-13k decision). **Sheet:** `FEEL-PLAYTEST.md` (2027-01-01) turns this into a per-game run: one Feel / Listen / Phone-watch row per game sourced from the `ideas/` design docs, global checks, and a recording convention (findings → SWEEP-LOG as dated `✓/✗/~` lines).

## Recording results

- **PROGRESS.md:** append a dated paragraph (house convention) with devices used, games covered, findings, and fixes.
- **Launcher dots:** a real-device failure on a `complete` game → downgrade that card's dot to `built` + add a row note in PROGRESS.md until fixed. (Dots were aligned on 2026-12-29 E2 from the live play pass; the real-device check was never the `complete` gate — this document is the process for it.)
- **New bug classes:** if real-device testing surfaces a new failure mode, add it to CLAUDE.md's "Runtime verification" scan list and to `tools/audit.js` where statically detectable.
- **Between rounds:** the launcher footer 🧹 "Clear all game data" button wipes saved state for a clean re-test (it clears only the origin the launcher was opened from).
- **Tap coordinates on real devices:** `uiautomator dump` proved unreliable on the OnePlus 5 (returned Display Settings / Chrome-only trees mid-test). Screencap PNGs are exactly physical px, so read tap coordinates 1:1 off the screenshot. Cautionary tale: black-box estimated coordinates produced two false "dead control" blockers on the M34 (09's ❓/♪ pills, 19's keypad/Again) that were withdrawn when the same controls responded on the OP5 — treat an unverified tap failure as suspect until re-tapped with 1:1 coords. 2027-01-01 (GameBox app round, same OP5): `uiautomator dump` was reliable 4/4 with the app's WebView foregrounded (full virtual hierarchy incl. WebView content, physical-px bounds) — the 12-31 unreliability coincided with Chrome being foreground; eyeballing coords off a *rendered/downscaled* screenshot image is the actual trap, not the PNG. Cross-check sources before believing a dead control.

## Device matrix (minimum targets)

| Class | Viewport | Why |
|---|---|---|
| Small/old Android | 360×640 (OnePlus-5 era, emulated) | oldest supported engine class; historical fit blockers found here |
| OnePlus 5 (real, tested 2026-12-31) | 411×731 @420dpi (dpr 2.625) | first real-device G2 sweep device; `adb input` px = CSS × 2.625; serial 9f27629f |
| Mid Android | 360×800 (Galaxy M34) / 360×780 (M56) | verified in emulation; re-verify touch + perf on device |
| Modern iPhone | 390×844 (iPhone 12–15) | iOS Safari: audio unlock, safe areas, dvh behavior |
| Notched / gesture-nav | any Dynamic Island iPhone; any full-gesture Android | safe-area insets + home-indicator overlap |