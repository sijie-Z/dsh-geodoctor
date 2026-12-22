/**
 * 生成 examples/ 下的合成示例数据（全部为演示用的合成样点，不代表真实采样）。
 * 运行：node scripts/make-examples.mjs
 * 注：examples/amap_poi_gcj02.xlsx 由本脚本产出的临时 CSV 经 scripts/make_xlsx_example.py（openpyxl）转换而来。
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import gcoord from 'gcoord';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const examplesDir = join(root, 'examples');
const scratchDir = join(root, '.scratch', 'examples-gen');
mkdirSync(examplesDir, { recursive: true });
mkdirSync(scratchDir, { recursive: true });

const round = (v, d = 6) => Number(v.toFixed(d));
const gcj = (lon, lat) => gcoord.transform([lon, lat], gcoord.WGS84, gcoord.GCJ02).map((v) => round(v));
const bd = (lon, lat) => gcoord.transform([lon, lat], gcoord.WGS84, gcoord.BD09).map((v) => round(v));
const merc = (lon, lat) => gcoord.transform([lon, lat], gcoord.WGS84, gcoord.EPSG3857).map((v) => round(v, 3));

function toDms(value, posLabel, negLabel) {
  const hemi = value >= 0 ? posLabel : negLabel;
  const abs = Math.abs(value);
  let deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  let min = Math.floor(minFloat);
  let sec = Math.round((minFloat - min) * 60 * 10) / 10;
  if (sec >= 60) {
    sec = 0;
    min += 1;
  }
  if (min >= 60) {
    min = 0;
    deg += 1;
  }
  return `${deg}°${min}′${sec}″${hemi}`;
}

// 合成样点（WGS84 近似位置，仅用于演示）
const places = [
  ['苏州金鸡湖', 120.625, 31.3083],
  ['南京玄武湖', 118.7956, 32.0712],
  ['杭州西湖', 120.1333, 30.2333],
  ['上海佘山', 121.1862, 31.0963],
  ['合肥巢湖', 117.55, 31.62],
  ['北京颐和园', 116.2756, 39.9999],
  ['天津海河', 117.201, 39.0842],
  ['武汉东湖', 114.41, 30.55],
  ['广州白云山', 113.3, 23.18],
  ['成都都江堰', 103.62, 31.0],
];

// 1) 高德 POI（GCJ-02）→ 先生成 CSV 到 .scratch，再由 Python 转成 examples/amap_poi_gcj02.xlsx
{
  const lines = ['name,lon,lat,坐标系,类别'];
  for (const [name, lon, lat] of places) {
    const [x, y] = gcj(lon, lat);
    lines.push(`${name},${x},${y},高德GCJ02,POI`);
  }
  writeFileSync(join(scratchDir, 'amap_poi_gcj02.csv'), `${lines.join('\n')}\n`, 'utf8');
}

// 2) 百度 POI（BD-09），文件名含 bd09 作为线索
{
  const lines = ['名称,经度,纬度'];
  for (const [name, lon, lat] of places.slice(0, 6)) {
    const [x, y] = bd(lon, lat);
    lines.push(`${name},${x},${y}`);
  }
  writeFileSync(join(examplesDir, 'baidu_poi_bd09.csv'), `\uFEFF${lines.join('\n')}\n`, 'utf8');
}

// 3) 论文附录风格：度分秒 + 方向字母
{
  const lines = ['站点,经度,纬度,备注'];
  for (const [name, lon, lat] of places.slice(0, 5)) {
    lines.push(`${name},${toDms(lon, 'E', 'W')},${toDms(lat, 'N', 'S')},论文附录摘录`);
  }
  writeFileSync(join(examplesDir, 'paper_appendix_dms.csv'), `\uFEFF${lines.join('\n')}\n`, 'utf8');
}

// 4) 经纬列反序（表头写着 经度/纬度，但数值实际相反）
{
  const lines = ['名称,经度,纬度,备注'];
  for (const [name, lon, lat] of places.slice(0, 5)) {
    lines.push(`${name},${lat.toFixed(6)},${lon.toFixed(6)},表头与数值反了`);
  }
  writeFileSync(join(examplesDir, 'swapped_columns.csv'), `\uFEFF${lines.join('\n')}\n`, 'utf8');
}

// 5) 混合来源：同一批样点来自不同坐标系（逐行坐标系列）
{
  const rows = [
    ['苏州金鸡湖', 'wgs84', 'GPS 实测', ...places[0].slice(1)],
    ['南京玄武湖', 'gcj02', '高德地图拾取', ...gcj(places[1][1], places[1][2])],
    ['杭州西湖', 'bd09', '百度地图拾取', ...bd(places[2][1], places[2][2])],
    ['上海佘山', '高德', '腾讯地图拾取', ...gcj(places[3][1], places[3][2])],
    ['合肥巢湖', 'CGCS2000', '天地图', ...places[4].slice(1)],
    ['北京颐和园', 'EPSG:4326', '论文附录', ...places[5].slice(1)],
    ['天津海河', '百度', '百度 POI 导出', ...bd(places[6][1], places[6][2])],
    ['武汉东湖', 'EPSG:3857', '网页地图导出（米）', ...merc(places[7][1], places[7][2])],
  ];
  const lines = ['站点,坐标系,来源,lon,lat'];
  for (const r of rows) {
    const fmt = typeof r[3] === 'number' ? r[3].toFixed(6) : r[3];
    const fmtLat = typeof r[4] === 'number' ? r[4].toFixed(6) : r[4];
    lines.push([r[0], r[1], r[2], fmt, fmtLat].join(','));
  }
  writeFileSync(join(examplesDir, 'mixed_sources.csv'), `\uFEFF${lines.join('\n')}\n`, 'utf8');
}

// 6) 投影坐标（EPSG:3857，单位米），无坐标系说明
{
  const lines = ['name,x,y'];
  for (const [name, lon, lat] of places.slice(0, 4)) {
    const [x, y] = merc(lon, lat);
    lines.push(`${name},${x},${y}`);
  }
  writeFileSync(join(examplesDir, 'projected_webmercator.csv'), `${lines.join('\n')}\n`, 'utf8');
  // 6b) 同样的投影坐标，但文件名不带任何坐标系线索 —— 体检应报 PROJECTED_COORDS（blocked）并提示用 from=epsg3857
  writeFileSync(join(examplesDir, 'projected_points.csv'), `${lines.join('\n')}\n`, 'utf8');
}

// 7) GeoJSON 样点
{
  const fc = {
    type: 'FeatureCollection',
    name: 'sample_points',
    features: places.map(([name, lon, lat], i) => ({
      type: 'Feature',
      properties: { 名称: name, 类型: i % 2 === 0 ? '湖泊' : '山地', 备注: '合成示例' },
      geometry: { type: 'Point', coordinates: [lon, lat] },
    })),
  };
  writeFileSync(join(examplesDir, 'sample_points.geojson'), `${JSON.stringify(fc, null, 2)}\n`, 'utf8');
}

// 8) 干净数据（WGS84）
{
  const lines = ['name,lon,lat'];
  for (const [name, lon, lat] of places) lines.push(`${name},${lon.toFixed(6)},${lat.toFixed(6)}`);
  writeFileSync(join(examplesDir, 'clean_points.csv'), `\uFEFF${lines.join('\n')}\n`, 'utf8');
}

console.log('examples generated in', examplesDir);
