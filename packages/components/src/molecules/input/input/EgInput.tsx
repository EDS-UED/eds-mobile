import { useCallback, useMemo, useState } from 'react';
import { Keyboard } from 'react-native';

import { EgFieldBase } from '../_shared/EgFieldBase.js';
import {
  EgInputControlHost,
  resolveEgInputAccessoryNativeId,
} from './egInputControlHost.js';
import type { FieldEvent } from '../../../shared/types.js';
import type { EgInputProps } from './EgInput.types.js';

export type { EgInputProps } from './EgInput.types.js';

function egInputIsDocPreview(event?: FieldEvent): boolean {
  return Boolean(event && event !== 'default' && event !== 'disable');
}

export function EgInput(props: EgInputProps) {
  const {
    inputControl = true,
    disabled = false,
    event = 'default',
    value,
    defaultValue,
    placeholder = 'Input',
    onChangeText,
    onFocus,
    onBlur,
    testID,
    inputAccessoryViewID,
    size,
    mode,
    ...rest
  } = props;

  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(defaultValue ?? '');
  const enableControl = inputControl !== false && !disabled && !egInputIsDocPreview(event);
  const controlOptions = typeof inputControl === 'object' ? inputControl : {};
  const accessoryNativeId = useMemo(
    () => inputAccessoryViewID ?? resolveEgInputAccessoryNativeId(testID ?? 'input-input'),
    [inputAccessoryViewID, testID],
  );

  const handleChangeText = useCallback(
    (text: string) => {
      if (value === undefined) {
        setDraft(text);
      }
      onChangeText?.(text);
    },
    [onChangeText, value],
  );

  const dismissKeyboard = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  const field = (
    <EgFieldBase
      {...rest}
      kind="input"
      size={size ?? 'xl'}
      mode={mode}
      event={event}
      disabled={disabled}
      value={value}
      defaultValue={defaultValue}
      placeholder={placeholder}
      onChangeText={handleChangeText}
      testID={testID ?? 'input-input'}
      onFocus={() => {
        setFocused(true);
        onFocus?.();
      }}
      onBlur={() => {
        setFocused(false);
        onBlur?.();
      }}
      inputAccessoryViewID={
        enableControl ? accessoryNativeId : inputAccessoryViewID
      }
    />
  );

  if (!enableControl) {
    return field;
  }

  const control = {
    ...controlOptions,
    showValueText: controlOptions.showValueText ?? true,
    valueText: controlOptions.valueText ?? placeholder,
  };

  return (
    <EgInputControlHost
      mode={mode}
      focused={focused}
      accessoryNativeId={accessoryNativeId}
      valueText={control.valueText ?? placeholder}
      control={control}
      onDismiss={dismissKeyboard}
    >
      {field}
    </EgInputControlHost>
  );
}