import type { EgVerifyState, EgVerifyType } from '@eds/mobile-components';

import { buildRnSelfClosingSnippet } from './buildRnUsageSnippet.js';
import type { DocCustomizeControl } from './types.js';

const VERIFY_TYPES: { value: EgVerifyType; label: string }[] = [
  { value: 'passkey', label: 'Passkey' },
  { value: 'trade-password', label: '交易密码' },
  { value: 'google', label: 'Google 验证' },
  { value: 'email', label: '邮箱验证' },
  { value: 'dual-2fa', label: '2FA 身份验证' },
];

const VERIFY_STATES: { value: EgVerifyState; label: string }[] = [
  { value: 'idle', label: '默认态' },
  { value: 'verifying', label: '验证中' },
  { value: 'success', label: '验证成功' },
  { value: 'error', label: '验证失败' },
];

export const verifyCustomizeDefaults: Record<string, unknown> = {
  type: 'trade-password' satisfies EgVerifyType,
  state: 'idle' satisfies EgVerifyState,
  defaultValue: '',
  verification: '',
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
    kind: 'text',
    key: 'passwordErrorText',
    label: '密码错误文案',
    placeholder: '验证失败时展示',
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
  const passwordErrorText = String(merged.passwordErrorText ?? '');
  const verificationText = String(merged.verification ?? '').trim();
  const countdownRaw = merged.countdownSeconds;
  const countdownSeconds =
    countdownRaw === '' || countdownRaw == null ? null : Number(countdownRaw);

  return {
    type,
    state: verifyState,
    defaultValue: defaultValue.length > 0 ? defaultValue : undefined,
    verification: verificationText.length > 0 ? verificationText : undefined,
    passwordErrorText: passwordErrorText.length > 0 ? passwordErrorText : undefined,
    countdownSeconds,
    mode: merged.mode ?? 'light',
  };
}

export function buildVerifyUsageSnippet(state: Record<string, unknown>): string {
  const props = buildVerifyPropsFromCustomize(state);
  return buildRnSelfClosingSnippet('EgVerify', props, {
    defaults: verifyCustomizeDefaults,
  });
}