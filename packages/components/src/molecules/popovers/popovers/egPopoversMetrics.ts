import { EG_GLASS_BOX_PANEL } from '../../../atoms/glass/egGlassBoxPresets.js';
import type { EgGlassPressLightTier } from '../../../atoms/glass/glassRnPressLight.js';
import { mobileTheme } from '../../../theme/index.js';

const spacing = mobileTheme.spacing;

/** Popover 容器玻璃 · 与 {@link EgMenu} 相同 `EG_GLASS_BOX_PANEL`。 */
export const EG_POPOVERS_GLASS = EG_GLASS_BOX_PANEL;

/** 内容插槽默认内边距 · `spacing-3`（12px）。 */
export const EG_POPOVERS_SLOT_PADDING = spacing['spacing-3'] as number;
/** 面板圆角 · `radius-2xl`（36px）· 连续曲线；面板过小时按尺寸收敛。 */
export const EG_POPOVERS_RADIUS = spacing['radius-2xl'] as number;

/** Popover 玻璃按压提亮 · field 层 veil。 */
export const EG_POPOVERS_PRESS_LIGHT_TIER = 'low' as const satisfies EgGlassPressLightTier;