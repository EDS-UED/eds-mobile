import type { EgGlassProps } from '../../../../atoms/glass/EgGlass.js';
import { EG_GLASS_BOX } from '../../../../atoms/glass/resolveGlassBox.js';

/**
 * Input Control 条体 · {@link EgGlass} `glass-box` 全档（含 `interactive` 按压缩放/提亮 · 与 field 壳同接口）。
 */
export const EG_INPUT_CONTROL_GLASS = {
  box: EG_GLASS_BOX,
  glassFace: 'fill',
  glassShadow: 'deep',
  glassBlur: 'shallow',
  interactive: true,
  interactivePassthroughChildren: true,
  pressLightTier: 'high',
  pressScaleTier: 'sm',
} as const satisfies Pick<
  EgGlassProps,
  | 'box'
  | 'glassFace'
  | 'glassShadow'
  | 'glassBlur'
  | 'interactive'
  | 'interactivePassthroughChildren'
  | 'pressLightTier'
  | 'pressScaleTier'
>;