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

## Hybrid audit pass (m6, 2026-12-29)
Experience-engine Workflow 2 audit + fixes. **Haptics:** step 8, push 12, crate-on-plate
`[15,30,15]` (the good moment), refused move 40 (joins the existing thud + cell-shake
deny from batch 5c), level clear `[25,45,25]` — a new best run gets `[30,50,30]`.
**Best-run capture:** `checkWin` overwrote `best` before comparing — now captured up
front so the celebration can distinguish. Known oddity noted, NOT touched (state):
`doUndo` decrements `moves` but not `pushes` (stats-only counter quirk).
