import type { EgVerifyState, EgVerifyType } from '@eds/mobile-components';

import { buildRnSelfClosingSnippet } from './buildRnUsageSnippet.js';
import type { DocCustomizeControl } from './types.js';

const VERIFY_TYPES: { value: EgVerifyType; label: string }[] = [
  { value: 'passkey', label: 'Passkey' },
  { value: 'trade-password', label: '交易密码' },
  { value: 'google', label: 'Google 验证' },
  { value: 'email', label: '邮箱验证' },
  { value: 'dual-2fa', label: '2FA 身份验证' },
  { value: 'locked', label: '锁定' },
];

const VERIFY_STATES: { value: EgVerifyState; label: string }[] = [
  { value: 'idle', label: '默认态' },
  { value: 'verifying', label: '验证中' },
  { value: 'success', label: '验证成功' },
  { value: 'error', label: '验证失败' },
  { value: 'locked', label: '锁定' },
];

export const verifyCustomizeDefaults: Record<string, unknown> = {
  type: 'trade-password' satisfies EgVerifyType,
  state: 'idle' satisfies EgVerifyState,
  defaultValue: '',
  placeholder: '请输入',
  verification: '',
  failureCount: 0,
  passwordErrorText: '密码有误，请重试',
  countdownSeconds: 60,
};

export const verifyCustomizeControls: DocCustomizeControl[] = [
  {
    kind: 'select',
    key: 'type',
    label: '类型',
    options: VERIFY_TYPES.map(({ value, label }) => ({ value, label })),
  },
  {
    kind: 'select',
    key: 'state',
    label: '状态',
    options: VERIFY_STATES.map(({ value, label }) => ({ value, label })),
  },
  {
    kind: 'text',
    key: 'defaultValue',
    label: '默认值',
    placeholder: '口令 / 密码 / 验证码',
  },
  {
    kind: 'text',
    key: 'verification',
    label: '验证',
    placeholder: '副文本 · 留空用 preset',
  },
  {
    kind: 'select',
    key: 'failureCount',
    label: '已连续失败次数',
    options: [
      { value: '0', label: '0' },
      { value: '3', label: '3（吐司：剩余 2 次）' },
      { value: '4', label: '4（吐司：剩余 1 次）' },
    ],
    visibleWhen: (state) => state.state === 'error',
  },
  {
    kind: 'text',
    key: 'passwordErrorText',
    label: '密码错误文案',
    placeholder: '验证失败时行内展示',
    visibleWhen: (state) =>
      state.type === 'trade-password' && state.state === 'error',
  },
  {
    kind: 'text',
    key: 'countdownSeconds',
    label: '倒计时（秒）',
    placeholder: '60',
    visibleWhen: (state) => state.type !== 'trade-password',
  },
];

export function buildVerifyPropsFromCustomize(
  state: Record<string, unknown>,
): Record<string, unknown> {
  const merged = { ...verifyCustomizeDefaults, ...state };
  const type = String(merged.type) as EgVerifyType;
  const verifyState = String(merged.state) as EgVerifyState;
  const defaultValue = String(merged.defaultValue ?? '');
  const placeholderText = String(merged.placeholder ?? '').trim();
  const verificationText = String(merged.verification ?? '').trim();
  const failureCountRaw = merged.failureCount;
  const failureCount =
    failureCountRaw === '' || failureCountRaw == null ? 0 : Number(failureCountRaw);
  const countdownRaw = merged.countdownSeconds;
  const countdownSeconds =
    countdownRaw === '' || countdownRaw == null ? null : Number(countdownRaw);

  return {
    type,
    state: verifyState,
    defaultValue: defaultValue.length > 0 ? defaultValue : undefined,
    placeholder: placeholderText.length > 0 ? placeholderText : undefined,
    verification: verificationText.length > 0 ? verificationText : undefined,
    failureCount: failureCount > 0 ? failureCount : undefined,
    passwordErrorText:
      type === 'trade-password' && verifyState === 'error'
        ? String(merged.passwordErrorText ?? '密码有误，请重试')
        : undefined,
    countdownSeconds,
    mode: merged.mode ?? 'light',
  };
}

/** 详情内联 preview · `layout="embedded"`。 */
export function buildVerifyUsageSnippet(state: Record<string, unknown>): string {
  const props = { ...buildVerifyPropsFromCustomize(state), layout: 'embedded' };
  return buildRnSelfClosingSnippet('EgVerify', props, {
    defaults: verifyCustomizeDefaults,
  });
}

/** 业务全屏路由 · 与 Showcase `verify-demo` 同入口。 */
export function buildVerifyPageUsageSnippet(state: Record<string, unknown>): string {
  const props = {
    ...buildVerifyPropsFromCustomize(state),
    onDismiss: '() => navigation.goBack()',
  };
  return buildRnSelfClosingSnippet('EgVerifyPage', props, {
    defaults: verifyCustomizeDefaults,
  });
}