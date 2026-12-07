// Evo Duelist – balance runner (Tester · F2/F3/F4)
// Plays full 9-stage runs of the REAL game file headless (no browser), with simple bots,
// and writes a summary table + one CSV row per run so the boss can collect balance data.
//
// Run from the repo root:
//   node ai-docs/tools/runner.js [file] [runs] [csvOut]
//   e.g. node ai-docs/tools/runner.js GoT-v2.html 100 data/runs/latest.csv
//
// Bots (how a run spends free points, and whether it shops):
//   atk / hp / spd / mp – all free points into one stat (single-focus build)
//   mixed          – rotate ATK → HP → MP
//   random         – each point into a random stat
//   *+shop         – same, and before each fight buys the best book it can afford and learns it
//                    into an empty slot (normal 2, slot 3, Ultimate), dropped books too;
//                    also buys equipment for empty slots and wears the best item per slot (C4)
// One attempt per stage: a loss ends the run (so "clear %" = win rate of the whole run).
// Battles are deterministic; runs differ through random points, shop stock and drops.
const fs = require('fs'), vm = require('vm'), path = require('path');
const file = process.argv[2] || 'GoT-v2.html';
const RUNS = +(process.argv[3] || 100);
const csvOut = process.argv[4] || '';
const html = fs.readFileSync(file, 'utf8');
const scripts = [...html.matchAll(/<script(?: id="[^"]*")?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
// the game's numbers live in data/game-data.js next to the game file (loaded first, like <script src> in the page)
scripts.unshift(require('fs').readFileSync(require('path').join(require('path').dirname(file), 'data/game-data.js'), 'utf8'));

// minimal DOM stub (same idea as check-game.js)
let els = {};
const mk = () => { let h = ''; const e = { innerText: '', disabled: false, scrollTop: 0, scrollHeight: 0, kids: [], cls: new Set(),
  get classList() { const c = this.cls; return { add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x) }; },
  appendChild(c) { this.kids.push(c); }, scrollIntoView() {},
  get innerHTML() { return h; }, set innerHTML(v) { h = v; this.kids = []; } }; e.children = [{ innerText: '' }]; return e; };
const ctx = { console: { log() {} }, Date, Math, alert() {}, setTimeout() {},
  document: { getElementById: id => els[id] || (els[id] = mk()), createElement: () => mk() } };
ctx.window = ctx;
vm.createContext(ctx);
scripts.forEach(s => vm.runInContext(s, ctx));
const run = c => vm.runInContext(c, ctx);
// keep the combat log from growing forever
run(`log = function () {}`);

const STATS = ['atk', 'hp', 'spd', 'mp'];
function spendPoints(bot, st) {
  while (run('gameState.player.freePoints') > 0) {
    let k = bot;
    if (bot === 'mixed') k = STATS[st.mix++ % STATS.length];
    if (bot === 'random') k = STATS[Math.floor(Math.random() * STATS.length)];
    run(`assignPoint('${k}')`);
  }
}

// shop bot: buy the most expensive affordable book that fits an empty slot, then learn books from the bag
function shopAndLearn() {
  run(`(() => {
    const p = gameState.player;
    const fits = id => validSlots(SKILL_DB[id]).some(i => !p.skills[i]);
    const shop = (gameState.shop || []).map((it, i) => ({ it, i }))
      .filter(x => x.it.type === 'book' && x.it.buyPrice <= gameState.gold && fits(x.it.skillId))
      .sort((a, b) => b.it.buyPrice - a.it.buyPrice);
    if (shop.length) buyItem(shop[0].i);
    // C4: buy equipment for empty slots it can wear (cheapest first), then wear the best item per slot from the bag
    const eqShop = (gameState.shop || []).map((it, i) => ({ it, i }))
      .filter(x => x.it.type === 'equip' && x.it.buyPrice <= gameState.gold && !p.equipment[x.it.slot] && canEquip(p, x.it).ok)
      .sort((a, b) => a.it.buyPrice - b.it.buyPrice);
    if (eqShop.length) buyItem(eqShop[0].i);
    const score = it => it ? (it.atk || 0) * 2 + (it.def || 0) * 2 + (it.hp || 0) / 5 + (it.spd || 0) * 3 + (it.mp || 0) / 10 : -1;
    for (let i = gameState.inventory.length - 1; i >= 0; i--) {
      const it = gameState.inventory[i];
      if (it.type === 'equip' && canEquip(p, it).ok && score(it) > score(p.equipment[it.slot])) { equipItem(i); i = gameState.inventory.length; }
    }
    for (let i = gameState.inventory.length - 1; i >= 0; i--) {
      const it = gameState.inventory[i];
      if (it.type !== 'book') continue;
      const slot = validSlots(SKILL_DB[it.skillId]).find(s => !p.skills[s]);
      if (slot !== undefined) learnSkill(i, slot);
    }
  })()`);
}

function playRun(cls, bot) {
  const base = bot.replace('+shop', ''), shop = bot.endsWith('+shop');
  els = {};
  run(`Object.assign(gameState, { phase: 1, subStage: 1, gold: 50, inventory: [], shop: [], inBattle: false, screen: 'class', player: null, enemy: null }); selectClass('${cls}')`);
  const st = { mix: 0 }, out = { cls, bot, total: 0, cleared: 0, lostAt: '', bossHp: [], learned: 0 };
  const total = out.total = run('gameState.maxPhase * gameState.maxSubStage');
  for (let i = 0; i < total; i++) {
    spendPoints(base, st);
    if (shop) shopAndLearn();
    const stage = `${run('gameState.phase')}-${run('gameState.subStage')}`;
    const r = run(`(() => { gameState.screen = 'battle'; const r = simulateBattle(getPlayerStats(), gameState.enemy, { events: false }); endBattle(r); return r; })()`);
    if (stage.endsWith('-' + run('gameState.maxSubStage'))) out.bossHp.push(r.win ? Math.round(100 * r.playerHp / r.playerMaxHp) : 0);
    if (!r.win) { out.lostAt = stage; break; }
    out.cleared++;
    spendPoints(base, st); // points from the level-up on this win (matters before evolution)
    run(`gameState.screen = 'result'; nextStage()`);
  }
  const p = run('gameState.player');
  out.form = p.name; out.lvl = p.lvl; out.gold = run('gameState.gold');
  out.skills = run('gameState.player.skills.filter(Boolean).length');
  return out;
}

const CLASSES = ['Warrior', 'Mage', 'Rogue'];
const BOTS = ['atk', 'hp', 'spd', 'mp', 'mixed', 'random', 'atk+shop', 'hp+shop', 'spd+shop', 'mp+shop', 'random+shop'];
const rows = [];
const t0 = Date.now();
for (const cls of CLASSES) for (const bot of BOTS) for (let n = 0; n < RUNS; n++) rows.push(playRun(cls, bot));

// ---- summary ----
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
const mode = a => { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); return Object.entries(c).sort((x, y) => y[1] - x[1])[0] || ['-', 0]; };
console.log(`Evo Duelist runner · ${file} · ${RUNS} runs per class × bot · ${((Date.now() - t0) / 1000).toFixed(1)} s\n`);
console.log('class    bot          clear%  avgStages  loses most at   P3 boss HP% left  end LV  forms');
for (const cls of CLASSES) for (const bot of BOTS) {
  const g = rows.filter(r => r.cls === cls && r.bot === bot);
  const won = g.filter(r => r.cleared === r.total);
  const lost = mode(g.filter(r => r.lostAt).map(r => r.lostAt));
  const forms = Object.entries(g.reduce((c, r) => (c[r.form.replace(/ \(ร่าง \d\)/, '')] = (c[r.form.replace(/ \(ร่าง \d\)/, '')] || 0) + 1, c), {}))
    .map(([f, n]) => `${f} ${pct(n, g.length)}%`).join(', ');
  console.log(`${cls.padEnd(8)} ${bot.padEnd(12)} ${String(pct(won.length, g.length)).padStart(5)}%  ${(g.reduce((s, r) => s + r.cleared, 0) / g.length).toFixed(1).padStart(9)}  ${(lost[1] ? `${lost[0]} (${pct(lost[1], g.length)}%)` : '-').padEnd(14)}  ${String(avg(won.map(r => r.bossHp[2]))).padStart(16)}  ${String(avg(g.map(r => r.lvl))).padStart(6)}  ${forms}`);
}
const byClass = CLASSES.map(c => pct(rows.filter(r => r.cls === c && r.cleared === r.total).length, rows.filter(r => r.cls === c).length));
console.log(`\nClear % per class (all bots): ${CLASSES.map((c, i) => `${c} ${byClass[i]}%`).join(' · ')} · gap ${Math.max(...byClass) - Math.min(...byClass)} pts (draft target ≤ 15)`);

if (csvOut) {
  fs.mkdirSync(path.dirname(csvOut), { recursive: true });
  const head = 'class,bot,stages_cleared,lost_at,boss1_hp_pct,boss2_hp_pct,boss3_hp_pct,final_form,level,gold,skills_equipped';
  const lines = rows.map(r => [r.cls, r.bot, r.cleared, r.lostAt, ...[0, 1, 2].map(i => r.bossHp[i] ?? ''), `"${r.form}"`, r.lvl, r.gold, r.skills].join(','));
  fs.writeFileSync(csvOut, [head, ...lines].join('\n') + '\n');
  console.log(`CSV: ${csvOut} (${rows.length} rows)`);
}
