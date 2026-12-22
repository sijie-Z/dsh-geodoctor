import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { isZipBuffer, readXlsx } from '../src/xlsx.js';

const FIXTURE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'xlsx');

/** Read a binary fixture from test/fixtures/xlsx/. */
function fixture(name) {
  return readFileSync(path.join(FIXTURE_DIR, name));
}

function expectError(fn, code) {
  assert.throws(fn, (error) => {
    assert.ok(error instanceof Error, 'expected an Error instance');
    assert.equal(error.code, code);
    return true;
  });
}

const EOCD_SIGNATURE_BYTES = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
const CENTRAL_SIGNATURE = 0x02014b50;

/** Locate a central-directory entry in a zip buffer (test-side mutation helper). */
function findCentralEntry(buf, targetName) {
  const eocd = buf.lastIndexOf(EOCD_SIGNATURE_BYTES);
  assert.notEqual(eocd, -1, 'fixture must contain an EOCD record');
  const totalEntries = buf.readUInt16LE(eocd + 10);
  let offset = buf.readUInt32LE(eocd + 16);
  for (let index = 0; index < totalEntries; index += 1) {
    assert.equal(buf.readUInt32LE(offset), CENTRAL_SIGNATURE);
    const nameLength = buf.readUInt16LE(offset + 28);
    const extraLength = buf.readUInt16LE(offset + 30);
    const commentLength = buf.readUInt16LE(offset + 32);
    const name = buf.subarray(offset + 46, offset + 46 + nameLength).toString('utf8');
    if (name === targetName) {
      return { offset, localHeaderOffset: buf.readUInt32LE(offset + 42) };
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
  assert.fail(`central directory entry not found: ${targetName}`);
}

describe('isZipBuffer', () => {
  it('accepts local-file-header (PK\\x03\\x04) and empty-archive (PK\\x05\\x06) magic', () => {
    assert.equal(isZipBuffer(fixture('basic.xlsx')), true);
    assert.equal(isZipBuffer(fixture('empty.xlsx')), true);
    assert.equal(isZipBuffer(Buffer.from([0x50, 0x4b, 0x03, 0x04])), true);
    assert.equal(isZipBuffer(Buffer.from([0x50, 0x4b, 0x05, 0x06])), true);
  });

  it('accepts Uint8Array views regardless of byteOffset', () => {
    const basic = fixture('basic.xlsx');
    assert.equal(isZipBuffer(new Uint8Array(basic)), true);
    const padded = Buffer.concat([Buffer.from([0xaa, 0xbb, 0xcc]), basic]);
    const view = new Uint8Array(padded.buffer, padded.byteOffset + 3, 4);
    assert.equal(view.byteOffset > 0, true);
    assert.equal(isZipBuffer(view), true);
  });

  it('rejects non-zip payloads and unusable inputs', () => {
    assert.equal(isZipBuffer(fixture('invalid_text.xlsx')), false);
    assert.equal(isZipBuffer(Buffer.from([0xde, 0xad, 0xbe, 0xef])), false);
    assert.equal(isZipBuffer(Buffer.from([0x50, 0x4b, 0x03])), false);
    assert.equal(isZipBuffer(Buffer.from([0x50, 0x4b, 0x07, 0x08])), false);
    assert.equal(isZipBuffer(Buffer.from([0x50, 0x4b, 0x01, 0x02])), false);
    assert.equal(isZipBuffer(Buffer.from([0x50, 0x4c, 0x03, 0x04])), false);
    assert.equal(isZipBuffer(Buffer.alloc(0)), false);
    assert.equal(isZipBuffer(null), false);
    assert.equal(isZipBuffer(undefined), false);
    assert.equal(isZipBuffer('PK\x03\x04'), false);
    assert.equal(isZipBuffer(42), false);
    assert.equal(isZipBuffer({}), false);
  });
});

describe('readXlsx with openpyxl-generated basic.xlsx', () => {
  const expectedSampleRows = [
    ['名称', '经度', '纬度', '备注'],
    ['故宫', 116.397026, 39.918058, '北京 & 东城 <核心区>'],
    ['外滩', 121.490317, 31.241701, ' 前后有空格 '],
    ['缺经度样点', null, 30.572269, '经度缺失'],
    ['西湖', 120.13, 30.25],
    ['宽窄巷子', 104.05, 30.66, '含"引号"与\'单引号\''],
  ];
  const expectedNotesRows = [
    ['GeoDoctor 测试工作簿'],
    ['用于验证 .xlsx 读取器的多工作表、中文与特殊字符。'],
  ];

  it('reads the first sheet by default', () => {
    const result = readXlsx(fixture('basic.xlsx'));
    assert.deepEqual(result, {
      sheetNames: ['样点', '说明'],
      sheetName: '样点',
      rows: expectedSampleRows,
    });
  });

  it('reads a sheet selected by name', () => {
    const result = readXlsx(fixture('basic.xlsx'), { sheet: '说明' });
    assert.deepEqual(result.sheetNames, ['样点', '说明']);
    assert.equal(result.sheetName, '说明');
    assert.deepEqual(result.rows, expectedNotesRows);
  });

  it('reads sheets selected by zero-based index', () => {
    const buffer = fixture('basic.xlsx');
    const first = readXlsx(buffer, { sheet: 0 });
    assert.equal(first.sheetName, '样点');
    assert.deepEqual(first.rows, expectedSampleRows);
    const second = readXlsx(buffer, { sheet: 1 });
    assert.equal(second.sheetName, '说明');
    assert.deepEqual(second.rows, expectedNotesRows);
  });

  it('treats missing / null sheet option as the first sheet', () => {
    const buffer = fixture('basic.xlsx');
    assert.equal(readXlsx(buffer, {}).sheetName, '样点');
    assert.equal(readXlsx(buffer, { sheet: undefined }).sheetName, '样点');
    assert.equal(readXlsx(buffer, { sheet: null }).sheetName, '样点');
    assert.equal(readXlsx(buffer, null).sheetName, '样点');
  });

  it('accepts a Uint8Array copy and keeps row arrays dense with nulls', () => {
    const result = readXlsx(new Uint8Array(fixture('basic.xlsx')));
    assert.deepEqual(result.rows, expectedSampleRows);
    // A Uint8Array view with a non-zero byteOffset inside a larger buffer works too.
    const padded = Buffer.concat([Buffer.from('junk'), fixture('basic.xlsx'), Buffer.from('tail')]);
    const view = new Uint8Array(padded.buffer, padded.byteOffset + 4, padded.length - 8);
    assert.deepEqual(readXlsx(view).rows, expectedSampleRows);
    // Row 4 has A, [missing B], C, D: B is filled with null.
    assert.deepEqual(result.rows[3], ['缺经度样点', null, 30.572269, '经度缺失']);
    // Row 5 has no trailing D cell, so the row ends at its own last column.
    assert.equal(result.rows[4].length, 3);
    // Chinese, spaces and XML entities survive intact.
    assert.equal(result.rows[1][3], '北京 & 东城 <核心区>');
    assert.equal(result.rows[2][3], ' 前后有空格 ');
  });
});

describe('readXlsx sparse cells, inline strings and formulas', () => {
  const expectedSparseRows = [
    ['名称', null, '经 度 ', '北京 & 上海 <测试> "引号" \'单引号\' 数字 😀', '  两端空格  '],
    [null, 116.5],
    [null, null, null, null, true],
    [],
    [null, null, null, null, 3],
    ['', 42.5, -700],
    ['ab&c', null, null, null],
    [null, '内联 字符串', false, null, null],
    ['片段1片段2', null, null, null, '片段A片段B'],
    [],
    [null, 1000, null, '尾列', '<row/> 与 &amp; 字面量'],
    ['', '回退内联'],
  ];
  const expectedInlineRows = [
    ['纯内联', ' 空格 '],
    [],
    [7],
    ['富文本', null, null],
  ];

  it('parses sparse rows, shared strings, rich text, rPh skipping and entities', () => {
    const result = readXlsx(fixture('sparse_inline.xlsx'));
    assert.deepEqual(result.sheetNames, ['稀疏', '内联']);
    assert.equal(result.sheetName, '稀疏');
    assert.deepEqual(result.rows, expectedSparseRows);
  });

  it('pads gaps within each row but never forces a global rectangle', () => {
    const { rows } = readXlsx(fixture('sparse_inline.xlsx'));
    assert.deepEqual(rows[0], ['名称', null, '经 度 ', '北京 & 上海 <测试> "引号" \'单引号\' 数字 😀', '  两端空格  ']);
    assert.deepEqual(rows[1], [null, 116.5]);
    assert.deepEqual(rows[2], [null, null, null, null, true]);
    assert.equal(rows[1].length, 2);
  });

  it('aligns rows by r attribute, fills missing rows with [] and trims trailing empty rows', () => {
    const { rows } = readXlsx(fixture('sparse_inline.xlsx'));
    // Row 4 is absent in the XML; row 10 is a self-closing <row/>.
    assert.deepEqual(rows[3], []);
    assert.deepEqual(rows[9], []);
    // Row 13 is a trailing self-closing <row/> and is trimmed away.
    assert.equal(rows.length, 12);
    assert.equal(rows[4][4], 3);
    assert.equal(rows[10][4], '<row/> 与 &amp; 字面量');
    // Self-closing <is/> yields an empty string; inlineStr without <is> uses <v>.
    assert.deepEqual(rows[11], ['', '回退内联']);
  });

  it('handles every cell type and numeric edge cases', () => {
    const { rows } = readXlsx(fixture('sparse_inline.xlsx'));
    assert.equal(rows[5][0], ''); // self-closing shared string <si/>
    assert.equal(rows[1][1], 116.5);
    assert.equal(rows[2][4], true);
    assert.equal(rows[4][4], 3); // formula cached numeric result
    assert.equal(rows[5][1], 42.5); // cell without r, sequential column
    assert.equal(rows[5][2], -700); // scientific notation
    assert.equal(rows[6][0], 'ab&c'); // t="str" formula result with entity
    assert.deepEqual(rows[6], ['ab&c', null, null, null]); // self-closing <c/> + bad shared index
    assert.equal(rows[7][0], null); // error cell
    assert.equal(rows[7][1], '内联 字符串');
    assert.equal(rows[7][2], false);
    assert.equal(rows[7][3], null); // invalid boolean text
    assert.equal(rows[7][4], null); // self-closing t="s" cell
    assert.equal(rows[8][0], '片段1片段2');
    assert.equal(rows[8][1], null); // non-numeric number cell
    assert.equal(rows[8][2], null); // Infinity is not finite
    assert.equal(rows[8][3], null); // t="str" with self-closing <v/>
    assert.equal(rows[8][4], '片段A片段B');
  });

  it('decodes named, decimal and hex entities without double-decoding', () => {
    const { rows } = readXlsx(fixture('sparse_inline.xlsx'));
    assert.equal(rows[0][3], '北京 & 上海 <测试> "引号" \'单引号\' 数字 😀');
    assert.equal(rows[0][2], '经 度 '); // rPh phonetic run ignored
    assert.equal(rows[0][4], '  两端空格  '); // xml:space="preserve" whitespace kept
    assert.equal(rows[10][4], '<row/> 与 &amp; 字面量');
  });

  it('reads the second sheet by name and by index (inline strings, rows without r)', () => {
    const buffer = fixture('sparse_inline.xlsx');
    const byName = readXlsx(buffer, { sheet: '内联' });
    assert.equal(byName.sheetName, '内联');
    assert.deepEqual(byName.sheetNames, ['稀疏', '内联']);
    assert.deepEqual(byName.rows, expectedInlineRows);
    assert.deepEqual(readXlsx(buffer, { sheet: 1 }), byName);
  });

  it('finds the real EOCD even when the archive comment embeds a fake EOCD signature', () => {
    const buffer = fixture('comment_tricky.xlsx');
    const result = readXlsx(buffer, { sheet: 1 });
    assert.deepEqual(result.rows, expectedInlineRows);
    assert.deepEqual(readXlsx(buffer).rows, expectedSparseRows);
  });

  it('uses central-directory sizes for entries that rely on a data descriptor', () => {
    const buffer = fixture('data_descriptor.xlsx');
    // Confirm the fixture really has zeroed local-header sizes + flag bit 3.
    const local = buffer.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
    assert.equal(buffer.readUInt16LE(local + 6) & 0x08, 0x08);
    assert.equal(buffer.readUInt32LE(local + 18), 0);
    assert.equal(buffer.readUInt32LE(local + 22), 0);

    assert.deepEqual(readXlsx(buffer), {
      sheetNames: ['数据'],
      sheetName: '数据',
      rows: [['数据压缩传输', 12.25]],
    });
  });
});

describe('readXlsx relationship resolution and fallbacks', () => {
  it('falls back to xl/worksheets/sheetN.xml when workbook rels are absent', () => {
    const buffer = fixture('no_rels.xlsx');
    const first = readXlsx(buffer);
    assert.deepEqual(first, { sheetNames: ['甲', '乙'], sheetName: '甲', rows: [['第一表'], [1]] });
    const second = readXlsx(buffer, { sheet: 1 });
    assert.deepEqual(second, { sheetNames: ['甲', '乙'], sheetName: '乙', rows: [['第二表']] });
    assert.equal(readXlsx(buffer, { sheet: '乙' }).sheetName, '乙');
  });

  it('falls back when a rel target is missing from the zip or a rId has no mapping', () => {
    const buffer = fixture('fallback_rel.xlsx');
    assert.deepEqual(readXlsx(buffer).rows, [['回退一']]);
    // Sheet 2 also has a t="s" cell while the archive has no sharedStrings part -> null.
    assert.deepEqual(readXlsx(buffer, { sheet: 1 }).rows, [['回退二', null]]);
  });

  it('tolerates non-default r:id prefixes and lowercase relationship attributes', () => {
    const buffer = fixture('loose_attrs.xlsx');
    assert.deepEqual(readXlsx(buffer), {
      sheetNames: ['前缀', '小写'],
      sheetName: '前缀',
      rows: [['前缀表']],
    });
    assert.deepEqual(readXlsx(buffer, { sheet: 1 }), {
      sheetNames: ['前缀', '小写'],
      sheetName: '小写',
      rows: [['小写表']],
    });
  });

  it('normalizes relative, absolute and ../ relationship targets', () => {
    const buffer = fixture('rel_targets.xlsx');
    assert.deepEqual(readXlsx(buffer, { sheet: 0 }), {
      sheetNames: ['一', '二', '三'],
      sheetName: '一',
      rows: [['表一']],
    });
    assert.deepEqual(readXlsx(buffer, { sheet: 1 }), {
      sheetNames: ['一', '二', '三'],
      sheetName: '二',
      rows: [['共享字符串']],
    });
    assert.deepEqual(readXlsx(buffer, { sheet: '三' }), {
      sheetNames: ['一', '二', '三'],
      sheetName: '三',
      rows: [['表三']],
    });
  });
});

describe('readXlsx error handling', () => {
  it('throws XLSX_INVALID for non-zip input', () => {
    expectError(() => readXlsx(fixture('invalid_text.xlsx')), 'XLSX_INVALID');
    expectError(() => readXlsx(Buffer.from([0x00, 0x01, 0x02, 0x03, 0x04, 0x05])), 'XLSX_INVALID');
    expectError(() => readXlsx(Buffer.from([0x50, 0x4b, 0x03, 0x04])), 'XLSX_INVALID');
    expectError(() => readXlsx('not a buffer'), 'XLSX_INVALID');
    expectError(() => readXlsx(null), 'XLSX_INVALID');
    expectError(() => readXlsx(undefined), 'XLSX_INVALID');
  });

  it('throws XLSX_INVALID when xl/workbook.xml is missing', () => {
    expectError(() => readXlsx(fixture('empty.xlsx')), 'XLSX_INVALID');
    expectError(() => readXlsx(fixture('no_workbook.xlsx')), 'XLSX_INVALID');
  });

  it('throws XLSX_INVALID for truncated or structurally corrupt archives', () => {
    const basic = fixture('basic.xlsx');

    // Truncated tail: EOCD is gone.
    expectError(() => readXlsx(basic.subarray(0, basic.length - 30)), 'XLSX_INVALID');

    // Central directory offset points past the end of the file.
    const badOffset = Buffer.from(basic);
    const eocd = badOffset.lastIndexOf(EOCD_SIGNATURE_BYTES);
    badOffset.writeUInt32LE(badOffset.length + 10, eocd + 16);
    expectError(() => readXlsx(badOffset), 'XLSX_INVALID');

    // Central directory entry signature wiped.
    const badCentralSignature = Buffer.from(basic);
    badCentralSignature.writeUInt32LE(0, badCentralSignature.readUInt32LE(eocd + 16));
    expectError(() => readXlsx(badCentralSignature), 'XLSX_INVALID');

    // Central directory reports more entries than exist (lands on a non-signature).
    const tooManyEntries = Buffer.from(basic);
    tooManyEntries.writeUInt16LE(200, eocd + 10);
    expectError(() => readXlsx(tooManyEntries), 'XLSX_INVALID');

    // Central directory entry with an absurd name length runs past the buffer.
    const hugeName = Buffer.from(basic);
    hugeName.writeUInt16LE(0xffff, hugeName.readUInt32LE(eocd + 16) + 28);
    expectError(() => readXlsx(hugeName), 'XLSX_INVALID');
  });

  it('throws XLSX_INVALID when an entry local header or payload is damaged', () => {
    const basic = fixture('basic.xlsx');
    const sheetEntry = findCentralEntry(basic, 'xl/worksheets/sheet1.xml');

    // Local header signature wiped.
    const badLocalSignature = Buffer.from(basic);
    badLocalSignature.writeUInt32LE(0, sheetEntry.localHeaderOffset);
    expectError(() => readXlsx(badLocalSignature), 'XLSX_INVALID');

    // Local header offset points past the end of the archive.
    const badLocalOffset = Buffer.from(basic);
    badLocalOffset.writeUInt32LE(badLocalOffset.length - 10, sheetEntry.offset + 42);
    expectError(() => readXlsx(badLocalOffset), 'XLSX_INVALID');

    // Central directory compressed size claims more data than the file holds.
    const truncatedData = Buffer.from(basic);
    truncatedData.writeUInt32LE(truncatedData.length, sheetEntry.offset + 20);
    expectError(() => readXlsx(truncatedData), 'XLSX_INVALID');

    // Deflate stream with an invalid block type.
    expectError(() => readXlsx(fixture('corrupt_deflate.xlsx')), 'XLSX_INVALID');
  });

  it('throws XLSX_INVALID for missing worksheet parts and Excel-limit violations', () => {
    expectError(() => readXlsx(fixture('missing_worksheet.xlsx')), 'XLSX_INVALID');
    expectError(() => readXlsx(fixture('bad_cellref.xlsx')), 'XLSX_INVALID');
    expectError(() => readXlsx(fixture('bad_row.xlsx')), 'XLSX_INVALID');
  });

  it('throws XLSX_SHEET_NOT_FOUND when the workbook declares no sheets', () => {
    const buffer = fixture('no_sheets.xlsx');
    expectError(() => readXlsx(buffer), 'XLSX_SHEET_NOT_FOUND');
    expectError(() => readXlsx(buffer, { sheet: 0 }), 'XLSX_SHEET_NOT_FOUND');
    expectError(() => readXlsx(buffer, { sheet: '表' }), 'XLSX_SHEET_NOT_FOUND');
  });

  it('throws XLSX_SHEET_NOT_FOUND for unknown names and out-of-range indexes', () => {
    const basic = fixture('basic.xlsx');
    expectError(() => readXlsx(basic, { sheet: '不存在' }), 'XLSX_SHEET_NOT_FOUND');
    expectError(() => readXlsx(basic, { sheet: '9' }), 'XLSX_SHEET_NOT_FOUND');
    // 纯数字字符串：先按工作表名称匹配，找不到时才按 0 起始序号解释
    assert.equal(readXlsx(basic, { sheet: '0' }).sheetName, readXlsx(basic).sheetName);
    expectError(() => readXlsx(basic, { sheet: 2 }), 'XLSX_SHEET_NOT_FOUND');
    expectError(() => readXlsx(basic, { sheet: -1 }), 'XLSX_SHEET_NOT_FOUND');
    expectError(() => readXlsx(basic, { sheet: 1.5 }), 'XLSX_SHEET_NOT_FOUND');
    expectError(() => readXlsx(basic, { sheet: Number.NaN }), 'XLSX_SHEET_NOT_FOUND');
    expectError(() => readXlsx(basic, { sheet: true }), 'XLSX_SHEET_NOT_FOUND');
    expectError(() => readXlsx(basic, { sheet: {} }), 'XLSX_SHEET_NOT_FOUND');
  });

  it('throws XLSX_UNSUPPORTED for encrypted, oversized, ZIP64 and exotic entries', () => {
    expectError(() => readXlsx(fixture('oversized_entry.xlsx')), 'XLSX_UNSUPPORTED');
    expectError(() => readXlsx(fixture('encrypted_entry.xlsx')), 'XLSX_UNSUPPORTED');
    expectError(() => readXlsx(fixture('unsupported_method.xlsx')), 'XLSX_UNSUPPORTED');
    expectError(() => readXlsx(fixture('zip64_sentinel.xlsx')), 'XLSX_UNSUPPORTED');
    expectError(() => readXlsx(fixture('zip64_entry.xlsx')), 'XLSX_UNSUPPORTED');
    // Deflate stream inflates past 100 MiB even though the directory claims 1 KiB.
    expectError(() => readXlsx(fixture('deflate_bomb.xlsx')), 'XLSX_UNSUPPORTED');

    // Encrypted Office documents are OLE compound files rather than zips.
    const ole = Buffer.concat([
      Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
      Buffer.alloc(64),
    ]);
    assert.equal(isZipBuffer(ole), false);
    expectError(() => readXlsx(ole), 'XLSX_UNSUPPORTED');
  });
});
