import type { ControlSize, EgCommonProps } from '../../../shared/types.js';
import type { ViewStyle } from 'react-native';
import type { ThemeMode } from '../../../theme/index.js';

/** Figma iCon Container 色调。 */
export type EgSymbolActionTone = 'brand' | 'decor' | 'danger' | 'shallow' | 'plain';

export type EgSymbolActionProps = EgCommonProps & {
  /** 容器 / 图标尺寸档 — scale-14…7 × symbol-lg/md/sm/xs。 */
  size?: ControlSize;
  tone?: EgSymbolActionTone;
  disabled?: boolean;
  loading?: boolean;
  /** EDS icon 资源名，如 `eds-add`。 */
  icon?: string;
  onPress?: () => void;
  /**
   * 默认 `true`。键盘附加条圆钮须 `false`，避免 Responder 抢走输入焦点导致 accessory 收起。
   * @default true
   */
  retainPressUntilTouchEnd?: boolean;
  /** 禁用时图标描边 token；未传则仍走整钮 `disabledOpacity`。 */
  disabledStrokeColorToken?: string;
  style?: ViewStyle;
  mode?: ThemeMode;
};