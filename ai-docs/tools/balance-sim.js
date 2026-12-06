// Evo Duelist – balance simulation (standalone, does NOT touch GoT.html)
// Run: node balance-sim.js [runs] [enemyStage]   e.g. node balance-sim.js 100 1-3
// Values marked GUESS are not approved by the boss yet (see ai-docs/agent.md).

const CONFIG = {
  K: 10,                 // action interval = K / SPD (agreed; value 10 is a GUESS)
  MP_REGEN: 0.27,        // MP regen per second = maxMP * 0.27 (agreed, trial value)
  MIN_DMG: 1,            // GUESS (Q8): damage = attack - enemy DEF, min 1
  DMG_VARIANCE: 0.10,    // GUESS: +/-10% random damage so 100 runs differ; 0 = deterministic
  ENEMY_SPD: { mob: 5, boss: 7 }, // GUESS (Q12): enemies have no SPD in the sheet yet
  MAX_TIME: 300,         // sim seconds before a draw
};

// 02_Classes_v2 – Lv2 base status (CD values are a GUESS in the sheet)
const CLASSES = {
  Berserker:  { atk: 33, def: 15, spd: 11, hp: 194, mp: 30, skill: { name: 'Power Slash',    mp: 14, dmg: 50, cd: 6 } },
  Paladin:    { atk: 30, def: 20, spd: 9,  hp: 230, mp: 30, skill: { name: 'Holy Strike',    mp: 15, dmg: 62, cd: 5 } },
  WuxiaHero:  { atk: 34, def: 12, spd: 9,  hp: 190, mp: 40, skill: { name: 'Sword Qi',       mp: 18, dmg: 62, cd: 5 } },
  Archmage:   { atk: 40, def: 5,  spd: 8,  hp: 130, mp: 70, skill: { name: 'Fire Tornado',   mp: 28, dmg: 70, cd: 6 } },
  Warden:     { atk: 30, def: 14, spd: 9,  hp: 190, mp: 60, skill: { name: 'Guardian Bolt',  mp: 20, dmg: 60, cd: 5 } },
  Warlock:    { atk: 34, def: 6,  spd: 8,  hp: 140, mp: 90, skill: { name: 'Curse Bolt',     mp: 22, dmg: 66, cd: 5 } },
  Shadow:     { atk: 24, def: 8,  spd: 15, hp: 130, mp: 45, skill: { name: 'Shadow Strike',  mp: 14, dmg: 50, cd: 6 } },
  Assassin:   { atk: 30, def: 5,  spd: 12, hp: 110, mp: 35, skill: { name: 'Execute',        mp: 20, dmg: 70, cd: 8 } },
  Duelist:    { atk: 26, def: 12, spd: 13, hp: 170, mp: 40, skill: { name: 'Riposte Thrust', mp: 16, dmg: 50, cd: 6 } },
};

// 08_Current_Data – Stat = (Base + Per*sub) * Phase
function enemyFor(stage) {
  const [phase, sub] = stage.split('-').map(Number);
  const boss = sub === 3;
  return {
    name: boss ? `Boss Phase ${phase}` : `Mob ${stage}`,
    hp: (40 + 25 * sub) * phase, atk: (8 + 4 * sub) * phase, def: (2 + 2 * sub) * phase,
    spd: boss ? CONFIG.ENEMY_SPD.boss : CONFIG.ENEMY_SPD.mob, mp: 0, skill: null,
  };
}

const roll = () => 1 + (Math.random() * 2 - 1) * CONFIG.DMG_VARIANCE;

function makeFighter(s) {
  return { ...s, curHp: s.hp, curMp: s.mp, next: CONFIG.K / s.spd, cdReady: 0, dealt: 0 };
}

// One battle on a simulated clock. Returns { win, time, hpLeft, dealt }
function battle(pStats, eStats, opts = {}) {
  const p = makeFighter(pStats), e = makeFighter(eStats);
  if (opts.dummy) { e.curHp = Infinity; e.atk = 0; }
  let t = 0, lastT = 0;
  const limit = opts.duration || CONFIG.MAX_TIME;
  while (p.curHp > 0 && e.curHp > 0) {
    // tie: higher SPD first, then player (GUESS)
    const actor = (p.next < e.next || (p.next === e.next && p.spd >= e.spd)) ? p : e;
    const target = actor === p ? e : p;
    t = actor.next;
    if (t > limit) break;
    for (const f of [p, e]) f.curMp = Math.min(f.mp, f.curMp + f.mp * CONFIG.MP_REGEN * (t - lastT));
    lastT = t;
    let base = actor.atk;
    const sk = actor.skill;
    if (sk && t >= actor.cdReady && actor.curMp >= sk.mp) { // skill replaces the basic attack
      base = sk.dmg; actor.curMp -= sk.mp; actor.cdReady = t + sk.cd;
    }
    const dmg = Math.max(CONFIG.MIN_DMG, Math.round(base * roll()) - (opts.dummy ? 0 : target.def));
    target.curHp -= dmg; actor.dealt += dmg;
    actor.next = t + CONFIG.K / actor.spd;
  }
  return { win: e.curHp <= 0, time: t, hpLeft: Math.max(0, p.curHp), dealt: p.dealt };
}

const formulaDps = c => c.atk / (CONFIG.K / c.spd) + (c.skill.dmg - c.atk) / c.skill.cd;

function main() {
  const runs = Number(process.argv[2] || 100);
  const stage = process.argv[3] || '1-3';
  const enemy = enemyFor(stage);
  console.log(`runs=${runs} vs ${enemy.name} (HP ${enemy.hp} ATK ${enemy.atk} DEF ${enemy.def} SPD ${enemy.spd}*GUESS)`);
  const rows = [];
  for (const [name, c] of Object.entries(CLASSES)) {
    let wins = 0, time = 0, hp = 0;
    for (let i = 0; i < runs; i++) {
      const r = battle(c, enemy);
      if (r.win) { wins++; time += r.time; hp += r.hpLeft; }
    }
    const saved = CONFIG.DMG_VARIANCE; CONFIG.DMG_VARIANCE = 0;
    const d = battle(c, { hp: 1, atk: 0, def: 0, spd: 1, mp: 0, skill: null }, { dummy: true, duration: 60 });
    CONFIG.DMG_VARIANCE = saved;
    rows.push({
      class: name,
      winRate: `${(100 * wins / runs).toFixed(0)}%`,
      avgWinTime: wins ? (time / wins).toFixed(1) : '-',
      avgHpLeft: wins ? (hp / wins).toFixed(0) : '-',
      dpsFormula: formulaDps(c).toFixed(1),
      dpsMeasured: (d.dealt / 60).toFixed(1),
    });
  }
  console.table(rows);
  const m = rows.map(r => Number(r.dpsMeasured)), f = rows.map(r => Number(r.dpsFormula));
  const spread = a => (Math.max(...a) - Math.min(...a)).toFixed(1);
  console.log(`DPS spread formula=${spread(f)} measured=${spread(m)} (rule: <= 10)`);
}

main();
