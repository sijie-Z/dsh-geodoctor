/**
 * 报告渲染：自包含 HTML（内联 CSS + 内联 SVG，严格零 <script>）与 Markdown。
 * 支持纯 CSS radio 问题级别筛选、空间科学审计卡片、可折叠 reproduce.py 与便携路径显示。
 */
import { basename } from 'node:path';
import { getCrsLabel } from './crs.js';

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
  if (resolution === 'unknown') return '依据：未标明';
  return '依据：用户显式指定（from）';
}
const OUTPUT_LABELS = {
  clean_csv: '清洗后表格（CSV）',
  clean_geojson: '清洗后矢量（GeoJSON）',
  reproduce_py: '可复现加载脚本（Python）',
  manifest: '审计清单（manifest.json）',
  report_html: '体检报告（HTML）',
  report_md: '体检报告（Markdown）',
  map_svg: '点位示意图（SVG）',
  hypotheses_geojson: '三假设对照图层（GeoJSON）',
};

function displayOutputPath(output) {
  if (output?.relativePath) return output.relativePath;
  if (typeof output?.path === 'string' && output.path !== '') {
    // 脱敏本机绝对路径（Windows 盘符或 Unix 根路径只显示文件名）
    if (/^[A-Za-z]:[\\/]/.test(output.path) || output.path.startsWith('/')) return basename(output.path);
    return output.path;
  }
  return '';
}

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
  return getCrsLabel(crs);
}

function formatBytes(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function formatNum(value, maxDigits = 1) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', { maximumFractionDigits: maxDigits });
}

function formatTimestamp(raw) {
  const s = String(raw ?? '');
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?Z$/.exec(s);
  if (m) return `${m[1]} ${m[2]} UTC`;
  return s;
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
    return '<p class="empty-ok"><span class="ok-dot" aria-hidden="true"></span>未发现任何问题。</p>';
  }
  const shown = issues.slice(0, maxRows);
  const rows = shown
    .map((issue) => {
      const sev = issue.severity ?? 'info';
      const cls = sev === 'error' || sev === 'warning' || sev === 'info' ? `row-${sev}` : 'row-info';
      return `<tr class="${cls}">
        <td><span class="badge ${SEVERITY_CLASS[sev] ?? 'sev-info'}">${escapeHtml(SEVERITY_LABEL[sev] ?? sev)}</span></td>
        <td><code class="code-pill">${escapeHtml(issue.code)}</code></td>
        <td class="rows">${escapeHtml(issueRowsText(issue))}</td>
        <td class="msg">${escapeHtml(issue.message)}</td>
      </tr>`;
    })
    .join('\n');
  const sevCounts = { error: 0, warning: 0, info: 0 };
  for (const issue of shown) {
    const s = issue.severity ?? 'info';
    if (s in sevCounts) sevCounts[s] += 1;
  }
  const distinctLevels = Object.values(sevCounts).filter((n) => n > 0).length;
  const filterWrapStart = distinctLevels >= 2
    ? `<div class="issue-filter">
    <input type="radio" id="gd-f-all" name="gd-sev" checked><label for="gd-f-all">全部 (${shown.length})</label>
    <input type="radio" id="gd-f-error" name="gd-sev"><label for="gd-f-error">阻断 (${sevCounts.error})</label>
    <input type="radio" id="gd-f-warning" name="gd-sev"><label for="gd-f-warning">提醒 (${sevCounts.warning})</label>
    <input type="radio" id="gd-f-info" name="gd-sev"><label for="gd-f-info">信息 (${sevCounts.info})</label>
    <div class="table-wrap"><table>`
    : `<div class="table-wrap"><table>`;
  const filterWrapEnd = distinctLevels >= 2 ? `</tbody></table></div></div>` : `</tbody></table></div>`;
  let more = '';
  if (issues.length > maxRows) {
    const tail = truncated
      ? '问题清单在生成时已截断，完整列表请用 CLI 加 --json 重新运行体检。'
      : '完整列表见 manifest.json。';
    more = `<p class="note">仅显示前 ${maxRows} 条，共 ${total} 条；${tail}</p>`;
  } else if (truncated) {
    more = `<p class="note">共 ${total} 条问题；本报告与 manifest.json 仅保留前 ${issues.length} 条，完整列表请用 CLI 加 --json 重新运行体检。</p>`;
  }
  return `${filterWrapStart}
    <thead><tr><th>级别</th><th>代码</th><th>位置</th><th>说明</th></tr></thead>
    <tbody>
${rows}
    ${filterWrapEnd}${more}`;
}

function renderScienceAudit(audit) {
  if (!audit || typeof audit !== 'object') return '';
  const { distortion, pattern, leakage } = audit;
  const riskBadge = {
    high: '<span class="badge sev-error">高风险</span>',
    medium: '<span class="badge sev-warning">中风险</span>',
    low: '<span class="badge sev-info">低风险</span>',
    unknown: '<span class="badge sev-info">样本不足</span>',
  };
  const patLabel = {
    clustered: '显著空间聚集',
    dispersed: '倾向均匀分布',
    random: '近似随机分布',
    insufficient_points: '样本不足',
  };
  const rec = distortion?.recommendedProjection;
  const hasPattern = pattern?.clarkEvansR !== null && pattern?.clarkEvansR !== undefined;
  const patternMetaParts = [];
  if (hasPattern) {
    patternMetaParts.push(patLabel[pattern?.classification] ?? '—');
    if (pattern?.zScore !== null && pattern?.zScore !== undefined) patternMetaParts.push(`z = ${pattern.zScore}`);
    if (pattern?.hullAreaKm2 !== null && pattern?.hullAreaKm2 !== undefined) patternMetaParts.push(`凸包面积 ${formatNum(pattern.hullAreaKm2, 1)} km²`);
    if (pattern?.sampled && pattern?.sampledPoints) patternMetaParts.push(`抽样 ${formatNum(pattern.sampledPoints, 0)} 点`);
  }
  const patternDetail = hasPattern
    ? patternMetaParts.join(' · ')
    : (pattern?.summary ?? '样本不足，跳过空间格局检验。');
  const distPct = distortion?.webMercatorAreaDistortionPct ?? 0;
  const lenPct = distortion?.webMercatorLengthDistortionPct ?? 0;
  return `<section>
        <div class="sec-head">
          <h2>空间科学审计</h2>
          <span class="sec-kicker">建模前确定性检查</span>
        </div>
        <div class="audit-grid" aria-label="空间科学审计">
          <div class="audit-card">
            <div class="k">投影畸变与推荐投影</div>
            <div class="audit-v">${escapeHtml(rec?.epsg ?? '—')}</div>
            <div class="audit-chips">
              <span class="mini-chip mini-warn">墨卡托面积 +${escapeHtml(String(distPct))}%</span>
              <span class="mini-chip">长度 +${escapeHtml(String(lenPct))}%</span>
              <span class="mini-chip">中心 ${escapeHtml(String(distortion?.centroidLat ?? '—'))}°N</span>
            </div>
            <div class="s">${escapeHtml(rec?.reason ?? '')}</div>
          </div>
          <div class="audit-card">
            <div class="k">空间抽样格局（Clark-Evans）</div>
            <div class="audit-v">${hasPattern ? `R = ${escapeHtml(String(pattern.clarkEvansR))}` : '—'}</div>
            ${hasPattern ? `<div class="audit-chips"><span class="mini-chip">${escapeHtml(patLabel[pattern?.classification] ?? '—')}</span>${pattern?.zScore !== null && pattern?.zScore !== undefined ? `<span class="mini-chip">z = ${escapeHtml(String(pattern.zScore))}</span>` : ''}</div>` : ''}
            <div class="s">${escapeHtml(hasPattern ? (pattern?.hullAreaKm2 !== null && pattern?.hullAreaKm2 !== undefined ? `凸包面积 ${formatNum(pattern.hullAreaKm2, 1)}\u00a0km²${pattern?.observedMeanNnKm !== null && pattern?.observedMeanNnKm !== undefined ? ` · 最近邻均值 ${formatNum(pattern.observedMeanNnKm, 2)}\u00a0km` : ''}${pattern?.sampled && pattern?.sampledPoints ? `（抽样 ${formatNum(pattern.sampledPoints, 0)} 点）` : ''}` : patternDetail) : patternDetail)}</div>
          </div>
          <div class="audit-card">
            <div class="k">GeoAI 空间数据泄露</div>
            <div class="audit-v audit-v-row">${riskBadge[leakage?.riskLevel] ?? ''} ${leakage?.recommendedBlockKm ? `<span class="audit-block-sz">推荐块 ${escapeHtml(String(leakage.recommendedBlockKm))} km</span>` : ''}</div>
            <div class="s">${escapeHtml(leakage?.summary ?? '')}</div>
          </div>
        </div>
      </section>`;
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
:root {
  color-scheme: light;
  --bg: #f1f5f9;
  --surface: #ffffff;
  --subtle: #f8fafc;
  --border: #e2e8f0;
  --border-strong: #cbd5e1;
  --ink: #0f172a;
  --ink-2: #334155;
  --muted: #64748b;
  --accent: #1d4ed8;
  --accent-soft: #eff6ff;
  --ok-bg: #ecfdf5;
  --ok-border: #a7f3d0;
  --ok-ink: #065f46;
  --warn-bg: #fffbeb;
  --warn-border: #fde68a;
  --warn-ink: #92400e;
  --bad-bg: #fef2f2;
  --bad-border: #fecaca;
  --bad-ink: #991b1b;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: radial-gradient(circle at 12% 0%, #e0ecff 0%, var(--bg) 42%);
  color: var(--ink);
  font-family: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif;
  font-size: 14.5px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
.page { max-width: 1080px; margin: 28px auto 48px; padding: 0 20px; }
.sheet {
  background: var(--surface);
  border: 1px solid #d8e1ee;
  border-top: 4px solid var(--accent);
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.07), 0 2px 8px rgba(15, 23, 42, 0.03);
  overflow: hidden;
}
.hero {
  padding: 28px 34px 24px;
  background: linear-gradient(135deg, #f0f6ff 0%, #ffffff 58%);
  border-bottom: 1px solid var(--border);
}
.brand-row { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.logo-dot {
  width: 11px; height: 11px; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #60a5fa, var(--accent) 72%);
  box-shadow: 0 0 0 4px rgba(29, 78, 216, 0.14);
}
.brand { font-weight: 800; letter-spacing: 0.015em; font-size: 15.5px; color: var(--ink); }
.brand-sub { color: var(--muted); font-size: 12.5px; }
.version {
  margin-left: auto; font-size: 11.5px; font-weight: 600; color: var(--accent);
  border: 1px solid #bfdbfe; border-radius: 999px; padding: 2px 10px; background: #eff6ff;
}
h1 { font-size: 25px; line-height: 1.28; margin: 0 0 10px; letter-spacing: -0.015em; }
h2 { font-size: 16.5px; margin: 0; letter-spacing: -0.005em; color: var(--ink); }
.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.sec-kicker { font-size: 12px; color: var(--muted); background: var(--subtle); border: 1px solid var(--border); border-radius: 999px; padding: 1px 10px; }
.meta-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 16px; }
.meta-chip {
  font-size: 12px; color: var(--ink-2); background: rgba(255, 255, 255, 0.85);
  border: 1px solid var(--border); border-radius: 6px; padding: 2px 8px;
}
.verdict {
  display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: baseline;
  padding: 12px 16px; border-radius: 10px; font-size: 13.5px;
  border: 1px solid transparent; border-left-width: 4px;
}
.verdict strong { font-size: 14.5px; }
.verdict-ok { background: var(--ok-bg); border-color: var(--ok-border); border-left-color: #10b981; color: var(--ok-ink); }
.verdict-warn { background: var(--warn-bg); border-color: var(--warn-border); border-left-color: #f59e0b; color: var(--warn-ink); }
.verdict-bad { background: var(--bad-bg); border-color: var(--bad-border); border-left-color: #ef4444; color: var(--bad-ink); }
.content { padding: 24px 34px 34px; }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: stretch; }
.card {
  display: flex; flex-direction: column;
  border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px;
  background: var(--subtle); transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.card:hover { border-color: var(--border-strong); box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04); }
.card .k { font-size: 12px; color: var(--muted); margin-bottom: 5px; font-weight: 500; }
.card .v { font-size: 23px; font-weight: 750; letter-spacing: -0.025em; line-height: 1.2; font-variant-numeric: tabular-nums; }
.card .v-crs { font-size: 16.5px; font-weight: 700; line-height: 1.35; letter-spacing: -0.01em; }
.card .s { font-size: 12px; color: var(--muted); margin-top: 6px; }
.card-bad .v { color: #b91c1c; }
.crs-pills { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.crs-pill {
  display: inline-block; font-size: 11px; line-height: 1.4; color: var(--ink-2);
  background: #ffffff; border: 1px solid var(--border); border-radius: 6px; padding: 1px 6px;
}
.audit-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: stretch; }
.audit-card {
  display: flex; flex-direction: column;
  border: 1px solid var(--border); border-radius: 12px; padding: 15px 16px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
}
.audit-card .k { font-size: 12px; color: var(--muted); margin-bottom: 6px; font-weight: 500; }
.audit-v { font-size: 18px; font-weight: 750; color: var(--ink); line-height: 1.25; font-variant-numeric: tabular-nums; }
.audit-v-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.audit-block-sz { font-size: 14px; font-weight: 650; color: var(--ink-2); }
.audit-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
.mini-chip {
  font-size: 11px; font-weight: 600; color: var(--ink-2); background: #f1f5f9;
  border: 1px solid var(--border); border-radius: 999px; padding: 1px 8px;
}
.mini-warn { background: #fef3c7; border-color: #fde68a; color: #92400e; }
.audit-card .s { font-size: 12px; color: var(--muted); margin-top: 8px; line-height: 1.55; }
section { margin-top: 28px; }
.panel { border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px; background: var(--surface); }
.warn-panel { background: var(--warn-bg); border-color: var(--warn-border); border-left: 4px solid #f59e0b; }
.warn-panel h2 { color: var(--warn-ink); margin-bottom: 8px; }
.question { font-weight: 600; margin: 0 0 12px; color: #78350f; }
.table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; background: #fff; }
th {
  text-align: left; font-weight: 650; color: var(--ink-2); background: var(--subtle);
  padding: 9px 12px; border-bottom: 1px solid var(--border-strong); white-space: nowrap; font-size: 12px;
}
td { padding: 9px 12px; border-bottom: 1px solid #eef2f7; vertical-align: top; }
tbody tr:hover { background: #f8fafc; }
tr:last-child td { border-bottom: none; }
tr.row-error td:first-child { box-shadow: inset 3px 0 0 #ef4444; }
tr.row-warning td:first-child { box-shadow: inset 3px 0 0 #f59e0b; }
tr.row-info td:first-child { box-shadow: inset 3px 0 0 #0ea5e9; }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
td.rows { color: var(--ink-2); min-width: 170px; max-width: 280px; }
td.msg { color: var(--ink); line-height: 1.55; }
code { font-family: ui-monospace, "Cascadia Mono", Consolas, "Liberation Mono", monospace; font-size: 12px; background: #f1f5f9; border-radius: 6px; padding: 1px 6px; }
.code-pill { border: 1px solid var(--border); color: #1e293b; white-space: nowrap; }
.badge { display: inline-block; font-size: 11.5px; font-weight: 650; border-radius: 999px; padding: 1px 9px; white-space: nowrap; }
.sev-error { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
.sev-warning { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
.sev-info { background: #e0f2fe; color: #075985; border: 1px solid #bae6fd; }
.note { color: var(--muted); font-size: 12px; margin: 8px 0 0; }
.empty { color: var(--muted); margin: 0; }
.empty-ok {
  display: inline-flex; align-items: center; gap: 8px; margin: 0; padding: 7px 14px;
  border-radius: 999px; background: var(--ok-bg); border: 1px solid var(--ok-border);
  color: var(--ok-ink); font-size: 13px; font-weight: 500;
}
.ok-dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
.map-frame {
  border: 1px solid var(--border); border-radius: 14px; background: #ffffff;
  padding: 12px; overflow: hidden; box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.03);
}
.map-frame svg { display: block; width: 100%; height: auto; }
.method {
  white-space: pre-wrap; word-break: break-word; background: var(--accent-soft);
  border: 1px solid #dbeafe; border-left: 4px solid var(--accent); border-radius: 10px;
  padding: 14px 18px; margin: 0; font-family: inherit; font-size: 13.5px; line-height: 1.72; color: #1e293b;
}
ul.outputs { list-style: none; margin: 0; padding: 0; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
ul.outputs li {
  display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline;
  padding: 10px 14px; border-bottom: 1px solid #eef2f7; font-size: 13px; background: #fff;
}
ul.outputs li:hover { background: var(--subtle); }
ul.outputs li:last-child { border-bottom: none; }
.out-kind { font-weight: 650; min-width: 180px; color: var(--ink); }
.out-path { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 12px; color: var(--ink-2); word-break: break-all; }
.out-meta { color: var(--muted); font-size: 11.5px; margin-left: auto; white-space: nowrap; font-variant-numeric: tabular-nums; }
.compliance { background: var(--subtle); border: 1px dashed var(--border-strong); border-radius: 12px; padding: 16px 20px; font-size: 12.5px; color: var(--ink-2); }
.compliance h2 { font-size: 14px; margin-bottom: 8px; }
.compliance ul { margin: 0; padding-left: 18px; }
.compliance li { margin: 5px 0; }
.issue-filter input[type="radio"] { position: absolute; opacity: 0; pointer-events: none; }
.issue-filter label {
  display: inline-block; font-size: 12px; font-weight: 600; padding: 4px 13px;
  margin: 0 6px 10px 0; border-radius: 999px; border: 1px solid var(--border-strong);
  color: var(--ink-2); background: #fff; cursor: pointer; user-select: none;
  transition: all 0.12s ease;
}
.issue-filter label:hover { border-color: #93c5fd; color: var(--accent); }
.issue-filter input:checked + label { background: var(--accent); border-color: var(--accent); color: #fff; box-shadow: 0 2px 6px rgba(29, 78, 216, 0.25); }
#gd-f-error:checked ~ .table-wrap tbody tr:not(.row-error),
#gd-f-warning:checked ~ .table-wrap tbody tr:not(.row-warning),
#gd-f-info:checked ~ .table-wrap tbody tr:not(.row-info) { display: none; }
details.repro { border: 1px solid var(--border); border-radius: 12px; padding: 12px 16px; background: var(--subtle); }
details.repro summary { cursor: pointer; font-weight: 650; font-size: 13.5px; color: var(--ink); list-style-position: inside; }
details.repro[open] summary { margin-bottom: 6px; }
details.repro pre {
  margin: 10px 0 0; overflow-x: auto; font-size: 12px; line-height: 1.55;
  background: #0f172a; color: #e2e8f0; padding: 14px 16px; border-radius: 8px;
}
footer { margin-top: 22px; text-align: center; color: #94a3b8; font-size: 12px; }
@media (max-width: 780px) { .cards, .audit-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .hero, .content { padding-left: 18px; padding-right: 18px; }
  .cards, .audit-grid { grid-template-columns: 1fr; }
  h1 { font-size: 21px; }
  .brand-row { flex-wrap: wrap; }
  .version { margin-left: 0; }
}
@media print {
  body { background: #fff; }
  .page { max-width: none; margin: 0; padding: 0; }
  .sheet { box-shadow: none; border: none; border-top: 3px solid var(--accent); }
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
  const crsHeadline =
    sources.length === 0
      ? `未标明 → ${crsLabel(manifest.params?.to)}`
      : sources.length === 1
        ? `${crsLabel(sources[0].crs)} → ${crsLabel(manifest.params?.to)}`
        : `${sources.length} 种来源 → ${crsLabel(manifest.params?.to)}`;
  const sourcePills = sources.length > 0
    ? `<div class="crs-pills">${sources.map((s) => `<span class="crs-pill">${escapeHtml(`${crsLabel(s.crs)} ×${s.count}`)}</span>`).join('')}</div>`
    : '';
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
            ? '本报告文件'
            : `${formatBytes(o.bytes)}${o.sha256 ? ` · sha256 ${escapeHtml(String(o.sha256).slice(0, 10))}…` : ''}`;
        return `<li><span class="out-kind">${escapeHtml(OUTPUT_LABELS[o.kind] ?? o.kind)}</span><span class="out-path">${escapeHtml(displayOutputPath(o))}</span><span class="out-meta">${metaText}</span></li>`;
      },
    )
    .join('\n');
  const complianceItems = (manifest.compliance ?? []).map((c) => `<li>${escapeHtml(c)}</li>`).join('\n');
  const hypothesesBlock = renderHypotheses(manifest);
  const scienceBlock = renderScienceAudit(manifest.scienceAudit);
  const reproBlock = options.reproduceScript
    ? `<section>
        <details class="repro">
          <summary>可复现核验与 Python 加载脚手架（reproduce.py · geodoctor verify）</summary>
          <p class="note">审稿人或协作者可在输出目录运行 <code>geodoctor verify manifest.json</code> 或 <code>python reproduce.py</code> 校验 SHA-256 并以显式 CRS 加载数据。</p>
          <pre>${escapeHtml(options.reproduceScript)}</pre>
        </details>
      </section>`
    : '';
  const title = manifest.params?.title ?? manifest.input?.name ?? 'GeoDoctor 报告';
  const rawGenAt = manifest.generatedAt ?? '';
  const displayGenAt = formatTimestamp(rawGenAt);
  const hasErrors = (stats.errorRows ?? 0) > 0;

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
      <div class="meta-chips">
        <span class="meta-chip">${escapeHtml(manifest.input?.name ?? '')}</span>
        <span class="meta-chip">${escapeHtml(String(manifest.input?.format ?? '').toUpperCase())}</span>
        <span class="meta-chip">${escapeHtml(String(manifest.input?.rows ?? stats.totalRows ?? 0))} 条记录</span>
        ${rawGenAt ? `<span class="meta-chip" title="${escapeHtml(rawGenAt)}">${escapeHtml(displayGenAt)}</span>` : ''}
      </div>
      <div class="verdict verdict-${verdict.tone}"><strong>${verdict.label}</strong><span>${verdict.desc}</span></div>
    </header>
    <div class="content">
      <div class="cards" aria-label="概览">
        <div class="card"><div class="k">有效样点</div><div class="v">${escapeHtml(String(stats.validRows ?? 0))}</div><div class="s">共 ${escapeHtml(String(stats.totalRows ?? 0))} 条记录</div></div>
        <div class="card${hasErrors ? ' card-bad' : ''}"><div class="k">剔除 / 无效行</div><div class="v">${escapeHtml(String(stats.errorRows ?? 0))}</div><div class="s">${hasErrors ? '明细见下方问题清单' : '全部记录坐标有效'}</div></div>
        <div class="card"><div class="k">问题提示</div><div class="v">${escapeHtml(String(totalIssues))}</div><div class="s">${totalIssues === 0 ? '未发现问题' : '阻断项置顶显示'}</div></div>
        <div class="card"><div class="k">自动修正</div><div class="v">${escapeHtml(String((stats.dmsNormalized ?? 0) + (stats.swappedFixed ? 1 : 0)))}</div><div class="s">${escapeHtml(fixedParts.join('，') || '无需修正')}</div></div>
        <div class="card"><div class="k">转换位移</div><div class="v">${shift.meanMeters > 0 ? `${shift.meanMeters.toFixed(1)} m` : '0 m'}</div><div class="s">平均位移 · 最大 ${shift.maxMeters.toFixed(1)} m</div></div>
        <div class="card"><div class="k">来源 → 目标坐标系</div><div class="v-crs">${escapeHtml(crsHeadline)}</div>${sourcePills}<div class="s">${escapeHtml(sourceBasisText(manifest))}</div></div>
      </div>

      ${hypothesesBlock}

      <section>
        <div class="sec-head">
          <h2>样点示意</h2>
          <span class="sec-kicker">仅含点位与经纬网 · 不含行政界线</span>
        </div>
        <div class="map-frame">${svg || '<p class="empty">未生成地图。</p>'}</div>
      </section>

      ${scienceBlock}

      <section>
        <div class="sec-head">
          <h2>问题清单（${totalIssues}）</h2>
          ${issues.length > 0 ? '<span class="sec-kicker">点击级别胶囊筛选</span>' : ''}
        </div>
        ${renderIssueTable(issues, 120, { total: totalIssues, truncated: issuesTruncated })}
      </section>

      <section>
        <div class="sec-head">
          <h2>数据预处理说明</h2>
          <span class="sec-kicker">可直接粘贴至论文方法 / 附录</span>
        </div>
        <pre class="method">${escapeHtml(manifest.methodText ?? '')}</pre>
      </section>

      ${reproBlock}

      ${outputItems ? `<section>
        <div class="sec-head">
          <h2>输出文件</h2>
          <span class="sec-kicker">SHA-256 完整性校验</span>
        </div>
        <ul class="outputs">
${outputItems}
        </ul>
      </section>` : ''}

      <section class="compliance">
        <h2>合规与隐私</h2>
        <ul>
${complianceItems}
        </ul>
      </section>
    </div>
  </div>
  <footer>GeoDoctor · 经纬体检官 · 本地离线处理，未上传任何数据 · 原始文件未被修改</footer>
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
  for (const o of manifest.outputs ?? []) lines.push(`- ${OUTPUT_LABELS[o.kind] ?? o.kind}：\`${displayOutputPath(o)}\``);
  lines.push('');
  lines.push('## 合规与隐私');
  lines.push('');
  for (const c of manifest.compliance ?? []) lines.push(`- ${c}`);
  lines.push('');
  return `${lines.join('\n')}\n`;
}
