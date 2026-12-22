import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { decimalPlacesOf, normalizeCoordText, parseCoordValue } from '../src/parse.js';

describe('normalizeCoordText', () => {
  test('全角数字与符号转半角、方向中文转字母', () => {
    assert.equal(normalizeCoordText('１１６．３９'), '116.39');
    assert.equal(normalizeCoordText('东经116.39'), 'E116.39');
    assert.equal(normalizeCoordText('北纬39.9'), 'N39.9');
    assert.equal(normalizeCoordText('西经73.5'), 'W73.5');
    assert.equal(normalizeCoordText('南纬12.3'), 'S12.3');
  });

  test('度分秒符号归一化（含 NFKC 会把 ″ 拆成 ′′ 的情形）', () => {
    assert.ok(normalizeCoordText('116°23′29″E').includes('″'));
    assert.equal(normalizeCoordText('116度23分29秒'), '116°23′29″');
    assert.equal(normalizeCoordText("116°23'29\"E"), '116°23′29″E');
    assert.equal(normalizeCoordText('116º23’29”E'), '116°23′29″E');
    assert.equal(normalizeCoordText('　116.4　'), ' 116.4 ');
  });

  test('各类负号统一为 ASCII 减号', () => {
    assert.equal(normalizeCoordText('−73.5'), '-73.5');
    assert.equal(normalizeCoordText('－73.5'), '-73.5');
    assert.equal(normalizeCoordText('–73.5'), '-73.5');
  });
});

describe('parseCoordValue：十进制度', () => {
  test('普通十进制与正负号', () => {
    assert.equal(parseCoordValue('116.39').value, 116.39);
    assert.equal(parseCoordValue('-73.5').value, -73.5);
    assert.equal(parseCoordValue('+39.9').value, 39.9);
    assert.equal(parseCoordValue('.5').value, 0.5);
    assert.equal(parseCoordValue('116.39°').value, 116.39);
    assert.equal(parseCoordValue(39.9).value, 39.9);
    assert.equal(parseCoordValue('1.2e2').value, 120);
    assert.equal(parseCoordValue('1.2E2').value, 120);
  });

  test('方向字母前缀/后缀与中文方向', () => {
    assert.equal(parseCoordValue('116.39E').value, 116.39);
    assert.equal(parseCoordValue('E116.39').value, 116.39);
    assert.equal(parseCoordValue('116.39°E').value, 116.39);
    assert.equal(parseCoordValue('W73.5').value, -73.5);
    assert.equal(parseCoordValue('73.5W').value, -73.5);
    assert.equal(parseCoordValue('S12.3').value, -12.3);
    assert.equal(parseCoordValue('12.3S').value, -12.3);
    assert.equal(parseCoordValue('东经116.39').value, 116.39);
    assert.equal(parseCoordValue('北纬39.9').value, 39.9);
    assert.equal(parseCoordValue('１１６．３９Ｅ').value, 116.39);
  });

  test('方向字母给出 axisHint，普通数值为 null', () => {
    assert.equal(parseCoordValue('116.39E').axisHint, 'lon');
    assert.equal(parseCoordValue('W73.5').axisHint, 'lon');
    assert.equal(parseCoordValue('N39.9').axisHint, 'lat');
    assert.equal(parseCoordValue('12.3S').axisHint, 'lat');
    assert.equal(parseCoordValue('116.39').axisHint, null);
    assert.equal(parseCoordValue('116.39E').hasDirection, true);
    assert.equal(parseCoordValue('116.39').hasDirection, false);
    assert.equal(parseCoordValue('116.39E').kind, 'decimal');
  });
});

describe('parseCoordValue：度分秒', () => {
  test('常见度分秒写法', () => {
    const cases = [
      ['116°23′29″E', 116 + 23 / 60 + 29 / 3600],
      ["116°23'29\"E", 116 + 23 / 60 + 29 / 3600],
      ['116°23′29″', 116 + 23 / 60 + 29 / 3600],
      ['116度23分29秒', 116 + 23 / 60 + 29 / 3600],
      ['116 23 29', 116 + 23 / 60 + 29 / 3600],
      ['116:23:29', 116 + 23 / 60 + 29 / 3600],
      ['116° 23′ 29″ E', 116 + 23 / 60 + 29 / 3600],
      ['116°23.5′', 116 + 23.5 / 60],
      ['116°23′', 116 + 23 / 60],
      ['116°', 116],
      ['N39°54′27″', 39 + 54 / 60 + 27 / 3600],
      ['39°54′27″N', 39 + 54 / 60 + 27 / 3600],
      ['39 54 27.5', 39 + 54 / 60 + 27.5 / 3600],
      ['-73°56′30″', -(73 + 56 / 60 + 30 / 3600)],
      ['73°56′30″W', -(73 + 56 / 60 + 30 / 3600)],
      ['S12°30′', -(12.5)],
      ['117°32′60″E', 117 + 33 / 60],
      ['31 37 60', 31 + 38 / 60],
    ];
    for (const [input, expected] of cases) {
      const r = parseCoordValue(input);
      assert.equal(r.kind, 'dms', input);
      assert.ok(Math.abs(r.value - expected) < 1e-9, `${input} => ${r.value} vs ${expected}`);
    }
  });

  test('度分秒的方向提示与时区标记', () => {
    assert.equal(parseCoordValue('120°37′30″E').axisHint, 'lon');
    assert.equal(parseCoordValue('31°18′30″N').axisHint, 'lat');
    assert.equal(parseCoordValue('120°37′30″E').direction, 'E');
  });

  test('非法度分秒给出稳定 reason', () => {
    assert.equal(parseCoordValue('116°60′').reason, 'minutes_out_of_range');
    assert.equal(parseCoordValue('116°23′61″').reason, 'seconds_out_of_range');
    assert.equal(parseCoordValue('116°23′60.5″').reason, 'seconds_out_of_range');
    assert.equal(parseCoordValue('181°').reason, 'degrees_out_of_range');
    assert.equal(parseCoordValue('116.5°30′').reason, 'mixed_dms');
    assert.equal(parseCoordValue('116 75 12').reason, 'minutes_out_of_range');
    assert.equal(parseCoordValue('116 23 75').reason, 'seconds_out_of_range');
    assert.equal(parseCoordValue('200 10 10').reason, 'degrees_out_of_range');
  });
});

describe('parseCoordValue：空值与无效值', () => {
  test('空值标记统一识别为 empty', () => {
    for (const raw of [null, undefined, '', '   ', 'NA', 'n/a', 'N/A', 'null', 'None', '—', '-', '无', '缺失']) {
      const r = parseCoordValue(raw);
      assert.equal(r.kind, 'empty', `raw=${JSON.stringify(raw)}`);
      assert.equal(r.value, null);
    }
  });

  test('无法解析的文本', () => {
    for (const raw of ['abc', '东经一百二十度', '一百二十度', 'E', 'N', '12.3.4', '116°23′abc']) {
      const r = parseCoordValue(raw);
      assert.equal(r.kind, 'invalid', `raw=${raw}`);
      assert.equal(r.value, null);
      assert.equal(typeof r.reason, 'string');
    }
    assert.equal(parseCoordValue('abc').reason, 'unrecognized_format');
    assert.equal(parseCoordValue(NaN).reason, 'not_finite');
    assert.equal(parseCoordValue(Infinity).reason, 'not_finite');
    assert.equal(parseCoordValue(true).reason, 'not_a_number');
  });
});

describe('decimalPlacesOf', () => {
  test('字符串小数位', () => {
    assert.equal(decimalPlacesOf('116.3914'), 4);
    assert.equal(decimalPlacesOf('116.39'), 2);
    assert.equal(decimalPlacesOf('116.391400'), 6);
    assert.equal(decimalPlacesOf('116'), 0);
    assert.equal(decimalPlacesOf('116.3914°E'), 4);
    assert.equal(decimalPlacesOf('E116.3914'), 4);
    assert.equal(decimalPlacesOf('1.2e2'), 0);
    assert.equal(decimalPlacesOf('1.2345e-1'), 5);
    assert.equal(decimalPlacesOf('abc'), null);
    assert.equal(decimalPlacesOf(null), null);
  });

  test('数字类型与异常值', () => {
    assert.equal(decimalPlacesOf(116.3914), 4);
    assert.equal(decimalPlacesOf(120.625), 3);
    assert.equal(decimalPlacesOf(39), 0);
    assert.equal(decimalPlacesOf(NaN), 0);
    assert.equal(decimalPlacesOf(1e-7), 7);
  });
});
