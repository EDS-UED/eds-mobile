import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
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
};

const EgInputControlAccessoryScreenContext = createContext<AccessoryScreenStore | null>(null);

function emitAccessoryScreenChange(store: AccessoryScreenStore) {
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

function registerAccessory(
  store: AccessoryScreenStore,
  id: string,
  parked: boolean,
  contentKey: string,
  nodeRef: { current: ReactNode },
): () => void {
  const previous = store.entries.get(id);
  store.entries.set(id, { id, parked, contentKey, nodeRef });
  if (
    previous == null ||
    previous.parked !== parked ||
    previous.contentKey !== contentKey ||
    previous.nodeRef !== nodeRef
  ) {
    emitAccessoryScreenChange(store);
  }
  return () => {
    const current = store.entries.get(id);
    if (current?.nodeRef === nodeRef) {
      store.entries.delete(id);
      emitAccessoryScreenChange(store);
    }
  };
}

function updateAccessoryEntry(
  store: AccessoryScreenStore,
  id: string,
  parked: boolean,
  contentKey: string,
  nodeRef: { current: ReactNode },
) {
  const current = store.entries.get(id);
  if (current == null || current.nodeRef !== nodeRef) {
    return;
  }
  if (current.parked === parked && current.contentKey === contentKey) {
    return;
  }
  store.entries.set(id, { id, parked, contentKey, nodeRef });
  emitAccessoryScreenChange(store);
}

function EgInputControlAccessoryScreenOutlet({ store }: { store: AccessoryScreenStore }) {
  const [, setRevision] = useState(0);
  const [hideParked, setHideParked] = useState(false);

  useEffect(() => {
    return subscribeAccessoryScreen(store, () => {
      setRevision((value) => value + 1);
    });
  }, [store]);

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
}

/**
 * 屏内出口：把 `InputAccessoryView` 挂到 ScrollView 外、仍留在当前原生屏。
 * 对齐 Input Control 演示页；根层出口在 Native Stack 外，条绑不上 TextInput。
 */
export function EgInputControlAccessoryScreenHost({ children }: { children?: ReactNode }) {
  const storeRef = useRef<AccessoryScreenStore | null>(null);
  if (storeRef.current == null) {
    storeRef.current = { entries: new Map(), listeners: new Set() };
  }
  const store = storeRef.current;
  const value = useMemo(() => store, [store]);

  return (
    <EgInputControlAccessoryScreenContext.Provider value={value}>
      {children}
      <EgInputControlAccessoryScreenOutlet store={store} />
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
  const accessory = (
    <EgInputControlAccessory
      nativeID={nativeID}
      onHoldFocus={onHoldFocus}
      onReleaseFocus={onReleaseFocus}
    >
      {children}
    </EgInputControlAccessory>
  );
  const accessoryRef = useRef(accessory);
  accessoryRef.current = accessory;
  const portaled = Platform.OS === 'ios' && store != null;

  useEffect(() => {
    if (!portaled || store == null) {
      return;
    }
    return registerAccessory(store, nativeID, parked, contentKey, accessoryRef);
  }, [nativeID, portaled, store]);

  useEffect(() => {
    if (!portaled || store == null) {
      return;
    }
    updateAccessoryEntry(store, nativeID, parked, contentKey, accessoryRef);
  }, [contentKey, nativeID, parked, portaled, store]);

  if (Platform.OS !== 'ios' || portaled) {
    return null;
  }

  return (
    <View
      collapsable={false}
      pointerEvents={parked ? 'none' : 'box-none'}
      style={parked ? styles.accessoryParked : styles.accessoryAnchor}
    >
      {accessory}
    </View>
  );
}

const styles = StyleSheet.create({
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
