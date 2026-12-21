import type { ViewStyle } from 'react-native';
import {
  buttonPaddingHorizontal,
  buttonPaddingVertical,
} from '../../../../shared/controlMetrics.js';
import type { ControlSize } from '../../../../shared/types.js';
import { mobileTheme } from '../../../../theme/index.js';
import type {
  EgGlassCapsuleDirection,
  EgGlassCapsuleIconCount,
  EgGlassCapsuleKind,
} from '../EgGlassCapsule.types.js';

/** Icon 胶囊内边距 — `spacing-1`（4px）。 */
export function egButtonGlassInsetPx(): number {
  return mobileTheme.spacing['spacing-1'] as number;
}

/** 两颗独立玻璃钮（2 拆分）间距 — `spacing-3`（12px）。 */
export function egButtonGlassSplitPairGapPx(): number {
  return mobileTheme.spacing['spacing-3'] as number;
}

/** 双 icon / icon+头像胶囊 — 左右内边距 `spacing-4`。 */
export function egButtonGlassDualPaddingHorizontalPx(): number {
  return mobileTheme.spacing['spacing-4'] as number;
}

/** 双列胶囊水平内边距 — 右侧为头像时不再做 `spacing-4` 右边距补偿。 */
export function resolveEgGlassCapsuleDualCapsuleHorizontalPadding(rightIsAvatar: boolean): {
  paddingLeft: number;
  paddingRight: number;
} {
  const padH = egButtonGlassDualPaddingHorizontalPx();
  const inset = egButtonGlassInsetPx();
  if (rightIsAvatar) {
    return { paddingLeft: padH, paddingRight: inset };
  }
  return { paddingLeft: padH, paddingRight: padH };
}

/** iOS 工具栏控件最小边长 — spacing-10 + spacing-1 = 44px。 */
export function egButtonGlassIconMinSize(): number {
  const spacing = mobileTheme.spacing;
  return (spacing['spacing-10'] as number) + (spacing['spacing-1'] as number);
}

/** 头像槽内容直径 — 44 − 2×`spacing-1` → `EgAvatar size="lg"`（36px）。 */
export function egButtonGlassAvatarSlotInnerPx(): number {
  const pad = egButtonGlassInsetPx();
  return egButtonGlassIconMinSize() - pad * 2;
}

function egButtonGlassIconSymbolPx(): number {
  return mobileTheme.spacing['symbol-md'] as number;
}

/** 多 icon 行主轴长 — n×symbol-md + (n−1)×spacing-4；末位为头像时换 avatar-lg。 */
export function egButtonGlassMultiIconRowLength(
  iconCount: EgGlassCapsuleIconCount,
  lastIsAvatar = false,
): number {
  const spacing = mobileTheme.spacing;
  const symbol = egButtonGlassIconSymbolPx();
  const gap = spacing['spacing-4'] as number;
  const avatar = spacing['avatar-lg'] as number;
  return symbol * iconCount + gap * (iconCount - 1) + (lastIsAvatar ? avatar - symbol : 0);
}

/** 双 symbol 行内容宽 — 2×symbol-md + spacing-4。 */
export function egButtonGlassDualIconRowWidth(): number {
  return egButtonGlassMultiIconRowLength(2);
}

/** 左 symbol + spacing-4 + avatar-lg — 双 icon 右侧换头像。 */
export function egButtonGlassIconPlusSlotRowWidth(): number {
  return egButtonGlassMultiIconRowLength(2, true);
}

/** 多 icon 胶囊外框 — RN / iOS 26+ 同几何：主轴两端 `spacing-4`（末位头像侧 `spacing-1`），交叉轴 44。 */
function resolveMultiIconCapsuleFrame(
  iconCount: EgGlassCapsuleIconCount,
  lastIsAvatar: boolean,
): { minLength: number; padStart: number; padEnd: number } {
  const { paddingLeft: padStart, paddingRight: padEnd } =
    resolveEgGlassCapsuleDualCapsuleHorizontalPadding(lastIsAvatar);
  return {
    minLength: padStart + padEnd + egButtonGlassMultiIconRowLength(iconCount, lastIsAvatar),
    padStart,
    padEnd,
  };
}

export function egButtonGlassAvatarInsetPx(): number {
  return egButtonGlassInsetPx();
}

export function egButtonGlassAvatarElementMarginPx(): number {
  return 0;
}

/** Icon 胶囊 — 仅 icon 路径；内边距 `spacing-1`。 */
export function resolveEgGlassCapsuleIconShellStyle(
  iconCount: EgGlassCapsuleIconCount = 1,
  rightIsAvatar = false,
  direction: EgGlassCapsuleDirection = 'horizontal',
): ViewStyle {
  const spacing = mobileTheme.spacing;
  const minSize = egButtonGlassIconMinSize();
  const inset = egButtonGlassInsetPx();
  const radiusFull = spacing['radius-full'] as number;

  if (iconCount > 1) {
    const { minLength, padStart, padEnd } = resolveMultiIconCapsuleFrame(iconCount, rightIsAvatar);
    const axis: ViewStyle =
      direction === 'vertical'
        ? { minWidth: minSize, minHeight: minLength, paddingTop: padStart, paddingBottom: padEnd, paddingHorizontal: inset }
        : { minHeight: minSize, minWidth: minLength, paddingLeft: padStart, paddingRight: padEnd, paddingVertical: inset };
    return {
      ...axis,
      borderRadius: radiusFull,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      overflow: 'hidden',
      alignSelf: 'flex-start',
    };
  }

  return {
    width: minSize,
    height: minSize,
    minWidth: minSize,
    minHeight: minSize,
    maxWidth: minSize,
    maxHeight: minSize,
    paddingHorizontal: inset,
    paddingVertical: inset,
    borderRadius: radiusFull,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  };
}

/** 文本胶囊 — 与 `EgButtonBase` 同边距（与 icon 的 spacing-1 无关）。 */
export function resolveEgGlassCapsuleTextShellStyle(size: ControlSize): ViewStyle {
  return {
    paddingHorizontal: buttonPaddingHorizontal(size),
    paddingVertical: buttonPaddingVertical(size),
    borderRadius: mobileTheme.spacing['radius-full'] as number,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
    minHeight: 0,
  };
}

export function resolveEgGlassCapsuleShellStyle(
  kind: EgGlassCapsuleKind,
  size: ControlSize,
  iconCount: EgGlassCapsuleIconCount = 1,
  rightIsAvatar = false,
  direction: EgGlassCapsuleDirection = 'horizontal',
): ViewStyle {
  if (kind === 'icon') {
    return resolveEgGlassCapsuleIconShellStyle(iconCount, rightIsAvatar, direction);
  }
  return resolveEgGlassCapsuleTextShellStyle(size);
}

/**
 * iOS 26+ — 内容区布局（**不**叠 RN `spacing-1` / `spacing-4` / EgButton 文本 padding；材质 inset 由系统 GlassView 承担）。
 */
export function resolveEgGlassCapsuleNativePressableStyle(
  kind: EgGlassCapsuleKind,
  size: ControlSize,
  iconCount: EgGlassCapsuleIconCount = 1,
  _rightIsAvatar = false,
  direction: EgGlassCapsuleDirection = 'horizontal',
): ViewStyle {
  const minSize = egButtonGlassIconMinSize();

  if (kind === 'text') {
    return {
      paddingHorizontal: buttonPaddingHorizontal(size),
      paddingVertical: buttonPaddingVertical(size),
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
    };
  }

  if (iconCount > 1) {
    /** 外框尺寸来自 minWidth / minHeight（auto）— 百分比宽高解析不到，用 stretch + flexGrow 撑满。 */
    return {
      alignSelf: 'stretch',
      flexGrow: 1,
      ...(direction === 'vertical' ? { minWidth: minSize } : { minHeight: minSize }),
      alignItems: 'center',
      justifyContent: 'center',
    };
  }

  return {
    width: '100%',
    height: '100%',
    minHeight: minSize,
    alignItems: 'center',
    justifyContent: 'center',
  };
}

/**
 * iOS 26+ — 外框几何（圆 / 胶囊）；多 icon 与 RN 同主轴内边距（`spacing-4`），避免 icon 贴边。
 */
export function resolveEgGlassCapsuleNativeContainerStyle(
  kind: EgGlassCapsuleKind,
  size: ControlSize,
  iconCount: EgGlassCapsuleIconCount = 1,
  rightIsAvatar = false,
  direction: EgGlassCapsuleDirection = 'horizontal',
): ViewStyle {
  const spacing = mobileTheme.spacing;
  const minSize = egButtonGlassIconMinSize();
  const radiusFull = spacing['radius-full'] as number;

  if (kind === 'text') {
    return {
      borderRadius: radiusFull,
      alignSelf: 'flex-start',
      flexShrink: 0,
    };
  }

  if (iconCount > 1) {
    const { minLength } = resolveMultiIconCapsuleFrame(iconCount, rightIsAvatar);
    const axis: ViewStyle =
      direction === 'vertical'
        ? { width: minSize, minWidth: minSize, minHeight: minLength }
        : { height: minSize, minHeight: minSize, minWidth: minLength };
    return {
      ...axis,
      borderRadius: radiusFull,
      /** 交叉轴定宽（垂直）时随父级 alignItems（同 RN `alignSelf: 'auto'`）；水平胶囊防被拉伸。 */
      alignSelf: direction === 'vertical' ? 'auto' : 'flex-start',
      flexShrink: 0,
    };
  }

  return {
    width: minSize,
    height: minSize,
    minWidth: minSize,
    minHeight: minSize,
    borderRadius: radiusFull,
    /** 定宽定高圆钮 — 随父级 alignItems（同 RN），侧边工具栏中线居中。 */
    alignSelf: 'auto',
    flexShrink: 0,
  };
}

export { mergeEgGlassCapsuleHostStyle } from './mergeEgGlassCapsuleHostStyle.js';
