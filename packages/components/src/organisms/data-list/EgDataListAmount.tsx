import { StyleSheet, View, type ViewStyle } from 'react-native';

import { EgDataListPrimaryText } from './EgDataListPrimaryText.js';
import type { EgDataListPrimaryTextProps } from './EgDataListPrimaryText.js';

export type EgDataListAmountProps = Pick<
  EgDataListPrimaryTextProps,
  'children' | 'mode' | 'weight' | 'style' | 'testID' | 'accessibilityLabel' | 'numberOfLines' | 'ellipsizeMode'
>;

/** Data list 主文本行尾金额 · 与 {@link EgDataListPrimaryRow} 同行 · 样式同 {@link EgDataListPrimaryText}。 */
export function EgDataListAmount({
  children,
  mode = 'light',
  weight = 'heavy',
  testID,
  accessibilityLabel,
  style,
  numberOfLines = 1,
  ellipsizeMode,
}: EgDataListAmountProps) {
  return (
    <View style={styles.rowAlign}>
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
  rowAlign: {
    alignSelf: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  } satisfies ViewStyle,
  amountText: {
    flexShrink: 0,
    textAlign: 'right',
  },
});