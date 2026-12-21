import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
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
  if (focused) return 'entering';
  if (pressed) return 'tap';
  return event;
}

function isDocPreview(event: FieldEvent): boolean {
  return event !== 'default' && event !== 'disable';
}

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
  const [innerValue, setInnerValue] = useState(defaultValue ?? '');
  const nativeInputRef = useRef<{ focus?: () => void; blur?: () => void } | null>(null);
  const keyboardVisibleRef = useRef(false);
  const resolvedEvent = resolveEvent(kind, disabled, focused, pressed, event);
  const resolvedKind = kind === 'textarea' || multiline ? 'textarea' : kind;
  const currentValue = value ?? innerValue;
  const frozen = isDocPreview(event);
  const clearEnabled = showClear ?? kind === 'input';

  const dropdownText =
    resolvedEvent === 'echo'
      ? (echoValue ?? currentValue ?? placeholder)
      : (currentValue || placeholder);

  const visual = createFieldStyles({
    kind: resolvedKind,
    size,
    mode,
    event: resolvedEvent,
    disabled,
    pressed,
    focused,
    multiline: resolvedKind === 'textarea',
    showBackground,
  });

  const showInlineClear =
    clearEnabled &&
    kind === 'input' &&
    !disabled &&
    (resolvedEvent === 'entering' || resolvedEvent === 'done');

  const docDisplayText =
    frozen && !currentValue && (resolvedEvent === 'entering' || resolvedEvent === 'done')
      ? placeholder
      : currentValue;

  const handleChangeText = (text: string) => {
    if (value === undefined) setInnerValue(text);
    onChangeText?.(text);
  };

  const handleClear = () => {
    if (value === undefined) setInnerValue('');
    onChangeText?.('');
    onClear?.();
  };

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
      if (value === undefined) {
        setInnerValue(next);
      }
      onChangeText?.(next);
      requestAnimationFrame(() => nativeInputRef.current?.focus?.());
    })();
  }, [disabled, frozen, keyboardType, onChangeText, onPaste, value]);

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

  const focusNativeInput = () => {
    if (disabled || frozen || kind !== 'input') return;
    const input = nativeInputRef.current;
    if (!input) return;
    /** 键盘已收但 TextInput 仍占 first responder 时，单次 `focus()` 不会弹键盘。 */
    if (!keyboardVisibleRef.current) {
      input.blur?.();
    }
    input.focus?.();
  };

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
      <TextInput
        ref={(instance: { focus?: () => void; blur?: () => void } | null) => {
          nativeInputRef.current = instance;
          if (!inputRef) return;
          inputRef.current = instance?.focus
            ? ({
                focus: () => instance.focus?.(),
                blur: () => instance.blur?.(),
              } satisfies EgFieldInputRef)
            : null;
        }}
        style={[
          resolvedKind === 'textarea'
            ? visual.input
            : singleLineFieldEntryStyle(visual.input),
          showInlineClear ? styles.inputWithClear : null,
        ]}
        value={value ?? innerValue}
        placeholder={placeholder}
        placeholderTextColor={visual.placeholderColor}
        editable={!disabled}
        secureTextEntry={secureTextEntry}
        multiline={resolvedKind === 'textarea'}
        autoFocus={autoFocus}
        onChangeText={handleChangeText}
        onPressIn={() => {
          focusNativeInput();
        }}
        onFocus={() => {
          setFocused(true);
          onFocus?.();
        }}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        accessibilityLabel={accessibilityLabel}
        {...(keyboardType != null ? ({ keyboardType } as object) : null)}
        {...(inputAccessoryViewID != null ? ({ inputAccessoryViewID } as object) : null)}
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
