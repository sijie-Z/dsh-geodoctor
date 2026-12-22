/**
 * Zero-dependency .xlsx reader for GeoDoctor.
 *
 * Only Node built-ins are used: a small ZIP central-directory parser on top of
 * `node:zlib` and a tolerant, regex-based reader for the handful of
 * SpreadsheetML parts we need (workbook, relationships, shared strings, one
 * worksheet). Styles and date formats are intentionally ignored.
 */
import zlib from 'node:zlib';

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIRECTORY_SIGNATURE = 0x02014b50;
const LOCAL_FILE_SIGNATURE = 0x04034b50;
const EOCD_MIN_SIZE = 22;
const MAX_ZIP_COMMENT = 0xffff;
const ZIP64_SENTINEL_16 = 0xffff;
const ZIP64_SENTINEL_32 = 0xffffffff;
const FLAG_ENCRYPTED = 0x0001;

/** Maximum decompressed size of a single zip entry (100 MiB). */
const MAX_ENTRY_SIZE = 100 * 1024 * 1024;
/** Excel's hard worksheet limits, used to reject hostile cell references. */
const MAX_ROWS = 1048576;
const MAX_COLUMNS = 16384;

const OLE_SIGNATURE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const XML_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/** @param {string} code @param {string} message */
function xlsxError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

/**
 * Normalize supported binary inputs to a Buffer without copying when possible.
 * @param {unknown} input
 * @returns {Buffer|null}
 */
function toBuffer(input) {
  if (Buffer.isBuffer(input)) return input;
  if (input instanceof Uint8Array) return Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  if (input instanceof ArrayBuffer) return Buffer.from(input);
  return null;
}

/**
 * 判断 Buffer 是否为 zip（xlsx）文件：以 PK\x03\x04 或 PK\x05\x06 开头。
 * @param {Uint8Array|Buffer} buffer
 * @returns {boolean}
 */
export function isZipBuffer(buffer) {
  const buf = toBuffer(buffer);
  if (buf === null || buf.length < 4) return false;
  if (buf[0] !== 0x50 || buf[1] !== 0x4b) return false;
  if (buf[2] === 0x03 && buf[3] === 0x04) return true;
  return buf[2] === 0x05 && buf[3] === 0x06;
}

/** Encrypted Office documents and legacy .xls are OLE compound files, not zips. */
function isOleCompoundFile(buf) {
  if (buf.length < OLE_SIGNATURE.length) return false;
  return OLE_SIGNATURE.every((byte, index) => buf[index] === byte);
}

// ---------------------------------------------------------------------------
// XML helpers
// ---------------------------------------------------------------------------

/**
 * Decode the five predefined XML entities and numeric character references
 * (decimal and hex, including astral code points) in a single pass.
 */
function decodeXmlEntities(text) {
  if (!text || !text.includes('&')) return text;
  return text.replace(/&(#(?:[xX][0-9a-fA-F]+|[0-9]+)|amp|lt|gt|quot|apos);/g, (match, entity) => {
    if (entity[0] !== '#') return XML_ENTITIES[entity];
    const isHex = entity[1] === 'x' || entity[1] === 'X';
    const codePoint = Number.parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
    if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > 0x10ffff) return match;
    return String.fromCodePoint(codePoint);
  });
}

/** Parse `name="value"` / `name='value'` pairs from the inside of a start tag. */
function parseAttributes(source) {
  const attributes = Object.create(null);
  const attributeRe = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match;
  while ((match = attributeRe.exec(source)) !== null) {
    attributes[match[1]] = decodeXmlEntities(match[2] ?? match[3]);
  }
  return attributes;
}

/** Case-insensitive attribute lookup (exact match wins). */
function findAttribute(attributes, name) {
  if (attributes[name] !== undefined) return attributes[name];
  const lowerName = name.toLowerCase();
  for (const key of Object.keys(attributes)) {
    if (key.toLowerCase() === lowerName) return attributes[key];
  }
  return undefined;
}

/** Workbook `<sheet r:id="..."/>` may use any namespace prefix bound to the rels namespace. */
function readRelationshipId(attributes) {
  if (attributes['r:id'] !== undefined) return attributes['r:id'];
  for (const [key, value] of Object.entries(attributes)) {
    const separator = key.indexOf(':');
    if (separator !== -1 && key.slice(separator + 1).toLowerCase() === 'id') return value;
  }
  return attributes.id;
}

/**
 * Concatenate every <t> run inside a shared-string <si> or inline <is>.
 * Phonetic guide runs (<rPh>...</rPh>) carry their own <t> elements and are
 * stripped first so they never leak into the cell text.
 */
function extractRichText(xml) {
  const withoutPhonetic = xml.replace(/<rPh\b[^>]*\/>|<rPh\b[^>]*>[\s\S]*?<\/rPh>/g, '');
  let text = '';
  const textRe = /<t\b[^>]*\/>|<t\b[^>]*>([\s\S]*?)<\/t>/g;
  let match;
  while ((match = textRe.exec(withoutPhonetic)) !== null) {
    if (match[1] !== undefined) text += decodeXmlEntities(match[1]);
  }
  return text;
}

function parseSharedStrings(xml) {
  const strings = [];
  const siRe = /<si\b[^>]*\/>|<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let match;
  while ((match = siRe.exec(xml)) !== null) {
    strings.push(match[1] === undefined ? '' : extractRichText(match[1]));
  }
  return strings;
}

/** Return the text of `<v>...</v>`, or null when absent or self-closing. */
function readValueTag(content) {
  const match = /<v\b[^>]*\/>|<v\b[^>]*>([\s\S]*?)<\/v>/.exec(content);
  if (!match || match[1] === undefined) return null;
  return match[1];
}

// ---------------------------------------------------------------------------
// Workbook / relationships / worksheet XML
// ---------------------------------------------------------------------------

/** @returns {Array<{ name: string, relationshipId: string|undefined }>} */
function parseWorkbookSheets(xml) {
  const sheets = [];
  const sheetRe = /<sheet\b([^>]*?)\/?>/g;
  let match;
  while ((match = sheetRe.exec(xml)) !== null) {
    const attributes = parseAttributes(match[1]);
    sheets.push({
      name: findAttribute(attributes, 'name') ?? '',
      relationshipId: readRelationshipId(attributes),
    });
  }
  return sheets;
}

/** @returns {Map<string, { target: string, type: string }>} */
function parseRelationships(xml) {
  const relationships = new Map();
  const relationshipRe = /<Relationship\b([^>]*?)\/?>/g;
  let match;
  while ((match = relationshipRe.exec(xml)) !== null) {
    const attributes = parseAttributes(match[1]);
    const id = findAttribute(attributes, 'Id');
    const target = findAttribute(attributes, 'Target');
    if (id === undefined || target === undefined || target === '') continue;
    relationships.set(id, {
      target,
      type: findAttribute(attributes, 'Type') ?? '',
    });
  }
  return relationships;
}

/**
 * Resolve an OPC relationship target against the directory of the source part.
 * Handles "worksheets/sheet1.xml", "/xl/worksheets/sheet1.xml", "../xl/..." and
 * backslash separators from less careful writers.
 */
function normalizeZipPath(baseDirectory, target) {
  const normalizedTarget = target.replace(/\\/g, '/');
  const segments = normalizedTarget.startsWith('/') ? [] : baseDirectory.split('/').filter(Boolean);
  for (const segment of normalizedTarget.split('/')) {
    if (segment === '' || segment === '.') continue;
    if (segment === '..') segments.pop();
    else segments.push(segment);
  }
  return segments.join('/');
}

/** Convert the leading column letters of a cell reference ("B2", "AA10") to a 0-based index. */
function parseCellColumn(reference) {
  if (typeof reference !== 'string') return null;
  const match = /^\s*([A-Za-z]+)/.exec(reference);
  if (!match) return null;
  let column = 0;
  for (const letter of match[1].toUpperCase()) {
    column = column * 26 + (letter.charCodeAt(0) - 64);
  }
  return column - 1;
}

/**
 * @param {string} type cell `t` attribute ('' when missing)
 * @param {string} content inner XML of the `<c>` element
 * @param {string[]} sharedStrings
 * @returns {string|number|boolean|null}
 */
function parseCellValue(type, content, sharedStrings) {
  if (type === 'inlineStr') {
    const inlineMatch = /<is\b[^>]*\/>|<is\b[^>]*>([\s\S]*?)<\/is>/.exec(content);
    if (inlineMatch) {
      return inlineMatch[1] === undefined ? '' : extractRichText(inlineMatch[1]);
    }
    const fallback = readValueTag(content);
    return fallback === null ? null : decodeXmlEntities(fallback);
  }
  if (type === 'e') return null;

  const raw = readValueTag(content);
  if (raw === null) return null;

  switch (type) {
    case 's': {
      const trimmed = raw.trim();
      if (!/^\d+$/.test(trimmed)) return null;
      const index = Number(trimmed);
      return index < sharedStrings.length ? sharedStrings[index] : null;
    }
    case 'str':
      return decodeXmlEntities(raw);
    case 'b': {
      const normalized = raw.trim().toLowerCase();
      if (normalized === '1' || normalized === 'true') return true;
      if (normalized === '0' || normalized === 'false') return false;
      return null;
    }
    default: {
      const numeric = Number.parseFloat(raw.trim());
      return Number.isFinite(numeric) ? numeric : null;
    }
  }
}

/** Parse the `<c>` children of one `<row>` into a dense array padded with nulls. */
function parseRowContent(xml, sharedStrings) {
  const cells = [];
  let maxColumn = -1;
  let nextColumn = 0;
  const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let match;
  while ((match = cellRe.exec(xml)) !== null) {
    const attributes = parseAttributes(match[1]);
    const referencedColumn = parseCellColumn(attributes.r);
    const column = referencedColumn ?? nextColumn;
    if (column >= MAX_COLUMNS) {
      throw xlsxError('XLSX_INVALID', `cell column ${column + 1} exceeds the Excel column limit`);
    }
    nextColumn = column + 1;
    cells[column] = parseCellValue(attributes.t ?? '', match[2] ?? '', sharedStrings);
    if (column > maxColumn) maxColumn = column;
  }
  if (maxColumn < 0) return [];
  for (let column = 0; column <= maxColumn; column += 1) {
    if (cells[column] === undefined) cells[column] = null;
  }
  return cells;
}

/**
 * Parse a worksheet into rows. rows[i] is worksheet row i+1; rows missing from
 * the XML become `[]` placeholders so row numbers stay aligned. Trailing empty
 * rows are trimmed.
 */
function parseWorksheetRows(xml, sharedStrings) {
  const sheetDataMatch = /<sheetData\b[^>]*\/>|<sheetData\b[^>]*>([\s\S]*?)<\/sheetData>/.exec(xml);
  if (!sheetDataMatch || sheetDataMatch[1] === undefined) return [];

  const rows = [];
  const rowRe = /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g;
  let previousRowNumber = 0;
  let match;
  while ((match = rowRe.exec(sheetDataMatch[1])) !== null) {
    const attributes = parseAttributes(match[1]);
    const explicitRowNumber = Number.parseInt(attributes.r ?? '', 10);
    const rowNumber = Number.isInteger(explicitRowNumber) && explicitRowNumber > 0
      ? explicitRowNumber
      : previousRowNumber + 1;
    if (rowNumber > MAX_ROWS) {
      throw xlsxError('XLSX_INVALID', `row ${rowNumber} exceeds the Excel row limit`);
    }
    previousRowNumber = rowNumber;
    while (rows.length < rowNumber - 1) rows.push([]);
    rows[rowNumber - 1] = parseRowContent(match[2] ?? '', sharedStrings);
  }
  while (rows.length > 0 && rows[rows.length - 1].length === 0) rows.pop();
  return rows;
}

// ---------------------------------------------------------------------------
// ZIP parsing
// ---------------------------------------------------------------------------

/**
 * Locate the end-of-central-directory record. Scans backwards from the tail and
 * prefers a candidate whose comment length lands exactly on the end of the
 * buffer, which rejects stray EOCD signatures embedded in the archive comment.
 */
function findEndOfCentralDirectory(view, length) {
  if (length < EOCD_MIN_SIZE) return -1;
  const earliest = Math.max(0, length - EOCD_MIN_SIZE - MAX_ZIP_COMMENT);
  let fallback = -1;
  for (let offset = length - EOCD_MIN_SIZE; offset >= earliest; offset -= 1) {
    if (view.getUint32(offset, true) !== EOCD_SIGNATURE) continue;
    const commentLength = view.getUint16(offset + 20, true);
    if (offset + EOCD_MIN_SIZE + commentLength === length) return offset;
    if (fallback === -1) fallback = offset;
  }
  return fallback;
}

/** Extract and decompress one zip entry, reading sizes from the central directory. */
function extractEntry(buf, view, entry) {
  if (
    entry.compressedSize === ZIP64_SENTINEL_32
    || entry.uncompressedSize === ZIP64_SENTINEL_32
    || entry.localHeaderOffset === ZIP64_SENTINEL_32
  ) {
    throw xlsxError('XLSX_UNSUPPORTED', `ZIP64 entry "${entry.name}" is not supported`);
  }
  if ((entry.flags & FLAG_ENCRYPTED) !== 0) {
    throw xlsxError('XLSX_UNSUPPORTED', `encrypted zip entry "${entry.name}" is not supported`);
  }
  if (entry.uncompressedSize > MAX_ENTRY_SIZE || (entry.method === 0 && entry.compressedSize > MAX_ENTRY_SIZE)) {
    throw xlsxError('XLSX_UNSUPPORTED', `zip entry "${entry.name}" exceeds the ${MAX_ENTRY_SIZE} byte decompression limit`);
  }

  const localOffset = entry.localHeaderOffset;
  if (localOffset + 30 > buf.length) {
    throw xlsxError('XLSX_INVALID', `local header for "${entry.name}" is out of bounds`);
  }
  if (view.getUint32(localOffset, true) !== LOCAL_FILE_SIGNATURE) {
    throw xlsxError('XLSX_INVALID', `invalid local header signature for "${entry.name}"`);
  }
  const nameLength = view.getUint16(localOffset + 26, true);
  const extraLength = view.getUint16(localOffset + 28, true);
  // The local header may carry zero sizes when the writer used a data
  // descriptor (flag bit 3); the central directory sizes are authoritative.
  const dataStart = localOffset + 30 + nameLength + extraLength;
  const dataEnd = dataStart + entry.compressedSize;
  if (dataEnd > buf.length) {
    throw xlsxError('XLSX_INVALID', `data for "${entry.name}" is truncated`);
  }
  const compressed = buf.subarray(dataStart, dataEnd);

  if (entry.method === 0) return Buffer.from(compressed);
  if (entry.method === 8) {
    try {
      return zlib.inflateRawSync(compressed, { maxOutputLength: MAX_ENTRY_SIZE });
    } catch (error) {
      const tooLarge = error instanceof RangeError && (error.code === 'ERR_BUFFER_TOO_LARGE' || /larger than/i.test(error.message));
      if (tooLarge) {
        throw xlsxError('XLSX_UNSUPPORTED', `zip entry "${entry.name}" exceeds the ${MAX_ENTRY_SIZE} byte decompression limit`);
      }
      const reason = error instanceof Error ? error.message : String(error);
      throw xlsxError('XLSX_INVALID', `failed to decompress "${entry.name}": ${reason}`);
    }
  }
  throw xlsxError('XLSX_UNSUPPORTED', `unsupported zip compression method ${entry.method} for "${entry.name}"`);
}

/** Parse the zip central directory and return lookup/extraction helpers. */
function parseZip(buf) {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const eocdOffset = findEndOfCentralDirectory(view, buf.length);
  if (eocdOffset === -1) {
    throw xlsxError('XLSX_INVALID', 'zip end-of-central-directory record was not found');
  }
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirectorySize = view.getUint32(eocdOffset + 12, true);
  const centralDirectoryOffset = view.getUint32(eocdOffset + 16, true);
  if (
    totalEntries === ZIP64_SENTINEL_16
    || centralDirectorySize === ZIP64_SENTINEL_32
    || centralDirectoryOffset === ZIP64_SENTINEL_32
  ) {
    throw xlsxError('XLSX_UNSUPPORTED', 'ZIP64 archives are not supported');
  }
  if (centralDirectoryOffset + centralDirectorySize > buf.length) {
    throw xlsxError('XLSX_INVALID', 'zip central directory is out of bounds');
  }

  const entries = new Map();
  const lowerCaseEntries = new Map();
  let offset = centralDirectoryOffset;
  for (let index = 0; index < totalEntries; index += 1) {
    if (offset + 46 > buf.length) {
      throw xlsxError('XLSX_INVALID', 'zip central directory entry is truncated');
    }
    if (view.getUint32(offset, true) !== CENTRAL_DIRECTORY_SIGNATURE) {
      throw xlsxError('XLSX_INVALID', `invalid central directory signature at offset ${offset}`);
    }
    const flags = view.getUint16(offset + 8, true);
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const uncompressedSize = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const nextOffset = offset + 46 + nameLength + extraLength + commentLength;
    if (nextOffset > buf.length) {
      throw xlsxError('XLSX_INVALID', 'zip central directory entry is truncated');
    }
    const name = buf.subarray(offset + 46, offset + 46 + nameLength).toString('utf8').replace(/^\/+/, '');
    if (name.length > 0) {
      const entry = { name, flags, method, compressedSize, uncompressedSize, localHeaderOffset };
      entries.set(name, entry);
      const lowerName = name.toLowerCase();
      if (!lowerCaseEntries.has(lowerName)) lowerCaseEntries.set(lowerName, entry);
    }
    offset = nextOffset;
  }

  function findEntry(name) {
    return entries.get(name) ?? lowerCaseEntries.get(name.toLowerCase()) ?? null;
  }

  function readEntry(entry) {
    return extractEntry(buf, view, entry);
  }

  return { findEntry, readEntry };
}

/** Read a zip entry as UTF-8 text, or null when the entry does not exist. */
function readZipText(zip, path) {
  const entry = zip.findEntry(path);
  if (entry === null) return null;
  const text = zip.readEntry(entry).toString('utf8');
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

function resolveSharedStrings(zip, relationships) {
  const candidatePaths = [];
  for (const relationship of relationships.values()) {
    if (relationship.type.endsWith('/sharedStrings')) {
      candidatePaths.push(normalizeZipPath('xl', relationship.target));
    }
  }
  candidatePaths.push('xl/sharedStrings.xml');
  for (const path of candidatePaths) {
    const xml = readZipText(zip, path);
    if (xml !== null) return parseSharedStrings(xml);
  }
  return [];
}

function selectSheetIndex(sheets, requested) {
  if (requested === undefined || requested === null) {
    if (sheets.length > 0) return 0;
    throw xlsxError('XLSX_SHEET_NOT_FOUND', 'workbook contains no sheets');
  }
  if (typeof requested === 'number') {
    if (Number.isInteger(requested) && requested >= 0 && requested < sheets.length) return requested;
    throw xlsxError('XLSX_SHEET_NOT_FOUND', `sheet index ${requested} is out of range`);
  }
  if (typeof requested === 'string') {
    const name = requested.trim();
    const index = sheets.findIndex((sheet) => sheet.name === name);
    if (index !== -1) return index;
    // 名称优先：只有不存在同名工作表时，才把纯数字字符串当作 0 起始序号（兼容 CLI / 工具参数传入 "0"）。
    if (/^\d+$/.test(name)) {
      const n = Number(name);
      if (n >= 0 && n < sheets.length) return n;
      throw xlsxError('XLSX_SHEET_NOT_FOUND', `sheet "${name}" was not found, and index ${n} is out of range (workbook has ${sheets.length} sheets)`);
    }
    throw xlsxError('XLSX_SHEET_NOT_FOUND', `sheet named "${requested}" was not found`);
  }
  throw xlsxError('XLSX_SHEET_NOT_FOUND', 'sheet option must be a sheet name or a zero-based index');
}

/** Resolve the worksheet part path via relationships, falling back to sheetN.xml by order. */
function resolveWorksheetPath(zip, sheet, sheetIndex, relationships) {
  const relationship = sheet.relationshipId === undefined ? undefined : relationships.get(sheet.relationshipId);
  if (relationship !== undefined) {
    const candidate = normalizeZipPath('xl', relationship.target);
    if (zip.findEntry(candidate) !== null) return candidate;
  }
  const fallback = `xl/worksheets/sheet${sheetIndex + 1}.xml`;
  if (zip.findEntry(fallback) !== null) return fallback;
  return null;
}

/**
 * 读取 .xlsx 的第一个工作表或指定工作表。
 * @param {Uint8Array|Buffer} buffer
 * @param {{ sheet?: string|number }} [options] 工作表名称，或 0 起始的索引；缺省为第一个工作表
 * @returns {{ sheetNames: string[], sheetName: string, rows: Array<Array<string|number|boolean|null>> }}
 */
export function readXlsx(buffer, options = {}) {
  const buf = toBuffer(buffer);
  if (buf === null) {
    throw xlsxError('XLSX_INVALID', 'xlsx input must be a Buffer or Uint8Array');
  }
  if (isOleCompoundFile(buf)) {
    throw xlsxError('XLSX_UNSUPPORTED', 'encrypted or legacy OLE workbooks are not supported');
  }
  if (!isZipBuffer(buf)) {
    throw xlsxError('XLSX_INVALID', 'input is not a zip/xlsx archive');
  }

  const zip = parseZip(buf);
  const workbookXml = readZipText(zip, 'xl/workbook.xml');
  if (workbookXml === null) {
    throw xlsxError('XLSX_INVALID', 'xl/workbook.xml is missing from the archive');
  }
  const sheets = parseWorkbookSheets(workbookXml);
  const relationshipsXml = readZipText(zip, 'xl/_rels/workbook.xml.rels');
  const relationships = relationshipsXml === null ? new Map() : parseRelationships(relationshipsXml);

  const requested = options === null ? undefined : options.sheet;
  const sheetIndex = selectSheetIndex(sheets, requested);
  const sheet = sheets[sheetIndex];
  const worksheetPath = resolveWorksheetPath(zip, sheet, sheetIndex, relationships);
  if (worksheetPath === null) {
    throw xlsxError('XLSX_INVALID', `worksheet part for sheet "${sheet.name}" is missing from the archive`);
  }
  const worksheetXml = readZipText(zip, worksheetPath) ?? '';
  const sharedStrings = resolveSharedStrings(zip, relationships);
  const rows = parseWorksheetRows(worksheetXml, sharedStrings);

  return {
    sheetNames: sheets.map((item) => item.name),
    sheetName: sheet.name,
    rows,
  };
}
