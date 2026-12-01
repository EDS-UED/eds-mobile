import { useCallback, useEffect, useRef } from 'react';

/** 屏显吐司默认停留 · 3s（常见短时反馈窗口）。 */
export const EG_TOAST_DEFAULT_DWELL_MS = 3000;

type UseEgToastDwellOptions = {
  visible: boolean;
  dwellDurationMs: number;
  onDwellEnd?: () => void;
};

/**
 * 停留计时 · `visible` 为 true 时倒计时；按住暂停，松手续跑剩余时长。
 * `dwellDurationMs <= 0` 时不计时。
 */
export function useEgToastDwell({ visible, dwellDurationMs, onDwellEnd }: UseEgToastDwellOptions) {
  const remainingMsRef = useRef(dwellDurationMs);
  const startedAtRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdingRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const schedule = useCallback(
    (ms: number) => {
      clearTimer();
      if (ms <= 0 || !visible || holdingRef.current) {
        return;
      }
      remainingMsRef.current = ms;
      startedAtRef.current = Date.now();
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        onDwellEnd?.();
      }, ms);
    },
    [clearTimer, onDwellEnd, visible],
  );

  useEffect(() => {
    if (!visible || dwellDurationMs <= 0) {
      clearTimer();
      holdingRef.current = false;
      return;
    }
    remainingMsRef.current = dwellDurationMs;
    if (!holdingRef.current) {
      schedule(dwellDurationMs);
    }
    return clearTimer;
  }, [clearTimer, dwellDurationMs, schedule, visible]);

  const onPressIn = useCallback(() => {
    if (dwellDurationMs <= 0 || !visible) {
      return;
    }
    holdingRef.current = true;
    if (timerRef.current) {
      const elapsed = Date.now() - startedAtRef.current;
      remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
      clearTimer();
    }
  }, [clearTimer, dwellDurationMs, visible]);

  const onPressOut = useCallback(() => {
    if (!holdingRef.current) {
      return;
    }
    holdingRef.current = false;
    if (visible && dwellDurationMs > 0 && remainingMsRef.current > 0) {
      schedule(remainingMsRef.current);
    }
  }, [dwellDurationMs, schedule, visible]);

  return { onPressIn, onPressOut };
}