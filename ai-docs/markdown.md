# markdown.md — How to write Evo Duelist design docs

> First draft 2026-12-06 · Applies to every `.md` file in the project, whether written by a person or an AI

## 1. Language

- Docs are written in English. The boss reads and replies in Thai, so chat replies stay in Thai.
- Stat, skill, class, item and system names always use the English names from the xlsx tables, e.g. `ATK`, `Fireball`, `Wuxia Hero`, `Ultimate`, `CD`.
- The first time a Lv2 class name appears in a doc, add the Thai name in parentheses, e.g. Warden (ผู้พิทักษ์เวท).
- Keep sentences short, one topic per paragraph.

## 2. File header

Every file starts with:

```markdown
# Document title

> Status: draft | awaiting approval | approved · Updated YYYY-MM-DD · Related tasks: B1, C2
```

## 3. References

- Tasks: use the ID from 04_Tasks, e.g. `task A2`
- Bugs: use `bug B1`–`bug B7` from 07_BugMap (always write "bug" first, because the IDs clash with tasks B1–B5)
- Questions: `Q1`–`Q12` from 05_Questions. New questions take the next number (`Q13` …)
- xlsx tabs: write the full name, e.g. `02_Classes_v2`
- Code: put function and variable names in backticks, e.g. `startBattle()`, `gameState.player`

## 4. Numbers

- Every number needs a source: an xlsx tab, a boss answer (with date), or a simulation result (with the command that was run).
- **Values not yet approved must carry the tag `⚠️ ASSUMPTION`** next to the number, saying which question or task they wait on, e.g. `K = 10 ⚠️ ASSUMPTION (01_Rules)`.
- In code and scripts use the comment `// GUESS (Q8): ...` instead of the tag.
- Time is in simulated seconds. Always write the unit, e.g. `5 s`.
- Decimals: DPS to 1 place, win rate as a whole-number %, action interval to 2 places.
- Write formulas in a one-line code span, e.g. `interval = K ÷ SPD`.

## 5. Tables

- Stat tables always use this column order: `Class | ATK | DEF | SPD | HP | MP | Skill | MP use | dmg | CD | DPS`
- Order rows by line Warrior → Mage → Rogue, and within a line follow the order in 02_Classes_v2.
- Use `–` for cells with no value yet. Do not leave them empty.
- Don't copy large tables from the xlsx unless needed; refer to the tab name instead (avoids two copies drifting apart).

## 6. Allowed statuses

Use only these words, matching the xlsx (Thai term in parentheses):
- Tasks: `not started` (ยังไม่เริ่ม) · `in progress` (กำลังทำ) · `waiting on answer` (รอคำตอบ) · `done` (เสร็จ)
- Questions: `open` (ค้าง) · `partly answered` (ตอบบางส่วน) · `closed` (ปิดแล้ว)
- Rules: `agreed` (ตกลงแล้ว) · `awaiting confirmation` (รอยืนยัน)

## 7. Templates

### Design note

```markdown
# <System> — <Topic>
> Status: draft · Updated YYYY-MM-DD · Related tasks: …

## Problem
## Proposal
## Numbers (with sources and ⚠️ ASSUMPTION tags)
## Effect on DPS / balance
## Questions for the boss
```

### Test report

```markdown
# Test results <task F?> — YYYY-MM-DD
> Command run: `node ai-docs/tools/balance-sim.js 100 1-3`

## One-line summary (pass/fail)
## Values used (CONFIG + assumptions used)
## Results table
## Observations
## Proposed number changes (do not edit the xlsx yourself)
```

### Bug report

```markdown
### Bug B8 — <one-line summary>
- Severity: high | medium | low
- Steps to reproduce: 1. … 2. … 3. …
- Expected / actual
- Confirmed by playing: Yes | No
- Location in code: `functionName()`
- Fixed by task: …
```

## 8. File names

- Lowercase, separated by `-`, e.g. `enemy-table-b1.md`, `test-f2-2026-12-10.md`
- AI docs go in `ai-docs/` · scripts go in `ai-docs/tools/` · game backups are named `GoT.backup-YYYYMMDD.html`

## 9. Skills that help with docs (added 2026-12-07)

- Writing or updating a doc: `engineering:documentation`. A design note for a new feature: `product-management:write-spec`.
- Thai text inside the game (buttons, warnings, help): `design:ux-copy`.
- Charts in a test report: `dataviz`.
- Reading the plan: `anthropic-skills:xlsx` (master) or `anthropic-skills:pdf` (export).
- Full list of skills and when to use them: `agent.md` section 11.
