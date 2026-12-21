import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EgSymbol } from '../../atoms/_shared/symbol/EgSymbol.js';
import { EgButton } from '../../molecules/button/button/EgButton.js';
import { EgEdsAnimaPress } from '../../shared/motion/EgEdsAnimaPress.js';
import { EdsSansText } from '../../shared/EdsSansText.js';
import { resolveColor } from '../../shared/resolveColor.js';
import { presetHeadline } from '../../shared/typographyStyles.js';
import { getThemeColors } from '../../theme/index.js';
import type { EgKeyBoardProps } from './EgKeyBoard.types.js';
import {
  EG_KEYBOARD_KEY_HEIGHT,
  EG_KEYBOARD_PAD_BOTTOM,
  EG_KEYBOARD_PAD_H,
  EG_KEYBOARD_SUBMIT_GAP,
} from './egKeyBoardMetrics.js';

const NUMBER_ROWS: ReadonlyArray<ReadonlyArray<'digit' | 'decimal' | 'delete' | 'empty'>> = [
  ['digit', 'digit', 'digit'],
  ['digit', 'digit', 'digit'],
  ['digit', 'digit', 'digit'],
  ['decimal', 'digit', 'delete'],
];

const NUMBER_DIGITS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', ''],
] as const;

function appendNumberKey(current: string, key: string, showDecimal: boolean): string {
  if (key === '.') {
    if (!showDecimal || current.includes('.')) {
      return current;
    }
    return current.length === 0 ? '0.' : `${current}.`;
  }
  if (current === '0' && key !== '.') {
    return key;
  }
  return `${current}${key}`;
}

/** 场景键盘 · 当前 `type="number"`：数字键 + 退格 + 底部主按钮。 */
export function EgKeyBoard({
  mode = 'light',
  type = 'number',
  value,
  defaultValue = '',
  onChangeText,
  showSubmit = true,
  submitLabel = '继续',
  submitDisabled = false,
  onSubmit,
  showDecimal = true,
  disabled = false,
  testID = 'keyboard',
  style,
}: EgKeyBoardProps) {
  const colors = getThemeColors(mode);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const currentValue = value ?? innerValue;
  const keyColor = resolveColor(colors, disabled ? 'status-disable-base' : 'text-base-primary');
  const keyType = presetHeadline();

  const commit = useCallback(
    (next: string) => {
      if (value === undefined) {
        setInnerValue(next);
      }
      onChangeText?.(next);
    },
    [onChangeText, value],
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (disabled) {
        return;
      }
      commit(appendNumberKey(currentValue, digit, showDecimal));
    },
    [commit, currentValue, disabled, showDecimal],
  );

  const handleDecimal = useCallback(() => {
    if (disabled || !showDecimal) {
      return;
    }
    commit(appendNumberKey(currentValue, '.', true));
  }, [commit, currentValue, disabled, showDecimal]);

  const handleDelete = useCallback(() => {
    if (disabled || currentValue.length === 0) {
      return;
    }
    commit(currentValue.slice(0, -1));
  }, [commit, currentValue, disabled]);

  const rows = NUMBER_ROWS;

  return (
    <View
      testID={testID}
      style={[
        styles.host,
        {
          paddingHorizontal: EG_KEYBOARD_PAD_H,
          paddingBottom: EG_KEYBOARD_PAD_BOTTOM,
          backgroundColor: resolveColor(colors, 'material-card-shallow'),
        },
        style,
      ]}
    >
      <View style={[styles.keys, showSubmit ? { marginBottom: EG_KEYBOARD_SUBMIT_GAP } : null]}>
        {rows.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.row}>
            {row.map((kind, colIndex) => {
              const digit = NUMBER_DIGITS[rowIndex]?.[colIndex] ?? '';
              if (kind === 'decimal' && !showDecimal) {
                return (
                  <View key={`empty-${colIndex}`} style={styles.keyCell}>
                    <View style={styles.key} />
                  </View>
                );
              }
              if (kind === 'decimal') {
                return (
                  <View key="decimal" style={styles.keyCell}>
                    <EgEdsAnimaPress
                      disabled={disabled}
                      onPress={handleDecimal}
                      pressScaleDirection="down"
                      pressIntensity="sm"
                      accessibilityRole="button"
                      accessibilityLabel="小数点"
                      testID={`${testID}-decimal`}
                      style={styles.key}
                    >
                      <EdsSansText weight="700" style={[keyType, { color: keyColor }]}>
                        .
                      </EdsSansText>
                    </EgEdsAnimaPress>
                  </View>
                );
              }
              if (kind === 'delete') {
                return (
                  <View key="delete" style={styles.keyCell}>
                    <EgEdsAnimaPress
                      disabled={disabled}
                      onPress={handleDelete}
                      pressScaleDirection="down"
                      pressIntensity="sm"
                      accessibilityRole="button"
                      accessibilityLabel="删除"
                      testID={`${testID}-delete`}
                      style={styles.key}
                    >
                      <EgSymbol
                        name="eds-arrow-left"
                        size="md"
                        mode={mode}
                        strokeColorToken={disabled ? 'status-disable-base' : 'text-base-primary'}
                      />
                    </EgEdsAnimaPress>
                  </View>
                );
              }
              return (
                <View key={digit} style={styles.keyCell}>
                  <EgEdsAnimaPress
                    disabled={disabled}
                    onPress={() => handleDigit(digit)}
                    pressScaleDirection="down"
                    pressIntensity="sm"
                    accessibilityRole="button"
                    accessibilityLabel={digit}
                    testID={`${testID}-key-${digit}`}
                    style={styles.key}
                  >
                    <EdsSansText weight="700" style={[keyType, { color: keyColor }]}>
                      {digit}
                    </EdsSansText>
                  </EgEdsAnimaPress>
                </View>
              );
            })}
          </View>
        ))}
      </View>
      {showSubmit ? (
        <EgButton
          tone="brand"
          size="xl"
          mode={mode}
          label={submitLabel}
          disabled={disabled || submitDisabled}
          onPress={onSubmit}
          testID={`${testID}-submit`}
          style={styles.submit}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    width: '100%',
  },
  keys: {
    alignSelf: 'stretch',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  /** 三列格 — 宽由格子承担；`EgEdsAnimaPress` 的 style 在内层，不能直接 `flex: 1`。 */
  keyCell: {
    flex: 1,
  },
  key: {
    alignSelf: 'stretch',
    height: EG_KEYBOARD_KEY_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submit: {
    alignSelf: 'stretch',
  },
});
