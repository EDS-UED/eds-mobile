import { Easing } from 'react-native-reanimated';

import { mobileTheme } from '../../theme/index.js';

function readMotionTiming(iosKey: string) {
  const timing = mobileTheme.motion.timings[iosKey];
  if (!timing?.duration) {
    throw new Error(`floatMotion: missing mobileTheme.motion.timings['${iosKey}']`);
  }
  return timing;
}

export function reanimatedBezierFromCss(cubicBezier: string) {
  const match = /cubic-bezier\(\s*([^)]+)\s*\)/.exec(cubicBezier);
  if (!match) {
    return Easing.bezier(0.42, 0, 0.58, 1);
  }
  const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
  if (parts.length !== 4 || parts.some((value) => !Number.isFinite(value))) {
    return Easing.bezier(0.42, 0, 0.58, 1);
  }
  return Easing.bezier(parts[0], parts[1], parts[2], parts[3]);
}

/** Token `motion-float` · EdsSemanticAnima('float')。 */
export function resolveFloatMotionTokens() {
  const scaleOrigin = mobileTheme.motion.scale['scale-float-origin'];
  if (typeof scaleOrigin !== 'number') {
    throw new Error('floatMotion: missing mobileTheme.motion.scale[scale-float-origin]');
  }
  const opacityTiming = readMotionTiming('ios-offset-opacity');
  /** 浮入位移 · `spacing-6`（24px）。 */
  const enterTranslateY = mobileTheme.spacing['spacing-6'] as number;

  return {
    scaleVisible: 1,
    scaleOrigin,
    opacityVisible: mobileTheme.motion.opacity['opacity-visible'] ?? 1,
    opacityHidden: mobileTheme.motion.opacity['opacity-hidden'] ?? 0,
    opacityDurationMs: opacityTiming.duration as number,
    opacityEasing: opacityTiming.easing ?? 'cubic-bezier(0.42,0,0.58,1)',
    /** 自底浮入 · 隐藏态相对落点的向下偏移（正 Y）。 */
    enterTranslateY,
  };
}