import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  detectProjectedCrsHint,
  getProjectedCrsLabel,
  isProjectedCrsId,
  isValidProjectedRange,
  normalizeProjectedCrs,
  projectedToWgs84,
  wgs84ToProjected,
} from '../src/crs-proj.js';
import { convertPoint, haversineMeters, normalizeCrsName } from '../src/crs.js';

describe('CGCS2000 高斯-克吕格与 WGS84 UTM 投影引擎（proj4）', () => {
  test('精确 EPSG 归一化与不支持投影排除', () => {
    assert.equal(normalizeProjectedCrs('EPSG:4527'), 'epsg:4527');
    assert.equal(normalizeProjectedCrs('4528'), 'epsg:4528');
    assert.equal(normalizeProjectedCrs('CGCS2000 / 3-degree Gauss-Kruger zone 39'), 'epsg:4527');
    assert.equal(normalizeProjectedCrs('CGCS2000 3度带 40带'), 'epsg:4528');
    assert.equal(normalizeProjectedCrs('CGCS2000 / 3-degree Gauss-Kruger CM 117E'), 'epsg:4548');
    assert.equal(normalizeProjectedCrs('CGCS2000 / Gauss-Kruger zone 20'), 'epsg:4498');
    assert.equal(normalizeProjectedCrs('WGS 84 / UTM zone 50N'), 'epsg:32650');
    assert.equal(normalizeProjectedCrs('WGS_1984_UTM_Zone_50N'), 'epsg:32650');
    assert.equal(normalizeProjectedCrs('utm50s'), 'epsg:32750');
    assert.equal(normalizeCrsName('EPSG:4528'), 'epsg:4528');
    // 不支持的投影仍返回 null
    assert.equal(normalizeProjectedCrs('EPSG:2436'), null);
    assert.equal(normalizeProjectedCrs('Beijing54 / Gauss-Kruger'), null);
    assert.equal(normalizeProjectedCrs('CGCS2000 / Albers Equal Area'), null);
  });

  test('往返精度 < 0.001 m（3°带含/不含带号、6°带、UTM）', () => {
    const cases = [
      ['epsg:4528', 120.625, 31.3083],
      ['epsg:4549', 120.625, 31.3083],
      ['epsg:4527', 116.404, 39.915],
      ['epsg:4498', 116.404, 39.915],
      ['epsg:32650', 116.404, 39.915],
      ['epsg:32651', 121.4737, 31.2304],
      ['epsg:32750', 115.86, -31.95],
    ];
    for (const [crs, lon, lat] of cases) {
      assert.ok(isProjectedCrsId(crs), crs);
      assert.ok(getProjectedCrsLabel(crs), crs);
      const [x, y] = wgs84ToProjected(lon, lat, crs);
      assert.ok(isValidProjectedRange(x, y, crs), `${crs}: ${x},${y}`);
      const [rLon, rLat] = projectedToWgs84(x, y, crs);
      const err = haversineMeters(lon, lat, rLon, rLat);
      assert.ok(err < 0.001, `${crs} 往返误差过大: ${err} m`);
      const [cLon, cLat] = convertPoint(x, y, crs, 'wgs84');
      assert.ok(haversineMeters(lon, lat, cLon, cLat) < 0.001);
    }
  });

  test('带号自动识别与国内测绘 X/Y 轴序互换检测', () => {
    const pts = [
      [120.625, 31.3083],
      [120.1333, 30.2333],
      [121.1862, 31.0963],
    ].map(([lon, lat]) => {
      const [x, y] = wgs84ToProjected(lon, lat, 'epsg:4528');
      return { lon: x, lat: y };
    });
    const gkHint = detectProjectedCrsHint(pts);
    assert.equal(gkHint.kind, 'gk_zone');
    assert.equal(gkHint.suggestedCrs, 'epsg:4528');
    assert.equal(gkHint.zone, 40);

    const swapped = pts.map((p) => ({ lon: p.lat, lat: p.lon }));
    const swapHint = detectProjectedCrsHint(swapped);
    assert.equal(swapHint.kind, 'gk_zone_swapped');
    assert.equal(swapHint.suggestedCrs, 'epsg:4528');

    const noPrefix = [
      { lon: 559000, lat: 3465000 },
      { lon: 512000, lat: 3345000 },
    ];
    assert.equal(detectProjectedCrsHint(noPrefix).kind, 'zone_unknown');
  });
});
