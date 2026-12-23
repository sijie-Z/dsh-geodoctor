/**
 * GeoDoctor 2.0 外部科学计算库交叉验证（pyproj + scipy.spatial + shapefile）。
 * 1) 对拍 proj4 高斯-克吕格（3°/6° 含/不含带号）与 WGS84 UTM vs Python pyproj；
 * 2) 对拍 ConvexHull 面积、Clark-Evans R 与 z-score vs Python scipy.spatial；
 * 3) 生成真实 examples/sample_points_shp.zip（含 .shp/.dbf/.shx/.prj），供 shpjs 端到端测试。
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wgs84ToProjected, projectedToWgs84 } from '../src/crs-proj.js';
import { runSpatialScienceAudit } from '../src/rules/spatial-science.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const scratch = join(ROOT, '.scratch', 'crossval-v02');
mkdirSync(scratch, { recursive: true });

// ---- 1) 投影对拍（Node 端） ----
const projCases = [
  ['epsg:4528', 120.625, 31.3083],
  ['epsg:4549', 120.625, 31.3083],
  ['epsg:4527', 116.404, 39.915],
  ['epsg:4548', 116.404, 39.915],
  ['epsg:4498', 116.404, 39.915],
  ['epsg:4509', 116.404, 39.915],
  ['epsg:32650', 116.404, 39.915],
  ['epsg:32651', 121.4737, 31.2304],
  ['epsg:32750', 115.86, -31.95],
];
const nodeProj = projCases.map(([crs, lon, lat]) => {
  const [x, y] = wgs84ToProjected(lon, lat, crs);
  const [rlon, rlat] = projectedToWgs84(x, y, crs);
  return { crs, lon, lat, x, y, rlon, rlat };
});

// ---- 2) Clark-Evans & ConvexHull 对拍（Node 端） ----
const clusterPts = [
  { lon: 120.4, lat: 31.2 }, { lon: 120.402, lat: 31.201 }, { lon: 120.401, lat: 31.203 },
  { lon: 120.403, lat: 31.202 }, { lon: 120.402, lat: 31.204 }, { lon: 120.404, lat: 31.201 },
  { lon: 120.8, lat: 31.6 }, { lon: 120.802, lat: 31.601 }, { lon: 120.801, lat: 31.603 },
  { lon: 120.803, lat: 31.602 }, { lon: 120.802, lat: 31.604 }, { lon: 120.804, lat: 31.601 },
];
const nodeAudit = runSpatialScienceAudit(clusterPts);

writeFileSync(join(scratch, 'node_data.json'), JSON.stringify({ nodeProj, clusterPts, nodeAudit }, null, 2));

const pyScript = `
import json, math, zipfile
from pathlib import Path
import numpy as np
from pyproj import Transformer, Geod
from scipy.spatial import ConvexHull, cKDTree
import shapefile

root = Path(r"${ROOT}")
data = json.loads((root / ".scratch/crossval-v02/node_data.json").read_text(encoding="utf-8"))

max_proj_diff_m = 0.0
for item in data["nodeProj"]:
    epsg = item["crs"].upper()
    t = Transformer.from_crs("EPSG:4326", epsg, always_xy=True)
    px, py = t.transform(item["lon"], item["lat"])
    diff = math.hypot(px - item["x"], py - item["y"])
    max_proj_diff_m = max(max_proj_diff_m, diff)
    print(f"PROJ {epsg}: diff={diff:.6f} m")

# Clark-Evans + ConvexHull (same local equirectangular tangent plane)
pts = data["clusterPts"]
med_lon = float(np.median([p["lon"] for p in pts]))
med_lat = float(np.median([p["lat"] for p in pts]))
cos_lat = math.cos(math.radians(med_lat))
R_earth = 6371008.8
xy = np.array([
    [(p["lon"] - med_lon) * math.pi / 180 * R_earth * cos_lat,
     (p["lat"] - med_lat) * math.pi / 180 * R_earth]
    for p in pts
])
hull = ConvexHull(xy)
hull_area_km2 = hull.volume / 1e6  # 2D volume is area in scipy

geod = Geod(ellps="WGS84")
nn = []
for i in range(len(pts)):
    best = float("inf")
    for j in range(len(pts)):
        if i == j: continue
        _, _, d = geod.inv(pts[i]["lon"], pts[i]["lat"], pts[j]["lon"], pts[j]["lat"])
        if d < best: best = d
    nn.append(best)
mean_obs = float(np.mean(nn))
m = len(pts)
mean_exp = 1.0 / (2.0 * math.sqrt(m / hull.volume))
se = 0.26136 / math.sqrt((m * m) / hull.volume)
r_py = mean_obs / mean_exp
z_py = (mean_obs - mean_exp) / se

node_pat = data["nodeAudit"]["pattern"]
hull_rel_err = abs(hull_area_km2 - node_pat["hullAreaKm2"]) / hull_area_km2 * 100
r_rel_err = abs(r_py - node_pat["clarkEvansR"]) / r_py * 100
z_diff = abs(z_py - node_pat["zScore"])

print(f"HULL_KM2: node={node_pat['hullAreaKm2']} scipy={hull_area_km2:.2f} rel_err={hull_rel_err:.4f}%")
print(f"CLARK_EVANS_R: node={node_pat['clarkEvansR']} py={r_py:.3f} rel_err={r_rel_err:.4f}%")
print(f"Z_SCORE: node={node_pat['zScore']} py={z_py:.2f} diff={z_diff:.3f}")
print(f"MAX_PROJ_DIFF_M: {max_proj_diff_m:.6f}")

# Generate a real Shapefile zip (examples/sample_points_shp.zip) with WGS84 .prj
tmp_shp = root / ".scratch/crossval-v02/shp_build"
tmp_shp.mkdir(parents=True, exist_ok=True)
shp_base = tmp_shp / "sample_points"
w = shapefile.Writer(str(shp_base), encoding="utf-8")
w.field("name", "C", 50)
w.field("category", "C", 20)
for name, lon, lat, cat in [
    ("Suzhou", 120.625, 31.3083, "lake"),
    ("Nanjing", 118.7956, 32.0712, "lake"),
    ("Hangzhou", 120.1333, 30.2333, "lake"),
    ("Shanghai", 121.1862, 31.0963, "hill"),
]:
    w.point(lon, lat)
    w.record(name, cat)
w.close()
wgs84_wkt = 'GEOGCS["GCS_WGS_1984",DATUM["D_WGS_1984",SPHEROID["WGS_1984",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["Degree",0.017453292519943295]]'
(tmp_shp / "sample_points.prj").write_text(wgs84_wkt, encoding="utf-8")
(tmp_shp / "sample_points.cpg").write_text("UTF-8", encoding="utf-8")

zip_path = root / "examples/sample_points_shp.zip"
with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_STORED) as zf:
    for ext in [".shp", ".dbf", ".shx", ".prj", ".cpg"]:
        f = tmp_shp / f"sample_points{ext}"
        zf.write(f, f.name)
print(f"SHP_ZIP_CREATED: {zip_path} ({zip_path.stat().st_size} bytes)")
`;

const pyPath = join(scratch, 'run_crossval.py');
writeFileSync(pyPath, pyScript, 'utf8');
const out = execFileSync('python', [pyPath], { encoding: 'utf8' });
console.log(out);
rmSync(scratch, { recursive: true, force: true });
