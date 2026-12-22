import { edsScalePx } from '../../shared/edsScale.js';
import { mobileTheme } from '../../theme/index.js';

const spacing = mobileTheme.spacing;

/** 数字键行高 · 64px（`scale-16`）。 */
export const EG_KEYBOARD_KEY_HEIGHT = edsScalePx('scale-16');

/** 键盘左右内边距 · `spacing-5`。 */
export const EG_KEYBOARD_PAD_H = spacing['spacing-5'] as number;

/** 键区与主按钮间距 · 20px（`spacing-5`）。 */
export const EG_KEYBOARD_SUBMIT_GAP = spacing['spacing-5'] as number;

/** 主按钮下内边距 · `spacing-4`。 */
export const EG_KEYBOARD_PAD_BOTTOM = spacing['spacing-4'] as number;
