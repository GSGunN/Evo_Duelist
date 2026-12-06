# data/ — CSV export of the v2 plan

One CSV per sheet of `เอกสาร/evo_duelist_v2_plan.xlsx`, so AI helpers, scripts and `git diff` can read the plan as plain text.

- **The xlsx is still the master file.** Edit the xlsx, then re-export. Do not edit these CSVs by hand.
- Re-export from the repo root: `python3 ai-docs/tools/xlsx-to-csv.py` (needs `pip install openpyxl`).
- Formulas are exported as their last saved values, not as formulas.
- Cell colors are lost. In the xlsx, yellow fill = ⚠️ ASSUMPTION awaiting approval and blue text = editable input; check the xlsx (or the status columns) before treating a number as final.
- Files are UTF-8 with BOM so Excel shows Thai correctly.

| File | Sheet |
|---|---|
| 00_Goals.csv | v2 goals and scope |
| 01_Rules.csv | battle rules and constants (K, DPS gap, MP regen) |
| 02_Classes_v2.csv | Lv1 and Lv2 class stats, skills, DPS |
| 03_Evolution.csv | Lv1 → Lv2 evolution rules and test rows |
| 04_Tasks.csv | v2 task list (A–F) |
| 05_Questions.csv | open questions and answers |
| 06_ChangeLog.csv | plan change log |
| 07_BugMap.csv | bugs from A1 and the tasks that fix them |
| 08_Current_Data.csv | numbers in the current game |
