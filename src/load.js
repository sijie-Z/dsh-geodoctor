/**
 * 数据源装载：按扩展名/内容分发到 CSV、XLSX、GeoJSON，并做列识别与参数覆盖。
 */
import { readFileSync, statSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { createHash } from 'node:crypto';
import { GeodoctorError } from './errors.js';
import { decodeText, parseCsv } from './csv.js';
import { isZipBuffer, readXlsx } from './xlsx.js';
import { detectColumns, normalizeHeader } from './columns.js';
import { normalizeCrsName, extractCrsHintFromText } from './crs.js';
import { detectGeoJsonCrs, summarizeGeoJson } from './geojson.js';
import { parseCombinedCoord } from './parse.js';
import { parseKmlOrGpx } from './adapters/kml-gpx.js';
import { parseShapefileZip } from './adapters/shapefile.js';

/** 剥离 Windows 拖拽路径自带的首尾引号与不可见空白字符。 */
export function cleanInputPath(rawPath) {
  let s = String(rawPath ?? '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

/** 计算 Buffer 的 SHA-256（小写十六进制）。 */
export function sha256Hex(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

/**
 * 判断数据格式。
 * @param {string} filePath
 * @param {Uint8Array} buffer
 * @returns {'csv'|'xlsx'|'geojson'}
 */
export function detectFormat(filePath, buffer) {
  const ext = extname(filePath).toLowerCase();
  if (ext === '.xls') {
    throw new GeodoctorError('XLS_LEGACY_UNSUPPORTED', '暂不支持旧版 .xls 二进制格式。', '请在 Excel/WPS 中「另存为 .xlsx 或 .csv」后重试。');
  }
  if (ext === '.xlsx' || ext === '.xlsm') return 'xlsx';
  if (ext === '.zip') return 'shapefile';
  if (ext === '.kml') return 'kml';
  if (ext === '.gpx') return 'gpx';
  if (['.csv', '.tsv', '.txt'].includes(ext)) return 'csv';
  if (['.geojson', '.json'].includes(ext)) return 'geojson';
  if (buffer.length >= 2 && isZipBuffer(buffer)) return 'xlsx';
  const head = Buffer.from(buffer.subarray(0, 1024)).toString('utf8').trimStart();
  if (head.startsWith('{') || head.startsWith('[')) return 'geojson';
  if (head.startsWith('<')) {
    if (/<gpx[\s>]/i.test(head)) return 'gpx';
    if (/<kml[\s>]/i.test(head)) return 'kml';
  }
  return 'csv';
}

function resolveColumnOverride(override, headers) {
  const trimmed = String(override).trim();
  if (trimmed === '') return null;
  const byName = headers.findIndex((h) => String(h).trim() === trimmed);
  if (byName >= 0) return byName;
  const norm = normalizeHeader(trimmed);
  const byNorm = headers.findIndex((h) => normalizeHeader(h) === norm);
  if (byNorm >= 0) return byNorm;
  if (/^\d+$/.test(trimmed)) {
    const idx = Number(trimmed);
    if (idx >= 0 && idx < headers.length) return idx;
  }
  return null;
}

function looksNumericCell(cell) {
  const s = String(cell ?? '').trim();
  if (s === '') return false;
  return /^[+-]?(\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s);
}

function resolveOptions(options, headers) {
  const resolved = {};
  if (options.lonColumn !== undefined && options.lonColumn !== null && options.lonColumn !== '') {
    const idx = resolveColumnOverride(options.lonColumn, headers);
    if (idx === null) {
      throw new GeodoctorError(
        'COLUMN_NOT_FOUND',
        `找不到经度列「${options.lonColumn}」。`,
        `可用列：${headers.map((h, i) => `${i}:${h}`).join('，')}`,
      );
    }
    resolved.lonIndex = idx;
    resolved.lonSource = 'user';
  }
  if (options.latColumn !== undefined && options.latColumn !== null && options.latColumn !== '') {
    const idx = resolveColumnOverride(options.latColumn, headers);
    if (idx === null) {
      throw new GeodoctorError(
        'COLUMN_NOT_FOUND',
        `找不到纬度列「${options.latColumn}」。`,
        `可用列：${headers.map((h, i) => `${i}:${h}`).join('，')}`,
      );
    }
    resolved.latIndex = idx;
    resolved.latSource = 'user';
  }
  return resolved;
}

function sniffCombinedColumn(rows, headers, skipIndices = new Set()) {
  const sample = rows.slice(0, 30);
  let best = null;
  for (let colIdx = 0; colIdx < headers.length; colIdx += 1) {
    if (skipIndices.has(colIdx)) continue;
    let nonEmpty = 0;
    let pairCount = 0;
    for (const cells of sample) {
      const raw = String(cells[colIdx] ?? '').trim();
      if (raw === '') continue;
      nonEmpty += 1;
      if (parseCombinedCoord(raw).kind === 'pair') pairCount += 1;
    }
    if (nonEmpty === 0) continue;
    const ratio = pairCount / nonEmpty;
    if (ratio >= 0.6 && (!best || pairCount > best.pairCount || (pairCount === best.pairCount && ratio > best.ratio))) {
      best = { colIdx, pairCount, ratio };
    }
  }
  return best ? best.colIdx : null;
}

/**
 * 读取数据源（CSV / XLSX / GeoJSON），返回统一的 dataset 结构。
 * @param {string} filePath
 * @param {{ sheet?: string|number, header?: boolean, delimiter?: string, encoding?: string, lonColumn?: string|number, latColumn?: string|number, from?: string }} [options]
 */
export function loadSource(rawFilePath, options = {}) {
  const filePath = cleanInputPath(rawFilePath);
  if (!filePath || typeof filePath !== 'string') {
    throw new GeodoctorError('INVALID_INPUT', '请提供数据文件路径。');
  }
  let stat;
  try {
    stat = statSync(filePath);
  } catch {
    throw new GeodoctorError('FILE_NOT_FOUND', `找不到文件：${filePath}`, '请检查路径是否正确（相对路径以当前工作目录为准）。');
  }
  if (!stat.isFile()) throw new GeodoctorError('FILE_NOT_FOUND', `不是文件：${filePath}`);

  const buffer = readFileSync(filePath);
  if (buffer.length === 0) throw new GeodoctorError('EMPTY_FILE', `文件为空：${filePath}`);

  let explicitFrom = null;
  if (options.from !== undefined && options.from !== null && String(options.from).trim() !== '') {
    explicitFrom = normalizeCrsName(options.from);
    if (!explicitFrom) {
      throw new GeodoctorError(
        'INVALID_CRS',
        `无法识别的坐标系：${options.from}`,
        '支持 wgs84、cgcs2000、gcj02、bd09、epsg3857，以及 CGCS2000 3°/6° 高斯-克吕格（如 EPSG:4527）和 WGS84 UTM（如 EPSG:32650）。',
      );
    }
  }

  const format = detectFormat(filePath, buffer);
  if (format === 'shapefile') {
    throw new GeodoctorError(
      'ASYNC_REQUIRED',
      'Shapefile（.zip）需要使用异步入口 loadSourceAsync / analyzeDatasetAsync。',
      '在 DSH 插件或 CLI 中会自动走异步管线。',
    );
  }
  const base = {
    inputPath: filePath,
    fileName: basename(filePath),
    format,
    bytes: buffer.length,
    sha256: sha256Hex(buffer),
    explicitFrom,
  };

  if (format === 'geojson') {
    let obj;
    try {
      obj = JSON.parse(decodeText(buffer, { encoding: options.encoding }).text);
    } catch (error) {
      if (error instanceof GeodoctorError) throw error;
      throw new GeodoctorError('GEOJSON_INVALID', `GeoJSON 解析失败：${error instanceof Error ? error.message : String(error)}`);
    }
    const geoInfo = summarizeGeoJson(obj);
    const declared = detectGeoJsonCrs(obj);
    return { ...base, kind: 'geojson', geo: obj, geoInfo, declaredCrs: declared };
  }

  if (format === 'kml' || format === 'gpx') {
    const text = decodeText(buffer, { encoding: options.encoding }).text;
    const obj = parseKmlOrGpx(text, format);
    const geoInfo = summarizeGeoJson(obj);
    const declared = { crs: 'wgs84', raw: null, unsupported: null, formatDefault: format.toUpperCase() };
    return { ...base, kind: 'geojson', geo: obj, geoInfo, declaredCrs: declared };
  }

  if (format === 'xlsx') {
    const hasExplicitSheet = options.sheet !== undefined && options.sheet !== null && String(options.sheet).trim() !== '';
    let xlsx;
    try {
      xlsx = readXlsx(buffer, { sheet: options.sheet });
    } catch (error) {
      if (error && typeof error === 'object' && typeof error.code === 'string' && error.code.startsWith('XLSX_')) {
        throw new GeodoctorError(error.code, error.message, '请确认文件是未加密的 .xlsx 工作簿；旧版 .xls 请先另存为 .xlsx 或 .csv。');
      }
      throw error;
    }
    const matrix = xlsx.rows.map((row) => row.map((cell) => (cell === null || cell === undefined ? '' : String(cell))));
    try {
      return buildTableDataset(base, matrix, { ...options, encoding: 'xlsx', sheetName: xlsx.sheetName, sheetNames: xlsx.sheetNames });
    } catch (error) {
      if (
        !hasExplicitSheet &&
        error instanceof GeodoctorError &&
        (error.code === 'EMPTY_FILE' || error.code === 'NO_POINT_COLUMNS') &&
        xlsx.sheetNames.length > 1
      ) {
        const candidates = [];
        const skippedSheets = [xlsx.sheetName];
        for (let idx = 0; idx < xlsx.sheetNames.length; idx += 1) {
          const name = xlsx.sheetNames[idx];
          if (name === xlsx.sheetName) continue;
          try {
            const alt = readXlsx(buffer, { sheet: name });
            const altMatrix = alt.rows.map((row) => row.map((cell) => (cell === null || cell === undefined ? '' : String(cell))));
            const ds = buildTableDataset(base, altMatrix, {
              ...options,
              encoding: 'xlsx',
              sheetName: alt.sheetName,
              sheetNames: alt.sheetNames,
            });
            candidates.push({ index: idx, name: alt.sheetName, dataset: ds });
          } catch {
            skippedSheets.push(name);
          }
        }
        if (candidates.length === 1) {
          const picked = candidates[0].dataset;
          picked.sheetAutoSelected = true;
          picked.skippedSheets = skippedSheets;
          picked.columns.notes.push(
            `第一个工作表「${xlsx.sheetName}」未识别出坐标列，已自动切换到工作表「${picked.sheetName}」。`,
          );
          return picked;
        }
        if (candidates.length > 1) {
          const summary = candidates
            .map((c) => `${c.index}:${c.name}（${c.dataset.columns.lonName} / ${c.dataset.columns.latName}）`)
            .join('、');
          throw new GeodoctorError(
            'MULTI_SHEET_AMBIGUOUS',
            `工作簿中有多个工作表都包含坐标列：${summary}。`,
            `请通过 sheet 参数指定要体检的工作表（如 sheet: "${candidates[0].name}"）。`,
          );
        }
      }
      if (error instanceof GeodoctorError && (error.code === 'EMPTY_FILE' || error.code === 'NO_POINT_COLUMNS') && xlsx.sheetNames.length > 1) {
        const list = xlsx.sheetNames.map((name, i) => `${i}:${name}`).join('、');
        error.hint = `${error.hint ? `${error.hint} ` : ''}该工作簿包含多个工作表（${list}），可用 sheet 参数指定要读取的工作表。`;
      }
      throw error;
    }
  }

  const decoded = decodeText(buffer, { encoding: options.encoding });
  const parsed = parseCsv(decoded.text, { delimiter: normalizeDelimiterOption(options.delimiter) });
  return buildTableDataset(base, parsed.rows, { ...options, encoding: decoded.encoding, delimiter: parsed.delimiter, rowLines: parsed.rowLines });
}

/**
 * 异步装载数据源（完整支持 .zip 打包 Shapefile，其余格式直接复用同步 loadSource）。
 * @param {string} rawFilePath
 * @param {object} [options]
 */
export async function loadSourceAsync(rawFilePath, options = {}) {
  const filePath = cleanInputPath(rawFilePath);
  if (!filePath || typeof filePath !== 'string') {
    throw new GeodoctorError('INVALID_INPUT', '请提供数据文件路径。');
  }
  let stat;
  try {
    stat = statSync(filePath);
  } catch {
    throw new GeodoctorError('FILE_NOT_FOUND', `找不到文件：${filePath}`, '请检查路径是否正确（相对路径以当前工作目录为准）。');
  }
  if (!stat.isFile()) throw new GeodoctorError('FILE_NOT_FOUND', `不是文件：${filePath}`);
  const buffer = readFileSync(filePath);
  if (buffer.length === 0) throw new GeodoctorError('EMPTY_FILE', `文件为空：${filePath}`);

  const format = detectFormat(filePath, buffer);
  if (format !== 'shapefile') {
    return loadSource(filePath, options);
  }

  let explicitFrom = null;
  if (options.from !== undefined && options.from !== null && String(options.from).trim() !== '') {
    explicitFrom = normalizeCrsName(options.from);
    if (!explicitFrom) {
      throw new GeodoctorError(
        'INVALID_CRS',
        `无法识别的坐标系：${options.from}`,
        '支持 wgs84、cgcs2000、gcj02、bd09、epsg3857，以及 CGCS2000 高斯-克吕格 / WGS84 UTM EPSG 代码。',
      );
    }
  }
  const { geo, declaredCrs, layerCount } = await parseShapefileZip(buffer);
  const geoInfo = summarizeGeoJson(geo);
  return {
    inputPath: filePath,
    fileName: basename(filePath),
    format: 'shapefile',
    bytes: buffer.length,
    sha256: sha256Hex(buffer),
    explicitFrom,
    kind: 'geojson',
    geo,
    geoInfo,
    declaredCrs,
    layerCount,
  };
}

/** 统一分隔符写法：'tab' / '\\t' -> 制表符；空值 -> 自动嗅探。 */
function normalizeDelimiterOption(value) {
  if (value === undefined || value === null) return undefined;
  const s = String(value);
  if (s.trim() === '') return undefined;
  if (s.toLowerCase() === 'tab' || s === '\\t') return '\t';
  return s;
}

function buildTableDataset(base, matrix, options) {
  if (matrix.length === 0) throw new GeodoctorError('EMPTY_FILE', '文件里没有任何数据行。');

  const firstRow = matrix[0].map((cell) => String(cell ?? '').trim());
  const firstRowNumeric = firstRow.filter((c) => c !== '').every(looksNumericCell);

  // 显式指定表头所在行（从 1 开始）：用于上方有标题行、或两行表头（名称行 + 单位行）的表格。
  let headerRowNumber = null;
  if (options.headerRow !== undefined && options.headerRow !== null && options.headerRow !== '') {
    const n = Number(options.headerRow);
    if (!Number.isInteger(n) || n < 1) {
      throw new GeodoctorError('INVALID_HEADER_ROW', `headerRow 必须是从 1 开始的整数，收到：${options.headerRow}`);
    }
    if (n > matrix.length) {
      throw new GeodoctorError('INVALID_HEADER_ROW', `headerRow=${n} 超出了文件行数（共 ${matrix.length} 行）。`);
    }
    headerRowNumber = n;
  }

  let headerless;
  let headers;
  let dataRows;
  let dataStartIndex;
  if (headerRowNumber !== null) {
    headerless = false;
    const headerCells = matrix[headerRowNumber - 1].map((cell) => String(cell ?? '').trim());
    dataRows = matrix.slice(headerRowNumber);
    const maxWidth = dataRows.reduce((max, r) => Math.max(max, r.length), headerCells.length);
    headers = Array.from({ length: maxWidth }, (_, i) => headerCells[i] ?? '');
    if (headers.every((h) => h === '')) headers = Array.from({ length: maxWidth }, (_, i) => `列${i + 1}`);
    dataStartIndex = headerRowNumber;
  } else {
    headerless = options.header === false || (options.header !== true && firstRowNumeric && firstRow.some((c) => c !== ''));
    if (headerless) {
      const maxWidth = matrix.reduce((max, r) => Math.max(max, r.length), 0);
      headers = Array.from({ length: maxWidth }, (_, i) => `列${i + 1}`);
      dataRows = matrix;
      dataStartIndex = 0;
    } else {
      headers = firstRow.length > 0 ? firstRow : ['列1'];
      dataRows = matrix.slice(1);
      dataStartIndex = 1;
    }
  }
  const width = headers.length;
  // 物理行号：CSV 由 parseCsv 记录每条记录起始行（空行、引号内换行都不会让行号错位）；
  // XLSX 的 matrix 已按工作表行号对齐（缺失行以空数组占位），直接 1 起始即可。
  const lineNumbers =
    Array.isArray(options.rowLines) && options.rowLines.length === matrix.length
      ? options.rowLines
      : matrix.map((_, idx) => idx + 1);
  const rows = [];
  const rowNumbers = [];
  dataRows.forEach((r, idx) => {
    const cells = r.slice(0, width).map((cell) => String(cell ?? ''));
    while (cells.length < width) cells.push('');
    if (!cells.some((cell) => cell.trim() !== '')) return;
    rows.push(cells);
    // 行号按原始文件计算：跳过空行不能让后续行号前移。
    rowNumbers.push(lineNumbers[dataStartIndex + idx] ?? dataStartIndex + idx + 1);
  });
  if (rows.length === 0) throw new GeodoctorError('EMPTY_FILE', '文件里只有表头，没有任何数据行。');

  let detected;
  if (headerless) {
    detected = {
      lonIndex: null,
      latIndex: null,
      lonName: null,
      latName: null,
      lonSource: 'none',
      latSource: 'none',
      crsColumnIndex: null,
      crsColumnName: null,
      labelIndex: null,
      labelName: null,
      combinedIndex: null,
      combinedName: null,
      headerCrs: null,
      notes: [],
    };
    if (width === 2) {
      detected.lonIndex = 0;
      detected.latIndex = 1;
      detected.lonSource = 'positional';
      detected.latSource = 'positional';
      detected.lonName = headers[0];
      detected.latName = headers[1];
      detected.notes.push('未检测到表头，按前两列依次为经度、纬度处理；如不对请用 lonColumn / latColumn 指定列序号。');
    }
  } else {
    detected = detectColumns(headers);
  }

  const overrides = resolveOptions(options, headers);
  let lonIndex = overrides.lonIndex ?? detected.lonIndex;
  let latIndex = overrides.latIndex ?? detected.latIndex;
  let lonSource = overrides.lonSource ?? detected.lonSource;
  let latSource = overrides.latSource ?? detected.latSource;
  let combinedSplit = false;
  let combinedPairs = null;
  let combinedSplitCount = 0;
  let combinedSridHint = null;

  // 若无独立经纬列且用户未手动覆盖，优先尝试已识别的合并坐标列；若表头未命中，则按单元格内容兜底嗅探。
  let sniffedByContent = false;
  if ((lonIndex === null || latIndex === null) && overrides.lonIndex === undefined && overrides.latIndex === undefined) {
    let colIdx = detected.combinedIndex;
    if (colIdx === null) {
      const skip = new Set();
      if (detected.crsColumnIndex !== null) skip.add(detected.crsColumnIndex);
      colIdx = sniffCombinedColumn(rows, headers, skip);
      if (colIdx !== null) sniffedByContent = true;
    }
    if (colIdx !== null) {
      const colName = detected.combinedName ?? headers[colIdx];
      const parsedPairs = rows.map((cells) => parseCombinedCoord(cells[colIdx]));
      const hitCount = parsedPairs.filter((p) => p.kind === 'pair').length;
      if (hitCount > 0) {
        combinedSplit = true;
        combinedSplitCount = hitCount;
        detected.combinedIndex = colIdx;
        detected.combinedName = colName;
        combinedPairs = {
          columnName: colName,
          lonCells: parsedPairs.map((p) => (p.kind === 'pair' ? p.lonRaw : p.kind === 'empty' ? '' : p.lonRaw)),
          latCells: parsedPairs.map((p) => (p.kind === 'pair' ? p.latRaw : '')),
        };
        lonIndex = colIdx;
        latIndex = colIdx;
        lonSource = 'combined';
        latSource = 'combined';
        detected.notes.push(
          sniffedByContent
            ? `基于单元格内容自动识别并拆解合并坐标列「${colName}」（成功拆分 ${hitCount}/${rows.length} 行，原始列保留不变）。`
            : `自动拆解合并坐标列「${colName}」（成功拆分 ${hitCount}/${rows.length} 行，原始列保留不变）。`,
        );
        // 若 EWKT 含一致的 SRID 声明，提取为线索
        const srids = [...new Set(parsedPairs.map((p) => p.srid).filter(Boolean))];
        if (srids.length === 1) {
          const sridCrs = normalizeCrsName(`EPSG:${srids[0]}`);
          if (sridCrs) combinedSridHint = { crs: sridCrs, evidence: `EWKT SRID=${srids[0]}`, source: 'ewkt' };
        }
      }
    }
  }

  if (lonIndex === null || latIndex === null) {
    const combined = detected.combinedIndex !== null ? `检测到合并坐标列「${detected.combinedName}」，但未能自动拆出有效坐标，请检查格式或拆成经度、纬度两列。` : '';
    // 常见科研表格：第 1 行是大标题、第 2 行才是列名（或第 2 行是单位行）。给出针对性的提示。
    let twoRowHint = '';
    if (!headerless && dataRows.length > 0) {
      const nextRow = dataRows[0].slice(0, width).map((cell) => String(cell ?? '').trim());
      if (nextRow.some((c) => c !== '')) {
        const nextDetected = detectColumns(nextRow);
        if (nextDetected.lonIndex !== null && nextDetected.latIndex !== null) {
          const nextRowNumber = lineNumbers[dataStartIndex] ?? dataStartIndex + 1;
          twoRowHint = `第 ${nextRowNumber} 行看起来也是表头/单位行（检测到「${nextRow[nextDetected.lonIndex]}」「${nextRow[nextDetected.latIndex]}」）。请把多行表头合并成一行，或用 headerRow 指定表头所在行（例如 headerRow: ${dataStartIndex + 1}）。`;
        }
      }
    }
    throw new GeodoctorError(
      'NO_POINT_COLUMNS',
      `没能识别出经度、纬度列。${combined}`,
      `可用列：${headers.map((h, i) => `${i}:${h}`).join('，')}。请用 lonColumn / latColumn 指定列名或 0 起始的列序号。${twoRowHint ? ` ${twoRowHint}` : ''}`,
    );
  }
  if (!combinedSplit && lonIndex === latIndex) {
    throw new GeodoctorError('NO_POINT_COLUMNS', '经度列与纬度列指向了同一列，请用 lonColumn / latColumn 分别指定。');
  }

  let perRowCrs = null;
  const crsUnrecognizedValues = new Set();
  if (detected.crsColumnIndex !== null) {
    perRowCrs = rows.map((cells) => {
      const cellValue = String(cells[detected.crsColumnIndex] ?? '').trim();
      if (cellValue === '') return null;
      const crs = normalizeCrsName(cellValue);
      if (!crs) crsUnrecognizedValues.add(cellValue);
      return crs;
    });
  }

  const fileHint = extractCrsHintFromText(base.fileName.replace(/\.[^.]+$/, ''));
  let fromHint = null;
  if (detected.headerCrs && fileHint && detected.headerCrs.crs !== fileHint.crs) {
    // 两个线索互相矛盾时不擅自选一个，交给用户显式确认（needs_confirmation）。
    detected.notes.push(`表头线索（${detected.headerCrs.crs}）与文件名线索（${fileHint.crs}）不一致，无法自动判断来源坐标系，请用 from 显式指定。`);
  } else if (combinedSridHint) {
    fromHint = combinedSridHint;
  } else if (detected.headerCrs) {
    fromHint = { ...detected.headerCrs, source: 'header' };
  } else if (fileHint) {
    fromHint = { crs: fileHint.crs, evidence: `文件名含「${fileHint.evidence}」`, source: 'filename' };
  }

  return {
    ...base,
    kind: 'table',
    headers,
    rows,
    rowNumbers,
    headerless,
    encoding: options.encoding ?? null,
    delimiter: options.delimiter ?? null,
    sheetName: options.sheetName ?? null,
    sheetNames: options.sheetNames ?? null,
    sheetAutoSelected: false,
    skippedSheets: null,
    combinedPairs,
    columns: {
      lonIndex,
      latIndex,
      lonName: combinedSplit ? `${detected.combinedName}（经度）` : headers[lonIndex],
      latName: combinedSplit ? `${detected.combinedName}（纬度）` : headers[latIndex],
      lonSource,
      latSource,
      crsColumnIndex: detected.crsColumnIndex,
      crsColumnName: detected.crsColumnName,
      labelIndex: detected.labelIndex,
      labelName: detected.labelName,
      combinedIndex: detected.combinedIndex,
      combinedName: detected.combinedName,
      combinedSplit,
      combinedSplitCount,
      headerCrs: detected.headerCrs,
      notes: [...detected.notes],
    },
    perRowCrs,
    crsUnrecognizedValues: [...crsUnrecognizedValues],
    fromHint,
  };
}
