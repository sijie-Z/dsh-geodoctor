import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { PROJECT_ROOT, makeTmpDir } from './helpers.js';

const BIN = join(PROJECT_ROOT, 'bin', 'geodoctor.js');
const tmp = makeTmpDir('cli');
after(() => rmSync(tmp, { recursive: true, force: true }));

function run(...args) {
  return spawnSync(process.execPath, [BIN, ...args], { cwd: PROJECT_ROOT, encoding: 'utf8' });
}

// '名称,经度,纬度\n苏州,120.625,31.3083\n' 的 GBK 编码
const GBK_BASE64 = 'w/uzxiy+rbbILM6ztsgKy9XW3SwxMjAuNjI1LDMxLjMwODMK';

describe('CLI：帮助与版本', () => {
  test('--version / version', () => {
    assert.equal(run('--version').stdout.trim(), '0.2.0');
    assert.equal(run('version').status, 0);
    assert.equal(run('version').stdout.trim(), '0.2.0');
  });

  test('--help / 无参数 / help 子命令', () => {
    for (const args of [['--help'], [], ['help']]) {
      const r = run(...args);
      assert.equal(r.status, 0);
      assert.ok(r.stdout.includes('GeoDoctor 经纬体检官'));
      assert.ok(r.stdout.includes('geodoctor inspect <文件>'));
      assert.ok(r.stdout.includes('geodoctor convert <文件>'));
      assert.ok(r.stdout.includes('--from <crs>'));
      assert.ok(r.stdout.includes('支持格式：CSV / TSV / TXT、XLSX、GeoJSON、KML、GPX、Shapefile'));
    }
  });
});

describe('CLI：inspect', () => {
  test('人类可读输出：结论、证据、假设位移表与下一步', () => {
    const r = run('inspect', 'examples/messy_field_samples.csv');
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.stdout.includes('GeoDoctor 体检报告 · messy_field_samples.csv'));
    assert.ok(r.stdout.includes('结论：需确认来源坐标系'));
    assert.ok(r.stdout.includes('[ERROR] MISSING_COORD'));
    assert.ok(r.stdout.includes('来源坐标系假设'));
    assert.ok(r.stdout.includes('需要问用户的问题'));
  });

  test('--json 输出摘要（不含 records）', () => {
    const r = run('inspect', 'examples/messy_field_samples.csv', '--json');
    assert.equal(r.status, 0, r.stderr);
    const data = JSON.parse(r.stdout);
    assert.equal(data.verdict, 'needs_confirmation');
    assert.equal(data.stats.validRows, 14);
    assert.equal(data.stats.errorRows, 5);
    assert.equal(data.records, undefined);
    assert.equal(data.crs.hypotheses.length, 3);
    assert.equal(data.excludedRows.length, 5);
    assert.ok(data.issues.length <= 200);
  });

  test('显式参数：--from / --region / --lon-col / --lat-col', () => {
    const r = run('inspect', 'examples/messy_field_samples.csv', '--from', 'wgs84', '--region', 'global', '--lon-col', '经度', '--lat-col', '3', '--json');
    assert.equal(r.status, 0, r.stderr);
    const data = JSON.parse(r.stdout);
    assert.equal(data.verdict, 'ready');
    assert.equal(data.crs.resolution, 'explicit');
    assert.equal(data.stats.region, 'global');
    assert.equal(data.stats.outsideChinaRows, 0);
    assert.equal(data.mapping.lon.source, 'user');
  });

  test('GeoJSON 与 XLSX 输入', () => {
    const geo = JSON.parse(run('inspect', 'examples/sample_points.geojson', '--json').stdout);
    assert.equal(geo.verdict, 'ready');
    assert.equal(geo.mapping.kind, 'geojson');
    const xlsx = JSON.parse(run('inspect', 'examples/amap_poi_gcj02.xlsx', '--sheet', '0', '--json').stdout);
    assert.equal(xlsx.verdict, 'ready');
    assert.equal(xlsx.stats.validRows, 10);
  });

  test('--no-header + --delimiter tab + 列序号 + --region', () => {
    const file = join(tmp, 'noheader.tsv');
    writeFileSync(file, '120.625\t31.3083\n118.7956\t32.0712\n', 'utf8');
    const r = run('inspect', file, '--no-header', '--delimiter', 'tab', '--lon-col', '0', '--lat-col', '1', '--from', 'wgs84', '--region', 'china', '--json');
    assert.equal(r.status, 0, r.stderr);
    const data = JSON.parse(r.stdout);
    assert.equal(data.verdict, 'ready');
    assert.equal(data.stats.validRows, 2);
    assert.equal(data.mapping.lon.source, 'user');
    assert.equal(data.stats.region, 'china');
  });

  test('--encoding gbk 显式指定编码；--header 显式声明表头', () => {
    const gbk = join(tmp, 'gbk.csv');
    writeFileSync(gbk, Buffer.from(GBK_BASE64, 'base64'));
    const r = run('inspect', gbk, '--encoding', 'gbk', '--header', '--json');
    assert.equal(r.status, 0, r.stderr);
    const data = JSON.parse(r.stdout);
    assert.equal(data.stats.validRows, 1);
    assert.equal(data.mapping.lon.name, '经度');
  });

  test('--header-row 指定表头行；非法值报 INVALID_ARGS', () => {
    const file = join(tmp, 'titled.csv');
    writeFileSync(file, '野外样点统计表,,,\n编号,名称,经度,纬度\nS01,甲,120.625,31.3083\nS02,乙,118.7956,32.0712\n', 'utf8');
    const noFlag = run('inspect', file, '--from', 'wgs84');
    assert.equal(noFlag.status, 1);
    assert.ok(noFlag.stderr.includes('headerRow'));
    const ok = run('inspect', file, '--header-row', '2', '--from', 'wgs84', '--json');
    assert.equal(ok.status, 0, ok.stderr);
    const data = JSON.parse(ok.stdout);
    assert.equal(data.verdict, 'ready');
    assert.equal(data.stats.validRows, 2);
    assert.deepEqual(data.excludedRows, []);
    const bad = run('inspect', file, '--header-row', '0');
    assert.equal(bad.status, 1);
    assert.ok(bad.stderr.includes('[INVALID_ARGS]'));
  });

  test('错误路径与退出码', () => {
    const missing = run('inspect', 'no/such/file.csv');
    assert.equal(missing.status, 1);
    assert.ok(missing.stderr.includes('[FILE_NOT_FOUND]'));

    const badCol = run('inspect', 'examples/clean_points.csv', '--lon-col', '不存在');
    assert.equal(badCol.status, 1);
    assert.ok(badCol.stderr.includes('[COLUMN_NOT_FOUND]'));
    assert.ok(badCol.stderr.includes('提示：可用列'));

    const badCrs = run('inspect', 'examples/clean_points.csv', '--from', 'nope');
    assert.equal(badCrs.status, 1);
    assert.ok(badCrs.stderr.includes('[INVALID_CRS]'));

    const badRegion = run('inspect', 'examples/clean_points.csv', '--region', 'mars');
    assert.equal(badRegion.status, 1);
    assert.ok(badRegion.stderr.includes('[INVALID_ARGS]'));

    const missingValue = run('inspect', 'examples/clean_points.csv', '--from');
    assert.equal(missingValue.status, 1);
    assert.ok(missingValue.stderr.includes('[INVALID_ARGS]'));

    const noFile = run('inspect');
    assert.equal(noFile.status, 1);
    assert.ok(noFile.stderr.includes('缺少数据文件路径'));

    const unknown = run('frobnicate', 'x.csv');
    assert.equal(unknown.status, 1);
    assert.ok(unknown.stderr.includes('[UNKNOWN_COMMAND]'));

    const badJson = run('inspect', 'examples/broken.geojson');
    assert.equal(badJson.status, 1);
    assert.ok(badJson.stderr.includes('[FILE_NOT_FOUND]'));
  });
});

describe('CLI：convert', () => {
  test('转换高德 XLSX：人类可读输出与 JSON 输出', () => {
    const outDir = join(tmp, 'amap');
    const human = run('convert', 'examples/amap_poi_gcj02.xlsx', '--out', outDir, '--title', 'CLI 高德示例');
    assert.equal(human.status, 0, human.stderr);
    assert.ok(human.stdout.includes('GeoDoctor 转换完成'));
    assert.ok(human.stdout.includes('[report_html]'));
    assert.ok(human.stdout.includes('数据预处理说明（可写入论文方法/附录）'));
    assert.ok(existsSync(join(outDir, 'report.html')));
    assert.ok(existsSync(join(outDir, 'manifest.json')));
    const html = readFileSync(join(outDir, 'report.html'), 'utf8');
    assert.ok(html.includes('CLI 高德示例'));

    const outDir2 = join(tmp, 'amap-json');
    const jsonRun = run('convert', 'examples/amap_poi_gcj02.xlsx', '--out', outDir2, '--json');
    assert.equal(jsonRun.status, 0, jsonRun.stderr);
    const data = JSON.parse(jsonRun.stdout);
    assert.equal(data.ok, true);
    assert.equal(data.to, 'wgs84');
    assert.equal(data.outputs.length, 7);
    assert.equal(data.manifest, undefined);
    assert.ok(data.shift.meanMeters > 400 && data.shift.meanMeters < 700);
    assert.ok(data.methodText.includes('GCJ-02'));
    assert.ok(existsSync(data.manifestPath));
  });

  test('--dry-run 不写文件；--no-report 只写数据与清单；相对 --out 基于 cwd 解析', () => {
    const dryDir = join(tmp, 'dry');
    const dry = run('convert', 'examples/mixed_sources.csv', '--out', dryDir, '--dry-run', '--json');
    assert.equal(dry.status, 0, dry.stderr);
    const dryData = JSON.parse(dry.stdout);
    assert.equal(dryData.dryRun, true);
    assert.equal(dryData.reportPath, null);
    assert.equal(dryData.manifestPath, null);
    assert.equal(dryData.outputs.length, 7);
    assert.equal(existsSync(dryDir), false);

    const relOut = relative(PROJECT_ROOT, join(tmp, 'rel-report'));
    const noReport = run('convert', 'examples/clean_points.csv', '--from', 'wgs84', '--out', relOut, '--no-report', '--json');
    assert.equal(noReport.status, 0, noReport.stderr);
    const nrData = JSON.parse(noReport.stdout);
    assert.deepEqual(nrData.outputs.map((o) => o.kind), ['clean_csv', 'clean_geojson', 'reproduce_py', 'manifest']);
    assert.equal(nrData.reportPath, null);
    assert.ok(nrData.outDir.startsWith(tmp));
    assert.equal(existsSync(join(tmp, 'rel-report', 'report.html')), false);
  });

  test('--to gcj02 与 --from 显式转换；错误退出码', () => {
    const outDir = join(tmp, 'to-gcj');
    const r = run('convert', 'examples/clean_points.csv', '--from', 'wgs84', '--to', 'gcj02', '--out', outDir, '--json');
    assert.equal(r.status, 0, r.stderr);
    const data = JSON.parse(r.stdout);
    assert.equal(data.to, 'gcj02');
    assert.ok(data.shift.meanMeters > 300 && data.shift.meanMeters < 800);

    const needCrs = run('convert', 'examples/messy_field_samples.csv', '--out', join(tmp, 'fail-crs'));
    assert.equal(needCrs.status, 1);
    assert.ok(needCrs.stderr.includes('[CRS_REQUIRED]'));
    assert.ok(needCrs.stderr.includes('WGS84'));

    const blocked = run('convert', 'examples/projected_points.csv', '--out', join(tmp, 'fail-blocked'));
    assert.equal(blocked.status, 1);
    assert.ok(blocked.stderr.includes('[BLOCKED]'));

    const badTo = run('convert', 'examples/clean_points.csv', '--to', 'nope', '--from', 'wgs84');
    assert.equal(badTo.status, 1);
    assert.ok(badTo.stderr.includes('[INVALID_CRS]'));
  });

  test('convert 的 --out 目录不存在时自动创建', () => {
    const nested = join(tmp, 'deep', 'nested', 'out');
    mkdirSync(join(tmp, 'deep'), { recursive: true });
    const r = run('convert', 'examples/messy_field_samples.csv', '--from', 'wgs84', '--out', nested);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(join(nested, 'report.html')));
  });
});
