import { Platform } from 'react-native';

import { EDS_CORNER_SMOOTHING, isAndroidSmoothCornerAvailable } from '../../shared/smoothCorner/SmoothCornerView.js';

/** 须与本体裁切同一条曲线：iOS CALayer `cornerCurve: continuous`；Android 13+ `SmoothCornerView`（figma-squircle）。 */
export type GlassBoxSmoothCurve = 'ios-continuous' | 'android-squircle';

/** CALayer continuous 角从直边起算的延伸（× 圆角半径）。 */
export const IOS_CONTINUOUS_EXTENT = 1.53;

/**
 * CALayer continuous 左上角轮廓（× 半径，原点 = 矩形角，x 距左边、y 距上边），由对角点至左边切点；
 * 另一半关于对角线对称。iOS 27 模拟器 20 / 32 / 48pt 实测，形状与半径等比（偏差 < 0.05%）。
 */
const IOS_CONTINUOUS_HALF: readonly (readonly [number, number])[] = [
  [0.29291, 0.29291], [0.28533, 0.30057], [0.27043, 0.31612], [0.25126, 0.33732], [0.22909, 0.36328],
  [0.20495, 0.39347], [0.18039, 0.42753], [0.15606, 0.46519], [0.13226, 0.50622], [0.11021, 0.55046],
  [0.09032, 0.59775], [0.07263, 0.64796], [0.05742, 0.701], [0.0445, 0.75676], [0.03355, 0.81515],
  [0.02495, 0.8761], [0.01818, 0.93954], [0.01341, 1.00541], [0.00984, 1.07364], [0.00739, 1.14418],
  [0.00543, 1.21699], [0.00381, 1.29202], [0.00224, 1.36923], [0.00079, 1.44856], [0, 1.53],
];

/** 上边切点 → 对角 → 左边切点。 */
export const IOS_CONTINUOUS_CORNER: readonly (readonly [number, number])[] = [
  ...IOS_CONTINUOUS_HALF.slice(1).map(([x, y]) => [y, x] as const).reverse(),
  ...IOS_CONTINUOUS_HALF,
];

export function resolveGlassBoxSmoothCurve(
  width: number,
  height: number,
  radius: number,
): GlassBoxSmoothCurve | null {
  if (width <= 0 || height <= 0 || radius <= 0) {
    return null;
  }
  const half = Math.min(width, height) / 2;
  if (radius >= half) {
    return null;
  }
  if (Platform.OS === 'ios') {
    return radius * IOS_CONTINUOUS_EXTENT <= half ? 'ios-continuous' : null;
  }
  if (Platform.OS === 'android' && isAndroidSmoothCornerAvailable()) {
    return 'android-squircle';
  }
  return null;
}

function n(value: number): string {
  return Number(value.toFixed(3)).toString();
}

function iosContinuousRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const L = x;
  const T = y;
  const R = x + w;
  const B = y + h;
  const points: string[] = [];
  const push = (px: number, py: number) => points.push(`${n(px)} ${n(py)}`);
  for (const [u, v] of IOS_CONTINUOUS_CORNER) push(R - u * r, T + v * r);
  for (const [u, v] of IOS_CONTINUOUS_CORNER) push(R - v * r, B - u * r);
  for (const [u, v] of IOS_CONTINUOUS_CORNER) push(L + u * r, B - v * r);
  for (const [u, v] of IOS_CONTINUOUS_CORNER) push(L + v * r, T + u * r);
  return `M${points.join(' L')} Z`;
}

const rad = (deg: number) => (deg * Math.PI) / 180;

/** 同 `android/.../SmoothCornerPath.kt`。 */
function androidSquircleRectPath(x: number, y: number, w: number, h: number, radius: number): string {
  const budget = Math.min(w, h) / 2;
  const r = Math.min(radius, budget);
  const s = Math.max(0, Math.min(EDS_CORNER_SMOOTHING, budget / r - 1));
  const p = Math.min((1 + s) * r, budget);
  const arcMeasure = 90 * (1 - s);
  const arc = Math.sin(rad(arcMeasure / 2)) * r * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p3ToP4 = r * Math.tan(rad(alpha / 2));
  const beta = 45 * s;
  const c = p3ToP4 * Math.cos(rad(beta));
  const d = c * Math.tan(rad(beta));
  const b = (p - arc - c - d) / 3;
  const a = 2 * b;
  const abc = a + b + c;
  const bc = b + c;
  const ab = a + b;
  const A = `a${n(r)} ${n(r)} 0 0 1`;
  return [
    `M${n(x + w - p)} ${n(y)}`,
    `c${n(a)} 0 ${n(ab)} 0 ${n(abc)} ${n(d)}`,
    `${A} ${n(arc)} ${n(arc)}`,
    `c${n(d)} ${n(c)} ${n(d)} ${n(bc)} ${n(d)} ${n(abc)}`,
    `L${n(x + w)} ${n(y + h - p)}`,
    `c0 ${n(a)} 0 ${n(ab)} ${n(-d)} ${n(abc)}`,
    `${A} ${n(-arc)} ${n(arc)}`,
    `c${n(-c)} ${n(d)} ${n(-bc)} ${n(d)} ${n(-abc)} ${n(d)}`,
    `L${n(x + p)} ${n(y + h)}`,
    `c${n(-a)} 0 ${n(-ab)} 0 ${n(-abc)} ${n(-d)}`,
    `${A} ${n(-arc)} ${n(-arc)}`,
    `c${n(-d)} ${n(-c)} ${n(-d)} ${n(-bc)} ${n(-d)} ${n(-abc)}`,
    `L${n(x)} ${n(y + p)}`,
    `c0 ${n(-a)} 0 ${n(-ab)} ${n(d)} ${n(-abc)}`,
    `${A} ${n(arc)} ${n(-arc)}`,
    `c${n(c)} ${n(-d)} ${n(bc)} ${n(-d)} ${n(abc)} ${n(-d)}`,
    'Z',
  ].join(' ');
}

export function glassBoxSmoothRectPath(
  curve: GlassBoxSmoothCurve,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): string {
  if (width <= 0 || height <= 0) {
    return '';
  }
  const r = Math.min(radius, Math.min(width, height) / 2);
  if (r <= 0) {
    return `M${n(x)} ${n(y)} H${n(x + width)} V${n(y + height)} H${n(x)} Z`;
  }
  return curve === 'ios-continuous'
    ? iosContinuousRectPath(x, y, width, height, Math.min(r, Math.min(width, height) / (2 * IOS_CONTINUOUS_EXTENT)))
    : androidSquircleRectPath(x, y, width, height, r);
}
