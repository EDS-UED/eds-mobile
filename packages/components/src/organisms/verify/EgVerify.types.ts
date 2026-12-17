import type { ThemeMode } from '../../theme/index.js';
import type { ViewStyle } from 'react-native';

/** 验证场景 — 对齐 EDS Verify 五种方式。 */
export type EgVerifyType =
  | 'passkey'
  | 'trade-password'
  | 'google'
  | 'email'
  | 'dual-2fa';

/** 环点阵 + 内容区状态。 */
export type EgVerifyState = 'idle' | 'verifying' | 'success' | 'error';

export type EgVerifyProps = {
  type?: EgVerifyType;
  state?: EgVerifyState;
  /** 受控口令 / 密码。 */
  value?: string;
  defaultValue?: string;
  onChangeText?: (text: string) => void;
  title?: string;
  /** 副文本 · 验证说明（缺省走类型 preset）。 */
  verification?: string;
  /** 交易 / 登录密码错误文案（`state="error"`）。 */
  passwordErrorText?: string;
  forgotPasswordLabel?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  placeholder?: string;
  /** 六位码长度（邮箱 / Google / Passkey / 2FA）。 */
  codeLength?: number;
  countdownSeconds?: number | null;
  switchLabel?: string;
  showSwitch?: boolean;
  onConfirm?: (value: string) => void;
  onCancel?: () => void;
  onForgot?: () => void;
  onSwitch?: () => void;
  onRetry?: () => void;
  mode?: ThemeMode;
  /**
   * `page` — 全屏页：主操作贴底；`embedded` — 详情内联预览（按钮跟在输入区后）。
   * @default 'page'
   */
  layout?: 'page' | 'embedded';
  testID?: string;
  style?: ViewStyle;
};