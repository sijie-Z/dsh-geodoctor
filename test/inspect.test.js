import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CHINA_BBOX,
  analyzeDataset,
  insideChina,
  requireCrs,
  sortIssues,
  toPublicSummary,
  TOOL_NAME,
  TOOL_VERSION,
} from '../src/inspect.js';
import { GeodoctorError } from '../src/errors.js';
import { example, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('inspect');
after(() => rmSync(tmp, { recursive: true, force: true }));
const write = (name, content) => {
  const file = join(tmp, name);
  writeFileSync(file, content, 'utf8');
  return file;
};
const countCode = (result, code) => result.issues.filter((i) => i.code === code).length;
const expectCode = (code) => (error) => error instanceof GeodoctorError && error.code === code;

describe('analyzeDataset：脏数据 messy_field_samples.csv', () => {
  test('整体结论、统计与问题清单', () => {
    const r = analyzeDataset(example('messy_field_samples.csv'));
    assert.equal(r.tool, TOOL_NAME);
    assert.equal(r.version, TOOL_VERSION);
    assert.equal(r.verdict, 'needs_confirmation');
    assert.equal(r.mapping.kind, 'table');
    assert.equal(r.mapping.lon.name, '经度');
    assert.equal(r.mapping.lat.name, '纬度');
    assert.equal(r.mapping.label, '名称');
    assert.equal(r.mapping.swapped, false);
    assert.deepEqual(r.stats, {
      totalRows: 19,
      validRows: 14,
      errorRows: 5,
      dmsNormalized: 2,
      swappedFixed: false,
      lowPrecisionRows: 2,
      duplicateGroups: 1,
      duplicateRows: 3,
      outsideChinaRows: 1,
      spatialOutlierRows: 0,
      equalCoordRows: 0,
      centroidPlaceholderRows: 1,
      combinedSplitRows: 0,
      inChinaRows: 13,
      perRowCrsRows: 0,
      crsCounts: { unknown: 14 },
      region: 'china',
    });
    assert.equal(r.issueCounts.MISSING_COORD, 2);
    assert.equal(r.issueCounts.UNPARSEABLE_COORD, 1);
    assert.equal(r.issueCounts.ZERO_COORD, 1);
    assert.equal(r.issueCounts.OUT_OF_RANGE, 1);
    assert.equal(r.issueCounts.LOW_PRECISION, 1);
    assert.equal(r.issueCounts.DUP_POINT, 1);
    assert.equal(r.issueCounts.CRS_UNKNOWN, 1);
    assert.equal(r.issueCounts.OUTSIDE_CHINA, 1);
    assert.equal(r.issueCounts.DMS_NORMALIZED, 1);
    assert.equal(r.issueCounts.SWAPPED_LON_LAT, undefined);
    assert.deepEqual(r.excludedRows, [
      { row: 14, codes: ['MISSING_COORD'] },
      { row: 15, codes: ['MISSING_COORD'] },
      { row: 16, codes: ['UNPARSEABLE_COORD'] },
      { row: 17, codes: ['ZERO_COORD'] },
      { row: 18, codes: ['OUT_OF_RANGE'] },
    ]);
  });

  test('逐行记录：DMS 归一化、标签、错误原因与问题代码', () => {
    const r = analyzeDataset(example('messy_field_samples.csv'));
    const s01 = r.records[0];
    assert.equal(s01.row, 2);
    assert.equal(s01.label, '苏州金鸡湖');
    assert.equal(s01.status, 'valid');
    assert.equal(s01.dms, true);
    assert.ok(Math.abs(s01.lon - 120.625) < 1e-9);
    assert.ok(Math.abs(s01.lat - 31.308333333333334) < 1e-9);
    assert.ok(s01.codes.includes('DMS_NORMALIZED'));
    const s06 = r.records.find((x) => x.row === 7);
    assert.ok(s06.lowPrecision);
    assert.ok(s06.codes.includes('LOW_PRECISION'));
    const s15 = r.records.find((x) => x.row === 16);
    assert.equal(s15.status, 'error');
    assert.deepEqual(s15.codes, ['UNPARSEABLE_COORD']);
    assert.equal(s15.lon, null);
    const s14 = r.records.find((x) => x.row === 15);
    assert.equal(s14.lon, 120.55);
    assert.equal(s14.lat, null);
    const missing = r.issues.find((x) => x.code === 'MISSING_COORD' && x.row === 14);
    assert.match(missing.message, /经度为空；纬度为空/);
    const dupRow = r.records.find((x) => x.row === 12);
    assert.ok(dupRow.codes.includes('DUP_POINT'));
    const london = r.records.find((x) => x.row === 19);
    assert.ok(london.codes.includes('OUTSIDE_CHINA'));
    assert.equal(r.points.length, 14);
    assert.equal(r.points[0].status, 'fixed');
    assert.ok(r.points[0].title.includes('苏州金鸡湖'));
    assert.ok(r.points.filter((p) => p.status === 'fixed').length >= 2);
  });

  test('DMS 汇总示例与重复组说明', () => {
    const r = analyzeDataset(example('messy_field_samples.csv'));
    const dms = r.issues.find((i) => i.code === 'DMS_NORMALIZED');
    assert.match(dms.message, /2 行的度分秒坐标已归一化/);
    assert.ok(dms.message.includes('120.625000'));
    assert.deepEqual(dms.rows, [2, 5]);
    const dup = r.issues.find((i) => i.code === 'DUP_POINT');
    assert.match(dup.message, /1 组重复坐标（共 3 行）/);
    assert.deepEqual(dup.rows, [3, 12, 13]);
    const low = r.issues.find((i) => i.code === 'LOW_PRECISION');
    assert.deepEqual(low.rows, [7, 20]);
  });

  test('坐标系未知：假设位移表与要问用户的问题', () => {
    const r = analyzeDataset(example('messy_field_samples.csv'));
    assert.equal(r.crs.resolution, 'unknown');
    assert.deepEqual(r.crs.sources, ['unknown']);
    assert.equal(r.crs.hypotheses.length, 3);
    const [wgs, gcj, bd] = r.crs.hypotheses;
    assert.equal(wgs.from, 'wgs84');
    assert.equal(wgs.meanShiftMeters, 0);
    assert.equal(gcj.from, 'gcj02');
    assert.ok(gcj.meanShiftMeters > 300 && gcj.meanShiftMeters < 700, `gcj mean=${gcj.meanShiftMeters}`);
    assert.ok(gcj.maxShiftMeters > gcj.meanShiftMeters && gcj.maxShiftMeters < 900);
    assert.equal(bd.from, 'bd09');
    assert.ok(bd.meanShiftMeters > 900 && bd.meanShiftMeters < 1500, `bd mean=${bd.meanShiftMeters}`);
    assert.ok(bd.maxShiftMeters > 1300 && bd.maxShiftMeters < 1800);
    assert.ok(gcj.note.includes('高德'));
    assert.match(r.crs.questionForUser, /WGS84/);
    assert.match(r.crs.questionForUser, /GCJ-02/);
    assert.match(r.crs.questionForUser, /BD-09/);
    assert.equal(countCode(r, 'CRS_UNKNOWN'), 1);
  });

  test('显式 from 之后结论为 ready，来源确定为该坐标系', () => {
    const r = analyzeDataset(example('messy_field_samples.csv'), { from: 'wgs84' });
    assert.equal(r.verdict, 'ready');
    assert.equal(r.crs.resolution, 'explicit');
    assert.deepEqual(r.crs.sources, ['wgs84']);
    assert.deepEqual(r.crs.hypotheses, []);
    assert.equal(r.crs.questionForUser, null);
    assert.equal(countCode(r, 'CRS_UNKNOWN'), 0);
    assert.equal(r.stats.crsCounts.wgs84, 14);
  });

  test('region 选项：china 强制提醒、global 关闭提醒', () => {
    const china = analyzeDataset(example('messy_field_samples.csv'), { from: 'wgs84', region: 'china' });
    assert.equal(china.stats.region, 'china');
    assert.equal(countCode(china, 'OUTSIDE_CHINA'), 1);
    const global = analyzeDataset(example('messy_field_samples.csv'), { from: 'wgs84', region: 'global' });
    assert.equal(global.stats.region, 'global');
    assert.equal(countCode(global, 'OUTSIDE_CHINA'), 0);
    assert.equal(global.stats.outsideChinaRows, 0);
  });

  test('只有境外点的数据在 auto 模式下不触发中国范围提醒', () => {
    const file = write('europe.csv', 'name,lon,lat\nParis,2.3522,48.8566\nBerlin,13.405,52.52\nLondon,-0.1276,51.5072\n');
    const r = analyzeDataset(file);
    assert.equal(r.stats.region, 'global');
    assert.equal(countCode(r, 'OUTSIDE_CHINA'), 0);
    assert.equal(r.stats.validRows, 3);
    const forced = analyzeDataset(file, { region: 'china' });
    assert.equal(forced.stats.region, 'china');
    const issue = forced.issues.find((i) => i.code === 'OUTSIDE_CHINA');
    assert.match(issue.message, /全部 3 个点都落在中国大致范围/);
    // 境外点：WGS84 与 GCJ-02 假设的相对位移为 0；BD-09 公开公式不区分境内外，仍会给出数值
    const byFrom = Object.fromEntries(r.crs.hypotheses.map((h) => [h.from, h]));
    assert.equal(byFrom.wgs84.meanShiftMeters, 0);
    assert.equal(byFrom.gcj02.meanShiftMeters, 0);
  });
});

describe('反序检测', () => {
  test('整表反序：自动交换 + 证据 + ready', () => {
    const r = analyzeDataset(example('swapped_columns.csv'), { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, true);
    assert.equal(r.mapping.swapped, true);
    assert.equal(r.verdict, 'ready');
    assert.equal(r.stats.validRows, 5);
    assert.ok(Math.abs(r.records[0].lon - 120.625) < 1e-9);
    assert.ok(Math.abs(r.records[0].lat - 31.3083) < 1e-9);
    assert.equal(r.records[0].swapped, true);
    const issue = r.issues.find((i) => i.code === 'SWAPPED_LON_LAT');
    assert.match(issue.message, /若交换经\/纬列：5\/5 个数值组合法/);
    assert.ok(r.points.every((p) => p.status === 'fixed'));
  });

  test('单行纬度越界不会被误判为整表反序（回归）', () => {
    const file = write('onebad.csv', '名称,经度,纬度\nX,116.4,95.2\nY,120.6,31.3\nZ,118.8,32.1\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, false);
    assert.equal(countCode(r, 'SWAPPED_LON_LAT'), 0);
    assert.equal(countCode(r, 'OUT_OF_RANGE'), 1);
    assert.equal(r.stats.validRows, 2);
  });

  test('方向字母是最强证据（N/S 出现在经度列）', () => {
    const file = write('dirhint.csv', '名称,lon,lat\nA,39°54′N,116°23′E\nB,31°18′N,120°37′E\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, true);
    const issue = r.issues.find((i) => i.code === 'SWAPPED_LON_LAT');
    assert.match(issue.message, /N\/S（纬度方向）标记/);
    assert.ok(Math.abs(r.records[0].lon - (116 + 23 / 60)) < 1e-9);
    assert.ok(Math.abs(r.records[0].lat - (39 + 54 / 60)) < 1e-9);
    assert.equal(r.records[0].dms, true);
  });

  test('高纬度数据集与中国范围启发式不冲突（防误判）', () => {
    const arctic = write('arctic.csv', 'name,lon,lat\nA,20.0,75.0\nB,25.0,78.0\nC,30.0,80.0\n');
    const r = analyzeDataset(arctic, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, false);
    assert.equal(r.stats.validRows, 3);
    const europe = write('europe2.csv', 'name,lon,lat\nA,10.0,50.0\nB,20.0,48.0\nC,5.0,45.0\n');
    assert.equal(analyzeDataset(europe, { from: 'wgs84' }).stats.swappedFixed, false);
  });
});

describe('坐标系解析：显式 / 逐行 / 线索 / 投影', () => {
  test('高德 POI XLSX：逐行坐标系列（per-row），结论 ready', () => {
    const r = analyzeDataset(example('amap_poi_gcj02.xlsx'));
    assert.equal(r.verdict, 'ready');
    assert.equal(r.crs.resolution, 'per-row');
    assert.equal(r.crs.perRow, true);
    assert.deepEqual(r.crs.sources, ['gcj02']);
    assert.equal(r.stats.crsCounts.gcj02, 10);
    assert.equal(r.stats.perRowCrsRows, 10);
    assert.equal(r.stats.validRows, 10);
    assert.ok(r.records.every((x) => x.sourceCrs === 'gcj02'));
    assert.equal(r.mapping.crsColumn, '坐标系');
  });

  test('混合来源 5 种坐标系：按行解析', () => {
    const r = analyzeDataset(example('mixed_sources.csv'));
    assert.equal(r.verdict, 'ready');
    assert.equal(r.crs.resolution, 'per-row');
    assert.deepEqual(r.crs.sources, ['bd09', 'cgcs2000', 'epsg3857', 'gcj02', 'wgs84']);
    assert.deepEqual(r.stats.crsCounts, { wgs84: 2, gcj02: 2, bd09: 2, cgcs2000: 1, epsg3857: 1 });
    assert.equal(r.stats.validRows, 8);
    assert.equal(r.stats.errorRows, 0);
    assert.equal(r.records[7].sourceCrs, 'epsg3857');
    assert.ok(Math.abs(r.records[7].lon) > 1000, 'EPSG:3857 行保留米制数值');
    // 地图点位统一换成 WGS84（投影行被换算回经纬度）
    assert.ok(Math.abs(r.points[7].lon - 114.41) < 1e-5);
    assert.ok(Math.abs(r.points[7].lat - 30.55) < 1e-5);
  });

  test('文件名线索：baidu_poi_bd09.csv → hint(bd09) + CRS_INFERRED + ready', () => {
    const r = analyzeDataset(example('baidu_poi_bd09.csv'));
    assert.equal(r.verdict, 'ready');
    assert.equal(r.crs.resolution, 'hint');
    assert.equal(r.crs.headerHint, 'bd09');
    assert.ok(r.crs.hintEvidence.includes('baidu'));
    const issue = r.issues.find((i) => i.code === 'CRS_INFERRED');
    assert.match(issue.message, /推断为 BD-09/);
    assert.deepEqual(r.crs.sources, ['bd09']);
    assert.equal(r.stats.validRows, 6);
  });

  test('表头线索：经度_GCJ02 / 纬度_GCJ02', () => {
    const file = write('header_hint.csv', '名称,经度_GCJ02,纬度_GCJ02\n甲,120.6,31.3\n乙,118.8,32.1\n');
    const r = analyzeDataset(file);
    assert.equal(r.verdict, 'ready');
    assert.equal(r.crs.resolution, 'hint');
    assert.equal(r.crs.headerHint, 'gcj02');
    assert.equal(r.stats.crsCounts.gcj02, 2);
    assert.equal(countCode(r, 'CRS_INFERRED'), 1);
  });

  test('坐标系列里的未知取值：提醒并回退到显式 from / 待确认', () => {
    const file = write('badcrs.csv', '名称,经度,纬度,坐标系\n甲,120.6,31.3,高德\n乙,118.8,32.1,未知系统\n丙,116.4,39.9,\n');
    const noFrom = analyzeDataset(file);
    assert.equal(noFrom.verdict, 'needs_confirmation');
    assert.equal(noFrom.crs.resolution, 'per-row');
    assert.equal(countCode(noFrom, 'CRS_VALUE_UNRECOGNIZED'), 1);
    assert.equal(countCode(noFrom, 'CRS_UNKNOWN'), 1);
    assert.equal(noFrom.records[0].sourceCrs, 'gcj02');
    assert.equal(noFrom.records[1].sourceCrs, null);

    const withFrom = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(withFrom.verdict, 'ready');
    assert.equal(withFrom.records[0].sourceCrs, 'gcj02');
    assert.equal(withFrom.records[1].sourceCrs, 'wgs84');
    assert.equal(withFrom.records[2].sourceCrs, 'wgs84');
    assert.equal(withFrom.stats.perRowCrsRows, 1);
  });

  test('投影坐标（无文件名线索）：blocked + PROJECTED_COORDS + 处理建议', () => {
    const r = analyzeDataset(example('projected_points.csv'));
    assert.equal(r.verdict, 'blocked');
    const issue = r.issues.find((i) => i.code === 'PROJECTED_COORDS');
    assert.ok(issue);
    assert.match(issue.message, /from=epsg3857/);
    assert.equal(r.stats.validRows, 0);
  });

  test('投影坐标 + 显式 from=epsg3857：ready', () => {
    const r = analyzeDataset(example('projected_points.csv'), { from: 'epsg3857' });
    assert.equal(r.verdict, 'ready');
    assert.equal(r.crs.resolution, 'explicit');
    assert.equal(r.stats.validRows, 4);
    assert.equal(countCode(r, 'PROJECTED_COORDS'), 0);
    assert.equal(r.crs.sources[0], 'epsg3857');
  });

  test('文件名含 webmercator 时按线索识别为 epsg3857', () => {
    const r = analyzeDataset(example('projected_webmercator.csv'));
    assert.equal(r.verdict, 'ready');
    assert.equal(r.crs.resolution, 'hint');
    assert.equal(r.crs.headerHint, 'epsg3857');
    assert.equal(r.stats.validRows, 4);
  });

  test('含带号高斯-克吕格坐标自动反算质心并进入 needs_confirmation；无带号坐标仍 blocked', () => {
    const gkZoned = write('gk.csv', 'name,x,y\nA,38500000,3450000\nB,38510000,3451000\n');
    const r = analyzeDataset(gkZoned);
    assert.equal(r.verdict, 'needs_confirmation');
    assert.equal(r.crs.projectedHint.suggestedCrs, 'epsg:4526');
    assert.ok(Number.isFinite(r.crs.projectedHint.centroidLon));
    assert.ok(Number.isFinite(r.crs.projectedHint.centroidLat));

    const gkNoPrefix = write('gk_noprefix.csv', 'name,x,y\nA,500000,3450000\nB,510000,3451000\n');
    const r2 = analyzeDataset(gkNoPrefix);
    assert.equal(r2.verdict, 'blocked');
    assert.equal(r2.issueCounts.PROJECTED_COORDS, 1);
    assert.match(r2.issues.find((i) => i.code === 'PROJECTED_COORDS').message, /无带号|高斯-克吕格/);
  });

  test('invalid from 抛 INVALID_CRS；requireCrs 校验', () => {
    assert.throws(() => analyzeDataset(example('clean_points.csv'), { from: 'nope-xyz' }), expectCode('INVALID_CRS'));
    assert.equal(requireCrs('高德', '来源坐标系'), 'gcj02');
    assert.throws(() => requireCrs('nope', '目标坐标系'), expectCode('INVALID_CRS'));
  });
});

describe('其它数据形态', () => {
  test('论文附录度分秒：5 行全部归一化且无错误', () => {
    const r = analyzeDataset(example('paper_appendix_dms.csv'), { from: 'wgs84' });
    assert.equal(r.verdict, 'ready');
    assert.equal(r.stats.dmsNormalized, 5);
    assert.equal(r.stats.errorRows, 0);
    assert.equal(r.stats.lowPrecisionRows, 0);
    assert.ok(r.records.every((x) => x.dms && x.codes.includes('DMS_NORMALIZED')));
    // 0.1″ 的写法带来约 3e-5° 的量化误差，属正常范围
    assert.ok(Math.abs(r.records[0].lon - 120.625) < 1e-6);
    assert.ok(Math.abs(r.records[0].lat - 31.308333) < 5e-5);
  });

  test('无表头两列 CSV 按位置识别；三列数值 CSV 拒绝并给提示', () => {
    const ok = analyzeDataset(write('pos.csv', '120.625,31.3083\n118.7956,32.0712\n'), { from: 'wgs84' });
    assert.equal(ok.verdict, 'ready');
    assert.equal(ok.stats.validRows, 2);
    assert.equal(ok.mapping.lon.source, 'positional');
    const three = write('three.csv', '1,2,3\n4,5,6\n');
    assert.throws(() => analyzeDataset(three), expectCode('NO_POINT_COLUMNS'));
  });

  test('全空坐标行、全无效行导致 blocked', () => {
    const file = write('allbad.csv', '名称,经度,纬度\nA,,\nB,foo,bar\n');
    const r = analyzeDataset(file);
    assert.equal(r.verdict, 'blocked');
    assert.equal(r.stats.validRows, 0);
    assert.equal(countCode(r, 'MISSING_COORD'), 1);
    assert.equal(countCode(r, 'UNPARSEABLE_COORD'), 1);
  });

  test('GeoJSON：默认 WGS84、要素统计、点位', () => {
    const r = analyzeDataset(example('sample_points.geojson'));
    assert.equal(r.verdict, 'ready');
    assert.equal(r.crs.resolution, 'geojson');
    assert.equal(countCode(r, 'CRS_DEFAULT'), 1);
    assert.equal(r.stats.totalRows, 10);
    assert.equal(r.stats.validRows, 10);
    assert.equal(r.stats.errorRows, 0);
    assert.equal(r.mapping.kind, 'geojson');
    assert.equal(r.mapping.featureCount, 10);
    assert.deepEqual(r.mapping.geometryTypes, ['Point']);
    assert.equal(r.points.length, 10);
    assert.equal(r.points[0].label, '苏州金鸡湖');
    assert.equal(r.records[0].sourceCrs, 'wgs84');
  });

  test('GeoJSON：不支持的坐标系 → blocked；显式 from 可覆盖', () => {
    const fc = {
      type: 'FeatureCollection',
      crs: { type: 'name', properties: { name: 'EPSG:2436' } },
      features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [120.6, 31.3] } }],
    };
    const file = write('unsupported.geojson', JSON.stringify(fc));
    const r = analyzeDataset(file);
    assert.equal(r.verdict, 'blocked');
    assert.equal(countCode(r, 'UNSUPPORTED_CRS'), 1);
    const fixed = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(fixed.verdict, 'ready');
    assert.equal(fixed.stats.validRows, 1);
  });

  test('GeoJSON：越界 / 零坐标 / 空要素 / 投影 / 境外提醒', () => {
    const fc = {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: { name: 'ok' }, geometry: { type: 'Point', coordinates: [120.6, 31.3] } },
        { type: 'Feature', properties: { name: 'range' }, geometry: { type: 'Point', coordinates: [120.6, 95.2] } },
        { type: 'Feature', properties: { name: 'zero' }, geometry: { type: 'Point', coordinates: [0, 0] } },
        { type: 'Feature', properties: { name: 'line' }, geometry: { type: 'LineString', coordinates: [[120.6, 31.3], [121.0, 31.5]] } },
      ],
    };
    const r = analyzeDataset(write('mixed.geojson', JSON.stringify(fc)));
    assert.equal(r.verdict, 'ready');
    // GeoJSON 以坐标位置为记录粒度：1 + 1 + 1 + 2 = 5 个位置；要素数单独记在 featureCount
    assert.equal(r.stats.totalRows, 5);
    assert.equal(r.stats.validRows, 3);
    assert.equal(r.stats.errorRows, 2);
    assert.equal(r.stats.featureCount, 4);
    assert.equal(countCode(r, 'OUT_OF_RANGE'), 1);
    assert.equal(countCode(r, 'ZERO_COORD'), 1);
    assert.deepEqual(r.excludedRows.map((e) => e.row), [2, 3]);
    assert.equal(r.records.length, 5);

    const empty = analyzeDataset(write('empty.geojson', JSON.stringify({ type: 'FeatureCollection', features: [] })));
    assert.equal(empty.verdict, 'blocked');
    assert.equal(countCode(empty, 'NO_VALID_ROWS'), 1);

    const merc = analyzeDataset(write('merc.geojson', JSON.stringify({
      type: 'FeatureCollection',
      crs: { type: 'name', properties: { name: 'EPSG:3857' } },
      features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [13427913.577, 3672852.826] } }],
    })));
    assert.equal(merc.verdict, 'ready');
    assert.equal(merc.records[0].sourceCrs, 'epsg3857');
    assert.ok(Math.abs(merc.points[0].lon - 120.625) < 1e-4);
    const mercBad = analyzeDataset(write('merc_bad.geojson', JSON.stringify({
      type: 'FeatureCollection',
      crs: { type: 'name', properties: { name: 'EPSG:3857' } },
      features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [3e7, 0] } }],
    })));
    assert.equal(mercBad.stats.validRows, 0);
    assert.equal(countCode(mercBad, 'OUT_OF_RANGE'), 1);

    const outside = analyzeDataset(write('outside.geojson', JSON.stringify({
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [120.6, 31.3] } },
        { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [120.7, 31.2] } },
        { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [120.8, 31.1] } },
        { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [-0.1276, 51.5072] } },
      ],
    }), { region: 'auto' }));
    assert.equal(outside.stats.outsideChinaRows, 1);
    assert.equal(countCode(outside, 'OUTSIDE_CHINA'), 1);
    assert.ok(outside.records[3].codes.includes('OUTSIDE_CHINA'));
  });
});

describe('toPublicSummary / sortIssues', () => {
  test('摘要结构、严重级别排序、截断与下一步', () => {
    const analysis = analyzeDataset(example('messy_field_samples.csv'));
    const summary = toPublicSummary(analysis, { maxIssues: 4 });
    assert.equal(summary.verdict, 'needs_confirmation');
    assert.equal(summary.issues.length, 4);
    assert.equal(summary.issuesTruncated, true);
    assert.ok(summary.issues.every((i) => i.severity === 'error'), 'error 级问题排在前面');
    assert.equal(summary.records, undefined);
    assert.ok(Array.isArray(summary.nextSteps));
    assert.match(summary.nextSteps[0], /questionForUser/);
    assert.ok(summary.nextSteps.some((s) => s.includes('geodoctor_convert')));
    assert.equal(summary.excludedRows.length, 5);
    assert.equal(summary.excludedRowsTruncated, false);
    assert.deepEqual(Object.keys(summary.issueCounts).sort(), [...new Set(Object.keys(summary.issueCounts))].sort());
  });

  test('ready / blocked 的 nextSteps 不同', () => {
    const ready = toPublicSummary(analyzeDataset(example('amap_poi_gcj02.xlsx')));
    assert.ok(ready.nextSteps[0].includes('geodoctor_convert'));
    const blocked = toPublicSummary(analyzeDataset(example('projected_points.csv')));
    assert.ok(blocked.nextSteps[0].includes('epsg3857') || blocked.nextSteps[0].includes('阻断'));
    const withErrors = toPublicSummary(analyzeDataset(example('messy_field_samples.csv'), { from: 'wgs84' }));
    assert.ok(withErrors.nextSteps.some((s) => s.includes('剔除')));
  });

  test('sortIssues 保持同级原顺序', () => {
    const sorted = sortIssues([
      { code: 'A', severity: 'info' },
      { code: 'B', severity: 'warning' },
      { code: 'C', severity: 'error' },
      { code: 'D', severity: 'warning' },
      { code: 'E', severity: 'error' },
    ]);
    assert.deepEqual(sorted.map((i) => i.code), ['C', 'E', 'B', 'D', 'A']);
  });

  test('insideChina 与 CHINA_BBOX 常量', () => {
    assert.equal(insideChina(120, 30), true);
    assert.equal(insideChina(73, 3), true);
    assert.equal(insideChina(136, 54), true);
    assert.equal(insideChina(72.9, 30), false);
    assert.equal(insideChina(120, 54.1), false);
    assert.deepEqual(CHINA_BBOX, { minLon: 73, maxLon: 136, minLat: 3, maxLat: 54 });
  });
});
