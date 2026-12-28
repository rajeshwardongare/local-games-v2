# Hook & Line

A three-phase lakeside fishing game. One button (mouse/touch/Space) drives everything.

Open `index.html` directly in any browser — fully offline.

## How it plays
1. **Cast** — a power meter oscillates; click to set the distance. Farther casts reach bigger, rarer fish.
2. **Wait** — watch the float. When it dips (about half a second), click to set the hook. Too soon or too late and she's gone.
3. **Reel** — hold to lift the green window on the bar, release to drop it. Keep the fish marker inside the window to fill the reel gauge; let tension max out and the line snaps.

12 species live in the lake, from Minnow (10 pts) to Old Tom (500 pts). Every landing goes on your creel shelf in the menu.

## Controls
- **Click / tap / Space** — set power, strike the dip, hold to lift the window while reeling.

## Visuals
Pseudo-3D look (2026-12-27): sky gradient with parallax clouds and twin hill rows over
a horizon haze band; depth-graded water with sun rays, rising bubbles and a perspective
dock (extruded slab, lit lip); swaying reeds; the float gains volume shading, a glow line,
ripples and a cast splash ring, reeling adds a species-tinted fish shadow; power/reel bars
become extruded gradient slabs with lit lips; vignette. Render-only — phase machine, cast/
strike/reel timing and geometry, hit windows, species logic, scoring and storage unchanged;
decorative drift is Math.random/Date.now only.

## Saved
- `hl_fish` — your species collection (counts)
- `hl_best` — best single catch
- `hl_sound` — sound preference

## Hybrid audit pass (m7, 2026-12-29)
Experience-engine audit (Workflow 2) + haptics pass. The landing overlay now
announces NEW BEST when the catch beats the record (the best was overwritten
before any comparison). Discrete events buzz: cast 8, hooked 12, landing
`[30,50,30]` on a new best else `[15,30,15]`, any escape (struck too soon /
missed the dip / line snapped) 40. No buzz on the continuous reel-hold input.
Persistence was already per-landing, so mid-run menu leaves lose nothing.
Feedback-only changes — phase machine, cast/strike/reel timing, species logic,
scoring and storage untouched.
