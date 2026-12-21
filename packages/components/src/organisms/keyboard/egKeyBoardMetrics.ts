import { inputHeight } from '../../shared/controlMetrics.js';
import { mobileTheme } from '../../theme/index.js';

const spacing = mobileTheme.spacing;

/** 数字键行高 · `input-xl`。 */
export const EG_KEYBOARD_KEY_HEIGHT = inputHeight('xl');

/** 键盘左右内边距 · `spacing-5`。 */
export const EG_KEYBOARD_PAD_H = spacing['spacing-5'] as number;

/** 键区与主按钮间距 · `spacing-4`。 */
export const EG_KEYBOARD_SUBMIT_GAP = spacing['spacing-4'] as number;

/** 主按钮下内边距 · `spacing-4`。 */
export const EG_KEYBOARD_PAD_BOTTOM = spacing['spacing-4'] as number;
