import type { GlassBoxComposition } from './resolveGlassBox.js';
import type { EgGlassBlurTier, EgGlassFaceTier, EgGlassShadowTier, ResolveGlassBoxOptions } from './resolveGlassBox.js';
import { EG_GLASS_BOX, resolveGlassBoxComposition } from './resolveGlassBox.js';
import type { ThemeMode } from '../../theme/index.js';

/**
 * Glass Box 场景映射（组件内锁定 · 业务勿传 `glassFace` / `glassShadow` / `glassBlur`）：
 *
 * - TabBar → {@link EG_GLASS_BOX_TAB_BAR} · Menu → {@link EG_GLASS_BOX_MENU} · Popover → {@link EG_GLASS_BOX_POPOVER}（均 {@link EG_GLASS_BOX_PANEL}）
 * - 搜索等 field 胶囊 → {@link EG_GLASS_BOX_CAPSULE}
 * - Input Control 条形 → `egInputControlGlass`（`glass-box` · `fill` · `deep` · `shallow` · `interactive`）
 * - Input Control / field 圆钮 → {@link EgGlassBoxCircleControl} + {@link EG_GLASS_BOX_CAPSULE}
 * - Toast → {@link EG_GLASS_BOX_TOAST}
 */

/** 液态玻璃盒 + 档位 — 场景组件默认，业务勿手拼 `box`。 */
export type EgGlassBoxPreset = {
  box: typeof EG_GLASS_BOX;
  glassFace: EgGlassFaceTier;
  glassShadow: EgGlassShadowTier;
  glassBlur: EgGlassBlurTier;
  /** iOS 26+ `GlassView` · `clear` 更透 · `regular` 更实（菜单 / 面板默认 `regular`）。 */
  nativeLiquidGlassStyle?: 'clear' | 'regular';
};

/** 玻璃按钮 · 原 Button Box — 填充单色 · 阴影浅 · 模糊开。 */
export const EG_GLASS_BOX_CAPSULE: EgGlassBoxPreset = {
  box: EG_GLASS_BOX,
  glassFace: 'fill',
  glassShadow: 'shallow',
  glassBlur: 'shallow',
};

/** 菜单 / TabBar / Popover 大面板 · 原 Menu Box — 渐变面 · 阴影深 · 模糊开 · 液态 `regular`。 */
export const EG_GLASS_BOX_PANEL: EgGlassBoxPreset = {
  box: EG_GLASS_BOX,
  glassFace: 'gradient',
  glassShadow: 'deep',
  glassBlur: 'shallow',
  nativeLiquidGlassStyle: 'regular',
};

/** @alias {@link EG_GLASS_BOX_PANEL} */
export const EG_GLASS_BOX_MENU = EG_GLASS_BOX_PANEL;
/** @alias {@link EG_GLASS_BOX_PANEL} */
export const EG_GLASS_BOX_TAB_BAR = EG_GLASS_BOX_PANEL;
/** @alias {@link EG_GLASS_BOX_PANEL} */
export const EG_GLASS_BOX_POPOVER = EG_GLASS_BOX_PANEL;

/** Toast · Glass Box — 渐变面（表面描边）· 阴影浅 · 模糊开。 */
export const EG_GLASS_BOX_TOAST: EgGlassBoxPreset = {
  box: EG_GLASS_BOX,
  glassFace: 'gradient',
  glassShadow: 'shallow',
  glassBlur: 'shallow',
};

export function glassBoxOptionsFromPreset(preset: EgGlassBoxPreset): ResolveGlassBoxOptions {
  return {
    glassFace: preset.glassFace,
    glassShadow: preset.glassShadow,
    glassBlur: preset.glassBlur,
  };
}

/** 轮廓裁切 / 外阴影动画等与 {@link EgGlass} 同档 · 禁止重复展开 preset 字段。 */
export function resolveGlassBoxCompositionFromPreset(
  preset: EgGlassBoxPreset,
  mode: ThemeMode = 'light',
): GlassBoxComposition {
  return resolveGlassBoxComposition(preset.box, mode, glassBoxOptionsFromPreset(preset));
}