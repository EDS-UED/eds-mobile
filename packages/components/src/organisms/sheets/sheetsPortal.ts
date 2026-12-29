import { useCallback, useSyncExternalStore, type ReactNode } from 'react';

/**
 * 下级 Sheet 寄放进栈底宿主（RN `Modal` 或 iOS 26+ `transparentModal`）：
 * 另开一层会让系统藏起 / 淡入淡出上级，交接中透出页面背景。
 * 下级不另开宿主，整棵内容树挂进栈底 Sheet 内、页面层之上。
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
