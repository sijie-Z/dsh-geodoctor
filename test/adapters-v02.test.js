import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCombinedCoord } from '../src/parse.js';
import { analyzeDataset, analyzeDatasetAsync } from '../src/inspect.js';
import { convertDataset } from '../src/convert.js';
import { cleanInputPath } from '../src/load.js';
import { example, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('adapters-v02');
after(() => rmSync(tmp, { recursive: true, force: true }));

describe('v0.2 真实科研数据接入适配器', () => {
  test('cleanInputPath 剥离 Windows 拖拽路径双引号与不可见字符', () => {
    assert.equal(cleanInputPath('  "D:\\data\\样点.xlsx"  '), 'D:\\data\\样点.xlsx');
    assert.equal(cleanInputPath("'/tmp/a.csv'"), '/tmp/a.csv');
    assert.equal(cleanInputPath('\uFEFFsamples.csv'), 'samples.csv');
  });

  test('parseCombinedCoord 支持 WKT / EWKT / 逗号 / DMS / 标签写法', () => {
    const ewkt = parseCombinedCoord('SRID=4326;POINT(120.625 31.3083)');
    assert.equal(ewkt.kind, 'pair');
    assert.equal(ewkt.srid, '4326');
    assert.equal(ewkt.lonRaw, '120.625');
    assert.equal(ewkt.latRaw, '31.3083');

    const wkt = parseCombinedCoord('POINT Z (118.7956 32.0712 12)');
    assert.equal(wkt.kind, 'pair');
    assert.equal(wkt.format, 'wkt');

    const dms = parseCombinedCoord('120°37′30″E, 31°18′30″N');
    assert.equal(dms.kind, 'pair');
    assert.equal(dms.format, 'delimited');

    const labeled = parseCombinedCoord('经度:116.404 纬度:39.915');
    assert.equal(labeled.kind, 'pair');
    assert.equal(labeled.format, 'labeled');
  });

  test('合并坐标列 CSV 自动拆解不阻断 + 产出 COMBINED_COORD_SPLIT', () => {
    const file = join(tmp, 'combined.csv');
    writeFileSync(
      file,
      '\uFEFFname,coord\n苏州,"120.625, 31.3083"\n南京,"POINT(118.7956 32.0712)"\n杭州,"120°08′E, 30°14′N"\n',
      'utf8',
    );
    const a = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(a.verdict, 'ready');
    assert.equal(a.stats.validRows, 3);
    assert.equal(a.mapping.combinedSplit, true);
    assert.equal(a.issueCounts.COMBINED_COORD_SPLIT, 1);
  });

  test('GPX 文件解析为 GeoJSON 管线并默认 WGS84', () => {
    const gpxPath = join(tmp, 'track.gpx');
    writeFileSync(
      gpxPath,
      `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="GeoDoctor">
  <wpt lat="31.3083" lon="120.625"><name>苏州金鸡湖</name></wpt>
  <wpt lat="32.0712" lon="118.7956"><name>南京玄武湖</name></wpt>
</gpx>`,
      'utf8',
    );
    const a = analyzeDataset(gpxPath);
    assert.equal(a.verdict, 'ready');
    assert.equal(a.input.format, 'gpx');
    assert.equal(a.stats.validRows, 2);
  });

  test('hypothesisPreview 导出三假设对照图层 hypotheses_compare.geojson', () => {
    const file = join(tmp, 'preview.csv');
    writeFileSync(file, '\uFEFFname,lon,lat\n苏州,120.625,31.3083\n南京,118.7956,32.0712\n', 'utf8');
    const outDir = join(tmp, 'hyp-out');
    const res = convertDataset(file, { hypothesisPreview: true, outDir });
    assert.equal(res.ok, true);
    assert.equal(res.reportPath, null);
    assert.equal(res.manifestPath, null);
    const geo = JSON.parse(readFileSync(res.outputs[0].path, 'utf8'));
    assert.equal(geo.features.length, 6);
    const hyps = [...new Set(geo.features.map((f) => f.properties.geodoctor_hypothesis))].sort();
    assert.deepEqual(hyps, ['bd09', 'gcj02', 'wgs84']);
  });

  test('真实 Shapefile（.zip）异步解析端到端通过（shpjs）', async () => {
    const a = await analyzeDatasetAsync(example('sample_points_shp.zip'));
    assert.equal(a.verdict, 'ready');
    assert.equal(a.input.format, 'shapefile');
    assert.equal(a.stats.validRows, 4);
  });
});
