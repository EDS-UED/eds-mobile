import type { ThemeMode } from '@eds/mobile-components';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { buildVerifyDemoParams } from '@/data/components/verifyDemoParams';
import {
  verifyCustomizeControls,
  verifyCustomizeDefaults,
} from '@/data/components/verifyCustomizeModel';
import { ShowcaseCardRow } from '@/views/shared/ShowcaseCardRow';
import { showcaseTheme } from '@/views/shared/showcaseTheme';

type ShowcaseVerifyPreviewProps = Record<string, unknown> & {
  mode?: ThemeMode;
};

function resolveVerifyPreviewHint(props: Record<string, unknown>): string {
  const type = String(props.type ?? verifyCustomizeDefaults.type);
  const state = String(props.state ?? verifyCustomizeDefaults.state);
  const typeControl = verifyCustomizeControls.find((control) => control.key === 'type');
  const stateControl = verifyCustomizeControls.find((control) => control.key === 'state');
  const typeLabel =
    typeControl?.kind === 'select'
      ? typeControl.options.find((option) => option.value === type)?.label ?? type
      : type;
  const stateLabel =
    stateControl?.kind === 'select'
      ? stateControl.options.find((option) => option.value === state)?.label ?? state
      : state;
  return `${typeLabel} · ${stateLabel} · EgPage 全屏演示`;
}

/** EgVerify 详情 — 与 EgSheets 同构：预览区卡片点按进入演示。 */
export function ShowcaseVerifyPreview(props: ShowcaseVerifyPreviewProps) {
  const hint = useMemo(() => resolveVerifyPreviewHint(props), [props]);

  const openDemo = () => {
    router.push({
      pathname: '/(components)/verify-demo',
      params: buildVerifyDemoParams(props),
    });
  };

  return (
    <View style={styles.host} testID={typeof props.testID === 'string' ? props.testID : undefined}>
      <ShowcaseCardRow title="预览" hint={hint} onPress={openDemo} />
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    gap: showcaseTheme.layout.cardGap,
  },
});