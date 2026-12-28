# Ember Vector

Vector-style asteroids, drawn with nothing but canvas lines. Fully offline — open `index.html`.

## Controls
- **← / →** (or **A / D**) — rotate
- **↑** (or **W**) — thrust (momentum carries; there is space drag, but not much)
- **Space** — fire (short cooldown)
- **P** — pause

## Rules
- The screen wraps: everything leaving one edge returns on the opposite one.
- Big rocks split into two medium, medium into two small (50 / 20 / 10 pts).
- Clearing a wave pays a bonus of 500 × wave, then a bigger wave spawns at the edges.
- Three ships; respawn briefly blinks you invulnerable.

## Visuals
Pseudo-3D space look (2026-12-27 wave): nebula glows and a depth-layered
parallax starfield that drifts opposite the ship's velocity (per-layer depth
drives size, alpha and drift speed, with gentle twinkle); rocks keep their
exact polygon geometry but gain shaded volume and drop shadows; bullets
become glowing bolts with short trails; the ship gains a glowing hull and
thruster glow; vignette for depth focus. Render-only — wrap, collision,
splitting and scoring are unchanged; all decor randomness uses `Math.random`.

## Saved
- `ev_best` — best score
- `ev_sound` — sound preference

## Hybrid audit pass (m7, 2026-12-29)
Experience-engine audit (Workflow 2) + haptics pass. The best score is now also
persisted when you leave mid-run via the toolbar Menu (previously only the
final ship death saved, so a menu exit lost a record run). The game-over
overlay's "new best!" text no longer fires on a tie (it compared `>=` after
overwriting the best). Discrete events buzz: ship lost 40, wave cleared
`[15,30,15]`, game over `[25,45,25]` on a new best else 60. Deliberately no
per-shot or per-rock buzz — real-time action; those are fatigue noise (same
call as Blokfall). Feedback changes only — wrap, collision, splitting, scoring
and the virtual pad are untouched.

## Reduced-motion pass (p3, 2026-12-29)
Render-only gating: under `prefers-reduced-motion:reduce` explosion debris
bursts are skipped (`explode()` returns early — SFX and HUD still fire) and the
star twinkle holds steady; the camera-linked starfield drift stays. Wrap,
collision, splitting, waves, scoring and input untouched.

## Mobile-perf pass (b1, 2026-12-29)
Render-only, visually equivalent: the bullet bolt glow (per-bolt
`shadowBlur=8` on a growing entity count) is pre-rendered once into a 40×40
offscreen sprite and blitted per bolt — trails unchanged. Kept as-is (few
entities, tiny blur regions): rock drop-shadows, ship hull glow, thruster
flame. Physics, collision, waves, scoring and input untouched.
