import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSvgMap } from '../src/svgmap.js';

const FONT_STACK =
  "system-ui, -apple-system, 'Segoe UI', 'Microsoft YaHei', 'PingFang SC', sans-serif";
const DEFAULT_NOTE = '示意地图：仅展示点位，不含行政界线；底图与审图号要求见报告说明。';
const FORBIDDEN = /NaN|Infinity|undefined/;

// 默认 880×560 画布下的版式常量（与 src/svgmap.js 的契约一致）
const PLOT_RECT = { left: 24, top: 84, right: 856, bottom: 512 };
const INNER_RECT = { left: 88, top: 148, right: 832, bottom: 468 };

const SAMPLE_POINTS = [
  { lon: 116.397, lat: 39.908, status: 'ok', label: '样点A', title: '名称：样点A' },
  { lon: 116.405, lat: 39.915, status: 'fixed', label: '样点B' },
  { lon: 116.412, lat: 39.902, status: 'error' },
];

// ---------- 解析辅助 ----------

function attrsOf(source) {
  const attrs = {};
  for (const match of source.matchAll(/([a-zA-Z_:][\w:.-]*)="([^"]*)"/g)) {
    attrs[match[1]] = match[2];
  }
  return attrs;
}

function firstTag(svg) {
  const end = svg.indexOf('>');
  assert.ok(end > 0, 'svg 缺少起始标签');
  return attrsOf(svg.slice(0, end + 1));
}

function group(svg, name) {
  const open = `<g class="${name}">`;
  const start = svg.indexOf(open);
  assert.notEqual(start, -1, `缺少分组: ${name}`);
  const end = svg.indexOf('</g>', start);
  assert.notEqual(end, -1, `分组未闭合: ${name}`);
  return svg.slice(start + open.length, end);
}

function allTags(svg, tag) {
  return [...svg.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))].map((m) => m[0]);
}

function groupTags(svg, name, tag) {
  return [...group(svg, name).matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'g'))].map((m) => m[0]);
}

function groupTexts(svg, name) {
  return [...group(svg, name).matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)].map((m) => ({
    attrs: attrsOf(m[1]),
    text: m[2],
  }));
}

function markers(svg) {
  return [...group(svg, 'points').matchAll(/<circle\b([^>]*)><title>([^<]*)<\/title><\/circle>/g)].map(
    (m) => ({ attrs: attrsOf(m[1]), title: m[2] }),
  );
}

function graticule(svg) {
  const body = group(svg, 'graticule');
  const lines = [...body.matchAll(/<line\b([^>]*)\/>/g)].map((m) => attrsOf(m[1]));
  const labels = [...body.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)].map((m) => ({
    attrs: attrsOf(m[1]),
    text: m[2],
  }));
  return {
    horizontal: lines.filter((line) => line.y1 === line.y2),
    vertical: lines.filter((line) => line.x1 === line.x2),
    latLabels: labels.filter((label) => label.attrs['text-anchor'] === 'end'),
    lonLabels: labels.filter((label) => label.attrs['text-anchor'] === 'middle'),
  };
}

function scaleBar(svg) {
  const body = group(svg, 'scale-bar');
  const segs = [...body.matchAll(/<rect\b([^>]*)\/>/g)]
    .map((m) => attrsOf(m[1]))
    .filter((attrs) => attrs.class === 'scale-seg');
  const label = groupTexts(svg, 'scale-bar')[0];
  const widthPx = segs.reduce((sum, seg) => sum + Number(seg.width), 0);
  return { segs, label: label ? label.text : '', widthPx };
}

function toKm(label) {
  const match = /^([\d.]+) (km|m)$/.exec(label);
  assert.ok(match, `比例尺文字格式不符: ${label}`);
  const value = Number(match[1]);
  return match[2] === 'km' ? value : value / 1000;
}

function assertClean(svg) {
  assert.ok(!FORBIDDEN.test(svg), 'SVG 输出不得包含 NaN / Infinity / undefined');
}

function makeGrid(count, { withLabel = false, withTitle = false } = {}) {
  const points = [];
  for (let i = 0; i < count; i += 1) {
    const point = {
      lon: 116 + (i % 50) * 0.01,
      lat: 39 + Math.floor(i / 50) * 0.01,
    };
    if (withLabel) point.label = `L${i + 1}`;
    if (withTitle) point.title = `P${i + 1}`;
    points.push(point);
  }
  return points;
}

// ---------- 基本结构 ----------

test('基本结构：SVG 外壳、无障碍属性、标题区、绘图区与说明', () => {
  const out = buildSvgMap(SAMPLE_POINTS, {
    title: '测试样点图',
    subtitle: '副标题文本',
    note: '自定义说明文字',
  });

  assert.ok(out.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(out.endsWith('</svg>'));

  const root = firstTag(out);
  assert.equal(root.width, '880');
  assert.equal(root.height, '560');
  assert.equal(root.viewBox, '0 0 880 560');
  assert.equal(root.role, 'img');
  assert.equal(root['font-family'], FONT_STACK);
  assert.ok(root['aria-label'].includes('测试样点图'));
  assert.ok(root['aria-label'].includes('共 3 个点位'));

  assert.ok(out.includes('<title>测试样点图</title>'));
  assert.ok(out.includes('<desc>共 3 个点位；正常 1 个、已修正 1 个、异常 1 个；'));
  assert.ok(out.includes(`font-family="${FONT_STACK}"`));

  const header = groupTexts(out, 'header');
  assert.equal(header.length, 2);
  assert.equal(header[0].text, '测试样点图');
  assert.equal(header[0].attrs['font-size'], '22');
  assert.equal(header[0].attrs.fill, '#0f172a');
  assert.equal(header[1].text, '副标题文本');
  assert.equal(header[1].attrs.fill, '#64748b');
  for (const item of header) {
    assert.equal(item.attrs['font-family'], FONT_STACK);
  }

  const plotBg = attrsOf(allTags(out, 'rect').find((tag) => attrsOf(tag).class === 'plot-bg'));
  assert.equal(plotBg.x, '24');
  assert.equal(plotBg.y, '84');
  assert.equal(plotBg.width, '832');
  assert.equal(plotBg.height, '428');
  assert.equal(plotBg.fill, '#f8fafc');
  assert.equal(plotBg.stroke, '#e2e8f0');
  assert.equal(plotBg.rx, '12');

  const noteTag = allTags(out, 'text').find((tag) => attrsOf(tag).class === 'note');
  assert.ok(noteTag, '缺少底部说明');
  assert.equal(attrsOf(noteTag).fill, '#94a3b8');
  assert.ok(out.includes('>自定义说明文字</text>'));

  assertClean(out);
});

test('默认标题、副标题与默认说明', () => {
  const out = buildSvgMap(SAMPLE_POINTS);
  assert.ok(out.includes('<title>科研样点分布示意图</title>'));
  assert.ok(out.includes('共 3 个有效点位'));
  assert.ok(out.includes(`>${DEFAULT_NOTE}</text>`));

  // 空字符串 / 纯空白 / options=null 时回退默认文案
  const fallback = buildSvgMap(SAMPLE_POINTS, { title: '  ', subtitle: '', note: '   ' });
  assert.ok(fallback.includes('<title>科研样点分布示意图</title>'));
  assert.ok(fallback.includes(`>${DEFAULT_NOTE}</text>`));

  const withNullOptions = buildSvgMap(SAMPLE_POINTS, null);
  assert.ok(withNullOptions.includes('<title>科研样点分布示意图</title>'));
  assert.equal(withNullOptions, fallback);
  assertClean(out);
});

// ---------- 状态、颜色与图例 ----------

test('三种状态：颜色、空心异常点、title 与图例三项', () => {
  const out = buildSvgMap(SAMPLE_POINTS);
  const ms = markers(out);
  assert.equal(ms.length, 3);

  assert.deepEqual(
    ms.map((m) => m.attrs.fill),
    ['#2563eb', '#d97706', '#ffffff'],
  );
  assert.deepEqual(
    ms.map((m) => m.attrs.stroke),
    ['#ffffff', '#ffffff', '#dc2626'],
  );
  for (const marker of ms) {
    assert.equal(marker.attrs.r, '4');
    assert.equal(marker.attrs['stroke-width'], '1.5');
  }
  assert.deepEqual(
    ms.map((m) => m.title),
    ['名称：样点A', '样点B', '点位 3'],
  );

  // 图例只列实际出现的状态，顺序固定为 正常 / 已修正 / 异常
  const legendTexts = groupTexts(out, 'legend');
  assert.deepEqual(
    legendTexts.map((t) => t.text),
    ['正常', '已修正', '异常'],
  );
  for (const item of legendTexts) {
    assert.equal(item.attrs['font-size'], '12');
    assert.equal(item.attrs.fill, '#334155');
    assert.equal(item.attrs['font-family'], FONT_STACK);
  }
  const legendDots = groupTags(out, 'legend', 'circle').map(attrsOf);
  assert.equal(legendDots.length, 3);
  assert.equal(legendDots[0].fill, '#2563eb');
  assert.equal(legendDots[1].fill, '#d97706');
  assert.equal(legendDots[2].fill, '#ffffff');
  assert.equal(legendDots[2].stroke, '#dc2626');

  // 3 个点位 + 3 个图例圆点
  assert.equal(allTags(out, 'circle').length, 6);
  assertClean(out);
});

test('图例仅列出出现的状态；缺省/未知状态按 ok 处理', () => {
  const onlyOk = buildSvgMap([
    { lon: 116.4, lat: 39.9 },
    { lon: 116.41, lat: 39.91, status: 'unknown-status' },
  ]);
  assert.deepEqual(
    groupTexts(onlyOk, 'legend').map((t) => t.text),
    ['正常'],
  );
  assert.ok(!onlyOk.includes('已修正'));
  assert.ok(!onlyOk.includes('>异常<'));
  assert.equal(markers(onlyOk).length, 2);
  assert.ok(markers(onlyOk).every((m) => m.attrs.fill === '#2563eb'));
  assert.deepEqual(
    markers(onlyOk).map((m) => m.title),
    ['点位 1', '点位 2'],
  );
  assertClean(onlyOk);

  const onlyError = buildSvgMap([{ lon: 1, lat: 2, status: 'error' }]);
  assert.deepEqual(
    groupTexts(onlyError, 'legend').map((t) => t.text),
    ['异常'],
  );
  const dot = attrsOf(groupTags(onlyError, 'legend', 'circle')[0]);
  assert.equal(dot.fill, '#ffffff');
  assert.equal(dot.stroke, '#dc2626');
  assertClean(onlyError);
});

// ---------- 标注 ----------

test('标注数量受 maxLabels 限制，且只标注带 label 的点', () => {
  const twenty = buildSvgMap(makeGrid(20, { withLabel: true }));
  const defaultLabels = groupTexts(twenty, 'labels');
  assert.equal(defaultLabels.length, 12);
  assert.deepEqual(
    defaultLabels.map((t) => t.text),
    Array.from({ length: 12 }, (_, i) => `L${i + 1}`),
  );
  for (const item of defaultLabels) {
    assert.equal(item.attrs['font-size'], '11');
    assert.equal(item.attrs.fill, '#334155');
  }

  assert.equal(groupTexts(buildSvgMap(makeGrid(20, { withLabel: true }), { maxLabels: 3 }), 'labels').length, 3);
  assert.equal(groupTexts(buildSvgMap(makeGrid(20, { withLabel: true }), { maxLabels: 0 }), 'labels').length, 0);
  assert.equal(groupTexts(buildSvgMap(makeGrid(20, { withLabel: true }), { maxLabels: 2.9 }), 'labels').length, 2);
  assert.equal(groupTexts(buildSvgMap(makeGrid(20, { withLabel: true }), { maxLabels: -4 }), 'labels').length, 0);
  // 非数字 maxLabels 回退默认 12
  assert.equal(groupTexts(buildSvgMap(makeGrid(20, { withLabel: true }), { maxLabels: 'x' }), 'labels').length, 12);

  const mixed = buildSvgMap([
    { lon: 116.4, lat: 39.9, label: '有标签' },
    { lon: 116.41, lat: 39.91 },
    { lon: 116.42, lat: 39.92, label: '   ' },
    { lon: 116.43, lat: 39.93 },
    { lon: 116.44, lat: 39.94, label: '也有标签' },
  ]);
  assert.deepEqual(
    groupTexts(mixed, 'labels').map((t) => t.text),
    ['有标签', '也有标签'],
  );
  assertClean(twenty);
  assertClean(mixed);
});

test('标注位于点的右上方 (dx=7, dy=-7)', () => {
  const out = buildSvgMap([
    { lon: 0, lat: 0, label: 'A' },
    { lon: 10, lat: 10 },
  ]);
  const ms = markers(out);
  const label = groupTexts(out, 'labels')[0];
  assert.equal(label.text, 'A');
  assert.ok(Math.abs(Number(label.attrs.x) - (Number(ms[0].attrs.cx) + 7)) <= 0.011);
  assert.ok(Math.abs(Number(label.attrs.y) - (Number(ms[0].attrs.cy) - 7)) <= 0.011);
  assertClean(out);
});

test('靠近右边界 / 上边界 / 超宽标注时收敛回绘图区', () => {
  // 经度跨度大 → x 方向撑满，最东点落在 inner.right = 832
  const rightOut = buildSvgMap([
    { lon: 0, lat: 0 },
    { lon: 10, lat: 0.1, label: 'EDGE-RIGHT' },
  ]);
  const rightMs = markers(rightOut);
  assert.equal(rightMs[1].attrs.cx, '832.00');
  const rightLabel = groupTexts(rightOut, 'labels')[0];
  const rx = Number(rightLabel.attrs.x);
  assert.ok(rx < 832, '标签应被收敛回绘图区内');
  assert.ok(rx < Number(rightMs[1].attrs.cx) + 7);
  assert.ok(rx + 0.5 * 11 * rightLabel.text.length <= INNER_RECT.right, '收敛后文字仍应留在绘图区内');
  assert.ok(rx >= INNER_RECT.left + 2);
  assertClean(rightOut);

  // 纬度跨度大 → y 方向撑满，最北点落在 inner.top = 148
  const topOut = buildSvgMap([
    { lon: 0, lat: 0 },
    { lon: 0.1, lat: 10, label: 'TOP' },
  ]);
  const topMs = markers(topOut);
  assert.equal(topMs[1].attrs.cy, '148.00');
  const topLabel = groupTexts(topOut, 'labels')[0];
  const ty = Number(topLabel.attrs.y);
  assert.ok(ty >= INNER_RECT.top + 11 - 0.001, '标签顶部不得越出绘图区');
  assert.ok(ty <= INNER_RECT.bottom);
  assertClean(topOut);

  // 标签明显宽于内绘图区 → 收敛到内绘图区左边界内侧
  const tooWide = buildSvgMap([
    { lon: 0, lat: 0, label: '很长的标签'.repeat(20) },
    { lon: 10, lat: 0.1 },
  ]);
  const wideLabel = groupTexts(tooWide, 'labels')[0];
  assert.equal(wideLabel.attrs.x, '90.00');
  assertClean(tooWide);
});

test('所有标注文本落在绘图区内', () => {
  const points = [];
  for (let i = 0; i < 30; i += 1) {
    points.push({
      lon: 116.2 + (i % 6) * 0.05,
      lat: 39.8 + Math.floor(i / 6) * 0.05,
      label: `样点-${i + 1}`,
    });
  }
  const out = buildSvgMap(points, { maxLabels: 30 });
  const labels = groupTexts(out, 'labels');
  assert.equal(labels.length, 30);
  for (const label of labels) {
    const x = Number(label.attrs.x);
    const y = Number(label.attrs.y);
    assert.ok(x >= INNER_RECT.left + 2 - 0.01 && x <= INNER_RECT.right - 2, `x 越界: ${x}`);
    assert.ok(y >= INNER_RECT.top + 11 - 0.01 && y <= INNER_RECT.bottom, `y 越界: ${y}`);
  }
  assertClean(out);
});

test('XML 转义：标签、title、副标题、说明与属性中的特殊字符', () => {
  const nasty = '<script>alert("x")</script> & "q"';
  const out = buildSvgMap(
    [
      { lon: 116.4, lat: 39.9, label: nasty, title: nasty },
      { lon: 116.41, lat: 39.91, label: "O'Brien <b>" },
    ],
    {
      title: '标题 <A & B> "C" \'D\'',
      subtitle: '副标题 <i>&</i>',
      note: '说明 <script> & \'x\'',
    },
  );

  assert.ok(!out.includes('<script>'), '输出不得包含未转义的 <script>');
  assert.ok(out.includes('&lt;script&gt;'));
  assert.ok(out.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &quot;q&quot;'));
  assert.ok(out.includes("O&apos;Brien &lt;b&gt;"));
  assert.ok(out.includes('<title>标题 &lt;A &amp; B&gt; &quot;C&quot; &apos;D&apos;</title>'));
  assert.ok(out.includes('>副标题 &lt;i&gt;&amp;&lt;/i&gt;</text>'));
  assert.ok(out.includes('>说明 &lt;script&gt; &amp; &apos;x&apos;</text>'));

  // aria-label 属性值同样转义，且属性统一使用双引号
  const root = firstTag(out);
  assert.ok(root['aria-label'].includes('标题 &lt;A &amp; B&gt; &quot;C&quot; &apos;D&apos;'));
  assert.ok(!/=\s*'/.test(out), '属性不得使用单引号');

  // 点位 <title> 与标注文本均为转义后的内容
  assert.equal(markers(out)[0].title, '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &quot;q&quot;');
  assert.ok(out.includes('>O&apos;Brien &lt;b&gt;</text>'));
  assertClean(out);
});

test('控制字符被剔除，保证 XML 合法', () => {
  const out = buildSvgMap([{ lon: 1, lat: 2, label: 'A\u0000B\u0007C\u001fD' }]);
  assert.ok(out.includes('>ABCD</text>'));
  assertClean(out);
});

// ---------- 空数据与退化场景 ----------

test('空数组：合法 SVG、居中提示、无点位与图例', () => {
  const out = buildSvgMap([]);
  assert.ok(out.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.ok(out.endsWith('</svg>'));
  assert.ok(out.includes('<desc>共 0 个点位，暂无可绘制的有效点位。</desc>'));
  assert.ok(out.includes('共 0 个有效点位'));
  assert.ok(out.includes('>暂无可绘制的有效点位</text>'));
  assert.ok(out.includes(`>${DEFAULT_NOTE}</text>`));
  assert.equal(allTags(out, 'circle').length, 0);
  assert.ok(!out.includes('class="legend"'));
  assert.equal(markers(out).length, 0);

  const emptyText = groupTexts(out, 'empty-state')[0];
  assert.equal(emptyText.attrs['text-anchor'], 'middle');
  assert.equal(emptyText.attrs.x, '460.00');
  assert.equal(emptyText.attrs.y, '313.00');
  assert.equal(emptyText.attrs['font-size'], '14');

  // 空数据也应有合理的经纬网、指北针与比例尺
  const gr = graticule(out);
  assert.ok(gr.horizontal.length >= 3 && gr.horizontal.length <= 6);
  assert.ok(gr.vertical.length >= 3 && gr.vertical.length <= 6);
  assert.ok(group(out, 'north-arrow').includes('>N</text>'));
  const bar = scaleBar(out);
  assert.ok(bar.widthPx >= 70 && bar.widthPx <= 180);
  assert.match(bar.label, /^\d+(?:\.\d+)? (km|m)$/);
  assertClean(out);
});

test('非数组、空值、脏数据与 NaN/Infinity 点位被过滤', () => {
  for (const bad of [undefined, null, 'not-an-array', 42, { lon: 1, lat: 2 }]) {
    const out = buildSvgMap(bad);
    assert.ok(out.includes('暂无可绘制的有效点位'), '非法输入应按空数据处理');
    assert.ok(out.includes('共 0 个点位'));
    assertClean(out);
  }

  const dirty = buildSvgMap([
    null,
    undefined,
    'string-point',
    123,
    {},
    { lon: '116.4', lat: '39.9' },
    { lon: 116.4, lat: Number.NaN },
    { lon: Number.POSITIVE_INFINITY, lat: 39.9 },
    { lon: 116.4, lat: Number.NEGATIVE_INFINITY },
    { lon: Number.NaN, lat: Number.NaN, label: 'ignored' },
    { lon: 116.397, lat: 39.908, label: '有效1' },
    { lon: 116.412, lat: 39.902, status: 'error', label: '有效2' },
  ]);
  assert.equal(markers(dirty).length, 2);
  assert.ok(dirty.includes('共 2 个点位'));
  assert.deepEqual(
    groupTexts(dirty, 'labels').map((t) => t.text),
    ['有效1', '有效2'],
  );
  assert.deepEqual(
    markers(dirty).map((m) => m.title),
    ['有效1', '有效2'],
  );
  assertClean(dirty);
});

test('单点：默认跨度居中，刻度与比例尺仍合理', () => {
  const out = buildSvgMap([{ lon: 116.4, lat: 39.9, label: '独苗' }]);
  const ms = markers(out);
  assert.equal(ms.length, 1);
  // 1 个点位圆 + 1 个图例圆点
  assert.equal(allTags(out, 'circle').length, 2);
  // 单点按默认 0.01° 跨度居中（innerCx=460, innerCy=308）
  assert.ok(Math.abs(Number(ms[0].attrs.cx) - 460) <= 0.01);
  assert.ok(Math.abs(Number(ms[0].attrs.cy) - 308) <= 0.01);
  assert.ok(out.includes('共 1 个点位'));

  const gr = graticule(out);
  assert.ok(gr.horizontal.length >= 3 && gr.horizontal.length <= 6);
  assert.ok(gr.vertical.length >= 3 && gr.vertical.length <= 6);
  assert.ok(gr.latLabels.some((l) => l.text === '39.900°N'));
  assert.ok(gr.lonLabels.some((l) => l.text === '116.40°E'));

  const bar = scaleBar(out);
  assert.ok(bar.widthPx >= 70 && bar.widthPx <= 180);
  assert.equal(bar.label, '500 m');
  assertClean(out);
});

test('全部点位重合：不除零，投影一致，比例尺合理', () => {
  const same = [
    { lon: 116.4, lat: 39.9, status: 'ok' },
    { lon: 116.4, lat: 39.9, status: 'ok' },
    { lon: 116.4, lat: 39.9, status: 'fixed' },
    { lon: 116.4, lat: 39.9, status: 'error' },
    { lon: 116.4, lat: 39.9 },
  ];
  const out = buildSvgMap(same);
  const ms = markers(out);
  assert.equal(ms.length, 5);
  const first = ms[0].attrs;
  for (const marker of ms) {
    assert.equal(marker.attrs.cx, first.cx);
    assert.equal(marker.attrs.cy, first.cy);
  }
  assert.equal(allTags(out, 'circle').length, 5 + 3);
  assertClean(out);

  const gr = graticule(out);
  assert.ok(gr.horizontal.length >= 3 && gr.horizontal.length <= 6);
  assert.ok(gr.vertical.length >= 3 && gr.vertical.length <= 6);
  const bar = scaleBar(out);
  assert.ok(bar.widthPx >= 70 && bar.widthPx <= 180);
  assert.match(bar.label, /^\d+(?:\.\d+)? (km|m)$/);
});

test('极大跨度（全球 -180..180, -90..90）与跨 180° 边缘', () => {
  const out = buildSvgMap([
    { lon: -180, lat: -90, status: 'ok' },
    { lon: 180, lat: 90, status: 'error' },
  ]);
  const ms = markers(out);
  assert.equal(ms.length, 2);
  for (const marker of ms) {
    const cx = Number(marker.attrs.cx);
    const cy = Number(marker.attrs.cy);
    assert.ok(cx >= INNER_RECT.left - 0.01 && cx <= INNER_RECT.right + 0.01);
    assert.ok(cy >= INNER_RECT.top - 0.01 && cy <= INNER_RECT.bottom + 0.01);
  }
  const gr = graticule(out);
  assert.ok(gr.horizontal.length >= 3 && gr.horizontal.length <= 6);
  assert.ok(gr.vertical.length >= 3 && gr.vertical.length <= 6);
  assert.ok(gr.latLabels.some((l) => l.text.endsWith('°S')));
  assert.ok(gr.latLabels.some((l) => l.text.endsWith('°N')));
  assert.ok(gr.lonLabels.some((l) => l.text.endsWith('°W')));
  assert.ok(gr.lonLabels.some((l) => l.text.endsWith('°E')));
  assert.ok(gr.horizontal.every((l) => l.stroke === '#e2e8f0'));
  assert.ok(gr.vertical.every((l) => l.stroke === '#e2e8f0'));
  const bar = scaleBar(out);
  assert.ok(bar.widthPx >= 70 && bar.widthPx <= 180);
  assert.match(bar.label, /km$/);
  assertClean(out);

  // 数据靠近 180° 经线但不跨越：经度标注不超过 180
  const edge = buildSvgMap([
    { lon: 179.9, lat: 10 },
    { lon: 180, lat: 10.1 },
  ]);
  const edgeGr = graticule(edge);
  for (const label of edgeGr.lonLabels) {
    assert.match(label.text, /°E$/);
    assert.ok(Number.parseFloat(label.text) <= 180);
  }
  assertClean(edge);
});

test('极小跨度（1e-6°）与极点附近不发散', () => {
  const tiny = buildSvgMap([
    { lon: 116.4, lat: 39.9, status: 'ok' },
    { lon: 116.400001, lat: 39.900001, status: 'fixed' },
  ]);
  const tinyMs = markers(tiny);
  assert.equal(tinyMs.length, 2);
  for (const marker of tinyMs) {
    const cx = Number(marker.attrs.cx);
    const cy = Number(marker.attrs.cy);
    assert.ok(cx >= INNER_RECT.left - 0.01 && cx <= INNER_RECT.right + 0.01);
    assert.ok(cy >= INNER_RECT.top - 0.01 && cy <= INNER_RECT.bottom + 0.01);
  }
  const tinyGr = graticule(tiny);
  assert.ok(tinyGr.latLabels.length >= 3 && tinyGr.latLabels.length <= 6);
  assert.ok(tinyGr.latLabels.every((l) => /^\d+\.\d{3}°N$/.test(l.text)));
  assert.ok(tinyGr.lonLabels.length >= 3 && tinyGr.lonLabels.length <= 6);
  assertClean(tiny);

  const pole = buildSvgMap([
    { lon: 0, lat: 90, label: '北极点' },
    { lon: 120, lat: 90 },
  ]);
  const poleMs = markers(pole);
  for (const marker of poleMs) {
    const cx = Number(marker.attrs.cx);
    const cy = Number(marker.attrs.cy);
    assert.ok(cx >= INNER_RECT.left - 0.01 && cx <= INNER_RECT.right + 0.01);
    assert.ok(cy >= INNER_RECT.top - 0.01 && cy <= INNER_RECT.bottom + 0.01);
  }
  const poleGr = graticule(pole);
  assert.ok(poleGr.latLabels.some((l) => l.text === '90.000°N'));
  assert.ok(poleGr.vertical.length >= 3 && poleGr.vertical.length <= 6);
  assertClean(pole);
});

test('越界经纬度被收敛到 WGS84 合法范围', () => {
  const out = buildSvgMap([
    { lon: 200, lat: 95, label: '超界' },
    { lon: -200, lat: -95 },
  ]);
  const ms = markers(out);
  assert.equal(ms.length, 2);
  for (const marker of ms) {
    const cx = Number(marker.attrs.cx);
    const cy = Number(marker.attrs.cy);
    assert.ok(cx >= INNER_RECT.left - 0.01 && cx <= INNER_RECT.right + 0.01);
    assert.ok(cy >= INNER_RECT.top - 0.01 && cy <= INNER_RECT.bottom + 0.01);
  }
  const gr = graticule(out);
  for (const label of gr.lonLabels) {
    assert.ok(Number.parseFloat(label.text) <= 180);
  }
  for (const label of gr.latLabels) {
    assert.ok(Number.parseFloat(label.text) <= 90);
  }
  assertClean(out);
});

// ---------- 经纬网刻度 ----------

test('经纬网：每轴 3–6 条刻度，小数位随步长自适应', () => {
  // 0.013° / 0.015° 跨度 → 纬度 3 位小数、经度 2 位小数
  const sample = graticule(buildSvgMap(SAMPLE_POINTS));
  assert.equal(sample.horizontal.length, 3);
  assert.equal(sample.vertical.length, 4);
  assert.equal(sample.latLabels.length, 3);
  assert.equal(sample.lonLabels.length, 4);
  assert.ok(sample.latLabels.every((l) => /^\d+\.\d{3}°N$/.test(l.text)));
  assert.ok(sample.lonLabels.every((l) => /^\d+\.\d{2}°E$/.test(l.text)));
  for (const label of sample.latLabels) assert.ok(label.text.startsWith('39.9'));
  for (const label of sample.lonLabels) {
    const value = Number.parseFloat(label.text);
    assert.ok(value >= 116.35 && value <= 116.45, `经度刻度应靠近数据范围: ${label.text}`);
  }
  for (const label of [...sample.latLabels, ...sample.lonLabels]) {
    assert.equal(label.attrs['font-size'], '11');
    assert.equal(label.attrs.fill, '#64748b');
    assert.equal(label.attrs['font-family'], FONT_STACK);
  }
  // 纬度标签在左侧、经度标签在底部
  for (const label of sample.latLabels) assert.equal(label.attrs.x, '80.00');
  for (const label of sample.lonLabels) assert.equal(label.attrs.y, '528');

  // 10° 跨度 → 步长 ≥ 1 → 0 位小数
  const coarse = graticule(
    buildSvgMap([
      { lon: 116, lat: 30 },
      { lon: 116, lat: 40 },
    ]),
  );
  assert.ok(coarse.latLabels.length >= 3 && coarse.latLabels.length <= 6);
  assert.ok(coarse.latLabels.every((l) => /^\d+°N$/.test(l.text)));
  for (const line of coarse.horizontal) {
    assert.equal(line.x1, '88.00');
    assert.equal(line.x2, '832.00');
  }

  // 0.1° 量级跨度 → 经度步长 0.2（1 位小数），纬度步长 0.05（2 位小数）
  const fine = graticule(
    buildSvgMap([
      { lon: 116.0, lat: 39.9 },
      { lon: 116.5, lat: 40.0 },
    ]),
  );
  assert.ok(fine.lonLabels.length >= 3 && fine.lonLabels.length <= 6);
  assert.ok(fine.lonLabels.every((l) => /^\d+\.\d°E$/.test(l.text)));
  assert.ok(fine.latLabels.length >= 3 && fine.latLabels.length <= 6);
  assert.ok(fine.latLabels.every((l) => /^\d+\.\d{2}°N$/.test(l.text)));

  // 西半球 / 南半球方向字母，不出现负号
  const americas = graticule(
    buildSvgMap([
      { lon: -73.9857, lat: 40.7484 },
      { lon: -58.3816, lat: -34.6037 },
    ]),
  );
  assert.ok(americas.latLabels.some((l) => l.text.endsWith('°S')));
  assert.ok(americas.latLabels.some((l) => l.text.endsWith('°N')));
  assert.ok(americas.lonLabels.length > 0);
  for (const label of [...americas.latLabels, ...americas.lonLabels]) {
    assert.ok(!label.text.startsWith('-'));
  }

  // 全部位于西半球 / 南半球
  const westOnly = graticule(
    buildSvgMap([
      { lon: -120, lat: 35 },
      { lon: -75, lat: 40 },
    ]),
  );
  assert.ok(westOnly.lonLabels.length >= 3 && westOnly.lonLabels.length <= 6);
  assert.ok(westOnly.lonLabels.every((l) => l.text.endsWith('°W')));
  assert.ok(westOnly.latLabels.every((l) => l.text.endsWith('°N')));

  const southOnly = graticule(
    buildSvgMap([
      { lon: -65, lat: -10 },
      { lon: -60, lat: -40 },
    ]),
  );
  assert.ok(southOnly.latLabels.length >= 3 && southOnly.latLabels.length <= 6);
  assert.ok(southOnly.latLabels.every((l) => l.text.endsWith('°S')));
  assert.ok(southOnly.lonLabels.every((l) => l.text.endsWith('°W')));

  // 跨越赤道与本初子午线
  const zeroCross = graticule(
    buildSvgMap([
      { lon: -0.01, lat: -0.01 },
      { lon: 0.01, lat: 0.01 },
    ]),
  );
  assert.ok(zeroCross.latLabels.some((l) => l.text.endsWith('°S')));
  assert.ok(zeroCross.latLabels.some((l) => l.text.endsWith('°N')));
  assert.ok(zeroCross.lonLabels.some((l) => l.text.endsWith('°W')));
  assert.ok(zeroCross.lonLabels.some((l) => l.text.endsWith('°E')));
  assert.ok(zeroCross.latLabels.some((l) => l.text.startsWith('0.00')));
  assert.ok(zeroCross.lonLabels.some((l) => l.text.startsWith('0.00')));
  assertClean(buildSvgMap(SAMPLE_POINTS));
});

test('不同跨度下每轴刻度始终在 3–6 条之间', () => {
  const spans = [0.001, 0.005, 0.01, 0.02, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 30, 90, 180];
  for (const span of spans) {
    const out = buildSvgMap([
      { lon: 116.4 - span / 2, lat: 39.9 - span / 2 },
      { lon: 116.4 + span / 2, lat: 39.9 + span / 2 },
    ]);
    const gr = graticule(out);
    assert.ok(
      gr.horizontal.length >= 3 && gr.horizontal.length <= 6,
      `span=${span} 纬度刻度数 ${gr.horizontal.length}`,
    );
    assert.ok(
      gr.vertical.length >= 3 && gr.vertical.length <= 6,
      `span=${span} 经度刻度数 ${gr.vertical.length}`,
    );
    assert.equal(gr.latLabels.length, gr.horizontal.length);
    assert.equal(gr.lonLabels.length, gr.vertical.length);
    assertClean(out);
  }
});

test('刻度数从 <3 跳到 7 时保留好看步长并收敛到 6 条', () => {
  // 构造内绘图区可视纬度跨度为 0.0139°（x 方向约束），使 0.005° 步长不足 3 条、0.002° 步长有 7 条
  function buildTrimCase(latMin, latMax) {
    const lat0 = (latMin + latMax) / 2;
    const visibleSpan = 0.0139;
    const scale = 320 / visibleSpan; // 内绘图区高 320px（默认 880×560）
    const lonSpan = 744 / scale / Math.cos((lat0 * Math.PI) / 180); // 内绘图区宽 744px
    return buildSvgMap([
      { lon: -lonSpan / 2, lat: latMin },
      { lon: lonSpan / 2, lat: latMax },
    ]);
  }

  // 北半球：7 条候选 0.002°..0.014°，去掉更靠近上（北）边缘的 0.014°
  const north = graticule(buildTrimCase(0.00245, 0.01245));
  assert.equal(north.horizontal.length, 6);
  assert.deepEqual(
    north.latLabels.map((l) => l.text),
    ['0.002°N', '0.004°N', '0.006°N', '0.008°N', '0.010°N', '0.012°N'],
  );

  // 南半球：7 条候选 -0.014°..-0.002°，去掉更靠近下（南）边缘的 -0.014°
  const south = graticule(buildTrimCase(-0.01245, -0.00245));
  assert.equal(south.horizontal.length, 6);
  assert.deepEqual(
    south.latLabels.map((l) => l.text),
    ['0.012°S', '0.010°S', '0.008°S', '0.006°S', '0.004°S', '0.002°S'],
  );
});

// ---------- 指北针与比例尺 ----------

test('指北针位于绘图区右上角，含箭头与字母 N', () => {
  const out = buildSvgMap(SAMPLE_POINTS);
  const body = group(out, 'north-arrow');
  const nText = groupTexts(out, 'north-arrow')[0];
  assert.equal(nText.text, 'N');
  assert.equal(nText.attrs['font-size'], '13');
  assert.equal(nText.attrs['font-weight'], '700');
  assert.equal(nText.attrs.fill, '#0f172a');
  assert.equal(nText.attrs['text-anchor'], 'middle');
  assert.ok(Number(nText.attrs.x) > 780 && Number(nText.attrs.x) < PLOT_RECT.right);
  assert.ok(Number(nText.attrs.y) > PLOT_RECT.top && Number(nText.attrs.y) < INNER_RECT.top);

  const polygon = attrsOf(groupTags(out, 'north-arrow', 'polygon')[0]);
  assert.ok(polygon.points.split(' ').length === 3);
  assert.equal(polygon.fill, '#0f172a');
  const line = attrsOf(groupTags(out, 'north-arrow', 'line')[0]);
  assert.equal(line.x1, line.x2);
  assert.ok(body.includes('<polygon'));
});

test('比例尺：采样点数据下为 500 m，两段条长度落在 70–180px', () => {
  const out = buildSvgMap(SAMPLE_POINTS);
  const bar = scaleBar(out);
  assert.equal(bar.label, '500 m');
  assert.equal(bar.segs.length, 2);
  assert.ok(bar.widthPx >= 70 && bar.widthPx <= 180);
  for (const seg of bar.segs) {
    assert.ok(Number(seg.width) > 0);
    assert.equal(seg.height, '6');
    assert.equal(seg.y, '495.00');
  }
  assert.equal(bar.segs[0].fill, '#0f172a');
  assert.equal(bar.segs[1].fill, '#ffffff');
  assert.ok(Math.abs(Number(bar.segs[0].width) - Number(bar.segs[1].width)) <= 0.01);
  assert.ok(
    Math.abs(Number(bar.segs[1].x) - (Number(bar.segs[0].x) + Number(bar.segs[0].width))) <= 0.01,
  );
  // 比例尺位于绘图区左下角（卡片在内绘图区下方、绘图区底边之上）
  const card = attrsOf(groupTags(out, 'scale-bar', 'rect').find((tag) => attrsOf(tag).class !== 'scale-seg'));
  assert.ok(Number(card.x) >= PLOT_RECT.left && Number(card.x) < PLOT_RECT.left + 80);
  assert.ok(Number(card.y) > INNER_RECT.bottom && Number(card.y) + Number(card.height) <= PLOT_RECT.bottom);
  assertClean(out);
});

test('比例尺：不同跨度下文字单位切换且条长始终 70–180px', () => {
  const spans = [0.01, 0.05, 0.25, 1, 5, 25, 100, 180];
  const kmValues = [];
  for (const span of spans) {
    const out = buildSvgMap([
      { lon: 116.4 - span / 2, lat: 39.9 - span / 2 },
      { lon: 116.4 + span / 2, lat: 39.9 + span / 2 },
    ]);
    const bar = scaleBar(out);
    assert.ok(bar.widthPx > 0, '比例尺像素长度应大于 0');
    assert.ok(bar.widthPx >= 70 && bar.widthPx <= 180, `span=${span} 条长 ${bar.widthPx}`);
    assert.match(bar.label, /^\d+(?:\.\d+)? (km|m)$/);
    assert.equal(bar.segs.length, 2);
    kmValues.push(toKm(bar.label));
  }
  // 跨度越大，比例尺代表的地面距离不会变小
  for (let i = 1; i < kmValues.length; i += 1) {
    assert.ok(kmValues[i] >= kmValues[i - 1], '地面距离随跨度应单调不减');
  }
  // 最小跨度用米，全球跨度用公里
  assert.equal(scaleBar(buildSvgMap([{ lon: 116.4, lat: 39.9 }])).label, '500 m');
  const globalBar = scaleBar(
    buildSvgMap([
      { lon: -180, lat: -90 },
      { lon: 180, lat: 90 },
    ]),
  );
  assert.match(globalBar.label, /^\d+ km$/);
  assert.ok(toKm(globalBar.label) >= 1000);
});

// ---------- 确定性、截断与坐标范围 ----------

test('确定性：同输入两次调用输出严格相等，且不修改入参', () => {
  const input = SAMPLE_POINTS.map((p) => Object.freeze({ ...p }));
  Object.freeze(input);
  const first = buildSvgMap(input, { title: '确定性' });
  const second = buildSvgMap(input, { title: '确定性' });
  assert.equal(first, second);
  const clone = SAMPLE_POINTS.map((p) => ({ ...p }));
  assert.equal(buildSvgMap(clone, { title: '确定性' }), first);
});

test('点数 > 2000 时只画前 2000 个，并在 desc 注明', () => {
  const exactly = makeGrid(2000, { withTitle: true });
  const out2000 = buildSvgMap(exactly);
  assert.equal(markers(out2000).length, 2000);
  assert.ok(out2000.includes('共 2000 个点位'));
  assert.ok(!out2000.includes('仅绘制前'));
  assert.ok(out2000.includes('<title>P2000</title>'));
  assertClean(out2000);

  const many = makeGrid(2500, { withTitle: true, withLabel: true });
  const out = buildSvgMap(many);
  const ms = markers(out);
  assert.equal(ms.length, 2000);
  assert.equal(allTags(out, 'circle').length, 2000 + 1);
  assert.ok(out.includes('<desc>共 2500 个点位，数据量较大，仅绘制前 2000 个；'));
  assert.ok(out.includes('<title>P2000</title>'));
  assert.ok(!out.includes('<title>P2001</title>'));
  assert.equal(groupTexts(out, 'labels').length, 12);
  assert.equal(out, buildSvgMap(many), '截断结果必须确定');
  assertClean(out);
});

test('所有点位投影坐标落在绘图区内（默认与自定义尺寸）', () => {
  const datasets = [
    SAMPLE_POINTS,
    [{ lon: -180, lat: -90 }, { lon: 180, lat: 90 }],
    [{ lon: 179.9, lat: 89.9 }, { lon: -179.9, lat: -89.9 }],
    makeGrid(40),
  ];
  for (const points of datasets) {
    const out = buildSvgMap(points);
    for (const tag of allTags(out, 'circle')) {
      const attrs = attrsOf(tag);
      const cx = Number(attrs.cx);
      const cy = Number(attrs.cy);
      assert.ok(cx >= PLOT_RECT.left && cx <= PLOT_RECT.right, `cx 越界: ${cx}`);
      assert.ok(cy >= PLOT_RECT.top && cy <= PLOT_RECT.bottom, `cy 越界: ${cy}`);
    }
    for (const marker of markers(out)) {
      const cx = Number(marker.attrs.cx);
      const cy = Number(marker.attrs.cy);
      assert.ok(cx >= INNER_RECT.left - 0.01 && cx <= INNER_RECT.right + 0.01);
      assert.ok(cy >= INNER_RECT.top - 0.01 && cy <= INNER_RECT.bottom + 0.01);
    }
    assertClean(out);
  }

  // 自定义画布：坐标仍落在各自的绘图区内
  for (const size of [
    { width: 640, height: 400 },
    { width: 320, height: 240 },
    { width: 1000, height: 700 },
  ]) {
    const out = buildSvgMap(SAMPLE_POINTS, size);
    const root = firstTag(out);
    assert.equal(root.width, String(size.width));
    assert.equal(root.height, String(size.height));
    assert.equal(root.viewBox, `0 0 ${size.width} ${size.height}`);
    const plotRight = size.width - 24;
    const plotBottom = size.height - 48;
    for (const marker of markers(out)) {
      const cx = Number(marker.attrs.cx);
      const cy = Number(marker.attrs.cy);
      assert.ok(cx >= 24 && cx <= plotRight && cy >= 84 && cy <= plotBottom);
    }
    const gr = graticule(out);
    assert.ok(gr.horizontal.length >= 3 && gr.horizontal.length <= 6);
    assert.ok(gr.vertical.length >= 3 && gr.vertical.length <= 6);
    const bar = scaleBar(out);
    assert.ok(bar.widthPx >= 70 && bar.widthPx <= 180);
    assertClean(out);
  }
});

test('尺寸参数校验：过小、非数值、非有限值回退默认，小数四舍五入', () => {
  for (const bad of [
    { width: 0 },
    { width: -100 },
    { width: Number.NaN },
    { width: Number.POSITIVE_INFINITY },
    { width: '800' },
    { height: 100 },
    { height: null },
    { height: Number.NaN },
  ]) {
    const root = firstTag(buildSvgMap(SAMPLE_POINTS, bad));
    assert.equal(root.width, '880');
    assert.equal(root.height, '560');
    assert.equal(root.viewBox, '0 0 880 560');
  }
  const rounded = firstTag(buildSvgMap(SAMPLE_POINTS, { width: 500.6, height: 400.4 }));
  assert.equal(rounded.width, '501');
  assert.equal(rounded.height, '400');
  assert.equal(rounded.viewBox, '0 0 501 400');
});

test('点位半径随数量收缩：>60 → 3.4，>200 → 2.8，>600 → 2.2', () => {
  assert.equal(markers(buildSvgMap(makeGrid(5)))[0].attrs.r, '4');
  assert.equal(markers(buildSvgMap(makeGrid(100)))[0].attrs.r, '3.4');
  assert.equal(markers(buildSvgMap(makeGrid(250)))[0].attrs.r, '2.8');
  assert.equal(markers(buildSvgMap(makeGrid(700)))[0].attrs.r, '2.2');
});

test('局部等距圆柱投影：经度方向按 cos(中点纬度) 收缩', () => {
  function ratioAt(midLat) {
    const out = buildSvgMap([
      { lon: 10, lat: midLat },
      { lon: 10.1, lat: midLat },
      { lon: 10, lat: midLat + 0.1 },
    ]);
    const ms = markers(out).map((m) => ({ x: Number(m.attrs.cx), y: Number(m.attrs.cy) }));
    const dx = ms[1].x - ms[0].x;
    const dy = ms[0].y - ms[2].y;
    assert.ok(dx > 0 && dy > 0);
    return dx / dy;
  }
  const equator = ratioAt(0);
  const high = ratioAt(60);
  assert.ok(equator > 0.99 && equator < 1.01, `赤道附近 dx/dy≈1，实际 ${equator}`);
  // 60°N 处 cos(60°) = 0.5
  assert.ok(high > 0.48 && high < 0.52, `60°N 附近 dx/dy≈0.5，实际 ${high}`);
});
