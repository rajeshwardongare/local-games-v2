# Tumble Pin

**Genre:** pinball
**One-liner:** a hand-drawn table — two flippers, three bumpers, one slingshot pair, and gravity that never lies.

## Core loop
Plunge the ball (hold Space). Keep it alive with left/right flippers. Bumpers kick hard, slingshots flick, the top ramp is worth triple. Ball drains → next ball; 3 balls per game.

## Controls
← / A left flipper, → / L right flipper, hold Space to charge plunger.

## Scoring
Bumper 100, slingshot 25, rollovers 50, ramp 300. Best score in `tp_best`.

## Design notes
- Reuse the segment-vs-circle Verlet-ish collision from Wire Golf (position-based, restitution on normal velocity).
- Flippers = segments rotating about a pivot; when active, angular speed adds tangential velocity to the ball at contact.
- Table ~420×600 canvas; walls defined as a segment list; bumpers as impulse circles.
- No multiball, no tricks — a clean, honest one-ball table.

## Offline
Single file, canvas, synthesized SFX (prefix `tp_`), no network.
