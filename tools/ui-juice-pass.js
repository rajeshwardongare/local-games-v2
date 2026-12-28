// ui-juice-pass.js — one-shot, idempotent, marker-guarded uniform UI polish across all games.
// Run from the repo root:  node tools/ui-juice-pass.js
// Re-run reports "changed 0" once applied.
//
// What it injects (render-only; no gameplay/RNG/input-logic hunks):
//   1. Tap-highlight suppression  — the default grey/blue flash on every mobile tap
//      (buttons, canvas, links) is removed collection-wide. 0/42 games had it.
//   2. Canvas touch-callout off   — iOS long-press magnifier/callout on the play area.
//   3. button{touch-action:manipulation} — kills the 300ms double-tap-zoom delay on
//      button mashing (kids games get mashed); pointer events unaffected, so
//      hold-buttons (01 Drift, 02 Lamp, 17/22 pads) keep working.
//   4. Button press feedback (P-03 "UI press": scale .96 down) — injected ONLY in
//      games that have no `:active` rule yet (30 of 42; the other 12 keep their own).
//
// Marker: <style data-uip="1"> before </head>. Games already carrying the marker are skipped.
const fs = require('fs'), path = require('path');
const projDir = path.join(__dirname, '..', 'projects');
const MARKER = 'data-uip="1"';

const games = fs.readdirSync(projDir)
  .filter(d => { try { return fs.statSync(path.join(projDir, d)).isDirectory(); } catch { return false; } })
  .sort();

let changed = 0, skipped = 0, warned = 0;
for (const g of games) {
  const file = path.join(projDir, g, 'index.html');
  if (!fs.existsSync(file)) { console.log(`! ${g}: no index.html`); warned++; continue; }
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes(MARKER)) { console.log(`= ${g}: already applied`); skipped++; continue; }

  const hasActive = /:active/.test(s);
  const press = hasActive ? '' :
`button:active,a:active{transform:scale(.96);transition:transform .05s ease}
`;
  const block =
`<style ${MARKER}>/* ui-juice-pass v1 — standard mobile UI polish (render-only) */
*{-webkit-tap-highlight-color:transparent}
canvas{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
button{touch-action:manipulation}
${press}</style>
`;

  const idx = s.lastIndexOf('</head>');
  if (idx < 0) { console.log(`! ${g}: no </head> — SKIPPED`); warned++; continue; }
  s = s.slice(0, idx) + block + s.slice(idx);
  fs.writeFileSync(file, s);
  console.log(`+ ${g}: injected${hasActive ? '' : ' (incl. press feedback)'}`);
  changed++;
}
console.log(`\nchanged ${changed}, skipped ${skipped}, warned ${warned} — of ${games.length} games`);