/**
 * 面向人与模型的纯文本渲染（CLI 与 DSH 工具共用）。
 */
import { getCrsLabel } from './crs.js';

const SEV_TAG = { error: '[ERROR]', warning: '[WARN] ', info: '[INFO] ' };
const VERDICT_TEXT = {
  ready: '通过（ready）— 来源坐标系已确定，可进入转换',
  needs_confirmation: '需确认来源坐标系（needs_confirmation）— 先向用户确认来源，再转换',
  blocked: '未通过（blocked）— 存在阻断性问题，先修正数据或参数',
};

function label(crs) {
  return getCrsLabel(crs);
}

function rowsText(issue) {
  const parts = [];
  if (issue.row !== undefined && issue.row !== null) parts.push(`第 ${issue.row} 行`);
  if (Array.isArray(issue.rows) && issue.rows.length > 0) {
    parts.push(issue.rows.slice(0, 10).map((r) => `第 ${r} 行`).join('、') + (issue.rows.length > 10 ? ` 等 ${issue.rows.length} 行` : ''));
  }
  return parts.join('；');
}

/** 渲染体检摘要。 */
export function renderInspectText(summary) {
  const { input, mapping, crs, stats } = summary;
  const lines = [];
  lines.push(`GeoDoctor 体检报告 · ${input.name}（${String(input.format).toUpperCase()}，${input.rows} 条记录，${input.bytes} 字节）`);
  if (summary.verdict === 'ready' && (stats.errorRows ?? 0) > 0) {
    lines.push(`结论：可转换（ready）— 来源坐标系已确定；${stats.errorRows} 行无效坐标将在转换时被剔除（见下方问题清单）`);
  } else {
    lines.push(`结论：${VERDICT_TEXT[summary.verdict] ?? summary.verdict}`);
  }
  if (mapping.kind === 'table') {
    const parts = [`经度=「${mapping.lon.name}」(${mapping.lon.index})`, `纬度=「${mapping.lat.name}」(${mapping.lat.index})`];
    if (mapping.crsColumn) parts.push(`坐标系列=「${mapping.crsColumn}」`);
    if (mapping.label) parts.push(`标签列=「${mapping.label}」`);
    lines.push(`列映射：${parts.join('，')}${mapping.swapped ? '（已修正反序）' : ''}`);
  } else {
    lines.push(`几何：${mapping.featureCount} 个要素 / ${mapping.positionCount} 个坐标位置（${(mapping.geometryTypes ?? []).join('、')}）`);
  }
  lines.push(
    `统计：有效 ${stats.validRows}/${stats.totalRows}，无效 ${stats.errorRows}；度分秒 ${stats.dmsNormalized}；反序修正 ${stats.swappedFixed ? '是' : '否'}；低精度 ${stats.lowPrecisionRows}；重复组 ${stats.duplicateGroups}；中国范围外 ${stats.outsideChinaRows}`,
  );
  const sourceText = (crs.sources ?? []).map((s) => `${label(s)}=${stats.crsCounts?.[s] ?? '?'}`).join('，');
  lines.push(`来源坐标系：${sourceText || '未知'}（解析方式：${crs.resolution}）`);

  if (summary.issues?.length) {
    lines.push('');
    lines.push(`问题与提示（${summary.issues.length}${summary.issuesTruncated ? '+' : ''}）：`);
    for (const issue of summary.issues) {
      const where = rowsText(issue);
      lines.push(`  ${SEV_TAG[issue.severity] ?? '[INFO] '} ${issue.code}${where ? ` · ${where}` : ''}：${issue.message}`);
    }
    if (summary.issuesTruncated) lines.push('  …（问题较多，已截断）');
  }

  if (crs.hypotheses?.length) {
    lines.push('');
    lines.push('来源坐标系假设（若按该来源转换为 WGS84 的位移）：');
    for (const h of crs.hypotheses) {
      lines.push(`  - ${label(h.from)}：平均 ${h.meanShiftMeters.toFixed(1)} m / 最大 ${h.maxShiftMeters.toFixed(1)} m — ${h.note}`);
    }
  }
  if (crs.questionForUser) {
    lines.push(`需要问用户的问题：${crs.questionForUser}`);
  }

  if (summary.nextSteps?.length) {
    lines.push('');
    lines.push('下一步：');
    for (const step of summary.nextSteps) lines.push(`  - ${step}`);
  }
  const leak = summary.scienceAudit?.leakage;
  if (leak?.riskLevel === 'high') {
    lines.push('');
    lines.push(`科研提醒：${leak.summary}`);
  }
  if (summary.verdict === 'needs_confirmation') {
    lines.push('');
    lines.push('回复要求（渐进式披露）：请先用 1–2 句结论 + 简洁位移表向用户提出上述唯一确认问题；确认来源坐标系前，不要擅自调用 geodoctor_convert 落盘，也不要生成长篇 Word/PDF 复核报告。');
  }
  return lines.join('\n');
}

/** 渲染转换结果。 */
export function renderConvertText(result) {
  const lines = [];
  lines.push(`GeoDoctor 转换${result.dryRun ? '预览（dry-run，未写文件）' : '完成'}`);
  const fromText = result.from === 'per-row' ? '逐行来源（按行分别转换）' : label(result.from);
  lines.push(`坐标系：${fromText} → ${label(result.to)}`);
  lines.push(`纳入 ${result.stats.convertedRows} 条有效样点，剔除 ${result.excluded.length}${result.excludedRowsTruncated ? '+' : ''} 行`);
  lines.push(`水平位移：平均 ${result.shift.meanMeters.toFixed(2)} m / 最大 ${result.shift.maxMeters.toFixed(2)} m`);
  if (result.excluded.length > 0) {
    lines.push('被剔除的行：');
    for (const ex of result.excluded.slice(0, 20)) lines.push(`  - 第 ${ex.row} 行：${ex.codes.join('、')}`);
    if (result.excluded.length > 20) lines.push(`  … 共 ${result.excluded.length} 行`);
  }
  lines.push('');
  lines.push(result.dryRun ? '计划输出的文件：' : '输出文件：');
  for (const out of result.outputs) lines.push(`  - [${out.kind}] ${out.path}${out.bytes ? `（${out.bytes} 字节）` : ''}`);
  lines.push('');
  lines.push('数据预处理说明（可写入论文方法/附录）：');
  lines.push(`  ${result.methodText}`);
  if (result.warnings?.length) {
    lines.push('');
    lines.push('提醒：');
    for (const w of result.warnings) lines.push(`  - ${w}`);
  }
  return lines.join('\n');
}

const DIAGNOSE_VERDICT_TEXT = {
  identified: '已锁定来源（identified）',
  mixed_crs_suspected: '疑似混合坐标系污染（mixed_crs_suspected）— 严禁整表按单一来源转换',
  inconclusive: '无法高置信度判定（inconclusive）— 建议补充锚点或核实来源',
};

/** 渲染锚点残差反推（diagnose_crs）结果。 */
export function renderDiagnoseText(result) {
  const lines = [];
  lines.push(`GeoDoctor 坐标系反推 · ${result.targetName ?? ''}`);
  lines.push(`结论：${DIAGNOSE_VERDICT_TEXT[result.verdict] ?? result.verdict}（置信度：${result.confidence}，配对锚点：${result.matchedAnchors}）`);
  lines.push(`摘要：${result.summary}`);
  if (Array.isArray(result.rankings) && result.rankings.length > 0) {
    lines.push('');
    lines.push('候选坐标系残差对比（按 RMSE 升序）：');
    for (const r of result.rankings) {
      lines.push(`  - ${r.label}：RMSE ${r.rmseMeters.toFixed(2)} m / 均值 ${r.meanMeters.toFixed(2)} m / 最大 ${r.maxMeters.toFixed(2)} m（${r.matchedCount} 点，ΔE=${r.meanDeltaEastMeters.toFixed(1)}m ΔN=${r.meanDeltaNorthMeters.toFixed(1)}m）`);
    }
  }
  if (Array.isArray(result.mixedSubgroups) && result.mixedSubgroups.length > 0) {
    lines.push('');
    lines.push('疑似混合坐标系子群：');
    for (const g of result.mixedSubgroups) {
      lines.push(`  - ${g.label}：${g.count} 点（行 ${g.rows.slice(0, 12).join('、')}），均差 ${g.meanResidualMeters.toFixed(2)} m`);
    }
  }
  if (result.verdict === 'mixed_crs_suspected') {
    lines.push('');
    lines.push('下一步：严禁整表按单一坐标系转换。先向用户展示各子群涉及的行号与反推来源，提醒其向数据提供者核实来源渠道；确认后再补加「坐标系」列并逐行转换。');
  }
  return lines.join('\n');
}

/** 渲染审计包完整性核验（verify）结果。 */
export function renderVerifyText(result) {
  const lines = [];
  const verdictMap = {
    verified: '通过（verified）— 所有输出文件哈希与 manifest 一致',
    tampered: '异常（tampered）— 检测到文件被修改或校验值不匹配',
    incomplete: '不完整（incomplete）— 存在缺失的输出文件',
  };
  lines.push(`GeoDoctor 完整性核验 · ${result.manifestPath}`);
  lines.push(`结论：${verdictMap[result.verdict] ?? result.verdict}`);
  lines.push(`检查结果：${result.passedCount}/${result.checkedCount} 个输出文件通过；原始文件状态：${result.inputCheck?.status ?? 'unavailable'}`);
  if (result.mismatches?.length) lines.push(`哈希不一致：${result.mismatches.join('、')}`);
  if (result.missingFiles?.length) lines.push(`缺失文件：${result.missingFiles.join('、')}`);
  return lines.join('\n');
}
