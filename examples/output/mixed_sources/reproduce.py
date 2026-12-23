#!/usr/bin/env python3
"""
GeoDoctor v0.2.0 可复现数据校验与加载脚本。
原始文件: mixed_sources.csv (SHA-256: 8e038c510cb02457d026aeacc76f5c93a8f53eecab388d6ec943689d8df67466)
Target CRS: EPSG:4326

运行方式:
    python reproduce.py
依赖（按需）:
    pip install geopandas pandas
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
MANIFEST_PATH = HERE / "manifest.json"
GEOJSON_PATH = HERE / "mixed_sources_clean.geojson"
CSV_PATH = HERE / "mixed_sources_clean.csv"


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def verify_outputs() -> dict:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    for item in manifest.get("outputs", []):
        rel = item.get("relativePath") or Path(item["path"]).name
        p = HERE / rel
        if not p.exists():
            raise FileNotFoundError(f"缺失输出文件: {rel}")
        actual = sha256_file(p)
        if item.get("sha256") and actual != item["sha256"]:
            raise ValueError(f"SHA-256 不一致: {rel} (expected {item['sha256'][:12]}..., got {actual[:12]}...)")
    print(f"[OK] manifest 校验通过（{len(manifest.get('outputs', []))} 个输出文件）")
    return manifest


def load_data():
    import geopandas as gpd
    import pandas as pd

    gdf = gpd.read_file(GEOJSON_PATH)
    gdf = gdf.set_crs("EPSG:4326", allow_override=True)
    # 推荐投影（面积/距离/核密度计算）：等面积圆锥投影（如 Albers）+ 椭球测地距离（pyproj.Geod） (Albers Equal Area (CN))
    df = pd.read_csv(CSV_PATH, encoding="utf-8-sig")
    print(f"[OK] 已加载 GeoDataFrame: {len(gdf)} 要素；CSV: {len(df)} 行")
    return gdf, df


if __name__ == "__main__":
    verify_outputs()
    try:
        load_data()
    except ImportError:
        print("[INFO] 未安装 geopandas/pandas；哈希校验已完成。")
