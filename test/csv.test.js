import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeText, detectDelimiter, parseCsv } from '../src/csv.js';
import { GeodoctorError } from '../src/errors.js';

// '经度,纬度,名称\n116.4,39.9,北京\n' 的 GBK 编码
const GBK_BASE64 = 'vq22yCzOs7bILMP7s8YKMTE2LjQsMzkuOSyxsb6pCg==';

describe('decodeText', () => {
  test('UTF-8 与 UTF-8 BOM', () => {
    const plain = Buffer.from('经度,纬度\n116.4,39.9\n', 'utf8');
    assert.equal(decodeText(plain).encoding, 'utf-8');
    assert.ok(decodeText(plain).text.startsWith('经度'));
    const bom = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), plain]);
    const r = decodeText(bom);
    assert.equal(r.encoding, 'utf-8-bom');
    assert.ok(r.text.startsWith('经度'));
    assert.equal(r.text.charCodeAt(0), '经'.charCodeAt(0));
  });

  test('UTF-16LE / UTF-16BE BOM', () => {
    const text = '名称,经度,纬度\r\n苏州,120.6,31.3\r\n';
    const le = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, 'utf16le')]);
    assert.equal(decodeText(le).encoding, 'utf-16le');
    assert.ok(decodeText(le).text.includes('苏州'));
    const beBody = Buffer.from(text, 'utf16le');
    for (let i = 0; i < beBody.length; i += 2) {
      const tmp = beBody[i];
      beBody[i] = beBody[i + 1];
      beBody[i + 1] = tmp;
    }
    const be = Buffer.concat([Buffer.from([0xfe, 0xff]), beBody]);
    assert.equal(decodeText(be).encoding, 'utf-16be');
    assert.ok(decodeText(be).text.includes('苏州'));
  });

  test('GBK 自动探测（中文 Excel 导出的 CSV 常见）', () => {
    const buf = Buffer.from(GBK_BASE64, 'base64');
    const r = decodeText(buf);
    assert.equal(r.encoding, 'gbk');
    assert.ok(r.text.includes('经度,纬度,名称'));
    assert.ok(r.text.includes('北京'));
  });

  test('显式指定编码与别名', () => {
    const buf = Buffer.from(GBK_BASE64, 'base64');
    const r = decodeText(buf, { encoding: 'gb2312' });
    assert.equal(r.encoding, 'gb18030');
    assert.ok(r.text.includes('北京'));
    const utf8 = Buffer.from('a,b\n1,2\n', 'utf8');
    assert.equal(decodeText(utf8, { encoding: 'utf8' }).encoding, 'utf-8');
    assert.equal(decodeText('x,y\n1,2', {}).text, 'x,y\n1,2');
    assert.equal(decodeText('\uFEFFabc').text, 'abc');
  });

  test('不支持的编码名抛 ENCODING_UNSUPPORTED', () => {
    assert.throws(
      () => decodeText(Buffer.from('abc'), { encoding: 'not-a-real-encoding' }),
      (error) => error instanceof GeodoctorError && error.code === 'ENCODING_UNSUPPORTED',
    );
  });

  test('非法输入类型抛 INVALID_INPUT', () => {
    assert.throws(() => decodeText(12345), (error) => error.code === 'INVALID_INPUT');
  });
});

describe('detectDelimiter', () => {
  test('逗号 / 制表符 / 分号 / 竖线', () => {
    assert.equal(detectDelimiter('a,b,c\n1,2,3'), ',');
    assert.equal(detectDelimiter('a\tb\tc\n1\t2\t3'), '\t');
    assert.equal(detectDelimiter('a;b;c\n1;2;3'), ';');
    assert.equal(detectDelimiter('a|b|c\n1|2|3'), '|');
  });

  test('引号内的分隔符不算数', () => {
    assert.equal(detectDelimiter('"a;b;c";d\n"1;2;3";4'), ';');
    assert.equal(detectDelimiter('"a,b,c"\td\n"1,2,3"\t4'), '\t');
  });

  test('空文本默认逗号', () => {
    assert.equal(detectDelimiter(''), ',');
    assert.equal(detectDelimiter('\n\n'), ',');
  });
});

describe('parseCsv', () => {
  test('基本解析（CRLF / LF / 末尾换行 / 跳过空行）', () => {
    const lf = parseCsv('a,b\n1,2\n3,4\n');
    assert.deepEqual(lf.rows, [['a', 'b'], ['1', '2'], ['3', '4']]);
    assert.equal(lf.delimiter, ',');
    const crlf = parseCsv('a,b\r\n1,2\r\n\r\n3,4');
    assert.deepEqual(crlf.rows, [['a', 'b'], ['1', '2'], ['3', '4']]);
    const cr = parseCsv('a,b\r1,2\r');
    assert.deepEqual(cr.rows, [['a', 'b'], ['1', '2']]);
  });

  test('引号字段：逗号、转义双引号、引号内换行', () => {
    const r = parseCsv('name,note\n"苏州, 金鸡湖","他说""你好"""\n"多行\n备注",plain');
    assert.deepEqual(r.rows, [
      ['name', 'note'],
      ['苏州, 金鸡湖', '他说"你好"'],
      ['多行\n备注', 'plain'],
    ]);
  });

  test('BOM 被剥离；分隔符可显式指定；未加引号的空格原样保留', () => {
    const r = parseCsv('\uFEFFa;b\n 1 ; 2 ');
    assert.deepEqual(r.rows, [['a', 'b'], [' 1 ', ' 2 ']]);
    const tab = parseCsv('a\tb\n1\t2', { delimiter: '\t' });
    assert.deepEqual(tab.rows, [['a', 'b'], ['1', '2']]);
  });

  test('引号前的空白被忽略；字段中间出现的引号按普通字符处理', () => {
    const r = parseCsv('a,b\n  "x,y",z"w');
    assert.deepEqual(r.rows, [['a', 'b'], ['x,y', 'z"w']]);
  });

  test('空字段与只有分隔符的行', () => {
    const r = parseCsv('a,b,c\n1,,\n,,\n');
    assert.deepEqual(r.rows, [['a', 'b', 'c'], ['1', '', ''], ['', '', '']]);
  });

  test('未闭合引号与非法分隔符抛 GeodoctorError', () => {
    assert.throws(() => parseCsv('a,b\n"未闭合,1'), (error) => error instanceof GeodoctorError && error.code === 'CSV_UNTERMINATED_QUOTE');
    assert.throws(() => parseCsv('a,b\n1,2', { delimiter: '::' }), (error) => error.code === 'INVALID_DELIMITER');
  });

  test('空文本与纯空行', () => {
    assert.deepEqual(parseCsv('').rows, []);
    assert.deepEqual(parseCsv('\n\r\n').rows, []);
  });
});
