---
name: evo-duelist-balance-sim
description: Run the Evo Duelist balance simulation (100 battles per class) to check win rates and the DPS spread rule of at most 10. Use whenever numbers change in 02_Classes_v2, 01_Rules or the enemy table.
---

# skill.md — Balance simulation, 100 runs per class

> First draft 2026-12-06 · Used for tasks F1/F2 and after any change to the numbers
> Script: `ai-docs/tools/balance-sim.js` (Node.js, nothing extra to install, **does not touch `GoT.html`**)

## When to use

- After changing values in tab 02_Classes_v2 (ATK/DEF/SPD/HP/MP/skill/CD)
- After changing constants in 01_Rules (K, MP coefficient)
- When the enemy table B1 or skill table B3 draft is done
- When the boss answers Q5, Q8 or Q12 (the assumptions in the script must change)

## Steps

1. **Sync the numbers.** Compare `CLASSES` in the script with tab 02_Classes_v2 and `CONFIG` with tab 01_Rules. If they differ, change the script to match the xlsx (the xlsx is the source of truth).
2. **Check the assumptions.** Look at every line containing `GUESS`. If the boss has answered the related question, update the value and remove the word GUESS.

   | Value in script | Current assumption | Waiting on |
   |---|---|---|
   | `MIN_DMG` and the armor formula | Damage = attack − DEF, minimum 1 | Q8 |
   | `ENEMY_SPD` | Mob 5, boss 7 | Q12 |
   | `DMG_VARIANCE` | Random ±10% so that 100 runs differ | Not in the plan, ask the boss |
   | Order when both act at once | Higher SPD first, player first on a tie | Q5 |
   | A skill replaces the basic attack (damage = Skill dmg) | Per the DPS formula in 01_Rules | – |

3. **Run** from any folder:

   ```bash
   node "ai-docs/tools/balance-sim.js" 100 1-3   # 100 runs against the Phase 1 boss
   node "ai-docs/tools/balance-sim.js" 100 3-3   # 100 runs against the Phase 3 boss
   ```

   Arguments: number of runs (default 100) and stage `phase-sub` (default `1-3`).
4. **Read the results.** Per class you get `winRate`, `avgWinTime` (simulated seconds), `avgHpLeft`, `dpsFormula` (the 01_Rules formula) and `dpsMeasured` (hitting a DEF 0 dummy for 60 seconds). The last line is the DPS spread, max − min.
5. **Decide.**
   - `DPS spread` must be ≤ 10 for both formula and measured (rule agreed with the boss).
   - Win rates between classes differ by no more than 15 points (⚠️ draft criterion, awaiting approval).
   - If `dpsMeasured` differs a lot from `dpsFormula`, the cooldown doesn't line up with the action rhythm or MP runs out. Report it; do not change the formula.
6. **Report** using the "Test report" template in `markdown.md`. Attach the results table, the stage used, all `CONFIG` values, and state clearly which assumptions were used. Do not change numbers in the xlsx yourself; propose them to the boss.

## First run (2026-12-06, Lv2 base values, no points, no items)

- DPS spread: formula 8.0 · measured 8.8 → passes the ≤ 10 rule
- Phase 1 boss (HP 115 ATK 20 DEF 8): 100% wins for every class
- Phase 3 boss (HP 345 ATK 60 DEF 24): 0% wins for every class → confirms the note in 08_Current_Data that the enemy table must be redesigned in B1

## Current limits

- No skill 2, Ultimate, items, player-assigned points or grid position yet (waiting on B2, B3, Q3, Q5)
- Simulates one stage at a time, not a continuous 9-stage run as task F2 needs (requires the EXP/level table from B1 first)
- When task A3 is done (battle function separated from the screen in `GoT.html`), switch to calling that function so simulation results match the real game

## Related skills (installed plugins, added 2026-12-07)

- Full 9-stage runs of the real game: `node ai-docs/tools/runner.js GoT-v2.html 100 data/runs/<name>.csv` (see `agent.md` section 8). This sim stays for quick one-stage DPS checks.
- Plan which numbers to test: `engineering:testing-strategy`. Only test what the change touches (boss rule).
- Odd result (a class at 0% or 100% for no clear reason): `superpowers:systematic-debugging` before changing numbers.
- Charts of win % or boss HP left for the report: `dataviz`, reading the CSV.
- Proposing new values in the plan: `anthropic-skills:xlsx`. Propose to the boss; do not edit the xlsx yourself.
- Changing this skill: `anthropic-skills:skill-creator` or `superpowers:writing-skills`.
- Full list of skills and when to use them: `agent.md` section 11.
