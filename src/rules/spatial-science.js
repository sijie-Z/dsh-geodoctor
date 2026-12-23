/**
 * 面向 GIS / GeoAI 的建模前空间科学审计（纯函数、零外部依赖）。
 *
 * 三项确定性科学检查：
 * 1. 投影畸变数学审计与最优局部投影推荐（Web 墨卡托长度/面积畸变率 sec(φ)-1 / sec²(φ)-1）
 * 2. 空间抽样格局检验（Monotone Chain 精确凸包面积 + Clark-Evans 最近邻指数 R 与 z-score）
 * 3. GeoAI 空间数据泄露风险评估（基于重复点、R 与最近邻尺度比，给出 Spatial Block CV 推荐块尺寸）
 */
import { haversineMeters } from '../crs.js';

const MAX_EXACT_POINTS = 2000;
const DEG_TO_RAD = Math.PI / 180;
const EARTH_R = 6371008.8;

function median(sorted) {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function quantile(sorted, q) {
  const n = sorted.length;
  if (n === 0) return 0;
  const pos = (n - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

/** Andrew Monotone Chain 凸包算法（单位：米）。 */
function convexHullAreaMeters2(pointsXY) {
  if (pointsXY.length < 3) return 0;
  const pts = [...pointsXY].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i -= 1) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
  if (hull.length < 3) return 0;
  let twiceArea = 0;
  for (let i = 0; i < hull.length; i += 1) {
    const a = hull[i];
    const b = hull[(i + 1) % hull.length];
    twiceArea += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(twiceArea) / 2;
}

function dedupePoints(points) {
  const seen = new Set();
  const out = [];
  for (const p of points) {
    const key = `${p.lon.toFixed(6)}|${p.lat.toFixed(6)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ lon: p.lon, lat: p.lat });
  }
  return out;
}

function deterministicSample(points, maxCount) {
  if (points.length <= maxCount) return { sampled: points, isSampled: false };
  const step = points.length / maxCount;
  const sampled = [];
  for (let i = 0; i < maxCount; i += 1) {
    sampled.push(points[Math.floor(i * step)]);
  }
  return { sampled, isSampled: true };
}

function recommendProjection(medLon, medLat, lonSpan) {
  const inChinaBox = medLon >= 72 && medLon <= 136 && medLat >= 18 && medLat <= 54;
  const utmZone = Math.max(1, Math.min(60, Math.floor((medLon + 180) / 6) + 1));
  const utmEpsg = `EPSG:${(medLat >= 0 ? 32600 : 32700) + utmZone}`;
  const utmLabel = `WGS84 UTM ${utmZone}${medLat >= 0 ? 'N' : 'S'}（${utmEpsg}）`;

  if (lonSpan <= 3 && inChinaBox) {
    const gk3Zone = Math.max(25, Math.min(45, Math.round(medLon / 3)));
    const gk3Epsg = `EPSG:${4509 + gk3Zone}`;
    return {
      epsg: gk3Epsg,
      name: `CGCS2000 3°带 CM ${gk3Zone * 3}°E（不含带号）`,
      alternativeEpsg: utmEpsg,
      alternativeName: utmLabel,
      reason: `研究区经度跨度仅 ${round2(lonSpan)}°（≤ 3°），单带高斯-克吕格投影可把长度与面积畸变控制在极低水平。`,
    };
  }
  if (lonSpan <= 6) {
    return {
      epsg: utmEpsg,
      name: utmLabel,
      alternativeEpsg: inChinaBox ? `EPSG:${4489 + Math.max(13, Math.min(23, Math.floor((medLon + 6) / 6)))}` : null,
      alternativeName: inChinaBox ? 'CGCS2000 6°带（不含带号）' : null,
      reason: `研究区经度跨度为 ${round2(lonSpan)}°（≤ 6°），适合采用局部 UTM 带进行距离、缓冲区与面积计算。`,
    };
  }
  return {
    epsg: inChinaBox ? 'Albers Equal Area (CN)' : 'Equal Earth / Albers',
    name: inChinaBox ? '等面积圆锥投影（如 Albers）+ 椭球测地距离（pyproj.Geod）' : '等面积投影（Equal Earth / Albers）+ 椭球测地距离',
    alternativeEpsg: null,
    alternativeName: null,
    reason: `研究区经度跨度达 ${round1(lonSpan)}°（> 6°），跨多条投影带；面积统计请用等面积投影，距离计算请用椭球测地线，避免直接用 Web 墨卡托或经纬度度值。`,
  };
}

/**
 * 执行空间科学审计。
 * @param {Array<{ lon: number, lat: number }>} wgs84Points 已还原/转换到 WGS84 的有效地理坐标点
 * @param {{ duplicateRows?: number }} [meta]
 */
export function runSpatialScienceAudit(wgs84Points, meta = {}) {
  const valid = (wgs84Points ?? []).filter(
    (p) => Number.isFinite(p.lon) && Number.isFinite(p.lat) && Math.abs(p.lon) <= 180 && Math.abs(p.lat) <= 90,
  );
  if (valid.length === 0) return null;

  const lons = valid.map((p) => p.lon).sort((a, b) => a - b);
  const lats = valid.map((p) => p.lat).sort((a, b) => a - b);
  const medLon = median(lons);
  const medLat = median(lats);
  const lonSpan = lons[lons.length - 1] - lons[0];
  const latSpan = lats[lats.length - 1] - lats[0];

  // 1) 投影畸变数学审计
  const clampedLat = Math.max(-85, Math.min(85, medLat));
  const cosLat = Math.cos(clampedLat * DEG_TO_RAD);
  const secLat = 1 / Math.max(cosLat, 1e-6);
  const lengthDistortionPct = round1((secLat - 1) * 100);
  const areaDistortionPct = round1((secLat * secLat - 1) * 100);
  const recommendedProjection = recommendProjection(medLon, medLat, lonSpan);

  const distortion = {
    centroidLon: round3(medLon),
    centroidLat: round3(medLat),
    lonSpanDeg: round3(lonSpan),
    latSpanDeg: round3(latSpan),
    webMercatorLengthDistortionPct: lengthDistortionPct,
    webMercatorAreaDistortionPct: areaDistortionPct,
    recommendedProjection,
  };

  // 2) Clark-Evans 最近邻聚集度检验 & 3) GeoAI 空间泄露风险审计
  const unique = dedupePoints(valid);
  const duplicateRows = meta.duplicateRows ?? Math.max(0, valid.length - unique.length);
  let pattern = {
    status: 'insufficient_points',
    uniquePoints: unique.length,
    sampled: false,
    hullAreaKm2: null,
    observedMeanNnKm: null,
    expectedMeanNnKm: null,
    clarkEvansR: null,
    zScore: null,
    classification: 'insufficient_points',
    summary: `去重后有效样点不足 6 个（当前 ${unique.length} 个），跳过 Clark-Evans 空间格局检验。`,
  };
  let leakage = {
    riskLevel: duplicateRows > 0 ? 'medium' : 'unknown',
    recommendedBlockKm: null,
    medianNnKm: null,
    summary: duplicateRows > 0 ? `存在 ${duplicateRows} 行重复坐标；随机划分训练/测试集易导致数据泄露。` : '样点数不足，未评估空间泄露风险。',
  };

  if (unique.length >= 6) {
    const { sampled, isSampled } = deterministicSample(unique, MAX_EXACT_POINTS);
    const m = sampled.length;
    const xy = sampled.map((p) => [
      (p.lon - medLon) * DEG_TO_RAD * EARTH_R * cosLat,
      (p.lat - medLat) * DEG_TO_RAD * EARTH_R,
    ]);
    const hullAreaM2 = convexHullAreaMeters2(xy);

    if (hullAreaM2 > 1) {
      const nnDistM = new Array(m);
      for (let i = 0; i < m; i += 1) {
        let best = Infinity;
        for (let j = 0; j < m; j += 1) {
          if (i === j) continue;
          const d = haversineMeters(sampled[i].lon, sampled[i].lat, sampled[j].lon, sampled[j].lat);
          if (d < best) best = d;
        }
        nnDistM[i] = best;
      }
      const sumNn = nnDistM.reduce((acc, v) => acc + v, 0);
      const meanObsM = sumNn / m;
      const density = m / hullAreaM2;
      const meanExpM = 1 / (2 * Math.sqrt(density));
      const seM = 0.26136 / Math.sqrt((m * m) / hullAreaM2);
      const r = meanObsM / meanExpM;
      const z = seM > 0 ? (meanObsM - meanExpM) / seM : 0;

      let classification = 'random';
      let labelText = '近似随机分布';
      if (r < 0.75 && z < -1.96) {
        classification = 'clustered';
        labelText = '显著空间聚集';
      } else if (r > 1.25 && z > 1.96) {
        classification = 'dispersed';
        labelText = '倾向均匀分布';
      }

      const hullAreaKm2 = hullAreaM2 / 1e6;
      pattern = {
        status: 'ok',
        uniquePoints: unique.length,
        sampledPoints: m,
        sampled: isSampled,
        hullAreaKm2: round2(hullAreaKm2),
        observedMeanNnKm: round2(meanObsM / 1000),
        expectedMeanNnKm: round2(meanExpM / 1000),
        clarkEvansR: round3(r),
        zScore: round2(z),
        classification,
        summary: `${labelText}（Clark-Evans R=${round3(r)}，z=${round2(z)}，凸包面积 ${round1(hullAreaKm2)} km²${isSampled ? `，抽样 ${m} 点` : ''}）。`,
      };

      const sortedNn = [...nnDistM].sort((a, b) => a - b);
      const medNnM = median(sortedNn);
      const q90NnM = quantile(sortedNn, 0.9);
      const charLenM = Math.sqrt(hullAreaM2);
      const ratio = charLenM > 0 ? medNnM / charLenM : 1;

      const rawBlockKm = Math.max(3 * (q90NnM / 1000), 0.12 * (charLenM / 1000));
      const recommendedBlockKm = round1(Math.max(1, Math.min(200, rawBlockKm)));

      let riskLevel = 'low';
      let summary;
      if (duplicateRows > 0 || r < 0.65 || ratio < 0.03) {
        riskLevel = 'high';
        summary = `高空间泄露风险：${duplicateRows > 0 ? `含 ${duplicateRows} 行重复点` : `样点高度聚集（R=${round3(r)}）`}，用于 GeoAI / 生态位建模时请禁用随机 K-Fold，建议改用 Spatial Block CV（推荐块尺度约 ${recommendedBlockKm} km）。`;
      } else if (r < 0.85 || ratio < 0.08) {
        riskLevel = 'medium';
        summary = `中度空间泄露风险（R=${round3(r)}，最近邻中位距 ${round2(medNnM / 1000)} km）：若做空间预测建模，建议使用空间分块交叉验证（约 ${recommendedBlockKm} km）。`;
      } else {
        riskLevel = 'low';
        summary = `低空间泄露风险：样点相对均匀（R=${round3(r)}，最近邻中位距 ${round2(medNnM / 1000)} km）。`;
      }
      leakage = {
        riskLevel,
        recommendedBlockKm,
        medianNnKm: round2(medNnM / 1000),
        summary,
      };
    }
  }

  return { distortion, pattern, leakage };
}
