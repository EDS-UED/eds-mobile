import { EgToast, type ThemeMode } from '@eds/mobile-components';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  ShowcasePreviewLaunchBlock,
  ShowcasePreviewSplitHost,
  ShowcasePreviewSplitUpper,
} from '@/views/shared/ShowcasePreviewSplitLayout';

/** EgToast 详情 — 上：Customize 本体；下：全屏底对齐演示。 */
export function ShowcaseEgToastPreview(props: Record<string, unknown>) {
  const mode: ThemeMode = props.mode === 'dark' ? 'dark' : 'light';
  const testID = typeof props.testID === 'string' ? props.testID : undefined;
  const variant = props.variant === 'danger' ? 'danger' : 'standard';
  const label = typeof props.label === 'string' ? props.label : '中文English';
  const visible = props.visible !== false;
  const dwellRaw = props.dwellDurationMs;
  const dwellDurationMs =
    typeof dwellRaw === 'number'
      ? dwellRaw
      : typeof dwellRaw === 'string' && dwellRaw.length > 0
        ? Number(dwellRaw)
        : 0;

  const hint = useMemo(() => {
    const typeLabel = variant === 'danger' ? '危险' : '标准';
    return `${typeLabel} · 「${label}」 · motion-float · 全屏底对齐`;
  }, [label, variant]);

  return (
    <ShowcasePreviewSplitHost testID={testID}>
      <ShowcasePreviewSplitUpper>
        <View style={styles.toastStage}>
          <EgToast
            mode={mode}
            variant={variant}
            label={label}
            visible={visible}
            overlay={false}
            dwellDurationMs={dwellDurationMs}
            testID={testID ?? 'feedback-toast'}
          />
        </View>
      </ShowcasePreviewSplitUpper>
      <ShowcasePreviewLaunchBlock
        title="打开交互"
        hint={hint}
        onPress={() => router.push({ pathname: '/(components)/toast-demo' })}
      />
    </ShowcasePreviewSplitHost>
  );
}

const styles = StyleSheet.create({
  toastStage: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
});