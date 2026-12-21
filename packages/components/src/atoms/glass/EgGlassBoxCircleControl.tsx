import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { EG_GLASS_BOX_CAPSULE, type EgGlassBoxPreset } from './egGlassBoxPresets.js';
import { EgGlass } from './EgGlass.js';
import { shouldUseEgGlassNativePressStack } from './glassBoxInteractive.js';
import { GlassControlShell } from './GlassControlShell.js';
import { GlassInteraction } from './GlassInteraction.js';
import { EG_GLASS_BOX } from './resolveGlassBox.js';
import type { EgGlassPressScaleTier } from './egGlassPressScale.js';
import type { ThemeMode } from '../../theme/index.js';
import { mobileTheme } from '../../theme/index.js';

const RADIUS_FULL = mobileTheme.spacing['radius-full'] as number;

export type EgGlassBoxCircleControlProps = {
  size: number;
  mode?: ThemeMode;
  /** 默认 {@link EG_GLASS_BOX_CAPSULE} · 仅 `glass-box` preset。 */
  preset?: EgGlassBoxPreset;
  disabled?: boolean;
  onPress?: () => void;
  testID?: string;
  accessibilityLabel?: string;
  children: ReactNode;
  previewBackdrop?: ReactNode;
  pressOnQuickTapOnly?: boolean;
  pressScaleTier?: EgGlassPressScaleTier;
};

/** `glass-box` 圆钮 · {@link EgGlass} + preset · 禁止 GlassSurface / 业务手搓档位。 */
export function EgGlassBoxCircleControl({
  size,
  mode = 'light',
  preset = EG_GLASS_BOX_CAPSULE,
  disabled,
  onPress,
  testID,
  accessibilityLabel,
  children,
  previewBackdrop,
  pressOnQuickTapOnly = false,
  pressScaleTier = 'sm',
}: EgGlassBoxCircleControlProps) {
  if (preset.box !== EG_GLASS_BOX) {
    throw new Error('[EDS] EgGlassBoxCircleControl requires glass-box preset');
  }

  const useNative = shouldUseEgGlassNativePressStack(EG_GLASS_BOX);
  const shellStyle = StyleSheet.flatten([
    styles.circleHit,
    { width: size, height: size, borderRadius: RADIUS_FULL },
    useNative ? styles.nativeShell : null,
  ]) as ViewStyle;

  if (useNative) {
    return (
      <GlassControlShell
        shape="circle"
        shellLayout="component"
        mode={mode}
        variant={preset.nativeLiquidGlassStyle === 'clear' ? 'clear' : 'regular'}
        disabled={disabled}
        onPress={onPress}
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        haptic
        pressScaleTier={pressScaleTier}
        pressOnQuickTapOnly={pressOnQuickTapOnly}
        style={shellStyle}
        contentStyle={styles.circleContent}
      >
        {children}
      </GlassControlShell>
    );
  }

  return (
    <GlassInteraction
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      pressScaleTier={pressScaleTier}
      pressOnQuickTapOnly={pressOnQuickTapOnly}
      style={shellStyle}
    >
      <EgGlass
        {...preset}
        mode={mode}
        previewBackdrop={previewBackdrop}
        borderRadiusOverride={RADIUS_FULL}
        style={[styles.circleGlass, { width: size, height: size }]}
      >
        <View style={styles.circleContent} pointerEvents="box-none">
          {children}
        </View>
      </EgGlass>
    </GlassInteraction>
  );
}

const styles = StyleSheet.create({
  circleHit: {
    overflow: 'visible',
  },
  nativeShell: {
    overflow: 'visible',
  },
  circleGlass: {
    overflow: 'hidden',
  },
  circleContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});