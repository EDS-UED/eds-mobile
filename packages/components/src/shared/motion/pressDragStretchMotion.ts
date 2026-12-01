import { mobileTheme } from '../../theme/index.js';
import { menuStretchReleaseSpringConfig } from './menuMotion.js';

export { menuStretchReleaseSpringConfig };

const stretchRatioX = mobileTheme.motion.ratio['ratio-menu-stretch-x'] ?? 0.1;
const stretchRatioY = mobileTheme.motion.ratio['ratio-menu-stretch-y'] ?? 0.08;
const stretchResistance = mobileTheme.motion.ratio['ratio-menu-stretch-resistance'] ?? 0.48;
const stretchCouple = mobileTheme.motion.ratio['ratio-menu-stretch-couple'] ?? 0.32;

/** 点按橡皮筋渐近跨度 = 尺寸 × ratio × 系数（高于 Menu 单档硬顶 · 长拖缓增；幅度小于旧 8 档）。 */
const PRESS_STRETCH_SPAN = 2.5;

/**
 * 渐近橡皮筋：位移越大增量越小，无 `Math.min` 硬截断。
 * `limit` 为软渐近线，长拖拽仍会持续形变（边际递减）。
 */
function rubberBand(distance: number, limit: number) {
  if (limit <= 0) {
    return 0;
  }
  const d = Math.max(0, distance);
  return limit * (1 - 1 / ((d * stretchResistance) / limit + 1));
}

/** 位移标量 → 该轴拉伸量（px · ≥ 0）。 */
export function pressDragStretchAmount(translation: number, size: number, axis: 'x' | 'y') {
  const ratio = axis === 'x' ? stretchRatioX : stretchRatioY;
  const span = Math.max(size * ratio * PRESS_STRETCH_SPAN, 8);
  return rubberBand(Math.abs(translation), span);
}

function pressStretchScales(
  amountX: number,
  amountY: number,
  width: number,
  height: number,
): { scaleX: number; scaleY: number } {
  'worklet';
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const couple = stretchCouple;
  let scaleX = 1 + amountX / safeW - (couple * amountY) / safeH;
  let scaleY = 1 + amountY / safeH - (couple * amountX) / safeW;
  const maxScaleX = 1 + stretchRatioX * PRESS_STRETCH_SPAN;
  const maxScaleY = 1 + stretchRatioY * PRESS_STRETCH_SPAN;
  const minScaleX = 1 - couple * stretchRatioY * PRESS_STRETCH_SPAN;
  const minScaleY = 1 - couple * stretchRatioX * PRESS_STRETCH_SPAN;
  scaleX = Math.max(minScaleX, Math.min(maxScaleX, scaleX));
  scaleY = Math.max(minScaleY, Math.min(maxScaleY, scaleY));
  return { scaleX, scaleY };
}

export function pressDragStretchTransform(
  amountX: number,
  amountY: number,
  dirX: number,
  dirY: number,
  width: number,
  height: number,
) {
  'worklet';
  const { scaleX, scaleY } = pressStretchScales(amountX, amountY, width, height);
  return {
    transform: [
      { translateX: (dirX * amountX) / 2 },
      { translateY: (dirY * amountY) / 2 },
      { scaleX },
      { scaleY },
    ],
  };
}