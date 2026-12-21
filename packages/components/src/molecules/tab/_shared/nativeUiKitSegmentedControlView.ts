import type { ComponentType } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type UiKitSegmentedControlChangeEvent = {
  nativeEvent: {
    selectedSegmentIndex: number;
    value?: string;
  };
};

export type UiKitSegmentedControlProps = {
  values: string[];
  selectedIndex: number;
  enabled?: boolean;
  onChange?: (event: UiKitSegmentedControlChangeEvent) => void;
  tintColor?: string;
  backgroundColor?: string;
  appearance?: 'light' | 'dark';
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

let UiKitSegmentedControlComponent: ComponentType<UiKitSegmentedControlProps> | null | undefined;

/**
 * `UISegmentedControl` — RN 布局稳定（ScrollView / 居中预览）；Expo SwiftUI `Host` 仅纵向 `matchContents` 时易 0 宽。
 * Showcase / consumer 安装 `@react-native-segmented-control/segmented-control`（或与 `@expo/ui` community 同装）。
 */
export function getUiKitSegmentedControl(): ComponentType<UiKitSegmentedControlProps> | null {
  if (UiKitSegmentedControlComponent !== undefined) {
    return UiKitSegmentedControlComponent;
  }

  try {
    const mod = require('@react-native-segmented-control/segmented-control') as {
      default: ComponentType<UiKitSegmentedControlProps>;
    };
    UiKitSegmentedControlComponent = mod.default ?? null;
  } catch {
    UiKitSegmentedControlComponent = null;
  }

  return UiKitSegmentedControlComponent;
}

export function isUiKitSegmentedControlAvailable(): boolean {
  return Boolean(getUiKitSegmentedControl());
}