import type { MotionPressIntensity } from '../../shared/themeScalars.js';

/** Glass Box RN 点按缩放 · Semantic `press` / `pressRecipe="glass"`。 */
export type EgGlassPressScaleTier = 'none' | MotionPressIntensity;

export function resolveEgGlassPressScale(tier: EgGlassPressScaleTier = 'sm'): {
  enabled: boolean;
  pressIntensity: MotionPressIntensity;
} {
  if (tier === 'none') {
    return { enabled: false, pressIntensity: 'sm' };
  }
  return { enabled: true, pressIntensity: tier };
}