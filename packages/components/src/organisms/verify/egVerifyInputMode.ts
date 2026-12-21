import type { EgVerifyType } from './EgVerify.types.js';

/** 验证码六位格 · 仅 Google / 邮箱。 */
export type EgVerifyOtpCellsType = 'google' | 'email';

const OTP_CELL_TYPES = new Set<EgVerifyType>(['google', 'email']);

/** 单行数字验证码输入 · Passkey / 2FA 等（非六位格）。 */
const CODE_FIELD_TYPES = new Set<EgVerifyType>(['passkey', 'dual-2fa']);

export function egVerifyUsesOtpCells(type: EgVerifyType): type is EgVerifyOtpCellsType {
  return OTP_CELL_TYPES.has(type);
}

export function egVerifyUsesCodeField(type: EgVerifyType): boolean {
  return CODE_FIELD_TYPES.has(type);
}