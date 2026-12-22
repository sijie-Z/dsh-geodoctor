"""把 .scratch/examples-gen/amap_poi_gcj02.csv 转成 examples/amap_poi_gcj02.xlsx（合成示例）。
运行：python scripts/make_xlsx_example.py
"""
import csv
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Font

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / ".scratch" / "examples-gen" / "amap_poi_gcj02.csv"
DST = ROOT / "examples" / "amap_poi_gcj02.xlsx"

wb = Workbook()
ws = wb.active
ws.title = "高德POI"
with SRC.open("r", encoding="utf-8", newline="") as fh:
    for r, row in enumerate(csv.reader(fh)):
        for c, value in enumerate(row):
            cell = ws.cell(row=r + 1, column=c + 1)
            if r > 0 and c in (1, 2):
                cell.value = float(value)
            else:
                cell.value = value
            if r == 0:
                cell.font = Font(bold=True)
ws.column_dimensions["A"].width = 16
ws.column_dimensions["B"].width = 14
ws.column_dimensions["C"].width = 14
ws.column_dimensions["D"].width = 14
ws.column_dimensions["E"].width = 10

notes = wb.create_sheet("说明")
notes["A1"] = "合成示例数据：由 scripts/make-examples.mjs 生成，经纬度为高德 GCJ-02 坐标，仅用于演示 GeoDoctor 体检流程。"
wb.save(DST)
print("wrote", DST)
