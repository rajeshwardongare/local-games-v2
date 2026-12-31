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

## Priority todo list (open items as of 2026-12-31)

Ordered by risk / recency:

1. **02 Deep Ascent — The Miner's Journey (revamp 2026-12-31).** Round 1 done (2026-12-31, M34 via adb): title/HUD fit, joystick render + horizontal walk, jump, pause/resume, Back → launcher, reopen all verified. Found + fixed locally (uncommitted): rotate-back hint was gated off during play by `body:not(.playing)` in its landscape media query; launcher dot downgraded `complete`→`built` until the fix ships. Still open on device: bridge placement (needs wood farming), tap-to-mine, diagonal stair carving, the 3 mini-bosses, campfire upgrade sheet, hit-stop feel.
2. **43 Orbit Dash (merged build 2026-12-31).** Round 1 done (2026-12-31, M34 via adb): full title→play→RUN OVER→replay loop, near-miss floater, and landscape rotate-back overlay verified. Open on device: tap-routing feel (hop vs reverse), combo chime ladder audio, `navigator.vibrate` haptics, 60 ms hit-stop; background-pause anomaly in item 3.
3. **Background auto-pause anomaly (02 + 43, found 2026-12-31 on M34/Chrome).** A `KEYCODE_HOME` hide did not trigger the visibilitychange pause: 43's score advanced 20→30 across a 3 s hide with no PAUSED overlay on return, and 02 returned to live play after an accidental background. Both games' source wiring is correct (visibilitychange + pagehide + gated rAF loop + clock reset), so this is a device/event-path suspicion, not a proven code bug. Retest with screen-off (power key) and recents app-switch hides, plus a second device; only consider a code change (e.g. a window-blur fallback) if it reproduces.
4. **G2 top-bar + help runtime pass.** Shipped 2026-12-29 (code is on main); **device sweep COMPLETE 2026-12-31** (M34 partial round: 09/15/12/19-start; OnePlus 5 finish: 27/31/32/33/36/39/41 + 09/19 re-verify). Status per check:
   - **39** ✓ gesture-only pad confirmed on the deployed build (no virtual buttons); gravity resumes after help close
   - **27** ⚠ nit: bottom-right ❓/♪/⏸ cluster sits ON the maze canvas corner (can block swipes there) — fix or accept, decide
   - **33** ⚠ nits: home pill overlaps the "YOU 0" score; bottom-left ❓ overlaps the board's bottom-left corner
   - **15** ✓ timer fairness verified on M34 (t0 shift works); **09** help open/close ✓ on OP5 (fairness re-measure not done) — M34's "❓/♪ dead" was a coordinate artifact, withdrawn
   - **19** ⚠ keypad taps + game-over Again work on OP5 (M34 blockers withdrawn as coordinate artifacts); glyph-leak-while-help-open not re-checked; **keypad below the fold on 731-CSS screens → item 7**
   - **12** ✓ pill/h1 clearance at 384 CSS; **36** ✓ at 411 CSS (nit: portrait rotate-hint overlaps the streak row)
   - **41** ✗→fixed: home + ❓ pills covered the centered h1 at 411 CSS; 56px h1 top margin added at ≤480px (house pattern from 42); layout re-check queued with the batch-1 headless pass
   - **31** ⚠ nits: coin icons overlap the purple "W1" wave label; home/♪/❓ stack vertical-left (G2 single-row deviation)
   - **31 + 32** charge-cancel-via-help-mid-charge still UNVERIFIED (needs concurrent hold + tap)
5. **Known notes to re-check on real hardware:**
   - **42** Cube Tic Tac Toe — canvas renders small (~207px) on 360×640-class devices; decide whether the header needs a short-screen media query
   - **36** Brain Lab — secondary buttons (Show me / Retry / Back) sit below the 640 fold (primary controls visible); confirm acceptable on device
   - **21** Domino Yard — `buzz()` haptics fire only on real user gestures (the automation console notice is benign); verify vibration on device
   - **12** Caravan Idle — the `confirm()` dialog behaves in mobile browsers
6. **iOS audio sweep:** first-tap sound unlock on every Web Audio game in real iOS Safari (most games never got an explicit unlock pass — only 09/14 did).
7. **19 Rune Keys — vertical fit (supersedes the old keyboard-only decision).** An on-screen QWERTY pad exists and its taps work (verified on OP5 2026-12-31), so the "desktop-only" framing is dead. Open item: the ~800px stack (toolbar + HUD + 560px shaft + pad) does not fit a 731-CSS-px screen — one scroll reaches the pad but the HUD scrolls off, and render-only escapes (fixed pad overlay, scaled wrapper) would cover the water zone or break 44px targets. A proper fix touches the hardcoded `SHAFT_H=560` geometry constant (`index.html:150`, water line derived from it) → design rebalance, deliberately deferred, not a layout-pass job.
8. **Kid test (37–41, target ages 3–6):** if possible, hand real kids a device — tap-target discoverability, tutorial clarity, encouraging feedback landing, nothing punishing.

## Recording results

- **PROGRESS.md:** append a dated paragraph (house convention) with devices used, games covered, findings, and fixes.
- **Launcher dots:** a real-device failure on a `complete` game → downgrade that card's dot to `built` + add a row note in PROGRESS.md until fixed. (Dots were aligned on 2026-12-29 E2 from the live play pass; the real-device check was never the `complete` gate — this document is the process for it.)
- **New bug classes:** if real-device testing surfaces a new failure mode, add it to CLAUDE.md's "Runtime verification" scan list and to `tools/audit.js` where statically detectable.
- **Between rounds:** the launcher footer 🧹 "Clear all game data" button wipes saved state for a clean re-test (it clears only the origin the launcher was opened from).
- **Tap coordinates on real devices:** `uiautomator dump` proved unreliable on the OnePlus 5 (returned Display Settings / Chrome-only trees mid-test). Screencap PNGs are exactly physical px, so read tap coordinates 1:1 off the screenshot. Cautionary tale: black-box estimated coordinates produced two false "dead control" blockers on the M34 (09's ❓/♪ pills, 19's keypad/Again) that were withdrawn when the same controls responded on the OP5 — treat an unverified tap failure as suspect until re-tapped with 1:1 coords.

## Device matrix (minimum targets)

| Class | Viewport | Why |
|---|---|---|
| Small/old Android | 360×640 (OnePlus-5 era, emulated) | oldest supported engine class; historical fit blockers found here |
| OnePlus 5 (real, tested 2026-12-31) | 411×731 @420dpi (dpr 2.625) | first real-device G2 sweep device; `adb input` px = CSS × 2.625; serial 9f27629f |
| Mid Android | 360×800 (Galaxy M34) / 360×780 (M56) | verified in emulation; re-verify touch + perf on device |
| Modern iPhone | 390×844 (iPhone 12–15) | iOS Safari: audio unlock, safe areas, dvh behavior |
| Notched / gesture-nav | any Dynamic Island iPhone; any full-gesture Android | safe-area insets + home-indicator overlap |