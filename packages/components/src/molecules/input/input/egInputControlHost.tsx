import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Keyboard,
  Platform,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EdsSemanticAnima } from '@eds/mobile-animations';
import {
  EgInputControl,
  EgInputControlAccessoryMount,
  EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID,
  EG_INPUT_CONTROL_KEYBOARD_GAP,
  EG_INPUT_CONTROL_KEYBOARD_HORIZONTAL,
} from '../../button/link/input-control/index.js';
import type { EgInputControlProps } from '../../button/link/input-control/EgInputControl.types.js';
import { mobileTheme } from '../../../theme/index.js';
import type { ThemeMode } from '../../../theme/index.js';
export type EgInputControlHostOptions = Omit<EgInputControlProps, 'mode' | 'docked' | 'valueText'> & {
  valueText?: string;
  /** 在 {@link EgInputControlScope} 内默认 `true`；`false` 时该字段仍单独挂条。 */
  shared?: boolean;
};

type EgInputControlHostProps = {
  mode?: ThemeMode;
  focused: boolean;
  accessoryNativeId: string;
  valueText: string;
  control: EgInputControlHostOptions;
  onDismiss: () => void;
  onHoldFocus?: () => void;
  onReleaseFocus?: () => void;
  children: ReactNode;
};

const restEdge = mobileTheme.spacing['spacing-5'] as number;
const offsetSpring = EdsSemanticAnima('offset').springConfig;

/** {@link EgInput} — 聚焦时接键盘附加 {@link EgInputControl}（iOS accessory · Android 贴键盘条）。 */
export function EgInputControlHost({
  mode = 'light',
  focused,
  accessoryNativeId,
  valueText,
  control,
  onDismiss,
  onHoldFocus,
  onReleaseFocus,
  children,
}: EgInputControlHostProps) {
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [iosAccessoryParked, setIosAccessoryParked] = useState(false);
  const translateY = useSharedValue(0);
  const idleBottom = Math.max(insets.bottom, restEdge);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (event) => {
      if (Platform.OS === 'android') {
        setKeyboardHeight(event.endCoordinates.height);
      } else {
        setIosAccessoryParked(false);
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      if (Platform.OS === 'android') {
        setKeyboardHeight(0);
      } else {
        setIosAccessoryParked(true);
      }
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const shift = useMemo(() => {
    if (!focused || keyboardHeight <= 0) {
      return 0;
    }
    return idleBottom - keyboardHeight - EG_INPUT_CONTROL_KEYBOARD_GAP;
  }, [focused, idleBottom, keyboardHeight]);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    translateY.value = focused && keyboardHeight > 0 ? withSpring(shift, offsetSpring) : 0;
  }, [focused, keyboardHeight, shift, translateY]);

  const dockStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const controlBar = useMemo(
    () => (
      <EgInputControl
        docked
        mode={mode}
        valueText={valueText}
        showValueText={control.showValueText ?? false}
        showNavigation={control.showNavigation ?? true}
        previousDisabled={control.previousDisabled ?? true}
        nextDisabled={control.nextDisabled ?? true}
        doneDisabled={control.doneDisabled}
        onPressPrevious={control.onPressPrevious}
        onPressNext={control.onPressNext}
        onPressDone={control.onPressDone ?? onDismiss}
        trailing={control.trailing}
        showTrailing={control.showTrailing}
        testID={control.testID ?? 'input-control'}
        style={styles.chromeReset}
        previewBackdrop={control.previewBackdrop}
      />
    ),
    [
      control.doneDisabled,
      control.nextDisabled,
      control.onPressDone,
      control.onPressNext,
      control.onPressPrevious,
      control.previewBackdrop,
      control.previousDisabled,
      control.showNavigation,
      control.showTrailing,
      control.showValueText,
      control.testID,
      control.trailing,
      mode,
      onDismiss,
      valueText,
    ],
  );

  /** iOS 须常驻挂载，`inputAccessoryViewID` 聚焦才能关联（勿等 `focused` 首帧再挂）。 */
  const showIosAccessory = Platform.OS === 'ios';
  const showAndroidDock = Platform.OS === 'android' && focused && keyboardHeight > 0;

  return (
    <View style={styles.host} collapsable={false}>
      {children}
      {showIosAccessory ? (
        <EgInputControlAccessoryMount
          nativeID={accessoryNativeId}
          parked={iosAccessoryParked}
          contentKey={[
            mode,
            valueText,
            control.showValueText ?? false,
            control.showNavigation ?? true,
            control.previousDisabled ?? true,
            control.nextDisabled ?? true,
            control.doneDisabled ?? false,
            control.showTrailing ?? true,
          ].join('|')}
          onHoldFocus={onHoldFocus}
          onReleaseFocus={onReleaseFocus}
        >
          {controlBar}
        </EgInputControlAccessoryMount>
      ) : null}
      {showAndroidDock ? (
        <Animated.View
          collapsable={false}
          pointerEvents="box-none"
          style={[
            styles.androidDock,
            {
              paddingBottom: idleBottom,
              paddingHorizontal: EG_INPUT_CONTROL_KEYBOARD_HORIZONTAL,
            },
            dockStyle,
          ]}
        >
          <View
            pointerEvents="auto"
            {...({
              onTouchStart: () => {
                onHoldFocus?.();
              },
              onTouchEnd: () => {
                onReleaseFocus?.();
              },
              onTouchCancel: () => {
                onReleaseFocus?.();
              },
            } as unknown as ViewProps)}
          >
            {controlBar}
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}

export function resolveEgInputAccessoryNativeId(testID?: string): string {
  const suffix = testID?.replace(/[^a-zA-Z0-9-_]/g, '-') ?? 'input';
  return `${EG_INPUT_CONTROL_ACCESSORY_NATIVE_ID}-${suffix}`;
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    width: '100%',
    overflow: 'visible',
  },
  androidDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
    overflow: 'visible',
  },
  chromeReset: {
    marginTop: 0,
    marginBottom: 0,
    marginRight: 0,
  },
});
