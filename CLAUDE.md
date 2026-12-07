# agent.md — Rules for AI helpers working on Evo Duelist

> First draft 2026-12-06 · Based on `GoT.html` and `เอกสาร/evo_duelist_v2_plan.xlsx`
> Values tagged **⚠️ ASSUMPTION** have not been approved by the boss yet. Do not treat them as final.

## 1. What the project is

- **Evo Duelist** is a web Auto-Battler where the character evolves into a new form based on the stats the player builds.
- Tech: a single HTML file, plain JavaScript, Tailwind via CDN. No build step, no server.
- Game file: `GoT.html` (prototype: 3 classes, 3 phases × 3 stages, the last stage of each phase is a boss)
- Master plan: `เอกสาร/evo_duelist_v2_plan.xlsx` (the PDF is an export of the same file)

## 2. Source priority

1. The boss's answers in chat (latest wins)
2. `evo_duelist_v2_plan.xlsx` is the team's master plan. If another document conflicts with it, **ask the boss before acting**.
3. `GoT.html` shows what the game does today, not what it should do.
4. This file (`CLAUDE.md`, a copy of `ai-docs/agent.md`) and the files in `ai-docs/` are summaries. If they conflict with the xlsx, trust the xlsx and report that this file needs fixing.

## 3. Roles

| Role | Does |
|---|---|
| Boss (the user) | Approves numbers, answers tab 05_Questions, sets direction |
| Planner | Drafts tables B1–B5, raises questions, proposes values |
| Coder | Changes `GoT.html` for tasks A, C, D, E |
| Tester | Confirms bugs, writes simulation scripts (tasks F) |

The AI must always say which role it is working in and which task ID (e.g. "Coder · A2").

## 4. Hard rules

1. **Do not change `GoT.html` without a task ID in 04_Tasks behind it**, and back up the file before changing it (e.g. `GoT.backup-YYYYMMDD.html`).
2. Each task must fit in 1 hour. If it is bigger, split it in half.
3. If a task's "waiting on" column still has an open question, do not guess the answer and code it as final. Only build the structure and use the Planner's proposed value, tagged ⚠️ ASSUMPTION in both the code and the report.
4. Do not change any value marked "agreed" in 01_Rules without asking the boss.
5. Do not touch anything outside v2 scope: real PvP Tournament, online/server features, new graphics.
6. In the xlsx: blue text = editable values, black text = formulas (do not type over them), yellow fill = assumption awaiting approval.
7. Talk to the boss in Thai. Use the English names for stats, skills and classes as in the tables.

## 5. Battle rules (v2)

| Topic | Rule | Status |
|---|---|---|
| Time | Use a "simulated clock" counted in seconds in code, not tied to the browser's `setInterval`, so the Tester can simulate 100 runs in a few seconds | Agreed |
| SPD | Interval per action = K ÷ SPD, K = 10 | Agreed (K = 10 ⚠️ ASSUMPTION, adjustable) |
| Action choice | Use skill 1 or 2 if its cooldown is over and MP is enough, otherwise a basic attack. If both are ready, skill 2 first | ⚠️ Waiting on Q5 |
| Cooldown | Every skill has a CD in simulated seconds | Agreed |
| Ultimate | Gauge fills on hitting and being hit; fires automatically when full; gauge size differs per Ultimate | Agreed (gauge values wait on B3) |
| MP | Skills cost MP per the MP use column; regen per second = MP × 0.27 | Agreed (0.27 is a trial value) |
| Armor | Damage = ATK − enemy DEF, minimum 1 | ⚠️ Waiting on Q8 |
| Grid position | Front row is attacked first and more often | ⚠️ Waiting on Q5 |
| Prep screen | Before every fight: learn skills with a Skill Book, buy/sell, swap items. Nothing can change during a fight | Agreed (prices wait on Q6) |

**What the current code does (differs from v2):** turns alternate every 800 ms, the player always attacks first, only skill 1 is used, player damage = `max(3, ATK + skill.dmg − enemy DEF)`, enemy damage = `max(2, enemy ATK − player DEF)`, SPD and position have no effect.

## 6. Stat conventions

- Stats: **ATK, DEF, SPD, HP, MP**
- The player can assign points only to **ATK, HP, MP**. DEF and SPD use the class base (may be extended later).
- Points per level and the point-to-stat conversion rate: waiting on table B1.
- Points assigned at Lv1 carry over after evolution and stack on the new base: ⚠️ proposal, waiting on Q9.
- Total stat = class base + assigned points + equipped items, stored in one place (task A4). The screen and the battle must both read from that one place.
- **DPS formula (for balance checks):** `DPS = ATK ÷ (K ÷ SPD) + (Skill dmg − ATK) ÷ CD`. No armor, no skill 2/Ultimate, assumes MP is always enough.
- **Balance rule:** DPS of the 9 Lv2 classes (base values), max − min ≤ 10 (now 41 − 33 = 8, leaving 2 of headroom for skill 2/Ultimate).
- **Balance rules for all content (classes, enemies, items, statuses, summons, economy) and the checklist for new content: [`ai-docs/balance-rules.md`](ai-docs/balance-rules.md).** Read it before changing any number. The Lv1/Lv2 tables below are the xlsx values; the game's current values after the 2026-12-07 balance pass are in that file and `data/game-data.js`.
- Line strengths: Warrior = attack + endurance · Mage = heavy hits (+ status effects later) · Rogue = attack frequency (+ dodge later)

### Lv1 (from 02_Classes_v2)

| Class | ATK | DEF | SPD | HP | MP | Skill | MP use | dmg | CD | DPS |
|---|---|---|---|---|---|---|---|---|---|---|
| Warrior | 15 | 9 | 6 | 120 | 20 | Slash | 7 | 20 | 5 | 10.0 |
| Mage | 22 | 3 | 5 | 80 | 50 | Fireball | 18 | 35 | 5 | 13.6 |
| Rogue | 18 | 4 | 10 | 90 | 25 | Quick Strike | 12 | 22 | 4 | 19.0 |

> ⚠️ **Does not match the code:** in `GoT.html` Warrior has DEF 8, SPD 5; Mage has SPD 6; and there is no MP at all. Treat the xlsx values as the target, but ask the boss before changing Lv1 values in code.

### Lv2 (9 classes, base values)

| Class | Line | ATK | DEF | SPD | HP | MP | Skill | MP use | dmg | CD | DPS |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Berserker | Warrior | 33 | 15 | 11 | 194 | 30 | Power Slash | 14 | 50 | 6 | 39.1 |
| Paladin | Warrior | 30 | 20 | 9 | 230 | 30 | Holy Strike | 15 | 62 | 5 | 33.4 |
| Wuxia Hero | Warrior | 34 | 12 | 9 | 190 | 40 | Sword Qi | 18 | 62 | 5 | 36.2 |
| Archmage | Mage | 40 | 5 | 8 | 130 | 70 | Fire Tornado | 28 | 70 | 6 | 37.0 |
| Warden | Mage | 30 | 14 | 9 | 190 | 60 | Guardian Bolt | 20 | 60 | 5 | 33.0 |
| Warlock | Mage | 34 | 6 | 8 | 140 | 90 | Curse Bolt | 22 | 66 | 5 | 33.6 |
| Shadow | Rogue | 24 | 8 | 15 | 130 | 45 | Shadow Strike | 14 | 50 | 6 | 40.3 |
| Assassin | Rogue | 30 | 5 | 12 | 110 | 35 | Execute | 20 | 70 | 8 | 41.0 |
| Duelist | Rogue | 26 | 12 | 13 | 170 | 40 | Riposte Thrust | 16 | 50 | 6 | 37.8 |

All CD values = ⚠️ ASSUMPTION (the old sheet had no CD), and the whole Lv2 table still awaits approval (B4, Q9).

### Evolution Lv1 → Lv2 (03_Evolution)

Decided by the stat with the most assigned points: ATK → Berserker / Archmage / Assassin · HP → Paladin / Warden / Duelist · MP → Wuxia Hero / Warlock / Shadow
- Special case (checked first): a Warrior whose ATK and MP points are each ≥ 25% of total points → Wuxia Hero (threshold 0.25 = ⚠️ ASSUMPTION)
- Ties: ATK > HP > MP
- Whether evolution continues after Phase 2 and 3: ⚠️ waiting on Q10 (for now, only stop the repeat evolution)

### Old enemy formula (08_Current_Data, replaced by `ENEMY_TABLE` in task B1)

Formula: `Stat = (Base + PerSubStage × subStage) × Phase` · HP 40/+25 · ATK 8/+4 · DEF 2/+2 · no SPD, no skills
Phase 3 boss: HP 345, ATK 60, DEF 24 → ATK is 3–12 times the DEF of every Lv2 class. Table B1 must be redesigned.
Win rewards: 25 G, 40 EXP, drops Skill Book: Power Smash (sells for 30 G, cannot be used)

## 7. Known bugs (07_BugMap, all 7 confirmed by playing)

| ID | Bug | Severity | Fixed by |
|---|---|---|---|
| B1 | Items have no effect; battle uses base stats only, and there are no equippable items in the game | High | C4, B2, E1 |
| B2 | Ultimate is never used; AI only uses the first skill; Skill Books can't be used; skill slot 2 is always empty | High | D3, D4, E3 |
| B3 | Evolution only ever gives Berserker (every class has ATK > DEF/SPD and stats don't grow) | High | C3, C5 |
| B4 | After losing and retrying, enemy HP is not reset (player HP is), so the game gets easier | High | A2 |
| B5 | Stage label/name/avatar don't update on "Next stage" | Medium | A5 |
| B6 | EXP shows over 100 (e.g. 120/100) and level stays at 1 | Medium | C2 |
| B7 | Evolution repeats every phase (+20 ATK again, name repeats) and is called again before the Tournament | Medium | A6, C5 |

Outside the report: Phase 2–3 bosses can't be beaten (D1, B1) · SPD/position/skill 2 have no effect (D2, D3, D5) · gold has no use (E1–E3)
Note: bug IDs B1–B7 clash with task IDs B1–B5. Always write "bug B1" or "task B1".

## 8. v2 tasks (04_Tasks) — status as of 2026-12-06

Done: **A1**, plus **A2–A6** in the new file `GoT-v2.html` (built 2026-12-06; `GoT.html` is untouched; not yet marked in the xlsx). **C2 partly done:** EXP now levels up at 100 per level (⚠️ ASSUMPTION until task B1; no stat points yet). Evolution now happens at the end of Phase 1 and Phase 2 (boss chose "every phase" for Q10; the form-3 step is a ⚠️ ASSUMPTION placeholder until a Lv3 class table exists). Also in `GoT-v2.html` (2026-12-06, from the boss answers below): Q8 damage formula, skill DB with normal/ultimate × active/passive books, 4 skill slots (slot 3 = active or passive, passives only there), learning a book replaces the old skill, random skill drops, bag 6 + 3 per evolution, player-set skill order (Q5) with cooldowns (part of D3), and a temporary `ENEMY_SCALE` so all 3 classes can clear 9 stages (Q12). **D4 done:** an active Ultimate fills a gauge on every hit dealt or taken (15 each, ⚠️ ASSUMPTION) and fires automatically when full; gauge size is per Ultimate (Omega Buster 100, Meteor Fall 160, ⚠️ ASSUMPTION until B3). **C2/C3 done (Q9):** each level up gives +3 points to the class key stat and 3 free points; the player spends free points on ATK/HP/MP only (not during battle); MP is now a stat (no battle effect until D6). ⚠️ ASSUMPTION until B1: key stat Warrior=HP, Mage=ATK, Rogue=ATK; 1 point = +1 ATK / +5 HP / +3 MP; 100 EXP per level. **C5 done:** at the end of Phase 1 the character becomes one of the 9 Lv2 classes from the points the player assigned (03_Evolution rules, Wuxia Hero check first, ties ATK > HP > MP), takes that class's Lv2 base stats (points stack on top, ⚠️ Q9 proposal) and its starting skill in slot 1 (⚠️ ASSUMPTION). Form 3 (end of Phase 2) = same class, base × 1.2 (⚠️ ASSUMPTION until a Lv3 table). **E1 done (Q7):** a shop under the bag shows 3 skill books per stage, filtered by class, rank C/B/A chosen first (60/30/10) then a skill in that rank; buying needs enough gold and bag space, not during battle. ⚠️ ASSUMPTION until B5: ranks, odds, prices 30/60/120, 3 items, which class sees which skill. **C1 done:** a prep screen opens before every stage and again after a loss. It holds the shop and bag, skill slots and skill order, and stat points, plus an Equip button that stays disabled until C4. "Start fight" is the only way into a battle, and "Next stage" only works after a win. After a win the prep screen can be reopened (its big button becomes "Next stage") so points can be spent before evolution. **B1/D1 done (⚠️ ASSUMPTION, awaiting boss approval):** enemies now come from `ENEMY_TABLE` in `GoT-v2.html` (9 stages: HP 90→480, ATK 5→18, base DEF% 4→18; win rewards EXP 40–80 and gold 25–70, bosses give more). It replaces the old formula and the temporary `ENEMY_SCALE` (ATK × 0.2). Measured when drafted: all 9 one-stat builds (3 classes × ATK/HP/MP, starting skills, no shop) clear all 9 stages; the Phase 3 boss leaves 10–72% HP. Rogue is the weakest until SPD matters (D2). **F2–F4 runner done:** `node ai-docs/tools/runner.js GoT-v2.html 100 data/runs/<name>.csv` plays full 9-stage runs of the real game file headless (about 1 s for 2,400 runs) for each class × bot (atk / hp / mp / mixed / random points, with or without a shop bot that buys and learns books). It prints clear %, where runs lose, Phase 3 boss HP left, end level and final forms, and writes one CSV row per run. One attempt per stage. Baseline after B1: `data/runs/2026-12-06_b1-baseline.csv` (every class × bot clears 100%; Phase 3 boss HP left from about 10% for Rogue ATK to about 73% for Warrior HP + shop). **Tournament ending done:** after the 9th stage an end screen replaces the old `alert` and shows a run summary (final form, level, stats, points, skills, fights and losses, total simulated fight time, gold) with a "Play again" button that resets the run to class select. A real PvP Tournament stays out of v2 scope. **D2 done:** each side acts every K ÷ SPD simulated seconds (K = 10 ⚠️ ASSUMPTION, `BATTLE_RULES.SPD_K`); no SPD = 1 s. Enemies now have SPD in `ENEMY_TABLE` (⚠️ Q12 proposal: mobs a bit slower than the player, bosses faster than mobs: P1 5/5/6, P2 7/7/9, P3 8/8/10). Runner after D2: every class × bot still clears 100%; Phase 3 boss HP left about 29–72% (was 10–72%), Rogue no longer the weakest. **UX batch (boss, 2026-12-07):** before a fight the main button is green (prep / start fight); after a win it is replaced by a purple "Next stage" button (at a phase end with free points left it opens the prep screen first, because points decide the evolution); the prep screen's big button follows the same colours. The result badge is green for a win and red for a loss. The prep screen has a ✕ close button. Hovering any skill name or skill book shows a short summary; clicking it opens a full-detail window. **Skill learn rules:** `SKILL_LEARN` in `GoT-v2.html` says who can learn each skill: everyone, users of certain weapons (`CLASS_WEAPON`: Warrior sword, Mage staff, Rogue dagger), or certain classes (Lv1 line or Lv2 class). Learning a book you can't use is refused (you can still sell it), and the shop only offers skills the class can learn. All rule values are ⚠️ ASSUMPTION until the boss fills `data/skill_learn_rules.csv`. **C4/B2 done (boss Q15–Q17, 2026-12-07; all numbers ⚠️ ASSUMPTION):** 6 equipment slots (weapon, body, hands, shoes, ring, necklace) in `EQUIP_DB` / `EQUIP_RANKS`: Sword (Warrior) ATK 8 · Wand (Mage) ATK 6 MP 15 · Dagger (Rogue) ATK 5 SPD 2 · Chainmail (Warrior) DEF 6 HP 20 SPD −1 · Robe (Mage) DEF 2 MP 20 · Cloth DEF 3 HP 10 · Glove ATK 2 DEF 1 · Sandals SPD 1 · Sock HP 10 (both shoes, Q17) · Ring ATK 3 · Necklet HP 20 (rank C values). Ranks C/B/A/S multiply stats ×1/×1.5/×2.5/×4 and cost 30/60/120/240 (sell for half). Q15: most items are class-bound; items for any class are usable by any class only at rank C (rank B+ is bound to the class that got it). Equip/unequip only on the prep screen; the replaced item goes back to the bag. Only worn items count for stats; item DEF is flat equip DEF (Q8). The equipped weapon's type decides weapon-based skill rules. Q16 drops: one piece per monster, skill 35% / equipment 65%, then rank C 50 / B 30 / A 15 / S 5 (`DROP`, rates will change). The shop also sells 3 equipment items the class can wear (`SHOP.EQUIP_SLOTS`). Runner shop bots buy and wear equipment: Phase 3 boss HP left rises to about 77–92% for shop bots; bots that never shop stay at 29–72%. **Prep screen tabs (boss, 2026-12-07):** the prep screen has 3 tabs. 👤 Character shows the stats (equipment bonus in brackets, updated on equip/unequip), point buttons, the 6 equipment slots and the bag with equip buttons. 📘 Skills shows the equipped skills, the skill order and the skill books in the bag with learn buttons. 🛒 Shop has buy on one side and the whole bag with sell buttons on the other. The old separate points/equipment sections are gone (`prepTab`). **HP bars + rank colours (boss, 2026-12-07):** the board shows an HP number and bar above the player and the mob, updated hit by hit during the replay (`gameState.hpView`, `hpCellHtml`). Skill names (slots, skill order, books) and equipment names use rank colours C green / B blue / A purple / S gold (`RANK_COLOR`; a skill's rank comes from `SHOP.ITEMS`). Slot 3 uses the same box colour as the normal slots. **D6 done:** MP starts full each fight; each active skill costs its `mpUse` (Lv1 from 02_Classes_v2: Slash 7, Fireball 18, Quick Strike 12; Power Smash 10 ⚠️); MP regenerates max MP × 0.27 per simulated second (`BATTLE_RULES.MP_REGEN_RATE`, agreed trial value); a skill without enough MP is skipped (next skill in order, or a basic attack). Finding: at 0.27 MP almost never runs out, so MP points barely matter (runner unchanged from D2); around 0.05 MP starts to limit skills. Proposed to the boss as Q18. **Simple fight effects (boss, 2026-12-07):** CSS only, no new graphics (`fxHit`, `FX`): the attacker lunges, the target shakes with a red flash, a damage number floats up (white basic attack, blue skill, red enemy hit, big gold for an Ultimate), and an Ultimate adds a gold glow on the attacker and the board. HP numbers update in place so floating numbers are not wiped. **Bag/shop UX (boss, 2026-12-07):** shop stock is sorted from the highest to the lowest price. In the bag, buttons run left to right: equip / learn → go to Skills tab (Character tab, books only) → sell (always last), on all three tabs. An item that can't be equipped or a book that can't be learned shows a red ⚠️ reason instead of the equip/learn button and can still be sold from the same tab (`bagRow`, `warnText`). In the shop's buy list, an item this player can't use gets a red buy button and a red ✕ after its name and type. **Confirms + skill order (boss, 2026-12-07):** a Yes/No dialog (`confirmDialog`, `confirmAnswer`) asks before "Start fight" or an evolving "Next stage" when free upgrade points are left (`prepMainAction`), and before learning a book over an occupied skill slot (`askLearn`; the old skill is lost). In the skill order list the top skill shows only a ▼ button, the bottom only a ▲ button (each filling the button group), the middle ones both; rows can also be dragged and dropped (`reorderSkill`, HTML5 drag and drop, so touch screens use the arrows). Arrows now skip a hidden passive slot in the order. **Confirm points + next class (boss, 2026-12-07):** on the Character tab the +ATK/+HP/+MP buttons only *select* points (`stagePoint`); nothing is spent or changed until the player presses "✔ ยืนยันการอัปเกรด" (`confirmPoints`; "รีเซ็ต" clears the selection). While points are selected the stats show the value after confirming (green →), and a new 🧬 panel predicts the next class (`evolutionPreview`) from confirmed + selected points, warning when the class would change. Selected but unconfirmed points are dropped when the next stage is set up, and the unused-points alert mentions them. `assignPoint` still spends a point at once (tests and the runner bots use it). Learn buttons are short ("เรียน 1/2/3/Ult", full slot name in the tooltip) and "ไปแท็บสกิล" is a normal button. **Help button (boss, 2026-12-07):** a "❓ วิธีเล่น / จุดเด่นแต่ละคลาส" button in the header and on the class-select screen opens a help window (`showHelp`, `HELP_STEPS`, `HELP_CLASSES`): short steps on how the game works (battle, prep screen tabs, points, evolution, drops, Ultimate) and the strong point of each Lv1 class and its 3 evolved classes. The stats shown are read from `CLASS_DATA` / `CLASS_LV2`; the strong-point wording rests on those ⚠️ ASSUMPTION numbers, so review `HELP_CLASSES` whenever the numbers change. **Merge items and skills (boss, 2026-12-07):** two items of the same kind (same equipment id, rank and class binding, or the same skill book) merge into one whose stats (or skill damage / passive bonus) and sell price are × 1.2 per merge level (`MERGE.MULT`, `mergeMult`, `mergedItem`). A 🔗 merge button on a bag row appears when a partner exists; pressing equip / learn on an item whose kind is already worn or learned merges into it (no confirm); a green 🔗 รวมทั้งหมด button at the top right of each bag tab merges everything it can (`mergeAll`: Character tab = equipment, Skills tab = books, Shop tab = all). Skill merge levels live in `player.skillMerge[slot]` and are applied in `computeStats`. ⚠️ ASSUMPTION: the result level = higher level + 1, no merge cap, values rounded. **Victory / Defeat effect (boss, 2026-12-07):** the win/lose result is now an overlay on the battle board (`#result-fx`, `showResultFx`, `RESULT_FX`): Victory = 🏆 plus CSS fireworks, Defeat = 💀 plus a pulsing red aura; both CSS only, 2.8 s, clicks pass through. The old top-right badge keeps its text but is hidden (`invisible`) on win/lose. After a loss the prep screen opens 1.9 s later so the effect can be seen (⚠️ ASSUMPTION timings). **Bouncy key buttons (boss, 2026-12-07):** the main call-to-action buttons (green start / prep, purple next stage, the prep screen's big button, confirm points, merge all) bounce gently in a loop (`.fx-bounce`, CSS only); disabled buttons stay still, hovering stops the bounce and lifts the button, and `prefers-reduced-motion` turns it off. Class cards on the class-select screen lift on hover (`.fx-lift`). The boss's video reference could not be watched, so the motion is a ⚠️ ASSUMPTION (small bounce every 1.6 s). **Shop lock + reroll (boss, 2026-12-07):** each shop item has a 🔓/🔒 button; a locked item (`item.locked`) stays when the shop refreshes, whether by moving to a new stage or by the new 🔄 reroll button (`refreshShop`, `rerollShop`, `toggleLock`). Reroll re-rolls every unlocked slot (also slots already bought), keeping 3 skill books + 3 equipment per shop. ⚠️ ASSUMPTION: reroll costs 20 G (`SHOP.REROLL_COST`; the boss gave no price, set it to 0 for free). **Secret Item tab (boss, 2026-12-07):** the Shop tab has two sub-tabs (🛒 normal shop · 🎲 Secret Item, `shopSub`). One roll costs 200 G (`SHOP.SECRET_COST`) and puts one random item in the bag (`rollSecret`, `rollSecretItem`): at least rank B, from the whole game (any class, no guarantee the player can use it). ⚠️ ASSUMPTION: "Rare" = rank B or higher with weights B 60 / A 30 / S 10 (`SHOP.SECRET_RANKS`; skills have no S), skill vs equipment 50/50, a full bag refuses the roll before charging. **Companion (boss, 2026-12-07):** the Shop has a 🤝 Companion sub-tab: hire up to 2 extra heroes (`buyCompanion`, pick Warrior / Mage / Rogue each time): the first costs 300 G, the second twice the first = 600 G (`COMPANION`, `companionPrice`). Each starts at Lv1 with no skills or equipment, has its own status, can learn 1 class-specific skill (slot 1 only, `companionSkillOk`) and wear 1 weapon + 1 body armour, and uses the hero's level, point, merge and class-change systems (`makeCompanion`, `actorOf('comp0'|'comp1')`, `evolveCharacter`; hero functions `equipItem`, `unequipItem`, `learnSkill`, `askLearn`, `assignPoint` take that target). A 🤝 Companion prep tab shows each one's stats, free points (spent at once, no confirm), gear and next class; bag rows get "ใส่ 🤝1/🤝2" / "เรียน 🤝1/🤝2" buttons. In battle `simulateBattle(..., { allies: [...] })` adds each living companion as an extra attacker with its own HP (no Ultimate); the enemy picks who to hit by **Provoke Rate** (boss, 2026-12-07; `PROVOKE_BASE` per class ⚠️ ASSUMPTION Warrior 50 / Mage 20 / Rogue 30, the boss will set the real values): `BATTLE_RULES.ENEMY_TARGET` = 'weighted' (default: random weighted by Provoke over the living team, rates need not sum to 100, seeded so the same input + `seed` gives the same fight), 'highest' (always the highest rate), 'alternate' (rotation) or 'hero' (hero only). ⚠️ ASSUMPTION: which of weighted / highest the boss meant (asked on a decision card). The battle log shows each character's hit chance. **If the hero dies the battle is a defeat.** A companion whose HP reaches 0 is dead (`dead`) until revived: it stays out of fights and gets no EXP, and the player revives it outside battle for 0.7 × the price it was bought for (`reviveCompanion`, `reviveCost`: 210 G / 420 G). Survivors get the same EXP as the hero (`COMPANION.EXP_SHARE`). ⚠️ ASSUMPTION: every rule the boss did not state (class pick on purchase, "class-specific skill" = restricted normal active skill, class skill given on evolving only if its slot is empty, EXP share, Provoke default values, dead companions keep evolving but get no EXP). **Data Editor (boss, 2026-12-07):** `editor.html` (also on GitHub Pages at `/editor.html`) shows the game's data tables (classes, Lv2 classes, evolution, level-up, enemies, skills, skill learn rules, equipment, ranks, shop, drops, battle rules, Companion) as editable tables: edit cells, add / copy / delete rows, changed cells turn yellow, bad values red, and a check list warns about broken references (e.g. a class skill missing from `SKILL_DB`). It reads the tables by running `GoT-v2.html` (with its data file) in a hidden frame (opened from disk it asks the user to pick the file). The editable list is `EvoDevData.ROOTS` in the game's new `<script id="dev-data">` block: add a table there and in the editor's `TABLES`. ⚔️ runs the same bots as `runner.js` in the browser, before vs after the edits. Edits are kept as a browser draft; they leave the page as a new `data/game-data.js` (💾), as CSV per table (`<TABLE>.csv`, key + flattened columns like `stats.atk`, lists joined with `|`), as a change list to paste to Claude, or as a playtest: `GoT-v2.html?devdata=1` applies the edits saved in `localStorage` (`evoDevData`) with a yellow banner; without `?devdata=1` the game ignores them. **Game data file (boss chose option 1, 2026-12-07):** all 19 data tables now live in `data/game-data.js` (`window.EVO_GAME_DATA = <JSON>`, one row per line; `_notes` keeps the notes and ⚠️ ASSUMPTION tags that were in the code). `GoT-v2.html` loads it with `<script src="data/game-data.js">` in the head and each table is `const X = EVO_GAME_DATA.X`. **Change numbers in `data/game-data.js`, not in `GoT-v2.html`.** `check-game.js` and `runner.js` load the data file first. The game needs the `data/` folder next to it (Pages copies it; a single-file artifact must inline it). In the editor, 💾 saves a new `game-data.js` (Chrome/Edge ask where to save; other browsers download it). **Abnormal status (boss, 2026-12-07):** skills (and enemies) can inflict 5 statuses defined in `STATUS.DB` in `data/game-data.js` (editable in the Data Editor, groups ☠️): 💤 sleep (target loses its actions for 3 s) · ☠️ poison (3% of target max HP per second for 6 s) · 🔥 burn (25% of the caster's ATK per second for 4 s) · ❄️ frost (target acts 40% slower for 5 s) · 💀 death (2 stacks kill the target even at full HP; `STATUS.BOSS_IMMUNE` lists statuses bosses ignore, default death). A skill carries `status: { id, chance }` in `SKILL_DB` (an enemy row in `ENEMY_TABLE` can too, and `immune: [...]`). Applied by `applyStatus` inside `simulateBattle` with the seeded RNG (the RNG is only used when chance < 1); battle events gain `kind: 'status' | 'tick' | 'status-end'`; the board shows status icons (`paintStatus`) and the log lines. ⚠️ ASSUMPTION: every duration, tick, percentage, chance, and which skill gets which status (Fireball/Fire Tornado burn, Guardian Bolt frost, Curse Bolt poison, Shadow Strike sleep, Execute death) until the boss approves. **Summon (boss, 2026-12-07):** a skill with `summon: <id>` in `SKILL_DB` also puts a helper from `SUMMON_DB` (`data/game-data.js`, editable in the Editor) into the fight: own HP, ATK, base DEF%, SPD, Provoke, lifetime (`duration`, simulated seconds) and an optional `status` on its hits. Only the hero summons, one at a time (the skill is skipped while the helper lives). The helper attacks every K ÷ SPD s, the enemy can pick it by Provoke, and it leaves when killed or timed out (events `kind: 'summon' | 'summon-end'`, side `sum`; it stands in the free bottom-row cell after the companions). Shipped: `guardian_golem` → Stone Golem (HP 80, ATK 8, DEF 10%, SPD 4, Provoke 80, 15 s), new Mage book `fire_spirit` (rank B, no direct damage) → Fire Spirit (HP 40, ATK 14, SPD 8, Provoke 20, 12 s, burn 30%). ⚠️ ASSUMPTION: all numbers, hero-only, 1 at a time, and that enemies do not summon yet. **Board layout (boss, 2026-12-07):** top row = monster team (max 3), middle row = always empty, bottom row = hero team: hero + Companions + summon, max 3 in total (`BATTLE_RULES.TEAM_MAX`), so with hero + 2 living Companions a summon skill is skipped. **Monster zone (boss, 2026-12-07):** normal stages (not the boss, which stays one `ENEMY_TABLE` monster) now draw a random monster team from `MONSTER_DB` (`data/game-data.js`, Editor group 👹 Enemies): each monster has a `tier` (weak / medium), multipliers `hpMult / atkMult / defMult / spdMult` applied to the stage's `ENEMY_TABLE` row, `reward` (EXP/gold = stage row × the team's summed reward), optional `status` and `immune`. `ENCOUNTERS` says how many of each tier per Phase (`weakMin/Max`, `mediumMin/Max`): Phase 1 = 1–2 weak; Phase 2 = 1 medium + 1 weak; ⚠️ ASSUMPTION Phase 3 = 1 medium + 1–2 weak; the team is capped by `BATTLE_RULES.MONSTER_TEAM_MAX` (3 = top row). `BATTLE_RULES.RANDOM_MONSTERS = false` switches back to one fixed monster per stage (used by the tests). `makeEnemy(phase, sub, maxSub, { rng })` builds the team (`makeMonsterTeam`; without `rng` it is the old single enemy). `simulateBattle` takes `enemy.monsters` (up to 3 foes, sides `enemy`, `enemy1`, `enemy2`; the hero attacks the first living one; each foe has its own HP, SPD and status; the result adds `enemies: [{hp, maxHp}]`), the hero wins when all are dead. The board puts them in the top row (cells 1, 0, 2); Q16 drops are one roll per monster. ⚠️ ASSUMPTION: all multipliers, rewards, monster names and the Phase 3 mix. **Editor: save to GitHub + one-click fixes (boss, 2026-12-07):** ⬆️ "บันทึกขึ้น GitHub" commits `data/game-data.js` straight to the repo through the GitHub REST API (contents API, default `GSGunN/Evo_Duelist` / `main`, so Pages updates the game in 1–2 min). It needs a fine-grained token (only this repo, Contents: Read and write) that the user pastes once; it stays in that browser only (`localStorage` if "remember" is ticked, else `sessionStorage`; 🗑 "ลืม token" removes it). If the file on GitHub changed after the page was opened, it asks before overwriting. After a save the saved values become the page's new baseline. Reference warnings now carry a ➕ button that adds the missing row to the other table (e.g. a class skill missing from `SKILL_DB`, a skill not in `SHOP.ITEMS`, a missing stage or rank, a missing Lv2 class or summon), copying a sample row and outlining the new row in green (`issues` → `fix`, `applyFix`). **Rules for evolved classes (boss, 2026-12-07):** skills (`SKILL_LEARN`) and equipment (`EQUIP_DB`) can now target evolved classes, and the shop only offers what the player can use. `classes` may list Lv1 lines ('Mage') and Lv2 classes ('Archmage'); a player who evolved still matches their Lv1 line, so evolved classes keep every Lv1-line skill and item (inheritance). New optional `minForm` (1–3) = the form needed: form 2 = after Phase 1, form 3 = after Phase 2 (⚠️ ASSUMPTION: "class 3" means form 3, because there is no separate Lv3 class table yet). Helpers `classMatch`, `minFormOk`, `whoOf`; `shopPool` / `rollShop` / `refreshShop` now take the player (or a Lv1 name string, used by tests) instead of only the Lv1 line. Example content (⚠️ ASSUMPTION): skill `crimson_rage` (Berserker, rank B), skill `arcane_nova` (Archmage and form 3, rank A, burn 60%), item `berserker_axe` (Berserker weapon), item `ancient_necklet` (any class, form 3). The Editor already shows `minForm` as a column of the skill-rule and equipment tables. **F5 balance pass (boss: friends say the game is too easy, 2026-12-07; all ⚠️ ASSUMPTION):** enemies hit and last longer (`ENEMY_TABLE` ATK ×1.7 / ×2.4–2.8 / ×2.9–3 and HP ×1.2 / ×1.3 / ×1.45 per phase), Lv2 HP/DEF/ATK evened out by Power index, Lv1 Warrior DEF 9 SPD 6 and Mage SPD 5 synced to the xlsx, 1 point = +4 HP (was 5), rank multipliers 1/1.4/1.9/2.6 (was 1/1.5/2.5/4), Dagger SPD 1, poison 2%/s. Runner: shop bots clear 64–96% (was 100%); bots that never shop now lose. `check-game.js` walks its flows on a fixed easy enemy table (`EASY_ENEMIES`); difficulty is the runner's job. Rules and checklist: `ai-docs/balance-rules.md`. Check: `node ai-docs/tools/check-game.js GoT-v2.html`. Build later tasks on `GoT-v2.html`. Everything else is not started or awaiting a draft.

| Group | Tasks | Waiting on |
|---|---|---|
| A Bug fixes | A2 reset enemy HP · A3 separate battle logic + simulated clock · A4 single stat store · A5 update stage label · A6 stop repeat evolution | A6 ← Q10 |
| B Numbers | B1 level/EXP/gold/enemies · B2 items · B3 skill 2 + Ultimate · B4 9 classes + evolution · B5 shop | B1 ← Q3, Q8, Q12 · B3 ← Q5, Q7, Q8 · B4 ← Q3, Q9 · B5 ← Q6 |
| C Stat growth | C1 prep screen · C2 EXP/level up · C3 point assignment · C4 equippable items · C5 9-class evolution | C2 ← B1 · C3 ← Q3 · C4 ← B2 · C5 ← Q3, Q9 |
| D Stats matter | D1 enemies per table · D2 SPD · D3 skills 1–2 + CD · D4 Ultimate · D5 position · D6 MP | D1 ← B1 · D3 ← Q5 · D4 ← Q5, B3 · D5 ← Q5 |
| E Shop/skills | E1 gold + buying · E2 selling · E3 learning new skills | Q6 for the whole group |
| F Tester | F1 stat/balance check suite · F2 100 runs per class · F3 point-assignment bots · F4 shop bot · F5 tune numbers · F6 final playtest | F3 ← Q3 · F4 ← Q6 |

Tasks that can start now without waiting on answers: **C1, D2, D6, F1**

Success criteria (⚠️ draft, awaiting boss approval): single-focus build clears all 9 stages 70–90% · mixed build ≥ 50% · random points ≤ 30% · win-rate gap between classes ≤ 15 percentage points. **F5 balance pass (2026-12-07, ⚠️ ASSUMPTION):** targets now apply to the runner's shop bots (focused + shop 70–90%, every class ≥ 60%). Boss (2026-12-07): classes are **not** meant to be equal; balance = each class has its own clear edge and weakness (table in `balance-rules.md` section 3). No bonus for single-stat builds; the random ≤ 30% and class-gap targets are dropped (Q19 closed). Lv1 stats are not final; revisit only if play shows a real problem. See `ai-docs/balance-rules.md`.

## 9a. Boss answers (project chat, 2026-12-06) — these override the proposals in section 9

| ID | Boss answer |
|---|---|
| Q5 | The player arranges the skill use order (button/UI). Ultimate gauge and grid position were not answered. |
| Q6 | Two book types: normal skill (active/passive) and ultimate skill (active/passive). Learning replaces the old skill and the old one is gone. Bag starts at 6 slots, +3 per evolution. |
| Q7 | Monster drops are random from all skills in the game. The shop shows skills per class, with a rank that sets each skill's chance to appear. There is a third skill slot for active or passive skills. |
| Q8 | Damage = ATK sum − defender's equipment DEF sum − ATK sum × base DEF%. Example: 100 − 35 − 100 × 0.16. |
| Q9 | Key stat +3 per level, and 3 assignable points per level. (Whether Lv1 points carry over after evolution was not answered directly.) |
| Q10 | Level goes as high as EXP allows. Evolution happens every phase (decision card) → a Lv3 class table is needed. |
| Q11 | Passive skills can only be learned/equipped in the third slot, and only come from monsters or the shop. |
| Q12 | Some mobs and bosses will get skills later. For v2 the player must be able to win, to check that the gameplay works. |

The xlsx tab 05_Questions has not been updated with these answers yet.

## 9. Unanswered questions (do not treat as decided)

| ID | Question | Planner's proposal (⚠️ not approved) |
|---|---|---|
| Q3 | Evolution and point rules (partly answered: assignable stats are ATK/HP/MP) | Point count/conversion rate drafted in B1 |
| Q5 | Which skill first when 1 and 2 are both ready, what fills the Ultimate gauge, how position matters | Skill 2 first · gauge fills on hitting/being hit · front row is hit first and more often |
| Q6 | Shop and Skill Book rules | Can replace skills 1–2 only · old skill returns as a book · sell for 50% · unlimited bag |
| Q7 | Skill 2 and Ultimate for each class | Planner drafts in B3 keeping the DPS gap ≤ 10 |
| Q8 | How armor reduces damage | ATK − enemy DEF, minimum 1 |
| Q9 | Do Lv1 points carry over after evolution | Yes, stacked on the new base |
| Q10 | Does evolution continue after Phase 2/3 | Plan only Lv1 → Lv2 |
| Q11 | Reserve skill data for passive skills | Add a "skill type" field but don't build passives yet |
| Q12 | Do enemies have SPD/skills | Yes SPD (mobs slightly slower than the player, bosses faster), no skills in v2 |

If a task needs one of these answers: use the proposal, tag it ⚠️ ASSUMPTION, make it changeable from one place (constants at the top of the script), and tell the boss which question it is waiting on.

## 10. When handing in work

Every report must include: task ID · what changed · how it was checked against the "done when" column and the actual result · assumptions used · new questions (propose them as Q13, Q14 …)

## 11. Skills for AI helpers (installed plugins)

> Added 2026-12-07 · The boss installed plugin skills. This section says which ones fit Evo Duelist and when to use them. The rules in this file win over any skill (e.g. a skill that says "merge" or "write tests first" still follows sections 4 and 10 and the testing rule below).

**Testing rule (boss, 2026-12-06):** only test what the change touches. Run the full `node ai-docs/tools/check-game.js GoT-v2.html` only when shared battle/stat code changes, and the runner only when numbers change. No new long simulations or test suites unless asked.

### Use these

| When | Skill | Role · notes |
|---|---|---|
| New feature or system idea (Lv3 class table, mob skills, new item type) | `superpowers:brainstorming`, `product-management:brainstorm` | Planner · ask the boss in Thai, one question at a time |
| Turning an idea into a design note for a task B/C/D/E | `product-management:write-spec` | Planner · use the "Design note" template in `markdown.md`, tag ⚠️ ASSUMPTION |
| Splitting work into tasks of ≤ 1 hour (hard rule 2) | `superpowers:writing-plans`, then `superpowers:executing-plans` | Planner → Coder · each step names its task ID |
| Updating 04_Tasks status / next steps for the boss | `product-management:roadmap-update`, `product-management:sprint-planning` | Planner · propose, the boss approves |
| A bug (play report, failed check, odd runner result) | `superpowers:systematic-debugging`, `engineering:debug` | Tester → Coder · find the cause before fixing; file it with the "Bug report" template |
| Changing battle/stat logic in `GoT-v2.html` | `superpowers:test-driven-development` | Coder · add or update a check in `check-game.js` for the touched area only |
| Before saying "done" or opening a PR | `superpowers:verification-before-completion` | Coder · run the checks for the touched area, paste the result line in the report |
| Reviewing a change before the boss sees it | `superpowers:requesting-code-review`, `code-review`, `engineering:code-review`, `simplify` | Coder · `GoT-v2.html` is one big file, so look for side effects on battle, stats and the prep screen |
| Acting on review comments | `superpowers:receiving-code-review` | Coder · check each comment against the xlsx and the boss answers before changing code |
| Finishing a branch | `superpowers:finishing-a-development-branch` | Coder · always choose "open a PR"; never merge until the boss says so |
| Balance check after number changes | `anthropic-skills:evo-duelist-balance-sim` (see `skill.md`), `engineering:testing-strategy` | Tester · tasks F1–F5; full 9-stage runs use `ai-docs/tools/runner.js` |
| Charts of runner results (win %, boss HP left, class gaps) | `dataviz` | Tester · read `data/runs/*.csv`; charts go in reports, not in the game |
| Reading or proposing edits to the v2 plan | `anthropic-skills:xlsx`, `anthropic-skills:pdf` | Planner · xlsx is the master; keep blue/black/yellow rules (hard rule 6), never type over formulas |
| UI polish of the board, prep screen, shop, help window | `frontend-design:frontend-design`, `design:design-critique` | Coder · Tailwind + CSS only, no new graphics (v2 scope) |
| Thai button labels, warnings, help text, confirm dialogs | `design:ux-copy` | Coder · short Thai text; stat/skill/class names stay English |
| Colour and touch checks (rank colours, red/green states, drag vs arrows) | `design:accessibility-review` | Coder · colour must not be the only signal |
| Seeing a change in the real game (screenshot, click through) | `run`, `anthropic-skills:built-in-browser` | Tester · open `GoT-v2.html` directly, no server needed |
| Updating these docs | `engineering:documentation` | Any role · follow `markdown.md`, keep `CLAUDE.md` = `ai-docs/agent.md` |
| Making or improving a project skill (e.g. a runner skill) | `anthropic-skills:skill-creator`, `superpowers:writing-skills` | Any role · skill files follow the format of `skill.md` |
| Cleaning up the single-file code when it gets hard to change | `engineering:tech-debt`, `engineering:architecture` | Coder · propose first; a refactor needs its own task ID |

### Not used now

| Skill group | Why |
|---|---|
| `vercel:*` | The game is published with GitHub Pages, not Vercel |
| `unity:*`, `unreal-engine-skills-for-claude-code:*` | The game is a single HTML file, not a game engine project |
| `meshy-3d-agent:*` | New graphics are outside v2 scope (hard rule 5); maybe later for art |
| `productivity:*`, `anthropic-skills:google-workspace` | Tasks and plans live in the xlsx and this repo |
| `anthropic-skills:pptx`, `anthropic-skills:docx` | Docs are Markdown; the plan is xlsx |
| `superpowers:using-git-worktrees`, `superpowers:subagent-driven-development`, `superpowers:dispatching-parallel-agents` | One game file and 1-hour tasks; parallel agents only if the boss asks |
| `claude-api`, `plugin-authoring`, `engineering:deploy-checklist`, `engineering:incident-response` | No server, API or live service in v2 |
