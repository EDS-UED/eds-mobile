import { Platform } from 'react-native';

import { getNativeGlassView } from './nativeLiquidGlass.js';
import { shouldUseIosNativeGlassMaterial } from './resolveNativeGlassEnhancement.js';
import type { GlassBoxClassName } from './resolveGlassBox.js';

const NATIVE_LIQUID_BOXES = new Set<GlassBoxClassName>([
  'glass-button-box',
  'glass-menu-box',
  'glass-tabbar-box',
  'glass-gray-box',
]);

/**
 * iOS 26+ 液态玻璃 · 与 `EgGlassCapsule` / `EgGrayGlassBox` 同闸门。
 * `glass-sheets-box` 各端统一 RN token 外观（不走 GlassView）。
 * `glass-mask-box`（scroll edge）· 纯渐变 `glass-tabbar-bg` 仍走 RN 叠层。
 */
export function shouldUseEgGlassNativeStack(box: GlassBoxClassName): boolean {
  if (Platform.OS !== 'ios') {
    return false;
  }
  if (!NATIVE_LIQUID_BOXES.has(box)) {
    return false;
  }
  return shouldUseIosNativeGlassMaterial() && Boolean(getNativeGlassView());
}