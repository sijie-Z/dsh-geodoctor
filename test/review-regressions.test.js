/**
 * 独立对抗性审查（2026-12-22）发现问题的回归测试。
 * 每条用例对应 docs/评测与测试报告.md「对抗性审查记录」中的编号 R1…R15。
 */
import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { detectColumns } from '../src/columns.js';
import { normalizeCrsName, extractCrsHintFromText } from '../src/crs.js';
import { parseCoordValue } from '../src/parse.js';
import { loadSource } from '../src/load.js';
import { analyzeDataset } from '../src/inspect.js';
import { convertDataset, toCsvString } from '../src/convert.js';
import { PROJECT_ROOT, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('review');
after(() => rmSync(tmp, { recursive: true, force: true }));
const write = (name, content) => {
  const file = join(tmp, name);
  writeFileSync(file, content, 'utf8');
  return file;
};
const countCode = (result, code) => result.issues.filter((i) => i.code === code).length;

describe('R1 列名误识别：latency / lonely / 经度说明 / 备注列', () => {
  test('latency 不会被当成纬度；lonely 不会被当成经度', () => {
    const a = detectColumns(['id', 'lon', 'latency']);
    assert.equal(a.lonIndex, 1);
    assert.equal(a.latIndex, null);
    const b = detectColumns(['lonely', 'lon_deg', 'lat_deg']);
    assert.equal(b.lonIndex, 1);
    assert.equal(b.latIndex, 2);
  });

  test('经度说明 / lat_note 等说明列不参与识别', () => {
    const r = detectColumns(['经度说明', '采样经度', '采样纬度']);
    assert.equal(r.lonIndex, 1);
    assert.equal(r.latIndex, 2);
    const r2 = detectColumns(['name', 'lat_note', 'lat']);
    assert.equal(r2.latIndex, 2);
    assert.equal(r2.lonIndex, null);
  });

  test('带后缀的规范写法仍能识别（lon_deg / latitude_decimal / 经度_十进制度）', () => {
    assert.equal(detectColumns(['lon_deg', 'lat_deg']).lonIndex, 0);
    assert.equal(detectColumns(['name', 'latitude_decimal', 'longitude_decimal']).latIndex, 1);
    assert.equal(detectColumns(['名称', '经度_十进制度', '纬度_十进制度']).lonIndex, 1);
  });

  test('备注类列里的「高德」不触发整表坐标系推断', () => {
    const r = detectColumns(['名称', '备注_高德', 'lon', 'lat']);
    assert.equal(r.headerCrs, null);
    assert.equal(r.lonIndex, 2);
    assert.equal(r.latIndex, 3);
  });
});

describe('R2 反序检测：只在合法率提升且证据充分时整表交换', () => {
  test('5 行正常 + 2 行带 N 标记的异常：不会因 2 个方向标记整表交换', () => {
    const file = write('r2_mixed_hint.csv', '名称,经度,纬度\nA,116.40,39.90\nB,116.41,39.91\nC,116.42,39.92\nD,116.43,39.93\nE,116.44,39.94\nF,117.2N,31.3\nG,118.3N,32.1\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, false);
    assert.equal(countCode(r, 'SWAPPED_LON_LAT'), 0);
    assert.equal(r.stats.validRows, 7);
  });

  test('单行越界 (80,95) 不当作反序，报 OUT_OF_RANGE', () => {
    const file = write('r2_single.csv', '名称,经度,纬度\nA,80,95\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, false);
    assert.equal(countCode(r, 'OUT_OF_RANGE'), 1);
    assert.equal(r.verdict, 'blocked');
  });

  test('多数行合法时，个别异常行不会带动整表交换', () => {
    const file = write('r2_majority.csv', '名称,经度,纬度\nA,120.6,31.3\nB,118.8,32.1\nC,121.2,31.1\nD,117.5,31.6\nE,116.3,40.0\nF,10.5,95.2\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, false);
    assert.equal(r.stats.validRows, 5);
    assert.equal(countCode(r, 'OUT_OF_RANGE'), 1);
  });

  test('全表声明顺序都不合法、交换后全部合法：仍会交换并给出证据', () => {
    const file = write('r2_all_invalid.csv', '名称,经度,纬度\nA,10.5,95.2\nB,11.1,95.8\nC,11.8,96.3\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.swappedFixed, true);
    const issue = r.issues.find((i) => i.code === 'SWAPPED_LON_LAT');
    assert.match(issue.message, /若交换经\/纬列：3\/3 个数值组合法，交换前仅 0\/3 个合法/);
    assert.ok(Math.abs(r.records[0].lon - 95.2) < 1e-9);
  });
});

describe('R3 坐标系名称：投影名优先于基准面名', () => {
  test('WGS 84 / Pseudo-Mercator 是 EPSG:3857；受支持投影识别为 EPSG；不支持投影返回 null', () => {
    assert.equal(normalizeCrsName('WGS84 / Pseudo-Mercator'), 'epsg3857');
    assert.equal(normalizeCrsName('WGS 84 / Pseudo-Mercator'), 'epsg3857');
    assert.equal(normalizeCrsName('WGS84 Web Mercator'), 'epsg3857');
    assert.equal(normalizeCrsName('WGS 84 / UTM zone 50N'), 'epsg:32650');
    assert.equal(normalizeCrsName('EPSG:32650'), 'epsg:32650');
    assert.equal(normalizeCrsName('CGCS2000 / 3-degree Gauss-Kruger CM 114E'), 'epsg:4547');
    assert.equal(normalizeCrsName('CGCS2000 高斯投影'), null);
    assert.equal(normalizeCrsName('CGCS2000 / Albers Equal Area'), null);
  });

  test('裸 EPSG 数字可识别，未支持的仍为 null', () => {
    assert.equal(normalizeCrsName('4326'), 'wgs84');
    assert.equal(normalizeCrsName('4490'), 'cgcs2000');
    assert.equal(normalizeCrsName('3857'), 'epsg3857');
    assert.equal(normalizeCrsName('4547'), 'epsg:4547');
    assert.equal(normalizeCrsName('2436'), null);
  });

  test('文本线索：伪墨卡托 / 受支持投影代码识别；泛称高斯不给地理线索', () => {
    assert.equal(extractCrsHintFromText('pseudo-mercator_export')?.crs, 'epsg3857');
    assert.equal(extractCrsHintFromText('wgs84_utm50n')?.crs, 'epsg:32650');
    assert.equal(extractCrsHintFromText('cgcs2000_gauss_kruger'), null);
  });

  test('CRS 列写 WGS84 / Pseudo-Mercator 时按 epsg3857 转换而不是越界', () => {
    const file = write('r3_pseudo.csv', 'name,x,y,坐标系\nA,13427913.577,3672852.826,WGS84 / Pseudo-Mercator\n');
    const r = convertDataset(file, { outDir: join(tmp, 'r3out') });
    assert.equal(r.stats.convertedRows, 1);
    assert.equal(r.from, 'per-row');
    assert.equal(r.manifest.crs.sources[0].crs, 'epsg3857');
    const geo = JSON.parse(readFileSync(r.outputs[1].path, 'utf8'));
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[0] - 120.625) < 1e-4);
  });
});

describe('R4 GeoJSON 位置级统计一致性与非数字坐标', () => {
  const fc = {
    type: 'FeatureCollection',
    features: [
      { type: 'Feature', properties: { name: 'ok' }, geometry: { type: 'Point', coordinates: [120.625, 31.3083] } },
      { type: 'Feature', properties: { name: 'nullc' }, geometry: { type: 'Point', coordinates: [null, 39.9] } },
      { type: 'Feature', properties: { name: 'strc' }, geometry: { type: 'Point', coordinates: ['116.4', 39.9] } },
      { type: 'Feature', properties: { name: 'line' }, geometry: { type: 'LineString', coordinates: [[120.6, 31.3], [121, 95.2]] } },
    ],
  };

  test('非数字坐标报 UNPARSEABLE_COORD；部分顶点无效的要素整体剔除并留痕', () => {
    const file = write('r4.geojson', JSON.stringify(fc));
    const r = analyzeDataset(file);
    assert.equal(r.verdict, 'ready');
    assert.equal(r.stats.featureCount, 4);
    assert.equal(r.stats.totalRows, 5);
    assert.equal(r.stats.validRows, 1);
    assert.equal(r.stats.errorRows, 4);
    assert.equal(countCode(r, 'UNPARSEABLE_COORD'), 2);
    assert.equal(countCode(r, 'OUT_OF_RANGE'), 1);
    assert.equal(countCode(r, 'PARTIAL_FEATURE'), 1);
    // 第 4 个要素的 2 个顶点都属于被整体剔除的要素；其有效顶点带 FEATURE_EXCLUDED 代码
    assert.ok(r.records[3].codes.includes('FEATURE_EXCLUDED'));
    assert.ok(r.records[4].codes.includes('OUT_OF_RANGE'));
    assert.deepEqual(r.excludedRows, [
      { row: 2, codes: ['UNPARSEABLE_COORD'] },
      { row: 3, codes: ['UNPARSEABLE_COORD'] },
      { row: 4, codes: ['OUT_OF_RANGE'] },
    ]);
  });

  test('转换输出与统计一致：只保留 1 个全有效要素，CSV 1 行，剔除 3 行', () => {
    const file = write('r4b.geojson', JSON.stringify(fc));
    const r = convertDataset(file, { outDir: join(tmp, 'r4out') });
    assert.equal(r.stats.convertedRows, 1);
    assert.equal(r.excluded.length, 3);
    const geo = JSON.parse(readFileSync(r.outputs[1].path, 'utf8'));
    assert.equal(geo.features.length, 1);
    assert.equal(geo.features[0].properties.name, 'ok');
    const csvLines = readFileSync(r.outputs[0].path, 'utf8').trim().split('\r\n');
    assert.equal(csvLines.length, 2);
    assert.match(r.methodText, /剔除 3 条：无法解析 2 条、超出范围 1 条/);
    assert.ok(r.warnings.some((w) => w.includes('4 个无效坐标位置')));
  });

  test('完整多边形按坐标位置计数（validRows 不再大于 totalRows）', () => {
    const poly = {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: { name: 'p' }, geometry: { type: 'Polygon', coordinates: [[[120.6, 31.3], [120.7, 31.3], [120.7, 31.4], [120.6, 31.3]]] } }],
    };
    const r = analyzeDataset(write('r4_poly.geojson', JSON.stringify(poly)));
    assert.equal(r.stats.featureCount, 1);
    assert.equal(r.stats.totalRows, 4);
    assert.equal(r.stats.validRows, 4);
    assert.equal(r.stats.errorRows, 0);
  });
});

describe('R5 带 ° 的十进制写法不再被当作度分秒', () => {
  test('116.39°E / N39.9° 解析为 decimal；116° 整数仍可解析', () => {
    const a = parseCoordValue('116.39°E');
    assert.equal(a.kind, 'decimal');
    assert.equal(a.value, 116.39);
    const b = parseCoordValue('N39.9°');
    assert.equal(b.kind, 'decimal');
    assert.equal(b.value, 39.9);
    assert.equal(parseCoordValue('116°').kind, 'dms');
    assert.equal(parseCoordValue('116.5°30′').kind, 'invalid');
  });

  test('体检不会把这些行计入「度分秒归一化」', () => {
    const file = write('r5_deg.csv', '名称,经度,纬度\nA,116.3914°E,39.9075°N\nB,120.6250°E,31.3083°N\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    assert.equal(r.stats.dmsNormalized, 0);
    assert.equal(r.stats.lowPrecisionRows, 0);
    assert.equal(r.stats.validRows, 2);
    assert.ok(Math.abs(r.records[0].lon - 116.3914) < 1e-12);
  });
});

describe('R7 目标 EPSG:3857 的纬度钳制告警', () => {
  test('纬度超出 ±85.051° 时告警、钳制且不计入转换位移', () => {
    const file = write('r7.csv', 'name,lon,lat\nHigh,10,89.9\nNormal,120.625,31.3083\n');
    const r = convertDataset(file, { outDir: join(tmp, 'r7out'), from: 'wgs84', to: 'epsg3857' });
    assert.ok(r.warnings.some((w) => w.includes('Web 墨卡托有效范围')));
    assert.equal(r.shift.maxMeters, 0);
    assert.equal(r.shift.meanMeters, 0);
    assert.ok(r.manifest.warnings.some((w) => w.includes('Web 墨卡托有效范围')));
    const geo = JSON.parse(readFileSync(r.outputs[1].path, 'utf8'));
    assert.ok(Math.abs(geo.features[0].geometry.coordinates[1] - 20037508.343) < 0.01);
  });
});

describe('R8 问题截断标记与报告输出文件清单', () => {
  test('520 条问题时 manifest 记 issueTotal / issuesTruncated，报告不谎称 manifest 是完整列表', () => {
    const lines = ['名称,经度,纬度'];
    for (let i = 0; i < 520; i += 1) lines.push(`M${i},,`);
    lines.push('B,120.625000,31.308300');
    lines.push('C,118.795600,32.071200');
    const file = write('r8_many_issues.csv', `${lines.join('\n')}\n`);
    const r = convertDataset(file, { outDir: join(tmp, 'r8out'), from: 'wgs84', now: '2026-12-22T00:00:00.000Z' });
    const manifest = JSON.parse(readFileSync(r.manifestPath, 'utf8'));
    assert.equal(manifest.assessment.issues.length, 500);
    assert.equal(manifest.assessment.issueTotal, 520);
    assert.equal(manifest.assessment.issuesTruncated, true);
    const html = readFileSync(r.reportPath, 'utf8');
    assert.ok(html.includes('问题清单（520）'));
    assert.ok(html.includes('共 520 条'));
    assert.ok(html.includes('截断'));
    assert.ok(!html.includes('完整列表见 manifest.json'));
    const md = readFileSync(r.outputs.find((o) => o.kind === 'report_md').path, 'utf8');
    assert.ok(md.includes('## 问题清单（520）'));
    assert.ok(md.includes('截断'));
    // 报告中的「输出文件」清单应包含报告自身与 map.svg
    assert.ok(md.includes('- 体检报告（HTML）：'));
    assert.ok(md.includes('- 体检报告（Markdown）：'));
    assert.ok(md.includes('- 点位示意图（SVG）：'));
    assert.ok(!md.includes('- 审计清单（manifest.json）：'), '生成时 manifest 尚未写入，不列出自身');
    assert.ok(manifest.outputs.map((o) => o.kind).includes('report_html'));
  });
});

describe('R9 空白 outDir 不写入当前目录', () => {
  test('插件工具：outDir 为空白字符串时回落到默认输出目录', async () => {
    const plugin = await import('../index.js');
    const defs = new Map();
    plugin.apply({ tools: { register: (d) => defs.set(d.name, d) }, skills: { registerProvider() {} } }, plugin.Config({}));
    const cwd = join(tmp, 'r9cwd');
    const r = await defs.get('geodoctor_convert').execute(
      { path: join(PROJECT_ROOT, 'examples', 'clean_points.csv'), from: 'wgs84', outDir: '   ' },
      { signal: new AbortController().signal, agent: { session: { header: { cwd } } } },
    );
    assert.equal(r.outDir, join(cwd, 'geodoctor-out', 'clean_points'));
    assert.ok(r.reportPath.startsWith(join(cwd, 'geodoctor-out')));
    assert.equal(existsSync(join(cwd, 'report.html')), false);
  });

  test('CLI：--out 为空白时同样走默认目录', () => {
    const cwd = join(tmp, 'r9cli');
    mkdirSync(cwd, { recursive: true });
    const bin = join(PROJECT_ROOT, 'bin', 'geodoctor.js');
    const res = spawnSync(process.execPath, [bin, 'convert', join(PROJECT_ROOT, 'examples', 'clean_points.csv'), '--from', 'wgs84', '--out', '   ', '--json'], { cwd, encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
    const data = JSON.parse(res.stdout);
    assert.equal(data.outDir, join(cwd, 'geodoctor-out', 'clean_points'));
    assert.equal(existsSync(join(cwd, 'report.html')), false);
  });
});

describe('R10 工具参数 delimiter="tab" 可用', () => {
  test('loadSource 统一把 tab / \\t 归一化为制表符', () => {
    const file = write('r10.tsv', '名称\t经度\t纬度\n甲\t120.625\t31.3083\n乙\t118.7956\t32.0712\n');
    const a = loadSource(file, { delimiter: 'tab' });
    assert.equal(a.delimiter, '\t');
    assert.equal(a.columns.lonIndex, 1);
    const b = loadSource(file, { delimiter: '\\t' });
    assert.equal(b.delimiter, '\t');
    assert.equal(b.rows.length, 2);
  });
});

describe('R11 跳过空行不改变源文件行号', () => {
  test('CSV 中间有空行时，后续行的行号保持原文件行号', () => {
    const file = write('r11.csv', '名称,经度,纬度\nA,120.625,31.3083\n,,\nB,120.6,95.2\n');
    const r = analyzeDataset(file, { from: 'wgs84' });
    const recA = r.records.find((x) => x.label === 'A');
    const recB = r.records.find((x) => x.label === 'B');
    assert.equal(recA.row, 2);
    assert.equal(recB.row, 4, 'B 在源文件第 4 行，不能因为跳过空行变成第 3 行');
    const issue = r.issues.find((i) => i.code === 'OUT_OF_RANGE');
    assert.equal(issue.row, 4);
  });
});

describe('R12 超多行不再使用 Math.max(...spread) 导致栈溢出', () => {
  test('130,000 行无表头数据可正常装载', () => {
    const line = '1,2\n';
    const file = write('r12_big.csv', line.repeat(130000));
    const d = loadSource(file);
    assert.equal(d.headerless, true);
    assert.equal(d.rows.length, 130000);
  });

  test('130,000 行投影坐标体检不栈溢出，仍报 PROJECTED_COORDS', () => {
    const line = '13427913.577,3672852.826\n';
    const file = write('r12_big_proj.csv', line.repeat(130000));
    const r = analyzeDataset(file);
    assert.equal(r.verdict, 'blocked');
    assert.equal(countCode(r, 'PROJECTED_COORDS'), 1);
  });
});

describe('R13/R14/R15 其它转换与安全细节', () => {
  test('GeoJSON 输入转换到 GCJ-02 也会提示「GeoJSON 标准坐标系为 WGS84」', () => {
    const r = convertDataset(join(PROJECT_ROOT, 'examples', 'sample_points.geojson'), { outDir: join(tmp, 'r13'), to: 'gcj02' });
    assert.ok(r.warnings.some((w) => w.includes('GeoJSON 标准坐标系为 WGS84')));
  });

  test('显式 from 与逐行坐标系列冲突时给出 CRS_OVERRIDE 提醒（仍以逐行标注为准）', () => {
    const file = write('r14.csv', '名称,经度,纬度,坐标系\n甲,120.625,31.3083,高德\n乙,118.7956,32.0712,WGS84\n');
    const r = analyzeDataset(file, { from: 'gcj02' });
    assert.equal(r.crs.resolution, 'per-row');
    assert.deepEqual(r.crs.sources, ['gcj02', 'wgs84']);
    const issue = r.issues.find((i) => i.code === 'CRS_OVERRIDE');
    assert.ok(issue);
    assert.match(issue.message, /以逐行「坐标系」列为准/);
    assert.deepEqual(issue.rows, [3]);
  });

  test('清洗 CSV 防 Excel 公式注入：非纯数字的 = + - @ 开头加单引号，纯数字不受影响', () => {
    const csv = toCsvString(['a'], [['=1+1'], ['-73.5'], ['+cmd|calc'], ['@SUM(A1)'], ['普通'], ['=SUM(B1:B2)']]);
    const lines = csv.trim().split('\r\n');
    assert.equal(lines[1], "'=1+1");
    assert.equal(lines[2], '-73.5');
    assert.equal(lines[3], "'+cmd|calc");
    assert.equal(lines[4], "'@SUM(A1)");
    assert.equal(lines[5], '普通');
    assert.equal(lines[6], "'=SUM(B1:B2)");

    const file = write('r15.csv', '名称,经度,纬度\n=1+1,120.625,31.3083\n-73.5,118.7956,32.0712\n');
    const r = convertDataset(file, { outDir: join(tmp, 'r15out'), from: 'wgs84' });
    const clean = readFileSync(r.outputs[0].path, 'utf8');
    assert.ok(clean.includes("'=1+1"));
    assert.ok(clean.includes('-73.5,118.7956'));
  });
});
