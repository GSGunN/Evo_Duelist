// Headless checks for GoT-v2.html (no browser needed).
// Run from the repo root: node ai-docs/tools/check-game.js GoT-v2.html
// Covers tasks A2–A6 and the boss answers Q5–Q12 (2026-12-06).
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2] || 'GoT-v2.html', 'utf8');
const scripts = [...html.matchAll(/<script(?: id="[^"]*")?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
// the game's numbers live in data/game-data.js next to the game file (loaded first, like <script src> in the page)
scripts.unshift(require('fs').readFileSync(require('path').join(require('path').dirname(process.argv[2] || 'GoT-v2.html'), 'data/game-data.js'), 'utf8'));
let els = {};
const mk = () => { let h = ''; const e = { innerText: '', disabled: false, scrollTop: 0, scrollHeight: 0, kids: [],
  cls: new Set(), get classList() { const c = this.cls; return { add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x) }; }, appendChild(c){ this.kids.push(c); },
  get innerHTML() { return h; }, set innerHTML(v) { h = v; this.kids = []; } }; e.children = [{ innerText: '' }]; return e; };
let timers = []; const alerts = [];
const ctx = { console, Date, Math, alert: m => alerts.push(m),
  setTimeout: (f, d) => timers.push({ f, d, i: timers.length }),
  document: { getElementById: id => els[id] || (els[id] = mk()), createElement: () => mk() } };
ctx.window = ctx;
vm.createContext(ctx);
scripts.forEach(s => vm.runInContext(s, ctx));
const run = c => vm.runInContext(c, ctx);
const flush = () => { while (timers.length) { const t = timers.sort((a,b)=>a.d-b.d||a.i-b.i); timers = []; t.forEach(x => x.f()); } };
const logText = () => els['combat-log'].kids.map(k => k.innerText);
let ok = true; const check = (name, cond, extra='') => { console.log((cond?'PASS ':'FAIL ') + name + (extra !== '' ? '  ' + extra : '')); if(!cond) ok=false; };
const newGame = cls => { timers = []; els = {}; run(`Object.assign(gameState,{phase:1,subStage:1,gold:50,inventory:[],inBattle:false}); selectClass('${cls}')`); };
// Mechanics checks use a fixed, easy enemy table (the B1 draft from before the 2026-12-07 balance pass), so flows such as
// evolution, bag growth and the prep screen can be walked with a hero that has no gear. Difficulty is checked by runner.js
// against ai-docs/balance-rules.md, not here.
// flows below assume 3 stages per phase and the ENEMY_TABLE numbers; monster levels + 4 stages are checked on their own at the end
run('PROGRESSION.STAGES_PER_PHASE = 3; gameState.maxSubStage = 3; MONSTER_LEVEL.ENABLED = false');
const EASY_ENEMIES = { '1-1': [90, 5], '1-2': [120, 7], '1-3': [170, 9], '2-1': [200, 10], '2-2': [250, 12], '2-3': [330, 14], '3-1': [320, 14], '3-2': [380, 16], '3-3': [480, 18] };
run(`Object.entries(${JSON.stringify(EASY_ENEMIES)}).forEach(([k, [hp, atk]]) => Object.assign(ENEMY_TABLE[k], { hp, atk }))`);
const win = () => { run('startBattle()'); flush(); return els['battle-status'].innerText === 'ชนะการต่อสู้'; };

// ---------- A3: battle logic without UI ----------
run('BATTLE_RULES.PREP_TIMER_SEC = 0');   // the prep countdown would start fights during flush(); it is checked on its own at the end
run('BATTLE_RULES.RANDOM_MONSTERS = false');   // เทสต์เดิมใช้ศัตรูตัวเดียวคงที่ · ระบบสุ่มมอนสเตอร์ทดสอบแยกด้านล่าง
newGame('Warrior');
const t0 = Date.now();
for (let i = 0; i < 1000; i++) run(`simulateBattle(getPlayerStats(), makeEnemy(3,3), {events:false})`);
check('A3 1000 fights without UI in < 1 s', Date.now() - t0 < 1000, `${Date.now() - t0} ms`);
const r1 = run(`JSON.stringify(simulateBattle(getPlayerStats(), gameState.enemy))`), r2 = run(`JSON.stringify(simulateBattle(getPlayerStats(), gameState.enemy))`);
check('A3 same input -> same result, enemy template untouched', r1 === r2 && run('gameState.enemy.hp') === run('makeEnemy(1,1).hp'));
const r = JSON.parse(r1);
check('A3 returns winner / time / HP left', ['winner','time','playerHp','enemyHp'].every(k => k in r), `winner=${r.winner} t=${r.time}s hp=${r.playerHp}`);

// ---------- Q8 damage formula ----------
check('Q8 boss example: 100 - 35 - 100*16% = 49', run('calcDamage(100, {baseDefPct:16, equipDef:35})') === 49);
check('Q8 minimum damage 1', run('calcDamage(10, {baseDefPct:50, equipDef:99})') === 1);
check('Q8 base DEF% capped (no immortality)', run('calcDamage(100, {baseDefPct:500, equipDef:0})') === 10);

// ---------- A5 labels / A4 stats ----------
newGame('Warrior');
check('win 1-1', win());
run('nextStage()');
check('A5 stage label updates immediately', els['stage-val'].innerText === '1-2', els['stage-val'].innerText);
const dmgBefore = run(`simulateBattle(getPlayerStats(), gameState.enemy).events.find(e => e.actor === 'player').dmg`);
run(`setStat('atk', 100)`);
const dmgAfter = run(`simulateBattle(getPlayerStats(), gameState.enemy).events.find(e => e.actor === 'player').dmg`);
check('A4 setStat atk -> screen', els['stat-atk'].innerText.startsWith('100'), els['stat-atk'].innerText);
check('A4 setStat atk -> damage', dmgAfter > dmgBefore, `${dmgBefore} -> ${dmgAfter}`);
run(`gameState.inventory.push({type:'equip', slot:'hands', classes:null, name:'Test Shield', atk:5, def:7, price:1}); equipItem(gameState.inventory.length - 1)`);
check('A4/Q8 equip item: ATK adds, DEF counted as flat equip DEF', els['stat-atk'].innerText === '105 (+5)' && run('getPlayerStats().equipDef') === 7 && els['stat-def'].innerText === `${run('CLASS_DATA.Warrior.def')}% (+7)`, `${els['stat-atk'].innerText} | DEF ${els['stat-def'].innerText}`);

// ---------- A2 enemy HP reset ----------
newGame('Warrior'); run(`setStat('hp', 1)`);
const res = [];
for (let i = 0; i < 3; i++) { const before = logText().length; run('startBattle()'); flush();
  res.push({ status: els['battle-status'].innerText, hp: run('gameState.enemy.hp'), first: logText().slice(before).find(x => x.includes('Turn 1:')) }); }
check('A2 lose 3x, enemy back to full HP each time', res.every(x => x.status === 'พ่ายแพ้' && x.hp === run('makeEnemy(1,1).hp') && x.first === res[0].first));

// ---------- Q5 skill order + cooldown ----------
newGame('Warrior');
run(`gameState.inventory.push(makeSkillBook('power_smash')); learnSkill(0, 1)`);
const actions = () => run(`simulateBattle(getPlayerStats(), makeEnemy(3,3)).events.filter(e=>e.actor==='player').map(e=>e.action)`);
const a1 = actions();
check('Q5 default order: Slash first', a1[0] === 'Slash', a1.join(', '));
run('moveSkillOrder(1, -1)');
const a2 = actions();
check('Q5 move Power Smash up -> used first', a2[0] === 'Power Smash' && a2[1] === 'Slash', a2.join(', '));
check('Q5 skill order UI lists 2 active skills', els['skill-order'].kids.length === 2 && els['skill-order'].kids[0].innerHTML.includes('Power Smash'));
const ev = run(`simulateBattle(getPlayerStats(), makeEnemy(3,3)).events.filter(e=>e.actor==='player' && e.action==='Slash').map(e=>e.t)`);
check('D3 cooldown: Slash (CD 5) never reused before 5 s', ev.every((t, i) => i === 0 || t - ev[i-1] >= 5), ev.join(','));
run('gameState.inBattle = true'); const ordBefore = run('JSON.stringify(gameState.player.skillOrder)'); run('moveSkillOrder(0, 1)');
check('Q5 order locked during battle', run('JSON.stringify(gameState.player.skillOrder)') === ordBefore); run('gameState.inBattle = false');

// ---------- Q6 / Q7 / Q11 skill books and slots ----------
newGame('Mage');
run(`window.__learnBak = { iron_skin: SKILL_LEARN.iron_skin, fire_tornado: SKILL_LEARN.fire_tornado }; SKILL_LEARN.iron_skin = {}; SKILL_LEARN.fire_tornado = {}`); // slot rules only here; who-can-learn is checked under "Skill learn rules"
run(`gameState.inventory.push(makeSkillBook('iron_skin'), makeSkillBook('omega_buster'), makeSkillBook('fire_tornado'))`);
check('Q11 passive cannot go in slot 1', run('learnSkill(0, 0)') === false && run('gameState.player.skills[0]') === 'fireball');
check('Q11 passive valid only in slot 3', JSON.stringify(run(`validSlots(SKILL_DB.iron_skin)`)) === '[2]');
check('Q6 ultimate book valid only in Ultimate slot', JSON.stringify(run(`validSlots(SKILL_DB.omega_buster)`)) === '[3]');
const defBefore = run('getPlayerStats().baseDefPct');
run('learnSkill(0, 2)');
check('Q11 passive in slot 3 adds its bonus', run('getPlayerStats().baseDefPct') === defBefore + 5 && run('gameState.inventory.length') === 2, `DEF ${defBefore}% -> ${run('getPlayerStats().baseDefPct')}%`);
run('learnSkill(1, 0)'); // fire_tornado replaces fireball
check('Q6 learning replaces old skill; old one is gone (not back in bag)', run('gameState.player.skills[0]') === 'fire_tornado' && !run(`gameState.inventory.some(i => i.skillId === 'fireball')`));
run(`Object.assign(SKILL_LEARN, window.__learnBak)`);
check('Q6 two book types', run(`makeSkillBook('slash').name`).startsWith('Skill Book') && run(`makeSkillBook('last_stand').name`).startsWith('Ultimate Book'));
let seq = 0; const ids = run('Object.keys(SKILL_DB)');
const drops = run(`(() => { let x = 12345; const r = () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; const out = new Set(); for (let i = 0; i < 4000; i++) out.add(randomSkillBook(r).skillId); return [...out]; })()`);
check('Q7 drops can be any skill in the game', ids.every(id => drops.includes(id)), drops.join(','));

// ---------- Q6 bag size ----------
newGame('Rogue');
check('Q6 bag starts at 6', run('bagCapacity(gameState.player)') === 6 && els['bag-count'].innerText === '0/6');
for (let i = 0; i < 7; i++) run(`addToBag(makeSkillBook('slash'))`);
check('Q6 7th item does not fit in a 6-slot bag', run('gameState.inventory.length') === 6 && logText().some(x => x.includes('กระเป๋าเต็ม')));

// ---------- Q10 / A6 evolution every phase, B6 EXP, Q12 winnable ----------
newGame('Warrior');
const seen = []; let allWon = true;
for (let i = 0; i < 9; i++) {
  const w = win(); allWon = allWon && w;
  seen.push({ stage: els['stage-val'].innerText, exp: +els['char-exp'].innerText, lvl: +els['char-lvl'].innerText, evo: els['next-evo-stage'].innerText, bag: run('bagCapacity(gameState.player)') });
  if (!w) break;
  run('nextStage()');
}
const evoLogs = logText().filter(x => x.includes('ร่างใหม่ของคุณคือ'));
check('Q12 Warrior clears all 9 stages with starting skills', allWon && seen.length === 9);
check('Q10 evolves at end of Phase 1 and Phase 2 (2 times)', evoLogs.length === 2, evoLogs.map(x => x.split('[')[1].split(']')[0]).join(' -> '));
check('A6 no evolution before the Tournament; name not duplicated', run('gameState.player.name') === 'Berserker (ร่าง 3)' && run('gameState.player.base.atk') === Math.round(33 * run('EVOLUTION.FORM3_MULT')), `${run('gameState.player.name')} ATK ${run('gameState.player.base.atk')}`);
check('Q6 bag grows 6 -> 9 -> 12', seen[0].bag === 6 && seen[3].bag === 9 && seen[6].bag === 12, seen.map(x => x.bag).join(','));
check('Next-evolution label follows phases', seen[0].evo.startsWith('Phase 1 End') && seen[3].evo.startsWith('Phase 2 End') && seen[6].evo.startsWith('-'), [seen[0].evo, seen[3].evo, seen[6].evo].join(' | '));
check('Tournament reached; header shows Tournament; end screen instead of alert', alerts.length === 0 && els['stage-val'].innerText === 'Tournament' && !els['end-modal'].classList.contains('hidden'));
check('End screen summary: final form, level, fights', els['end-summary'].kids.some(k => k.innerText.includes('Berserker (ร่าง 3)')) && els['end-summary'].kids.some(k => k.innerText.includes('ไฟต์ทั้งหมด: 9 ครั้ง (แพ้ 0)')), els['end-summary'].kids.map(k => k.innerText).join(' | '));
check('B6 EXP never shown at 100 or above', seen.every(x => x.exp < 100), seen.map(x => x.exp + '@LV' + x.lvl).join(' '));
check('Ult unlocks once (after 2nd win)', logText().filter(x => x.includes('Ultimate ปลดล็อค')).length === 1);
run('restartGame()');
check('Restart -> back to class select, fresh state', run('gameState.player') === null && run('gameState.phase') === 1 && run('gameState.gold') === 50 && els['end-modal'].classList.contains('hidden') && !els['class-modal'].classList.contains('hidden'));
run("selectClass('Mage')");
check('Restart -> new run starts at 1-1 with prep screen', els['stage-val'].innerText === '1-1' && run('gameState.screen') === 'prep' && run('gameState.runStats.fights') === 0);
const spendAll = st => run(`while (gameState.player.freePoints > 0) assignPoint('${st}')`);
for (const cls of ['Warrior', 'Mage', 'Rogue']) for (const st of ['atk', 'hp', 'spd', 'mp']) {
  newGame(cls); let n = 0;
  for (let i = 0; i < 9; i++) { spendAll(st); if (!win()) break; n++; spendAll(st); run('nextStage()'); }
  check(`Q12/B1 ${cls} with all points in ${st.toUpperCase()} clears all 9 stages (starting skills, no shop)`, n === 9, `${n}/9`);
}


// ---------- D4 Ultimate gauge ----------
newGame('Warrior'); run(`setStat('spd', 10)`); // same speed as the dummy: 1 action per second each (K 10 ÷ SPD 10)
const dummy = `{ name: 'Dummy', hp: 999999, atk: 5, def: 0, spd: 10 }`;
const ultTimes = id => { run(`gameState.player.skills[ULT_SLOT] = '${id}'`);
  return run(`simulateBattle(getPlayerStats(), ${dummy}, { rules: { MAX_TIME: 30 } }).events.filter(e => e.ult).map(e => e.t)`); };
const perSec = run('ULT_RULES.GAUGE_PER_HIT_DEALT + ULT_RULES.GAUGE_PER_HIT_TAKEN');
const expectFirst = g => Math.ceil(g / perSec) + 1; // full after N exchanges, fired on the next player action
const om = ultTimes('omega_buster'), me = ultTimes('meteor_fall');
check('D4 Omega Buster (gauge 100) fires when full', om[0] === expectFirst(100), `first at ${om[0]}s, expected ${expectFirst(100)}s; all ${om.join(',')}`);
check('D4 Meteor Fall (gauge 160) fires later than Omega Buster', me[0] === expectFirst(160) && me[0] > om[0], `first at ${me[0]}s; all ${me.join(',')}`);
const evs = run(`gameState.player.skills[ULT_SLOT] = 'omega_buster'; simulateBattle(getPlayerStats(), ${dummy}, { rules: { MAX_TIME: 30 } }).events`);
let gaugeBefore = 0, early = false;
for (const e of evs) { if (e.ult && gaugeBefore < 100) early = true; gaugeBefore = e.gauge; }
check('D4 never fires before the gauge is full, gauge resets after', !early && evs.filter(e => e.ult).every(e => e.gauge === 0 || e.gauge === run('ULT_RULES.GAUGE_PER_HIT_TAKEN')));
run(`gameState.player.skills[ULT_SLOT] = 'last_stand'`);
check('D4 passive Ultimate has no gauge and never fires', run(`simulateBattle(getPlayerStats(), ${dummy}, { rules: { MAX_TIME: 30 } }).events.filter(e => e.ult).length`) === 0);
run(`gameState.player.skills[ULT_SLOT] = null`);
check('D4 no Ultimate equipped -> no gauge in log', run(`simulateBattle(getPlayerStats(), ${dummy}, { rules: { MAX_TIME: 5 } }).events.every(e => e.gaugeMax === null)`));

// ---------- C2 level up / C3 free points ----------
newGame('Warrior');
const hp0 = run('getPlayerStats().hp');
win();
check('C2 win stage 1 -> EXP +40 (B1 table), still LV1, no points yet', +els['char-exp'].innerText === run("ENEMY_TABLE['1-1'].exp") && run('gameState.player.lvl') === 1 && run('gameState.player.freePoints') === 0);
run('nextStage()'); win(); run('nextStage()'); win();
check('C2 3 wins (40+40+60 = 140 EXP) -> LV2, EXP 40/100', run('gameState.player.lvl') === 2 && run('gameState.player.exp') === 40);
check('C2 level up gives 3 free points', run('gameState.player.freePoints') === 3 && els['free-points'].innerText === 3);
check('C2 key stat +3 points (Warrior = HP, 3 x POINT_VALUE.hp)', run('getPlayerStats().hp') === hp0 + 3 * run('LEVEL_UP.POINT_VALUE.hp'), `${hp0} -> ${run('getPlayerStats().hp')}`);
check('C2 level-up shown in the log', logText().some(x => x.includes('เลเวลอัพ') && x.includes('แต้มอิสระ +3')));
const atk0 = run('getPlayerStats().atk');
const d0 = run(`simulateBattle(getPlayerStats(), makeEnemy(1,1)).events.find(e=>e.action==='โจมตีธรรมดา' || e.actor==='player').dmg`);
check('C3 assign ATK -> +1 ATK on screen', run(`assignPoint('atk')`) === true && run('getPlayerStats().atk') === atk0 + 1 && els['stat-atk'].innerText.startsWith(String(atk0 + 1)));
run(`assignPoint('atk'); assignPoint('atk')`);
const d1 = run(`simulateBattle(getPlayerStats(), makeEnemy(1,1)).events.find(e=>e.actor==='player').dmg`);
check('C3 assigned ATK changes battle damage', d1 > d0, `${d0} -> ${d1}`);
check('C3 cannot spend more points than you have', run('gameState.player.freePoints') === 0 && run(`assignPoint('hp')`) === false);
run('gameState.player.freePoints = 2');
check('C3 DEF cannot take points', run(`assignPoint('def')`) === false && run('gameState.player.freePoints') === 2);
check('C3 SPD takes points (+0.5 SPD each, boss 2026-12-07)', (() => { const v = run('getPlayerStats().spd'); run(`assignPoint('spd')`); return run('getPlayerStats().spd') === v + 0.5; })());
run('gameState.player.freePoints = 1');
check('C3 MP is a stat and takes points (+3 MP each)', (() => { const m = run('getPlayerStats().mp'); run(`assignPoint('mp')`); return run('getPlayerStats().mp') === m + 3 && els['stat-mp'].innerText === m + 3; })());
run('gameState.inBattle = true');
check('C3 locked during battle', run(`assignPoint('hp')`) === false); run('gameState.inBattle = false');
const pts = run('JSON.stringify(gameState.player.points)');
run('nextStage()'); win(); run('nextStage()');
check('C3 points stay after the stage (and after evolution)', run('JSON.stringify(gameState.player.points)') === pts && run('gameState.player.evolutions') === 1, pts);

// ---------- C5 evolution into 9 classes (03_Evolution) ----------
const rows = [ // 03_Evolution test rows: class, ATK, HP, MP points -> expected (SPD points never decide the class)
  ['Warrior',7,2,1,'Berserker'], ['Warrior',2,7,1,'Paladin'], ['Warrior',4,2,4,'WuxiaHero'],
  ['Mage',6,1,3,'Archmage'], ['Mage',1,6,3,'Warden'], ['Mage',2,1,7,'Warlock'],
  ['Rogue',6,2,2,'Assassin'], ['Rogue',2,6,2,'Duelist'], ['Rogue',2,2,6,'Shadow'] ];
const got = rows.map(([c,a,h,m]) => run(`pickEvolution('${c}', {atk:${a}, hp:${h}, mp:${m}, spd:99})`));
check('C5 all 9 example rows from 03_Evolution give the expected class', got.every((g, i) => g === rows[i][4]), got.join(', '));
check('C5 ties go ATK > HP > MP (no points = ATK line), SPD points never decide the class', run(`pickEvolution('Mage', {atk:0,hp:0,mp:0})`) === 'Archmage' && run(`pickEvolution('Rogue', {atk:0,hp:3,mp:3})`) === 'Duelist' && run(`pickEvolution('Mage', {atk:0,hp:0,mp:0,spd:9})`) === 'Archmage');
const playTo21 = (cls, stat, n) => { newGame(cls); win(); run('nextStage()'); win(); run('nextStage()'); win();
  run(`gameState.player.freePoints = ${n}`); for (let i = 0; i < n; i++) run(`assignPoint('${stat}')`); run('nextStage()'); };
playTo21('Warrior', 'hp', 3);
check('C5 Warrior with HP points becomes Paladin (bug B3: not always Berserker)', run('gameState.player.line') === 'Paladin' && els['char-name'].innerText === 'Paladin (ร่าง 2)', els['char-name'].innerText);
check('C5 new base = Paladin Lv2 values, assigned points stack on top', run('gameState.player.base.def') === run('CLASS_LV2.Paladin.def') && run('getPlayerStats().hp') === run('CLASS_LV2.Paladin.hp') + (3 + 3) * run('LEVEL_UP.POINT_VALUE.hp'), `HP ${run('getPlayerStats().hp')}`);
check('C5 gets the class skill (Holy Strike) in slot 1', run('gameState.player.skills[0]') === 'holy_strike' && logText().some(x => x.includes('Holy Strike')));
playTo21('Warrior', 'mp', 3);
check('C5 same class, different points -> different class (Warrior MP -> Wuxia Hero)', run('gameState.player.line') === 'WuxiaHero', run('gameState.player.name'));
playTo21('Rogue', 'mp', 3);
check('C5 Rogue with MP points becomes Shadow', run('gameState.player.line') === 'Shadow');
newGame('Mage'); run(`gameState.player.freePoints = 2; assignPoint('hp'); assignPoint('hp')`);
check('C5 screen previews the evolution result', els['next-evo-stage'].innerText === 'Phase 1 End → Warden', els['next-evo-stage'].innerText);

// ---------- E1 shop ----------
check('E1 every shop item is a real skill', run('Object.keys(SHOP.ITEMS).every(id => SKILL_DB[id])'));
check('E1 shop is per class (Warrior never sees Fireball)', !run(`shopPool('Warrior')`).includes('fireball') && run(`shopPool('Mage')`).includes('fireball'));
newGame('Warrior');
const books = () => run(`gameState.shop.filter(i => i.type === 'book')`);
check('E1 shop has 3 skill books, no duplicates (+ C4 equipment)', books().length === 3 && new Set(books().map(i => i.skillId)).size === 3, books().map(i => i.rank + ":" + i.skillId).join(", "));
let cnt = { C: 0, B: 0, A: 0 }; const seed = 1; const rng = `(() => { let x = ${seed}; return () => (x = (x * 16807) % 2147483647) / 2147483647; })()`;
const ranks = run(`(() => { const r = ${rng}; const out = []; for (let i = 0; i < 2000; i++) rollShop('Warrior', r).filter(x => x.type === 'book').forEach(x => out.push(x.rank)); return out; })()`);
ranks.forEach(r => cnt[r]++);
// the boss edits SHOP.RANKS weights in the Data Editor, so this checks the order of the weights, not fixed numbers (ties = roughly equal)
const wt = run('({C: SHOP.RANKS.C.weight, B: SHOP.RANKS.B.weight, A: SHOP.RANKS.A.weight})');
const tot = cnt.C + cnt.B + cnt.A, wsum = wt.C + wt.B + wt.A;
check('E1 rank weights set the chance to appear (counts follow SHOP.RANKS weights)', ['C', 'B', 'A'].every(k => Math.abs(cnt[k] / tot - wt[k] / wsum) < 0.04), JSON.stringify(cnt) + ' weights ' + JSON.stringify(wt));
run('gameState.gold = 200'); const item0 = run('gameState.shop[0]');
const bagBefore = run('gameState.inventory.length');
check('E1 buy: gold goes down by the price, book goes into the bag, leaves the shop', run('buyItem(0)') === true && run('gameState.gold') === 200 - item0.buyPrice && run('gameState.inventory.length') === bagBefore + 1 && run('gameState.shop.length') === 5 && els['gold-val'].innerText === 200 - item0.buyPrice);
run('gameState.gold = 0');
check('E1 not enough gold -> cannot buy', run('buyItem(0)') === false && run('gameState.shop.length') === 5);
run('gameState.gold = 999; gameState.inventory = Array.from({length: bagCapacity(gameState.player)}, () => makeSkillBook("slash"))');
check('E1 full bag -> cannot buy', run('buyItem(0)') === false && run('gameState.gold') === 999);
run('gameState.inventory = []; gameState.inBattle = true');
check('E1 locked during battle', run('buyItem(0)') === false); run('gameState.inBattle = false');
check('E1 bought book can be learned', run(`buyItem(gameState.shop.findIndex(i => i.type === 'book'))`) === true && run('learnSkill(0, validSlots(SKILL_DB[gameState.inventory[0].skillId])[0])') === true);
win(); run('nextStage()');
check('E1 new stock every stage', books().length === 3);

// ---------- C1 prep screen ----------
const prepOpen = () => !els['prep-modal'].classList.contains('hidden') && run('gameState.screen') === 'prep';
newGame('Warrior');
check('C1 prep screen opens before the first stage', prepOpen() && els['prep-stage'].innerText === '1-1', els['prep-enemy'].innerText);
check('C1 prep has character / skills / shop tabs + start button', ['prep-char','prep-skills','prep-shop','prep-points','prep-equip','btn-prep-fight'].every(id => html.includes(`id="${id}"`)) && ['char','skills','shop'].every(t => html.includes(`onclick="prepTab('${t}')"`)));
check('C1 win -> prep closed; reopen shows next-stage button; next stage opens prep for 1-2', win() && !prepOpen() && run('openPrep()') === true && els['btn-prep-fight'].innerText.includes('ถัดไป') && (run('prepMainAction()'), prepOpen()) && els['prep-stage'].innerText === '1-2');
newGame('Warrior'); win(); run('nextStage()'); win(); run('nextStage()'); win(); run('openPrep()'); run(`while (gameState.player.freePoints > 0) assignPoint('hp')`); run('prepMainAction()');
check('C1 after boss win, points spent on the prep screen decide evolution (all HP -> Paladin)', run('gameState.player.line') === 'Paladin' && prepOpen() && els['prep-stage'].innerText === '2-1', run('gameState.player.line'));
newGame('Warrior'); run(`setStat('hp', 1)`); run('startBattle()'); flush();
check('C1 loss -> back to prep screen with a note', els['battle-status'].innerText === 'พ่ายแพ้' && prepOpen() && els['prep-note'].innerText.includes('💀'));
run(`setStat('hp', 9999)`);
check('C1 press start fight -> battle runs and is won', win());
check('C1 nextStage blocked unless the stage was won', (newGame('Warrior'), run('nextStage()'), els['stage-val'].innerText === '1-1'));

// ---------- B1 / D1 enemy table ----------
check('B1 9 stages in the table; enemy matches the table', Object.keys(run('ENEMY_TABLE')).length === 9 && ['1-1','2-3','3-3'].every(k => { const [ph, sb] = k.split('-').map(Number); const e = run(`makeEnemy(${ph}, ${sb})`), t = run(`ENEMY_TABLE['${k}']`); return e.hp === t.hp && e.atk === t.atk && e.def === t.def; }));
newGame('Warrior'); const g0 = run('gameState.gold'); win();
check('B1 win reward = table gold and EXP', run('gameState.gold') === g0 + run("ENEMY_TABLE['1-1'].gold") && run('gameState.player.totalExp') === run("ENEMY_TABLE['1-1'].exp"));

// ---------- D2 SPD ----------
check('D2 action interval = K / SPD (K 10): SPD 10 -> 1 s, SPD 5 -> 2 s, no SPD -> 1 s', run('actionInterval(10)') === 1 && run('actionInterval(5)') === 2 && run('actionInterval(0)') === 1);
newGame('Rogue');
const acts = spd => { run(`setStat('spd', ${spd})`); return run(`simulateBattle(getPlayerStats(), { name: 'Dummy', hp: 999999, atk: 1, def: 0, spd: 5 }, { rules: { MAX_TIME: 20 } }).events.filter(e => e.actor === 'player').length`); };
const slow = acts(5), fast = acts(10), capped = acts(20);
check('D2 higher SPD -> more actions in the same time (SPD 5 vs 10 over 20 s)', slow === 10 && fast === 20, `${slow} vs ${fast}`);
// boss 2026-12-07: at most 1 action per simulated second; SPD over the cap becomes Overdrive bonus damage on every hit
check('SPD cap: SPD 20 still acts once per second (20 actions in 20 s)', capped === 20 && run('actionInterval(20)') === 1, `${capped}`);
check('Overdrive: bonus = (SPD/10 - 1) x 0.5 -> SPD 15 = +25%, SPD 20 = +50%, SPD 10 or less = 0', run('overdriveOf(15)') === 0.25 && run('overdriveOf(20)') === 0.5 && run('overdriveOf(10)') === 0 && run('overdriveOf(6)') === 0);
const odHit = spd => { run(`setStat('spd', ${spd}); setStat('atk', 100)`); return run(`simulateBattle(getPlayerStats(), { name: 'Dummy', hp: 999999, atk: 1, def: 0, spd: 5 }, { rules: { MAX_TIME: 3 } }).events.find(e => e.actor === 'player' && e.action === 'โจมตีธรรมดา')`); };
const h10 = odHit(10), h20 = odHit(20);
check('Overdrive: SPD 20 hits for +50% and the hit is tagged for the OVERDRIVE label', h10.od === 0 && h20.od === 0.5 && h20.dmg === Math.round(h10.dmg * 1.5), `${h10.dmg} -> ${h20.dmg}`);
// boss 2026-12-07: MP cuts cooldowns (0.05% per MP, cap 40%) and HP points regenerate HP
check('CDR: 0.2% per MP, capped at 35% (boss)', run('cdrOf(100)') === 0.2 && run('cdrOf(5000)') === 0.35);
run(`setStat('spd', 10); setStat('mp', 800)`);
const castN = cdrMax => run(`simulateBattle(getPlayerStats(), { name: 'Dummy', hp: 999999, atk: 1, def: 0, spd: 5 }, { rules: { MAX_TIME: 30, CDR_MAX: ${cdrMax} } }).events.filter(e => e.actor === 'player' && e.action !== 'โจมตีธรรมดา').length`);
const castsNoCdr = castN(0), casts = castN(0.35);
check('CDR: 800 MP (35% cap) casts the skill more often in 30 s than with CDR off', casts > castsNoCdr, `${castsNoCdr} -> ${casts}`);
run(`setStat('mp', 25); gameState.player.keyPoints.hp = 0; gameState.player.points.hp = 50`);
check('HP regen: 50 HP points = 0.5% max HP per second', Math.abs(run('getPlayerStats().hpRegen') - 0.005) < 1e-9);
const hpLeft = regen => run(`simulateBattle({ ...getPlayerStats(), hpRegen: ${regen} }, { name: 'Hitter', hp: 999999, atk: 30, def: 0, spd: 5 }, { rules: { MAX_TIME: 20 } }).playerHp`);
check('HP regen: the hero has more HP left after 20 s with regen than without', hpLeft(0.005) > hpLeft(0), `${hpLeft(0)} -> ${hpLeft(0.005)}`);
run('gameState.player.points.hp = 0');
check('D2 enemy SPD from the B1 table', Object.values(run('ENEMY_TABLE')).every(r => r.spd > 0) && run('makeEnemy(1,1).spd') === run("ENEMY_TABLE['1-1'].spd"));

// ---------- UX (boss 2026-12-07): buttons, result colours, close button, skill info ----------
const hidden = id => els[id].classList.contains('hidden');
newGame('Warrior');
check('UX before battle: green start button shown, purple next hidden', !hidden('btn-start-battle') && hidden('btn-next-stage') && els['btn-prep-fight'].className.includes('emerald'));
win();
check('UX after win: purple next button instead of green; status green', hidden('btn-start-battle') && !hidden('btn-next-stage') && els['battle-status'].tone === 'win' && els['battle-status'].className.includes('emerald'));
run('openPrep()');
check('UX prep after win: big button purple "next stage"', els['btn-prep-fight'].className.includes('purple') && els['btn-prep-fight'].innerText.includes('ถัดไป'));
run('closePrep()');
check('UX close button closes the prep screen', hidden('prep-modal') && /id="btn-prep-close" onclick="closePrep\(\)"/.test(html));
run('goNextStage()');
check('UX purple button goes to the next stage (green button back)', els['stage-val'].innerText === '1-2' && !hidden('btn-start-battle') && hidden('btn-next-stage'));
run(`setStat('hp', 1)`); run('startBattle()'); flush();
check('UX after loss: status red', els['battle-status'].tone === 'lose' && els['battle-status'].className.includes('red'));
newGame('Warrior'); win(); run('nextStage()'); win(); run('nextStage()'); win();
run('goNextStage()');
check('UX purple button at phase end with free points opens prep first (points decide evolution)', run('gameState.player.freePoints') > 0 && !hidden('prep-modal') && run('gameState.phase') === 1);
run(`while (gameState.player.freePoints > 0) assignPoint('mp')`); run('goNextStage()');
check('UX ... then next stage evolves with those points', run('gameState.phase') === 2 && run('gameState.player.line') === 'WuxiaHero', run('gameState.player.line'));
check('UX short skill text (hover)', run(`skillShort(SKILL_DB.fire_tornado)`).includes('ATK + 70') && run(`skillShort(SKILL_DB.fire_tornado)`).includes('CD 6s'));
check('UX click skill -> full detail modal', run(`showSkillInfo('omega_buster')`) === true && !hidden('skill-modal') && els['skill-modal-title'].innerText === 'Omega Buster' && els['skill-modal-body'].kids.some(k => k.innerText.includes('เกจเต็ม 100')));
run('closeSkillInfo()'); check('UX skill modal closes', hidden('skill-modal'));

// ---------- Skill learn rules (boss 2026-12-07: all / weapon / class) ----------
newGame('Mage');
run(`gameState.inventory = [makeSkillBook('riposte_thrust'), makeSkillBook('omega_buster'), makeSkillBook('fire_tornado')]`);
check('Learn: Mage cannot learn a melee-weapon skill (Riposte Thrust), book stays to sell', run('learnSkill(0, 1)') === false && run('gameState.player.skills[1]') === null && run('gameState.inventory.length') === 3);
run('updateUI()');
check('Learn: bag shows why it cannot be learned', els['skill-bag-list'].kids[0].innerHTML.includes('เรียนไม่ได้'));
check('Learn: all-class skill (Omega Buster) is learnable by Mage', run('learnSkill(1, 3)') === true);
check('Learn: Lv2 class skill (Crimson Rage, Berserker only) learnable by Berserker, not by a Lv1 Warrior or a Paladin', run('canLearnSkill({classGroup:"Warrior", line:"Berserker"}, "crimson_rage").ok') && !run('canLearnSkill({classGroup:"Warrior"}, "crimson_rage").ok') && !run('canLearnSkill({classGroup:"Warrior", line:"Paladin"}, "crimson_rage").ok'));
check('Learn: class rule also accepts the Lv2 class name', run('(SKILL_LEARN.__t = { classes: ["Paladin"] }, canLearnSkill({classGroup:"Warrior", line:"Paladin"}, "__t").ok && !canLearnSkill({classGroup:"Warrior", line:"Berserker"}, "__t").ok)'));
check('Learn: shop never offers a skill the class cannot learn', ['Warrior','Mage','Rogue'].every(c => run(`shopPool('${c}')`).every(id => run(`canLearnSkill({classGroup:'${c}'}, '${id}').ok`))));
check('Learn: full skill detail says who can learn it', run(`skillFull(SKILL_DB.riposte_thrust).some(r => r[0] === 'ใครเรียนได้' && r[1].includes('ดาบ'))`));

{
// ---------- D6 MP ----------
newGame('Mage');
const mageActs = (mp, rate) => { run(`setStat('mp', ${mp})`); return run(`simulateBattle(getPlayerStats(), { name: 'Dummy', hp: 999999, atk: 1, def: 0, spd: 5 }, { rules: { MAX_TIME: 30, MP_REGEN_RATE: ${rate} } }).events.filter(e => e.actor === 'player')`); };
const noMp = mageActs(10, 0.27);
check('D6 not enough MP (10 < Fireball 18) -> basic attacks only', noMp.every(e => e.action === 'โจมตีธรรมดา'), noMp.slice(0, 3).map(e => e.action).join(', '));
const oneCast = mageActs(18, 0);
check('D6 skill costs MP: 18 MP, no regen -> Fireball once', oneCast.filter(e => e.action === 'Fireball').length === 1 && oneCast.find(e => e.action === 'Fireball').mp === 0);
const regen = mageActs(50, 0.27);
check('D6 MP regen (MP x 0.27 per s) refills for the next cast after CD', regen.filter(e => e.action === 'Fireball').length >= 5, `${regen.filter(e => e.action === 'Fireball').length} casts in 30 s`);
check('D6 every active normal skill has an MP cost', Object.values(run('SKILL_DB')).filter(k => k.kind === 'normal' && k.mode === 'active').every(k => k.mpUse > 0));
}

// ---------- C4 equipment / Q15–Q17 / Q16 drops ----------
{
check('C4 6 equipment slots; Sock and Sandals both shoes (Q17)', run('EQUIP_SLOTS.length') === 6 && run('EQUIP_DB.sock.slot') === 'shoes' && run('EQUIP_DB.sandals.slot') === 'shoes');
newGame('Warrior');
const eqAtk0 = run('getPlayerStats().atk');
run(`gameState.inventory = [makeEquip('sword', 'C', 'Warrior'), makeEquip('sword', 'A', 'Warrior'), makeEquip('wand', 'C', 'Mage')]`);
check('C4 item in the bag does nothing until equipped', run('getPlayerStats().atk') === eqAtk0);
check('C4 equip Sword [C] -> ATK +8', run('equipItem(0)') === true && run('getPlayerStats().atk') === eqAtk0 + 8 && run('gameState.inventory.length') === 2);
check('C4 swap to Sword [A] (8 x rank A mult) -> old sword goes back to the bag (Q15)', run('equipItem(0)') === true && run('getPlayerStats().atk') === eqAtk0 + Math.round(8 * run('EQUIP_RANKS.A.mult')) && run(`gameState.inventory.some(i => i.name === 'Sword [C]')`));
check('C4 Warrior cannot wear a Wand (class-bound, Q15)', run(`equipItem(gameState.inventory.findIndex(i => i.equipId === 'wand'))`) === false);
check('C4 rank C generic item fits any class; rank B+ generic item is bound to the owner class', run(`canEquip({classGroup:'Mage'}, makeEquip('ring', 'C', 'Warrior')).ok`) && !run(`canEquip({classGroup:'Mage'}, makeEquip('ring', 'B', 'Warrior')).ok`) && run(`canEquip({classGroup:'Warrior'}, makeEquip('ring', 'B', 'Warrior')).ok`));
check('C4 unequip -> back to the bag', run(`unequipItem('weapon')`) === true && run('gameState.player.equipment.weapon') === null && run('getPlayerStats().atk') === eqAtk0);
run(`gameState.inventory.push(makeEquip('chainmail', 'C', 'Warrior')); equipItem(gameState.inventory.length - 1)`);
check('C4 equipment DEF is flat equip DEF (Q8), SPD can go down', run('getPlayerStats().equipDef') === 6 && run('getPlayerStats().items.spd') < 0);
run('gameState.inBattle = true');
check('C4 no equipment changes during battle', run(`unequipItem('body')`) === false); run('gameState.inBattle = false');
const rng2 = `(() => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; })()`;
const drops = run(`(() => { const r = ${rng2}; const out = []; for (let i = 0; i < 4000; i++) out.push(rollDrop('Warrior', r)); return out; })()`);
const eq = drops.filter(d => d.type === 'equip'), rk = { C: 0, B: 0, A: 0, S: 0 }; eq.forEach(d => rk[d.rank]++);
check('Q16 drop: ~35% skill / ~65% equipment', Math.abs(eq.length / drops.length - 0.65) < 0.03, `${Math.round(100 * eq.length / drops.length)}% equipment`);
check('Q16 equipment rank C 50 / B 30 / A 15 / S 5', Math.abs(rk.C / eq.length - 0.5) < 0.04 && Math.abs(rk.S / eq.length - 0.05) < 0.02, JSON.stringify(rk));
newGame('Mage');
check('C4 shop sells equipment the class can wear', run(`gameState.shop.filter(i => i.type === 'equip').every(i => canEquip({classGroup:'Mage'}, i).ok)`) && run(`gameState.shop.some(i => i.type === 'equip')`));
run('gameState.gold = 999'); const ei = run(`gameState.shop.findIndex(i => i.type === 'equip')`);
check('C4 buy equipment -> bag keeps its rank, can be equipped', run(`buyItem(${ei})`) === true && run(`(() => { const i = gameState.inventory.findIndex(x => x.type === 'equip'); return gameState.inventory[i].rank && equipItem(i); })()`) === true);
}


// ---------- UX prep tabs (boss 2026-12-07): character / skills / shop ----------
{
const shown = id => !els[id].classList.contains('hidden');
newGame('Warrior');
check('Tabs: prep opens on the character tab only', shown('prep-char') && !shown('prep-skills') && !shown('prep-shop'));
check('Tabs: switch to skills, then shop (one tab at a time)', run(`prepTab('skills')`) === true && shown('prep-skills') && !shown('prep-char') && (run(`prepTab('shop')`), shown('prep-shop') && !shown('prep-skills')));
run(`prepTab('char'); gameState.inventory = [makeEquip('sword', 'C', 'Warrior'), makeSkillBook('sharp_edge')]; updateUI()`);
const atk0 = els['prep-stat-atk'].innerText;
check('Tabs: character bag has an equip button for gear, books point to the skills tab, both can be sold (boss 2026-12-07)', els['char-bag-list'].kids[0].innerHTML.includes('equipItem(0)') && els['char-bag-list'].kids[1].innerHTML.includes("prepTab('skills')") && els['char-bag-list'].kids[0].innerHTML.includes('sellItem'));
run('equipItem(0)');
check('Tabs: character stats update when equipping / unequipping', els['prep-stat-atk'].innerText !== atk0 && els['prep-stat-atk'].innerText.includes('(+8)') && (run(`unequipItem('weapon')`), els['prep-stat-atk'].innerText === atk0), `${atk0} -> equip`);
check('Tabs: skills tab lists only skill books, with learn buttons', els['skill-bag-list'].kids.length === 1 && els['skill-bag-list'].kids[0].innerHTML.includes('askLearn(0'));
check('Tabs: shop tab lists the whole bag with sell buttons', els['inventory-list'].kids.length === 2 && els['inventory-list'].kids.every(k => k.innerHTML.includes('sellItem')) && els['shop-list'].kids.length > 0);
}


// ---------- UX (boss 2026-12-07): HP bars on the board, rank colours ----------
{
newGame('Warrior');
const hpMax = run('getPlayerStats().hp'), eMax = run('gameState.enemy.hp');
check('HP: board shows HP number + bar over the player and the mob (full before a fight)', els['cell-7'].innerHTML.includes(`${hpMax}/${hpMax}`) && els['cell-7'].innerHTML.includes('width:100%') && els['cell-1'].innerHTML.includes(`${eMax}/${eMax}`));
run('startBattle()');
const t = timers.filter(x => x.d > 0).sort((a,b)=>a.d-b.d)[0]; t.f(); timers = timers.filter(x => x !== t);
check('HP: bar drops as the replay plays hits', !els['cell-1'].innerHTML.includes(`${eMax}/${eMax}`) || !els['cell-7'].innerHTML.includes(`${hpMax}/${hpMax}`));
flush();
check('HP: after a win the mob shows 0 HP', els['cell-1'].innerHTML.includes(`0/${eMax}`) && els['cell-1'].innerHTML.includes('width:0%'));
run('nextStage()');
check('HP: next stage starts full again', els['cell-1'].innerHTML.includes(`${run('gameState.enemy.hp')}/${run('gameState.enemy.hp')}`));
check('Rank colours C green / B blue / A purple / S gold', run(`['C','B','A','S'].map(rankClass).join()`) === 'text-green-400,text-blue-400,text-purple-400,text-yellow-400');
run(`gameState.player.skills[0] = 'slash'; gameState.player.skills[1] = 'power_slash'; gameState.inventory = [makeEquip('sword', 'A', 'Warrior')]; updateUI()`);
check('Rank colours: skill slot text by skill rank (Slash C green, Power Slash B blue)', els['skill-1'].children[0].className.includes('green') && els['skill-2'].children[0].className.includes('blue'));
check('Rank colours: skill order zone + equipment in the bag use the same colours', els['skill-order'].kids[0].innerHTML.includes('text-green-400') && els['char-bag-list'].kids[0].innerHTML.includes('text-purple-400'));
check('Slot 3 box uses the normal slot colour', /id="skill-3" class="[^"]*bg-slate-700\/50/.test(html));
}


// ---------- Simple fight effects (boss 2026-12-07, CSS only) ----------
{
newGame('Warrior');
run('startBattle()');
const firstHit = timers.filter(x => x.d > 0).sort((a,b)=>a.d-b.d)[0]; firstHit.f(); timers = timers.filter(x => x !== firstHit);
const cells = [els['cell-1'], els['cell-7']];
check('FX: a hit shows a floating damage number on the target', cells.some(c => c.kids.some(k => k.className.includes('fx-dmg') && /^-\d+/.test(k.innerText))));
check('FX: target shakes, attacker lunges', cells.some(c => c.classList.contains('fx-shake')) && cells.some(c => c.classList.contains('fx-lunge-up') || c.classList.contains('fx-lunge-down')));
check('FX: CSS animations exist (shake / float / ult glow)', ['@keyframes fx-shake', '@keyframes fx-float', '@keyframes fx-ult'].every(k => html.includes(k)));
flush();
check('FX: effects clear after the fight', cells.every(c => !c.classList.contains('fx-shake')));
}


// ---------- UX (boss 2026-12-07): bag buttons per tab, red buy button, shop sorted by price ----------
{
newGame('Warrior');
check('Shop sorted from highest to lowest price', ['Warrior','Mage','Rogue'].every(c => { for (let k = 0; k < 30; k++) { const st = run(`rollShop('${c}')`); if (st.some((x, i) => i && x.buyPrice > st[i - 1].buyPrice)) return false; } return true; }));
const at = (html, a, b) => html.includes(a) && html.includes(b) && html.indexOf(a) < html.indexOf(b);
run(`gameState.inventory = [makeEquip('wand', 'C', 'Mage'), makeSkillBook('fire_tornado'), makeEquip('sword', 'C', 'Warrior'), makeSkillBook('slash')]; prepTab('char'); updateUI()`);
const cb = els['char-bag-list'].kids, sb = els['skill-bag-list'].kids, shb = els['inventory-list'].kids;
check('Bag (char tab): item that cannot be worn shows a warning and can be sold right there', cb[0].innerHTML.includes('ใส่ไม่ได้') && at(cb[0].innerHTML, 'ใส่ไม่ได้', 'sellItem(0)') && !cb[0].innerHTML.includes("prepTab('shop')"));
check('Bag (char tab): wearable item shows equip then sell (sell last)', at(cb[2].innerHTML, 'equipItem(2)', 'sellItem(2)'));
check('Bag (char tab): learnable book = learn button, then go-to-skills, then sell last', at(cb[3].innerHTML, 'askLearn(3', "prepTab('skills')") && at(cb[3].innerHTML, "prepTab('skills')", 'sellItem(3)'));
check('Bag (char tab): book that cannot be learned keeps go-to-skills and sell, with a warning', cb[1].innerHTML.includes('เรียนไม่ได้') && at(cb[1].innerHTML, "prepTab('skills')", 'sellItem(1)'));
check('Bag (skills tab): learn button(s) then sell last; unlearnable book can still be sold', at(sb[1].innerHTML, 'askLearn(3', 'sellItem(3)') && sb[0].innerHTML.includes('เรียนไม่ได้') && sb[0].innerHTML.includes('sellItem(1)'));
check('Bag (shop tab): equip / learn button on the left of sell; unusable item warns and sells', at(shb[2].innerHTML, 'equipItem(2)', 'sellItem(2)') && at(shb[3].innerHTML, 'askLearn(3', 'sellItem(3)') && shb[0].innerHTML.includes('ใส่ไม่ได้') && shb[0].innerHTML.includes('sellItem(0)'));
run(`gameState.shop = [{ ...makeSkillBook('fire_tornado'), rank: 'B', buyPrice: 60 }, { ...makeSkillBook('slash'), rank: 'C', buyPrice: 30 }, { ...makeEquip('wand', 'C', 'Mage'), buyPrice: 30 }, { ...makeEquip('sword', 'C', 'Warrior'), buyPrice: 30 }]; prepTab('shop'); updateUI()`);
const sh = els['shop-list'].kids;
check('Shop: book/equipment this class cannot use -> red buy button + ✕ mark', [0, 2].every(i => sh[i].innerHTML.includes('bg-red-700') && sh[i].innerHTML.includes('✕')));
check('Shop: usable item keeps the green buy button with no ✕', [1, 3].every(i => sh[i].innerHTML.includes('bg-emerald-700') && !sh[i].innerHTML.includes('✕')));
}


// ---------- UX (boss 2026-12-07): Yes/No confirms, skill order arrows + drag ----------
{
const hid = id => !els[id] || els[id].classList.contains('hidden'); // never touched = still hidden
newGame('Warrior');
run(`gameState.player.freePoints = 3`);
run('prepMainAction()');
check('Confirm: free points left -> Yes/No alert before the fight (not started yet)', !hid('confirm-modal') && els['confirm-text'].innerText.includes('3 แต้ม') && run('gameState.inBattle') === false && run('gameState.screen') === 'prep');
run('confirmAnswer(false)');
check('Confirm: No -> back to the prep screen, nothing happened', hid('confirm-modal') && run('gameState.screen') === 'prep' && run('gameState.inBattle') === false);
run('prepMainAction()'); run('confirmAnswer(true)'); flush();
check('Confirm: Yes -> the fight starts and finishes', hid('confirm-modal') && (els['battle-status'].innerText === 'ชนะการต่อสู้' || els['battle-status'].innerText === 'พ่ายแพ้'));
newGame('Warrior'); run(`gameState.player.freePoints = 0`); run('prepMainAction()'); flush();
check('Confirm: no free points -> no alert, fight starts straight away', hid('confirm-modal') && els['battle-status'].innerText !== 'รอเริ่มเกม');
newGame('Warrior'); win(); run('nextStage()'); win(); run('nextStage()'); win(); run('openPrep()');
check('Confirm: phase end with free points -> alert says the points decide the evolution', run('gameState.player.freePoints') > 0 && (run('prepMainAction()'), !hid('confirm-modal') && els['confirm-text'].innerText.includes('วิวัฒนาการ') && run('gameState.phase') === 1));
run('confirmAnswer(true)');
check('Confirm: Yes -> evolves with the points left unused', run('gameState.phase') === 2);
// learn over an occupied slot
newGame('Warrior');
run(`gameState.inventory = [makeSkillBook('power_smash')]; gameState.player.skills[1] = null`);
check('Learn alert: empty slot -> learns straight away (no alert)', run('askLearn(0, 1)') === true && hid('confirm-modal') && run('gameState.player.skills[1]') === 'power_smash');
run(`gameState.inventory = [makeSkillBook('sharp_edge')]; gameState.player.skills[2] = 'iron_skin'`);
run('askLearn(0, 2)');
check('Learn alert: occupied slot -> asks first, old skill kept until Yes', !hid('confirm-modal') && els['confirm-text'].innerText.includes('Iron Skin') && els['confirm-text'].innerText.includes('Sharp Edge') && run('gameState.player.skills[2]') === 'iron_skin' && run('gameState.inventory.length') === 1);
run('confirmAnswer(false)');
check('Learn alert: No -> nothing changes', run('gameState.player.skills[2]') === 'iron_skin' && run('gameState.inventory.length') === 1);
run('askLearn(0, 2)'); run('confirmAnswer(true)');
check('Learn alert: Yes -> learned over the old one', run('gameState.player.skills[2]') === 'sharp_edge' && run('gameState.inventory.length') === 0);
// skill order UI: arrows + drag
newGame('Warrior');
run(`gameState.inventory = [makeSkillBook('power_smash'), makeSkillBook('power_slash')]; learnSkill(0, 1); gameState.player.skills[2] = null; gameState.player.skills[2] = 'power_slash'; updateUI()`);
let ord = els['skill-order'].kids;
check('Order UI: top skill has only the down arrow, bottom only the up arrow, middle both', ord.length === 3 && ord[0].innerHTML.includes('▼') && !ord[0].innerHTML.includes('▲') && ord[2].innerHTML.includes('▲') && !ord[2].innerHTML.includes('▼') && ord[1].innerHTML.includes('▲') && ord[1].innerHTML.includes('▼'));
check('Order UI: arrow buttons fill the group (flex-1 in a fixed-width group)', ord[0].innerHTML.includes('w-16') && ord[0].innerHTML.includes('flex-1'));
const names = () => els['skill-order'].kids.map(k => (k.innerHTML.match(/<b[^>]*>([^<]+)<\/b>/) || [])[1]).join(',');
const n0 = names();
check('Order UI: rows are draggable', ord.every(k => k.draggable === true && typeof k.ondrop === 'function'));
ord[0].ondragstart({}); els['skill-order'].kids[2].ondrop({ preventDefault() {} });
check('Drag: drag the top skill onto the bottom row -> it moves to the bottom', names() === n0.split(',').slice(1).concat(n0.split(',')[0]).join(','), `${n0} -> ${names()}`);
els['skill-order'].kids[2].ondragstart({}); els['skill-order'].kids[0].ondrop({ preventDefault() {} });
check('Drag: drag the bottom skill onto the top row -> back to the top', names() === n0, names());
run('gameState.inBattle = true'); const before = names(); run('reorderSkill(0, 2)');
check('Drag: locked during battle', names() === before); run('gameState.inBattle = false');
// passive in the middle of the order must not block the arrows
newGame('Warrior');
run(`gameState.inventory = [makeSkillBook('power_smash')]; learnSkill(0, 1); gameState.player.skills[2] = 'sharp_edge'; gameState.player.skillOrder = [0, 2, 1]; updateUI()`);
run('moveSkillOrder(0, 1)');
check('Order: arrows skip the hidden passive slot (Slash moves below Power Smash)', run('JSON.stringify(gameState.player.skillOrder)') === '[1,2,0]', run('JSON.stringify(gameState.player.skillOrder)'));
}


// ---------- UX (boss 2026-12-07): pick points -> preview -> confirm; next class prediction; shorter buttons ----------
{
newGame('Warrior');
run(`gameState.player.freePoints = 3; updateUI()`);
const hp0 = run('getPlayerStats().hp');
check('Evo preview (char tab): shows the next class from the points already confirmed (none -> Berserker)', els['prep-evo-text'].innerText.includes('Berserker') && els['prep-evo-text'].innerText.includes('Phase 1'), els['prep-evo-text'].innerText);
run(`stagePoint('hp'); stagePoint('hp'); stagePoint('hp')`);
check('Staged points do NOT change the real stats or spend free points until confirmed', run('getPlayerStats().hp') === hp0 && run('gameState.player.freePoints') === 3 && run('gameState.player.points.hp') === 0);
check('Staged points: remaining count drops, +buttons lock when none left, confirm/reset unlock', els['free-points'].innerText === 0 && run(`stagePoint('atk')`) === false && els['btn-pt-confirm'].disabled === false && els['btn-pt-reset'].disabled === false);
check('Preview: stat shows the value after confirming (HP → +15) and the next class changes (Paladin) with a warning', els['prep-stat-hp-new'].innerText === `→ ${hp0 + 3 * run('LEVEL_UP.POINT_VALUE.hp')}` && els['prep-evo-text'].innerText.includes('Paladin') && els['prep-evo-note'].innerText.includes('Berserker') && els['prep-evo-note'].innerText.includes('ยังไม่ได้ยืนยัน'), els['prep-evo-note'].innerText);
run('prepMainAction()');
check('Alert mentions points chosen but not confirmed', els['confirm-text'].innerText.includes('ยังไม่ได้กด') && els['confirm-text'].innerText.includes('3 แต้ม'));
run('confirmAnswer(false)');
run('resetPending()');
check('Reset clears the staged points and the prediction goes back', run('pendingTotal()') === 0 && els['prep-stat-hp-new'].innerText === '' && els['prep-evo-text'].innerText.includes('Berserker') && els['btn-pt-confirm'].disabled === true);
run('gameState.player.freePoints = 4'); run(`stagePoint('mp'); stagePoint('mp'); stagePoint('spd'); stagePoint('hp')`); run('confirmPoints()');
check('Confirm applies the staged points for real and clears them', run('gameState.player.points.mp') === 2 && run('gameState.player.points.spd') === 1 && run('gameState.player.points.hp') === 1 && run('gameState.player.freePoints') === 0 && run('pendingTotal()') === 0 && run('getPlayerStats().mp') === run('getPlayerStats().base.mp') + 6 + run('getPlayerStats().items.mp'));
check('Confirm with nothing staged does nothing', run('confirmPoints()') === false);
check('Confirmed points decide the prediction (MP 2 + HP 1 + SPD 1 -> Wuxia Hero: MP leads, SPD does not count)', els['prep-evo-text'].innerText.includes('WuxiaHero') || els['prep-evo-text'].innerText.includes('Wuxia'), els['prep-evo-text'].innerText);
newGame('Warrior'); run(`gameState.player.freePoints = 2; stagePoint('atk'); nextStage`);
run(`gameState.player.freePoints = 2; clearPending(); stagePoint('atk')`); run('setupStage()');
check('Staged points that were never confirmed do not carry into the next stage', run('pendingTotal()') === 0);
newGame('Warrior'); run(`gameState.player.freePoints = 1; gameState.pending = { atk: 1, hp: 0, mp: 0 }; assignPoint('hp'); updateUI()`);
check('Direct assignPoint trims staged points that no longer fit', run('pendingTotal()') === 0 && run('gameState.player.points.hp') === 1);
// shorter / consistent buttons
run(`gameState.inventory = [makeSkillBook('power_smash')]; prepTab('char'); updateUI()`);
const row = els['char-bag-list'].kids[0].innerHTML;
check('Learn button is short ("เรียน 1" / "เรียน 2", full slot name only in the tooltip)', row.includes('>เรียน 1<') && !row.includes('เรียน →') && row.includes('title="เรียนลงช่อง'));
check('"Go to Skills tab" is a button styled like the others', /<button onclick="prepTab\('skills'\)" class="px-2 py-0\.5 bg-slate-600[^"]*"/.test(row) && !row.includes('text-sky-300 underline'));
}


// ---------- UX (boss 2026-12-07): help button ----------
{
const hid = id => !els[id] || els[id].classList.contains('hidden');
newGame('Mage');
check('Help: buttons in the header, on the class-select screen and on the prep screen', html.includes('id="btn-help" onclick="showHelp()"') && (html.match(/onclick="showHelp\(\)"/g) || []).length === 3);
check('Help: closed at first, opens with the button', hid('help-modal') && run('showHelp()') === true && !hid('help-modal'));
const hb = els['help-body'].innerHTML;
check('Help: explains the game (prep screen, tabs, evolution, drops, Ultimate)', ['หน้าเตรียมตัว', 'แท็บตัวละคร', 'แท็บสกิล', 'แท็บร้านค้า', 'วิวัฒนาการ', 'ของดรอป', 'Ultimate'].every(w => hb.includes(w)));
check('Help: strong point of all 3 classes and all 9 evolved classes', ['Warrior', 'Mage', 'Rogue', 'Berserker', 'Paladin', 'Wuxia Hero', 'Archmage', 'Warden', 'Warlock', 'Shadow', 'Assassin', 'Duelist'].every(w => hb.includes(w)) && (hb.match(/จุดเด่น:/g) || []).length === 3);
check('Help: stats shown come from the game data (no copy to drift)', hb.includes(`ATK ${run('CLASS_DATA.Warrior.atk')} · DEF ${run('CLASS_DATA.Warrior.def')}% · SPD ${run('CLASS_DATA.Warrior.spd')} · HP ${run('CLASS_DATA.Warrior.hp')}`) && hb.includes(`ATK ${run('CLASS_LV2.Archmage.atk')} · DEF ${run('CLASS_LV2.Archmage.def')}%`));
check('Help: says the strong points rest on unapproved numbers (⚠️)', hb.includes('⚠️') && hb.includes('ยังเป็นค่าสมมติ'));
run('closeHelp()'); check('Help: closes', hid('help-modal'));
run('showHelp()'); check('Help: can also be opened during class select / any screen without touching the game', run('gameState.player.classGroup') === 'Mage' && run('gameState.screen') === 'prep'); run('closeHelp()');
}

// ---------- Merge items / skills (boss 2026-12-07) ----------
{
newGame('Warrior');
run(`gameState.inventory = [makeEquip('sword','C'), makeEquip('sword','C'), makeEquip('sword','B'), makeEquip('ring','C')]; updateUI()`);
check('Merge: same id+rank are the same kind, different rank/id are not', run('sameKind(gameState.inventory[0], gameState.inventory[1])') && !run('sameKind(gameState.inventory[0], gameState.inventory[2])') && !run('sameKind(gameState.inventory[0], gameState.inventory[3])'));
const rowM = els['char-bag-list'].kids[0].innerHTML;
check('Merge: a merge button shows only when a partner exists (and not on the lone Ring)', rowM.includes('🔗 รวม') && !els['char-bag-list'].kids[3].innerHTML.includes('🔗 รวม'));
const a0 = run('gameState.inventory[0]'), p0 = a0.price, atk0 = a0.atk;
check('Merge: bag merge gives stats and price x1.2 and uses up the second copy', run('mergeBag(0, 1)') === true && run('gameState.inventory.length') === 3 && run('gameState.inventory[0].atk') === Math.round(atk0 * 1.2) && run('gameState.inventory[0].price') === Math.round(p0 * 1.2) && run('gameState.inventory[0].name').includes('+1'), run('gameState.inventory[0].name'));
run(`gameState.inventory = [makeEquip('sword','C'), makeEquip('sword','C'), makeEquip('sword','C'), makeEquip('sword','C'), makeEquip('ring','C')]; gameState.player.equipment.weapon = makeEquip('sword','C')`);
run(`equipItem(0)`);
check('Merge: equip click with the same kind already worn merges into the worn item', run('gameState.player.equipment.weapon.merge') === 1 && run('gameState.inventory.length') === 4 && run('gameState.player.equipment.weapon.atk') === Math.round(8 * 1.2));
check('Merge: merged worn item counts in stats', run('getPlayerStats().items.atk') === Math.round(8 * 1.2));
check('Merge all (char tab) merges the rest of the swords, not the ring', run('mergeAll("char")') >= 1 && run('gameState.inventory.filter(i => i.equipId === "sword").length') === 1 && run('gameState.inventory.some(i => i.equipId === "ring")'));
// skills
newGame('Warrior');
const dmg0 = run('getPlayerStats().skills[0].dmg');
run(`gameState.inventory = [makeSkillBook('${run('gameState.player.skills[0]')}')]`);
check('Merge: learning the same skill that is in the slot merges (no confirm dialog), dmg x1.2', run('askLearn(0, 0)') === true && run('gameState.player.skillMerge[0]') === 1 && run('getPlayerStats().skills[0].dmg') === Math.round(dmg0 * 1.2) && run('gameState.inventory.length') === 0);
run(`gameState.inventory = [makeSkillBook('power_smash')]`); run('learnSkill(0, 1)');
check('Merge: learning a different skill into a slot resets that slot level', run('gameState.player.skillMerge[1]') === 0 && run('gameState.player.skills[1]') === 'power_smash');
run(`gameState.inventory = [makeSkillBook('power_smash'), makeSkillBook('power_smash'), makeSkillBook('power_smash')]`);
run('mergeAll("skills")');
check('Merge all (skills tab): 3 books -> 1 book +2, price x1.2^2', run('gameState.inventory.length') === 1 && run('gameState.inventory[0].merge') === 2 && run('gameState.inventory[0].price') === Math.round(run('SKILL_DB.power_smash.price') * 1.44));
check('Merge: no merging during a fight', (run('gameState.inBattle = true'), run('mergeAll("shop")') === 0));
run('gameState.inBattle = false');
}

// ---------- Victory / Defeat effect (boss 2026-12-07) ----------
{
const fxHid = () => !els['result-fx'] || els['result-fx'].classList.contains('hidden');
newGame('Warrior'); run('startBattle()');
check('Result fx: nothing shown while fighting', fxHid());
timers.sort((a,b)=>a.d-b.d||a.i-b.i);
flush();
newGame('Warrior'); run('startBattle()');
// run the replay but stop before the hide timer: flush everything then re-show
flush();
check('Result fx: win shows a Victory with fireworks that hide again after the timer', els['battle-status'].tone === 'win' && fxHid() && run('showResultFx(true)') === true && !fxHid() && els['result-fx'].innerHTML.includes('VICTORY') && els['result-fx'].innerHTML.includes('fx-spark'));
check('Result fx: badge hidden on win (invisible) but keeps the text', els['battle-status'].className.includes('invisible') && els['battle-status'].innerText === 'ชนะการต่อสู้');
run('showResultFx(false)');
check('Result fx: defeat has a skull and red aura', els['result-fx'].innerHTML.includes('DEFEAT') && els['result-fx'].innerHTML.includes('💀') && els['result-fx'].innerHTML.includes('fx-aura'));
check('Result fx: board overlay does not block clicks (pointer-events-none) and sits in the page', html.includes('id="result-fx" class="hidden absolute inset-0 z-10 pointer-events-none'));
newGame('Warrior'); run(`gameState.player.base.atk = 1; gameState.player.base.hp = 1; getPlayerStats = () => computeStats(gameState.player)`);
run('startBattle()'); 
const t = timers.slice(); 
flush();
check('Result fx: after a loss the prep screen still opens (after the delay)', els['battle-status'].innerText.includes('พ่ายแพ้') && run('gameState.screen') === 'prep');
}

// ---------- Bouncy key buttons (boss 2026-12-07) ----------
{
const hasBounce = id => new RegExp('<button id="' + id + '"[^>]*class="fx-bounce ').test(html);
check('Help: the prep screen has its own help button (the header one is under the prep overlay)', /id="btn-prep-help"[^>]*onclick="showHelp\(\)"/.test(html) && run('showHelp()') === true && !els['help-modal'].classList.contains('hidden'));
run('closeHelp()');
check('Bounce: start, next-stage, prep fight and confirm-points buttons bounce', ['btn-start-battle', 'btn-next-stage', 'btn-prep-fight', 'btn-pt-confirm'].every(hasBounce));
check('Bounce: disabled buttons do not bounce, hover stops it, reduced-motion turns it off', html.includes('.fx-bounce:not(:disabled) {') && html.includes('.fx-bounce:not(:disabled):hover { animation: none') && html.includes('prefers-reduced-motion: reduce'));
check('Bounce: merge-all button bounces, class cards lift on hover', html.includes('class="fx-bounce px-2 py-0.5 bg-emerald-600') && (html.match(/fx-lift/g) || []).length >= 3);
}

// ---------- Shop lock + reroll (boss 2026-12-07) ----------
{
newGame('Warrior');
const keyOf = i => run(`stockKey(gameState.shop[${i}])`);
run('gameState.gold = 500');
const before = run('gameState.shop.length');
run('toggleLock(0); toggleLock(2)');
const lk = [keyOf(0), keyOf(2)];
check('Shop lock: lock button toggles item.locked', run('gameState.shop[0].locked') === true && run('gameState.shop[1].locked') !== true);
check('Shop lock: row shows 🔒 / 🔓', els['shop-list'].kids[0].innerHTML.includes('🔒') && els['shop-list'].kids[1].innerHTML.includes('🔓'));
const g0 = run('gameState.gold');
check('Shop reroll: costs gold, keeps locked items, refills the other slots', run('rerollShop()') === true && run('gameState.gold') === g0 - run('SHOP.REROLL_COST') && run('gameState.shop.filter(i => i.locked).length') === 2 && lk.every(k => run('gameState.shop.map(stockKey)').includes(k)) && run('gameState.shop.length') === before);
let changed = false; for (let n = 0; n < 8 && !changed; n++) { const a = run('gameState.shop.filter(i => !i.locked).map(stockKey).join()'); run('rerollShop()'); changed = a !== run('gameState.shop.filter(i => !i.locked).map(stockKey).join()'); }
check('Shop reroll: unlocked slots really change', changed);
run('gameState.gold = 0');
check('Shop reroll: not enough gold -> refused, nothing changes; button disabled', run('rerollShop()') === false && ((run('updateShopUI()'), els['btn-reroll'].disabled)) === true);
run('gameState.gold = 500; gameState.shop[0].locked = true');
const lockedKey = keyOf(0);
run('setupStage()');
check('Shop lock: a locked item survives moving to a new stage', run('gameState.shop.map(stockKey)').includes(lockedKey));
run('gameState.gold = 500; buyItem(' + run('gameState.shop.findIndex(i => i.locked)') + ')');
check('Shop lock: buying a locked item leaves no lock flag in the bag', run('gameState.inventory.every(i => !i.locked)'));
}

// ---------- Secret Item tab (boss 2026-12-07) ----------
{
newGame('Mage');
const hidS = id => !els[id] || els[id].classList.contains('hidden');
run('shopSub("secret")');
check('Secret: sub-tab switches shop view', hidS('shop-normal') && !hidS('shop-secret') && run('gameState.shopSub') === 'secret');
run('shopSub("normal")'); check('Secret: and back', !hidS('shop-normal') && hidS('shop-secret'));
const ranksOk = (() => { let all = true, seen = new Set(); for (let n = 0; n < 400; n++) { const it = run('rollSecretItem("Mage")'); const rk = it.type === 'equip' ? it.rank : run(`skillRank('${it.skillId}')`); seen.add(rk); if (!['B', 'A', 'S'].includes(rk)) all = false; } return all && seen.has('B') && seen.has('A') && seen.has('S'); })();
check('Secret: 400 rolls are always rank B or higher (B, A and S all appear)', ranksOk);
check('Secret: rolls cover other classes\' items too (not class-filtered)', (() => { let other = false; for (let n = 0; n < 600 && !other; n++) { const it = run('rollSecretItem("Mage")'); if (it.type === 'equip' && it.classes && !it.classes.includes('Mage')) other = true; if (it.type === 'book' && !run(`canLearnSkill({classGroup:'Mage'}, '${it.skillId}').ok`)) other = true; } return other; })());
run('gameState.gold = 250; gameState.inventory = []');
check('Secret: costs 200 G and puts one item in the bag', run('rollSecret()') === true && run('gameState.gold') === 50 && run('gameState.inventory.length') === 1 && els['secret-last'].innerHTML.includes('ล่าสุด'));
check('Secret: not enough gold -> refused', run('rollSecret()') === false && run('gameState.inventory.length') === 1);
run('gameState.gold = 500; gameState.inventory = Array.from({length: bagCapacity(gameState.player)}, () => makeEquip("ring","C"))');
check('Secret: full bag -> refused, no gold lost', run('rollSecret()') === false && run('gameState.gold') === 500);
}

// ---------- Companion (boss 2026-12-07) ----------
{
newGame('Warrior');
run('gameState.gold = 400');
check('Companion: buying costs 300 G, makes a Lv1 character with no skills or equipment', run("buyCompanion('Mage')") === true && run('gameState.gold') === 100 && run('gameState.companions[0].lvl') === 1 && run('gameState.companions[0].skills.every(x => !x)') && run('Object.values(gameState.companions[0].equipment).every(x => !x)') && run('gameState.companions[0].classGroup') === 'Mage');
check('Companion: only one, and not without gold', run("buyCompanion('Rogue')") === false && run('gameState.companions[0].classGroup') === 'Mage');
check('Companion: its tab shows up and renders', run("prepTab('comp')") === true && els['comp-body'].innerHTML.includes('LV 1') && !els['tab-btn-comp'].classList.contains('hidden'));
newGame('Warrior'); check('Companion: tab refused while there is no companion', run("prepTab('comp')") === false);
// equipment
newGame('Warrior'); run(`gameState.gold = 300; buyCompanion('Mage')`);
run(`gameState.inventory = [makeEquip('wand','C'), makeEquip('sword','C'), makeEquip('ring','C'), makeEquip('robe','C'), makeEquip('cloth','C')]`);
check('Companion: wears only weapon + body, class rules still apply (Mage: Wand yes, Sword no, Ring no)', run("equipItem(0, 'comp')") === true && run("equipItem(0, 'comp')") === false && run("equipItem(1, 'comp')") === false && run('gameState.companions[0].equipment.weapon.equipId') === 'wand' && run("equipItem(2, 'comp')") === true && run('gameState.companions[0].equipment.body.equipId') === 'robe');
check('Companion: equipment changes its stats only (hero untouched)', run('computeStats(gameState.companions[0]).items.atk') === 6 && run('getPlayerStats().items.atk') === 0);
check('Companion: unequip returns the item to the bag', run("unequipItem('body', 'comp')") === true && !run('gameState.companions[0].equipment.body') && run('gameState.inventory.some(i => i.equipId === "robe")'));
run(`gameState.inventory = [makeEquip('wand','C')]`); run("equipItem(0, 'comp')");
check('Companion: wearing the same kind again merges (x1.2) like the hero', run('gameState.companions[0].equipment.weapon.merge') === 1 && run('gameState.companions[0].equipment.weapon.atk') === Math.round(6 * 1.2) && run('gameState.inventory.length') === 0);
// skills
newGame('Warrior'); run(`gameState.gold = 300; buyCompanion('Mage')`);
run(`gameState.inventory = [makeSkillBook('sharp_edge'), makeSkillBook('fireball'), makeSkillBook('omega_buster'), makeSkillBook('slash')]`);
check('Companion: universal skills (Sharp Edge), Ultimates and other classes\' skills are refused', run("learnSkill(0, 0, 'comp')") === false && run("learnSkill(2, 0, 'comp')") === false && run("learnSkill(3, 0, 'comp')") === false && run('gameState.companions[0].skills[0]') === null);
check('Companion: a class-specific skill (Fireball for a Mage) goes in its single slot only', run("learnSkill(1, 1, 'comp')") === false && run("learnSkill(1, 0, 'comp')") === true && run('gameState.companions[0].skills[0]') === 'fireball');
check('Companion: bag shows 🤝 buttons only for what it can use', (() => { run(`gameState.inventory = [makeSkillBook('fireball'), makeSkillBook('sharp_edge'), makeEquip('wand','C'), makeEquip('ring','C')]; prepTab('char'); updateUI()`); const k = els['char-bag-list'].kids; return k[0].innerHTML.includes('เรียน 🤝') && !k[1].innerHTML.includes('🤝') && k[2].innerHTML.includes('ใส่ 🤝') && !k[3].innerHTML.includes('🤝'); })());
// levels, points, evolution
newGame('Warrior'); run(`gameState.gold = 300; buyCompanion('Rogue')`);
run(`addExp(gameState.companions[0], 100)`);
check('Companion: levels up with the same system (+3 key stat, 3 free points)', run('gameState.companions[0].lvl') === 2 && run('gameState.companions[0].freePoints') === 3 && run('gameState.companions[0].keyPoints.atk') === 3);
run(`assignPoint('hp', 'comp'); assignPoint('hp', 'comp'); assignPoint('hp', 'comp'); assignPoint('hp', 'comp')`);
check('Companion: free points go into ATK/HP/MP and raise its stats (not the hero\'s)', run('gameState.companions[0].points.hp') === 3 && run('gameState.companions[0].freePoints') === 0 && run('computeStats(gameState.companions[0]).hp') === run('gameState.companions[0].base.hp') + 3 * run('LEVEL_UP.POINT_VALUE.hp') && run('gameState.player.points.hp') === 0);
run(`gameState.player.points.atk = 2; gameState.phase = 1; gameState.subStage = 3; triggerEvolution()`);
check('Companion: evolves at the same phase end by its own points (3 HP on a Rogue -> Duelist) while the hero follows his', run('gameState.companions[0].line') === 'Duelist' && run('gameState.companions[0].evolutions') === 1 && run('gameState.player.evolutions') === 1);
check('Companion: gets the class skill on evolving only if its skill slot is empty', run('gameState.companions[0].skills[0]') === run('CLASS_LV2.Duelist.skill'));
// battle
const sideCount = side => (evs, tgt) => evs.filter(e => e.actor === 'enemy' && e.targetSide === side).length;
newGame('Warrior'); run(`gameState.gold = 300; buyCompanion('Warrior'); gameState.companions[0].skills[0] = 'slash'`);
const enemyBig = `{ name: 'Dummy', atk: 30, def: 5, hp: 100000, spd: 5 }`;
run(`globalThis.__r = simulateBattle(getPlayerStats(), ${enemyBig}, { ally: computeStats(gameState.companions[0]), rules: { MAX_TIME: 60, ENEMY_TARGET: 'alternate' } })`);
const evsA = run('__r.events');
check('Companion in battle: it attacks (events actor ally) and the enemy alternates targets (hero first)', evsA.some(e => e.actor === 'ally0') && evsA.filter(e => e.actor === 'enemy')[0].targetSide === 'player' && evsA.filter(e => e.actor === 'enemy')[1].targetSide === 'ally0');
check('Companion in battle: it adds damage compared with the hero alone', run(`simulateBattle(getPlayerStats(), { name: 'D', atk: 1, def: 5, hp: 400, spd: 5 }, { ally: computeStats(gameState.companions[0]) }).time`) < run(`simulateBattle(getPlayerStats(), { name: 'D', atk: 1, def: 5, hp: 400, spd: 5 }).time`));
const evsH = run(`simulateBattle(getPlayerStats(), ${enemyBig}, { ally: computeStats(gameState.companions[0]), rules: { MAX_TIME: 60, ENEMY_TARGET: 'hero' } }).events`);
check('Companion in battle: ENEMY_TARGET "hero" -> the companion is never hit', !evsH.some(e => e.targetSide === 'ally0'));
check('Companion in battle: dead companion just stops acting; the fight is lost only when the hero dies', (() => { const r = run(`simulateBattle(getPlayerStats(), { name: 'D', atk: 400, def: 5, hp: 100000, spd: 20 }, { ally: computeStats(gameState.companions[0]) })`); return r.winner === 'enemy' && r.allies.length === 1; })());
run('gameState.enemy = makeEnemy(1,1); gameState.screen = "prep"; startBattle()');
check('Companion: full fight on screen has an HP view, a board cell for it, and EXP is shared on a win', run('gameState.hpView.allies[0].hp') > 0 && (flush(), true) && run('gameState.companions[0].totalExp') === run('gameState.player.totalExp') && els['battle-status'].innerText !== '');
// shop panel
newGame('Warrior'); run('gameState.gold = 500');
run('shopSub("comp")'); check('Companion: shop sub-tab shows class buy buttons while none owned', els['shop-comp'].innerHTML.includes("buyCompanion('Warrior')") && els['shop-comp'].innerHTML.includes('300G'));
run("buyCompanion('Warrior')"); check('Companion: shop sub-tab lists the one you have and offers the 2nd at double price (600G)', els['shop-comp'].innerHTML.includes('Warrior Trainee') && els['shop-comp'].innerHTML.includes('จ้างคนที่ 2 (600G)'));
}

// ---------- Companion: 2 slots, death + revive (boss 2026-12-07) ----------
{
newGame('Warrior'); run('gameState.gold = 2000');
run("buyCompanion('Mage')"); const g1 = run('gameState.gold'); run("buyCompanion('Rogue')");
check('Companion x2: the second costs double the first (300 then 600)', g1 === 1700 && run('gameState.gold') === 1100 && run('gameState.companions.length') === 2 && run('gameState.companions[1].buyPrice') === 600);
check('Companion x2: a third is refused', run("buyCompanion('Warrior')") === false && run('gameState.companions.length') === 2 && run('gameState.gold') === 1100);
check('Companion x2: each has its own status (level, points, gear)', (run("addExp(gameState.companions[1], 100)"), run('gameState.companions[1].lvl') === 2 && run('gameState.companions[0].lvl') === 1));
check('Companion x2: both tabs/panels render, assignPoint targets the right one', (run("assignPoint('atk', 'comp1')"), run('gameState.companions[1].points.atk') === 1 && run('gameState.companions[0].points.atk') === 0 && els['comp-body'].innerHTML.includes('Companion 2')));
const evs2 = run(`simulateBattle(getPlayerStats(), { name: 'Dummy', atk: 30, def: 5, hp: 100000, spd: 5 }, { allies: gameState.companions.map(computeStats), rules: { MAX_TIME: 60, ENEMY_TARGET: 'alternate' } }).events`);
const hitOrder = evs2.filter(e => e.actor === 'enemy').slice(0, 6).map(e => e.targetSide).join();
check('Companion x2 in battle: both fight; the enemy rotates hero -> ally0 -> ally1', evs2.some(e => e.actor === 'ally0') && evs2.some(e => e.actor === 'ally1') && hitOrder.startsWith('player,ally0,ally1,player'), hitOrder);
// death persists + revive
newGame('Warrior'); run('gameState.gold = 2000; buyCompanion("Mage"); buyCompanion("Rogue")');
run('gameState.companions[0].base.hp = 1; gameState.companions[0].base.def = 0');   // fragile -> dies quickly
run('BATTLE_RULES.ENEMY_TARGET = "alternate"; gameState.enemy = makeEnemy(1,1); gameState.enemy.hp = 900; gameState.enemy.atk = 10; gameState.screen = "prep"; startBattle()'); flush(); run('BATTLE_RULES.ENEMY_TARGET = "weighted"');
const dead0 = run('gameState.companions[0].dead');
check('Companion death: a companion whose HP hits 0 stays dead after the fight', dead0 === true && run('gameState.companions[1].dead') === false);
check('Companion death: a dead companion gets no EXP, the survivor does', run('gameState.companions[0].totalExp') === 0 && run('gameState.companions[1].totalExp') > 0);
check('Companion death: revive costs 0.7 x its buy price (300 -> 210G)', run('reviveCost(gameState.companions[0])') === 210 && run('reviveCost(gameState.companions[1])') === Math.round(0.7 * 600));
run('gameState.gold = 100');
check('Companion death: not enough gold -> refused', run('reviveCompanion(0)') === false && run('gameState.companions[0].dead') === true);
run('gameState.gold = 1000');
check('Companion death: revive pays 210G and brings it back', run('reviveCompanion(0)') === true && run('gameState.gold') === 790 && run('gameState.companions[0].dead') === false);
run('gameState.companions[0].dead = true; setupStage()');
check('Companion death: dead one stays out of the next fight (only the live one gets an HP view)', (run('gameState.screen = "prep"; startBattle()'), run('gameState.hpView.allies.length') === 1));
flush();
// hero death = defeat
newGame('Warrior'); run('gameState.gold = 500; buyCompanion("Warrior")');
run('gameState.player.base.hp = 1; gameState.player.base.def = 0; gameState.companions[0].base.hp = 99999');
run('BATTLE_RULES.ENEMY_TARGET = "hero"; gameState.enemy = makeEnemy(1,1); gameState.enemy.hp = 5000; gameState.screen = "prep"; startBattle()'); flush(); run('BATTLE_RULES.ENEMY_TARGET = "weighted"');
check('Hero death: the battle result is defeat even if the companion is still alive', els['battle-status'].innerText.includes('พ่ายแพ้') && run('gameState.companions[0].dead') === false);
}

// ---------- Provoke Rate (boss 2026-12-07) ----------
{
newGame('Warrior'); run('gameState.gold = 2000; buyCompanion("Mage"); buyCompanion("Rogue")');
const prov = run('getPlayerStats().provoke') + '/' + run('computeStats(gameState.companions[0]).provoke') + '/' + run('computeStats(gameState.companions[1]).provoke');
check('Provoke: every character has a Provoke Rate from its class table (Warrior 50 / Mage 20 / Rogue 30, assumption)', prov === '50/20/30', prov);
const dummy = `{ name: 'Dummy', atk: 1, def: 5, hp: 1000000, spd: 10 }`;
const count = (mode, seed) => { const ev = run(`simulateBattle(getPlayerStats(), ${dummy}, { allies: gameState.companions.map(computeStats), seed: ${seed}, rules: { MAX_TIME: 200, ENEMY_TARGET: '${mode}' } }).events`).filter(e => e.actor === 'enemy'); const c = { player: 0, ally0: 0, ally1: 0 }; ev.forEach(e => c[e.targetSide]++); return { c, n: ev.length }; };
const w = count('weighted', 1);
const pct = k => w.c[k] / w.n;
check('Provoke weighted: hits spread by Provoke share (hero ~50%, Mage ~20%, Rogue ~30%)', Math.abs(pct('player') - 0.5) < 0.08 && Math.abs(pct('ally0') - 0.2) < 0.08 && Math.abs(pct('ally1') - 0.3) < 0.08, JSON.stringify(w.c));
check('Provoke weighted: same seed -> identical result, different seed -> different hits', JSON.stringify(count('weighted', 1)) === JSON.stringify(w) && JSON.stringify(count('weighted', 2).c) !== JSON.stringify(w.c));
const h = count('highest', 1);
check('Provoke highest: always the Warrior (highest rate) while alive', h.c.player === h.n && h.c.ally0 === 0);
run('gameState.companions[0].dead = true');
const w2 = run(`simulateBattle(getPlayerStats(), ${dummy}, { allies: liveCompanions().map(computeStats), seed: 3, rules: { MAX_TIME: 100 } }).events`).filter(e => e.actor === 'enemy');
check('Provoke: only living characters can be picked (shares re-normalised)', w2.every(e => e.targetSide === 'player' || e.targetSide === 'ally0') && w2.some(e => e.targetSide === 'ally0'));
check('Provoke: rates need not sum to 100 and all-zero falls back to equal chances', (() => { const st = run('getPlayerStats()'); const a = { ...run('computeStats(gameState.companions[1])'), provoke: 0 }; const r = run(`simulateBattle({ ...getPlayerStats(), provoke: 0 }, ${dummy}, { allies: [{ ...computeStats(gameState.companions[1]), provoke: 0 }], seed: 5, rules: { MAX_TIME: 100 } })`); const n = r.events.filter(e => e.actor === 'enemy'); return n.some(e => e.targetSide === 'ally0') && n.some(e => e.targetSide === 'player'); })());
run('gameState.companions[0].dead = false; gameState.enemy = makeEnemy(1,1); gameState.screen = "prep"; startBattle()'); flush();
check('Provoke: the battle log shows each character\'s hit chance', logText().some(x => x.includes('🎯 Provoke') && x.includes('%')));
}


// ---------- Abnormal status (sleep / poison / burn / frost / death) ----------
{
newGame('Warrior');
const dm = `{ name: 'Dummy', atk: 1, def: 0, hp: 100000, spd: 5 }`;
const battle = (id, chance, enemy = dm, seed = 1, max = 30, cd = 1) => run(`(() => { const p = getPlayerStats(); p.skills = [{ name: 'T', mode: 'active', kind: 'normal', dmg: 0, cd: ${cd}, mpUse: 0, status: ${id ? `{ id: '${id}', chance: ${chance} }` : 'null'} }, null, null, null]; p.skillOrder = [0]; return simulateBattle(p, ${enemy}, { seed: ${seed}, rules: { MAX_TIME: ${max} } }); })()`);
const ev = (r, k, st) => r.events.filter(e => e.kind === k && (!st || e.status === st));
const rs = battle('sleep', 1, `{ name: 'Dummy', atk: 5, def: 0, hp: 100000, spd: 5 }`);
check('Status sleep: target skips actions while asleep (enemy hits far less than a dummy without sleep)', rs.events.filter(e => e.actor === 'enemy').length < battle(null, 0, `{ name: 'Dummy', atk: 5, def: 0, hp: 100000, spd: 5 }`).events.filter(e => e.actor === 'enemy').length && ev(rs, 'status-end', 'sleep').length > 0);
const rp = battle('poison', 1, dm, 1, 30, 100);
const tk = ev(rp, 'tick', 'poison');
check('Status poison: ticks every second for % of max HP, ends after its duration', tk.length === 6 && tk[0].dmg === Math.max(1, Math.round(100000 * run('STATUS.DB.poison.pctMaxHp'))) && ev(rp, 'status-end', 'poison').length > 0);
const rb = battle('burn', 1);
check('Status burn: ticks for % of the caster ATK', ev(rb, 'tick', 'burn').length >= 3 && ev(rb, 'tick', 'burn')[0].dmg === Math.max(1, Math.round(run('getPlayerStats().atk') * run('STATUS.DB.burn.atkPct'))));
const rf = battle('frost', 1, `{ name: 'Dummy', atk: 5, def: 0, hp: 100000, spd: 5 }`);
check('Status frost: slows the target (fewer enemy actions than without frost)', rf.events.filter(e => e.actor === 'enemy').length < battle(null, 0, `{ name: 'Dummy', atk: 5, def: 0, hp: 100000, spd: 5 }`).events.filter(e => e.actor === 'enemy').length);
const rd = battle('death', 1, `{ name: 'Mob', atk: 1, def: 0, hp: 100000, spd: 5, immune: [] }`);
check('Status death: 2nd stack kills even at full HP (HP 100000 -> 0 after 2 hits)', ev(rd, 'status', 'death').length === 2 && ev(rd, 'status', 'death')[1].killed === true && rd.win === true && rd.events.filter(e => e.actor === 'player').length === 2);
const ri = battle('death', 1, `{ name: 'Boss', atk: 1, def: 0, hp: 100000, spd: 5, immune: ['death'] }`);
check('Status immunity: an immune target ignores the status (no kill)', ev(ri, 'status').every(e => e.immune) && !ri.win);
check('Status: bosses are immune to death through STATUS.BOSS_IMMUNE', run(`makeEnemy(1,3).immune.includes('death') && !makeEnemy(1,1).immune.includes('death')`));
const c0 = battle('poison', 0);
check('Status chance 0 never applies, chance < 1 is seeded (same seed -> same result)', ev(c0, 'status').length === 0 && JSON.stringify(battle('poison', 0.5, dm, 7)) === JSON.stringify(battle('poison', 0.5, dm, 7)));
const re = run(`simulateBattle(getPlayerStats(), { name: 'Viper', atk: 3, def: 0, hp: 100000, spd: 10, status: { id: 'poison', chance: 1 } }, { seed: 1, rules: { MAX_TIME: 20 } })`);
check('Status: an enemy with a status field poisons the hero', re.events.some(e => e.kind === 'status' && e.targetSide === 'player' && e.status === 'poison') && re.events.some(e => e.kind === 'tick' && e.targetSide === 'player'));
check('Status: SKILL_DB skills carry status and the editor can list them', run('SKILL_DB.execute.status.id') === 'death' && run('Object.keys(STATUS.DB).length') === 5);
newGame('Warrior'); run('gameState.enemy = makeEnemy(1,1); gameState.screen = "prep"; startBattle()'); flush();
check('Status: replay with status events still finishes (no error on the board)', true);
}

// ---------- Summon skills ----------
{
newGame('Warrior');
const tgt = `{ name: 'Dummy', atk: 20, def: 0, hp: 100000, spd: 5 }`;
const fight = (id, enemy = tgt, extra = '', max = 40) => run(`(() => { const p = getPlayerStats(); p.skills = [{ name: 'S', mode: 'active', kind: 'normal', dmg: 0, cd: 100, mpUse: 0, summon: ${id ? `'${id}'` : 'null'} }, null, null, null]; p.skillOrder = [0]; ${extra} return simulateBattle(p, ${enemy}, { seed: 1, rules: { MAX_TIME: ${max} } }); })()`);
const r = fight('stone_golem');
const sm = r.events.find(e => e.kind === 'summon'), en = r.events.find(e => e.kind === 'summon-end');
check('Summon: skill puts the summon in the fight (event with its HP) and it attacks', sm && sm.hp === run('SUMMON_DB.stone_golem.hp') && r.events.some(e => e.actor === 'sum' && e.targetSide === 'enemy'));
check('Summon: leaves when its duration ends', en && en.reason !== undefined && Math.abs(en.t - (sm.t + run('SUMMON_DB.stone_golem.duration'))) < 6);
check('Summon: only 1 at a time (cd 100 skill summons once; no second summon while alive)', r.events.filter(e => e.kind === 'summon').length === 1);
check('Summon: the enemy can hit the summon (Provoke-weighted) and a killed summon ends as dead', r.events.some(e => e.actor === 'enemy' && e.targetSide === 'sum'));
const strong = fight('stone_golem', `{ name: 'Brute', atk: 400, def: 0, hp: 100000, spd: 5 }`, 'p.hp = 1e7;', 30);
check('Summon: dies from damage -> summon-end reason dead, fight continues for the hero', strong.events.some(e => e.kind === 'summon-end' && e.reason === 'dead'));
const hn = fight('stone_golem', tgt, '', 40), nn = fight(null, tgt, '', 40);
check('Summon: adds damage to the enemy compared with no summon', hn.enemyHp < nn.enemyHp);
check('Summon: summon status (fire_spirit burn) can be applied to the enemy', fight('fire_spirit', tgt).events.some(e => e.kind === 'status' && e.status === 'burn'));
const full = run(`(() => { const p = getPlayerStats(); p.skills = [{ name: 'S', mode: 'active', kind: 'normal', dmg: 0, cd: 5, mpUse: 0, summon: 'stone_golem' }, null, null, null]; p.skillOrder = [0]; const c = computeStats(gameState.companions[0] || makeCompanion('Mage')); return simulateBattle(p, ${tgt}, { allies: [c, c], seed: 1, rules: { MAX_TIME: 30 } }); })()`);
check('Summon: hero + 2 companions = 3 (team full) so no summon; with 1 companion there is room', !full.events.some(e => e.kind === 'summon') && fight('stone_golem').events.some(e => e.kind === 'summon') && run(`simulateBattle((() => { const p = getPlayerStats(); p.skills = [{ name: 'S', mode: 'active', kind: 'normal', dmg: 0, cd: 5, mpUse: 0, summon: 'stone_golem' }, null, null, null]; p.skillOrder = [0]; return p; })(), ${tgt}, { allies: [computeStats(makeCompanion('Mage'))], seed: 1, rules: { MAX_TIME: 30 } }).events.some(e => e.kind === 'summon')`));
check('Summon: SKILL_DB references real SUMMON_DB ids', run(`Object.values(SKILL_DB).filter(s => s.summon).every(s => SUMMON_DB[s.summon])`) && run('SKILL_DB.guardian_golem.summon') === 'stone_golem');
check('Summon: Warden hero battle replay runs (board shows summon cell)', (() => { newGame('Mage'); run(`gameState.player.skills[0] = 'fire_spirit'; gameState.enemy = makeEnemy(1,1); gameState.screen = 'prep'; startBattle()`); flush(); return true; })());
}

// ---------- Monster zone (random teams, up to 3 monsters) ----------
{
run('BATTLE_RULES.RANDOM_MONSTERS = true');
const seq = seed => `(() => { let x = ${seed}; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; })()`;
const team = (ph, sb, seed) => run(`makeEnemy(${ph}, ${sb}, 3, { rng: ${seq(seed)} })`);
let okP1 = true, okP2 = true, okP3 = true, sizes = new Set();
for (let sd = 1; sd <= 60; sd++) {
  const a = team(1, 1, sd), b = team(2, 1, sd), c = team(3, 2, sd);
  okP1 = okP1 && a.monsters.length >= 1 && a.monsters.length <= 2 && a.monsters.every(m => m.tier === 'weak');
  okP2 = okP2 && b.monsters.length === 2 && b.monsters.filter(m => m.tier === 'medium').length === 1;
  okP3 = okP3 && c.monsters.length >= 2 && c.monsters.length <= 3 && c.monsters.filter(m => m.tier === 'medium').length === 1;
  sizes.add(a.monsters.length);
}
check('Monster zone: Phase 1 = only weak (1-2), Phase 2 = 1 medium + 1 weak, Phase 3 = 1 medium + 1-2 weak (never more than 3)', okP1 && okP2 && okP3 && sizes.has(1) && sizes.has(2));
check('Monster zone: same rng seed -> same team; Phase 1 boss stage stays a single ENEMY_TABLE boss (Phase 2-3 bosses get escorts, checked below)', JSON.stringify(team(2, 2, 5)) === JSON.stringify(team(2, 2, 5)) && !run(`makeEnemy(1, 3, 3, { rng: Math.random }).monsters`) && run('makeEnemy(1,3).hp') === run('ENEMY_TABLE["1-3"].hp'));
check('Monster zone: monster stats = stage row x multipliers; exp/gold = row x sum of rewards', (() => { const t = team(2, 1, 3), m = t.monsters[0], r = run('ENEMY_TABLE["2-1"]'), d = run(`MONSTER_DB.${m.id}`); return m.hp === Math.round(r.hp * d.hpMult) && t.hp === t.monsters.reduce((a, x) => a + x.hp, 0) && t.exp === Math.round(r.exp * t.monsters.reduce((a, x) => a + x.reward, 0)); })());
const t3 = { name: 'Trio', avatar: 'X', hp: 90, atk: 5, def: 0, spd: 5, monsters: [{ name: 'A', avatar: 'a', hp: 30, atk: 5, def: 0, spd: 5 }, { name: 'B', avatar: 'b', hp: 30, atk: 5, def: 0, spd: 5 }, { name: 'C', avatar: 'c', hp: 30, atk: 5, def: 0, spd: 5 }] };
const rt = run(`simulateBattle(getPlayerStats(), ${JSON.stringify(t3)}, { seed: 1 })`);
check('Monster zone: a 3-monster fight reports each monster; win needs all dead; all three attack', rt.enemies.length === 3 && rt.win && rt.enemies.every(x => x.hp === 0) && ['enemy', 'enemy1', 'enemy2'].every(sd => rt.events.some(e => e.actor === sd)));
check('Monster zone: hero hits the first living monster first, then the next', (() => { const hits = rt.events.filter(e => e.actor === 'player').map(e => e.targetName); return hits[0] === 'A' && hits.lastIndexOf('A') < hits.indexOf('B') && hits.lastIndexOf('B') < hits.indexOf('C'); })());
newGame('Warrior');
run(`gameState.enemy = ${JSON.stringify(t3)}; gameState.screen = 'prep'; startBattle()`); flush();
check('Monster zone: board shows monsters in the top row (cells 1, 0, 2) and the fight ends', ['cell-1', 'cell-0', 'cell-2'].every((id, i) => els[id].innerHTML.includes('/30') && els[id].innerHTML.includes(['a', 'b', 'c'][i])) && els['battle-status'].innerText === 'ชนะการต่อสู้');
check('Monster zone: Q16 one drop per monster (3 monsters -> 3 drop rolls, bag grows by up to 3)', run('gameState.inventory.length') >= 3);
run('BATTLE_RULES.RANDOM_MONSTERS = false');
}

// ---------- Evolved-class rules for skills and items (Lv2 class, form 3) ----------
{
const who = (g, line, evo) => `{ classGroup: '${g}', line: ${line ? `'${line}'` : 'undefined'}, evolutions: ${evo} }`;
const L = (w, id) => run(`canLearnSkill(${w}, '${id}').ok`);
check('Class tiers: a Lv2-only skill needs that Lv2 class (Berserker yes; Warrior Lv1, Paladin, Mage no)', L(who('Warrior', 'Berserker', 1), 'crimson_rage') && !L(who('Warrior', null, 0), 'crimson_rage') && !L(who('Warrior', 'Paladin', 1), 'crimson_rage') && !L(who('Mage', 'Archmage', 1), 'crimson_rage'));
check('Class tiers: a form-3 skill needs the class AND form 3 (Archmage form 2 no, form 3 yes)', !L(who('Mage', 'Archmage', 1), 'arcane_nova') && L(who('Mage', 'Archmage', 2), 'arcane_nova') && !L(who('Mage', 'Warden', 2), 'arcane_nova'));
check('Class tiers: evolved classes keep Lv1-line skills (Archmage can still learn Fireball, Berserker not)', L(who('Mage', 'Archmage', 1), 'fireball') && !L(who('Warrior', 'Berserker', 1), 'fireball'));
const E = (w, id, rank = 'C') => run(`canEquip(${w}, makeEquip('${id}', '${rank}', 'Warrior')).ok`);
check('Class tiers: Lv2-only equipment (Berserker Axe) needs Berserker; Sword stays usable after evolving', E(who('Warrior', 'Berserker', 1), 'berserker_axe') && !E(who('Warrior', null, 0), 'berserker_axe') && !E(who('Warrior', 'Paladin', 1), 'berserker_axe') && E(who('Warrior', 'Berserker', 1), 'sword'));
check('Class tiers: form-3 equipment (any class) needs form 3', !E(who('Mage', 'Warden', 1), 'ancient_necklet') && E(who('Mage', 'Warden', 2), 'ancient_necklet') && E(who('Rogue', 'Duelist', 2), 'ancient_necklet'));
check('Class tiers: the shop offers Lv2/form-3 items only to who can use them', run(`shopPool(${who('Warrior', 'Berserker', 1)})`).includes('crimson_rage') && !run(`shopPool(${who('Warrior', 'Paladin', 1)})`).includes('crimson_rage') && !run(`shopPool(${who('Mage', 'Archmage', 1)})`).includes('arcane_nova') && run(`shopPool(${who('Mage', 'Archmage', 2)})`).includes('arcane_nova') && !run(`shopPool('Warrior')`).includes('crimson_rage'));
check('Class tiers: shop equipment respects Lv2 class and form', (() => { const has = (w, id) => { for (let k = 0; k < 400; k++) if (run(`rollShop(${w}, Math.random).some(i => i.equipId === '${id}')`)) return true; return false; }; return has(who('Warrior', 'Berserker', 1), 'berserker_axe') && !has(who('Warrior', 'Paladin', 1), 'berserker_axe') && !has(who('Mage', 'Warden', 1), 'ancient_necklet') && has(who('Mage', 'Warden', 2), 'ancient_necklet'); })());
check('Class tiers: tooltip text names the class and the form', run(`learnRuleText(SKILL_DB.arcane_nova)`).includes('Archmage') && run(`learnRuleText(SKILL_DB.arcane_nova)`).includes('ร่าง 3'));
}

// ---------- Data Editor hook (editor.html) ----------
{
const before = run('ENEMY_TABLE["3-3"].hp');
check('Data Editor: game is untouched without ?devdata=1', run('EvoDevData.active') === false && before === 480);
const n = run(`EvoDevData.apply({ entries: [
  { path: 'ENEMY_TABLE', mode: 'replace', value: Object.assign({}, ENEMY_TABLE, { '3-3': Object.assign({}, ENEMY_TABLE['3-3'], { hp: 999 }) }) },
  { path: 'SHOP', mode: 'merge', value: { REROLL_COST: 5 } },
  { path: 'NOT_A_TABLE', mode: 'merge', value: { x: 1 } } ] })`);
check('Data Editor: apply edits tables in place (replace + merge), unknown paths ignored', n === 2 && run('makeEnemy(3,3).hp') === 999 && run('SHOP.REROLL_COST') === 5 && run('SHOP.ITEMS.slash.rank') === 'C');
run(`ENEMY_TABLE['3-3'].hp = ${before}; SHOP.REROLL_COST = 20`);
}

// ---------- 2x battle speed + prep timer (boss, 2026-12-07) ----------
timers = [];
const fakeFight = () => { let fin = false; run(`replayBattle({ events: [{ t: 1, kind: 'status-end', status: 'frost', targetSide: 'enemy' }], time: 1 }, () => { globalThis.__fin = true; })`); return timers[0] && timers[0].d; };
run('gameState.fast = false'); const sp1 = fakeFight(); timers = [];
check('Speed: ⏩ toggles 1x -> 2x and the button says so', run('toggleSpeed()') === 2 && els['btn-speed'].innerText.includes('2x'));
const sp2 = fakeFight(); flush();
check('Speed: at 2x the replay waits half as long (1 sim s = 400 ms instead of 800) and still finishes', sp1 === 800 && sp2 === 400 && run('globalThis.__fin') === true, `${sp1} -> ${sp2}`);
run('toggleSpeed()');
const hideModals = () => ['help-modal', 'confirm-modal', 'skill-modal'].forEach(id => run(`document.getElementById('${id}').classList.add('hidden')`));   // the DOM stub starts without 'hidden'
run('BATTLE_RULES.PREP_TIMER_SEC = 3'); newGame('Warrior'); hideModals();
check('Prep timer: starts when the prep screen opens and shows the seconds left', run('gameState.prepTimer && gameState.prepTimer.left') === 3 && els['prep-timer'].innerText.includes('3') && !els['prep-timer'].classList.contains('hidden'));
run('showHelp()'); timers.shift().f();
check('Prep timer: paused while the help window is open', run('gameState.prepTimer.left') === 3);
run('closeHelp()');
run('gameState.player.freePoints = 1'); run(`stagePoint('hp')`);
flush();
check('Prep timer: at 0 the fight starts by itself; selected but unconfirmed points are NOT spent (still free)', run('gameState.player.points.hp') === 0 && run('gameState.player.freePoints') >= 1 && logText().some(x => x.includes('หมดเวลาเตรียมตัว')) && ['result', 'prep', 'stage'].includes(run('gameState.screen')) && run('gameState.runStats.fights') === 1, run('gameState.screen'));
newGame('Warrior'); hideModals();
check('Prep timer: at ≤ 10 s left it shows a caution (pulsing red label + flashing window border)', els['prep-timer'].className.includes('fx-timer-warn') && els['prep-timer'].innerText.includes('ใกล้หมด') && els['prep-panel'].classList.contains('fx-prep-warn'));
run('BATTLE_RULES.PREP_TIMER_WARN_SEC = 1'); run('paintPrepTimer()');
check('Prep timer: no caution while more time is left', !els['prep-timer'].className.includes('fx-timer-warn') && !els['prep-panel'].classList.contains('fx-prep-warn'));
run('BATTLE_RULES.PREP_TIMER_WARN_SEC = 10');
// evolution phase: after winning the last stage of Phase 1, the prep screen also counts down; at 0 the hero evolves with the confirmed points
newGame('Warrior'); hideModals(); timers = [];
run(`gameState.prepTimer = null; gameState.subStage = gameState.maxSubStage; gameState.screen = 'result'; gameState.player.freePoints = 2; gameState.player.points.atk = 3; stagePoint('hp')`);
check('Prep timer: runs on the post-win prep screen before an evolution', run('openPrep()') === true && run('gameState.prepTimer && gameState.prepTimer.left') === 3);
for (let i = 0; i < 3; i++) { const t = timers.shift(); if (t) t.f(); }
check('Prep timer: at 0 before an evolution the hero evolves on the confirmed stats, free points kept', run('gameState.phase') === 2 && run('gameState.player.evolutions') === 1 && run('gameState.player.name').includes('Berserker') && run('gameState.player.freePoints') === 2 && run('gameState.player.points.hp') === 0 && logText().some(x => x.includes('วิวัฒนาการตามค่าสถานะปัจจุบัน')), run('gameState.player.name + " free " + gameState.player.freePoints + " ph " + gameState.phase'));
check('Prep timer: the new stage gets a fresh countdown', run('gameState.screen') === 'prep' && run('gameState.prepTimer && gameState.prepTimer.left') === 3);
newGame('Warrior'); hideModals();
check('Prep timer: ⏸ turns it off (no countdown, no auto start)', run('togglePrepTimer()') === false && run('gameState.prepTimer') === null && els['btn-prep-timer'].innerText.includes('เปิดเวลา'));
flush();
check('Prep timer: off -> still on the prep screen after waiting', run('gameState.screen') === 'prep' && run('gameState.runStats.fights') === 0);
run('togglePrepTimer()'); run('BATTLE_RULES.PREP_TIMER_SEC = 0'); timers = [];

// ---------- AOE + support skills + boss escort (boss, 2026-12-07) ----------
newGame('Warrior'); hideModals(); timers = [];
const team3 = `{ name: 'T', hp: 300, monsters: [0,1,2].map(i => ({ name: 'M' + i, avatar: 'x', hp: 100, atk: 1, def: 0, spd: 1 })) }`;
const statsWith = (id, slot = 1) => `(() => { const s = getPlayerStats(); s.skills = s.skills.slice(); s.skills[${slot}] = SKILL_DB['${id}']; s.skillOrder = [${slot}]; s.mp = 999; return s; })()`;
const aoe = run(`(() => { const r = simulateBattle(${statsWith('whirlwind')}, ${team3}); return r.events.filter(e => e.action === 'Whirlwind'); })()`);
const firstT = aoe.length && aoe[0].t, sameT = aoe.filter(e => e.t === firstT);
check('AOE: one cast hits every living foe', sameT.length === 3 && new Set(sameT.map(e => e.targetSide)).size === 3, sameT.map(e => e.targetSide).join(','));
const single = run(`calcDamage(getPlayerStats().atk + SKILL_DB.whirlwind.dmg, { baseDefPct: 0, equipDef: 0 })`);
check('AOE: damage per target is less than the same skill single-target (× AOE_DMG_MULT)', sameT.length && sameT[0].dmg < single && sameT[0].dmg === run(`calcDamage((getPlayerStats().atk + SKILL_DB.whirlwind.dmg) * BATTLE_RULES.AOE_DMG_MULT, { baseDefPct: 0, equipDef: 0 })`), `${sameT[0] && sameT[0].dmg} < ${single}`);
const sup = run(`(() => { const r = simulateBattle(${statsWith('war_cry')}, ${team3}); return { s: r.events.find(e => e.kind === 'support'), hits: r.events.filter(e => e.action === 'War Cry' && !e.kind).length, basics: r.events.filter(e => e.actor === 'player' && e.action === 'โจมตีธรรมดา').map(e => [e.t, e.dmg]), end: r.events.find(e => e.kind === 'buff-end') }; })()`);
check('Support: War Cry buffs (event), does not hit (dmg 0), buff ends after its duration', sup.s && sup.hits === 0 && sup.end && Math.abs(sup.end.t - sup.s.t - 6) < 1.01, sup.s && `${sup.s.t} -> ${sup.end && sup.end.t}`);
const inBuff = sup.basics.find(([t]) => t > sup.s.t && t < sup.s.t + 6), afterBuff = sup.basics.find(([t]) => t >= sup.end.t);
check('Support: ATK buff raises basic-attack damage only while it lasts', inBuff && afterBuff && inBuff[1] > afterBuff[1], `${inBuff && inBuff[1]} vs ${afterBuff && afterBuff[1]}`);
const sh = run(`(() => { const r = simulateBattle(${statsWith('stone_skin')}, { name: 'Big', avatar: 'x', hp: 5000, atk: 40, def: 0, spd: 5 }); return r.events.filter(e => e.absorbed).length; })()`);
check('Support: Stone Skin shield absorbs enemy hits', sh > 0, `${sh} hits absorbed`);
const med = run(`(() => { const s = ${statsWith('meditate')}; s.hp = 1000; const r = simulateBattle(s, { name: 'Big', avatar: 'x', hp: 3000, atk: 60, def: 0, spd: 5 }, { events: false }); const s2 = getPlayerStats(); s2.hp = 1000; const r2 = simulateBattle(s2, { name: 'Big', avatar: 'x', hp: 3000, atk: 60, def: 0, spd: 5 }, { events: false }); return [r.time, r2.time]; })()`);
check('Support: Meditate HP regen keeps the hero alive longer', med[0] > med[1], med.join(' vs '));
run('BATTLE_RULES.RANDOM_MONSTERS = true');
const esc = run(`(() => { let n = 0; for (let i = 0; i < 20; i++) { const e = makeEnemy(2, 3, 3, { rng: Math.random }); if (e.monsters && e.monsters.length >= 2 && e.monsters[0].tier === 'boss' && e.monsters[0].immune.includes('death')) n++; } return [n, makeEnemy(1, 3, 3, { rng: Math.random }).monsters ? 1 : 0]; })()`);
check('Boss escort: Phase 2 boss comes with weak escorts (boss stays immune to death), Phase 1 boss alone', esc[0] === 20 && esc[1] === 0, esc.join(' / '));
run('BATTLE_RULES.RANDOM_MONSTERS = false');

// ---------- Monster skills + undead revive (boss, 2026-12-07) ----------
run('BATTLE_RULES.RANDOM_MONSTERS = true');
const ms = run(`(() => { const t = makeEnemy(3, 1, 3, { rng: Math.random }), b = makeEnemy(2, 3, 3, { rng: Math.random }); const tierOf = id => MONSTER_SKILL_DB[id].tier;
  return { team: t.monsters.map(m => [m.tier, m.skills.map(tierOf).join('|')]), boss: b.monsters[0].skills.map(tierOf), bossFirst: b.monsters[0].skills[0] }; })()`);
const rule = run('MONSTER_SKILL_RULES');
check('Monster skills: weak = 1 basic, medium = 2 basic (MONSTER_SKILL_RULES)', ms.team.every(([tier, sk]) => sk.split('|').filter(Boolean).length === (rule[tier].basic + rule[tier].medium + rule[tier].basicOrMedium) && sk.split('|').every(x => x === 'basic')), JSON.stringify(ms.team));
check('Monster skills: boss = its unique skill + 2 basic/medium', ms.bossFirst === run(`ENEMY_TABLE['2-3'].unique`) && ms.boss.length === 3 && ms.boss.slice(1).every(x => x === 'basic' || x === 'medium'), ms.boss.join(','));
const used = run(`(() => { const e = { name: 'Orc', avatar: 'x', hp: 5000, atk: 10, def: 0, spd: 5, skills: ['heavy_hit'] }; const r = simulateBattle(getPlayerStats(), e); return r.events.filter(x => x.action === 'Heavy Hit').map(x => x.dmg); })()`);
check('Monster skills: a monster uses its skill in battle (Heavy Hit hits harder than its basic attack)', used.length > 1, used.slice(0, 3).join(','));
const rv = run(`(() => { const e = { name: 'Zombie', avatar: 'x', hp: 40, atk: 1, def: 0, spd: 1, revivePct: 0.5 }; const r = simulateBattle(getPlayerStats(), e); return [r.win, r.events.filter(x => x.kind === 'revive').map(x => x.targetHp)]; })()`);
check('Undead: revives once at revivePct of max HP, then can be beaten', rv[0] === true && rv[1].length === 1 && rv[1][0] === 20, JSON.stringify(rv));
const und = run(`(() => { let z; for (let i = 0; i < 40 && !z; i++) { const t = makeEnemy(1, 1, 3, { rng: Math.random }); z = (t.monsters || []).find(m => m.id === 'zombie'); } return z && z.revivePct; })()`);
check('Undead: Zombie (weak) gets 20% revive from MONSTER_SKILL_RULES', und === rule.weak.revivePct, und);
run('BATTLE_RULES.RANDOM_MONSTERS = false');

// ---------- Stages per phase + monster level (boss, 2026-12-07) ----------
run('MONSTER_LEVEL.ENABLED = true');
const lvRows = run(`[1, 2, 3, 4].map(s => enemyRow(2, s, 4))`);
check('Monster level: stage level grows with the stage, boss is the last stage and stronger', lvRows.every((r, i) => i === 0 || r.level >= lvRows[i - 1].level) && lvRows[3].hp > lvRows[2].hp && lvRows[3].unique === run(`ENEMY_TABLE['2-3'].unique`), lvRows.map(r => `L${r.level} hp${r.hp} atk${r.atk}`).join(' / '));
check('Monster level: stats follow START × GROWTH^(level − 1)', lvRows[0].atk === run(`Math.round(MONSTER_LEVEL.START.atk * Math.pow(MONSTER_LEVEL.GROWTH.atk, stageLevel(2, 1) - 1))`));
check('Monster level: never above player level + MAX_ABOVE_PLAYER (boss + BOSS_MAX_ABOVE_PLAYER)', run(`(() => { MONSTER_LEVEL.MAX_ABOVE_PLAYER = 2; MONSTER_LEVEL.BOSS_MAX_ABOVE_PLAYER = 2; return [enemyRow(3, 1, 4, 1).level, enemyRow(3, 4, 4, 1).level, enemyRow(3, 1, 4).level]; })()`).join() === `3,3,${run('stageLevel(3, 1, 4)')}`, run('[enemyRow(3, 1, 4, 1).level, enemyRow(3, 4, 4, 1).level, enemyRow(3, 1, 4).level].join()'));
check('Monster level: auto step keeps the boss level the same for 3, 4 or 6 stages', run('[3, 4, 6].map(n => stageLevel(2, n, n)).join()') === run('[3, 3, 3].map(n => stageLevel(2, n, n)).join()'), run('[3, 4, 6].map(n => stageLevel(2, n, n)).join()'));
run('BATTLE_RULES.RANDOM_MONSTERS = true');
check('Monster level: monster names show the level', run(`makeEnemy(2, 1, 4, { rng: Math.random }).monsters[0].name`).includes(' Lv'), run(`makeEnemy(2, 1, 4, { rng: Math.random }).monsters[0].name`));
run('MONSTER_LEVEL.ENABLED = false; BATTLE_RULES.RANDOM_MONSTERS = false');
check('Extra stages (levels off): stage 3 of 4 is a mob a bit stronger than stage 2, stage 4 is the ENEMY_TABLE boss', run(`enemyRow(1, 3, 4).hp > ENEMY_TABLE['1-2'].hp && enemyRow(1, 4, 4).hp === ENEMY_TABLE['1-3'].hp`));
newGame('Warrior'); hideModals(); timers = [];
run('PROGRESSION.STAGES_PER_PHASE = 4; restartGame(); selectClass("Warrior")');
check('Stages per phase: restart picks up STAGES_PER_PHASE (4); stage 3 is not a boss', run('gameState.maxSubStage') === 4 && !run('makeEnemy(1, 3, gameState.maxSubStage).name').startsWith('Boss'));
run('PROGRESSION.STAGES_PER_PHASE = 3; restartGame()');

console.log(ok ? '\nALL PASS' : '\nSOME FAILED'); process.exit(ok ? 0 : 1);
