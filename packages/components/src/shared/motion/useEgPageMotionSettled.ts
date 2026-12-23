import { NavigationContext } from '@react-navigation/native';
import { useContext, useEffect, useState } from 'react';

/** 无转场或 transitionEnd 未到时的聚焦兜底，长过 page-pop 入场。 */
const PAGE_AUTO_FOCUS_FALLBACK_MS = 760;

type PageMotionNavigation = {
  addListener: (
    type: 'transitionEnd',
    callback: (event: { data?: { closing?: boolean } }) => void,
  ) => () => void;
};

/**
 * 当前屏推入落定后再聚焦 — 供全屏验证自动聚焦，避免转场中途弹键盘。
 */
export function useEgPageMotionSettled(): boolean {
  const navigation = useContext(NavigationContext) as PageMotionNavigation | undefined;
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setSettled(true);
    };

    const fallback = setTimeout(finish, PAGE_AUTO_FOCUS_FALLBACK_MS);
    const unsub = navigation?.addListener('transitionEnd', (event) => {
      if (event.data?.closing) return;
      finish();
    });

    return () => {
      unsub?.();
      clearTimeout(fallback);
    };
  }, [navigation]);

  return settled;
}
