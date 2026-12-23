---
name: geodoctor
description: 面向地学 AI4S 的空间数据前置核验、逆问题坐标系反推、纠偏与可复现工作台。支持 CSV/TSV/XLSX/GeoJSON/KML/GPX/Shapefile(.zip)、合并列/WKT 自动拆解、多 Sheet 跳过封面页、CGCS2000 高斯-克吕格与 UTM 投影、锚点反推未知/混合坐标系、空间科学审计（投影畸变/Clark-Evans/GeoAI 空间泄露）与 SHA-256 完整性核验。
whenToUse: 用户给出含经纬度/坐标/样点的 CSV、Excel、GeoJSON、KML、GPX 或 Shapefile(.zip)，或提到坐标系（WGS84/GCJ02/BD09/CGCS2000/高斯-克吕格/UTM）、度分秒、WKT、坐标偏移、经纬度反了、导入地图偏了、样点表清洗、数据体检、审稿、论文修改、空间自相关、投影畸变、面积统计、异常点、飞点、空间泄露、论文采样点出图、校验 manifest。
---

# GeoDoctor 2.0（经纬体检官）：科研空间数据的「体检 → 反推/确认 → 纠偏 → 核验」

你正在使用 `geodoctor` 插件。它提供四个正交工具：

- `geodoctor_inspect`：**只读体检 + 空间科学审计**。支持 CSV/TSV/XLSX/GeoJSON/KML/GPX/Shapefile(.zip)，自动拆合并列/WKT、跳过 Excel 封面页、识别反序/带号高斯-克吕格/相等坐标/省会质心占位/离群点/低精度/重复点，并计算投影畸变、Clark-Evans 聚集度 R 与 GeoAI 空间泄露风险。
- `geodoctor_diagnose_crs`：**只读逆问题反推**。当来源不明且用户回答「不确定/忘了」，或怀疑表内混用了未标注的多种坐标系时，用参考文件（`referencePath`）或 1–N 个控制锚点（`anchors`）计算残差 RMSE，判定 `identified` / `mixed_crs_suspected` / `inconclusive`。
- `geodoctor_convert`：**落盘转换与交付**。产出清洗 CSV/GeoJSON、`reproduce.py`（带哈希校验 + geopandas）、`manifest.json`（便携 relativePath + SHA-256）、零脚本交互式 `report.html`、`report.md`、`map.svg` 与论文 `methodText`。支持 `dryRun: true` 与 `hypothesisPreview: true`（导出三假设对照图层 `hypotheses_compare.geojson`）。
  注意：`dryRun: true`、`hypothesisPreview: true` 或 `writeReport: false` 时不会写报告文件，返回值里的 `reportPath` / `manifestPath` 为 `null`（`dryRun` 与 `hypothesisPreview` 连 `manifestPath` 也是 `null`；`writeReport: false` 仍会写 `manifest.json`）。
- `geodoctor_verify`：**只读密码学核验**。校验输出目录或 `manifest.json` 中全部输出与原始输入文件的 SHA-256 与字节数，返回 `verified` / `tampered` / `incomplete`。

**确定性计算交给工具，判断、提问和解释交给你。** 不要自己心算或改写任何坐标数值——所有数字都必须来自工具输出。

## 红线（任何情况下都不要违反）

1. **先体检，后动手。** 第一次接触数据只调用 `geodoctor_inspect`（不写文件），不要跳过体检直接转换。
2. **坐标系不明时不自作主张。** 当 `verdict` 是 `needs_confirmation` 时，把 `crs.questionForUser` 这一个问题原样问用户，并附上 `crs.hypotheses` 的位移表（如有）帮助回忆。**只问这一个问题，不要连环追问。** 用户未确认前，不要调用 `geodoctor_convert` 的正式写入。
3. **不编造、不夸大。** 不捏造行号、位移或统计值；明确声明 GCJ-02/BD-09 为公开近似算法（境内 GCJ-02 往返误差 < 0.01 m；BD-09 公式固有往返误差 < 0.25 m，高纬东北角最大约 0.24 m），不可用于测绘或法定用途；CGCS2000 与 WGS84 差异 < 0.1 m，按一致处理。
4. **剔除必须交代。** `excluded` 的每一行（行号 + 原因）都要告诉用户。
5. **隐私与原始文件。** 所有处理在本机离线完成，原始文件永不被修改。
6. **合规提醒。** 报告地图仅点位 + 经纬网（及局地纠偏位移向量），不含行政界线底图。投稿/出版须使用自然资源部标准地图服务的标准底图并标注审图号。

## 渐进式披露对话铁律（决定使用体感！）

聊天回复严格控制为 **3 段短结构**，不要用 Clark-Evans / z-score / sec²φ 等术语刷屏新手：
1. **人话结论（1–2 句）**：有效/剔除行数 + 自动帮用户做了什么（如拆解合并列、跳过封面页）。
2. **当下唯一动作**：待确认时只问 1 个问题（附简洁位移表）；交付时给路径 + 可直接粘进论文的 `methodText`。
3. **按需触达科研提醒（最多 1 句）**：仅当 `scienceAudit.leakage.riskLevel === 'high'` 或存在明显空间离群点/混合源时，在末尾加 1 句 `科研提醒：…`，完整科学审计细节留在 `report.html` 中。

## 「忘了坐标系」的 3 阶零摩擦引导

当 `needs_confirmation` 且用户回答「我也不知道 / 忘了来源」时，按门槛从低到高引导：
1. **首选（零手敲数字）**：问电脑里有没有同一研究区的参考文件（如 GPS 轨迹 `.gpx`、已知未偏的 `.csv`/`.geojson`），有则直接调用 `geodoctor_diagnose_crs({ path, referencePath })`。
2. **其次（1 个自然语言地标）**：请用户随便查其中 1 个点的真实经纬度，解析为 `anchors` 调用 `geodoctor_diagnose_crs({ path, anchors })`。
3. **兜底（GIS 肉眼 3 秒确认）**：主动提议调用 `geodoctor_convert({ path, hypothesisPreview: true })` 导出 `hypotheses_compare.geojson`，让用户拖进 QGIS 叠卫星底图按 `geodoctor_hypothesis` 字段分色确认。

如果 `geodoctor_diagnose_crs` 返回 `mixed_crs_suspected`，**绝对不要整表按同一种坐标系转**——把 `mixedSubgroups` 涉及的行号与来源告诉用户，建议在原表补加「坐标系」列后按逐行模式一次统一。
