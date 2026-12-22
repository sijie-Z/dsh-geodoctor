/**
 * GeoJSON 读取、坐标系识别与坐标变换（支持 Point/MultiPoint/LineString/MultiLineString/Polygon/MultiPolygon/GeometryCollection）。
 */
import { GeodoctorError } from './errors.js';
import { convertPoint, normalizeCrsName } from './crs.js';

/**
 * 识别 GeoJSON 声明的坐标系。RFC 7946 默认 WGS84；兼容旧版 crs 成员。
 * @param {any} obj
 * @returns {{ crs: string|null, raw: string|null, unsupported: string|null }}
 */
export function detectGeoJsonCrs(obj) {
  const name = obj && typeof obj === 'object' ? obj.crs?.properties?.name : undefined;
  if (name === undefined || name === null) return { crs: 'wgs84', raw: null, unsupported: null };
  const raw = String(name);
  const normalized = normalizeCrsName(raw);
  if (normalized) return { crs: normalized, raw, unsupported: null };
  return { crs: null, raw, unsupported: raw };
}

function isValidPosition(pos) {
  return Array.isArray(pos) && pos.length >= 2 && typeof pos[0] === 'number' && typeof pos[1] === 'number';
}

/**
 * 判断一个数组是否是「坐标位置」节点（而非嵌套的环/线数组）：
 * 非空、且元素全是原始值（数字、字符串、null 等）。与 forEachPosition / 输出写回共用同一判定，
 * 保证统计、转换与写回的坐标位置一一对应。
 * @param {unknown} node
 * @returns {boolean}
 */
export function isPositionLike(node) {
  return Array.isArray(node) && node.length > 0 && node.every((v) => v === null || typeof v !== 'object');
}

/**
 * 统计 GeoJSON 中的几何信息（要素数、几何类型、顶点数、包围盒）。
 * @param {any} obj
 */
export function summarizeGeoJson(obj) {
  const features = listFeatures(obj);
  const typeCounts = {};
  let positionCount = 0;
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;
  const geometryTypes = new Set();
  for (const feature of features) {
    const type = feature?.geometry?.type ?? feature?.type ?? 'Unknown';
    geometryTypes.add(type);
    typeCounts[type] = (typeCounts[type] ?? 0) + 1;
    forEachPosition(feature?.geometry ?? feature, (pos) => {
      positionCount += 1; // 所有被访问到的位置节点都计入（含非数字/缺维度的畸形位置）
      if (!isValidPosition(pos)) return;
      minLon = Math.min(minLon, pos[0]);
      maxLon = Math.max(maxLon, pos[0]);
      minLat = Math.min(minLat, pos[1]);
      maxLat = Math.max(maxLat, pos[1]);
    });
  }
  const bbox = positionCount > 0 ? [minLon, minLat, maxLon, maxLat] : null;
  return { featureCount: features.length, positionCount, geometryTypes: [...geometryTypes], typeCounts, bbox };
}

function listFeatures(obj) {
  if (!obj || typeof obj !== 'object') {
    throw new GeodoctorError('GEOJSON_INVALID', 'GeoJSON 内容为空或不是对象。');
  }
  if (obj.type === 'FeatureCollection') {
    if (!Array.isArray(obj.features)) {
      throw new GeodoctorError('GEOJSON_INVALID', 'FeatureCollection 缺少 features 数组。');
    }
    return obj.features;
  }
  if (obj.type === 'Feature') return [obj];
  if (typeof obj.type === 'string' && (obj.type === 'Point' || obj.coordinates !== undefined || obj.geometries !== undefined)) {
    return [{ type: 'Feature', geometry: obj, properties: {} }];
  }
  throw new GeodoctorError('GEOJSON_INVALID', '无法识别的 GeoJSON 类型，需要 FeatureCollection、Feature 或 Geometry。');
}

/**
 * 遍历一个几何中的所有坐标位置。
 * @param {any} geometry
 * @param {(pos: number[], path: number[]) => void} visit
 */
export function forEachPosition(geometry, visit) {
  if (!geometry || typeof geometry !== 'object') return;
  if (geometry.type === 'GeometryCollection') {
    for (const child of geometry.geometries ?? []) forEachPosition(child, visit);
    return;
  }
  const coords = geometry.coordinates;
  if (coords === undefined) return;
  const walk = (node) => {
    if (!Array.isArray(node)) return;
    // 位置坐标 = 非空且元素全是原始值的数组（数字、字符串、null 等）；非数字/缺维度的坐标也要交给
    // 调用方报错，不能静默跳过（否则 [null, 39.9]、[116.4] 这类坐标会让整个要素凭空消失）。
    if (isPositionLike(node)) {
      visit(node, []);
      return;
    }
    for (const child of node) walk(child);
  };
  walk(coords);
}

function mapGeometry(geometry, fn, featureIndex) {
  if (!geometry || typeof geometry !== 'object') return geometry;
  if (geometry.type === 'GeometryCollection') {
    return { ...geometry, geometries: (geometry.geometries ?? []).map((g) => mapGeometry(g, fn, featureIndex)) };
  }
  let positionIndex = 0;
  const walk = (node) => {
    if (!Array.isArray(node)) return node;
    if (isPositionLike(node)) {
      const mapped = fn(node, featureIndex, positionIndex);
      positionIndex += 1;
      return mapped;
    }
    return node.map((child) => walk(child));
  };
  return { ...geometry, coordinates: walk(geometry.coordinates) };
}

/**
 * 返回一份变换了所有坐标位置的新 GeoJSON（不修改原对象）。
 * @param {any} obj
 * @param {(pos: number[], featureIndex: number, positionIndex: number) => number[]} fn
 */
export function mapGeoJsonPositions(obj, fn) {
  if (!obj || typeof obj !== 'object') return obj;
  if (obj.type === 'FeatureCollection') {
    return { ...obj, features: obj.features.map((f, i) => ({ ...f, geometry: mapGeometry(f.geometry, fn, i) })) };
  }
  if (obj.type === 'Feature') return { ...obj, geometry: mapGeometry(obj.geometry, fn, 0) };
  return mapGeometry(obj, fn, 0);
}

/**
 * 把整个 GeoJSON 从 from 转换到 to。
 */
export function convertGeoJson(obj, from, to) {
  return mapGeoJsonPositions(obj, (pos) => {
    if (!isValidPosition(pos)) return pos;
    const [lon, lat] = convertPoint(pos[0], pos[1], from, to);
    const next = [lon, lat, ...pos.slice(2)];
    return next;
  });
}

/**
 * 由点记录生成 FeatureCollection。
 * @param {Array<{ lon: number, lat: number, properties?: Record<string, unknown> }>} points
 */
export function pointsToGeoJson(points) {
  return {
    type: 'FeatureCollection',
    features: points.map((p) => ({
      type: 'Feature',
      properties: p.properties ?? {},
      geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
    })),
  };
}
