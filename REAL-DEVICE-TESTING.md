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
4. **G2 top-bar + help runtime pass.** Shipped 2026-12-29 (code is on main); runtime/visual verification was blocked when it shipped. Priority check list from the campaign:
   - **39** Rainbow Blocks — renamed `tc-*` touch buttons still work; gravity freeze while help is open; tutorial ❓ reachable
   - **27** Lumen Maze — bottom-right ❓/♪/⏸ cluster fits beside the canvas BEST readout
   - **33** Snakes & Ladders — bottom-left help pill vs board corner on desktop/phone
   - **15** Bog Lights + **09** Solitaire Crawler — timer fairness: opening help doesn't eat game time; closing resumes fairly
   - **19** Rune Keys — typed letters must not leak into the game while help is open
   - **12** Caravan Idle + **36** Brain Lab — fixed top-right pill group vs h1 clearance at 360px
   - **41** Math Meadow — pills beside the centered h1 at 360px
   - **31** Windshot + **32** Darts — open help mid-charge → close → release: no stray shot fires
5. **Known notes to re-check on real hardware:**
   - **42** Cube Tic Tac Toe — canvas renders small (~207px) on 360×640-class devices; decide whether the header needs a short-screen media query
   - **36** Brain Lab — secondary buttons (Show me / Retry / Back) sit below the 640 fold (primary controls visible); confirm acceptable on device
   - **21** Domino Yard — `buzz()` haptics fire only on real user gestures (the automation console notice is benign); verify vibration on device
   - **12** Caravan Idle — the `confirm()` dialog behaves in mobile browsers
6. **iOS audio sweep:** first-tap sound unlock on every Web Audio game in real iOS Safari (most games never got an explicit unlock pass — only 09/14 did).
7. **19 Rune Keys decision:** keyboard-only by design (typing game) — unplayable on a phone without a keyboard. Decide: add an on-screen/tap-letter path, or document it as desktop-only in its README + launcher blurb.
8. **Kid test (37–41, target ages 3–6):** if possible, hand real kids a device — tap-target discoverability, tutorial clarity, encouraging feedback landing, nothing punishing.

## Recording results

- **PROGRESS.md:** append a dated paragraph (house convention) with devices used, games covered, findings, and fixes.
- **Launcher dots:** a real-device failure on a `complete` game → downgrade that card's dot to `built` + add a row note in PROGRESS.md until fixed. (Dots were aligned on 2026-12-29 E2 from the live play pass; the real-device check was never the `complete` gate — this document is the process for it.)
- **New bug classes:** if real-device testing surfaces a new failure mode, add it to CLAUDE.md's "Runtime verification" scan list and to `tools/audit.js` where statically detectable.
- **Between rounds:** the launcher footer 🧹 "Clear all game data" button wipes saved state for a clean re-test (it clears only the origin the launcher was opened from).

## Device matrix (minimum targets)

| Class | Viewport | Why |
|---|---|---|
| Small/old Android | 360×640 (OnePlus-5 era) | oldest supported engine class; historical fit blockers found here |
| Mid Android | 360×800 (Galaxy M34) / 360×780 (M56) | verified in emulation; re-verify touch + perf on device |
| Modern iPhone | 390×844 (iPhone 12–15) | iOS Safari: audio unlock, safe areas, dvh behavior |
| Notched / gesture-nav | any Dynamic Island iPhone; any full-gesture Android | safe-area insets + home-indicator overlap |