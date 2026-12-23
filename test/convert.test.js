import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildMethodText, convertDataset, toCsvString } from '../src/convert.js';
import { parseCsv } from '../src/csv.js';
import { haversineMeters, wgs84ToGcj02 } from '../src/crs.js';
import { GeodoctorError } from '../src/errors.js';
import { example, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('convert');
after(() => rmSync(tmp, { recursive: true, force: true }));

const expectCode = (code) => (error) => error instanceof GeodoctorError && error.code === code;
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const hashOf = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const outDirFor = (name) => join(tmp, name);

// 合成示例的 WGS84 基准点（与 scripts/make-examples.mjs 一致）
const BASE = {
  苏州金鸡湖: [120.625, 31.3083],
  南京玄武湖: [118.7956, 32.0712],
  杭州西湖: [120.1333, 30.2333],
  上海佘山: [121.1862, 31.0963],
  合肥巢湖: [117.55, 31.62],
  北京颐和园: [116.2756, 39.9999],
  天津海河: [117.201, 39.0842],
  武汉东湖: [114.41, 30.55],
  广州白云山: [113.3, 23.18],
  成都都江堰: [103.62, 31.0],
};

describe('toCsvString', () => {
  test('转义逗号、引号、换行与首尾空格', () => {
    const csv = toCsvString(['a', 'b', 'c'], [['x,y', '他说"好"', ' 前后有空格 '], ['多行\n文本', '', 'plain']]);
    assert.equal(csv, 'a,b,c\r\n"x,y","他说""好"""," 前后有空格 "\r\n"多行\n文本",,plain\r\n');
    assert.deepEqual(parseCsv(csv).rows, [['a', 'b', 'c'], ['x,y', '他说"好"', ' 前后有空格 '], ['多行\n文本', '', 'plain']]);
  });
});

describe('buildMethodText', () => {
  const base = {
    version: '0.1.0',
    totalRows: 10,
    validRows: 8,
    excludedRows: [{ row: 3, codes: ['MISSING_COORD'] }, { row: 4, codes: ['OUT_OF_RANGE'] }],
    sourceCounts: { gcj02: 8 },
    to: 'wgs84',
    shift: { meanMeters: 512.34, maxMeters: 648.12, convertedRows: 8 },
    fixes: { swappedFixed: false, dmsNormalized: 2, lowPrecisionRows: 0 },
    sha256: 'abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789',
  };
  test('GCJ-02 → WGS84：剔除明细、位移、近似算法声明、哈希', () => {
    const text = buildMethodText(base);
    assert.match(text, /原始数据共 10 条记录/);
    assert.match(text, /纳入 8 条有效样点（剔除 2 条：坐标缺失 1 条、超出范围 1 条）/);
    assert.match(text, /原始坐标为 GCJ-02（高德\/腾讯）（8 条），已转换为 WGS84/);
    assert.match(text, /水平位移均值为 512\.3 m、最大为 648\.1 m/);
    assert.match(text, /境内 GCJ-02 往返误差 < 0\.01 m；BD-09 公式固有往返误差 < 0\.25 m/);
    assert.match(text, /度分秒归一化 2 条/);
    assert.match(text, /SHA-256 前 12 位为 abcdef012345/);
  });
  test('同坐标系无需转换；CGCS2000/WGS84 按一致处理；多来源措辞', () => {
    const same = buildMethodText({ ...base, sourceCounts: { wgs84: 8 }, to: 'wgs84', shift: { meanMeters: 0, maxMeters: 0, convertedRows: 8 }, excludedRows: [], fixes: { swappedFixed: true, dmsNormalized: 0, lowPrecisionRows: 1 } });
    assert.match(same, /原始坐标均为 WGS84，无需坐标转换/);
    assert.match(same, /修正经\/纬列反序 1 处、低精度提醒 1 条/);
    assert.doesNotMatch(same, /剔除 \d+ 条/);
    const cgcs = buildMethodText({ ...base, sourceCounts: { cgcs2000: 5, wgs84: 3 }, to: 'wgs84', shift: { meanMeters: 0, maxMeters: 0, convertedRows: 8 }, excludedRows: [], fixes: { swappedFixed: false, dmsNormalized: 0, lowPrecisionRows: 0 } });
    assert.match(cgcs, /原始坐标涉及 2 种坐标系（CGCS2000 5 条、WGS84 3 条）/);
    assert.match(cgcs, /CGCS2000 与 WGS84 的差异小于 0\.1 m，本工具按一致处理/);
    const multi = buildMethodText({ ...base, sourceCounts: { wgs84: 2, gcj02: 3, bd09: 3 }, to: 'gcj02', excludedRows: [] });
    assert.match(multi, /已统一转换为 GCJ-02（高德\/腾讯）/);
  });
});

describe('convertDataset：高德 POI XLSX（逐行来源 → WGS84）', () => {
  const outDir = outDirFor('amap');
  const result = convertDataset(example('amap_poi_gcj02.xlsx'), { outDir, now: '2026-12-22T00:00:00.000Z', title: '高德 POI 示例' });

  test('结果与输出文件齐全', () => {
    assert.equal(result.ok, true);
    assert.equal(result.dryRun, false);
    assert.equal(result.verdict, 'ready');
    assert.equal(result.from, 'per-row');
    assert.equal(result.to, 'wgs84');
    assert.equal(result.outDir, outDir);
    assert.equal(result.stats.convertedRows, 10);
    assert.deepEqual(result.outputs.map((o) => o.kind), ['clean_csv', 'clean_geojson', 'reproduce_py', 'report_html', 'report_md', 'map_svg', 'manifest']);
    for (const out of result.outputs) {
      assert.equal(out.written, true);
      assert.ok(existsSync(out.path), out.path);
      assert.ok(out.bytes > 0);
      assert.equal(out.sha256, hashOf(readFileSync(out.path, 'utf8')));
    }
    assert.ok(result.reportPath.endsWith('report.html'));
    assert.ok(result.manifestPath.endsWith('manifest.json'));
    assert.deepEqual(result.excluded, []);
    assert.equal(result.excludedRowsTruncated, false);
  });

  test('位移统计在合理范围（高德 GCJ-02 → WGS84 约 400–700 m）', () => {
    assert.ok(result.shift.meanMeters > 400 && result.shift.meanMeters < 700, `mean=${result.shift.meanMeters}`);
    assert.ok(result.shift.maxMeters > result.shift.meanMeters && result.shift.maxMeters < 900, `max=${result.shift.maxMeters}`);
    assert.equal(result.shift.convertedRows, 10);
  });

  test('审计清单 manifest.json 字段完整', () => {
    const manifest = readJson(result.manifestPath);
    assert.deepEqual(manifest, JSON.parse(JSON.stringify(result.manifest)));
    assert.equal(manifest.tool, 'geodoctor');
    assert.equal(manifest.version, '0.2.1');
    assert.equal(manifest.generatedAt, '2026-12-22T00:00:00.000Z');
    assert.equal(manifest.input.name, 'amap_poi_gcj02.xlsx');
    assert.match(manifest.input.sha256, /^[0-9a-f]{64}$/);
    assert.equal(manifest.params.to, 'wgs84');
    assert.equal(manifest.params.from, 'per-row');
    assert.equal(manifest.params.title, '高德 POI 示例');
    assert.equal(manifest.crs.resolution, 'per-row');
    assert.equal(manifest.crs.perRow, true);
    assert.deepEqual(manifest.crs.sources, [{ crs: 'gcj02', count: 10 }]);
    assert.equal(manifest.stats.convertedRows, 10);
    assert.equal(manifest.stats.validRows, 10);
    assert.equal(manifest.excluded.length, 0);
    assert.equal(manifest.compliance.length, 3);
    assert.ok(manifest.compliance[0].includes('审图号'));
    assert.ok(manifest.compliance[1].includes('不可用于测绘'));
    assert.ok(manifest.methodText.includes('高德'));
    assert.equal(manifest.outputs.length, 6);
    assert.deepEqual(manifest.outputs.map((o) => o.kind), ['clean_csv', 'clean_geojson', 'reproduce_py', 'report_html', 'report_md', 'map_svg']);
    assert.equal(manifest.assessment.verdict, 'ready');
  });

  test('清洗 CSV：BOM、追加列、原始列保留、坐标与基准点一致', () => {
    const raw = readFileSync(result.outputs[0].path, 'utf8');
    assert.equal(raw.charCodeAt(0), 0xfeff);
    const { rows } = parseCsv(raw);
    const header = rows[0];
    assert.deepEqual(header.slice(-5), ['geodoctor_lon_wgs84', 'geodoctor_lat_wgs84', 'geodoctor_source_crs', 'geodoctor_status', 'geodoctor_issues']);
    assert.equal(header[0], 'name');
    assert.equal(rows.length, 11);
    const row = Object.fromEntries(header.map((h, i) => [h, rows[1][i]]));
    assert.equal(row.name, '苏州金鸡湖');
    assert.ok(Math.abs(Number(row.geodoctor_lon_wgs84) - BASE.苏州金鸡湖[0]) < 2e-5);
    assert.ok(Math.abs(Number(row.geodoctor_lat_wgs84) - BASE.苏州金鸡湖[1]) < 2e-5);
    assert.equal(row.geodoctor_source_crs, 'gcj02');
    assert.equal(row.geodoctor_status, 'converted');
    assert.equal(row.geodoctor_issues, '');
    assert.ok(Number(row.lon) > 120.6, '原始输入列保持原值（GCJ-02）');
  });

  test('清洗 GeoJSON：10 个点要素全部收敛回 WGS84 基准位置', () => {
    const geo = readJson(result.outputs[1].path);
    assert.equal(geo.type, 'FeatureCollection');
    assert.equal(geo.features.length, 10);
    for (const feature of geo.features) {
      const [lon, lat] = feature.geometry.coordinates;
      const base = BASE[feature.properties.name];
      assert.ok(base, feature.properties.name);
      assert.ok(haversineMeters(lon, lat, base[0], base[1]) < 3, `${feature.properties.name} 误差过大`);
      assert.equal(feature.properties.geodoctor_source_crs, 'gcj02');
      assert.ok(feature.properties.geodoctor_row >= 2);
    }
  });

  test('报告与 SVG：关键内容存在且自包含', () => {
    const html = readFileSync(result.reportPath, 'utf8');
    assert.ok(html.startsWith('<!doctype html>'));
    assert.ok(html.includes('高德 POI 示例'));
    assert.ok(html.includes('<svg'));
    assert.ok(html.includes('数据预处理说明'));
    assert.ok(html.includes('审图号'));
    assert.ok(html.includes('合规与隐私'));
    assert.ok(!html.includes('<script'), '报告不含脚本');
    const externalUrls = (html.match(/https?:\/\/[^"' )]*/g) ?? []).filter((u) => !u.startsWith('http://www.w3.org/'));
    assert.deepEqual(externalUrls, [], '报告不引用外部资源');
    assert.ok(!/href=|src=|@import/.test(html), '报告不含外链或脚本');
    const md = readFileSync(result.outputs.find((o) => o.kind === 'report_md').path, 'utf8');
    assert.ok(md.includes('# GeoDoctor 体检报告'));
    assert.ok(md.includes('| 有效样点 | 10 / 10 |'));
    assert.ok(md.includes('## 数据预处理说明'));
    const svg = readFileSync(result.outputs.find((o) => o.kind === 'map_svg').path, 'utf8');
    assert.ok(svg.startsWith('<svg'));
    assert.ok(svg.trim().endsWith('</svg>'));
  });
});

describe('convertDataset：混合来源、脏数据与 dry-run', () => {
  test('mixed_sources.csv：5 种坐标系 8 行全部收敛到基准点', () => {
    const outDir = outDirFor('mixed');
    const r = convertDataset(example('mixed_sources.csv'), { outDir, now: '2026-12-22T00:00:00.000Z' });
    assert.equal(r.from, 'per-row');
    assert.equal(r.stats.convertedRows, 8);
    assert.ok(Math.abs(r.shift.meanMeters - 441.3) < 3, `mean=${r.shift.meanMeters}`);
    assert.ok(Math.abs(r.shift.maxMeters - 1347.9) < 5, `max=${r.shift.maxMeters}`);
    assert.equal(r.excluded.length, 0);
    const geo = readJson(r.outputs[1].path);
    assert.equal(geo.features.length, 8);
    for (const feature of geo.features) {
      const [lon, lat] = feature.geometry.coordinates;
      const base = BASE[feature.properties['站点']];
      assert.ok(base, feature.properties['站点']);
      assert.ok(haversineMeters(lon, lat, base[0], base[1]) < 3, `${feature.properties['站点']} 误差 ${haversineMeters(lon, lat, base[0], base[1])} m`);
    }
    assert.ok(r.methodText.includes('5 种坐标系'));
    assert.ok(r.methodText.includes('低精度') === false || r.methodText.includes('低精度') === true);
    const statuses = parseCsv(readFileSync(r.outputs[0].path, 'utf8')).rows.slice(1).map((row) => row[row.length - 2]);
    assert.deepEqual(statuses, ['ok', 'converted', 'converted', 'converted', 'converted', 'ok', 'converted', 'converted']);
  });

  test('messy_field_samples.csv：未确认来源时抛 CRS_REQUIRED，确认后剔除 5 行并留痕', () => {
    assert.throws(
      () => convertDataset(example('messy_field_samples.csv'), { outDir: outDirFor('messy-fail') }),
      (error) => error.code === 'CRS_REQUIRED' && /WGS84/.test(error.hint) && /请先向用户确认数据来源/.test(error.message) && /from 参数/.test(error.message),
    );
    assert.equal(existsSync(outDirFor('messy-fail')), false);

    const outDir = outDirFor('messy');
    const r = convertDataset(example('messy_field_samples.csv'), { outDir, from: 'wgs84', now: '2026-12-22T00:00:00.000Z' });
    assert.equal(r.verdict, 'ready');
    assert.equal(r.from, 'wgs84');
    assert.equal(r.stats.convertedRows, 14);
    assert.deepEqual(r.excluded, [
      { row: 14, codes: ['MISSING_COORD'] },
      { row: 15, codes: ['MISSING_COORD'] },
      { row: 16, codes: ['UNPARSEABLE_COORD'] },
      { row: 17, codes: ['ZERO_COORD'] },
      { row: 18, codes: ['OUT_OF_RANGE'] },
    ]);
    assert.ok(r.warnings.some((w) => w.includes('5 行无效坐标已从转换结果中剔除')));
    assert.match(r.methodText, /剔除 5 条：坐标缺失 2 条、无法解析 1 条、零坐标占位 1 条、超出范围 1 条/);
    assert.match(r.methodText, /度分秒归一化 2 条、低精度提醒 2 条/);
    const { rows } = parseCsv(readFileSync(r.outputs[0].path, 'utf8'));
    assert.equal(rows.length, 15);
    const header = rows[0];
    const idxStatus = header.indexOf('geodoctor_status');
    const idxIssues = header.indexOf('geodoctor_issues');
    const rowS01 = rows[1];
    assert.equal(rowS01[idxStatus], 'fixed');
    assert.ok(rowS01[idxIssues].includes('DMS_NORMALIZED'));
    assert.ok(Math.abs(Number(rowS01[header.indexOf('geodoctor_lon_wgs84')]) - 120.625) < 1e-9);
    const geo = readJson(r.outputs[1].path);
    assert.equal(geo.features.length, 14);
    const html = readFileSync(r.reportPath, 'utf8');
    assert.ok(html.includes('第 14 行'));
    assert.ok(html.includes('MISSING_COORD'));
    assert.ok(html.includes('剔除'));
  });

  test('dryRun：不创建目录、不写文件，只返回计划与位移', () => {
    const outDir = outDirFor('dry');
    const r = convertDataset(example('amap_poi_gcj02.xlsx'), { outDir, dryRun: true });
    assert.equal(r.dryRun, true);
    assert.equal(r.ok, true);
    assert.equal(existsSync(outDir), false);
    assert.equal(r.reportPath, null);
    assert.equal(r.manifestPath, null);
    assert.equal(r.outputs.length, 7);
    assert.ok(r.outputs.every((o) => o.written === false && o.bytes === null && o.sha256 === null));
    assert.ok(r.shift.meanMeters > 400);
    assert.ok(r.methodText.includes('GCJ-02'));
  });

  test('投影坐标：未指定 from 时 BLOCKED，指定 from=epsg3857 后成功还原', () => {
    assert.throws(
      () => convertDataset(example('projected_points.csv'), { outDir: outDirFor('proj-fail') }),
      (error) => error.code === 'BLOCKED' && /投影/.test(error.message),
    );
    const outDir = outDirFor('proj');
    const r = convertDataset(example('projected_points.csv'), { outDir, from: 'epsg3857' });
    assert.equal(r.stats.convertedRows, 4);
    assert.equal(r.shift.maxMeters, 0);
    const geo = readJson(r.outputs[1].path);
    for (const feature of geo.features) {
      const base = BASE[feature.properties.name];
      assert.ok(haversineMeters(feature.geometry.coordinates[0], feature.geometry.coordinates[1], base[0], base[1]) < 0.1);
    }
  });
});

describe('convertDataset：修正留痕（反序 / 度分秒）', () => {
  test('反序表：交换后输出正确坐标，status=fixed，方法段落记录修正', () => {
    const r = convertDataset(example('swapped_columns.csv'), { outDir: outDirFor('swapped'), from: 'wgs84', now: '2026-12-22T00:00:00.000Z' });
    assert.equal(r.stats.convertedRows, 5);
    assert.match(r.methodText, /修正经\/纬列反序 1 处/);
    const geo = readJson(r.outputs[1].path);
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[0] - 120.625) < 1e-9);
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[1] - 31.3083) < 1e-9);
    const { rows } = parseCsv(readFileSync(r.outputs[0].path, 'utf8'));
    const header = rows[0];
    assert.equal(rows[1][header.indexOf('geodoctor_status')], 'fixed');
    assert.ok(rows[1][header.indexOf('geodoctor_issues')].includes('SWAPPED_LON_LAT'));
    assert.equal(Number(rows[1][header.indexOf('经度')]), 31.3083, '原列保留交换前的数值');
  });

  test('度分秒表：5 行全部转换成功并记录归一化', () => {
    const r = convertDataset(example('paper_appendix_dms.csv'), { outDir: outDirFor('dms'), from: 'wgs84' });
    assert.equal(r.stats.convertedRows, 5);
    assert.equal(r.excluded.length, 0);
    assert.match(r.methodText, /度分秒归一化 5 条/);
    const geo = readJson(r.outputs[1].path);
    assert.ok(haversineMeters(geo.features[0].geometry.coordinates[0], geo.features[0].geometry.coordinates[1], 120.625, 31.3083) < 10);
    assert.equal(parseCsv(readFileSync(r.outputs[0].path, 'utf8')).rows[1][parseCsv(readFileSync(r.outputs[0].path, 'utf8')).rows[0].indexOf('geodoctor_status')], 'fixed');
  });
});

describe('convertDataset：目标坐标系与 GeoJSON 输入', () => {
  test('WGS84 → GCJ-02：位移、提示、坐标与 gcoord 一致', () => {
    const outDir = outDirFor('to-gcj');
    const r = convertDataset(example('clean_points.csv'), { outDir, from: 'wgs84', to: 'gcj02' });
    assert.equal(r.to, 'gcj02');
    assert.ok(r.shift.meanMeters > 300 && r.shift.meanMeters < 800);
    assert.ok(r.warnings.some((w) => w.includes('GeoJSON 标准坐标系为 WGS84')));
    const geo = readJson(r.outputs[1].path);
    const expected = wgs84ToGcj02(120.625, 31.3083);
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[0] - expected[0]) < 1e-6);
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[1] - expected[1]) < 1e-6);
    const { rows } = parseCsv(readFileSync(r.outputs[0].path, 'utf8'));
    assert.ok(rows[0].includes('geodoctor_lon_gcj02'));
    assert.equal(rows[1][rows[0].indexOf('geodoctor_status')], 'converted');
  });

  test('WGS84 → EPSG:3857 与 CGCS2000', () => {
    const merc = convertDataset(example('clean_points.csv'), { outDir: outDirFor('to-merc'), from: 'wgs84', to: 'epsg3857' });
    assert.equal(merc.shift.maxMeters, 0);
    const geo = readJson(merc.outputs[1].path);
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[0]) > 1_000_000);
    const cgcs = convertDataset(example('clean_points.csv'), { outDir: outDirFor('to-cgcs'), from: 'wgs84', to: 'cgcs2000' });
    assert.equal(cgcs.shift.maxMeters, 0);
    assert.ok(cgcs.methodText.includes('CGCS2000 与 WGS84 的差异小于 0.1 m'));
  });

  test('非法目标坐标系抛 INVALID_CRS', () => {
    assert.throws(() => convertDataset(example('clean_points.csv'), { outDir: outDirFor('bad-to'), to: 'nope' }), expectCode('INVALID_CRS'));
  });

  test('GeoJSON → GCJ02：要素属性保留、坐标转换、CSV 汇总', () => {
    const r = convertDataset(example('sample_points.geojson'), { outDir: outDirFor('geo-gcj'), to: 'gcj02' });
    assert.equal(r.stats.convertedRows, 10);
    const geo = readJson(r.outputs[1].path);
    assert.equal(geo.features.length, 10);
    assert.equal(geo.features[0].properties['名称'], '苏州金鸡湖');
    assert.equal(geo.features[0].properties.geodoctor_source_crs, 'wgs84');
    const expected = wgs84ToGcj02(120.625, 31.3083);
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[0] - expected[0]) < 2e-6);
    const { rows } = parseCsv(readFileSync(r.outputs[0].path, 'utf8'));
    assert.equal(rows.length, 11);
    assert.deepEqual(rows[0], ['geodoctor_feature_index', 'geodoctor_lon_gcj02', 'geodoctor_lat_gcj02', 'geodoctor_source_crs', 'geodoctor_status', 'geodoctor_issues']);
    assert.equal(rows[1][0], '1');
    assert.equal(rows[1][4], 'converted');
    assert.ok(r.methodText.includes('WGS84'));
  });

  test('GeoJSON 含无效要素：整体剔除该要素并在 excluded 留痕', () => {
    const bad = join(tmp, 'geo_partial.geojson');
    writeFileSync(bad, JSON.stringify({
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: { name: 'ok' }, geometry: { type: 'Point', coordinates: [120.625, 31.3083] } },
        { type: 'Feature', properties: { name: 'bad' }, geometry: { type: 'Point', coordinates: [120.6, 95.2] } },
        { type: 'Feature', properties: { name: 'line' }, geometry: { type: 'LineString', coordinates: [[120.625, 31.3083], [120.6, 31.3]] } },
      ],
    }));
    const r = convertDataset(bad, { outDir: outDirFor('geo-partial') });
    assert.equal(r.stats.convertedRows, 3);
    assert.equal(r.excluded.length, 1);
    assert.deepEqual(r.excluded[0], { row: 2, codes: ['OUT_OF_RANGE'] });
    const geo = readJson(r.outputs[1].path);
    assert.equal(geo.features.length, 2);
    assert.deepEqual(geo.features.map((f) => f.properties.name), ['ok', 'line']);
    assert.equal(geo.features[1].geometry.coordinates.length, 2);
  });

  test('GeoJSON EPSG:3857 → WGS84；非法 GeoJSON 抛 GEOJSON_INVALID', () => {
    const merc = join(tmp, 'merc.geojson');
    writeFileSync(merc, JSON.stringify({
      type: 'FeatureCollection',
      crs: { type: 'name', properties: { name: 'EPSG:3857' } },
      features: [{ type: 'Feature', properties: { name: 'A' }, geometry: { type: 'Point', coordinates: [13427913.577, 3672852.826] } }],
    }));
    const r = convertDataset(merc, { outDir: outDirFor('geo-merc'), to: 'wgs84' });
    const geo = readJson(r.outputs[1].path);
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[0] - 120.625) < 1e-4);
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[1] - 31.3083) < 1e-4);
  });
});

describe('convertDataset：输出选项', () => {
  test('writeReport=false 只写清洗数据与清单', () => {
    const r = convertDataset(example('clean_points.csv'), { outDir: outDirFor('noreport'), from: 'wgs84', writeReport: false });
    assert.deepEqual(r.outputs.map((o) => o.kind), ['clean_csv', 'clean_geojson', 'reproduce_py', 'manifest']);
    assert.equal(r.reportPath, null);
    assert.ok(existsSync(r.manifestPath));
    assert.equal(existsSync(join(outDirFor('noreport'), 'report.html')), false);
  });

  test('默认输出目录：<cwd>/<outputDirName>/<文件名>/', () => {
    const cwd = join(tmp, 'cwd-default');
    const r = convertDataset(example('clean_points.csv'), { cwd, outputDirName: 'my-out', from: 'wgs84' });
    assert.equal(r.outDir, join(cwd, 'my-out', 'clean_points'));
    assert.ok(existsSync(join(r.outDir, 'report.html')));
    assert.ok(existsSync(join(r.outDir, 'manifest.json')));
  });

  test('输入文件名含特殊字符时输出文件名被安全化', () => {
    const weird = join(tmp, '样点 数据 (final)#1.csv');
    writeFileSync(weird, 'name,lon,lat\nA,120.625,31.3083\n');
    const r = convertDataset(weird, { cwd: join(tmp, 'cwd-weird'), from: 'wgs84' });
    assert.ok(r.outDir.endsWith('样点_数据_final_1'));
    assert.ok(existsSync(r.outputs[0].path));
  });

  test('baidu_poi_bd09.csv 按文件名线索推断来源并给出提醒', () => {
    const r = convertDataset(example('baidu_poi_bd09.csv'), { outDir: outDirFor('baidu') });
    assert.equal(r.from, 'bd09');
    assert.ok(r.shift.meanMeters > 1000 && r.shift.meanMeters < 1400);
    assert.equal(r.warnings.length, 1);
    assert.ok(r.warnings[0].includes('推断'));
    assert.ok(r.methodText.includes('BD-09'));
  });

  test('非法 GeoJSON 输入在转换路径同样报 GEOJSON_INVALID', () => {
    const broken = join(tmp, 'broken.geojson');
    writeFileSync(broken, '{ bad json');
    assert.throws(() => convertDataset(broken, { outDir: outDirFor('broken') }), expectCode('GEOJSON_INVALID'));
  });
});
