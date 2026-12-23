import type { StyleProp, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EgVerify } from '../../organisms/verify/EgVerify.js';
import {
  egVerifyPageEgPageProps,
  egVerifyPageNavBar,
} from '../../organisms/verify/egVerifyPageChrome.js';
import { EgPagePop } from '../page-pop/EgPagePop.js';
import type { EgVerifyPageProps } from './EgVerifyPage.types.js';

export type { EgVerifyPageProps } from './EgVerifyPage.types.js';

/**
 * 全屏 Security Verify — 业务唯一入口。
 *
 * - `EgPagePop` + `navBar`（关闭）+ {@link egVerifyPageEgPageProps}（禁滚动 · 顶距由 `EgVerify` 自算）
 * - 内嵌 `EgVerify` `layout="page"`（环点阵 · 顶距 % · 页脚装饰确定）
 * - 锁定「确定」未传 `onLockedConfirm` 时默认 `onDismiss`
 */
export function EgVerifyPage({
  mode = 'light',
  children,
  onDismiss,
  contentContainerStyle,
  pageStyle,
  pageTestID = 'eg-verify-page',
  type,
  state,
  value,
  defaultValue,
  onChangeText,
  title,
  verification,
  failureCount,
  passwordErrorText,
  forgotPasswordLabel,
  confirmLabel,
  cancelLabel,
  placeholder,
  codeLength,
  countdownSeconds,
  onResend,
  resendLabel,
  switchLabel,
  showSwitch,
  onConfirm,
  onCancel,
  onForgot,
  onSwitch,
  onRetry,
  autoFocus,
  lockCountdownSeconds,
  onLockedConfirm,
  testID = 'eg-verify',
  style: verifyStyle,
  ...pageScrollProps
}: EgVerifyPageProps) {
  const insets = useSafeAreaInsets();
  const verifyPageDefaults = egVerifyPageEgPageProps(insets.top, 'pageNav');

  const verifyBody =
    children ??
    (
      <EgVerify
        type={type}
        state={state}
        value={value}
        defaultValue={defaultValue}
        onChangeText={onChangeText}
        title={title}
        verification={verification}
        failureCount={failureCount}
        passwordErrorText={passwordErrorText}
        forgotPasswordLabel={forgotPasswordLabel}
        confirmLabel={confirmLabel}
        cancelLabel={cancelLabel}
        placeholder={placeholder}
        codeLength={codeLength}
        countdownSeconds={countdownSeconds}
        onResend={onResend}
        resendLabel={resendLabel}
        switchLabel={switchLabel}
        showSwitch={showSwitch}
        onConfirm={onConfirm}
        onCancel={onCancel}
        onForgot={onForgot}
        onSwitch={onSwitch}
        onRetry={onRetry}
        autoFocus={autoFocus}
        lockCountdownSeconds={lockCountdownSeconds}
        onLockedConfirm={onLockedConfirm ?? onDismiss}
        mode={mode}
        layout="page"
        testID={testID}
        style={verifyStyle}
      />
    );

  return (
    <EgPagePop
      mode={mode}
      testID={pageTestID}
      style={pageStyle}
      navBar={egVerifyPageNavBar(onDismiss)}
      {...verifyPageDefaults}
      {...pageScrollProps}
      contentContainerStyle={
        [verifyPageDefaults.contentContainerStyle, { flexGrow: 1 }, contentContainerStyle] as StyleProp<ViewStyle>
      }
    >
      {verifyBody}
    </EgPagePop>
  );
}