/** 松手时短于该时长才算「点击」并触发 `onPress`（长按只展示 press 动效）。 */
export const EDS_PRESS_QUICK_TAP_MAX_MS = 300;

export function shouldFirePressOnQuickTap(pressStartedAtMs: number, nowMs = Date.now()): boolean {
  return nowMs - pressStartedAtMs <= EDS_PRESS_QUICK_TAP_MAX_MS;
}