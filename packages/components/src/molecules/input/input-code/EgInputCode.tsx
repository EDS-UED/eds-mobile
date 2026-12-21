import { useCallback, useEffect, useRef, useState } from 'react';
import { readEdsClipboardString } from '../../../shared/readEdsClipboardString.js';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { EgLink } from '../../button/link/EgLink.js';
import { EdsSansText } from '../../../shared/EdsSansText.js';
import { resolveColor } from '../../../shared/resolveColor.js';
import { presetBodySmallStrong, presetHeadline } from '../../../shared/typographyStyles.js';
import { getThemeColors, mobileTheme } from '../../../theme/index.js';
import { EgInputPointer } from '../_shared/EgInputPointer.js';
import { triggerEgInputCodeErrorHaptic } from './egInputCodeErrorHaptic.js';
import {
  EG_INPUT_CODE_CELL_HEIGHT,
  EG_INPUT_CODE_DEFAULT_LENGTH,
  EG_INPUT_CODE_ACTION_DIVIDER_LENGTH,
  EG_INPUT_CODE_ACTION_DIVIDER_STROKE,
  EG_INPUT_CODE_ACTION_ROW_GAP,
  EG_INPUT_CODE_GAP,
  EG_INPUT_CODE_PASTE_TOP,
  egInputCodeCellRadiusStyle,
} from './egInputCodeMetrics.js';
import type { EgInputCodeProps } from './EgInputCode.types.js';

const shakeOffsetPx =
  (mobileTheme.motion.offset['offset-amount-input-shake'] as number | undefined) ??
  (mobileTheme.spacing['spacing-2'] as number);
const shakeStepMs = 45;

export function EgInputCode({
  state = 'idle',
  length = EG_INPUT_CODE_DEFAULT_LENGTH,
  value,
  defaultValue = '',
  onChangeText,
  onComplete,
  showPaste = true,
  pasteLabel = '粘贴',
  onPaste,
  countdownRemainingSeconds = null,
  resendLabel = '重发',
  onResend,
  disabled = false,
  caretCellBackgroundToken = 'material-brand-weaken',
  pointerColorToken = 'text-brand',
  autoFocus = false,
  onFocus,
  onBlur,
  errorHaptic = true,
  testID = 'input-code',
  mode = 'light',
  style,
  accessibilityLabel,
}: EgInputCodeProps) {
  const colors = getThemeColors(mode);
  const reduceMotion = useReducedMotion();
  const inputRef = useRef<null | { focus?: () => void }>(null);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const shakeX = useSharedValue(0);
  const prevStateRef = useRef(state);
  const digits = (value ?? innerValue).replace(/\D/g, '').slice(0, length);
  const readOnly = disabled || state === 'verifying' || state === 'success';
  const caretIndex = Math.min(digits.length, length - 1);
  const cellRadiusStyle = egInputCodeCellRadiusStyle();

  useEffect(() => {
    if (!autoFocus || readOnly) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus?.());
    return () => cancelAnimationFrame(frame);
  }, [autoFocus, readOnly]);

  useEffect(() => {
    const enteredError = state === 'error' && prevStateRef.current !== 'error';
    prevStateRef.current = state;

    if (state !== 'error') {
      shakeX.value = 0;
      return;
    }

    if (enteredError) {
      if (value === undefined) {
        setInnerValue('');
      }
      onChangeText?.('');
      if (errorHaptic) {
        triggerEgInputCodeErrorHaptic();
      }
      if (!readOnly) {
        requestAnimationFrame(() => inputRef.current?.focus?.());
      }
    }

    if (reduceMotion) {
      shakeX.value = 0;
      return;
    }

    if (!enteredError) {
      return;
    }

    const offset = shakeOffsetPx;
    shakeX.value = withSequence(
      withTiming(offset, { duration: shakeStepMs }),
      withTiming(-offset, { duration: shakeStepMs }),
      withTiming(offset, { duration: shakeStepMs }),
      withTiming(-offset, { duration: shakeStepMs }),
      withTiming(0, { duration: shakeStepMs }),
    );
  }, [errorHaptic, onChangeText, readOnly, reduceMotion, shakeX, state, value]);

  const shakeRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const commitDigits = useCallback(
    (next: string) => {
      if (value === undefined) {
        setInnerValue(next);
      }
      onChangeText?.(next);
      if (next.length === length) {
        onComplete?.(next);
      }
    },
    [length, onChangeText, onComplete, value],
  );

  const handleChangeText = (text: string) => {
    if (readOnly) return;
    commitDigits(text.replace(/\D/g, '').slice(0, length));
  };

  const focusInput = () => {
    if (readOnly) return;
    inputRef.current?.focus?.();
  };

  const pasteEnabled =
    showPaste && (state === 'idle' || state === 'error') && !disabled;

  const handlePaste = useCallback(() => {
    if (!pasteEnabled) return;
    if (onPaste) {
      onPaste();
      return;
    }
    void (async () => {
      const clip = await readEdsClipboardString();
      if (clip == null) return;
      const next = clip.replace(/\D/g, '').slice(0, length);
      if (next.length === 0) return;
      commitDigits(next);
      requestAnimationFrame(() => inputRef.current?.focus?.());
    })();
  }, [commitDigits, length, onPaste, pasteEnabled]);

  /** 失败后已清空并重新输入时恢复默认格样式（父级 `state` 仍可保持 `error`）。 */
  const visualState = state === 'error' && digits.length > 0 ? 'idle' : state;

  const textColorToken =
    visualState === 'verifying' ? 'text-base-secondary' : 'text-base-primary';

  const cells = Array.from({ length }, (_, index) => {
    const char = digits[index] ?? '';
    const isCaretCell =
      focused &&
      !readOnly &&
      index === caretIndex &&
      (visualState === 'idle' || visualState === 'error');
    const showPointer = isCaretCell && char.length === 0;
    const isError = visualState === 'error';

    let backgroundToken = 'material-card-moderate';
    if (isCaretCell) {
      backgroundToken = isError ? 'status-danger-weaken' : caretCellBackgroundToken;
    } else if (isError) {
      backgroundToken = 'status-danger-weaken';
    }

    return (
      <View
        key={index}
        style={[
          styles.cell,
          cellRadiusStyle,
          {
            backgroundColor: resolveColor(colors, backgroundToken),
          },
        ]}
      >
        {char ? (
          <EdsSansText
            weight="700"
            style={[presetHeadline(), { color: resolveColor(colors, textColorToken) }]}
          >
            {char}
          </EdsSansText>
        ) : showPointer ? (
          <EgInputPointer mode={mode} colorToken={pointerColorToken} />
        ) : null}
      </View>
    );
  });

  return (
    <View
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      style={[styles.root, style]}
    >
      <Animated.View style={[styles.rowHost, shakeRowStyle]}>
        <Pressable onPress={focusInput} style={styles.row} accessibilityRole="none">
          {cells}
          <TextInput
            ref={(instance) => {
              inputRef.current = instance;
            }}
            value={digits}
            onChangeText={handleChangeText}
            editable={!readOnly}
            style={styles.hiddenInput}
            onFocus={() => {
              setFocused(true);
              onFocus?.();
            }}
            onBlur={() => {
              setFocused(false);
              onBlur?.();
            }}
            {...({
              keyboardType: 'number-pad',
              maxLength: length,
              caretHidden: true,
              contextMenuHidden: true,
              accessibilityElementsHidden: true,
              importantForAccessibility: 'no-hide-descendants',
            } as object)}
          />
        </Pressable>
      </Animated.View>
      {showPaste || countdownRemainingSeconds != null ? (
        <View style={styles.actionRow}>
          {countdownRemainingSeconds != null ? (
            <>
              {countdownRemainingSeconds > 0 ? (
                <EdsSansText
                  weight="500"
                  style={[
                    presetBodySmallStrong(),
                    {
                      color: resolveColor(colors, 'text-base-tertiary'),
                      fontVariant:
                        Platform.OS === 'ios' ? (['tabular-nums'] as const) : undefined,
                    },
                  ]}
                >
                  {`${countdownRemainingSeconds}s`}
                </EdsSansText>
              ) : (
                <EgLink
                  size="md"
                  tone="brand"
                  label={resendLabel}
                  mode={mode}
                  disabled={disabled || state === 'verifying'}
                  onPress={disabled || state === 'verifying' ? undefined : onResend}
                />
              )}
              <View
                testID={testID ? `${testID}-action-divider` : 'eg-input-code-action-divider'}
                style={[
                  styles.actionDivider,
                  {
                    backgroundColor: resolveColor(colors, 'stroke-base-quaternary'),
                  },
                ]}
                accessibilityRole="none"
                importantForAccessibility="no"
              />
            </>
          ) : null}
          {showPaste ? (
            <EgLink
              size="md"
              tone="brand"
              label={pasteLabel}
              mode={mode}
              disabled={!pasteEnabled}
              onPress={pasteEnabled ? handlePaste : undefined}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    width: '100%',
    alignItems: 'stretch',
  },
  rowHost: {
    alignSelf: 'stretch',
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: EG_INPUT_CODE_GAP,
    alignSelf: 'stretch',
    width: '100%',
  },
  cell: {
    flex: 1,
    flexBasis: 0,
    height: EG_INPUT_CODE_CELL_HEIGHT,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: EG_INPUT_CODE_PASTE_TOP,
    gap: EG_INPUT_CODE_ACTION_ROW_GAP,
  },
  actionDivider: {
    width: EG_INPUT_CODE_ACTION_DIVIDER_STROKE,
    height: EG_INPUT_CODE_ACTION_DIVIDER_LENGTH,
    flexShrink: 0,
  },
});