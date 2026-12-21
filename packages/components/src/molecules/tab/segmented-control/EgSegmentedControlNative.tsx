import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { triggerGlassPressHaptic } from '../../../atoms/glass/glassPressHaptic.js';
import { isIos26OrLater } from '../../../shared/iosVersion.js';
import {
  egSegmentedControlNativeHugMinWidth,
  egSegmentedControlTrackMinHeight,
} from '../_shared/egSegmentedControlMetrics.js';
import {
  getNativeSegmentedControl,
  isNativeSegmentedControlAvailable,
} from '../_shared/nativeSegmentedControlView.js';
import {
  getUiKitSegmentedControl,
  isUiKitSegmentedControlAvailable,
} from '../_shared/nativeUiKitSegmentedControlView.js';
import type { EgSegmentedControlProps } from './EgSegmentedControl.types.js';
import { normalizeEgSegmentedControlSegments } from './EgSegmentedControl.types.js';
import { EgSegmentedControlRn } from './EgSegmentedControlRn.js';

/** iOS 26+ — 系统分段（优先 `@expo/ui` SwiftUI · 聚焦/选中由系统绘制；UIKit 兜底）。 */
export function EgSegmentedControlNative(props: EgSegmentedControlProps & Pick<ViewProps, 'style'>) {
  const UiKitSegmentedControl = useMemo(() => getUiKitSegmentedControl(), []);
  const ExpoSegmentedControl = useMemo(() => getNativeSegmentedControl(), []);

  const {
    segments: segmentsProp,
    selectedIndex: selectedIndexProp,
    defaultSelectedIndex = 0,
    onSelect,
    size = 'lg',
    widthMode = 'hug',
    mode = 'light',
    testID,
    style,
    accessibilityLabel = 'Segmented Control',
  } = props;

  const segments = useMemo(
    () => normalizeEgSegmentedControlSegments(segmentsProp),
    [segmentsProp],
  );
  const [uncontrolledIndex, setUncontrolledIndex] = useState(defaultSelectedIndex);

  const selectedIndex = selectedIndexProp ?? uncontrolledIndex;
  const clampedIndex = Math.min(Math.max(selectedIndex, 0), Math.max(segments.length - 1, 0));

  const values = useMemo(() => segments.map((segment) => segment.label), [segments]);
  const segmentEnabled = segments.every((segment) => !segment.disabled);

  const commitSelection = useCallback(
    (index: number) => {
      const segment = segments[index];
      if (segment == null || segment.disabled) {
        return;
      }
      if (index === clampedIndex) {
        return;
      }
      if (selectedIndexProp == null) {
        setUncontrolledIndex(index);
      }
      triggerGlassPressHaptic();
      onSelect?.(index, segment);
    },
    [clampedIndex, onSelect, segments, selectedIndexProp],
  );

  const onUiKitChange = useCallback(
    (event: { nativeEvent: { selectedSegmentIndex: number } }) => {
      commitSelection(event.nativeEvent.selectedSegmentIndex);
    },
    [commitSelection],
  );

  const onExpoChange = useCallback(
    (event: { nativeEvent: { selectedSegmentIndex: number } }) => {
      commitSelection(event.nativeEvent.selectedSegmentIndex);
    },
    [commitSelection],
  );

  if (!isNativeSegmentedControlAvailable()) {
    return <EgSegmentedControlRn {...props} />;
  }

  if (segments.length === 0) {
    return (
      <View
        testID={testID ?? 'tab-segmented-control'}
        style={style}
        accessibilityLabel={accessibilityLabel}
      />
    );
  }

  const isFillWidth = widthMode === 'fill';
  const trackHeight = egSegmentedControlTrackMinHeight(size);
  const hugWidth = isFillWidth ? undefined : egSegmentedControlNativeHugMinWidth(values, size);

  const layoutStyle: ViewStyle = isFillWidth
    ? { alignSelf: 'stretch', width: '100%', minHeight: trackHeight }
    : {
        alignSelf: 'center',
        width: hugWidth,
        minWidth: hugWidth,
        minHeight: trackHeight,
      };

  const controlStyle = [
    { height: trackHeight, minHeight: trackHeight },
    isFillWidth ? styles.fillControl : hugWidth != null ? { width: hugWidth } : null,
    style,
  ] as StyleProp<ViewStyle>;

  const appearance = mode === 'dark' ? 'dark' : 'light';
  const useSystemChrome = isIos26OrLater();

  const renderExpo = ExpoSegmentedControl != null;
  const preferExpo = useSystemChrome && renderExpo;
  const preferUiKit = !preferExpo && UiKitSegmentedControl != null && isUiKitSegmentedControlAvailable();

  if (preferExpo && ExpoSegmentedControl) {
    const ExpoControl = ExpoSegmentedControl;
    return (
      <View collapsable={false} accessibilityLabel={accessibilityLabel} style={[styles.shell, layoutStyle]}>
        <ExpoControl
          values={values}
          selectedIndex={clampedIndex}
          enabled={segmentEnabled}
          onChange={onExpoChange}
          appearance={appearance}
          testID={testID ?? 'tab-segmented-control'}
          accessibilityLabel={accessibilityLabel}
          style={controlStyle}
        />
      </View>
    );
  }

  if (preferUiKit && UiKitSegmentedControl) {
    const UiKitControl = UiKitSegmentedControl;
    return (
      <View
        collapsable={false}
        accessibilityLabel={accessibilityLabel}
        style={[styles.shell, layoutStyle]}
      >
        <UiKitControl
          values={values}
          selectedIndex={clampedIndex}
          enabled={segmentEnabled}
          onChange={onUiKitChange}
          appearance={appearance}
          testID={testID ?? 'tab-segmented-control'}
          style={controlStyle}
        />
      </View>
    );
  }

  if (renderExpo && ExpoSegmentedControl) {
    const ExpoControl = ExpoSegmentedControl;
    return (
      <View collapsable={false} accessibilityLabel={accessibilityLabel} style={[styles.shell, layoutStyle]}>
        <ExpoControl
          values={values}
          selectedIndex={clampedIndex}
          enabled={segmentEnabled}
          onChange={onExpoChange}
          appearance={appearance}
          testID={testID ?? 'tab-segmented-control'}
          accessibilityLabel={accessibilityLabel}
          style={controlStyle}
        />
      </View>
    );
  }

  return <EgSegmentedControlRn {...props} />;
}

const styles = StyleSheet.create({
  shell: {
    maxWidth: '100%',
  },
  fillControl: {
    width: '100%',
  },
});