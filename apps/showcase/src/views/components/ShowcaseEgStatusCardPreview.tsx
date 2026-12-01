import { EgStatusCard, type ThemeMode } from '@eds/mobile-components';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  ShowcasePreviewLaunchBlock,
  ShowcasePreviewSplitHost,
  ShowcasePreviewSplitUpper,
} from '@/views/shared/ShowcasePreviewSplitLayout';

/** EgStatusCard 详情 — 上：Customize 本体；下：全屏 44% 锚点演示。 */
export function ShowcaseEgStatusCardPreview(props: Record<string, unknown>) {
  const mode: ThemeMode = props.mode === 'dark' ? 'dark' : 'light';
  const testID = typeof props.testID === 'string' ? props.testID : undefined;
  const label = typeof props.label === 'string' ? props.label : '成功';
  const visible = props.visible !== false;
  const dwellRaw = props.dwellDurationMs;
  const dwellDurationMs =
    typeof dwellRaw === 'number'
      ? dwellRaw
      : typeof dwellRaw === 'string' && dwellRaw.length > 0
        ? Number(dwellRaw)
        : 0;

  const hint = useMemo(
    () => `「${label}」 · motion-float · 全屏居中浮层`,
    [label],
  );

  return (
    <ShowcasePreviewSplitHost testID={testID}>
      <ShowcasePreviewSplitUpper>
        <View style={styles.cardStage}>
          <EgStatusCard
            mode={mode}
            label={label}
            visible={visible}
            overlay={false}
            dwellDurationMs={dwellDurationMs}
            testID={testID ?? 'feedback-status-card'}
            accessibilityLabel="Status Card"
          />
        </View>
      </ShowcasePreviewSplitUpper>
      <ShowcasePreviewLaunchBlock
        title="打开交互"
        hint={hint}
        onPress={() => router.push({ pathname: '/(components)/status-card-demo' })}
      />
    </ShowcasePreviewSplitHost>
  );
}

const styles = StyleSheet.create({
  cardStage: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
});