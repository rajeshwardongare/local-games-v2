# Signal Lost

Solo deduction puzzle in one file. Probe cells to learn their grid-distance to hidden emitters; mark and reason until every emitter is located. Every board is generated with a brute-force check that the solution is **unique** — no luck needed. Cadet/Operator/Handler tiers, daily puzzle seeded by date, best-probe records in `localStorage`. Open `index.html`.

## Visuals

Pseudo-3D look (2026-12-27): CSS-only pass — radial gradient backdrop with
vignette over the scanlines, the board is an extruded slab (gradient face,
drop shadow, lit top lip, recessed inner shading), cells get top-lit bevels
and revealed cells sit recessed, emitters glow with a radial pulse, buttons
and the result card get bevel/depth shadows. Render-only — generator,
uniqueness check, tiers, dailies, input, storage, and all layout/touch math
are untouched (that pass was CSS-only; batch 6 below adds JS).

## Juice round — batch 6 (2026-12-28)
Feedback pass; generator, uniqueness check, tiers, dailies, scoring, storage
and the probe/mark rules are unchanged.
- **Long-press = mark (implemented):** the legend promised it but only click +
  contextmenu existed. Coarse pointers only: 400 ms hold marks ✕/?, ~12 px move
  cancels, `lpFiredAt` timestamp swallows the click / Android contextmenu that
  follows so marks never double-fire; 15 ms vibration where supported.
- **Reveal pops:** probed cells pop once; a found emitter gets a one-shot red
  flash, then removed so the idle pulse resumes.
- **Win beat:** overlay delayed 600 ms (guarded: only if still solved and the
  same puzzle) so the last reveal reads; result stars pop in staggered.
- All animation gated behind `prefers-reduced-motion`; `#grid` gets
  `touch-action:manipulation` so long-press isn't eaten by double-tap zoom.
