import type { EgVerifyState, EgVerifyType, ThemeMode } from '@eds/mobile-components';

import { verifyCustomizeDefaults } from './verifyCustomizeModel.js';

export type VerifyDemoParams = {
  mode: ThemeMode;
  type: EgVerifyType;
  state: EgVerifyState;
  defaultValue?: string;
  verification?: string;
  passwordErrorText?: string;
  countdownSeconds: number | null;
};

export function buildVerifyDemoParams(state: Record<string, unknown>): Record<string, string> {
  const merged = { ...verifyCustomizeDefaults, ...state };
  const out: Record<string, string> = {
    type: String(merged.type ?? 'trade-password'),
    state: String(merged.state ?? 'idle'),
    mode: String(merged.mode ?? 'light'),
  };
  const defaultValue = String(merged.defaultValue ?? '').trim();
  const verification = String(merged.verification ?? '').trim();
  const passwordErrorText = String(merged.passwordErrorText ?? '').trim();
  if (defaultValue) out.defaultValue = defaultValue;
  if (verification) out.verification = verification;
  if (passwordErrorText) out.passwordErrorText = passwordErrorText;
  if (merged.countdownSeconds !== '' && merged.countdownSeconds != null) {
    out.countdownSeconds = String(merged.countdownSeconds);
  }
  return out;
}

export function parseVerifyDemoParams(
  params: Record<string, string | string[] | undefined>,
): VerifyDemoParams {
  const countdownRaw = params.countdownSeconds;
  const countdownSeconds =
    countdownRaw == null || countdownRaw === ''
      ? 60
      : Number(Array.isArray(countdownRaw) ? countdownRaw[0] : countdownRaw);

  return {
    mode: (Array.isArray(params.mode) ? params.mode[0] : params.mode ?? 'light') as ThemeMode,
    type: (Array.isArray(params.type) ? params.type[0] : params.type ?? 'trade-password') as EgVerifyType,
    state: (Array.isArray(params.state) ? params.state[0] : params.state ?? 'idle') as EgVerifyState,
    defaultValue: readOptional(params.defaultValue),
    verification: readOptional(params.verification),
    passwordErrorText: readOptional(params.passwordErrorText),
    countdownSeconds: Number.isFinite(countdownSeconds) ? countdownSeconds : 60,
  };
}

function readOptional(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const text = raw?.trim();
  return text ? text : undefined;
}