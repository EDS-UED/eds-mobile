import { mobileTheme } from '../../../../theme/index.js';

/** Confirmation 按钮区水平 / 底内边距 — `spacing-3`（12px），与改版前一致。 */
export function egMenuConfirmationContainerPaddingPx(): number {
  return mobileTheme.spacing['spacing-3'] as number;
}

/** 主 / 副文案块 — 左右内边距 `spacing-6`（24px）。 */
export function egMenuConfirmationTextInsetHorizontalPx(): number {
  return mobileTheme.spacing['spacing-6'] as number;
}

/** 主 / 副文案块 — 上内边距 `spacing-5`（20px）。 */
export function egMenuConfirmationTextInsetTopPx(): number {
  return mobileTheme.spacing['spacing-5'] as number;
}

/** 主 / 副文案块 — 下内边距 `spacing-025`（1px）。 */
export function egMenuConfirmationTextInsetBottomPx(): number {
  return mobileTheme.spacing['spacing-025'] as number;
}

/** 主文案与副文案间距 — `spacing-1`（4px）。 */
export function egMenuConfirmationTextGapPx(): number {
  return mobileTheme.spacing['spacing-1'] as number;
}

export function egMenuConfirmationButtonsTopGapPx(): number {
  return mobileTheme.spacing['spacing-4'] as number;
}

export function egMenuConfirmationButtonGapPx(): number {
  return mobileTheme.spacing['spacing-2'] as number;
}