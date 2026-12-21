import type {
  ButtonFigmaType,
  ControlSize,
  EgCommonProps,
  EgLabelProps,
  FieldEvent,
  OptionLabelStyle,
} from '../../shared/types.js';
import type { RefObject } from 'react';
import type { ViewStyle } from 'react-native';

/** RN `TextInput` keyboardType · 本仓 RN 类型未导出完整 TextInputProps。 */
export type EgFieldKeyboardType =
  | 'default'
  | 'number-pad'
  | 'numeric'
  | 'phone-pad'
  | 'email-address'
  | 'decimal-pad';

/** 输入框聚焦句柄（转场落定后 `focus()` · 键盘被 accessory 误收时 `blur()` 再 `focus()`）。 */
export type EgFieldInputRef = {
  focus: () => void;
  blur?: () => void;
};

export type EgSceneButtonProps = EgCommonProps &
  EgLabelProps & {
    figmaType?: ButtonFigmaType;
    size?: ControlSize;
    disabled?: boolean;
    loading?: boolean;
    active?: boolean;
    labelStyle?: OptionLabelStyle;
    onPress?: () => void;
    style?: ViewStyle;
  };

export type EgFieldProps = EgCommonProps & {
  size?: ControlSize;
  event?: FieldEvent;
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  echoValue?: string;
  /** Entering / Done 内联清空（Figma eds-close）；Input 默认 true。 */
  showClear?: boolean;
  showPaste?: boolean;
  pasteLabel?: string;
  showUnit?: boolean;
  showMax?: boolean;
  unit?: string;
  onChangeText?: (text: string) => void;
  /** 挂载后聚焦输入（Sheet 驳回页等）。 */
  autoFocus?: boolean;
  /** 原生 `TextInput` ref · 转场落定后 `focus()` 等。 */
  inputRef?: RefObject<EgFieldInputRef | null>;
  onFocus?: () => void;
  onBlur?: () => void;
  onPress?: () => void;
  onClear?: () => void;
  /** 自定义粘贴 · 缺省读剪贴板并写入输入。 */
  onPaste?: () => void;
  onMax?: () => void;
  secureTextEntry?: boolean;
  keyboardType?: EgFieldKeyboardType;
  /** iOS 键盘附加视图 · 与 `EgInputControlAccessory` `nativeID` 一致。 */
  inputAccessoryViewID?: string;
  style?: ViewStyle;
};
