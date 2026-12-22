/**
 * 报告渲染：自包含 HTML（内联 CSS + 内联 SVG）与 Markdown。纯函数，所有动态文本做 HTML 转义。
 */
import { CRS_LABELS } from './crs.js';

const SEVERITY_LABEL = { error: '阻断', warning: '提醒', info: '信息' };
const SEVERITY_CLASS = { error: 'sev-error', warning: 'sev-warning', info: 'sev-info' };
const VERDICT_META = {
  ready: { label: '体检通过', tone: 'ok', desc: '来源坐标系已确定，全部有效样点可进入转换与出图。' },
  needs_confirmation: { label: '需要确认来源坐标系', tone: 'warn', desc: '有效样点已解析，但来源坐标系尚未确认；在确认之前不应直接转换。' },
  blocked: { label: '体检未通过', tone: 'bad', desc: '存在阻断性问题（如缺少经纬度列、投影坐标未换算），请先按问题清单修正。' },
};

/** 结论横幅：ready 但有无效行时改为「可转换」，避免把「有 N 行被剔除」误读成「全部通过」。 */
function verdictMeta(verdict, stats) {
  const key = VERDICT_META[verdict] ? verdict : 'ready';
  if (key === 'ready' && (stats?.errorRows ?? 0) > 0) {
    const n = stats.errorRows;
    return {
      label: `可转换 · 另有 ${n} 行将被剔除`,
      tone: 'ok',
      desc: `来源坐标系已确定，有效样点可进入转换与出图；有 ${n} 行无效坐标不会进入结果（明细见问题清单与 excluded）。`,
    };
  }
  return VERDICT_META[key];
}

/** 来源坐标系的确定依据（报告卡片副标题，便于审阅者判断可信度）。 */
function sourceBasisText(manifest) {
  const resolution = manifest.crs?.resolution ?? 'explicit';
  if (resolution === 'per-row' || manifest.crs?.perRow === true) return '依据：逐行「坐标系」列，按行转换';
  if (resolution === 'hint') return '依据：表头/文件名线索推断（请核对）';
  if (resolution === 'geojson') return '依据：GeoJSON 声明 / RFC 7946 默认';
  return '依据：用户显式指定（from）';
}
const OUTPUT_LABELS = {
  clean_csv: '清洗后表格（CSV）',
  clean_geojson: '清洗后矢量（GeoJSON）',
  manifest: '审计清单（manifest.json）',
  report_html: '体检报告（HTML）',
  report_md: '体检报告（Markdown）',
  map_svg: '点位示意图（SVG）',
};

/** HTML 转义（文本与属性通用）。 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function crsLabel(crs) {
  return CRS_LABELS[crs] ?? crs ?? '未标明';
}

function formatBytes(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function issueRowsText(issue) {
  const parts = [];
  if (issue.row !== undefined && issue.row !== null) parts.push(`第 ${issue.row} 行`);
  if (Array.isArray(issue.rows) && issue.rows.length > 0) parts.push(issue.rows.slice(0, 8).map((r) => `第 ${r} 行`).join('、') + (issue.rows.length > 8 ? ' 等' : ''));
  return parts.join('；') || '—';
}

function renderIssueTable(issues, maxRows = 120, meta = {}) {
  const total = typeof meta.total === 'number' ? meta.total : issues.length;
  const truncated = meta.truncated === true || total > issues.length;
  if (!Array.isArray(issues) || issues.length === 0) {
    if (total > 0) return `<p class="empty">共 ${total} 条问题（问题清单已截断，未随报告保存）；请用 CLI 加 --json 重新运行体检查看明细。</p>`;
    return '<p class="empty">未发现任何问题。</p>';
  }
  const shown = issues.slice(0, maxRows);
  const rows = shown
    .map((issue) => {
      const sev = issue.severity ?? 'info';
      return `<tr>
        <td><span class="badge ${SEVERITY_CLASS[sev] ?? 'sev-info'}">${escapeHtml(SEVERITY_LABEL[sev] ?? sev)}</span></td>
        <td><code>${escapeHtml(issue.code)}</code></td>
        <td class="rows">${escapeHtml(issueRowsText(issue))}</td>
        <td>${escapeHtml(issue.message)}</td>
      </tr>`;
    })
    .join('\n');
  let more = '';
  if (issues.length > maxRows) {
    const tail = truncated
      ? '问题清单在生成时已截断，完整列表请用 CLI 加 --json 重新运行体检。'
      : '完整列表见 manifest.json。';
    more = `<p class="note">仅显示前 ${maxRows} 条，共 ${total} 条；${tail}</p>`;
  } else if (truncated) {
    more = `<p class="note">共 ${total} 条问题；本报告与 manifest.json 仅保留前 ${issues.length} 条，完整列表请用 CLI 加 --json 重新运行体检。</p>`;
  }
  return `<div class="table-wrap"><table>
    <thead><tr><th>级别</th><th>代码</th><th>位置</th><th>说明</th></tr></thead>
    <tbody>
${rows}
    </tbody>
  </table></div>${more}`;
}

function renderHypotheses(manifest) {
  const hypotheses = manifest.assessment?.hypotheses ?? [];
  const question = manifest.assessment?.questionForUser ?? null;
  if (!question && hypotheses.length === 0) return '';
  const rows = hypotheses
    .map(
      (h) => `<tr><td><strong>${escapeHtml(crsLabel(h.from))}</strong></td><td class="num">${h.meanShiftMeters.toFixed(1)} m</td><td class="num">${h.maxShiftMeters.toFixed(1)} m</td><td>${escapeHtml(h.note)}</td></tr>`,
    )
    .join('\n');
  return `<section class="panel warn-panel">
    <h2>来源坐标系待确认</h2>
    ${question ? `<p class="question">${escapeHtml(question)}</p>` : ''}
    ${
      hypotheses.length > 0
        ? `<div class="table-wrap"><table>
      <thead><tr><th>假设来源</th><th>若按此假设转换为 WGS84 的平均位移</th><th>最大位移</th><th>典型来源</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table></div>`
        : ''
    }
  </section>`;
}

const STYLES = `
:root { color-scheme: light; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: #eef2f8;
  color: #0f172a;
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif;
  font-size: 15px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
.page { max-width: 1060px; margin: 28px auto 48px; padding: 0 20px; }
.sheet { background: #ffffff; border: 1px solid #dbe3ef; border-radius: 18px; box-shadow: 0 18px 48px rgba(15, 23, 42, 0.08); overflow: hidden; }
.hero { padding: 30px 34px 26px; background: linear-gradient(135deg, #eaf2ff 0%, #ffffff 62%); border-bottom: 1px solid #e2e8f0; }
.brand-row { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.logo-dot { width: 12px; height: 12px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #60a5fa, #2563eb 70%); box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14); }
.brand { font-weight: 800; letter-spacing: 0.02em; font-size: 16px; }
.brand-sub { color: #475569; font-size: 13px; }
.version { margin-left: auto; font-size: 12px; color: #64748b; border: 1px solid #cbd5e1; border-radius: 999px; padding: 2px 10px; background: rgba(255, 255, 255, 0.7); }
h1 { font-size: 26px; line-height: 1.3; margin: 0 0 8px; letter-spacing: -0.01em; }
h2 { font-size: 17px; margin: 0 0 12px; letter-spacing: -0.005em; }
.meta { margin: 0 0 18px; color: #64748b; font-size: 13px; }
.verdict { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: baseline; padding: 12px 16px; border-radius: 12px; font-size: 14px; border: 1px solid transparent; }
.verdict strong { font-size: 15px; }
.verdict-ok { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
.verdict-warn { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.verdict-bad { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
.content { padding: 26px 34px 34px; }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 26px; }
.card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; background: #f8fafc; }
.card .k { font-size: 12px; color: #64748b; margin-bottom: 4px; }
.card .v { font-size: 22px; font-weight: 750; letter-spacing: -0.02em; }
.card .s { font-size: 12px; color: #64748b; margin-top: 2px; }
section { margin-top: 28px; }
.panel { border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 20px; background: #ffffff; }
.warn-panel { background: #fffbeb; border-color: #fde68a; }
.warn-panel h2 { color: #92400e; }
.question { font-weight: 600; margin: 0 0 12px; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th { text-align: left; font-weight: 650; color: #475569; padding: 8px 10px; border-bottom: 1px solid #cbd5e1; white-space: nowrap; }
td { padding: 8px 10px; border-bottom: 1px solid #eef2f7; vertical-align: top; }
tr:last-child td { border-bottom: none; }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
td.rows { color: #475569; max-width: 200px; }
code { font-family: ui-monospace, "Cascadia Mono", Consolas, "Liberation Mono", monospace; font-size: 12px; background: #f1f5f9; border-radius: 6px; padding: 1px 6px; }
.badge { display: inline-block; font-size: 12px; font-weight: 650; border-radius: 999px; padding: 1px 9px; white-space: nowrap; }
.sev-error { background: #fee2e2; color: #991b1b; }
.sev-warning { background: #fef3c7; color: #92400e; }
.sev-info { background: #e0f2fe; color: #075985; }
.note { color: #64748b; font-size: 12px; margin: 8px 0 0; }
.empty { color: #64748b; margin: 0; }
.map-frame { border: 1px solid #e2e8f0; border-radius: 14px; background: #f8fafc; padding: 10px; overflow: hidden; }
.map-frame svg { display: block; width: 100%; height: auto; }
.method { white-space: pre-wrap; word-break: break-word; background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #2563eb; border-radius: 10px; padding: 14px 16px; margin: 0; font-family: inherit; font-size: 14px; }
ul.outputs { list-style: none; margin: 0; padding: 0; }
ul.outputs li { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; padding: 8px 0; border-bottom: 1px solid #eef2f7; font-size: 13px; }
ul.outputs li:last-child { border-bottom: none; }
.out-kind { font-weight: 650; min-width: 170px; }
.out-path { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 12px; color: #334155; word-break: break-all; }
.out-meta { color: #64748b; font-size: 12px; margin-left: auto; white-space: nowrap; }
.compliance { background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 14px; padding: 16px 20px; font-size: 13px; color: #334155; }
.compliance ul { margin: 0; padding-left: 18px; }
.compliance li { margin: 6px 0; }
footer { margin-top: 22px; text-align: center; color: #94a3b8; font-size: 12px; }
@media (max-width: 720px) { .cards { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) { .hero, .content { padding-left: 18px; padding-right: 18px; } h1 { font-size: 21px; } .brand-row { flex-wrap: wrap; } .version { margin-left: 0; } }
@media print {
  body { background: #fff; }
  .page { max-width: none; margin: 0; padding: 0; }
  .sheet { box-shadow: none; border: none; }
  section { break-inside: avoid; }
}
`;

/**
 * 渲染自包含 HTML 报告。
 * @param {object} manifest convert 生成的审计清单（含 assessment/stats/shift/methodText 等）
 * @param {Array<object>} mapPoints 点位（供 svg 使用；当前直接用传入的 svg 字符串）
 * @param {{ svg?: string }} [options]
 * @returns {string}
 */
export function renderReportHtml(manifest, mapPoints, options = {}) {
  const stats = manifest.stats ?? {};
  const verdict = verdictMeta(manifest.assessment?.verdict, stats);
  const shift = manifest.shift ?? { meanMeters: 0, maxMeters: 0, convertedRows: 0 };
  const sources = (manifest.crs?.sources ?? []).filter((s) => s.crs !== 'unknown');
  const sourceText = sources.length > 0 ? sources.map((s) => `${crsLabel(s.crs)} ×${s.count}`).join('，') : '未标明';
  const issues = manifest.assessment?.issues ?? [];
  const issuesTruncated = manifest.assessment?.issuesTruncated === true;
  const totalIssues = typeof manifest.assessment?.issueTotal === 'number' ? manifest.assessment.issueTotal : issues.length;
  const svg = options.svg ?? '';
  const fixes = manifest.fixes ?? {};
  const fixedParts = [];
  if (fixes.swappedFixed) fixedParts.push('经/纬列反序 1 处');
  if (fixes.dmsNormalized > 0) fixedParts.push(`度分秒归一化 ${fixes.dmsNormalized} 条`);
  if (fixedParts.length === 0 && fixes.lowPrecisionRows > 0) fixedParts.push(`另有低精度提醒 ${fixes.lowPrecisionRows} 条`);
  const outputItems = (manifest.outputs ?? [])
    .map(
      (o) => {
        const metaText =
          o.kind === 'report_html' && o.bytes === null
            ? '本文件（生成中）'
            : `${formatBytes(o.bytes)}${o.sha256 ? ` · sha256 ${escapeHtml(String(o.sha256).slice(0, 10))}…` : ''}`;
        return `<li><span class="out-kind">${escapeHtml(OUTPUT_LABELS[o.kind] ?? o.kind)}</span><span class="out-path">${escapeHtml(o.path)}</span><span class="out-meta">${metaText}</span></li>`;
      },
    )
    .join('\n');
  const complianceItems = (manifest.compliance ?? []).map((c) => `<li>${escapeHtml(c)}</li>`).join('\n');
  const hypothesesBlock = renderHypotheses(manifest);
  const title = manifest.params?.title ?? manifest.input?.name ?? 'GeoDoctor 报告';

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GeoDoctor 体检报告 · ${escapeHtml(manifest.input?.name ?? '')}</title>
<style>${STYLES}</style>
</head>
<body>
<div class="page">
  <div class="sheet">
    <header class="hero">
      <div class="brand-row">
        <span class="logo-dot" aria-hidden="true"></span>
        <span class="brand">GeoDoctor</span>
        <span class="brand-sub">经纬体检官 · 科研坐标体检与纠偏</span>
        <span class="version">v${escapeHtml(manifest.version ?? '')}</span>
      </div>
      <h1>${escapeHtml(title)}</h1>
      <p class="meta">输入文件 ${escapeHtml(manifest.input?.name ?? '')} · ${escapeHtml(String(manifest.input?.format ?? '').toUpperCase())} · ${escapeHtml(String(manifest.input?.rows ?? stats.totalRows ?? 0))} 条记录 · 生成于 ${escapeHtml(manifest.generatedAt ?? '')}</p>
      <div class="verdict verdict-${verdict.tone}"><strong>${verdict.label}</strong><span>${verdict.desc}</span></div>
    </header>
    <div class="content">
      <section class="cards" aria-label="概览">
        <div class="card"><div class="k">有效样点</div><div class="v">${escapeHtml(String(stats.validRows ?? 0))}</div><div class="s">共 ${escapeHtml(String(stats.totalRows ?? 0))} 条记录</div></div>
        <div class="card"><div class="k">剔除 / 无效行</div><div class="v">${escapeHtml(String(stats.errorRows ?? 0))}</div><div class="s">明细见问题清单</div></div>
        <div class="card"><div class="k">问题提示</div><div class="v">${escapeHtml(String(totalIssues))}</div><div class="s">${totalIssues === 0 ? '未发现问题' : '阻断项置顶显示'}</div></div>
        <div class="card"><div class="k">自动修正</div><div class="v">${escapeHtml(String((stats.dmsNormalized ?? 0) + (stats.swappedFixed ? 1 : 0)))}</div><div class="s">${escapeHtml(fixedParts.join('，') || '无需修正')}</div></div>
        <div class="card"><div class="k">转换位移</div><div class="v">${shift.maxMeters > 0 ? `${shift.maxMeters.toFixed(1)} m` : '0 m'}</div><div class="s">均值 ${shift.meanMeters.toFixed(1)} m · 最大位移</div></div>
        <div class="card"><div class="k">来源 → 目标坐标系</div><div class="v" style="font-size:15px;line-height:1.5">${escapeHtml(sourceText)}<br>→ ${escapeHtml(crsLabel(manifest.params?.to))}</div><div class="s">${escapeHtml(sourceBasisText(manifest))}</div></div>
      </section>

      ${hypothesesBlock}

      <section>
        <h2>样点示意</h2>
        <div class="map-frame">${svg || '<p class="empty">未生成地图。</p>'}</div>
      </section>

      <section>
        <h2>问题清单（${totalIssues}）</h2>
        ${renderIssueTable(issues, 120, { total: totalIssues, truncated: issuesTruncated })}
      </section>

      <section>
        <h2>数据预处理说明（可直接用于论文方法 / 附录）</h2>
        <pre class="method">${escapeHtml(manifest.methodText ?? '')}</pre>
      </section>

      <section>
        <h2>输出文件</h2>
        <ul class="outputs">
${outputItems}
        </ul>
      </section>

      <section class="compliance">
        <h2>合规与隐私</h2>
        <ul>
${complianceItems}
        </ul>
      </section>
    </div>
  </div>
  <footer>GeoDoctor · 经纬体检官 · 本地处理，未上传任何数据 · 原始文件未被修改</footer>
</div>
</body>
</html>
`;
}

/**
 * 渲染 Markdown 版摘要报告。
 * @param {object} manifest
 * @returns {string}
 */
export function renderReportMarkdown(manifest) {
  const stats = manifest.stats ?? {};
  const verdict = verdictMeta(manifest.assessment?.verdict, stats);
  const shift = manifest.shift ?? { meanMeters: 0, maxMeters: 0, convertedRows: 0 };
  const sources = (manifest.crs?.sources ?? []).filter((s) => s.crs !== 'unknown');
  const sourceText = sources.length > 0 ? sources.map((s) => `${crsLabel(s.crs)} ×${s.count}`).join('，') : '未标明';
  const issues = manifest.assessment?.issues ?? [];
  const lines = [];
  lines.push(`# GeoDoctor 体检报告 · ${manifest.params?.title ?? manifest.input?.name ?? ''}`);
  lines.push('');
  lines.push(`- 输入文件：\`${manifest.input?.name ?? ''}\`（${String(manifest.input?.format ?? '').toUpperCase()}，${manifest.input?.rows ?? stats.totalRows ?? 0} 条记录）`);
  lines.push(`- 结论：**${verdict.label}** — ${verdict.desc}`);
  lines.push(`- 生成时间：${manifest.generatedAt ?? ''}`);
  lines.push(`- 工具版本：GeoDoctor ${manifest.version ?? ''}`);
  lines.push('');
  lines.push('## 概览');
  lines.push('');
  lines.push('| 指标 | 数值 |');
  lines.push('| --- | --- |');
  lines.push(`| 有效样点 | ${stats.validRows ?? 0} / ${stats.totalRows ?? 0} |`);
  lines.push(`| 剔除 / 无效行 | ${stats.errorRows ?? 0} |`);
  lines.push(`| 度分秒归一化 | ${stats.dmsNormalized ?? 0} |`);
  lines.push(`| 经/纬列反序修正 | ${stats.swappedFixed ? '是' : '否'} |`);
  lines.push(`| 低精度提醒 | ${stats.lowPrecisionRows ?? 0} |`);
  lines.push(`| 重复坐标组 | ${stats.duplicateGroups ?? 0} |`);
  lines.push(`| 来源坐标系 | ${sourceText} → ${crsLabel(manifest.params?.to)} |`);
  lines.push(`| 转换位移 | 均值 ${shift.meanMeters.toFixed(1)} m，最大 ${shift.maxMeters.toFixed(1)} m |`);
  lines.push('');
  if (issues.length > 0) {
    const mdIssueTotal = typeof manifest.assessment?.issueTotal === 'number' ? manifest.assessment.issueTotal : issues.length;
    const mdTruncated = manifest.assessment?.issuesTruncated === true;
    lines.push(`## 问题清单（${mdIssueTotal}）`);
    lines.push('');
    lines.push('| 级别 | 代码 | 位置 | 说明 |');
    lines.push('| --- | --- | --- | --- |');
    for (const issue of issues.slice(0, 80)) {
      lines.push(`| ${SEVERITY_LABEL[issue.severity] ?? issue.severity} | \`${issue.code}\` | ${issueRowsText(issue)} | ${String(issue.message).replace(/\|/g, '\\|')} |`);
    }
    if (issues.length > 80 || mdTruncated) {
      const tail = mdTruncated ? '（问题清单在生成时已截断，完整列表请用 CLI 加 --json 重新运行体检）' : '';
      lines.push('', `> 仅列出前 ${Math.min(80, issues.length)} 条，共 ${mdIssueTotal} 条。${tail}`);
    }
    lines.push('');
  }
  if (Array.isArray(manifest.excluded) && manifest.excluded.length > 0) {
    lines.push(`## 被剔除的行（${manifest.excluded.length}）`);
    lines.push('');
    for (const ex of manifest.excluded.slice(0, 50)) lines.push(`- 第 ${ex.row} 行：${ex.codes.join('、')}`);
    lines.push('');
  }
  lines.push('## 数据预处理说明');
  lines.push('');
  lines.push(`> ${manifest.methodText ?? ''}`);
  lines.push('');
  lines.push('## 输出文件');
  lines.push('');
  for (const o of manifest.outputs ?? []) lines.push(`- ${OUTPUT_LABELS[o.kind] ?? o.kind}：\`${o.path}\``);
  lines.push('');
  lines.push('## 合规与隐私');
  lines.push('');
  for (const c of manifest.compliance ?? []) lines.push(`- ${c}`);
  lines.push('');
  return `${lines.join('\n')}\n`;
}
