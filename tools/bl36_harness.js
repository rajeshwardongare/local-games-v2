// Headless runtime harness for projects/36-brain-lab
// Extracts the game's <script>, stubs DOM/localStorage/AudioContext/canvas, runs it in a vm
// together with a test driver, and reports pass/fail.
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync(__dirname + '/../projects/36-brain-lab/index.html', 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
if (!m) { console.error('no <script> block found'); process.exit(1); }
const gameCode = m[1];
const driverCode = fs.readFileSync(__dirname + '/bl36_driver.js', 'utf8');

// canvas 2d stub — every method renderPhysics uses is a no-op; props assignable
const ctx2d = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '',
  clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, closePath() {},
  moveTo() {}, lineTo() {}, stroke() {}, fill() {}, arc() {}, fillText() {},
  save() {}, restore() {}, translate() {}, scale() {}, ellipse() {}, setLineDash() {},
  measureText() { return { width: 0 }; },
  createLinearGradient() { return { addColorStop() {} }; }
};

const HIDDEN = ['#levels', '#play', '#help', '#ovCard']; // title screen visible at boot

function mkEl(sel) {
  const tag = /^[A-Za-z]+$/.test(sel) ? sel.toUpperCase() : 'DIV';
  const initiallyHidden = HIDDEN.includes(sel);
  let _html = '';
  const el = {
    tagName: tag, dataset: {}, textContent: '', className: '',
    kids: [], listeners: {}, style: {}, offsetWidth: 0, value: '', disabled: false,
    classList: {
      _s: new Set(initiallyHidden ? ['hidden'] : []),
      add(c) { this._s.add(c); },
      remove(c) { this._s.delete(c); },
      toggle(c, f) { if (f === undefined) f = !this._s.has(c); f ? this._s.add(c) : this._s.delete(c); return f; },
      contains(c) { return this._s.has(c); }
    },
    addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); },
    appendChild(c) { this.kids.push(c); },
    click() { (this.listeners.click || []).forEach(f => f({})); },
    getContext() { return ctx2d; },
    closest(s) { return (this.className || '').split(' ').includes(s.replace(/^\./, '')) ? this : null; },
    querySelector(sel) {
      if (this.__qs && this.__qs[sel]) return this.__qs[sel];
      if (/^[A-Za-z]+$/.test(sel)) { // bare tag: e.g. box.querySelector("input") where the input lives in an innerHTML string
        if (!this._tags) this._tags = {};
        if (!this._tags[sel]) this._tags[sel] = mkEl(sel);
        return this._tags[sel];
      }
      const cls = (sel.match(/\.([A-Za-z0-9_-]+)/g) || []).map(s => s.slice(1));
      const dm = sel.match(/\[data-([A-Za-z0-9_-]+)="([^"]*)"\]/);
      for (const k of this.kids) {
        const have = (k.className || '').split(' ');
        if (!cls.every(c => have.includes(c))) continue;
        if (dm && k.dataset[dm[1]] !== dm[2]) continue;
        return k;
      }
      return null;
    },
    querySelectorAll(sel) {
      if (this.__qsa && this.__qsa[sel]) return this.__qsa[sel];
      const cls = (sel.match(/\.([A-Za-z0-9_-]+)/g) || []).map(s => s.slice(1));
      const dm = sel.match(/\[data-([A-Za-z0-9_-]+)="([^"]*)"\]/);
      const out = [];
      for (const k of this.kids) {
        const have = (k.className || '').split(' ');
        if (!cls.every(c => have.includes(c))) continue;
        if (dm && k.dataset[dm[1]] !== dm[2]) continue;
        out.push(k);
      }
      return out;
    }
  };
  // innerHTML is a string in real stubs, but assigning it clears children (mirrors DOM)
  Object.defineProperty(el, 'innerHTML', {
    get() { return _html; },
    set(v) { _html = String(v); el.kids.length = 0; }
  });
  return el;
}

const els = {};
const getEl = (sel) => (els[sel] || (els[sel] = mkEl(sel)));

const trackbtns = ['physics', 'math', 'sci'].map(t => {
  const e = mkEl('trackbtn'); e.className = 'trackbtn'; e.dataset.track = t; return e;
});
const gradebtns = [];
for (let g = 1; g <= 8; g++) {
  const e = mkEl('gradebtn' + g); e.className = 'chip gradebtn'; e.dataset.grade = String(g); gradebtns.push(e);
}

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
  performance: typeof performance !== 'undefined' ? performance : { now: () => Date.now() },
  requestAnimationFrame: () => { /* stored, never fired — driver pokes loop() manually */ },
  document: {
    querySelector: getEl,
    querySelectorAll(sel) {
      if (sel === '.trackbtn') return trackbtns;
      if (sel === '.gradebtn') return gradebtns;
      return [];
    },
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
  vm.runInContext(gameCode + '\n' + driverCode, ctx, { filename: '36-game+driver', timeout: 180000 });
} catch (e) {
  console.error('RUNTIME FAILURE:\n' + (e && e.stack || e));
  process.exit(1);
}
const R = sandbox.__RESULTS;
if (!R) { console.error('driver never set __RESULTS'); process.exit(1); }
console.log('harness: ' + R.pass + ' passed, ' + R.fail + ' failed');
if (R.fail) { R.fails.forEach(f => console.error('  FAIL: ' + f)); process.exit(1); }
console.log('driver sections: ' + R.sections.join(', '));