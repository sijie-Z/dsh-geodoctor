/**
 * 坐标卫生规则（对标 ropensci/CoordinateCleaner，Zizka et al., 2019, MEE）。
 *
 * 仅参考论文公开方法，零代码复制：
 * - EQUAL_LON_LAT（对应 cc_equ）：经纬度数值完全相等且非零（常见于 Excel 拖拽填充错列）
 * - CENTROID_PLACEHOLDER（对应 cc_cen / cc_cap）：样点恰好落在省会/直辖市行政中心附近（< 150 m），
 *   疑似使用城市名地理编码占位而非实测坐标
 */
import { haversineMeters } from '../crs.js';

/** 公开的中国省会、直辖市及特别行政区中心点近似坐标（WGS84，仅用于占位点提醒，不含任何行政界线）。 */
const CAPITAL_CENTROIDS = Object.freeze([
  ['北京', 116.4074, 39.9042],
  ['天津', 117.2009, 39.0842],
  ['石家庄', 114.5149, 38.0428],
  ['太原', 112.5489, 37.8706],
  ['呼和浩特', 111.7492, 40.8426],
  ['沈阳', 123.4315, 41.8057],
  ['长春', 125.3235, 43.8171],
  ['哈尔滨', 126.535, 45.8038],
  ['上海', 121.4737, 31.2304],
  ['南京', 118.7969, 32.0603],
  ['杭州', 120.1551, 30.2741],
  ['合肥', 117.2272, 31.8206],
  ['福州', 119.2965, 26.0745],
  ['南昌', 115.8582, 28.682],
  ['济南', 117.1201, 36.6512],
  ['郑州', 113.6253, 34.7466],
  ['武汉', 114.3054, 30.5931],
  ['长沙', 112.9388, 28.2282],
  ['广州', 113.2644, 23.1291],
  ['南宁', 108.3665, 22.817],
  ['海口', 110.1983, 20.044],
  ['重庆', 106.5516, 29.563],
  ['成都', 104.0665, 30.5723],
  ['贵阳', 106.6302, 26.647],
  ['昆明', 102.8329, 24.8801],
  ['拉萨', 91.1172, 29.6469],
  ['西安', 108.9398, 34.3416],
  ['兰州', 103.8343, 36.0611],
  ['西宁', 101.7782, 36.6171],
  ['银川', 106.2309, 38.4872],
  ['乌鲁木齐', 87.6168, 43.8256],
  ['台北', 121.5654, 25.033],
  ['香港', 114.1694, 22.3193],
  ['澳门', 113.5439, 22.1987],
]);

/**
 * 检测经纬度相等（cc_equ）与省会/直辖市中心占位点（cc_cen/cc_cap）。
 * @param {Array<{ row: number, lon: number, lat: number, label?: string }>} validGeoRecords
 * @returns {{ equalRows: Array<{ row: number, value: number }>, centroidRows: Array<{ row: number, city: string, distanceMeters: number }> }}
 */
export function checkCoordinateHygiene(validGeoRecords) {
  const equalRows = [];
  const centroidRows = [];
  for (const r of validGeoRecords ?? []) {
    if (!Number.isFinite(r.lon) || !Number.isFinite(r.lat)) continue;
    if (r.lon !== 0 && Math.abs(r.lon - r.lat) < 1e-6) {
      equalRows.push({ row: r.row, value: r.lon });
    }
    for (const [city, cLon, cLat] of CAPITAL_CENTROIDS) {
      const d = haversineMeters(r.lon, r.lat, cLon, cLat);
      if (d < 150) {
        centroidRows.push({ row: r.row, city, distanceMeters: Math.round(d * 10) / 10 });
        break;
      }
    }
  }
  return { equalRows, centroidRows };
}
