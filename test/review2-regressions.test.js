/**
 * 第二轮独立对抗性审查（2026-12-22 下午）发现问题的回归测试（编号 S1–S13，对应 docs/评测与测试报告.md 第 8 节 R16–R28）。
 */
import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { analyzeDataset } from '../src/inspect.js';
import { convertDataset } from '../src/convert.js';
import { normalizeCrsName, extractCrsHintFromText } from '../src/crs.js';
import { decimalPlacesOf } from '../src/parse.js';
import { parseCsv } from '../src/csv.js';
import { detectColumns } from '../src/columns.js';
import { summarizeGeoJson } from '../src/geojson.js';
import { buildSvgMap } from '../src/svgmap.js';
import { PROJECT_ROOT, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('review2');
after(() => rmSync(tmp, { recursive: true, force: true }));
const write = (name, content) => {
  const file = join(tmp, name);
  writeFileSync(file, content, 'utf8');
  return file;
};
const hashOf = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const countCode = (result, code) => result.issues.filter((i) => i.code === code).length;

describe('S1 方向字母强证据不再被合法率门槛屏蔽（西经度区列反序）', () => {
  test('3 行全部带 N/E 标记且两种顺序数值都合法时，按方向字母交换', () => {
    const file = write('s1.csv', 'name,lon,lat\nA,30.5N,87.5E\nB,29.8N,90.1E\nC,31.2N,88.3E\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, true);
    assert.ok(Math.abs(r.records[0].lon - 87.5) < 1e-9);
    assert.ok(Math.abs(r.records[0].lat - 30.5) < 1e-9);
    const issue = r.issues.find((i) => i.code === 'SWAPPED_LON_LAT');
    assert.match(issue.message, /经度列出现 3\/3 个 N\/S（纬度方向）标记/);
    assert.match(issue.message, /纬度列出现 3\/3 个 E\/W（经度方向）标记/);
  });

  test('只有少数行带方向字母时仍不交换（既有保护不变）', () => {
    const file = write('s1b.csv', 'name,lon,lat\nA,116.4,39.9\nB,116.41,39.91\nC,116.42,39.92\nD,117.2N,31.3\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, false);
    assert.equal(r.stats.validRows, 4);
  });
});

describe('S2 高纬守卫按多数行判断', () => {
  test('(40,80),(40,80.1),(40,100)：不因单行越界绕过守卫而整表交换', () => {
    const file = write('s2.csv', 'name,lon,lat\nA,40,80\nB,40,80.1\nC,40,100\n');
    const r = analyzeDataset(file, { from: 'wgs84', region: 'global' });
    assert.equal(r.stats.swappedFixed, false);
    assert.equal(r.stats.validRows, 2);
    assert.equal(countCode(r, 'OUT_OF_RANGE'), 1);
    assert.equal(r.records[2].status, 'error');
  });
});

describe('S3 manifest 写回真实哈希；报告内显示「本文件（生成中）」', () => {
  test('磁盘 manifest 的 6 个 outputs 全部有真实 bytes/sha256，与文件一致；与内存对象一致', () => {
    const r = convertDataset(join(PROJECT_ROOT, 'examples', 'amap_poi_gcj02.xlsx'), { outDir: join(tmp, 's3') });
    const disk = JSON.parse(readFileSync(r.manifestPath, 'utf8'));
    assert.deepEqual(disk, JSON.parse(JSON.stringify(r.manifest)));
    assert.equal(disk.outputs.length, 6);
    for (const out of disk.outputs) {
      assert.equal(typeof out.bytes, 'number', out.kind);
      assert.ok(out.bytes > 0);
      assert.match(out.sha256, /^[0-9a-f]{64}$/);
      const content = readFileSync(out.path, 'utf8');
      assert.equal(out.sha256, hashOf(content), out.kind);
      assert.equal(out.bytes, Buffer.byteLength(content, 'utf8'), out.kind);
    }
    const reportHtml = disk.outputs.find((o) => o.kind === 'report_html');
    assert.ok(reportHtml.sha256 && reportHtml.bytes > 0);
    const html = readFileSync(reportHtml.path, 'utf8');
    assert.ok(html.includes('本文件（生成中）'));
    // 报告自身显示 5 个输出文件（含 report/md/svg）
    assert.ok(html.includes('体检报告（HTML）'));
    assert.ok(html.includes('体检报告（Markdown）'));
    assert.ok(html.includes('点位示意图（SVG）'));
  });
});

describe('S4 ArcGIS 下划线写法 / 无冒号 EPSG / srid / 中文式英文全称', () => {
  test('normalizeCrsName 覆盖 ArcGIS 与常见写法', () => {
    assert.equal(normalizeCrsName('WGS_1984_Web_Mercator_Auxiliary_Sphere'), 'epsg3857');
    assert.equal(normalizeCrsName('WGS_1984_UTM_Zone_50N'), 'epsg:32650');
    assert.equal(normalizeCrsName('EPSG 4326'), 'wgs84');
    assert.equal(normalizeCrsName('srid=4326'), 'wgs84');
    assert.equal(normalizeCrsName('srid:4490'), 'cgcs2000');
    assert.equal(normalizeCrsName('ESRI:102100'), 'epsg3857');
    assert.equal(normalizeCrsName('China Geodetic Coordinate System 2000'), 'cgcs2000');
    assert.equal(normalizeCrsName('EPSG:3857 (Web Mercator)'), 'epsg3857');
    assert.equal(normalizeCrsName('CGCS2000 / 3-degree Gauss-Kruger zone 38'), 'epsg:4526');
    assert.equal(normalizeCrsName('CGCS2000 / Albers Equal Area'), null);
  });

  test('表头线索同样识别 ArcGIS 写法与 UTM 代码', () => {
    assert.equal(extractCrsHintFromText('WGS_1984_Web_Mercator_Auxiliary_Sphere')?.crs, 'epsg3857');
    assert.equal(extractCrsHintFromText('WGS_1984_UTM_Zone_50N')?.crs, 'epsg:32650');
    const cols = detectColumns(['名称', '经度_WGS_1984_Web_Mercator_Auxiliary_Sphere', '纬度_WGS_1984_Web_Mercator_Auxiliary_Sphere']);
    assert.equal(cols.headerCrs?.crs, 'epsg3857');
    assert.equal(cols.lonIndex, 1);
    assert.equal(cols.latIndex, 2);
  });
});

describe('S5 CSV 物理行号：空行与引号内换行不再让行号错位', () => {
  test('parseCsv 返回 rowLines（起始物理行号）', () => {
    const a = parseCsv('a,b\n1,2\n\n3,4\n');
    assert.deepEqual(a.rowLines, [1, 2, 4]);
    const b = parseCsv('a,b\n"x\ny",1\nz,2\n');
    assert.deepEqual(b.rows[1], ['x\ny', '1']);
    assert.deepEqual(b.rowLines, [1, 2, 4]);
    const c = parseCsv('a,b\r\n1,2\r\n\r\n3,4');
    assert.deepEqual(c.rowLines, [1, 2, 4]);
    const d = parseCsv('\n\na,b\n1,2\n');
    assert.deepEqual(d.rowLines, [3, 4]);
  });

  test('analyzeDataset 的问题行号 = 源文件物理行号（纯空行也占行）', () => {
    const file = write('s5_blank.csv', '名称,经度,纬度\nA,120.625,31.3083\n\nB,120.6,95.2\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    const recA = r.records.find((x) => x.label === 'A');
    const recB = r.records.find((x) => x.label === 'B');
    assert.equal(recA.row, 2);
    assert.equal(recB.row, 4, '纯空行占第 3 行，B 在第 4 行');
    assert.equal(r.issues.find((i) => i.code === 'OUT_OF_RANGE').row, 4);
  });

  test('引号内含换行的记录：后续行号按物理行计', () => {
    const file = write('s5_multiline.csv', '名称,经度,纬度\nA,"120.625\n(复测)",31.3083\nB,120.6,95.2\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    const recA = r.records.find((x) => x.label === 'A');
    const recB = r.records.find((x) => x.label === 'B');
    assert.equal(recA.row, 2);
    assert.equal(recB.row, 4, 'A 的字段跨第 2–3 行，B 在第 4 行');
    assert.equal(r.issues.find((i) => i.code === 'OUT_OF_RANGE').row, 4);
  });
});

describe('S6 GeoJSON 空几何 / 畸形位置 / 多错误码计数', () => {
  const fc = {
    type: 'FeatureCollection',
    features: [
      { type: 'Feature', properties: { name: 'ok' }, geometry: { type: 'Point', coordinates: [120.625, 31.3083] } },
      { type: 'Feature', properties: { name: 'nullgeom' }, geometry: null },
      { type: 'Feature', properties: { name: 'emptyline' }, geometry: { type: 'LineString', coordinates: [] } },
      { type: 'Feature', properties: { name: 'badmulti' }, geometry: { type: 'MultiPoint', coordinates: [[116.4], [117, 39]] } },
    ],
  };

  test('零坐标位置要素记为 EMPTY_GEOMETRY；畸形位置计入统计；mapping.positionCount 与 stats.positions 一致', () => {
    const file = write('s6.geojson', JSON.stringify(fc));
    const r = analyzeDataset(file);
    assert.equal(r.verdict, 'ready');
    assert.equal(r.stats.featureCount, 4);
    assert.equal(r.stats.totalRows, 5, '1 个有效点 + 1 空几何 + 1 空线 + 2 个 MultiPoint 位置');
    assert.equal(r.stats.positions, 5);
    assert.equal(r.mapping.positionCount, 5);
    assert.equal(r.stats.validRows, 1);
    assert.equal(r.stats.errorRows, 4);
    assert.equal(countCode(r, 'EMPTY_GEOMETRY'), 2);
    assert.equal(countCode(r, 'UNPARSEABLE_COORD'), 1);
    assert.equal(countCode(r, 'PARTIAL_FEATURE'), 1, '第 4 个要素含 1 个无效位置 + 1 个有效位置 → 整体剔除（PARTIAL_FEATURE）');
    // badmulti 要素：位置 [116.4] 无效（缺纬度），位置 [117,39] 有效 → 整要素剔除（有效顶点 FEATURE_EXCLUDED）
    const badMultiRecords = r.records.filter((x) => x.row === 4);
    assert.equal(badMultiRecords.length, 2);
    assert.ok(badMultiRecords.every((x) => x.status === 'error'));
    assert.ok(badMultiRecords.some((x) => x.codes.includes('UNPARSEABLE_COORD')));
    assert.ok(badMultiRecords.some((x) => x.codes.includes('FEATURE_EXCLUDED')));
    assert.deepEqual(r.excludedRows, [
      { row: 2, codes: ['EMPTY_GEOMETRY'] },
      { row: 3, codes: ['EMPTY_GEOMETRY'] },
      { row: 4, codes: ['UNPARSEABLE_COORD'] },
    ]);
  });

  test('转换输出与剔除计数一致（按条去重）', () => {
    const file = write('s6b.geojson', JSON.stringify(fc));
    const r = convertDataset(file, { outDir: join(tmp, 's6out') });
    assert.equal(r.stats.convertedRows, 1);
    assert.equal(r.excluded.length, 3);
    const geo = JSON.parse(readFileSync(r.outputs[1].path, 'utf8'));
    assert.equal(geo.features.length, 1);
    assert.equal(geo.features[0].properties.name, 'ok');
    assert.match(r.methodText, /剔除 3 条：几何为空 2 条、无法解析 1 条/);
  });

  test('同一要素同时含两类错误：剔除条数仍为 1', () => {
    const geo = {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: { name: 'ok' }, geometry: { type: 'Point', coordinates: [120.625, 31.3083] } },
        { type: 'Feature', properties: { name: 'x' }, geometry: { type: 'LineString', coordinates: [[null, 31], [121, 95.2]] } },
      ],
    };
    const file = write('s6c.geojson', JSON.stringify(geo));
    const r = convertDataset(file, { outDir: join(tmp, 's6ctmp') });
    assert.equal(r.stats.convertedRows, 1);
    assert.equal(r.excluded.length, 1);
    assert.deepEqual(r.excluded[0], { row: 2, codes: ['UNPARSEABLE_COORD', 'OUT_OF_RANGE'] });
    assert.ok(r.methodText.includes('剔除 1 条：无法解析 1 条）'), r.methodText);
  });

  test('summarizeGeoJson 的 positionCount 计入畸形位置；位置判定与转换写回一致', () => {
    const info = summarizeGeoJson({ type: 'MultiPoint', coordinates: [[116.4], [117, 39]] });
    assert.equal(info.positionCount, 2);
    assert.deepEqual(info.bbox, [117, 39, 117, 39]);
  });
});

describe('S7 反序后仍出错的行：剔除原因不混入 SWAPPED_LON_LAT', () => {
  test('6 行反序有效 + 1 行交换后越界：excluded 只报 OUT_OF_RANGE，方法段落计数正确', () => {
    const lines = ['名称,经度,纬度'];
    const swapped = [[120.6, 31.3], [118.8, 32.1], [121.2, 31.1], [117.5, 31.6], [116.3, 40.0], [114.4, 30.6]];
    swapped.forEach(([lon, lat], i) => lines.push(`P${i},${lat},${lon}`));
    lines.push('BAD,95.2,31.3'); // 原样合法（95.2,31.3 之外，但声明顺序 |lat|=31.3 合法），交换后越界
    const file = write('s7.csv', `${lines.join('\n')}\n`);
    const r = analyzeDataset(file, { from: 'wgs84', region: 'global' });
    assert.equal(r.stats.swappedFixed, true);
    assert.equal(r.stats.validRows, 6);
    assert.equal(r.records[r.records.length - 1].status, 'error');
    assert.ok(r.records[r.records.length - 1].codes.includes('SWAPPED_LON_LAT'));
    assert.ok(r.records[r.records.length - 1].codes.includes('OUT_OF_RANGE'));
    assert.deepEqual(r.excludedRows, [{ row: 8, codes: ['OUT_OF_RANGE'] }]);
    const conv = convertDataset(file, { outDir: join(tmp, 's7out'), from: 'wgs84', region: 'global' });
    assert.match(conv.methodText, /剔除 1 条：超出范围 1 条/);
    assert.doesNotMatch(conv.methodText, /SWAPPED/);
  });
});

describe('S8 CLI 布尔取值、未知选项、多余参数与 outDir 指向文件', () => {
  const BIN = join(PROJECT_ROOT, 'bin', 'geodoctor.js');
  const run = (args, cwd = PROJECT_ROOT) => spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8' });

  test('--dry-run=true 生效；--json=false 输出人读文本；非法布尔值报 INVALID_ARGS', () => {
    const out = join(tmp, 's8dry');
    const dry = run(['convert', 'examples/amap_poi_gcj02.xlsx', `--out=${out}`, '--dry-run=true', '--json=true']);
    assert.equal(dry.status, 0, dry.stderr);
    const data = JSON.parse(dry.stdout);
    assert.equal(data.dryRun, true);
    assert.equal(existsSync(out), false);

    const human = run(['inspect', 'examples/clean_points.csv', '--json=false']);
    assert.equal(human.status, 0, human.stderr);
    assert.ok(human.stdout.startsWith('GeoDoctor 体检报告'));

    const bad = run(['inspect', 'examples/clean_points.csv', '--dry-run=maybe']);
    assert.equal(bad.status, 1);
    assert.ok(bad.stderr.includes('[INVALID_ARGS]'));
    assert.ok(bad.stderr.includes('true 或 false'));
  });

  test('未知选项 / 短选项 / 多余位置参数都报 INVALID_ARGS', () => {
    const foo = run(['inspect', 'examples/clean_points.csv', '--foo', 'bar']);
    assert.equal(foo.status, 1);
    assert.ok(foo.stderr.includes('未知选项 --foo'));
    const shortFlag = run(['inspect', 'examples/clean_points.csv', '-x']);
    assert.equal(shortFlag.status, 1);
    assert.ok(shortFlag.stderr.includes('未知选项 -x'));
    const twoFiles = run(['inspect', 'examples/clean_points.csv', 'examples/messy_field_samples.csv']);
    assert.equal(twoFiles.status, 1);
    assert.ok(twoFiles.stderr.includes('一次只能处理一个文件'));
  });

  test('--out 指向已存在的文件：稳定错误码 OUTDIR_INVALID', () => {
    const blocker = write('s8_blocker.txt', 'not a directory');
    const r = run(['convert', 'examples/clean_points.csv', '--from', 'wgs84', '--out', blocker]);
    assert.equal(r.status, 1);
    assert.ok(r.stderr.includes('[OUTDIR_INVALID]'));
    assert.ok(r.stderr.includes('不是目录'));
  });
});

describe('S10 前导小数点小数位统计（.5°）', () => {
  test('decimalPlacesOf(".5°") = 1，体检计入低精度', () => {
    assert.equal(decimalPlacesOf('.5°'), 1);
    assert.equal(decimalPlacesOf('-.25'), 2);
    assert.equal(decimalPlacesOf('.5'), 1);
    const file = write('s10.csv', '名称,经度,纬度\nA,.5°,31.2345\nB,120.625000,31.308300\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.records[0].lon, 0.5);
    assert.equal(r.stats.lowPrecisionRows, 1);
    assert.deepEqual(r.issues.find((i) => i.code === 'LOW_PRECISION').rows, [2]);
  });
});

describe('S11 SVG 避让：超长标签跳过、紧凑画布不误伤图例附近标签', () => {
  const labelsOf = (svg) => {
    const group = /<g class="labels">([\s\S]*?)<\/g>/.exec(svg);
    return group ? [...group[1].matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]) : [];
  };
  test('比画布还宽的标签在 avoidLabelOverlap 模式下不绘制，其余正常', () => {
    const points = [
      { lon: 100, lat: 20, label: '很长的标签'.repeat(30) },
      { lon: 110, lat: 30, label: 'B' },
    ];
    assert.equal(labelsOf(buildSvgMap(points, {})).length, 2);
    assert.deepEqual(labelsOf(buildSvgMap(points, { avoidLabelOverlap: true })), ['B']);
  });

  test('320×240 紧凑画布：两个标签都正常保留（图例估算不再过度吞掉标签）', () => {
    const points = [
      { lon: 100, lat: 20, status: 'ok', label: 'A' },
      { lon: 110, lat: 30, status: 'fixed', label: 'B' },
    ];
    const svg = buildSvgMap(points, { avoidLabelOverlap: true, width: 320, height: 240 });
    assert.deepEqual(labelsOf(svg), ['A', 'B']);
    assert.ok(svg.startsWith('<svg'));
    assert.ok(!svg.includes('NaN'));
  });
});

describe('S13 SKILL.md 写明 dryRun / writeReport:false 的路径语义', () => {
  test('SKILL.md 提及 reportPath/manifestPath 为 null 的条件', () => {
    const text = readFileSync(join(PROJECT_ROOT, 'skills', 'geodoctor', 'SKILL.md'), 'utf8');
    assert.ok(text.includes('`dryRun: true`') && text.includes('`writeReport: false`'));
    assert.ok(text.includes('`reportPath` / `manifestPath` 为 `null`'));
    assert.ok(text.includes('不会写报告文件') || text.includes('如实说明没有报告文件'));
  });
});

