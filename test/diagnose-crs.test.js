import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import gcoord from 'gcoord';
import { diagnoseCrs, diagnoseCrsAsync } from '../src/diagnose-crs.js';
import { makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('diagnose-crs');
after(() => rmSync(tmp, { recursive: true, force: true }));

const BASE = [
  ['苏州金鸡湖', 120.625, 31.3083],
  ['南京玄武湖', 118.7956, 32.0712],
  ['杭州西湖', 120.1333, 30.2333],
  ['上海佘山', 121.1862, 31.0963],
];

function writeCsv(name, rows) {
  const path = join(tmp, name);
  const content = ['name,lon,lat', ...rows.map((r) => r.join(','))].join('\n');
  writeFileSync(path, `\uFEFF${content}\n`, 'utf8');
  return path;
}

describe('diagnoseCrs 逆问题反推与混合源检测', () => {
  test('高置信度反推 GCJ-02（锚点按 row 匹配）', () => {
    const gcjPath = writeCsv(
      'unknown_gcj.csv',
      BASE.map(([n, lon, lat]) => {
        const [gx, gy] = gcoord.transform([lon, lat], gcoord.WGS84, gcoord.GCJ02);
        return [n, gx.toFixed(6), gy.toFixed(6)];
      }),
    );
    const res = diagnoseCrs(gcjPath, {
      anchors: [
        { row: 2, refLon: BASE[0][1], refLat: BASE[0][2] },
        { row: 3, refLon: BASE[1][1], refLat: BASE[1][2] },
      ],
    });
    assert.equal(res.verdict, 'identified');
    assert.equal(res.confidence, 'high');
    assert.equal(res.recommendedFrom, 'gcj02');
    assert.equal(res.rankings[0].crs, 'gcj02');
    assert.ok(res.rankings[0].rmseMeters < 1);
    assert.ok(res.rankings[1].rmseMeters > 100);
  });

  test('通过参考文件（referencePath）零手敲反推 BD-09', () => {
    const refPath = writeCsv('ref_wgs.csv', BASE);
    const bdPath = writeCsv(
      'unknown_bd.csv',
      BASE.map(([n, lon, lat]) => {
        const [bx, by] = gcoord.transform([lon, lat], gcoord.WGS84, gcoord.BD09);
        return [n, bx.toFixed(6), by.toFixed(6)];
      }),
    );
    const res = diagnoseCrs(bdPath, { referencePath: refPath, referenceCrs: 'wgs84' });
    assert.equal(res.verdict, 'identified');
    assert.equal(res.recommendedFrom, 'bd09');
    assert.ok(res.rankings[0].rmseMeters < 2);
  });

  test('混合未知子群检测：检出 mixed_crs_suspected（WGS84 + GCJ-02 混排无标注）', () => {
    const refPath = writeCsv('ref_mixed.csv', BASE);
    const mixedPath = writeCsv('unlabeled_mixed.csv', [
      [BASE[0][0], BASE[0][1], BASE[0][2]],
      [BASE[1][0], BASE[1][1], BASE[1][2]],
      [BASE[2][0], ...gcoord.transform([BASE[2][1], BASE[2][2]], gcoord.WGS84, gcoord.GCJ02).map((v) => v.toFixed(6))],
      [BASE[3][0], ...gcoord.transform([BASE[3][1], BASE[3][2]], gcoord.WGS84, gcoord.GCJ02).map((v) => v.toFixed(6))],
    ]);
    const res = diagnoseCrs(mixedPath, { referencePath: refPath });
    assert.equal(res.verdict, 'mixed_crs_suspected');
    assert.equal(res.recommendedFrom, null);
    assert.equal(res.mixedSubgroups.length, 2);
  });

  test('境外无偏移守卫：伦敦锚点下不区分 WGS84 与 GCJ-02', () => {
    const london = writeCsv('london.csv', [['London', -0.1276, 51.5072]]);
    const res = diagnoseCrs(london, { anchors: [{ row: 2, refLon: -0.1276, refLat: 51.5072 }] });
    assert.equal(res.verdict, 'inconclusive');
    assert.equal(res.recommendedFrom, null);
    assert.ok(res.summary.includes('境外'));
  });

  test('diagnoseCrsAsync 与同步版本结论一致（支持异步 Shapefile 入口）', async () => {
    const refPath = writeCsv('ref_async.csv', BASE);
    const gcjPath = writeCsv(
      'async_gcj.csv',
      BASE.map(([n, lon, lat]) => {
        const [gx, gy] = gcoord.transform([lon, lat], gcoord.WGS84, gcoord.GCJ02);
        return [n, gx.toFixed(6), gy.toFixed(6)];
      }),
    );
    const res = await diagnoseCrsAsync(gcjPath, { referencePath: refPath });
    assert.equal(res.verdict, 'identified');
    assert.equal(res.recommendedFrom, 'gcj02');
  });
});
