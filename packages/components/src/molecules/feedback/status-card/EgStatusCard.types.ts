import type { ReactNode } from 'react';

import type { ThemeMode } from '../../../theme/index.js';

/** Figma: Status Card · Feedback 反馈 ✅ 🕒 */
export type EgStatusCardProps = {
  label?: string;
  children?: ReactNode;
  mode?: ThemeMode;
  /** 全屏居中浮层；`false` 时仅渲染卡片本体。 */
  overlay?: boolean;
  /** 浮层垂直锚点（视口高度 %）· 默认 `EG_STATUS_CARD_OVERLAY_Y_PERCENT`（44）。 */
  overlayVerticalPercent?: number;
  /** 显示态 · 配合 `motion-float` 自中浮入浮出（仅 scale + opacity）。 */
  visible?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  /**
   * 屏显停留时长（ms）· 默认 `EG_STATUS_CARD_DEFAULT_DWELL_MS`（2000）。
   * `0` 关闭自动结束；结束时调用 `onDwellEnd`。
   */
  dwellDurationMs?: number;
  onDwellEnd?: () => void;
};