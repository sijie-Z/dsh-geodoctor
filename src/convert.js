/**
 * 纠偏转换：在体检结论之上执行坐标转换，输出清洗表、GeoJSON、审计清单、方法学段落与报告。
 * 原始文件永不被修改；所有写入只发生在输出目录。
 */
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { GeodoctorError } from './errors.js';
import { analyzeDataset, analyzeDatasetAsync, requireCrs, toPublicSummary, TOOL_VERSION } from './inspect.js';
import { getCrsLabel, WEB_MERCATOR_MAX_LAT, convertPoint, haversineMeters, isGeographic, toWgs84 } from './crs.js';
import { buildSvgMap } from './svgmap.js';
import { renderReportHtml, renderReportMarkdown } from './report.js';
import { buildReproduceScript } from './reproduce.js';
import { isPositionLike } from './geojson.js';

const EXCLUDED_CODE_LABELS = {
  MISSING_COORD: '坐标缺失',
  UNPARSEABLE_COORD: '无法解析',
  OUT_OF_RANGE: '超出范围',
  ZERO_COORD: '零坐标占位',
  PROJECTED_COORDS: '投影坐标',
  UNSUPPORTED_CRS: '不支持的坐标系',
  NO_VALID_ROWS: '无有效样点',
  EMPTY_GEOMETRY: '几何为空',
  PARTIAL_FEATURE: '要素含无效坐标（整体剔除）',
  FEATURE_EXCLUDED: '要素含无效坐标（整体剔除）',
};

function sha256Text(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function safeBaseName(filePath) {
  const raw = basename(filePath, extname(filePath));
  const cleaned = raw.replace(/[^\p{L}\p{N}_.-]+/gu, '_').replace(/^_+|_+$/g, '');
  return cleaned || 'data';
}

const PLAIN_NUMBER_RE = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

function csvField(value) {
  let s = String(value ?? '');
  // 防 Excel 公式注入：非纯数字且以 = + - @ 或制表符/回车开头的单元格前加单引号文本标记。
  if (/^[=+\-@\t\r]/.test(s) && !PLAIN_NUMBER_RE.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s) || /^\s|\s$/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** 生成 CSV 文本（不含 BOM）。 */
export function toCsvString(headers, rows) {
  const lines = [headers.map(csvField).join(',')];
  for (const row of rows) lines.push(row.map(csvField).join(','));
  return `${lines.join('\r\n')}\r\n`;
}

function formatCoord(value, targetCrs) {
  return Number(value.toFixed(isGeographic(targetCrs) ? 6 : 3));
}

/**
 * 生成「数据预处理说明」方法学段落（确定性文本，可直接放进论文方法/附录）。
 * @param {object} parts
 * @returns {string}
 */
export function buildMethodText(parts) {
  const { version, totalRows, validRows, excludedRows, sourceCounts, to, shift, fixes, sha256 } = parts;
  const segs = [];
  segs.push(`数据预处理说明：原始数据共 ${totalRows} 条记录，经 GeoDoctor ${version} 体检后纳入 ${validRows} 条有效样点`);
  if (excludedRows.length > 0) {
    const counts = {};
    for (const entry of excludedRows) {
      // 每条被剔除记录只归入一个主要原因，保证分项之和等于剔除条数。
      const code = entry.codes.find((c) => c !== 'FEATURE_EXCLUDED') ?? entry.codes[0] ?? 'UNKNOWN';
      counts[code] = (counts[code] ?? 0) + 1;
    }
    const detail = Object.entries(counts)
      .map(([code, n]) => `${EXCLUDED_CODE_LABELS[code] ?? code} ${n} 条`)
      .join('、');
    segs.push(`（剔除 ${excludedRows.length} 条：${detail}）`);
  }
  segs.push('。');

  const srcEntries = Object.entries(sourceCounts).filter(([crs]) => crs !== 'unknown');
  const toLabel = getCrsLabel(to);
  if (srcEntries.length === 1 && srcEntries[0][0] === to) {
    segs.push(`原始坐标均为 ${toLabel}，无需坐标转换。`);
  } else {
    const srcPart = srcEntries.map(([crs, n]) => `${getCrsLabel(crs)} ${n} 条`).join('、');
    if (srcEntries.length === 1) {
      segs.push(`原始坐标为 ${getCrsLabel(srcEntries[0][0])}（${srcEntries[0][1]} 条），已转换为 ${toLabel}。`);
    } else {
      segs.push(`原始坐标涉及 ${srcEntries.length} 种坐标系（${srcPart}），已统一转换为 ${toLabel}。`);
    }
    if (shift.maxMeters > 0.05) {
      segs.push(`转换引起的水平位移均值为 ${shift.meanMeters.toFixed(1)} m、最大为 ${shift.maxMeters.toFixed(1)} m。`);
    }
    const hadOffsetCrs = srcEntries.some(([crs]) => crs === 'gcj02' || crs === 'bd09');
    if (hadOffsetCrs && shift.maxMeters > 0.05) {
      segs.push('GCJ-02/BD-09 偏移采用公开近似算法（境内 GCJ-02 往返误差 < 0.01 m；BD-09 公式固有往返误差 < 0.25 m，高纬东北角最大约 0.24 m），结果不可用于测绘或法定用途。');
    }
    const onlyEquivalent = srcEntries.every(([crs]) => crs === 'cgcs2000' || crs === 'wgs84');
    if (onlyEquivalent && (srcEntries.some(([crs]) => crs === 'cgcs2000') || to === 'cgcs2000')) {
      segs.push('CGCS2000 与 WGS84 的差异小于 0.1 m，本工具按一致处理。');
    }
  }

  const fixParts = [];
  if (fixes.swappedFixed) fixParts.push('修正经/纬列反序 1 处');
  if (fixes.dmsNormalized > 0) fixParts.push(`度分秒归一化 ${fixes.dmsNormalized} 条`);
  if (fixes.combinedSplitRows > 0) fixParts.push(`合并坐标列拆解 ${fixes.combinedSplitRows} 条`);
  if (fixes.lowPrecisionRows > 0) fixParts.push(`低精度提醒 ${fixes.lowPrecisionRows} 条`);
  if (fixParts.length > 0) segs.push(`体检同时${fixParts.join('、')}。`);
  segs.push(`原始文件 SHA-256 前 12 位为 ${sha256.slice(0, 12)}，完整参数、剔除明细与输出文件校验值见 manifest.json（可运行 reproduce.py 或 geodoctor verify 复核）。`);
  return segs.join('');
}

const COMPLIANCE_NOTES = [
  '本报告中的示意地图只展示点位与经纬网，不含行政界线或底图，不属于标准地图。论文/公开出版若需底图或行政界线，请使用自然资源部标准地图服务（bzdt.ch.mnr.gov.cn）并按规定标注审图号，不得自行绘制或修改国界、省界。',
  'GCJ-02 / BD-09 转换为公开近似算法（境内 GCJ-02 往返误差 < 0.01 m；BD-09 公式固有往返误差 < 0.25 m），不可用于测绘、导航等法定用途；CGCS2000 与 WGS84 在本工具精度下视为一致（差异 < 0.1 m）。outOfChina 粗矩形沿用公开算法（含孟买、新加坡等境外城市，真实中国领土距矩形边界 ≥2°）。',
  '所有处理均在本机完成，未上传数据；原始文件未被修改，所有修正与剔除记录保存在 manifest.json 与清洗结果中。',
];

function buildOutputs(analysis, options) {
  const to = options.to;
  const validRecords = analysis.records.filter((r) => r.status === 'valid');
  const isGeoJson = analysis.mapping.kind === 'geojson';

  if (validRecords.some((r) => r.sourceCrs === null)) {
    throw new GeodoctorError(
      'CRS_REQUIRED',
      '存在未确认来源坐标系的有效样点，不能直接转换。请先向用户确认数据来源，再通过 from 参数指定来源坐标系（wgs84 / cgcs2000 / gcj02 / bd09 / epsg3857，或 CGCS2000 高斯-克吕格 / UTM EPSG 如 epsg:4528 / epsg:32650）。',
      analysis.crs.questionForUser ?? '请通过 from 参数指定来源坐标系（wgs84 / cgcs2000 / gcj02 / bd09 / epsg3857，或受支持的投影 EPSG）。',
    );
  }

  const clampedRows = [];
  const converted = validRecords.map((r) => {
    const [outLon, outLat] = convertPoint(r.lon, r.lat, r.sourceCrs, to);
    // 位移 = 输入坐标（按来源坐标系的地理表示）与输出坐标（按目标坐标系的地理表示）之间的水平距离。
    const [inLon, inLat] = isGeographic(r.sourceCrs) ? [r.lon, r.lat] : toWgs84(r.lon, r.lat, r.sourceCrs);
    const [outGeoLon, outGeoLat] = isGeographic(to) ? [outLon, outLat] : toWgs84(outLon, outLat, to);
    let shiftMeters = haversineMeters(inLon, inLat, outGeoLon, outGeoLat);
    // 目标为 Web 墨卡托且纬度超出 ±85.051°：投影被钳制到边界，不是坐标系纠偏位移，不计入位移并单独提醒。
    if (to === 'epsg3857' && Math.abs(inLat) > WEB_MERCATOR_MAX_LAT) {
      clampedRows.push(r.row);
      shiftMeters = 0;
    }
    return {
      record: r,
      outLon: formatCoord(outLon, to),
      outLat: formatCoord(outLat, to),
      shiftMeters,
      origLon: inLon,
      origLat: inLat,
      mapLon: outGeoLon,
      mapLat: outGeoLat,
      status: r.sourceCrs !== to ? 'converted' : r.swapped || r.dms || r.codes.length > 0 ? 'fixed' : 'ok',
    };
  });

  let sumShift = 0;
  let maxShift = 0;
  for (const c of converted) {
    sumShift += c.shiftMeters;
    if (c.shiftMeters > maxShift) maxShift = c.shiftMeters;
  }
  const shift = {
    meanMeters: converted.length > 0 ? Math.round((sumShift / converted.length) * 100) / 100 : 0,
    maxMeters: Math.round(maxShift * 100) / 100,
    convertedRows: converted.length,
  };

  let cleanCsv = '';
  let cleanGeoJson = null;

  if (!isGeoJson) {
    const headers = analysis.input.columns ?? [];
    const outHeaders = [
      ...headers,
      `geodoctor_lon_${to}`,
      `geodoctor_lat_${to}`,
      'geodoctor_source_crs',
      'geodoctor_status',
      'geodoctor_issues',
    ];
    const outRows = converted.map((c) => [
      ...c.record.cells,
      c.outLon,
      c.outLat,
      c.record.sourceCrs,
      c.status,
      c.record.codes.join('|'),
    ]);
    cleanCsv = toCsvString(outHeaders, outRows);
    cleanGeoJson = {
      type: 'FeatureCollection',
      name: safeBaseName(analysis.input.path),
      features: converted.map((c) => {
        const properties = {};
        headers.forEach((h, i) => {
          properties[h] = c.record.cells[i];
        });
        properties.geodoctor_row = c.record.row;
        properties.geodoctor_source_crs = c.record.sourceCrs;
        return {
          type: 'Feature',
          properties,
          geometry: { type: 'Point', coordinates: [c.outLon, c.outLat] },
        };
      }),
    };
  } else {
    const crs = analysis.crs.sources.length === 1 ? analysis.crs.sources[0] : null;
    const byPosition = new Map(converted.map((c) => [`${c.record.featureIndex}:${c.record.featurePositionIndex}`, c]));
    const totalByFeature = new Map();
    const validByFeature = new Map();
    for (const r of analysis.records) totalByFeature.set(r.featureIndex, (totalByFeature.get(r.featureIndex) ?? 0) + 1);
    for (const c of converted) validByFeature.set(c.record.featureIndex, (validByFeature.get(c.record.featureIndex) ?? 0) + 1);
    const sourceFeatures =
      analysis.geo.type === 'FeatureCollection'
        ? analysis.geo.features
        : analysis.geo.type === 'Feature'
          ? [analysis.geo]
          : [{ type: 'Feature', properties: {}, geometry: analysis.geo }];
    // 保守策略：只保留“所有坐标位置都有效”的要素；含无效位置的要素整体剔除并列入 excluded。
    const outFeatures = sourceFeatures
      .map((feature, fi) => {
        const validCount = validByFeature.get(fi) ?? 0;
        if (validCount === 0 || validCount !== totalByFeature.get(fi)) return null;
        let positionIndex = 0;
        const walkCoords = (node) => {
          if (!Array.isArray(node)) return node;
          if (isPositionLike(node)) {
            const match = byPosition.get(`${fi}:${positionIndex}`);
            positionIndex += 1;
            if (!match) return node;
            return [match.outLon, match.outLat, ...node.slice(2)];
          }
          return node.map((child) => walkCoords(child));
        };
        const walkGeometry = (geometry) => {
          if (!geometry || typeof geometry !== 'object') return geometry;
          if (geometry.type === 'GeometryCollection') {
            return { ...geometry, geometries: (geometry.geometries ?? []).map((g) => walkGeometry(g)) };
          }
          return { ...geometry, coordinates: walkCoords(geometry.coordinates) };
        };
        return {
          ...feature,
          properties: { ...(feature.properties && typeof feature.properties === 'object' ? feature.properties : {}), geodoctor_source_crs: crs },
          geometry: walkGeometry(feature.geometry),
        };
      })
      .filter((feature) => feature !== null);
    cleanGeoJson = { type: 'FeatureCollection', name: safeBaseName(analysis.input.path), features: outFeatures };
    const headers = ['geodoctor_feature_index', `geodoctor_lon_${to}`, `geodoctor_lat_${to}`, 'geodoctor_source_crs', 'geodoctor_status', 'geodoctor_issues'];
    const outRows = converted.map((c) => [c.record.featureIndex + 1, c.outLon, c.outLat, c.record.sourceCrs, c.status, c.record.codes.join('|')]);
    cleanCsv = toCsvString(headers, outRows);
  }

  const base = safeBaseName(analysis.input.path);
  const outDir = options.outDir ?? resolve(options.cwd ?? process.cwd(), options.outputDirName ?? 'geodoctor-out', base);
  const files = {
    cleanCsv: { kind: 'clean_csv', path: join(outDir, `${base}_clean.csv`), content: `\uFEFF${cleanCsv}` },
    cleanGeoJson: { kind: 'clean_geojson', path: join(outDir, `${base}_clean.geojson`), content: `${JSON.stringify(cleanGeoJson, null, 2)}\n` },
  };

  const sourceCounts = analysis.stats.crsCounts;
  const fixes = {
    swappedFixed: analysis.stats.swappedFixed,
    dmsNormalized: analysis.stats.dmsNormalized,
    combinedSplitRows: analysis.stats.combinedSplitRows ?? 0,
    lowPrecisionRows: analysis.stats.lowPrecisionRows,
    duplicateGroups: analysis.stats.duplicateGroups,
    outsideChinaRows: analysis.stats.outsideChinaRows,
  };
  const generatedAt = options.now ?? new Date().toISOString();
  const methodText = buildMethodText({
    version: TOOL_VERSION,
    totalRows: analysis.stats.totalRows,
    validRows: analysis.stats.validRows,
    excludedRows: analysis.excludedRows,
    sourceCounts,
    to,
    shift,
    fixes,
    sha256: analysis.input.sha256,
  });

  const publicSummary = toPublicSummary(analysis, { maxIssues: 500 });
  const mapPoints = converted.map((c) => {
    const codes = c.record.codes.length > 0 ? `（${c.record.codes.join('、')}）` : '';
    const hasShift = c.shiftMeters > 0.5 && isGeographic(c.record.sourceCrs) && isGeographic(to);
    return {
      lon: c.mapLon,
      lat: c.mapLat,
      ...(hasShift ? { origLon: c.origLon, origLat: c.origLat, shiftMeters: Math.round(c.shiftMeters * 10) / 10 } : {}),
      status: c.status === 'ok' ? 'ok' : 'fixed',
      label: c.record.label,
      title: `${c.record.label ? `${c.record.label} · ` : ''}第 ${c.record.row} 行${codes}`,
    };
  });
  const title = options.title ?? `${base} · 样点示意`;
  const subtitle = `${converted.length} 个有效样点 · 目标坐标系 ${getCrsLabel(to)} · 点位为示意投影`;
  const svg = buildSvgMap(mapPoints, { title, subtitle, avoidLabelOverlap: true });

  const filesList = [files.cleanCsv, files.cleanGeoJson];
  const metaOf = (file) => ({
    kind: file.kind,
    path: file.path,
    relativePath: basename(file.path),
    written: options.dryRun !== true,
    bytes: Buffer.byteLength(file.content, 'utf8'),
    sha256: sha256Text(file.content),
  });
  const reportEnabled = options.writeReport !== false;
  const reproducePath = join(outDir, 'reproduce.py');
  const reportPaths = reportEnabled
    ? { html: join(outDir, 'report.html'), md: join(outDir, 'report.md'), svg: join(outDir, 'map.svg') }
    : null;
  // 渲染报告前就把报告与复现脚本列入 outputs，报告里的「输出文件」清单才完整。
  const plannedOutputs = [
    ...filesList.map(metaOf),
    { kind: 'reproduce_py', path: reproducePath, relativePath: 'reproduce.py', written: options.dryRun !== true, bytes: null, sha256: null },
    ...(reportEnabled
      ? [
          { kind: 'report_html', path: reportPaths.html, relativePath: 'report.html', written: options.dryRun !== true, bytes: null, sha256: null },
          { kind: 'report_md', path: reportPaths.md, relativePath: 'report.md', written: options.dryRun !== true, bytes: null, sha256: null },
          { kind: 'map_svg', path: reportPaths.svg, relativePath: 'map.svg', written: options.dryRun !== true, bytes: null, sha256: null },
        ]
      : []),
  ];

  const manifest = {
    tool: 'geodoctor',
    version: TOOL_VERSION,
    generatedAt,
    input: {
      ...analysis.input,
      relativePath: analysis.input.name,
    },
    params: {
      from: analysis.crs.resolution === 'per-row' ? 'per-row' : analysis.crs.sources[0] ?? options.from ?? 'auto',
      to,
      region: options.region ?? 'auto',
      title,
    },
    crs: {
      resolution: analysis.crs.resolution,
      perRow: analysis.crs.perRow,
      sources: Object.entries(sourceCounts).map(([crs, count]) => ({ crs, count })),
    },
    stats: {
      ...analysis.stats,
      convertedRows: converted.length,
    },
    shift,
    fixes,
    scienceAudit: analysis.scienceAudit ?? null,
    excluded: analysis.excludedRows,
    outputs: plannedOutputs,
    assessment: {
      verdict: analysis.verdict,
      issueCounts: publicSummary.issueCounts,
      issueTotal: publicSummary.issueTotal,
      issuesTruncated: publicSummary.issuesTruncated,
      issues: publicSummary.issues,
    },
    warnings: [],
    methodText,
    compliance: COMPLIANCE_NOTES,
  };

  const reproduceContent = buildReproduceScript(manifest);
  const fill = (kind, content) => {
    const entry = manifest.outputs.find((o) => o.kind === kind);
    if (entry) {
      entry.bytes = Buffer.byteLength(content, 'utf8');
      entry.sha256 = sha256Text(content);
    }
  };
  filesList.push({ kind: 'reproduce_py', path: reproducePath, content: reproduceContent });
  fill('reproduce_py', reproduceContent);

  if (reportEnabled) {
    // 先渲染 md 与 svg 并回填大小/哈希，再渲染 html，让报告中的输出文件清单尽量完整。
    const reportMdContent = renderReportMarkdown(manifest);
    const svgContent = `${svg}\n`;
    fill('report_md', reportMdContent);
    fill('map_svg', svgContent);
    const reportHtmlContent = renderReportHtml(manifest, mapPoints, { svg, reproduceScript: reproduceContent });
    filesList.push({ kind: 'report_html', path: reportPaths.html, content: reportHtmlContent });
    filesList.push({ kind: 'report_md', path: reportPaths.md, content: reportMdContent });
    filesList.push({ kind: 'map_svg', path: reportPaths.svg, content: svgContent });
  }

  return { outDir, base, filesList, manifest, title, subtitle, clampedRows };
}

function buildHypothesisPreviewBundle(analysis, options) {
  const validRecords = analysis.records.filter((r) => r.status === 'valid' && Math.abs(r.lon) <= 180 && Math.abs(r.lat) <= 90);
  const base = safeBaseName(analysis.input.path);
  const outDir = options.outDir ?? resolve(options.cwd ?? process.cwd(), options.outputDirName ?? 'geodoctor-out', base);
  const candidates = ['wgs84', 'gcj02', 'bd09'];
  const features = [];
  for (const cand of candidates) {
    for (const r of validRecords) {
      const [lon, lat] = convertPoint(r.lon, r.lat, cand, 'wgs84');
      features.push({
        type: 'Feature',
        properties: {
          geodoctor_hypothesis: cand,
          geodoctor_hypothesis_label: getCrsLabel(cand),
          geodoctor_row: r.row,
          label: r.label ?? '',
        },
        geometry: { type: 'Point', coordinates: [formatCoord(lon, 'wgs84'), formatCoord(lat, 'wgs84')] },
      });
    }
  }
  const content = `${JSON.stringify({ type: 'FeatureCollection', name: `${base}_hypotheses_compare`, features }, null, 2)}\n`;
  const filePath = join(outDir, 'hypotheses_compare.geojson');
  const dryRun = options.dryRun === true;
  if (!dryRun) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(filePath, content, 'utf8');
  }
  const outputs = [
    {
      kind: 'hypotheses_geojson',
      path: filePath,
      relativePath: 'hypotheses_compare.geojson',
      written: !dryRun,
      bytes: dryRun ? null : Buffer.byteLength(content, 'utf8'),
      sha256: dryRun ? null : sha256Text(content),
    },
  ];
  return {
    ok: true,
    dryRun,
    verdict: analysis.verdict,
    from: null,
    to: 'wgs84',
    outDir,
    stats: { ...analysis.stats, convertedRows: 0 },
    shift: { meanMeters: 0, maxMeters: 0, convertedRows: 0 },
    excluded: analysis.excludedRows.slice(0, 200),
    excludedRowsTruncated: analysis.excludedRows.length > 200,
    outputs,
    reportPath: null,
    manifestPath: null,
    methodText: `已导出三假设对照图层 hypotheses_compare.geojson（共 ${features.length} 个要素，按 geodoctor_hypothesis 字段区分 WGS84 / GCJ-02 / BD-09）。请在 QGIS 中叠加卫星底图按字段分色核对，确认正确来源后再执行正式转换。`,
    warnings: ['这是用于肉眼核对来源坐标系的临时对照文件，不是最终清洗产物。'],
    manifest: null,
  };
}

function finalizeConversion(analysis, options) {
  if (options.hypothesisPreview === true) {
    return buildHypothesisPreviewBundle(analysis, options);
  }
  const to = options.to === undefined || options.to === null || options.to === '' ? 'wgs84' : requireCrs(options.to, '目标坐标系');

  if (analysis.verdict === 'blocked') {
    const errors = analysis.issues.filter((i) => i.severity === 'error').slice(0, 3).map((i) => i.message);
    throw new GeodoctorError('BLOCKED', `数据体检未通过，无法转换：${errors.join('；')}`, '请先根据 geodoctor_inspect 的输出修正数据或参数。');
  }

  const prepared = buildOutputs(analysis, { ...options, to });
  const dryRun = options.dryRun === true;
  const written = [];

  const warnings = [];
  if (analysis.stats.errorRows > 0) {
    warnings.push(
      analysis.mapping.kind === 'geojson'
        ? `有 ${analysis.stats.errorRows} 个无效坐标位置（或含无效坐标的要素）已从转换结果中剔除。`
        : `有 ${analysis.stats.errorRows} 行无效坐标已从转换结果中剔除。`,
    );
  }
  if (prepared.clampedRows.length > 0) {
    warnings.push(`有 ${prepared.clampedRows.length} 行纬度超出 Web 墨卡托有效范围（±85.051°），投影结果被钳制在边界且不计入转换位移；建议先裁剪或改用其他投影。`);
  }
  if (to !== 'wgs84' && to !== 'cgcs2000') {
    warnings.push(`GeoJSON 标准坐标系为 WGS84；本次 GeoJSON 输出为 ${getCrsLabel(to)}，导入 QGIS/ArcGIS 时请手动指定坐标系。`);
  }
  if (analysis.crs.resolution === 'hint') {
    warnings.push(`来源坐标系由${analysis.crs.hintEvidence}推断为 ${getCrsLabel(analysis.crs.headerHint)}，如与实际情况不符请用 from 显式指定后重跑。`);
  }
  prepared.manifest.warnings = warnings;

  if (!dryRun) {
    if (existsSync(prepared.outDir) && !statSync(prepared.outDir).isDirectory()) {
      throw new GeodoctorError('OUTDIR_INVALID', `输出路径已存在且不是目录：${prepared.outDir}`, '请把 outDir 指向一个目录（不存在会自动创建），或换一个路径。');
    }
    mkdirSync(prepared.outDir, { recursive: true });
    for (const file of prepared.filesList) {
      writeFileSync(file.path, file.content, 'utf8');
      const buf = Buffer.from(file.content, 'utf8');
      written.push({
        kind: file.kind,
        path: file.path,
        relativePath: basename(file.path),
        written: true,
        bytes: buf.length,
        sha256: sha256Text(file.content),
      });
    }
    // 报告渲染时 report_html 的大小/哈希未知（临时为 null）；文件全部写出后回填真实值再写 manifest.json，
    // 保证磁盘上的 manifest 与内存中的对象一致，且所有输出文件的 bytes/sha256 都是真实值。
    prepared.manifest.outputs = written.map((entry) => ({ ...entry }));
    const manifestText = `${JSON.stringify(prepared.manifest, null, 2)}\n`;
    const manifestPath = join(prepared.outDir, 'manifest.json');
    writeFileSync(manifestPath, manifestText, 'utf8');
    written.push({
      kind: 'manifest',
      path: manifestPath,
      relativePath: 'manifest.json',
      written: true,
      bytes: Buffer.byteLength(manifestText, 'utf8'),
      sha256: sha256Text(manifestText),
    });
  }

  // dry-run 时 outputs 是“计划写出”的文件清单（含 manifest.json），全部标记为未写入。
  const outputs = dryRun
    ? [
        ...prepared.filesList.map((f) => ({ kind: f.kind, path: f.path, relativePath: basename(f.path), written: false, bytes: null, sha256: null })),
        { kind: 'manifest', path: join(prepared.outDir, 'manifest.json'), relativePath: 'manifest.json', written: false, bytes: null, sha256: null },
      ]
    : written;

  const writtenOutputs = dryRun ? [] : outputs;
  const reportEntry = writtenOutputs.find((o) => o.kind === 'report_html') ?? null;
  const manifestEntry = writtenOutputs.find((o) => o.kind === 'manifest') ?? null;
  return {
    ok: true,
    dryRun,
    verdict: analysis.verdict,
    from: analysis.crs.resolution === 'per-row' ? 'per-row' : analysis.crs.sources[0] ?? null,
    to,
    outDir: prepared.outDir,
    stats: prepared.manifest.stats,
    shift: prepared.manifest.shift,
    excluded: analysis.excludedRows.slice(0, 200),
    excludedRowsTruncated: analysis.excludedRows.length > 200,
    outputs,
    reportPath: reportEntry ? reportEntry.path : null,
    manifestPath: manifestEntry ? manifestEntry.path : null,
    methodText: prepared.manifest.methodText,
    warnings,
    manifest: prepared.manifest,
  };
}

/**
 * 执行体检 + 转换（或 dry-run / 三假设对照图层预览）。
 */
export function convertDataset(filePath, options = {}) {
  const analysis = analyzeDataset(filePath, options);
  return finalizeConversion(analysis, options);
}

/**
 * 异步执行体检 + 转换（完整支持 .zip 打包 Shapefile）。
 */
export async function convertDatasetAsync(filePath, options = {}) {
  const analysis = await analyzeDatasetAsync(filePath, options);
  return finalizeConversion(analysis, options);
}
