import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { renderConvertText, renderDiagnoseText, renderInspectText } from '../src/render-text.js';
import { analyzeDataset, toPublicSummary } from '../src/inspect.js';
import { convertDataset } from '../src/convert.js';
import { rmSync } from 'node:fs';
import { example, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('render-text');
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));

describe('renderInspectText', () => {
  test('needs_confirmation：结论、列映射、问题、假设表、问题与下一步', () => {
    const summary = toPublicSummary(analyzeDataset(example('messy_field_samples.csv')));
    const text = renderInspectText(summary);
    assert.ok(text.startsWith('GeoDoctor 体检报告 · messy_field_samples.csv（CSV，19 条记录'));
    assert.ok(text.includes('结论：需确认来源坐标系（needs_confirmation）'));
    assert.ok(text.includes('列映射：经度=「经度」(2)，纬度=「纬度」(3)，标签列=「名称」'));
    assert.ok(text.includes('[ERROR] MISSING_COORD · 第 14 行：经度为空；纬度为空'));
    assert.ok(text.includes('[WARN]  DUP_POINT · 第 3 行、第 12 行、第 13 行：'));
    assert.ok(text.includes('[INFO]  DMS_NORMALIZED · 第 2 行、第 5 行：'));
    assert.ok(text.includes('来源坐标系假设（若按该来源转换为 WGS84 的位移）：'));
    assert.ok(text.includes('- WGS84：平均 0.0 m / 最大 0.0 m'));
    assert.ok(text.includes('- GCJ-02（高德/腾讯）：平均'));
    assert.ok(text.includes('需要问用户的问题：这批坐标来自哪里？'));
    assert.ok(text.includes('下一步：'));
    assert.ok(text.includes('geodoctor_convert'));
    assert.ok(text.includes('回复要求（渐进式披露）'));
    assert.ok(text.includes('不要生成长篇 Word/PDF 复核报告'));
  });

  test('ready（含坐标系列、坐标系列展示）；截断提示', () => {
    const summary = toPublicSummary(analyzeDataset(example('mixed_sources.csv')));
    const text = renderInspectText(summary);
    assert.ok(text.includes('结论：通过（ready）'));
    assert.ok(text.includes('坐标系列=「坐标系」'));
    assert.ok(text.includes('来源坐标系：BD-09（百度）=2，CGCS2000=1，EPSG:3857（Web 墨卡托）=1，GCJ-02（高德/腾讯）=2，WGS84=2（解析方式：per-row）'));
    const messy = toPublicSummary(analyzeDataset(example('messy_field_samples.csv')));
    const truncated = renderInspectText({ ...messy, issues: messy.issues.slice(0, 1), issuesTruncated: true });
    assert.ok(truncated.includes('已截断'));
  });

  test('blocked、GeoJSON 几何分支、无问题无假设的极简摘要', () => {
    const blocked = renderInspectText(toPublicSummary(analyzeDataset(example('projected_points.csv'))));
    assert.ok(blocked.includes('结论：未通过（blocked）'));
    assert.ok(blocked.includes('[ERROR] PROJECTED_COORDS'));
    const geo = renderInspectText(toPublicSummary(analyzeDataset(example('sample_points.geojson'))));
    assert.ok(geo.includes('几何：10 个要素 / 10 个坐标位置（Point）'));
    assert.ok(geo.includes('来源坐标系：WGS84=10（解析方式：geojson）'));
    const minimal = renderInspectText({
      input: { name: 'a.csv', format: 'csv', rows: 1, bytes: 10 },
      mapping: { kind: 'table', lon: { name: 'lon', index: 0 }, lat: { name: 'lat', index: 1 } },
      crs: { resolution: 'explicit', sources: ['wgs84'], hypotheses: [], questionForUser: null },
      stats: { validRows: 1, totalRows: 1, errorRows: 0, dmsNormalized: 0, swappedFixed: false, lowPrecisionRows: 0, duplicateGroups: 0, outsideChinaRows: 0, crsCounts: { wgs84: 1 } },
      verdict: 'ready',
      issues: [],
      nextSteps: [],
    });
    assert.ok(minimal.includes('问题与提示') === false);
    assert.ok(minimal.includes('下一步') === false);
  });
});

describe('renderConvertText', () => {
  test('转换完成：来源/位移/剔除/输出/方法/提醒', () => {
    const r = convertDataset(example('messy_field_samples.csv'), { outDir: `${tmp}/messy`, from: 'wgs84' });
    const text = renderConvertText(r);
    assert.ok(text.startsWith('GeoDoctor 转换完成'));
    assert.ok(text.includes('坐标系：WGS84 → WGS84'));
    assert.ok(text.includes('纳入 14 条有效样点，剔除 5 行'));
    assert.ok(text.includes('水平位移：平均 0.00 m / 最大 0.00 m'));
    assert.ok(text.includes('- 第 14 行：MISSING_COORD'));
    assert.ok(text.includes('[clean_csv]'));
    assert.ok(text.includes('[report_html]'));
    assert.ok(text.includes('数据预处理说明（可写入论文方法/附录）：'));
    assert.ok(text.includes('提醒：'));
  });

  test('dry-run 与逐行来源、无提醒的分支', () => {
    const dry = convertDataset(example('mixed_sources.csv'), { outDir: `${tmp}/mixed-dry`, dryRun: true });
    const text = renderConvertText(dry);
    assert.ok(text.startsWith('GeoDoctor 转换预览（dry-run，未写文件）'));
    assert.ok(text.includes('坐标系：逐行来源（按行分别转换） → WGS84'));
    assert.ok(text.includes('计划输出的文件：'));
    assert.ok(text.includes('剔除 0 行'));
    const manyExcluded = { ...dry, excluded: Array.from({ length: 25 }, (_, i) => ({ row: i + 2, codes: ['OUT_OF_RANGE'] })), warnings: [] };
    const manyText = renderConvertText(manyExcluded);
    assert.ok(manyText.includes('… 共 25 行'));
    assert.ok(!manyText.includes('提醒：'));
  });
});

describe('renderDiagnoseText', () => {
  test('mixed_crs_suspected 输出严禁整表单一转换提示', () => {
    const text = renderDiagnoseText({
      targetName: 'mixed.csv',
      verdict: 'mixed_crs_suspected',
      confidence: 'medium',
      matchedAnchors: 6,
      summary: '检测到疑似混合坐标系',
      rankings: [],
      mixedSubgroups: [{ label: 'WGS84', count: 3, rows: [2, 3, 4], meanResidualMeters: 0.0 }],
    });
    assert.ok(text.includes('疑似混合坐标系污染（mixed_crs_suspected）'));
    assert.ok(text.includes('严禁整表按单一坐标系转换'));
  });
});
