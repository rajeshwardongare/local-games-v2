#!/usr/bin/env node
// device-probe.mjs — parameterized real-device probe harness (real-device-only policy).
//
// Usage:
//   node tools/device-probe.mjs --list
//   node tools/device-probe.mjs <recipe> [game] [--set k=v]... [--shots DIR] [--json FILE]
//
// Recipes are self-contained checks; per-game specifics live in the REGISTRY below or
// arrive as --set params (selectors, selectors, seconds, flags). Next time a new game or
// variant is needed: add a REGISTRY entry or pass --set — no new script file.
//
// Prereqs: phone on adb (`adb devices`), Chrome foreground tab, static server on 8123
// (node .scratch/rd3/server.mjs), tunnels:
//   adb forward tcp:9222 localabstract:chrome_devtools_remote
//   adb reverse tcp:8123 tcp:8123
// Env: ADB_PATH (adb binary), BASE (default http://localhost:8123).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ADB = process.env.ADB_PATH || 'adb';
const BASE = process.env.BASE || 'http://localhost:8123';
const ROOT = 'C:/sandbox/games';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/* ---------- CLI ---------- */
const argv = process.argv.slice(2);
const wantList = !argv.length || argv.includes('--list');
const recipeName = argv[0];
const gameArg = argv[1] && !argv[1].startsWith('--') ? argv[1] : null;
const args = {};
const shotsArg = (() => { const i = argv.indexOf('--shots'); return i >= 0 ? argv[i + 1] : null; })();
const jsonArg = (() => { const i = argv.indexOf('--json'); return i >= 0 ? argv[i + 1] : null; })();
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--set' && argv[i + 1]) {
    const [k, v] = argv[i + 1].split('=');
    args[k] = v === 'true' ? true : v === 'false' ? false : v;
    i++;
  }
}
/* ---------- shared plumbing ---------- */
const sh = (cmd) => execSync(cmd, { encoding: 'buffer', maxBuffer: 32 * 1024 * 1024, timeout: 20000 });
const adb = (cmd) => sh(`${ADB} shell ${cmd}`).toString().trim();
const SHOTS = shotsArg || path.join('.scratch/rd3/shots-probe', recipeName);
fs.mkdirSync(SHOTS, { recursive: true });

let ws = null;
try {
  const page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(t => t.type === 'page');
  if (page) {
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws fail')); });
  }
} catch {}
let idc = 0; const pending = new Map(); let dialogEvent = null;
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); return; }
  if (m.method === 'Page.javascriptDialogOpening') dialogEvent = m.params;
};
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++idc; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error('timeout ' + method)); } }, 8000); });
const ev = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  if (r.exceptionDetails) {
    const d = r.exceptionDetails;
    throw new Error('page-eval: ' + ((d.exception && d.exception.description) || d.text || 'exception').split('\n')[0]);
  }
  return r.result ? r.result.value : undefined;
};
const fire = (expr) => { const id = ++idc; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } })); };
const chromeFg = async () => { try { adb('am start -n com.android.chrome/com.google.android.apps.chrome.Main'); } catch {} await sleep(1000); };
const shot = (n) => { try { fs.writeFileSync(path.join(SHOTS, n + '.png'), sh(`${ADB} exec-out screencap -p`)); } catch {} };
const nav = async (g) => {
  await send('Page.navigate', { url: `${BASE}/projects/${g}/index.html` });
  try { await send('Page.bringToFront'); } catch {}
  // wait for the game script to have executed (top-level consts/functions exist)
  for (let i = 0; i < 12; i++) {
    await sleep(500);
    try { if ((await ev(`document.readyState`)) === 'complete') break; } catch {}
  }
  await chromeFg();
};
const tapAt = async (x, y, hold = 110) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await sleep(hold);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const keySpace = async () => {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32 });
  await sleep(60);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32 });
};
const instrumentVibrate = () => ev(`(()=>{window.__vb=[];const o=navigator.vibrate?navigator.vibrate.bind(navigator):null;navigator.vibrate=function(p){window.__vb.push(p);return o?o(p):false};return 'ok'})()`);
const vibs = () => ev(`window.__vb`);
const startWith = (sel) => ev(`(()=>{const b=document.querySelector('${sel}');if(b){b.click();return b.id}return null})()`);
// canvas center in viewport CSS px
const canvasCenter = () => ev(`(()=>{const c=document.querySelector('canvas');const b=c.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()`);

/* ---------- per-game registry (extend here or pass --set) ---------- */
// short game numbers ("02") resolve to project dirs ("02-deep-ascent")
const resolveGame = (g) => {
  if (!g) return null;
  if (/^\d{1,2}$/.test(g)) {
    const dir = fs.readdirSync(ROOT + '/projects').find(d => d.split('-')[0] === String(g).padStart(2, '0'));
    if (dir) return dir;
  }
  return g;
};
const REGISTRY = {
  bgpause: {
    '43': { start: '#btnStart', read: `(()=>({run:running,p:paused,dead:!!(G&&G.dead),score:G&&G.score,pauseOv:!document.getElementById('pauseOv').classList.contains('hidden'),vis:document.visibilityState}))()`, resume: `(()=>{if(paused)document.getElementById('btnResume').click();return paused})()`, revive: `(()=>{const ov=document.getElementById('overOv');if(ov&&!ov.classList.contains('hidden'))document.getElementById('ovAgain').click();else if(!running)document.getElementById('btnStart').click();else if(paused)document.getElementById('btnResume').click();return 1})()` },
    '02': { start: '#btnStart', read: `(()=>({run:G.running,p:G.paused,over:G.over,vis:document.visibilityState}))()`, resume: `(()=>{if(G.paused)document.getElementById('btnPause').click();return G.paused})()`, revive: `(()=>{if(G.over){const r=document.getElementById('btnRetry'),a=document.getElementById('btnAgain');(r&&r.offsetParent?a:r||a).click()}else if(!G.running)document.getElementById('btnStart').click();else if(G.paused)document.getElementById('btnPause').click();return 1})()` },
  },
  helpcharge: {
    '31': { start: '#btn-play', target: 'canvas', read: `(()=>({charging:G.charging,chargeT:+G.chargeT.toFixed(2),arrow:!!G.arrow,helpOpen,screen:G.screen}))()` },
    '32': { start: '#btn-1p', target: '#hold-btn', read: `(()=>({charging:G.charging,chargeT:+G.chargeT.toFixed(2),dart:!!G.dart,chargeId,helpOpen,screen:G.screen}))()` },
  },
  dialog: {
    '12': { click: '#btnPrestige', read: `(()=>({money:Math.round(S.money),seg:S.seg}))()` },
  },
  haptics: {
    '21': { start: '#btnPlay0', target: 'canvas', fracs: [[0.5, 0.5], [0.4, 0.6], [0.6, 0.6], [0.5, 0.7]] },
    '43': { start: '#btnStart', target: 'canvas', fracs: [[0.5, 0.5]], deathVibe: true }, // buzz fires on collision, not taps
  },
  // round 11: in-game start selectors for `sweep --set state=play`; games missing from
  // this map fall back to a center tap (house pattern: most containers advance past the
  // menu on any pointerdown) — those that stay in menu state are noted, not defects.
  play: {
    '43': '#btnStart', '02': '#btnStart', '21': '#btnPlay0', '15': '#btn3',
    '28': '#btn-play', '37': '#start-btn', '39': '#start-btn',
  },
};

/* ---------- recipes ---------- */
const RECIPES = {
  metrics: {
    desc: 'layout probe on one game: overflow, canvas vs fold, small tap targets, off-right elements (+shot)',
    async run(ctx) {
      const g = resolveGame(ctx.game) || '42-cube-tictactoe';
      await nav(g);
      if (args.play) await startWith(args.play);
      await sleep(args.wait ? +args.wait : 1500);
      const m = await ev(METRICS_JS);
      shot(g.split('-')[0]);
      return { game: g, metrics: m };
    },
  },
  sweep: {
    desc: 'metrics over many games: node tools/device-probe.mjs sweep --set games=01,02,03 [--set play=#btnPlay] [--set state=play]',
    async run(ctx) {
      const list = args.games ? args.games.split(',') : fs.readdirSync(ROOT + '/projects').map(d => d.split('-')[0]).sort();
      const out = [];
      for (const num of list) {
        const dir = fs.readdirSync(ROOT + '/projects').find(d => d.split('-')[0] === num);
        if (!dir) { out.push({ num, fatal: 'no dir' }); continue; }
        await nav(dir);
        // round 11: --set state=play measures the IN-GAME state (menu-state fit was
        // rounds 9-10). Start chain: REGISTRY.play[num] > --set play > center tap.
        if (args.play) await startWith(args.play);
        else if (args.state === 'play') {
          const sel = (REGISTRY.play || {})[num];
          if (sel) await startWith(sel);
          else { const c = await ev(`(()=>({x:Math.round(innerWidth/2),y:Math.round(innerHeight/2)}))()`); await tapAt(c.x, c.y, 120); }
        }
        await sleep(1400);
        out.push({ num, m: await ev(METRICS_JS) });
        if (args.shots) shot((args.state === 'play' ? (args.tag || 'P1') : 'L9') + '-' + num); // one shot per game; --set tag separates rounds
        console.log(`${num}: hOv=${out[out.length - 1].m.hOverflow} vOv=${out[out.length - 1].m.vOverflow} small=${out[out.length - 1].m.smallBtns}`);
      }
      shot('sweep');
      return { out };
    },
  },
  bgpause: {
    desc: 'visibility auto-pause across hide paths (HOME / app-switch / power): bgpause <43|02> [--set paths=home,settings,power]',
    async run(ctx) {
      const g = resolveGame(ctx.game); const R = REGISTRY.bgpause[g.split('-')[0]];
      if (!R) throw new Error('no bgpause registry for ' + g);
      await nav(g); await startWith(R.start); await sleep(1200);
      const paths = (args.paths || 'home,settings').split(',');
      const res = { game: g, before: await ev(R.read) };
      for (const p of paths) {
        // live-run guarantee: revive a dead run / resume a paused one before hiding
        // (a dead run makes pauseGame a designed no-op and invalidates the check)
        if (R.revive) await ev(R.revive);
        await sleep(400);
        if (p === 'home') adb('input keyevent 3');
        else if (p === 'settings') adb('am start -a android.settings.SETTINGS');
        else if (p === 'power') { adb('input keyevent 26'); await sleep(2500); adb('input keyevent 26'); await sleep(800); adb('input swipe 540 1750 540 500 250'); }
        await sleep(2800);
        res['hidden_' + p] = await ev(R.read);
        await chromeFg(); await sleep(900);
        res['after_' + p] = await ev(R.read);
        await sleep(1500);
        res['settled_' + p] = await ev(R.read);
        await ev(R.resume); await sleep(400);
      }
      shot(g.split('-')[0]);
      return res;
    },
  },
  helpcharge: {
    desc: 'charge held while help opens must cancel (no stray shot): helpcharge <31|32>',
    async run(ctx) {
      const g = resolveGame(ctx.game); const R = REGISTRY.helpcharge[g.split('-')[0]];
      if (!R) throw new Error('no helpcharge registry for ' + g);
      await nav(g); await startWith(R.start); await sleep(1400);
      const rect = await ev(`(()=>{const el=document.querySelector('${R.target}');const r=el.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),disp:getComputedStyle(el).display}})()`);
      const res = { game: g, rect };
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rect.x, y: rect.y }] });
      await sleep(450);
      res.charging = await ev(R.read);
      await ev(`document.getElementById('btnHelp').click()`);
      await sleep(350);
      res.afterHelpOpen = await ev(R.read);
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(350);
      res.afterRelease = await ev(R.read);
      shot(g.split('-')[0]);
      await ev(`document.getElementById('helpClose').click()`);
      return res;
    },
  },
  dialog: {
    desc: 'native confirm() behavior: open, cancel keeps state, accept applies it: dialog 12',
    async run(ctx) {
      const g = resolveGame(ctx.game);
      const R = REGISTRY.dialog[g.split('-')[0]];
      if (!R) throw new Error('no dialog registry for ' + g);
      await send('Page.enable');
      await nav(g); await sleep(800);
      // idle travel can complete the route (seg -> last), which legitimately skips the
      // mid-route confirm(); --set seg=N forces a mid-route state first (disclosed hook)
      if (args.seg !== undefined) await ev(`S.seg=${+args.seg}`);
      const res = { before: await ev(R.read), segForced: args.seg };
      for (const accept of [false, true]) {
        dialogEvent = null;
        fire(`setTimeout(()=>document.getElementById('${R.click.slice(1)}').click(),50)`);
        let dlg = null;
        for (let i = 0; i < 40 && !dlg; i++) { await sleep(250); dlg = dialogEvent; }
        res['dlg_' + (accept ? 'ok' : 'cancel')] = dlg && { type: dlg.type, msg: (dlg.defaultPrompt || '').slice(0, 80) };
        if (!dlg) { res.fatal = 'no dialog event'; break; }
        shot('dialog-' + (accept ? 'ok' : 'cancel'));
        await send('Page.handleJavaScriptDialog', { accept });
        await sleep(800);
        res['after_' + (accept ? 'accept' : 'cancel')] = await ev(R.read);
      }
      return res;
    },
  },
  haptics: {
    desc: 'navigator.vibrate calls under CDP touch: haptics <21|43|...> [--set taps=4]',
    async run(ctx) {
      const g = resolveGame(ctx.game); const R = REGISTRY.haptics[g.split('-')[0]] || { target: 'canvas', fracs: [[0.5, 0.5]] };
      await nav(g); await instrumentVibrate();
      if (R.start) await startWith(R.start);
      await sleep(1200);
      const r = await ev(`(()=>{const el=document.querySelector('${R.target}');const b=el.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height}})()`);
      const counts = [];
      if (R.deathVibe) {
        // no taps: idle until the run dies so the collision buzz can fire
        const wait = +((args.wait) || 20);
        for (let i = 0; i < wait * 2; i++) { if (await ev(`!!(G && G.dead)`)) break; await sleep(500); }
        counts.push((await vibs()).length);
      } else {
        for (const [fx, fy] of (R.fracs || [[0.5, 0.5]]).slice(0, +(args.taps || 4))) {
          await tapAt(r.x + fx * r.w, r.y + fy * r.h);
          await sleep(400);
          counts.push((await vibs()).length);
        }
      }
      shot(g.split('-')[0]);
      return { game: g, mode: R.deathVibe ? 'death' : 'taps', counts, vibs: await vibs() };
    },
  },
  mine02: {
    desc: '02 tap-to-mine + diagonal stair + bridge: mine02 02 [--set hook=1] [--set farm=3]',
    async run(ctx) {
      const g = resolveGame(ctx.game) || '02-deep-ascent';
      await nav(g); await instrumentVibrate();
      await ev(`(()=>{window.__mt=0;const _mt=mineTile;mineTile=function(c,r,t){window.__mt++;return _mt(c,r,t)};return 1})()`);
      await startWith('#btnStart'); await sleep(1200);
      // ptToCanvas nets 1:1 (CSS offset == world - cam): re-read cam before every tap
      const geo = () => ev(`(()=>{const c=document.querySelector('canvas');const b=c.getBoundingClientRect();return {TILE,rl:b.left,rt:b.top,camX:G.camX,camY:G.camY,mc:Math.floor((M.x+M.w/2)/TILE),mr:Math.floor((M.y+M.h/2)/TILE)}})()`);
      const clientOf = (G0, c, r) => ({ x: G0.rl + ((c + 0.5) * G0.TILE - G0.camX), y: G0.rt + ((r + 0.5) * G0.TILE - G0.camY) });
      const scan = () => ev(`(()=>{const mc=Math.floor((M.x+M.w/2)/TILE),mr=Math.floor((M.y+M.h/2)/TILE);const out=[];for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const t=tileAt(mc+dc,mr+dr);if(t!==0)out.push({c:mc+dc,r:mr+dr,t})}return out})()`);
      const res = { game: g, mined: [] };
      const farmTo = +(args.farm || 0);
      let G0 = await geo();
      let tiles = await scan();
      const first = tiles.find(t => t.t === 7 || t.t === 1 || t.t === 2) || tiles[0];
      if (first) {
        let p = clientOf(await geo(), first.c, first.r);
        await tapAt(p.x, p.y);
        await sleep(300);
        res.mined.push({ at: [first.c, first.r], was: first.t, t: await ev(`tileAt(${first.c},${first.r})`), mineCalls: await ev(`window.__mt`) });
      }
      for (let k = 0; k < 14 && farmTo && (await ev(`G.wood`)) < farmTo; k++) {
        tiles = await scan();
        const pref = tiles.find(t => t.t === 7) || tiles.find(t => t.t === 1 || t.t === 2) || tiles[0];
        if (!pref) break;
        const p = clientOf(await geo(), pref.c, pref.r);
        await tapAt(p.x, p.y);
        await sleep(300);
        res.mined.push({ at: [pref.c, pref.r], was: pref.t, t: await ev(`tileAt(${pref.c},${pref.r})`), wood: await ev(`G.wood`) });
      }
      // diagonal stair
      const st = await ev(`(()=>{const mc=Math.floor((M.x+M.w/2)/TILE),mr=Math.floor((M.y+M.h/2)/TILE);for(const[dc,dr]of[[1,-1],[2,-2],[-1,-1],[-2,-2]]){const t=tileAt(mc+dc,mr+dr);if(t!==0)return{c:mc+dc,r:mr+dr,t}}return null})()`);
      if (st) {
        for (let k = 0; k < 5; k++) { const p = clientOf(await geo(), st.c, st.r); await tapAt(p.x, p.y); await sleep(280); if ((await ev(`tileAt(${st.c},${st.r})`)) === 0) break; }
        res.stair = { at: [st.c, st.r], before: st.t, after: await ev(`tileAt(${st.c},${st.r})`) };
      }
      // bridge (hook grants wood when the pocket only drops stone)
      if (args.hook) await ev(`G.wood=3;updateHUD()`);
      const woodBefore = await ev(`G.wood`);
      const bstate = () => ev(`(()=>{const mc=Math.floor((M.x+M.w/2)/TILE),mr=Math.floor((M.y+M.h)/TILE);const b=document.getElementById('btnBridge');const r=b.getBoundingClientRect();return {wood:G.wood,mc,mr,feet:tileAt(mc,mr),ahead:tileAt(mc+(M.face||1),mr),face:M.face,run:G.running,pau:G.paused,over:G.over,btn:{x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width),disp:getComputedStyle(b).display}}})()`);
      if (woodBefore >= 3) {
        // deterministic target: dig the AHEAD tile first (branch 2's slot). At rest the
        // spawn pocket has feet+ahead both solid, so a bare BRIDGE tap legitimately
        // refuses there; round-5's success rode the mid-fall window where feet was
        // briefly empty — not reproducible on demand.
        for (let k = 0; k < 6; k++) {
          const s = await ev(`(()=>{const mc=Math.floor((M.x+M.w/2)/TILE),mr=Math.floor((M.y+M.h)/TILE),f=M.face||1;return {mc,mr,f,ahead:tileAt(mc+f,mr)}})()`);
          if (s.ahead === 0) break;
          const p = clientOf(await geo(), s.mc + s.f, s.mr);
          await tapAt(p.x, p.y);
          await sleep(300);
        }
        await sleep(300);
        res.bridgePre = await bstate();
        const bb = res.bridgePre.btn;
        await tapAt(bb.x, bb.y, 90);
        await sleep(400);
        res.bridge = res.bridgePre;
        res.bridgePost = await bstate();
      }
      shot(g.split('-')[0]);
      return res;
    },
  },
  climb02: {
    desc: '02 scripted climb: joystick hold + JUMP, watchdog re-holds the stick: climb02 02 [--set secs=60] [--set target=800]',
    async run(ctx) {
      const g = resolveGame(ctx.game) || '02-deep-ascent';
      await nav(g);
      await startWith('#btnStart'); await sleep(1200);
      const jz = await ev(`(()=>({x:Math.round(innerWidth*0.25),y:Math.round(innerHeight*0.72)}))()`);
      const hold = async () => {
        await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: jz.x, y: jz.y }] });
        await sleep(200);
        await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: jz.x + 30, y: jz.y - 30 }] });
      };
      await hold();
      const secs = +(args.secs || 60), target = +(args.target || 800);
      const t0 = Date.now(); const diag = []; let lastRow = null, sameFor = 0, dirFlip = 0;
      while ((Date.now() - t0) / 1000 < secs) {
        const s = await ev(`(()=>({d:G.depth,hp:G.hp,row:Math.floor(M.y/TILE),x:Math.round(M.x),dead:G.over,ja:joy.active,jm:joy.moved,sheet:document.getElementById('sheet').style.display}))()`);
        diag.push({ t: Math.round((Date.now() - t0) / 1000), ...s });
        if (s.dead) break;
        if (s.d <= target) break;
        if (s.sheet && s.sheet !== 'none') { shot('campfire-sheet'); await ev(`document.getElementById('btnSheetClose').click()`); await sleep(400); }
        // watchdog: re-hold the stick if a stray lift killed it
        if (!s.ja) { await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(150); await hold(); }
        // flip direction if stuck on one row for 20s (stairs go both ways)
        if (s.row === lastRow) sameFor++; else { sameFor = 0; lastRow = s.row; }
        if (sameFor > 20) { dirFlip++; sameFor = 0; await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(150); await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: jz.x, y: jz.y }] }); await sleep(200); await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: jz.x - 30, y: jz.y - 30 }] }); }
        await keySpace();
        await sleep(540);
      }
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      shot('final');
      return { game: g, secs, target, flips: dirFlip, last: diag[diag.length - 1], diag: diag.filter((_, i) => i % 5 === 0 || i === diag.length - 1) };
    },
  },
};

/* ---------- layout metrics (port of sweep.mjs probe) ---------- */
const METRICS_JS = `(() => {
  const de = document.documentElement;
  const vis = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display!=='none' && s.visibility!=='hidden' && r.width>0 && r.height>0; };
  const btns = [...document.querySelectorAll('button,a')].filter(vis);
  const small = btns.filter(b => { const r = b.getBoundingClientRect(); return (r.width < 36 || r.height < 36); });
  const off = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right > innerWidth + 2 && r.width > 30) off.push((el.id || el.tagName) + '@' + Math.round(r.right));
    if (off.length > 4) break;
  }
  // r13: house min touch target is 44px — the 36px smallBtns threshold misses the 36-44 band
  const small44 = btns.filter(b => { const r = b.getBoundingClientRect(); return (r.width < 44 || r.height < 44); });
  return { iw: innerWidth, ih: innerHeight, hOverflow: de.scrollWidth > innerWidth + 1, sw: de.scrollWidth, vOverflow: de.scrollHeight > innerHeight + 1, sh: de.scrollHeight,
    canvas: [...document.querySelectorAll('canvas')].map(c => { const b = c.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), offB: Math.round(b.bottom - innerHeight) }; }).filter(c => c.w > 0),
    smallBtns: small.length, smallList: small.slice(0,6).map(b => (b.id || b.textContent.trim().slice(0,10)) + ':' + Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height)), offRight: off,
    small44: small44.length, small44List: small44.slice(0,8).map(b => (b.id || b.textContent.trim().slice(0,12)) + ':' + Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height)) };
})()`;

/* ---------- gates ---------- */
if (wantList) {
  for (const [k, v] of Object.entries(RECIPES)) console.log(`${k.padEnd(11)} ${v.desc}`);
  console.log('\nusage: node tools/device-probe.mjs <recipe> [game] [--set k=v]... [--shots DIR] [--json FILE]');
  process.exit(0);
}
if (!ws) { console.error('NO CDP PAGE TARGET — phone on adb + Chrome foreground + tunnels set?'); process.exit(1); }

/* ---------- run ---------- */
const recipe = RECIPES[recipeName];
if (!recipe) { console.error('unknown recipe: ' + recipeName + ' (try --list)'); process.exit(1); }
const ctx = { ev, send, tapAt, keySpace, nav, chromeFg, shot, adb, sleep, game: gameArg, args };
console.log(`recipe=${recipeName} game=${gameArg || '-'} args=${JSON.stringify(args)} shots=${SHOTS}`);
try {
  const out = await recipe.run(ctx);
  console.log(JSON.stringify(out, null, 1));
  if (jsonArg) fs.writeFileSync(jsonArg, JSON.stringify(out, null, 1));
  else fs.writeFileSync(path.join(SHOTS, 'report.json'), JSON.stringify(out, null, 1));
} catch (e) {
  console.error('FATAL', e.message);
  if (jsonArg) fs.writeFileSync(jsonArg, JSON.stringify({ fatal: e.message }, null, 1));
  process.exit(1);
}
process.exit(0);