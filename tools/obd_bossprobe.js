// Boss-fight math probe: is THE GARDENER beatable with decent resources?
// Reuses the working stub pattern from obd_harness.js.
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('/workspace/projects/07-one-button-dungeon/index.html', 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
const gameCode = m[1];

function mkEl(sel) {
  return {
    tagName: 'DIV', dataset: {}, textContent: '', innerHTML: '', kids: [], listeners: {},
    classList: { _s: new Set(), add(c){this._s.add(c);}, remove(c){this._s.delete(c);},
      toggle(c,f){ if(f===undefined) f=!this._s.has(c); f?this._s.add(c):this._s.delete(c); return f; },
      contains(c){ return this._s.has(c); } },
    addEventListener(t,fn){ (this.listeners[t]=this.listeners[t]||[]).push(fn); },
    appendChild(c){ this.kids.push(c); },
    click(){ (this.listeners.click||[]).forEach(f=>f({})); }
  };
}
const els = {};
const getEl = (sel) => (els[sel] || (els[sel] = mkEl(sel)));
const classCards = [0,1,2,3].map(i => { const e = mkEl('card'+i); e.dataset.cls = String(i); return e; });

const sandbox = {
  console,
  localStorage: { _s:{}, getItem(k){ return Object.prototype.hasOwnProperty.call(this._s,k)?this._s[k]:null; },
    setItem(k,v){ this._s[k]=String(v); }, removeItem(k){ delete this._s[k]; } },
  setTimeout: (f) => { try{f();}catch(e){} },
  document: { querySelector:getEl, querySelectorAll(sel){ return sel==='.classcard'?classCards:[]; },
    addEventListener(){}, createElement(tag){ return mkEl(tag); } },
  window: {}
};
sandbox.window.AudioContext = class {
  constructor(){ this.state='running'; this.currentTime=0; this.destination={}; }
  resume(){}
  createOscillator(){ return { type:'', frequency:{value:0}, connect(x){return x;}, start(){}, stop(){} }; }
  createGain(){ return { gain:{ setValueAtTime(){}, exponentialRampToValueAtTime(){} }, connect(x){return x;} }; }
};

const ctx = vm.createContext(sandbox);
vm.runInContext(gameCode, ctx, { filename: '07-game', timeout: 30000 });
// `run` is a top-level `let` — lexical, not on the context object. Expose a closure.
vm.runInContext('globalThis.__getRun=()=>run;', ctx);

function bossProbe(cls, hp, atk, def, items, seed) {
  vm.runInContext('newRun(' + seed + ',' + cls + ')', ctx);
  const g = ctx.__getRun();
  g.depth = 14; g.nodeIdx = 13;
  g.hp = hp; g.maxHp = hp; g.atk = atk; g.def = def;
  g.items = items.slice(); g.poison = 0;
  vm.runInContext('startCombat(true)', ctx);
  const c = g.combat;
  let turns = 0, log = [];
  while (g.phase === 'combat' && turns < 40) {
    turns++;
    if (g.items.length) {
      const it = g.items[0];
      if (it === 'potion' && g.hp <= g.maxHp * 0.5) { vm.runInContext('useItem()', ctx); continue; }
      if (it === 'bomb' && c.hp >= 10) { vm.runInContext('useItem()', ctx); continue; }
      if (it === 'tonic') { vm.runInContext('useItem()', ctx); continue; }
    }
    const raw = Math.max(1, c.atk - g.def), blocked = Math.max(1, c.atk - g.def - g.block);
    if (g.hp <= raw && g.hp > blocked) { vm.runInContext('defend()', ctx); continue; }
    vm.runInContext('attack()', ctx);
    log.push('hp' + g.hp);
  }
  console.log('boss hp' + c.hp + ' atk' + c.atk + ' | player hp' + hp + '/' + g.maxHp + ' atk' + atk + ' def' + def +
    ' items[' + items.join(',') + '] -> ' + g.phase + ' in ' + turns + ' turns, hp left ' + g.hp + ', poison ' + g.poison);
}

console.log('--- boss fight probes (floor 14, Gardener) ---');
// optimistic warrior (good event/treasure luck by floor 14)
bossProbe(0, 45, 10, 3, ['potion','bomb','tonic','potion'], 7);
// mid warrior
bossProbe(0, 40, 9, 2, ['bomb','tonic'], 7);
// pessimistic warrior
bossProbe(0, 34, 8, 2, ['potion'], 7);
// rogue (glass cannon, 75% flee useless vs boss)
bossProbe(1, 30, 9, 1, ['potion','potion','bomb'], 7);
// monk (block 7, tanky)
bossProbe(2, 38, 8, 4, ['tonic','bomb','potion'], 7);
// alchemist (potion-heavy)
bossProbe(3, 36, 9, 2, ['potion','potion','potion','bomb'], 7);
// variance across seeds for mid warrior
for (const s of [7, 13, 21, 33, 44]) bossProbe(0, 40, 9, 2, ['bomb','tonic','potion'], s);