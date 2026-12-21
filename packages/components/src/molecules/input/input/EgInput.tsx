import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

import {
  allocEgInputControlScopeOrder,
  useEgInputControlScope,
} from '../../button/link/input-control/EgInputControlScope.js';
import { EgFieldBase } from '../_shared/EgFieldBase.js';
import type { EgFieldInputRef } from '../../_shared/props.js';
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
    inputRef: inputRefProp,
    size,
    mode,
    ...rest
  } = props;

  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(defaultValue ?? '');
  const controlScope = useEgInputControlScope();
  const enableControl = inputControl !== false && !disabled && !egInputIsDocPreview(event);
  const controlOptions = typeof inputControl === 'object' ? inputControl : {};
  const controlScopeDisabled =
    typeof inputControl === 'object' && inputControl.shared === false;
  const useSharedControl =
    enableControl && controlScope != null && !controlScopeDisabled && inputAccessoryViewID == null;
  const instanceId = useId().replace(/:/g, '');
  const fieldKey = testID ?? instanceId;
  const scopeOrderRef = useRef<number | null>(null);
  if (scopeOrderRef.current === null) {
    scopeOrderRef.current = allocEgInputControlScopeOrder();
  }
  const localInputRef = useRef<EgFieldInputRef | null>(null);
  const iosAccessoryViewId = useMemo(() => {
    if (inputAccessoryViewID != null) {
      return inputAccessoryViewID;
    }
    if (!enableControl) {
      return undefined;
    }
    if (useSharedControl) {
      return controlScope!.accessoryNativeId;
    }
    return resolveEgInputAccessoryNativeId(`${testID ?? 'input-input'}-${instanceId}`);
  }, [
    controlScope,
    enableControl,
    inputAccessoryViewID,
    instanceId,
    testID,
    useSharedControl,
  ]);

  useEffect(() => {
    if (!useSharedControl || !controlScope) {
      return;
    }
    const focusRef = inputRefProp ?? localInputRef;
    return controlScope.registerField(fieldKey, {
      order: scopeOrderRef.current!,
      placeholder,
      ref: focusRef,
    });
  }, [controlScope, fieldKey, inputRefProp, placeholder, useSharedControl]);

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
      inputRef={inputRefProp ?? localInputRef}
      onFocus={() => {
        setFocused(true);
        if (useSharedControl) {
          controlScope?.notifyFieldFocused(fieldKey);
        }
        onFocus?.();
      }}
      onBlur={() => {
        setFocused(false);
        onBlur?.();
      }}
      inputAccessoryViewID={
        Platform.OS === 'ios' && iosAccessoryViewId != null ? iosAccessoryViewId : undefined
      }
    />
  );

  if (!enableControl || useSharedControl) {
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
      accessoryNativeId={iosAccessoryViewId ?? resolveEgInputAccessoryNativeId(testID ?? 'input-input')}
      valueText={control.valueText ?? placeholder}
      control={control}
      onDismiss={dismissKeyboard}
    >
      {field}
    </EgInputControlHost>
  );
}