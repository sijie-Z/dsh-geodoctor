/**
 * 区域空间离群点检测（中位数 + MAD 鲁棒统计）。
 *
 * 设计约束：
 * - 仅用于区域性样点数据集（例如单个城市、保护区、流域）；
 * - 若 75% 分位距超过 500 km，说明数据本身是全国/跨省分散样点，自动跳过避免误报；
 * - 排除已标记为 OUTSIDE_CHINA 的点，避免与境外飞点重复告警；
 * - 仅产出 warning 提醒，不自动剔除样点。
 */
import { haversineMeters } from '../crs.js';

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

/**
 * 检测区域空间离群点。
 * @param {Array<{ row: number, lon: number, lat: number, label?: string, codes?: string[] }>} validGeoRecords
 * @returns {Array<{ row: number, label: string, distanceKm: number, thresholdKm: number }>}
 */
export function detectSpatialOutliers(validGeoRecords) {
  const candidates = (validGeoRecords ?? []).filter(
    (r) =>
      Number.isFinite(r.lon) &&
      Number.isFinite(r.lat) &&
      !(Array.isArray(r.codes) && r.codes.includes('OUTSIDE_CHINA')),
  );
  if (candidates.length < 6) return [];

  const lons = candidates.map((r) => r.lon).sort((a, b) => a - b);
  const lats = candidates.map((r) => r.lat).sort((a, b) => a - b);
  const medLon = median(lons);
  const medLat = median(lats);

  const items = candidates.map((r) => ({
    record: r,
    dist: haversineMeters(medLon, medLat, r.lon, r.lat),
  }));
  const sortedDist = items.map((x) => x.dist).sort((a, b) => a - b);
  const medDist = median(sortedDist);
  const q75 = quantile(sortedDist, 0.75);

  // 全国/跨省分散数据集守卫：q75 > 500 km 时不做局地离群判定。
  if (q75 > 500_000) return [];

  const absDev = sortedDist.map((d) => Math.abs(d - medDist)).sort((a, b) => a - b);
  const mad = median(absDev);
  const threshold = Math.max(50_000, medDist + 6 * 1.4826 * Math.max(mad, 1_000), q75 * 3.5);

  const outliers = [];
  for (const item of items) {
    if (item.dist > threshold) {
      outliers.push({
        row: item.record.row,
        label: item.record.label ?? '',
        distanceKm: Math.round((item.dist / 1000) * 10) / 10,
        thresholdKm: Math.round((threshold / 1000) * 10) / 10,
      });
    }
  }
  return outliers.sort((a, b) => b.distanceKm - a.distanceKm);
}
