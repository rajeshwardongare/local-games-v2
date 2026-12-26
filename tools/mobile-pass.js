#!/usr/bin/env node
/*
 * mobile-pass.js — one-shot mobile UX pass (2026-12-27).
 *
 * 1. Pattern A (toolbar "⌂ Index" anchor, games 01–25): replace the tiny
 *    inline-styled link with a responsive home button — big ≥44px pill,
 *    🏠 icon always, "Index" label hidden on phones (≤640px), shown on wider.
 * 2. Pattern B (top-left "#home-btn" anchor, 11 games): same treatment —
 *    🏠 icon + "Launcher" label on desktop, icon-only on phones. Injects a
 *    responsive override rule (marker tag "mh-b") after the existing
 *    #home-btn rule, so each game's colours are preserved.
 * 3. Game 26 (overlay <button class="home-btn">): enlarge to ≥44px touch.
 * 4. Viewport meta for 33-snakes-ladders + 35-zenga (the known gap).
 *
 * Idempotent: safe to re-run. Only writes files it actually changes.
 * Run:  node tools/mobile-pass.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PROJECTS = path.join(ROOT, 'projects');

// ---- Pattern A -------------------------------------------------------------
const OLD_A = '<a href="../../index.html" style="color:inherit;opacity:.8;text-decoration:none;border:1px solid currentColor;border-radius:6px;padding:4px 10px;font-size:.85rem">&#8962; Index</a>';
const NEW_A = '<a class="home-link" href="../../index.html" title="Back to launcher" aria-label="Back to launcher"><span class="home-ic">🏠</span><span class="home-tx">Index</span></a><style>.home-link{display:inline-flex;align-items:center;gap:.4em;flex-shrink:0;color:inherit;opacity:.92;text-decoration:none;border:1.5px solid currentColor;border-radius:12px;padding:6px 13px;min-height:44px;font-size:1.05rem;font-weight:700;line-height:1}.home-ic{font-size:1.4rem;line-height:1}.home-tx{white-space:nowrap}@media(max-width:640px){.home-tx{display:none}.home-link{padding:6px 12px}}</style>';

// ---- Pattern B -------------------------------------------------------------
const B_MARKUP_RE = /(<a id="home-btn)([^>]*)(>)[^<]*(<\/a>)/;
const B_CSS_RE = /(#home-btn\s*\{[^}]*\})/;
const B_CSS_INJECT = '\n  /*mh-b*/ #home-btn{display:inline-flex;align-items:center;gap:.4em;min-height:44px;font-size:15px;padding:8px 14px}\n  #home-btn .home-ic{font-size:1.4rem;line-height:1}\n  @media(max-width:640px){#home-btn .home-tx{display:none}#home-btn{padding:8px 12px}}';

// ---- Game 26 overlay button ------------------------------------------------
const G26_RE = /\.home-btn\s*\{[^}]*\}/;
const G26_NEW = '.home-btn {\n            margin-top: 20px;\n            padding: 12px 24px;\n            min-height: 44px;\n            background: #00d9ff;\n            color: #000;\n            border: none;\n            border-radius: 8px;\n            font-family: \'Courier New\', monospace;\n            font-size: 16px;\n            font-weight: bold;\n            cursor: pointer;\n            transition: background 0.2s;\n        }';

// ---- Viewport --------------------------------------------------------------
const CHARSET_RE = /(<meta charset="[^"]*">)/;
const VIEWPORT = '\n<meta name="viewport" content="width=device-width, initial-scale=1.0">';

const log = [];
let changed = 0;

function processFile(name, file) {
  let src = fs.readFileSync(file, 'utf8');
  const orig = src;
  const acts = [];

  // Pattern A
  if (src.includes(OLD_A)) {
    src = src.split(OLD_A).join(NEW_A);
    acts.push('homeA');
  }

  // Pattern B (anchor) — markup + CSS override
  if (B_MARKUP_RE.test(src)) {
    src = src.replace(B_MARKUP_RE, '$1$2 title="Back to launcher" aria-label="Back to launcher"$3<span class="home-ic">🏠</span><span class="home-tx">Launcher</span>$4');
    acts.push('homeB-markup');
  }
  if (src.includes('#home-btn') && !src.includes('/*mh-b*/') && B_CSS_RE.test(src)) {
    src = src.replace(B_CSS_RE, (m) => m + B_CSS_INJECT);
    acts.push('homeB-css');
  }

  // Game 26 overlay button
  if (name === '26-space-invaders' && G26_RE.test(src)) {
    src = src.replace(G26_RE, G26_NEW);
    acts.push('g26-button');
  }

  // Viewport gap
  if (!src.includes('name="viewport"') && CHARSET_RE.test(src)) {
    src = src.replace(CHARSET_RE, (m) => m + VIEWPORT);
    acts.push('viewport');
  }

  if (src !== orig) {
    fs.writeFileSync(file, src, 'utf8');
    changed++;
    log.push(`  ✓ ${name}: ${acts.join(', ')}`);
  }
}

const dirs = fs.readdirSync(PROJECTS).filter((d) => {
  try { return fs.statSync(path.join(PROJECTS, d)).isDirectory(); } catch (e) { return false; }
}).sort();

for (const d of dirs) {
  const file = path.join(PROJECTS, d, 'index.html');
  if (fs.existsSync(file)) processFile(d, file);
}

console.log(`mobile-pass: scanned ${dirs.length} games, changed ${changed}.`);
if (log.length) console.log(log.join('\n'));
else console.log('  (no changes — already applied?)');