import { EgSegmentedControl } from '@eds/mobile-components';
import type { ThemeMode } from '@eds/mobile-components';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

type ShowcaseEgSegmentedControlPreviewProps = Record<string, unknown>;

/** Segmented Control 详情 Live — 真实 `EgSegmentedControl`（iOS 26+ 系统分段 · 可切换）。 */
export function ShowcaseEgSegmentedControlPreview(props: ShowcaseEgSegmentedControlPreviewProps) {
  const mode: ThemeMode = props.mode === 'dark' ? 'dark' : 'light';
  const size =
    props.size === 'sm' || props.size === 'md' || props.size === 'lg' ? props.size : 'lg';
  const widthMode = props.widthMode === 'fill' ? 'fill' : 'hug';
  const forceRnImplementation = props.forceRnImplementation === true;
  const testID = typeof props.testID === 'string' ? props.testID : undefined;

  const segments = useMemo(() => {
    if (Array.isArray(props.segments)) {
      return props.segments as (string | { id: string; label: string })[];
    }
    return ['Label', 'Label', 'Label'];
  }, [props.segments]);

  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <View
      style={[
        styles.root,
        widthMode === 'fill' ? styles.rootFill : styles.rootHug,
      ]}
    >
      <EgSegmentedControl
        mode={mode}
        size={size}
        widthMode={widthMode}
        segments={segments}
        selectedIndex={selectedIndex}
        onSelect={(index) => setSelectedIndex(index)}
        testID={testID}
        {...(forceRnImplementation ? { forceRnImplementation: true as const } : {})}
        style={widthMode === 'fill' ? styles.controlFill : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    width: '100%',
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rootHug: {},
  rootFill: {
    alignSelf: 'stretch',
    alignItems: 'stretch',
  },
  controlFill: {
    alignSelf: 'stretch',
    width: '100%',
  },
});