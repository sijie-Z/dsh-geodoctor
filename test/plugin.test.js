import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { validateJsonSchemaValue } from '@deepseek-ai/dsh-tools';
import * as plugin from '../index.js';
import { GeodoctorError } from '../src/errors.js';
import { PROJECT_ROOT, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('plugin');
after(() => rmSync(tmp, { recursive: true, force: true }));

function createFakeCtx({ withSkills = true } = {}) {
  const tools = new Map();
  const providers = [];
  const ctx = {
    tools: {
      register(def) {
        assert.ok(!tools.has(def.name), `重复注册工具 ${def.name}`);
        tools.set(def.name, def);
        return () => tools.delete(def.name);
      },
    },
    _tools: tools,
    _providers: providers,
  };
  if (withSkills) {
    ctx.skills = {
      registerProvider(create) {
        const provider = create({ signal: new AbortController().signal, invalidate() {} });
        providers.push(provider);
        return () => providers.pop();
      },
    };
  }
  return ctx;
}

function execAt(cwd, signal) {
  return {
    signal: signal ?? new AbortController().signal,
    agent: { session: { header: { cwd } } },
  };
}

function validateOutput(def, value) {
  const json = JSON.parse(JSON.stringify(value));
  // defineTool 已把 output.schema 编译为 JSON Schema（对象级 required 为数组），可直接用于校验。
  const errors = validateJsonSchemaValue(def.output.schema, json);
  assert.deepEqual(errors, [], `输出不符合 schema: ${errors.join('; ')}`);
  return json;
}

describe('插件元数据与 Config', () => {
  test('name / inject / metadata / Config 默认值与校验', () => {
    assert.equal(plugin.name, 'geodoctor');
    assert.deepEqual(plugin.inject, ['tools', 'skills']);
    assert.equal(plugin.metadata.version, '0.2.0');
    assert.equal(plugin.metadata.skill, 'geodoctor');
    assert.equal(plugin.metadata.provider, 'geodoctor');
    assert.deepEqual(plugin.Config({}), { defaultOutputCrs: 'wgs84', outputDirName: 'geodoctor-out', maxIssuesInResult: 60 });
    assert.throws(() => plugin.Config({ defaultOutputCrs: 'nope' }), /wgs84/);
    assert.throws(() => plugin.Config({ maxIssuesInResult: 0 }), />=/);
    assert.throws(() => plugin.Config({ outputDirName: 123 }), /string|number/i);
    assert.equal(plugin.Config({ defaultOutputCrs: 'gcj02', maxIssuesInResult: 10 }).defaultOutputCrs, 'gcj02');
  });
});

describe('apply：注册工具与技能提供者', () => {
  test('注册四个工具与一个 skill provider，schema 可编译', async () => {
    const ctx = createFakeCtx();
    plugin.apply(ctx, plugin.Config({}));
    assert.deepEqual([...ctx._tools.keys()].sort(), ['geodoctor_convert', 'geodoctor_diagnose_crs', 'geodoctor_inspect', 'geodoctor_verify']);
    assert.equal(ctx._providers.length, 1);
    assert.equal(ctx._providers[0].name, 'geodoctor');

    const inspect = ctx._tools.get('geodoctor_inspect');
    const convert = ctx._tools.get('geodoctor_convert');
    assert.ok(inspect.description.includes('只读'));
    assert.ok(inspect.description.includes('空间科学审计'));
    assert.ok(convert.description.includes('geodoctor_inspect'));
    // defineTool 把参数与输出 schema 编译为 JSON Schema：对象级 required 为数组。
    assert.equal(inspect.parameters.type, 'object');
    assert.ok(inspect.parameters.required.includes('path'));
    assert.ok(convert.parameters.required.includes('path'));
    assert.deepEqual(inspect.parameters.properties.region.enum, ['auto', 'china', 'global']);
    assert.equal(convert.parameters.properties.to.type, 'string');
    assert.equal(inspect.output.schema.type, 'object');
    assert.equal(inspect.output.schema.additionalProperties, false);
    assert.ok(inspect.output.schema.required.includes('verdict'));
    assert.ok(convert.output.schema.required.includes('ok'));
    assert.ok(convert.output.schema.required.includes('manifestPath'));
    // 随包技能可被 provider 列出并读取
    const candidates = await ctx._providers[0].list();
    assert.equal(candidates[0].name, 'geodoctor');
    const skill = await ctx._providers[0].get(candidates[0]);
    assert.ok(skill.content.includes('geodoctor_inspect'));
  });

  test('没有 skills 服务时仍能注册工具；默认配置可省略', () => {
    const ctx = createFakeCtx({ withSkills: false });
    plugin.apply(ctx);
    assert.equal(ctx._tools.size, 4);
    assert.equal(ctx._providers.length, 0);
  });

  test('加载完成后写 logger.info；GEODOCTOR_TRACE=1 时向 stderr 输出排障行', () => {
    const ctx = createFakeCtx();
    const logs = [];
    ctx.logger = { info: (message) => logs.push(message) };
    const originalWrite = process.stderr.write;
    let stderrText = '';
    process.stderr.write = (chunk) => {
      stderrText += String(chunk);
      return true;
    };
    process.env.GEODOCTOR_TRACE = '1';
    try {
      plugin.apply(ctx, plugin.Config({}));
    } finally {
      process.stderr.write = originalWrite;
      delete process.env.GEODOCTOR_TRACE;
    }
    assert.ok(logs[0].includes('geodoctor v0.2.0 ready'));
    assert.ok(logs[0].includes('geodoctor_inspect,geodoctor_diagnose_crs,geodoctor_convert,geodoctor_verify'));
    assert.ok(stderrText.includes('[geodoctor] v0.2.0 loaded: tools registered = geodoctor_inspect, geodoctor_diagnose_crs, geodoctor_convert, geodoctor_verify'));
    assert.ok(stderrText.includes('skill provider = geodoctor/geodoctor'));
    // 未设置开关时不应写 stderr
    const ctx2 = createFakeCtx();
    let quietText = '';
    process.stderr.write = (chunk) => {
      quietText += String(chunk);
      return true;
    };
    try {
      plugin.apply(ctx2);
    } finally {
      process.stderr.write = originalWrite;
    }
    assert.equal(quietText, '');
  });
});

describe('geodoctor_inspect 工具', () => {
  const ctx = createFakeCtx();
  plugin.apply(ctx, plugin.Config({ maxIssuesInResult: 5 }));
  const inspect = ctx._tools.get('geodoctor_inspect');

  test('相对路径 + 未知来源：返回 needs_confirmation 摘要，符合输出 schema', async () => {
    const result = await inspect.execute({ path: 'examples/messy_field_samples.csv' }, execAt(PROJECT_ROOT));
    const json = validateOutput(inspect, result);
    assert.equal(json.verdict, 'needs_confirmation');
    assert.equal(json.stats.validRows, 14);
    assert.equal(json.stats.errorRows, 5);
    assert.equal(json.issues.length, 5, '按配置 maxIssuesInResult 截断');
    assert.equal(json.issuesTruncated, true);
    assert.ok(json.issues.every((i) => i.severity === 'error'));
    assert.equal(json.crs.resolution, 'unknown');
    assert.equal(json.crs.hypotheses.length, 3);
    assert.ok(json.crs.questionForUser.includes('WGS84'));
    assert.equal(json.excludedRows.length, 5);
    assert.equal(json.records, undefined);
    const rendered = inspect.output.render({ path: 'x' }, json);
    assert.equal(rendered[0].type, 'text');
    assert.ok(rendered[0].text.includes('GeoDoctor 体检报告'));
    assert.ok(rendered[0].text.includes('需确认来源坐标系'));
    assert.ok(inspect.presentCall({ path: 'examples/messy_field_samples.csv' }).title.includes('messy_field_samples.csv'));
  });

  test('显式 from 与 XLSX 输入：ready；绝对路径同样可用', async () => {
    const ready = await inspect.execute({ path: join(PROJECT_ROOT, 'examples', 'amap_poi_gcj02.xlsx') }, execAt(tmp));
    const json = validateOutput(inspect, ready);
    assert.equal(json.verdict, 'ready');
    assert.equal(json.crs.resolution, 'per-row');
    assert.equal(json.stats.validRows, 10);
    assert.equal(json.issues.length, 0);
    assert.equal(json.issuesTruncated, false);
    const withFrom = await inspect.execute({ path: 'examples/projected_points.csv', from: 'epsg3857' }, execAt(PROJECT_ROOT));
    assert.equal(validateOutput(inspect, withFrom).verdict, 'ready');
  });

  test('GeoJSON 输入走通（mapping.kind=geojson）', async () => {
    const result = await inspect.execute({ path: 'examples/sample_points.geojson', region: 'global' }, execAt(PROJECT_ROOT));
    const json = validateOutput(inspect, result);
    assert.equal(json.mapping.kind, 'geojson');
    assert.equal(json.verdict, 'ready');
    assert.equal(json.stats.validRows, 10);
  });

  test('headerRow 参数（integer）：读取带标题行的表格并符合输出 schema', async () => {
    const { writeFileSync } = await import('node:fs');
    const file = join(tmp, 'titled-plugin.csv');
    writeFileSync(file, '2026 年野外样点统计表,,,\n编号,名称,经度,纬度\nS01,甲,120.625,31.3083\nS02,乙,118.7956,32.0712\n', 'utf8');
    const result = await inspect.execute({ path: file, headerRow: 2, from: 'wgs84' }, execAt(PROJECT_ROOT));
    const json = validateOutput(inspect, result);
    assert.equal(json.verdict, 'ready');
    assert.equal(json.stats.validRows, 2);
    assert.equal(json.stats.errorRows, 0);
    assert.equal(json.mapping.lon.name, '经度');
    assert.equal(json.mapping.lat.name, '纬度');
    await assert.rejects(() => inspect.execute({ path: file, headerRow: 0 }, execAt(PROJECT_ROOT)), (error) => error.code === 'INVALID_HEADER_ROW');
  });

  test('错误路径：文件不存在、列名错误、已取消、参数缺失', async () => {
    await assert.rejects(
      () => inspect.execute({ path: 'no/such/file.csv' }, execAt(PROJECT_ROOT)),
      (error) => error instanceof GeodoctorError && error.code === 'FILE_NOT_FOUND',
    );
    await assert.rejects(
      () => inspect.execute({ path: 'examples/clean_points.csv', lonColumn: '不存在' }, execAt(PROJECT_ROOT)),
      (error) => error instanceof GeodoctorError && error.code === 'COLUMN_NOT_FOUND',
    );
    const controller = new AbortController();
    controller.abort();
    await assert.rejects(
      () => inspect.execute({ path: 'examples/clean_points.csv' }, execAt(PROJECT_ROOT, controller.signal)),
      (error) => error.name === 'AbortError',
    );
    await assert.rejects(() => inspect.execute({}, execAt(PROJECT_ROOT)), /missing required property "path"/);
  });
});

describe('geodoctor_convert 工具', () => {
  const ctx = createFakeCtx();
  plugin.apply(ctx, plugin.Config({ defaultOutputCrs: 'wgs84', outputDirName: 'geodoctor-out', maxIssuesInResult: 40 }));
  const convert = ctx._tools.get('geodoctor_convert');

  test('转换高德 XLSX：输出 6 个文件、符合输出 schema、剥离 manifest 大字段', async () => {
    const outDir = join(tmp, 'amap-out');
    const result = await convert.execute(
      { path: 'examples/amap_poi_gcj02.xlsx', outDir: relative(PROJECT_ROOT, outDir), title: '插件测试' },
      execAt(PROJECT_ROOT),
    );
    const json = validateOutput(convert, result);
    assert.equal(json.ok, true);
    assert.equal(json.dryRun, false);
    assert.equal(json.to, 'wgs84');
    assert.equal(json.from, 'per-row');
    assert.equal(json.manifest, undefined);
    assert.equal(json.outputs.length, 7);
    assert.ok(json.outputs.every((o) => o.written === true && typeof o.sha256 === 'string'));
    assert.equal(json.manifestPath, join(outDir, 'manifest.json'));
    assert.equal(json.reportPath, join(outDir, 'report.html'));
    assert.ok(existsSync(json.reportPath));
    assert.ok(existsSync(json.manifestPath));
    assert.ok(json.shift.meanMeters > 400 && json.shift.meanMeters < 700);
    assert.ok(json.methodText.includes('GCJ-02'));
    assert.ok(Array.isArray(json.warnings));
    const rendered = convert.output.render({ path: 'x' }, json);
    assert.ok(rendered[0].text.includes('GeoDoctor 转换完成'));
    assert.ok(rendered[0].text.includes('数据预处理说明'));
    assert.ok(convert.presentCall({ path: 'examples/amap_poi_gcj02.xlsx' }).title.includes('amap_poi_gcj02.xlsx'));
  });

  test('to 缺省使用插件配置的 defaultOutputCrs；to 显式覆盖', async () => {
    const outDir = join(tmp, 'to-gcj');
    const result = await convert.execute(
      { path: 'examples/clean_points.csv', from: 'wgs84', to: 'gcj02', outDir },
      execAt(PROJECT_ROOT),
    );
    const json = validateOutput(convert, result);
    assert.equal(json.to, 'gcj02');
    assert.ok(json.warnings.some((w) => w.includes('GeoJSON 标准坐标系为 WGS84')));

    const ctx2 = createFakeCtx();
    plugin.apply(ctx2, plugin.Config({ defaultOutputCrs: 'bd09' }));
    const convert2 = ctx2._tools.get('geodoctor_convert');
    const r2 = await convert2.execute(
      { path: 'examples/clean_points.csv', from: 'wgs84', dryRun: true, outDir: join(tmp, 'to-bd-dry') },
      execAt(PROJECT_ROOT),
    );
    const j2 = validateOutput(convert2, r2);
    assert.equal(j2.to, 'bd09');
    assert.equal(j2.dryRun, true);
    assert.equal(j2.reportPath, null);
    assert.equal(j2.manifestPath, null);
    assert.ok(!existsSync(join(tmp, 'to-bd-dry')));
    assert.ok(j2.outputs.every((o) => o.written === false && o.bytes === null && o.sha256 === null));
  });

  test('writeReport=false；排除行与剔除信息返回', async () => {
    const outDir = join(tmp, 'messy-out');
    const result = await convert.execute(
      { path: 'examples/messy_field_samples.csv', from: 'wgs84', writeReport: false, outDir: relative(PROJECT_ROOT, outDir) },
      execAt(PROJECT_ROOT),
    );
    const json = validateOutput(convert, result);
    assert.deepEqual(json.outputs.map((o) => o.kind), ['clean_csv', 'clean_geojson', 'reproduce_py', 'manifest']);
    assert.equal(json.reportPath, null);
    assert.ok(json.manifestPath.endsWith('manifest.json'));
    assert.equal(json.excluded.length, 5);
    assert.equal(json.excluded[0].row, 14);
    assert.deepEqual(json.excluded[0].codes, ['MISSING_COORD']);
    assert.ok(json.warnings.some((w) => w.includes('5 行无效坐标')));
  });

  test('错误路径：未确认来源（CRS_REQUIRED）、体检未通过（BLOCKED）、已取消', async () => {
    await assert.rejects(
      () => convert.execute({ path: 'examples/messy_field_samples.csv', outDir: join(tmp, 'fail1') }, execAt(PROJECT_ROOT)),
      (error) => error instanceof GeodoctorError && error.code === 'CRS_REQUIRED',
    );
    await assert.rejects(
      () => convert.execute({ path: 'examples/projected_points.csv', outDir: join(tmp, 'fail2') }, execAt(PROJECT_ROOT)),
      (error) => error instanceof GeodoctorError && error.code === 'BLOCKED',
    );
    const controller = new AbortController();
    controller.abort();
    await assert.rejects(
      () => convert.execute({ path: 'examples/clean_points.csv', outDir: join(tmp, 'fail3') }, execAt(PROJECT_ROOT, controller.signal)),
      (error) => error.name === 'AbortError',
    );
    await assert.rejects(() => convert.execute({}, execAt(PROJECT_ROOT)), /missing required property "path"/);
  });
});
