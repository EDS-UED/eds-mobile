import { EdsRecipeAnima, EdsSemanticAnima } from '@eds/mobile-animations';

import { mobileTheme } from '../../theme/index.js';
import { cloneSpringConfig } from '../slideMotion.js';

function readPagePopScale(name: string) {
  const value = mobileTheme.motion.scale[name];
  if (value == null) {
    throw new Error(`pagePop: missing mobileTheme.motion.scale['${name}']`);
  }
  return value;
}

function readPagePopOpacity(name: string) {
  const value = mobileTheme.motion.opacity[name];
  if (value == null) {
    throw new Error(`pagePop: missing mobileTheme.motion.opacity['${name}']`);
  }
  return value;
}

/**
 * 自下全屏弹页入场 · EdsSemanticAnima('page-pop') → Recipe(page-pop) → spring.page-pop-in。
 * Base spring 名 `page-pop` 仍属左右返回 `page-back`，此处不用。
 */
export const pagePopInSpringConfig = cloneSpringConfig(EdsSemanticAnima('page-pop').springConfig);

/** 离场 · EdsRecipeAnima('page-pop-dismiss') → spring.page-pop-out。 */
export const pagePopOutSpringConfig = cloneSpringConfig(
  EdsRecipeAnima('page-pop-dismiss').springConfig,
);

/** 被覆盖页后退 · Base `motion-scale-page-pop-under`。 */
export const pagePopUnderScale = readPagePopScale('scale-page-pop-under');
/** 被覆盖页压暗 · Base `motion-opacity-page-pop-dim`。 */
export const pagePopDimOpacity = readPagePopOpacity('opacity-page-pop-dim');

const offsetRatio = mobileTheme.motion.ratio['ratio-page-pop-offset'];
if (offsetRatio == null) {
  throw new Error("pagePop: missing mobileTheme.motion.ratio['ratio-page-pop-offset']");
}
/** 入场起点 / 离场终点纵向位移比 · Base `motion-ratio-page-pop-offset`（屏高 × 1）。 */
export const pagePopOffsetRatio = offsetRatio;

const flightRadius = mobileTheme.spacing['radius-2xl'];
if (typeof flightRadius !== 'number') {
  throw new Error("pagePop: missing mobileTheme.spacing['radius-2xl']");
}
/** 飞行起点顶圆角 · Scale `radius-2xl`；随进度收到 0。下层被覆盖时收到同一档。 */
export const pagePopFlightRadius = flightRadius;
export const pagePopUnderRadius = flightRadius;
