# Crate Cascade

Ten hand-cut cellar warehouses (10×8). Push every crate onto a pressure plate —
one crate at a time, never pull, never wedge a crate into a corner.

**Play it:** open `index.html` directly in any browser (no server, fully offline).

**Controls:** arrows or WASD move & push · U undo (unlimited) · R reset level ·
Enter goes to the next cellar when cleared · click a cell adjacent to the player to
step/push that way.

**Scoring:** moves + pushes per level, against each level's par. Levels unlock in
order.

## Visuals
Pseudo-3D look (2026-12-27): warehouse gradient backdrop + vignette; two-tone checker
floor; beveled extruded walls; glowing inset pressure-plate rings; crates are oblique
cuboids (skewed lit top + dark right face, plank seams, drop shadow, green glow when
plated); shaded-sphere pusher with contact shadow; gold-flash win overlay. Render-only
— levels, grid/cell geometry, move/push/undo, touch drag-to-step, win detection and
records are unchanged.

**Saved:** best per level in `cc2_best` (JSON `{level:[moves,pushes]}`), unlock count
in `cc2_done`, sound `cs2_sound`.
