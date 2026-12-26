#!/usr/bin/env node
/*
 * mobile-pass2.js — second one-shot mobile UX pass (2026-12-27).
 *
 * 1. Touch targets: ensure the first `button{...}` rule in every game has
 *    min-height:44px (repo convention: 44px min touch targets). Games that
 *    already declare min-height in that rule are skipped.
 * 2. Toolbar wrap: add flex-wrap:wrap to any #toolbar/.toolbar rule that
 *    lacks it, so toolbars reflow at ~360px instead of overflowing.
 *
 * Idempotent: safe to re-run. Only writes files it actually changes.
 * Run:  node tools/mobile-pass2.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PROJECTS = path.join(ROOT, 'projects');

const log = [];
let changed = 0;

function processFile(name, file) {
  let src = fs.readFileSync(file, 'utf8');
  const orig = src;
  const acts = [];

  // 1. min-height:44px on the first generic/scoped `button{...}` rule
  const btnRe = /button\s*\{([^}]*)\}/;
  const m = src.match(btnRe);
  if (m && !/min-height/.test(m[1])) {
    src = src.replace(btnRe, (full) => full.replace('{', '{min-height:44px;'));
    acts.push('btn44');
  }

  // 2. flex-wrap on toolbar rules
  const tbRe = /(#toolbar|\.toolbar)\{([^}]*)\}/g;
  src = src.replace(tbRe, (full, sel, body) => {
    if (/flex-wrap/.test(body)) return full;
    acts.push('tbwrap');
    return sel + '{' + body.replace(/display:flex;/, 'display:flex;flex-wrap:wrap;');
  });

  if (src !== orig) {
    fs.writeFileSync(file, src, 'utf8');
    changed++;
    log.push(`  ✓ ${name}: ${[...new Set(acts)].join(', ')}`);
  }
}

const dirs = fs.readdirSync(PROJECTS).filter((d) => {
  try { return fs.statSync(path.join(PROJECTS, d)).isDirectory(); } catch (e) { return false; }
}).sort();

for (const d of dirs) {
  const file = path.join(PROJECTS, d, 'index.html');
  if (fs.existsSync(file)) processFile(d, file);
}

console.log(`mobile-pass2: scanned ${dirs.length} games, changed ${changed}.`);
if (log.length) console.log(log.join('\n'));
else console.log('  (no changes — already applied?)');