# GeoDoctor · 经纬体检官

> **给科研经纬度数据做体检、纠偏与留痕。** 先诊断、再动手、留证据。
>
> DeepSeek Harness（DSH）插件 · `dsh-geodoctor` v0.2.1 · 兼容 DSH 0.2.x / 0.3.x · 推荐 GitHub 直装 · 离线处理零上传

[提交说明（致面试官）](提交说明.md) · [产品说明](docs/产品说明.md) · [评测与测试报告](docs/评测与测试报告.md) · [交叉验证记录](docs/交叉验证记录.md) · [用户试用与反馈计划](docs/用户试用与反馈计划.md) · [演示脚本](docs/演示脚本.md) · [示例报告](examples/output/amap_poi_gcj02/report.html)

**GitHub**：<https://github.com/sijie-Z/dsh-geodoctor> · **Release**：[v0.2.1](https://github.com/sijie-Z/dsh-geodoctor/releases/tag/v0.2.1)（`dsh-geodoctor-0.2.1.tgz`，预打包单文件无运行时依赖）

![GeoDoctor 体检报告示例（高德 POI：数据自带「坐标系」列，逐行转换为 WGS84，平均纠偏 521.6 m）](docs/assets/report-amap.png)

> 上图是 `examples/amap_poi_gcj02.xlsx` 的转换报告：数据自带「坐标系」列（高德 GCJ-02），逐行纠偏到 WGS84，平均位移 521.6 m / 最大 622.0 m。体检阶段的「来源不明 → 只问不猜 → 确认后再转」流程见 [messy_field_samples 报告](examples/output/messy_field_samples/report.html) 与第 4 节。

---

## 1. 一个 GIS 学生每年都要经历的下午

师兄给的「样点.xlsx」里，经度写着 `120°37′30″E`，纬度那列混着度分秒和小数；你从高德拾取器补了几个点，又从论文附录抄了几个坐标；导入 ArcGIS/QGIS 后——点不是落进海里，就是整批偏了 500 米，或者 X/Y 根本反了。

折腾到晚上，你在群里问：**「有没有大佬帮我看下这坐标哪里错了？」**

这不是粗心，而是 GIS / 生态 / 规划 / 测绘方向科研里**每个项目都会重复一次**的「脏坐标」问题：

| 常见翻车 | 典型表现 |
| --- | --- |
| 表头与格式混乱 | `经度/纬度`、`Lon/Lat`、`X/Y`、`116°23′29″E`、全角符号、方向字母混用 |
| 经纬列反序 | 表头写「经度」但数值其实是纬度，导入后整批错位 |
| 坐标系混用 | GPS 实测 WGS84、高德/腾讯 GCJ-02、百度 BD-09、CGCS2000、Web 墨卡托混在一张表里，相差 300 m–1.4 km |
| 数据质量 | 空值、无法解析、越界、`(0,0)` 占位、重复点、小数位不足、研究区外飞点 |
| 不敢修、说不清 | 不知道原坐标系；改完没留记录，审稿人问起来说不清；直接问大模型？它只会一本正经地编数字 |

现有工具各有缺口：QGIS/ArcGIS 能转坐标，但不告诉你「错在哪、为什么、该不该改」；在线转换网站要求你先知道源坐标系；手写脚本每次重写；让大模型直接算坐标则既不可靠也不可复现。

## 2. GeoDoctor 做什么

**三个动作，一条闭环：**

1. **体检（只读）** — 丢进 CSV / TSV / XLSX / GeoJSON，自动识别经纬度列（中英文表头、X/Y），解析十进制度与度分秒；检测反序、投影坐标、越界、零坐标、缺失、无法解析、低精度、重复点、境外飞点；识别或推断来源坐标系（显式传入 / 逐行「坐标系」列 / 表头与文件名线索），给出**每条问题的行号与证据**。
2. **确认（Agent 编排）** — 坐标系不明时**绝不自作主张**：返回结论 `needs_confirmation`、各来源假设的位移表（例如「若按高德 GCJ-02 处理，平均移动约 512 m」）和**一个**要问用户的问题。由 DSH 里的模型负责问对问题、解释结果。
3. **纠偏与留痕（落盘）** — 按确认的来源（支持**逐行不同来源**）统一转换到目标坐标系（默认 WGS84），输出：
   - `*_clean.csv`：保留原始列 + 追加转换后的经纬度、来源坐标系、状态与问题代码；
   - `*_clean.geojson`：可直接进 QGIS / ArcGIS；
   - `manifest.json`：输入/输出 SHA-256、参数、剔除明细、位移统计、版本号——可复现的审计清单；
   - `report.html` / `report.md`：自包含体检报告（含点位示意图、问题表、方法段落、合规提醒）；
   - `map.svg`：仅点位 + 经纬网 + 比例尺 + 指北针的示意地图；
   - `methodText`：一段可直接粘贴进论文「数据与方法 / 附录」的**数据预处理说明**。

**一句话：确定性计算交给代码，判断、提问和解释交给模型。所有数字来自可测试的本地内核，模型不心算任何一个坐标。**

## 3. 30 秒上手

### 3.1 独立 CLI（不装 DSH 也能用）

需要 Node.js ≥ 20，构建期预打包（**无运行时外部依赖**，无需 `npm install` 即可运行 `dist/geodoctor.js`）：

```bash
# 只体检 + 空间科学审计，不改文件
node bin/geodoctor.js inspect examples/messy_field_samples.csv

# 用参考文件或控制锚点反推未知/混合坐标系
node bin/geodoctor.js diagnose examples/amap_poi_gcj02.xlsx --ref examples/clean_points.csv

# 体检 + 纠偏 + reproduce.py + manifest + 报告（WGS84 输出到 ./geodoctor-out/<文件名>/）
node bin/geodoctor.js convert examples/amap_poi_gcj02.xlsx

# 混合了 5 种坐标系的样点表，一次统一到 WGS84
node bin/geodoctor.js convert examples/mixed_sources.csv

# 密码学完整性核验（SHA-256）
node bin/geodoctor.js verify examples/output/amap_poi_gcj02

# 只预览位移与输出计划，不写任何文件
node bin/geodoctor.js convert examples/clean_points.csv --from wgs84 --to gcj02 --dry-run
```

`npm link` 后可直接用 `geodoctor inspect ...`。完整选项见 `node bin/geodoctor.js --help`。

### 3.2 作为 DeepSeek Harness 插件安装（本作品的主要形态）

**方式 A：从 GitHub 安装（推荐，需联网）**

在 DSH 桌面端左侧「**插件**」→「**添加插件**」，粘贴任一安装源，确认安装后新开会话即可：

- `github:sijie-Z/dsh-geodoctor`（GitHub 仓库源码，约 5 s）
- `https://github.com/sijie-Z/dsh-geodoctor/releases/download/v0.2.1/dsh-geodoctor-0.2.1.tgz`（Release 附件，约 3 s）

DSH CLI（任意 profile，含桌面端的 `desktop` profile）：

```bash
dsh plugin --profile desktop add github:sijie-Z/dsh-geodoctor
# 或安装 Release 附件
dsh plugin --profile desktop add https://github.com/sijie-Z/dsh-geodoctor/releases/download/v0.2.1/dsh-geodoctor-0.2.1.tgz
```

兼容性：`engines.dsh: ">=0.2.0-rc.1 <0.4.0-0"`——在 DSH 0.2.2-rc.5 与 0.3.0-rc.4 上均实测加载与 E2E 通过（0.3.0-rc.4 需 v0.1.1 及以上；v0.1.0 会被 0.3.x 判为不兼容）。

**方式 B：离线安装本地 tgz（本机 CLI 已实测）**

仓库自带 `release/dsh-geodoctor-0.2.1.tgz`：桌面端「插件 → 添加插件」粘贴 tgz 的绝对路径，或退出桌面端后用内置 CLI：

```bash
# 打包出 tgz（仓库已附带 release/dsh-geodoctor-0.2.1.tgz）
npm run pack:tgz

# 安装到指定 profile（首次会自动初始化）
dsh plugin --profile demo add ./release/dsh-geodoctor-0.2.1.tgz

# 确认插件层已进入组合配置
dsh --profile demo --dump-config
# 期望看到： # == dsh-geodoctor  →  - id: geodoctor  name: dsh-geodoctor

# 启动 Web 宿主（其中 demo 需为 web 模板 profile，或直接在桌面端使用）
dsh --profile demo --port 3080
```

插件会注册：
- **四个正交模型可调用工具**：`geodoctor_inspect`（只读体检 + 空间科学审计）、`geodoctor_diagnose_crs`（逆问题锚点/参考文件反推与混合源检测）、`geodoctor_convert`（转换并落盘，支持 `dryRun` 与 `hypothesisPreview`）、`geodoctor_verify`（SHA-256 完整性核验）；
- 一个随包技能：`geodoctor`（`skills/geodoctor/SKILL.md`，渐进式披露、红线与 3 阶引导）。

可选配置（profile 的 `cordis.patch.yml` 中按 `id: geodoctor` 覆盖）：

```yaml
- id: geodoctor
  name: dsh-geodoctor
  config:
    defaultOutputCrs: wgs84      # 默认目标坐标系
    outputDirName: geodoctor-out # 默认输出目录名（相对当前工作目录）
    maxIssuesInResult: 60        # 返回给模型的问题条数上限
```

排障：启动 DSH 时设置环境变量 `GEODOCTOR_TRACE=1`，日志会出现
`[geodoctor] v0.2.1 loaded: tools registered = geodoctor_inspect, geodoctor_diagnose_crs, geodoctor_convert, geodoctor_verify; skill provider = geodoctor/geodoctor`。

## 4. 在 DSH 里是什么体验

> **用户**：师兄给的 Excel，导入 QGIS 点全偏了，帮我看看。
>
> **助手**：先调用 `geodoctor_inspect({ path: "样点.xlsx" })` → 结论 `needs_confirmation`。
> 「这批坐标来自哪里？① GPS/野外实测/论文原文 → WGS84；② 高德/腾讯地图拾取 → GCJ-02（若按此处理，平均位移约 512 m，最大 648 m）；③ 百度地图拾取 → BD-09（平均约 1.1 km）；④ 不确定。」
>
> **用户**：好像是高德拾取器导的。
>
> **助手**：调用 `geodoctor_convert({ path: "样点.xlsx", from: "gcj02" })` → 汇报：纳入 10 条、剔除 0 行、平均纠偏 521.6 m；报告在 `…/report.html`，审计清单在 `…/manifest.json`；并给出可直接写进论文的「数据预处理说明」，同时提醒：报告中的地图仅点位示意，投稿若用底图或行政界线须使用标准地图并标注审图号。

技能里的硬性红线（见 [SKILL.md](skills/geodoctor/SKILL.md)）：先体检后动手；坐标系不明只问一个问题、不假定；不编造行号/位移；剔除必须交代；不承诺测绘级精度；提醒审图号合规。

## 5. 能识别什么

| 类别 | 能力 |
| --- | --- |
| 输入 | CSV / TSV / TXT（UTF-8、UTF-8 BOM、UTF-16、GBK 自动探测；分隔符嗅探）、XLSX（多工作表，自动跳过封面页）、GeoJSON、KML、GPX、Shapefile（`.zip`，含 `.prj`）；支持合并坐标列/WKT/EWKT 自动拆解（含表头扩展与单元格内容兜底嗅探）与 `headerRow` 指定标题行 |
| 列识别 | 中英文表头（经度/纬度/lon/lng/latitude/东经/北纬…）、X/Y、坐标系列、标签列、合并列（`coord`/`location`/`loc`/`pos`/`point`/`wkt` 等 + 内容嗅探）；支持 `lonColumn`/`latColumn` 按列名或 0 起始序号手动覆盖 |
| 数值解析 | 十进制度、度分秒（`°′″`、`度分秒`、`116 23 29`、`116:23:29`、`116°23.5′`）、WKT/EWKT、方向字母前后缀与中文方向、全角符号、`60″` 进位、科学计数 |
| 诊断与空间审计 | `SWAPPED_LON_LAT`、`PROJECTED_COORDS` / `PROJECTED_COORDS_DETECTED`、`EQUAL_LON_LAT`（`cc_equ`）、`CENTROID_PLACEHOLDER`（`cc_cen`）、`SPATIAL_OUTLIER`（中位数 + MAD）、`OUT_OF_RANGE`、`ZERO_COORD`、`MISSING_COORD`、`UNPARSEABLE_COORD`、`LOW_PRECISION`、`DUP_POINT`、`OUTSIDE_CHINA`、`DMS_NORMALIZED`、`COMBINED_COORD_SPLIT` 等；并输出 `scienceAudit`（Web 墨卡托面积/长度畸变、推荐投影、Clark-Evans `R`/`z`、GeoAI 空间泄露风险与推荐 Block CV 块尺度） |
| 坐标系 | `wgs84`、`cgcs2000`（与 WGS84 按一致处理，差异 < 0.1 m）、`gcj02`、`bd09`、`epsg3857`、**CGCS2000 3°/6° 高斯-克吕格（EPSG:4491–4554）与 WGS84 UTM（EPSG:32601–32760）**；**逐行坐标系列**；逆问题锚点/参考文件反推与混合源子群检测（`mixed_crs_suspected`） |
| 输出 | 清洗 CSV（UTF-8 BOM）、GeoJSON、`reproduce.py`（SHA-256 + `geopandas` 加载）、`manifest.json`（便携 `relativePath` + SHA-256）、`report.html`（零 `<script>` 纯 CSS 筛选与科学审计卡片）、`report.md`、`map.svg`（局地纠偏位移向量）、`methodText`、`hypotheses_compare.geojson`（可选） |
| 结论 | `ready`（可转换）/ `needs_confirmation`（需确认来源，附假设位移表或反算质心落点）/ `blocked`（阻断，附修正建议） |

> **4 组真实盲测场景亮点**：① 审稿质疑场景精准抓出 2 个省会质心飞点导致的 Clark-Evans 假象反转（`R=2.633 → 0.29`）与 `37.3%` 投影面积畸变；② 无标注混源表自动识别 `mixed_crs_suspected`（整表单一拟合 RMSE `361 m` → 分批 `0.00 m / 0.03 m`）；③ 规划院 8 位大数字 19 秒反算苏州主城区 `EPSG:4528` 并仅提 1 个确认问题；④ 混排 WKT/EWKT/DMS 合并列 `loc` 自动拆解并抓出 `31.2, 31.2` 录错行。

## 6. 示例数据（全部为合成示例，可直接跑）

| 文件 | 演示什么 | 体检结论 |
| --- | --- | --- |
| [`examples/messy_field_samples.csv`](examples/messy_field_samples.csv) | 19 行脏数据：度分秒、方向字母、缺失、无法解析、`(0,0)`、越界、低精度、重复点、境外点 | `needs_confirmation`：14 有效 / 5 剔除；度分秒 2、低精度 2、重复 1 组、境外 1 |
| [`examples/amap_poi_gcj02.xlsx`](examples/amap_poi_gcj02.xlsx) | 高德 POI（GCJ-02）Excel，带「坐标系」列 | `ready`（per-row，gcj02×10）；纠偏平均约 521.6 m |
| [`examples/baidu_poi_bd09.csv`](examples/baidu_poi_bd09.csv) | 百度 BD-09，文件名带线索 | `ready`（hint，bd09×6）；纠偏平均约 1191.9 m |
| [`examples/paper_appendix_dms.csv`](examples/paper_appendix_dms.csv) | 论文附录风格：度分秒 + 方向字母 | `ready`；5 行全部归一化 |
| [`examples/swapped_columns.csv`](examples/swapped_columns.csv) | 表头与数值反了（经/纬列反序） | `ready`；证据化自动交换 |
| [`examples/mixed_sources.csv`](examples/mixed_sources.csv) | 同一批样点来自 5 种坐标系（含 EPSG:3857） | `ready`（per-row）；8 行统一后与基准点误差 < 3 m |
| [`examples/projected_points.csv`](examples/projected_points.csv) | 米级投影坐标且无任何线索 | `blocked`（`PROJECTED_COORDS`，提示 `from=epsg3857`） |
| [`examples/sample_points.geojson`](examples/sample_points.geojson) | GeoJSON 样点 | `ready`（RFC 7946 默认 WGS84） |

预生成的示例输出（可直接用浏览器打开 `report.html`）：[`examples/output/`](examples/output/)（`messy_field_samples`、`amap_poi_gcj02`、`mixed_sources`、`messy_needs_confirmation`）。

| 脏表体检与科学审计（14 有效 / 5 剔除 + 问题筛选） | 五源混排一键统一（5 种来源 → WGS84） |
| :---: | :---: |
| ![野外样点脏表体检报告](docs/assets/report-messy.png) | ![五源混合坐标系报告](docs/assets/report-mixed.png) |

## 7. 与已有 DSH GIS 插件的关系

> **定位边界**：GeoDoctor 不替代 QGIS / ArcGIS 的空间分析与制图；它负责「数据进 GIS 之前」的体检、纠偏与留痕，可与这些工具组合使用。

选题前调研过 DSH 生态（详见[产品说明](docs/产品说明.md)第 3 节）。结论是：**GIS 插件各有分工，缺的是「表格样点的体检 → 证据化确认 → 逐行纠偏 → 审计留痕」这条闭环**：

| 已有插件 | 它擅长什么 | GeoDoctor 的不同 |
| --- | --- | --- |
| `dsh-geo-data-quality-inspector` | 测绘成果质检（高程/平面精度、拓扑、接边），面向 Shapefile/GeoJSON 与国标 | 面向科研**样点表**（Excel/CSV），核心是坐标系混用与可读纠偏 |
| `dsh-opengis-skill` | 45 个 GDAL/QGIS/PROJ 等技能包（依赖本机安装这些工具） | 零依赖、离线；不要求用户先装 GDAL/QGIS |
| `dsh-spatial-toolkit` / `dsh-geodesy` | 点对点坐标转换、坐标解析等原子工具 | 原子能力之外做诊断、证据、假设位移、审计与方法段落 |
| `dsh-geo-viewer` / `dsh-webgis` | 交互式地图卡片、WebGIS 界面 | 不画交互底图（规避问题地图风险）；聚焦数据可信与可复现 |
| `bohrium-skills`（玻尔官方） | 平台侧算力/文献/知识库等 17 组 CLI 技能 | 互补：GeoDoctor 处理「进 GIS 之前」的本地表格数据 |

可组合使用：用 GeoDoctor 体检纠偏留痕 → 用 `dsh-geo-viewer` 交互查看 → 用 `dsh-opengis-skill` 做后续空间分析。

## 8. 设计原则

1. **确定性内核 + Agent 外壳**：坐标转换用公开算法 + 黄金测试（与开源实现 `gcoord` 对照），模型只做编排与解释——科研场景里「可核验」优先于「看起来聪明」。
2. **先体检、后动手；坐标系不明只问不猜**：`needs_confirmation` 时给出假设位移表与一个选择题，让用户回忆数据来源。
3. **原始文件永不被修改**：修正值写在新列，原值保留；剔除行逐条列出行号与原因。
4. **一切改动可审计**：`manifest.json` 记录输入/输出 SHA-256、参数、位移统计与版本；`methodText` 可复现地生成论文方法段落。
5. **隐私与合规内建**：本地处理、无网络请求；报告地图仅点位 + 经纬网，不含行政界线底图；标注审图号与近似算法免责声明。
6. **开源复用 + 预打包零运行时依赖**：构建期复用 `proj4`、`gcoord`、`shpjs`、`wellknown`、`@tmcw/togeojson`、`@xmldom/xmldom` 等成熟开源项目，经 `esbuild` 预打包成单文件 `dist/index.js` / `dist/geodoctor.js`（安装包约 563 KB，含文档与示例），安装后零运行时依赖、完全离线可跑。

## 9. 质量：测试、Lint 与真实宿主验证

| 项目 | 结果 |
| --- | --- |
| 单元 / 集成 / 端到端测试 | `npm test`（`node --test`）：**342 项通过，0 失败**（23 个测试文件） |
| 覆盖率 | v0.1.x 核心基线：行 **99.7%** / 分支 **94.0%** / 函数 **98.9%** |
| Lint | `npm run lint`（ESLint 9）：**0 问题** |
| 精度与外部对照 | WGS84↔GCJ-02 正算与 `gcoord` / `coordtransform` **逐位一致**；境内 GCJ-02 往返 ≤ 1.2×10⁻¹¹ m；BD-09 公式固有往返 < 0.25 m（高纬东北角最大约 0.24 m）；EPSG:3857 与 `pyproj` 差 ≤ 4.7×10⁻⁹ m；9 组高斯-克吕格 / UTM 与 `pyproj` 偏差 `0.000000 m`；五源混合 8 行收敛误差 0.11 m |
| 性能 | 20,000 行、4 种规范化坐标系：体检 140–226 ms、转换 + 全量报告 351–432 ms（v0.1.x 基准，进程内 5 轮） |
| 真实宿主 | DeepSeek Harness 0.2.2-rc.5 与 0.3.0-rc.4：插件安装、配置合成、Schema 导入与 4 工具注册均验证通过；桌面端完成 4 道真实盲测对话（见第 5 节亮点） |
| 示例回归 | `npm run demo` 对 12 个示例/场景逐一断言（**28 项断言全过**） |
| 端到端 E2E（真实 DSH 宿主） | headless 真实宿主 + 假模型 **36/36**、Web UI + Playwright **8/8**、真实 DeepSeek 模型 **11/11**（L3 真实模型脚本基于 v0.1.1；v0.2.x 已更新 `e2e/` 断言） |
| 独立对抗审查（两轮） | 两轮只读审查共 28 条问题（15 + 13），全部修复并补 49 项回归测试 |
| 外部工具交叉验证 | `gcoord` / `coordtransform` / `pyproj` / `scipy` / Python `csv` / `openpyxl` / `lxml` / `html5lib` 独立对照（见 [交叉验证记录](docs/交叉验证记录.md)） |

```bash
npm install          # 仅开发/构建期依赖（ESLint、esbuild、proj4、gcoord 等）
npm run lint         # ESLint
npm test             # 342 项测试
npm run coverage     # 覆盖率
npm run demo         # 28 项示例端到端断言
npm run verify       # ESLint + build + 342 项测试 + 28 项示例断言 + 打包内容校验
python e2e/run_headless_e2e.py   # 真实 DSH 宿主 E2E（假模型，无需凭据）
python e2e/run_web_e2e.py        # 真实 DSH Web UI 浏览器 E2E（Playwright）
```

详细数字、方法与对抗性审查记录见 [评测与测试报告](docs/评测与测试报告.md)。

## 10. 项目结构

```
玻尔科学空间-PM作品/
├── index.js                 # DSH 插件入口：注册 4 个正交工具 + Skill provider + Config
├── dist/                    # esbuild 预打包单文件（零运行时外部依赖）
├── cordis.patch.yml         # DSH bundle patch（插入 id: geodoctor 插件行）
├── bin/geodoctor.js         # 独立 CLI（inspect / diagnose / convert / verify）
├── src/                     # 确定性内核（含 crs-proj / diagnose-crs / verify / reproduce / adapters / rules）
├── skills/geodoctor/SKILL.md
├── examples/                # 合成示例 + 预生成输出（含 messy_needs_confirmation）
├── test/                    # 23 个测试文件（342 项测试）
├── e2e/                     # 真实 DSH 宿主 E2E 脚本与说明
├── docs/                    # 产品说明、评测与测试报告、交叉验证记录、试用计划、反馈记录、演示脚本、截图
├── scripts/                 # build-dist、demo、verify-package、capture_screenshots、示例生成
├── release/dsh-geodoctor-0.2.1.tgz   # 可安装产物
└── README.md · CHANGELOG.md · LICENSE (MIT)
```

## 11. 已知限制（诚实声明）

- 不支持旧版二进制 `.xls`（请另存为 `.xlsx` 或 `.csv`）；`.xlsx` 不读样式/日期格式、不支持加密或 ZIP64，公式单元格只读缓存值（不计算公式）。
- 投影输入支持 `EPSG:3857`、CGCS2000 3°/6° 高斯-克吕格（`EPSG:4491–4554`）与 WGS84 UTM（`EPSG:32601–32760`）；暂不支持北京 54、西安 80、Albers、Lambert 等旧基准或等面积投影输入（会明确提示）。
- **中国范围（`outOfChina`）沿用公开算法的经典粗矩形**（72.004–137.8347°E，0.8293–55.8271°N）：仅作「是否施加 GCJ-02 偏移」与合理性提醒，不是国界/领土表达；孟买、新加坡等落在此矩形内的境外城市也会被施加偏移（与 `gcoord` 一致）；真实中国领土距矩形边界 ≥ 2°。
- **GCJ-02 / BD-09 为公开近似算法，不可用于测绘、导航等法定用途**：境内 GCJ-02 往返误差 < 0.01 m（实测 ~1e-8 m，含粗矩形边界带）；BD-09 受公开公式固有误差限制，往返 < 0.25 m（高纬东北角最大约 0.24 m）；CGCS2000 与 WGS84 按一致处理（差异 < 0.1 m）。球面距离 `haversineMeters` 与椭球测地距离最大相差约 0.56%，仅用于位移统计与提醒。
- GeoJSON 只接收数字坐标：字符串坐标（如 `"116.4"`）与缺维度位置显式报 `UNPARSEABLE_COORD`；含 1 个无效位置的要素整体剔除并列入 `excluded`；`geometry: null` 或空 `coordinates` 报 `EMPTY_GEOMETRY`。
- 坐标系列有无法识别的取值时按「未确认」处理，不会静默按 WGS84 转换；显式 `from` 与逐行坐标系列冲突时以逐行标注为准并给出 `CRS_OVERRIDE` 警告。
- 清洗 CSV 对 `= + - @` 开头的**非数字**单元格加前导单引号防 Excel 公式注入（仅 CSV；GeoJSON 属性与原始文件保持原值）。
- 问题清单在 `geodoctor_inspect` 返回中按配置截断（默认 60 条）、在 manifest/报告里最多保留 500 条并记录 `issueTotal` / `issuesTruncated`；查看完整列表请用 CLI `--json`。
- 不做行政区/流域空间连接、不自动下载底图或审图号、不做在线地理编码；同学试用尚待执行（见 [用户试用与反馈计划](docs/用户试用与反馈计划.md)）。

## 12. 路线图

- **已完成（v0.2.x）**：CGCS2000 高斯-克吕格 / UTM 投影引擎、KML/GPX/Shapefile(.zip) 读取、合并列/WKT/内容兜底嗅探、锚点/参考文件逆问题反推与混合源子群检测、空间科学审计（畸变/Clark-Evans/GeoAI 泄露）、纯 CSS 交互报告、`reproduce.py` 与 `geodoctor_verify`、工具级防劫持护栏。
- **v0.3**：投稿地图合规清单（MapLint：比例尺/指北针/经纬网/字体/栏宽/审图号）、行政区/流域离线边界空间连接、批量目录模式、纳入真实同学试用迭代。
- **v1.0**：坐标问题金标评测集（公开 200+ 例）、与玻尔科学空间知识库/项目空间打通、社区规则包。

## 13. 致谢与参考

- 坐标系转换算法参考公开的「火星坐标」与百度坐标偏移公式；独立对照实现：[gcoord](https://github.com/hujiulong/gcoord)（MIT，仅作为 devDependency 测试对照）、[eviltransform](https://github.com/googollee/eviltransform)、[coordtransform](https://github.com/wandergis/coordtransform)。
- 插件格式参考 DeepSeek Harness 官方 `@deepseek-ai/dsh` 文档与包内 README（工具 schema、Skill provider、bundle patch 约定）；社区插件 `dsh-doublecheck`（skill provider 布局）与 `dsh-text-guard`（最小 host 插件）提供了结构参考。
- 合规提醒依据自然资源部标准地图服务与科技期刊地图使用规范的公开说明；详见产品说明中的来源列表。

## 许可

[MIT](LICENSE) © 2026 曾思杰
