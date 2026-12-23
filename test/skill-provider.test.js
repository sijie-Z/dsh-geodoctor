import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  GEODOCTOR_SKILL_NAME,
  GeodoctorSkillProvider,
  PROVIDER_NAME,
  parseSkillFrontmatter,
} from '../src/skill-provider.js';
import { PROJECT_ROOT, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('skill');
after(() => rmSync(tmp, { recursive: true, force: true }));

describe('parseSkillFrontmatter', () => {
  test('解析单行 key: value、引号与正文', () => {
    const parsed = parseSkillFrontmatter('---\nname: my-skill\ndescription: "带引号的描述"\nwhenToUse: \'单引号\'\n# 注释\n\n---\n\n# 正文\n内容\n');
    assert.equal(parsed.meta.name, 'my-skill');
    assert.equal(parsed.meta.description, '带引号的描述');
    assert.equal(parsed.meta.whenToUse, '单引号');
    assert.equal(parsed.body, '# 正文\n内容');
  });

  test('CRLF 与 BOM 兼容；缺少 frontmatter / 未闭合时报错', () => {
    const crlf = parseSkillFrontmatter('\uFEFF---\r\nname: a\r\ndescription: b\r\n---\r\nbody');
    assert.equal(crlf.meta.name, 'a');
    assert.equal(crlf.body, 'body');
    assert.throws(() => parseSkillFrontmatter('# 没有 frontmatter'), /frontmatter/);
    assert.throws(() => parseSkillFrontmatter('---\nname: a\n没有闭合'), /没有闭合/);
  });
});

describe('GeodoctorSkillProvider', () => {
  test('list() 返回符合 DSH 校验约定的候选', async () => {
    const provider = new GeodoctorSkillProvider();
    assert.equal(provider.name, PROVIDER_NAME);
    const candidates = await provider.list({ signal: new AbortController().signal });
    assert.equal(candidates.length, 1);
    const c = candidates[0];
    assert.equal(c.name, GEODOCTOR_SKILL_NAME);
    assert.match(c.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(c.description.length > 30);
    assert.ok(c.whenToUse.length > 10);
    assert.deepEqual(c.invocation, { modelInvocable: true, userInvocable: true });
    assert.equal(c.provider, 'geodoctor');
    assert.equal(c.source, 'bundled');
    assert.equal(c.rank, 500);
    assert.ok(c.path.endsWith('SKILL.md'));
    assert.equal(c.resourceBase.kind, 'directory');
    assert.equal(c.locator.file, c.path);
    assert.equal(c.locator.directory, c.resourceBase.path);
  });

  test('get() 返回完整正文，且不带 frontmatter', async () => {
    const provider = new GeodoctorSkillProvider();
    const [candidate] = await provider.list();
    const def = await provider.get(candidate);
    assert.equal(def.name, 'geodoctor');
    assert.equal(def.provider, 'geodoctor');
    assert.equal(def.source, 'bundled');
    assert.ok(def.content.length > 500);
    assert.ok(def.content.includes('geodoctor_inspect'));
    assert.ok(def.content.includes('geodoctor_convert'));
    assert.ok(!def.content.startsWith('---'));
    const byFallback = await provider.get({});
    assert.equal(byFallback.name, 'geodoctor');
  });

  test('SKILL.md 关键内容完备（红线、工作流、示例）', () => {
    const text = readFileSync(join(PROJECT_ROOT, 'skills', 'geodoctor', 'SKILL.md'), 'utf8');
    for (const keyword of ['needs_confirmation', 'questionForUser', 'hypotheses', 'dryRun', '审图号', '往返误差', 'excluded', 'methodText', 'reportPath', '不编造', 'geodoctor_diagnose_crs', 'geodoctor_verify', 'hypothesisPreview']) {
      assert.ok(text.includes(keyword), `SKILL.md 缺少「${keyword}」`);
    }
  });

  test('非法的技能名 / 缺 description 会抛错', async () => {
    const badRoot = join(tmp, 'bad-skills');
    mkdirSync(join(badRoot, 'geodoctor'), { recursive: true });
    writeFileSync(join(badRoot, 'geodoctor', 'SKILL.md'), '---\nname: Bad_Name\ndescription: x\n---\nbody\n', 'utf8');
    const badName = new GeodoctorSkillProvider(badRoot);
    await assert.rejects(() => badName.list(), /kebab-case/);
    writeFileSync(join(badRoot, 'geodoctor', 'SKILL.md'), '---\nname: good-name\n---\nbody\n', 'utf8');
    const noDesc = new GeodoctorSkillProvider(badRoot);
    await assert.rejects(() => noDesc.list(), /description/);
  });

  test('已中止的 signal 会让 list() 拒绝', async () => {
    const controller = new AbortController();
    controller.abort();
    const provider = new GeodoctorSkillProvider();
    await assert.rejects(() => provider.list({ signal: controller.signal }));
  });
});
