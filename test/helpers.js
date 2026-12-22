/**
 * 测试公共工具：所有临时文件都放在项目内 .scratch/test-tmp/ 下（符合临时文件纪律）。
 */
import { mkdirSync, mkdtempSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const EXAMPLES_DIR = join(PROJECT_ROOT, 'examples');
export const TMP_ROOT = join(PROJECT_ROOT, '.scratch', 'test-tmp');

export function example(name) {
  return join(EXAMPLES_DIR, name);
}

export function makeTmpDir(prefix = 'case') {
  mkdirSync(TMP_ROOT, { recursive: true });
  return mkdtempSync(join(TMP_ROOT, `${prefix}-`));
}
