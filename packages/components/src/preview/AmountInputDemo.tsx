import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EgEdsAnimaAmountInput } from '../shared/motion/EgEdsAnimaAmountInput.js';
import { EgEdsAnimaPress } from '../shared/motion/EgEdsAnimaPress.js';
import { presetHeadline } from '../shared/typographyStyles.js';
import { getThemeColors, mobileTheme, type ThemeMode } from '../theme/index.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'] as const;
const MAX_INTEGER_DIGITS = 16;

export type AmountInputDemoKind = 'crypto' | 'fiat';

/** 加密货币：`xxx` 无单位 · 小数 8 位；法币：`US$xxx` · 小数 2 位。 */
const AMOUNT_KIND = {
  crypto: { prefix: '', maxFractionDigits: 8 },
  fiat: { prefix: 'US$', maxFractionDigits: 2 },
} as const;
const KEY_HEIGHT = mobileTheme.spacing['spacing-14'] as number;

function formatAmount(raw: string): string {
  const [integer, fraction] = raw.split('.');
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

/** 返回 `null` = 超出位数限制，拒绝输入。 */
function applyKey(raw: string, key: (typeof KEYS)[number], maxFractionDigits: number): string | null {
  if (key === 'del') return raw.length <= 1 ? '0' : raw.slice(0, -1);
  const [integer, fraction] = raw.split('.');
  if (key === '.') return fraction === undefined ? `${raw}.` : raw;
  if (fraction !== undefined) return fraction.length >= maxFractionDigits ? null : raw + key;
  if (integer === '0') return key;
  return integer.length >= MAX_INTEGER_DIGITS ? null : raw + key;
}

/**
 * motion-amount-input · EdsSemanticAnima('amount-input')
 * 数字键盘输入金额 · EgEdsAnimaAmountInput 逐字符落入 / 掉出 / 滚动 / 让位；`fitWidth` 宽度不足自动缩小字号；
 * 整数 16 位 · 小数按 `kind`（加密货币 8 位 / 法币 2 位），超限左右晃动 + 震动。
 */
export function AmountInputDemo({
  mode,
  fitWidth = true,
  kind = 'crypto',
}: {
  mode: ThemeMode;
  fitWidth?: boolean;
  kind?: AmountInputDemoKind;
}) {
  const colors = getThemeColors(mode);
  const { prefix, maxFractionDigits } = AMOUNT_KIND[kind];
  const [raw, setRaw] = useState('0');
  const [shakeSignal, setShakeSignal] = useState(0);
  useEffect(() => setRaw('0'), [kind]);
  const onKey = (key: (typeof KEYS)[number]) => {
    const next = applyKey(raw, key, maxFractionDigits);
    if (next === null) setShakeSignal((n) => n + 1);
    else setRaw(next);
  };
  const keyText = { ...presetHeadline(), color: colors['text-base-primary'] as string };

  return (
    <View style={styles.root}>
      <EgEdsAnimaAmountInput
        value={prefix + formatAmount(raw)}
        mode={mode}
        fitWidth={fitWidth}
        shakeSignal={shakeSignal}
        style={styles.amount}
      />
      <View style={styles.keypad}>
        {KEYS.map((key) => (
          <View key={key} style={styles.keyCell}>
            <EgEdsAnimaPress
              accessibilityRole="button"
              accessibilityLabel={key === 'del' ? '删除' : key}
              onPress={() => onKey(key)}
              style={styles.key}
            >
              <Text style={keyText}>{key === 'del' ? '⌫' : key}</Text>
            </EgEdsAnimaPress>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    alignSelf: 'stretch',
    gap: mobileTheme.spacing['spacing-6'] as number,
    paddingVertical: mobileTheme.spacing['spacing-5'] as number,
  },
  amount: {
    alignSelf: 'stretch',
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  keyCell: {
    width: '33.333%',
  },
  key: {
    alignSelf: 'stretch',
    height: KEY_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
