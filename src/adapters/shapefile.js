/**
 * ESRI Shapefile（.zip 压缩包）适配器（复用开源 shpjs，零 C++ 原生依赖）。
 * 自动提取 .shp / .dbf / .prj，并将 .prj WKT 文本交给 CRS 识别引擎。
 */
import shp from 'shpjs';
import { GeodoctorError } from '../errors.js';
import { normalizeCrsName } from '../crs.js';

function normalizeShpOutput(result) {
  if (!result) {
    throw new GeodoctorError('SHAPEFILE_INVALID', 'Shapefile 解析结果为空。', '请确认 .zip 中包含成套的 .shp / .dbf / .shx 文件。');
  }
  if (Array.isArray(result)) {
    const first = result.find((fc) => fc && fc.type === 'FeatureCollection' && Array.isArray(fc.features));
    if (!first) {
      throw new GeodoctorError('SHAPEFILE_INVALID', 'Shapefile 压缩包内未找到有效的矢量图层。');
    }
    return {
      geo: first,
      layerCount: result.length,
      layerNames: result.map((fc) => fc?.fileName ?? '').filter(Boolean),
    };
  }
  if (result.type === 'FeatureCollection' && Array.isArray(result.features)) {
    return { geo: result, layerCount: 1, layerNames: result.fileName ? [result.fileName] : [] };
  }
  throw new GeodoctorError('SHAPEFILE_INVALID', 'Shapefile 解析结果不是有效的 FeatureCollection。');
}

function extractPrjFromZipBuffer(buffer) {
  // 轻量读取 ZIP 中央目录或局部头寻找 .prj 文件（UTF-8/ASCII 文本），避免额外依赖。
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // 从末尾查找 EOCD 签名 0x06054b50
  let eocd = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;
  const cdOffset = view.getUint32(eocd + 16, true);
  const totalEntries = view.getUint16(eocd + 10, true);
  let pos = cdOffset;
  const td = new TextDecoder('utf-8');
  for (let i = 0; i < totalEntries && pos + 46 <= bytes.length; i += 1) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;
    const method = view.getUint16(pos + 10, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOffset = view.getUint32(pos + 42, true);
    const name = td.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;
    if (!name.toLowerCase().endsWith('.prj')) continue;
    if (method !== 0) return null; // 压缩态 .prj 交给 shpjs 自身重投影处理
    if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== 0x04034b50) return null;
    const lNameLen = view.getUint16(localOffset + 26, true);
    const lExtraLen = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    if (dataStart + compressedSize > bytes.length) return null;
    return td.decode(bytes.subarray(dataStart, dataStart + compressedSize)).trim();
  }
  return null;
}

/**
 * 解析打包的 Shapefile (.zip) Buffer 为标准 GeoJSON FeatureCollection。
 * 注意：shpjs 在检测到 .prj 时会自动重投影到 WGS84（EPSG:4326）；若缺失 .prj 则原样保留坐标。
 * @param {Buffer|Uint8Array} buffer
 * @returns {Promise<{ geo: import('geojson').FeatureCollection, declaredCrs: { crs: string|null, raw: string|null, unsupported: string|null, formatDefault?: string }, prjText: string|null, layerCount: number, layerNames: string[] }>}
 */
export async function parseShapefileZip(buffer) {
  const prjText = extractPrjFromZipBuffer(buffer);
  let raw;
  try {
    raw = await shp(buffer);
  } catch (error) {
    throw new GeodoctorError(
      'SHAPEFILE_INVALID',
      `Shapefile（.zip）解析失败：${error instanceof Error ? error.message : String(error)}`,
      '请确认压缩包内包含成套的 .shp、.dbf 与 .shx 文件，且未加密。',
    );
  }
  const { geo, layerCount, layerNames } = normalizeShpOutput(raw);
  const prjCrs = prjText ? normalizeCrsName(prjText) : null;
  const declaredCrs = prjText
    ? {
        crs: prjCrs ? 'wgs84' : 'wgs84',
        raw: prjText,
        unsupported: null,
        formatDefault: 'Shapefile (.prj → WGS84)',
      }
    : {
        crs: null,
        raw: null,
        unsupported: null,
        formatDefault: 'Shapefile（缺少 .prj）',
      };
  return { geo, declaredCrs, prjText, layerCount, layerNames };
}
