import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, renderReportHtml, renderReportMarkdown } from '../src/report.js';

function baseManifest(overrides = {}) {
  return {
    tool: 'geodoctor',
    version: '0.1.0',
    generatedAt: '2026-12-22T00:00:00.000Z',
    input: { name: '样点表.csv', format: 'csv', bytes: 1200, sha256: 'a'.repeat(64), rows: 19 },
    params: { from: 'gcj02', to: 'wgs84', region: 'auto', title: '测试报告标题' },
    crs: { resolution: 'explicit', perRow: false, sources: [{ crs: 'gcj02', count: 10 }] },
    stats: {
      totalRows: 19,
      validRows: 14,
      errorRows: 0,
      dmsNormalized: 2,
      swappedFixed: false,
      lowPrecisionRows: 2,
      duplicateGroups: 1,
      outsideChinaRows: 1,
      convertedRows: 14,
    },
    shift: { meanMeters: 512.34, maxMeters: 648.12, convertedRows: 14 },
    fixes: { swappedFixed: false, dmsNormalized: 2, lowPrecisionRows: 2, duplicateGroups: 1, outsideChinaRows: 1 },
    excluded: [{ row: 14, codes: ['MISSING_COORD'] }],
    outputs: [
      { kind: 'clean_csv', path: 'out/样点表_clean.csv', bytes: 512, sha256: 'b'.repeat(64) },
      { kind: 'clean_geojson', path: 'out/样点表_clean.geojson', bytes: 2048, sha256: 'c'.repeat(64) },
      { kind: 'report_html', path: 'out/report.html', bytes: 3 * 1024 * 1024, sha256: 'd'.repeat(64) },
    ],
    assessment: { verdict: 'ready', issueCounts: { LOW_PRECISION: 1 }, issues: [] },
    methodText: '数据预处理说明：原始数据共 19 条记录。',
    compliance: ['本报告不构成标准地图。', '仅在本机处理。'],
    ...overrides,
  };
}

describe('escapeHtml', () => {
  test('转义五类字符与空值', () => {
    assert.equal(escapeHtml('<a href="x" title=\'y\'>&</a>'), '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
    assert.equal(escapeHtml(0), '0');
  });
});

describe('renderReportHtml', () => {
  test('ready 报告：标题、卡片、问题清单、方法、输出文件与合规', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"><circle r="4"/></svg>';
    const html = renderReportHtml(baseManifest(), [], { svg });
    assert.ok(html.startsWith('<!doctype html>'));
    assert.ok(html.includes('<html lang="zh-CN">'));
    assert.ok(html.includes('测试报告标题'));
    assert.ok(html.includes('verdict-ok'));
    assert.ok(html.includes('体检通过'));
    assert.ok(html.includes('14'));
    assert.ok(html.includes('GCJ-02（高德/腾讯） ×10'));
    assert.ok(html.includes('648.1 m'));
    assert.ok(html.includes('512.3 m'));
    assert.ok(html.includes('未发现任何问题。'));
    assert.ok(html.includes(svg));
    assert.ok(html.includes('数据预处理说明：原始数据共 19 条记录。'));
    assert.ok(html.includes('清洗后表格（CSV）'));
    assert.ok(html.includes('512 B'));
    assert.ok(html.includes('2.0 KB'));
    assert.ok(html.includes('3.00 MB'));
    assert.ok(html.includes('sha256 bbbbbbbbbb…'));
    assert.ok(html.includes('本报告不构成标准地图。'));
    assert.ok(html.includes('GeoDoctor'));
    assert.ok(!html.includes('来源坐标系待确认'));
  });

  test('ready 但有无效行：横幅显示「可转换 · 另有 N 行将被剔除」；来源依据随 resolution 变化', () => {
    const base = baseManifest();
    const withErrors = baseManifest({ stats: { ...base.stats, errorRows: 5, validRows: 14 } });
    const htmlErr = renderReportHtml(withErrors, [], {});
    assert.ok(htmlErr.includes('可转换 · 另有 5 行将被剔除'));
    assert.ok(htmlErr.includes('有 5 行无效坐标不会进入结果'));
    assert.ok(!htmlErr.includes('体检通过'));
    const mdErr = renderReportMarkdown(withErrors);
    assert.ok(mdErr.includes('**可转换 · 另有 5 行将被剔除**'));
    assert.ok(htmlErr.includes('依据：用户显式指定（from）'));
    const hinted = renderReportHtml(baseManifest({ crs: { resolution: 'hint', perRow: false, sources: [{ crs: 'gcj02', count: 10 }] } }), [], {});
    assert.ok(hinted.includes('依据：表头/文件名线索推断（请核对）'));
    const geo = renderReportHtml(baseManifest({ crs: { resolution: 'geojson', perRow: false, sources: [{ crs: 'wgs84', count: 10 }] } }), [], {});
    assert.ok(geo.includes('依据：GeoJSON 声明 / RFC 7946 默认'));
  });

  test('needs_confirmation：warn 结论 + 假设位移表 + 要问的问题', () => {
    const manifest = baseManifest({
      assessment: {
        verdict: 'needs_confirmation',
        issues: [],
        questionForUser: '这批坐标来自哪里？① WGS84 ② GCJ-02',
        hypotheses: [
          { from: 'wgs84', meanShiftMeters: 0, maxShiftMeters: 0, note: 'GPS 实测' },
          { from: 'gcj02', meanShiftMeters: 512.3, maxShiftMeters: 648.1, note: '高德/腾讯 <拾取>' },
        ],
      },
    });
    const html = renderReportHtml(manifest, [], {});
    assert.ok(html.includes('verdict-warn'));
    assert.ok(html.includes('需要确认来源坐标系'));
    assert.ok(html.includes('来源坐标系待确认'));
    assert.ok(html.includes('这批坐标来自哪里？① WGS84 ② GCJ-02'));
    assert.ok(html.includes('512.3 m'));
    assert.ok(html.includes('高德/腾讯 &lt;拾取&gt;'));
    assert.ok(html.includes('未生成地图。'));
  });

  test('blocked：bad 结论；问题表格渲染（行号/多行数组/截断说明）', () => {
    const many = Array.from({ length: 130 }, (_, i) => ({
      code: i === 0 ? 'PROJECTED_COORDS' : `CODE_${i}`,
      severity: i === 0 ? 'error' : i % 2 === 0 ? 'warning' : 'info',
      row: 2 + i,
      rows: i === 1 ? [3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : undefined,
      message: `第 ${i} 条问题 <b>加粗</b>`,
    }));
    const html = renderReportHtml(baseManifest({ assessment: { verdict: 'blocked', issues: many } }), [], {});
    assert.ok(html.includes('verdict-bad'));
    assert.ok(html.includes('体检未通过'));
    assert.ok(html.includes('sev-error'));
    assert.ok(html.includes('sev-warning'));
    assert.ok(html.includes('sev-info'));
    assert.ok(html.includes('第 2 行'));
    assert.ok(html.includes('第 3 行、第 4 行、第 5 行、第 6 行、第 7 行、第 8 行、第 9 行、第 10 行 等'));
    assert.ok(html.includes('仅显示前 120 条，共 130 条'));
    assert.ok(html.includes('第 0 条问题 &lt;b&gt;加粗&lt;/b&gt;'));
    assert.ok(!html.includes('<b>加粗</b>'));
  });

  test('所有动态内容都做 HTML 转义，防止报告注入', () => {
    const evil = '<script>alert("x")</script>';
    const manifest = baseManifest({
      params: { from: 'gcj02', to: 'wgs84', region: 'auto', title: evil },
      input: { name: `${evil}.csv`, format: 'csv', rows: 1 },
      outputs: [{ kind: 'clean_csv', path: `out/${evil}.csv`, bytes: 1, sha256: '<x>' }],
      methodText: `说明 ${evil}`,
      compliance: [`条款 ${evil}`],
      generatedAt: `2026-01-01${evil}`,
      assessment: { verdict: 'ready', issues: [{ code: evil, severity: 'warning', message: evil, row: 2 }] },
    });
    const html = renderReportHtml(manifest, [], { svg: '<svg><title>图</title></svg>' });
    assert.ok(!html.includes('<script>alert'));
    assert.ok(html.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'));
    const md = renderReportMarkdown(manifest);
    assert.ok(md.includes(evil), 'Markdown 不做 HTML 转义（由渲染器负责）');
  });

  test('修正项与来源缺省的卡片文案；issues 缺省字段容错', () => {
    const manifest = baseManifest({
      stats: { ...baseManifest().stats, swappedFixed: true, dmsNormalized: 0, lowPrecisionRows: 0 },
      fixes: { swappedFixed: true, dmsNormalized: 0, lowPrecisionRows: 0 },
      crs: { resolution: 'unknown', perRow: true, sources: [{ crs: 'unknown', count: 3 }] },
      shift: undefined,
      outputs: [],
      compliance: [],
      assessment: { verdict: 'mystery', issues: [{ code: 'X', severity: 'weird', message: 'm' }, { code: 'Y', severity: 'info', message: 'n', rows: [1, 2] }] },
    });
    const html = renderReportHtml(manifest, [], {});
    assert.ok(html.includes('verdict-ok'), '未知结论回退为 ready 样式');
    assert.ok(html.includes('经/纬列反序 1 处'));
    assert.ok(html.includes('未标明'));
    assert.ok(html.includes('0 m'));
    assert.ok(html.includes('依据：逐行「坐标系」列，按行转换'));
    assert.ok(html.includes('第 1 行、第 2 行'));
  });

  test('UI 回归：多源标题不堆叠、Clark-Evans 不重复结论、unknown 依据如实显示、时间戳可读', () => {
    const manifest = baseManifest({
      generatedAt: '2026-12-23T08:18:59.780Z',
      crs: {
        resolution: 'unknown',
        perRow: false,
        sources: [
          { crs: 'wgs84', count: 2 },
          { crs: 'gcj02', count: 3 },
        ],
      },
      scienceAudit: {
        distortion: { centroidLat: 31.2, webMercatorAreaDistortionPct: 36.7, webMercatorLengthDistortionPct: 16.9, recommendedProjection: { epsg: 'Albers Equal Area (CN)', reason: '跨度大' } },
        pattern: { clarkEvansR: 1.479, zScore: 2.9, classification: 'dispersed', hullAreaKm2: 1581273.6, observedMeanNnKm: 128.77, summary: '倾向均匀分布（Clark-Evans R=1.479，z=2.9，凸包面积 1581273.6 km²）。' },
        leakage: { riskLevel: 'low', recommendedBlockKm: 200, summary: '低空间泄露风险。' },
      },
    });
    const html = renderReportHtml(manifest, [], {});
    assert.ok(html.includes('2 种来源 → WGS84'));
    assert.ok(html.includes('依据：未标明'));
    assert.ok(html.includes('2026-12-23 08:18 UTC'));
    assert.ok(html.includes('1,581,273.6\u00a0km²'));
    assert.ok(html.includes('投影畸变与推荐投影'));
    assert.equal(html.split('倾向均匀分布').length - 1, 1, 'Clark-Evans 判定文字不应重复出现');
  });
});

describe('renderReportMarkdown', () => {
  test('概览表、问题表、剔除行、输出与合规', () => {
    const manifest = baseManifest({
      assessment: {
        verdict: 'ready',
        issues: [{ code: 'LOW_PRECISION', severity: 'warning', message: '含 | 竖线', rows: [7, 20] }, { code: 'DMS_NORMALIZED', severity: 'info', message: '已归一化', row: 2 }],
      },
    });
    const md = renderReportMarkdown(manifest);
    assert.ok(md.startsWith('# GeoDoctor 体检报告 · 测试报告标题'));
    assert.ok(md.includes('- 输入文件：`样点表.csv`（CSV，19 条记录）'));
    assert.ok(md.includes('- 结论：**体检通过**'));
    assert.ok(md.includes('| 有效样点 | 14 / 19 |'));
    assert.ok(md.includes('| 来源坐标系 | GCJ-02（高德/腾讯） ×10 → WGS84 |'));
    assert.ok(md.includes('| 转换位移 | 均值 512.3 m，最大 648.1 m |'));
    assert.ok(md.includes('## 问题清单（2）'));
    assert.ok(md.includes('| 提醒 | `LOW_PRECISION` | 第 7 行、第 20 行 | 含 \\| 竖线 |'));
    assert.ok(md.includes('| 信息 | `DMS_NORMALIZED` | 第 2 行 | 已归一化 |'));
    assert.ok(md.includes('## 被剔除的行（1）'));
    assert.ok(md.includes('- 第 14 行：MISSING_COORD'));
    assert.ok(md.includes('> 数据预处理说明：原始数据共 19 条记录。'));
    assert.ok(md.includes('- 清洗后表格（CSV）：`out/样点表_clean.csv`'));
    assert.ok(md.includes('- 本报告不构成标准地图。'));
  });

  test('问题超过 80 条时截断并说明；无问题时省略问题清单', () => {
    const many = Array.from({ length: 85 }, (_, i) => ({ code: 'C', severity: 'warning', message: `m${i}` }));
    const mdMany = renderReportMarkdown(baseManifest({ assessment: { verdict: 'ready', issues: many } }));
    assert.ok(mdMany.includes('> 仅列出前 80 条，共 85 条。'));
    const mdNone = renderReportMarkdown(baseManifest());
    assert.ok(!mdNone.includes('## 问题清单'));
    assert.ok(mdNone.includes('- 原始坐标系：'.replace('原始坐标系', '来源坐标系')) || mdNone.includes('| 来源坐标系 |'));
  });

  test('缺省字段的容错', () => {
    const md = renderReportMarkdown({ version: '0.1.0', input: { name: 'x.csv', format: 'csv' }, assessment: {}, params: {} });
    assert.ok(md.includes('# GeoDoctor 体检报告 · x.csv'));
    assert.ok(md.includes('| 有效样点 | 0 / 0 |'));
    assert.ok(md.includes('| 来源坐标系 | 未标明 → 未标明 |'));
  });
});
