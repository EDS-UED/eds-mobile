import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import {
  resolveEgGlassNativeInteractive,
  shouldUseEgGlassNativePressStack,
} from '../../../atoms/glass/glassBoxInteractive.js';
import { EG_GLASS_GRAY_BOX } from '../../../atoms/glass/EgGrayGlassBox.js';
import { EgGlass } from '../../../atoms/glass/EgGlass.js';
import { EgGlassBoxCircleControl } from '../../../atoms/glass/EgGlassBoxCircleControl.js';
import { EG_GLASS_BOX_CAPSULE } from '../../../atoms/glass/egGlassBoxPresets.js';
import {
  EG_GLASS_BOX,
  type EgGlassBlurTier,
  type EgGlassFaceTier,
  type EgGlassShadowTier,
  type GlassBoxClassName,
} from '../../../atoms/glass/resolveGlassBox.js';
import { GlassControlShell } from '../../../atoms/glass/GlassControlShell.js';
import { GlassInteraction } from '../../../atoms/glass/GlassInteraction.js';
import type { EgGlassPressScaleTier } from '../../../atoms/glass/egGlassPressScale.js';
import type { useMotionPressScale } from '../../../shared/useMotionPressScale.js';
import type { ThemeMode } from '../../../theme/index.js';
import { mobileTheme } from '../../../theme/index.js';
import { EgGlassBoxFieldPressLayer } from './egGlassBoxFieldPress.js';

const RADIUS_FULL = mobileTheme.spacing['radius-full'] as number;

export type EgGlassFieldChromeBox = typeof EG_GLASS_BOX | typeof EG_GLASS_GRAY_BOX;

function GlassFieldCircleRnContent({ children }: { children: ReactNode }) {
  return (
    <View style={styles.circleContent} pointerEvents="box-none">
      {children}
    </View>
  );
}

function renderEgGlassFieldCapsule({
  box,
  mode,
  minHeight,
  children,
  style,
  testID,
  previewBackdrop,
  shellStyle,
  interactive = false,
  pressScaleTier = 'sm',
  glassShadow,
  glassFace,
  glassBlur,
}: {
  box: EgGlassFieldChromeBox;
  mode: ThemeMode;
  minHeight: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  previewBackdrop?: ReactNode;
  shellStyle?: StyleProp<ViewStyle>;
  interactive?: boolean;
  pressScaleTier?: EgGlassPressScaleTier;
  glassShadow?: EgGlassShadowTier;
  glassFace?: EgGlassFaceTier;
  glassBlur?: EgGlassBlurTier;
}) {
  const glassProps =
    box === EG_GLASS_BOX
      ? ({
          ...EG_GLASS_BOX_CAPSULE,
          ...(glassShadow !== undefined ? { glassShadow } : {}),
          ...(glassFace !== undefined ? { glassFace } : {}),
          ...(glassBlur !== undefined ? { glassBlur } : {}),
        } as const)
      : ({ box: EG_GLASS_GRAY_BOX } as const);

  return (
    <EgGlass
      {...glassProps}
      mode={mode}
      previewBackdrop={previewBackdrop}
      borderRadiusOverride={RADIUS_FULL}
      interactive={interactive}
      pressScaleTier={interactive ? pressScaleTier : undefined}
      testID={testID}
      style={StyleSheet.flatten([styles.fieldCapsule, { minHeight }, shellStyle, style])}
    >
      {children}
    </EgGlass>
  );
}

export type EgGlassFieldCapsuleProps = {
  box: EgGlassFieldChromeBox;
  mode?: ThemeMode;
  minHeight: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  previewBackdrop?: ReactNode;
  interactive?: boolean;
  nestedFocusables?: boolean;
  pressScaleTier?: EgGlassPressScaleTier;
  disabled?: boolean;
  onPress?: () => void;
  /** 透传 `EgGlass` Glass Box 档位 · 默认 `EG_GLASS_BOX_CAPSULE`。 */
  glassShadow?: EgGlassShadowTier;
  glassFace?: EgGlassFaceTier;
  glassBlur?: EgGlassBlurTier;
};

/**
 * 输入类胶囊条 · `glass-box` / `glass-gray-box`。
 * iOS 26+ `EgGlass` `interactive` · RN `useEgGlassBoxFieldPress()`（`nestedFocusables` 默认开）。
 */
export function EgGlassFieldCapsule({
  box,
  mode = 'light',
  minHeight,
  children,
  style,
  testID,
  previewBackdrop,
  interactive = false,
  nestedFocusables = true,
  pressScaleTier = 'md',
  disabled = false,
  onPress,
  glassShadow,
  glassFace,
  glassBlur,
}: EgGlassFieldCapsuleProps) {
  const useNative = shouldUseEgGlassNativePressStack(box);
  const nativeInteractive = resolveEgGlassNativeInteractive({ box, interactive, disabled });
  const shellStyle = StyleSheet.flatten([
    useNative && interactive && !nestedFocusables ? styles.nativeShell : null,
    style,
  ]) as ViewStyle;

  const glassInteractive = interactive && nestedFocusables && nativeInteractive;

  const capsule = (
    layerChildren: ReactNode,
    rnFieldPressScale?: ReturnType<typeof useMotionPressScale>['animatedStyle'],
  ) => {
    const shell = renderEgGlassFieldCapsule({
      box,
      mode,
      minHeight,
      children: layerChildren,
      style: shellStyle,
      testID,
      previewBackdrop,
      shellStyle: nestedFocusables && useNative ? styles.nativeShell : undefined,
      interactive: glassInteractive,
      pressScaleTier,
      glassShadow,
      glassFace,
      glassBlur,
    });

    if (interactive && nestedFocusables && rnFieldPressScale) {
      return (
        <Animated.View style={[styles.fieldHit, rnFieldPressScale]}>
          {shell}
        </Animated.View>
      );
    }

    if (interactive && nestedFocusables) {
      return <View style={styles.fieldHit}>{shell}</View>;
    }

    return shell;
  };

  if (interactive && nestedFocusables) {
    return (
      <EgGlassBoxFieldPressLayer enabled={interactive && !disabled} pressScaleTier={pressScaleTier}>
        {({ fieldPressScale }) => capsule(children, fieldPressScale?.animatedStyle)}
      </EgGlassBoxFieldPressLayer>
    );
  }

  if (useNative && interactive && !nestedFocusables) {
    return (
      <GlassControlShell
        shape="capsule"
        shellLayout="component"
        mode={mode}
        variant="regular"
        disabled={disabled}
        onPress={onPress}
        testID={testID}
        haptic
        style={
          StyleSheet.flatten([
            styles.fieldHit,
            { minHeight, borderRadius: RADIUS_FULL },
            shellStyle,
          ]) as ViewStyle
        }
        contentStyle={styles.fieldInteractiveHit}
      >
        {children}
      </GlassControlShell>
    );
  }

  const glass = renderEgGlassFieldCapsule({
    box,
    mode,
    minHeight,
    children,
    style: shellStyle,
    testID,
    previewBackdrop,
    glassShadow,
    glassFace,
    glassBlur,
    interactive: false,
  });

  if (!interactive) {
    return glass;
  }

  return (
    <GlassInteraction
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={styles.fieldHit}
      pressScaleTier={pressScaleTier}
    >
      {glass}
    </GlassInteraction>
  );
}

export type EgGlassFieldCircleControlProps = {
  box: EgGlassFieldChromeBox;
  size: number;
  mode?: ThemeMode;
  disabled?: boolean;
  onPress?: () => void;
  testID?: string;
  accessibilityLabel?: string;
  children: ReactNode;
  previewBackdrop?: ReactNode;
  pressOnQuickTapOnly?: boolean;
  pressScaleTier?: EgGlassPressScaleTier;
};

export function EgGlassFieldCircleControl({
  box,
  size,
  mode = 'light',
  disabled,
  onPress,
  testID,
  accessibilityLabel,
  children,
  previewBackdrop,
  pressOnQuickTapOnly = false,
  pressScaleTier = 'md',
}: EgGlassFieldCircleControlProps) {
  if (box === EG_GLASS_BOX) {
    return (
      <EgGlassBoxCircleControl
        size={size}
        mode={mode}
        preset={EG_GLASS_BOX_CAPSULE}
        disabled={disabled}
        onPress={onPress}
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        previewBackdrop={previewBackdrop}
        pressOnQuickTapOnly={pressOnQuickTapOnly}
        pressScaleTier={pressScaleTier}
      >
        <GlassFieldCircleRnContent>{children}</GlassFieldCircleRnContent>
      </EgGlassBoxCircleControl>
    );
  }

  const useNative = shouldUseEgGlassNativePressStack(box);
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
        variant="regular"
        disabled={disabled}
        onPress={onPress}
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        haptic
        pressScaleTier={pressScaleTier}
        pressOnQuickTapOnly={pressOnQuickTapOnly}
        style={shellStyle}
        contentStyle={styles.circleInteractiveHit}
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
        box={EG_GLASS_GRAY_BOX}
        mode={mode}
        previewBackdrop={previewBackdrop}
        borderRadiusOverride={RADIUS_FULL}
        style={[styles.circle, { width: size, height: size }]}
      >
        <GlassFieldCircleRnContent>{children}</GlassFieldCircleRnContent>
      </EgGlass>
    </GlassInteraction>
  );
}

const styles = StyleSheet.create({
  fieldCapsule: {
    alignSelf: 'stretch',
    width: '100%',
  },
  fieldHit: {
    alignSelf: 'stretch',
    overflow: 'visible',
  },
  fieldInteractiveHit: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  nativeShell: {
    overflow: 'visible',
  },
  circleHit: {
    overflow: 'visible',
  },
  circleInteractiveHit: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleContent: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
});