import type { EgVerifyType } from './EgVerify.types.js';

export type EgVerifyTypePreset = {
  title: string;
  verification: string;
  symbolIcon: string;
  showCodeInput: boolean;
  showPasswordInput: boolean;
  showCountdown: boolean;
  showSwitch: boolean;
  switchLabel?: string;
};

export const EG_VERIFY_TYPE_PRESETS: Record<EgVerifyType, EgVerifyTypePreset> = {
  passkey: {
    title: 'PassKey 验证',
    verification: '请使用已注册的 PassKey 完成验证',
    symbolIcon: 'eds-passkey-fill',
    showCodeInput: true,
    showPasswordInput: false,
    showCountdown: true,
    showSwitch: true,
    switchLabel: '切换 Google 验证',
  },
  'trade-password': {
    title: '交易密码',
    verification: '建议定期更改交易密码',
    symbolIcon: 'eds-key-fill',
    showCodeInput: false,
    showPasswordInput: true,
    showCountdown: false,
    showSwitch: false,
  },
  google: {
    title: 'Google 验证',
    verification: '输入 "Google Authenticator" 中的6位验证码',
    symbolIcon: 'eds-google-authenticator-colorful',
    showCodeInput: true,
    showPasswordInput: false,
    showCountdown: false,
    showSwitch: true,
    switchLabel: '切换邮箱验证',
  },
  email: {
    title: '邮箱验证',
    verification:
      '包含验证信息的电子邮件已发送至你注册邮箱 "t******t@gmail.com"',
    symbolIcon: 'eds-email-fill',
    showCodeInput: true,
    showPasswordInput: false,
    showCountdown: true,
    showSwitch: true,
    switchLabel: '切换 Google 验证',
  },
  'dual-2fa': {
    title: '双重验证',
    verification: '请依次完成邮箱与 Google 验证码',
    symbolIcon: 'eds-user-security',
    showCodeInput: true,
    showPasswordInput: false,
    showCountdown: true,
    showSwitch: true,
    switchLabel: '切换验证方式',
  },
  locked: {
    title: '已锁定',
    verification: '验证超限，交易已被锁定。请在锁定期限结束后重新尝试',
    symbolIcon: 'eds-interface-lock-fill',
    showCodeInput: false,
    showPasswordInput: false,
    showCountdown: false,
    showSwitch: false,
  },
};

export function getEgVerifyTypePreset(type: EgVerifyType): EgVerifyTypePreset {
  return EG_VERIFY_TYPE_PRESETS[type];
}