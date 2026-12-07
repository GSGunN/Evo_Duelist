# Balance rules — Evo Duelist v2

> First version 2026-12-07 · Task F5 (tune numbers) · Role: Tester + Planner
> Every number here is **⚠️ ASSUMPTION** until the boss approves it. The data lives in `data/game-data.js` (edit with `editor.html`).
> When this file and the xlsx disagree, the xlsx wins (see `agent.md` section 2).

This file says how hard the game should be and how to keep it that way when new classes, items, skills, statuses or monsters are added.

## 1. How to check balance

```
node ai-docs/tools/runner.js GoT-v2.html 100 data/runs/<date>_<name>.csv
```

The runner plays full 9-stage runs of the real game with bots. One loss ends a run, so "clear %" is the chance to beat all 9 stages on the first try.

| Bot | Meaning | Used for |
|---|---|---|
| `atk+shop`, `hp+shop`, `spd+shop` | All free points in one stat, buys and wears gear, learns books | **Focused player** (main target) |
| `random+shop` | Random points, buys and wears gear | **Careless player** |
| `atk`, `hp`, `spd`, `mp`, `mixed`, `random` (no shop) | Never opens the shop and never equips drops | Lower bound only. These are expected to lose early now |

The runner does **not** hire Companions, merge items, reroll the shop or buy Secret Items. A real player who does these is stronger than the bots. The targets below are a floor for difficulty, not a ceiling.

## 2. Win-rate targets

| Measure | Target | Result 2026-12-07 (100 runs per class × bot) |
|---|---|---|
| Focused + shop, each class | 70–90% | Warrior 88 / 95 / 88 / 69 · Mage 84 / 80 / 98 / 82 · Rogue 77 / 80 / 90 / 81 (atk / hp / spd / mp) |
| Random + shop, each class | No target (boss, 2026-12-07: no bonus for single-stat builds). Watched only | Warrior 87 · Mage 88 · Rogue 69 |
| Floor: every class × shop bot | ≥ 60% (no class is hopeless) | lowest 69% (Wuxia Hero mp, Rogue random) |
| Loss rate per stage, normal stages | 0–5% | 0–3%, except 3-2: 8–15% for glass builds (Archmage, Assassin, random) |
| Loss rate per stage, bosses (1-3, 2-3, 3-3) | 3–15% | 1-3: 0–6% · 2-3: 0–5% · 3-3: 1–25% |
| Boss HP% left after a win (shop bots) | Phase 1–2: 30–55% · Phase 3: 15–40% | P1 33–43% · P2 23–47% · P3 18–34% |
| Bots without shop | lose before the end | 0–4% clear |

Before this pass every class × bot cleared 100% and the Phase 3 boss left 29–95% HP (`data/runs/2026-12-07_before-balance.csv`). After: `data/runs/2026-12-07_balance-pass.csv`. After the SPD cap / Overdrive / ATK-HP-SPD points change (section 3a): `data/runs/2026-12-07_spd-overdrive.csv` (the table above; `mp+shop` bot added once MP went back into evolution). Watch: Mage spd 98% and Warrior hp 95% are above the band; Wuxia Hero mp 69% is just under it.

**Classes are not meant to be equal** (boss, 2026-12-07). Balance means every class has its own clear advantage and situations where it shines, not the same win rate. So there is no "class gap" target any more, only the floor above and the identity rules in section 3. The old "random points ≤ 30%" target is dropped too: there is no bonus for putting every point in one stat, and a random spread may win about as often as a focused build.

Next pass: the 3-2 mob team is harder than a mob should be (a smaller medium monster in Phase 3 would fix it).

The runs have noise of about ±5 points at 100 runs. Do not tune to a single run; re-run if a value is just outside the band.

## 3. Class balance

Each class must be **the best at something** and pay for it with a clear weakness. When a class loses its edge, or another class takes it, that is a balance problem even if win rates look fine.

| Class | Its edge (must stay the best in the game or its line) | Its weakness | Shines when |
|---|---|---|---|
| Warrior (Lv1) | Most HP and DEF at the start | Lowest damage | Phase 1 bosses (safest start) |
| Berserker | Fastest Warrior (SPD 5.5), hits hard | Least HP of the Warriors | Ending fights before the boss hits back |
| Paladin | Most HP and DEF in the game | Lowest damage of the Warriors | Long boss fights, high enemy ATK |
| Wuxia Hero | Strong skill used often (MP) | Middle at everything | Balanced builds |
| Mage (Lv1) | Highest ATK at the start, statuses | Least HP and DEF | Killing fast, burn on bosses |
| Archmage | Highest ATK in the game, burn | Lowest DEF in the game (tied with Assassin) | Short fights, big single targets |
| Warden | Stone Golem tank (summon draws hits) | Lowest damage of the Mages | Surviving hard hitters |
| Warlock | Most MP, poison (hurts bosses most) | Slow, middling HP | Long fights against big HP pools |
| Rogue (Lv1) | Fastest at the start | Low HP | Many small hits, mob teams |
| Shadow | Fastest in the game (SPD 7.5, the first to reach Overdrive), sleep | Lowest ATK of the Rogues, thin | Locking down one enemy |
| Assassin | Strong skill + death status (kills mobs outright) | Thin, bosses are immune to death | Mob teams in Phase 2–3 |
| Duelist | Most HP and DEF of the Rogues | No status, middling damage | Steady, safe runs |

Rules:
- Every class keeps its edge from the table. Check this whenever a class, item or skill number changes (a new item can steal an edge too).
- **Floor:** every class must reach ≥ 60% with its best shop bot, and no class may be the best at everything.
- **Form 3** = Lv2 base × `EVOLUTION.FORM3_MULT` (1.2), same for all classes.
- **Power index** = DPS × EHP / 100 is only a quick sanity check, not a target. DPS = (ATK × min(SPD ÷ 10, 1) + skill dmg ÷ skill CD) × (1 + Overdrive) (K = 10, cap 1 action/s, section 3a); EHP = HP ÷ (1 − base DEF% ÷ 100). A Lv2 class far below about 60 or above about 110 is worth a look.
- The runner is the final word (section 2 floor).

Lv2 values after this pass (⚠️ ASSUMPTION, Lv2 table still awaits B4):

| Class | ATK | DEF% | SPD | HP | Power | Note |
|---|---|---|---|---|---|---|
| Berserker | 33 | 12 | 5.5 | 150 | 76 | was HP 194, DEF 15 (Power 102) |
| Paladin | 30 | 15 | 4.5 | 200 | 93 | was HP 230, DEF 20 (113). Still the highest HP and DEF |
| Wuxia Hero | 37 | 10 | 4.5 | 170 | 86 | was HP 190, DEF 12 (93); F5 ATK 34; SPD-cap pass ATK 34→37 (mp+shop bot was 61–69%) |
| Archmage | 46 | 6 | 4 | 165 | 85 | was ATK 40, HP 130, DEF 5 (60); F5 48 / 175; Mage-ATK-key pass 46 / 165. Highest ATK, lowest DEF |
| Warden | 28 | 12 | 4.5 | 150 | 44 + Stone Golem | was ATK 30, HP 190; F5 32 / 14 / 180; Mage-ATK-key pass 28 / 12 / 150 (it was 97% with the Golem) |
| Warlock | 40 | 8 | 4 | 185 | 91 | was ATK 34, HP 140, DEF 6 (60); F5 36 / 180; SPD-cap pass 40 / 185 (mp+shop bot was 32%) |
| Shadow | 22 | 10 | 7.5 | 135 | 57 + sleep (with cap) | F5: 24 / 10 / 145. SPD-cap pass: ATK 22, HP 135 (mp+shop bot 94% at F5 values) |
| Assassin | 38 | 6 | 6 | 170 | 93 + death status (with cap) | F5: 34 / 150. SPD-cap pass: ATK 34→38, HP 150→170 (lost 20% attack rate to the cap) |
| Duelist | 29 | 12 | 6.5 | 155 | 76 (with cap) | F5: ATK 26. SPD-cap pass: ATK 26→29. Highest HP and DEF of the Rogue line |

Shadow's Power index (57) is low on purpose: Overdrive on every hit plus sleep make it stronger than the index says (mp+shop 81%, P3 boss left about 44% HP).

Finding: in this game survival is worth more than damage (a dead hero deals nothing, and the boss hits hard). Glass cannons (Archmage, Assassin) need more ATK than the Power index suggests, about +10% ATK over a durable class of the same Power.

Lv1 values were synced to `02_Classes_v2` in the xlsx: Warrior DEF 8 → 9, SPD 5 → 6; Mage SPD 6 → 5 (the code had drifted from the master plan).

**Points:** 1 point = +1 ATK / **+4 HP** (was 5) / **+0.5 SPD** / +3 MP. HP builds won every class at +5 HP. Rule: one point of each stat should be worth about the same Power index at Lv2 (+1 ATK ≈ +1.5% DPS, +4 HP ≈ +2% EHP).

## 3a. SPD cap, Overdrive, HP regen, cooldown from MP

**SPD scale halved (boss, 2026-12-07):** every SPD value (Lv1, Lv2, enemies, items, summons) is half of what it was, so the 1 action/s cap (SPD 10) and Overdrive come much later. Lv1 = Warrior 3 · Mage 2 · Rogue 5 (boss asked Mage 1; at SPD 1 the Mage acts once per 10 s and cleared 23%, so 2 ⚠️ ASSUMPTION). SPD per point stays +0.5 (boss), so each point now matters about twice as much. Fights last about twice as long in simulated seconds, which helps cooldowns, MP regen, HP regen and statuses: monsters are relatively weaker (shop bots 87–100%, `data/runs/2026-12-07_spd-halved.csv`). The boss accepts this for now and will give monsters skills. Overdrive now needs, e.g., Rogue Lv1 +10 SPD points or Shadow (7.5) +5. Item SPD keeps one decimal (`makeEquip`).

Boss, 2026-12-07. All values in `BATTLE_RULES` / `LEVEL_UP` (`data/game-data.js`, editable in the Editor).

- **SPD cap:** nobody acts more than once per `MIN_ACTION_INTERVAL` (1) simulated second, which is SPD 10 at K = 10. This keeps the board readable and the simulation light.
- **Overdrive** (name chosen by the boss; deterministic, not a random crit): SPD above the cap becomes bonus damage on **every** hit (basic, skill, Ultimate; not status ticks): `bonus = (SPD ÷ 10 − 1) × OVERDRIVE_RATE`. Rate 0.5: SPD 15 → +25%, SPD 20 → +50%. A floating "⚡OVERDRIVE +x%" label shows on those hits. It applies to enemies and summons too (no enemy is above SPD 10 yet).
- **Points that decide the class:** still ATK / HP / MP (boss, 2026-12-07: "for now"; `EVOLUTION.TIE_ORDER`, Wuxia Hero hybrid = ATK + MP). SPD points never decide the class. MP stays a point button (Q24 closed).
- **HP regen:** each HP point (free + key stat) regenerates `HP_REGEN_PER_POINT` = 0.01% of max HP per simulated second (boss confirmed: per point, Q25 closed). 30 points ≈ 0.3%/s ≈ +18 HP over a 30 s fight at 200 HP: small on purpose.
- **Cooldown from MP:** each 1 MP of the total MP stat cuts skill cooldowns by `CDR_PER_MP` = 0.2%, capped at `CDR_MAX` = 35% (boss, 2026-12-07). Mage 50 MP = −10%, Warlock 90 = −18%, cap at 175 MP. One MP point (+3 MP) = −0.6%. Mage key stat is ATK since 2026-12-07 (boss; was MP), so Mage MP no longer grows by itself.
- **Value of SPD per point:** below the cap, +0.5 SPD speeds a SPD 6 Warrior by about 8%. Above the cap, +0.5 SPD = +2.5% damage on every hit, a bit weaker than +1 ATK for a low-ATK class but it multiplies ATK, so SPD builds gain most where the base SPD is already high (Rogue line).
- **Finding (watch):** below the cap SPD is the strongest point for slow classes: +0.5 SPD on SPD 8 = +6% hits, against +2% from +1 ATK on ATK 46. The `spd+shop` bot (all points in SPD, evolves by the ATK tie-break) wins 98% as a Mage (Archmage). If this shows up in play, lower SPD per point (e.g. 0.3).

## 4. Enemy scaling

`ENEMY_TABLE` (one row per stage) after this pass:

| Stage | HP | ATK | base DEF% | SPD | EXP | Gold |
|---|---|---|---|---|---|---|
| 1-1 | 108 | 9 | 4 | 2.5 | 40 | 25 |
| 1-2 | 144 | 12 | 6 | 2.5 | 40 | 25 |
| 1-3 boss | 204 | 15 | 8 | 3 | 60 | 40 |
| 2-1 | 260 | 24 | 10 | 3.5 | 50 | 35 |
| 2-2 | 325 | 29 | 12 | 3.5 | 50 | 35 |
| 2-3 boss | 429 | 39 | 14 | 4.5 | 70 | 55 |
| 3-1 | 470 | 42 | 14 | 4 | 60 | 45 |
| 3-2 | 560 | 48 | 16 | 4 | 60 | 45 |
| 3-3 boss | 690 | 52 | 18 | 5 | 80 | 70 |

Rules for the curve:
- **Within a phase:** HP +25–35% per stage, ATK +20–30% per stage.
- **Phase jump (after an evolution):** enemy ATK ×1.5–1.7 and HP ×1.2–1.3 from the last boss, because the hero's base roughly doubles at evolution.
- **Boss vs mob:** a boss row has about 1.3× the HP of the mob row before it, and is fought alone. Mob rows are split into a team (`MONSTER_DB` multipliers), so a whole mob team has less total power than the row.
- **Mob teams:** the sum of `hpMult` over a team should stay 0.6–1.0 in Phase 1, 1.0–1.3 in Phase 2–3. Weak monster `atkMult` 0.4–0.5, medium 0.8–0.9. `reward` = share of the row's EXP/gold.
- **Enemy ATK vs hero HP:** the Phase 3 boss should kill a focused, geared hero in about 12–18 of its hits if the hero never fought back. Less than 10 feels unfair; more than 25 feels easy (it was over 30 before this pass).
- Bosses are immune to `death` (`STATUS.BOSS_IMMUNE`). Keep it that way, or one lucky roll ends a boss fight.

## 5. Items

**Item budget** (Power points): ATK 1 · flat DEF 1 · HP 0.2 · MP 0.1 · SPD 3.

| Slot | Rank C budget | Current items |
|---|---|---|
| Weapon | 7–8 | Sword 8 · Wand 7.5 · Dagger 8 (SPD 2 → 1 in this pass) |
| Body | 4–7 | Chainmail 7 · Cloth 5 · Robe 4 |
| Hands, shoes, ring, necklace | 2–4 | Glove 3 · Sandals 3 · Sock 2 · Ring 3 · Necklet 4 |
| Class-tier item (Lv2 class or form 3 only) | up to 2× the slot's rank C budget | Berserker Axe 17 · Ancient Necklet 12 |

- **Rank multipliers:** C ×1 · B ×1.4 · A ×1.9 · S ×2.6 (was ×1 / 1.5 / 2.5 / 4). Price doubles per rank (30 / 60 / 120 / 240) while power grows ×1.4 per rank, so higher ranks cost more per point of power.
- **No dominant item:** one item at rank S may not add more than 50% of a Lv2 class's base ATK (Sword S = 21 vs Lv2 ATK 24–48). A full rank-C set should add about 25–35% of a Lv1 hero's power, and about 15–20% of a Lv2 hero's.
- **Any-class items** are rank C only above rank C (Q15), so they should have the smallest budget in their slot.
- **SPD** is the most valuable stat per point below the cap (every action comes sooner). Above SPD 10 it is worth half (Overdrive rate 0.5). Item SPD stays at 1 per item at rank C.
- **Merge** ×1.2 per level (`MERGE.MULT`), no cap. Two rank-S items merged ×1.2 = ×3.1 of rank C. If merges start to dominate, cap merge level at 3 (Q21).
- Drops: 1 per monster (Q16, boss value). Rank weights C 50 / B 30 / A 15 / S 5 are the boss's and were not changed.

## 6. Statuses and summons

**Status budget:** the expected extra damage (or damage prevented) from a status should be at most **30% of the caster's DPS**. Statuses are the Mage line's strength, so Mage skills may use the top of the budget; other lines stay under 15%.

| Status | Effect (one proc) | Example | Expected value |
|---|---|---|---|
| 🔥 Burn | 25% caster ATK per s, 4 s = 1.0 × ATK | Fire Tornado 50%, CD 6, ATK 48 | +4 DPS ≈ 8% |
| ☠️ Poison | 2% target max HP per s, 6 s = 12% max HP (was 3% = 18%) | Curse Bolt 50%, CD 5, P3 boss 690 HP | ≈ +14 DPS ≈ 33% of Warlock DPS (at the cap) |
| 💤 Sleep | target skips actions for 3 s, no refresh while asleep | Shadow Strike 25%, CD 6 | enemy loses ≈ 12% of its actions |
| ❄️ Frost | target acts 40% slower for 5 s | Guardian Bolt 40%, CD 5 | enemy loses ≈ 15% of its actions |
| 💀 Death | 2 stacks kill (not bosses) | Execute 25%, CD 8 | kills a mob in ≈ 64 s on average, so it only matters in long fights |

- Percent-of-max-HP effects scale with boss HP, so keep them ≤ 2% per second.
- Runner check: turning all statuses off drops the Mage line by about 20 points and the other lines by about 0. A new status should not move any class by more than 10 points.
- Enemy statuses (e.g. Skeleton poison 20%) count toward the enemy's power the same way.

**Summon budget:** a summon's HP × ATK should be at most 40% of the summoner's Lv2 HP × ATK, and it lives ≤ 15 s with a CD of at least its lifetime.
- Stone Golem: 80 × 8 = 640 vs Warden 180 × 32 = 5,760 → 11%, but Provoke 80 draws most enemy hits for 15 s. Tanking counts double, so treat it as about 22%.
- Fire Spirit: 40 × 14 = 560 vs Archmage 48 × 175 = 8,400 → 7% plus burn.

## 6a. AOE, support and monster skills (2026-12-07, ⚠️ ASSUMPTION)

- **AOE budget:** per-target power = (ATK + dmg) × `AOE_DMG_MULT` (0.6). Against 1 foe an AOE skill is worse than a single-target skill of the same dmg; against 2 it is about 1.2×, against 3 about 1.8×. Keep AOE dmg ≤ the line's single-target skill of the same rank and CD ≥ 6 s.
- **Support budget:** a buff's value over its CD should stay under about 15% of the caster's DPS (e.g. War Cry: +20% ATK for 6 s every 12 s ≈ +10%). Team buffs count once per ally. A support skill uses a skill slot and MP, so it is only worth it in long fights.
- **Monster skills:** a monster skill hits `atkMult` × ATK every `cd` s. With monster SPD 2.5–5 (one action every 2–4 s), a 10 s CD means about every third action is a skill. Basic skills ≤ 1.3×, medium ≤ 1.2× (AOE ≤ 1.0×), unique ≤ 1.6× AOE.
- **Undead revive** adds 20% / 50% / 100% of the monster's HP once. A 100% boss revive doubles the boss fight: give a boss `undead` only with lower HP.
- Runner, 100 runs, shop bots (atk / hp / spd / mp): before this change Warrior 75/43/95/38 · Mage 51/50/97/50 · Rogue 61/62/96/54. Monster skills + escorts alone: 3–96%. Tried: Phase 2–3 ATK × 0.85 (31–100%), more stages per phase with the same table (no help: each extra stage is one more chance to lose), and **monster levels + 4 stages per phase** (chosen): Warrior 96/75/100/41 · Mage 78/74/100/52 · Rogue 90/92/100/90 (`data/runs/2026-12-07_monster-level-4stages.csv`). Watch: Wuxia Hero mp (41%) and Warlock mp (52%) under the 60% floor; all-SPD bots win 100% (SPD per point is strong, section 3a).
- **6 stages per phase + level cap (PR 46):** runner shop bots (atk/hp/spd/mp) Warrior 99/81/100/38 · Mage 86/80/100/47 · Rogue 92/97/100/79; 5 stages was lower (Mage atk ≈ 50%). The level cap (player level + 2) never triggered: players gain levels faster than the stages do. A run is now 18 fights.
- **Monster level tuning:** `GROWTH.atk` is the most sensitive knob: 1.17 → 1.18 drops the mp bots by about 20 points. Tune `LEVEL_PER_STAGE` to set how much the farm stages ramp (0.67 = the boss is the same level as with 3 stages, so the extra stage is pure farming).

## 7. Economy

- Gold income over a full run ≈ 50 start + 375 from boss and mob rows, multiplied by the mob teams' summed `reward` (≈ 400–500 G in total).
- One Companion (300 G) is ≈ 60–75% of a run's income. Two (900 G) should stay out of reach without selling drops. Companions are not in the runner yet (Q20).
- Shop prices: skills C 30 / B 60 / A 120; equipment C 30 / B 60 / A 120 / S 240; reroll 20; Secret Item 200. A player should afford about 1 item per stage.

## 8. Checklist for new content

Before a new class, item, skill, status, summon or monster goes in:

1. Tag every new number ⚠️ ASSUMPTION in `data/game-data.js` `_notes` until the boss approves it.
2. **Class:** has its own edge and weakness in the section 3 table (add a row), does not take another class's edge, and passes the ≥ 60% floor.
3. **Item:** budget for its slot and rank (section 5). Class-tier items up to 2× the slot budget.
4. **Skill:** skill dmg ÷ CD close to other skills of the same rank. A higher rank may add up to +20% DPS over the rank below, not more.
5. **Status on a skill or monster:** inside the status budget (section 6). Bosses stay immune to instant kills.
6. **Summon:** inside the summon budget (section 6).
7. **Monster:** multipliers inside the team bands (section 4). A new monster with a status counts the status in its power.
8. **Enemy row or new stage:** follows the curve (section 4).
9. Run the runner (100 runs) and compare with section 2. Save the CSV in `data/runs/` and put the summary line in the PR.
10. If a value moves outside a band on purpose, write why in this file.

## 9. Open questions

| ID | Question | Proposal (⚠️ not approved) |
|---|---|---|
| Q19 | ~~Reward single-stat builds?~~ | **Closed (boss, 2026-12-07):** no bonus, and the "random ≤ 30%" target is dropped |
| Q20 | Runner bots don't hire Companions or merge items, so real players are stronger than the bots | Add a `+comp` bot that hires one Companion when it can afford it, and tune with it |
| Q21 | Merge has no cap | Cap merge level at 3 (×1.73) |
| Q22 | Provoke base Warrior 50 / Mage 20 / Rogue 30 is still a guess | Keep. Only matters with Companions/summons, so test it with Q20 |
| Q23 | ~~SPD → which class?~~ | **Moot (boss, 2026-12-07):** evolution stays ATK / HP / MP |
| Q24 | ~~Is MP still a point button?~~ | **Closed (boss):** yes |
| Q25 | ~~HP regen per point or per 1 HP?~~ | **Closed (boss, 2026-12-07):** per assigned HP point |
| Q26 | ~~Cooldown per MP~~ | **Closed (boss, 2026-12-07):** 0.2% per MP of the total stat, cap 35% |
| — | Item stat numbers are the Planner's draft | Approve the budgets in section 5, then the numbers follow |
