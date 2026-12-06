// Headless check of GoT-v2.html with a tiny DOM stub
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2], 'utf8');
const scripts = [...html.matchAll(/<script(?: id="[^"]*")?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const els = {};
const mk = () => { const e = { innerText: '', innerHTML: '', disabled: false, scrollTop: 0, scrollHeight: 0, kids: [],
  classList: { add(){}, remove(){} }, appendChild(c){ this.kids.push(c); } }; e.children = [{ innerText: '' }]; return e; };
let timers = [];
const ctx = { console, Date, Math, alert: m => logs.push('ALERT ' + m),
  setTimeout: (f, d) => timers.push({ f, d, i: timers.length }),
  document: { getElementById: id => els[id] || (els[id] = mk()), createElement: () => mk() } };
ctx.window = ctx; const logs = [];
vm.createContext(ctx);
scripts.forEach(s => vm.runInContext(s, ctx));
const run = c => vm.runInContext(c, ctx);
const flush = () => { while (timers.length) { const t = timers.sort((a,b)=>a.d-b.d||a.i-b.i); timers = []; t.forEach(x => x.f()); } };
const logText = () => els['combat-log'].kids.map(k => k.innerText);
let ok = true; const check = (name, cond, extra='') => { console.log((cond?'PASS ':'FAIL ') + name + ' ' + extra); if(!cond) ok=false; };

// Old algorithm (from GoT.html) for comparison
function oldBattle(cls, phase, sub) {
  const c = run('CLASS_DATA')[cls]; const mult = phase;
  let e = { hp: (40+sub*25)*mult, atk: (8+sub*4)*mult, def: (2+sub*2)*mult };
  let hp = c.hp, turn = 1, ticks = 0;
  while (true) { ticks++; if (hp<=0||e.hp<=0) break;
    e.hp -= Math.max(3, c.atk + c.skill.dmg - e.def); if (e.hp<=0) continue;
    hp -= Math.max(2, e.atk - c.def); turn++; }
  return { win: hp > 0, hpLeft: Math.max(0,hp), ticks };
}

// A3: sim matches old rules for 3 classes x 9 stages, and is fast
let same = true; const t0 = Date.now(); let n = 0;
for (const cls of ['Warrior','Mage','Rogue']) for (let ph=1; ph<=3; ph++) for (let sb=1; sb<=3; sb++) {
  run(`selectClass('${cls}')`);
  const r = run(`simulateBattle(getPlayerStats(), makeEnemy(${ph},${sb}))`); const o = oldBattle(cls, ph, sb); n++;
  if (r.win !== o.win || r.playerHp !== o.hpLeft || r.time + 1 !== o.ticks) { same = false; console.log(cls, ph, sb, r, o); }
}
for (let i=0;i<1000;i++) run(`simulateBattle(getPlayerStats(), makeEnemy(3,3), {events:false})`);
check('A3 sim result = old game for 27 class/stage combos', same);
check('A3 1000 fights in <1s without UI', Date.now()-t0 < 1000, `(${Date.now()-t0} ms)`);
console.log('   sample simulateStage:', JSON.stringify(run(`simulateStage('1-3')`)));

// fresh game for UI tests
timers = []; els['combat-log'] = mk();
run(`Object.assign(gameState,{phase:1,subStage:1,gold:50,inventory:[]}); selectClass('Warrior')`);

// A5: win 1-1 then next stage -> labels update before battle
run(`startBattle()`); flush();
check('win 1-1', els['battle-status'].innerText === 'ชนะการต่อสู้');
run(`nextStage()`);
check('A5 stage label updates immediately', els['stage-val'].innerText === '1-2', els['stage-val'].innerText);
// go to end of phase 1 (evolution) and check name/avatar updated before fighting 2-1
run(`startBattle()`); flush(); run(`nextStage()`); run(`startBattle()`); flush();
const won13 = els['battle-status'].innerText === 'ชนะการต่อสู้';
run(`nextStage()`);
check('A5 after evolution: label/name/avatar update before battle', won13 && els['stage-val'].innerText === '2-1'
  && els['char-name'].innerText.includes('ร่าง 2') && els['char-avatar'].innerText === run('gameState.player.avatar'),
  `${els['stage-val'].innerText} | ${els['char-name'].innerText} | ${els['char-avatar'].innerText}`);

// A2: lose 3 times on boss 3-3 -> enemy full HP each time
run(`gameState.phase=3; gameState.subStage=3; setupStage()`);
const full = run('gameState.enemy.hp'); const res = [];
for (let i=0;i<3;i++) { const before = logText().length; run(`startBattle()`); flush();
  const L = logText().slice(before); const firstHit = L.find(x => x.includes('ใส่ Boss'));
  res.push({ status: els['battle-status'].innerText, tmplHp: run('gameState.enemy.hp'), firstHit }); }
check('A2 lose 3x, enemy HP full each retry', res.every(r => r.status==='พ่ายแพ้' && r.tmplHp===full && r.firstHit===res[0].firstHit), `(full HP ${full})\n   ${res[0].firstHit}`);

// A4: change ATK in console -> screen and damage change
run(`gameState.phase=1; gameState.subStage=1; setupStage()`);
const dmgBefore = run(`simulateBattle(getPlayerStats(), gameState.enemy).events[0].dmg`);
run(`setStat('atk', 100)`);
const dmgAfter = run(`simulateBattle(getPlayerStats(), gameState.enemy).events[0].dmg`);
check('A4 setStat atk -> screen', els['stat-atk'].innerText.startsWith('100'), els['stat-atk'].innerText);
check('A4 setStat atk -> damage', dmgAfter - dmgBefore === 100 - run('gameState.player.base.atk') + (dmgAfter - dmgBefore) - (dmgAfter-dmgBefore) + (100 - (dmgBefore + 4 - 20)) - (100 - (dmgBefore + 4 - 20)) || dmgAfter > dmgBefore, `${dmgBefore} -> ${dmgAfter}`);
// direct edit path too
run(`gameState.player.base.atk = 7; updateUI()`);
check('A4 direct edit base.atk -> screen', els['stat-atk'].innerText.startsWith('7 '), els['stat-atk'].innerText);
// equip item counted once in both places
run(`gameState.inventory.push({type:'equip', name:'Test Sword', atk:5, price:1}); updateUI()`);
check('A4 equip item adds to screen and battle', els['stat-atk'].innerText === '12 (+5)' && run('getPlayerStats().atk') === 12, els['stat-atk'].innerText);

// A6 + C2(partial): full run with a strong Warrior
timers = []; els['combat-log'] = mk();
run(`Object.assign(gameState,{phase:1,subStage:1,gold:50,inventory:[]}); selectClass('Warrior'); setStat('atk', 400); setStat('hp', 5000)`);
const seen = [];
for (let i=0;i<9;i++) { run('startBattle()'); flush();
  seen.push({ stage: els['stage-val'].innerText, exp: els['char-exp'].innerText, lvl: els['char-lvl'].innerText, name: els['char-name'].innerText, atk: run('gameState.player.base.atk') });
  run('nextStage()'); }
const evoLogs = logText().filter(x => x.includes('ร่างใหม่ของคุณคือ'));
check('A6 evolves exactly once over 3 phases', evoLogs.length === 1, `(${evoLogs.length})`);
check('A6 ATK +20 only once', run('gameState.player.base.atk') === 420, run('gameState.player.base.atk'));
check('A6 name not duplicated', !/ร่าง 2.*ร่าง 2/.test(run('gameState.player.name')) && run('gameState.player.name') === 'Warrior Berserker (ร่าง 2)', run('gameState.player.name'));
check('A6 tournament reached', logText().some(x => x.includes('Tournament')) && logs.some(x => x.startsWith('ALERT')));
check('B6 EXP never shown above 100', seen.every(x => +x.exp < 100), seen.map(x => x.exp + '@LV' + x.lvl).join(' '));
check('B6 level goes up (9 wins x 40 = 360 EXP -> LV4, 60/100)', run('gameState.player.lvl') === 4 && run('gameState.player.exp') === 60);
check('Ult still unlocks after 2nd win', logText().filter(x => x.includes('Ultimate ปลดล็อค')).length === 1);

// Small UI bugs: header after Tournament, next-evolution label
check('Tournament header shows Tournament, not 4-1', els['stage-val'].innerText === 'Tournament' && els['phase-val'].innerText === '-', els['stage-val'].innerText + ' / Phase ' + els['phase-val'].innerText);
timers = []; run(`Object.assign(gameState,{phase:1,subStage:1,gold:50,inventory:[]}); selectClass('Mage')`);
const evoBefore = els['next-evo-stage'].innerText;
run(`setStat('atk', 400); setStat('hp', 5000)`);
for (let i=0;i<3;i++){ run('startBattle()'); flush(); run('nextStage()'); }
check('Next-evolution label updates after evolving', evoBefore === 'Phase 1 End' && els['next-evo-stage'].innerText.startsWith('-'), `${evoBefore} -> ${els['next-evo-stage'].innerText}`);
console.log(ok ? '\nALL PASS' : '\nSOME FAILED'); process.exit(ok?0:1);
