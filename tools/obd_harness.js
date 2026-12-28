// Headless runtime harness for projects/07-one-button-dungeon
// Extracts the game's <script>, stubs DOM/localStorage/AudioContext, runs it in a vm
// together with a test driver, and reports pass/fail.
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('/workspace/projects/07-one-button-dungeon/index.html', 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
if (!m) { console.error('no <script> block found'); process.exit(1); }
const gameCode = m[1];
const driverCode = fs.readFileSync('/tmp/obd_driver.js', 'utf8');

function mkEl(sel) {
  const initiallyHidden = ['#run', '#end', '#help', '#resumeBox'].includes(sel);
  return {
    tagName: 'DIV', dataset: {}, textContent: '', innerHTML: '', kids: [], listeners: {},
    classList: {
      _s: new Set(initiallyHidden ? ['hidden'] : []),
      add(c) { this._s.add(c); },
      remove(c) { this._s.delete(c); },
      toggle(c, f) { if (f === undefined) f = !this._s.has(c); f ? this._s.add(c) : this._s.delete(c); return f; },
      contains(c) { return this._s.has(c); }
    },
    addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); },
    appendChild(c) { this.kids.push(c); },
    click() { (this.listeners.click || []).forEach(f => f({})); }
  };
}

const els = {};
const getEl = (sel) => (els[sel] || (els[sel] = mkEl(sel)));
const classCards = [0, 1, 2, 3].map(i => { const e = mkEl('card' + i); e.dataset.cls = String(i); return e; });

const sandbox = {
  console,
  __KEYS: [],
  localStorage: {
    _s: {},
    getItem(k) { return Object.prototype.hasOwnProperty.call(this._s, k) ? this._s[k] : null; },
    setItem(k, v) { this._s[k] = String(v); },
    removeItem(k) { delete this._s[k]; }
  },
  setTimeout: (f) => { try { f(); } catch (e) {} },
  document: {
    querySelector: getEl,
    querySelectorAll(sel) { return sel === '.classcard' ? classCards : []; },
    addEventListener(t, fn) { if (t === 'keydown') sandbox.__KEYS.push(fn); },
    createElement(tag) { return mkEl(tag); }
  },
  window: {}
};
sandbox.window.AudioContext = class {
  constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
  resume() {}
  createOscillator() { return { type: '', frequency: { value: 0 }, connect(x) { return x; }, start() {}, stop() {} }; }
  createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect(x) { return x; } }; }
};

const ctx = vm.createContext(sandbox);
try {
  vm.runInContext(gameCode + '\n' + driverCode, ctx, { filename: '07-game+driver', timeout: 30000 });
} catch (e) {
  console.error('RUNTIME FAILURE:\n' + (e && e.stack || e));
  process.exit(1);
}
console.log('harness: game script + driver executed cleanly');