import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, cpSync, rmSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { convertDataset } from '../src/convert.js';
import { verifyAuditBundle } from '../src/verify.js';
import { example, makeTmpDir } from './helpers.js';

const tmp = makeTmpDir('verify');
after(() => rmSync(tmp, { recursive: true, force: true }));

describe('verifyAuditBundle 密码学完整性核验', () => {
  test('完整输出目录核验通过（含便携拷贝到新目录）', () => {
    const outDir = join(tmp, 'clean-bundle');
    convertDataset(example('amap_poi_gcj02.xlsx'), { outDir });
    const res = verifyAuditBundle(outDir);
    assert.equal(res.ok, true);
    assert.equal(res.verdict, 'verified');
    assert.equal(res.passedCount, res.checkedCount);
    assert.equal(res.inputCheck.status, 'verified');

    const copied = join(tmp, 'copied-bundle');
    cpSync(outDir, copied, { recursive: true });
    const resCopied = verifyAuditBundle(join(copied, 'manifest.json'));
    assert.equal(resCopied.ok, true);
    assert.equal(resCopied.verdict, 'verified');
  });

  test('篡改输出文件检出 tampered；删除文件检出 incomplete', () => {
    const outDir = join(tmp, 'tamper-bundle');
    const conv = convertDataset(example('clean_points.csv'), { from: 'wgs84', outDir });
    appendFileSync(conv.outputs[0].path, '\n# tampered\n', 'utf8');
    const tampered = verifyAuditBundle(outDir);
    assert.equal(tampered.ok, false);
    assert.equal(tampered.verdict, 'tampered');
    assert.ok(tampered.mismatches.length >= 1);

    const missDir = join(tmp, 'missing-bundle');
    const conv2 = convertDataset(example('clean_points.csv'), { from: 'wgs84', outDir: missDir });
    unlinkSync(conv2.outputs[0].path);
    const incomplete = verifyAuditBundle(missDir);
    assert.equal(incomplete.ok, false);
    assert.equal(incomplete.verdict, 'incomplete');
    assert.ok(incomplete.missingFiles.length === 1);
  });
});
