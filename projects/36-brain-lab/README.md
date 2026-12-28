# Brain Lab

STEM teaching arcade for students in **grades 1–8** (~ages 6–14): three tracks — **Physics "Launch Lab"** (angle/power launch puzzles with gravity/mass/friction/bounce/wind sliders), **Math "Number Run"** (arithmetic tiles, balance scales, number bonds, timed tables), **Science "Match Lab"** (timed matching pairs, sort-into-bins). A **grade selector** on the title screen (persisted, default grade 4) scales every generated level to the child's grade — physics target ranges and gravity tiers, math puzzle kinds and number ranges (grades 1–2 see addition tiles and number bonds only), times-table difficulty and timer length, and the difficulty pool of science banks. Every level follows a **Show → Try → Explain → Remix** loop: the mascot **Bit** states the mission in plain language, failures explain visually (miss markers, overshoot/undershoot labels, tipping scales, ghost shots), wins flip over an animated **concept card** (SVG icon, one-sentence rule, color-coded formula, animated mini-diagram, real-life line), and **Remix** regenerates a practice variant.

Controls: mouse/touch primary; keys **1/2/3** tracks, arrows + Enter on the level picker (**↑/↓** page through levels), **Enter/Space** fire or confirm, **H** hint (escalates: visual nudge → question → star-costing "show me" replay), **Esc** back. Stages are **unlimited**: levels 1–15 are a curated teaching arc (1–10 basics → 45° max-range, strong gravity, head wind, multi-bounce energy loss, mass-independence), level 16+ generates procedurally (physics layouts pass a solvability check before being dealt; math and science draw from seeded generators), paged 10 at a time with ◀ ▶ buttons. **Match Lab** deals a random fresh seed every play and **2–3 boards per level** (pairs → bins → a random kind) from a 13+13 bank library filtered to the chosen grade, with no repeated banks inside a level. Stars (1–3) from speed + no-hints; per-track **daily challenges** (FNV-1a date seed, streak saved locally). All art is build-time generated: hand-written inline SVG icons, emoji fallbacks, code-drawn canvas visuals — zero external files, zero network. Autosaves progress to `localStorage` through guarded wrappers. Open `index.html`.

## Mobile-first pass (m1, 2026-12-29)
- **Canvas ratio lock:** `#cv` gets explicit `height:auto; aspect-ratio:700/380` — the intrinsic ratio is now guaranteed on every browser, so the physics view can never distort on narrow screens (render-only).
- **Haptics (guarded `buzz`, brief):** buzz(10) launch, buzz([20,40,20]) target hit / track complete, buzz(30) miss, buzz(40) wrong answer, buzz(15) pair/bin match, buzz([15,30,15]) board cleared, buzz([30,50,30]) track complete.
- **Rotate hint:** portrait-only footer line nudging sideways for the wider physics view; the DOM tracks (math/science) already wrap fine in portrait.
- Everything else was already mobile-native (buttons ≥44px, native range sliders, delegated tap handlers). Render-only: puzzle generation, seeded RNG, scoring, storage keys untouched.

## Sound-controls pass (c4, 2026-12-29) — key rename
The persisted mute key renamed `bl_sound` → `bl2_sound`: 15-bog-lights owns
`bl_sound`, and Chrome shares one localStorage origin across file:// pages, so
muting either game used to mute both (16's `cs2_sound` is the rename
precedent). The mute UI is unchanged — the `muteBtn` pill (top-right) and its
toggle already existed; only the storage key moved. Side effect: a previous
36-mute setting resets to sound-on once (the new key starts unset); 15 is
unaffected.