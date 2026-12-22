import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { triggerGlassPressHaptic } from '../../atoms/glass/glassPressHaptic.js';
import { EgButton } from '../../molecules/button/button/EgButton.js';
import { resolveColor } from '../../shared/resolveColor.js';
import { presetDisplay } from '../../shared/typographyStyles.js';
import { getThemeColors } from '../../theme/index.js';
import { EgKeyBoardDeleteKey, EgKeyBoardTextKey } from './egKeyBoardKeys.js';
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
  pressHapticEnabled = true,
  disabled = false,
  testID = 'keyboard',
  style,
}: EgKeyBoardProps) {
  const colors = getThemeColors(mode);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const currentValue = value ?? innerValue;
  const valueRef = useRef(currentValue);
  valueRef.current = currentValue;
  const keyType = presetDisplay();

  void type;

  const fireKeyHaptic = useCallback(() => {
    if (!pressHapticEnabled || disabled) {
      return;
    }
    triggerGlassPressHaptic();
  }, [disabled, pressHapticEnabled]);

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
    (digit: string): boolean => {
      if (disabled) {
        return false;
      }
      commit(appendNumberKey(currentValue, digit, showDecimal));
      return true;
    },
    [commit, currentValue, disabled, showDecimal],
  );

  const handleDecimal = useCallback((): boolean => {
    if (disabled || !showDecimal) {
      return false;
    }
    const next = appendNumberKey(currentValue, '.', true);
    if (next === currentValue) {
      return false;
    }
    commit(next);
    return true;
  }, [commit, currentValue, disabled, showDecimal]);

  const handleDelete = useCallback((): boolean => {
    if (disabled) {
      return false;
    }
    const cur = valueRef.current;
    if (cur.length === 0) {
      return false;
    }
    const next = cur.slice(0, -1);
    valueRef.current = next;
    commit(next);
    return true;
  }, [commit, disabled]);

  const handleSubmit = useCallback(() => {
    if (disabled || submitDisabled) {
      return;
    }
    fireKeyHaptic();
    onSubmit?.();
  }, [disabled, fireKeyHaptic, onSubmit, submitDisabled]);

  const rows = NUMBER_ROWS;

  return (
    <View
      testID={testID}
      style={[
        styles.host,
        {
          paddingHorizontal: EG_KEYBOARD_PAD_H,
          paddingBottom: EG_KEYBOARD_PAD_BOTTOM,
          backgroundColor: resolveColor(colors, 'material-hide'),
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
                    <EgKeyBoardTextKey
                      mode={mode}
                      disabled={disabled}
                      label="."
                      typography={keyType}
                      onPress={handleDecimal}
                      onTapSideEffects={fireKeyHaptic}
                      accessibilityLabel="小数点"
                      testID={`${testID}-decimal`}
                      keyStyle={styles.key}
                    />
                  </View>
                );
              }
              if (kind === 'delete') {
                return (
                  <View key="delete" style={styles.keyCell}>
                    <EgKeyBoardDeleteKey
                      mode={mode}
                      disabled={disabled}
                      onPress={handleDelete}
                      onTapSideEffects={fireKeyHaptic}
                      testID={`${testID}-delete`}
                      keyStyle={styles.key}
                    />
                  </View>
                );
              }
              return (
                <View key={digit} style={styles.keyCell}>
                  <EgKeyBoardTextKey
                    mode={mode}
                    disabled={disabled}
                    label={digit}
                    typography={keyType}
                    onPress={() => handleDigit(digit)}
                    onTapSideEffects={fireKeyHaptic}
                    accessibilityLabel={digit}
                    testID={`${testID}-key-${digit}`}
                    keyStyle={styles.key}
                  />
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
          onPress={handleSubmit}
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