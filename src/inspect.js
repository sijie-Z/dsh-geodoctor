/**
 * 数据体检（诊断）内核：解析每一行坐标，识别反序/投影/范围/缺失/重复/精度问题，
 * 解析来源坐标系（显式、逐行、表头/文件名线索），生成证据、假设位移与结论。
 */
import { loadSource, loadSourceAsync } from './load.js';
import { parseCoordValue, decimalPlacesOf } from './parse.js';
import { CRS_SOURCE_NOTES, getCrsLabel, haversineMeters, isGeographic, isWebMercatorRange, normalizeCrsName, toWgs84 } from './crs.js';
import { detectProjectedCrsHint, isProjectedCrsId, isValidProjectedRange } from './crs-proj.js';
import { detectSpatialOutliers } from './rules/spatial-outlier.js';
import { checkCoordinateHygiene } from './rules/coordinate-hygiene.js';
import { runSpatialScienceAudit } from './rules/spatial-science.js';
import { forEachPosition } from './geojson.js';
import { GeodoctorError } from './errors.js';

export const TOOL_NAME = 'geodoctor';
export const TOOL_VERSION = '0.2.1';

/** 中国大致范围（仅用于合理性检查，不是国界/领土表达）。 */
export const CHINA_BBOX = Object.freeze({ minLon: 73, maxLon: 136, minLat: 3, maxLat: 54 });

/** 判断点是否落在中国大致范围内。 */
export function insideChina(lon, lat) {
  return lon >= CHINA_BBOX.minLon && lon <= CHINA_BBOX.maxLon && lat >= CHINA_BBOX.minLat && lat <= CHINA_BBOX.maxLat;
}

const REASON_TEXT = {
  not_finite: '不是有限数值',
  not_a_number: '不是数值',
  unrecognized_format: '无法识别为十进制度或度分秒',
  mixed_dms: '度分秒写法混用（度带小数又带分/秒）',
  minutes_out_of_range: '分数超出 0–59',
  seconds_out_of_range: '秒数超出 0–59',
  degrees_out_of_range: '度数超出 180',
};

const SEVERITY_RANK = { error: 0, warning: 1, info: 2 };

function preview(value) {
  const s = String(value ?? '');
  return s.length > 40 ? `${s.slice(0, 37)}...` : s;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function displayPoint(record) {
  if (record.sourceCrs && !isGeographic(record.sourceCrs)) {
    const [lon, lat] = toWgs84(record.lon, record.lat, record.sourceCrs);
    return [lon, lat];
  }
  return [record.lon, record.lat];
}

function buildHypotheses(records) {
  const candidates = ['wgs84', 'gcj02', 'bd09'];
  const geoRecords = records.filter((r) => r.status === 'valid' && (!r.sourceCrs || isGeographic(r.sourceCrs)) && Math.abs(r.lon) <= 180 && Math.abs(r.lat) <= 90);
  if (geoRecords.length === 0) return [];
  return candidates.map((candidate) => {
    let sum = 0;
    let max = 0;
    for (const r of geoRecords) {
      const [wLon, wLat] = toWgs84(r.lon, r.lat, candidate);
      const d = haversineMeters(r.lon, r.lat, wLon, wLat);
      sum += d;
      if (d > max) max = d;
    }
    return {
      from: candidate,
      meanShiftMeters: round1(sum / geoRecords.length),
      maxShiftMeters: round1(max),
      note: CRS_SOURCE_NOTES[candidate],
    };
  });
}

function buildQuestion() {
  return '这批坐标来自哪里？① GPS/野外实测/论文原文 → WGS84；② 高德/腾讯地图拾取 → GCJ-02；③ 百度地图拾取 → BD-09；④ 不确定。';
}

/** 把逐条问题按严重级别排序（同级保持原顺序），error 在前。 */
export function sortIssues(issues) {
  return issues
    .map((issue, i) => ({ issue, i }))
    .sort((a, b) => (SEVERITY_RANK[a.issue.severity] ?? 9) - (SEVERITY_RANK[b.issue.severity] ?? 9) || a.i - b.i)
    .map((x) => x.issue);
}

function countIssues(issues) {
  const counts = {};
  for (const issue of issues) counts[issue.code] = (counts[issue.code] ?? 0) + 1;
  return counts;
}

/**
 * 分析一个数据文件的坐标质量。
 * @param {string} filePath
 * @param {{ from?: string, lonColumn?: string|number, latColumn?: string|number, sheet?: string|number, header?: boolean, delimiter?: string, encoding?: string, region?: 'auto'|'china'|'global' }} [options]
 */
export function analyzeDataset(filePath, options = {}) {
  const dataset = loadSource(filePath, options);
  return dataset.kind === 'geojson' ? analyzeGeoJson(dataset, options) : analyzeTable(dataset, options);
}

/**
 * 异步分析数据文件（完整支持 .zip 打包 Shapefile，其余格式与同步版本一致）。
 * @param {string} filePath
 * @param {object} [options]
 */
export async function analyzeDatasetAsync(filePath, options = {}) {
  const dataset = await loadSourceAsync(filePath, options);
  return dataset.kind === 'geojson' ? analyzeGeoJson(dataset, options) : analyzeTable(dataset, options);
}

function analyzeTable(dataset, options) {
  const { headers, rows, rowNumbers, columns } = dataset;
  const issues = [];
  const addIssue = (issue) => {
    issues.push(issue);
    return issue;
  };
  const explicitFrom = dataset.explicitFrom;
  const hintCrs = dataset.fromHint ? dataset.fromHint.crs : null;
  const hasPerRowCrs = Array.isArray(dataset.perRowCrs);

  const records = rows.map((cells, i) => {
    const rawLon = dataset.combinedPairs ? dataset.combinedPairs.lonCells[i] : cells[columns.lonIndex];
    const rawLat = dataset.combinedPairs ? dataset.combinedPairs.latCells[i] : cells[columns.latIndex];
    const pl = parseCoordValue(rawLon);
    const pt = parseCoordValue(rawLat);
    return {
      index: i,
      row: rowNumbers[i],
      cells,
      rawLon,
      rawLat,
      lon: pl.value,
      lat: pt.value,
      lonKind: pl.kind,
      latKind: pt.kind,
      lonReason: pl.reason ?? null,
      latReason: pt.reason ?? null,
      lonAxisHint: pl.axisHint ?? null,
      latAxisHint: pt.axisHint ?? null,
      swapped: false,
      dms: false,
      lowPrecision: false,
      label: columns.labelIndex === null ? '' : String(cells[columns.labelIndex] ?? '').trim(),
      sourceCrs: null,
      status: 'pending',
      codes: [],
    };
  });
  const addCode = (record, code) => {
    if (!record.codes.includes(code)) record.codes.push(code);
  };
  const rowCandidate = (recordIndex) => {
    if (hasPerRowCrs) {
      const cellCrs = dataset.perRowCrs[recordIndex];
      if (cellCrs) return cellCrs;
    }
    return explicitFrom ?? hintCrs ?? null;
  };

  // ---- 1. 反序（经度/纬度列互换）检测 ----
  const numeric = records.filter((r) => r.lon !== null && r.lat !== null && r.lonKind !== 'invalid' && r.latKind !== 'invalid');
  let swapEvidence = null;
  // 至少 2 行才考虑整表交换：单行 (80, 95) 这种越界无法区分是录入错误还是列反序，宁可报越界。
  if (numeric.length >= 2) {
    const lonHasLatHint = numeric.filter((r) => r.lonAxisHint === 'lat').length;
    const latHasLonHint = numeric.filter((r) => r.latAxisHint === 'lon').length;
    const pairs = numeric.length;
    // 交换后是否让数值组合法：声明顺序要求 |lon|<=180 且 |lat|<=90；交换后要求 |lat|<=180 且 |lon|<=90。
    let declaredOk = 0;
    let swappedOk = 0;
    for (const r of numeric) {
      if (Math.abs(r.lon) <= 180 && Math.abs(r.lat) <= 90) declaredOk += 1;
      if (Math.abs(r.lat) <= 180 && Math.abs(r.lon) <= 90) swappedOk += 1;
    }
    let declaredFits = 0;
    let swappedFits = 0;
    for (const r of numeric) {
      if (insideChina(r.lon, r.lat)) declaredFits += 1;
      if (insideChina(r.lat, r.lon)) swappedFits += 1;
    }
    // 高纬守卫按多数行判断（避免个别越界行让 every 失效）。
    const highLatitudeRows = numeric.filter((r) => Math.abs(r.lon) < 73 && Math.abs(r.lat) > 54 && Math.abs(r.lat) <= 90).length;
    const looksHighLatitude = highLatitudeRows >= Math.ceil(pairs * 0.6);
    const hintThreshold = Math.max(2, Math.ceil(pairs * 0.6));
    const dominantLonLatHint = lonHasLatHint >= hintThreshold && lonHasLatHint >= latHasLonHint;
    const dominantLatLonHint = latHasLonHint >= hintThreshold && latHasLonHint >= lonHasLatHint;
    const improvesValidity = swappedOk > declaredOk;
    const evidence = [];
    // 方向字母是逐值元数据：覆盖 ≥60% 行时本身就是强证据，不依赖合法率是否提升
    // （西经度区列反序时两种顺序数值都合法，只能靠 N/E 字母发现）。
    if (dominantLonLatHint) evidence.push(`经度列出现 ${lonHasLatHint}/${pairs} 个 N/S（纬度方向）标记`);
    if (dominantLatLonHint) evidence.push(`纬度列出现 ${latHasLonHint}/${pairs} 个 E/W（经度方向）标记`);
    // 合法率与「中国范围」启发式只在交换确实让更多数值组合法时才成立：
    // 例如 5 行正常数据里混入 2 行带 N 标记的异常，不会因为 2 个方向标记把整表翻掉。
    if (improvesValidity) {
      if (swappedOk >= Math.ceil(pairs * 0.8) && declaredOk <= pairs * 0.2) {
        evidence.push(`若交换经/纬列：${swappedOk}/${pairs} 个数值组合法，交换前仅 ${declaredOk}/${pairs} 个合法`);
      }
      if (!looksHighLatitude && swappedFits >= Math.ceil(pairs * 0.8) && declaredFits <= pairs * 0.2) {
        evidence.push(`按中国大致范围估算：交换前 ${declaredFits}/${pairs} 个点在范围内，交换后 ${swappedFits}/${pairs} 个`);
      }
    }
    if (evidence.length > 0) swapEvidence = evidence;
  }

  if (swapEvidence) {
    for (const r of records) {
      const lon = r.lon;
      const lat = r.lat;
      const lonKind = r.lonKind;
      const latKind = r.latKind;
      const lonReason = r.lonReason;
      const latReason = r.latReason;
      const lonAxisHint = r.lonAxisHint;
      const latAxisHint = r.latAxisHint;
      const rawLon = r.rawLon;
      const rawLat = r.rawLat;
      r.lon = lat;
      r.lat = lon;
      r.lonKind = latKind;
      r.latKind = lonKind;
      r.lonReason = latReason;
      r.latReason = lonReason;
      r.lonAxisHint = latAxisHint;
      r.latAxisHint = lonAxisHint;
      r.rawLon = rawLat;
      r.rawLat = rawLon;
      if (r.lon !== null || r.lat !== null) {
        r.swapped = true;
        addCode(r, 'SWAPPED_LON_LAT');
      }
    }
    addIssue({
      code: 'SWAPPED_LON_LAT',
      severity: 'warning',
      message: `检测到经度/纬度列反序，已自动交换。证据：${swapEvidence.join('；')}。`,
      evidence: swapEvidence.join('；'),
    });
  }

  for (const r of records) {
    r.dms = r.lonKind === 'dms' || r.latKind === 'dms';
  }

  // ---- 2. 投影坐标 / 逐行校验 ----
  const finite = records.filter((r) => r.lon !== null && r.lat !== null && r.lonKind !== 'invalid' && r.latKind !== 'invalid');
  const nonProjectedFinite = finite.filter((r) => {
    const c = rowCandidate(r.index);
    return c === null || isGeographic(c);
  });
  const bigWithoutProjectedCrs = nonProjectedFinite.filter((r) => Math.abs(r.lon) > 180 || Math.abs(r.lat) > 180);
  const tableProjected = nonProjectedFinite.length > 0 && bigWithoutProjectedCrs.length / nonProjectedFinite.length >= 0.6;
  let blocking = false;
  let projectedHint = null;
  let projectedNeedsConfirm = false;
  let projectedQuestion = null;
  if (tableProjected) {
    projectedHint = detectProjectedCrsHint(bigWithoutProjectedCrs);
    const sample = bigWithoutProjectedCrs[0];
    let maxAbsLon = 0;
    let maxAbsLat = 0;
    for (const r of finite) {
      const absLon = Math.abs(r.lon);
      const absLat = Math.abs(r.lat);
      if (absLon > maxAbsLon) maxAbsLon = absLon;
      if (absLat > maxAbsLat) maxAbsLat = absLat;
    }
    if (projectedHint.kind === 'gk_zone' && projectedHint.suggestedCrs) {
      // 含带号高斯-克吕格：反算质心经纬度，进入温和的 needs_confirmation，不再用红色 blocked 吓用户！
      const convertedSample = [];
      for (const r of bigWithoutProjectedCrs.slice(0, 50)) {
        if (!isValidProjectedRange(r.lon, r.lat, projectedHint.suggestedCrs)) continue;
        const [lon, lat] = toWgs84(r.lon, r.lat, projectedHint.suggestedCrs);
        if (Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lon) <= 180 && Math.abs(lat) <= 90) {
          convertedSample.push([lon, lat]);
        }
      }
      if (convertedSample.length > 0) {
        const cLon = convertedSample.reduce((s, p) => s + p[0], 0) / convertedSample.length;
        const cLat = convertedSample.reduce((s, p) => s + p[1], 0) / convertedSample.length;
        projectedHint = {
          ...projectedHint,
          centroidLon: Math.round(cLon * 1000) / 1000,
          centroidLat: Math.round(cLat * 1000) / 1000,
        };
        projectedNeedsConfirm = true;
        projectedQuestion = `检测到米级平面坐标（东坐标含 ${projectedHint.zone} 带号），符合 ${projectedHint.label}，反算样点大致落在 ${projectedHint.centroidLon}°E, ${projectedHint.centroidLat}°N 附近。位置对得上吗？确认我就按 from="${projectedHint.suggestedCrs}" 转换为 WGS84。`;
        addIssue({
          code: 'PROJECTED_COORDS_DETECTED',
          severity: 'warning',
          message: projectedQuestion,
          evidence: `经度列最大绝对值 ${round1(maxAbsLon)}，纬度列最大绝对值 ${round1(maxAbsLat)}`,
        });
      }
    }
    if (!projectedNeedsConfirm) {
      blocking = true;
      addIssue({
        code: 'PROJECTED_COORDS',
        severity: 'error',
        message: `数值量级像是投影坐标（单位：米，例如第 ${sample.row} 行：${preview(sample.lon)}, ${preview(sample.lat)}），不是经纬度。${projectedHint.detail}`,
        evidence: `经度列最大绝对值 ${round1(maxAbsLon)}，纬度列最大绝对值 ${round1(maxAbsLat)}`,
      });
    }
  }

  for (const r of records) {
    const badLon = r.lon === null || r.lonKind === 'invalid';
    const badLat = r.lat === null || r.latKind === 'invalid';
    if (badLon || badLat) {
      const parts = [];
      if (r.lonKind === 'empty') parts.push('经度为空');
      if (r.lonKind === 'invalid') parts.push(`经度「${preview(r.rawLon)}」无法解析（${REASON_TEXT[r.lonReason] ?? r.lonReason}）`);
      if (r.latKind === 'empty') parts.push('纬度为空');
      if (r.latKind === 'invalid') parts.push(`纬度「${preview(r.rawLat)}」无法解析（${REASON_TEXT[r.latReason] ?? r.latReason}）`);
      const code = r.lonKind === 'invalid' || r.latKind === 'invalid' ? 'UNPARSEABLE_COORD' : 'MISSING_COORD';
      r.status = 'error';
      addCode(r, code);
      addIssue({ code, severity: 'error', row: r.row, message: parts.join('；'), evidence: `经度=${preview(r.rawLon)}｜纬度=${preview(r.rawLat)}` });
      continue;
    }

    const candidate = rowCandidate(r.index);
    if (candidate === 'epsg3857') {
      if (!isWebMercatorRange(r.lon, r.lat)) {
        r.status = 'error';
        addCode(r, 'OUT_OF_RANGE');
        addIssue({ code: 'OUT_OF_RANGE', severity: 'error', row: r.row, message: `投影坐标超出 EPSG:3857 的有效范围：${preview(r.lon)}, ${preview(r.lat)}` });
      } else {
        r.status = 'valid';
      }
      continue;
    }
    if (candidate && isProjectedCrsId(candidate)) {
      if (!isValidProjectedRange(r.lon, r.lat, candidate)) {
        r.status = 'error';
        addCode(r, 'OUT_OF_RANGE');
        addIssue({ code: 'OUT_OF_RANGE', severity: 'error', row: r.row, message: `投影坐标超出 ${getCrsLabel(candidate)} 的有效范围：${preview(r.lon)}, ${preview(r.lat)}` });
      } else {
        r.status = 'valid';
      }
      continue;
    }
    if (projectedNeedsConfirm && projectedHint?.suggestedCrs && isValidProjectedRange(r.lon, r.lat, projectedHint.suggestedCrs)) {
      r.status = 'valid';
      continue;
    }
    if (tableProjected && (Math.abs(r.lon) > 180 || Math.abs(r.lat) > 180)) {
      r.status = 'error';
      addCode(r, 'PROJECTED_COORDS');
      continue;
    }
    if (Math.abs(r.lon) > 180 || Math.abs(r.lat) > 90) {
      r.status = 'error';
      addCode(r, 'OUT_OF_RANGE');
      addIssue({ code: 'OUT_OF_RANGE', severity: 'error', row: r.row, message: `坐标超出经纬度范围：经度 ${preview(r.lon)}，纬度 ${preview(r.lat)}（经度应在 ±180、纬度应在 ±90 以内）。`, evidence: `经度=${preview(r.rawLon)}｜纬度=${preview(r.rawLat)}` });
      continue;
    }
    if (r.lon === 0 && r.lat === 0) {
      r.status = 'error';
      addCode(r, 'ZERO_COORD');
      addIssue({ code: 'ZERO_COORD', severity: 'error', row: r.row, message: '坐标为 (0, 0)，通常是缺失值的占位，不能作为有效样点。' });
      continue;
    }
    r.status = 'valid';
    if (!r.dms) {
      const pLon = decimalPlacesOf(r.rawLon);
      const pLat = decimalPlacesOf(r.rawLat);
      const minPlaces = Math.min(pLon ?? 99, pLat ?? 99);
      if (minPlaces < 4) {
        r.lowPrecision = true;
        addCode(r, 'LOW_PRECISION');
      }
    }
  }

  const validRecords = records.filter((r) => r.status === 'valid');

  // ---- 3. 聚合类提醒 ----
  if (columns.combinedSplit) {
    addIssue({
      code: 'COMBINED_COORD_SPLIT',
      severity: 'info',
      message: `已自动拆解合并坐标列「${columns.combinedName}」（成功拆分 ${columns.combinedSplitCount}/${records.length} 行），原始列保留不变。`,
    });
  }
  if (dataset.sheetAutoSelected) {
    addIssue({
      code: 'SHEET_AUTO_SELECTED',
      severity: 'info',
      message: `第一个工作表未包含坐标列，已自动切换到工作表「${dataset.sheetName}」${dataset.skippedSheets?.length ? `（跳过：${dataset.skippedSheets.join('、')}）` : ''}。`,
    });
  }
  const dmsRows = validRecords.filter((r) => r.dms);
  if (dmsRows.length > 0) {
    for (const r of dmsRows) addCode(r, 'DMS_NORMALIZED');
    const examples = dmsRows.slice(0, 3).map((r) => `第 ${r.row} 行 ${preview(r.rawLon)} / ${preview(r.rawLat)} → ${r.lon.toFixed(6)}, ${r.lat.toFixed(6)}`);
    addIssue({
      code: 'DMS_NORMALIZED',
      severity: 'info',
      message: `${dmsRows.length} 行的度分秒坐标已归一化为十进制度。示例：${examples.join('；')}`,
      rows: dmsRows.slice(0, 30).map((r) => r.row),
    });
  }

  const lowPrecisionRows = validRecords.filter((r) => r.lowPrecision);
  if (lowPrecisionRows.length > 0) {
    addIssue({
      code: 'LOW_PRECISION',
      severity: 'warning',
      message: `${lowPrecisionRows.length} 行坐标小数位不足 4 位（量化误差约 ≥ 100 米），建议至少保留 6 位小数（约 0.1 米）。`,
      rows: lowPrecisionRows.slice(0, 30).map((r) => r.row),
    });
  }

  const seen = new Map();
  for (const r of validRecords) {
    const key = `${r.lon.toFixed(6)}|${r.lat.toFixed(6)}`;
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(r);
  }
  const duplicateGroups = [...seen.values()].filter((g) => g.length > 1);
  const duplicateRows = [];
  for (const group of duplicateGroups) {
    for (const r of group) {
      addCode(r, 'DUP_POINT');
      duplicateRows.push(r.row);
    }
  }
  if (duplicateGroups.length > 0) {
    const examples = duplicateGroups.slice(0, 5).map((g) => `第 ${g.map((r) => r.row).join('、')} 行`);
    addIssue({
      code: 'DUP_POINT',
      severity: 'warning',
      message: `发现 ${duplicateGroups.length} 组重复坐标（共 ${duplicateRows.length} 行）：${examples.join('；')}${duplicateGroups.length > 5 ? ' 等' : ''}。请确认是否重复采样或重复录入。`,
      rows: duplicateRows.slice(0, 30),
    });
  }

  // ---- 4. 坐标系解析 ----
  for (const r of validRecords) r.sourceCrs = rowCandidate(r.index);
  const validHasPerRowCrs = validRecords.some((r) => hasPerRowCrs && dataset.perRowCrs[r.index] != null);
  let resolution;
  if (validHasPerRowCrs) resolution = 'per-row';
  else if (explicitFrom) resolution = 'explicit';
  else if (hintCrs) resolution = 'hint';
  else resolution = 'unknown';

  if (dataset.crsUnrecognizedValues.length > 0) {
    addIssue({
      code: 'CRS_VALUE_UNRECOGNIZED',
      severity: 'warning',
      message: `坐标系列中有无法识别的取值：${dataset.crsUnrecognizedValues.map((v) => `「${preview(v)}」`).join('、')}；相关行将使用默认坐标系或需要你确认。`,
    });
  }
  if (explicitFrom && validHasPerRowCrs) {
    const conflictRows = validRecords.filter((r) => dataset.perRowCrs[r.index] != null && dataset.perRowCrs[r.index] !== explicitFrom);
    if (conflictRows.length > 0) {
      const conflictCrss = [...new Set(conflictRows.map((r) => dataset.perRowCrs[r.index]))];
      addIssue({
        code: 'CRS_OVERRIDE',
        severity: 'warning',
        rows: conflictRows.slice(0, 30).map((r) => r.row),
        message: `传入了 from=${explicitFrom}，但坐标系列中有 ${conflictRows.length} 行标注为其他坐标系（${conflictCrss.join('、')}）；本工具以逐行「坐标系」列为准。若需强制整表按 from 处理，请删除坐标系列后重试。`,
      });
    }
  }
  if (resolution === 'hint' && dataset.fromHint) {
    addIssue({
      code: 'CRS_INFERRED',
      severity: 'info',
      message: `来源坐标系根据${dataset.fromHint.evidence}推断为 ${getCrsLabel(hintCrs)}，请向用户说明该假设。`,
      evidence: dataset.fromHint.evidence,
    });
  }
  const missingCrs = validRecords.filter((r) => r.sourceCrs === null);
  let hypotheses = [];
  let questionForUser = null;
  if (projectedNeedsConfirm) {
    questionForUser = projectedQuestion;
  } else if (missingCrs.length > 0) {
    addIssue({
      code: 'CRS_UNKNOWN',
      severity: 'warning',
      message: `${missingCrs.length} 个有效样点未标明坐标系。请向用户确认数据来源；在确认前不要假定 WGS84 直接转换。`,
    });
    hypotheses = buildHypotheses(missingCrs);
    questionForUser = buildQuestion();
  }

  // ---- 5. 中国范围合理性（仅对地理坐标） ----
  const geoValid = projectedNeedsConfirm
    ? []
    : validRecords.filter((r) => !r.sourceCrs || isGeographic(r.sourceCrs));
  const inChina = geoValid.filter((r) => insideChina(r.lon, r.lat));
  const outside = geoValid.filter((r) => !insideChina(r.lon, r.lat));
  const regionMode = options.region ?? 'auto';
  let regionChina = false;
  if (regionMode === 'china') regionChina = geoValid.length > 0;
  else if (regionMode === 'auto') regionChina = geoValid.length > 0 && inChina.length / geoValid.length >= 0.7;
  if (regionChina && outside.length > 0) {
    for (const r of outside) addCode(r, 'OUTSIDE_CHINA');
    const allOutside = outside.length === geoValid.length;
    addIssue({
      code: 'OUTSIDE_CHINA',
      severity: 'warning',
      message: allOutside
        ? `全部 ${outside.length} 个点都落在中国大致范围（经度 73–136°E，纬度 3–54°N）之外；若研究区不在中国请忽略，否则请检查符号、录入或坐标系。`
        : `${outside.length} 个点落在中国大致范围（经度 73–136°E，纬度 3–54°N）之外（如第 ${outside.slice(0, 5).map((r) => r.row).join('、')} 行）；可能是录入/符号错误，也有可能确实是境外样点。`,
      rows: outside.slice(0, 30).map((r) => r.row),
    });
  }

  // ---- 5b. CoordinateCleaner 对标卫生检查（cc_equ 相等 / cc_cen 省会质心占位） ----
  const hygiene = checkCoordinateHygiene(geoValid);
  if (hygiene.equalRows.length > 0) {
    const eqRowSet = new Set(hygiene.equalRows.map((x) => x.row));
    for (const r of geoValid) if (eqRowSet.has(r.row)) addCode(r, 'EQUAL_LON_LAT');
    addIssue({
      code: 'EQUAL_LON_LAT',
      severity: 'warning',
      rows: hygiene.equalRows.slice(0, 30).map((x) => x.row),
      message: `发现 ${hygiene.equalRows.length} 行经度与纬度数值相等（如第 ${hygiene.equalRows.slice(0, 3).map((x) => x.row).join('、')} 行），常见于拖拽填充错列（参考 CoordinateCleaner cc_equ）。`,
    });
  }
  if (hygiene.centroidRows.length > 0) {
    const cenRowSet = new Set(hygiene.centroidRows.map((x) => x.row));
    for (const r of geoValid) if (cenRowSet.has(r.row)) addCode(r, 'CENTROID_PLACEHOLDER');
    const ex = hygiene.centroidRows.slice(0, 3).map((x) => `第 ${x.row} 行≈${x.city}中心（${x.distanceMeters} m）`).join('；');
    addIssue({
      code: 'CENTROID_PLACEHOLDER',
      severity: 'warning',
      rows: hygiene.centroidRows.slice(0, 30).map((x) => x.row),
      message: `发现 ${hygiene.centroidRows.length} 行疑似省会/直辖市中心质心占位（${ex}）；若为地名地理编码补值请核实（参考 CoordinateCleaner cc_cen）。`,
    });
  }

  // ---- 5c. 局地空间离群点检测（中位数 + MAD，全国分散数据自动跳过） ----
  const spatialOutliers = detectSpatialOutliers(geoValid);
  if (spatialOutliers.length > 0) {
    const outlierRowSet = new Set(spatialOutliers.map((o) => o.row));
    for (const r of geoValid) {
      if (outlierRowSet.has(r.row)) addCode(r, 'SPATIAL_OUTLIER');
    }
    const examples = spatialOutliers.slice(0, 5).map((o) => `第 ${o.row} 行${o.label ? `（${o.label}）` : ''} 距中位中心 ${o.distanceKm} km`);
    addIssue({
      code: 'SPATIAL_OUTLIER',
      severity: 'warning',
      rows: spatialOutliers.slice(0, 30).map((o) => o.row),
      message: `检测到 ${spatialOutliers.length} 个潜在空间离群点（阈值 ${spatialOutliers[0].thresholdKm} km）：${examples.join('；')}。请确认是否为录入错位或跨区飞点。`,
    });
  }

  // ---- 6. 统计、科学审计与结论 ----
  const NON_EXCLUSION_CODES = new Set([
    'SWAPPED_LON_LAT', 'DMS_NORMALIZED', 'LOW_PRECISION', 'DUP_POINT', 'OUTSIDE_CHINA',
    'CRS_OVERRIDE', 'SPATIAL_OUTLIER', 'EQUAL_LON_LAT', 'CENTROID_PLACEHOLDER',
    'COMBINED_COORD_SPLIT', 'SHEET_AUTO_SELECTED', 'PROJECTED_COORDS_DETECTED',
  ]);
  const errorRecords = records.filter((r) => r.status === 'error');
  // 剔除原因只列错误级代码：反序/度分秒/低精度等「已修正/提醒」代码不应当成被剔除的理由。
  const excludedRows = errorRecords.map((r) => {
    const primary = r.codes.filter((code) => !NON_EXCLUSION_CODES.has(code));
    return { row: r.row, codes: primary.length > 0 ? primary : [...r.codes] };
  });
  const crsCounts = {};
  for (const r of validRecords) {
    const key = r.sourceCrs ?? 'unknown';
    crsCounts[key] = (crsCounts[key] ?? 0) + 1;
  }
  const stats = {
    totalRows: records.length,
    validRows: validRecords.length,
    errorRows: errorRecords.length,
    dmsNormalized: dmsRows.length,
    swappedFixed: Boolean(swapEvidence),
    lowPrecisionRows: lowPrecisionRows.length,
    duplicateGroups: duplicateGroups.length,
    duplicateRows: duplicateRows.length,
    outsideChinaRows: regionChina ? outside.length : 0,
    spatialOutlierRows: spatialOutliers.length,
    equalCoordRows: hygiene.equalRows.length,
    centroidPlaceholderRows: hygiene.centroidRows.length,
    combinedSplitRows: columns.combinedSplit ? columns.combinedSplitCount : 0,
    inChinaRows: inChina.length,
    perRowCrsRows: validHasPerRowCrs ? validRecords.filter((r) => hasPerRowCrs && dataset.perRowCrs[r.index] != null).length : 0,
    crsCounts,
    region: regionChina ? 'china' : 'global',
  };

  let verdict;
  if (blocking || validRecords.length === 0) {
    verdict = 'blocked';
    if (validRecords.length === 0 && !issues.some((i) => i.severity === 'error')) {
      addIssue({ code: 'NO_VALID_ROWS', severity: 'error', message: '没有任何一行可以解析为有效经纬度。' });
    }
  } else if (projectedNeedsConfirm || missingCrs.length > 0) {
    verdict = 'needs_confirmation';
  } else {
    verdict = 'ready';
  }

  const wgs84ForAudit = [];
  const points = validRecords.map((r) => {
    const [lon, lat] = projectedNeedsConfirm && projectedHint?.suggestedCrs && isValidProjectedRange(r.lon, r.lat, projectedHint.suggestedCrs)
      ? toWgs84(r.lon, r.lat, projectedHint.suggestedCrs)
      : r.sourceCrs && !isGeographic(r.sourceCrs)
        ? toWgs84(r.lon, r.lat, r.sourceCrs)
        : [r.lon, r.lat];
    if (Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lon) <= 180 && Math.abs(lat) <= 90) {
      wgs84ForAudit.push({ lon, lat });
    }
    const fixed = r.swapped || r.dms || r.codes.length > 0;
    const codes = r.codes.length > 0 ? `（${r.codes.join('、')}）` : '';
    return {
      lon,
      lat,
      status: fixed ? 'fixed' : 'ok',
      label: r.label,
      title: `${r.label ? `${r.label} · ` : ''}第 ${r.row} 行${codes}`,
    };
  });
  const scienceAudit = runSpatialScienceAudit(wgs84ForAudit, { duplicateRows: duplicateRows.length });

  const sources = [...new Set(validRecords.map((r) => r.sourceCrs ?? 'unknown'))].sort();

  return {
    tool: TOOL_NAME,
    version: TOOL_VERSION,
    verdict,
    input: {
      path: dataset.inputPath,
      name: dataset.fileName,
      format: dataset.format,
      bytes: dataset.bytes,
      sha256: dataset.sha256,
      rows: records.length,
      columns: headers,
      encoding: dataset.encoding,
      delimiter: dataset.delimiter,
      sheetName: dataset.sheetName,
      sheetAutoSelected: Boolean(dataset.sheetAutoSelected),
    },
    mapping: {
      kind: 'table',
      lon: { name: columns.lonName, index: columns.lonIndex, source: columns.lonSource },
      lat: { name: columns.latName, index: columns.latIndex, source: columns.latSource },
      crsColumn: columns.crsColumnName,
      label: columns.labelName,
      notes: [...columns.notes],
      swapped: Boolean(swapEvidence),
      combinedSplit: Boolean(columns.combinedSplit),
    },
    crs: {
      resolution,
      sources,
      perRow: validHasPerRowCrs,
      headerHint: hintCrs,
      hintEvidence: dataset.fromHint ? dataset.fromHint.evidence : null,
      hypotheses,
      questionForUser,
      projectedHint,
    },
    stats,
    scienceAudit,
    issues,
    issueCounts: countIssues(issues),
    excludedRows,
    records,
    points,
  };
}

function analyzeGeoJson(dataset, options) {
  const { geo, geoInfo, declaredCrs } = dataset;
  const issues = [];
  const addIssue = (issue) => {
    issues.push(issue);
    return issue;
  };
  const explicitFrom = dataset.explicitFrom;
  let crs = null;
  let resolution = 'unknown';
  let blocking = false;
  if (explicitFrom) {
    crs = explicitFrom;
    resolution = 'explicit';
  } else if (declaredCrs.unsupported) {
    blocking = true;
    addIssue({
      code: 'UNSUPPORTED_CRS',
      severity: 'error',
      message: `GeoJSON 声明的坐标系「${declaredCrs.unsupported}」暂不支持。`,
      evidence: '请先用 GIS 软件转换为 WGS84/GCJ02/BD09/EPSG:3857，或用 from 参数指定实际坐标系。',
    });
  } else {
    crs = declaredCrs.crs;
    resolution = declaredCrs.raw ? 'explicit' : declaredCrs.formatDefault ? declaredCrs.formatDefault.toLowerCase() : 'geojson';
    if (!declaredCrs.raw) {
      const label = declaredCrs.formatDefault ? `${declaredCrs.formatDefault} 规范` : 'RFC 7946 约定';
      addIssue({ code: 'CRS_DEFAULT', severity: 'info', message: `${declaredCrs.formatDefault ?? 'GeoJSON'} 未声明坐标系，按 ${label} 视为 WGS84。` });
    }
  }

  let features;
  if (geo.type === 'FeatureCollection') features = geo.features;
  else if (geo.type === 'Feature') features = [geo];
  else features = [{ type: 'Feature', geometry: geo, properties: {} }];

  const records = [];
  let positionIndex = 0;
  features.forEach((feature, fi) => {
    const props = feature && typeof feature.properties === 'object' && feature.properties !== null ? feature.properties : {};
    const labelRaw = props.name ?? props.名称 ?? props.地名 ?? props.site ?? props.station ?? props.id ?? '';
    const label = String(labelRaw).trim();
    let featurePositionIndex = 0;
    forEachPosition(feature ? feature.geometry : null, (pos) => {
      const rec = {
        index: positionIndex,
        row: fi + 1,
        featureIndex: fi,
        featurePositionIndex,
        lon: pos[0],
        lat: pos[1],
        rawLon: pos[0],
        rawLat: pos[1],
        dms: false,
        swapped: false,
        lowPrecision: false,
        label,
        sourceCrs: crs,
        status: 'valid',
        codes: [],
      };
      positionIndex += 1;
      featurePositionIndex += 1;
      const lonIsNumber = typeof rec.lon === 'number' && Number.isFinite(rec.lon);
      const latIsNumber = typeof rec.lat === 'number' && Number.isFinite(rec.lat);
      if (!lonIsNumber || !latIsNumber) {
        rec.status = 'error';
        rec.codes.push('UNPARSEABLE_COORD');
        addIssue({ code: 'UNPARSEABLE_COORD', severity: 'error', row: fi + 1, message: `第 ${fi + 1} 个要素含无法解析的坐标（lon=${preview(pos[0])}, lat=${preview(pos[1])}）；坐标必须是数字。` });
      } else if (crs === 'epsg3857') {
        if (!isWebMercatorRange(rec.lon, rec.lat)) {
          rec.status = 'error';
          rec.codes.push('OUT_OF_RANGE');
          addIssue({ code: 'OUT_OF_RANGE', severity: 'error', row: fi + 1, message: `第 ${fi + 1} 个要素的投影坐标超出 EPSG:3857 范围（${preview(pos[0])}, ${preview(pos[1])}）。` });
        }
      } else if (crs && isProjectedCrsId(crs)) {
        if (!isValidProjectedRange(rec.lon, rec.lat, crs)) {
          rec.status = 'error';
          rec.codes.push('OUT_OF_RANGE');
          addIssue({ code: 'OUT_OF_RANGE', severity: 'error', row: fi + 1, message: `第 ${fi + 1} 个要素的投影坐标超出 ${getCrsLabel(crs)} 范围（${preview(pos[0])}, ${preview(pos[1])}）。` });
        }
      } else if (Math.abs(rec.lon) > 180 || Math.abs(rec.lat) > 90) {
        rec.status = 'error';
        rec.codes.push('OUT_OF_RANGE');
        addIssue({ code: 'OUT_OF_RANGE', severity: 'error', row: fi + 1, message: `第 ${fi + 1} 个要素存在超出经纬度范围的坐标（lon=${preview(pos[0])}, lat=${preview(pos[1])}）。` });
      } else if (rec.lon === 0 && rec.lat === 0) {
        rec.status = 'error';
        rec.codes.push('ZERO_COORD');
        addIssue({ code: 'ZERO_COORD', severity: 'error', row: fi + 1, message: `第 ${fi + 1} 个要素坐标为 (0, 0)。` });
      }
      records.push(rec);
    });
  });

  // 零坐标位置的要素（geometry 为 null、缺少 coordinates、空 LineString 等）不能静默消失：
  // 补一条合成错误记录并给出 EMPTY_GEOMETRY，让它进入 excluded 与统计。
  const positionCountByFeature = new Map();
  for (const r of records) {
    if (r.codes.includes('EMPTY_GEOMETRY')) continue;
    positionCountByFeature.set(r.featureIndex, (positionCountByFeature.get(r.featureIndex) ?? 0) + 1);
  }
  features.forEach((feature, fi) => {
    if (positionCountByFeature.get(fi) !== undefined) return;
    const props = feature && typeof feature.properties === 'object' && feature.properties !== null ? feature.properties : {};
    const labelRaw = props.name ?? props.名称 ?? props.地名 ?? props.site ?? props.station ?? props.id ?? '';
    records.push({
      index: positionIndex,
      row: fi + 1,
      featureIndex: fi,
      featurePositionIndex: 0,
      lon: null,
      lat: null,
      rawLon: null,
      rawLat: null,
      dms: false,
      swapped: false,
      lowPrecision: false,
      label: String(labelRaw).trim(),
      sourceCrs: crs,
      status: 'error',
      codes: ['EMPTY_GEOMETRY'],
    });
    positionIndex += 1;
    addIssue({ code: 'EMPTY_GEOMETRY', severity: 'error', row: fi + 1, message: `第 ${fi + 1} 个要素没有可用的坐标位置（geometry 为 null、缺少 coordinates 或为空）。` });
  });

  // 保守策略：要素只要含 1 个无效/无法解析的坐标位置，整个要素被剔除（与清洗 GeoJSON 的取舍一致），
  // 其有效顶点同样标记为 error（FEATURE_EXCLUDED），保证 stats、excluded 与输出文件三者一致。
  const badFeatures = new Set();
  for (const r of records) {
    if (r.status === 'error') badFeatures.add(r.featureIndex);
  }
  const partialFeatures = new Set();
  for (const r of records) {
    if (r.status === 'valid' && badFeatures.has(r.featureIndex)) {
      r.status = 'error';
      r.codes.push('FEATURE_EXCLUDED');
      partialFeatures.add(r.featureIndex);
    }
  }
  if (partialFeatures.size > 0) {
    const partialRows = [...partialFeatures].map((i) => i + 1).sort((a, b) => a - b);
    addIssue({
      code: 'PARTIAL_FEATURE',
      severity: 'warning',
      rows: partialRows.slice(0, 30),
      message: `${partialRows.length} 个要素因含无效坐标被整体剔除（包括其中有效的顶点）；清洗结果不会保留这些要素，详见 excluded。`,
    });
  }

  const validRecords = records.filter((r) => r.status === 'valid');
  if (validRecords.length === 0 && !blocking) {
    blocking = true;
    addIssue({ code: 'NO_VALID_ROWS', severity: 'error', message: 'GeoJSON 中没有任何有效的坐标位置。' });
  }

  // 中国范围合理性（仅对地理坐标）
  const geoValid = validRecords.filter((r) => !r.sourceCrs || isGeographic(r.sourceCrs));
  const inChina = geoValid.filter((r) => insideChina(r.lon, r.lat));
  const outside = geoValid.filter((r) => !insideChina(r.lon, r.lat));
  const regionMode = options.region ?? 'auto';
  let regionChina = false;
  if (regionMode === 'china') regionChina = geoValid.length > 0;
  else if (regionMode === 'auto') regionChina = geoValid.length > 0 && inChina.length / geoValid.length >= 0.7;
  if (regionChina && outside.length > 0) {
    for (const r of outside) r.codes.push('OUTSIDE_CHINA');
    addIssue({
      code: 'OUTSIDE_CHINA',
      severity: 'warning',
      message: `${outside.length} 个坐标位置落在中国大致范围（经度 73–136°E，纬度 3–54°N）之外；若研究区不在中国请忽略。`,
      rows: [...new Set(outside.slice(0, 30).map((r) => r.row))],
    });
  }

  const missingCrs = validRecords.filter((r) => r.sourceCrs === null);
  let hypotheses = [];
  let questionForUser = null;
  let verdict;
  if (blocking || validRecords.length === 0) {
    verdict = 'blocked';
  } else if (missingCrs.length > 0) {
    verdict = 'needs_confirmation';
    hypotheses = buildHypotheses(missingCrs);
    questionForUser = buildQuestion();
  } else {
    verdict = 'ready';
  }

  const excludedByRow = new Map();
  for (const r of records) {
    if (r.status !== 'error') continue;
    if (!excludedByRow.has(r.row)) excludedByRow.set(r.row, new Set());
    for (const code of r.codes) excludedByRow.get(r.row).add(code);
  }
  const excludedRows = [...excludedByRow.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([row, codeSet]) => {
      const codes = [...codeSet];
      // 同一要素同时有真实错误与 FEATURE_EXCLUDED 时，只保留真实错误码作为剔除原因。
      const primary = codes.filter((code) => code !== 'FEATURE_EXCLUDED');
      return { row, codes: primary.length > 0 ? primary : codes };
    });
  const crsCounts = {};
  for (const r of validRecords) {
    const key = r.sourceCrs ?? 'unknown';
    crsCounts[key] = (crsCounts[key] ?? 0) + 1;
  }
  const stats = {
    // GeoJSON 以「坐标位置」为记录粒度（与 validRows / errorRows / excluded 一致）；featureCount 记录要素数。
    totalRows: records.length,
    validRows: validRecords.length,
    errorRows: records.length - validRecords.length,
    positions: records.length,
    featureCount: features.length,
    dmsNormalized: 0,
    swappedFixed: false,
    lowPrecisionRows: 0,
    duplicateGroups: 0,
    duplicateRows: 0,
    outsideChinaRows: regionChina ? outside.length : 0,
    inChinaRows: inChina.length,
    perRowCrsRows: 0,
    crsCounts,
    region: regionChina ? 'china' : 'global',
  };

  const points = validRecords.map((r) => {
    const [lon, lat] = displayPoint(r);
    const fixed = r.codes.length > 0;
    const codes = r.codes.length > 0 ? `（${r.codes.join('、')}）` : '';
    return {
      lon,
      lat,
      status: fixed ? 'fixed' : 'ok',
      label: r.label,
      title: `${r.label ? `${r.label} · ` : ''}要素 ${r.row}${codes}`,
    };
  });
  const scienceAudit = runSpatialScienceAudit(
    points.filter((p) => Number.isFinite(p.lon) && Number.isFinite(p.lat)),
    { duplicateRows: 0 },
  );

  return {
    tool: TOOL_NAME,
    version: TOOL_VERSION,
    verdict,
    input: {
      path: dataset.inputPath,
      name: dataset.fileName,
      format: dataset.format,
      bytes: dataset.bytes,
      sha256: dataset.sha256,
      rows: features.length,
      columns: null,
      encoding: null,
      delimiter: null,
      sheetName: null,
    },
    mapping: {
      kind: 'geojson',
      geometryTypes: geoInfo.geometryTypes,
      featureCount: geoInfo.featureCount,
      positionCount: records.length,
      bbox: geoInfo.bbox,
      notes: [],
      swapped: false,
    },
    crs: {
      resolution,
      sources: [...new Set(validRecords.map((r) => r.sourceCrs ?? 'unknown'))].sort(),
      perRow: false,
      headerHint: null,
      hintEvidence: null,
      hypotheses,
      questionForUser,
    },
    stats,
    scienceAudit,
    issues,
    issueCounts: countIssues(issues),
    excludedRows,
    records,
    points,
    geo: geo,
  };
}

/**
 * 生成适合模型/CLI 输出的小体积摘要（不含逐行 records）。
 * @param {ReturnType<typeof analyzeDataset>} analysis
 * @param {{ maxIssues?: number, maxExcluded?: number }} [options]
 */
export function toPublicSummary(analysis, options = {}) {
  const maxIssues = options.maxIssues ?? 100;
  const maxExcluded = options.maxExcluded ?? 200;
  const sorted = sortIssues(analysis.issues);
  const issueCounts = analysis.issueCounts;
  const excludedRows = analysis.excludedRows.slice(0, maxExcluded);
  const nextSteps = [];
  if (analysis.verdict === 'blocked') {
    if (analysis.crs?.projectedHint?.suggestedCrs) {
      nextSteps.push(`检测到投影坐标 ${analysis.crs.projectedHint.label ?? analysis.crs.projectedHint.suggestedCrs}；如确认无误，请传入 from="${analysis.crs.projectedHint.suggestedCrs}" 重新调用 geodoctor_inspect 或 geodoctor_convert。`);
    } else {
      nextSteps.push('根据 issues 中的阻断项（error）修正输入文件或参数后重新调用 geodoctor_inspect。');
    }
  } else if (analysis.verdict === 'needs_confirmation') {
    if (analysis.crs?.projectedHint?.kind === 'gk_zone' && analysis.crs.projectedHint.suggestedCrs) {
      nextSteps.push(`把 crs.questionForUser 展示给用户确认落点位置；确认后调用 geodoctor_convert({ path, from: "${analysis.crs.projectedHint.suggestedCrs}" })。`);
    } else {
      nextSteps.push('把 crs.questionForUser 与 crs.hypotheses 的位移表展示给用户，请用户确认数据来源坐标系（只问这一个问题）。');
      nextSteps.push('若用户不确定或忘记来源：① 优先问是否有同区域参考文件或 1 个已知地标坐标，调用 geodoctor_diagnose_crs 反推；② 都没有时可调用 geodoctor_convert({ path, hypothesisPreview: true }) 导出三假设对照图层拖进 QGIS 叠底图确认。');
      nextSteps.push('确认后调用 geodoctor_convert 并传入 from=确认的坐标系；不要把假设当结论。');
    }
  } else {
    nextSteps.push('来源坐标系已确定；如需清洗、转换并生成报告，调用 geodoctor_convert（from 可省略）。');
  }
  if (analysis.stats.errorRows > 0 && analysis.verdict !== 'blocked') {
    nextSteps.push(`有 ${analysis.stats.errorRows} 行无效坐标会在转换时被剔除，转换结果会逐一列出被剔除的行号。`);
  }
  if (analysis.issues.some((i) => i.code === 'DMS_NORMALIZED' || i.code === 'SWAPPED_LON_LAT')) {
    nextSteps.push('体检已自动修正反序/度分秒，原值会保留在清洗结果的原列中供核对。');
  }
  return {
    verdict: analysis.verdict,
    input: analysis.input,
    mapping: analysis.mapping,
    crs: analysis.crs,
    stats: analysis.stats,
    scienceAudit: analysis.scienceAudit ?? null,
    issueCounts,
    issueTotal: sorted.length,
    issues: sorted.slice(0, maxIssues),
    issuesTruncated: sorted.length > maxIssues,
    excludedRows,
    excludedRowsTruncated: analysis.excludedRows.length > maxExcluded,
    nextSteps,
  };
}

/** 读取并校验显式坐标系参数（供 convert 复用）。 */
export function requireCrs(value, fieldName) {
  const crs = normalizeCrsName(value);
  if (!crs) {
    throw new GeodoctorError('INVALID_CRS', `无法识别的${fieldName}：${value}`, '支持 wgs84、cgcs2000、gcj02、bd09、epsg3857，以及 CGCS2000 3°/6° 高斯-克吕格（如 EPSG:4527）和 WGS84 UTM（如 EPSG:32650）。');
  }
  return crs;
}
