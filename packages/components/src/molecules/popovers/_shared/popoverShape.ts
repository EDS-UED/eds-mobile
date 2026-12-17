import {
  IOS_CONTINUOUS_CORNER,
  IOS_CONTINUOUS_EXTENT,
} from '../../../atoms/glass/glassBoxSmoothPath.js';

/** 箭头所在的面板边。 */
export type PopoverSide = 'top' | 'bottom' | 'left' | 'right';
/** 箭头沿该边的位置：start = 上 / 左，end = 下 / 右。 */
export type PopoverAlign = 'start' | 'center' | 'end';

/** Figma Popovers 1453:1038 · 箭头 56×13（四向同尺寸），起点距面板边 44。 */
export const POPOVER_ARROW_W = 56;
export const POPOVER_ARROW_H = 13;
const POPOVER_ARROW_EDGE_INSET = 44;

export type PopoverSize = 'default' | 'compact';

export type PopoverPanelMins = {
  panelMinW: number;
  panelMinH: number;
};

/** default：说明 / 表单类内容；compact：单行短文案（如定位气泡）随内容收缩。 */
const POPOVER_PANEL_MINS: Record<PopoverSize, PopoverPanelMins> = {
  default: { panelMinW: 168, panelMinH: 88 },
  compact: { panelMinW: 32, panelMinH: 32 },
};

export function resolvePopoverPanelMins(size: PopoverSize = 'default'): PopoverPanelMins {
  return POPOVER_PANEL_MINS[size];
}

/**
 * 箭头所在边的最小长度：箭头 + 两侧圆角。continuous 角在 1×–1.53× 半径段已近直边（偏离 < 0.014r），
 * 箭头可贴到 1× 半径处，该段由轮廓截断。
 */
export function resolvePopoverArrowSpanMin(radius: number): number {
  return POPOVER_ARROW_W + 2 * radius;
}

type ArrowPoint = readonly [u: number, v: number];
type ArrowSegment = readonly [c1: ArrowPoint, c2: ArrowPoint, end: ArrowPoint];

/** Figma 箭头左半（u 沿边 0 → 28，v 向外 0 → 13），右半关于 u = 28 镜像。 */
const ARROW_LEFT_HALF: readonly ArrowSegment[] = [
  [[2.04041, 0], [4.08023, 0], [6.12065, 0.01195]],
  [[8.07351, 0.02995], [10.2592, 0.05546], [12.1597, 0.65703]],
  [[14.2126, 1.30711], [15.5717, 2.44374], [16.9391, 3.7814]],
  [[17.9236, 4.74352], [19.8574, 6.79626], [20.799, 7.78738]],
  [[21.5697, 8.59997], [23.0782, 10.2062], [23.9019, 10.9833]],
  [[24.9388, 11.9609], [26.2204, 13], [28, 13]],
];

const mirrorArrow = ([u, v]: ArrowPoint): ArrowPoint => [POPOVER_ARROW_W - u, v];

const ARROW_SEGMENTS: readonly ArrowSegment[] = [
  ...ARROW_LEFT_HALF,
  ...ARROW_LEFT_HALF.map((segment, index) => {
    const start: ArrowPoint = index === 0 ? [0, 0] : ARROW_LEFT_HALF[index - 1][2];
    return [mirrorArrow(segment[1]), mirrorArrow(segment[0]), mirrorArrow(start)] as const;
  }).reverse(),
];

export type PopoverGeometry = {
  side: PopoverSide;
  /** 外壳（面板 + 箭头）尺寸。 */
  width: number;
  height: number;
  /** 面板在外壳内的原点与尺寸。 */
  panelX: number;
  panelY: number;
  panelW: number;
  panelH: number;
  radius: number;
  /** 箭头沿边起点（距面板上 / 左边）。 */
  arrowOffset: number;
};

/** 面板圆角走 iOS continuous（与 EgGlass 本体同曲线）；箭头固定尺寸，夹在两侧圆角之间。 */
export function resolvePopoverGeometry(
  side: PopoverSide,
  align: PopoverAlign,
  panelW: number,
  panelH: number,
  cornerRadius: number,
): PopoverGeometry {
  const horizontal = side === 'top' || side === 'bottom';
  const span = horizontal ? panelW : panelH;
  const radius = Math.max(
    0,
    Math.min(
      cornerRadius,
      Math.min(panelW, panelH) / (2 * IOS_CONTINUOUS_EXTENT),
      (span - POPOVER_ARROW_W) / 2,
    ),
  );
  const minOffset = radius;
  const maxOffset = Math.max(minOffset, span - radius - POPOVER_ARROW_W);
  const preferred =
    align === 'start'
      ? POPOVER_ARROW_EDGE_INSET
      : align === 'end'
        ? span - POPOVER_ARROW_EDGE_INSET - POPOVER_ARROW_W
        : (span - POPOVER_ARROW_W) / 2;

  return {
    side,
    width: horizontal ? panelW : panelW + POPOVER_ARROW_H,
    height: horizontal ? panelH + POPOVER_ARROW_H : panelH,
    panelX: side === 'left' ? POPOVER_ARROW_H : 0,
    panelY: side === 'top' ? POPOVER_ARROW_H : 0,
    panelW,
    panelH,
    radius,
    arrowOffset: Math.min(maxOffset, Math.max(minOffset, preferred)),
  };
}

function n(value: number): string {
  return Number(value.toFixed(3)).toString();
}

/**
 * 一体轮廓（顺时针）：continuous 圆角 + Figma 箭头。
 * `dx` / `dy` 平移，`grow` 外扩（负值内缩）整条轮廓 — 阴影 / 描边按 CSS offset + spread 语义取形。
 */
export function buildPopoverOutlinePath(
  geometry: PopoverGeometry,
  dx = 0,
  dy = 0,
  grow = 0,
): string {
  const { side, arrowOffset } = geometry;
  const panelW = geometry.panelW + grow * 2;
  const panelH = geometry.panelH + grow * 2;
  if (panelW <= 0 || panelH <= 0) {
    return '';
  }
  const r = Math.max(0, geometry.radius + grow);
  const L = geometry.panelX + dx - grow;
  const T = geometry.panelY + dy - grow;
  const R = L + panelW;
  const B = T + panelH;
  const a0 = arrowOffset + grow;
  const a1 = a0 + POPOVER_ARROW_W;
  const parts: string[] = [];
  const line = (x: number, y: number) => parts.push(`L${n(x)} ${n(y)}`);

  /** 沿边方向 (ax, ay)，外法线 (nx, ny)；起点为箭头在该边上的第一个底角。 */
  const arrow = (x0: number, y0: number, ax: number, ay: number, nx: number, ny: number) => {
    const map = ([u, v]: ArrowPoint) => `${n(x0 + ax * u + nx * v)} ${n(y0 + ay * u + ny * v)}`;
    line(x0, y0);
    for (const [c1, c2, end] of ARROW_SEGMENTS) {
      parts.push(`C${map(c1)} ${map(c2)} ${map(end)}`);
    }
  };
  /** `keep` 剔除与箭头底座重叠的近直边尾段。 */
  const corner = (
    mapPoint: (u: number, v: number) => [number, number],
    keep: (x: number, y: number) => boolean,
  ) => {
    for (const [u, v] of IOS_CONTINUOUS_CORNER) {
      const [x, y] = mapPoint(u, v);
      if (keep(x, y)) line(x, y);
    }
  };

  corner(
    (u, v) => [R - u * r, T + v * r],
    (x, y) => (side === 'right' ? y <= T + a0 : side === 'top' ? x >= L + a1 : true),
  );
  if (side === 'right') arrow(R, T + a0, 0, 1, 1, 0);
  corner(
    (u, v) => [R - v * r, B - u * r],
    (x, y) => (side === 'right' ? y >= T + a1 : side === 'bottom' ? x >= L + a1 : true),
  );
  if (side === 'bottom') arrow(L + a1, B, -1, 0, 0, 1);
  corner(
    (u, v) => [L + u * r, B - v * r],
    (x, y) => (side === 'bottom' ? x <= L + a0 : side === 'left' ? y >= T + a1 : true),
  );
  if (side === 'left') arrow(L, T + a1, 0, -1, -1, 0);
  corner(
    (u, v) => [L + v * r, T + u * r],
    (x, y) => (side === 'left' ? y <= T + a0 : side === 'top' ? x <= L + a0 : true),
  );
  if (side === 'top') arrow(L + a0, T, 1, 0, 0, -1);

  parts[0] = parts[0].replace(/^L/, 'M');
  return `${parts.join(' ')} Z`;
}
