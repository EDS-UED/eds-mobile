import { useCallback, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { EgEdsAnimaPress } from '../../shared/motion/EgEdsAnimaPress.js';
import {
  GlassRnPressLightProvider,
  useGlassRnPressLightController,
} from './glassRnPressLight.js';
import { triggerGlassPressHaptic } from './glassPressHaptic.js';
import { resolveEgGlassPressScale } from './egGlassPressScale.js';
import type { GlassInteractionProps } from './types.js';

/** 玻璃控件点按 — 复用 `EgEdsAnimaPress`（glass recipe · 跟手至抬手）。 */
export function GlassInteraction({
  press = true,
  pressScaleTier = 'sm',
  pressLightTier = 'high',
  shimmer: _shimmer = true,
  lightResponse = true,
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
  pressOnQuickTapOnly = false,
  retainPressUntilTouchEnd = true,
  children,
}: GlassInteractionProps) {
  const pressScale = resolveEgGlassPressScale(pressScaleTier);
  const rnLight = useGlassRnPressLightController(Boolean(press && lightResponse));

  const handlePressIn = useCallback(() => {
    rnLight.onPressIn();
    if (haptic) {
      triggerGlassPressHaptic();
    }
    onPressIn?.();
  }, [haptic, onPressIn, rnLight]);

  const handlePressOut = useCallback(() => {
    rnLight.onPressOut();
    onPressOut?.();
  }, [onPressOut, rnLight]);

  return (
    <GlassRnPressLightProvider pressLight={rnLight.pressLight} pressLightTier={pressLightTier}>
      <EgEdsAnimaPress
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        disabled={disabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={StyleSheet.flatten(style) as StyleProp<ViewStyle>}
        pressRecipe="glass"
        pressIntensity={pressScale.pressIntensity}
        pressScaleDirection="up"
        enablePressScale={press && pressScale.enabled}
        retainPressUntilTouchEnd={retainPressUntilTouchEnd}
        pressDragStretch={pressDragStretch}
        pressOnQuickTapOnly={pressOnQuickTapOnly}
      >
        {children as ReactNode}
      </EgEdsAnimaPress>
    </GlassRnPressLightProvider>
  );
}