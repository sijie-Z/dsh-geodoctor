/**
 * 端到端示例回归：对 examples/ 下 12 个合成场景逐一断言体检结论、剔除行、位移范围与收敛精度。
 * 运行：npm run demo        （输出写到 .scratch/demo-out/，不污染 examples/output）
 */
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { analyzeDataset } from '../src/inspect.js';
import { convertDataset } from '../src/convert.js';
import { diagnoseCrs } from '../src/diagnose-crs.js';
import { verifyAuditBundle } from '../src/verify.js';
import { haversineMeters, wgs84ToGcj02 } from '../src/crs.js';
import { PROJECT_ROOT, example } from '../test/helpers.js';

const outRoot = join(PROJECT_ROOT, '.scratch', 'demo-out');
rmSync(outRoot, { recursive: true, force: true });

let passed = 0;
function check(name, condition, detail = '') {
  if (!condition) {
    console.error(`  FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
    process.exitCode = 1;
    return;
  }
  passed += 1;
  console.log(`  ok    ${name}${detail ? ` (${detail})` : ''}`);
}

const BASE = {
  苏州金鸡湖: [120.625, 31.3083],
  南京玄武湖: [118.7956, 32.0712],
  杭州西湖: [120.1333, 30.2333],
  上海佘山: [121.1862, 31.0963],
  合肥巢湖: [117.55, 31.62],
  北京颐和园: [116.2756, 39.9999],
  天津海河: [117.201, 39.0842],
  武汉东湖: [114.41, 30.55],
};
const maxError = (geo) => {
  let worst = 0;
  for (const f of geo.features) {
    const name = f.properties['站点'] ?? f.properties.name ?? f.properties['名称'];
    const base = BASE[name];
    if (!base) continue;
    worst = Math.max(worst, haversineMeters(f.geometry.coordinates[0], f.geometry.coordinates[1], base[0], base[1]));
  }
  return worst;
};

console.log('1) messy_field_samples.csv — 脏数据体检与剔除留痕');
{
  const a = analyzeDataset(example('messy_field_samples.csv'));
  check('结论 needs_confirmation', a.verdict === 'needs_confirmation');
  check('14 有效 / 5 剔除', a.stats.validRows === 14 && a.stats.errorRows === 5);
  check('剔除行号 14–18', JSON.stringify(a.excludedRows.map((e) => e.row)) === '[14,15,16,17,18]');
  check('度分秒 2 / 低精度 2 / 重复 1 组 / 境外 1', a.stats.dmsNormalized === 2 && a.stats.lowPrecisionRows === 2 && a.stats.duplicateGroups === 1 && a.stats.outsideChinaRows === 1);
  const h = Object.fromEntries(a.crs.hypotheses.map((x) => [x.from, x]));
  check('GCJ-02 假设位移 300–700 m', h.gcj02.meanShiftMeters > 300 && h.gcj02.meanShiftMeters < 700, `${h.gcj02.meanShiftMeters} m`);
  check('BD-09 假设最大位移 1300–1800 m', h.bd09.maxShiftMeters > 1300 && h.bd09.maxShiftMeters < 1800, `${h.bd09.maxShiftMeters} m`);
  const r = convertDataset(example('messy_field_samples.csv'), { from: 'wgs84', outDir: join(outRoot, 'messy') });
  check('转换纳入 14、剔除 5、methodText 记录', r.stats.convertedRows === 14 && r.excluded.length === 5 && r.methodText.includes('剔除 5 条'));
}

console.log('2) amap_poi_gcj02.xlsx — 高德 POI 逐行来源纠偏');
{
  const r = convertDataset(example('amap_poi_gcj02.xlsx'), { outDir: join(outRoot, 'amap') });
  check('10 行全部转换', r.stats.convertedRows === 10);
  check('平均位移 400–700 m', r.shift.meanMeters > 400 && r.shift.meanMeters < 700, `${r.shift.meanMeters} m`);
  const geo = JSON.parse((await import('node:fs')).readFileSync(r.outputs[1].path, 'utf8'));
  check('收敛到基准点 < 3 m', maxError(geo) < 3, `最大 ${maxError(geo).toFixed(2)} m`);
}

console.log('3) baidu_poi_bd09.csv — 文件名线索推断 BD-09');
{
  const r = convertDataset(example('baidu_poi_bd09.csv'), { outDir: join(outRoot, 'baidu') });
  check('来源推断为 bd09 且有提醒', r.from === 'bd09' && r.warnings.some((w) => w.includes('推断')));
  check('平均位移 1000–1400 m', r.shift.meanMeters > 1000 && r.shift.meanMeters < 1400, `${r.shift.meanMeters} m`);
}

console.log('4) paper_appendix_dms.csv — 度分秒归一化');
{
  const a = analyzeDataset(example('paper_appendix_dms.csv'), { from: 'wgs84' });
  check('5 行度分秒、0 错误', a.stats.dmsNormalized === 5 && a.stats.errorRows === 0);
}

console.log('5) swapped_columns.csv — 经纬列反序证据化交换');
{
  const r = convertDataset(example('swapped_columns.csv'), { from: 'wgs84', outDir: join(outRoot, 'swapped') });
  const geo = JSON.parse((await import('node:fs')).readFileSync(r.outputs[1].path, 'utf8'));
  check('交换后苏州点 = 120.625, 31.3083', Math.abs(geo.features[0].geometry.coordinates[0] - 120.625) < 1e-9 && Math.abs(geo.features[0].geometry.coordinates[1] - 31.3083) < 1e-9);
  check('methodText 记录反序修正', r.methodText.includes('修正经/纬列反序 1 处'));
}

console.log('6) mixed_sources.csv — 5 种坐标系逐行统一');
{
  const a = analyzeDataset(example('mixed_sources.csv'));
  check('5 种来源、8 行、ready', a.crs.sources.length === 5 && a.stats.validRows === 8 && a.verdict === 'ready');
  const r = convertDataset(example('mixed_sources.csv'), { outDir: join(outRoot, 'mixed') });
  const geo = JSON.parse((await import('node:fs')).readFileSync(r.outputs[1].path, 'utf8'));
  check('位移均值 441 m / 最大 1348 m', Math.abs(r.shift.meanMeters - 441.3) < 3 && Math.abs(r.shift.maxMeters - 1347.9) < 5, `${r.shift.meanMeters} / ${r.shift.maxMeters}`);
  check('8 个点全部收敛 < 3 m', geo.features.length === 8 && maxError(geo) < 3, `最大 ${maxError(geo).toFixed(2)} m`);
}

console.log('7) projected_points.csv — 投影坐标先阻断、指定 EPSG:3857 后还原');
{
  const a = analyzeDataset(example('projected_points.csv'));
  check('无 from 时 blocked + PROJECTED_COORDS', a.verdict === 'blocked' && a.issueCounts.PROJECTED_COORDS === 1);
  const r = convertDataset(example('projected_points.csv'), { from: 'epsg3857', outDir: join(outRoot, 'merc') });
  const geo = JSON.parse((await import('node:fs')).readFileSync(r.outputs[1].path, 'utf8'));
  check('4 行转换、误差 < 0.1 m', r.stats.convertedRows === 4 && maxError(geo) < 0.1, `最大 ${maxError(geo).toFixed(4)} m`);
}

console.log('8) sample_points.geojson — GeoJSON 转 GCJ-02');
{
  const r = convertDataset(example('sample_points.geojson'), { to: 'gcj02', outDir: join(outRoot, 'geo') });
  const geo = JSON.parse((await import('node:fs')).readFileSync(r.outputs[1].path, 'utf8'));
  const expected = wgs84ToGcj02(120.625, 31.3083);
  check('10 个要素转换、坐标与 gcoord 一致', geo.features.length === 10 && Math.abs(geo.features[0].geometry.coordinates[0] - expected[0]) < 2e-6);
  check('保留原始属性并补充 geodoctor_source_crs', geo.features[0].properties['名称'] === '苏州金鸡湖' && geo.features[0].properties.geodoctor_source_crs === 'wgs84');
}

console.log('9) cgcs2000_gk_zone40.csv — 含带号高斯-克吕格反算落点确认与高精度转换');
{
  const a = analyzeDataset(example('cgcs2000_gk_zone40.csv'));
  check('自动识别 EPSG:4528 并进入 needs_confirmation', a.verdict === 'needs_confirmation' && a.crs.projectedHint?.suggestedCrs === 'epsg:4528');
  const r = convertDataset(example('cgcs2000_gk_zone40.csv'), { from: 'epsg:4528', outDir: join(outRoot, 'gk40') });
  const geo = JSON.parse((await import('node:fs')).readFileSync(r.outputs[1].path, 'utf8'));
  check('高斯-克吕格还原误差 < 0.01 m', maxError(geo) < 0.01, `最大 ${maxError(geo).toFixed(4)} m`);
  const v = verifyAuditBundle(join(outRoot, 'gk40'));
  check('输出目录 SHA-256 完整性核验通过', v.ok && v.verdict === 'verified', `${v.passedCount}/${v.checkedCount}`);
}

console.log('10) combined_wkt_samples.csv — 合并坐标列 / WKT 自动拆解');
{
  const a = analyzeDataset(example('combined_wkt_samples.csv'), { from: 'wgs84' });
  check('自动拆解合并列并解析 3 条记录', a.verdict === 'ready' && a.mapping.combinedSplit === true && a.stats.validRows === 3);
}

console.log('11) field_track.gpx — 野外 GPX 航点解析');
{
  const a = analyzeDataset(example('field_track.gpx'));
  check('GPX 默认 WGS84、ready', a.verdict === 'ready' && a.input.format === 'gpx' && a.stats.validRows >= 3);
}

console.log('12) diagnoseCrs — 未知高德 POI 用基准参考文件反推');
{
  const d = diagnoseCrs(example('amap_poi_gcj02.xlsx'), { referencePath: example('clean_points.csv') });
  check('数学反推高置信度识别 gcj02', d.verdict === 'identified' && d.confidence === 'high' && d.recommendedFrom === 'gcj02');
}

if (process.exitCode) {
  console.error(`\ndemo 失败：${passed} 项通过，存在未通过项`);
} else {
  console.log(`\ndemo 全部通过：${passed} 项断言（输出目录 .scratch/demo-out/）`);
}
