/**
 * GeoDoctor（经纬体检官）— DeepSeek Harness 插件入口。
 *
 * 暴露两个模型可调用的工具（geodoctor_inspect / geodoctor_convert）与一个随包技能（geodoctor）。
 * 所有数值计算由本地确定性内核完成，模型只负责提问、解释与编排。
 *
 * @module dsh-geodoctor
 */
import { basename, isAbsolute, resolve } from 'node:path';
import { defineTool } from '@deepseek-ai/dsh-tools';
import Schema from '@deepseek-ai/schemastery';
import { analyzeDataset, toPublicSummary, TOOL_VERSION } from './src/inspect.js';
import { convertDataset } from './src/convert.js';
import { CRS_IDS } from './src/crs.js';
import { renderInspectText, renderConvertText } from './src/render-text.js';
import { GeodoctorSkillProvider, PROVIDER_NAME, GEODOCTOR_SKILL_NAME } from './src/skill-provider.js';

/** 插件名（Cordis Loader 诊断用）。 */
export const name = 'geodoctor';

/** 依赖 tools 服务；skills 服务用于发布随包技能。 */
export const inject = ['tools', 'skills'];

/** 插件配置（可在 profile 的 cordis.patch.yml 中按 id: geodoctor 覆盖）。 */
export const Config = Schema.object({
  defaultOutputCrs: Schema.union([...CRS_IDS]).default('wgs84').description('geodoctor_convert 未指定 to 时使用的目标坐标系。'),
  outputDirName: Schema.string().default('geodoctor-out').description('未指定 outDir 时，相对当前工作目录的输出目录名。'),
  maxIssuesInResult: Schema.number().min(1).max(500).default(60).description('geodoctor_inspect 返回给模型的问题条数上限。'),
});

const DEFAULTS = Object.freeze({ defaultOutputCrs: 'wgs84', outputDirName: 'geodoctor-out', maxIssuesInResult: 60 });

const nullableString = { oneOf: [{ type: 'string' }, { type: 'null' }] };
const nullableNumber = { oneOf: [{ type: 'number' }, { type: 'null' }] };

const INSPECT_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    verdict: { type: 'string', enum: ['ready', 'needs_confirmation', 'blocked'], required: true },
    input: { type: 'object', additionalProperties: true, required: true },
    mapping: { type: 'object', additionalProperties: true, required: true },
    crs: { type: 'object', additionalProperties: true, required: true },
    stats: { type: 'object', additionalProperties: true, required: true },
    issueCounts: { type: 'object', additionalProperties: true, required: true },
    issueTotal: { type: 'number', required: true },
    issues: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
    issuesTruncated: { type: 'boolean', required: true },
    excludedRows: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
    excludedRowsTruncated: { type: 'boolean', required: true },
    nextSteps: { type: 'array', required: true, items: { type: 'string' } },
  },
};

const CONVERT_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    dryRun: { type: 'boolean', required: true },
    verdict: { type: 'string', required: true },
    from: { ...nullableString, required: true },
    to: { type: 'string', required: true },
    outDir: { type: 'string', required: true },
    stats: { type: 'object', additionalProperties: true, required: true },
    shift: {
      type: 'object',
      additionalProperties: false,
      required: true,
      properties: {
        meanMeters: { type: 'number', required: true },
        maxMeters: { type: 'number', required: true },
        convertedRows: { type: 'number', required: true },
      },
    },
    excluded: {
      type: 'array',
      required: true,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          row: { type: 'number', required: true },
          codes: { type: 'array', required: true, items: { type: 'string' } },
        },
      },
    },
    excludedRowsTruncated: { type: 'boolean', required: true },
    outputs: {
      type: 'array',
      required: true,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          kind: { type: 'string', required: true },
          path: { type: 'string', required: true },
          written: { type: 'boolean', required: true },
          bytes: { ...nullableNumber, required: true },
          sha256: { ...nullableString, required: true },
        },
      },
    },
    reportPath: { ...nullableString, required: true },
    manifestPath: { ...nullableString, required: true },
    methodText: { type: 'string', required: true },
    warnings: { type: 'array', required: true, items: { type: 'string' } },
  },
};

function resolveCwd(exec) {
  return exec?.agent?.session?.header?.cwd ?? process.cwd();
}

function resolveFromCwd(inputPath, cwd) {
  const raw = String(inputPath ?? '').trim();
  return isAbsolute(raw) ? raw : resolve(cwd, raw);
}

function throwIfAborted(exec) {
  if (exec?.signal?.aborted) {
    const error = new Error('GeoDoctor 调用已取消');
    error.name = 'AbortError';
    throw error;
  }
}

/**
 * 安装插件：注册两个工具与随包技能。
 * @param {any} ctx Cordis 插件上下文
 * @param {Partial<typeof DEFAULTS>} [config]
 */
export function apply(ctx, config = {}) {
  const settings = { ...DEFAULTS, ...(config ?? {}) };
  if (!CRS_IDS.includes(settings.defaultOutputCrs)) settings.defaultOutputCrs = 'wgs84';
  if (!Number.isFinite(settings.maxIssuesInResult) || settings.maxIssuesInResult < 1) settings.maxIssuesInResult = DEFAULTS.maxIssuesInResult;

  ctx.tools.register(
    defineTool({
      name: 'geodoctor_inspect',
      description:
        '体检科研经纬度/样点数据（只读，不写任何文件）。支持 CSV/TSV/XLSX/GeoJSON：自动识别经度/纬度列（中英文表头或 X/Y），解析十进制度与度分秒，检测经/纬列反序、投影坐标、越界、(0,0)、缺失、低精度与重复点，识别或推断来源坐标系（WGS84/CGCS2000/GCJ-02/BD-09/EPSG:3857，支持逐行坐标系列），返回结论 verdict（ready/needs_confirmation/blocked）、问题清单（带行号与证据）、各来源假设的位移表，以及 needs_confirmation 时要问用户的问题。用户给出含经纬度/样点的表格或矢量、抱怨点位偏移/坐标乱/导入 GIS 对不上时，先调用本工具。',
      parameters: {
        path: { type: 'string', required: true, description: '数据文件路径（CSV / TSV / TXT / XLSX / GeoJSON）；可为绝对路径，或相对当前工作目录的路径。' },
        from: { type: 'string', description: '已确认的来源坐标系：wgs84 | cgcs2000 | gcj02 | bd09 | epsg3857（也接受 EPSG:4326、高德、百度 等别名）。用户没有说明来源时不要填写。' },
        lonColumn: { type: 'string', description: '经度列：列名或 0 起始的列序号；缺省自动识别。' },
        latColumn: { type: 'string', description: '纬度列：列名或 0 起始的列序号；缺省自动识别。' },
        sheet: { type: 'string', description: 'Excel 工作表名称或 0 起始的序号；缺省读取第一个工作表。' },
        header: { type: 'boolean', description: '首行是否为表头；缺省自动判断。' },
        headerRow: { type: 'integer', description: '表头所在行（从 1 开始）；用于上方有标题行或两行表头的表格（CSV 不计空行）。' },
        delimiter: { type: 'string', description: 'CSV 分隔符（单个字符，制表符写 tab）；缺省自动嗅探。' },
        region: { type: 'string', enum: ['auto', 'china', 'global'], description: '中国范围合理性提醒的模式，默认 auto。' },
      },
      output: {
        schema: INSPECT_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: 'text', text: renderInspectText(value) }],
      },
      isConcurrencySafe: () => true,
      async execute(args, exec) {
        throwIfAborted(exec);
        const cwd = resolveCwd(exec);
        const inputPath = resolveFromCwd(args.path, cwd);
        const analysis = analyzeDataset(inputPath, {
          from: args.from,
          lonColumn: args.lonColumn,
          latColumn: args.latColumn,
          sheet: args.sheet,
          header: args.header,
          headerRow: args.headerRow,
          delimiter: args.delimiter,
          region: args.region,
        });
        throwIfAborted(exec);
        return toPublicSummary(analysis, { maxIssues: settings.maxIssuesInResult });
      },
      presentCall(args) {
        return { card: 'generic', title: `GeoDoctor 体检 · ${basename(String(args.path ?? ''))}`, rawInput: String(args.path ?? '') };
      },
    }),
  );

  ctx.tools.register(
    defineTool({
      name: 'geodoctor_convert',
      description:
        '在 geodoctor_inspect 体检之后执行坐标纠偏并落盘：把有效样点从来源坐标系（支持逐行不同来源）转换到目标坐标系（默认 WGS84），写出清洗后的 CSV 与 GeoJSON、审计清单 manifest.json（输入 SHA-256、参数、剔除行、位移统计、输出校验值）、自包含 HTML/Markdown 报告与点位示意图 SVG，并返回可直接写进论文方法部分的「数据预处理说明」methodText。结论为 needs_confirmation 时必须先用 geodoctor_inspect 的结果向用户确认来源坐标系并传入 from；dryRun=true 只预览位移与输出计划，不写文件。',
      parameters: {
        path: { type: 'string', required: true, description: '数据文件路径（CSV / TSV / TXT / XLSX / GeoJSON）。' },
        from: { type: 'string', description: '来源坐标系：wgs84 | cgcs2000 | gcj02 | bd09 | epsg3857（也接受 EPSG:4326、高德、百度 等别名）。体检已确定来源时可省略。' },
        to: { type: 'string', enum: [...CRS_IDS], description: '目标坐标系，默认 wgs84。' },
        lonColumn: { type: 'string', description: '经度列：列名或 0 起始的列序号。' },
        latColumn: { type: 'string', description: '纬度列：列名或 0 起始的列序号。' },
        sheet: { type: 'string', description: 'Excel 工作表名称或 0 起始的序号。' },
        header: { type: 'boolean', description: '首行是否为表头；缺省自动判断。' },
        headerRow: { type: 'integer', description: '表头所在行（从 1 开始）；用于上方有标题行或两行表头的表格（CSV 不计空行）。' },
        delimiter: { type: 'string', description: 'CSV 分隔符；缺省自动嗅探。' },
        region: { type: 'string', enum: ['auto', 'china', 'global'], description: '中国范围合理性提醒的模式，默认 auto。' },
        outDir: { type: 'string', description: '输出目录（绝对路径或相对当前工作目录）；缺省为 <cwd>/<outputDirName>/<文件名>/。' },
        dryRun: { type: 'boolean', description: '为 true 时只预览位移与输出计划，不写任何文件。' },
        writeReport: { type: 'boolean', description: '是否生成 HTML/Markdown 报告与 map.svg，默认 true。' },
        title: { type: 'string', description: '报告标题；缺省为「<文件名> · 样点示意」。' },
      },
      output: {
        schema: CONVERT_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: 'text', text: renderConvertText(value) }],
      },
      async execute(args, exec) {
        throwIfAborted(exec);
        const cwd = resolveCwd(exec);
        const inputPath = resolveFromCwd(args.path, cwd);
        // 空白 outDir 不能解析成当前目录（否则会把 6 个文件写进用户工作目录），回落到默认输出目录。
        const trimmedOutDir = typeof args.outDir === 'string' ? args.outDir.trim() : '';
        const result = convertDataset(inputPath, {
          from: args.from,
          to: args.to ?? settings.defaultOutputCrs,
          lonColumn: args.lonColumn,
          latColumn: args.latColumn,
          sheet: args.sheet,
          header: args.header,
          headerRow: args.headerRow,
          delimiter: args.delimiter,
          region: args.region,
          outDir: trimmedOutDir !== '' ? resolveFromCwd(trimmedOutDir, cwd) : undefined,
          cwd,
          outputDirName: settings.outputDirName,
          dryRun: args.dryRun === true,
          writeReport: args.writeReport !== false,
          title: args.title,
        });
        throwIfAborted(exec);
        const { manifest: _manifest, ...rest } = result;
        return rest;
      },
      presentCall(args) {
        return { card: 'generic', title: `GeoDoctor 转换 · ${basename(String(args.path ?? ''))}`, rawInput: String(args.path ?? '') };
      },
    }),
  );

  if (ctx.skills && typeof ctx.skills.registerProvider === 'function') {
    ctx.skills.registerProvider(() => new GeodoctorSkillProvider());
  }
  if (ctx.logger && typeof ctx.logger.info === 'function') {
    ctx.logger.info(`geodoctor v${TOOL_VERSION} ready: tools=geodoctor_inspect,geodoctor_convert; skill=${GEODOCTOR_SKILL_NAME}`);
  }
  // 排障开关：dsh 默认日志级别可能看不到 info，设置 GEODOCTOR_TRACE=1 可确认插件确已加载。
  if (process.env.GEODOCTOR_TRACE === '1') {
    process.stderr.write(`[geodoctor] v${TOOL_VERSION} loaded: tools registered = geodoctor_inspect, geodoctor_convert; skill provider = ${PROVIDER_NAME}/${GEODOCTOR_SKILL_NAME}\n`);
  }
}

/** 供调试/测试读取的静态元数据。 */
export const metadata = Object.freeze({
  version: TOOL_VERSION,
  skill: GEODOCTOR_SKILL_NAME,
  provider: PROVIDER_NAME,
});
