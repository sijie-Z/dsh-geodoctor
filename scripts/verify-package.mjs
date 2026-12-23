/**
 * 打包产物校验：npm pack 到 release/ 后检查 tarball 内容完整、无测试/临时文件、关键元数据齐全。
 * 运行：node scripts/verify-package.mjs   （npm run verify 会在 lint + test 之后调用）
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
let failed = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'ok   ' : 'FAIL '} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failed += 1;
};

check('package.json dsh.bundle.patch 指向存在文件', Boolean(pkg.dsh?.bundle?.patch) && existsSync(join(ROOT, pkg.dsh.bundle.patch)));
check('engines.dsh 已声明', typeof pkg.engines?.dsh === 'string' && pkg.engines.dsh.includes('0.2.0'));
check('零 runtime 依赖（dependencies 为空，已预打包到 dist/）', !pkg.dependencies || Object.keys(pkg.dependencies).length === 0);
check('bin.geodoctor 指向存在文件', existsSync(join(ROOT, pkg.bin?.geodoctor ?? '')));
check('SKILL.md 存在', existsSync(join(ROOT, 'skills', 'geodoctor', 'SKILL.md')));
check('README / CHANGELOG / LICENSE 存在', ['README.md', 'CHANGELOG.md', 'LICENSE'].every((f) => existsSync(join(ROOT, f))));

mkdirSync(join(ROOT, 'release'), { recursive: true });
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const packOutput = execFileSync(npmCommand, ['pack', '--pack-destination', 'release', '--json'], {
  cwd: ROOT,
  encoding: 'utf8',
  shell: process.platform === 'win32', // Windows 下 npm 是 .cmd，需要经 shell 启动
});
const info = JSON.parse(packOutput)[0];
const files = info.files.map((f) => f.path);
const tarball = join(ROOT, 'release', info.filename);
const sizeKb = Math.round(statSync(tarball).size / 1024);
check('tarball 已生成', existsSync(tarball), `${info.filename} · ${sizeKb} KB`);
check('tarball 体积 < 2 MB（含预打包开源地理库）', sizeKb < 2048, `${sizeKb} KB`);
for (const required of [
  'package.json',
  'dist/index.js',
  'dist/geodoctor.js',
  'index.js',
  'cordis.patch.yml',
  'bin/geodoctor.js',
  'src/crs.js',
  'src/crs-proj.js',
  'src/diagnose-crs.js',
  'src/verify.js',
  'src/reproduce.js',
  'src/adapters/kml-gpx.js',
  'src/adapters/shapefile.js',
  'src/rules/spatial-outlier.js',
  'src/rules/coordinate-hygiene.js',
  'src/rules/spatial-science.js',
  'src/parse.js',
  'src/inspect.js',
  'src/convert.js',
  'src/report.js',
  'src/svgmap.js',
  'src/xlsx.js',
  'src/skill-provider.js',
  'skills/geodoctor/SKILL.md',
  'README.md',
  'CHANGELOG.md',
  'LICENSE',
  'docs/产品说明.md',
  'docs/评测与测试报告.md',
  'docs/交叉验证记录.md',
  'docs/用户试用与反馈计划.md',
  'docs/反馈记录.md',
  'docs/演示脚本.md',
]) {
  check(`包含 ${required}`, files.includes(required));
}
for (const forbidden of ['test/', '.scratch/', 'node_modules/', 'scripts/', '.claude/', 'e2e/']) {
  check(`不包含 ${forbidden}*`, !files.some((f) => f.startsWith(forbidden)));
}
check('不包含截图/预生成输出等大文件', !files.some((f) => f.endsWith('.png') || f.startsWith('examples/output/')));

const versionOut = execFileSync(process.execPath, [join(ROOT, 'bin', 'geodoctor.js'), '--version'], { encoding: 'utf8' }).trim();
check('CLI --version 与 package.json 一致', versionOut === pkg.version, versionOut);

if (failed > 0) {
  console.error(`\n打包校验失败：${failed} 项`);
  process.exit(1);
}
console.log(`\n打包校验通过：${info.filename}（${info.files.length} 个文件，${sizeKb} KB）`);
