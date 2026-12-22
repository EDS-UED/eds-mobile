import { useCallback } from 'react';
import { Text, type TextStyle, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { EgSymbol } from '../../atoms/_shared/symbol/EgSymbol.js';
import { edsFontStyle } from '../../shared/fontFamily.js';
import { EgEdsAnimaPress } from '../../shared/motion/EgEdsAnimaPress.js';
import { resolveColor } from '../../shared/resolveColor.js';
import type { ThemeMode } from '../../theme/index.js';
import { getThemeColors } from '../../theme/index.js';
import { useEgKeyBoardDeleteRepeat } from './useEgKeyBoardDeleteRepeat.js';

const AnimatedText = Animated.createAnimatedComponent(Text);

/** 数字键点按 · 按下放大回弹 lg。 */
export const EG_KEYBOARD_KEY_PRESS = {
  pressScaleDirection: 'up',
  pressIntensity: 'lg',
} as const;

const FLASH_TO_SECONDARY_MS = 90;
const FLASH_TO_PRIMARY_MS = 160;

/** 点击后短暂落到 `text-base-secondary`（60%）再回到 primary — 用不透明度近似。 */
function useKeyPressOpacityFlash() {
  const opacity = useSharedValue(1);

  const animatedOpacityStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const triggerFlash = useCallback(() => {
    opacity.value = 1;
    opacity.value = withSequence(
      withTiming(0.6, { duration: FLASH_TO_SECONDARY_MS }),
      withTiming(1, { duration: FLASH_TO_PRIMARY_MS }),
    );
  }, [opacity]);

  return { animatedOpacityStyle, triggerFlash };
}

function resolveKeyLabelColor(mode: ThemeMode, disabled: boolean): string {
  const colors = getThemeColors(mode);
  return resolveColor(colors, disabled ? 'status-disable-base' : 'text-base-primary');
}

type EgKeyBoardTextKeyProps = {
  mode: ThemeMode;
  disabled: boolean;
  label: string;
  typography: TextStyle;
  /** 返回 `false` 时不触发色闪 / 触觉副作用。 */
  onPress: () => boolean;
  onTapSideEffects?: () => void;
  accessibilityLabel: string;
  testID: string;
  keyStyle: ViewStyle;
};

export function EgKeyBoardTextKey({
  mode,
  disabled,
  label,
  typography,
  onPress,
  onTapSideEffects,
  accessibilityLabel,
  testID,
  keyStyle,
}: EgKeyBoardTextKeyProps) {
  const labelColor = resolveKeyLabelColor(mode, disabled);
  const { animatedOpacityStyle, triggerFlash } = useKeyPressOpacityFlash();

  const handlePress = useCallback(() => {
    if (!onPress()) {
      return;
    }
    onTapSideEffects?.();
    triggerFlash();
  }, [onPress, onTapSideEffects, triggerFlash]);

  return (
    <EgEdsAnimaPress
      disabled={disabled}
      onPress={handlePress}
      {...EG_KEYBOARD_KEY_PRESS}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={keyStyle}
    >
      <AnimatedText style={[typography, edsFontStyle('500'), { color: labelColor }, animatedOpacityStyle]}>
        {label}
      </AnimatedText>
    </EgEdsAnimaPress>
  );
}

type EgKeyBoardDeleteKeyProps = {
  mode: ThemeMode;
  disabled: boolean;
  /** 返回 `false` 时不触发色闪 / 触觉副作用。 */
  onPress: () => boolean;
  onTapSideEffects?: () => void;
  testID: string;
  keyStyle: ViewStyle;
};

export function EgKeyBoardDeleteKey({
  mode,
  disabled,
  onPress,
  onTapSideEffects,
  testID,
  keyStyle,
}: EgKeyBoardDeleteKeyProps) {
  const { animatedOpacityStyle, triggerFlash } = useKeyPressOpacityFlash();
  const { startHold, endHold } = useEgKeyBoardDeleteRepeat(onPress);

  const handlePress = useCallback(() => {
    if (!onPress()) {
      return;
    }
    onTapSideEffects?.();
    triggerFlash();
  }, [onPress, onTapSideEffects, triggerFlash]);

  return (
    <EgEdsAnimaPress
      disabled={disabled}
      onPress={handlePress}
      onPressIn={disabled ? undefined : startHold}
      onPressOut={disabled ? undefined : endHold}
      pressOnQuickTapOnly
      {...EG_KEYBOARD_KEY_PRESS}
      accessibilityRole="button"
      accessibilityLabel="删除"
      testID={testID}
      style={keyStyle}
    >
      <Animated.View style={animatedOpacityStyle}>
        <EgSymbol
          name="eds-arrow-left-ios"
          size="md"
          mode={mode}
          strokeColorToken={disabled ? 'status-disable-base' : 'text-base-primary'}
          strokeScaleToken="stroke-xl"
        />
      </Animated.View>
    </EgEdsAnimaPress>
  );
}