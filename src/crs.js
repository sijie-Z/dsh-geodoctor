/**
 * 坐标系转换内核（零依赖、纯函数）。
 *
 * 算法来源与引用：
 * - WGS84 <-> GCJ-02：公开的「火星坐标」偏移算法（eviltransform / coordtransform 同款），
 *   境外坐标不做偏移；反向用不动点迭代求逆（迭代使用不带边界守卫的偏移公式，边界带不会振荡），
 *   使境内任意点（含 outOfChina 粗矩形边界附近）WGS84 -> GCJ02 -> WGS84 往返误差 < 0.01 m（实测 ~1e-8 m）。
 * - GCJ-02 <-> BD-09：公开的百度坐标偏移公式（固有近似误差：中国范围内往返实测最大约 0.24 m，
 *   集中在高纬东北角；coordtransform 文档亦自述约 0.22 m）。
 * - WGS84 <-> EPSG:3857：Web 墨卡托球面公式。
 * - CGCS2000 与 WGS84 在本工具精度下视为一致（差异 < 0.1 m），转换时按同一基准处理。
 *
 * 说明：GCJ-02 / BD-09 偏移算法并非官方测绘标准，结果不可用于测绘、导航等法定用途。
 */

import {
  getProjectedCrsLabel,
  isProjectedCrsId,
  normalizeProjectedCrs,
  projectedToWgs84,
  wgs84ToProjected,
} from './crs-proj.js';

/** 支持的标准坐标系 ID。 */
export const CRS_IDS = Object.freeze(['wgs84', 'cgcs2000', 'gcj02', 'bd09', 'epsg3857']);

/** 面向用户的坐标系名称。 */
export const CRS_LABELS = Object.freeze({
  wgs84: 'WGS84',
  cgcs2000: 'CGCS2000',
  gcj02: 'GCJ-02（高德/腾讯）',
  bd09: 'BD-09（百度）',
  epsg3857: 'EPSG:3857（Web 墨卡托）',
});

/** 获取任意受支持坐标系（含投影 EPSG）的面向用户名称。 */
export function getCrsLabel(crs) {
  if (!crs) return '未标明';
  return CRS_LABELS[crs] ?? getProjectedCrsLabel(crs) ?? crs;
}

/** 来源假设说明，用于「坐标系不明」时帮助用户回忆数据来源。 */
export const CRS_SOURCE_NOTES = Object.freeze({
  wgs84: 'GPS/北斗设备实测、野外采样、天地图、OSM、多数论文附录',
  cgcs2000: '国家 2000 坐标系成果、天地图、测绘部门数据（与 WGS84 差异 < 0.1 m）',
  gcj02: '高德/腾讯地图坐标拾取器、部分国内 POI 与在线底图导出',
  bd09: '百度地图坐标拾取器、百度 POI 导出',
  epsg3857: 'Web 墨卡托投影坐标（单位为米，常见于网页地图导出）',
});

const PI = Math.PI;
const A = 6378245.0;
const EE = 0.006693421622965943;
const X_PI = (PI * 3000.0) / 180.0;
const WEB_MERCATOR_R = 6378137;
/** Web 墨卡托可表示的最大纬度（超出部分会被钳制到边界）。 */
export const WEB_MERCATOR_MAX_LAT = 85.0511287798066;
const EARTH_MEAN_RADIUS_M = 6371008.8;

/** 粗略判断是否在中国大陆适用的 GCJ-02 偏移范围内（与公开算法保持同一组边界）。 */
export function outOfChina(lon, lat) {
  return lon < 72.004 || lon > 137.8347 || lat < 0.8293 || lat > 55.8271;
}

// 偏移计算内部使用的边界判定：给边界留 1e-9°（约 0.1 mm）的容差，
// 避免反算候选点因浮点误差落在 72.004 / 0.8293 等边界值外侧 1e-15° 时被误判为境外。
const OFFSET_BOUNDARY_EPS = 1e-9;
function outsideOffsetRegion(lon, lat) {
  return (
    lon < 72.004 - OFFSET_BOUNDARY_EPS ||
    lon > 137.8347 + OFFSET_BOUNDARY_EPS ||
    lat < 0.8293 - OFFSET_BOUNDARY_EPS ||
    lat > 55.8271 + OFFSET_BOUNDARY_EPS
  );
}

function transformLat(x, y) {
  let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(y * PI) + 40.0 * Math.sin((y / 3.0) * PI)) * 2.0) / 3.0;
  ret += ((160.0 * Math.sin((y / 12.0) * PI) + 320 * Math.sin((y * PI) / 30.0)) * 2.0) / 3.0;
  return ret;
}

function transformLon(x, y) {
  let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0;
  ret += ((20.0 * Math.sin(x * PI) + 40.0 * Math.sin((x / 3.0) * PI)) * 2.0) / 3.0;
  ret += ((150.0 * Math.sin((x / 12.0) * PI) + 300.0 * Math.sin((x / 30.0) * PI)) * 2.0) / 3.0;
  return ret;
}

function gcjDelta(lon, lat) {
  let dLat = transformLat(lon - 105.0, lat - 35.0);
  let dLon = transformLon(lon - 105.0, lat - 35.0);
  const radLat = (lat / 180.0) * PI;
  let magic = Math.sin(radLat);
  magic = 1 - EE * magic * magic;
  const sqrtMagic = Math.sqrt(magic);
  dLat = (dLat * 180.0) / (((A * (1 - EE)) / (magic * sqrtMagic)) * PI);
  dLon = (dLon * 180.0) / ((A / sqrtMagic) * Math.cos(radLat) * PI);
  return [dLon, dLat];
}

/** WGS84 -> GCJ-02。 */
export function wgs84ToGcj02(lon, lat) {
  if (outsideOffsetRegion(lon, lat)) return [lon, lat];
  const [dLon, dLat] = gcjDelta(lon, lat);
  return [lon + dLon, lat + dLat];
}

/**
 * GCJ-02 -> WGS84（不动点迭代反算）。
 *
 * 迭代过程使用不带上限/边界守卫的偏移公式（与 gcoord 等主流实现思路一致），避免候选点在中途
 * 越过 outOfChina 粗矩形时被恒等分支打断而振荡。若输入在粗矩形之外：
 * - 反算候选点也在矩形之外 → 视为境外坐标，恒等返回（境外不做偏移）；
 * - 反算候选点在矩形之内 → 说明它是境内点正算后落到矩形外沿的结果，返回该候选点。
 * 这样境内任意点（含矩形边界附近）的 WGS84→GCJ-02→WGS84 往返误差 < 0.01 m（实测 ~1e-8 m）。
 */
export function gcj02ToWgs84(lon, lat) {
  let wLon = lon;
  let wLat = lat;
  for (let i = 0; i < 30; i += 1) {
    const [dLon, dLat] = gcjDelta(wLon, wLat);
    const errLon = wLon + dLon - lon;
    const errLat = wLat + dLat - lat;
    wLon -= errLon;
    wLat -= errLat;
    if (Math.abs(errLon) < 1e-12 && Math.abs(errLat) < 1e-12) break;
  }
  if (outsideOffsetRegion(lon, lat) && outsideOffsetRegion(wLon, wLat)) return [lon, lat];
  return [wLon, wLat];
}

/** GCJ-02 -> BD-09。 */
export function gcj02ToBd09(lon, lat) {
  const z = Math.sqrt(lon * lon + lat * lat) + 0.00002 * Math.sin(lat * X_PI);
  const theta = Math.atan2(lat, lon) + 0.000003 * Math.cos(lon * X_PI);
  return [z * Math.cos(theta) + 0.0065, z * Math.sin(theta) + 0.006];
}

/** BD-09 -> GCJ-02。 */
export function bd09ToGcj02(lon, lat) {
  const x = lon - 0.0065;
  const y = lat - 0.006;
  const z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * X_PI);
  const theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * X_PI);
  return [z * Math.cos(theta), z * Math.sin(theta)];
}

/** WGS84 -> EPSG:3857（Web 墨卡托，单位米）。 */
export function wgs84ToWebMercator(lon, lat) {
  const clampedLat = Math.max(-WEB_MERCATOR_MAX_LAT, Math.min(WEB_MERCATOR_MAX_LAT, lat));
  const x = ((lon * PI) / 180) * WEB_MERCATOR_R;
  const y = WEB_MERCATOR_R * Math.log(Math.tan(PI / 4 + (clampedLat * PI) / 360));
  return [x, y];
}

/** EPSG:3857（Web 墨卡托，单位米）-> WGS84。 */
export function webMercatorToWgs84(x, y) {
  const lon = ((x / WEB_MERCATOR_R) * 180) / PI;
  const lat = (2 * Math.atan(Math.exp(y / WEB_MERCATOR_R)) - PI / 2) * (180 / PI);
  return [lon, lat];
}

/** 判断坐标是否落在 Web 墨卡托的合法数值范围内（米）。 */
export function isWebMercatorRange(x, y) {
  const limit = 20037508.342789244;
  return Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) <= limit && Math.abs(y) <= limit;
}

/**
 * 把用户/表头/文件名里的坐标系写法归一化为标准 ID。
 * @param {unknown} input
 * @returns {string|null}
 */
export function normalizeCrsName(input) {
  if (input === null || input === undefined) return null;
  let s = String(input).normalize('NFKC').trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/\s+/g, ' ');

  // 1) EPSG / SRID 代码（含 urn 形式、无冒号写法与裸数字）
  const epsg =
    /epsg[\s:]+(\d{4,5})/.exec(s)?.[1] ??
    /srid\s*[=:]\s*(\d{4,5})/.exec(s)?.[1] ??
    /^(\d{4,5})$/.exec(s)?.[1] ??
    null;
  if (epsg) {
    if (epsg === '4326') return 'wgs84';
    if (epsg === '4490') return 'cgcs2000';
    if (epsg === '3857' || epsg === '900913' || epsg === '102100') return 'epsg3857';
    return normalizeProjectedCrs(s);
  }
  if (/crs\s*:?\s*84/.test(s)) return 'wgs84';

  // 2) 投影名称优先于基准面名称：例如 "WGS 84 / Pseudo-Mercator" 是 EPSG:3857；
  //    CGCS2000 3°/6° 高斯-克吕格与 WGS84 UTM 通过 proj4 引擎支持；其余不支持的投影返回 null。
  if (/(pseudo[\s_-]*mercator|web[\s_-]*mercator|webmercator|epsg\s*:?\s*3857|900913|102100|墨卡托)/.test(s)) return 'epsg3857';
  const projected = normalizeProjectedCrs(s);
  if (projected) return projected;
  if (/(^|[^a-z])utm([^a-z]|$)|zone[\s_-]*\d+|gauss|kruger|高斯|投影|transverse[\s_-]*mercator|albers|lambert|equal[\s_-]*area/.test(s)) return null;

  // 3) 地理坐标系 / 偏移坐标系名称（允许下划线写法，如 WGS_1984、CGCS_2000）
  if (/(wgs[\s_-]*84|wgs[\s_-]*1984|\bgps\b|原始坐标|地球坐标)/.test(s)) return 'wgs84';
  if (/(cgcs[\s_-]*2000|国家\s*2000|2000\s*国家|天地图|china[\s_-]+geodetic[\s_-]+coordinate[\s_-]+system[\s_-]+2000)/.test(s)) return 'cgcs2000';
  if (/(gcj[\s_-]*02|高德|腾讯|amap|tencent|火星|mars)/.test(s)) return 'gcj02';
  if (/(bd[\s_-]*09|百度|baidu)/.test(s)) return 'bd09';
  return null;
}

/**
 * 从一段文本（表头、文件名）里提取坐标系线索。
 * @param {unknown} text
 * @returns {{ crs: string, evidence: string } | null}
 */
export function extractCrsHintFromText(text) {
  if (text === null || text === undefined) return null;
  const raw = String(text);
  const normalized = raw.normalize('NFKC');
  // 若明确包含受支持的投影 EPSG 或 UTM 代码（如 epsg4528 / utm50n），直接识别为对应投影线索；
  // 否则遇到 UTM / 高斯-克吕格等词时不要误给出地理 WGS84/CGCS2000 线索。
  const epsgInText = /epsg[\s:_-]*(\d{4,5})/i.exec(normalized);
  if (epsgInText) {
    const code = epsgInText[1];
    const mapped = code === '4326' ? 'wgs84' : code === '4490' ? 'cgcs2000' : code === '3857' ? 'epsg3857' : normalizeProjectedCrs(`epsg:${code}`);
    if (mapped) return { crs: mapped, evidence: epsgInText[0].trim() };
  }
  const utmInText = /(?:^|[^a-z])(utm[\s_-]*(?:zone[\s_-]*)?\d{1,2}\s*[ns])(?:$|[^a-z0-9])/i.exec(normalized);
  if (utmInText) {
    const mapped = normalizeProjectedCrs(utmInText[1]);
    if (mapped) return { crs: mapped, evidence: utmInText[1].trim() };
  }
  if (/(utm|gauss[\s_-]*kruger|高斯)/i.test(normalized) && !/(mercator|墨卡托)/i.test(normalized)) return null;
  const patterns = [
    ['gcj02', /(gcj[\s_-]*02|高德|腾讯|amap|tencent|火星坐标|火星)/i],
    ['bd09', /(bd[\s_-]*09|百度|baidu)/i],
    ['cgcs2000', /(cgcs[\s_-]*2000|国家\s*2000|2000\s*国家|天地图)/i],
    ['epsg3857', /(epsg[\s:]*3857|900913|pseudo[\s_-]*mercator|web[\s_-]*mercator|webmercator|web[\s_-]*墨卡托|墨卡托)/i],
    ['wgs84', /(wgs[\s_-]*84|wgs[\s_-]*1984|\bgps\b|epsg[\s:]*4326|crs[\s:]*84)/i],
  ];
  for (const [crs, re] of patterns) {
    const match = re.exec(normalized);
    if (match) return { crs, evidence: match[0].trim() };
  }
  return null;
}

/** 是否为地理坐标系（经纬度）。 */
export function isGeographic(crs) {
  return crs === 'wgs84' || crs === 'cgcs2000' || crs === 'gcj02' || crs === 'bd09';
}

/** 是否是被支持的坐标系 ID（含 5 种核心 ID 与 CGCS2000 高斯-克吕格 / WGS84 UTM 投影）。 */
export function isSupportedCrs(crs) {
  return CRS_IDS.includes(crs) || isProjectedCrsId(crs);
}

function assertCrs(crs) {
  if (!isSupportedCrs(crs)) {
    throw new Error(`不支持的坐标系：${String(crs)}（支持 ${CRS_IDS.join(' / ')} 及 CGCS2000 高斯-克吕格 / WGS84 UTM EPSG 代码）`);
  }
}

/** 任意受支持坐标系 -> WGS84 经纬度。 */
export function toWgs84(lon, lat, from) {
  assertCrs(from);
  if (isProjectedCrsId(from)) return projectedToWgs84(lon, lat, from);
  switch (from) {
    case 'wgs84':
    case 'cgcs2000':
      return [lon, lat];
    case 'gcj02':
      return gcj02ToWgs84(lon, lat);
    case 'bd09': {
      const [gLon, gLat] = bd09ToGcj02(lon, lat);
      return gcj02ToWgs84(gLon, gLat);
    }
    case 'epsg3857':
      return webMercatorToWgs84(lon, lat);
    default:
      return [lon, lat];
  }
}

/** WGS84 经纬度 -> 任意受支持坐标系。 */
export function fromWgs84(lon, lat, to) {
  assertCrs(to);
  if (isProjectedCrsId(to)) return wgs84ToProjected(lon, lat, to);
  switch (to) {
    case 'wgs84':
    case 'cgcs2000':
      return [lon, lat];
    case 'gcj02':
      return wgs84ToGcj02(lon, lat);
    case 'bd09': {
      const [gLon, gLat] = wgs84ToGcj02(lon, lat);
      return gcj02ToBd09(gLon, gLat);
    }
    case 'epsg3857':
      return wgs84ToWebMercator(lon, lat);
    default:
      return [lon, lat];
  }
}

/**
 * 点坐标转换：from -> to。CGCS2000 与 WGS84 在本工具精度下互通。
 * @returns {[number, number]}
 */
export function convertPoint(lon, lat, from, to) {
  assertCrs(from);
  assertCrs(to);
  const fromBase = from === 'cgcs2000' ? 'wgs84' : from;
  const toBase = to === 'cgcs2000' ? 'wgs84' : to;
  if (fromBase === toBase) return [lon, lat];
  const [wLon, wLat] = toWgs84(lon, lat, fromBase);
  return fromWgs84(wLon, wLat, toBase);
}

/** 两点间球面大圆距离（米），Haversine 公式。 */
export function haversineMeters(lon1, lat1, lon2, lat2) {
  const rad = PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLon / 2);
  const a = s1 * s1 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * s2 * s2;
  return 2 * EARTH_MEAN_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}
