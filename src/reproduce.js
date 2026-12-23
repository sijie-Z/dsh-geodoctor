/**
 * 可复现加载脚本生成（reproduce.py）。
 * 输出一个干净、带 SHA-256 校验与显式 CRS 声明的 Python/geopandas 复现脚本，
 * 便于科研人员直接衔接下游空间分析或随论文补充材料提交。
 */
import { basename } from 'node:path';
import { getProjectedEpsgCode } from './crs-proj.js';

function epsgForTarget(to) {
  if (to === 'wgs84') return 'EPSG:4326';
  if (to === 'cgcs2000') return 'EPSG:4490';
  if (to === 'epsg3857') return 'EPSG:3857';
  const projEpsg = getProjectedEpsgCode(to);
  if (projEpsg) return projEpsg;
  // gcj02 / bd09 无官方 EPSG，提示用户仅作为自定义偏移坐标读取
  return null;
}

/**
 * 生成 reproduce.py 内容。
 * @param {object} manifest
 * @returns {string}
 */
export function buildReproduceScript(manifest) {
  const geoOutput = (manifest.outputs ?? []).find((o) => o.kind === 'clean_geojson');
  const csvOutput = (manifest.outputs ?? []).find((o) => o.kind === 'clean_csv');
  const geoName = geoOutput ? geoOutput.relativePath ?? basename(geoOutput.path) : 'clean.geojson';
  const csvName = csvOutput ? csvOutput.relativePath ?? basename(csvOutput.path) : 'clean.csv';
  const to = manifest.params?.to ?? 'wgs84';
  const epsg = epsgForTarget(to);
  const inputName = manifest.input?.name ?? 'input';
  const inputSha = manifest.input?.sha256 ?? '';
  const version = manifest.version ?? '';

  const crsNote = epsg
    ? `Target CRS: ${epsg}`
    : `Target CRS: ${to.toUpperCase()} (non-EPSG offset CRS; specify manually when overlaying in GIS)`;
  const crsLine = epsg
    ? `gdf = gdf.set_crs("${epsg}", allow_override=True)`
    : `# 注意：${to.toUpperCase()} 为国内偏移坐标系，无标准 EPSG，请勿误标为 EPSG:4326`;

  const recProj = manifest.scienceAudit?.distortion?.recommendedProjection;
  const leak = manifest.scienceAudit?.leakage;
  const scienceLines = [];
  if (recProj?.epsg) {
    scienceLines.push(`# 推荐投影（面积/距离/核密度计算）：${recProj.name} (${recProj.epsg})`);
    if (/^EPSG:\d+$/i.test(recProj.epsg)) {
      scienceLines.push(`#   gdf_proj = gdf.to_crs("${recProj.epsg}")`);
    }
  }
  if (leak?.riskLevel === 'high' || leak?.riskLevel === 'medium') {
    scienceLines.push(`# GeoAI 空间泄露风险：${leak.riskLevel}；建议采用 Spatial Block CV（推荐块尺度约 ${leak.recommendedBlockKm ?? '—'} km）`);
  }
  const scienceNote = scienceLines.length > 0 ? `\n    ${scienceLines.join('\n    ')}` : '';

  return `#!/usr/bin/env python3
"""
GeoDoctor v${version} 可复现数据校验与加载脚本。
原始文件: ${inputName} (SHA-256: ${inputSha})
${crsNote}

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
GEOJSON_PATH = HERE / ${JSON.stringify(geoName)}
CSV_PATH = HERE / ${JSON.stringify(csvName)}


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
    ${crsLine}${scienceNote}
    df = pd.read_csv(CSV_PATH, encoding="utf-8-sig")
    print(f"[OK] 已加载 GeoDataFrame: {len(gdf)} 要素；CSV: {len(df)} 行")
    return gdf, df


if __name__ == "__main__":
    verify_outputs()
    try:
        load_data()
    except ImportError:
        print("[INFO] 未安装 geopandas/pandas；哈希校验已完成。")
`;
}
