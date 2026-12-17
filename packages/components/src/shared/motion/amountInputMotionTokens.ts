import { EdsSemanticAnima } from '@eds/mobile-animations';

import { cloneSpringConfig } from '../slideMotion.js';
import { mobileTheme } from '../../theme/index.js';

/** `EdsSemanticAnima('amount-input')` · 字符 spring、进出 scale / 偏移、opacity timing、超限晃动。 */
export function resolveAmountInputMotionTokens() {
  const charScale = mobileTheme.motion.scale['scale-amount-input-char'];
  if (typeof charScale !== 'number') {
    throw new Error('amountInputMotion: missing mobileTheme.motion.scale[scale-amount-input-char]');
  }
  const charOffsetY = mobileTheme.motion.offset['offset-amount-input-char-y'];
  if (typeof charOffsetY !== 'number') {
    throw new Error('amountInputMotion: missing mobileTheme.motion.offset[offset-amount-input-char-y]');
  }
  const shakeOffset = mobileTheme.motion.offset['offset-amount-input-shake'];
  if (typeof shakeOffset !== 'number') {
    throw new Error('amountInputMotion: missing mobileTheme.motion.offset[offset-amount-input-shake]');
  }
  const shakeSpring = mobileTheme.motion.springByName['amount-input-shake'];
  if (!shakeSpring) {
    throw new Error("amountInputMotion: missing mobileTheme.motion.springByName['amount-input-shake']");
  }
  const opacityTiming = mobileTheme.motion.timings['ios-amount-input-opacity'];
  if (!opacityTiming?.duration) {
    throw new Error("amountInputMotion: missing mobileTheme.motion.timings['ios-amount-input-opacity']");
  }

  return {
    springConfig: cloneSpringConfig(EdsSemanticAnima('amount-input').springConfig),
    charScale,
    charOffsetY,
    opacityVisible: mobileTheme.motion.opacity['opacity-visible'] ?? 1,
    opacityHidden: mobileTheme.motion.opacity['opacity-hidden'] ?? 0,
    opacityDurationMs: opacityTiming.duration as number,
    opacityEasing: opacityTiming.easing ?? 'cubic-bezier(0.25,0.1,0.25,1)',
    shakeOffset,
    shakeSpringConfig: cloneSpringConfig(shakeSpring),
  };
}
