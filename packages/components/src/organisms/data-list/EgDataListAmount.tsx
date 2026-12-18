import { StyleSheet, View, type ViewStyle } from 'react-native';

import { EgDataListPrimaryText } from './EgDataListPrimaryText.js';
import type { EgDataListPrimaryTextProps } from './EgDataListPrimaryText.js';

export type EgDataListAmountProps = Pick<
  EgDataListPrimaryTextProps,
  'children' | 'mode' | 'weight' | 'style' | 'testID' | 'accessibilityLabel' | 'numberOfLines' | 'ellipsizeMode'
>;

/** Data list 金额文案 · 放在 {@link EgDataListAmountSlot}（整行垂直居中）· 样式同 {@link EgDataListPrimaryText} · 业务拼接勿在货币符与数字间加空格（如 `$0`）。 */
export function EgDataListAmount({
  children,
  mode = 'light',
  weight = 'medium',
  testID,
  accessibilityLabel,
  style,
  numberOfLines = 1,
  ellipsizeMode,
}: EgDataListAmountProps) {
  return (
    <View style={styles.shell}>
      <EgDataListPrimaryText
        mode={mode}
        weight={weight}
        testID={testID ?? 'data-list-amount'}
        accessibilityLabel={accessibilityLabel}
        numberOfLines={numberOfLines}
        ellipsizeMode={ellipsizeMode}
        style={StyleSheet.flatten([styles.amountText, style])}
      >
        {children}
      </EgDataListPrimaryText>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flexShrink: 0,
    justifyContent: 'center',
  } satisfies ViewStyle,
  amountText: {
    flexShrink: 0,
    textAlign: 'right',
  },
});