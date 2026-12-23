/**
 * 预打包插件入口与 CLI 到 dist/，让 GitHub 直装（github:sijie-Z/dsh-geodoctor）
 * 保持零运行时 npm 依赖，3 秒秒装且离线可用。
 *
 * 运行：node scripts/build-dist.mjs
 */
import { build } from 'esbuild';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
mkdirSync(DIST, { recursive: true });

const common = {
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node20',
  legalComments: 'none',
  logLevel: 'info',
  // 确保被打包的 CJS 开源子依赖（如 shpjs / wellknown / proj4）在 ESM 中可用 require()
  banner: {
    js: 'import { createRequire as __gdCreateRequire } from "node:module"; const require = __gdCreateRequire(import.meta.url);',
  },
};

// 1) DSH 插件入口（@deepseek-ai/* 由宿主提供，保持 external）
await build({
  ...common,
  entryPoints: [join(ROOT, 'index.js')],
  outfile: join(DIST, 'index.js'),
  external: ['@deepseek-ai/dsh-tools', '@deepseek-ai/dsh-skill', '@deepseek-ai/schemastery'],
});

// 2) 独立 CLI 入口（完全自包含，无需任何外部包；确保 shebang 严格位于第 1 行）
await build({
  ...common,
  entryPoints: [join(ROOT, 'bin', 'geodoctor.js')],
  outfile: join(DIST, 'geodoctor.js'),
});
{
  const cliPath = join(DIST, 'geodoctor.js');
  const raw = readFileSync(cliPath, 'utf8').replace(/^#!.*\r?\n/gm, '');
  writeFileSync(cliPath, `#!/usr/bin/env node\n${raw}`, 'utf8');
}

const idxKb = Math.round(statSync(join(DIST, 'index.js')).size / 1024);
const cliKb = Math.round(statSync(join(DIST, 'geodoctor.js')).size / 1024);
console.log(`dist built: dist/index.js (${idxKb} KB), dist/geodoctor.js (${cliKb} KB)`);
