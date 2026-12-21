import { useEffect, useState } from 'react';

/** 验证页自动聚焦：页面出现后再等 240ms，避免转场未停就弹键盘。 */
const PAGE_AUTO_FOCUS_DELAY_MS = 240;

/**
 * 当前屏推入后再延迟 240ms — 供全屏验证自动聚焦。
 */
export function useEgPageMotionSettled(): boolean {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), PAGE_AUTO_FOCUS_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return settled;
}