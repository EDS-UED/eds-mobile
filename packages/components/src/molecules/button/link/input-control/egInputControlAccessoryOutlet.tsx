import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { Keyboard, Platform, StyleSheet, View } from 'react-native';

import { EgInputControlAccessory } from './EgInputControlAccessory.js';

type AccessoryEntry = {
  id: string;
  parked: boolean;
  contentKey: string;
  nodeRef: { current: ReactNode };
};

type AccessoryScreenStore = {
  entries: Map<string, AccessoryEntry>;
  listeners: Set<() => void>;
  revision: number;
};

const EgInputControlAccessoryScreenContext = createContext<AccessoryScreenStore | null>(null);

function emitAccessoryScreenChange(store: AccessoryScreenStore) {
  store.revision += 1;
  store.listeners.forEach((listener) => {
    listener();
  });
}

function subscribeAccessoryScreen(store: AccessoryScreenStore, listener: () => void): () => void {
  store.listeners.add(listener);
  return () => {
    store.listeners.delete(listener);
  };
}

const EgInputControlAccessoryScreenOutlet = memo(function EgInputControlAccessoryScreenOutlet({
  store,
}: {
  store: AccessoryScreenStore;
}) {
  const subscribe = useCallback(
    (listener: () => void) => subscribeAccessoryScreen(store, listener),
    [store],
  );
  const readRevision = useCallback(() => store.revision, [store]);
  useSyncExternalStore(subscribe, readRevision, readRevision);
  const [hideParked, setHideParked] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') {
      return;
    }
    const showSub = Keyboard.addListener('keyboardWillShow', () => {
      setHideParked(false);
    });
    const hideSub = Keyboard.addListener('keyboardWillHide', () => {
      setHideParked(true);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (Platform.OS !== 'ios') {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.outlet} collapsable={false}>
      {Array.from(store.entries.values()).map((entry) => {
        const parked = entry.parked || hideParked;
        return (
          <View
            key={entry.id}
            collapsable={false}
            pointerEvents={parked ? 'none' : 'box-none'}
            style={parked ? styles.accessoryParked : styles.accessoryAnchor}
          >
            {entry.nodeRef.current}
          </View>
        );
      })}
    </View>
  );
});

/**
 * 屏内出口：把 `InputAccessoryView` 挂到 ScrollView 外、仍留在当前原生屏。
 * 对齐 Input Control 演示页；根层出口在 Native Stack 外，条绑不上 TextInput。
 */
export function EgInputControlAccessoryScreenHost({ children }: { children?: ReactNode }) {
  const storeRef = useRef<AccessoryScreenStore | null>(null);
  if (storeRef.current == null) {
    storeRef.current = { entries: new Map(), listeners: new Set(), revision: 0 };
  }
  const store = storeRef.current;
  const value = useMemo(() => store, [store]);

  return (
    <EgInputControlAccessoryScreenContext.Provider value={value}>
      <View collapsable={false} style={styles.host}>
        {children}
        <EgInputControlAccessoryScreenOutlet store={store} />
      </View>
    </EgInputControlAccessoryScreenContext.Provider>
  );
}

type EgInputControlAccessoryMountProps = {
  nativeID: string;
  parked: boolean;
  /** 条内容变化时才刷新出口；失焦重绘不得重建 `InputAccessoryView`。 */
  contentKey?: string;
  onHoldFocus?: () => void;
  onReleaseFocus?: () => void;
  children: ReactNode;
};

/**
 * iOS accessory 优先挂当前屏出口（ScrollView 外）；无屏出口时仍就地挂载。
 */
export function EgInputControlAccessoryMount({
  nativeID,
  parked,
  contentKey = '',
  onHoldFocus,
  onReleaseFocus,
  children,
}: EgInputControlAccessoryMountProps) {
  const store = useContext(EgInputControlAccessoryScreenContext);
  const accessoryKey = `${nativeID}\0${contentKey}`;
  const accessoryRef = useRef<ReactNode>(null);
  const accessoryKeyRef = useRef('');
  /**
   * 父级逐字重绘时不要换 `InputAccessoryView` 元素；出口一旦重绘就会把新树交给键盘附加条。
   */
  if (accessoryKeyRef.current !== accessoryKey || accessoryRef.current == null) {
    accessoryKeyRef.current = accessoryKey;
    accessoryRef.current = (
      <EgInputControlAccessory
        nativeID={nativeID}
        onHoldFocus={onHoldFocus}
        onReleaseFocus={onReleaseFocus}
      >
        {children}
      </EgInputControlAccessory>
    );
  }
  const portaled = Platform.OS === 'ios' && store != null;

  /**
   * 与 TextInput 同一 commit 写入屏出口。`useEffect` 会晚一帧，首次聚焦时
   * iOS 按 `inputAccessoryViewID` 找不到 `InputAccessoryView`，控制器要失焦再点才出现。
   */
  if (portaled && store != null) {
    const previous = store.entries.get(nativeID);
    if (
      previous == null ||
      previous.nodeRef !== accessoryRef ||
      previous.parked !== parked ||
      previous.contentKey !== contentKey
    ) {
      store.entries.set(nativeID, {
        id: nativeID,
        parked,
        contentKey,
        nodeRef: accessoryRef,
      });
    }
  }

  useLayoutEffect(() => {
    if (!portaled || store == null) {
      return;
    }
    /**
     * Strict Mode 会先跑 cleanup 再 setup：cleanup 会删掉屏出口条目。
     * setup 必须重新写入并通知出口，否则首焦时 `InputAccessoryView` 不在树上。
     */
    store.entries.set(nativeID, {
      id: nativeID,
      parked,
      contentKey,
      nodeRef: accessoryRef,
    });
    emitAccessoryScreenChange(store);
  }, [contentKey, nativeID, parked, portaled, store]);

  useLayoutEffect(() => {
    if (!portaled || store == null) {
      return;
    }
    return () => {
      const current = store.entries.get(nativeID);
      if (current?.nodeRef === accessoryRef) {
        store.entries.delete(nativeID);
        emitAccessoryScreenChange(store);
      }
    };
  }, [nativeID, portaled, store]);

  if (Platform.OS !== 'ios' || portaled) {
    return null;
  }

  return (
    <View
      collapsable={false}
      pointerEvents={parked ? 'none' : 'box-none'}
      style={parked ? styles.accessoryParked : styles.accessoryAnchor}
    >
      {accessoryRef.current}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
  outlet: {
    ...StyleSheet.absoluteFill,
  },
  accessoryAnchor: {
    position: 'absolute',
    width: 0,
    height: 0,
    overflow: 'hidden',
    opacity: 0,
  },
  accessoryParked: {
    position: 'absolute',
    left: -10000,
    width: 0,
    height: 0,
    overflow: 'hidden',
    opacity: 0,
  },
});
