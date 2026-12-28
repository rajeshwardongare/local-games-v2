# Domino Yard

A domino-chain puzzler. Place the chain on a 14×9 yard, press Play, and watch it fall.

Open `index.html` directly in any browser — fully offline.

## The rules
- A falling domino topples the next one only if the next is **within 1.6 tiles** and **within 60° of the fall direction** — sharp zigzags break the chain.
- **Puddles** (blue tiles): a domino standing in a puddle reaches up to 2.8 tiles — use them to leap barriers.
- **Barrels** block placement.
- The chain wins when its last fallen domino is within reach of the gold goal ring.

## Controls
- **Click** an empty tile → place the next domino.
- **Click** a placed domino → remove it and everything placed after it.
- **Undo last / Clear / Play ▶** buttons.

## Scoring
Use ≤ par dominoes for ★★★, par+2 for ★★. Best stars per level are saved; levels unlock in order.

## Visuals
Pseudo-3D look (2026-12-27 wave): the yard is a gradient soil bed with a warm
sun wash, deterministic speck scatter and a gentle vignette; puddles render as
gradient water with a lit lip and slow shimmer, barrels as shaded cylinders
with staves and drop shadows, the start pad and goal ring get radial glow
(the goal pulses). Dominoes are extruded slabs — dark side, gradient face,
leading-edge lip, pips and a leaning ground shadow. Render-only — grid
geometry, hit-testing, topple timing, reach/angle rules and the audio call
sites are unchanged.

## Saved
- `dy_best` — best stars per level
- `dy_done` — unlocked level count
- `dy_sound` — sound preference

## Mobile-first pass (m1, 2026-12-29)
- Tap-to-place was already correct (canvas `max-width:100%;height:auto`, rect-scaled tap coords, 44px buttons, wrapping toolbar) — this pass adds feel, not controls.
- **Deny cue:** tapping a barrel / start / goal used to do nothing silently; now one line in the message strip explains why ("Barrels and the start/goal pads can't hold dominoes…") with a soft buzz(40).
- **Haptics (guarded `buzz`, brief):** buzz(8) place, buzz(15) cut/undo, buzz(10) topple start, buzz([20,40,60]) win, buzz(60) chain stopped.
- **Rotate hint:** portrait-only footer line nudging sideways (tiles get small in portrait).
- Render-only: grid geometry, reach/angle rules, topple timing, unlock/star logic and storage keys untouched.

## Reduced-motion pass (p3, 2026-12-29)
Render-only gating: the puddle shimmer and the goal ring's pulse hold steady
values under `prefers-reduced-motion:reduce`; the overlay fade-in and
press-scale snap. Domino topple, reach/angle rules, unlock/star logic and
storage keys untouched.
