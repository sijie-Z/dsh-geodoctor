# GeoDoctor 体检报告 · 五源混合样点统一（合成示例）

- 输入文件：`mixed_sources.csv`（CSV，8 条记录）
- 结论：**体检通过** — 来源坐标系已确定，全部有效样点可进入转换与出图。
- 生成时间：2026-12-22T13:19:09.101Z
- 工具版本：GeoDoctor 0.1.0

## 概览

| 指标 | 数值 |
| --- | --- |
| 有效样点 | 8 / 8 |
| 剔除 / 无效行 | 0 |
| 度分秒归一化 | 0 |
| 经/纬列反序修正 | 否 |
| 低精度提醒 | 0 |
| 重复坐标组 | 0 |
| 来源坐标系 | WGS84 ×2，GCJ-02（高德/腾讯） ×2，BD-09（百度） ×2，CGCS2000 ×1，EPSG:3857（Web 墨卡托） ×1 → WGS84 |
| 转换位移 | 均值 441.3 m，最大 1347.9 m |

## 数据预处理说明

> 数据预处理说明：原始数据共 8 条记录，经 GeoDoctor 0.1.0 体检后纳入 8 条有效样点。原始坐标涉及 5 种坐标系（WGS84 2 条、GCJ-02（高德/腾讯） 2 条、BD-09（百度） 2 条、CGCS2000 1 条、EPSG:3857（Web 墨卡托） 1 条），已统一转换为 WGS84。转换引起的水平位移均值为 441.3 m、最大为 1347.9 m。GCJ-02/BD-09 偏移采用公开近似算法（境内 GCJ-02 往返误差 < 0.01 m；BD-09 公式固有往返误差 < 0.25 m，高纬东北角最大约 0.24 m），结果不可用于测绘或法定用途。原始文件 SHA-256 前 12 位为 8e038c510cb0，完整参数、剔除明细与输出文件校验值见 manifest.json。

## 输出文件

- 清洗后表格（CSV）：`examples\output\mixed_sources\mixed_sources_clean.csv`
- 清洗后矢量（GeoJSON）：`examples\output\mixed_sources\mixed_sources_clean.geojson`
- 体检报告（HTML）：`examples\output\mixed_sources\report.html`
- 体检报告（Markdown）：`examples\output\mixed_sources\report.md`
- 点位示意图（SVG）：`examples\output\mixed_sources\map.svg`

## 合规与隐私

- 本报告中的示意地图只展示点位与经纬网，不含行政界线或底图，不属于标准地图。论文/公开出版若需底图或行政界线，请使用自然资源部标准地图服务（bzdt.ch.mnr.gov.cn）并按规定标注审图号，不得自行绘制或修改国界、省界。
- GCJ-02 / BD-09 转换为公开近似算法（境内 GCJ-02 往返误差 < 0.01 m；BD-09 公式固有往返误差 < 0.25 m），不可用于测绘、导航等法定用途；CGCS2000 与 WGS84 在本工具精度下视为一致（差异 < 0.1 m）。outOfChina 粗矩形沿用公开算法（含孟买、新加坡等境外城市，真实中国领土距矩形边界 ≥2°）。
- 所有处理均在本机完成，未上传数据；原始文件未被修改，所有修正与剔除记录保存在 manifest.json 与清洗结果中。

