import { mobileTheme } from '../../../../theme/index.js';

/** Confirmation 浮层内边距 — `spacing-3`（12px）。 */
export function egMenuConfirmationContainerPaddingPx(): number {
  return mobileTheme.spacing['spacing-3'] as number;
}

export function egMenuConfirmationTextGapPx(): number {
  return mobileTheme.spacing['spacing-2'] as number;
}

export function egMenuConfirmationButtonsTopGapPx(): number {
  return mobileTheme.spacing['spacing-4'] as number;
}

export function egMenuConfirmationButtonGapPx(): number {
  return mobileTheme.spacing['spacing-2'] as number;
}