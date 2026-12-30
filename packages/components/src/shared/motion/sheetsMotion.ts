import { EdsRecipeAnima, EdsSemanticAnima } from '@eds/mobile-animations';
import { Easing } from 'react-native-reanimated';

import { mobileTheme } from '../../theme/index.js';
import { cloneSpringConfig } from '../slideMotion.js';

/** Sheet 呈现 · EdsSemanticAnima('sheets') → spring.sheets-present。 */
export const sheetsPresentSpringConfig = cloneSpringConfig(EdsSemanticAnima('sheets').springConfig);

/** 内容展开更多 · medium / adaptive → large · 同 EdsSemanticAnima('sheets') → spring.sheets-present。 */
export const sheetsExpandSpringConfig = cloneSpringConfig(EdsSemanticAnima('sheets').springConfig);

/** 档位吸附 · EdsRecipeAnima('sheets-detent') → spring.sheets-detent。 */
export const sheetsDetentSpringConfig = cloneSpringConfig(EdsRecipeAnima('sheets-detent').springConfig);

/** 上下级 Sheet 切换 · 卡片外形伸缩 + 内容缩放 · EdsRecipeAnima('sheets-page') → spring.sheets-page。 */
export const sheetsPageSpringConfig = cloneSpringConfig(EdsRecipeAnima('sheets-page').springConfig);

function readSheetsPageTiming(name: string) {
  const timing = mobileTheme.motion.timings[`ios-${name}`];
  if (timing == null || timing.duration == null) {
    throw new Error(`sheetsPage: missing mobileTheme.motion.timings['ios-${name}']`);
  }
  const match = /cubic-bezier\(\s*([^)]+)\s*\)/.exec(String(timing.easing ?? ''));
  const parts = match?.[1]?.split(',').map((part) => Number.parseFloat(part.trim()));
  if (!parts || parts.length !== 4 || !parts.every((value) => Number.isFinite(value))) {
    throw new Error(`sheetsPage: invalid easing for timing '${name}'`);
  }
  return {
    duration: timing.duration as number,
    easing: Easing.bezier(parts[0]!, parts[1]!, parts[2]!, parts[3]!),
  };
}

function withDelayMs(name: string, delayName?: string) {
  return {
    ...readSheetsPageTiming(name),
    delay: delayName ? readSheetsPageTiming(delayName).duration : 0,
  };
}

function readSheetsPageScale(name: string) {
  const value = mobileTheme.motion.scale[`scale-${name}`];
  if (value == null) {
    throw new Error(`sheetsPage: missing mobileTheme.motion.scale['scale-${name}']`);
  }
  return value;
}

export type SheetsPageFadeTiming = ReturnType<typeof withDelayMs>;

/** 上级内容让位放大终点 / 重新显示放大起点 · Base `motion-scale-sheets-page-advance`。 */
export const sheetsPageScaleAdvance = readSheetsPageScale('sheets-page-advance');
/** 下级内容显示缩小起点 / 收起缩小终点 · Base `motion-scale-sheets-page-recede`。 */
export const sheetsPageScaleRecede = readSheetsPageScale('sheets-page-recede');

/**
 * 上下级 Sheet 切换透明度（timing.sheets-page-*）— 仅内容层（顶栏 + 内容 + action），卡片底不做透明度。
 * `forward`：上级 `out` 让位 · 下级 `in` 显示；`back`：下级 `out` 收起 · 上级 `in` 重新显示。
 */
export const sheetsPageFade = {
  forward: {
    out: withDelayMs('sheets-page-forward-out'),
    in: withDelayMs('sheets-page-forward-in'),
  },
  back: {
    out: withDelayMs('sheets-page-back-out'),
    in: withDelayMs('sheets-page-back-in', 'sheets-page-back-in-delay'),
  },
} as const;

const dismissTiming = EdsRecipeAnima('sheets-dismiss').timingConfig;
const dismissEasing = Array.isArray(dismissTiming?.easing) ? dismissTiming.easing : null;

/** 收起 · EdsRecipeAnima('sheets-dismiss') → timing.sheets-dismiss（定时下滑，无弹簧）。 */
export const sheetsDismissTimingConfig = {
  duration: dismissTiming?.duration ?? 800,
  easing: dismissEasing
    ? Easing.bezier(dismissEasing[0]!, dismissEasing[1]!, dismissEasing[2]!, dismissEasing[3]!)
    : Easing.bezier(0.32, 0.72, 0, 1),
};

/** Base `motion-offset-sheets-inset` → spacing-2。 */
export const sheetsInset =
  mobileTheme.motion.offset['offset-sheets-inset'] ??
  (mobileTheme.spacing['spacing-2'] as number);
/** Base `motion-offset-sheets-top` · spec `var(--spacing-0)` — large 档顶边距系统条（safe area top）。 */
export const sheetsTopOffset =
  mobileTheme.motion.offset['offset-sheets-top'] ??
  (mobileTheme.spacing['spacing-0'] as number);
/** Base `motion-radius-sheets-floating` → radius-2xl（glass-sheets-box）。 */
export const sheetsFloatingRadius =
  mobileTheme.motion.radius['radius-sheets-floating'] ??
  (mobileTheme.spacing['radius-2xl'] as number);
/** Base `motion-radius-sheets-attached` → radius-2xl。 */
export const sheetsAttachedRadius =
  mobileTheme.motion.radius['radius-sheets-attached'] ??
  (mobileTheme.spacing['radius-2xl'] as number);
/** Base `motion-opacity-sheets-dim-floating`。 */
export const sheetsDimFloating = mobileTheme.motion.opacity['opacity-sheets-dim-floating'] ?? 0.4;

export type SheetsFrameTokens = {
  inset: number;
  floatingRadius: number;
  attachedRadius: number;
  dimFloating: number;
};

export const sheetsFrameTokens: SheetsFrameTokens = {
  inset: sheetsInset,
  floatingRadius: sheetsFloatingRadius,
  attachedRadius: sheetsAttachedRadius,
  dimFloating: sheetsDimFloating,
};

/**
 * Sheet 几何 · 由当前高度连续推导（iOS 27）：
 * `attachFrom`（最高部分档）以下为悬浮卡片；到 `attachTo`（全高档）时 inset → 0、底角 → 0、顶角 → attached。
 */
export function sheetsFrame(
  height: number,
  attachFrom: number,
  attachTo: number,
  tokens: SheetsFrameTokens,
) {
  'worklet';
  const span = Math.max(1, attachTo - attachFrom);
  const linear = Math.min(1, Math.max(0, (height - attachFrom) / span));
  const t = linear * linear * (3 - 2 * linear);
  const inset = tokens.inset * (1 - t);
  return {
    attach: t,
    inset,
    topRadius: tokens.floatingRadius + (tokens.attachedRadius - tokens.floatingRadius) * t,
    bottomRadius: tokens.floatingRadius * (1 - t),
    dim: tokens.dimFloating + (1 - tokens.dimFloating) * t,
  };
}

export type SheetsFrame = ReturnType<typeof sheetsFrame>;

/** 上下级切换 · 卡片外形自 `from` 到 `to` 插值（上下级同进度 → 两张卡片每帧外形一致）。 */
export function mixSheetsFrame(from: SheetsFrame, to: SheetsFrame, progress: number): SheetsFrame {
  'worklet';
  const t = Math.min(1, Math.max(0, progress));
  return {
    attach: from.attach + (to.attach - from.attach) * t,
    inset: from.inset + (to.inset - from.inset) * t,
    topRadius: from.topRadius + (to.topRadius - from.topRadius) * t,
    bottomRadius: from.bottomRadius + (to.bottomRadius - from.bottomRadius) * t,
    dim: from.dim + (to.dim - from.dim) * t,
  };
}

/**
 * `flushToEdges`（贴边）— 各档位左右及底外边距恒为 0（仍保留顶圆角 / attach 遮罩插值）。
 */
export function sheetsFrameForSheet(
  height: number,
  attachFrom: number,
  attachTo: number,
  tokens: SheetsFrameTokens,
  flushToEdges: boolean,
) {
  'worklet';
  const frame = sheetsFrame(height, attachFrom, attachTo, tokens);
  if (!flushToEdges) {
    return frame;
  }
  return { ...frame, inset: 0, bottomRadius: 0 };
}

/** 松手速度投影后取最近档位（velocityY 向下为正，单位 px/s）。 */
export function resolveSheetsDetentIndex(
  height: number,
  velocityY: number,
  detents: readonly number[],
): number {
  'worklet';
  const projected = height - velocityY * 0.15;
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (let i = 0; i < detents.length; i += 1) {
    const distance = Math.abs(detents[i]! - projected);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  }
  return best;
}
