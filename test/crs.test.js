import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import gcoord from 'gcoord';
import {
  CRS_IDS,
  CRS_LABELS,
  CRS_SOURCE_NOTES,
  bd09ToGcj02,
  convertPoint,
  extractCrsHintFromText,
  fromWgs84,
  gcj02ToBd09,
  gcj02ToWgs84,
  haversineMeters,
  isGeographic,
  isSupportedCrs,
  isWebMercatorRange,
  normalizeCrsName,
  outOfChina,
  toWgs84,
  webMercatorToWgs84,
  wgs84ToGcj02,
  wgs84ToWebMercator,
} from '../src/crs.js';

const closeTo = (actual, expected, tolerance, message) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message ?? 'closeTo'}: |${actual} - ${expected}| > ${tolerance}`);
};
const closePair = (actual, expected, tolerance, message) => {
  closeTo(actual[0], expected[0], tolerance, `${message ?? 'lon'} (lon)`);
  closeTo(actual[1], expected[1], tolerance, `${message ?? 'lat'} (lat)`);
};

describe('normalizeCrsName', () => {
  test('识别 WGS84 的全部常见写法', () => {
    for (const raw of ['wgs84', 'WGS-84', 'WGS 84', 'wgs_1984', 'EPSG:4326', 'epsg:4326', 'urn:ogc:def:crs:OGC:1.3:CRS84', 'CRS84', 'GPS', 'gps', 'WGS84坐标']) {
      assert.equal(normalizeCrsName(raw), 'wgs84', raw);
    }
  });

  test('识别 CGCS2000 / GCJ02 / BD09 / EPSG:3857 的别名', () => {
    assert.equal(normalizeCrsName('CGCS2000'), 'cgcs2000');
    assert.equal(normalizeCrsName('cgcs-2000'), 'cgcs2000');
    assert.equal(normalizeCrsName('EPSG:4490'), 'cgcs2000');
    assert.equal(normalizeCrsName('天地图'), 'cgcs2000');
    assert.equal(normalizeCrsName('国家2000'), 'cgcs2000');
    assert.equal(normalizeCrsName('GCJ-02'), 'gcj02');
    assert.equal(normalizeCrsName('gcj02'), 'gcj02');
    assert.equal(normalizeCrsName('高德GCJ02'), 'gcj02');
    assert.equal(normalizeCrsName('腾讯地图'), 'gcj02');
    assert.equal(normalizeCrsName('amap'), 'gcj02');
    assert.equal(normalizeCrsName('火星坐标'), 'gcj02');
    assert.equal(normalizeCrsName('BD-09'), 'bd09');
    assert.equal(normalizeCrsName('bd09'), 'bd09');
    assert.equal(normalizeCrsName('百度'), 'bd09');
    assert.equal(normalizeCrsName('baidu'), 'bd09');
    assert.equal(normalizeCrsName('EPSG:3857'), 'epsg3857');
    assert.equal(normalizeCrsName('900913'), 'epsg3857');
    assert.equal(normalizeCrsName('Web Mercator'), 'epsg3857');
    assert.equal(normalizeCrsName('web墨卡托'), 'epsg3857');
  });

  test('未知 / 空值 / 不支持的 EPSG 返回 null', () => {
    for (const raw of [null, undefined, '', '   ', 'EPSG:2436', 'beijing54', '随便写的', 12345]) {
      assert.equal(normalizeCrsName(raw), null, String(raw));
    }
  });
});

describe('extractCrsHintFromText', () => {
  test('从表头与文件名文本中提取坐标系线索', () => {
    assert.deepEqual(extractCrsHintFromText('经度_GCJ02'), { crs: 'gcj02', evidence: 'GCJ02' });
    assert.equal(extractCrsHintFromText('百度拾取经度')?.crs, 'bd09');
    assert.equal(extractCrsHintFromText('sample_wgs84_v2')?.crs, 'wgs84');
    assert.equal(extractCrsHintFromText('amap_poi')?.crs, 'gcj02');
    assert.equal(extractCrsHintFromText('webmercator_export')?.crs, 'epsg3857');
    assert.equal(extractCrsHintFromText('cgcs2000样点')?.crs, 'cgcs2000');
    assert.equal(extractCrsHintFromText('普通文件名'), null);
    assert.equal(extractCrsHintFromText(null), null);
  });

  test('优先识别偏移坐标系（GCJ02 先于 WGS84）', () => {
    assert.equal(extractCrsHintFromText('高德 GCJ02（由 WGS84 转换）')?.crs, 'gcj02');
  });
});

describe('WGS84 <-> GCJ-02', () => {
  test('与公开基准值一致（天安门附近示例点）', () => {
    closePair(wgs84ToGcj02(116.404, 39.915), [116.41024449916938, 39.91640428150164], 1e-9, 'wgs84->gcj02');
  });

  test('与独立开源实现 gcoord 在多个城市点上一致', () => {
    const points = [
      [116.404, 39.915],
      [121.4737, 31.2304],
      [113.2644, 23.1291],
      [104.0665, 30.5723],
      [87.6168, 43.8256],
      [126.6424, 45.7569],
      [109.5083, 18.2479],
    ];
    for (const [lon, lat] of points) {
      const expected = gcoord.transform([lon, lat], gcoord.WGS84, gcoord.GCJ02);
      closePair(wgs84ToGcj02(lon, lat), expected, 1e-8, `gcoord forward (${lon},${lat})`);
    }
  });

  test('偏移量级符合常识（约 300–800 m）', () => {
    const [gLon, gLat] = wgs84ToGcj02(116.3913, 39.9075);
    const shift = haversineMeters(116.3913, 39.9075, gLon, gLat);
    assert.ok(shift > 250 && shift < 800, `shift=${shift}`);
  });

  test('反向迭代与往返误差 < 0.01 m', () => {
    const points = [
      [116.404, 39.915],
      [121.4737, 31.2304],
      [104.0665, 30.5723],
      [87.6168, 43.8256],
    ];
    for (const [lon, lat] of points) {
      const [gLon, gLat] = wgs84ToGcj02(lon, lat);
      const [wLon, wLat] = gcj02ToWgs84(gLon, gLat);
      const errMeters = haversineMeters(lon, lat, wLon, wLat);
      assert.ok(errMeters < 0.01, `roundtrip err ${errMeters} m at (${lon},${lat})`);
      closeTo(wLon, lon, 1e-9);
      closeTo(wLat, lat, 1e-9);
    }
  });

  test('反向结果与 gcoord 的近似反算相差不超过 2 米（我们的迭代更精确）', () => {
    const [gLon, gLat] = wgs84ToGcj02(121.4737, 31.2304);
    const ours = gcj02ToWgs84(gLon, gLat);
    const theirs = gcoord.transform([gLon, gLat], gcoord.GCJ02, gcoord.WGS84);
    assert.ok(haversineMeters(ours[0], ours[1], theirs[0], theirs[1]) < 2);
  });

  test('境外坐标不做偏移', () => {
    assert.equal(outOfChina(-0.1276, 51.5072), true);
    assert.deepEqual(wgs84ToGcj02(-0.1276, 51.5072), [-0.1276, 51.5072]);
    assert.deepEqual(gcj02ToWgs84(-0.1276, 51.5072), [-0.1276, 51.5072]);
    assert.equal(outOfChina(116.4, 39.9), false);
  });
});

describe('GCJ-02 <-> BD-09 与 Web 墨卡托', () => {
  test('GCJ02 -> BD09 与公开基准值一致', () => {
    closePair(gcj02ToBd09(116.404, 39.915), [116.41036949371029, 39.92133699351022], 1e-9);
  });

  test('BD09 -> GCJ02 与公开基准值一致', () => {
    closePair(bd09ToGcj02(116.404, 39.915), [116.39762729119315, 39.90865673957631], 1e-9);
  });

  test('与 gcoord 在多个城市点上一致且往返误差极小', () => {
    const points = [
      [116.404, 39.915],
      [121.4737, 31.2304],
      [104.0665, 30.5723],
    ];
    for (const [lon, lat] of points) {
      const expectedBd = gcoord.transform([lon, lat], gcoord.GCJ02, gcoord.BD09);
      const bd = gcj02ToBd09(lon, lat);
      closePair(bd, expectedBd, 1e-8, 'gcj->bd');
      const back = bd09ToGcj02(bd[0], bd[1]);
      // BD-09 是公开近似公式，固有往返误差在高纬东北角最大约 0.24 m（< 2e-6 度）
      closePair(back, [lon, lat], 2e-6, 'bd->gcj roundtrip');
    }
  });

  test('WGS84 -> EPSG:3857 与 gcoord 一致，且可逆', () => {
    for (const [lon, lat] of [[116.404, 39.915], [121.4737, 31.2304], [-73.9857, 40.7484]]) {
      const expected = gcoord.transform([lon, lat], gcoord.WGS84, gcoord.EPSG3857);
      const merc = wgs84ToWebMercator(lon, lat);
      closeTo(merc[0], expected[0], 1e-3, 'mercator x');
      closeTo(merc[1], expected[1], 1e-3, 'mercator y');
      const back = webMercatorToWgs84(merc[0], merc[1]);
      closePair(back, [lon, lat], 1e-9, 'mercator roundtrip');
    }
  });

  test('Web 墨卡托纬度上限被钳制，范围判断正确', () => {
    const [, y] = wgs84ToWebMercator(0, 90);
    closeTo(y, 20037508.342789244, 1e-6);
    assert.equal(isWebMercatorRange(13427913.5, 3672852.8), true);
    assert.equal(isWebMercatorRange(3e7, 0), false);
    assert.equal(isWebMercatorRange(NaN, 0), false);
  });
});

describe('convertPoint / toWgs84 / fromWgs84', () => {
  test('同坐标系恒等返回', () => {
    for (const crs of CRS_IDS) {
      assert.deepEqual(convertPoint(120.5, 31.2, crs, crs), [120.5, 31.2]);
    }
  });

  test('全矩阵：任意受支持坐标系对之间互转均可往返', () => {
    const lon = 120.625;
    const lat = 31.3083;
    for (const from of CRS_IDS) {
      for (const to of CRS_IDS) {
        const forward = convertPoint(lon, lat, from, to);
        assert.ok(Number.isFinite(forward[0]) && Number.isFinite(forward[1]), `${from}->${to}`);
        const back = convertPoint(forward[0], forward[1], to, from);
        const backInDegreesFrom = from === 'epsg3857' ? toWgs84(lon, lat, 'epsg3857') : [lon, lat];
        const backInDegreesTo = to === 'epsg3857' ? toWgs84(forward[0], forward[1], 'epsg3857') : forward;
        void backInDegreesTo;
        if (from !== 'epsg3857' && to !== 'epsg3857') {
          closePair(back, backInDegreesFrom, 2e-6, `${from}->${to}->${from}`);
        } else if (to !== 'epsg3857') {
          // from 是投影坐标：往返回到 meters，比较 WGS84 等价位置
          const w1 = toWgs84(lon, lat, 'epsg3857');
          const w2 = toWgs84(back[0], back[1], 'epsg3857');
          closePair(w2, w1, 1e-9, `mercator matrix ${from}->${to}`);
        }
      }
    }
  });

  test('CGCS2000 与 WGS84 按一致处理', () => {
    assert.deepEqual(convertPoint(116.4, 39.9, 'wgs84', 'cgcs2000'), [116.4, 39.9]);
    assert.deepEqual(convertPoint(116.4, 39.9, 'wgs84', 'gcj02'), convertPoint(116.4, 39.9, 'cgcs2000', 'gcj02'));
    assert.deepEqual(toWgs84(116.4, 39.9, 'cgcs2000'), [116.4, 39.9]);
    assert.deepEqual(fromWgs84(116.4, 39.9, 'cgcs2000'), [116.4, 39.9]);
  });

  test('WGS84 -> BD09 的距离在 800–1600 m 之间（典型偏移）', () => {
    const [bdLon, bdLat] = convertPoint(116.404, 39.915, 'wgs84', 'bd09');
    const d = haversineMeters(116.404, 39.915, bdLon, bdLat);
    assert.ok(d > 800 && d < 1600, `d=${d}`);
  });

  test('不支持的坐标系抛错', () => {
    assert.throws(() => convertPoint(1, 2, 'nope', 'wgs84'), /不支持的坐标系/);
    assert.throws(() => toWgs84(1, 2, 'nope'), /不支持的坐标系/);
    assert.throws(() => fromWgs84(1, 2, 'nope'), /不支持的坐标系/);
  });

  test('辅助函数与常量', () => {
    assert.equal(isGeographic('wgs84'), true);
    assert.equal(isGeographic('gcj02'), true);
    assert.equal(isGeographic('epsg3857'), false);
    assert.equal(isSupportedCrs('bd09'), true);
    assert.equal(isSupportedCrs('utm50n'), false);
    for (const crs of CRS_IDS) {
      assert.equal(typeof CRS_LABELS[crs], 'string');
      assert.ok(CRS_LABELS[crs].length > 0);
    }
    assert.ok(CRS_SOURCE_NOTES.gcj02.length > 0);
  });
});

describe('haversineMeters', () => {
  test('零距离与赤道 1 度经度', () => {
    assert.equal(haversineMeters(120, 30, 120, 30), 0);
    const oneDegree = haversineMeters(0, 0, 1, 0);
    assert.ok(Math.abs(oneDegree - 111195) < 200, `oneDegree=${oneDegree}`);
  });

  test('北京到上海约 1068 km', () => {
    const d = haversineMeters(116.4074, 39.9042, 121.4737, 31.2304);
    assert.ok(d > 1050_000 && d < 1085_000, `d=${d}`);
  });
});

describe('边界与精度承诺（交叉验证回归）', () => {
  const boundaryPointsInside = [
    [137.83, 50],
    [137.8347, 50],
    [100, 55.8271],
    [72.004, 20],
    [100, 0.8293],
    [134, 55.82485],
    [137.82745, 50],
    [137.8036, 54.9867],
    [130, 55.7],
    [72.004, 0.8293],
  ];

  test('境内边界点与角点：WGS84→GCJ-02→WGS84 与 GCJ-02→WGS84→GCJ-02 往返误差均 < 0.01 m', () => {
    for (const [lon, lat] of boundaryPointsInside) {
      assert.equal(outOfChina(lon, lat), false, `(${lon},${lat}) 应在粗矩形内`);
      const [gLon, gLat] = wgs84ToGcj02(lon, lat);
      const [wLon, wLat] = gcj02ToWgs84(gLon, gLat);
      const e1 = haversineMeters(lon, lat, wLon, wLat);
      assert.ok(e1 < 0.01, `WGS→GCJ→WGS (${lon},${lat}) err=${e1}`);
      const [g2Lon, g2Lat] = wgs84ToGcj02(wLon, wLat);
      const e2 = haversineMeters(gLon, gLat, g2Lon, g2Lat);
      assert.ok(e2 < 0.01, `GCJ→WGS→GCJ (${lon},${lat}) err=${e2}`);
    }
  });

  test('正算越出粗矩形的境内点：反算能识别并还原（不再返回原值）', () => {
    const [gLon, gLat] = wgs84ToGcj02(137.83, 50);
    assert.equal(outOfChina(gLon, gLat), true, '正算结果落在粗矩形外沿');
    const [wLon, wLat] = gcj02ToWgs84(gLon, gLat);
    assert.ok(haversineMeters(137.83, 50, wLon, wLat) < 0.01);
  });

  test('深处境外坐标（伦敦/纽约/悉尼/东京/巴黎/莫斯科）GCJ-02 两向恒等', () => {
    for (const [lon, lat] of [[-0.1276, 51.5072], [-74.006, 40.7128], [151.2093, -33.8688], [139.6917, 35.6895], [2.3522, 48.8566], [37.6173, 55.7558]]) {
      assert.deepEqual(wgs84ToGcj02(lon, lat), [lon, lat]);
      assert.deepEqual(gcj02ToWgs84(lon, lat), [lon, lat]);
      assert.deepEqual(convertPoint(lon, lat, 'gcj02', 'wgs84'), [lon, lat]);
    }
  });

  test('BD-09 公开公式固有往返误差 < 0.25 m（中国网格加密扫描，高纬东北角最坏）', () => {
    let worst = 0;
    for (let lon = 100; lon <= 137.8; lon += 0.4) {
      for (let lat = 45; lat <= 55.8; lat += 0.3) {
        if (outOfChina(lon, lat)) continue;
        const [gLon, gLat] = wgs84ToGcj02(lon, lat);
        const [bLon, bLat] = gcj02ToBd09(gLon, gLat);
        const [g2Lon, g2Lat] = bd09ToGcj02(bLon, bLat);
        worst = Math.max(worst, haversineMeters(gLon, gLat, g2Lon, g2Lat));
      }
    }
    assert.ok(worst < 0.25, `BD-09 roundtrip worst=${worst}`);
    assert.ok(worst > 0.15, `应能在高纬区观察到 >0.15 m 的固有误差，实测 ${worst}`);
  });
});
