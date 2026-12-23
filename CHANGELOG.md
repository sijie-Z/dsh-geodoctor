# Changelog

本项目遵循语义化版本。格式参考 Keep a Changelog。

## [0.2.1] — 2026-12-23

盲测缺陷修复、Agent 护栏下沉、HTML/SVG 报告视觉升级与全量文档口径对齐。

### Fixed

- **合并坐标列识别（blind test ④ 硬 Bug）**：`src/columns.js` 扩充 `COMBINED_NAMES`（补齐 `loc`/`pos`/`position`/`point`/`rawcoord` 等常见缩写），`src/load.js` 新增基于单元格内容的 `sniffCombinedColumn()` 兜底嗅探，并移除两处过时的“请先拆分”提示文案；同时新增测绘/规划表常见的 `E`/`N` 成对列识别（`east`/`north`/`东向`/`北向` 与仅成对启用的单字母 `E`/`N`，修复 blind test ③ 首次调用报错需重试的问题）。
- **Agent 体验护栏下沉（ blind test ① 防劫持）**：`src/render-text.js` 在 `needs_confirmation` 时直接输出渐进式披露约束（先用 1–2 句结论 + 位移表确认唯一问题，确认前不落盘、不生成长篇 Word/PDF）；在 `mixed_crs_suspected` 时明确提示严禁整表按单一坐标系转换并先向数据提供者核实来源渠道；`skills/geodoctor/SKILL.md` 扩充 `whenToUse` 触发词。
- **Shapefile `.zip` 反推异步入口**：`src/diagnose-crs.js` 新增 `diagnoseCrsAsync()` 并接入 `index.js` 与 `bin/geodoctor.js`（修复此前 `.zip` 在反推入口抛出同步错误的问题）。
- **报告 HTML 与 SVG 视觉与文案修复**：
  - 修复 `Clark-Evans` 卡片判定文字重复出现的问题；千分位格式化大面积数值；「投影畸变与推荐 EPSG」更正为「投影畸变与推荐投影」。
  - 多源坐标系 KPI 卡片改为简洁标题（如 `5 种来源 → WGS84`）+ 分来源标签胶囊，不再换行挤压。
  - 修复 `sourceBasisText` 在 `resolution === 'unknown'` 时误回退为「用户显式指定」的问题；`本文件（生成中）` 改为 `本报告文件`；时间戳改为可读 UTC 格式（`title` 保留原始 ISO）。
  - 优化零问题状态、问题级别左色条、表格 `word-break: keep-all`（避免「行」字孤立折行）、暗色 `reproduce.py` 折叠区与打印样式。
  - `map.svg` 增加浅灰虚线经纬网与标签浅色描边光晕；标准画布下 `avoidLabelOverlap` 同时避让指北针与比例尺。
- **其他一致性修复**：`CRS_REQUIRED` 报错提示补齐高斯-克吕格 / UTM 示例；`renderDiagnoseText` 补齐中文结论映射；修正 `index.js` 过时注释与 `src/crs-proj.js` 注释编号。

### Docs

- 全量对齐 `README.md`、`提交说明.md`、`docs/产品说明.md`、`docs/演示脚本.md`、`docs/用户试用与反馈计划.md` 与 `docs/评测与测试报告.md` 至 `v0.2.1`（统一 4 工具 + 1 Skill、预打包开源复用矩阵、342 项测试与 28 项示例断言），补充 4 道真实盲测案例表现。

## [0.2.0] — 2026-12-23

面向地学 AI4S 的重大架构升级：从「单表经纬度清洗转换工具」升维为「空间数据前置核验、逆问题诊断与可复现工作台」。

### Added

- **4 个正交 DeepSeek Harness 工具**（新增 2 个）：
  - `geodoctor_diagnose_crs`：大地测量逆问题反推（支持 `referencePath` 参考文件零手敲对拍与 1–N 个控制锚点 RMSE/系统偏差计算），内置**混合未知坐标系子群检测（`mixed_crs_suspected`）**与境外无偏移守卫。
  - `geodoctor_verify`：密码学完整性核验（校验输出目录或 `manifest.json` 全部输出与原始输入文件的 SHA-256 与字节数，支持跨机器便携复验）。
- **开源复用矩阵**（纯 JS、无原生编译依赖）：`proj4`（CGCS2000 3°/6° 高斯-克吕格与 WGS84 UTM，含带号自动识别与国内测绘 X/Y 轴序互换探测）、`@tmcw/togeojson` + `@xmldom/xmldom`（野外 GPX / KML）、`shpjs`（`.zip` Shapefile + `.prj`）、`wellknown`（WKT / EWKT 解析）。
- **建模前空间科学审计（`scienceAudit`）**：Web 墨卡托投影畸变数学审计与局部最优投影推荐、Monotone Chain 凸包 + Clark-Evans 最近邻指数 $R$ 与 $z$-score、GeoAI 空间数据泄露风险评估与 Spatial Block CV 推荐块尺度。
- **对标 `ropensci/CoordinateCleaner` 卫生规则**：新增 `EQUAL_LON_LAT`（`cc_equ`）与 `CENTROID_PLACEHOLDER`（`cc_cen`，公开省会/直辖市中心占位提醒）；以及局地空间离群点鲁棒检测 `SPATIAL_OUTLIER`（中位数 + MAD，含全国样本 `q75 > 500 km` 守卫）。
- **真实数据接入与使用体感升级**：合并坐标列/WKT 自动拆解、Excel 多 Sheet 自动跳过封面页、Windows 拖拽路径引号剥离、含带号高斯-克吕格反算质心经纬度进入 `needs_confirmation`（不再冷冰冰 `blocked`）、`hypothesisPreview: true` 导出三假设对照图层 `hypotheses_compare.geojson`。
- **可复现交付与零 `<script>` 交互报告**：每次转换自动产出 `reproduce.py`（SHA-256 校验 + `geopandas` 加载 + 推荐投影与 Block CV 注释）；`report.html` 新增纯 CSS radio 问题级别筛选、空间科学审计 3 卡片区、原生 `<details>` 复现折叠块与便携 `relativePath` 脱敏路径；`map.svg` 在局地纠偏像素位移 ≥ 3 px 时绘制位移向量。
- **新示例与测试**：新增 `cgcs2000_gk_zone40.csv`、`combined_wkt_samples.csv`、`field_track.gpx`、`examples/output/messy_needs_confirmation/report.html`；新增 5 组单元测试文件，测试总数提升至 **335 项全过**，示例断言提升至 **28 项全过**。

### Fixed

- 修正 `提交说明.md` 中关于真实模型 E2E 状态的矛盾表述。
- 修复 `detectProjectedCrsHint` 中东经 117°–125° 附近 Web 墨卡托与 6° 带 13 带数值区间重叠的问题（优先识别无歧义的 3° 带与中国范围 Web 墨卡托）。
- 修复 `parseCombinedCoord` 中 `normalizeCoordText` 把「经度/纬度」转成「经°/纬°」导致标签写法解析失败的问题。

## [0.1.1] — 2026-12-22

兼容性修复：DeepSeek Harness 桌面端升级到 0.3.0-rc.4 后，0.1.0 被宿主判为不兼容而跳过加载（`skipping profile bundle "dsh-geodoctor" ... incompatible with dsh 0.3.0-rc.4`）。

### Fixed

- `engines.dsh`、`dshhub.compatibility.dsh` 与 DSH peer 依赖范围由 `>=0.2.0-rc.1 <0.3.0-0` 放宽为 `>=0.2.0-rc.1 <0.4.0-0`：`<0.3.0-0` 会排除 0.3.0 的所有预发布版本（宿主使用 `semver.satisfies(..., { includePrerelease: true })`）。
- 版本号升至 0.1.1（CLI `--version`、报告与 manifest 的工具版本同步；预生成示例输出重新生成）。
- E2E 脚本按 `package.json` 版本自动重装插件 tgz（版本变化时不再复用旧安装）。

### Verified

- DSH 0.3.0-rc.4：L1 headless 假模型 36/36、L2 Web UI（Playwright）8/8、`github:sijie-Z/dsh-geodoctor` 与 v0.1.1 Release 附件安装后宿主正常加载。
- DSH 0.2.2-rc.5：317 项单测、ESLint、22 项示例断言、打包校验通过。

## [0.1.0] — 2026-12-22

首个公开版本：DeepSeek Harness 插件「GeoDoctor 经纬体检官」。

### Added

- **DSH 插件**（`dsh-geodoctor`）：
  - `geodoctor_inspect`：只读体检工具（CSV/TSV/XLSX/GeoJSON；列识别、度分秒解析、反序/投影/越界/零坐标/缺失/低精度/重复点/境外点检测；来源坐标系解析与假设位移表；`ready / needs_confirmation / blocked` 结论）。
  - `geodoctor_convert`：纠偏转换工具（逐行来源坐标系、目标坐标系可选、`dryRun` 预览；输出清洗 CSV/GeoJSON、`manifest.json`、`report.html`、`report.md`、`map.svg` 与 `methodText`）。
  - 随包技能 `geodoctor`（`skills/geodoctor/SKILL.md`）：工作流、红线（不猜坐标系、不编造、剔除必须交代、合规提醒）与示例。
  - 插件配置：`defaultOutputCrs`、`outputDirName`、`maxIssuesInResult`；`cordis.patch.yml` bundle patch。
- **确定性内核**（零运行时依赖）：
  - `src/crs.js`：WGS84 / CGCS2000 / GCJ-02 / BD-09 / EPSG:3857 互转（GCJ-02 迭代反算，境内往返 < 0.01 m（含粗矩形边界）；BD-09 公式固有往返 < 0.25 m）、别名归一化、线索提取、Haversine 距离。
  - `src/parse.js`：十进制度、度分秒（°′″ / 度分秒 / 空格 / 冒号 / 方向字母 / 中文方向 / 全角 / `60″` 进位）解析与小数位统计。
  - `src/columns.js`：中英文表头、X/Y、坐标系列、标签列、合并「经纬度」列识别。
  - `src/csv.js`：UTF-8/BOM/UTF-16/GBK 自动探测、分隔符嗅探、RFC 4180 解析。
  - `src/xlsx.js`：零依赖 XLSX 读取（ZIP 中央目录 + sharedStrings + inlineStr + 公式缓存值 + 多工作表）。
  - `src/geojson.js`：坐标遍历、变换、统计与 CRS 识别。
  - `src/inspect.js`：体检诊断内核（12+ 稳定问题代码、证据、假设位移、结论、摘要）。
  - `src/convert.js`：转换、位移统计、清洗输出、审计清单、方法学段落。
  - `src/report.js` / `src/svgmap.js` / `src/render-text.js`：自包含 HTML/Markdown 报告、SVG 点位示意图（经纬网/比例尺/指北针/图例/标签避让）、CLI 与工具文本渲染。
- **独立 CLI**：`bin/geodoctor.js`（`inspect` / `convert` / `--json` / `--dry-run` / `--no-report` / 编码与分隔符覆盖）。
- **示例**：8 个合成示例数据与 3 组预生成报告输出（`examples/output/`）。
- **测试与质量**：18 个测试文件、317 项测试（单元 / 集成 / CLI / 插件契约 / 真实 schema 校验 / 两轮审查回归）、ESLint 9、覆盖率行 99.7% / 分支 94.0%。
- **文档**：README、产品说明、评测与测试报告、用户试用与反馈计划、反馈记录、演示脚本。
- **真实宿主验证**：DeepSeek Harness 0.2.2-rc.5 桌面版内置 CLI 安装（`dsh plugin add`）、`--dump-config` / `--dump-config-schema`、Web 宿主启动日志确认工具与技能注册。

### Fixed（开发过程记录，详见 `docs/反馈记录.md`）

- 反序检测不再因个别越界行误判整表（改为「交换后合法数对比」+ 方向字母 + 中国范围三重保守证据）。
- 位移统计改为输入/输出各自坐标系表示间计算（修复 GCJ-02 → WGS84 位移被算成 0 的问题）。
- NFKC 将 `″` 分解为 `′′` 导致度分秒解析失败；`60″` 进位值可正确解析。
- 合并「经纬度」列、`X/Y` 列来源标记与说明、dry-run 不返回未写出的报告路径、GeoJSON 部分无效要素整体剔除并留痕、报告卡片排布与标签避让。

### Fixed（独立对抗性审查，2026-12-22，15 项，详见 `docs/评测与测试报告.md` 第 8 节）

- 列识别：`latency` / `lonely` / `经度说明` 不再被误认成经纬度列；备注类表头不再触发整表坐标系推断；表头与文件名坐标系线索冲突时退回待确认。
- 反序检测：至少 2 行且「交换后合法数严格增加」才考虑整表交换；方向字母证据需覆盖 ≥60% 行；单行或少数异常行不再触发整表交换。
- 坐标系名称：投影名称优先于基准面名称（`WGS 84 / Pseudo-Mercator` → EPSG:3857；UTM / 高斯-克吕格 → 不支持）；裸 `4326` / `4490` / `3857` 可识别。
- GeoJSON：以坐标位置为记录粒度，统计 / `excluded` / 输出三者一致；含无效坐标的要素整体剔除并标明 `PARTIAL_FEATURE`；非数字坐标报 `UNPARSEABLE_COORD` 而非静默跳过。
- `116.39°E`、`N39.9°` 等带 `°` 的十进制写法不再算作度分秒。
- 目标 EPSG:3857 且纬度超出 ±85.051° 时给出告警且不计入转换位移。
- 问题清单上限 500 并记录 `issueTotal` / `issuesTruncated`；报告不再把截断列表说成完整；报告「输出文件」包含报告自身与 `map.svg`。
- 空白 `outDir` 回落到默认输出目录（插件与 CLI）；`delimiter: "tab"` 对工具参数生效；跳过空行不再改变源文件行号；超多行不再栈溢出。
- 显式 `from` 与逐行坐标系列冲突时给出 `CRS_OVERRIDE` 警告；清洗 CSV 对 `= + - @` 开头的非数字单元格加单引号防公式注入。
- 新增 `test/review-regressions.test.js`（28 项回归测试）。

### Fixed（第二轮独立对抗性审查与交叉验证，2026-12-22，详见 `docs/评测与测试报告.md` 第 8–9 节）

- 反序检测：方向字母（N/S、E/W）覆盖 ≥60% 行时作为独立强证据，不再被「合法率提升」门槛屏蔽（修复西经度区列反序漏检）；高纬守卫改为按多数行判断。
- 新增 `headerRow` 选项（`--header-row` / CLI、工具参数），支持上方有标题行或两行表头的表格；未指定时若第 2 行看起来是表头，报错提示会直接建议 `headerRow: 2`。
- 坐标系名称：支持 ArcGIS 下划线写法（`WGS_1984_Web_Mercator_Auxiliary_Sphere` → EPSG:3857；`WGS_1984_UTM_Zone_50N` → 不支持）、无冒号 `EPSG 4326`、`srid=4326`、`China Geodetic Coordinate System 2000`。
- CSV 行号：解析器记录每条记录的**起始物理行号**，空行与引号内换行不再让问题行号错位。
- GeoJSON：`geometry: null` / 空 `coordinates` 的要素报 `EMPTY_GEOMETRY` 并计入 `excluded`；缺维度的畸形位置（如 `[116.4]`）报 `UNPARSEABLE_COORD`；位置判定在统计、校验与输出写回三处统一；`mapping.positionCount` 与 `stats.positions` 一致。
- 剔除原因只列错误级代码（不再把 `SWAPPED_LON_LAT` 当成剔除理由）；同一要素含多个错误码时，方法段落的剔除分项之和等于剔除条数。
- `manifest.json` 中 `report_html` 的 `bytes`/`sha256` 在写盘后回填真实值（此前为 null）；报告内该文件显示「本文件（生成中）」。
- 结论横幅：`ready` 但含无效行时显示「可转换 · 另有 N 行将被剔除」，不再与「体检通过」混淆；来源坐标系卡片标注确定依据（用户指定 / 逐行坐标系列 / 线索推断 / GeoJSON 默认）。
- CLI：支持 `--dry-run=true|false`、`--json=false` 等布尔写法；未知选项、短选项与多余位置参数报 `INVALID_ARGS`；`--out` 指向已有文件报 `OUTDIR_INVALID`；`--sheet` 先按名称匹配（含纯数字名称），再按序号。
- 解析与 SVG：`.5°` 这类前导小数点正确统计小数位；SVG 图例宽度按实际公式估算，避让模式下跳过超宽标签。
- 清洗 CSV 防公式注入、SKILL 补充 `dryRun`/`writeReport:false` 时 `reportPath`/`manifestPath` 为 null 的说明。
- GCJ-02 反算迭代改为不带边界守卫 + 边界候选判定 + 0.1 mm 浮点容差：修复 `outOfChina` 粗矩形边界窄带 122–670 m 的往返误差（境内 6290 点复测 ≤ 1.2e-11 m）；BD-09 精度声明由「< 0.2 m」更正为「< 0.25 m（高纬东北角最大约 0.24 m）」（外部交叉验证 X1/X2）。
- 新增 `test/review2-regressions.test.js`（21 项回归测试）与 `docs/交叉验证记录.md`（外部工具交叉验证：gcoord / coordtransform / pyproj / Python csv / openpyxl / lxml / html5lib）。

### Tests / E2E（新增）

- `e2e/`：真实 DeepSeek Harness 宿主端到端测试脚本与说明——
  - `run_headless_e2e.py` + `fake_llm.py`：确定性 OpenAI 兼容假模型驱动真实 headless 宿主，覆盖「体检→问→确认→转换」「逐行坐标系列」「反序」「无确认来源守卫」4 场景 36 项断言；
  - `run_web_e2e.py`：真实 Web 宿主 + Playwright（Chromium）浏览器级两轮对话 8 项断言；
  - `run_real_model_e2e.py`（可选，`DEEPSEEK_API_KEY` 环境变量）：真实 DeepSeek 模型 2 场景 11 项断言。
- `CRS_REQUIRED` 错误消息补充下一步指引（E2E 守卫场景发现）；`test/convert.test.js` 同步断言。

### Known limitations

见 README 第 11 节（不支持 `.xls`、仅 EPSG:3857 投影输入、中国范围为粗矩形、GCJ-02/BD-09 为公开近似算法不可用于测绘、不做底图/审图号自动判定与空间连接等）。
