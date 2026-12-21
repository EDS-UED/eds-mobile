import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import type { GlassVariant } from '../../../atoms/glass/types.js';
import type { ControlSize } from '../../../shared/types.js';
import type { ThemeMode } from '../../../theme/index.js';

export type EgGlassCapsuleKind = 'text' | 'icon';

export type EgGlassCapsuleIconCount = 1 | 2 | 3;

/** 多 icon 胶囊排列 — 水平（默认）/ 垂直（侧边工具栏）。 */
export type EgGlassCapsuleDirection = 'horizontal' | 'vertical';

export type EgGlassCapsuleProps = {
  /** 文本胶囊 / 圆形 / 双 icon 胶囊。 */
  kind: EgGlassCapsuleKind;
  /** `kind="text"` 时必填。 */
  label?: string;
  /** `kind="icon"` — 主 symbol（多 icon 时为首位）。 */
  icon?: string;
  /** `kind="icon"` — 1–3；≥2 为合并胶囊（拆分 = 多颗 `iconCount={1}` 并排），末位可换 `avatarSlot`。 */
  iconCount?: EgGlassCapsuleIconCount;
  /** 第 2 个 symbol（`iconCount` ≥ 2）。 */
  iconAlt?: string;
  /** 第 3 个 symbol（`iconCount={3}`）。 */
  iconThird?: string;
  /** 多 icon 排列；未传由 EDS 判定 — 折叠屏横向侧边工具栏（侧边安全区内）垂直，其余水平。 */
  direction?: EgGlassCapsuleDirection;
  /**
   * `kind="icon"` 头像槽 — `EgAvatar size="lg"`（36px）。
   * - `iconCount={1}`：替换唯一 icon（圆钮内仅头像）
   * - `iconCount` ≥ 2：替换末位 icon
   */
  avatarSlot?: ReactNode;
  /** legacy — 同 `avatarSlot`（`iconCount={1}`）。 */
  iconSlot?: ReactNode;
  /** legacy — 同 `avatarSlot`（`iconCount` ≥ 2 末位）。 */
  iconSlotEnd?: ReactNode;
  /** 文本胶囊字号 / 边距档 — 与 EgButton 一致。 */
  size?: ControlSize;
  mode?: ThemeMode;
  variant?: GlassVariant;
  disabled?: boolean;
  /** 合并胶囊时为第 1 段点击；未传 `onPressAlt` / `onPressThird` 则整颗胶囊。 */
  onPress?: () => void;
  /** 合并胶囊第 2 段点击 — 传入即按落点分段响应。 */
  onPressAlt?: () => void;
  /** 合并胶囊第 3 段点击（`iconCount={3}`）。 */
  onPressThird?: () => void;
  testID?: string;
  accessibilityLabel?: string;
  style?: ViewStyle;
  /** 仅短按松手触发 `onPress`（Search 关闭钮等）。 */
  pressOnQuickTapOnly?: boolean;
};
