import { useCallback, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { EgEdsAnimaPress } from '../../shared/motion/EgEdsAnimaPress.js';
import { triggerGlassPressHaptic } from './glassPressHaptic.js';
import type { GlassInteractionProps } from './types.js';

/** 玻璃控件点按 — 复用 `EgEdsAnimaPress`（glass recipe · 跟手至抬手）。 */
export function GlassInteraction({
  press = true,
  pressIntensity = 'sm',
  shimmer: _shimmer = true,
  lightResponse: _lightResponse = true,
  deformation: _deformation = true,
  haptic = true,
  disabled,
  onPress,
  onPressIn,
  onPressOut,
  testID,
  accessibilityLabel,
  style,
  pressDragStretch = false,
  children,
}: GlassInteractionProps) {
  const handlePressIn = useCallback(() => {
    if (haptic) {
      triggerGlassPressHaptic();
    }
    onPressIn?.();
  }, [haptic, onPressIn]);

  return (
    <EgEdsAnimaPress
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={onPressOut}
      style={StyleSheet.flatten(style) as StyleProp<ViewStyle>}
      pressRecipe="glass"
      pressIntensity={pressIntensity}
      pressScaleDirection="up"
      enablePressScale={press}
      retainPressUntilTouchEnd
      pressDragStretch={pressDragStretch}
    >
      {children as ReactNode}
    </EgEdsAnimaPress>
  );
}