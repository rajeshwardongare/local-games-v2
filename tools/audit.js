#!/usr/bin/env node

/**
 * Game integrity audit script
 * Checks all games for syntax errors, missing files, and launcher links
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');          // repo root, resolved from script location (works on any OS)
const PROJ_DIR = path.join(ROOT, 'projects');
const ROOT_INDEX = path.join(ROOT, 'index.html');
const HIDDEN_PROJECTS = new Set(['41-math-meadow']);

const games = [];
const results = [];

// Discover all project directories
const dirs = fs.readdirSync(PROJ_DIR);
for (const dir of dirs) {
    const fullPath = path.join(PROJ_DIR, dir);
    if (fs.statSync(fullPath).isDirectory()) {
        games.push(dir);
    }
}

console.log(`Auditing ${games.length} project dirs + root launcher`);
console.log('');

// Audit each game
for (const game of games) {
    const indexPath = path.join(PROJ_DIR, game, 'index.html');

    if (!fs.existsSync(indexPath)) {
        results.push({ game, status: 'FAIL', message: 'no index.html' });
        continue;
    }

    const html = fs.readFileSync(indexPath, 'utf8');

    // Extract all <script> blocks
    const scriptBlocks = [];
    const scriptRegex = /<script>([\s\S]*?)<\/script>/g;
    let match;
    while ((match = scriptRegex.exec(html)) !== null) {
        scriptBlocks.push({ content: match[1], index: scriptBlocks.length });
    }

    // Check for unbalanced script tags
    const openCount = (html.match(/<script>/g) || []).length;
    const closeCount = (html.match(/<\/script>/g) || []).length;
    if (openCount !== closeCount) {
        results.push({ game, status: 'FAIL', message: `unbalanced script tags (${openCount} open, ${closeCount} close)` });
        continue;
    }

    // Check for external script src
    const externalScriptRegex = /<script\s+src=["'][^"']+["']/;
    if (externalScriptRegex.test(html)) {
        results.push({ game, status: 'WARN', message: 'external <script src> detected' });
    }

    // Check for http/https refs (network deps)
    const httpRegex = /https?:\/\/[^"'\s]+/;
    if (httpRegex.test(html)) {
        results.push({ game, status: 'WARN', message: 'http/https reference found' });
    }

    // Check closing tags
    if (!html.includes('</body>')) {
        results.push({ game, status: 'WARN', message: 'missing </body>' });
    }
    if (!html.includes('</html>')) {
        results.push({ game, status: 'WARN', message: 'missing </html>' });
    }

    // ── house pattern gates (2027-01-01, post-13cc: the manual sweep lessons of rounds 12–13,
    //    as static checks) ── structural misses are FAIL; heuristics are WARN so CI output stays
    //    honest without blocking deploys on judgement calls.
    const patFail = [];
    const patWarn = [];

    // (1) viewport meta — a game that doesn't declare it renders desktop-scaled on phones
    if (!/<meta[^>]+name=["']viewport["']/i.test(html)) {
        patFail.push('missing <meta name="viewport">');
    }

    // (2) home anchor — house rule: a top-left launcher link on every screen. 26's pattern is a
    //     hidden-during-play <button id="home-btn"> (JS navigation), so accept either shape.
    const homeAnchor = html.match(/<a[^>]*(?:id=["']home-btn["']|class=["'][^"']*home-link[^"']*")[^>]*>[\s\S]*?<\/a>/) ||
                       html.match(/<button[^>]*id=["']home-btn["'][^>]*>[\s\S]*?<\/button>/);
    if (!/href=["']\.\.\/\.\.\/index\.html["']/.test(html) && !homeAnchor) {
        patFail.push('no home anchor back to ../../index.html');
    }

    // (3) home label standard "Launcher" (P3, round 13cc) — icon-only collapse on phones means
    //     the WORD is desktop-facing; drift is cosmetic, so WARN.
    if (homeAnchor) {
        const label = homeAnchor[0].replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
        if (!/Launcher/.test(label)) {
            patWarn.push(`home label "${label.trim()}" — house standard is "Launcher"`);
        }
    }

    // (4) clamped dt — tab-return must never trigger a catch-up loop. Heuristic: an rAF loop
    //     with no Math.min clamp anywhere in the page.
    if (/requestAnimationFrame/.test(html) && !/Math\.min\(/.test(html)) {
        patWarn.push('rAF loop without a Math.min dt clamp');
    }

    // (5) guarded storage — an unguarded localStorage read at load kills the whole script.
    //     Per-block heuristic: a block reading localStorage with no try anywhere in it.
    for (const block of scriptBlocks) {
        if (/localStorage\.getItem/.test(block.content) && !/\btry\b/.test(block.content)) {
            patWarn.push('localStorage read in a script block with no try/catch');
            break;
        }
    }

    // (6) 44px touch-target signal — house minimum for controls; some games exceed it (48/56px)
    if (!/min-(?:height|width)\s*:\s*(?:4[4-9]|[5-9]\d|[1-9]\d{2,})px/.test(html)) {
        patWarn.push('no min-height/min-width >= 44px control-size signal');
    }

    // Line-based JSON.parse(localStorage check (false positive prone)
    const lines = html.split('\n');
    const unguardedParse = [];
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (/JSON\.parse\(\s*localStorage/.test(line)) {
            // Check if preceded by try on same line or nearby
            const prevLines = lines.slice(Math.max(0, i - 3), i);
            const hasTry = prevLines.some(l => l.includes('try'));
            if (!hasTry && !line.includes('try')) {
                unguardedParse.push(i + 1);
            }
        }
    }

    // Parser check: vm.Script over each script block
    let parseErrors = [];
    for (const block of scriptBlocks) {
        try {
            new vm.Script(block.content, { filename: `${game}/index.html` });
        } catch (e) {
            parseErrors.push({ error: e.message, line: e.lineNumber || 'unknown' });
        }
    }

    if (parseErrors.length > 0) {
        results.push({
            game,
            status: 'FAIL',
            message: `syntax error(s): ${parseErrors.map(e => `${e.error} (line ${e.line})`).join('; ')}`
        });
        continue;
    }

    if (patFail.length > 0) {
        results.push({ game, status: 'FAIL', message: patFail.join('; ') });
        continue;
    }
    for (const w of patWarn) {
        results.push({ game, status: 'WARN', message: w });
    }

    // Build result line
    let status = 'OK';
    let notes = [];

    if (unguardedParse.length > 0) {
        notes.push(`unguarded JSON.parse lines: ${unguardedParse.join(', ')}`);
    }

    const notesStr = notes.length > 0 ? ` [${notes.join('; ')}]` : '';
    const blockCount = scriptBlocks.length;

    results.push({
        game,
        status,
        message: `${blockCount} script block(s)${notesStr}`
    });
}

// Audit root launcher
console.log('Root launcher check:');
const launcherHtml = fs.readFileSync(ROOT_INDEX, 'utf8');

// Extract all href links
const hrefRegex = /href=["']([^"']+)["']/g;
const hrefs = [];
let match;
while ((match = hrefRegex.exec(launcherHtml)) !== null) {
    hrefs.push(match[1]);
}

console.log(`  Found ${hrefs.length} href links (game cards + footer)`);

// Check all hrefs resolve
const brokenLinks = [];
for (const href of hrefs) {
    // External links and fragment-only links are not local launcher paths.
    if (/^(?:https?:)?\/\//i.test(href) || /^\/\//.test(href) ||
        href.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(href)) {
        continue;
    }

    const localHref = href.split('#')[0].split('?')[0];
    const fullPath = path.join(ROOT, localHref);
    if (!fs.existsSync(fullPath)) {
        brokenLinks.push(localHref);
    }
}

if (brokenLinks.length > 0) {
    console.log(`  BROKEN LINKS: ${brokenLinks.join(', ')}`);
} else {
    console.log('  All links resolve ✓');
}

// Check for unlinked projects
const localHrefs = hrefs
    .filter(h => !/^(?:https?:)?\/\//i.test(h) && !/^\/\//.test(h) &&
        !h.startsWith('#') && !/^[a-z][a-z0-9+.-]*:/i.test(h))
    .map(h => h.split('#')[0].split('?')[0]);
const unlinked = games.filter(g => !HIDDEN_PROJECTS.has(g) &&
    !localHrefs.some(h => h.includes(g)));
if (unlinked.length > 0) {
    console.log(`  UNLINKED PROJECTS: ${unlinked.join(', ')}`);
} else {
    console.log('  All projects linked ✓');
}

const hidden = games.filter(g => HIDDEN_PROJECTS.has(g));
if (hidden.length > 0) {
    console.log(`  INTENTIONALLY HIDDEN PROJECTS: ${hidden.join(', ')}`);
}

// Summary
console.log('');
console.log('=== Game audit results ===');
for (const result of results) {
    const statusIcon = result.status === 'OK' ? '✓' : result.status === 'WARN' ? '⚠' : '✗';
    console.log(`${statusIcon} ${result.game}: ${result.message}`);
}

const fails = results.filter(r => r.status === 'FAIL').length;
const warns = results.filter(r => r.status === 'WARN').length;
const oks = results.filter(r => r.status === 'OK').length;

console.log('');
console.log(`=== summary: ${fails} broken, ${warns} warnings, ${oks} OK of ${games.length} games ===`);

process.exit(fails > 0 ? 1 : 0);