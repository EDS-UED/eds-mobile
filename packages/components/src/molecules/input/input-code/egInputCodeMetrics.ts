import type { ViewStyle } from 'react-native';

import { mobileTheme } from '../../../theme/index.js';

/** 单格高度 · Figma `scale-14` → `spacing-14`（56px，与 `input-xl` 同阶）。 */
export const EG_INPUT_CODE_CELL_HEIGHT = mobileTheme.spacing['spacing-14'] as number;

/** 单格圆角 · `radius-xs`（12px）+ Figma 60% 平滑。 */
export const EG_INPUT_CODE_CELL_RADIUS = mobileTheme.spacing['radius-xs'] as number;

export function egInputCodeCellRadiusStyle(): ViewStyle {
  return {
    borderRadius: EG_INPUT_CODE_CELL_RADIUS,
    borderCurve: 'continuous',
  };
}

/** 格间距 · `spacing-3`（12px）。 */
export const EG_INPUT_CODE_GAP = mobileTheme.spacing['spacing-3'] as number;

/** 粘贴按钮与输入格间距 · `spacing-6`（24px）。 */
export const EG_INPUT_CODE_PASTE_TOP = mobileTheme.spacing['spacing-6'] as number;

/** 底栏「重发｜粘贴」竖线高 · `scale-3`（12px）。 */
export const EG_INPUT_CODE_ACTION_DIVIDER_LENGTH = mobileTheme.spacing['spacing-3'] as number;

/** 底栏竖线宽 · `stroke-sm`。 */
export const EG_INPUT_CODE_ACTION_DIVIDER_STROKE = mobileTheme.spacing['stroke-sm'] as number;

/** 底栏「重发｜粘贴」按钮组间距 · `spacing-2`（8px）。 */
export const EG_INPUT_CODE_ACTION_ROW_GAP = mobileTheme.spacing['spacing-2'] as number;

/** 默认验证码位数。 */
export const EG_INPUT_CODE_DEFAULT_LENGTH = 6;