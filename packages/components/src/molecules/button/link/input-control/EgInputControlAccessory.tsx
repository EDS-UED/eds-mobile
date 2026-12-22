import { useLayoutEffect, useState, type ComponentType, type ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';

import {
  EG_INPUT_CONTROL_KEYBOARD_GAP,
  EG_INPUT_CONTROL_KEYBOARD_HORIZONTAL,
} from './egInputControlMetrics.js';

/** 与 `TextInput` `inputAccessoryViewID` / `InputAccessoryView` `nativeID` 对齐。 */
export const EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID = 'eds-eg-input-control-accessory';

type InputAccessoryHostProps = {
  nativeID?: string;
  pointerEvents?: ViewProps['pointerEvents'];
  children?: ReactNode;
};

const InputAccessoryHost: ComponentType<InputAccessoryHostProps> =
  Platform.OS === 'ios'
    ? (require('react-native') as { InputAccessoryView: ComponentType<InputAccessoryHostProps> })
        .InputAccessoryView
    : View;

export type EgInputControlAccessoryProps = {
  children: ReactNode;
  nativeID?: string;
  pointerEvents?: ViewProps['pointerEvents'];
  /** 条体触摸时保住当前输入焦点，避免 iOS 26 玻璃 `isInteractive` 误收键盘。 */
  onHoldFocus?: () => void;
  onReleaseFocus?: () => void;
};

/**
 * iOS：`InputAccessoryView` 宿主 + Search 演示同级键盘边距。
 * Android：由业务在键盘上方自行布局同一 `EgInputControl` 条。
 */
export function EgInputControlAccessory({
  children,
  nativeID = EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID,
  pointerEvents = 'box-none',
  onHoldFocus,
  onReleaseFocus,
}: EgInputControlAccessoryProps) {
  /**
   * Fabric `InputAccessoryView` 只在 `didMoveToWindow` 绑一次。
   * iOS 26 ScreenStack 里 TextInput 可能晚一拍进窗，首绑失败后不会重试。
   */
  const [bindEpoch, setBindEpoch] = useState(0);
  useLayoutEffect(() => {
    if (Platform.OS !== 'ios') {
      return;
    }
    setBindEpoch(0);
    const frame = requestAnimationFrame(() => {
      setBindEpoch(1);
    });
    const timer = setTimeout(() => {
      setBindEpoch(2);
    }, 80);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [nativeID]);

  const holdTouchProps = {
    onTouchStart: () => {
      onHoldFocus?.();
    },
    onTouchEnd: () => {
      onReleaseFocus?.();
    },
    onTouchCancel: () => {
      onReleaseFocus?.();
    },
  } as unknown as ViewProps;

  const chrome = (
    <View
      style={styles.chrome}
      pointerEvents={pointerEvents === 'none' ? 'none' : 'box-none'}
      {...holdTouchProps}
    >
      {children}
    </View>
  );

  if (Platform.OS === 'ios') {
    return (
      <InputAccessoryHost key={bindEpoch} nativeID={nativeID} pointerEvents={pointerEvents}>
        {chrome}
      </InputAccessoryHost>
    );
  }
  return chrome;
}

const styles = StyleSheet.create({
  chrome: {
    width: '100%',
    paddingHorizontal: EG_INPUT_CONTROL_KEYBOARD_HORIZONTAL,
    paddingBottom: EG_INPUT_CONTROL_KEYBOARD_GAP,
  },
});
