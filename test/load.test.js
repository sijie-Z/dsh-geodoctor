import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadSource, detectFormat, sha256Hex } from '../src/load.js';
import { GeodoctorError } from '../src/errors.js';
import { PROJECT_ROOT, example, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('load');
after(() => rmSync(tmp, { recursive: true, force: true }));

const write = (name, content, encoding) => {
  const file = join(tmp, name);
  writeFileSync(file, content, encoding);
  return file;
};
const expectCode = (code) => (error) => {
  assert.ok(error instanceof GeodoctorError, `expected GeodoctorError, got ${error}`);
  assert.equal(error.code, code);
  return true;
};

// '名称,经度,纬度\n苏州,120.625,31.3083\n' 的 GBK 编码
const GBK_BASE64 = 'w/uzxiy+rbbILM6ztsgKy9XW3SwxMjAuNjI1LDMxLjMwODMK';

describe('loadSource：CSV', () => {
  test('标准中文表头自动识别列与标签列', () => {
    const d = loadSource(example('clean_points.csv'));
    assert.equal(d.kind, 'table');
    assert.equal(d.format, 'csv');
    assert.equal(d.fileName, 'clean_points.csv');
    assert.equal(d.headers.length, 3);
    assert.equal(d.rows.length, 10);
    assert.equal(d.columns.lonIndex, 1);
    assert.equal(d.columns.latIndex, 2);
    assert.equal(d.columns.labelName, 'name');
    assert.equal(d.columns.lonSource, 'header');
    assert.equal(d.encoding, 'utf-8-bom');
    assert.equal(d.delimiter, ',');
    assert.equal(d.sha256, sha256Hex(readFileSync(example('clean_points.csv'))));
    assert.match(d.sha256, /^[0-9a-f]{64}$/);
    assert.equal(d.perRowCrs, null);
    assert.equal(d.fromHint, null);
    assert.equal(d.explicitFrom, null);
  });

  test('GBK 编码自动探测', () => {
    const file = write('gbk.csv', Buffer.from(GBK_BASE64, 'base64'));
    const d = loadSource(file);
    assert.equal(d.encoding, 'gbk');
    assert.equal(d.columns.lonIndex, 1);
    assert.equal(d.columns.latIndex, 2);
    assert.equal(d.columns.labelName, '名称');
    assert.equal(d.rows[0][0], '苏州');
  });

  test('无表头 + 两列：按位置识别经度、纬度并记录说明', () => {
    const file = write('headerless.csv', '120.625,31.3083\n118.7956,32.0712\n');
    const d = loadSource(file);
    assert.equal(d.headerless, true);
    assert.equal(d.columns.lonIndex, 0);
    assert.equal(d.columns.latIndex, 1);
    assert.equal(d.columns.lonSource, 'positional');
    assert.equal(d.columns.lonName, '列1');
    assert.ok(d.columns.notes.some((n) => n.includes('未检测到表头')));
    assert.equal(d.rows.length, 2);
    assert.equal(d.rowNumbers[0], 1);
  });

  test('显式 header:false 与列序号覆盖；表头模式下行号从 2 开始', () => {
    const file = write('withheader.csv', 'id,名称,lon,lat\n1,甲,120.6,31.3\n');
    const withHeader = loadSource(file);
    assert.equal(withHeader.rowNumbers[0], 2);
    assert.equal(withHeader.columns.labelName, '名称');

    const file2 = write('firstrowdata.csv', 'A,120.6,31.3\nB,118.7,32.0\n');
    const d = loadSource(file2, { header: false, lonColumn: '1', latColumn: '2' });
    assert.equal(d.headerless, true);
    assert.equal(d.columns.lonIndex, 1);
    assert.equal(d.columns.latIndex, 2);
    assert.equal(d.columns.lonSource, 'user');
    assert.equal(d.rows.length, 2);
  });

  test('按列名/列序号覆盖，以及错误提示', () => {
    const file = example('messy_field_samples.csv');
    const byName = loadSource(file, { lonColumn: '经度', latColumn: '纬度' });
    assert.equal(byName.columns.lonIndex, 2);
    assert.equal(byName.columns.lonSource, 'user');
    const byIndex = loadSource(file, { lonColumn: 2, latColumn: '3' });
    assert.equal(byIndex.columns.lonIndex, 2);
    assert.equal(byIndex.columns.latIndex, 3);
    assert.throws(() => loadSource(file, { lonColumn: '不存在的列' }), expectCode('COLUMN_NOT_FOUND'));
    assert.throws(() => loadSource(file, { latColumn: 99 }), expectCode('COLUMN_NOT_FOUND'));
    assert.throws(() => loadSource(file, { lonColumn: '经度', latColumn: '经度' }), expectCode('NO_POINT_COLUMNS'));
  });

  test('找不到经纬度列（合并坐标列已支持自动拆解）', () => {
    const noCols = write('nocols.csv', '名称,数值\n甲,1\n');
    assert.throws(() => loadSource(noCols), (error) => error.code === 'NO_POINT_COLUMNS' && /可用列/.test(error.hint));
    const combined = write('combined.csv', '名称,经纬度\n甲,"120.6,31.3"\n');
    const ds = loadSource(combined);
    assert.equal(ds.columns.combinedSplit, true);
    assert.equal(ds.columns.combinedSplitCount, 1);
  });

  test('每行坐标系列、无法识别的取值、表头/文件名线索', () => {
    const file = write('perrow.csv', '名称,经度,纬度,坐标系\n甲,120.6,31.3,高德\n乙,118.7,32.0,未知系统\n丙,116.4,39.9,\n');
    const d = loadSource(file);
    assert.equal(d.columns.crsColumnIndex, 3);
    assert.deepEqual(d.perRowCrs, ['gcj02', null, null]);
    assert.deepEqual(d.crsUnrecognizedValues, ['未知系统']);
    assert.equal(d.fromHint, null);

    const byHeader = write('headerhint.csv', '名称,经度_GCJ02,纬度_GCJ02\n甲,120.6,31.3\n');
    const d2 = loadSource(byHeader);
    assert.equal(d2.fromHint.crs, 'gcj02');
    assert.equal(d2.fromHint.source, 'header');

    const byName = write('samples_bd09.csv', '名称,经度,纬度\n甲,120.6,31.3\n');
    const d3 = loadSource(byName);
    assert.equal(d3.fromHint.crs, 'bd09');
    assert.equal(d3.fromHint.source, 'filename');
    assert.ok(d3.fromHint.evidence.includes('bd09'));

    // 文件名线索（bd09）与表头线索（wgs84）冲突：不擅自二选一，交给用户确认
    const conflict = write('samples_bd09_header.csv', '名称,经度_wgs84,纬度_wgs84\n甲,120.6,31.3\n');
    const conflictDataset = loadSource(conflict);
    assert.equal(conflictDataset.fromHint, null);
    assert.ok(conflictDataset.columns.notes.some((n) => n.includes('不一致')));
  });

  test('显式 from 归一化与非法值', () => {
    assert.equal(loadSource(example('clean_points.csv'), { from: '高德' }).explicitFrom, 'gcj02');
    assert.equal(loadSource(example('clean_points.csv'), { from: '' }).explicitFrom, null);
    assert.throws(() => loadSource(example('clean_points.csv'), { from: 'nope' }), expectCode('INVALID_CRS'));
  });

  test('分隔符与编码可显式指定', () => {
    const tsv = write('tab.csv', '名称\t经度\t纬度\n甲\t120.6\t31.3\n');
    const d = loadSource(tsv, { delimiter: '\t' });
    assert.equal(d.columns.lonIndex, 1);
    assert.equal(d.delimiter, '\t');
    const file = write('gbk_explicit.csv', Buffer.from(GBK_BASE64, 'base64'));
    const d2 = loadSource(file, { encoding: 'gbk' });
    assert.equal(d2.encoding, 'gb18030');
    assert.equal(d2.rows[0][0], '苏州');
  });

  test('文件级错误：不存在、目录、空路径、空文件、只有表头、旧版 xls', () => {
    assert.throws(() => loadSource(join(tmp, 'missing.csv')), expectCode('FILE_NOT_FOUND'));
    assert.throws(() => loadSource(tmp), expectCode('FILE_NOT_FOUND'));
    assert.throws(() => loadSource(''), expectCode('INVALID_INPUT'));
    assert.throws(() => loadSource(write('empty.csv', '')), expectCode('EMPTY_FILE'));
    assert.throws(() => loadSource(write('emptyrows.csv', '\n\n  \n')), expectCode('EMPTY_FILE'));
    assert.throws(() => loadSource(write('headeronly.csv', '名称,经度,纬度\n')), expectCode('EMPTY_FILE'));
    assert.throws(() => loadSource(write('legacy.xls', 'not really xls')), expectCode('XLS_LEGACY_UNSUPPORTED'));
  });
});

describe('loadSource：headerRow（标题行 / 两行表头）', () => {
  const titled = '野外样点统计表,,,\n样点编号,名称,经度,纬度\nS01,甲,120.625,31.3083\nS02,乙,118.7956,32.0712\n';

  test('默认把第 1 行当表头 → NO_POINT_COLUMNS，并提示第 2 行像表头且可用 headerRow', () => {
    const file = write('titled.csv', titled);
    assert.throws(
      () => loadSource(file),
      (error) => error.code === 'NO_POINT_COLUMNS' && /第 2 行看起来也是表头/.test(error.hint) && /headerRow: 2/.test(error.hint),
    );
  });

  test('headerRow: 2 正确读取表头与数据，行号保持物理行号', () => {
    const file = write('titled2.csv', titled);
    const d = loadSource(file, { headerRow: 2 });
    assert.equal(d.headerless, false);
    assert.deepEqual(d.headers, ['样点编号', '名称', '经度', '纬度']);
    assert.equal(d.columns.lonIndex, 2);
    assert.equal(d.columns.latIndex, 3);
    assert.equal(d.columns.labelName, '名称');
    assert.equal(d.rows.length, 2);
    assert.deepEqual(d.rowNumbers, [3, 4]);
    assert.equal(d.rows[0][0], 'S01');
  });

  test('headerRow 可配合 header 选项与列覆盖；末尾空表头列用最大列宽补齐', () => {
    const file = write('titled3.csv', '标题,,,\n名称,lon,lat,\n甲,120.625,31.3083,备注A\n');
    const d = loadSource(file, { headerRow: 2 });
    assert.deepEqual(d.headers, ['名称', 'lon', 'lat', '']);
    assert.equal(d.columns.lonIndex, 1);
    assert.equal(d.columns.latIndex, 2);
    assert.equal(d.rows[0][3], '备注A');
  });

  test('非法 headerRow 抛 INVALID_HEADER_ROW', () => {
    const file = write('titled4.csv', titled);
    assert.throws(() => loadSource(file, { headerRow: 0 }), (e) => e.code === 'INVALID_HEADER_ROW');
    assert.throws(() => loadSource(file, { headerRow: -1 }), (e) => e.code === 'INVALID_HEADER_ROW');
    assert.throws(() => loadSource(file, { headerRow: 1.5 }), (e) => e.code === 'INVALID_HEADER_ROW');
    assert.throws(() => loadSource(file, { headerRow: 'abc' }), (e) => e.code === 'INVALID_HEADER_ROW');
    assert.throws(() => loadSource(file, { headerRow: 99 }), (e) => e.code === 'INVALID_HEADER_ROW' && /超出/.test(e.message));
  });
});

describe('loadSource：XLSX', () => {
  test('读取高德 POI 示例：工作表、列、逐行坐标系', () => {
    const d = loadSource(example('amap_poi_gcj02.xlsx'));
    assert.equal(d.kind, 'table');
    assert.equal(d.format, 'xlsx');
    assert.equal(d.sheetName, '高德POI');
    assert.deepEqual(d.sheetNames, ['高德POI', '说明']);
    assert.equal(d.rows.length, 10);
    assert.equal(d.columns.lonIndex, 1);
    assert.equal(d.columns.latIndex, 2);
    assert.equal(d.columns.crsColumnIndex, 3);
    assert.equal(d.columns.labelName, 'name');
    assert.ok(d.perRowCrs.every((c) => c === 'gcj02'));
    assert.equal(typeof d.rows[0][1], 'string');
  });

  test('按名称/序号（含数字字符串）选择工作表；不存在的工作表报错', () => {
    const byIndex = loadSource(example('amap_poi_gcj02.xlsx'), { sheet: 0 });
    assert.equal(byIndex.sheetName, '高德POI');
    const byString = loadSource(example('amap_poi_gcj02.xlsx'), { sheet: '0' });
    assert.equal(byString.sheetName, '高德POI');
    //“说明”工作表只有一行文字，没有数据行；错误提示会列出所有工作表
    assert.throws(
      () => loadSource(example('amap_poi_gcj02.xlsx'), { sheet: 1 }),
      (error) => error.code === 'EMPTY_FILE' && /多个工作表/.test(error.hint) && /0:高德POI/.test(error.hint),
    );
    assert.throws(() => loadSource(example('amap_poi_gcj02.xlsx'), { sheet: '不存在的表' }), expectCode('XLSX_SHEET_NOT_FOUND'));
    assert.throws(() => loadSource(example('amap_poi_gcj02.xlsx'), { sheet: 5 }), expectCode('XLSX_SHEET_NOT_FOUND'));
  });

  test('纯数字名称的工作表优先按名称匹配；名称两侧空白被忽略', () => {
    const fixture = join(PROJECT_ROOT, 'test', 'fixtures', 'xlsx', 'numeric-sheet.xlsx');
    const byName = loadSource(fixture, { sheet: '2024' });
    assert.equal(byName.sheetName, '2024');
    assert.equal(byName.rows.length, 2);
    assert.equal(byName.columns.lonIndex, 1);
    const trimmed = loadSource(fixture, { sheet: '  2024 ' });
    assert.equal(trimmed.sheetName, '2024');
    const byIndex = loadSource(fixture, { sheet: 0 });
    assert.equal(byIndex.sheetName, '2024');
    // 第二个工作表「说明」只有一行文字：报 EMPTY_FILE，并在提示里列出所有工作表（含数字名 2024）
    assert.throws(
      () => loadSource(fixture, { sheet: 1 }),
      (error) => error.code === 'EMPTY_FILE' && /多个工作表/.test(error.hint) && /0:2024/.test(error.hint),
    );
    assert.throws(() => loadSource(fixture, { sheet: '1999' }), expectCode('XLSX_SHEET_NOT_FOUND'));
  });

  test('损坏的 xlsx 转换为稳定的 XLSX_INVALID 错误', () => {
    const bad = join(tmp, 'bad.xlsx');
    writeFileSync(bad, 'this is not a zip workbook');
    assert.throws(() => loadSource(bad), expectCode('XLSX_INVALID'));
  });
});

describe('loadSource：GeoJSON', () => {
  test('读取点要素 GeoJSON', () => {
    const d = loadSource(example('sample_points.geojson'));
    assert.equal(d.kind, 'geojson');
    assert.equal(d.format, 'geojson');
    assert.equal(d.geoInfo.featureCount, 10);
    assert.equal(d.geoInfo.positionCount, 10);
    assert.deepEqual(d.geoInfo.geometryTypes, ['Point']);
    assert.equal(d.declaredCrs.crs, 'wgs84');
    assert.equal(d.declaredCrs.raw, null);
  });

  test('声明了坐标系与不支持的坐标系', () => {
    const cgcs = write('cgcs.geojson', JSON.stringify({ type: 'FeatureCollection', crs: { type: 'name', properties: { name: 'EPSG:4490' } }, features: [] }));
    assert.equal(loadSource(cgcs).declaredCrs.crs, 'cgcs2000');
    const bad = write('badcrs.geojson', JSON.stringify({ type: 'FeatureCollection', crs: { type: 'name', properties: { name: 'EPSG:2436' } }, features: [] }));
    assert.equal(loadSource(bad).declaredCrs.crs, null);
    assert.equal(loadSource(bad).declaredCrs.unsupported, 'EPSG:2436');
  });

  test('非法 JSON 抛 GEOJSON_INVALID', () => {
    assert.throws(() => loadSource(write('broken.geojson', '{ not json')), expectCode('GEOJSON_INVALID'));
    assert.throws(() => loadSource(write('array.geojson', '[1,2,3]')), expectCode('GEOJSON_INVALID'));
  });
});

describe('detectFormat 嗅探', () => {
  test('未知扩展名按内容判断：JSON / ZIP(xlsx) / 文本(CSV)', () => {
    assert.equal(detectFormat('data.dat', Buffer.from('{"type":"FeatureCollection","features":[]}')), 'geojson');
    assert.equal(detectFormat('data.dat', Buffer.from([0x50, 0x4b, 0x03, 0x04, 0, 0])), 'xlsx');
    assert.equal(detectFormat('data.dat', Buffer.from('a,b\n1,2\n')), 'csv');
    assert.equal(detectFormat('DATA.CSV', Buffer.from('a,b')), 'csv');
    assert.equal(detectFormat('x.geojson', Buffer.from('{}')), 'geojson');
    assert.equal(detectFormat('x.txt', Buffer.from('a,b')), 'csv');
  });

  test('未知扩展名的文件也能被 loadSource 嗅探', () => {
    const file = write('mystery.dat', '{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"name":"A"},"geometry":{"type":"Point","coordinates":[120.6,31.3]}}]}');
    assert.equal(loadSource(file).kind, 'geojson');
  });
});

describe('合并坐标列识别（表头扩展 + 内容兜底嗅探）', () => {
  test('loc 表头可直接自动拆解混合格式（逗号 / WKT / EWKT / 度分秒）', () => {
    const file = write(
      'loc_mixed.csv',
      [
        'site,loc',
        'S_Nanjing,"118.7956, 32.0712"',
        'S_Suzhou,"POINT(120.625 31.3083)"',
        'S_Hangzhou,"SRID=4326;POINT(120.1333 30.2333)"',
        'S_Shanghai,"121°11′10″E, 31°05′47″N"',
      ].join('\n'),
    );
    const ds = loadSource(file);
    assert.equal(ds.columns.combinedSplit, true);
    assert.equal(ds.columns.combinedName, 'loc');
    assert.equal(ds.columns.combinedSplitCount, 4);
    assert.equal(ds.fromHint?.crs, 'wgs84');
  });

  test('非白名单表头（如 col_x）也可通过单元格内容嗅探自动拆解', () => {
    const file = write(
      'mystery_header.csv',
      [
        'id,col_x,note',
        '1,"118.7956, 32.0712",ok',
        '2,"POINT(120.625 31.3083)",ok',
        '3,"121°11′10″E, 31°05′47″N",ok',
      ].join('\n'),
    );
    const ds = loadSource(file);
    assert.equal(ds.columns.combinedSplit, true);
    assert.equal(ds.columns.combinedName, 'col_x');
    assert.equal(ds.columns.combinedSplitCount, 3);
    assert.ok(ds.columns.notes.some((n) => n.includes('基于单元格内容自动识别')));
  });
});
