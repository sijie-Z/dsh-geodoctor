/**
 * KML / GPX 适配器（复用开源 @tmcw/togeojson 与 @xmldom/xmldom）。
 * 将野外 GPS / 两步路 / 奥维互动地图导出的 KML / GPX 解析为标准 GeoJSON FeatureCollection（RFC 7946，默认 WGS84）。
 */
import { DOMParser } from '@xmldom/xmldom';
import { gpx, kml } from '@tmcw/togeojson';
import { GeodoctorError } from '../errors.js';

/**
 * 解析 KML 或 GPX XML 文本为 GeoJSON FeatureCollection。
 * @param {string} text UTF-8 XML 文本
 * @param {'kml'|'gpx'} format
 * @returns {import('geojson').FeatureCollection}
 */
export function parseKmlOrGpx(text, format) {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) {
    throw new GeodoctorError('KML_GPX_INVALID', `${format.toUpperCase()} 文件内容为空。`);
  }
  const parseErrors = [];
  const parser = new DOMParser({
    onError: (level, msg) => {
      if (level === 'error' || level === 'fatalError') parseErrors.push(String(msg));
    },
  });
  let doc;
  try {
    doc = parser.parseFromString(trimmed, 'text/xml');
  } catch (error) {
    throw new GeodoctorError(
      'KML_GPX_INVALID',
      `${format.toUpperCase()} XML 解析失败：${error instanceof Error ? error.message : String(error)}`,
      '请确认文件是合法且完整的 XML（.kml / .gpx）。',
    );
  }
  if (!doc || !doc.documentElement || parseErrors.length > 0) {
    const detail = parseErrors[0] ?? '缺少根节点';
    throw new GeodoctorError(
      'KML_GPX_INVALID',
      `${format.toUpperCase()} XML 格式错误：${detail}`,
      '请确认文件是合法且完整的 XML（.kml / .gpx）。',
    );
  }

  const rootName = String(doc.documentElement.localName || doc.documentElement.nodeName || '').toLowerCase();
  if (format === 'kml' && rootName !== 'kml') {
    throw new GeodoctorError('KML_GPX_INVALID', `期望 KML 根节点 <kml>，实际收到 <${rootName}>。`);
  }
  if (format === 'gpx' && rootName !== 'gpx') {
    throw new GeodoctorError('KML_GPX_INVALID', `期望 GPX 根节点 <gpx>，实际收到 <${rootName}>。`);
  }

  const fc = format === 'kml' ? kml(doc) : gpx(doc);
  if (!fc || fc.type !== 'FeatureCollection' || !Array.isArray(fc.features)) {
    throw new GeodoctorError('KML_GPX_INVALID', `${format.toUpperCase()} 转换为 GeoJSON 失败。`);
  }
  return fc;
}
