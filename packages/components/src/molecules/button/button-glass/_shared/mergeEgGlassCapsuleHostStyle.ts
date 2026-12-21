import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { mobileTheme } from '../../../../theme/index.js';

/**
 * 业务 `style` 自定义圆钮边长时 — 同步 min/max，避免 shell 默认 44×44 的 `maxWidth` / `maxHeight` 盖不住外层尺寸。
 */
export function mergeEgGlassCapsuleHostStyle(
  base: ViewStyle,
  style?: StyleProp<ViewStyle>,
): ViewStyle {
  const override = (style ? StyleSheet.flatten(style) : undefined) as ViewStyle | undefined;
  if (!override) {
    return base;
  }
  const width = typeof override.width === 'number' ? override.width : undefined;
  const height = typeof override.height === 'number' ? override.height : undefined;
  if (width === undefined && height === undefined) {
    return StyleSheet.flatten([base, override]) as ViewStyle;
  }
  const w = width ?? height!;
  const h = height ?? width!;
  const merged = StyleSheet.flatten([base, override, { width: w, height: h }]) as ViewStyle;
  return {
    ...merged,
    minWidth: w,
    minHeight: h,
    maxWidth: w,
    maxHeight: h,
    borderRadius: merged.borderRadius ?? (mobileTheme.spacing['radius-full'] as number),
  };
}