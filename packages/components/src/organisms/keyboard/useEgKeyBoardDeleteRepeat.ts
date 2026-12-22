import { useCallback, useEffect, useRef } from 'react';

const HOLD_BEFORE_REPEAT_MS = 400;
const REPEAT_START_MS = 120;
const REPEAT_MIN_MS = 35;
const REPEAT_ACCELERATE_MS = 8;

/** 退格长按 · 短延迟后逐步加快连删，直至无内容或抬手。 */
export function useEgKeyBoardDeleteRepeat(deleteOne: () => boolean) {
  const deleteOneRef = useRef(deleteOne);
  deleteOneRef.current = deleteOne;

  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeatTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeatIntervalMsRef = useRef(REPEAT_START_MS);
  const repeatingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (repeatTimerRef.current) {
      clearTimeout(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
    repeatIntervalMsRef.current = REPEAT_START_MS;
    repeatingRef.current = false;
  }, []);

  const scheduleNextRepeat = useCallback(() => {
    repeatTimerRef.current = setTimeout(() => {
      if (!deleteOneRef.current()) {
        clearTimers();
        return;
      }
      repeatIntervalMsRef.current = Math.max(
        REPEAT_MIN_MS,
        repeatIntervalMsRef.current - REPEAT_ACCELERATE_MS,
      );
      scheduleNextRepeat();
    }, repeatIntervalMsRef.current);
  }, [clearTimers]);

  const startHold = useCallback(() => {
    clearTimers();
    holdTimerRef.current = setTimeout(() => {
      repeatingRef.current = true;
      if (!deleteOneRef.current()) {
        clearTimers();
        return;
      }
      scheduleNextRepeat();
    }, HOLD_BEFORE_REPEAT_MS);
  }, [clearTimers, scheduleNextRepeat]);

  const endHold = useCallback(() => {
    clearTimers();
  }, [clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  return { startHold, endHold, isRepeating: () => repeatingRef.current };
}