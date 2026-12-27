# 36 — Brain Lab (STEM teaching arcade)

**One-liner:** A three-track teaching arcade — physics launch puzzles, math speed drills, science matching — built on a *show → try → explain → remix* loop. Every failure teaches visually, every win ends with an animated concept card that explains *why* it worked, in plain language a kid can follow.

**Status:** built & complete (2026-12-26) — implemented in `projects/36-brain-lab/index.html` from design v2, then fixed and extended the same day: grade selector 1–8 on the title screen, unlimited paged stages (curated 1–10 + procedural 11+ with solvability checks), and a random multi-board Match Lab. Headless-verified with `tools/bl36_harness.js` (3593 assertions, 0 failures); `node tools/audit.js` clean. Browser playtest pending.

**Physics expansion (2026-12-27):** curated arc grown to 15 levels (+ procedural 16+) — added The 45° Secret (max range, complementary angles), Jupiter Pull (strong gravity), Head Wind (new wind mechanic: horizontal acceleration + slider + streak visuals, also seeded procedurally at tier ≥3), Bounce Twice (energy loss per bounce), Feather & Cannonball (mass independence with zero drag), each with a matching concept card (PC bank now 15). Fixed a latent math-track crash (`const b` reassigned in the subtraction-tiles dedupe loop). Preview-dot scaffolding now grade-scales on curated levels too (dots at grades 1–2; Head Wind keeps them everywhere). Harness: 3672 assertions, 0 failures; audit clean.

## Pitch

A game for students (roughly ages 8–14) that teaches physics, math, and science through hands-on play instead of lectures. Three subject tracks with progressive levels; a lab-assistant mascot ("Bit") narrates missions and hints in kid-friendly language; visual aids make the invisible visible (trajectory dots, vector arrows, tipping balance scales); and every cleared level flips over an animated **concept card** — icon, one-sentence rule, color-coded formula, real-life example — when curiosity is highest.

## Teaching flow (the intuitive core)

Every level runs the same four beats, so students always know what's happening:

1. **Show** — Bit states the mission in one plain sentence ("Get the rocket to land on the glowing platform — gravity is stronger here, so aim higher than feels right."). On-screen aids illustrate it: unit grid, preview dots, arrows.
2. **Try** — the student adjusts and fires. Failure is never a dead end: the game shows *where* the shot landed vs *where* it needed to go (miss marker, overshoot/undershoot label), so the next attempt is informed, not random.
3. **Explain** — on the win, the concept card flips in: what just happened, why, and where the rule shows up in real life.
4. **Remix** — the card carries a "try it yourself" button: change one variable (gravity, friction, a tile), *predict* what will happen, then test. Predict-then-test is the retention trick.

**Hints escalate instead of dumping answers:**
- Hint 1 (H key or the ? button): a visual nudge — glow/arrow on the thing to change.
- Hint 2: a plain-language question ("What happens to the arc if the rocket is heavier?").
- "Show me": full solution replay once per level, costs that level's stars — a teaching aid, not free.

**Wrong-answer feedback explains, never punishes:** a wrong tile makes the balance scale visibly tip and highlights the broken side; a bad launch leaves a ghost of the failed trajectory on screen to compare against the next attempt.

## Concept card (anatomy)

Same skeleton on every card, so students learn to read them:
- **Icon** — inline-SVG pictogram for the concept (projectile = arc + dot; balance = scales; matter = three states stacked).
- **Title + one-sentence rule** in plain language ("Gravity pulls everything down at the same rate — that's why the rocket's arc bends.").
- **Color-coded formula** — each symbol tinted to match the on-screen element it controls (angle = orange arrow, gravity = blue slider), so the math maps onto what they just manipulated.
- **Animated mini-diagram** — a 2–3s canvas/SVG animation of the idea in motion (ball arcing, scale tipping, molecules changing state).
- **Real-life line** — one everyday example ("…that's why a dropped phone falls faster than a tossed one.").
- **Buttons:** *Remix it* (unlocks this level's variables in sandbox) · *Next level*.

## Images, icons & how art gets generated

Zero network, zero external files — all art is generated at build time, in tiers:
- **Primary: hand-written inline SVG** — track icons, concept-card pictograms, lab tools, vector arrows, and the Bit mascot. SVGs are crisp at any size, tiny (~0.5–2KB each), and keep the single-file convention. This is the default for every icon the game needs.
- **Emoji fallback** for casual UI (⭐ stars, 🧪 lab, 🎯 target) — zero cost, works everywhere.
- **Optional tier (flagged for review):** a small set of richer PNG icons generated with an image tool and embedded as base64 data-URIs — still single-file, but adds ~20–40KB. Only worth it if SVG pictograms prove too abstract for the age group; decision deferred to implementation Phase 1.
- Canvas visuals (grid, trajectories, particles) are code-drawn, not assets.

## Visual effects (make the invisible visible)

Repo dark-neon palette, lab aesthetic — graph-paper background, glowing rings, beveled glass panels (3D-style, matching the Solitaire / Snakes & Ladders reworks):
- **Physics:** unit-ticked grid so curves are *readable*; fading trajectory-preview dots (early levels) → ribbon trail (later); live velocity-vector arrow that scales with power; miss markers with overshoot/undershoot labels; ghost of the previous failed shot.
- **Math:** tiles snap into slots with a pop; the balance scale physically tips when the equation is wrong, broken side glowing red; number bonds drawn as connecting arcs; timer bar drains with easing.
- **Science:** cards flip with a 3D rotation; matched pairs pulse green then dim out; bins glow when a card hovers; a wrong sort bounces the card back with a red flash of the right category.
- **Global:** particle bursts on hits/wins, star-burst animation on level clear, concept-card flip-in, ease-out on every transition, subtle screen shake on heavy impacts. Visual-only randomness uses `Math.random` — never the seeded rng.

## Mascot — "Bit"

A small CSS/SVG-drawn lab bot (no image files needed): a speech-bubble panel above the play area. Bit writes mission one-liners, hint escalations, and concept-card intros in second-person kid language ("You just gave the rocket enough sideways speed to…"). Personality: curious, encouraging, never scolding. One speech bank per track, reused across levels.

## Track designs

### Physics — "Launch Lab"
- Aim-and-fire puzzles: set **angle + power** (later levels add gravity / mass / friction sliders that change per level), launch a projectile, hit a target platform.
- Teaching arc: flat shots → angled shots → gravity changes → bouncing/walls → multi-target → 45° max-range & complementary angles → strong gravity → wind → multi-bounce energy loss → mass independence.
- Concepts taught: projectile motion, gravity (weak & strong), friction/drag, wind, energy, vectors, mass vs drag.
- Intuitive beats: preview dots fade as levels progress (scaffolding removed on purpose — the student must now read the grid themselves); the unit grid and velocity arrow stay forever.

### Math — "Number Run"
- Visual speed drills: build a target number with arithmetic tiles (+ − × ÷), balance scales (solve for x), number bonds, timed multiplication tables.
- Gentle per-level timer bar (forgiving at younger levels, tighter later); running out of time is **not** a fail — the level replays with the answer revealed as a teaching moment.
- Concepts taught: arithmetic, number bonds, equation balance, order of operations.

### Science — "Match Lab"
- Timed matching pairs: physics terms ↔ examples (force ↔ push), states of matter ↔ examples, lab tools ↔ uses.
- Second tier: sort-into-bins (drag each card to the right category); wrong sorts bounce back with the correct category flashing.
- Concepts taught: forces, matter, energy, basic lab vocabulary.

## Controls

- Mouse/touch primary: click sliders, tiles, cards. Keyboard: **1/2/3** switch tracks, arrows navigate levels, Enter fires/confirms, **H** hint (escalates per press), Esc menu.
- Per-level instant retry; "show me" replays the level's solution once per level (costs stars).

## Scoring & persistence

- Stars per level (accuracy + speed + no-hints), track totals, daily streak.
- localStorage (all through guarded loadNum-style wrappers): `bl_physics` / `bl_math` / `bl_sci` progress arrays, `bl_streak`, `bl_daily_<track>_<date>` results.

## Audio

Web Audio synthesized only — launch thump, hit chime, star arpeggio, tile click, wrong buzz, card-flip whoosh. Optional stretch: concept cards read aloud via the browser's built-in `speechSynthesis` (offline, no network) with a toggle.

## How to build it offline

- Single file `projects/36-brain-lab/index.html`, ~700–900 lines with the icon system, written in chunks (the proven large-file strategy).
- One shared Canvas renderer + per-track level data tables (plain JS arrays). A level = `{setup, aids, check, concept:{icon, rule, formula, example, remix}}`.
- Icons: an `ICONS` map of inline-SVG strings injected where needed (static ones live directly in the HTML markup).
- Physics = standard kinematics (Euler integration with clamped dt, closed form for preview arcs); no libraries.
- Daily determinism: FNV-1a hash of prefix + date seeds Mulberry32; ALL gameplay rng inside level setup, visual-only randomness uses `Math.random`.
- Offline rules per repo convention: `← Back to Launcher` anchor, container pointerdown BUTTON/A guards, dt clamp, try/catch storage, file ends `</body></html>`.

## Scope

**Large** — 3 tracks × 10+ levels. Phased plan (each phase ships playable):
1. **Physics track first** (most repo-consistent; reuses Windshot / Wire Golf physics learnings) — also lands the icon system, Bit mascot, and concept-card skeleton.
2. **Math track.**
3. **Science track.**

Could also split into 36a/b/c or three separate games if scope demands — flagged for the review discussion.

## Stretch goals

- "Experiment mode": free sandbox where students change gravity/friction and watch what happens.
- Shareable level results as plain text.
- Teacher mode: pick a concept, generate practice levels.
- `speechSynthesis` read-aloud of concept cards.
- Base64-PNG icon tier if SVG pictograms prove too abstract (see Images section).