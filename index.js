/**
 * GeoDoctor 2.0（经纬体检官）— DeepSeek Harness 插件入口。
 *
 * 暴露四个正交工具（geodoctor_inspect / geodoctor_diagnose_crs / geodoctor_convert / geodoctor_verify）
 * 与一个随包技能（geodoctor）。所有数值与统计计算由本地确定性内核完成，模型只负责提问、解释与编排。
 *
 * @module dsh-geodoctor
 */
import { basename, isAbsolute, resolve } from 'node:path';
import { defineTool } from '@deepseek-ai/dsh-tools';
import Schema from '@deepseek-ai/schemastery';
import { analyzeDatasetAsync, toPublicSummary, TOOL_VERSION } from './src/inspect.js';
import { convertDatasetAsync } from './src/convert.js';
import { diagnoseCrsAsync } from './src/diagnose-crs.js';
import { verifyAuditBundle } from './src/verify.js';
import { cleanInputPath } from './src/load.js';
import { CRS_IDS } from './src/crs.js';
import { renderInspectText, renderConvertText, renderDiagnoseText, renderVerifyText } from './src/render-text.js';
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
    scienceAudit: { oneOf: [{ type: 'object', additionalProperties: true }, { type: 'null' }], required: true },
    issueCounts: { type: 'object', additionalProperties: true, required: true },
    issueTotal: { type: 'number', required: true },
    issues: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
    issuesTruncated: { type: 'boolean', required: true },
    excludedRows: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
    excludedRowsTruncated: { type: 'boolean', required: true },
    nextSteps: { type: 'array', required: true, items: { type: 'string' } },
  },
};

const DIAGNOSE_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    verdict: { type: 'string', enum: ['identified', 'mixed_crs_suspected', 'inconclusive'], required: true },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'], required: true },
    recommendedFrom: { ...nullableString, required: true },
    matchedAnchors: { type: 'number', required: true },
    matchMethods: { type: 'array', required: true, items: { type: 'string' } },
    referenceSource: { type: 'string', required: true },
    targetName: { type: 'string', required: true },
    targetProjected: { type: 'boolean', required: true },
    summary: { type: 'string', required: true },
    rankings: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
    mixedSubgroups: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
  },
};

const VERIFY_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean', required: true },
    verdict: { type: 'string', enum: ['verified', 'tampered', 'incomplete'], required: true },
    manifestPath: { type: 'string', required: true },
    toolVersion: { type: 'string', required: true },
    inputCheck: { type: 'object', additionalProperties: true, required: true },
    checkedCount: { type: 'number', required: true },
    passedCount: { type: 'number', required: true },
    mismatches: { type: 'array', required: true, items: { type: 'string' } },
    missingFiles: { type: 'array', required: true, items: { type: 'string' } },
    files: { type: 'array', required: true, items: { type: 'object', additionalProperties: true } },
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
          relativePath: { type: 'string' },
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
  const raw = cleanInputPath(inputPath);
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
 * 安装插件：注册四个工具与随包技能。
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
        '体检科研空间数据（只读，不写文件）。支持 CSV/TSV/XLSX（自动跳过封面页）/GeoJSON/KML/GPX/Shapefile(.zip)：自动拆解合并坐标列与 WKT/EWKT，检测反序、投影带号与测绘 X/Y 轴序、相等坐标、省会质心占位、局地离群点、低精度、重复点；支持 WGS84/CGCS2000/GCJ-02/BD-09/EPSG:3857 及 CGCS2000 3°/6° 高斯-克吕格与 WGS84 UTM；并返回建模前空间科学审计（投影畸变/最优投影/Clark-Evans 聚集度/GeoAI 空间泄露）。用户给出坐标文件或抱怨点位偏移时，先调用本工具。',
      parameters: {
        path: { type: 'string', required: true, description: '数据文件路径（CSV/TSV/TXT/XLSX/GeoJSON/KML/GPX/Shapefile .zip）；可为绝对路径或相对当前工作目录路径。' },
        from: { type: 'string', description: '已确认的来源坐标系：wgs84 | cgcs2000 | gcj02 | bd09 | epsg3857，或 CGCS2000 高斯-克吕格 / UTM EPSG（如 epsg:4528 / epsg:32650）。用户没有说明来源时不要填写。' },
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
        const analysis = await analyzeDatasetAsync(inputPath, {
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
        return { card: 'generic', title: `GeoDoctor 体检 · ${basename(cleanInputPath(args.path))}`, rawInput: cleanInputPath(args.path) };
      },
    }),
  );

  ctx.tools.register(
    defineTool({
      name: 'geodoctor_diagnose_crs',
      description:
        '大地测量逆问题反推坐标系（只读）。当 geodoctor_inspect 返回 needs_confirmation 且用户不确定/忘记来源，或怀疑表内混用了未标注的多种坐标系时调用：提供 1–N 个已知地标锚点（anchors）或一份同区域参考文件（referencePath），计算各候选 CRS 的残差 RMSE 与系统偏移，输出 identified / mixed_crs_suspected / inconclusive 与置信度分级。',
      parameters: {
        path: { type: 'string', required: true, description: '待诊断的目标数据文件路径。' },
        referencePath: { type: 'string', description: '同区域参考文件路径（CSV/XLSX/GeoJSON/KML/GPX），用于零手敲数学对拍。' },
        referenceCrs: { type: 'string', description: '参考文件的坐标系，默认 wgs84。' },
        anchors: {
          type: 'array',
          description: '已知控制锚点列表，每项含 refLon、refLat，可选 row、label、refCrs。',
          items: { type: 'object', additionalProperties: true },
        },
        candidates: {
          type: 'array',
          description: '可选：自定义候选坐标系列表（如 ["wgs84","gcj02","bd09"] 或 ["epsg:4528"]）。',
          items: { type: 'string' },
        },
        maxMatchDistanceMeters: { type: 'number', description: '无 row/label 同名命中时的最近点配对阈值（米），默认 2500。' },
        lonColumn: { type: 'string', description: '经度列（可选覆盖）。' },
        latColumn: { type: 'string', description: '纬度列（可选覆盖）。' },
        sheet: { type: 'string', description: 'Excel 工作表（可选覆盖）。' },
        headerRow: { type: 'integer', description: '表头行号（从 1 开始，可选）。' },
      },
      output: {
        schema: DIAGNOSE_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: 'text', text: renderDiagnoseText(value) }],
      },
      isConcurrencySafe: () => true,
      async execute(args, exec) {
        throwIfAborted(exec);
        const cwd = resolveCwd(exec);
        const inputPath = resolveFromCwd(args.path, cwd);
        const refPath = typeof args.referencePath === 'string' && args.referencePath.trim() !== '' ? resolveFromCwd(args.referencePath, cwd) : undefined;
        const result = await diagnoseCrsAsync(inputPath, {
          referencePath: refPath,
          referenceCrs: args.referenceCrs,
          anchors: args.anchors,
          candidates: args.candidates,
          maxMatchDistanceMeters: args.maxMatchDistanceMeters,
          lonColumn: args.lonColumn,
          latColumn: args.latColumn,
          sheet: args.sheet,
          headerRow: args.headerRow,
        });
        throwIfAborted(exec);
        return result;
      },
      presentCall(args) {
        return { card: 'generic', title: `GeoDoctor 坐标反推 · ${basename(cleanInputPath(args.path))}`, rawInput: cleanInputPath(args.path) };
      },
    }),
  );

  ctx.tools.register(
    defineTool({
      name: 'geodoctor_convert',
      description:
        '在 geodoctor_inspect 体检（或 geodoctor_diagnose_crs 反推确认）后执行纠偏落盘：把有效样点转换到目标坐标系（默认 WGS84，支持地理与高斯-克吕格/UTM 投影），写出清洗 CSV/GeoJSON、reproduce.py、manifest.json（便携 relativePath 与 SHA-256）、零脚本交互式 HTML/Markdown 报告与位移向量 SVG，并返回论文方法段落 methodText。若用户没有任何锚点且想用 GIS 肉眼确认来源，可传 hypothesisPreview=true 导出三假设对照图层 hypotheses_compare.geojson；dryRun=true 只预览不落盘。',
      parameters: {
        path: { type: 'string', required: true, description: '数据文件路径（CSV/TSV/TXT/XLSX/GeoJSON/KML/GPX/Shapefile .zip）。' },
        from: { type: 'string', description: '来源坐标系：wgs84 | cgcs2000 | gcj02 | bd09 | epsg3857，或受支持的投影 EPSG（如 epsg:4528 / epsg:32650）。' },
        to: { type: 'string', description: '目标坐标系，默认 wgs84（支持 wgs84/cgcs2000/gcj02/bd09/epsg3857 及高斯-克吕格/UTM EPSG）。' },
        lonColumn: { type: 'string', description: '经度列：列名或 0 起始的列序号。' },
        latColumn: { type: 'string', description: '纬度列：列名或 0 起始的列序号。' },
        sheet: { type: 'string', description: 'Excel 工作表名称或 0 起始的序号。' },
        header: { type: 'boolean', description: '首行是否为表头；缺省自动判断。' },
        headerRow: { type: 'integer', description: '表头所在行（从 1 开始）。' },
        delimiter: { type: 'string', description: 'CSV 分隔符；缺省自动嗅探。' },
        region: { type: 'string', enum: ['auto', 'china', 'global'], description: '中国范围合理性提醒的模式，默认 auto。' },
        outDir: { type: 'string', description: '输出目录；缺省为 <cwd>/<outputDirName>/<文件名>/。' },
        dryRun: { type: 'boolean', description: '为 true 时只预览位移与输出计划，不写任何文件。' },
        hypothesisPreview: { type: 'boolean', description: '为 true 时导出三假设对照图层 hypotheses_compare.geojson（WGS84/GCJ-02/BD-09），供拖进 QGIS 叠底图肉眼确认。' },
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
        const trimmedOutDir = typeof args.outDir === 'string' ? args.outDir.trim() : '';
        const result = await convertDatasetAsync(inputPath, {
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
          hypothesisPreview: args.hypothesisPreview === true,
          writeReport: args.writeReport !== false,
          title: args.title,
        });
        throwIfAborted(exec);
        const { manifest: _manifest, ...rest } = result;
        return rest;
      },
      presentCall(args) {
        return { card: 'generic', title: `GeoDoctor 纠偏交付 · ${basename(cleanInputPath(args.path))}`, rawInput: cleanInputPath(args.path) };
      },
    }),
  );

  ctx.tools.register(
    defineTool({
      name: 'geodoctor_verify',
      description:
        '密码学完整性核验（只读）。校验 GeoDoctor 输出目录或 manifest.json 中所有输出文件与原始输入文件的 SHA-256 哈希和字节数，返回 verified / tampered / incomplete。适用于交付复核与审稿人/协作者跨机器复验。',
      parameters: {
        path: { type: 'string', required: true, description: 'GeoDoctor 输出目录路径或 manifest.json 文件路径。' },
      },
      output: {
        schema: VERIFY_OUTPUT_SCHEMA,
        render: (_args, value) => [{ type: 'text', text: renderVerifyText(value) }],
      },
      isConcurrencySafe: () => true,
      async execute(args, exec) {
        throwIfAborted(exec);
        const cwd = resolveCwd(exec);
        const targetPath = resolveFromCwd(args.path, cwd);
        return verifyAuditBundle(targetPath);
      },
      presentCall(args) {
        return { card: 'generic', title: `GeoDoctor 完整性核验 · ${basename(cleanInputPath(args.path))}`, rawInput: cleanInputPath(args.path) };
      },
    }),
  );

  if (ctx.skills && typeof ctx.skills.registerProvider === 'function') {
    ctx.skills.registerProvider(() => new GeodoctorSkillProvider());
  }
  if (ctx.logger && typeof ctx.logger.info === 'function') {
    ctx.logger.info(`geodoctor v${TOOL_VERSION} ready: tools=geodoctor_inspect,geodoctor_diagnose_crs,geodoctor_convert,geodoctor_verify; skill=${GEODOCTOR_SKILL_NAME}`);
  }
  // 排障开关：dsh 默认日志级别可能看不到 info，设置 GEODOCTOR_TRACE=1 可确认插件确已加载。
  if (process.env.GEODOCTOR_TRACE === '1') {
    process.stderr.write(`[geodoctor] v${TOOL_VERSION} loaded: tools registered = geodoctor_inspect, geodoctor_diagnose_crs, geodoctor_convert, geodoctor_verify; skill provider = ${PROVIDER_NAME}/${GEODOCTOR_SKILL_NAME}\n`);
  }
}

/** 供调试/测试读取的静态元数据。 */
export const metadata = Object.freeze({
  version: TOOL_VERSION,
  skill: GEODOCTOR_SKILL_NAME,
  provider: PROVIDER_NAME,
});
