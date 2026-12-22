import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSvgMap } from '../src/svgmap.js';

function labelTexts(svg) {
  const group = /<g class="labels">([\s\S]*?)<\/g>/.exec(svg);
  if (!group) return [];
  return [...group[1].matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}

test('avoidLabelOverlap：重叠标签被跳过，默认行为保持不变', () => {
  const points = [
    { lon: 120.625, lat: 31.3083, label: '苏州金鸡湖' },
    { lon: 120.635, lat: 31.31, label: '非常接近的第二个点' },
    { lon: 116.2756, lat: 39.9999, label: '北京颐和园' },
  ];
  const without = buildSvgMap(points, {});
  assert.equal(labelTexts(without).length, 3, '默认不做避让，三个标签都输出');
  const withAvoid = buildSvgMap(points, { avoidLabelOverlap: true });
  const kept = labelTexts(withAvoid);
  assert.ok(kept.length >= 2 && kept.length < 3, `避让后应跳过重叠标签，实际 ${kept.length}`);
  assert.ok(kept.includes('苏州金鸡湖'));
  assert.ok(kept.includes('北京颐和园'));
  assert.ok(!kept.includes('非常接近的第二个点'));
});

test('avoidLabelOverlap：远离图例与其它标签的标注全部保留；仍是合法独立 SVG', () => {
  const points = [
    { lon: 100, lat: 20, label: 'A' },
    { lon: 110, lat: 35, label: 'B' },
    { lon: 125, lat: 45, label: 'C' },
  ];
  const svg = buildSvgMap(points, { avoidLabelOverlap: true, title: '避让测试' });
  assert.deepEqual(labelTexts(svg), ['A', 'B', 'C']);
  assert.ok(svg.startsWith('<svg'));
  assert.ok(svg.trim().endsWith('</svg>'));
  assert.ok(!svg.includes('NaN'));
});
