import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { runSpatialScienceAudit } from '../src/rules/spatial-science.js';
import { checkCoordinateHygiene } from '../src/rules/coordinate-hygiene.js';
import { detectSpatialOutliers } from '../src/rules/spatial-outlier.js';

describe('空间科学审计（投影畸变 / Clark-Evans / GeoAI 空间泄露）', () => {
  test('北纬 40° 处 Web 墨卡托面积畸变率约 +70.4%，并推荐局部投影', () => {
    const pts = [
      { lon: 116.3, lat: 39.85 },
      { lon: 116.5, lat: 39.85 },
      { lon: 116.5, lat: 40.05 },
      { lon: 116.3, lat: 40.05 },
      { lon: 116.4, lat: 39.95 },
      { lon: 116.35, lat: 40.0 },
    ];
    const audit = runSpatialScienceAudit(pts);
    assert.ok(audit.distortion.webMercatorAreaDistortionPct > 68 && audit.distortion.webMercatorAreaDistortionPct < 72);
    assert.ok(audit.distortion.recommendedProjection.epsg.startsWith('EPSG:45'));
    assert.equal(audit.pattern.status, 'ok');
    assert.ok(audit.pattern.clarkEvansR > 0);
  });

  test('高度聚集样点触发 clustered 与 high 空间泄露风险', () => {
    const pts = [
      // 两个紧凑簇（共 12 点）
      { lon: 120.4, lat: 31.2 },
      { lon: 120.402, lat: 31.201 },
      { lon: 120.401, lat: 31.203 },
      { lon: 120.403, lat: 31.202 },
      { lon: 120.402, lat: 31.204 },
      { lon: 120.404, lat: 31.201 },
      { lon: 120.8, lat: 31.6 },
      { lon: 120.802, lat: 31.601 },
      { lon: 120.801, lat: 31.603 },
      { lon: 120.803, lat: 31.602 },
      { lon: 120.802, lat: 31.604 },
      { lon: 120.804, lat: 31.601 },
    ];
    const audit = runSpatialScienceAudit(pts);
    assert.equal(audit.pattern.classification, 'clustered');
    assert.equal(audit.leakage.riskLevel, 'high');
    assert.ok(audit.leakage.recommendedBlockKm >= 1);
  });

  test('CoordinateCleaner 卫生规则：EQUAL_LON_LAT 与省会质心占位', () => {
    const res = checkCoordinateHygiene([
      { row: 2, lon: 31.2, lat: 31.2 },
      { row: 3, lon: 116.4074, lat: 39.9042 },
      { row: 4, lon: 120.625, lat: 31.3083 },
    ]);
    assert.deepEqual(res.equalRows.map((x) => x.row), [2]);
    assert.deepEqual(res.centroidRows.map((x) => x.row), [3]);
  });

  test('局地空间离群点检测（全国分散数据跳过不误报）', () => {
    const regional = [
      { row: 2, lon: 120.6, lat: 31.3, label: 'A' },
      { row: 3, lon: 120.62, lat: 31.31, label: 'B' },
      { row: 4, lon: 120.58, lat: 31.29, label: 'C' },
      { row: 5, lon: 120.61, lat: 31.32, label: 'D' },
      { row: 6, lon: 120.59, lat: 31.3, label: 'E' },
      { row: 7, lon: 116.4, lat: 39.9, label: '飞点' },
    ];
    const out = detectSpatialOutliers(regional);
    assert.equal(out.length, 1);
    assert.equal(out[0].row, 7);

    const national = [
      { row: 2, lon: 116.4, lat: 39.9 },
      { row: 3, lon: 121.4, lat: 31.2 },
      { row: 4, lon: 113.2, lat: 23.1 },
      { row: 5, lon: 104.0, lat: 30.6 },
      { row: 6, lon: 87.6, lat: 43.8 },
      { row: 7, lon: 126.6, lat: 45.7 },
    ];
    assert.equal(detectSpatialOutliers(national).length, 0);
  });
});
