#!/usr/bin/env python3
"""Browser-level end-to-end test for GeoDoctor in the REAL DeepSeek Harness Web UI.

Steps (all automatic):
  1. bootstrap scratch profile ``e2e-web`` (from the shipped ``web`` template), add the fake
     OpenAI-compatible provider patch + install ``release/dsh-geodoctor-0.1.1.tgz``
  2. start the deterministic fake LLM stub (fake_llm.py) on 127.0.0.1:18080
  3. boot the real DSH web host, read its one-time token URL from the log
  4. drive a real Chromium (Playwright) through the chat UI:
       turn 1 "请帮我体检 examples/messy_field_samples.csv，准备导入 QGIS。"
         -> assistant asks the single source-CRS question with displacement hypotheses
       turn 2 "这是高德拾取器导出的数据，请统一转成 WGS84…"
         -> geodoctor_convert runs, outputs written, assistant reports the result
  5. assert on DOM text, produced files & manifest hashes; write .scratch/e2e/web-summary.json

Requires: Python ``playwright`` (+ Chromium/Edge/Chrome) and a local DeepSeek Harness install
(path configurable via env ``DSH_CMD``). Run from anywhere: ``python e2e/run_web_e2e.py``.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DSH_HOME = ROOT / ".scratch" / "dsh-home"
E2E_DIR = ROOT / ".scratch" / "e2e"
DSH_CMD = os.environ.get("DSH_CMD") or r"D:\Programming\DeepSeek_Harness\DeepSeek_Harness_software\resources\runtime\cli\bin\dsh.cmd"
PY = sys.executable
PORT = 34133
FAKE_PORT = 18080
WEB_URL_FILE = E2E_DIR / "web-url.txt"
HOST_LOG = E2E_DIR / "web-host.log"
SUMMARY = E2E_DIR / "web-summary.json"

PROVIDER_PATCH = """- id: agent-default-model
  name: '@deepseek-ai/dsh-agent-default-model'
  config:
    provider: fake
    model: fake-model
- id: llm-pi-ai
  name: '@deepseek-ai/dsh-llm-pi-ai'
  config:
    providers:
      fake:
        displayName: Fake E2E
        api: openai-completions
        baseURL: http://127.0.0.1:18080/v1
        apiKeyEnv: GEODOCTOR_E2E_API_KEY
        models:
          - id: fake-model
            name: Fake Model
            contextWindow: 200000
            maxTokens: 8192
            input:
              - text
"""

checks: list[dict] = []


def check(name: str, ok: bool, detail: str = "") -> bool:
    checks.append({"name": name, "ok": bool(ok), "detail": detail})
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f"  [{detail}]" if detail else ""), flush=True)
    return ok


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def dsh_cmd(args: list[str], timeout: int = 180, extra_env: dict | None = None):
    env = os.environ.copy()
    env["DSH_HOME"] = str(DSH_HOME)
    if extra_env:
        env.update(extra_env)
    proc = subprocess.run(["cmd", "/c", DSH_CMD] + args, cwd=str(ROOT), env=env, capture_output=True, timeout=timeout)
    return proc.returncode, proc.stdout.decode("utf-8", "replace"), proc.stderr.decode("utf-8", "replace")


def ensure_web_profile() -> None:
    profile_dir = DSH_HOME / "profiles" / "e2e-web"
    if not (profile_dir / "package.json").exists():
        code, _out, err = dsh_cmd(["--profile", "e2e-web", "--from-default-profile", "web", "--dump-config"])
        if code != 0:
            raise RuntimeError(f"create profile e2e-web failed: {err[:300]}")
    patch = profile_dir / "cordis.patch.yml"
    if not patch.exists() or "fake-model" not in patch.read_text(encoding="utf-8"):
        patch.write_text(PROVIDER_PATCH, encoding="utf-8")
    installed_pkg = profile_dir / "node_modules" / "dsh-geodoctor" / "package.json"
    expected = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
    try:
        current = json.loads(installed_pkg.read_text(encoding="utf-8")).get("version")
    except (OSError, ValueError):
        current = None
    if current != expected:
        tgz = ROOT / "release" / f"dsh-geodoctor-{expected}.tgz"
        code, _out, err = dsh_cmd(["plugin", "--profile", "e2e-web", "add", str(tgz)])
        if code != 0:
            raise RuntimeError(f"install plugin failed: {err[:300]}")


def wait_http(url: str, timeout: float = 20.0) -> bool:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1) as rsp:
                if rsp.status == 200:
                    return True
        except Exception:  # noqa: BLE001
            time.sleep(0.3)
    return False


def main() -> int:
    from playwright.sync_api import sync_playwright  # imported lazily so --help works without playwright

    E2E_DIR.mkdir(parents=True, exist_ok=True)
    out_dir = E2E_DIR / "out-messy"  # 与 fake_llm.py 的脚本化 outDir 参数一致
    shutil.rmtree(out_dir, ignore_errors=True)
    ensure_web_profile()
    fake_log = E2E_DIR / "requests-web.jsonl"
    if fake_log.exists():
        fake_log.unlink()

    server_env = os.environ.copy()
    server_env["FAKE_LLM_LOG"] = str(fake_log)
    fake = subprocess.Popen([PY, str(HERE / "fake_llm.py"), str(FAKE_PORT)], cwd=str(E2E_DIR), env=server_env)
    host = None
    try:
        if not wait_http(f"http://127.0.0.1:{FAKE_PORT}/v1/models"):
            check("fake LLM 服务就绪", False)
            return 2

        try:
            if HOST_LOG.exists():
                HOST_LOG.unlink()
        except OSError:
            HOST_LOG.write_text("", encoding="utf-8")
        host_env = os.environ.copy()
        host_env["DSH_HOME"] = str(DSH_HOME)
        host_env["DSH_PERMISSION_MODE"] = "danger-full-access"
        host_env["GEODOCTOR_E2E_API_KEY"] = "e2e-dummy-key"
        with HOST_LOG.open("w", encoding="utf-8") as fh:
            host = subprocess.Popen(
                ["cmd", "/c", DSH_CMD, "--profile", "e2e-web", "--port", str(PORT), "--no-open"],
                cwd=str(ROOT), env=host_env, stdout=fh, stderr=subprocess.STDOUT,
            )
        url = None
        deadline = time.time() + 40
        while time.time() < deadline:
            text = HOST_LOG.read_text(encoding="utf-8", errors="replace") if HOST_LOG.exists() else ""
            m = re.search(r"(http://127\.0\.0\.1:\d+/\?token=[A-Za-z0-9_-]+)", text)
            if m:
                url = m.group(1)
                break
            time.sleep(0.5)
        check("真实 DSH Web 宿主启动并输出带 token 的地址", bool(url), url.split("?")[0] if url else "")
        if not url:
            return 1

        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1280, "height": 900})
            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            page.wait_for_timeout(2500)
            try:
                page.get_by_role("button", name="继续").click(timeout=2000)
            except Exception:  # noqa: BLE001
                pass
            page.wait_for_timeout(800)

            # Turn 1 — inspect only, model must ask the source-CRS question
            editor = page.locator('[contenteditable="true"]').first
            editor.click()
            page.keyboard.type("请帮我体检 examples/messy_field_samples.csv，准备导入 QGIS。", delay=8)
            page.wait_for_timeout(250)
            page.keyboard.press("Enter")
            deadline = time.time() + 60
            body = ""
            while time.time() < deadline:
                body = page.evaluate("() => document.body.innerText")
                if "需要你确认来源坐标系" in body:
                    break
                page.wait_for_timeout(400)
            page.wait_for_timeout(800)
            page.screenshot(path=str(E2E_DIR / "web-turn1.png"))
            check("Web UI 第 1 轮：出现向用户确认来源坐标系的回复", "需要你确认来源坐标系" in body)
            check("Web UI 第 1 轮：包含唯一选择题与假设位移表", "这批坐标来自哪里？" in body and "443.8" in body and "1351.3" in body)
            check("Web UI 第 1 轮：未写任何输出文件", not out_dir.exists())

            # Turn 2 — user confirms GCJ-02 → convert → files written
            editor = page.locator('[contenteditable="true"]').first
            editor.click()
            page.keyboard.type(
                "这是高德拾取器导出的数据，请统一转成 WGS84 并输出到 .scratch/e2e/out-messy。", delay=8
            )
            page.wait_for_timeout(250)
            page.keyboard.press("Enter")
            deadline = time.time() + 90
            body2 = ""
            while time.time() < deadline:
                body2 = page.evaluate("() => document.body.innerText")
                if "转换完成" in body2 and "report.html" in body2:
                    break
                page.wait_for_timeout(400)
            page.wait_for_timeout(1000)
            page.screenshot(path=str(E2E_DIR / "web-turn2.png"))
            check("Web UI 第 2 轮：出现转换完成回复并给出报告路径", "转换完成" in body2 and "report.html" in body2 and "out-messy" in body2)

            # Artifacts produced by the real host during the browser conversation
            files = sorted(x.name for x in out_dir.glob("*")) if out_dir.exists() else []
            expected_files = sorted(
                ["manifest.json", "map.svg", "messy_field_samples_clean.csv", "messy_field_samples_clean.geojson", "report.html", "report.md", "reproduce.py"]
            )
            check("Web UI 第 2 轮：7 个输出文件落盘", files == expected_files, ",".join(files))
            man_ok = False
            if (out_dir / "manifest.json").exists():
                man = json.loads((out_dir / "manifest.json").read_text(encoding="utf-8"))
                man_ok = all(o["sha256"] == sha256_file(Path(o["path"])) for o in man["outputs"]) and man["input"]["sha256"] == sha256_file(
                    ROOT / "examples" / "messy_field_samples.csv"
                )
                check("Web UI 产物：manifest 输出哈希与输入哈希一致、位移 443.8 m", man_ok and abs(man["shift"]["meanMeters"] - 443.8) < 0.05, f"mean={man['shift']['meanMeters']}")
                html = (out_dir / "report.html").read_text(encoding="utf-8")
                check("Web UI 产物：报告含「可转换 · 另有 5 行将被剔除」", "可转换 · 另有 5 行将被剔除" in html)
            browser.close()
    finally:
        # cmd.exe spawns Electron as a child; terminate the whole tree on Windows.
        for proc in (host, fake):
            if proc is None:
                continue
            try:
                if os.name == "nt":
                    subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], capture_output=True, timeout=15)
                else:
                    proc.terminate()
                proc.wait(timeout=8)
            except Exception:  # noqa: BLE001
                try:
                    proc.kill()
                except Exception:  # noqa: BLE001
                    pass

    failed = [c for c in checks if not c["ok"]]
    SUMMARY.write_text(json.dumps({"total": len(checks), "passed": len(checks) - len(failed), "failed": failed, "checks": checks}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nWEB E2E RESULT: {len(checks) - len(failed)}/{len(checks)} passed" + ("" if not failed else f"; FAILED: {[c['name'] for c in failed]}"), flush=True)
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
