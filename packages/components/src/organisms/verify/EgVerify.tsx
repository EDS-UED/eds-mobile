import { EdsSemanticAnima } from '@eds/mobile-animations';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { initialWindowMetrics, useSafeAreaInsets } from 'react-native-safe-area-context';

import { EgLink } from '../../molecules/button/link/EgLink.js';
import { EgComboActionButton } from '../../molecules/button/combo-action-button/EgComboActionButton.js';
import { EgDecorButton } from '../../molecules/button/decor-button/EgDecorButton.js';
import type { EgFieldInputRef } from '../../molecules/_shared/props.js';
import { EgInput } from '../../molecules/input/input/EgInput.js';
import { EgInputCode } from '../../molecules/input/input-code/EgInputCode.js';
import type { EgInputCodeState } from '../../molecules/input/input-code/EgInputCode.types.js';
import { EgButton } from '../../molecules/button/button/EgButton.js';
import { EgToast } from '../../molecules/feedback/toast/EgToast.js';
import { EdsSansText } from '../../shared/EdsSansText.js';
import {
  presetBodyLargeHeavy,
  presetBodyMedium,
  presetBodyMediumStrong,
  presetBodySmallStrong,
  presetHeadline,
} from '../../shared/typographyStyles.js';
import { cloneSpringConfig } from '../../shared/slideMotion.js';
import { resolveColor } from '../../shared/resolveColor.js';
import { getThemeColors, mobileTheme } from '../../theme/index.js';
import { useEgPageChromeInsetTop } from '../../templates/_shared/egPageChromeInset.js';
import {
  egVerifyInputGapAfterSecondary,
  EG_VERIFY_PAGE_INPUT_GAP_AFTER_SECONDARY,
  EG_VERIFY_PAGE_INPUT_ERROR_GAP,
  EG_VERIFY_PAGE_HEADLINE_HORIZONTAL_PADDING,
  EG_VERIFY_PAGE_MAX_CONTENT_WIDTH,
  egVerifyPageContentPaddingTop,
  egVerifyPageContentTopInsetProfile,
  egVerifyPageLayoutHeight,
  egVerifyScreenHeight,
} from './egVerifyPageChrome.js';
import { useEgPageMotionSettled } from '../../shared/motion/useEgPageMotionSettled.js';
import {
  EG_VERIFY_FORMAT_ERROR_TEXT,
  egVerifyContainsEmoji,
  egVerifyLockWarningToastMessage,
} from './egVerifyFailure.js';
import type { EgToastVariant } from '../../molecules/feedback/toast/EgToast.types.js';
import { egVerifyUsesCodeField, egVerifyUsesOtpCells } from './egVerifyInputMode.js';
import { getEgVerifyTypePreset } from './egVerifyPresets.js';
import { EgVerifySymbolRing } from './EgVerifySymbolRing.js';
import type { EgVerifyProps } from './EgVerify.types.js';

const offsetSpring = cloneSpringConfig(EdsSemanticAnima('offset').springConfig);
const pageContentPaddingHorizontal = mobileTheme.spacing['spacing-7'] as number;
const pageFooterBottomMin = mobileTheme.spacing['spacing-5'] as number;
const pageFooterDockGap = mobileTheme.spacing['spacing-2'] as number;

function isInputLocked(state: EgVerifyProps['state']): boolean {
  return state === 'verifying' || state === 'success' || state === 'locked';
}

const EG_VERIFY_LOCK_TITLE = '已锁定';
const EG_VERIFY_LOCK_VERIFICATION =
  '验证超限，交易已被锁定。请在锁定期限结束后重新尝试';
const EG_VERIFY_LOCK_COUNTDOWN_SECONDS = 11 * 3600 + 59 * 60 + 32;

/** 锁定倒计时数字格边长 · `spacing-14` / `scale-14`（56px）。 */
const EG_VERIFY_LOCK_COUNTDOWN_CELL_SIZE = mobileTheme.spacing['spacing-14'] as number;

function resolveEgInputCodeState(
  verifyState: EgVerifyProps['state'],
  hasFailure: boolean,
): EgInputCodeState {
  if (verifyState === 'verifying') return 'verifying';
  if (verifyState === 'success') return 'success';
  if (verifyState === 'error' || hasFailure) return 'error';
  return 'idle';
}

function formatLockParts(totalSeconds: number): [string, string, string] {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return [pad(hours), pad(minutes), pad(seconds)];
}

export function EgVerify({
  type = 'trade-password',
  state = 'idle',
  value,
  defaultValue = '',
  onChangeText,
  title,
  verification,
  failureCount,
  passwordErrorText = '密码有误，请重试',
  forgotPasswordLabel = '忘记密码？',
  confirmLabel = '确定',
  cancelLabel = '取消',
  placeholder = '请输入',
  codeLength = 6,
  countdownSeconds = 60,
  onResend,
  resendLabel = '重发',
  switchLabel,
  showSwitch,
  onConfirm,
  onCancel,
  onForgot,
  onSwitch,
  onRetry,
  lockCountdownSeconds = EG_VERIFY_LOCK_COUNTDOWN_SECONDS,
  onLockedConfirm,
  otpCellCaretBackgroundToken,
  otpCellPointerColorToken,
  mode = 'light',
  layout = 'page',
  autoFocus,
  testID = 'eg-verify',
  style,
}: EgVerifyProps) {
  const preset = getEgVerifyTypePreset(type);
  const colors = getThemeColors(mode);
  const insets = useSafeAreaInsets();
  /** 窗口安全区（不含栈 / Tab 在进页首帧多算的底边）。 */
  const safeTop = initialWindowMetrics?.insets.top ?? insets.top;
  const safeBottom = initialWindowMetrics?.insets.bottom ?? insets.bottom;
  const pageChromeInsetTop = useEgPageChromeInsetTop();
  const layoutHeight = egVerifyPageLayoutHeight(egVerifyScreenHeight(), safeTop, safeBottom);
  const reduceMotion = useReducedMotion();
  const emailResendEnabled = type === 'email' && preset.showCountdown;
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [inputFocused, setInputFocused] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [toastLabel, setToastLabel] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<EgToastVariant>('standard');
  const [resendCooldownLeft, setResendCooldownLeft] = useState<number | null>(
    emailResendEnabled && countdownSeconds != null ? countdownSeconds : null,
  );
  const [lockSecondsLeft, setLockSecondsLeft] = useState(lockCountdownSeconds);
  const resolvedValue = value ?? innerValue;
  const isLockedState = state === 'locked' || type === 'locked';
  const resolvedTitle = isLockedState ? EG_VERIFY_LOCK_TITLE : (title ?? preset.title);
  const resolvedVerification = isLockedState
    ? EG_VERIFY_LOCK_VERIFICATION
    : (verification ?? preset.verification);
  const resolvedSwitchLabel = switchLabel ?? preset.switchLabel;
  const inputLocked = isInputLocked(state);
  const showPassword = preset.showPasswordInput;
  const showCode = preset.showCodeInput;
  const showSwitchRow = showSwitch ?? preset.showSwitch;
  const showForgot = showPassword && !isLockedState;
  const otpCells = showCode && egVerifyUsesOtpCells(type);
  const codeField = showCode && egVerifyUsesCodeField(type);
  const codeInlineFailureText = localError;
  const passwordInlineFailureText =
    localError ?? (state === 'error' && showPassword ? passwordErrorText : null);
  const codeInputError = state === 'error' || localError != null;
  const confirmDisabled = state !== 'success';
  const confirmBusy = state === 'verifying';
  const pageLayout = layout === 'page';
  const contentTopProfile = egVerifyPageContentTopInsetProfile(type, state);
  const resolvedAutoFocus = autoFocus ?? pageLayout;
  const pageMotionSettled = useEgPageMotionSettled();
  const fieldInputRef = useRef<EgFieldInputRef | null>(null);
  const prevVerifyStateRef = useRef(state);
  const embeddedConfirmDisabled = confirmDisabled || inputLocked || confirmBusy;

  const clearCodeValue = useCallback(() => {
    if (value === undefined) {
      setInnerValue('');
    }
    onChangeText?.('');
  }, [onChangeText, value]);

  useEffect(() => {
    const enteredError = state === 'error' && prevVerifyStateRef.current !== 'error';
    prevVerifyStateRef.current = state;
    if (enteredError && showCode) {
      clearCodeValue();
    }
    if (enteredError && failureCount != null && failureCount > 0) {
      const lockToast = egVerifyLockWarningToastMessage(failureCount);
      if (lockToast) {
        setToastVariant('danger');
        setToastLabel(lockToast);
      }
    }
  }, [clearCodeValue, failureCount, showCode, state]);

  useEffect(() => {
    if (emailResendEnabled && countdownSeconds != null) {
      setResendCooldownLeft(countdownSeconds);
    } else {
      setResendCooldownLeft(null);
    }
  }, [countdownSeconds, emailResendEnabled, type]);

  useEffect(() => {
    if (!emailResendEnabled) return;
    const timer = setInterval(() => {
      setResendCooldownLeft((current) => {
        if (current == null || current <= 0) return 0;
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [emailResendEnabled]);

  const handleResend = useCallback(() => {
    onResend?.();
    if (countdownSeconds != null) {
      setResendCooldownLeft(countdownSeconds);
    }
  }, [countdownSeconds, onResend]);

  useEffect(() => {
    if (!isLockedState) return;
    setLockSecondsLeft(lockCountdownSeconds);
    const timer = setInterval(() => {
      setLockSecondsLeft((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isLockedState, lockCountdownSeconds]);

  useEffect(() => {
    if (otpCells) return;
    if (!pageLayout || !resolvedAutoFocus || !pageMotionSettled || inputLocked || isLockedState) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      fieldInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [inputLocked, isLockedState, otpCells, pageLayout, pageMotionSettled, resolvedAutoFocus]);

  const idleScreenPadSV = useSharedValue(
    egVerifyPageContentPaddingTop(
      layoutHeight,
      pageChromeInsetTop,
      safeTop,
      false,
      contentTopProfile,
    ),
  );
  const focusedScreenPadSV = useSharedValue(
    egVerifyPageContentPaddingTop(
      layoutHeight,
      pageChromeInsetTop,
      safeTop,
      true,
      contentTopProfile,
    ),
  );
  const topOffsetProgress = useSharedValue(inputFocused ? 1 : 0);

  useEffect(() => {
    idleScreenPadSV.value = egVerifyPageContentPaddingTop(
      layoutHeight,
      pageChromeInsetTop,
      safeTop,
      false,
      contentTopProfile,
    );
    focusedScreenPadSV.value = egVerifyPageContentPaddingTop(
      layoutHeight,
      pageChromeInsetTop,
      safeTop,
      true,
      contentTopProfile,
    );
  }, [
    contentTopProfile,
    focusedScreenPadSV,
    idleScreenPadSV,
    layoutHeight,
    pageChromeInsetTop,
    safeTop,
  ]);

  useEffect(() => {
    const target = inputFocused ? 1 : 0;
    topOffsetProgress.value = reduceMotion
      ? withTiming(target, { duration: 0 })
      : withSpring(target, offsetSpring);
  }, [inputFocused, reduceMotion, topOffsetProgress]);

  const pageScreenPadStyle = useAnimatedStyle(() => ({
    paddingTop:
      idleScreenPadSV.value +
      (focusedScreenPadSV.value - idleScreenPadSV.value) * topOffsetProgress.value,
  }));

  const handleInputFocus = useCallback(() => {
    if (pageLayout) {
      setInputFocused(true);
    }
  }, [pageLayout]);

  const handleInputBlur = useCallback(() => {
    if (pageLayout) {
      setInputFocused(false);
    }
  }, [pageLayout]);

  const inputFocusHandlers = pageLayout
    ? { onFocus: handleInputFocus, onBlur: handleInputBlur }
    : undefined;

  const handleRetry = useCallback(() => {
    if (showCode) {
      clearCodeValue();
    }
    onRetry?.();
  }, [clearCodeValue, onRetry, showCode]);

  const submitValue = useCallback(
    (text: string) => {
      if (confirmBusy || state === 'success') return;
      if (text.trim().length === 0) {
        setToastVariant('standard');
        setToastLabel(`${resolvedTitle}不能为空`);
        return;
      }
      if (egVerifyContainsEmoji(text)) {
        setLocalError(EG_VERIFY_FORMAT_ERROR_TEXT);
        return;
      }
      setLocalError(null);
      onConfirm?.(text);
    },
    [confirmBusy, onConfirm, resolvedTitle, state],
  );

  const handleChangeText = useCallback(
    (text: string) => {
      const next = showCode ? text.replace(/\D/g, '').slice(0, codeLength) : text;
      setLocalError(null);
      if (value === undefined) {
        setInnerValue(next);
      }
      onChangeText?.(next);
      if (codeField && next.length === codeLength && !inputLocked && !confirmBusy) {
        submitValue(next);
      }
    },
    [
      codeField,
      codeLength,
      confirmBusy,
      inputLocked,
      onChangeText,
      showCode,
      submitValue,
      value,
    ],
  );

  const fieldValueProps =
    value !== undefined ? ({ value: resolvedValue } as const) : ({ defaultValue } as const);

  const pageFooterPaddingBottom = Math.max(safeBottom, pageFooterBottomMin);
  const footerPaddingBottom = pageLayout
    ? pageFooterPaddingBottom
    : (mobileTheme.spacing['spacing-4'] as number) + insets.bottom;

  const pageConfirmButton = (onPress: () => void, buttonStyle?: ViewStyle) => (
    <EgDecorButton
      figmaType="primary"
      size="lg"
      label={confirmLabel}
      disabled={confirmBusy || inputLocked}
      onPress={onPress}
      mode={mode}
      style={buttonStyle}
    />
  );

  const pageForgotLink =
    pageLayout && showPassword && showForgot ? (
      <EgButton
        tone="subtle"
        figmaType="tertiary"
        size="lg"
        label={forgotPasswordLabel}
        mode={mode}
        onPress={onForgot}
        style={styles.footerForgotPress}
      />
    ) : null;

  const pageSwitchButton =
    pageLayout && showSwitchRow && !isLockedState ? (
      <EgButton
        tone="subtle"
        figmaType="tertiary"
        size="lg"
        label={resolvedSwitchLabel ?? '切换验证方式'}
        mode={mode}
        onPress={onSwitch}
        style={styles.footerForgotPress}
      />
    ) : null;

  const passwordActions = showPassword ? (
    pageLayout ? (
      pageConfirmButton(() => submitValue(resolvedValue), styles.footerAction)
    ) : (
      <EgComboActionButton
        layout="vertical"
        style={styles.comboActions}
        primary={{
          label: confirmLabel,
          disabled: embeddedConfirmDisabled,
          onPress: () => submitValue(resolvedValue),
          mode,
        }}
        secondary={{
          label: cancelLabel,
          disabled: inputLocked,
          onPress: onCancel,
          mode,
        }}
      />
    )
  ) : null;

  const inputBlockTop = pageLayout
    ? egVerifyInputGapAfterSecondary(inputFocused)
    : (mobileTheme.spacing['spacing-6'] as number);

  const inputBlock = (
    <>
      {showCode ? (
        <View style={[styles.codeBlock, { marginTop: inputBlockTop }]}>
          {otpCells ? (
            <EgInputCode
              mode={mode}
              state={resolveEgInputCodeState(state, codeInputError)}
              length={codeLength}
              value={resolvedValue}
              onChangeText={handleChangeText}
              onComplete={submitValue}
              caretCellBackgroundToken={otpCellCaretBackgroundToken}
              pointerColorToken={otpCellPointerColorToken}
              disabled={inputLocked}
              countdownRemainingSeconds={emailResendEnabled ? resendCooldownLeft : null}
              resendLabel={resendLabel}
              onResend={handleResend}
              autoFocus={
                resolvedAutoFocus &&
                !inputLocked &&
                (pageLayout ? pageMotionSettled : true)
              }
              style={styles.field}
              {...inputFocusHandlers}
            />
          ) : codeField ? (
            <EgInput
              size="xl"
              mode={mode}
              placeholder={placeholder}
              {...fieldValueProps}
              onChangeText={handleChangeText}
              disabled={inputLocked}
              showClear={!inputLocked}
              keyboardType="number-pad"
              autoFocus={!pageLayout && resolvedAutoFocus && !inputLocked}
              inputRef={pageLayout ? fieldInputRef : undefined}
              style={styles.field}
              {...inputFocusHandlers}
            />
          ) : null}
          {preset.showCountdown &&
          state === 'idle' &&
          countdownSeconds != null &&
          codeField ? (
            <Text
              style={[
                styles.countdown,
                styles.belowInputGap,
                { color: resolveColor(colors, 'text-base-tertiary') },
              ]}
            >
              {countdownSeconds}s
            </Text>
          ) : null}
          {state === 'error' && codeField ? (
            <EgLink
              size="sm"
              tone="subtle"
              label="重试"
              mode={mode}
              onPress={handleRetry}
              style={styles.retryLink}
            />
          ) : null}
          {codeInlineFailureText ? (
            <EdsSansText
              weight="500"
              style={[presetBodySmallStrong(), styles.errorLine, { color: resolveColor(colors, 'status-danger') }]}
            >
              {codeInlineFailureText}
            </EdsSansText>
          ) : null}
          {showSwitchRow && state === 'idle' && !pageLayout ? (
            <EgLink
              size="sm"
              tone="brand"
              label={resolvedSwitchLabel ?? '切换验证方式'}
              onPress={onSwitch}
              mode={mode}
              style={styles.forgotLink}
            />
          ) : null}
        </View>
      ) : null}

      {showPassword ? (
        <View style={[styles.passwordBlock, { marginTop: inputBlockTop }]}>
          <EgInput
            size="xl"
            mode={mode}
            placeholder={placeholder}
            {...fieldValueProps}
            onChangeText={handleChangeText}
            disabled={inputLocked}
            secureTextEntry
            showClear={!inputLocked && state !== 'verifying'}
            autoFocus={!pageLayout && resolvedAutoFocus && !inputLocked}
            inputRef={pageLayout ? fieldInputRef : undefined}
            testID={testID ? `${testID}-password-input` : 'eg-verify-password-input'}
            style={styles.field}
            {...inputFocusHandlers}
          />
          {showForgot && !pageLayout ? (
            <EgLink
              size="sm"
              tone="brand"
              label={forgotPasswordLabel}
              mode={mode}
              onPress={onForgot}
              style={styles.forgotLink}
            />
          ) : null}
          {passwordInlineFailureText ? (
            <EdsSansText
              weight="500"
              style={[
                presetBodyMediumStrong(),
                styles.errorLine,
                { color: resolveColor(colors, 'status-danger') },
              ]}
            >
              {passwordInlineFailureText}
            </EdsSansText>
          ) : null}
          {!pageLayout ? passwordActions : null}
        </View>
      ) : null}
    </>
  );

  const header = (
    <>
      <EgVerifySymbolRing
        state={isLockedState ? 'locked' : state}
        iconName={isLockedState ? 'eds-interface-lock-fill' : preset.symbolIcon}
        innerSurfaceToken={type === 'google' ? 'material-card-deep' : undefined}
        mode={mode}
      />
      <EdsSansText
        style={[
          pageLayout ? presetHeadline() : presetBodyLargeHeavy(),
          pageLayout ? styles.titlePage : styles.title,
          { color: resolveColor(colors, 'text-base-primary') },
        ]}
        weight="700"
      >
        {resolvedTitle}
      </EdsSansText>
      <EdsSansText
        style={[
          pageLayout ? presetBodyMedium() : presetBodyMediumStrong(),
          pageLayout ? styles.secondaryPage : styles.secondary,
          { color: resolveColor(colors, 'text-base-secondary') },
        ]}
        weight="400"
      >
        {resolvedVerification}
      </EdsSansText>
    </>
  );

  const lockParts = formatLockParts(lockSecondsLeft);
  const lockClock = isLockedState ? (
    <View style={styles.lockClock}>
      {lockParts.map((part, index) => (
        <View key={index} style={styles.lockClockSlot}>
          {index > 0 ? (
            <EdsSansText
              weight="600"
              style={[
                presetBodyLargeHeavy(),
                styles.lockColon,
                { color: resolveColor(colors, 'text-base-primary') },
              ]}
            >
              :
            </EdsSansText>
          ) : null}
          <View
            style={[
              styles.lockPill,
              { backgroundColor: resolveColor(colors, 'material-card-moderate') },
            ]}
          >
            <EdsSansText
              weight="600"
              style={[presetBodyLargeHeavy(), { color: resolveColor(colors, 'text-base-primary') }]}
            >
              {part}
            </EdsSansText>
          </View>
        </View>
      ))}
    </View>
  ) : null;

  const pageToast = pageLayout ? (
    <EgToast
      overlay
      variant={toastVariant}
      visible={toastLabel != null}
      label={toastLabel ?? ''}
      mode={mode}
      onDwellEnd={() => setToastLabel(null)}
    />
  ) : null;

  if (pageLayout) {
    return (
      <>
        <Animated.View style={[styles.pageHost, pageScreenPadStyle]} collapsable={false}>
          <Pressable style={styles.pageDismissKeyboard} onPress={Keyboard.dismiss}>
            <View
              testID={testID}
              style={[styles.rootPage, { paddingBottom: footerPaddingBottom }, style]}
              accessibilityRole="none"
              collapsable={false}
            >
              <View style={styles.bodyPage}>
                {header}
                {isLockedState ? lockClock : inputBlock}
              </View>
              <View style={styles.footerPage}>
                {isLockedState ? (
                  pageConfirmButton(
                    () => (onLockedConfirm ?? (() => onConfirm?.(resolvedValue)))(),
                    styles.footerAction,
                  )
                ) : (
                  <>
                    {pageSwitchButton}
                    {pageForgotLink}
                    {passwordActions}
                  </>
                )}
              </View>
            </View>
          </Pressable>
        </Animated.View>
        {pageToast}
      </>
    );
  }

  return (
    <View testID={testID} style={[styles.rootEmbedded, style]} accessibilityRole="none">
      {header}
      {isLockedState ? lockClock : inputBlock}
    </View>
  );
}

const styles = StyleSheet.create({
  pageHost: {
    flex: 1,
    width: '100%',
    alignSelf: 'stretch',
  },
  pageDismissKeyboard: {
    flex: 1,
    width: '100%',
    alignSelf: 'stretch',
  },
  rootPage: {
    flex: 1,
    width: '100%',
    maxWidth: EG_VERIFY_PAGE_MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: pageContentPaddingHorizontal,
  },
  bodyPage: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  footerPage: {
    width: '100%',
    alignSelf: 'stretch',
    flexShrink: 0,
    alignItems: 'stretch',
    gap: pageFooterDockGap,
  },
  footerForgotPress: {
    alignSelf: 'stretch',
    width: '100%',
  },
  rootEmbedded: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    paddingHorizontal: mobileTheme.spacing['spacing-6'] as number,
    paddingBottom: mobileTheme.spacing['spacing-4'] as number,
  },
  title: {
    marginTop: mobileTheme.spacing['spacing-7'] as number,
    paddingHorizontal: EG_VERIFY_PAGE_HEADLINE_HORIZONTAL_PADDING,
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  titlePage: {
    marginTop: mobileTheme.spacing['spacing-7'] as number,
    paddingHorizontal: EG_VERIFY_PAGE_HEADLINE_HORIZONTAL_PADDING,
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  secondary: {
    marginTop: mobileTheme.spacing['spacing-2'] as number,
    paddingHorizontal: EG_VERIFY_PAGE_HEADLINE_HORIZONTAL_PADDING,
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  secondaryPage: {
    marginTop: mobileTheme.spacing['spacing-2'] as number,
    paddingHorizontal: EG_VERIFY_PAGE_HEADLINE_HORIZONTAL_PADDING,
    textAlign: 'center',
    alignSelf: 'stretch',
  },
  codeBlock: {
    alignSelf: 'stretch',
  },
  passwordBlock: {
    alignSelf: 'stretch',
  },
  belowInputGap: {
    marginTop: EG_VERIFY_PAGE_INPUT_ERROR_GAP,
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
    marginTop: EG_VERIFY_PAGE_INPUT_ERROR_GAP,
  },
  forgotLink: {
    alignSelf: 'flex-start',
    marginTop: EG_VERIFY_PAGE_INPUT_ERROR_GAP,
  },
  errorLine: {
    alignSelf: 'stretch',
    marginTop: EG_VERIFY_PAGE_INPUT_ERROR_GAP,
    textAlign: 'left',
  },
  lockClock: {
    marginTop: EG_VERIFY_PAGE_INPUT_GAP_AFTER_SECONDARY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockClockSlot: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lockColon: {
    marginHorizontal: mobileTheme.spacing['spacing-2'] as number,
  },
  lockPill: {
    width: EG_VERIFY_LOCK_COUNTDOWN_CELL_SIZE,
    height: EG_VERIFY_LOCK_COUNTDOWN_CELL_SIZE,
    borderRadius: mobileTheme.spacing['radius-sm'] as number,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  comboActions: {
    marginTop: mobileTheme.spacing['spacing-4'] as number,
  },
  footerAction: {
    alignSelf: 'stretch',
  },
});
