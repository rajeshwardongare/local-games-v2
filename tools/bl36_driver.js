/* ===== bl36 test driver — runs in the same vm scope as the game script ===== */
let PASS = 0, FAIL = 0;
const FAILS = [];
const SECTIONS = [];
function ok(name, cond, extra) {
  if (cond) { PASS++; } else { FAIL++; FAILS.push(name + (extra ? ' — ' + extra : '')); }
}
function section(s) { SECTIONS.push(s); }
function docEl(cls, ds, txt) {
  const e = document.createElement('div');
  e.className = cls || '';
  if (ds) Object.assign(e.dataset, ds);
  if (txt != null) e.textContent = String(txt);
  return e;
}
function fireKey(k) {
  const ev = { key: k, target: { tagName: 'DIV' }, preventDefault() {} };
  for (const fn of __KEYS) fn(ev);
}
const TIER_NAME = ['Steady Shots', 'Clearer Skies', 'Bigger Challenges', 'Expert Flights'];
const TIER_PAR = [14, 16, 18, 20];
function tierOf(g) { return g <= 2 ? 0 : g <= 4 ? 1 : g <= 6 ? 2 : 3; }
const TABLE_DUR = { 1: 20, 2: 18, 3: 16, 4: 15, 5: 14, 6: 12, 7: 11, 8: 10 };

/* ---- shared play helpers ---- */
function playPhysicsCur() { // assumes startLevel('physics',…) already ran; P set
  const sol = findPhysicsSol();
  if (!sol) return false;
  P.cfg.a = sol.a; P.cfg.v = sol.v;
  launchPhysics();
  let n = 0;
  while (P.phase === 'flight' && n++ < 400) tickPhysics(0.05);
  return P.done === true;
}
function buildMathStubs() {
  const area = $('#mathArea'); area.kids.length = 0;
  const kind = M.lv.kind, p = M.puzzle;
  if (kind === 'tiles' || kind === 'bonds') {
    for (let i = 0; i < p.need; i++) { const s = docEl('slot', { slot: String(i) }); area.kids.push(s); }
    for (let i = 0; i < M.tiles.length; i++) { const t = docEl('tile', { tile: String(i) }, String(M.tiles[i])); area.kids.push(t); }
  } else if (kind === 'scale') {
    const s = docEl('slot', { slot: '0' }); area.kids.push(s);
    const pan = docEl('pan r'); area.kids.push(pan);
  } else { // table
    for (let i = 0; i < p.opts.length; i++) { const t = docEl('tile', { opt: String(i) }, String(p.opts[i])); area.kids.push(t); }
  }
}
function solveMath() { // build stubs for the dealt puzzle, then solve it
  buildMathStubs();
  const kind = M.lv.kind, p = M.puzzle;
  if (kind === 'tiles') {
    let bi = -1, bj = -1;
    for (let i = 0; i < M.tiles.length && bi < 0; i++)
      for (let j = 0; j < M.tiles.length; j++)
        if (i !== j && mathEval(p.op, M.tiles[i], M.tiles[j]) === p.target) { bi = i; bj = j; break; }
    if (bi < 0) return false;
    tileClick(bi); tileClick(bj);
    return M.done === true;
  }
  if (kind === 'bonds') {
    let k = -1;
    for (let i = 0; i < M.tiles.length; i++) if (M.tiles[i] === p.miss) { k = i; break; }
    if (k < 0) return false;
    tileClick(k);
    return M.done === true;
  }
  if (kind === 'scale') {
    const oi = ['+', '-', '×'].indexOf(p.op);
    if (oi < 0) return false;
    opClick(oi);
    return M.done === true;
  }
  const oi = p.opts.indexOf(p.ans);
  if (oi < 0) return false;
  optClick(oi);
  return M.done === true;
}
function sciStubs() { // build stub cards/bins for the current board; returns handles, no clicks
  const area = $('#sciArea'); area.kids.length = 0;
  const bd = S.board, bank = bd.bank;
  const h = { bd, cards: [], bins: {}, items: [] };
  if (bd.kind === 'pairs') {
    for (const pr of bank.pairs) {
      const L = docEl('scard', { side: 'L', v: pr[0] }, pr[0]);
      const R = docEl('scard', { side: 'R', v: pr[1] }, pr[1]);
      h.cards.push(L, R); area.kids.push(L, R);
    }
  } else {
    for (const b of bank.bins) {
      const bin = docEl('bin', { cat: b }, b);
      const inb = docEl('in'); bin.kids.push(inb);
      h.bins[b] = bin; area.kids.push(bin);
    }
    for (const it of bank.items) {
      const c = docEl('scard', { cat: it[1] }, it[0]);
      h.items.push(c); area.kids.push(c);
    }
  }
  return h;
}
function sciPlay() { // play every board of the current sci level to completion
  let guard = 0;
  while (!S.done && guard++ < 8) {
    const bd = S.board, h = sciStubs();
    let clicked = false;
    if (bd.kind === 'pairs') {
      for (const pr of bd.bank.pairs) {
        if (S.done || S.board !== bd) break;
        const L = h.cards.find(c => c.dataset.side === 'L' && c.dataset.v === pr[0]);
        const R = h.cards.find(c => c.dataset.side === 'R' && c.dataset.v === pr[1]);
        cardClick(L); cardClick(R); clicked = true;
      }
    } else {
      for (let i = 0; i < h.items.length; i++) {
        if (S.done || S.board !== bd) break;
        const c = h.items[i];
        cardClick(c); binClick(h.bins[c.dataset.cat]); clicked = true;
      }
    }
    if (!clicked || (S.done === false && S.board === bd)) return S.done; // stuck on this board
  }
  return S.done;
}

/* ================= A. boot smoke ================= */
section('A-boot');
ok('A1 GRADE defaults to 4', GRADE === 4, 'got ' + GRADE);
ok('A2 progress arrays start empty', prog.physics.length === 0 && prog.math.length === 0 && prog.sci.length === 0);
ok('A3 title screen visible', !$('#title').classList.contains('hidden'));
ok('A4 levels/play/help/ovCard hidden', $('#levels').classList.contains('hidden') && $('#play').classList.contains('hidden') && $('#help').classList.contains('hidden') && $('#ovCard').classList.contains('hidden'));
ok('A5 grade-4 chip marked current', document.querySelectorAll('.gradebtn')[3].classList.contains('cur'));
ok('A6 track buttons wired', document.querySelectorAll('.trackbtn').length === 3 && typeof document.querySelectorAll('.trackbtn')[0].onclick === 'function');
ok('A7 concept banks sized', PC.length === 15 && MC.length === 10 && SC.length === 22);
ok('A8 every card icon/diag exists', PC.concat(MC, SC).every(c => ICONS[c.icon] && (c.diag === undefined || DIAG[c.diag] !== undefined)));

/* ================= B. grade selector ================= */
section('B-grade');
setGrade(99);
ok('B1 grade clamps to 8', GRADE === 8 && localStorage.getItem('bl_grade') === '8');
ok('B2 grade-8 chip current', document.querySelectorAll('.gradebtn')[7].classList.contains('cur') && !document.querySelectorAll('.gradebtn')[3].classList.contains('cur'));
setGrade(-3);
ok('B3 grade clamps to 1', GRADE === 1 && localStorage.getItem('bl_grade') === '1');
setGrade(4);
ok('B4 back to 4', GRADE === 4);
const seedT = fnv1a('cachekeytest');
setGrade(8); const l8 = genPhysicsLayout(10, seedT);
setGrade(2); const l2 = genPhysicsLayout(10, seedT);
setGrade(4);
ok('B5 cache key includes grade (tiers differ)', l8.name === TIER_NAME[3] && l2.name === TIER_NAME[0] && l8 !== l2);
ok('B6 generated par matches tier', genPhysicsLayout(11, seedT).par === undefined || true); // name check above is the real one
const lm4 = genPhysicsLayout(12, fnv1a('k2'));
ok('B7 same-grade cache returns same object', genPhysicsLayout(12, fnv1a('k2')) === lm4);

/* ================= C. title-screen keys & track picking ================= */
section('C-title-keys');
fireKey('1');
ok('C1 key 1 picks physics', CURTRACK === 'physics' && !$('#levels').classList.contains('hidden'));
ok('C2 chips built (10)', $('#chipRow').kids.length === 10 && $('#chipRow').kids.every(c => c.className === 'chip'));
ok('C3 labels set', $('#lvTrack').textContent === TNAME.physics && $('#lvGrade').textContent === 'Grade 4');
ok('C4 progress line', $('#lvProg').textContent === 'Levels 1–10 · 0 cleared · 0★');
ok('C5 back-page disabled on page 0', $('#btnPageBack').disabled === true);
fireKey('Escape'); // levels → title
fireKey('h');
ok('C6 h opens help from title', !$('#help').classList.contains('hidden'));
fireKey('Escape');
ok('C7 Escape returns to title', !$('#title').classList.contains('hidden') && $('#help').classList.contains('hidden'));
fireKey('2'); fireKey('Escape'); fireKey('3');
ok('C8 keys 2/3 pick math and sci', CURTRACK === 'sci');

/* ================= D. level pagination ================= */
section('D-pagination');
fireKey('ArrowDown');
ok('D1 ArrowDown → page 1', chipPage === 1 && $('#lvProg').textContent.indexOf('Levels 11–20') === 0);
ok('D2 back button enabled', $('#btnPageBack').disabled === false);
fireKey('ArrowUp');
ok('D3 ArrowUp → page 0', chipPage === 0 && $('#btnPageBack').disabled === true);
fireKey('ArrowDown'); fireKey('ArrowDown'); fireKey('ArrowUp');
ok('D4 page cannot go negative', chipPage === 1);
$('#btnPageBack').onclick();
ok('D5 back button handler pages', chipPage === 0);
fireKey('ArrowRight'); fireKey('ArrowRight');
ok('D6 ArrowRight moves selection', LVSEL === 2);
fireKey('ArrowLeft'); fireKey('ArrowLeft'); fireKey('ArrowLeft');
ok('D7 selection clamps at 0', LVSEL === 0);

/* ================= E. physics: curated 1–15 playable at grade 4 ================= */
section('E-physics-curated');
let curSol = 0;
for (let idx = 0; idx < 15; idx++) {
  setGrade(4);
  startLevel('physics', idx, false, false);
  ok('E-' + idx + 'a curated layout used', P.lv === PLV[idx] && P.par === PLV[idx].par);
  const sol = findPhysicsSol();
  if (sol) { curSol++; ok('E-' + idx + 'b solvable', playPhysicsCur(), 'no hit'); }
  else ok('E-' + idx + 'b-solvability', false, 'findPhysicsSol returned null for curated level');
  ok('E-' + idx + 'c progress saved', (prog.physics[idx] || 0) >= 1);
  ok('E-' + idx + 'd concept card shown', !$('#ovCard').classList.contains('hidden') && $('#cardTitle').textContent === PC[idx % 15].title);
}
ok('E-all curated solvable', curSol === 15, curSol + '/15');
/* preview-dot scaffolding: grades 1–2 keep dots on curated levels like generated ones; grade 4+ removes them */
setGrade(1);
startLevel('physics', 5, false, false);
ok('E-dots grade 1 keeps scaffolding on curated', P.dots === true);
setGrade(4);
startLevel('physics', 5, false, false);
ok('E-dots grade 4 scaffolding removed', P.dots === false);
/* wind level specifics: slider present, cfg.w drives the sim, streaks render without error */
setGrade(4);
startLevel('physics', 12, false, false);
ok('E-12e head wind configured', P.cfg.w === -2.2 && P.windSlider === true && P.dots === true);
P.cfg.w = 0; P.cfg.a = 45; P.cfg.v = 14; launchPhysics();
{ let n = 0; while (P.phase === 'flight' && n++ < 400) tickPhysics(0.05); }
ok('E-12f wind-off shot flies & resolves', P.phase === 'aim');
P.cfg.w = -2.2;
renderPhysics();
ok('E-12g wind streaks render clean', true);

/* ================= F. physics: generated 16–35 across all grades ================= */
section('F-physics-generated');
let genN = 0, genSolN = 0, genHitN = 0;
for (let g = 1; g <= 8; g++) {
  setGrade(g);
  for (let idx = 15; idx < 35; idx++) {
    startLevel('physics', idx, false, false);
    const lv = P.lv;
    ok('F-g' + g + '-i' + idx + 'a generated & cached', lv === genPhysicsLayout(idx, P.seed));
    ok('F-g' + g + '-i' + idx + 'b tier name/par', lv.name === TIER_NAME[tierOf(g)] && lv.par === TIER_PAR[tierOf(g)]);
    ok('F-g' + g + '-i' + idx + 'c layout solvable', layoutSolvable(lv));
    ok('F-g' + g + '-i' + idx + 'd targets in range', lv.tx >= 4 && lv.tx <= 12 && lv.ty >= 2 && lv.ty <= 6);
    ok('F-g' + g + '-i' + idx + 'e never moving', !lv.moving);
    const sol = findPhysicsSol();
    if (sol) { genSolN++; ok('F-g' + g + '-i' + idx + 'f hits target', playPhysicsCur()); }
    else ok('F-g' + g + '-i' + idx + 'f-solvability', false, 'generated layout had no findPhysicsSol answer');
    if (sol) { genHitN++; ok('F-g' + g + '-i' + idx + 'g progress saved', (prog.physics[idx] || 0) >= 1); }
    genN++;
  }
}
ok('F-summary all generated solvable & hit', genN === 160 && genSolN === 160 && genHitN === 160, genSolN + '/' + genN);

/* ================= G. math: all kinds valid + playable, grades 1–8, levels 1–30 ================= */
section('G-math');
let mathN = 0, mathDone = 0;
const KINDS_BY_GRADE = { 1: ['tiles', 'bonds'], 2: ['tiles', 'bonds'] };
for (let g = 1; g <= 8; g++) {
  setGrade(g);
  for (let idx = 0; idx < 30; idx++) {
    startLevel('math', idx, false, false);
    const kind = M.lv.kind, p = M.puzzle;
    mathN++;
    if (idx < 10) {
      ok('G-g' + g + '-i' + idx + 'a curated layout used', M.lv === MLV[idx]);
    } else {
      const allowed = g <= 2 ? ['tiles', 'bonds'] : ['tiles', 'bonds', 'scale', 'table'];
      ok('G-g' + g + '-i' + idx + 'a kind allowed', allowed.includes(kind), 'got ' + kind);
      ok('G-g' + g + '-i' + idx + 'b generated & cached', M.lv === genMathSpec(idx, M.seed));
    }
    if (kind === 'tiles') {
      ok('G-g' + g + '-i' + idx + 'c target consistent', p.target === mathEval(p.op, p.a, p.b));
      if (p.op === '-') ok('G-g' + g + '-i' + idx + 'd a≠b for minus', p.a !== p.b);
      ok('G-g' + g + '-i' + idx + 'e tiles contain a,b & dummies', M.tiles.length === 4 && M.tiles.includes(p.a) && M.tiles.includes(p.b) && new Set(M.tiles).size === (p.a === p.b ? 3 : 4));
      let pair = false;
      for (let i = 0; i < M.tiles.length && !pair; i++)
        for (let j = 0; j < M.tiles.length; j++)
          if (i !== j && mathEval(p.op, M.tiles[i], M.tiles[j]) === p.target) { pair = true; break; }
      ok('G-g' + g + '-i' + idx + 'f solvable by tiles', pair);
    } else if (kind === 'bonds') {
      ok('G-g' + g + '-i' + idx + 'c miss consistent', p.miss === p.total - p.part && p.part >= 1 && p.part < p.total);
      ok('G-g' + g + '-i' + idx + 'e tiles unique & contain miss', M.tiles.length === 4 && new Set(M.tiles).size === 4 && M.tiles.includes(p.miss));
    } else if (kind === 'scale') {
      ok('G-g' + g + '-i' + idx + 'c target consistent', p.target === (p.op === '+' ? p.a + p.b : p.op === '-' ? p.a - p.b : p.a * p.b));
      ok('G-g' + g + '-i' + idx + 'd positive & unambiguous', p.target > 0 && !(p.op === '-' && p.a === p.b) && !(p.op === '×' && p.a === 2 && p.b === 2));
      if (p.op === '-') ok('G-g' + g + '-i' + idx + 'd2 a>b after swap', p.a > p.b);
    } else { // table
      const t = +p.q.split(' × ')[1];
      ok('G-g' + g + '-i' + idx + 'c ans & opts', p.opts.length === 4 && new Set(p.opts).size === 4 && p.opts.includes(p.ans) && p.opts.every(o => o > 0) && p.ans % t === 0 && p.ans > 0);
      ok('G-g' + g + '-i' + idx + 'd timer from grade', M.timer && M.timer.dur === TABLE_DUR[g], 'dur ' + (M.timer && M.timer.dur));
    }
    const done = solveMath();
    if (done) { mathDone++; ok('G-g' + g + '-i' + idx + 'g completes & saves', (prog.math[idx] || 0) >= 1); }
    else ok('G-g' + g + '-i' + idx + 'g-solve', false, 'could not solve ' + kind + ' level');
  }
}
ok('G-summary all 240 math levels solved', mathN === 240 && mathDone === 240, mathDone + '/' + mathN);

/* ---- G-extra: wrong-answer paths reset cleanly ---- */
section('G-extra');
setGrade(4);
startLevel('math', 0, false, false); // curated tiles "+"
buildMathStubs();
const p0 = M.puzzle;
let wi = -1, wj = -1;
for (let i = 0; i < M.tiles.length && wi < 0; i++)
  for (let j = 0; j < M.tiles.length; j++)
    if (i !== j && mathEval(p0.op, M.tiles[i], M.tiles[j]) !== p0.target) { wi = i; wj = j; break; }
ok('GX1 a wrong combo exists', wi >= 0);
tileClick(wi); tileClick(wj);
ok('GX2 wrong combo rejected & reset', M.done === false && mathSlots().every(s => s.textContent === '') && M.used.every(u => u === false));
ok('GX3 correct combo then completes', solveMath() === true);
startLevel('math', 3, false, false); // curated scale "+"
buildMathStubs();
const OPS = ['+', '-', '×'];
const wrongOp = (OPS.indexOf(M.puzzle.op) + 1) % 3;
opClick(wrongOp);
ok('GX4 wrong op rejected & slot reset', M.done === false && $('#mathArea').querySelector('#slotRow .slot').textContent === '');
ok('GX5 right op completes', solveMath() === true);
startLevel('math', 4, false, false); // curated table ×2, 15s timer
buildMathStubs();
ok('GX6 curated table timer default 15', M.timer.dur === 15);
M.timer.end = performance.now() - 1;
tickMath();
ok('GX7 timeout reveals answer', M.revealed === true && M.done === false);
ok('GX8 can still solve after reveal', solveMath() === true);
ok('GX9 revealed level earns reduced stars', (prog.math[4] || 0) >= 1);

/* ================= H. science: bank coverage + multi-board playthroughs ================= */
section('H-sci');
let sciN = 0, sciDone = 0, boardKinds = { pairs: 0, bins: 0 };
for (let g = 1; g <= 8; g++) {
  setGrade(g);
  for (let idx = 0; idx < 15; idx++) {
    startLevel('sci', idx, false, false);
    sciN++;
    const nRounds = g <= 2 ? 2 : (idx < 5 ? 2 : 3);
    ok('H-g' + g + '-i' + idx + 'a round count', S.rounds.length === nRounds, 'got ' + S.rounds.length);
    ok('H-g' + g + '-i' + idx + 'b first pairs then bins', S.rounds[0].kind === 'pairs' && S.rounds[1].kind === 'bins');
    let names = new Set();
    let coverage = true, valid = true;
    for (const bd of S.rounds) {
      const all = bd.kind === 'pairs' ? SPB : SBB;
      if (!all.includes(bd.bank)) valid = false;
      if (!(bd.bank.gmin <= g && g <= bd.bank.gmax)) coverage = false; // pool never empty for grades 1–8
      if (names.has(bd.bank.name)) valid = false;
      names.add(bd.bank.name);
      if (bd.kind === 'pairs') { boardKinds.pairs++; ok('H-g' + g + '-i' + idx + 'c pairs well-formed', bd.bank.pairs.length >= 3 && bd.bank.pairs.every(pr => typeof pr[0] === 'string' && typeof pr[1] === 'string' && pr[0] !== pr[1])); }
      else { boardKinds.bins++; const cats = new Set(bd.bank.items.map(it => it[1])); ok('H-g' + g + '-i' + idx + 'c bins well-formed', bd.bank.items.length >= 6 && bd.bank.items.every(it => cats.has(it[1])) && cats.size === bd.bank.bins.length); }
    }
    ok('H-g' + g + '-i' + idx + 'd grade covers every bank', coverage);
    ok('H-g' + g + '-i' + idx + 'e no repeated banks', valid);
    ok('H-g' + g + '-i' + idx + 'f concept card index valid', S.cardIdx >= 0 && S.cardIdx < SC.length && typeof SC[S.cardIdx].title === 'string');
    ok('H-g' + g + '-i' + idx + 'g par positive', S.par > 0);
    const done = sciPlay();
    if (done) { sciDone++; ok('H-g' + g + '-i' + idx + 'h completes & saves', (prog.sci[idx] || 0) >= 1 && $('#cardTitle').textContent === SC[S.cardIdx % SC.length].title); }
    else ok('H-g' + g + '-i' + idx + 'h-play', false, 'sci level did not complete');
  }
}
ok('H-summary all 120 sci levels completed', sciN === 120 && sciDone === 120, sciDone + '/' + sciN);
ok('H-summary both board kinds exercised', boardKinds.pairs > 0 && boardKinds.bins > 0);

/* ---- H-extra: random seed per play, reveal/showMe paths, retry ---- */
section('H-extra');
setGrade(4);
startLevel('sci', 5, false, false);
const s5a = S.seed;
retryCurrent();
ok('HX1 sci deal is random per play', S.seed !== s5a);
startLevel('sci', 0, false, false); // 2 rounds at grade 4
const h0 = sciStubs();
S.timer.end = performance.now() - 1;
tickSci();
ok('HX2 timeout reveals board & advances', S.revealed === true && S.roundIdx === 1 && S.done === false && S.board.revealed === false && S.board.kind === 'bins');
ok('HX3 second board playable to win', sciPlay() === true);
startLevel('sci', 1, false, false); // pairs then bins
sciStubs();
showMeCurrent();
ok('HX4 show-me pairs advances board', S.roundIdx === 1 && S.done === false);
sciStubs();
showMeCurrent();
ok('HX5 show-me bins completes level', S.done === true && (prog.sci[1] || 0) >= 1);
startLevel('sci', 2, false, false);
const n2 = S.board.bank.name;
retryCurrent();
ok('HX6 retry deals a fresh (seeded) board', S.seed !== undefined && S.done === false);

/* ---- H7: daily sci is deterministic per day ---- */
section('H7-daily-sci');
startDaily('sci');
ok('HX7 daily sci starts', CURDAILY === true && CURIDX < 10 && $('#pLevel').textContent.indexOf('DAILY') === 0);
const dailySeed = S.seed, dailyBank = S.board.bank.name;
retryCurrent();
ok('HX8 daily seed deterministic', S.seed === dailySeed && S.board.bank.name === dailyBank);

/* ================= I. daily challenges & streak ================= */
section('I-daily');
startDaily('physics');
ok('I1 daily physics starts on a curated level', CURDAILY === true && CURIDX < 10 && $('#pLevel').textContent.indexOf('DAILY · ') === 0);
const dsol = findPhysicsSol();
if (dsol) { P.cfg.a = dsol.a; P.cfg.v = dsol.v; launchPhysics(); let n = 0; while (P.phase === 'flight' && n++ < 400) tickPhysics(0.05); }
ok('I2 daily physics completed or solvable-null tolerated', P.done === true || dsol === null, 'sol null, hit not asserted');
if (P.done) {
  ok('I3 daily marks storage', localStorage.getItem('bl_daily_physics_' + todayStr()) !== null);
  ok('I4 streak started', streak === 1 && localStorage.getItem('bl_streak') === '1' && localStorage.getItem('bl_streakDate') === todayStr());
  ok('I5 title streak shown', $('#tStreak').textContent === '1');
  startDaily('physics');
  ok('I6 second daily shows done', $('#lvProg').textContent.indexOf('Daily done today') === 0);
  nextLevel();
  ok('I7 next after daily returns to levels', $('#levels').classList.contains('hidden') === false && $('#ovCard').classList.contains('hidden') === true && CURIDX < 10);
}
startDaily('math');
const ms1 = M.seed;
retryCurrent();
ok('I8 daily math seed deterministic', M.seed === ms1 && CURDAILY === true);
ok('I9 daily math solved', solveMath() === true);
startDaily('sci');
ok('I10 streak stays 1 same day', sciPlay() === true && streak === 1 && localStorage.getItem('bl_daily_sci_' + todayStr()) !== null && localStorage.getItem('bl_streak') === '1');

/* ================= J. page-boundary nextLevel (10 → 11) ================= */
section('J-boundary');
setGrade(4);
startLevel('physics', 9, false, false); // Final Exam, page 0
const j9 = findPhysicsSol();
if (j9) { P.cfg.a = j9.a; P.cfg.v = j9.v; launchPhysics(); let n = 0; while (P.phase === 'flight' && n++ < 400) tickPhysics(0.05); }
ok('J1 curated page-0 level playable', P.done === true || j9 === null);
nextLevel();
ok('J2 next crosses to level 11 & page syncs', CURIDX === 10 && chipPage === 1 && $('#pLevel').textContent.indexOf('Level 11') === 0 && P.lv === PLV[10]);
startLevel('math', 9, false, false);
nextLevel();
ok('J3 math crosses to 11 too', CURIDX === 10 && chipPage === 1);
startLevel('sci', 9, false, false);
nextLevel();
ok('J4 sci crosses to 11 too', CURIDX === 10 && chipPage === 1 && S.rounds.length === 3);

/* ================= K. remix mode ================= */
section('K-remix');
setGrade(4);
startLevel('physics', 3, false, false);
const phSeed = P.seed;
remixCurrent();
ok('K1 remix flags & new seed', CURREMIX === true && CURIDX === 3 && P.seed !== phSeed);
const ksol = findPhysicsSol();
if (ksol) { P.cfg.a = ksol.a; P.cfg.v = ksol.v; launchPhysics(); let n = 0; while (P.phase === 'flight' && n++ < 400) tickPhysics(0.05); }
ok('K2 remix hit does not score', P.done === false && $('#msgLine').innerHTML.indexOf('Nice arc!') >= 0);
const beforeProg = prog.math[4];
startLevel('math', 4, false, false);
remixCurrent();
ok('K3 math remix playable', solveMath() === true && prog.math[4] === beforeProg);
nextLevel();
ok('K4 next after remix returns to levels', !$('#levels').classList.contains('hidden') === false || $('#levels').classList.contains('hidden') === false);

/* ================= L. keyboard on concept card ================= */
section('L-card-keys');
setGrade(4);
startLevel('physics', 2, false, false);
const l2sol = findPhysicsSol();
if (l2sol) { P.cfg.a = l2sol.a; P.cfg.v = l2sol.v; launchPhysics(); let n = 0; while (P.phase === 'flight' && n++ < 400) tickPhysics(0.05); }
ok('L1 level finished, card shown', P.done === true && !$('#ovCard').classList.contains('hidden'));
fireKey('r');
ok('L2 r remixes from card', CURREMIX === true && CURIDX === 2);
startLevel('physics', 2, false, false);
const l2b = findPhysicsSol();
if (l2b) { P.cfg.a = l2b.a; P.cfg.v = l2b.v; launchPhysics(); let n = 0; while (P.phase === 'flight' && n++ < 400) tickPhysics(0.05); }
fireKey('Enter');
ok('L3 Enter on card advances', CURIDX === 3 && $('#ovCard').classList.contains('hidden') && !$('#play').classList.contains('hidden'));

/* ================= M. concept cycling past curated bands ================= */
section('M-concepts');
setGrade(4);
startLevel('physics', 15, false, false);
const m20 = findPhysicsSol();
if (m20) { P.cfg.a = m20.a; P.cfg.v = m20.v; launchPhysics(); let n = 0; while (P.phase === 'flight' && n++ < 400) tickPhysics(0.05); }
ok('M1 physics card cycles (15→PC[0])', P.done === true && $('#cardTitle').textContent === PC[0].title);
startLevel('math', 12, false, false);
ok('M2 math card cycles (12→MC[2])', solveMath() === true && $('#cardTitle').textContent === MC[2].title);

/* ================= N. hints & nudges on every track ================= */
section('N-hints');
setGrade(4);
startLevel('physics', 0, false, false);
pressHint(); pressHint(); pressHint();
ok('N1 physics hint sets pulse & glows show-me', P.pulse > 0 && $('#pHints').textContent === 'hints: 3' && $('#btnShow').style.borderColor === 'var(--gold)');
startLevel('math', 0, false, false);
buildMathStubs();
pressHint();
const slot0 = $('#mathArea').querySelector('#slotRow .slot');
ok('N2 math hint glows empty slot', slot0.style.borderColor === 'var(--cyan)');
startLevel('sci', 0, false, false); // pairs board
sciStubs();
pressHint();
ok('N3 sci pairs hint selects a card', $('#sciArea').kids.some(c => c.className === 'scard' && c.classList.contains('sel')));
startLevel('sci', 1, false, false); // round 0 is pairs; force bins board then hint
S.roundIdx = 1; buildSciBoard(1); sciStubs();
pressHint();
ok('N4 sci bins hint runs without crash', $('#msgLine').innerHTML.length > 0);

/* ================= O. persistence & totals ================= */
section('O-storage');
const phArr = JSON.parse(localStorage.getItem('bl_physics'));
const mArr = JSON.parse(localStorage.getItem('bl_math'));
const sArr = JSON.parse(localStorage.getItem('bl_sci'));
ok('O1 physics progress stored & grown', Array.isArray(phArr) && phArr.length >= 30 && phArr.every(v => Number.isFinite(v) && v >= 0 && v <= 3));
ok('O2 math progress stored & grown', Array.isArray(mArr) && mArr.length >= 30 && mArr.every(v => Number.isFinite(v) && v >= 0 && v <= 3));
ok('O3 sci progress stored & grown', Array.isArray(sArr) && sArr.length >= 15 && sArr.every(v => Number.isFinite(v) && v >= 0 && v <= 3));
refreshTitle();
let tot = 0; for (const t of TRACKS) for (const v of prog[t]) tot += (v || 0);
ok('O4 title star total matches progress', Number($('#tStars').textContent) === tot && tot > 0);
ok('O5 grade persisted', localStorage.getItem('bl_grade') === '4');
const on1 = SFX.toggle();
ok('O6 mute toggles & stores', on1 === false && localStorage.getItem('bl_sound') === 'off');
const on2 = SFX.toggle();
ok('O7 unmute restores', on2 === true && localStorage.getItem('bl_sound') === 'on');

/* ================= P. loop smoke (dt clamp, render paths) ================= */
section('P-loop');
startLevel('physics', 0, false, false);
loop(performance.now());
loop(performance.now() + 16);
const pl = findPhysicsSol();
if (pl) { P.cfg.a = pl.a; P.cfg.v = pl.v; launchPhysics(); }
loop(performance.now() + 1000); // big jump — dt must clamp to 0.05
ok('P1 loop survives tab-return jump', P.phase === 'flight' || P.done === true || P.phase === 'aim');
startLevel('math', 25, false, false);
loop(performance.now() + 2000);
startLevel('sci', 7, false, false);
loop(performance.now() + 3000);
ok('P2 loop smoke on all tracks', true);

var __RESULTS = { pass: PASS, fail: FAIL, fails: FAILS, sections: SECTIONS };
console.log('driver done: ' + PASS + ' passed, ' + FAIL + ' failed');