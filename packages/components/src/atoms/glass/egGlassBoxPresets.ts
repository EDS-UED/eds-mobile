import type { EgGlassBlurTier, EgGlassFaceTier, EgGlassShadowTier } from './resolveGlassBox.js';
import { EG_GLASS_BOX } from './resolveGlassBox.js';

/** 液态玻璃盒 + 档位 — 场景组件默认，业务勿手拼 `box`。 */
export type EgGlassBoxPreset = {
  box: typeof EG_GLASS_BOX;
  glassFace: EgGlassFaceTier;
  glassShadow: EgGlassShadowTier;
  glassBlur: EgGlassBlurTier;
};

/** 玻璃按钮 · 原 Button Box — 填充单色 · 阴影浅 · 模糊开。 */
export const EG_GLASS_BOX_CAPSULE: EgGlassBoxPreset = {
  box: EG_GLASS_BOX,
  glassFace: 'fill',
  glassShadow: 'shallow',
  glassBlur: 'shallow',
};

/** 菜单 / TabBar / 大面板 · 原 Menu Box — 渐变面 · 阴影深 · 模糊开。 */
export const EG_GLASS_BOX_PANEL: EgGlassBoxPreset = {
  box: EG_GLASS_BOX,
  glassFace: 'gradient',
  glassShadow: 'deep',
  glassBlur: 'shallow',
};