import { mobileTheme } from '../../../theme/index.js';

const spacing = mobileTheme.spacing;

/** Toast 相对屏宽的最大左右留白 · `spacing-10`（40px）· 条宽随内容、超长自动换行。 */
export const EG_TOAST_HORIZONTAL_INSET = spacing['spacing-10'] as number;

/** Toast 距屏幕底 · `spacing-16`（64px，不含 safe area；宿主可叠 `insets.bottom`）。 */
export const EG_TOAST_BOTTOM_INSET = spacing['spacing-16'] as number;

/** 条内水平内边距 · `spacing-4`（16px）。 */
export const EG_TOAST_PAD_H = spacing['spacing-4'] as number;

/** 条内垂直内边距 · `spacing-2`（8px）。 */
export const EG_TOAST_PAD_V = spacing['spacing-2'] as number;