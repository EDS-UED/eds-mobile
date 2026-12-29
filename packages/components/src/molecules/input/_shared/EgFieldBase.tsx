import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import type { EgFieldInputRef, EgFieldKeyboardType } from '../../_shared/props.js';
import type { ControlSize, EgCommonProps, FieldEvent } from '../../../shared/types.js';
import type { ThemeMode } from '../../../theme/index.js';
import {
  FieldChevron,
  FieldInlineClear,
  FieldMaxAction,
  FieldPasteAction,
  FieldUnitLabel,
} from './FieldAffordances.js';
import { EgEdsAnimaFade } from '../../../shared/motion/EgEdsAnimaFade.js';
import { EgInputPointer } from './EgInputPointer.js';
import { readEdsClipboardString } from '../../../shared/readEdsClipboardString.js';
import { createFieldStyles, singleLineFieldEntryStyle, type FieldKind } from './fieldStyles.js';

function sanitizeFieldPasteText(text: string, keyboardType?: EgFieldKeyboardType): string {
  switch (keyboardType) {
    case 'number-pad':
    case 'phone-pad':
    case 'numeric':
      return text.replace(/\D/g, '');
    case 'decimal-pad':
      return text.replace(/[^\d.,]/g, '');
    default:
      return text;
  }
}

export type EgFieldBaseProps = EgCommonProps & {
  kind?: FieldKind;
  size?: ControlSize;
  event?: FieldEvent;
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  echoValue?: string;
  showClear?: boolean;
  showPaste?: boolean;
  pasteLabel?: string;
  showUnit?: boolean;
  showMax?: boolean;
  unit?: string;
  multiline?: boolean;
  onChangeText?: (text: string) => void;
  autoFocus?: boolean;
  inputRef?: import('../../_shared/props.js').EgFieldProps['inputRef'];
  onPress?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
  onPaste?: () => void;
  onMax?: () => void;
  leading?: ReactNode;
  trailing?: ReactNode;
  showChevron?: boolean;
  /** 容器浅底 · 默认 true；false → `material-hide`。 */
  showBackground?: boolean;
  /** 仅 Input · 默认圆形；`square` 用现有圆角。 */
  shape?: 'round' | 'square';
  secureTextEntry?: boolean;
  keyboardType?: EgFieldKeyboardType;
  inputAccessoryViewID?: string;
  style?: ViewStyle;
  mode?: ThemeMode;
};

function resolveEvent(
  kind: FieldKind,
  disabled: boolean,
  focused: boolean,
  pressed: boolean,
  event: FieldEvent,
): FieldEvent {
  if (disabled) return 'disable';
  if (kind === 'dropdown' || kind === 'menu') return event;
  if (event !== 'default') return event;
  if (focused) return 'entering';
  if (pressed) return 'tap';
  return event;
}

function isDocPreview(event: FieldEvent): boolean {
  return event !== 'default' && event !== 'disable';
}

/**
 * 带 `inputAccessoryViewID` 时，父级逐字 setState 不得传到 Fabric TextInput，
 * 否则 `updateProps` → `reloadInputViews`，键盘附加条会闪。
 */
type FieldNativeInputHandle = {
  focus?: () => void;
  blur?: () => void;
  clear?: () => void;
  setNativeProps?: (props: { text?: string }) => void;
};

function fieldInputStyleEqual(left: unknown, right: unknown): boolean {
  if (left === right) {
    return true;
  }
  if (left == null || right == null) {
    return left === right;
  }
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length && left.every((item, index) => fieldInputStyleEqual(item, right[index]))
    );
  }
  if (typeof left === 'object' && typeof right === 'object') {
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);
    if (leftKeys.length !== rightKeys.length) {
      return false;
    }
    return leftKeys.every(
      (key) =>
        (left as Record<string, unknown>)[key] === (right as Record<string, unknown>)[key],
    );
  }
  return false;
}

/**
 * 回调 / ref 换新不得传到 Fabric TextInput。处理函数走 ref，首帧那份即可。
 * `updateProps` 会 `reloadInputViews`，密码框上的系统 Passwords 条会跟着闪。
 */
type FieldAccessoryInputProps = TextInputProps & {
  inputAccessoryViewID?: string;
  keyboardType?: string;
  textContentType?: string;
  autoComplete?: string;
  autoCorrect?: boolean;
};

function fieldAccessoryTextInputPropsEqual(prev: object, next: object): boolean {
  const left = prev as FieldAccessoryInputProps;
  const right = next as FieldAccessoryInputProps;
  return (
    left.editable === right.editable &&
    left.secureTextEntry === right.secureTextEntry &&
    left.placeholder === right.placeholder &&
    left.placeholderTextColor === right.placeholderTextColor &&
    left.inputAccessoryViewID === right.inputAccessoryViewID &&
    left.keyboardType === right.keyboardType &&
    left.multiline === right.multiline &&
    left.autoFocus === right.autoFocus &&
    left.accessibilityLabel === right.accessibilityLabel &&
    left.value === right.value &&
    left.defaultValue === right.defaultValue &&
    left.textContentType === right.textContentType &&
    left.autoComplete === right.autoComplete &&
    left.autoCorrect === right.autoCorrect &&
    fieldInputStyleEqual(left.style, right.style)
  );
}

const FieldAccessoryTextInput = memo(
  forwardRef<FieldNativeInputHandle, TextInputProps>(function FieldAccessoryTextInput(props, ref) {
    return <TextInput {...props} ref={ref as never} />;
  }),
  fieldAccessoryTextInputPropsEqual,
);

export function EgFieldBase({
  kind = 'input',
  size = 'md',
  event = 'default',
  disabled = false,
  value,
  defaultValue,
  placeholder = kind === 'menu' ? 'Menu' : kind === 'dropdown' ? 'Select' : 'Input',
  echoValue,
  showClear,
  showPaste = false,
  pasteLabel = '粘贴',
  showUnit = false,
  showMax = false,
  unit = 'Unit',
  multiline = false,
  onChangeText,
  autoFocus = false,
  inputRef,
  onPress,
  onFocus,
  onBlur,
  onClear,
  onPaste,
  onMax,
  leading,
  trailing,
  showChevron = kind === 'dropdown' || kind === 'menu',
  showBackground = true,
  shape,
  secureTextEntry = false,
  keyboardType,
  inputAccessoryViewID,
  testID,
  mode = 'light',
  style,
  accessibilityLabel,
}: EgFieldBaseProps) {
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [innerValue, setInnerValue] = useState(defaultValue ?? value ?? '');
  const nativeInputRef = useRef<FieldNativeInputHandle | null>(null);
  const lastNativeTextRef = useRef(defaultValue ?? value ?? '');
  /** Fabric 无 `setNativeProps` 时，程序改字（清空 / 粘贴 / 受控 value）才回写 `value`。 */
  const [nativeOverride, setNativeOverride] = useState<string | null>(null);
  const keyboardVisibleRef = useRef(false);
  const resolvedEvent = resolveEvent(kind, disabled, focused, pressed, event);
  const resolvedKind = kind === 'textarea' || multiline ? 'textarea' : kind;
  const currentValue = value ?? innerValue;
  const frozen = isDocPreview(event);
  const clearEnabled = showClear ?? kind === 'input';
  /**
   * iOS Fabric：带 `inputAccessoryViewID` 的 TextInput 每次 props 更新都会
   * `reloadInputViews`，受控 `value` 逐字回写会让键盘附加条闪一下。
   */
  const accessoryAttached = inputAccessoryViewID != null;
  const accessoryDefaultValueRef = useRef(defaultValue ?? value ?? '');
  /** 带 accessory 时回调须稳定，否则父级（如 EgVerify 受控 value）逐字重绘会触发 Fabric `reloadInputViews`。 */
  const onChangeTextRef = useRef(onChangeText);
  onChangeTextRef.current = onChangeText;
  const onFocusRef = useRef(onFocus);
  onFocusRef.current = onFocus;
  const onBlurRef = useRef(onBlur);
  onBlurRef.current = onBlur;

  const dropdownText =
    resolvedEvent === 'echo'
      ? (echoValue ?? currentValue ?? placeholder)
      : (currentValue || placeholder);

  const visual = useMemo(
    () =>
      createFieldStyles({
        kind: resolvedKind,
        size,
        mode,
        event: resolvedEvent,
        disabled,
        pressed,
        focused,
        multiline: resolvedKind === 'textarea',
        showBackground,
        shape,
      }),
    [
      disabled,
      focused,
      mode,
      pressed,
      resolvedEvent,
      resolvedKind,
      shape,
      showBackground,
      size,
    ],
  );

  const showInlineClear =
    clearEnabled &&
    kind === 'input' &&
    !disabled &&
    (resolvedEvent === 'entering' || resolvedEvent === 'done');

  const docDisplayText =
    frozen && !currentValue && (resolvedEvent === 'entering' || resolvedEvent === 'done')
      ? placeholder
      : currentValue;

  const writeNativeText = useCallback((text: string) => {
    lastNativeTextRef.current = text;
    const input = nativeInputRef.current;
    if (text.length === 0 && typeof input?.clear === 'function') {
      input.clear();
      setNativeOverride(null);
      return;
    }
    if (typeof input?.setNativeProps === 'function') {
      input.setNativeProps({ text });
      return;
    }
    setNativeOverride(text);
  }, []);

  const handleChangeText = useCallback((text: string) => {
    lastNativeTextRef.current = text;
    setInnerValue(text);
    setNativeOverride((current) => (current == null ? current : text));
    onChangeTextRef.current?.(text);
  }, []);

  const handleClear = useCallback(() => {
    writeNativeText('');
    setInnerValue('');
    onChangeText?.('');
    onClear?.();
  }, [onChangeText, onClear, writeNativeText]);

  const handlePaste = useCallback(() => {
    if (disabled || frozen) return;
    if (onPaste) {
      onPaste();
      return;
    }
    void (async () => {
      const clip = await readEdsClipboardString();
      if (clip == null) return;
      const next = sanitizeFieldPasteText(clip, keyboardType);
      if (next.length === 0) return;
      writeNativeText(next);
      setInnerValue(next);
      onChangeText?.(next);
      requestAnimationFrame(() => nativeInputRef.current?.focus?.());
    })();
  }, [disabled, frozen, keyboardType, onChangeText, onPaste, writeNativeText]);

  const pasteEnabled = showPaste && !disabled && !frozen;

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      keyboardVisibleRef.current = true;
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      keyboardVisibleRef.current = false;
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!accessoryAttached || value === undefined) {
      return;
    }
    if (value === lastNativeTextRef.current) {
      return;
    }
    writeNativeText(value);
    setInnerValue(value);
  }, [accessoryAttached, value, writeNativeText]);

  const inputRefHolder = useRef(inputRef);
  inputRefHolder.current = inputRef;
  const assignInputRef = useCallback((instance: FieldNativeInputHandle | null) => {
    nativeInputRef.current = instance;
    const target = inputRefHolder.current;
    if (!target) return;
    target.current = instance?.focus
      ? ({
          focus: () => instance.focus?.(),
          blur: () => instance.blur?.(),
        } satisfies EgFieldInputRef)
      : null;
  }, []);

  const focusNativeInput = useCallback(() => {
    if (disabled || frozen || kind !== 'input') return;
    const input = nativeInputRef.current;
    if (!input) return;
    /** 键盘已收但 TextInput 仍占 first responder 时，单次 `focus()` 不会弹键盘。 */
    if (!keyboardVisibleRef.current) {
      input.blur?.();
    }
    input.focus?.();
  }, [disabled, frozen, kind]);

  const handleInputFocus = useCallback(() => {
    setFocused(true);
    onFocusRef.current?.();
  }, []);

  const handleInputBlur = useCallback(() => {
    setFocused(false);
    onBlurRef.current?.();
  }, []);

  const inputStyle = useMemo(
    () => [
      resolvedKind === 'textarea' ? visual.input : singleLineFieldEntryStyle(visual.input),
      clearEnabled && kind === 'input' ? styles.inputWithClear : null,
    ],
    [clearEnabled, kind, resolvedKind, visual.input],
  );

  const fieldText =
    kind === 'dropdown' || kind === 'menu' ? (
      <Text
        style={[
          visual.input,
          resolvedEvent === 'default' && !currentValue ? { color: visual.placeholderColor } : null,
          resolvedEvent === 'disable' ? { color: visual.placeholderColor } : null,
        ]}
      >
        {dropdownText}
      </Text>
    ) : frozen ? (
      <View style={styles.docTextRow}>
        {resolvedEvent === 'tap' ? <EgInputPointer mode={mode} /> : null}
        <EgEdsAnimaFade
          contentKey={
            resolvedEvent === 'default' || resolvedEvent === 'tap'
              ? `placeholder:${placeholder}`
              : `value:${docDisplayText}`
          }
          style={styles.docTextFade}
        >
          <Text
            style={[
              visual.input,
              styles.docText,
              resolvedEvent === 'default' || resolvedEvent === 'tap'
                ? { color: visual.placeholderColor, flex: 1 }
                : null,
            ]}
            numberOfLines={1}
          >
            {resolvedEvent === 'default' || resolvedEvent === 'tap' ? placeholder : docDisplayText}
          </Text>
        </EgEdsAnimaFade>
        {resolvedEvent === 'entering' ? <EgInputPointer mode={mode} /> : null}
      </View>
    ) : (
      <FieldAccessoryTextInput
        ref={assignInputRef}
        style={inputStyle}
        {...(accessoryAttached
          ? nativeOverride != null
            ? { value: nativeOverride }
            : { defaultValue: accessoryDefaultValueRef.current }
          : { value: value ?? innerValue })}
        placeholder={placeholder}
        placeholderTextColor={visual.placeholderColor}
        editable={!disabled}
        secureTextEntry={secureTextEntry}
        {...(secureTextEntry
          ? ({
              /**
               * iOS 把 `secureTextEntry` 当成登录密码并挂上 Passwords 条；
               * `none` 在当前系统仍会出条，`oneTimeCode` 才能去掉，避免逐字闪一下。
               */
              textContentType: 'oneTimeCode',
              autoComplete: 'off',
              autoCorrect: false,
            } as const)
          : null)}
        multiline={resolvedKind === 'textarea'}
        autoFocus={autoFocus}
        onChangeText={handleChangeText}
        onPressIn={focusNativeInput}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        accessibilityLabel={accessibilityLabel}
        {...(keyboardType != null ? ({ keyboardType } as object) : null)}
        {...(inputAccessoryViewID != null ? { inputAccessoryViewID } : null)}
      />
    );

  const shell = (
    <View style={[visual.container, style]} testID={testID} accessibilityLabel={accessibilityLabel}>
      {leading}
      {fieldText}
      {showInlineClear ? (
        <FieldInlineClear
          mode={mode}
          enabled={currentValue.length > 0}
          onPress={frozen ? undefined : handleClear}
        />
      ) : null}
      {showPaste ? (
        <FieldPasteAction
          mode={mode}
          label={pasteLabel}
          onPress={pasteEnabled ? handlePaste : undefined}
        />
      ) : null}
      {showUnit ? <FieldUnitLabel mode={mode} size={size} label={unit} /> : null}
      {showMax ? <FieldMaxAction mode={mode} onPress={onMax} /> : null}
      {trailing}
      {showChevron ? <FieldChevron mode={mode} disabled={disabled} /> : null}
    </View>
  );

  if (kind === 'dropdown' || onPress) {
    return (
      <Pressable
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        accessibilityRole="button"
        style={styles.pressableHost}
      >
        {shell}
      </Pressable>
    );
  }

  if (kind === 'input' && !frozen) {
    return (
      <Pressable
        disabled={disabled}
        onPress={focusNativeInput}
        style={styles.pressableHost}
        accessibilityRole="none"
        pointerEvents="box-none"
      >
        {shell}
      </Pressable>
    );
  }

  return shell;
}

const styles = StyleSheet.create({
  pressableHost: {
    width: '100%',
    alignSelf: 'stretch',
  },
  docTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    minWidth: 0,
    gap: 0,
  },
  docText: {
    flexShrink: 1,
    minWidth: 0,
  },
  docTextFade: {
    flex: 1,
    minWidth: 0,
  },
  inputWithClear: {
    flex: 1,
    minWidth: 0,
  },
});
