/** 每种验证方式累计失败达到此次数后进入锁定态（共 5 次机会）。 */
export const EG_VERIFY_PASSWORD_ATTEMPTS_BEFORE_LOCK = 5;

/** 含表情符号时的失败文案（输入区行内提示）。 */
export const EG_VERIFY_FORMAT_ERROR_TEXT = '格式有误';

const EMOJI = /\p{Extended_Pictographic}/u;

export function egVerifyContainsEmoji(text: string): boolean {
  return EMOJI.test(text);
}

/**
 * 第 `failureCount` 次验证失败后，若仍未锁定，返回顶栏吐司文案。
 * 自剩余 2 次起提醒（倒数第二次机会）· 剩余 1 次再提醒一次；更早失败无吐司。
 */
export function egVerifyLockWarningToastMessage(failureCount: number): string | null {
  const remaining = EG_VERIFY_PASSWORD_ATTEMPTS_BEFORE_LOCK - failureCount;
  if (remaining === 2) return '失败 2 次后将被锁定';
  if (remaining === 1) return '失败 1 次后将被锁定';
  return null;
}
