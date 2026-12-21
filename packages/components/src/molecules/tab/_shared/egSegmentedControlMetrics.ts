import { mobileTheme } from '../../../theme/index.js';

import { egSegmentedControlLabelTypography } from './egTabTypography.js';

export type EgSegmentedControlSize = 'lg' | 'md' | 'sm';

const spacing = mobileTheme.spacing;
const footnoteLineHeight = mobileTheme.typography.base['line-height-footnote'] as number;
const footnoteFontSize = mobileTheme.typography.base['size-footnote'] as number;

/**
 * 轨道与分段/指示胶囊的间距 · 四向 `spacing-05`（2px）。
 * 仅作用于 track `padding`，段内文案留白见 {@link egSegmentedControlSegmentPadding}。
 */
export function egSegmentedControlInset(): number {
  return spacing['spacing-05'] as number;
}

export function egSegmentedControlTrackPadding(): number {
  return egSegmentedControlInset();
}

/**
 * Figma Base_Segmented Control · Circle · Default/Focus 内边距。
 * Lg spacing-5 × spacing-2 · Md spacing-4 × spacing-1 · Sm spacing-3 × spacing-05。
 */
export function egSegmentedControlSegmentPadding(size: EgSegmentedControlSize): {
  paddingHorizontal: number;
  paddingVertical: number;
} {
  switch (size) {
    case 'lg':
      return {
        paddingHorizontal: spacing['spacing-5'] as number,
        paddingVertical: spacing['spacing-2'] as number,
      };
    case 'md':
      return {
        paddingHorizontal: spacing['spacing-4'] as number,
        paddingVertical: spacing['spacing-1'] as number,
      };
    case 'sm':
    default:
      return {
        paddingHorizontal: spacing['spacing-3'] as number,
        paddingVertical: spacing['spacing-05'] as number,
      };
  }
}

/** 单段内容区高度 · Footnote Strong 行高 + 段 vertical padding（Figma 量：32 / 24 / 20）。 */
export function egSegmentedControlSegmentMinHeight(size: EgSegmentedControlSize): number {
  const { paddingVertical } = egSegmentedControlSegmentPadding(size);
  return paddingVertical * 2 + footnoteLineHeight;
}

/** 轨道外框最小高度（Figma Size=Lg/Md/Sm：36 / 28 / 24）。 */
export function egSegmentedControlTrackMinHeight(size: EgSegmentedControlSize): number {
  const inset = egSegmentedControlTrackPadding();
  return inset * 2 + egSegmentedControlSegmentMinHeight(size);
}

/**
 * iOS SwiftUI segmented `Host` 仅纵向 `matchContents` 时，RN 父级须给出横向提议宽度，否则 0 宽空白。
 * 按 Footnote 字阶粗算各段最小宽（偏保守，避免裁切）。
 */
export function egSegmentedControlNativeHugMinWidth(
  labels: readonly string[],
  size: EgSegmentedControlSize = 'lg',
): number {
  const { paddingHorizontal } = egSegmentedControlSegmentPadding(size);
  const labelType = egSegmentedControlLabelTypography();
  const glyph = (labelType.fontSize as number | undefined) ?? footnoteFontSize;
  const perChar = glyph * 0.62;
  const segmentFloor = glyph * 3.2;
  const inset = egSegmentedControlTrackPadding() * 2;
  const segmentsTotal = labels.reduce((sum, label) => {
    const textWidth = Math.max(label.length * perChar, segmentFloor);
    return sum + textWidth + paddingHorizontal * 2;
  }, 0);
  return Math.ceil(inset + segmentsTotal);
}