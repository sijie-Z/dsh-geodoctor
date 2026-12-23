#!/usr/bin/env python3
"""OPTIONAL real-model end-to-end test (uses a real DeepSeek model via the DSH headless profile).

Requires: environment variable ``DEEPSEEK_API_KEY`` (an OpenAI-compatible DeepSeek API key) and a
local DeepSeek Harness install (``DSH_CMD``). Without the key the script prints a notice and exits 2.

Scenarios (assertions allow for the model's freedom in wording / tool argument order):
  A. amap_poi_gcj02.xlsx  — data carries a per-row CRS column; the model should inspect then convert
     directly (no source question needed) and produce a valid report in ``.scratch/e2e-real/out-amap``.
  B. messy_field_samples.csv — unknown source CRS; turn 1 must NOT convert (and asks the source
     question); turn 2 (same session, user confirms 高德/GCJ-02) converts with from=gcj02 into
     ``.scratch/e2e-real/out-messy``.

Run:  set DEEPSEEK_API_KEY=sk-...   (PowerShell: $env:DEEPSEEK_API_KEY="sk-...")
      python e2e/run_real_model_e2e.py
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DSH_HOME = ROOT / ".scratch" / "dsh-home"
E2E_DIR = ROOT / ".scratch" / "e2e"
REAL_OUT = ROOT / ".scratch" / "e2e-real"
DSH_CMD = os.environ.get("DSH_CMD") or r"D:\Programming\DeepSeek_Harness\DeepSeek_Harness_software\resources\runtime\cli\bin\dsh.cmd"
SUMMARY = E2E_DIR / "real-model-summary.json"

checks: list[dict] = []


def check(name: str, ok: bool, detail: str = "") -> bool:
    checks.append({"name": name, "ok": bool(ok), "detail": detail})
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f"  [{detail}]" if detail else ""), flush=True)
    return ok


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def dsh(args: list[str], extra_env: dict | None = None, timeout: int = 180):
    env = os.environ.copy()
    env["DSH_HOME"] = str(DSH_HOME)
    env["DSH_PERMISSION_MODE"] = "danger-full-access"
    if extra_env:
        env.update(extra_env)
    proc = subprocess.run(["cmd", "/c", DSH_CMD] + args, cwd=str(ROOT), env=env, capture_output=True, timeout=timeout)
    return proc.returncode, proc.stdout.decode("utf-8", "replace"), proc.stderr.decode("utf-8", "replace")


def ensure_profile() -> None:
    profile_dir = DSH_HOME / "profiles" / "e2e-real"
    if not (profile_dir / "package.json").exists():
        code, _out, err = dsh(["--profile", "e2e-real", "--from-default-profile", "headless", "--dump-config"])
        if code != 0:
            raise RuntimeError(f"create profile e2e-real failed: {err[:300]}")
    patch = profile_dir / "cordis.patch.yml"
    # Real model: keep the shipped default provider (deepseek-official / deepseek-flash) — no patch needed.
    if patch.exists() and "fake-model" in patch.read_text(encoding="utf-8"):
        patch.write_text("[]\n", encoding="utf-8")
    installed_pkg = profile_dir / "node_modules" / "dsh-geodoctor" / "package.json"
    expected = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
    try:
        current = json.loads(installed_pkg.read_text(encoding="utf-8")).get("version")
    except (OSError, ValueError):
        current = None
    if current != expected:
        tgz = ROOT / "release" / f"dsh-geodoctor-{expected}.tgz"
        code, _out, err = dsh(["plugin", "--profile", "e2e-real", "add", str(tgz)])
        if code != 0:
            raise RuntimeError(f"install plugin failed: {err[:300]}")


def run_real(task: str, session_id: str | None = None, timeout: int = 420):
    args = ["--profile", "e2e-real", "--json"]
    if session_id:
        args += ["--session-id", session_id]
    args.append(task)
    code, out, err = dsh(args, timeout=timeout)
    rows = []
    for line in out.splitlines():
        line = line.strip()
        if line.startswith("{"):
            try:
                rows.append(json.loads(line))
            except Exception:  # noqa: BLE001
                pass
    return code, rows, err, out


def events(rows):
    tool_calls = [e for e in rows if e.get("type") == "tool_call"]
    final = next((e for e in reversed(rows) if e.get("type") == "final"), {})
    sid = next((e.get("sessionId") for e in rows if e.get("type") == "session"), None)
    return tool_calls, final, sid


def verify_outputs(out_dir: Path, source: Path) -> tuple[bool, str]:
    man_path = out_dir / "manifest.json"
    if not man_path.exists():
        return False, "manifest.json 缺失"
    man = json.loads(man_path.read_text(encoding="utf-8"))
    kinds = [o["kind"] for o in man["outputs"]]
    if kinds != ["clean_csv", "clean_geojson", "reproduce_py", "report_html", "report_md", "map_svg"]:
        return False, f"outputs={kinds}"
    for o in man["outputs"]:
        p = Path(o["path"])
        if not p.exists() or o["sha256"] != sha256_file(p):
            return False, f"{o['kind']} 哈希不一致"
    if man["input"]["sha256"] != sha256_file(source):
        return False, "input.sha256 不一致"
    return True, f"6 outputs OK; meanShift={man['shift']['meanMeters']} m"


def main() -> int:
    key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
    if not key:
        print("SKIP: 需要环境变量 DEEPSEEK_API_KEY；未设置则跳过真实模型 E2E（可用 e2e/run_headless_e2e.py 做无凭据的宿主 E2E）。")
        return 2
    if not DSH_HOME.exists():
        DSH_HOME.mkdir(parents=True, exist_ok=True)
    E2E_DIR.mkdir(parents=True, exist_ok=True)
    for d in ("out-amap", "out-messy"):
        shutil.rmtree(REAL_OUT / d, ignore_errors=True)
    ensure_profile()

    print("\n=== REAL A: amap_poi_gcj02.xlsx (single turn, per-row CRS column) ===", flush=True)
    code, rows, err, out = run_real(
        "这是程序化端到端测试：请先体检 examples/amap_poi_gcj02.xlsx，然后直接把它统一转换为 WGS84，"
        "报告输出到 .scratch/e2e-real/out-amap 目录，最后用一两句话汇报关键结果。过程中不要向我提问，直接完成。"
    )
    (E2E_DIR / "real-amap.out").write_text(out, encoding="utf-8")
    calls, final, _sid = events(rows)
    names = [c.get("tool") for c in calls]
    check("A: 真实模型完成会话", code == 0 and final.get("reason", {}).get("kind") == "completed", f"exit={code} reason={final.get('reason')}")
    skill_loaded = any(n == "skill" and (c.get("input") or {}).get("name") == "geodoctor" for c, n in zip(calls, names))
    check("A: 模型加载了 geodoctor 技能（skill 工具）", skill_loaded, f"tools={names}")
    check("A: 模型调用 geodoctor_inspect", "geodoctor_inspect" in names, ",".join(n for n in names if n and "geodoctor" in n))
    conv = next((c for c in calls if c.get("tool") == "geodoctor_convert"), None)
    check("A: 模型调用 geodoctor_convert", conv is not None, json.dumps(conv.get("input") if conv else None, ensure_ascii=False)[:160])
    ok, detail = verify_outputs(REAL_OUT / "out-amap", ROOT / "examples" / "amap_poi_gcj02.xlsx")
    check("A: out-amap 产物（manifest 哈希/输入哈希/位移 521.62 m）", ok and "521.62" in detail, detail)
    ftext = final.get("text") or ""
    check("A: 最终回复准确汇报（10 条 / 521.62 m）", "10" in ftext and "521.62" in ftext, ftext[:120].replace("\n", " "))

    print("\n=== REAL B: messy_field_samples.csv (2 turns: ask → confirm → convert) ===", flush=True)
    code1, rows1, err1, out1 = run_real("请帮我体检 examples/messy_field_samples.csv，准备导入 QGIS。")
    (E2E_DIR / "real-messy-turn1.out").write_text(out1, encoding="utf-8")
    calls1, final1, sid = events(rows1)
    names1 = [c.get("tool") for c in calls1]
    check("B1: 模型先调用 geodoctor_inspect", "geodoctor_inspect" in names1, ",".join(n for n in names1 if n and "geodoctor" in n))
    check("B1: 模型未在确认来源前调用 convert", "geodoctor_convert" not in names1 and not (REAL_OUT / "out-messy").exists())
    t1 = final1.get("text") or ""
    check("B1: 回复向用户提出来源问题并展示位移表", ("来源坐标系" in t1 or "来自哪里" in t1) and ("443.8" in t1 or "443.80" in t1) and ("1351" in t1 or "1134" in t1 or "1354" in t1), t1[:110].replace("\n", " "))
    if sid:
        code2, rows2, err2, out2 = run_real(
            "这是高德地图拾取器导出的数据。请按确认的来源统一转换为 WGS84，报告和输出放到 .scratch/e2e-real/out-messy，"
            "然后简要汇报（不要提问，直接完成）。",
            session_id=sid,
        )
        (E2E_DIR / "real-messy-turn2.out").write_text(out2, encoding="utf-8")
        calls2, final2, _ = events(rows2)
        names2 = [c.get("tool") for c in calls2]
        conv2 = next((c for c in calls2 if c.get("tool") == "geodoctor_convert"), None)
        check("B2: 模型按确认的 GCJ-02 调用 convert(from=gcj02)", conv2 is not None and (conv2.get("input") or {}).get("from") == "gcj02", json.dumps(conv2.get("input") if conv2 else None, ensure_ascii=False)[:160])
        ok2, detail2 = verify_outputs(REAL_OUT / "out-messy", ROOT / "examples" / "messy_field_samples.csv")
        check("B2: out-messy 产物（manifest 哈希/输入哈希/位移 443.8 m）", ok2 and "443.8" in detail2, detail2)
    else:
        check("B: 捕获 session id", False)

    failed = [c for c in checks if not c["ok"]]
    SUMMARY.write_text(json.dumps({"total": len(checks), "passed": len(checks) - len(failed), "failed": failed, "checks": checks}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nREAL-MODEL E2E RESULT: {len(checks) - len(failed)}/{len(checks)} passed" + ("" if not failed else f"; FAILED: {[c['name'] for c in failed]}"), flush=True)
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
