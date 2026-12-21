import type { ComponentType, ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import {
  EG_INPUT_CONTROL_KEYBOARD_GAP,
  EG_INPUT_CONTROL_KEYBOARD_HORIZONTAL,
} from './egInputControlMetrics.js';

/** 与 `TextInput` `inputAccessoryViewID` / `InputAccessoryView` `nativeID` 对齐。 */
export const EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID = 'eds-eg-input-control-accessory';

type InputAccessoryHostProps = {
  nativeID?: string;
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
};

/**
 * iOS：`InputAccessoryView` 宿主 + Search 演示同级键盘边距。
 * Android：由业务在键盘上方自行布局同一 `EgInputControl` 条。
 */
export function EgInputControlAccessory({
  children,
  nativeID = EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID,
}: EgInputControlAccessoryProps) {
  const chrome = (
    <View style={styles.chrome} pointerEvents="box-none">
      {children}
    </View>
  );

  if (Platform.OS === 'ios') {
    return <InputAccessoryHost nativeID={nativeID}>{chrome}</InputAccessoryHost>;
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