/**
 * 投影坐标系引擎（复用开源 proj4，零网络请求）。
 *
 * 支持：
 * - CGCS2000 3° 高斯-克吕格（25–45 带）：含带号 EPSG:4513–4533，不含带号 EPSG:4534–4554
 * - CGCS2000 6° 高斯-克吕格（13–23 带）：含带号 EPSG:4491–4501，不含带号 EPSG:4502–4512
 * - WGS84 UTM（1–60 北/南半球）：EPSG:32601–32660 / EPSG:32701–32760
 *
 * 所有投影定义在内存中按需生成并缓存，不访问网络、不依赖外部 PROJ 数据文件。
 */
import proj4 from 'proj4';
import { isWebMercatorRange } from './crs.js';

const WGS84_PROJ4 = '+proj=longlat +datum=WGS84 +no_defs';

const PROJ_CACHE = new Map();
const LABEL_CACHE = new Map();
const META_CACHE = new Map();

function registerDef(id, def, label, meta) {
  META_CACHE.set(id, meta);
  LABEL_CACHE.set(id, label);
  PROJ_CACHE.set(id, def);
}

// 预生成定义表（仅字符串，毫秒级完成；proj4 实例在首次转换时懒编译）。
for (let zone = 25; zone <= 45; zone += 1) {
  const cm = zone * 3;
  const idWith = `epsg:${4488 + zone}`;
  const idWithout = `epsg:${4509 + zone}`;
  registerDef(
    idWith,
    `+proj=tmerc +lat_0=0 +lon_0=${cm} +k=1 +x_0=${zone * 1000000 + 500000} +y_0=0 +ellps=GRS80 +units=m +no_defs`,
    `EPSG:${4488 + zone}（CGCS2000 3°带 ${zone}带，含带号）`,
    { family: 'cgcs2000_gk3', zone, hasZonePrefix: true, centralMeridian: cm, x0: zone * 1000000 + 500000 },
  );
  registerDef(
    idWithout,
    `+proj=tmerc +lat_0=0 +lon_0=${cm} +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +units=m +no_defs`,
    `EPSG:${4509 + zone}（CGCS2000 3°带 CM ${cm}°E，不含带号）`,
    { family: 'cgcs2000_gk3', zone, hasZonePrefix: false, centralMeridian: cm, x0: 500000 },
  );
}

for (let zone = 13; zone <= 23; zone += 1) {
  const cm = zone * 6 - 3;
  const idWith = `epsg:${4478 + zone}`;
  const idWithout = `epsg:${4489 + zone}`;
  registerDef(
    idWith,
    `+proj=tmerc +lat_0=0 +lon_0=${cm} +k=1 +x_0=${zone * 1000000 + 500000} +y_0=0 +ellps=GRS80 +units=m +no_defs`,
    `EPSG:${4478 + zone}（CGCS2000 6°带 ${zone}带，含带号）`,
    { family: 'cgcs2000_gk6', zone, hasZonePrefix: true, centralMeridian: cm, x0: zone * 1000000 + 500000 },
  );
  registerDef(
    idWithout,
    `+proj=tmerc +lat_0=0 +lon_0=${cm} +k=1 +x_0=500000 +y_0=0 +ellps=GRS80 +units=m +no_defs`,
    `EPSG:${4489 + zone}（CGCS2000 6°带 CM ${cm}°E，不含带号）`,
    { family: 'cgcs2000_gk6', zone, hasZonePrefix: false, centralMeridian: cm, x0: 500000 },
  );
}

for (let zone = 1; zone <= 60; zone += 1) {
  const idN = `epsg:${32600 + zone}`;
  const idS = `epsg:${32700 + zone}`;
  const cm = zone * 6 - 183;
  registerDef(
    idN,
    `+proj=utm +zone=${zone} +datum=WGS84 +units=m +no_defs`,
    `EPSG:${32600 + zone}（WGS84 UTM ${zone}N）`,
    { family: 'utm', zone, hemisphere: 'N', hasZonePrefix: false, centralMeridian: cm, x0: 500000 },
  );
  registerDef(
    idS,
    `+proj=utm +zone=${zone} +south +datum=WGS84 +units=m +no_defs`,
    `EPSG:${32700 + zone}（WGS84 UTM ${zone}S）`,
    { family: 'utm', zone, hemisphere: 'S', hasZonePrefix: false, centralMeridian: cm, x0: 500000 },
  );
}

const CONVERTER_CACHE = new Map();

function getConverter(id) {
  if (CONVERTER_CACHE.has(id)) return CONVERTER_CACHE.get(id);
  const def = PROJ_CACHE.get(id);
  if (!def) throw new Error(`不支持的投影坐标系：${id}`);
  const converter = proj4(def, WGS84_PROJ4);
  CONVERTER_CACHE.set(id, converter);
  return converter;
}

/** 是否为本引擎支持的投影坐标系 ID（如 epsg:4527、epsg:32650）。 */
export function isProjectedCrsId(id) {
  return typeof id === 'string' && META_CACHE.has(id);
}

/** 获取投影坐标系的面向用户名称。 */
export function getProjectedCrsLabel(id) {
  return LABEL_CACHE.get(id) ?? null;
}

/** 获取投影坐标系的元信息（族、带号、中央子午线、是否含带号）。 */
export function getProjectedCrsMeta(id) {
  return META_CACHE.get(id) ?? null;
}

/** 获取投影坐标系的大写 EPSG 字符串（如 EPSG:4527），供 pyproj/geopandas 使用。 */
export function getProjectedEpsgCode(id) {
  if (!isProjectedCrsId(id)) return null;
  return id.toUpperCase();
}

/**
 * 把常见的投影坐标系写法归一化为规范小写 ID（如 'epsg:4527' / 'epsg:32650'）。
 * 不支持的投影（Beijing54、Xian80、Albers、Lambert 等）返回 null。
 * @param {unknown} input
 * @returns {string|null}
 */
export function normalizeProjectedCrs(input) {
  if (input === null || input === undefined) return null;
  let s = String(input).normalize('NFKC').trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/\s+/g, ' ');

  // 显式排除旧基准或不支持的投影族
  if (/(beijing|北京\s*54|xian|西安\s*80|albers|lambert|equal[\s_-]*area|conic|stereo)/i.test(s)) {
    return null;
  }

  // 1) EPSG / SRID 代码或裸数字
  const epsg =
    /epsg[\s:]+(\d{4,5})/.exec(s)?.[1] ??
    /srid\s*[=:]\s*(\d{4,5})/.exec(s)?.[1] ??
    /^(\d{4,5})$/.exec(s)?.[1] ??
    null;
  if (epsg) {
    const id = `epsg:${epsg}`;
    return META_CACHE.has(id) ? id : null;
  }

  // 2) WGS84 UTM（如 "WGS 84 / UTM zone 50N", "WGS_1984_UTM_Zone_50N", "utm50n", "utm 50 s"）
  const utmMatch = /(?:^|[^a-z])utm[\s_-]*(?:zone[\s_-]*)?(\d{1,2})\s*([ns])?(?:$|[^a-z0-9])/i.exec(s);
  if (utmMatch) {
    // 只有未指明其他基准（或显式为 WGS84/1984）时才映射到 WGS84 UTM
    if (!/(nad|ed50|sad|tokyo|ch1903|grs|cgcs)/.test(s)) {
      const zone = Number(utmMatch[1]);
      const hemi = (utmMatch[2] ?? 'n').toLowerCase();
      if (zone >= 1 && zone <= 60) {
        const id = `epsg:${(hemi === 's' ? 32700 : 32600) + zone}`;
        if (META_CACHE.has(id)) return id;
      }
    }
    return null;
  }

  // 3) CGCS2000 高斯-克吕格（中英文、下划线写法、含带号 / 按中央经线）
  const isCgcs = /(cgcs[\s_-]*2000|国家\s*2000|2000\s*国家|china[\s_-]+geodetic)/.test(s);
  const isGk = /(gauss[\s_-]*kruger|gauss|kruger|高斯|克吕格|3[\s_-]*degree|3[\s_-]*deg|3度|三度|3°|6[\s_-]*degree|6[\s_-]*deg|6度|六度|6°)/.test(s);
  if (isCgcs && isGk) {
    const is3Deg = /(3[\s_-]*degree|3[\s_-]*deg|3度|三度|3°)/.test(s);
    const is6Deg = /(6[\s_-]*degree|6[\s_-]*deg|6度|六度|6°)/.test(s);
    const hasNoPrefix = /(不含带号|无带号|cm[\s_-]*\d|中央经线)/.test(s);

    const cmMatch = /(?:cm|中央经线|中央子午线)[\s_:=：-]*(\d{2,3})\s*(?:e|°|度)?/i.exec(s);
    if (cmMatch) {
      const cm = Number(cmMatch[1]);
      if (is3Deg || (!is6Deg && cm % 3 === 0 && cm % 6 !== 0)) {
        const zone = cm / 3;
        if (Number.isInteger(zone) && zone >= 25 && zone <= 45) return `epsg:${4509 + zone}`;
      }
      if (is6Deg || (!is3Deg && (cm + 3) % 6 === 0)) {
        const zone = (cm + 3) / 6;
        if (Number.isInteger(zone) && zone >= 13 && zone <= 23) return `epsg:${4489 + zone}`;
      }
      return null;
    }

    const zoneMatch = /(?:zone[\s_-]*(\d{2})|(\d{2})\s*带)/i.exec(s);
    if (zoneMatch) {
      const zone = Number(zoneMatch[1] ?? zoneMatch[2]);
      if (is3Deg || (!is6Deg && zone >= 25 && zone <= 45)) {
        if (zone >= 25 && zone <= 45) {
          return hasNoPrefix ? `epsg:${4509 + zone}` : `epsg:${4488 + zone}`;
        }
      }
      if (is6Deg || (!is3Deg && zone >= 13 && zone <= 23)) {
        if (zone >= 13 && zone <= 23) {
          return hasNoPrefix ? `epsg:${4489 + zone}` : `epsg:${4478 + zone}`;
        }
      }
    }
  }

  return null;
}

/**
 * 投影坐标 (x, y) -> WGS84 (lon, lat)。
 * @returns {[number, number]}
 */
export function projectedToWgs84(x, y, crsId) {
  const converter = getConverter(crsId);
  const [lon, lat] = converter.forward([x, y]);
  return [lon, lat];
}

/**
 * WGS84 (lon, lat) -> 投影坐标 (x, y)。
 * @returns {[number, number]}
 */
export function wgs84ToProjected(lon, lat, crsId) {
  const converter = getConverter(crsId);
  const [x, y] = converter.inverse([lon, lat]);
  return [x, y];
}

/**
 * 判断一组米级坐标是否落在目标投影的合理数值范围内。
 * 避免明显把经纬度、Web 墨卡托或错带号坐标硬转出错位结果。
 */
export function isValidProjectedRange(x, y, crsId) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const meta = META_CACHE.get(crsId);
  if (!meta) return false;
  if (meta.hasZonePrefix) {
    const prefix = Math.floor(x / 1_000_000);
    const localX = x - prefix * 1_000_000;
    return prefix === meta.zone && localX >= -200_000 && localX <= 1_200_000 && y >= 0 && y <= 10_000_000;
  }
  if (meta.family === 'utm') {
    return x >= -500_000 && x <= 1_500_000 && y >= 0 && y <= 10_500_000;
  }
  // 无带号高斯-克吕格
  return x >= -200_000 && x <= 1_200_000 && y >= 0 && y <= 10_000_000;
}

function classifyGkZone(zonedX, northing) {
  if (northing < 1_000_000 || northing > 6_500_000) return null;
  const zone = Math.floor(zonedX / 1_000_000);
  const localE = zonedX - zone * 1_000_000;
  if (localE < 100_000 || localE > 900_000) return null;
  if (zone >= 25 && zone <= 45) return { family: 'cgcs2000_gk3', zone, crs: `epsg:${4488 + zone}` };
  if (zone >= 13 && zone <= 23) return { family: 'cgcs2000_gk6', zone, crs: `epsg:${4478 + zone}` };
  return null;
}

function looksLikeChinaWebMercator(points) {
  let hits = 0;
  for (const p of points) {
    if (!isWebMercatorRange(p.lon, p.lat)) return false;
    const lon = ((p.lon / 6378137) * 180) / Math.PI;
    const lat = (2 * Math.atan(Math.exp(p.lat / 6378137)) - Math.PI / 2) * (180 / Math.PI);
    if (lon >= 72 && lon <= 136 && lat >= 3 && lat <= 55) hits += 1;
  }
  return hits >= Math.ceil(points.length * 0.6);
}

/**
 * 分析一批米级投影坐标，给出最可能的投影类型与修复建议（只建议，不自动强制转换）。
 * 注意：CGCS2000 3°带（东坐标 25M–45M）与 Web 墨卡托（|X|≤20.04M）完全不重叠；
 * 而东经 117°–125° 附近的 Web 墨卡托（X≈13M–13.9M）与 6°带 13 带在数值区间上重叠，
 * 因此优先识别无歧义的 3°带，再判中国范围 Web 墨卡托，最后判 6°带。
 */
export function detectProjectedCrsHint(points) {
  if (!Array.isArray(points) || points.length === 0) {
    return { kind: 'unknown', suggestedCrs: null, label: null, zone: null, family: null, detail: '' };
  }
  const n = points.length;
  const threshold = Math.ceil(n * 0.6);

  // 1) 无歧义的 CGCS2000 3°带含带号（X ∈ 25M–45M，绝对不可能与 Web 墨卡托冲突）
  const gk3Hits = new Map();
  for (const p of points) {
    const hit = classifyGkZone(p.lon, p.lat);
    if (hit && hit.family === 'cgcs2000_gk3') gk3Hits.set(hit.crs, (gk3Hits.get(hit.crs) ?? 0) + 1);
  }
  const topGk3 = [...gk3Hits.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topGk3 && topGk3[1] >= threshold) {
    const crs = topGk3[0];
    const meta = getProjectedCrsMeta(crs);
    const label = getProjectedCrsLabel(crs);
    return {
      kind: 'gk_zone',
      suggestedCrs: crs,
      label,
      zone: meta.zone,
      family: meta.family,
      detail: `数值符合 ${label}（东坐标含带号 ${meta.zone}，命中 ${topGk3[1]}/${n} 行）：请确认后指定 from=${crs} 重试。`,
    };
  }

  // 2) 中国范围 Web 墨卡托（优先于 6°带，避免东经 117°–125° 的 Web 墨卡托被误认成 6°带 13 带）
  if (looksLikeChinaWebMercator(points)) {
    return {
      kind: 'web_mercator',
      suggestedCrs: 'epsg3857',
      label: 'EPSG:3857（Web 墨卡托）',
      zone: null,
      family: 'web_mercator',
      detail: '数值范围符合 Web 墨卡托：请指定 from=epsg3857 后重试。',
    };
  }

  // 3) CGCS2000 6°带含带号（X ∈ 13M–23M）
  const gk6Hits = new Map();
  for (const p of points) {
    const hit = classifyGkZone(p.lon, p.lat);
    if (hit && hit.family === 'cgcs2000_gk6') gk6Hits.set(hit.crs, (gk6Hits.get(hit.crs) ?? 0) + 1);
  }
  const topGk6 = [...gk6Hits.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topGk6 && topGk6[1] >= threshold) {
    const crs = topGk6[0];
    const meta = getProjectedCrsMeta(crs);
    const label = getProjectedCrsLabel(crs);
    return {
      kind: 'gk_zone',
      suggestedCrs: crs,
      label,
      zone: meta.zone,
      family: meta.family,
      detail: `数值符合 ${label}（东坐标含带号 ${meta.zone}，命中 ${topGk6[1]}/${n} 行）：请确认后指定 from=${crs} 重试。`,
    };
  }

  // 4) 国内测绘 X/Y 轴序互换（X=北坐标 150万–650万, Y=含带号东坐标）
  const swapHits = new Map();
  for (const p of points) {
    const hit = classifyGkZone(p.lat, p.lon);
    if (hit) swapHits.set(hit.crs, (swapHits.get(hit.crs) ?? 0) + 1);
  }
  const topSwap = [...swapHits.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topSwap && topSwap[1] >= threshold) {
    const crs = topSwap[0];
    const meta = getProjectedCrsMeta(crs);
    const label = getProjectedCrsLabel(crs);
    return {
      kind: 'gk_zone_swapped',
      suggestedCrs: crs,
      label,
      zone: meta.zone,
      family: meta.family,
      detail: `检测到国内测绘 X/Y 轴序（X 为北坐标、Y 为含带号 ${meta.zone} 的东坐标），符合 ${label}（命中 ${topSwap[1]}/${n} 行）：请交换经/纬列（把 Y 设为 lonColumn、X 设为 latColumn）并指定 from=${crs} 后重试。`,
    };
  }

  // 5) 6 位东坐标（不含带号的高斯-克吕格或 UTM）
  const noPrefixCount = points.filter((p) => p.lon >= 100_000 && p.lon <= 900_000 && p.lat >= 1_000_000 && p.lat <= 6_500_000).length;
  if (noPrefixCount >= threshold) {
    return {
      kind: 'zone_unknown',
      suggestedCrs: null,
      label: null,
      zone: null,
      family: null,
      detail: '数值像是无带号的 CGCS2000 高斯-克吕格或 WGS84 UTM 投影坐标（东坐标 6 位、北坐标 7 位）。仅凭数值无法唯一确定带号，请确认研究区所在投影带并指定 from（如 epsg:4548 或 epsg:32650）。',
    };
  }

  // 6) Web 墨卡托范围
  if (points.every((p) => isWebMercatorRange(p.lon, p.lat))) {
    return {
      kind: 'web_mercator',
      suggestedCrs: 'epsg3857',
      label: 'EPSG:3857（Web 墨卡托）',
      zone: null,
      family: 'web_mercator',
      detail: '数值范围符合 Web 墨卡托：请指定 from=epsg3857 后重试。',
    };
  }

  return {
    kind: 'unknown',
    suggestedCrs: null,
    label: null,
    zone: null,
    family: null,
    detail: '无法仅凭数值确定具体投影带，请确认原投影 EPSG 代码后通过 from 参数指定（支持 EPSG:3857、CGCS2000 3°/6° 高斯-克吕格、WGS84 UTM）。',
  };
}
