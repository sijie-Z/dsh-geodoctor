/**
 * 零依赖 SVG 点位示意图渲染模块（GeoDoctor 经纬体检官）。
 *
 * 设计约束：
 * - 纯函数、确定性输出：不读文件、不联网、不读时钟、不使用随机数。
 * - 仅绘制点位、经纬网、图例、指北针与比例尺，不含任何行政界线底图，避免问题地图风险。
 * - 所有进入 SVG 的动态文本与属性统一经 escapeXml 转义，输出中不出现 NaN / Infinity / undefined。
 */

const MAX_POINTS = 2000;
const MIN_SPAN_DEG = 0.01;
const EARTH_RADIUS_KM = 6371.0088;
const DEFAULT_WIDTH = 880;
const DEFAULT_HEIGHT = 560;
const MIN_WIDTH = 320;
const MIN_HEIGHT = 240;
const MAX_SIZE = 10000;
const DEFAULT_TITLE = '科研样点分布示意图';
const DEFAULT_NOTE = '示意地图：仅展示点位，不含行政界线；底图与审图号要求见报告说明。';
const DEFAULT_MAX_LABELS = 12;
const LABEL_DX = 7;
const LABEL_DY = -7;
const LABEL_FONT_SIZE = 11;

// 中文字体栈：固定常量（可信输入），单引号位于双引号属性值内是合法 XML，无需再转义。
const FONT_FAMILY = "system-ui, -apple-system, 'Segoe UI', 'Microsoft YaHei', 'PingFang SC', sans-serif";
const FONT_ATTR = `font-family="${FONT_FAMILY}"`;

const COLORS = {
  title: '#0f172a',
  muted: '#64748b',
  canvas: '#ffffff',
  plotBg: '#f8fafc',
  border: '#e2e8f0',
  grid: '#e2e8f0',
  label: '#334155',
  note: '#94a3b8',
};

const STATUS_ORDER = ['ok', 'fixed', 'error'];
const STATUS_INFO = {
  ok: { label: '正常', fill: '#2563eb', stroke: '#ffffff' },
  fixed: { label: '已修正', fill: '#d97706', stroke: '#ffffff' },
  error: { label: '异常', fill: '#ffffff', stroke: '#dc2626' },
};

/**
 * XML 转义：& < > " ' 全部转义，并剔除 XML 1.0 不允许的控制字符。
 * @param {unknown} value
 * @returns {string}
 */
function escapeXml(value) {
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * 固定小数位输出，并兜底非有限值、消除 "-0.00"。
 * @param {number} value
 * @param {number} [digits]
 * @returns {string}
 */
function fmt(value, digits = 2) {
  const safe = Number.isFinite(value) ? value : 0;
  const fixed = (safe === 0 ? 0 : safe).toFixed(digits);
  return /^-0(?:\.0+)?$/.test(fixed) ? fixed.slice(1) : fixed;
}

/**
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * @param {unknown} value
 * @param {number} fallback
 * @param {number} min
 * @returns {number}
 */
function resolveSize(value, fallback, min) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min) return fallback;
  return Math.min(Math.round(value), MAX_SIZE);
}

/**
 * @param {unknown} value
 * @returns {number}
 */
function resolveMaxLabels(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_MAX_LABELS;
  return Math.max(0, Math.floor(value));
}

/**
 * @param {unknown} value
 * @param {string} fallback
 * @returns {string}
 */
function resolveText(value, fallback) {
  if (typeof value === 'string' && value.trim() !== '') return value.trim();
  return fallback;
}

/**
 * 过滤非有限坐标，归一化状态 / 标注 / 标题，并把越界经纬度收敛到 WGS84 合法区间。
 * @param {unknown} points
 * @returns {Array<{lon:number, lat:number, status:'ok'|'fixed'|'error', label:string, title:string, ordinal:number}>}
 */
function normalizePoints(points) {
  if (!Array.isArray(points)) return [];
  const result = [];
  for (let i = 0; i < points.length; i += 1) {
    const raw = points[i];
    if (raw === null || typeof raw !== 'object') continue;
    const lon = raw.lon;
    const lat = raw.lat;
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    let status = 'ok';
    if (raw.status === 'fixed' || raw.status === 'error') status = raw.status;
    const label = typeof raw.label === 'string' ? raw.label.trim() : '';
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';
    result.push({
      lon: clamp(lon, -180, 180),
      lat: clamp(lat, -90, 90),
      ...(Number.isFinite(raw.origLon) && Number.isFinite(raw.origLat)
        ? { origLon: clamp(raw.origLon, -180, 180), origLat: clamp(raw.origLat, -90, 90) }
        : {}),
      status,
      label,
      title,
      ordinal: result.length + 1,
    });
  }
  return result;
}

/**
 * 粗略估算文本像素宽度（CJK 全角按 1em，拉丁字符按 0.58em，大写按 0.68em），用于标签收敛。
 * @param {string} text
 * @param {number} fontSize
 * @returns {number}
 */
function estimateTextWidth(text, fontSize) {
  let em = 0;
  for (const ch of String(text)) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0x2e80) em += 1;
    else if (code >= 65 && code <= 90) em += 0.68;
    else em += 0.58;
  }
  return em * fontSize;
}

/**
 * 球面 haversine 距离（公里）。
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number}
 */
function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const a =
    sinLat * sinLat + Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * sinLon * sinLon;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - Math.min(1, a))));
  return EARTH_RADIUS_KM * c;
}

/**
 * 步长（1/2/5×10^n）对应的小数位数：≥1→0，≥0.1→1，≥0.01→2，≥0.001→3，更小最多 4 位。
 * @param {number} step
 * @returns {number}
 */
function decimalsForStep(step) {
  if (step >= 1) return 0;
  if (step >= 0.1) return 1;
  if (step >= 0.01) return 2;
  if (step >= 0.001) return 3;
  return 4;
}

/**
 * 在 [min, max] 内选取“好看”的刻度步长（1/2/5×10^n），使刻度数量落在 3–6 条之间。
 * 按步长从大到小尝试，取第一个刻度数 ≥ 3 的步长：多数情况下刻度数自然落在 3–6；
 * 由于相邻好看步长之比最大为 2.5，个别对齐下会从 <3 直接跳到 7–8 条，
 * 此时沿用该好看步长，并去掉更靠近可视区边缘的刻度，收回到 6 条。
 * @param {number} min
 * @param {number} max
 * @returns {{ step: number, decimals: number, values: number[] }}
 */
function computeTicks(min, max) {
  const range = max - min;
  if (!Number.isFinite(range) || range <= 0) {
    return { step: 1, decimals: 0, values: [] };
  }
  const baseExp = Math.floor(Math.log10(range));
  for (let e = baseExp + 2; e >= baseExp - 8; e -= 1) {
    for (const mult of [5, 2, 1]) {
      const step = mult * 10 ** e;
      if (!Number.isFinite(step) || step <= 0) continue;
      const qMin = min / step;
      const qMax = max / step;
      const kStart = Math.ceil(qMin - Math.max(1, Math.abs(qMin)) * 1e-12);
      const kEnd = Math.floor(qMax + Math.max(1, Math.abs(qMax)) * 1e-12);
      const count = kEnd - kStart + 1;
      if (count < 3) continue;
      let first = kStart;
      let last = kEnd;
      while (last - first + 1 > 6) {
        const leftGap = first * step - min;
        const rightGap = max - last * step;
        if (leftGap <= rightGap) first += 1;
        else last -= 1;
      }
      const values = [];
      for (let k = first; k <= last; k += 1) values.push(k * step);
      return { step, decimals: decimalsForStep(step), values };
    }
  }
  // 理论上不可达的兜底（循环下界处步长足够小，刻度数必然 ≥ 3），保证始终返回有限数值。
  return { step: range / 4, decimals: decimalsForStep(range / 4), values: [min + range * 0.25, min + range * 0.5, min + range * 0.75] };
}

/**
 * @param {number} value
 * @param {number} decimals
 * @returns {string}
 */
function formatLatLabel(value, decimals) {
  const text = Math.abs(value).toFixed(decimals);
  return `${text}°${value < 0 ? 'S' : 'N'}`;
}

/**
 * @param {number} value
 * @param {number} decimals
 * @returns {string}
 */
function formatLonLabel(value, decimals) {
  const text = Math.abs(value).toFixed(decimals);
  return `${text}°${value < 0 ? 'W' : 'E'}`;
}

/**
 * 选取比例尺：在 1/2/5×10^n 公里候选中挑选使条长落在 70–180px 且最接近 120px 的一个。
 * 相邻好看数值之比至多 2.5，小于 180/70≈2.57，故必有候选落在区间内。
 * @param {number} kmPerPx
 * @returns {{ mult: number, e: number, px: number }}
 */
function chooseScaleBar(kmPerPx) {
  const safe = Number.isFinite(kmPerPx) && kmPerPx > 0 ? kmPerPx : 1;
  const MIN_PX = 70;
  const MAX_PX = 180;
  const TARGET_PX = 120;
  const minKm = safe * MIN_PX;
  const maxKm = safe * MAX_PX;
  const eFrom = Math.floor(Math.log10(minKm)) - 1;
  const eTo = Math.ceil(Math.log10(maxKm)) + 1;
  let best = null;
  for (let e = eFrom; e <= eTo; e += 1) {
    for (const mult of [1, 2, 5]) {
      const px = (mult * 10 ** e) / safe;
      if (px < MIN_PX || px > MAX_PX) continue;
      const dist = Math.abs(px - TARGET_PX);
      if (best === null || dist < best.dist) {
        best = { mult, e, px, dist };
      }
    }
  }
  const chosen = best ?? { mult: 1, e: 0, px: safe, dist: 0 };
  return { mult: chosen.mult, e: chosen.e, px: chosen.px };
}

/**
 * 比例尺文字：≥1 km 用 km，<1 km 用 m（如 "100 km" / "500 m" / "50 m"）。
 * @param {number} mult
 * @param {number} e
 * @returns {string}
 */
function formatScaleLabel(mult, e) {
  if (e >= 0) return `${mult * 10 ** e} km`;
  return `${mult * 10 ** (e + 3)} m`;
}

/**
 * @param {number} count
 * @returns {number}
 */
function markerRadius(count) {
  if (count > 600) return 2.2;
  if (count > 200) return 2.8;
  if (count > 60) return 3.4;
  return 4;
}

/**
 * @param {number} total
 * @param {boolean} truncated
 * @param {{ ok: number, fixed: number, error: number }} counts
 * @returns {string}
 */
function buildDesc(total, truncated, counts) {
  if (total === 0) {
    return '共 0 个点位，暂无可绘制的有效点位。';
  }
  const parts = [`共 ${total} 个点位`];
  if (truncated) parts.push(`数据量较大，仅绘制前 ${MAX_POINTS} 个`);
  const stats = STATUS_ORDER.filter((status) => counts[status] > 0)
    .map((status) => `${STATUS_INFO[status].label} ${counts[status]} 个`)
    .join('、');
  const errorNote = counts.error > 0 ? '，异常点以红色空心圆表示' : '';
  return `${parts.join('，')}；${stats}；局部等距圆柱投影示意，仅展示点位，不含行政界线${errorNote}。`;
}

/**
 * 生成科研样点示意地图（独立 SVG 字符串）。
 *
 * - 投影：局部等距圆柱（equirectangular）：x = (lon - lon0) * cos(midLatRad)，y = -(lat - lat0)，
 *   按绘图区等比例缩放并居中；最小可视跨度 0.01°，所有输出数字经 toFixed 固定小数位。
 * - 仅含点位与经纬网，不含行政界线底图。
 * - 纯函数、确定性输出；点数 > 2000 时确定性截取前 2000 个绘制并在 <desc> 注明。
 *
 * @param {Array<{lon:number, lat:number, status?:'ok'|'fixed'|'error', label?:string, title?:string}>} points
 *   已为 WGS84 十进制度的点位（调用方保证 lon/lat 有效；函数仍会过滤非有限值，防止 NaN 进 SVG）
 * @param {{ title?:string, subtitle?:string, width?:number, height?:number, maxLabels?:number, note?:string }} [options]
 * @returns {string} 完整的独立 SVG 字符串（以 `<svg xmlns="http://www.w3.org/2000/svg" ...>` 开头，以 `</svg>` 结尾）
 */
export function buildSvgMap(points, options = {}) {
  const opts = options !== null && typeof options === 'object' ? options : {};
  const width = resolveSize(opts.width, DEFAULT_WIDTH, MIN_WIDTH);
  const height = resolveSize(opts.height, DEFAULT_HEIGHT, MIN_HEIGHT);
  const maxLabels = resolveMaxLabels(opts.maxLabels);
  const avoidOverlap = opts.avoidLabelOverlap === true;

  const allPoints = normalizePoints(points);
  const total = allPoints.length;
  const truncated = total > MAX_POINTS;
  const drawn = truncated ? allPoints.slice(0, MAX_POINTS) : allPoints;

  const title = resolveText(opts.title, DEFAULT_TITLE);
  const subtitle = resolveText(opts.subtitle, `共 ${total} 个有效点位 · WGS84 · 局部等距圆柱投影`);
  const note = resolveText(opts.note, DEFAULT_NOTE);

  const counts = { ok: 0, fixed: 0, error: 0 };
  for (const point of drawn) {
    counts[point.status] += 1;
  }

  // ---- 数据范围（仅以实际绘制的点位为准；空数据用默认居中跨度） ----
  let lonMin = -MIN_SPAN_DEG / 2;
  let lonMax = MIN_SPAN_DEG / 2;
  let latMin = -MIN_SPAN_DEG / 2;
  let latMax = MIN_SPAN_DEG / 2;
  if (drawn.length > 0) {
    lonMin = drawn[0].lon;
    lonMax = drawn[0].lon;
    latMin = drawn[0].lat;
    latMax = drawn[0].lat;
    for (const point of drawn) {
      if (point.lon < lonMin) lonMin = point.lon;
      if (point.lon > lonMax) lonMax = point.lon;
      if (point.lat < latMin) latMin = point.lat;
      if (point.lat > latMax) latMax = point.lat;
    }
  }

  // ---- 版式 ----
  const plot = { x: 24, y: 84, w: width - 48, h: height - 132 };
  const plotRight = plot.x + plot.w;
  const plotBottom = plot.y + plot.h;
  const padLeft = Math.min(64, Math.max(40, plot.w * 0.25));
  const padRight = Math.min(24, Math.max(16, plot.w * 0.05));
  const padTop = Math.min(64, Math.max(24, plot.h * 0.18));
  const padBottom = Math.min(44, Math.max(20, plot.h * 0.13));
  const innerLeft = plot.x + padLeft;
  const innerRight = plotRight - padRight;
  const innerTop = plot.y + padTop;
  const innerBottom = plotBottom - padBottom;
  const innerW = innerRight - innerLeft;
  const innerH = innerBottom - innerTop;
  const innerCx = innerLeft + innerW / 2;
  const innerCy = innerTop + innerH / 2;

  // ---- 局部等距圆柱投影 ----
  const lon0 = (lonMin + lonMax) / 2;
  const lat0 = (latMin + latMax) / 2;
  const cosLat = Math.max(Math.cos((lat0 * Math.PI) / 180), 1e-6);
  const lonSpan = Math.max(lonMax - lonMin, MIN_SPAN_DEG);
  const latSpan = Math.max(latMax - latMin, MIN_SPAN_DEG);
  const scale = Math.min(innerW / (lonSpan * cosLat), innerH / latSpan);

  const projectX = (lon) => innerCx + (lon - lon0) * cosLat * scale;
  const projectY = (lat) => innerCy - (lat - lat0) * scale;

  // ---- 经纬网刻度（覆盖内绘图区的可视范围，并收敛到合法经纬度区间） ----
  const lonHalf = innerW / 2 / (scale * cosLat);
  const latHalf = innerH / 2 / scale;
  const lonTicks = computeTicks(Math.max(lon0 - lonHalf, -180), Math.min(lon0 + lonHalf, 180));
  const latTicks = computeTicks(Math.max(lat0 - latHalf, -90), Math.min(lat0 + latHalf, 90));

  const markerR = markerRadius(drawn.length);
  const markers = drawn.map((point) => ({
    ...point,
    cx: projectX(point.lon),
    cy: projectY(point.lat),
  }));

  // ---- 比例尺（按绘图区中点纬度用 haversine 计算每像素公里数） ----
  const kmPerPx = haversineKm(lat0, lon0, lat0 + 1 / scale, lon0);
  const bar = chooseScaleBar(kmPerPx);
  const barLabel = formatScaleLabel(bar.mult, bar.e);

  const desc = buildDesc(total, truncated, counts);
  const ariaLabel = `${title}，共 ${total} 个点位`;

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(ariaLabel)}" ${FONT_ATTR}>`);
  out.push(`  <title>${escapeXml(title)}</title>`);
  out.push(`  <desc>${escapeXml(desc)}</desc>`);
  out.push(`  <rect x="0" y="0" width="${width}" height="${height}" fill="${COLORS.canvas}"/>`);

  // ---- 标题区 ----
  out.push('  <g class="header">');
  out.push(`    <text x="32" y="42" font-size="22" font-weight="700" fill="${COLORS.title}" ${FONT_ATTR}>${escapeXml(title)}</text>`);
  out.push(`    <text x="32" y="66" font-size="13" fill="${COLORS.muted}" ${FONT_ATTR}>${escapeXml(subtitle)}</text>`);
  out.push('  </g>');

  // ---- 绘图区底板 ----
  out.push(`  <rect class="plot-bg" x="${plot.x}" y="${plot.y}" width="${plot.w}" height="${plot.h}" rx="12" fill="${COLORS.plotBg}" stroke="${COLORS.border}" stroke-width="1"/>`);

  // ---- 经纬网 ----
  out.push('  <g class="graticule">');
  for (const value of latTicks.values) {
    const y = clamp(projectY(value), innerTop, innerBottom);
    out.push(`    <line x1="${fmt(innerLeft)}" y1="${fmt(y)}" x2="${fmt(innerRight)}" y2="${fmt(y)}" stroke="${COLORS.grid}" stroke-width="1" stroke-dasharray="3,3"/>`);
    out.push(`    <text x="${fmt(innerLeft - 8)}" y="${fmt(y + 4)}" text-anchor="end" font-size="11" fill="${COLORS.muted}" ${FONT_ATTR}>${escapeXml(formatLatLabel(value, latTicks.decimals))}</text>`);
  }
  for (const value of lonTicks.values) {
    const x = clamp(projectX(value), innerLeft, innerRight);
    out.push(`    <line x1="${fmt(x)}" y1="${fmt(innerTop)}" x2="${fmt(x)}" y2="${fmt(innerBottom)}" stroke="${COLORS.grid}" stroke-width="1" stroke-dasharray="3,3"/>`);
    out.push(`    <text x="${fmt(x)}" y="${plotBottom + 16}" text-anchor="middle" font-size="11" fill="${COLORS.muted}" ${FONT_ATTR}>${escapeXml(formatLonLabel(value, lonTicks.decimals))}</text>`);
  }
  out.push('  </g>');

  // ---- 局地纠偏位移向量（像素位移 ≥ 3px 时绘制浅灰虚线 + 原位置空心小圆点） ----
  const shiftVectors = [];
  for (const marker of markers) {
    if (!Number.isFinite(marker.origLon) || !Number.isFinite(marker.origLat)) continue;
    const ox = projectX(marker.origLon);
    const oy = projectY(marker.origLat);
    const distPx = Math.hypot(marker.cx - ox, marker.cy - oy);
    if (distPx >= 3 && distPx <= Math.max(innerW, innerH)) {
      shiftVectors.push({ ox, oy, cx: marker.cx, cy: marker.cy });
    }
  }
  if (shiftVectors.length > 0) {
    out.push('  <g class="shift-vectors">');
    for (const v of shiftVectors) {
      out.push(`    <line x1="${fmt(v.ox)}" y1="${fmt(v.oy)}" x2="${fmt(v.cx)}" y2="${fmt(v.cy)}" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3,2"/>`);
      out.push(`    <circle cx="${fmt(v.ox)}" cy="${fmt(v.oy)}" r="2.5" fill="#ffffff" stroke="#64748b" stroke-width="1"/>`);
    }
    out.push('  </g>');
  }

  // ---- 点位 ----
  out.push('  <g class="points">');
  for (const marker of markers) {
    const info = STATUS_INFO[marker.status];
    const tooltip = marker.title !== '' ? marker.title : marker.label !== '' ? marker.label : `点位 ${marker.ordinal}`;
    out.push(`    <circle cx="${fmt(marker.cx)}" cy="${fmt(marker.cy)}" r="${markerR}" fill="${info.fill}" stroke="${info.stroke}" stroke-width="1.5"><title>${escapeXml(tooltip)}</title></circle>`);
  }
  out.push('  </g>');

  // ---- 文本标注：最多 maxLabels 个，右上方 (dx=7, dy=-7)，靠近右/上边界时收敛回内绘图区 ----
  // avoidLabelOverlap=true 时，跳过与已放置标签、图例、指北针或比例尺重叠的标签（点位密集时保持可读性）。
  out.push('  <g class="labels">');
  let labelCount = 0;
  const placedBoxes = [];
  // 与下方图例/指北针/比例尺绘制使用同一套尺寸公式，构造避让矩形。
  const legendStatuses = STATUS_ORDER.filter((status) => counts[status] > 0);
  const legendPadX = 12;
  const legendGap = 16;
  const legendItemsW = legendStatuses.reduce((sum, status) => sum + 15 + estimateTextWidth(STATUS_INFO[status].label, 12), 0);
  const legendWEstimate = legendPadX * 2 + legendItemsW + Math.max(0, legendStatuses.length - 1) * legendGap;
  const legendBox = { x1: plot.x + 16, y1: plot.y + 12, x2: plot.x + 16 + legendWEstimate, y2: plot.y + 12 + 40 };
  const northX = plot.x + plot.w - 40;
  const northBox = { x1: northX - 18, y1: plot.y + 4, x2: northX + 18, y2: plot.y + 68 };
  const scaleCardX = plot.x + 16;
  const scaleCardH = 28;
  const scaleCardY = Math.min(innerBottom + 10, plotBottom - scaleCardH - 4);
  const scaleBox = { x1: scaleCardX, y1: scaleCardY - 4, x2: scaleCardX + bar.px + 28, y2: scaleCardY + scaleCardH + 4 };
  const boxesOverlap = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
  const usableLabelWidth = innerRight - innerLeft - 4;
  for (const marker of markers) {
    if (labelCount >= maxLabels) break;
    if (marker.label === '') continue;
    const labelWidth = estimateTextWidth(marker.label, LABEL_FONT_SIZE);
    // 避让模式下，比绘图区还宽的标签直接跳过（画出来必然溢出画布或被裁切）。
    if (avoidOverlap && labelWidth > usableLabelWidth) continue;
    let lx = marker.cx + LABEL_DX;
    let ly = marker.cy + LABEL_DY;
    const maxX = innerRight - 2 - labelWidth;
    if (lx > maxX) lx = maxX;
    if (lx < innerLeft + 2) lx = innerLeft + 2;
    const minY = innerTop + LABEL_FONT_SIZE;
    if (ly < minY) ly = minY;
    if (avoidOverlap) {
      const box = { x1: lx - 1, y1: ly - LABEL_FONT_SIZE, x2: lx + labelWidth + 1, y2: ly + 3 };
      const checkCorners = plot.w >= 480 && plot.h >= 300;
      if (
        boxesOverlap(box, legendBox) ||
        (checkCorners && (boxesOverlap(box, northBox) || boxesOverlap(box, scaleBox))) ||
        placedBoxes.some((placed) => boxesOverlap(box, placed))
      ) {
        continue;
      }
      placedBoxes.push(box);
    }
    out.push(`    <text x="${fmt(lx)}" y="${fmt(ly)}" font-size="${LABEL_FONT_SIZE}" fill="${COLORS.label}" stroke="${COLORS.plotBg}" stroke-width="3" stroke-linejoin="round" paint-order="stroke" ${FONT_ATTR}>${escapeXml(marker.label)}</text>`);
    labelCount += 1;
  }
  out.push('  </g>');

  // ---- 图例：只列出实际出现的状态 ----
  const presentStatuses = STATUS_ORDER.filter((status) => counts[status] > 0);
  if (presentStatuses.length > 0) {
    const legendX = plot.x + 16;
    const legendY = plot.y + 12;
    const legendH = 28;
    const padX = 12;
    const gap = 16;
    const dotR = 5;
    const legendItems = [];
    let cursor = legendX + padX;
    for (const status of presentStatuses) {
      const info = STATUS_INFO[status];
      const textW = estimateTextWidth(info.label, 12);
      const cy = legendY + legendH / 2;
      legendItems.push(`    <circle cx="${fmt(cursor + dotR)}" cy="${fmt(cy)}" r="${dotR}" fill="${info.fill}" stroke="${info.stroke}" stroke-width="1.5"/>`);
      legendItems.push(`    <text x="${fmt(cursor + 15)}" y="${fmt(cy + 4)}" font-size="12" fill="${COLORS.label}" ${FONT_ATTR}>${escapeXml(info.label)}</text>`);
      cursor += 15 + textW + gap;
    }
    const legendW = cursor - gap + padX - legendX;
    out.push('  <g class="legend">');
    out.push(`    <rect x="${fmt(legendX)}" y="${fmt(legendY)}" width="${fmt(legendW)}" height="${fmt(legendH)}" rx="6" fill="${COLORS.canvas}" stroke="${COLORS.border}" stroke-width="1"/>`);
    for (const item of legendItems) out.push(item);
    out.push('  </g>');
  }

  // ---- 指北针：绘图区右上角 ----
  const nx = plot.x + plot.w - 40;
  const ny = plot.y;
  out.push('  <g class="north-arrow">');
  out.push(`    <text x="${fmt(nx)}" y="${fmt(ny + 24)}" text-anchor="middle" font-size="13" font-weight="700" fill="${COLORS.title}" ${FONT_ATTR}>N</text>`);
  out.push(`    <polygon points="${fmt(nx)},${fmt(ny + 30)} ${fmt(nx - 6)},${fmt(ny + 50)} ${fmt(nx + 6)},${fmt(ny + 50)}" fill="${COLORS.title}"/>`);
  out.push(`    <line x1="${fmt(nx)}" y1="${fmt(ny + 50)}" x2="${fmt(nx)}" y2="${fmt(ny + 62)}" stroke="${COLORS.title}" stroke-width="2"/>`);
  out.push('  </g>');

  // ---- 比例尺：绘图区左下角，两段深浅相间条 + 顶部文字 ----
  const cardX = plot.x + 16;
  const cardH = 28;
  const cardW = bar.px + 24;
  const cardY = Math.min(innerBottom + 10, plotBottom - cardH - 4);
  const barX = cardX + 12;
  const barY = cardY + 17;
  const halfW = bar.px / 2;
  out.push('  <g class="scale-bar">');
  out.push(`    <rect x="${fmt(cardX)}" y="${fmt(cardY)}" width="${fmt(cardW)}" height="${cardH}" rx="6" fill="${COLORS.canvas}" stroke="${COLORS.border}" stroke-width="1"/>`);
  out.push(`    <text x="${fmt(barX)}" y="${fmt(cardY + 12)}" font-size="11" font-weight="600" fill="${COLORS.title}" ${FONT_ATTR}>${escapeXml(barLabel)}</text>`);
  out.push(`    <rect class="scale-seg" x="${fmt(barX)}" y="${fmt(barY)}" width="${fmt(halfW)}" height="6" fill="${COLORS.title}" stroke="${COLORS.title}" stroke-width="1"/>`);
  out.push(`    <rect class="scale-seg" x="${fmt(barX + halfW)}" y="${fmt(barY)}" width="${fmt(halfW)}" height="6" fill="${COLORS.canvas}" stroke="${COLORS.title}" stroke-width="1"/>`);
  out.push('  </g>');

  // ---- 空数据提示 ----
  if (drawn.length === 0) {
    out.push('  <g class="empty-state">');
    out.push(`    <text x="${fmt(innerCx)}" y="${fmt(innerCy + 5)}" text-anchor="middle" font-size="14" fill="${COLORS.muted}" ${FONT_ATTR}>暂无可绘制的有效点位</text>`);
    out.push('  </g>');
  }

  // ---- 底部说明 ----
  out.push(`  <text class="note" x="32" y="${height - 14}" font-size="11" fill="${COLORS.note}" ${FONT_ATTR}>${escapeXml(note)}</text>`);
  out.push('</svg>');
  return out.join('\n');
}
