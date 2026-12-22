# E2E 测试（真实 DeepSeek Harness 宿主）

本目录是 GeoDoctor 的**端到端测试脚本**：在真实的 DeepSeek Harness（DSH）宿主中安装 `release/dsh-geodoctor-0.1.1.tgz`，通过真实会话驱动 `geodoctor_inspect` / `geodoctor_convert` / `geodoctor` 技能，最后校验落盘产物与审计清单。

> 所有测试都使用独立的 `DSH_HOME=<项目>/.scratch/dsh-home` 与临时 profile（`e2e-headless` / `e2e-web` / `e2e-real`），**不会触碰你日常使用的 `~/.dsh`（desktop profile 与凭据）**。
> 产物、日志、截图写入 `.scratch/e2e/`、`.scratch/e2e-real/`（不随作品打包）。
> 最近一次复跑：DSH **0.3.0-rc.4** + 插件 v0.1.1，L1 36/36、L2 8/8、L3 11/11（此前在 0.2.2-rc.5 上同样全过）；脚本会按 `package.json` 版本自动重装 tgz。

## 1. 三层 E2E 一览

| 层 | 脚本 | 模型 | 断言数（最近一次） | 需要什么 |
| --- | --- | --- | --- | --- |
| L1 真实宿主 · headless CLI | `run_headless_e2e.py` | 本地确定性 OpenAI 兼容假 LLM（`fake_llm.py`，脚本化 tool_calls） | **36/36** | Python 3、本机 DSH 桌面版内置 CLI（`dsh.cmd`） |
| L2 真实宿主 · Web UI 浏览器 | `run_web_e2e.py` | 同上（假 LLM） | **8/8** | 追加 Python `playwright` + Chromium/Edge/Chrome |
| L3 真实宿主 · 真实模型 | `run_real_model_e2e.py`（可选） | 真实 DeepSeek 模型（`deepseek-official` / `deepseek-flash`） | **11/11**（2 次独立运行均通过） | 环境变量 `DEEPSEEK_API_KEY`（不会读取或打印你的凭据文件） |

DSH 路径默认取本机桌面版内置 CLI：
`D:\Programming\DeepSeek_Harness\DeepSeek_Harness_software\resources\runtime\cli\bin\dsh.cmd`，可用环境变量 `DSH_CMD` 覆盖。

## 2. 运行

```bash
# L1：真实宿主 headless + 假模型（零凭据、确定性、可反复跑；自动 bootstrap profile 并安装 tgz）
python e2e/run_headless_e2e.py

# L2：真实宿主 Web UI + 浏览器（Playwright 操作聊天界面，两轮对话）
python e2e/run_web_e2e.py

# L3（可选）：真实模型（先用 release 打包好 tgz：npm run pack:tgz）
#   PowerShell:  $env:DEEPSEEK_API_KEY="sk-..."; python e2e/run_real_model_e2e.py
#   bash:        DEEPSEEK_API_KEY=sk-... python e2e/run_real_model_e2e.py
```

> 首次运行前若 `release/dsh-geodoctor-0.1.1.tgz` 不存在，请先执行 `npm run pack:tgz`。
> 脚本会自动用 `--from-default-profile headless|web` 在 `.scratch/dsh-home/profiles/` 创建 profile、写入假 provider 配置（仅 L1/L2）、并 `dsh plugin add` 安装 tgz。

## 3. 覆盖的场景（L1 假模型脚本化，L2/L3 同理）

1. **来源不明 → 只问不猜 → 确认后转换**（`examples/messy_field_samples.csv`）
   - 第 1 轮：模型调用 `geodoctor_inspect` → 工具返回 `needs_confirmation` + 位移表 + 唯一问题；模型回复向用户确认，**不写任何文件**。
   - 第 2 轮（`--session-id` 续会话）：用户答「高德拾取器导出」→ 模型调用 `geodoctor_convert(from=gcj02)` → 6 个输出文件落盘、manifest 5 个输出真实哈希、输入哈希一致；模型汇报 14 有效 / 5 剔除 / 平均位移 443.8 m。
2. **数据自带逐行坐标系列（per-row）**（`examples/amap_poi_gcj02.xlsx`）
   - `inspect` 结论 `ready`（`解析方式：per-row`，GCJ-02 ×10）→ 模型直接 `convert`（不传 `from`）→ 平均位移 521.62 m、10 个要素、报告标明「依据：逐行「坐标系」列」。
3. **经纬列反序**（`examples/swapped_columns.csv`）
   - 模型带 `from=wgs84` 体检 → 识别反序并给出证据（`SWAPPED_LON_LAT`，5/5 合法 vs 0/5）→ 转换后苏州点为 `120.625, 31.3083`，方法段落记录「修正经/纬列反序 1 处」。
4. **守卫：来源未确认直接要求转换**（L1 场景 4 / `E2E_GUARD_SCENARIO`）
   - 模型直接调用 `geodoctor_convert`（不传 `from`）→ 真实宿主返回 `status=error`，错误消息为「存在未确认来源坐标系的有效样点，不能直接转换。请先向用户确认数据来源，再通过 from 参数指定来源坐标系（…）」；**未写入任何文件**。
5. **宿主 → 模型请求检查**（L1 自动断言）
   - 真实宿主向模型暴露 `geodoctor_inspect` / `geodoctor_convert` 两个工具（参数含 `headerRow`、`dryRun`、`writeReport` 等）；
   - 会话的 `<available_skills>` 目录包含 `geodoctor` 技能；真实 tool 结果以 `role: "tool"` 回传给模型。
6. **真实模型（L3）**
   - 真实模型在每个场景都会先调用 `skill({name:"geodoctor"})` 加载技能，再按红线：`inspect` → 来源不明时提问（不转换）→ 用户确认后 `convert(from=gcj02)`；最终汇报的数字（10 条 / 521.62 m、14 条 / 5 剔除 / 443.8 m）与工具输出一致。

## 4. 假 LLM（`fake_llm.py`）说明

- 一个本地 `127.0.0.1:18080` 的 OpenAI Chat Completions 兼容服务（支持 `stream: true` SSE），按请求消息里的文件路径选择场景，按「已出现的 assistant 消息条数」决定下一步动作：发出脚本化 `tool_calls` 或根据上一条真实工具渲染文本组织最终回复。
- 每次请求（含 DSH 发来的完整 system prompt / tools / messages）都记录到 `requests.jsonl`（`FAKE_LLM_LOG` 可改路径），供断言模型可见上下文。
- 它只用于确定性验证宿主↔插件↔工具链路，不代表模型推理质量；真实模型验证见 L3。

## 5. 实测中由 E2E 发现并修复的问题

| 发现 | 修复 |
| --- | --- |
| 模型直接 `geodoctor_convert`（无 `from`）时，返回给模型的错误只有原因、没有下一步指引 | `CRS_REQUIRED` 的错误消息补充「请先向用户确认数据来源，再通过 from 参数指定来源坐标系（wgs84 / cgcs2000 / gcj02 / bd09 / epsg3857）」；重跑 L1 守卫场景断言通过 |
| Web UI 默认工作区为 `D:\\Documents\\deepseek-harness\\default-workspace`（不是启动目录），相对路径示例文件找不到 | 工具正确返回 `FILE_NOT_FOUND` 并给出绝对路径；E2E 脚本改用绝对路径传参（真实用户按提示提供正确路径即可） |
| 原生 `cmd /c dsh.cmd` 启动的 Electron 子进程在脚本 terminate 后仍存活、占用日志文件/端口 | E2E 脚本 teardown 改用 `taskkill /PID <pid> /T /F` 结束进程树 |

## 6. 已知边界

- 未在桌面端 Electron GUI 里手工点击「智能体广场 → 插件 → 本地 .tgz」：桌面端就是 L2 所验证的 Web UI + 同一宿主加载机制；CLI 安装路径已实测。
- L1/L2 的假 LLM 以 `e2e-headless` / `e2e-web` 的 `.scratch/dsh-home` 为运行目录；`run_web_e2e.py` 会在结束时关闭宿主与假模型进程。
- L3 会消耗你的 DeepSeek API 额度（一次完整运行约 2 个会话、4 次模型调用）；不设置 `DEEPSEEK_API_KEY` 时脚本直接跳过（退出码 2）。
