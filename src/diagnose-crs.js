/**
 * 锚点残差反推坐标系引擎（diagnose-crs）。
 *
 * 当用户回答「不确定数据来自哪个坐标系」时，只需提供 1–N 个已知地标/实测控制锚点
 * 或同区域参考文件，本模块对各候选 CRS 计算转换到参考坐标系后的 RMSE / 平均 / 最大残差
 * 与东西/南北方向系统偏差，从数学上证伪错误假设并给出置信度分级。
 */
import { GeodoctorError } from './errors.js';
import {
  getCrsLabel,
  haversineMeters,
  isGeographic,
  isSupportedCrs,
  normalizeCrsName,
  outOfChina,
  toWgs84,
} from './crs.js';
import { detectProjectedCrsHint, isValidProjectedRange } from './crs-proj.js';
import { analyzeDataset, analyzeDatasetAsync } from './inspect.js';

function normLabel(value) {
  return String(value ?? '').normalize('NFKC').trim().toLowerCase().replace(/[\s_.-]+/g, '');
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function signedComponentsMeters(fromLon, fromLat, toLon, toLat) {
  const meanLatRad = (((fromLat + toLat) / 2) * Math.PI) / 180;
  const dEast = (toLon - fromLon) * 111319.49 * Math.cos(meanLatRad);
  const dNorth = (toLat - fromLat) * 111319.49;
  return [dEast, dNorth];
}

function normalizeAnchorList(anchors, defaultRefCrs) {
  const out = [];
  for (let i = 0; i < anchors.length; i += 1) {
    const a = anchors[i];
    if (!a || typeof a !== 'object') {
      throw new GeodoctorError('INVALID_ANCHOR', `第 ${i + 1} 个锚点不是对象。`);
    }
    const refLon = Number(a.refLon);
    const refLat = Number(a.refLat);
    if (!Number.isFinite(refLon) || !Number.isFinite(refLat)) {
      throw new GeodoctorError('INVALID_ANCHOR', `第 ${i + 1} 个锚点缺少合法的 refLon / refLat 数值。`);
    }
    const rawRefCrs = a.refCrs ?? defaultRefCrs;
    const refCrs = normalizeCrsName(rawRefCrs);
    if (!refCrs || !isSupportedCrs(refCrs)) {
      throw new GeodoctorError('INVALID_CRS', `无法识别的锚点参考坐标系：${String(rawRefCrs)}`);
    }
    const [wLon, wLat] = toWgs84(refLon, refLat, refCrs);
    if (Math.abs(wLon) > 180 || Math.abs(wLat) > 90) {
      throw new GeodoctorError('INVALID_ANCHOR', `第 ${i + 1} 个锚点经纬度越界：(${wLon}, ${wLat})`);
    }
    out.push({
      row: typeof a.row === 'number' && Number.isInteger(a.row) ? a.row : null,
      label: typeof a.label === 'string' && a.label.trim() !== '' ? a.label.trim() : null,
      refWgsLon: wLon,
      refWgsLat: wLat,
      refCrs,
    });
  }
  return out;
}

function isUsableTargetRecord(r) {
  return Number.isFinite(r.lon) && Number.isFinite(r.lat) && r.lonKind !== 'invalid' && r.latKind !== 'invalid' && !(r.lon === 0 && r.lat === 0);
}

function detectIfProjectedTarget(records) {
  const usable = records.filter(isUsableTargetRecord);
  if (usable.length === 0) return false;
  const big = usable.filter((r) => Math.abs(r.lon) > 180 || Math.abs(r.lat) > 180);
  return big.length / usable.length >= 0.6;
}

function resolveCandidates(options, records, isProjected) {
  if (Array.isArray(options.candidates) && options.candidates.length > 0) {
    const out = [];
    for (const raw of options.candidates) {
      const id = normalizeCrsName(raw);
      if (!id) throw new GeodoctorError('INVALID_CRS', `无法识别的候选坐标系：${String(raw)}`);
      if (!out.includes(id)) out.push(id);
    }
    return out;
  }
  if (isProjected) {
    const usable = records.filter(isUsableTargetRecord).map((r) => ({ lon: r.lon, lat: r.lat }));
    const hint = detectProjectedCrsHint(usable);
    const list = [];
    if (hint.suggestedCrs && !list.includes(hint.suggestedCrs)) list.push(hint.suggestedCrs);
    if (!list.includes('epsg3857')) list.push('epsg3857');
    return list;
  }
  return ['wgs84', 'gcj02', 'bd09'];
}

function pairTargetsWithAnchors(records, anchors, { isProjected, candidates, maxMatchDistanceMeters }) {
  const usable = records.filter(isUsableTargetRecord);
  const pairs = [];
  const usedMethod = new Set();

  // 1) 按 row 精确匹配
  const byRow = new Map(usable.map((r) => [r.row, r]));
  // 2) 按归一化 label 匹配
  const byLabel = new Map();
  for (const r of usable) {
    const key = normLabel(r.label);
    if (key && !byLabel.has(key)) byLabel.set(key, r);
  }

  for (const anchor of anchors) {
    if (anchor.row !== null && byRow.has(anchor.row)) {
      pairs.push({ target: byRow.get(anchor.row), anchor, matchBy: 'row' });
      usedMethod.add('row');
      continue;
    }
    if (anchor.label !== null) {
      const key = normLabel(anchor.label);
      if (key && byLabel.has(key)) {
        pairs.push({ target: byLabel.get(key), anchor, matchBy: 'label' });
        usedMethod.add('label');
        continue;
      }
    }
    // 3) 若既未按 row 也未按 label 命中，则按候选 CRS 下最小距离最近点配对（不超过阈值）
    let bestTarget = null;
    let bestDist = Infinity;
    for (const r of usable) {
      for (const crs of candidates) {
        if (!canTransform(r.lon, r.lat, crs, isProjected)) continue;
        const [tLon, tLat] = toWgs84(r.lon, r.lat, crs);
        if (!Number.isFinite(tLon) || !Number.isFinite(tLat) || Math.abs(tLon) > 180 || Math.abs(tLat) > 90) continue;
        const d = haversineMeters(tLon, tLat, anchor.refWgsLon, anchor.refWgsLat);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = r;
        }
      }
    }
    if (bestTarget && bestDist <= maxMatchDistanceMeters) {
      pairs.push({ target: bestTarget, anchor, matchBy: 'nearest' });
      usedMethod.add('nearest');
    }
  }

  return { pairs, matchMethods: [...usedMethod] };
}

function canTransform(x, y, crs, isProjected) {
  if (isGeographic(crs)) {
    return !isProjected && Math.abs(x) <= 180 && Math.abs(y) <= 90;
  }
  if (crs === 'epsg3857') {
    return Math.abs(x) <= 20037508.342789244 && Math.abs(y) <= 20037508.342789244;
  }
  return isValidProjectedRange(x, y, crs);
}

function buildAnchorInputsFromRef(refAnalysis, refNorm) {
  const refValid = refAnalysis.records.filter((r) => r.status === 'valid');
  if (refValid.length === 0) {
    throw new GeodoctorError('EMPTY_REFERENCE', '参考文件中没有有效的坐标记录。');
  }
  return refValid.map((r) => {
    const [wLon, wLat] = toWgs84(r.lon, r.lat, refNorm);
    return {
      row: null,
      label: r.label && r.label.trim() !== '' ? r.label.trim() : null,
      refWgsLon: wLon,
      refWgsLat: wLat,
      refCrs: refNorm,
    };
  });
}

function resolveRefCrs(defaultRefCrs) {
  const refNorm = normalizeCrsName(defaultRefCrs);
  if (!refNorm || !isSupportedCrs(refNorm)) {
    throw new GeodoctorError('INVALID_CRS', `无法识别的参考文件坐标系：${String(defaultRefCrs)}`);
  }
  return refNorm;
}

function buildLoadOpts(options) {
  return {
    lonColumn: options.lonColumn,
    latColumn: options.latColumn,
    sheet: options.sheet,
    header: options.header,
    headerRow: options.headerRow,
    delimiter: options.delimiter,
    encoding: options.encoding,
  };
}

/**
 * 通过控制锚点或参考文件反推数据文件的来源坐标系（同步版本；.zip Shapefile 请用 diagnoseCrsAsync）。
 * @param {string} filePath 目标数据文件路径
 * @param {{ anchors?: Array<object>, referencePath?: string, referenceCrs?: string, candidates?: string[], maxMatchDistanceMeters?: number, lonColumn?: string|number, latColumn?: string|number, sheet?: string|number, header?: boolean, headerRow?: number, delimiter?: string, encoding?: string }} [options]
 */
export function diagnoseCrs(filePath, options = {}) {
  const defaultRefCrs = options.referenceCrs ?? 'wgs84';
  const maxMatchDistanceMeters =
    typeof options.maxMatchDistanceMeters === 'number' && Number.isFinite(options.maxMatchDistanceMeters) && options.maxMatchDistanceMeters > 0
      ? options.maxMatchDistanceMeters
      : 2500;

  let anchorInputs = [];
  let referenceSource = null;

  if (Array.isArray(options.anchors) && options.anchors.length > 0) {
    anchorInputs = normalizeAnchorList(options.anchors, defaultRefCrs);
    referenceSource = 'anchors';
  } else if (typeof options.referencePath === 'string' && options.referencePath.trim() !== '') {
    const refNorm = resolveRefCrs(defaultRefCrs);
    const refAnalysis = analyzeDataset(options.referencePath.trim(), { from: refNorm });
    anchorInputs = buildAnchorInputsFromRef(refAnalysis, refNorm);
    referenceSource = 'reference_file';
  } else {
    throw new GeodoctorError(
      'ANCHORS_REQUIRED',
      '请至少提供 anchors（控制锚点列表）或 referencePath（参考图层/表格路径）。',
      '示例：anchors: [{ row: 2, refLon: 120.625, refLat: 31.3083 }] 或 referencePath: "ref_wgs84.csv"。',
    );
  }

  // 分析目标文件（不强行传 from，保留原始数值用于反推）
  const targetAnalysis = analyzeDataset(filePath, buildLoadOpts(options));
  return runDiagnoseCore(targetAnalysis, anchorInputs, referenceSource, options, maxMatchDistanceMeters);
}

/**
 * 异步反推来源坐标系（完整支持 .zip 打包 Shapefile 作为目标文件或参考文件）。
 * @param {string} filePath
 * @param {object} [options]
 */
export async function diagnoseCrsAsync(filePath, options = {}) {
  const defaultRefCrs = options.referenceCrs ?? 'wgs84';
  const maxMatchDistanceMeters =
    typeof options.maxMatchDistanceMeters === 'number' && Number.isFinite(options.maxMatchDistanceMeters) && options.maxMatchDistanceMeters > 0
      ? options.maxMatchDistanceMeters
      : 2500;

  let anchorInputs = [];
  let referenceSource = null;

  if (Array.isArray(options.anchors) && options.anchors.length > 0) {
    anchorInputs = normalizeAnchorList(options.anchors, defaultRefCrs);
    referenceSource = 'anchors';
  } else if (typeof options.referencePath === 'string' && options.referencePath.trim() !== '') {
    const refNorm = resolveRefCrs(defaultRefCrs);
    const refAnalysis = await analyzeDatasetAsync(options.referencePath.trim(), { from: refNorm });
    anchorInputs = buildAnchorInputsFromRef(refAnalysis, refNorm);
    referenceSource = 'reference_file';
  } else {
    throw new GeodoctorError(
      'ANCHORS_REQUIRED',
      '请至少提供 anchors（控制锚点列表）或 referencePath（参考图层/表格路径）。',
      '示例：anchors: [{ row: 2, refLon: 120.625, refLat: 31.3083 }] 或 referencePath: "ref_wgs84.csv"。',
    );
  }

  const targetAnalysis = await analyzeDatasetAsync(filePath, buildLoadOpts(options));
  return runDiagnoseCore(targetAnalysis, anchorInputs, referenceSource, options, maxMatchDistanceMeters);
}

function runDiagnoseCore(targetAnalysis, anchorInputs, referenceSource, options, maxMatchDistanceMeters) {
  const isProjected = detectIfProjectedTarget(targetAnalysis.records);
  const candidates = resolveCandidates(options, targetAnalysis.records, isProjected);

  const { pairs, matchMethods } = pairTargetsWithAnchors(targetAnalysis.records, anchorInputs, {
    isProjected,
    candidates,
    maxMatchDistanceMeters,
  });

  if (pairs.length === 0) {
    return {
      ok: false,
      verdict: 'inconclusive',
      confidence: 'low',
      recommendedFrom: null,
      matchedAnchors: 0,
      matchMethods: [],
      referenceSource,
      targetName: targetAnalysis.input.name,
      targetProjected: isProjected,
      summary: `未能将任何目标点与参考锚点配对（阈值 ${maxMatchDistanceMeters} m）。请提供 row 行号、一致的 label 站点名，或适当放大 maxMatchDistanceMeters。`,
      rankings: [],
    };
  }

  const rankings = [];
  for (const crs of candidates) {
    const perAnchor = [];
    let sqSum = 0;
    let sum = 0;
    let maxD = 0;
    let sumE = 0;
    let sumN = 0;
    for (const pair of pairs) {
      if (!canTransform(pair.target.lon, pair.target.lat, crs, isProjected)) continue;
      const [tLon, tLat] = toWgs84(pair.target.lon, pair.target.lat, crs);
      if (!Number.isFinite(tLon) || !Number.isFinite(tLat) || Math.abs(tLon) > 180 || Math.abs(tLat) > 90) continue;
      const d = haversineMeters(tLon, tLat, pair.anchor.refWgsLon, pair.anchor.refWgsLat);
      const [dE, dN] = signedComponentsMeters(pair.anchor.refWgsLon, pair.anchor.refWgsLat, tLon, tLat);
      sqSum += d * d;
      sum += d;
      if (d > maxD) maxD = d;
      sumE += dE;
      sumN += dN;
      perAnchor.push({
        row: pair.target.row,
        label: pair.anchor.label ?? pair.target.label ?? '',
        matchBy: pair.matchBy,
        residualMeters: round2(d),
      });
    }
    if (perAnchor.length === 0) continue;
    rankings.push({
      crs,
      label: getCrsLabel(crs),
      matchedCount: perAnchor.length,
      rmseMeters: round2(Math.sqrt(sqSum / perAnchor.length)),
      meanMeters: round2(sum / perAnchor.length),
      maxMeters: round2(maxD),
      meanDeltaEastMeters: round2(sumE / perAnchor.length),
      meanDeltaNorthMeters: round2(sumN / perAnchor.length),
      perAnchor: perAnchor.slice(0, 20),
    });
  }

  rankings.sort((a, b) => a.rmseMeters - b.rmseMeters || a.meanMeters - b.meanMeters);

  if (rankings.length === 0) {
    return {
      ok: false,
      verdict: 'inconclusive',
      confidence: 'low',
      recommendedFrom: null,
      matchedAnchors: pairs.length,
      matchMethods,
      referenceSource,
      targetName: targetAnalysis.input.name,
      targetProjected: isProjected,
      summary: '所有候选坐标系均无法在合法范围内转换已配对的样点，请显式传入 candidates 候选列表。',
      rankings: [],
    };
  }

  const allOutsideChina = pairs.every((p) => outOfChina(p.anchor.refWgsLon, p.anchor.refWgsLat));
  const best = rankings[0];
  const second = rankings[1] ?? null;

  let verdict = 'inconclusive';
  let confidence = 'low';
  let recommendedFrom = null;
  let mixedSubgroups = [];
  let summary = '';

  const topTwoAreWgsAndGcj =
    second !== null &&
    new Set([best.crs, second.crs]).has('wgs84') &&
    new Set([best.crs, second.crs]).has('gcj02') &&
    Math.abs(second.rmseMeters - best.rmseMeters) < 1;

  // 混合未知子群检测（Mixture-of-CRS）：无单一候选能解释全部锚点，但绝大多数锚点各自能被某个候选 CRS 以 ≤ 25 m 残差解释，且分布在 ≥ 2 个坐标系
  const detectMixedSubgroups = () => {
    if (pairs.length < 3 || best.rmseMeters <= 100 || allOutsideChina) return null;
    const byCrs = new Map();
    let matchedCount = 0;
    for (const pair of pairs) {
      let localBest = null;
      for (const crs of candidates) {
        if (!canTransform(pair.target.lon, pair.target.lat, crs, isProjected)) continue;
        const [tLon, tLat] = toWgs84(pair.target.lon, pair.target.lat, crs);
        if (!Number.isFinite(tLon) || !Number.isFinite(tLat) || Math.abs(tLon) > 180 || Math.abs(tLat) > 90) continue;
        const d = haversineMeters(tLon, tLat, pair.anchor.refWgsLon, pair.anchor.refWgsLat);
        if (!localBest || d < localBest.d) localBest = { crs, d };
      }
      if (localBest && localBest.d <= 25) {
        matchedCount += 1;
        if (!byCrs.has(localBest.crs)) byCrs.set(localBest.crs, { rows: [], sum: 0 });
        const bucket = byCrs.get(localBest.crs);
        bucket.rows.push(pair.target.row);
        bucket.sum += localBest.d;
      }
    }
    if (byCrs.size >= 2 && matchedCount / pairs.length >= 0.8) {
      return [...byCrs.entries()]
        .map(([crs, info]) => ({
          crs,
          label: getCrsLabel(crs),
          count: info.rows.length,
          rows: info.rows.sort((a, b) => a - b),
          meanResidualMeters: round2(info.sum / info.rows.length),
        }))
        .sort((a, b) => b.count - a.count);
    }
    return null;
  };

  if (allOutsideChina && topTwoAreWgsAndGcj) {
    verdict = 'inconclusive';
    confidence = 'low';
    recommendedFrom = null;
    summary = `已配对 ${pairs.length} 个锚点，但全部位于中国 GCJ-02 偏移粗矩形之外：境外区域 WGS84 与 GCJ-02 无偏移差异（残差均约 ${best.rmseMeters} m），无法仅靠锚点区分二者，请向用户核实数据来源。`;
  } else if (best.rmseMeters <= 25 && (second === null || second.rmseMeters >= Math.max(100, best.rmseMeters * 5))) {
    verdict = 'identified';
    confidence = 'high';
    recommendedFrom = best.crs;
    summary = second
      ? `数学反推（高置信度）：按 ${best.label} 转换后残差 RMSE 仅 ${best.rmseMeters} m（${best.matchedCount} 个锚点），次优候选 ${second.label} 残差达 ${second.rmseMeters} m，强烈指向 ${best.crs}。`
      : `数学反推（高置信度）：按 ${best.label} 转换后残差 RMSE 仅 ${best.rmseMeters} m（${best.matchedCount} 个锚点）。`;
  } else if (best.rmseMeters <= 80 && (second === null || second.rmseMeters >= best.rmseMeters * 2.5)) {
    verdict = 'identified';
    confidence = 'medium';
    recommendedFrom = best.crs;
    summary = second
      ? `数学反推（中置信度）：按 ${best.label} 转换后残差 RMSE 为 ${best.rmseMeters} m（次优 ${second.label} 为 ${second.rmseMeters} m），倾向 ${best.crs}，建议结合来源核实后转换。`
      : `数学反推（中置信度）：按 ${best.label} 转换后残差 RMSE 为 ${best.rmseMeters} m。`;
  } else {
    const subgroups = detectMixedSubgroups();
    if (subgroups) {
      verdict = 'mixed_crs_suspected';
      confidence = 'medium';
      recommendedFrom = null;
      mixedSubgroups = subgroups;
      const desc = subgroups.map((g) => `${g.label}（${g.count} 点，行 ${g.rows.slice(0, 8).join('、')}，均差 ${g.meanResidualMeters} m）`).join('；');
      summary = `检测到疑似未标注的混合坐标系污染：整表按单一坐标系转换 RMSE 均达 ${best.rmseMeters} m 以上，但分批匹配误差极低——${desc}。建议先向数据提供者核实各批来源渠道，确认后再在原表副本补加「坐标系」列并按逐行模式一次统一。`;
    } else {
      verdict = 'inconclusive';
      confidence = 'low';
      recommendedFrom = null;
      summary = second
        ? `无法高置信度判定：最优候选 ${best.label}（RMSE ${best.rmseMeters} m）与次优 ${second.label}（RMSE ${second.rmseMeters} m）区分度不足或残差过大，建议补充更多精确控制锚点或核实数据来源。`
        : `无法高置信度判定：候选 ${best.label} 的残差 RMSE 为 ${best.rmseMeters} m，超出阈值，请检查锚点位置或候选坐标系。`;
    }
  }

  return {
    ok: true,
    verdict,
    confidence,
    recommendedFrom,
    matchedAnchors: pairs.length,
    matchMethods,
    referenceSource,
    targetName: targetAnalysis.input.name,
    targetProjected: isProjected,
    summary,
    rankings,
    mixedSubgroups,
  };
}
