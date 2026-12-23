/**
 * 表头归一化与经纬度/坐标系/标签列的语义识别。
 */
import { extractCrsHintFromText, normalizeCrsName } from './crs.js';

/**
 * 归一化表头：转小写、去括号里的单位说明、去分隔符。例如 "经度 (°E)" -> "经度"。
 * @param {unknown} header
 * @returns {string}
 */
export function normalizeHeader(header) {
  let s = String(header ?? '').normalize('NFKC').trim().toLowerCase();
  s = s.replace(/[（([【{][^）)\]}】]*[）)\]}】}]/g, '');
  s = s.replace(/[\s_\-·./\\:：]+/g, '');
  return s;
}

const LON_CORE = new Set(['经度', '东经', 'lon', 'lng', 'long', 'longitude']);
const LAT_CORE = new Set(['纬度', '北纬', 'lat', 'latitude']);
const XY_LON = new Set(['x', 'x坐标', 'xcoord', 'easting', 'east', '东坐标', '东向', '横坐标']);
const XY_LAT = new Set(['y', 'y坐标', 'ycoord', 'northing', 'north', '北坐标', '北向', '纵坐标']);
const CRS_COLUMN_NAMES = new Set([
  'crs', '坐标系', '坐标系统', '坐标参考系', 'coordsys', 'coordinatesystem', 'srs', 'datum', '基准面', '空间参考', 'spatialreference', 'coordcrs', 'crs名称', '坐标系名称',
]);
const LABEL_NAMES = new Set([
  'name', '名称', '地名', '地点', '位置', '站点', '站名', '样点', '样点名称', '采样点', '采样点名称', '点名', '样地名', 'site', 'sitename', 'station', 'stationname', 'location', 'place', 'label', 'title', 'plot', 'plotname', 'sample', 'samplename',
]);
const ID_NAMES = new Set(['id', '编号', '点号', '样点编号', '采样点编号', '序号', 'no', 'code', 'siteid', 'sampleid']);
const COMBINED_NAMES = new Set([
  '坐标', '坐标值', '点位坐标', '采样点坐标', '测量坐标', '平面坐标', '坐标串', '点坐标',
  '位置坐标', '地理坐标', '经纬坐标', '原始坐标',
  'points', 'point', 'loc', 'location', 'pos', 'position', 'wkt', 'geometry', 'geom',
  'wkt坐标', 'wktgeometry', 'geomwkt', 'coord', 'coords', 'coordinates', 'rawcoord', 'rawcoords',
  'coordstr', 'pointstr', 'latlon', 'lonlat', 'lnglat', 'latlng',
]);

function isCombinedHeader(n) {
  return /(经纬度|latlon|lonlat|lnglat|latlng|^wkt|^geom)/.test(n) || COMBINED_NAMES.has(n);
}

// 说明/备注/单位类列名不参与经纬度识别（如「经度说明」「lat_note」）。
const NOTE_RE = /(说明|备注|注释|描述|解释|单位|note|remark|comment|desc|description|unit)/;
const LON_SUFFIX_RE = /(lon|lng|longitude|经度|东经)(deg|degrees|degree|decimal|value|val|值|十进制度)$/;
const LAT_SUFFIX_RE = /(lat|latitude|纬度|北纬)(deg|degrees|degree|decimal|value|val|值|十进制度)$/;

function scoreLon(n) {
  if (!n || NOTE_RE.test(n)) return 0;
  if (/(纬度|北纬)/.test(n) && !/(经度|东经)/.test(n)) return 0;
  if (/(^|[^a-z])(lat|latitude|northing)([^a-z]|$)/.test(n) && !/(lon|lng|longitude)/.test(n)) return 0;
  if (LON_CORE.has(n)) return 10;
  if (LON_SUFFIX_RE.test(n)) return 9;
  if (/(经度|东经)/.test(n)) return 8;
  if (/(^|[^a-z])(lon|lng|longitude)([^a-z]|$)/.test(n)) return 8;
  if (XY_LON.has(n)) return 5;
  return 0;
}

function scoreLat(n) {
  if (!n || NOTE_RE.test(n)) return 0;
  if (/(经度|东经)/.test(n) && !/(纬度|北纬)/.test(n)) return 0;
  if (/(^|[^a-z])(lon|lng|longitude|easting)([^a-z]|$)/.test(n) && !/(lat|latitude)/.test(n)) return 0;
  if (LAT_CORE.has(n)) return 10;
  if (LAT_SUFFIX_RE.test(n)) return 9;
  if (/(纬度|北纬)/.test(n)) return 8;
  if (/(^|[^a-z])(lat|latitude)([^a-z]|$)/.test(n)) return 8;
  if (XY_LAT.has(n)) return 5;
  return 0;
}

/**
 * 从表头识别各列。
 * @param {string[]} headers 原始表头文本
 * @returns {{ lonIndex: number|null, latIndex: number|null, lonName: string|null, latName: string|null, lonSource: 'header'|'xy'|'none', latSource: 'header'|'xy'|'none', crsColumnIndex: number|null, crsColumnName: string|null, labelIndex: number|null, labelName: string|null, combinedIndex: number|null, combinedName: string|null, headerCrs: { crs: string, evidence: string }|null, notes: string[] }}
 */
export function detectColumns(headers) {
  const raw = (headers ?? []).map((h) => (h === null || h === undefined ? '' : String(h).trim()));
  const norm = raw.map(normalizeHeader);
  const notes = [];

  let lonIndex = null;
  let lonScore = 0;
  let latIndex = null;
  let latScore = 0;
  let crsColumnIndex = null;
  let labelIndex = null;
  let idIndex = null;
  let combinedIndex = null;

  for (let i = 0; i < norm.length; i += 1) {
    const n = norm[i];
    if (!n) continue;
    const combinedHit = isCombinedHeader(n);
    if (combinedIndex === null && combinedHit && !CRS_COLUMN_NAMES.has(n)) {
      combinedIndex = i;
      continue;
    }
    const ls = scoreLon(n);
    const ts = scoreLat(n);
    if (ls > lonScore) {
      lonScore = ls;
      lonIndex = i;
    }
    if (ts > latScore) {
      latScore = ts;
      latIndex = i;
    }
    if (crsColumnIndex === null && (CRS_COLUMN_NAMES.has(n) || /坐标系/.test(n))) crsColumnIndex = i;
    if (labelIndex === null && LABEL_NAMES.has(n)) labelIndex = i;
    if (idIndex === null && ID_NAMES.has(n)) idIndex = i;
  }

  let lonSource = lonIndex === null ? 'none' : XY_LON.has(norm[lonIndex]) ? 'xy' : 'header';
  let latSource = latIndex === null ? 'none' : XY_LAT.has(norm[latIndex]) ? 'xy' : 'header';
  const pushXyNote = () => {
    if (!notes.some((n) => n.includes('X/Y'))) {
      notes.push('列名是 X/Y，按 X=经度（东向）、Y=纬度（北向）理解；若实际是投影坐标请指定坐标系。');
    }
  };
  if (lonSource === 'xy' || latSource === 'xy') pushXyNote();

  if (lonIndex === null || latIndex === null) {
    let xIdx = null;
    let yIdx = null;
    for (let i = 0; i < norm.length; i += 1) {
      if (xIdx === null && XY_LON.has(norm[i])) xIdx = i;
      if (yIdx === null && XY_LAT.has(norm[i])) yIdx = i;
    }
    if (lonIndex === null && xIdx !== null && xIdx !== latIndex) {
      lonIndex = xIdx;
      lonSource = 'xy';
    }
    if (latIndex === null && yIdx !== null && yIdx !== lonIndex) {
      latIndex = yIdx;
      latSource = 'xy';
    }
    if (lonSource === 'xy' || latSource === 'xy') pushXyNote();
  }
  // 测绘/规划表常见的单字母配对 E/N（仅在成对同时出现且未命中更高优先级列时启用，避免误伤无关列）。
  if (lonIndex === null && latIndex === null) {
    const eIdx = norm.indexOf('e');
    const nIdx = norm.indexOf('n');
    if (eIdx >= 0 && nIdx >= 0 && eIdx !== nIdx) {
      lonIndex = eIdx;
      latIndex = nIdx;
      lonSource = 'xy';
      latSource = 'xy';
      notes.push(`检测到测绘/平面坐标列「${raw[eIdx]} / ${raw[nIdx]}」，按 E=东向、N=北向理解；若实际是投影坐标请确认后指定坐标系。`);
    }
  }
  if (lonIndex !== null && latIndex !== null && lonIndex === latIndex) {
    latIndex = null;
    latSource = 'none';
  }
  if ((lonIndex === null || latIndex === null) && combinedIndex !== null) {
    notes.push(`检测到合并坐标列「${raw[combinedIndex]}」，将自动尝试拆解为经度、纬度。`);
  }

  if (labelIndex === null && idIndex !== null) labelIndex = idIndex;

  // 表头里的坐标系线索：只看经度列、纬度列与「坐标系」列自身的表头（如「经度_GCJ02」），
  // 不扫描备注等无关列（例如「备注_高德」不应影响整表判断）。
  const hints = [];
  const consider = (text) => {
    const hint = extractCrsHintFromText(text);
    if (hint) hints.push({ ...hint, text });
  };
  if (lonIndex !== null) consider(raw[lonIndex]);
  if (latIndex !== null) consider(raw[latIndex]);
  if (crsColumnIndex !== null && crsColumnIndex !== lonIndex && crsColumnIndex !== latIndex) consider(raw[crsColumnIndex]);
  const distinct = [...new Set(hints.map((h) => h.crs))];
  let headerCrs = null;
  if (distinct.length === 1) {
    const hit = hints.find((h) => h.crs === distinct[0]);
    headerCrs = { crs: hit.crs, evidence: `表头「${hit.text}」含「${hit.evidence}」` };
  } else if (distinct.length > 1) {
    notes.push(`表头里出现多个坐标系线索（${distinct.join('、')}），无法据此判断，请显式指定。`);
  }

  return {
    lonIndex,
    latIndex,
    lonName: lonIndex === null ? null : raw[lonIndex],
    latName: latIndex === null ? null : raw[latIndex],
    lonSource,
    latSource,
    crsColumnIndex,
    crsColumnName: crsColumnIndex === null ? null : raw[crsColumnIndex],
    labelIndex,
    labelName: labelIndex === null ? null : raw[labelIndex],
    combinedIndex,
    combinedName: combinedIndex === null ? null : raw[combinedIndex],
    headerCrs,
    notes,
  };
}

/**
 * 把一列里的坐标系文本解析为标准 ID（供逐行坐标系列使用）。
 * @param {unknown} value
 * @returns {string|null}
 */
export function parseCrsCell(value) {
  if (value === null || value === undefined) return null;
  return normalizeCrsName(value);
}
