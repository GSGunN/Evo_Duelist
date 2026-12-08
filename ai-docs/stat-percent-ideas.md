# Stats — Lessons from the TOSM "stat %" guide

> Status: draft · Updated 2026-12-08 · Related tasks: – (new tasks proposed below, none started)

Source: the boss's PDF summary of the video "การคิด % ของตัวเลข Status" (TOSM Extreme, channel ครุ่นคิด | KRUN-KID), https://www.youtube.com/watch?v=y5UDBlzZpzQ. The video itself was not watched; only the summary was used.

## Problem

Evo Duelist already has several "percent" values: base DEF% (Q8), CD cut from MP (`cdrOf`), Overdrive from SPD (`overdriveOf`), HP regen per point, support buffs (+fraction of ATK/SPD). Each uses its own rule and cap. The player sees the results on the Character tab but not where they come from, and there is no stat yet for hit / dodge / block / armour pierce, which the docs already plan for Rogue (dodge) and Mage (heavy hits).

## What the video teaches (summary of the PDF)

1. Two kinds of stats: **chance stats** (ACC, PEN, Block, Evasion) are shown as a big number (rating) and converted to a %; **value stats** (ATK, Crit Damage) add damage directly.
2. Rating → % depends on level: `% = rating ÷ (level + 10) − 100`. The same rating gives a smaller % at a higher level, so levelling up without better gear lowers your %.
3. % bonus cards multiply a fixed **base** (from level and the main option of worn gear), not the total shown on screen. Some sources (furniture, family, pets) are flat only and are never multiplied.
4. A new item (ARK) only works once a stat reaches **50%**, which gives players a clear goal.
5. Class skills can push a % stat up a lot (e.g. +70% Crit Rate), so the class choice decides which threshold is easy to reach.

## Proposal: what to take, what to leave

| # | Take for Evo Duelist | Why it fits | Size |
|---|---|---|---|
| P1 | **One written stat order**: `total = (class base + equipment) × (1 + sum of % bonuses) + points + flat passives`. % bonuses (support buffs, future % items) only multiply the base + equipment part, like lesson 3. Write it in `computeStats` and `balance-rules.md`. | Today a support buff multiplies the current ATK (points, items and earlier buffs included), so two buffs compound; merge / rank multiply items; one rule stops stacking surprises as more % sources arrive. | ≤ 1 h |
| P2 | **Show the source of each stat** on the 👤 Character tab: hover a stat to see base / equipment / points / passive / % bonus. | The point of the video: players can't plan what they can't see. Data already exists in `computeStats` (`base`, `items`, `points`, `passive`). | ≤ 1 h |
| P3 | **Level-scaled chance stats** for the new stats only: `chance% = rating ÷ (rating + K × defender level)` ⚠️ ASSUMPTION K. Compared against the *defender's* level, so it scales with `MONSTER_LEVEL` and has a soft cap built in (never 100%). | Reuses lesson 2 without its odd "−100" and lets items carry readable ratings. | design only |
| P4 | **New chance stats, one per line edge** (from `balance-rules.md` section 3): Evasion for Rogue (dodge a hit), Block for Warrior (cut a hit by X%), PEN for Mage (ignore part of base DEF%). Comes in as item ratings and slot-3 passives (lesson 5). Uses the seeded RNG in `simulateBattle`. | Gives each class its own edge, which the boss chose over equal classes. | 3 tasks, ≤ 1 h each |
| P5 | **Threshold unlocks** like ARK: a rank S item or passive that only works when a stat reaches a goal (e.g. CD cut ≥ 30%, Overdrive > 0, Evasion ≥ 25%). Show "🔒 needs X" in the bag. | Gives free points and shop choices a goal; fits rank S and `minForm`. | ≤ 1 h after P4 |

**Leave out:** furniture / family / Fellow systems (outside v2 scope, hard rule 5) · the exact TOSM formula and its 18,000-rating numbers · "levelling too fast lowers your %" for the player's own stats (would punish winning; P3 compares against the enemy level instead) · Crit Rate / Crit Damage for now (adds swingy RNG and overlaps Overdrive).

## Numbers (all ⚠️ ASSUMPTION, none coded)

- P3: `K = 20` ⚠️ ASSUMPTION → rating 20 vs a Lv1 monster = 50%, vs a Lv9 monster = 10%.
- P4 caps: Evasion ≤ 40%, Block cuts 50% of the hit, PEN ignores up to 50% of base DEF% ⚠️ ASSUMPTION.
- All values would live in `data/game-data.js` (`BATTLE_RULES`) and the Data Editor.

## Effect on DPS / balance

- P1/P2: no number change if today's values are kept; runner should give the same result (check with `node ai-docs/tools/runner.js`).
- P4/P5: new power for each class; needs a runner pass after each one. The Mage all-SPD outlier (98%) in `balance-rules.md` 3a is a reason to try P3's soft-cap shape on CD cut / Overdrive later.

## Questions for the boss

- **Q27** Stat order (P1): should % bonuses multiply only base + equipment (proposed) or the whole total (today)?
- **Q28** Which chance stats to add first: Evasion (Rogue), Block (Warrior), PEN (Mage), or all three?
- **Q29** Threshold items (P5): yes / no, and which stat goals?
