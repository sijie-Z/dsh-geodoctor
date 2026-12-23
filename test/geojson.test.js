import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  convertGeoJson,
  detectGeoJsonCrs,
  forEachPosition,
  mapGeoJsonPositions,
  pointsToGeoJson,
  summarizeGeoJson,
} from '../src/geojson.js';
import { wgs84ToGcj02 } from '../src/crs.js';

const pointCollection = () => ({
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { name: '苏州' }, geometry: { type: 'Point', coordinates: [120.625, 31.3083] } },
    { type: 'Feature', properties: { name: '南京' }, geometry: { type: 'Point', coordinates: [118.7956, 32.0712] } },
  ],
});

describe('detectGeoJsonCrs', () => {
  test('未声明 crs 时按 RFC 7946 视为 WGS84', () => {
    assert.deepEqual(detectGeoJsonCrs(pointCollection()), { crs: 'wgs84', raw: null, unsupported: null });
  });

  test('旧版 crs 成员：EPSG:4490 / EPSG:3857 / CRS84', () => {
    const r1 = detectGeoJsonCrs({ type: 'FeatureCollection', crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:EPSG::4490' } }, features: [] });
    assert.equal(r1.crs, 'cgcs2000');
    assert.equal(r1.unsupported, null);
    const r2 = detectGeoJsonCrs({ type: 'FeatureCollection', crs: { type: 'name', properties: { name: 'EPSG:3857' } }, features: [] });
    assert.equal(r2.crs, 'epsg3857');
    const r3 = detectGeoJsonCrs({ type: 'FeatureCollection', crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' } }, features: [] });
    assert.equal(r3.crs, 'wgs84');
    assert.equal(r3.raw, 'urn:ogc:def:crs:OGC:1.3:CRS84');
  });

  test('不支持的 crs 如实报告', () => {
    const r = detectGeoJsonCrs({ type: 'FeatureCollection', crs: { type: 'name', properties: { name: 'EPSG:2436' } }, features: [] });
    assert.equal(r.crs, null);
    assert.equal(r.unsupported, 'EPSG:2436');
  });
});

describe('summarizeGeoJson / forEachPosition', () => {
  test('统计要素、顶点、几何类型与包围盒', () => {
    const fc = {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [120, 30, 5] } },
        { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[120, 30], [121, 31]] } },
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'GeometryCollection',
            geometries: [
              { type: 'MultiPoint', coordinates: [[119, 29], [122, 32]] },
              { type: 'Polygon', coordinates: [[[118, 28], [119, 29], [118, 30], [118, 28]]] },
            ],
          },
        },
      ],
    };
    const info = summarizeGeoJson(fc);
    assert.equal(info.featureCount, 3);
    assert.equal(info.positionCount, 1 + 2 + 2 + 4);
    assert.deepEqual(info.bbox, [118, 28, 122, 32]);
    assert.deepEqual([...info.geometryTypes].sort(), ['GeometryCollection', 'LineString', 'Point']);
    assert.equal(info.typeCounts.LineString, 1);
  });

  test('遍历单个 Geometry 与空几何', () => {
    const positions = [];
    forEachPosition({ type: 'MultiPolygon', coordinates: [[[[0, 0], [1, 0], [1, 1], [0, 0]]]] }, (pos) => positions.push(pos));
    assert.equal(positions.length, 4);
    const none = [];
    forEachPosition(null, (pos) => none.push(pos));
    forEachPosition({ type: 'GeometryCollection', geometries: [{ type: 'Point', coordinates: [1, 2] }] }, (pos) => none.push(pos));
    assert.deepEqual(none, [[1, 2]]);
    assert.deepEqual(forEachPosition({ type: 'Point' }, () => {}), undefined);
  });
});

describe('mapGeoJsonPositions / convertGeoJson', () => {
  test('不修改原对象；FeatureCollection / Feature / 裸 Geometry 都支持', () => {
    const fc = pointCollection();
    const snapshot = JSON.stringify(fc);
    const mapped = mapGeoJsonPositions(fc, (pos) => [pos[0] + 1, pos[1] + 1, ...pos.slice(2)]);
    assert.equal(JSON.stringify(fc), snapshot);
    assert.deepEqual(mapped.features[0].geometry.coordinates, [121.625, 32.3083]);
    assert.equal(mapped.features[0].properties.name, '苏州');

    const feature = mapGeoJsonPositions({ type: 'Feature', properties: { a: 1 }, geometry: { type: 'Point', coordinates: [1, 2] } }, (pos) => [pos[0] * 2, pos[1] * 2]);
    assert.deepEqual(feature.geometry.coordinates, [2, 4]);
    assert.equal(feature.properties.a, 1);

    const bare = mapGeoJsonPositions({ type: 'Point', coordinates: [1, 2, 3] }, (pos) => [pos[0], pos[1], pos[2] + 10]);
    assert.deepEqual(bare.coordinates, [1, 2, 13]);
    assert.equal(mapGeoJsonPositions(null, (pos) => pos), null);
    const gc = mapGeoJsonPositions(
      { type: 'GeometryCollection', geometries: [{ type: 'Point', coordinates: [1, 2] }] },
      (pos) => [pos[0] + 5, pos[1]],
    );
    assert.deepEqual(gc.geometries[0].coordinates, [6, 2]);
  });

  test('convertGeoJson WGS84 -> GCJ02 与内核一致', () => {
    const fc = pointCollection();
    const converted = convertGeoJson(fc, 'wgs84', 'gcj02');
    const expected = wgs84ToGcj02(120.625, 31.3083);
    assert.ok(Math.abs(converted.features[0].geometry.coordinates[0] - expected[0]) < 1e-12);
    assert.ok(Math.abs(converted.features[0].geometry.coordinates[1] - expected[1]) < 1e-12);
    assert.deepEqual(fc.features[0].geometry.coordinates, [120.625, 31.3083]);
    // 含高程的坐标保留 Z 值
    const withZ = convertGeoJson({ type: 'Point', coordinates: [120.625, 31.3083, 10] }, 'wgs84', 'gcj02');
    assert.equal(withZ.coordinates[2], 10);
    // 非法坐标原样保留
    const bad = convertGeoJson({ type: 'Point', coordinates: [null, null] }, 'wgs84', 'gcj02');
    assert.deepEqual(bad.coordinates, [null, null]);
  });

  test('polygon / multi geometry 的每个顶点都被转换', () => {
    const poly = {
      type: 'Feature',
      properties: {},
      geometry: { type: 'Polygon', coordinates: [[[120.625, 31.3083], [120.6, 31.3], [120.625, 31.3083]]] },
    };
    const out = convertGeoJson(poly, 'wgs84', 'gcj02');
    const expected = wgs84ToGcj02(120.6, 31.3);
    assert.ok(Math.abs(out.geometry.coordinates[0][1][0] - expected[0]) < 1e-12);
  });
});

describe('pointsToGeoJson', () => {
  test('生成标准 FeatureCollection', () => {
    const fc = pointsToGeoJson([
      { lon: 120.6, lat: 31.3, properties: { name: 'A' } },
      { lon: 118.8, lat: 32.07 },
    ]);
    assert.equal(fc.type, 'FeatureCollection');
    assert.equal(fc.features.length, 2);
    assert.deepEqual(fc.features[0].geometry, { type: 'Point', coordinates: [120.6, 31.3] });
    assert.deepEqual(fc.features[0].properties, { name: 'A' });
    assert.deepEqual(fc.features[1].properties, {});
  });
});
