import type { ThemeMode } from '../../theme/index.js';
import type { ViewStyle } from 'react-native';

/** 验证场景 — 对齐 EDS Verify 五种方式。 */
export type EgVerifyType =
  | 'passkey'
  | 'trade-password'
  | 'google'
  | 'email'
  | 'dual-2fa'
  | 'locked';

/** 环点阵 + 内容区状态。`locked` 为验证超限锁定页。 */
export type EgVerifyState = 'idle' | 'verifying' | 'success' | 'error' | 'locked';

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
  /** 本轮已连续失败次数 · `state` 进入 `error` 时弹出锁定预警吐司（剩余 2 / 1 次）。 */
  failureCount?: number;
  /** 交易密码验证失败 · 输入框下行内文案（`state="error"`）。 */
  passwordErrorText?: string;
  forgotPasswordLabel?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  placeholder?: string;
  /** 六位码长度（邮箱 / Google / Passkey / 2FA）。 */
  codeLength?: number;
  /** 邮箱重发倒计时初值（秒）· 默认 60。 */
  countdownSeconds?: number | null;
  /** 邮箱验证码重发 · 倒计时结束后展示。 */
  onResend?: () => void;
  resendLabel?: string;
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
  /** 挂载后聚焦输入 · 全屏 `layout="page"` 默认 `true`（页面转场落定后）。 */
  autoFocus?: boolean;
  /** 锁定态倒计时（秒）· 默认 11:59:32。 */
  lockCountdownSeconds?: number;
  /** 锁定页「确定」。缺省走 `onConfirm`。 */
  onLockedConfirm?: () => void;
  /** Google / 邮箱等六位格 · 当前格背景 token（默认 DS `material-brand-weaken`）。 */
  otpCellCaretBackgroundToken?: string;
  /** Google / 邮箱等六位格 · 输入指针填充 token（默认 DS `text-brand`）。 */
  otpCellPointerColorToken?: string;
  testID?: string;
  style?: ViewStyle;
};