"""Export every sheet of the v2 plan xlsx to data/<sheet>.csv (UTF-8 with BOM so Excel shows Thai).

Run from the repo root:  python3 ai-docs/tools/xlsx-to-csv.py
Needs: pip install openpyxl
The xlsx stays the master file. Formulas are exported as their last saved values.
"""
import csv, os, sys
import openpyxl

SRC = os.path.join('เอกสาร', 'evo_duelist_v2_plan.xlsx')
OUT = 'data'

def main(src=SRC, out=OUT):
    wb = openpyxl.load_workbook(src, data_only=True)
    os.makedirs(out, exist_ok=True)
    for ws in wb.worksheets:
        rows = [['' if v is None else v for v in r] for r in ws.iter_rows(values_only=True)]
        while rows and not any(str(c).strip() for c in rows[-1]):
            rows.pop()
        width = max((max((i + 1 for i, c in enumerate(r) if str(c).strip()), default=0) for r in rows), default=0)
        rows = [r[:width] for r in rows]
        path = os.path.join(out, f'{ws.title}.csv')
        with open(path, 'w', encoding='utf-8-sig', newline='') as f:
            csv.writer(f).writerows(rows)
        print(f'{path}: {len(rows)} rows x {width} cols')

if __name__ == '__main__':
    main(*sys.argv[1:])
