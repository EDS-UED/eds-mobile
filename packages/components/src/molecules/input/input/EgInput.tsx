import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

import {
  allocEgInputControlScopeOrder,
  useEgInputControlScope,
} from '../../button/link/input-control/EgInputControlScope.js';
import { EgFieldBase } from '../_shared/EgFieldBase.js';
import type { EgFieldInputRef } from '../../_shared/props.js';
import {
  lockEgFieldFocusForDismiss,
  scheduleEgFieldFocus,
} from '../../button/link/input-control/scheduleEgFieldFocus.js';
import {
  EgInputControlHost,
  resolveEgInputAccessoryNativeId,
} from './egInputControlHost.js';
import type { FieldEvent } from '../../../shared/types.js';
import type { EgInputProps } from './EgInput.types.js';
import type { EgInputControlHostOptions } from './egInputControlHost.js';

export type { EgInputProps } from './EgInput.types.js';

function egInputIsDocPreview(event?: FieldEvent): boolean {
  return Boolean(event && event !== 'default' && event !== 'disable');
}

const EMPTY_INPUT_CONTROL: EgInputControlHostOptions = {};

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
    shape = 'square',
    ...rest
  } = props;

  const [focused, setFocused] = useState(false);
  const controlScope = useEgInputControlScope();
  const enableControl = inputControl !== false && !disabled && !egInputIsDocPreview(event);
  const controlOptions = typeof inputControl === 'object' ? inputControl : EMPTY_INPUT_CONTROL;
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
  const focusRef = inputRefProp ?? localInputRef;
  const iosAccessoryViewId = useMemo(() => {
    if (inputAccessoryViewID != null) {
      return inputAccessoryViewID;
    }
    if (!enableControl) {
      return undefined;
    }
    if (useSharedControl) {
      return controlScope!.accessoryNativeIdFor(fieldKey);
    }
    return resolveEgInputAccessoryNativeId(`${testID ?? 'input-input'}-${instanceId}`);
  }, [
    controlScope,
    enableControl,
    fieldKey,
    inputAccessoryViewID,
    instanceId,
    testID,
    useSharedControl,
  ]);

  useEffect(() => {
    if (!useSharedControl || !controlScope) {
      return;
    }
    return controlScope.registerField(fieldKey, {
      order: scopeOrderRef.current!,
      placeholder,
      ref: focusRef,
    });
  }, [controlScope, fieldKey, focusRef, placeholder, useSharedControl]);

  const handleChangeText = useCallback(
    (text: string) => {
      onChangeText?.(text);
    },
    [onChangeText],
  );

  /** 与 Input Control 演示一致：条体触摸时立刻保住当前输入焦点。 */
  const holdAccessoryFocus = useCallback(() => {
    scheduleEgFieldFocus(focusRef);
  }, [focusRef]);

  const dismissKeyboard = useCallback(() => {
    lockEgFieldFocusForDismiss();
    Keyboard.dismiss();
  }, []);

  const handleFieldFocus = useCallback(() => {
    setFocused(true);
    if (useSharedControl) {
      controlScope?.notifyFieldFocused(fieldKey);
    }
    onFocus?.();
  }, [controlScope, fieldKey, onFocus, useSharedControl]);

  const handleFieldBlur = useCallback(() => {
    setFocused(false);
    onBlur?.();
  }, [onBlur]);

  const control = useMemo(
    () => ({
      ...controlOptions,
      showValueText: controlOptions.showValueText ?? false,
      valueText: controlOptions.valueText ?? placeholder,
    }),
    [controlOptions, placeholder],
  );

  const field = (
    <EgFieldBase
      {...rest}
      kind="input"
      size={size ?? 'xl'}
      mode={mode}
      shape={shape}
      event={event}
      disabled={disabled}
      value={value}
      defaultValue={defaultValue}
      placeholder={placeholder}
      onChangeText={handleChangeText}
      testID={testID ?? 'input-input'}
      inputRef={focusRef}
      onFocus={handleFieldFocus}
      onBlur={handleFieldBlur}
      inputAccessoryViewID={
        Platform.OS === 'ios' && iosAccessoryViewId != null ? iosAccessoryViewId : undefined
      }
    />
  );

  if (!enableControl || useSharedControl) {
    return field;
  }

  return (
    <EgInputControlHost
      mode={mode}
      focused={focused}
      accessoryNativeId={iosAccessoryViewId ?? resolveEgInputAccessoryNativeId(testID ?? 'input-input')}
      valueText={control.valueText ?? placeholder}
      control={control}
      onDismiss={dismissKeyboard}
      onHoldFocus={holdAccessoryFocus}
    >
      {field}
    </EgInputControlHost>
  );
}