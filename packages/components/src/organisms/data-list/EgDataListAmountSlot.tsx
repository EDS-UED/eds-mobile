import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { mobileTheme } from '../../theme/index.js';

/** 文本列 ↔ 金额挂件 · `spacing-2`（8px）。 */
export const EG_DATA_LIST_AMOUNT_TEXT_GAP = mobileTheme.spacing['spacing-2'] as number;

export type EgDataListAmountSlotProps = {
  children: ReactNode;
  testID?: string;
};

/**
 * 金额挂件列 · 与文本列并列，相对整行内容区垂直居中；
 * 不与主文本同行，且与时间 / Tag / Message / Reddot 等挂件互斥。
 */
export function EgDataListAmountSlot({ children, testID }: EgDataListAmountSlotProps) {
  return (
    <View testID={testID} style={styles.slot}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    flexShrink: 0,
    alignSelf: 'stretch',
    justifyContent: 'center',
    marginLeft: EG_DATA_LIST_AMOUNT_TEXT_GAP,
  },
});