import type { ViewStyle } from 'react-native';

import type { ThemeMode } from '../../theme/index.js';

/** 键盘类型 · 当前仅数字；后续样式在定制里扩展。 */
export type EgKeyBoardType = 'number';

export type EgKeyBoardProps = {
  mode?: ThemeMode;
  /** 键盘类型。 @default 'number' */
  type?: EgKeyBoardType;
  /** 受控输入值。 */
  value?: string;
  defaultValue?: string;
  onChangeText?: (text: string) => void;
  /** 底部主按钮。 @default true */
  showSubmit?: boolean;
  submitLabel?: string;
  submitDisabled?: boolean;
  onSubmit?: () => void;
  /** 数字键盘小数点。 @default true */
  showDecimal?: boolean;
  /** 数字键点按轻度触觉 · `expo-haptics` Light。 @default true */
  pressHapticEnabled?: boolean;
  disabled?: boolean;
  testID?: string;
  style?: ViewStyle;
};
