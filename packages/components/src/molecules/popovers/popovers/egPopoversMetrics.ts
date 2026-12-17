import type { GlassBoxClassName } from '../../../atoms/glass/resolveGlassBox.js';
import { mobileTheme } from '../../../theme/index.js';

const spacing = mobileTheme.spacing;

/** Popover 容器 · 与 {@link EgMenu} 相同 `glass-menu-box`。 */
export const EG_POPOVERS_MENU_BOX = 'glass-menu-box' as const satisfies GlassBoxClassName;

/** 内容插槽默认内边距 · `spacing-3`（12px）。 */
export const EG_POPOVERS_SLOT_PADDING = spacing['spacing-3'] as number;
/** 面板圆角 · `radius-2xl`（36px）· 连续曲线；面板过小时按尺寸收敛。 */
export const EG_POPOVERS_RADIUS = spacing['radius-2xl'] as number;
