// ui-pitch-pass.js — batch 2 of the UI standardization worklist (docs/ui-worklist.md).
// P-09 (Schell, The Gamer's Brain ch.15 "Sound Maps to Touch" p.275): the ear notices a
// repeated identical sample, so vary pitch ±5% per play. Audio-only hunks; Math.random
// never touches seeded-daily gameplay RNG.
// Run from the repo root:  node tools/ui-pitch-pass.js
// Idempotent: games carrying the `uip-pitch` marker are skipped; re-run reports "changed 0".
//
// Deliberately untouched:
//   06 rhythm-cache — already randomizes its percussive sounds; its midi-melody notes are
//                     intentional pitches and must NOT wobble.
//   26 space-invaders — no audio by design.   40 word-garden — speechSynthesis only.
const fs = require('fs'), path = require('path');
const projDir = path.join(__dirname, '..', 'projects');
const MARKER = 'uip-pitch';
const K = '(0.95+Math.random()*0.10)'; // ±5% per play

// Ordered replacement rules; each appends the marker at its site.
const RULES = [
  // A) plain value helpers: o.frequency.value = f / freq
  [ /o\.frequency\.value\s*=\s*f;/g,
    `o.frequency.value=f*${K};/*${MARKER}*/` ],
  [ /o\.frequency\.value\s*=\s*freq;/g,
    `o.frequency.value=freq*${K};/*${MARKER}*/` ],
  // B) tone(freq,dur,type,vol,slideTo) with shared k so the slide keeps its ratio (27-32)
  [ /o\.frequency\.setValueAtTime\(freq,t0\); if\(slideTo\) o\.frequency\.exponentialRampToValueAtTime\(Math\.max\(30,slideTo\),t0\+dur\);/g,
    `const k=${K};o.frequency.setValueAtTime(freq*k,t0); if(slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30,slideTo)*k,t0+dur);/*${MARKER}*/` ],
  // C) tone(f,d,t,v,s) — 33/34
  [ /o\.type=t;o\.frequency\.setValueAtTime\(f,AC\.currentTime\);if\(s\)o\.frequency\.exponentialRampToValueAtTime\(s,AC\.currentTime\+d\);/g,
    `o.type=t;const k=${K};o.frequency.setValueAtTime(f*k,AC.currentTime);if(s)o.frequency.exponentialRampToValueAtTime(s*k,AC.currentTime+d);/*${MARKER}*/` ],
  // D) 35 zenga — two-line slide variant
  [ /o\.type=type;o\.frequency\.setValueAtTime\(f,AC\.currentTime\);\s*\n(\s*)if\(slideTo\)o\.frequency\.exponentialRampToValueAtTime\(Math\.max\(1,slideTo\),AC\.currentTime\+d\);/g,
    `o.type=type;const k=${K};o.frequency.setValueAtTime(f*k,AC.currentTime);\n$1if(slideTo)o.frequency.exponentialRampToValueAtTime(Math.max(1,slideTo)*k,AC.currentTime+d);/*${MARKER}*/` ],
  // E) 08 wire-golf sweep f0->f1
  [ /o\.type=ty;o\.frequency\.setValueAtTime\(f0,t0\);o\.frequency\.exponentialRampToValueAtTime\(Math\.max\(30,f1\),t0\+d\);/g,
    `o.type=ty;const k=${K};o.frequency.setValueAtTime(f0*k,t0);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1)*k,t0+d);/*${MARKER}*/` ],
  // F) 37/39 hard-coded per-sound-type frequencies (types are octave-separated; ±5% is safe)
  [ /oscillator\.frequency\.value = (\d+);/g,
    `oscillator.frequency.value = $1*${K};/*${MARKER}*/` ],
];

const games = fs.readdirSync(projDir)
  .filter(d => { try { return fs.statSync(path.join(projDir, d)).isDirectory(); } catch { return false; } })
  .sort();

let changed = 0, skipped = 0;
const untouched = [];
for (const g of games) {
  const file = path.join(projDir, g, 'index.html');
  if (!fs.existsSync(file)) continue;
  let s = fs.readFileSync(file, 'utf8');
  if (s.includes(MARKER)) { console.log(`= ${g}: already applied`); skipped++; continue; }
  let n = 0;
  for (const [re, rep] of RULES) {
    s = s.replace(re, (...a) => {
      const m = a[0];
      n++;
      return typeof rep === 'function' ? rep(...a) : rep.replace(/\$(\d)/g, (_, d) => a[Number(d)] ?? '');
    });
  }
  if (n === 0) { untouched.push(g); continue; }
  fs.writeFileSync(file, s);
  console.log(`+ ${g}: ${n} site(s)`);
  changed++;
}
console.log(`\nchanged ${changed}, skipped ${skipped} — of ${games.length} games`);
if (untouched.length) console.log('no pitch hook matched (review manually):', untouched.join(', '));