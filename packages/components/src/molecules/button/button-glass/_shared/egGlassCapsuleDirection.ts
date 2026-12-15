import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { isEgSideToolbarWindow } from '../../../../shared/sideToolbar.js';
import type { EgGlassCapsuleDirection } from '../EgGlassCapsule.types.js';

/** 宿主指定排列 — `EgSideToolbarColumn` 提供 `vertical`；`null` = 无宿主，走侧边工具栏自动判定。 */
export const EgGlassCapsuleDirectionContext = createContext<EgGlassCapsuleDirection | null>(null);

type MeasurableNode = {
  measureInWindow: (callback: (x: number, y: number, width: number) => void) => void;
};

/**
 * 侧边工具栏自动垂直 — 窗口为侧边工具栏（横向 Expanded）且胶囊中心落在左右安全区内时 `vertical`。
 * 仅 `enabled` 且处于侧边工具栏窗口时测量；判定前 `resolved=false`（调用方隐藏，避免先横后竖闪动）。
 */
export function useEgGlassCapsuleSideToolbarDirection(enabled: boolean) {
  const { width, height } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext);
  const left = insets?.left ?? 0;
  const right = insets?.right ?? 0;
  const active = enabled && isEgSideToolbarWindow(width, height) && (left > 0 || right > 0);
  const hostRef = useRef<MeasurableNode | null>(null);
  const [inToolbar, setInToolbar] = useState<boolean | null>(null);

  const measure = useCallback(() => {
    hostRef.current?.measureInWindow((x, _y, w) => {
      const center = x + w / 2;
      setInToolbar(center < left || center > width - right);
    });
  }, [left, right, width]);

  useEffect(() => {
    if (!active) {
      setInToolbar(null);
      return;
    }
    measure();
  }, [active, measure]);

  return {
    active,
    hostRef,
    measure,
    resolved: !active || inToolbar !== null,
    direction: (active && inToolbar ? 'vertical' : 'horizontal') as EgGlassCapsuleDirection,
  };
}
