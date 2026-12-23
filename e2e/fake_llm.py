#!/usr/bin/env python3
"""Deterministic scripted OpenAI-compatible LLM stub for GeoDoctor DSH E2E tests.

Logs every request (redacting Authorization) to requests.jsonl and responds as a
scripted model: per-dataset scenarios chosen by keywords found in the user task
text (so the same server can serve multiple sessions sequentially).

Run: python fake_llm.py [port]
"""
from __future__ import annotations

import json
import os
import re
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent  # 项目根（本脚本可位于 <项目>/e2e/ 或 <项目>/.scratch/e2e/）
LOG_PATH = Path(os.environ.get("FAKE_LLM_LOG") or (HERE / "requests.jsonl"))
_LOG_LOCK = threading.Lock()

def _ex(rel: str) -> str:
    return str(ROOT / rel)

# Per-session scripted actions. The action index equals the number of assistant messages
# already present in the incoming request (each model reply — tool-call or final text — adds one).
_ACTIONS = {
    "messy": [
        ("tool", "geodoctor_inspect", {"path": _ex("examples/messy_field_samples.csv")}),
        ("final",),
        ("tool", "geodoctor_convert", {
            "path": _ex("examples/messy_field_samples.csv"),
            "from": "gcj02",
            "outDir": _ex(".scratch/e2e/out-messy"),
            "title": "E2E · messy_field_samples",
        }),
        ("final",),
    ],
    "amap": [
        ("tool", "geodoctor_inspect", {"path": _ex("examples/amap_poi_gcj02.xlsx")}),
        ("final",),
        ("tool", "geodoctor_convert", {
            "path": _ex("examples/amap_poi_gcj02.xlsx"),
            "outDir": _ex(".scratch/e2e/out-amap"),
            "title": "E2E · amap_poi_gcj02",
        }),
        ("final",),
    ],
    "guard": [
        ("tool", "geodoctor_convert", {
            "path": _ex("examples/messy_field_samples.csv"),
            "outDir": _ex(".scratch/e2e/out-guard"),
        }),
        ("final",),
    ],
    "swap": [
        ("tool", "geodoctor_inspect", {"path": _ex("examples/swapped_columns.csv"), "from": "wgs84"}),
        ("final",),
        ("tool", "geodoctor_convert", {
            "path": _ex("examples/swapped_columns.csv"),
            "from": "wgs84",
            "outDir": _ex(".scratch/e2e/out-swap"),
            "title": "E2E · swapped_columns",
        }),
        ("final",),
    ],
}


def redact_auth(headers) -> dict:
    out = {}
    for k, v in headers.items():
        if k.lower() in ("authorization", "x-api-key", "cookie"):
            out[k] = "<redacted>"
        else:
            out[k] = v
    return out


def message_texts(messages: list) -> list[str]:
    texts = []
    for m in messages:
        c = m.get("content")
        if isinstance(c, str):
            texts.append(c)
        elif isinstance(c, list):
            for part in c:
                if isinstance(part, dict) and isinstance(part.get("text"), str):
                    texts.append(part["text"])
    return texts


def detect_scenario(messages: list) -> str:
    joined = "\n".join(message_texts(messages))
    if "E2E_GUARD_SCENARIO" in joined:
        return "guard"
    for key, needle in (
        ("messy", "messy_field_samples"),
        ("amap", "amap_poi_gcj02"),
        ("swap", "swapped_columns"),
    ):
        if needle in joined:
            return key
    return "messy"


def last_tool_result(messages: list) -> tuple[str | None, str | None]:
    """Return (last tool name, last tool result text)."""
    last_name = None
    last_content = None
    for m in messages:
        if m.get("role") == "assistant" and m.get("tool_calls"):
            last_name = m["tool_calls"][-1].get("function", {}).get("name")
        if m.get("role") == "tool":
            c = m.get("content")
            if isinstance(c, str):
                last_content = c
            elif isinstance(c, list):
                last_content = "\n".join(p.get("text", "") for p in c if isinstance(p, dict))
    return last_name, last_content


def summarize_tool_result(text: str | None) -> dict:
    """Extract a JSON object from the tool result text if present (prefers fenced/standalone JSON)."""
    if not text:
        return {}
    candidates = re.findall(r"```(?:json)?\s*([\s\S]*?)```", text)
    candidates.append(text)
    for cand in reversed(candidates):
        cand = cand.strip()
        start = cand.find("{")
        end = cand.rfind("}")
        if start < 0 or end <= start:
            continue
        try:
            return json.loads(cand[start : end + 1])
        except Exception:  # noqa: BLE001
            continue
    return {}


def next_decision(messages: list) -> dict:
    scenario = detect_scenario(messages)
    actions = _ACTIONS[scenario]
    assistant_count = sum(1 for m in messages if m.get("role") == "assistant")
    if assistant_count >= len(actions):
        return {"kind": "text", "text": "（脚本动作已结束）"}
    action = actions[assistant_count]
    if action[0] == "tool":
        return {
            "kind": "tool",
            "tool": action[1],
            "args": action[2],
            "id": f"call_e2e_{scenario}_{assistant_count + 1}",
        }
    # ("final",) — build a natural-language reply from the latest tool's rendered text.
    tool_name, tool_text = last_tool_result(messages)
    text = tool_text or ""
    if tool_name == "geodoctor_inspect":
        if "needs_confirmation" in text:
            m = re.search(r"需要问用户的问题：(.+)", text)
            q = m.group(1).strip() if m else "请确认来源坐标系"
            hyps = re.findall(r"^\s*-\s+(.+?)：平均 ([\d.]+) m / 最大 ([\d.]+) m", text, re.M)
            lines = [f"体检完成：需要你确认来源坐标系——{q}"]
            for name, mean, mx in hyps:
                lines.append(f"- {name}: 平均位移 {mean} m / 最大 {mx} m")
            return {"kind": "text", "text": "\n".join(lines)}
        m = re.search(r"统计：(.+)", text)
        summary = m.group(1).strip() if m else ""
        return {"kind": "text", "text": f"体检通过（ready）：{summary}。是否需要我统一转换并生成报告？"}
    if tool_name == "geodoctor_convert":
        if "CRS_REQUIRED" in text or "GeoDoctor 转换完成" not in text:
            return {"kind": "text", "text": "转换被拒绝（未能写入文件）：" + text[:200].replace("\n", " ")}
        kinds = re.findall(r"^\s*-\s*\[(\w+)\]", text, re.M)
        m = re.search(r"水平位移：平均 ([\d.]+) m / 最大 ([\d.]+) m", text)
        rep = re.search(r"\[report_html\] (.+?)(?:（|\n|$)", text)
        mean = m.group(1) if m else "?"
        report = rep.group(1).strip() if rep else "?"
        return {"kind": "text", "text": f"转换完成：输出文件 {', '.join(kinds) or '无'}；平均水平位移 {mean} m；报告 {report}。"}
    return {"kind": "text", "text": "好的。"}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):  # quiet default logging
        pass

    def _read_json(self):
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b""
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception:  # noqa: BLE001
            return {"_raw": raw.decode("utf-8", "replace")}

    def _send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _send_sse(self, chunks: list[dict]):
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream; charset=utf-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Connection", "keep-alive")
        self.end_headers()
        for ch in chunks:
            payload = f"data: {json.dumps(ch, ensure_ascii=False)}\n\n".encode("utf-8")
            self.wfile.write(payload)
            self.wfile.flush()
        self.wfile.write(b"data: [DONE]\n\n")
        self.wfile.flush()

    def do_GET(self):
        if self.path.rstrip("/").endswith("/models"):
            self._send_json({"object": "list", "data": [{"id": "fake-model", "object": "model"}]})
            return
        self._send_json({"error": "not found"}, 404)

    def do_POST(self):
        body = self._read_json()
        entry = {
            "ts": time.strftime("%H:%M:%S"),
            "path": self.path,
            "headers": redact_auth(self.headers),
            "body": body,
        }
        with _LOG_LOCK, LOG_PATH.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")

        messages = body.get("messages") or []
        tools = body.get("tools") or []
        stream = bool(body.get("stream"))
        model = body.get("model") or "fake-model"
        created = int(time.time())
        cmpl_id = f"chatcmpl-e2e-{created}"

        # Auxiliary calls (title generation etc.): either no tools, or instructions mention title/summarize.
        is_agent = bool(tools)
        if not is_agent:
            text = "样点坐标体检与纠偏"
            if stream:
                self._send_sse(
                    [
                        {"id": cmpl_id, "object": "chat.completion.chunk", "created": created, "model": model,
                         "choices": [{"index": 0, "delta": {"role": "assistant", "content": text}, "finish_reason": None}]},
                        {"id": cmpl_id, "object": "chat.completion.chunk", "created": created, "model": model,
                         "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}]},
                    ]
                )
            else:
                self._send_json({"id": cmpl_id, "object": "chat.completion", "created": created, "model": model,
                                 "choices": [{"index": 0, "message": {"role": "assistant", "content": text}, "finish_reason": "stop"}],
                                 "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2}})
            return

        decision = next_decision(messages)
        if decision["kind"] == "tool":
            args_json = json.dumps(decision["args"], ensure_ascii=False)
            tc = {"id": decision["id"], "type": "function", "function": {"name": decision["tool"], "arguments": args_json}}
            if stream:
                self._send_sse(
                    [
                        {"id": cmpl_id, "object": "chat.completion.chunk", "created": created, "model": model,
                         "choices": [{"index": 0, "delta": {"role": "assistant", "content": None, "tool_calls": [
                             {"index": 0, "id": tc["id"], "type": "function", "function": {"name": tc["function"]["name"], "arguments": args_json}}]},
                             "finish_reason": None}]},
                        {"id": cmpl_id, "object": "chat.completion.chunk", "created": created, "model": model,
                         "choices": [{"index": 0, "delta": {}, "finish_reason": "tool_calls"}]},
                    ]
                )
            else:
                self._send_json({"id": cmpl_id, "object": "chat.completion", "created": created, "model": model,
                                 "choices": [{"index": 0, "message": {"role": "assistant", "content": None, "tool_calls": [tc]}, "finish_reason": "tool_calls"}],
                                 "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2}})
            return

        text = decision.get("text") or "好的。"
        if stream:
            self._send_sse(
                [
                    {"id": cmpl_id, "object": "chat.completion.chunk", "created": created, "model": model,
                     "choices": [{"index": 0, "delta": {"role": "assistant", "content": text}, "finish_reason": None}]},
                    {"id": cmpl_id, "object": "chat.completion.chunk", "created": created, "model": model,
                     "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}]},
                ]
            )
        else:
            self._send_json({"id": cmpl_id, "object": "chat.completion", "created": created, "model": model,
                             "choices": [{"index": 0, "message": {"role": "assistant", "content": text}, "finish_reason": "stop"}],
                             "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2}})


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 18080
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"fake_llm listening on http://127.0.0.1:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
