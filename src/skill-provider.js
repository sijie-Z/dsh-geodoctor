/**
 * 把包内 `skills/geodoctor/SKILL.md`（通用 Agent Skills 布局）发布到 DSH 的 skill 注册表。
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILLS_ROOT = fileURLToPath(new URL('../skills/', import.meta.url));

/** provider 名称（同一层内唯一）。 */
export const PROVIDER_NAME = 'geodoctor';
/** 本包附带技能的固定名称。 */
export const GEODOCTOR_SKILL_NAME = 'geodoctor';
/** 随包技能：模型与用户（斜杠命令）都可调用。 */
const INVOCATION = Object.freeze({ modelInvocable: true, userInvocable: true });
/** 随包技能的优先级（与 DSH bundled 技能同档）。 */
const BUNDLED_RANK = 500;

/**
 * 解析 `---` 包裹的简单 YAML frontmatter（仅支持单行 `key: value`，足够描述技能元数据）。
 * @param {string} text
 * @returns {{ meta: Record<string, string>, body: string }}
 */
export function parseSkillFrontmatter(text) {
  const normalized = String(text).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  if (lines[0] !== '---') throw new Error('SKILL.md 缺少 YAML frontmatter（首行应为 ---）');
  let end = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i] === '---' || lines[i] === '...') {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error('SKILL.md 的 frontmatter 没有闭合的 ---');
  const meta = {};
  for (const line of lines.slice(1, end)) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    const m = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
    }
    meta[m[1]] = value;
  }
  const body = lines.slice(end + 1).join('\n').trim();
  return { meta, body };
}

function buildSummary(parsed, directory, file) {
  const skillName = parsed.meta.name;
  const description = parsed.meta.description;
  if (!skillName || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skillName)) {
    throw new Error(`SKILL.md 缺少合法的 name（kebab-case），收到：${JSON.stringify(skillName)}`);
  }
  if (!description) throw new Error('SKILL.md 缺少 description');
  return {
    name: skillName,
    description,
    ...(parsed.meta.whenToUse ? { whenToUse: parsed.meta.whenToUse } : {}),
    invocation: INVOCATION,
    provider: PROVIDER_NAME,
    source: 'bundled',
    resourceBase: { kind: 'directory', path: directory },
    path: file,
  };
}

/**
 * 读取本包 `skills/` 目录并按 DSH 的 SkillProvider 约定发布。
 */
export class GeodoctorSkillProvider {
  constructor(rootDir = SKILLS_ROOT) {
    this.name = PROVIDER_NAME;
    this.rootDir = rootDir;
  }

  /** @param {{ signal?: AbortSignal }} [options] */
  async list(options = {}) {
    const directory = join(this.rootDir, GEODOCTOR_SKILL_NAME);
    const file = join(directory, 'SKILL.md');
    const text = await readFile(file, { encoding: 'utf8', signal: options.signal });
    const parsed = parseSkillFrontmatter(text);
    return [
      {
        ...buildSummary(parsed, directory, file),
        rank: BUNDLED_RANK,
        locator: { file, directory },
      },
    ];
  }

  /**
   * @param {{ locator?: { file?: string, directory?: string } }} candidate
   * @param {{ signal?: AbortSignal }} [options]
   */
  async get(candidate, options = {}) {
    const locator = candidate?.locator ?? {};
    const directory = locator.directory ?? join(this.rootDir, GEODOCTOR_SKILL_NAME);
    const file = locator.file ?? join(directory, 'SKILL.md');
    const text = await readFile(file, { encoding: 'utf8', signal: options.signal });
    const parsed = parseSkillFrontmatter(text);
    return {
      ...buildSummary(parsed, directory, file),
      content: parsed.body,
    };
  }
}
