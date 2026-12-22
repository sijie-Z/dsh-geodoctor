/**
 * CSV / TSV 读取：编码探测（UTF-8 / UTF-16 / GBK）、分隔符嗅探、RFC 4180 风格解析。
 */
import { GeodoctorError } from './errors.js';

function toUint8(buffer) {
  if (buffer instanceof Uint8Array) return buffer;
  if (typeof buffer === 'string') return new TextEncoder().encode(buffer);
  throw new GeodoctorError('INVALID_INPUT', 'CSV 内容必须是 Buffer、Uint8Array 或字符串。');
}

function normalizeEncoding(encoding) {
  const e = String(encoding).trim().toLowerCase().replace(/_/g, '-');
  if (['gbk', 'gb2312', 'gb18030', 'cp936'].includes(e)) return 'gb18030';
  if (['utf8', 'utf-8-sig', 'utf-8-bom'].includes(e)) return 'utf-8';
  if (['utf16le', 'utf-16le', 'utf-16'].includes(e)) return 'utf-16le';
  if (['utf16be', 'utf-16be'].includes(e)) return 'utf-16be';
  return e;
}

function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/**
 * 把字节解码为文本。未指定编码时按 BOM -> 严格 UTF-8 -> GBK 的顺序探测（中文表格常见 GBK）。
 * @param {Uint8Array|Buffer|string} buffer
 * @param {{ encoding?: string }} [options]
 * @returns {{ text: string, encoding: string }}
 */
export function decodeText(buffer, options = {}) {
  if (typeof buffer === 'string') return { text: stripBom(buffer), encoding: 'utf-8' };
  const buf = toUint8(buffer);
  if (options.encoding) {
    const enc = normalizeEncoding(options.encoding);
    try {
      return { text: stripBom(new TextDecoder(enc, { fatal: false }).decode(buf)), encoding: enc };
    } catch {
      throw new GeodoctorError('ENCODING_UNSUPPORTED', `不支持指定的编码：${options.encoding}`, '可改用 utf-8、gbk（gb18030）或 utf-16le。');
    }
  }
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return { text: new TextDecoder('utf-8').decode(buf.subarray(3)), encoding: 'utf-8-bom' };
  }
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    return { text: new TextDecoder('utf-16le').decode(buf.subarray(2)), encoding: 'utf-16le' };
  }
  if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    return { text: new TextDecoder('utf-16be').decode(buf.subarray(2)), encoding: 'utf-16be' };
  }
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(buf), encoding: 'utf-8' };
  } catch {
    // 不是合法 UTF-8，继续尝试 GBK。
  }
  try {
    return { text: new TextDecoder('gb18030', { fatal: true }).decode(buf), encoding: 'gbk' };
  } catch {
    return { text: new TextDecoder('utf-8').decode(buf), encoding: 'utf-8' };
  }
}

const CANDIDATE_DELIMITERS = [',', '\t', ';', '|'];

function countOutsideQuotes(line, delimiter) {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === delimiter && !inQuotes) count += 1;
  }
  return count;
}

/**
 * 从文本前若干行嗅探分隔符（逗号 / 制表符 / 分号 / 竖线）。
 * @param {string} text
 * @returns {string}
 */
export function detectDelimiter(text) {
  const lines = text.split(/\r\n|\n|\r/).filter((line) => line.trim() !== '').slice(0, 15);
  if (lines.length === 0) return ',';
  let best = ',';
  let bestScore = -1;
  for (const delimiter of CANDIDATE_DELIMITERS) {
    const counts = lines.map((line) => countOutsideQuotes(line, delimiter));
    const positive = counts.filter((c) => c > 0);
    if (positive.length === 0) continue;
    // 分隔符应在多数行里出现，且每行数量尽量一致；有引号包裹的换行时行数会少，按总和近似。
    const score = positive.reduce((a, b) => a + b, 0) + (counts[0] > 0 ? 1000 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }
  return best;
}

/**
 * 解析 CSV 文本为二维字符串数组。支持引号字段、转义双引号、引号内换行、CRLF/LF/CR。
 * 空行会被跳过；保留每个字段的原始内容（不自动 trim）。
 * @param {string} text
 * @param {{ delimiter?: string }} [options]
 * @returns {{ rows: string[][], delimiter: string, rowLines: number[] }} rowLines[i] 是 rows[i] 在源文件中的起始物理行号（1 起始）
 */
export function parseCsv(text, options = {}) {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const delimiter = options.delimiter ?? detectDelimiter(source);
  if (delimiter.length !== 1) {
    throw new GeodoctorError('INVALID_DELIMITER', `分隔符必须是单个字符，收到：${JSON.stringify(delimiter)}`);
  }
  const rows = [];
  const rowLines = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let quoteStart = false;
  let line = 1; // 当前物理行号（1 起始）
  let recordStartLine = 1; // 当前记录起始处的物理行号
  let i = 0;
  const pushRow = () => {
    row.push(field);
    field = '';
    quoteStart = false;
    // 纯空行（单个空字段）不产出记录，但它仍占一个物理行号（line 在换行处递增）。
    if (!(row.length === 1 && row[0].trim() === '')) {
      rows.push(row);
      rowLines.push(recordStartLine);
    }
    row = [];
  };
  while (i < source.length) {
    const ch = source[i];
    if (inQuotes) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      // 引号内换行：内容原样保留，同时物理行号递增（CRLF 记 1 行）。
      if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && source[i + 1] === '\n') {
          field += '\r\n';
          i += 2;
        } else {
          field += ch;
          i += 1;
        }
        line += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"' && field.trim() === '') {
      field = '';
      inQuotes = true;
      quoteStart = true;
      i += 1;
      continue;
    }
    if (ch === delimiter) {
      row.push(field);
      field = '';
      quoteStart = false;
      i += 1;
      continue;
    }
    if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && source[i + 1] === '\n') i += 1;
      i += 1;
      pushRow();
      line += 1;
      recordStartLine = line;
      continue;
    }
    field += ch;
    i += 1;
  }
  if (inQuotes) {
    throw new GeodoctorError('CSV_UNTERMINATED_QUOTE', 'CSV 中存在未闭合的引号，请检查文件格式。');
  }
  if (field !== '' || row.length > 0 || quoteStart) pushRow();
  return { rows, delimiter, rowLines };
}
