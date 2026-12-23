import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { detectColumns, normalizeHeader, parseCrsCell } from '../src/columns.js';

describe('normalizeHeader', () => {
  test('去单位括号、去分隔符、转小写', () => {
    assert.equal(normalizeHeader('经度 (°E)'), '经度');
    assert.equal(normalizeHeader('经度（度分秒）'), '经度');
    assert.equal(normalizeHeader('Lon_Deg'), 'londeg');
    assert.equal(normalizeHeader('  Lon - LAT  '), 'lonlat');
    assert.equal(normalizeHeader('纬度[°N]'), '纬度');
    assert.equal(normalizeHeader(null), '');
    assert.equal(normalizeHeader(undefined), '');
  });
});

describe('detectColumns', () => {
  test('中文标准表头：经度/纬度/坐标系列/名称', () => {
    const r = detectColumns(['样点编号', '名称', '经度', '纬度', '坐标系', '采样日期']);
    assert.equal(r.lonIndex, 2);
    assert.equal(r.latIndex, 3);
    assert.equal(r.lonSource, 'header');
    assert.equal(r.crsColumnIndex, 4);
    assert.equal(r.crsColumnName, '坐标系');
    assert.equal(r.labelIndex, 1);
    assert.equal(r.labelName, '名称');
    assert.equal(r.headerCrs, null);
  });

  test('英文表头与常见别名', () => {
    assert.equal(detectColumns(['site', 'longitude', 'latitude']).lonIndex, 1);
    assert.equal(detectColumns(['site', 'longitude', 'latitude']).latIndex, 2);
    assert.equal(detectColumns(['name', 'Lng', 'Lat']).lonIndex, 1);
    assert.equal(detectColumns(['名称', 'lon_deg', 'lat_deg']).latIndex, 2);
    assert.equal(detectColumns(['名称', '经度值', '纬度值']).lonIndex, 1);
    assert.equal(detectColumns(['Easting', 'Northing']).lonIndex, 0);
    assert.equal(detectColumns(['Easting', 'Northing']).latIndex, 1);
  });

  test('X/Y 列在没有显式经纬度列时按 X=经度、Y=纬度处理并给出说明', () => {
    const r = detectColumns(['name', 'X', 'Y']);
    assert.equal(r.lonIndex, 1);
    assert.equal(r.latIndex, 2);
    assert.equal(r.lonSource, 'xy');
    assert.equal(r.latSource, 'xy');
    assert.ok(r.notes.some((n) => n.includes('X/Y')));
  });

  test('优先显式经纬度列而不是 X/Y', () => {
    const r = detectColumns(['X', 'Y', '经度', '纬度']);
    assert.equal(r.lonIndex, 2);
    assert.equal(r.latIndex, 3);
    assert.equal(r.lonSource, 'header');
  });

  test('找不到经纬度列时返回 null，并识别合并坐标列', () => {
    const r = detectColumns(['名称', '数值']);
    assert.equal(r.lonIndex, null);
    assert.equal(r.latIndex, null);
    assert.equal(r.combinedIndex, null);

    const combined = detectColumns(['名称', '经纬度']);
    assert.equal(combined.lonIndex, null);
    assert.equal(combined.combinedIndex, 1);
    assert.equal(combined.combinedName, '经纬度');
    assert.ok(combined.notes.some((n) => n.includes('合并坐标列')));

    const combined2 = detectColumns(['站点', '采样点经纬度']);
    assert.equal(combined2.combinedIndex, 1);

    const combinedLoc = detectColumns(['id', 'loc']);
    assert.equal(combinedLoc.combinedIndex, 1);
    assert.equal(combinedLoc.combinedName, 'loc');
    assert.ok(combinedLoc.notes.some((n) => n.includes('自动尝试拆解')));
    assert.ok(combinedLoc.notes.every((n) => !n.includes('请先拆分')));
  });

  test('测绘/规划表 E/N 成对识别；孤立单字母 E 或 N 不误判', () => {
    const en = detectColumns(['id', 'plot_name', 'E', 'N', 'area_ha']);
    assert.equal(en.lonIndex, 2);
    assert.equal(en.latIndex, 3);
    assert.equal(en.lonSource, 'xy');
    assert.equal(en.latSource, 'xy');
    assert.ok(en.notes.some((n) => n.includes('E / N')));

    const loneE = detectColumns(['id', 'E', 'score']);
    assert.equal(loneE.lonIndex, null);
    assert.equal(loneE.latIndex, null);
  });

  test('表头自带坐标系线索：经度_GCJ02 / 高德经度 / 百度经度', () => {
    const r1 = detectColumns(['名称', '经度_GCJ02', '纬度_GCJ02']);
    assert.equal(r1.headerCrs?.crs, 'gcj02');
    assert.ok(r1.headerCrs.evidence.includes('经度_GCJ02'));
    assert.equal(detectColumns(['name', '高德经度', '高德纬度']).headerCrs?.crs, 'gcj02');
    assert.equal(detectColumns(['name', '百度经度', '百度纬度']).headerCrs?.crs, 'bd09');
    assert.equal(detectColumns(['name', 'WGS84经度', 'WGS84纬度']).headerCrs?.crs, 'wgs84');
  });

  test('表头坐标系列索不一致时不给结论并记录说明', () => {
    const r = detectColumns(['名称', '经度_wgs84', '纬度_gcj02']);
    assert.equal(r.headerCrs, null);
    assert.ok(r.notes.some((n) => n.includes('多个坐标系线索')));
  });

  test('其它列里的坐标系线索也能用（如单独一列叫 高德坐标系）', () => {
    const r = detectColumns(['名称', '高德坐标系', 'lon', 'lat']);
    assert.equal(r.headerCrs?.crs, 'gcj02');
  });

  test('标签列优先名称类，其次编号类', () => {
    assert.equal(detectColumns(['id', '名称', '经度', '纬度']).labelName, '名称');
    assert.equal(detectColumns(['编号', '经度', '纬度']).labelName, '编号');
    assert.equal(detectColumns(['lon', 'lat']).labelIndex, null);
  });

  test('不会把 "latitude" 误认成经度或把 "longitude" 误认成纬度', () => {
    const r = detectColumns(['longitude', 'latitude']);
    assert.equal(r.lonIndex, 0);
    assert.equal(r.latIndex, 1);
    const r2 = detectColumns(['经度', '纬度', '经度说明']);
    assert.equal(r2.lonIndex, 0);
    assert.equal(r2.latIndex, 1);
  });

  test('空表头与重复列名不崩', () => {
    const r = detectColumns(['', '', '经度', '经度', '纬度']);
    assert.equal(r.lonIndex, 2);
    assert.equal(r.latIndex, 4);
    assert.deepEqual(detectColumns([]).lonIndex, null);
  });
});

describe('parseCrsCell', () => {
  test('逐行坐标系列取值解析', () => {
    assert.equal(parseCrsCell('高德GCJ02'), 'gcj02');
    assert.equal(parseCrsCell('WGS-84'), 'wgs84');
    assert.equal(parseCrsCell('EPSG:4326'), 'wgs84');
    assert.equal(parseCrsCell('百度'), 'bd09');
    assert.equal(parseCrsCell('EPSG:3857'), 'epsg3857');
    assert.equal(parseCrsCell('CGCS2000'), 'cgcs2000');
    assert.equal(parseCrsCell('火星坐标'), 'gcj02');
    assert.equal(parseCrsCell('未知系统'), null);
    assert.equal(parseCrsCell(''), null);
    assert.equal(parseCrsCell(null), null);
  });
});
