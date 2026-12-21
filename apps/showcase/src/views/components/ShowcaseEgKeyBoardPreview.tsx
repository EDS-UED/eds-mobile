import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { buildKeyBoardDemoParams } from '@/data/components/keyboardDemoParams';
import { keyboardCustomizeDefaults } from '@/data/components/keyboardCustomizeModel';
import { ShowcaseCardRow } from '@/views/shared/ShowcaseCardRow';
import { showcaseTheme } from '@/views/shared/showcaseTheme';

function resolveKeyBoardPreviewHint(props: Record<string, unknown>): string {
  const submitLabel =
    typeof props.submitLabel === 'string' && props.submitLabel.length > 0
      ? props.submitLabel
      : String(keyboardCustomizeDefaults.submitLabel);
  const bits = ['数字'];
  bits.push(props.showSubmit === false ? '无按钮' : `「${submitLabel}」`);
  if (props.showDecimal === false) {
    bits.push('无小数点');
  }
  if (props.disabled === true) {
    bits.push('禁用');
  }
  bits.push('全屏演示');
  return bits.join(' · ');
}

/** EgKeyBoard 详情 — 与 EgVerify 同构：预览区卡片点按进入全屏演示。 */
export function ShowcaseEgKeyBoardPreview(props: Record<string, unknown>) {
  const hint = useMemo(() => resolveKeyBoardPreviewHint(props), [props]);

  const openDemo = () => {
    router.push({
      pathname: '/(components)/keyboard-demo',
      params: buildKeyBoardDemoParams(props),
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
    width: '100%',
    gap: showcaseTheme.layout.cardGap,
  },
});
