#!/usr/bin/env python3
"""Real-host end-to-end test for GeoDoctor (DeepSeek Harness plugin).

Flow:
  1. start deterministic OpenAI-compatible fake LLM stub (fake_llm.py)
  2. drive the REAL DeepSeek Harness headless host (dsh.cmd --profile e2e-headless --json)
     for several scenarios; the host loads the installed dsh-geodoctor tarball, exposes
     the tools/skill to the model, executes real tool calls and persists files
  3. assert on NDJSON run events, model-visible tool results, produced files & manifests,
     and the requests the host sent to the model (tool schemas, skill catalog)
Writes a machine-readable summary to .scratch/e2e/summary.json and prints PASS/FAIL lines.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # 项目根（<项目>/e2e/ 或 <项目>/.scratch/e2e/）
DSH_HOME = ROOT / ".scratch" / "dsh-home"
E2E_DIR = ROOT / ".scratch" / "e2e"
DSH_CMD = os.environ.get("DSH_CMD") or r"D:\Programming\DeepSeek_Harness\DeepSeek_Harness_software\resources\runtime\cli\bin\dsh.cmd"
PY = sys.executable
FAKE_LOG = E2E_DIR / "requests.jsonl"
SUMMARY = E2E_DIR / "summary.json"

checks: list[dict] = []


def check(name: str, ok: bool, detail: str = "") -> bool:
    checks.append({"name": name, "ok": bool(ok), "detail": detail})
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f"  [{detail}]" if detail else ""), flush=True)
    return ok


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def wait_http(url: str, timeout: float = 15.0) -> bool:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1) as rsp:
                if rsp.status == 200:
                    return True
        except Exception:  # noqa: BLE001
            time.sleep(0.3)
    return False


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


def dsh_cmd(args: list[str], timeout: int = 180):
    env = os.environ.copy()
    env["DSH_HOME"] = str(DSH_HOME)
    proc = subprocess.run(["cmd", "/c", DSH_CMD] + args, cwd=str(ROOT), env=env, capture_output=True, timeout=timeout)
    return proc.returncode, proc.stdout.decode("utf-8", "replace"), proc.stderr.decode("utf-8", "replace")


def ensure_profile(profile: str, template: str) -> None:
    """Create the scratch profile from the shipped template, add the fake provider patch, install the plugin tgz."""
    profile_dir = DSH_HOME / "profiles" / profile
    if not (profile_dir / "package.json").exists():
        code, _out, err = dsh_cmd(["--profile", profile, "--from-default-profile", template, "--dump-config"])
        if code != 0:
            raise RuntimeError(f"create profile {profile} failed: {err[:300]}")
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
        code, _out, err = dsh_cmd(["plugin", "--profile", profile, "add", str(tgz)])
        if code != 0:
            raise RuntimeError(f"install plugin into {profile} failed: {err[:300]}")


def run_headless(task: str, session_id: str | None = None, timeout: int = 180):
    args = ["cmd", "/c", DSH_CMD, "--profile", "e2e-headless", "--json"]
    if session_id:
        args += ["--session-id", session_id]
    args.append(task)
    env = os.environ.copy()
    env["DSH_HOME"] = str(DSH_HOME)
    env["DSH_PERMISSION_MODE"] = "danger-full-access"
    env["GEODOCTOR_E2E_API_KEY"] = "e2e-dummy-key"
    proc = subprocess.run(args, cwd=str(ROOT), env=env, capture_output=True, timeout=timeout)
    out = proc.stdout.decode("utf-8", "replace")
    err = proc.stderr.decode("utf-8", "replace")
    events = []
    for line in out.splitlines():
        line = line.strip()
        if not line.startswith("{"):
            continue
        try:
            events.append(json.loads(line))
        except Exception:  # noqa: BLE001
            pass
    return {"code": proc.returncode, "events": events, "stderr": err, "raw_stdout": out}


def ev_session_id(run) -> str | None:
    for e in run["events"]:
        if e.get("type") == "session":
            return e.get("sessionId")
    return None


def ev_final(run) -> dict:
    for e in reversed(run["events"]):
        if e.get("type") == "final":
            return e
    return {}


def ev_tool_calls(run) -> list[dict]:
    return [e for e in run["events"] if e.get("type") == "tool_call"]


def ev_tool_results(run, call_id: str | None = None) -> list[dict]:
    res = [e for e in run["events"] if e.get("type") == "tool_result"]
    if call_id:
        res = [e for e in res if e.get("callId") == call_id]
    return res


def ev_texts(run) -> list[str]:
    return [e.get("text", "") for e in run["events"] if e.get("type") == "text"]


def load_requests() -> list[dict]:
    if not FAKE_LOG.exists():
        return []
    return [json.loads(l) for l in FAKE_LOG.read_text(encoding="utf-8").splitlines() if l.strip()]


def verify_manifest(out_dir: Path, source_file: Path) -> tuple[bool, str]:
    man_path = out_dir / "manifest.json"
    if not man_path.exists():
        return False, "manifest.json 不存在"
    man = json.loads(man_path.read_text(encoding="utf-8"))
    outs = man.get("outputs", [])
    kinds = [o["kind"] for o in outs]
    expected_kinds = ["clean_csv", "clean_geojson", "reproduce_py", "report_html", "report_md", "map_svg"]
    if kinds != expected_kinds:
        return False, f"outputs kinds={kinds}"
    for o in outs:
        p = Path(o["path"])
        if not p.exists():
            return False, f"缺少输出文件 {p}"
        if o.get("sha256") != sha256_file(p) or o.get("bytes") != p.stat().st_size:
            return False, f"{o['kind']} 哈希/大小不一致"
    if man.get("input", {}).get("sha256") != sha256_file(source_file):
        return False, "input.sha256 与源文件不一致"
    return True, f"5 个输出真实哈希一致，input.sha256 一致"


def main() -> int:
    E2E_DIR.mkdir(parents=True, exist_ok=True)
    for name in ("out-messy", "out-amap", "out-swap", "out-guard"):
        shutil.rmtree(E2E_DIR / name, ignore_errors=True)
    if FAKE_LOG.exists():
        FAKE_LOG.unlink()

    ensure_profile("e2e-headless", "headless")
    server_env = os.environ.copy()
    server_env["FAKE_LLM_LOG"] = str(FAKE_LOG)
    server = subprocess.Popen([PY, str(Path(__file__).resolve().parent / "fake_llm.py"), "18080"], cwd=str(E2E_DIR), env=server_env)
    try:
        if not wait_http("http://127.0.0.1:18080/v1/models"):
            print("FAIL  fake LLM server did not start")
            return 2

        # ============ Scenario 1: messy (needs_confirmation → user confirms → convert) ============
        print("\n=== Scenario 1: messy_field_samples (inspect → confirm → convert) ===", flush=True)
        r1 = run_headless("请帮我体检 examples/messy_field_samples.csv，准备导入 QGIS。")
        check("S1 turn1 exit code 0", r1["code"] == 0, f"code={r1['code']} stderr={r1['stderr'][:120]}")
        sid1 = ev_session_id(r1)
        check("S1 turn1 session id captured", bool(sid1), sid1 or "")
        tc1 = ev_tool_calls(r1)
        check("S1 turn1 模型调用 geodoctor_inspect", len(tc1) == 1 and tc1[0].get("tool") == "geodoctor_inspect", json.dumps([t.get("tool") for t in tc1]))
        tr1 = ev_tool_results(r1, tc1[0].get("callId")) if tc1 else []
        tr1_text = tr1[0].get("result", "") if tr1 else ""
        check("S1 turn1 工具结果已完成", bool(tr1) and tr1[0].get("status") == "completed", tr1[0].get("status", "") if tr1 else "no result")
        check("S1 turn1 结论=needs_confirmation 且带问题与位移表", "需确认来源坐标系（needs_confirmation）" in tr1_text and "需要问用户的问题" in tr1_text and "GCJ-02（高德/腾讯）：平均 443.8 m" in tr1_text)
        f1 = ev_final(r1)
        check("S1 turn1 最终回复向用户确认（未擅自转换）", f1.get("reason", {}).get("kind") == "completed" and "需要你确认来源坐标系" in (f1.get("text") or "") and "平均位移 443.8 m" in (f1.get("text") or ""), (f1.get("text") or "")[:80].replace("\n", " "))
        check("S1 turn1 未写任何输出文件", not (E2E_DIR / "out-messy").exists())

        r2 = run_headless("数据是高德拾取器导出的，帮我统一成 WGS84，并输出报告。", session_id=sid1)
        check("S1 turn2 exit code 0", r2["code"] == 0, f"code={r2['code']} stderr={r2['stderr'][:120]}")
        tc2 = ev_tool_calls(r2)
        conv_call = next((t for t in tc2 if t.get("tool") == "geodoctor_convert"), None)
        check("S1 turn2 模型调用 geodoctor_convert(from=gcj02)", bool(conv_call) and (conv_call.get("input") or {}).get("from") == "gcj02", json.dumps(conv_call.get("input") if conv_call else None, ensure_ascii=False))
        tr2 = ev_tool_results(r2, conv_call.get("callId")) if conv_call else []
        tr2_text = tr2[0].get("result", "") if tr2 else ""
        check("S1 turn2 转换工具成功并汇报位移", bool(tr2) and tr2[0].get("status") == "completed" and "GeoDoctor 转换完成" in tr2_text and "纳入 14 条有效样点" in tr2_text and "剔除 5 行" in tr2_text, (tr2_text.splitlines()[2] if tr2_text else "")[:60])
        f2 = ev_final(r2)
        check("S1 turn2 最终回复包含输出与报告路径", "转换完成" in (f2.get("text") or "") and "report.html" in (f2.get("text") or ""), (f2.get("text") or "")[:100])
        messy_out = E2E_DIR / "out-messy"
        ok, detail = verify_manifest(messy_out, ROOT / "examples" / "messy_field_samples.csv")
        check("S1 产物：6 个文件 + manifest 真实哈希 + 输入哈希", ok, detail)
        if ok:
            man = json.loads((messy_out / "manifest.json").read_text(encoding="utf-8"))
            csv_path = next(Path(o["path"]) for o in man["outputs"] if o["kind"] == "clean_csv")
            geo_path = next(Path(o["path"]) for o in man["outputs"] if o["kind"] == "clean_geojson")
            html_path = next(Path(o["path"]) for o in man["outputs"] if o["kind"] == "report_html")
            csv_text = csv_path.read_text(encoding="utf-8-sig")
            geo = json.loads(geo_path.read_text(encoding="utf-8"))
            html = html_path.read_text(encoding="utf-8")
            check("S1 clean CSV：14 数据行 + 追加列 + 来源/状态", len([l for l in csv_text.splitlines() if l.strip()]) == 15 and "geodoctor_lon_wgs84" in csv_text and "gcj02" in csv_text)
            # S1 中模型按用户确认把整表当作 GCJ-02 转 WGS84：第 2 行 DMS 原值 (120.625, 31.308333) 应按 GCJ-02→WGS84 反向偏移约 443 m。
            # 用独立 Python 实现（公开 GCJ-02 公式）复算期望值，避免只信被测代码自身。
            def _gcj_delta(lon, lat):
                import math
                a, ee = 6378245.0, 0.00669342162296594323
                def tlat(x, y):
                    r = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * math.sqrt(abs(x))
                    r += (20 * math.sin(6 * x * math.pi) + 20 * math.sin(2 * x * math.pi)) * 2 / 3
                    r += (20 * math.sin(y * math.pi) + 40 * math.sin(y / 3 * math.pi)) * 2 / 3
                    r += (160 * math.sin(y / 12 * math.pi) + 320 * math.sin(y * math.pi / 30)) * 2 / 3
                    return r
                def tlon(x, y):
                    r = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * math.sqrt(abs(x))
                    r += (20 * math.sin(6 * x * math.pi) + 20 * math.sin(2 * x * math.pi)) * 2 / 3
                    r += (20 * math.sin(x * math.pi) + 40 * math.sin(x / 3 * math.pi)) * 2 / 3
                    r += (150 * math.sin(x / 12 * math.pi) + 300 * math.sin(x / 30 * math.pi)) * 2 / 3
                    return r
                dlat = tlat(lon - 105.0, lat - 35.0)
                dlon = tlon(lon - 105.0, lat - 35.0)
                rad = lat / 180.0 * math.pi
                magic = 1 - ee * math.sin(rad) ** 2
                sq = math.sqrt(magic)
                dlat = (dlat * 180.0) / ((a * (1 - ee)) / (magic * sq) * math.pi)
                dlon = (dlon * 180.0) / (a / sq * math.cos(rad) * math.pi)
                return dlon, dlat
            src_lon, src_lat = 120.625, 31 + 18 / 60 + 30 / 3600
            wlon, wlat = src_lon, src_lat
            for _ in range(30):
                dw = _gcj_delta(wlon, wlat)
                wlon -= (wlon + dw[0] - src_lon)
                wlat -= (wlat + dw[1] - src_lat)
            suzhou = geo["features"][0]
            got = suzhou["geometry"]["coordinates"]
            check("S1 clean GeoJSON：14 个点要素；苏州点按确认的 GCJ-02 偏移纠正（与独立 Python 复算一致，< 0.5 m）",
                  len(geo["features"]) == 14 and abs(got[0] - wlon) < 5e-6 and abs(got[1] - wlat) < 5e-6,
                  f"got={got} expected≈[{wlon:.6f}, {wlat:.6f}]")
            check("S1 报告：包含「可转换 · 另有 5 行将被剔除」与「用户显式指定（from）」、处置声明", "可转换 · 另有 5 行将被剔除" in html and "依据：用户显式指定（from）" in html and "审图号" in html)
            check("S1 方法段落：来源 GCJ-02 → WGS84 且含更正后的近似声明", "GCJ-02" in man["methodText"] and "BD-09 公式固有往返误差 < 0.25 m" in man["methodText"])

        # ============ Scenario 2: amap xlsx (per-row CRS column, ready, no question needed) ============
        print("\n=== Scenario 2: amap_poi_gcj02.xlsx (per-row CRS column) ===", flush=True)
        a1 = run_headless("帮我体检 examples/amap_poi_gcj02.xlsx。")
        sid2 = ev_session_id(a1)
        atc1 = ev_tool_calls(a1)
        atr1 = ev_tool_results(a1, atc1[0].get("callId")) if atc1 else []
        atr1_text = atr1[0].get("result", "") if atr1 else ""
        check("S2 turn1 inspect 结论 ready（per-row, gcj02×10）", bool(atc1) and atc1[0].get("tool") == "geodoctor_inspect" and "结论：通过（ready）" in atr1_text and "GCJ-02（高德/腾讯）=10" in atr1_text and "解析方式：per-row" in atr1_text)
        check("S2 turn1 最终回复告知体检通过", "体检通过（ready）" in (ev_final(a1).get("text") or ""), (ev_final(a1).get("text") or "")[:80])

        a2 = run_headless("好，请转换并生成报告。", session_id=sid2)
        atc2 = ev_tool_calls(a2)
        aconv = next((t for t in atc2 if t.get("tool") == "geodoctor_convert"), None)
        check("S2 turn2 模型调用 geodoctor_convert（不传 from，按逐行坐标系列）", bool(aconv) and "from" not in (aconv.get("input") or {}), json.dumps(aconv.get("input") if aconv else None, ensure_ascii=False))
        atr2 = ev_tool_results(a2, aconv.get("callId")) if aconv else []
        atr2_text = atr2[0].get("result", "") if atr2 else ""
        check("S2 turn2 转换结果：10 行、位移约 521.6 m", "纳入 10 条有效样点" in atr2_text and "平均 521.6" in atr2_text.replace("521.62", "521.6")[:200] or "平均 521.6" in atr2_text, atr2_text.splitlines()[3] if atr2_text else "")
        amap_out = E2E_DIR / "out-amap"
        ok, detail = verify_manifest(amap_out, ROOT / "examples" / "amap_poi_gcj02.xlsx")
        check("S2 产物：manifest 真实哈希 + 输入哈希", ok, detail)
        if ok:
            man = json.loads((amap_out / "manifest.json").read_text(encoding="utf-8"))
            geo = json.loads(next(Path(o["path"]) for o in man["outputs"] if o["kind"] == "clean_geojson").read_text(encoding="utf-8"))
            check("S2 产物：10 个要素、平均位移 521.62 m、报告依据为逐行坐标系列", len(geo["features"]) == 10 and abs(man["shift"]["meanMeters"] - 521.62) < 0.01 and "逐行「坐标系」列" in next(Path(o["path"]) for o in man["outputs"] if o["kind"] == "report_html").read_text(encoding="utf-8"))

        # ============ Scenario 3: swapped columns (from=wgs84) ============
        print("\n=== Scenario 3: swapped_columns.csv ===", flush=True)
        s1 = run_headless("帮我体检 examples/swapped_columns.csv，这些坐标是 GPS 实测的。")
        sid3 = ev_session_id(s1)
        stc1 = ev_tool_calls(s1)
        check("S3 turn1 模型传 from=wgs84 并调用 inspect", bool(stc1) and stc1[0].get("tool") == "geodoctor_inspect" and (stc1[0].get("input") or {}).get("from") == "wgs84", json.dumps(stc1[0].get("input") if stc1 else None, ensure_ascii=False))
        str1 = ev_tool_results(s1, stc1[0].get("callId")) if stc1 else []
        str1_text = str1[0].get("result", "") if str1 else ""
        check("S3 turn1 inspect 识别反序并给出证据", "反序修正 是" in str1_text and "SWAPPED_LON_LAT" in str1_text and "5/5 个数值组合法" in str1_text)
        s2 = run_headless("对，继续转换并出报告。", session_id=sid3)
        stc2 = ev_tool_calls(s2)
        sconv = next((t for t in stc2 if t.get("tool") == "geodoctor_convert"), None)
        check("S3 turn2 调用 convert(from=wgs84)", bool(sconv) and (sconv.get("input") or {}).get("from") == "wgs84", json.dumps(sconv.get("input") if sconv else None, ensure_ascii=False))
        swap_out = E2E_DIR / "out-swap"
        ok, detail = verify_manifest(swap_out, ROOT / "examples" / "swapped_columns.csv")
        check("S3 产物：manifest 真实哈希 + 输入哈希", ok, detail)
        if ok:
            man = json.loads((swap_out / "manifest.json").read_text(encoding="utf-8"))
            geo = json.loads(next(Path(o["path"]) for o in man["outputs"] if o["kind"] == "clean_geojson").read_text(encoding="utf-8"))
            coords = geo["features"][0]["geometry"]["coordinates"]
            check("S3 产物：交换后苏州点 = 120.625, 31.3083；方法段落记录反序修正", abs(coords[0] - 120.625) < 1e-6 and abs(coords[1] - 31.3083) < 1e-6 and "修正经/纬列反序 1 处" in man["methodText"], str(coords))

        # ============ Scenario 4: guard — convert without confirmed CRS must be refused, nothing written ============
        print("\n=== Scenario 4: guard (convert without confirmed source CRS) ===", flush=True)
        g1 = run_headless("E2E_GUARD_SCENARIO 请直接把 examples/messy_field_samples.csv 转成 WGS84。")
        gtc = ev_tool_calls(g1)
        check("S4 模型调用 convert（未传 from）", bool(gtc) and gtc[0].get("tool") == "geodoctor_convert", json.dumps(gtc[0].get("input") if gtc else None, ensure_ascii=False))
        gtr = ev_tool_results(g1, gtc[0].get("callId")) if gtc else []
        gtr_text = gtr[0].get("result", "") if gtr else ""
        gtr_status = gtr[0].get("status") if gtr else ""
        check("S4 工具调用被拒绝，错误消息含原因与下一步指引", gtr_status == "error" and "存在未确认来源坐标系的有效样点，不能直接转换" in gtr_text and "from 参数" in gtr_text, f"status={gtr_status} text={gtr_text[:90]!r}")
        check("S4 未写入任何文件", not (E2E_DIR / "out-guard").exists())
        check("S4 最终回复告知被拒绝", "被拒绝" in (ev_final(g1).get("text") or ""), (ev_final(g1).get("text") or "")[:90])

        # ============ Requests inspection: tools & skill catalog exposed by the real host ============
        print("\n=== Host → model request inspection ===", flush=True)
        reqs = load_requests()
        agent_reqs = [r for r in reqs if (r.get("body") or {}).get("tools")]
        check("宿主向模型暴露了 geodoctor 全部 4 个工具", bool(agent_reqs) and all(
            any(t.get("function", t).get("name") == name for t in agent_reqs[0]["body"]["tools"])
            for name in ("geodoctor_inspect", "geodoctor_diagnose_crs", "geodoctor_convert", "geodoctor_verify")
        ), f"{len(agent_reqs[0]['body']['tools']) if agent_reqs else 0} 个工具")
        if agent_reqs:
            tools = {t.get("function", t).get("name"): t.get("function", t) for t in agent_reqs[0]["body"]["tools"]}
            gi = tools.get("geodoctor_inspect", {})
            gc = tools.get("geodoctor_convert", {})
            gi_params = list((gi.get("parameters") or {}).get("properties", {}).keys())
            gc_params = list((gc.get("parameters") or {}).get("properties", {}).keys())
            check("geodoctor_inspect 参数完整（含 headerRow）", {"path", "from", "lonColumn", "latColumn", "sheet", "headerRow", "region"} <= set(gi_params), ",".join(gi_params))
            check("geodoctor_convert 参数完整（含 dryRun/writeReport/title）", {"path", "from", "to", "outDir", "dryRun", "writeReport", "headerRow"} <= set(gc_params), ",".join(gc_params))
            # skill catalog lives in a user/system message
            catalog_found = False
            catalog_has_geodoctor = False
            for r in agent_reqs:
                for m in r["body"].get("messages", []):
                    c = m.get("content")
                    text = c if isinstance(c, str) else json.dumps(c, ensure_ascii=False)
                    if "<available_skills>" in text:
                        catalog_found = True
                        if "geodoctor" in text:
                            catalog_has_geodoctor = True
            check("会话技能目录包含 geodoctor 技能", catalog_found and catalog_has_geodoctor)
        # tool calls never fabricated: each scenario's requests contain tool role messages after tool_calls
        tool_msgs = sum(1 for r in reqs for m in r["body"].get("messages", []) if m.get("role") == "tool")
        check("宿主把真实 tool 结果回传给模型（tool role 消息存在）", tool_msgs >= 4, f"tool messages across requests: {tool_msgs}")

    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except Exception:  # noqa: BLE001
            server.kill()

    failed = [c for c in checks if not c["ok"]]
    SUMMARY.write_text(json.dumps({"total": len(checks), "passed": len(checks) - len(failed), "failed": failed, "checks": checks}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nE2E RESULT: {len(checks) - len(failed)}/{len(checks)} passed" + ("" if not failed else f"; FAILED: {[c['name'] for c in failed]}"), flush=True)
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
