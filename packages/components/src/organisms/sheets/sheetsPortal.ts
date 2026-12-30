import { useCallback, useSyncExternalStore, type ReactNode } from 'react';

/**
 * RN `Modal` 宿主（Android · iOS ≤25）下的下级 Sheet 寄放：
 * RN `Modal` 自其所在 React 位置最近的 ViewController 呈现，与上级同级声明的下级会被已在呈现上级的根控制器拒绝（iOS），
 * 多窗口也无法保证两张卡片同帧交接 → 下级不另开 Modal，整棵内容树挂进栈底 Sheet 的 Modal 内、页面层之上。
 */
export type SheetsGuest = {
  id: number;
  node: ReactNode;
  /** 宿主 Modal 的系统返回（Android）交给最上层下级。 */
  requestClose: () => void;
};

const EMPTY: SheetsGuest[] = [];
const guestsByHost = new Map<number, SheetsGuest[]>();
const listenersByHost = new Map<number, Set<() => void>>();

export function setSheetsGuest(hostId: number, guestId: number, guest: SheetsGuest | null): void {
  const list = guestsByHost.get(hostId) ?? EMPTY;
  const index = list.findIndex((entry) => entry.id === guestId);
  let next: SheetsGuest[];
  if (guest === null) {
    if (index < 0) {
      return;
    }
    next = list.filter((entry) => entry.id !== guestId);
  } else if (index < 0) {
    next = [...list, guest];
  } else {
    next = list.slice();
    next[index] = guest;
  }
  if (next.length > 0) {
    guestsByHost.set(hostId, next);
  } else {
    guestsByHost.delete(hostId);
  }
  listenersByHost.get(hostId)?.forEach((listener) => listener());
}

export function useSheetsGuests(hostId: number): SheetsGuest[] {
  const subscribe = useCallback(
    (listener: () => void) => {
      let listeners = listenersByHost.get(hostId);
      if (!listeners) {
        listeners = new Set();
        listenersByHost.set(hostId, listeners);
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          listenersByHost.delete(hostId);
        }
      };
    },
    [hostId],
  );
  const read = useCallback(() => guestsByHost.get(hostId) ?? EMPTY, [hostId]);
  return useSyncExternalStore(subscribe, read, read);
}
