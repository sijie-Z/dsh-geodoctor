#!/usr/bin/env node
/**
 * GeoDoctor 2.0 命令行入口：
 *   geodoctor inspect <文件>
 *   geodoctor diagnose <文件> [--ref <参考文件> | --anchor <标识:lon,lat>]
 *   geodoctor convert <文件>
 *   geodoctor verify <输出目录|manifest.json>
 */
import { resolve } from 'node:path';
import { analyzeDatasetAsync, toPublicSummary, TOOL_VERSION } from '../src/inspect.js';
import { convertDatasetAsync } from '../src/convert.js';
import { diagnoseCrsAsync } from '../src/diagnose-crs.js';
import { verifyAuditBundle } from '../src/verify.js';
import { cleanInputPath } from '../src/load.js';
import { describeError, GeodoctorError } from '../src/errors.js';
import { renderInspectText, renderConvertText, renderDiagnoseText, renderVerifyText } from '../src/render-text.js';

const HELP = `GeoDoctor 经纬体检官 v${TOOL_VERSION} — 面向地学 AI4S 的空间数据前置核验、逆问题诊断与可复现工作台

用法：
  geodoctor inspect <文件> [选项]          只体检 + 空间科学审计，不写文件
  geodoctor diagnose <文件> [选项]         用参考文件或控制锚点反推坐标系 / 检测混合源
  geodoctor convert <文件> [选项]          体检 + 纠偏 + 生成清洗数据、reproduce.py、manifest 与报告
  geodoctor verify <目录|manifest.json>    校验输出目录与原始文件的 SHA-256 完整性
  geodoctor --version | --help

常用选项：
  --from <crs>           来源坐标系：wgs84 | cgcs2000 | gcj02 | bd09 | epsg3857 | epsg:4528 | epsg:32650
  --to <crs>             目标坐标系（convert，默认 wgs84）
  --lon-col <列>         经度列（列名或 0 起始列序号）
  --lat-col <列>         纬度列（列名或 0 起始列序号）
  --sheet <名称|序号>    Excel 工作表（默认自动跳过无坐标封面页）
  --header | --no-header 首行是否为表头（默认自动判断）
  --header-row <n>       表头所在行（从 1 开始）
  --delimiter <字符>     CSV 分隔符（tab 可写 --delimiter tab）
  --encoding <编码>      utf-8 | gbk | utf-16le（默认自动探测）
  --region <模式>        auto | china | global
  --out <目录>           输出目录（convert 默认 ./geodoctor-out/<文件名>/）
  --dry-run              只预览位移与输出计划，不写文件
  --hypothesis-preview   导出三假设对照图层 hypotheses_compare.geojson（拖进 QGIS 肉眼确认）
  --no-report            只写清洗数据、reproduce.py 与清单，不生成 HTML/Markdown 报告
  --ref <参考文件>       （diagnose）同区域参考文件路径
  --ref-crs <crs>        （diagnose）参考文件坐标系（默认 wgs84）
  --anchor <行或名:lon,lat> （diagnose）控制锚点，可重复传入
  --title <标题>         报告标题
  --json                 以 JSON 输出

支持格式：CSV / TSV / TXT、XLSX、GeoJSON、KML、GPX、Shapefile（.zip）。
`;

const BOOLEAN_FLAGS = new Set([
  'json', 'dry-run', 'hypothesis-preview', 'header', 'no-header', 'help', 'version', 'quiet', 'no-report',
]);
const VALUE_FLAGS = new Set([
  'from', 'to', 'lon-col', 'lat-col', 'sheet', 'delimiter', 'encoding', 'region', 'out', 'title', 'header-row', 'ref', 'ref-crs', 'anchor',
]);

function parseBooleanValue(key, raw) {
  const v = String(raw).trim().toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(v)) return true;
  if (['false', '0', 'no', 'off'].includes(v)) return false;
  throw new GeodoctorError('INVALID_ARGS', `选项 --${key} 的取值应为 true 或 false，收到：${raw}`, '运行 geodoctor --help 查看用法。');
}

function parseAnchorFlag(raw) {
  const s = String(raw ?? '').trim();
  const colonIdx = s.indexOf(':');
  if (colonIdx < 0) {
    throw new GeodoctorError('INVALID_ARGS', `--anchor 格式应为「行号或站点名:经度,纬度」，收到：${raw}`);
  }
  const key = s.slice(0, colonIdx).trim();
  const coords = s.slice(colonIdx + 1).split(/[,，\s]+/).filter(Boolean);
  if (coords.length < 2) {
    throw new GeodoctorError('INVALID_ARGS', `--anchor 缺少经纬度：${raw}`);
  }
  const refLon = Number(coords[0]);
  const refLat = Number(coords[1]);
  if (!Number.isFinite(refLon) || !Number.isFinite(refLat)) {
    throw new GeodoctorError('INVALID_ARGS', `--anchor 经纬度必须是数字：${raw}`);
  }
  if (/^\d+$/.test(key)) return { row: Number(key), refLon, refLat };
  return { label: key, refLon, refLat };
}

function parseArgv(argv) {
  let command = '';
  let rest = argv;
  if (argv.length > 0 && !argv[0].startsWith('-')) {
    command = argv[0];
    rest = argv.slice(1);
  }
  const positionals = [];
  const flags = {};
  const anchors = [];
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (token === '--') {
      positionals.push(...rest.slice(i + 1));
      break;
    }
    if (token === '-h') {
      flags.help = true;
      continue;
    }
    if (token === '-v') {
      flags.version = true;
      continue;
    }
    if (token.startsWith('-')) {
      if (!token.startsWith('--')) {
        throw new GeodoctorError('INVALID_ARGS', `未知选项 ${token}。`, '只支持 -h / -v 与 --long 形式；运行 geodoctor --help 查看用法。');
      }
      const eq = token.indexOf('=');
      let key;
      let value;
      if (eq >= 0) {
        key = token.slice(2, eq);
        if (!BOOLEAN_FLAGS.has(key) && !VALUE_FLAGS.has(key)) {
          throw new GeodoctorError('INVALID_ARGS', `未知选项 --${key}。`, '运行 geodoctor --help 查看可用选项。');
        }
        value = BOOLEAN_FLAGS.has(key) ? parseBooleanValue(key, token.slice(eq + 1)) : token.slice(eq + 1);
      } else {
        key = token.slice(2);
        if (BOOLEAN_FLAGS.has(key)) {
          value = true;
        } else if (VALUE_FLAGS.has(key)) {
          value = rest[i + 1];
          i += 1;
          if (value === undefined || (typeof value === 'string' && value.startsWith('--'))) {
            throw new GeodoctorError('INVALID_ARGS', `选项 --${key} 缺少取值。`, '运行 geodoctor --help 查看用法。');
          }
        } else {
          throw new GeodoctorError('INVALID_ARGS', `未知选项 --${key}。`, '运行 geodoctor --help 查看可用选项。');
        }
      }
      if (key === 'anchor') anchors.push(value);
      else flags[key] = value;
      continue;
    }
    positionals.push(token);
  }
  if (anchors.length > 0) flags.anchors = anchors;
  return { command, positionals, flags };
}

function buildOptions(flags) {
  const options = {};
  if (flags.from !== undefined) options.from = flags.from;
  if (flags.to !== undefined) options.to = flags.to;
  if (flags['lon-col'] !== undefined) options.lonColumn = flags['lon-col'];
  if (flags['lat-col'] !== undefined) options.latColumn = flags['lat-col'];
  if (flags.sheet !== undefined) options.sheet = String(flags.sheet).trim();
  if (flags.header === true) options.header = true;
  if (flags['no-header'] === true) options.header = false;
  if (flags['header-row'] !== undefined) {
    const n = Number(flags['header-row']);
    if (!Number.isInteger(n) || n < 1) {
      throw new GeodoctorError('INVALID_ARGS', `--header-row 必须是从 1 开始的整数，收到：${flags['header-row']}`);
    }
    options.headerRow = n;
  }
  if (flags.delimiter !== undefined) {
    const raw = String(flags.delimiter);
    options.delimiter = raw === 'tab' || raw === '\\t' ? '\t' : raw;
  }
  if (flags.encoding !== undefined) options.encoding = flags.encoding;
  if (flags.region !== undefined) {
    if (!['auto', 'china', 'global'].includes(flags.region)) {
      throw new GeodoctorError('INVALID_ARGS', `--region 只能是 auto、china 或 global，收到：${flags.region}`);
    }
    options.region = flags.region;
  }
  if (flags.out !== undefined) {
    const rawOut = String(flags.out).trim();
    if (rawOut !== '') options.outDir = resolve(process.cwd(), rawOut);
  }
  if (flags.title !== undefined) options.title = flags.title;
  if (flags['dry-run'] === true) options.dryRun = true;
  if (flags['hypothesis-preview'] === true) options.hypothesisPreview = true;
  if (flags['no-report'] === true) options.writeReport = false;
  options.cwd = process.cwd();
  return options;
}

function requireFile(positionals) {
  if (positionals.length === 0) {
    throw new GeodoctorError('INVALID_ARGS', '缺少数据文件路径。', '用法：geodoctor inspect <文件> | diagnose <文件> | convert <文件> | verify <目录>；详见 geodoctor --help。');
  }
  if (positionals.length > 1) {
    throw new GeodoctorError('INVALID_ARGS', `一次只能处理一个文件，收到多个参数：${positionals.slice(1).join('、')}。`, '请逐个文件运行，或检查是否漏写了选项名。');
  }
  return resolve(process.cwd(), cleanInputPath(positionals[0]));
}

async function main(argv) {
  const { command, positionals, flags } = parseArgv(argv);
  if (flags.version === true || command === 'version') {
    process.stdout.write(`${TOOL_VERSION}\n`);
    return 0;
  }
  if (command === '' || command === 'help' || flags.help === true) {
    if (command === '' && flags.help !== true && positionals.length > 0) {
      throw new GeodoctorError('INVALID_ARGS', `缺少命令（收到参数：${positionals[0]}）。`, '可用命令：inspect、diagnose、convert、verify、help、version。');
    }
    process.stdout.write(HELP);
    return 0;
  }
  if (command === 'verify') {
    const targetPath = requireFile(positionals);
    const result = verifyAuditBundle(targetPath);
    if (flags.json) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    else process.stdout.write(`${renderVerifyText(result)}\n`);
    return result.ok ? 0 : 1;
  }
  if (command === 'diagnose') {
    const filePath = requireFile(positionals);
    const options = buildOptions(flags);
    if (flags.ref !== undefined) options.referencePath = resolve(process.cwd(), cleanInputPath(flags.ref));
    if (flags['ref-crs'] !== undefined) options.referenceCrs = flags['ref-crs'];
    if (Array.isArray(flags.anchors) && flags.anchors.length > 0) {
      options.anchors = flags.anchors.map(parseAnchorFlag);
    }
    const result = await diagnoseCrsAsync(filePath, options);
    if (flags.json) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    else process.stdout.write(`${renderDiagnoseText(result)}\n`);
    return 0;
  }
  if (command === 'inspect' || command === 'convert') {
    const filePath = requireFile(positionals);
    const options = buildOptions(flags);
    if (command === 'inspect') {
      const analysis = await analyzeDatasetAsync(filePath, options);
      const summary = toPublicSummary(analysis, { maxIssues: flags.json ? 500 : 200 });
      if (flags.json) process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
      else process.stdout.write(`${renderInspectText(summary)}\n`);
      return 0;
    }
    const result = await convertDatasetAsync(filePath, options);
    if (flags.json) {
      const { manifest: _manifest, ...rest } = result;
      process.stdout.write(`${JSON.stringify(rest, null, 2)}\n`);
    } else {
      process.stdout.write(`${renderConvertText(result)}\n`);
    }
    return 0;
  }
  throw new GeodoctorError('UNKNOWN_COMMAND', `未知命令：${command}`, '可用命令：inspect、diagnose、convert、verify、help、version。');
}

try {
  const code = await main(process.argv.slice(2));
  process.exitCode = code;
} catch (error) {
  process.stderr.write(`${describeError(error)}\n`);
  process.exitCode = 1;
}
