import type { ReactNode } from 'react';

import type { ThemeMode } from '../../../theme/index.js';

/** 吐司类型 · 标准实底 / 危险强调。 */
export type EgToastVariant = 'standard' | 'danger';

/** Figma: Toast · Feedback 反馈 ✅ 🕒 */
export type EgToastProps = {
  label?: string;
  children?: ReactNode;
  /** 类型 · 默认 `standard`。 */
  variant?: EgToastVariant;
  mode?: ThemeMode;
  /** 全屏顶对齐浮层；`false` 时仅渲染条本体（便于嵌套宿主）。 */
  overlay?: boolean;
  /** 显示态 · 配合 `motion-float` 自底浮入浮出。 */
  visible?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  /** 覆盖水平边距（默认 `EG_TOAST_HORIZONTAL_INSET`）。 */
  horizontalInset?: number;
  /** 覆盖 safe 下留白（默认 `EG_TOAST_TOP_INSET`）；`overlay` 时实际 `top` 会叠 `insets.top`。 */
  topInset?: number;
  /**
   * 屏显停留时长（ms）· 默认 `EG_TOAST_DEFAULT_DWELL_MS`（3000）。
   * `0` 关闭自动结束；结束时调用 `onDwellEnd`（受控显隐由宿主把 `visible` 设为 false）。
   */
  dwellDurationMs?: number;
  /** 停留计时结束（未按住时）· 宿主应收起吐司。 */
  onDwellEnd?: () => void;
};