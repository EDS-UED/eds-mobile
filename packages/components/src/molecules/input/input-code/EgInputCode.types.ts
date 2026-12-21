import type { EgCommonProps } from '../../../shared/types.js';
import type { ViewStyle } from 'react-native';

/** 六位码格状态 · 对齐 Figma Input/Code。 */
export type EgInputCodeState = 'idle' | 'verifying' | 'success' | 'error';

export type EgInputCodeProps = EgCommonProps & {
  mode?: 'light' | 'dark';
  /** 展示态 · 默认 `idle`（可输入）。 */
  state?: EgInputCodeState;
  /** 格数 · 默认 6。 */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChangeText?: (value: string) => void;
  /** 输满 `length` 位时触发。 */
  onComplete?: (value: string) => void;
  /** 底栏「粘贴」· 默认 true。 */
  showPaste?: boolean;
  pasteLabel?: string;
  /** 自定义粘贴 · 缺省读剪贴板填格并触发 `onComplete`。 */
  onPaste?: () => void;
  /**
   * 底栏组左侧：剩余秒数（`text-base-tertiary` / 60%）· 为 0 时显示 `resendLabel`。
   * 与 `showPaste` 组合为「Ns｜粘贴」/「重发｜粘贴」。
   */
  countdownRemainingSeconds?: number | null;
  resendLabel?: string;
  onResend?: () => void;
  disabled?: boolean;
  autoFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  /** 验证失败晃动时同步震动 · 默认 true。 */
  errorHaptic?: boolean;
  /** 当前输入格背景 token（非 error）· 默认 `material-brand-weaken`。 */
  caretCellBackgroundToken?: string;
  /** 当前格输入指针（光标条）填充 token · 默认 `text-brand`。 */
  pointerColorToken?: string;
  style?: ViewStyle;
};