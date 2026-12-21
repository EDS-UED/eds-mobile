import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Keyboard, Platform, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EdsSemanticAnima } from '@eds/mobile-animations';

import type { EgFieldInputRef } from '../../../_shared/props.js';
import { mobileTheme } from '../../../../theme/index.js';
import type { ThemeMode } from '../../../../theme/index.js';
import { EgInputControl } from './EgInputControl.js';
import type { EgInputControlProps } from './EgInputControl.types.js';
import {
  EgInputControlAccessory,
  EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID,
} from './EgInputControlAccessory.js';
import {
  EG_INPUT_CONTROL_KEYBOARD_GAP,
  EG_INPUT_CONTROL_KEYBOARD_HORIZONTAL,
} from './egInputControlMetrics.js';
import { scheduleEgFieldFocus } from './scheduleEgFieldFocus.js';

type RegisteredField = {
  key: string;
  order: number;
  placeholder: string;
  ref: RefObject<EgFieldInputRef | null>;
};

export type EgInputControlScopeContextValue = {
  accessoryNativeId: string;
  registerField: (key: string, registration: Omit<RegisteredField, 'key'>) => () => void;
  notifyFieldFocused: (key: string) => void;
};

const EgInputControlScopeContext = createContext<EgInputControlScopeContextValue | null>(null);

export function useEgInputControlScope(): EgInputControlScopeContextValue | null {
  return useContext(EgInputControlScopeContext);
}

export type EgInputControlScopeProps = {
  children: ReactNode;
  mode?: ThemeMode;
  valueText?: string;
  showValueText?: boolean;
  showNavigation?: boolean;
  showTrailing?: boolean;
  doneDisabled?: boolean;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
  trailing?: EgInputControlProps['trailing'];
  testID?: string;
  onPressDone?: () => void;
};

let fieldOrderSeq = 0;

const restEdge = mobileTheme.spacing['spacing-5'] as number;
const offsetSpring = EdsSemanticAnima('offset').springConfig;

/**
 * 多字段共用一条 {@link EgInputControl}（iOS `InputAccessoryView` · Android 贴键盘）。
 * 内层 {@link EgInput} 保持默认 `inputControl` 即可，无需手写 `nativeID`。
 */
export function EgInputControlScope({
  children,
  mode = 'light',
  valueText: valueTextOverride,
  showValueText = true,
  showNavigation = true,
  showTrailing = true,
  doneDisabled,
  trailing,
  previousDisabled: previousDisabledProp,
  nextDisabled: nextDisabledProp,
  testID = 'input-control-scope',
  onPressDone,
}: EgInputControlScopeProps) {
  const insets = useSafeAreaInsets();
  const fieldsRef = useRef<Map<string, RegisteredField>>(new Map());
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const translateY = useSharedValue(0);
  const idleBottom = Math.max(insets.bottom, restEdge);
  const accessoryNativeId = EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID;

  useEffect(() => {
    return () => {
      fieldOrderSeq = 0;
    };
  }, []);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (event) => {
      if (Platform.OS === 'android') {
        setKeyboardHeight(event.endCoordinates.height);
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      if (Platform.OS === 'android') {
        setKeyboardHeight(0);
      }
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const shift = useMemo(() => {
    if (keyboardHeight <= 0) {
      return 0;
    }
    return idleBottom - keyboardHeight - EG_INPUT_CONTROL_KEYBOARD_GAP;
  }, [idleBottom, keyboardHeight]);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    translateY.value =
      keyboardHeight > 0 && focusedKey != null ? withSpring(shift, offsetSpring) : 0;
  }, [focusedKey, keyboardHeight, shift, translateY]);

  const dockStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const registerField = useCallback((key: string, registration: Omit<RegisteredField, 'key'>) => {
    fieldsRef.current.set(key, { key, ...registration });
    setRevision((value) => value + 1);
    return () => {
      fieldsRef.current.delete(key);
      setFocusedKey((current) => (current === key ? null : current));
      setRevision((value) => value + 1);
    };
  }, []);

  const notifyFieldFocused = useCallback((key: string) => {
    setFocusedKey(key);
  }, []);

  const sortedFields = useMemo(() => {
    return Array.from(fieldsRef.current.values()).sort((a, b) => a.order - b.order);
  }, [revision]);

  const focusedIndex = useMemo(() => {
    if (!focusedKey) {
      return 0;
    }
    const index = sortedFields.findIndex((field) => field.key === focusedKey);
    return index >= 0 ? index : 0;
  }, [focusedKey, sortedFields]);

  const focusedField = sortedFields[focusedIndex];
  const valueText = valueTextOverride ?? focusedField?.placeholder ?? 'Input';

  const focusFieldAt = useCallback(
    (index: number) => {
      const field = sortedFields[index];
      if (!field) {
        return;
      }
      setFocusedKey(field.key);
      scheduleEgFieldFocus(field.ref);
    },
    [sortedFields],
  );

  const dismissKeyboard = useCallback(() => {
    onPressDone?.();
    Keyboard.dismiss();
  }, [onPressDone]);

  const previousDisabled = Boolean(previousDisabledProp) || focusedIndex <= 0;
  const nextDisabled =
    Boolean(nextDisabledProp) || focusedIndex >= Math.max(0, sortedFields.length - 1);

  const contextValue = useMemo<EgInputControlScopeContextValue>(
    () => ({
      accessoryNativeId,
      registerField,
      notifyFieldFocused,
    }),
    [registerField, notifyFieldFocused],
  );

  const controlBar = (
    <EgInputControl
      docked
      mode={mode}
      valueText={valueText}
      showValueText={showValueText}
      showNavigation={showNavigation}
      showTrailing={showTrailing}
      previousDisabled={previousDisabled}
      nextDisabled={nextDisabled}
      doneDisabled={doneDisabled}
      onPressPrevious={() => focusFieldAt(focusedIndex - 1)}
      onPressNext={() => focusFieldAt(focusedIndex + 1)}
      onPressDone={dismissKeyboard}
      trailing={trailing}
      testID={testID}
      style={styles.chromeReset}
    />
  );

  const showAndroidDock = Platform.OS === 'android' && keyboardHeight > 0 && focusedKey != null;

  return (
    <EgInputControlScopeContext.Provider value={contextValue}>
      <View style={styles.host} collapsable={false}>
        {children}
        {Platform.OS === 'ios' ? (
          <EgInputControlAccessory nativeID={accessoryNativeId}>{controlBar}</EgInputControlAccessory>
        ) : null}
        {showAndroidDock ? (
          <Animated.View
            collapsable={false}
            pointerEvents="box-none"
            style={[
              styles.androidDock,
              {
                paddingBottom: idleBottom,
                paddingHorizontal: EG_INPUT_CONTROL_KEYBOARD_HORIZONTAL,
              },
              dockStyle,
            ]}
          >
            <View pointerEvents="auto">{controlBar}</View>
          </Animated.View>
        ) : null}
      </View>
    </EgInputControlScopeContext.Provider>
  );
}

/** {@link EgInput} 在 Scope 内注册顺序。 */
export function allocEgInputControlScopeOrder(): number {
  fieldOrderSeq += 1;
  return fieldOrderSeq;
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
    alignSelf: 'stretch',
    width: '100%',
    overflow: 'visible',
  },
  androidDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
    overflow: 'visible',
  },
  chromeReset: {
    marginTop: 0,
    marginBottom: 0,
    marginRight: 0,
  },
});