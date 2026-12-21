import type { EgGlassPressLightTier } from '../../../atoms/glass/glassRnPressLight.js';
import { mobileTheme } from '../../../theme/index.js';

const spacing = mobileTheme.spacing;

/** Toast 左右外边距 · `spacing-10`（40px）。 */
export const EG_TOAST_HORIZONTAL_INSET = spacing['spacing-10'] as number;

/** 条体最大宽度（px）· 内容未超出时随内容收缩。 */
export const EG_TOAST_MAX_WIDTH = 490;

/** Toast 浮层顶距 · safe 之下的追加留白 · `spacing-1`（4px）。 */
export const EG_TOAST_TOP_INSET = spacing['spacing-1'] as number;

/** `overlay` 默认 `top` = {@link EG_TOAST_TOP_INSET} + `safeTop`（`topInset` 可整值覆盖）。 */
export function resolveEgToastOverlayTopInset(safeTop: number, topInset?: number): number {
  return (topInset ?? EG_TOAST_TOP_INSET) + safeTop;
}

/** 全屏 `overlay` 栈序 · 高于 NavBar / TabBar 等页内 chrome。 */
export const EG_TOAST_OVERLAY_Z_INDEX = 1000;

/** 条内水平内边距 · `spacing-4`（16px）。 */
export const EG_TOAST_PAD_H = spacing['spacing-4'] as number;

/** 条内垂直内边距 · `spacing-2`（8px）。 */
export const EG_TOAST_PAD_V = spacing['spacing-2'] as number;

/** Toast 条体玻璃按压提亮 · RN `EgGlassBoxFieldPressLayer`。 */
export const EG_TOAST_PRESS_LIGHT_TIER = 'high' as const satisfies EgGlassPressLightTier;