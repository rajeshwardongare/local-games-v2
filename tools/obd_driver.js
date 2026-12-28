// ================= TEST DRIVER (appended to the game script, same scope) =================
function assert(cond,msg){ if(!cond) throw new Error("ASSERT: "+msg); }
const getRun=()=>run;
const setRun=(x)=>{ run=x; };

const T = {
  getRun:()=>run, setRun:(x)=>{run=x;},
  newRun, attack, defend, useItem, tryFlee, proceed, enemyAct, keyPress,
  loadSavedRun, enterNode, saveRun, render, show, showRun,
  screens, CLASSES, NODE_COUNT
};

// --- 1. full runs terminate for every class/seed/policy (no soft-locks) ---
function playRun(seed,cls,policy){
  newRun(seed,cls);
  assert(getRun().depth===1, "floor 1 entered on newRun (seed "+seed+")");
  let steps=0;
  for(;steps<600;){
    const cur=getRun();
    if(cur.phase==="dead"||cur.phase==="won") break;
    steps++;
    if(cur.phase==="combat"){
      if(policy===0) attack();
      else if(policy===1){ (steps%3===0)?defend():attack(); }
      else if(policy===2){ (cur.items.length&&steps%4===1)?useItem():attack(); }
      else { (steps%2===0)?attack():tryFlee(); }
    } else { proceed(); }
  }
  const cur=getRun();
  assert(cur.phase==="dead"||cur.phase==="won", "run terminated (won/dead), not soft-locked; steps="+steps);
  return {won:cur.phase==="won",steps,depth:cur.depth};
}

let wins=0, deaths=0, runsPlayed=0; const deathDepths=[];
for(let cls=0;cls<4;cls++){
  for(let seed=1;seed<=40;seed++){
    for(let policy=0;policy<4;policy++){
      const r=playRun(seed,cls,policy);
      runsPlayed++;
      if(r.won)wins++; else { deaths++; deathDepths.push(r.depth); }
    }
  }
}
const avgDepth=(deathDepths.reduce((a,b)=>a+b,0)/deathDepths.length).toFixed(1);
console.log("1. termination: "+runsPlayed+" runs, "+wins+" wins, "+deaths+" deaths, 0 soft-locks (avg death floor "+avgDepth+")");

// --- 2. determinism: same seed+policy -> identical final state ---
function fp(seed,cls,policy){
  playRun(seed,cls,policy);
  const r=getRun();
  return JSON.stringify({won:r.phase==="won",hp:r.hp,atk:r.atk,def:r.def,maxHp:r.maxHp,poison:r.poison,flee:r.flee,items:r.items,log:r.log.map(e=>e.t)});
}
assert(fp(42,0,0)===fp(42,0,0), "same seed+policy is deterministic");
assert(fp(42,0,0)!==fp(43,0,0), "different seeds diverge");
console.log("2. determinism: OK");

// --- 3. mid-run save/resume round-trip ---
function resumeTest(seed){
  newRun(seed,0);
  for(let i=0;i<3;i++){
    const cur=getRun(); if(["dead","won"].includes(cur.phase))break;
    if(cur.phase==="combat")attack(); else proceed();
  }
  const raw=localStorage.getItem("obd_run");
  assert(raw!==null, "mid-run autosave exists");
  const saved=loadSavedRun();
  assert(saved!==null, "valid save accepted by loadSavedRun");
  setRun(JSON.parse(raw));
  const r=getRun();
  if(r.depth===0&&r.nodeIdx===0&&!r.combat){ enterNode(); saveRun(); }
  let steps=0;
  while(steps<600){
    const cur=getRun(); if(cur.phase==="dead"||cur.phase==="won")break;
    steps++; if(cur.phase==="combat")attack(); else proceed();
  }
  assert(["dead","won"].includes(getRun().phase), "resumed run completes (seed "+seed+")");
}
resumeTest(7); resumeTest(123); resumeTest(2026);
console.log("3. resume round-trip: OK");

// --- 4. pre-fix broken save (depth 0, floor 1 never entered) is repaired ---
newRun(777,0);
const rawP=JSON.parse(localStorage.getItem("obd_run"));
rawP.depth=0; rawP.nodeIdx=0; rawP.combat=null; rawP.phase="travel";
localStorage.setItem("obd_run",JSON.stringify(rawP));
const fixed=loadSavedRun();
assert(fixed!==null, "pre-fix save shape accepted");
setRun(fixed);
if(getRun().depth===0&&getRun().nodeIdx===0&&!getRun().combat){ enterNode(); saveRun(); }
assert(getRun().depth===1, "repair enters floor 1");
assert(!["dead","won"].includes(getRun().phase), "repaired run is playable");
console.log("4. pre-fix save repair: OK");

// --- 5. malformed saves rejected (game-04 class defense) ---
localStorage.setItem("obd_run", JSON.stringify({nodes:"junk",phase:"travel"}));
assert(loadSavedRun()===null, "malformed save rejected");
localStorage.setItem("obd_run", JSON.stringify({nodes:new Array(14).fill({type:"combat"}),phase:"travel",depth:1,hp:10,maxHp:10,cls:99}));
assert(loadSavedRun()===null, "out-of-range class rejected");
localStorage.setItem("obd_run", JSON.stringify({nodes:new Array(14).fill({type:"combat"}),phase:"dead",depth:3,hp:0,maxHp:10,cls:0}));
assert(loadSavedRun()===null, "dead save rejected");
localStorage.setItem("obd_run", "{{{not json");
assert(loadSavedRun()===null, "unparseable save rejected");
console.log("5. malformed-save rejection: OK");

// --- 6. death path: end screen, save removed, render/keys inert ---
function deathTest(){
  newRun(5,1);
  let guard=0;
  while(getRun().phase!=="combat"&&guard++<20){
    const cur=getRun(); if(["dead","won"].includes(cur.phase))break;
    proceed();
  }
  assert(getRun().phase==="combat", "reached a combat floor");
  getRun().hp=1;
  enemyAct();
  assert(getRun().phase==="dead", "enemy hit kills at hp 1");
  assert(!screens.end.classList.contains("hidden"), "end screen shown on death");
  assert(screens.run.classList.contains("hidden"), "run screen hidden on death");
  assert(localStorage.getItem("obd_run")===null, "save removed on death");
  render(); // must be inert, not crash
  __KEYS[0]({key:" ",repeat:false,preventDefault(){}});
  assert(["dead","won"].includes(getRun().phase), "keyboard inert after death");
  // defend/useItem/tryFlee after death must not throw or repaint
  defend(); useItem();
  assert(["dead","won"].includes(getRun().phase), "combat actions inert after death");
}
deathTest();
console.log("6. death path: OK");

// --- 7. bomb on a finished combat is useless (no re-triggered winCombat) ---
function bombCorpseTest(){
  newRun(11,3); // Alchemist
  let guard=0;
  while(getRun().phase!=="combat"&&guard++<20){
    const cur=getRun(); if(["dead","won"].includes(cur.phase))break;
    proceed();
  }
  assert(getRun().phase==="combat", "in combat");
  const r=getRun();
  r.items.push("bomb","bomb","bomb");
  let g=0;
  while(getRun().phase==="combat"&&g++<40){ useItem(); }
  assert(getRun().phase!=="combat"||getRun().combat.over, "combat ended via bombs");
  r.items.push("bomb");
  useItem();
  const last=getRun().log[getRun().log.length-1];
  assert(/uselessly/.test(last.t), "post-combat bomb logs 'uselessly' as last line");
}
bombCorpseTest();
console.log("7. bomb-on-corpse: OK");

// --- 8. poison ticks on item turns ---
function poisonItemTest(){
  newRun(13,0);
  let guard=0;
  while(getRun().phase!=="combat"&&guard++<20){
    const cur=getRun(); if(["dead","won"].includes(cur.phase))break;
    proceed();
  }
  assert(getRun().phase==="combat", "in combat");
  const r=getRun();
  // direct: tickPoison pure behavior (deterministic)
  r.hp=r.maxHp; r.poison=3;
  tickPoison();
  assert(r.poison===2 && r.hp===r.maxHp-3, "tickPoison damages and decrements");
  // item turn ticks poison (only assert strict when foe can't re-poison)
  if(!r.combat.poison){
    r.items.push("potion");
    const p0=r.poison;
    useItem();
    assert(r.poison===p0-1, "poison ticked on item turn");
  }
}
poisonItemTest();
console.log("8. poison-on-item: OK");

// --- 9. boss floor: flee blocked, message rendered, win ends the run ---
function bossFleeTest(){
  newRun(17,0); // Warrior
  let guard=0;
  while(getRun().nodeIdx<13&&guard++<80){
    const cur=getRun(); if(["dead","won"].includes(cur.phase))break;
    getRun().hp=getRun().maxHp; // survive the walk
    if(cur.phase==="combat")attack(); else proceed();
  }
  assert(getRun().phase==="combat"&&getRun().nodeIdx===13, "reached boss floor");
  tryFlee();
  assert(getRun().phase==="combat", "flee blocked on boss floor");
  assert(/cannot flee/.test(getRun().log[getRun().log.length-1].t), "boss-flee message logged as last line");
  let g=0;
  while(getRun().phase==="combat"&&g++<80){ getRun().hp=getRun().maxHp; attack(); }
  assert(getRun().phase==="travel", "boss defeated");
  proceed(); // boss is the last node -> ends the run
  assert(getRun().phase==="won", "run won after boss");
  assert(!screens.end.classList.contains("hidden"), "end screen shown on win");
  assert(localStorage.getItem("obd_run")===null, "save removed on win");
}
bossFleeTest();
console.log("9. boss flee-block + win: OK");

// --- 10. keyboard controls drive combat; on-floor actions work ---
function keyTest(){
  newRun(19,0); show("run"); // mirror real flow: class-card click shows the run screen
  let guard=0;
  while(getRun().phase!=="combat"&&guard++<20){
    const cur=getRun(); if(["dead","won"].includes(cur.phase))break;
    proceed();
  }
  assert(getRun().phase==="combat", "in combat");
  // defend first (foe survives any foe, so this mapping is testable regardless of foe HP)
  const n0=getRun().log.length;
  __KEYS[0]({key:"d",repeat:false,preventDefault(){}}); // D = defend
  assert(getRun().log.slice(n0).some(e=>/guard/.test(e.t)), "D defends");
  const hp0=getRun().combat.hp;
  __KEYS[0]({key:" ",repeat:false,preventDefault(){}}); // Space = attack
  assert(getRun().phase!=="combat"||getRun().combat.hp<hp0, "Space attacks");
  console.log("10. keyboard controls: OK");
}
keyTest();

// --- 11. winnability probe: strong play should be able to win ---
// Items are FIFO (useItem shifts items[0]) — the policy can only decide WHETHER
// to use the front item, never which one. Defend is survival-only (a defended
// hit still lands if atk-def-block >= hp). Flee is once-per-combat, near-death only.
const bossEntries=[];
function smartPlay(seed,cls){
  newRun(seed,cls);
  let steps=0, fledThisCombat=false, lastCombat=null, lastDepth=-1, lastIdx=-1, stall=0, bossLogged=false;
  while(steps<800){
    const cur=getRun();
    if(cur.phase==="dead"||cur.phase==="won")break;
    steps++;
    if(cur.phase==="combat"&&cur.combat&&cur.combat.boss&&!bossLogged){
      bossLogged=true;
      bossEntries.push({hp:cur.hp,maxHp:cur.maxHp,atk:cur.atk,def:cur.def,
        items:cur.items.slice(),poison:cur.poison,bossHp:cur.combat.hp,bossAtk:cur.combat.atk});
    }
    if(cur.depth!==lastDepth||cur.nodeIdx!==lastIdx){ stall=0; lastDepth=cur.depth; lastIdx=cur.nodeIdx; }
    else if(++stall>60){ assert(false,"probe stalled on floor "+cur.depth); }
    if(cur.phase==="combat"){
      const c=cur.combat;
      if(c!==lastCombat){ lastCombat=c; fledThisCombat=false; } // new combat object = new fight
      const raw=Math.max(1,c.atk-cur.def);            // damage if I act and it hits me
      const blocked=Math.max(1,c.atk-cur.def-cur.block); // damage if I defend
      const danger=cur.hp<=raw+cur.poison;           // poison ticks before the foe's hit
      const minHit=Math.max(1,totalAtk()-c.armor-2); // worst-case attack damage
      const killNow=minHit>=c.hp;                    // attack certainly kills -> no hit taken
      const it=cur.items.length?cur.items[0]:null;
      if(killNow){ attack(); continue; }             // free kill, never take a hit
      if(danger){
        // one hit from death: heal > block > kill-or-die attack > flee
        if(it==="potion"){ useItem(); continue; }
        if(cur.hp>blocked){ defend(); continue; }
        if(!c.boss&&!fledThisCombat){ fledThisCombat=true; tryFlee(); continue; }
        attack(); continue;                          // kill-or-die (survive if it lands)
      }
      // safe for now: spend items to shorten the fight, else attack
      if(it==="bomb"&&c.hp>=10){ useItem(); continue; }
      if(it==="tonic"&&(c.boss||c.hp>=16)){ useItem(); continue; }
      attack();
    } else {
      // travel: proceed; only drink when very low (free heal, no enemy to hit back)
      if(cur.items.length&&cur.items[0]==="potion"&&cur.hp<=cur.maxHp*0.25) useItem();
      else proceed();
    }
    // reset the once-per-combat flee flag whenever we're not in combat
    if(getRun().phase!=="combat")fledThisCombat=false;
  }
  const cur=getRun();
  assert(["dead","won"].includes(cur.phase),"probe run terminates");
  return cur.phase==="won";
}
let smartWins=0; const perCls=[0,0,0,0]; const smartDepths=[]; const reachedBoss=[];
for(let cls=0;cls<4;cls++) for(let seed=100;seed<140;seed++){
  const won=smartPlay(seed,cls);
  if(won){ smartWins++; perCls[cls]++; } else { smartDepths.push(getRun().depth); if(getRun().depth>=14) reachedBoss.push(getRun().depth); }
}
const avgS=smartDepths.length?smartDepths.reduce((a,b)=>a+b,0)/smartDepths.length:0;
const hist={}; for(const d of smartDepths) hist[d]=(hist[d]||0)+1;
console.log("11. winnability (strong play): "+smartWins+"/160 runs won, per class: "+perCls.join("/")+", avg death floor "+avgS.toFixed(1));
console.log("11d. death-floor histogram: "+JSON.stringify(hist)+"  reached floor>=14 but died: "+reachedBoss.length);
// state at boss entry — is poison carried across floors draining players?
const be=bossEntries;
const avg=(a)=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):"n/a";
const hpF=be.map(e=>e.hp), poiF=be.map(e=>e.poison), itmF=be.map(e=>e.items.length);
console.log("11e. boss-entry state (n="+be.length+"): avg hp "+avg(hpF)+"/maxHp "+avg(be.map(e=>e.maxHp))
  +", avg poison "+avg(poiF)+", avg items "+avg(itmF)
  +", poison>=3: "+be.filter(e=>e.poison>=3).length+", no items: "+be.filter(e=>!e.items.length).length
  +", hp<=bossAtk(9): "+be.filter(e=>e.hp<=9).length);
const winners=be.filter(e=>e.hp>=20&&e.poison<=2).length;
console.log("11f. boss-entry 'winnable-looking' (hp>=20 && poison<=2): "+winners+"/"+be.length);
// diagnostic: same seeds as termination test (1-40), smart vs basic
let smartWin2=0, basicWin2=0; const sd2=[];
for(let cls=0;cls<4;cls++) for(let seed=1;seed<=40;seed++){
  if(smartPlay(seed,cls)) smartWin2++;
  const r=playRun(seed,cls,0); if(r.won)basicWin2++; else sd2.push(r.depth);
}
console.log("11b. diag seeds 1-40: smart "+smartWin2+"/160, basic "+basicWin2+"/160, avg death floor smart-side n/a basic "+(sd2.reduce((a,b)=>a+b,0)/sd2.length).toFixed(1));

console.log("ALL DRIVER TESTS PASSED");