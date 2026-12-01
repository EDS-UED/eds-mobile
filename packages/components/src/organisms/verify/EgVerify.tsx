import { useState } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { EgLink } from '../../molecules/button/link/EgLink.js';
import { EgComboActionButton } from '../../molecules/button/combo-action-button/EgComboActionButton.js';
import { EgInput } from '../../molecules/input/input/EgInput.js';
import { EgBrandButton } from '../../molecules/button/brand-button/EgBrandButton.js';
import { EdsSansText } from '../../shared/EdsSansText.js';
import {
  presetBodyLargeHeavy,
  presetBodyMediumStrong,
} from '../../shared/typographyStyles.js';
import { resolveColor } from '../../shared/resolveColor.js';
import { getThemeColors, mobileTheme } from '../../theme/index.js';
import { getEgVerifyTypePreset } from './egVerifyPresets.js';
import { EgVerifySymbolRing } from './EgVerifySymbolRing.js';
import type { EgVerifyProps } from './EgVerify.types.js';

function isInputLocked(state: EgVerifyProps['state']): boolean {
  return state === 'verifying' || state === 'success';
}

export function EgVerify({
  type = 'trade-password',
  state = 'idle',
  value,
  defaultValue = '',
  onChangeText,
  title,
  verification,
  passwordErrorText = '密码有误，请重试',
  forgotPasswordLabel = '忘记密码？',
  confirmLabel = '确定',
  cancelLabel = '取消',
  placeholder = '请输入',
  codeLength = 6,
  countdownSeconds = 60,
  switchLabel,
  showSwitch,
  onConfirm,
  onCancel,
  onForgot,
  onSwitch,
  onRetry,
  mode = 'light',
  testID = 'eg-verify',
  style,
}: EgVerifyProps) {
  const preset = getEgVerifyTypePreset(type);
  const colors = getThemeColors(mode);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const resolvedValue = value ?? innerValue;
  const resolvedTitle = title ?? preset.title;
  const resolvedVerification = verification ?? preset.verification;
  const resolvedSwitchLabel = switchLabel ?? preset.switchLabel;
  const locked = isInputLocked(state);
  const showPassword = preset.showPasswordInput;
  const showCode = preset.showCodeInput;
  const showSwitchRow = showSwitch ?? preset.showSwitch;
  const showForgot = showPassword && state !== 'success';
  const showPasswordError = showPassword && state === 'error';
  const confirmDisabled = state !== 'success';

  const handleChangeText = (text: string) => {
    const next = showCode ? text.replace(/\D/g, '').slice(0, codeLength) : text;
    if (value === undefined) {
      setInnerValue(next);
    }
    onChangeText?.(next);
  };

  return (
    <View testID={testID} style={[styles.root, style]} accessibilityRole="none">
      <EgVerifySymbolRing state={state} iconName={preset.symbolIcon} mode={mode} />

      <EdsSansText
        style={[
          presetBodyLargeHeavy(),
          styles.title,
          { color: resolveColor(colors, 'text-base-primary') },
        ]}
        weight="700"
      >
        {resolvedTitle}
      </EdsSansText>

      <EdsSansText
        style={[
          presetBodyMediumStrong(),
          styles.secondary,
          { color: resolveColor(colors, 'text-base-secondary') },
        ]}
        weight="400"
      >
        {resolvedVerification}
      </EdsSansText>

      {showCode ? (
        <View style={styles.codeBlock}>
          <EgInput
            size="xl"
            mode={mode}
            placeholder={placeholder}
            value={resolvedValue}
            onChangeText={handleChangeText}
            disabled={locked}
            showClear={!locked}
            style={styles.field}
          />
          {preset.showCountdown && state === 'idle' && countdownSeconds != null ? (
            <Text style={[styles.countdown, { color: resolveColor(colors, 'text-base-tertiary') }]}>
              {countdownSeconds}s
            </Text>
          ) : null}
          {state === 'error' ? (
            <EgLink
              size="sm"
              tone="subtle"
              label="重试"
              mode={mode}
              onPress={onRetry}
              style={styles.retryLink}
            />
          ) : null}
          <EgBrandButton
            figmaType="primary"
            size="lg"
            label={confirmLabel}
            disabled={confirmDisabled}
            onPress={() => onConfirm?.(resolvedValue)}
            mode={mode}
            style={styles.codeConfirm}
          />
        </View>
      ) : null}

      {showPassword ? (
        <View style={styles.passwordBlock}>
          <EgInput
            size="xl"
            mode={mode}
            placeholder={placeholder}
            value={resolvedValue}
            onChangeText={handleChangeText}
            disabled={locked}
            secureTextEntry
            showClear={!locked && state !== 'verifying'}
            style={styles.field}
          />
          {showForgot ? (
            <EgLink
              size="sm"
              tone="brand"
              label={forgotPasswordLabel}
              mode={mode}
              onPress={onForgot}
              style={styles.forgotLink}
            />
          ) : null}
          {showPasswordError ? (
            <EdsSansText
              style={[styles.errorLine, { color: resolveColor(colors, 'status-danger') }]}
              weight="400"
            >
              {passwordErrorText}
            </EdsSansText>
          ) : null}
          <EgComboActionButton
            layout="vertical"
            style={styles.comboActions}
            primary={{
              label: confirmLabel,
              disabled: confirmDisabled || locked,
              onPress: () => onConfirm?.(resolvedValue),
              mode,
            }}
            secondary={{
              label: cancelLabel,
              disabled: locked,
              onPress: onCancel,
              mode,
            }}
          />
        </View>
      ) : null}

      {showSwitchRow && state === 'idle' ? (
        <EgLink
          size="sm"
          tone="brand"
          label={resolvedSwitchLabel ?? '切换验证方式'}
          onPress={onSwitch}
          mode={mode}
          style={styles.switchButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    paddingHorizontal: mobileTheme.spacing['spacing-6'] as number,
    paddingBottom: mobileTheme.spacing['spacing-4'] as number,
  },
  title: {
    marginTop: mobileTheme.spacing['spacing-4'] as number,
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  secondary: {
    marginTop: mobileTheme.spacing['spacing-1'] as number,
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  codeBlock: {
    alignSelf: 'stretch',
    marginTop: mobileTheme.spacing['spacing-6'] as number,
    gap: mobileTheme.spacing['spacing-2'] as number,
  },
  passwordBlock: {
    alignSelf: 'stretch',
    marginTop: mobileTheme.spacing['spacing-6'] as number,
    gap: mobileTheme.spacing['spacing-2'] as number,
  },
  field: {
    alignSelf: 'stretch',
  },
  countdown: {
    textAlign: 'center',
    fontSize: mobileTheme.typography.base['size-body-small'] as number,
  },
  retryLink: {
    alignSelf: 'center',
  },
  forgotLink: {
    alignSelf: 'flex-start',
  },
  errorLine: {
    fontSize: mobileTheme.typography.base['size-body-small'] as number,
    lineHeight: mobileTheme.typography.base['line-body-small'] as number,
  },
  comboActions: {
    marginTop: mobileTheme.spacing['spacing-4'] as number,
  },
  switchButton: {
    marginTop: mobileTheme.spacing['spacing-4'] as number,
    alignSelf: 'center',
  },
  codeConfirm: {
    marginTop: mobileTheme.spacing['spacing-4'] as number,
    alignSelf: 'stretch',
  },
});