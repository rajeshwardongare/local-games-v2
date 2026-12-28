// ui-ease-pass.js — batch 4 of the UI standardization worklist (docs/ui-worklist.md).
// P-03 (Swink, Game Feel ch.7): every appearance has an envelope — a hard-cut overlay
// reads as stiff. This adds the cheapest uniform piece: a 280 ms opacity fade-in on the
// in-game overlay (game over / pause / results) for the "static" games that have no
// CSS easing at all.
//
// Run from the repo root:  node tools/ui-ease-pass.js
// Idempotent via the data-uip-ease marker; re-run reports "changed 0".
//
// Design decisions (see worklist batch 4):
//   * Opacity-ONLY keyframes — a transform on the overlay container would create a
//     containing block and could break position:fixed children mid-animation.
//   * `#overlay:not(.hidden)` — the house hide pattern is the .hidden class
//     (display:none), so the animation replays every time the overlay is shown,
//     with zero JS changes. Games whose overlay starts visible just fade in once.
//   * Only games that (a) have id="overlay" and (b) define the .hidden{display:none}
//     house pattern are touched — everything else is skipped and reported.
const fs = require('fs'), path = require('path');
const projDir = path.join(__dirname, '..', 'projects');
const MARKER = 'data-uip-ease';

const BLOCK =
`<style ${MARKER}>/* ui-ease-pass v1 — overlay fade-in (render-only, P-03) */
@keyframes uipFadeIn{from{opacity:0}to{opacity:1}}
#overlay:not(.hidden){animation:uipFadeIn .28s ease}
</style>
`;

// Batch 4 scope: only the "static" games with no CSS easing at all (worklist batch 4).
// Games that already have transitions/keyframes are excluded on purpose — an injected
// `#overlay{animation}` rule would override their existing overlay animations.
const TARGETS = new Set([
  '01-neon-drift', '02-deep-ascent', '03-combo-canvas', '05-cell-arena', '08-wire-golf',
  '10-verdant', '13-blokfall', '14-graze', '15-bog-lights', '17-tumble-pin',
  '18-spire-sprint', '20-hook-and-line', '21-domino-yard', '22-ember-vector',
  '23-prism-break', '24-sky-hop', '33-snakes-ladders', '34-ludo',
]);

const games = fs.readdirSync(projDir)
  .filter(d => TARGETS.has(d))
  .sort();

let changed = 0, skipped = 0;
const noOverlay = [], noPattern = [];
for (const g of games) {
  const file = path.join(projDir, g, 'index.html');
  if (!fs.existsSync(file)) continue;
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes(MARKER)) { console.log(`= ${g}: already applied`); skipped++; continue; }
  if (!/id="overlay"/.test(s)) { noOverlay.push(g); continue; }
  if (!/\.hidden\s*\{[^}]*display:\s*none/.test(s)) { noPattern.push(g); console.log(`! ${g}: has #overlay but no .hidden{display:none} pattern — REVIEW`); skipped++; continue; }
  const idx = s.lastIndexOf('</head>');
  if (idx < 0) { console.log(`! ${g}: no </head> — SKIPPED`); continue; }
  s = s.slice(0, idx) + BLOCK + s.slice(idx);
  fs.writeFileSync(file, s);
  console.log(`+ ${g}: overlay fade injected`);
  changed++;
}
console.log(`\nchanged ${changed}, skipped ${skipped} — of ${games.length} games`);
if (noOverlay.length) console.log('no #overlay element (canvas-drawn screens — batch 5 territory):', noOverlay.join(', '));
if (noPattern.length) console.log('overlay without .hidden pattern (manual review):', noPattern.join(', '));