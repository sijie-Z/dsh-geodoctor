/**
 * 生成 v0.2.0 新增合成示例与预生成报告输出（examples/output/）。
 * 运行：node scripts/make-v02-examples.mjs
 */
import { writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wgs84ToProjected } from '../src/crs-proj.js';
import { convertDataset } from '../src/convert.js';
import { analyzeDataset, toPublicSummary } from '../src/inspect.js';
import { renderReportHtml } from '../src/report.js';
import { buildSvgMap } from '../src/svgmap.js';
import { mkdirSync } from 'node:fs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const examplesDir = join(ROOT, 'examples');
const outRoot = join(examplesDir, 'output');

// 1) CGCS2000 3°带 40带含带号米级坐标
const gkRows = [
  ['苏州金鸡湖', 120.625, 31.3083],
  ['杭州西湖', 120.1333, 30.2333],
  ['上海佘山', 121.1862, 31.0963],
].map(([name, lon, lat]) => {
  const [x, y] = wgs84ToProjected(lon, lat, 'epsg:4528');
  return `${name},${x.toFixed(3)},${y.toFixed(3)}`;
});
writeFileSync(join(examplesDir, 'cgcs2000_gk_zone40.csv'), `\uFEFFname,x,y\n${gkRows.join('\n')}\n`, 'utf8');

// 2) 单列合并坐标 / WKT / DMS
writeFileSync(
  join(examplesDir, 'combined_wkt_samples.csv'),
  `\uFEFFname,coord\n苏州金鸡湖,"120.625, 31.3083"\n南京玄武湖,"POINT(118.7956 32.0712)"\n杭州西湖,"120°08′E, 30°14′N"\n`,
  'utf8',
);

// 3) 野外 GPX 1.1 航点
writeFileSync(
  join(examplesDir, 'field_track.gpx'),
  `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="GeoDoctor Demo">
  <wpt lat="31.3083" lon="120.625"><name>苏州金鸡湖</name></wpt>
  <wpt lat="32.0712" lon="118.7956"><name>南京玄武湖</name></wpt>
  <wpt lat="30.2333" lon="120.1333"><name>杭州西湖</name></wpt>
</gpx>
`,
  'utf8',
);

// 4) 重新生成便携版 v0.2.0 预生成报告（零本机绝对路径泄露）
rmSync(outRoot, { recursive: true, force: true });
convertDataset(join(examplesDir, 'messy_field_samples.csv'), {
  from: 'wgs84',
  outDir: join(outRoot, 'messy_field_samples'),
  title: '野外样点体检（合成示例）',
});
convertDataset(join(examplesDir, 'amap_poi_gcj02.xlsx'), {
  outDir: join(outRoot, 'amap_poi_gcj02'),
  title: '高德 POI 坐标纠偏（合成示例）',
});
convertDataset(join(examplesDir, 'mixed_sources.csv'), {
  outDir: join(outRoot, 'mixed_sources'),
  title: '五源混合坐标系一键统一（合成示例）',
});

// 额外生成一份展示「needs_confirmation 假设位移表」的报告预览（examples/output/messy_needs_confirmation/report.html）
const messyNcDir = join(outRoot, 'messy_needs_confirmation');
mkdirSync(messyNcDir, { recursive: true });
const ncAnalysis = analyzeDataset(join(examplesDir, 'messy_field_samples.csv'));
const ncSummary = toPublicSummary(ncAnalysis, { maxIssues: 200 });
const ncManifest = {
  tool: 'geodoctor',
  version: ncAnalysis.version,
  generatedAt: new Date().toISOString(),
  input: { ...ncAnalysis.input, path: ncAnalysis.input.name, relativePath: ncAnalysis.input.name },
  params: { from: 'unknown', to: 'wgs84', region: 'auto', title: '野外样点待确认（needs_confirmation 示例）' },
  crs: { resolution: 'unknown', perRow: false, sources: [] },
  stats: ncAnalysis.stats,
  shift: { meanMeters: 0, maxMeters: 0, convertedRows: 0 },
  fixes: {
    swappedFixed: ncAnalysis.stats.swappedFixed,
    dmsNormalized: ncAnalysis.stats.dmsNormalized,
    lowPrecisionRows: ncAnalysis.stats.lowPrecisionRows,
    duplicateGroups: ncAnalysis.stats.duplicateGroups,
    outsideChinaRows: ncAnalysis.stats.outsideChinaRows,
  },
  scienceAudit: ncAnalysis.scienceAudit,
  excluded: ncAnalysis.excludedRows,
  outputs: [],
  assessment: {
    verdict: ncAnalysis.verdict,
    issueCounts: ncSummary.issueCounts,
    issueTotal: ncSummary.issueTotal,
    issuesTruncated: ncSummary.issuesTruncated,
    issues: ncSummary.issues,
    hypotheses: ncAnalysis.crs.hypotheses,
    questionForUser: ncAnalysis.crs.questionForUser,
  },
  methodText: '（待用户确认来源坐标系后执行转换并生成正式方法段落与 SHA-256 审计清单。）',
  compliance: [
    '来源坐标系未确认之前不执行坐标转换；本报告仅用于展示体检证据与各假设位移表。',
    '示意图仅展示点位与经纬网，不含行政界线底图。',
  ],
};
const ncSvg = buildSvgMap(ncAnalysis.points, { title: ncManifest.params.title, subtitle: '待确认来源 · 14 个有效点位示意', avoidLabelOverlap: true });
writeFileSync(join(messyNcDir, 'report.html'), renderReportHtml(ncManifest, ncAnalysis.points, { svg: ncSvg }), 'utf8');

console.log('generated v0.2 examples and refreshed examples/output/');
