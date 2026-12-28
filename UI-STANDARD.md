# UI Standard — the house standard for all 42 games

Goal: every game feels like it belongs in one collection, plays cleanly on a phone,
and gives layered feedback on every meaningful action. Built from CLAUDE.md house
conventions + the game-juice principle library (P-xx refs below cite it).

Scope rule: **visual/feel passes are render-only** — geometry, hit-testing, physics,
scoring, RNG order (daily determinism), state machines, input semantics, and
localStorage keys stay untouched. Decorative randomness uses `Math.random` only.

## 1. Shell & chrome consistency

- [ ] Top-left home pill (`.home-link`): 🏠 icon + label ≥44px tall; label hidden ≤640px (icon-only tap target). No overlap with centered titles at small widths.
- [ ] `<meta name="viewport">` present; `</body></html>` closes the file.
- [ ] Sound toggle (where the game has one): icon reflects state via `syncSoundUI` (♪ on / 🔇 muted), 44px target.
- [ ] Toolbars/HUD rows `flex-wrap` at ~360px; no horizontal overflow on a 390px phone.
- [ ] Title screen → game → results flow; every state has an exit (no soft-locks).
- [ ] Same feedback idiom everywhere (P-13): a wrong action looks/sounds wrong in every game; a reward looks/sounds rewarding in every game.

## 2. Mobile / touch quality

- [ ] Canvas CSS-scaled (`width:min(96vw,Npx); height:auto; touch-action:none`) where it receives pointer input.
- [ ] Tap *positions* mapped through `getBoundingClientRect()` × (canvas.width/rect.width); delta/drag gestures use client-px thresholds (~12–24px).
- [ ] Drag/hold released at window level (`pointerup`/`pointercancel`); every gameplay action has a tap or touch path.
- [ ] 44px minimum touch targets; primary action reachable one-handed at the bottom of the screen where the genre allows.
- [ ] iOS audio: AudioContext created/resumed inside a user gesture; `resume()` when suspended.

## 3. Feel / juice (per action, per principle)

Every **meaningful** game action (hit, score, clear, fail, reward, menu press) gets:

- [ ] **Layered feedback** (P-06): at least two agreeing channels — visual + audio. One channel alone reads as unfinished.
- [ ] **Response < 100 ms** from input to first visible/audible response (P-01). No lockouts eating the ~240 ms correction loop (P-02).
- [ ] **Envelope** (P-03): attacks have a wind-up or pop, peaks land, releases settle (ease-out-back on UI pops, small squash on landings).
- [ ] **Scaled importance** (P-11): small/medium/signature tiers — a level clear is louder than a coin; save the biggest response for the rarest moment.
- [ ] **Varied sound** (P-09): pitch ±5–10% per play; streaks climb a pitch ladder from the 3rd success (capped +4 semitones).
- [ ] **UI press feedback**: buttons scale ~0.92–0.95 down, spring back (120–200 ms), plus a click sound.
- [ ] **Numbers that change** pop briefly (scale-up then back); continuous HUD values update ~10 Hz, not per-frame flicker.
- [ ] **Refused input gets an answer** (P-13): a short cue + reason, never silence.
- [ ] **Killing/blowout moments keep their feedback** — don't cut the last hit's flash by swapping to the results screen instantly.
- [ ] **Batch resolutions stagger** (~100 ms per item, biggest response last) — dice rolls, card deals, level-clear cascades.

## 4. Restraint & accessibility (non-negotiable)

- [ ] Flashes ≤3 Hz, never saturated full-screen red (P-18 / WCAG 2.3.1).
- [ ] Effects never hide the avatar, threat, or text (P-17); heavy effects time-limited.
- [ ] Attention budget (P-15): fewer, bigger, shorter particles; brightest element shortest-lived; quiet stretches are part of the design (P-12).
- [ ] Reward meaning, not every action (P-19): celebration ties to real progress.
- [ ] Never carry meaning in sound or colour alone (muted players, colour blindness).
- [ ] Polish never compensates for broken control (P-16): fix latency/lockouts/rules first.

## 5. Verification per change

1. `node tools/audit.js` — 42/42 parse clean, links resolve.
2. `git diff` hunk scan — every hunk render-only or an additive touch path; no gameplay-logic hunks.
3. Browser spot-check of the changed game (title → play → results, phone width).
4. PROGRESS.md dated paragraph + launcher dot state.