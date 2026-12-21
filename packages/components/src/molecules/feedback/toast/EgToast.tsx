import { EdsSemanticAnima } from '@eds/mobile-animations';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { EgGlass } from '../../../atoms/glass/EgGlass.js';
import { EG_GLASS_BOX_TOAST } from '../../../atoms/glass/egGlassBoxPresets.js';
import { EdsSansText } from '../../../shared/EdsSansText.js';
import { EgEdsAnimaPress } from '../../../shared/motion/EgEdsAnimaPress.js';
import { buttonLabelWeight, presetBodySmallHeavy } from '../../../shared/typographyStyles.js';
import {
  reanimatedBezierFromCss,
  resolveFloatMotionTokens,
} from '../../../shared/motion/floatMotionTokens.js';
import { cloneSpringConfig } from '../../../shared/slideMotion.js';
import { getThemeColors, mobileTheme } from '../../../theme/index.js';
import { EgGlassBoxFieldPressLayer } from '../../input/_shared/egGlassBoxFieldPress.js';
import {
  EG_TOAST_HORIZONTAL_INSET,
  EG_TOAST_MAX_WIDTH,
  EG_TOAST_OVERLAY_Z_INDEX,
  EG_TOAST_PAD_H,
  EG_TOAST_PAD_V,
  EG_TOAST_PRESS_LIGHT_TIER,
  resolveEgToastOverlayTopInset,
} from './egToastMetrics.js';
import type { EgToastProps } from './EgToast.types.js';
import { resolveEgToastAppearance } from './resolveEgToastAppearance.js';
import { EG_TOAST_DEFAULT_DWELL_MS, useEgToastDwell } from './useEgToastDwell.js';

const TOAST_RADIUS_FULL = mobileTheme.spacing['radius-full'] as number;
const floatSpring = cloneSpringConfig(EdsSemanticAnima('float').springConfig);

function EgToastBar({
  mode,
  variant,
  content,
  a11y,
  testID,
}: {
  mode: EgToastProps['mode'];
  variant: NonNullable<EgToastProps['variant']>;
  content: ReactNode;
  a11y: string;
  testID?: string;
}) {
  const colors = getThemeColors(mode ?? 'light');
  const textPreset = presetBodySmallHeavy();
  const appearance = resolveEgToastAppearance(colors, variant);

  return (
    <EgGlass
      {...EG_GLASS_BOX_TOAST}
      mode={mode}
      borderRadiusOverride={TOAST_RADIUS_FULL}
      testID={testID ?? 'feedback-toast'}
      style={styles.barHost}
    >
      <View
        style={styles.content}
        accessibilityLabel={a11y}
        accessibilityRole="text"
      >
        {typeof content === 'string' ? (
          <EdsSansText
            weight={buttonLabelWeight('md')}
            style={[
              textPreset,
              styles.label,
              { color: appearance.textColor },
            ]}
          >
            {content}
          </EdsSansText>
        ) : (
          content
        )}
      </View>
    </EgGlass>
  );
}

/** Toast · Effect `glass-box`（表面描边 · 阴影浅）· 显隐 `EdsSemanticAnima('float')`（自顶浮入）。 */
export function EgToast(
  props: EgToastProps & Pick<ViewProps, 'style'>,
) {
  const {
    label,
    children,
    variant = 'standard',
    mode = 'light',
    overlay = false,
    visible = true,
    testID,
    accessibilityLabel,
    horizontalInset = EG_TOAST_HORIZONTAL_INSET,
    topInset,
    dwellDurationMs = EG_TOAST_DEFAULT_DWELL_MS,
    onDwellEnd,
    style,
  } = props;

  const insets = useSafeAreaInsets();
  const overlayTopInset = overlay ? resolveEgToastOverlayTopInset(insets.top, topInset) : 0;

  const content = children ?? label ?? 'Toast';
  const a11y = accessibilityLabel ?? (typeof content === 'string' ? content : 'Toast');
  const tokens = useMemo(() => resolveFloatMotionTokens(), []);
  const hiddenTranslateY = -tokens.enterTranslateY;
  const opacityEasing = useMemo(
    () => reanimatedBezierFromCss(tokens.opacityEasing),
    [tokens.opacityEasing],
  );
  const [reduceMotion, setReduceMotion] = useState(false);
  const translateY = useSharedValue(visible ? 0 : hiddenTranslateY);
  const scale = useSharedValue(visible ? tokens.scaleVisible : tokens.scaleOrigin);
  const opacity = useSharedValue(visible ? tokens.opacityVisible : tokens.opacityHidden);

  const { onPressIn: dwellPressIn, onPressOut: dwellPressOut } = useEgToastDwell({
    visible,
    dwellDurationMs,
    onDwellEnd,
  });
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      translateY.value = visible ? 0 : hiddenTranslateY;
      scale.value = visible ? tokens.scaleVisible : tokens.scaleOrigin;
      opacity.value = visible ? tokens.opacityVisible : tokens.opacityHidden;
      return;
    }
    const opacityTiming = { duration: tokens.opacityDurationMs, easing: opacityEasing };
    translateY.value = withSpring(visible ? 0 : hiddenTranslateY, floatSpring);
    scale.value = withSpring(visible ? tokens.scaleVisible : tokens.scaleOrigin, floatSpring);
    opacity.value = withTiming(
      visible ? tokens.opacityVisible : tokens.opacityHidden,
      opacityTiming,
    );
  }, [
    hiddenTranslateY,
    opacity,
    opacityEasing,
    reduceMotion,
    scale,
    tokens.opacityDurationMs,
    tokens.opacityHidden,
    tokens.opacityVisible,
    tokens.scaleOrigin,
    tokens.scaleVisible,
    translateY,
    visible,
  ]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  const bar = (
    <EgGlassBoxFieldPressLayer
      enabled
      pressScaleTier="none"
      pressLightTier={EG_TOAST_PRESS_LIGHT_TIER}
    >
      {({ bindings }) => (
        <EgEdsAnimaPress
          pressIntensity="md"
          pressScaleDirection="up"
          pressDragStretch
          accessibilityRole="none"
          onPressIn={() => {
            bindings.onPressIn?.();
            dwellPressIn();
          }}
          onPressOut={() => {
            bindings.onPressOut?.();
            dwellPressOut();
          }}
          style={styles.pressHost}
        >
          <EgToastBar mode={mode} variant={variant} content={content} a11y={a11y} testID={testID} />
        </EgEdsAnimaPress>
      )}
    </EgGlassBoxFieldPressLayer>
  );

  if (!overlay) {
    return (
      <View style={StyleSheet.flatten([styles.inlineHost, style])} pointerEvents={visible ? 'auto' : 'none'}>
        <Animated.View style={animatedStyle}>{bar}</Animated.View>
      </View>
    );
  }

  return (
    <View style={StyleSheet.flatten([styles.overlayRoot, style])} pointerEvents="box-none">
      <Animated.View
        pointerEvents={visible ? 'box-none' : 'none'}
        style={[
          styles.overlayDock,
          {
            left: horizontalInset,
            right: horizontalInset,
            top: overlayTopInset,
          },
          animatedStyle,
        ]}
      >
        {bar}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  inlineHost: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  pressHost: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: EG_TOAST_MAX_WIDTH,
  },
  barHost: {
    position: 'relative',
    alignSelf: 'center',
    width: '100%',
    maxWidth: EG_TOAST_MAX_WIDTH,
    overflow: 'hidden',
  },
  content: {
    paddingHorizontal: EG_TOAST_PAD_H,
    paddingVertical: EG_TOAST_PAD_V,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  label: {
    textAlign: 'center',
    flexShrink: 1,
  },
  overlayRoot: {
    ...StyleSheet.absoluteFill,
    zIndex: EG_TOAST_OVERLAY_Z_INDEX,
    elevation: EG_TOAST_OVERLAY_Z_INDEX,
  },
  overlayDock: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
});