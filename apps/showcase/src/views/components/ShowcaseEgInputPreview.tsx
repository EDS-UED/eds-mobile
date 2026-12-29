import { EgInput, type ThemeMode } from '@eds/mobile-components';
import { StyleSheet, View } from 'react-native';

const FIELD_EVENTS = ['default', 'entering', 'done', 'tap', 'disable'] as const;

function resolveFieldEvent(raw: unknown): (typeof FIELD_EVENTS)[number] {
  const value = typeof raw === 'string' ? raw : 'default';
  return (FIELD_EVENTS as readonly string[]).includes(value)
    ? (value as (typeof FIELD_EVENTS)[number])
    : 'default';
}

/** EgInput 详情 — 仅字段；`EgInputControl` 聚焦时由组件内挂载。 */
export function ShowcaseEgInputPreview(props: Record<string, unknown>) {
  const mode: ThemeMode = props.mode === 'dark' ? 'dark' : 'light';
  const testID = typeof props.testID === 'string' ? props.testID : undefined;
  const size =
    props.size === 'lg' || props.size === 'md' || props.size === 'sm' || props.size === 'xs'
      ? props.size
      : 'xl';
  const rawEvent = resolveFieldEvent(props.event);
  const placeholder = typeof props.placeholder === 'string' ? props.placeholder : 'Input';
  const disabled = props.disabled === true || rawEvent === 'disable';
  const event = rawEvent === 'disable' ? 'default' : rawEvent;
  const showPaste = props.showPaste === true;
  const showUnit = props.showUnit === true;
  const showMax = props.showMax === true;
  const unit = typeof props.unit === 'string' ? props.unit : 'Unit';
  const inputControlEnabled = props.inputControl !== false;
  const shape = props.shape === 'square' ? 'square' : 'round';

  return (
    <View style={styles.fieldHost} testID={testID}>
      <EgInput
        mode={mode}
        size={size}
        event={event}
        placeholder={placeholder}
        disabled={disabled}
        showPaste={showPaste}
        showUnit={showUnit}
        showMax={showMax}
        unit={unit}
        inputControl={inputControlEnabled}
        shape={shape}
        style={styles.fieldChromeReset}
        testID={testID ?? 'input-input'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fieldHost: {
    alignSelf: 'stretch',
    width: '100%',
  },
  fieldChromeReset: {
    marginTop: 0,
    marginBottom: 0,
    marginRight: 0,
  },
});