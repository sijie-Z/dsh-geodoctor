/**
 * 审计包核验器：校验输出目录与 manifest.json 中记录的所有输出/输入文件 SHA-256 完整性。
 * 支持便携核验（优先使用 manifest 同目录下的 relativePath / basename，目录拷到其他机器仍可复验）。
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { GeodoctorError } from './errors.js';

function sha256Buffer(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function resolveManifestPath(targetPath) {
  if (!targetPath || typeof targetPath !== 'string' || targetPath.trim() === '') {
    throw new GeodoctorError('INVALID_INPUT', '请提供 GeoDoctor 输出目录或 manifest.json 路径。');
  }
  const abs = resolve(targetPath.trim());
  if (!existsSync(abs)) {
    throw new GeodoctorError('MANIFEST_NOT_FOUND', `找不到路径：${abs}`, '请确认指向 GeoDoctor 输出目录或其中的 manifest.json。');
  }
  const st = statSync(abs);
  if (st.isDirectory()) {
    const candidate = join(abs, 'manifest.json');
    if (!existsSync(candidate)) {
      throw new GeodoctorError('MANIFEST_NOT_FOUND', `目录中缺少 manifest.json：${abs}`, '请选择由 geodoctor_convert 生成的输出目录。');
    }
    return candidate;
  }
  return abs;
}

/**
 * 核验一个 GeoDoctor 输出目录或 manifest.json。
 * @param {string} targetPath 输出目录或 manifest.json 文件路径
 */
export function verifyAuditBundle(targetPath) {
  const manifestPath = resolveManifestPath(targetPath);
  const manifestDir = dirname(manifestPath);

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    throw new GeodoctorError('MANIFEST_INVALID', `manifest.json 解析失败：${error instanceof Error ? error.message : String(error)}`);
  }
  if (!manifest || typeof manifest !== 'object' || manifest.tool !== 'geodoctor' || !Array.isArray(manifest.outputs)) {
    throw new GeodoctorError('MANIFEST_INVALID', 'manifest.json 不是合法的 GeoDoctor 审计清单（缺少 tool=geodoctor 或 outputs 数组）。');
  }

  const files = [];
  const mismatches = [];
  const missingFiles = [];

  for (const entry of manifest.outputs) {
    const rel = entry.relativePath ?? (typeof entry.path === 'string' ? basename(entry.path) : null);
    if (!rel) {
      missingFiles.push(entry.kind ?? 'unknown');
      files.push({
        kind: entry.kind ?? 'unknown',
        relativePath: '',
        status: 'missing',
        expectedSha256: entry.sha256 ?? null,
        actualSha256: null,
        expectedBytes: entry.bytes ?? null,
        actualBytes: null,
      });
      continue;
    }
    const localCandidate = join(manifestDir, rel);
    const resolvedPath = existsSync(localCandidate) ? localCandidate : entry.path && existsSync(entry.path) ? entry.path : null;
    if (!resolvedPath) {
      missingFiles.push(rel);
      files.push({
        kind: entry.kind ?? 'unknown',
        relativePath: rel,
        status: 'missing',
        expectedSha256: entry.sha256 ?? null,
        actualSha256: null,
        expectedBytes: entry.bytes ?? null,
        actualBytes: null,
      });
      continue;
    }
    const buf = readFileSync(resolvedPath);
    const actualSha = sha256Buffer(buf);
    const actualBytes = buf.length;
    const shaOk = !entry.sha256 || actualSha === entry.sha256;
    const bytesOk = entry.bytes === null || entry.bytes === undefined || actualBytes === entry.bytes;
    const ok = shaOk && bytesOk;
    if (!ok) mismatches.push(rel);
    files.push({
      kind: entry.kind ?? 'unknown',
      relativePath: rel,
      status: ok ? 'ok' : 'mismatch',
      expectedSha256: entry.sha256 ?? null,
      actualSha256: actualSha,
      expectedBytes: entry.bytes ?? null,
      actualBytes,
    });
  }

  // 检查原始输入文件是否仍可读且未被修改
  const input = manifest.input ?? {};
  let inputStatus = 'unavailable';
  let inputActualSha = null;
  if (input.path && existsSync(input.path) && statSync(input.path).isFile()) {
    inputActualSha = sha256Buffer(readFileSync(input.path));
    inputStatus = !input.sha256 || inputActualSha === input.sha256 ? 'verified' : 'modified';
  }

  const passedCount = files.filter((f) => f.status === 'ok').length;
  const checkedCount = files.length;
  let verdict;
  if (mismatches.length > 0 || inputStatus === 'modified') {
    verdict = 'tampered';
  } else if (missingFiles.length > 0) {
    verdict = 'incomplete';
  } else {
    verdict = 'verified';
  }

  return {
    ok: verdict === 'verified',
    verdict,
    manifestPath,
    toolVersion: String(manifest.version ?? ''),
    inputCheck: {
      name: String(input.name ?? ''),
      status: inputStatus,
      expectedSha256: input.sha256 ?? null,
      actualSha256: inputActualSha,
    },
    checkedCount,
    passedCount,
    mismatches,
    missingFiles,
    files,
  };
}
