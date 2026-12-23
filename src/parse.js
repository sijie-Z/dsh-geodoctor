/**
 * 坐标数值解析：十进制度、度分秒（含方向字母/中文方向/全角符号）、空格或冒号分隔的 DMS，
 * 以及合并坐标列与 WKT/EWKT（复用开源 wellknown）。
 */
import { parse as parseWkt } from 'wellknown';

const EMPTY_TOKENS = new Set(['', '-', '--', '—', '–', 'na', 'n/a', 'null', 'none', 'nan', '无', '空', '缺失', '/', '?', '？']);

/**
 * 统一坐标文本里的符号：全角转半角、各类引号/度分秒符号归一、中文方向转字母。
 * @param {unknown} input
 * @returns {string}
 */
export function normalizeCoordText(input) {
  let s = String(input).replace(/[º˚゜]/g, '°').replace(/\u3000/g, ' ');
  // NFKC 会把 ″(U+2033) 分解成两个 ′，所以符号归一化必须放在 NFKC 之后。
  s = s.normalize('NFKC');
  s = s.replace(/[\u00a0\u2007\u202f]/g, ' ');
  s = s.replace(/′′/g, '″');
  s = s.replace(/[′’‘`']/g, '′');
  s = s.replace(/[″”“"]/g, '″');
  s = s.replace(/[−–—﹣]/g, '-');
  s = s.replace(/东经/g, 'E').replace(/西经/g, 'W').replace(/北纬/g, 'N').replace(/南纬/g, 'S');
  s = s.replace(/度/g, '°').replace(/分/g, '′').replace(/秒/g, '″');
  return s;
}

function emptyResult() {
  return { value: null, kind: 'empty', direction: null, axisHint: null, hasDirection: false };
}

function invalidResult(reason, direction = null, axisHint = null) {
  return { value: null, kind: 'invalid', reason, direction, axisHint, hasDirection: direction !== null };
}

function signedDirection(minusSign, direction) {
  if (direction === 'W' || direction === 'S') return -1;
  return minusSign === -1 ? -1 : 1;
}

function directionOf(letter) {
  const d = letter.toUpperCase();
  return { direction: d, axisHint: d === 'E' || d === 'W' ? 'lon' : 'lat' };
}

/** 解析带 ° 标记的度分秒：116°23′29″E / 116°23.5′ / 116度23分29秒。 */
function parseMarkedDms(body) {
  const m = /^([+-]?)\s*(\d+(?:\.\d+)?)\s*°(?:\s*(?:(\d+(?:\.\d+)?)\s*[′']?)?\s*(?:(\d+(?:\.\d+)?)\s*[″"]?)?)?$/.exec(body);
  if (!m) return null;
  const degRaw = m[2];
  const minRaw = m[3];
  const secRaw = m[4];
  // 只有「度」且度带小数（如 116.39°E、N39.9°）是十进制度写法，不是度分秒。
  if (minRaw === undefined && secRaw === undefined && degRaw.includes('.')) return null;
  const deg = Number(degRaw);
  const min = minRaw === undefined ? 0 : Number(minRaw);
  const sec = secRaw === undefined ? 0 : Number(secRaw);
  if (![deg, min, sec].every(Number.isFinite)) return { error: 'not_finite' };
  if ((minRaw !== undefined || secRaw !== undefined) && degRaw.includes('.')) return { error: 'mixed_dms' };
  if (min < 0 || min >= 60) return { error: 'minutes_out_of_range' };
  // 允许 60″：实测数据里常见四舍五入产生的 117°32′60″，按进位值参与计算（等价于 117°33′00″）。
  if (sec < 0 || sec > 60) return { error: 'seconds_out_of_range' };
  const total = deg + min / 60 + sec / 3600;
  if (total > 180) return { error: 'degrees_out_of_range' };
  return { magnitude: total, minusSign: m[1] === '-' ? -1 : 1 };
}

/** 解析空格/冒号分隔的三段式 DMS：116 23 29.5 / 116:23:29。 */
function parseBareDms(body) {
  const parts = body.trim().split(/[\s:：]+/);
  if (parts.length !== 3) return null;
  const [a, b, c] = parts;
  if (!/^[+-]?\d{1,3}$/.test(a) || !/^\d{1,3}$/.test(b) || !/^\d{1,3}(?:\.\d+)?$/.test(c)) return null;
  const minusSign = a.startsWith('-') ? -1 : 1;
  const deg = Math.abs(Number(a));
  const min = Number(b);
  const sec = Number(c);
  if (min >= 60) return { error: 'minutes_out_of_range' };
  if (sec > 60) return { error: 'seconds_out_of_range' };
  const total = deg + min / 60 + sec / 3600;
  if (total > 180) return { error: 'degrees_out_of_range' };
  return { magnitude: total, minusSign };
}

/**
 * 解析单个坐标值。
 * @param {unknown} raw 原始单元格值（字符串或数字）
 * @returns {{ value: number|null, kind: 'decimal'|'dms'|'empty'|'invalid', direction?: string|null, axisHint?: 'lon'|'lat'|null, hasDirection?: boolean, reason?: string }}
 */
export function parseCoordValue(raw) {
  if (raw === null || raw === undefined) return emptyResult();
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return invalidResult('not_finite');
    return { value: raw, kind: 'decimal', direction: null, axisHint: null, hasDirection: false };
  }
  if (typeof raw === 'boolean') return invalidResult('not_a_number');

  let s = normalizeCoordText(raw).trim();
  if (EMPTY_TOKENS.has(s.toLowerCase())) return emptyResult();

  let direction = null;
  let axisHint = null;
  let m = /^([NSEW])\s*[:：]?\s*(.+)$/i.exec(s);
  if (m) {
    ({ direction, axisHint } = directionOf(m[1]));
    s = m[2].trim();
  } else {
    m = /^(.+?)\s*([NSEW])$/i.exec(s);
    if (m) {
      ({ direction, axisHint } = directionOf(m[2]));
      s = m[1].trim();
    }
  }
  if (s === '') return invalidResult('unrecognized_format', direction, axisHint);

  const marked = parseMarkedDms(s);
  if (marked) {
    if (marked.error) return invalidResult(marked.error, direction, axisHint);
    const sign = signedDirection(marked.minusSign, direction);
    return { value: sign * marked.magnitude, kind: 'dms', direction, axisHint, hasDirection: direction !== null };
  }

  const bare = parseBareDms(s);
  if (bare) {
    if (bare.error) return invalidResult(bare.error, direction, axisHint);
    const sign = signedDirection(bare.minusSign, direction);
    return { value: sign * bare.magnitude, kind: 'dms', direction, axisHint, hasDirection: direction !== null };
  }

  const decimalBody = s.endsWith('°') ? s.slice(0, -1).trim() : s;
  const dec = /^([+-]?)\s*((?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)$/.exec(decimalBody);
  if (dec) {
    const n = Number(dec[2]);
    if (!Number.isFinite(n)) return invalidResult('not_finite', direction, axisHint);
    const sign = signedDirection(dec[1] === '-' ? -1 : 1, direction);
    return { value: sign * Math.abs(n), kind: 'decimal', direction, axisHint, hasDirection: direction !== null };
  }
  return invalidResult('unrecognized_format', direction, axisHint);
}

/**
 * 估算一个十进制坐标的小数位数（用于精度提醒）；无法判断时返回 null。
 * @param {unknown} raw
 * @returns {number|null}
 */
export function decimalPlacesOf(raw) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return 0;
    const s = String(raw);
    const m = /^([+-]?\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(s);
    if (!m) return 0;
    let places = (m[2] ?? '').length;
    if (m[3]) places -= Number(m[3]);
    return Math.max(0, places);
  }
  if (typeof raw !== 'string') return null;
  let s = normalizeCoordText(raw).trim();
  s = s.replace(/°/g, '').trim();
  const m = /^([NSEW])?\s*([+-]?)(?:(\d+)(?:\.(\d+))?|\.(\d+))(?:[eE]([+-]?\d+))?\s*([NSEW])?$/i.exec(s);
  if (!m) return null;
  let places = m[4] !== undefined ? m[4].length : m[5] !== undefined ? m[5].length : 0;
  if (m[6]) places -= Number(m[6]);
  return Math.max(0, places);
}

/**
 * 解析单列合并坐标或 WKT / EWKT 写法，拆出原始 (lonRaw, latRaw) 与可选 srid。
 * 支持：
 * - EWKT / WKT：SRID=4326;POINT(116.404 39.915)、POINT Z (116.404 39.915 50)
 * - 带括号/方括号：(116.404, 39.915)、[116.404, 39.915]
 * - 逗号/分号/顿号/斜杠：116.404, 39.915、116°23′29″E, 39°54′15″N
 * - 带标签：经度:116.404 纬度:39.915、lon=116.404, lat=39.915
 * - 空白分隔的两个数值：116.404 39.915
 *
 * @param {unknown} raw
 * @returns {{ kind: 'pair'|'empty'|'invalid', lonRaw: string, latRaw: string, srid?: string|null, format?: 'ewkt'|'wkt'|'delimited'|'labeled'|'whitespace' }}
 */
export function parseCombinedCoord(raw) {
  if (raw === null || raw === undefined) return { kind: 'empty', lonRaw: '', latRaw: '' };
  let s = normalizeCoordText(raw).trim();
  if (EMPTY_TOKENS.has(s.toLowerCase())) return { kind: 'empty', lonRaw: '', latRaw: '' };

  // 1) EWKT / WKT（复用开源 wellknown，支持 POINT / POINT Z / 逗号空格等写法）
  let srid = null;
  let wktBody = s;
  const sridMatch = /^srid\s*=\s*(\d+)\s*;\s*(.+)$/i.exec(s);
  if (sridMatch) {
    srid = sridMatch[1];
    wktBody = sridMatch[2].trim();
  }
  if (/^point(?:\s+[zm]{1,2})?\s*\(/i.test(wktBody)) {
    const geom = parseWkt(wktBody);
    if (geom && geom.type === 'Point' && Array.isArray(geom.coordinates) && geom.coordinates.length >= 2) {
      const [lon, lat] = geom.coordinates;
      if (Number.isFinite(lon) && Number.isFinite(lat)) {
        return { kind: 'pair', lonRaw: String(lon), latRaw: String(lat), srid, format: srid ? 'ewkt' : 'wkt' };
      }
    }
    return { kind: 'invalid', lonRaw: String(raw), latRaw: '' };
  }

  // 2) 带前缀标签（如「经度:116.404 纬度:39.915」/「lon=116.4, lat=39.9」；注意 normalizeCoordText 会把「度」替换为「°」）
  const labeledLon = /(?:经[度°]|lon|lng|longitude|E)\s*[:=：]\s*([+-]?\d+(?:\.\d+)?(?:\s*°[^,;，；\s]*)?)/i.exec(s);
  const labeledLat = /(?:纬[度°]|lat|latitude|N)\s*[:=：]\s*([+-]?\d+(?:\.\d+)?(?:\s*°[^,;，；\s]*)?)/i.exec(s);
  if (labeledLon && labeledLat) {
    const p1 = parseCoordValue(labeledLon[1]);
    const p2 = parseCoordValue(labeledLat[1]);
    if (p1.value !== null && p2.value !== null && p1.kind !== 'invalid' && p2.kind !== 'invalid') {
      return { kind: 'pair', lonRaw: labeledLon[1].trim(), latRaw: labeledLat[1].trim(), srid: null, format: 'labeled' };
    }
  }

  // 3) 去掉外层成对括号 / 方括号
  if ((s.startsWith('(') && s.endsWith(')')) || (s.startsWith('[') && s.endsWith(']')) || (s.startsWith('（') && s.endsWith('）'))) {
    s = s.slice(1, -1).trim();
  }

  // 4) 逗号 / 分号 / 顿号 / 竖线分隔
  const sepParts = s.split(/[,;，；、|]+/).map((p) => p.trim()).filter(Boolean);
  if (sepParts.length === 2) {
    const p1 = parseCoordValue(sepParts[0]);
    const p2 = parseCoordValue(sepParts[1]);
    if (p1.value !== null && p2.value !== null && p1.kind !== 'invalid' && p2.kind !== 'invalid') {
      return { kind: 'pair', lonRaw: sepParts[0], latRaw: sepParts[1], srid: null, format: 'delimited' };
    }
  }

  // 5) 空白分隔的两段（避免把三段式 DMS「116 23 29」误拆）
  const wsParts = s.split(/\s+/).filter(Boolean);
  if (wsParts.length === 2) {
    const p1 = parseCoordValue(wsParts[0]);
    const p2 = parseCoordValue(wsParts[1]);
    if (p1.value !== null && p2.value !== null && p1.kind !== 'invalid' && p2.kind !== 'invalid') {
      return { kind: 'pair', lonRaw: wsParts[0], latRaw: wsParts[1], srid: null, format: 'whitespace' };
    }
  }

  return { kind: 'invalid', lonRaw: String(raw), latRaw: '' };
}
