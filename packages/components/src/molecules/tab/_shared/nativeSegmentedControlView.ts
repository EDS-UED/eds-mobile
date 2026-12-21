import type { ComponentType } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { isUiKitSegmentedControlAvailable } from './nativeUiKitSegmentedControlView.js';

export type NativeSegmentedControlChangeEvent = {
  nativeEvent: {
    selectedSegmentIndex: number;
    value: string;
  };
};

export type NativeSegmentedControlProps = {
  values?: string[];
  selectedIndex?: number;
  enabled?: boolean;
  onChange?: (event: NativeSegmentedControlChangeEvent) => void;
  tintColor?: string;
  appearance?: 'dark' | 'light';
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
};

let NativeSegmentedControlComponent: ComponentType<NativeSegmentedControlProps> | null | undefined;

/** `@expo/ui/community/segmented-control` — iOS SwiftUI segmented `Picker`（须在包 exports 内 require）。 */
export function getNativeSegmentedControl(): ComponentType<NativeSegmentedControlProps> | null {
  if (NativeSegmentedControlComponent !== undefined) {
    return NativeSegmentedControlComponent;
  }

  try {
    const mod = require('@expo/ui/community/segmented-control') as {
      SegmentedControl: ComponentType<NativeSegmentedControlProps>;
      default?: ComponentType<NativeSegmentedControlProps>;
    };
    NativeSegmentedControlComponent = mod.SegmentedControl ?? mod.default ?? null;
  } catch {
    NativeSegmentedControlComponent = null;
  }

  return NativeSegmentedControlComponent;
}

export function isNativeSegmentedControlAvailable(): boolean {
  return isUiKitSegmentedControlAvailable() || Boolean(getNativeSegmentedControl());
}