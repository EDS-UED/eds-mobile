import { EdsSemanticAnima } from '@eds/mobile-animations';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, StyleSheet, View, type ViewProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { EdsSansText } from '../../../shared/EdsSansText.js';
import { EgEdsAnimaPress } from '../../../shared/motion/EgEdsAnimaPress.js';
import { buttonLabelWeight, presetBodySmallHeavy } from '../../../shared/typographyStyles.js';
import {
  reanimatedBezierFromCss,
  resolveFloatMotionTokens,
} from '../../../shared/motion/floatMotionTokens.js';
import { cloneSpringConfig } from '../../../shared/slideMotion.js';
import { getThemeColors, mobileTheme } from '../../../theme/index.js';
import {
  EG_TOAST_BOTTOM_INSET,
  EG_TOAST_HORIZONTAL_INSET,
  EG_TOAST_PAD_H,
  EG_TOAST_PAD_V,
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
    <View
      testID={testID ?? 'feedback-toast'}
      accessibilityLabel={a11y}
      accessibilityRole="text"
      style={[styles.barHost, { backgroundColor: appearance.backgroundColor }]}
    >
      <View style={styles.content}>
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
    </View>
  );
}

/** Toast · `material-base-primary` 实底 · 显隐 `EdsSemanticAnima('float')`（自底浮入 · spring.float）。 */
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
    bottomInset = EG_TOAST_BOTTOM_INSET,
    dwellDurationMs = EG_TOAST_DEFAULT_DWELL_MS,
    onDwellEnd,
    style,
  } = props;

  const content = children ?? label ?? 'Toast';
  const a11y = accessibilityLabel ?? (typeof content === 'string' ? content : 'Toast');
  const tokens = useMemo(() => resolveFloatMotionTokens(), []);
  const opacityEasing = useMemo(
    () => reanimatedBezierFromCss(tokens.opacityEasing),
    [tokens.opacityEasing],
  );
  const [reduceMotion, setReduceMotion] = useState(false);
  const translateY = useSharedValue(visible ? 0 : tokens.enterTranslateY);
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
      translateY.value = visible ? 0 : tokens.enterTranslateY;
      scale.value = visible ? tokens.scaleVisible : tokens.scaleOrigin;
      opacity.value = visible ? tokens.opacityVisible : tokens.opacityHidden;
      return;
    }
    const hiddenY = tokens.enterTranslateY;
    const opacityTiming = { duration: tokens.opacityDurationMs, easing: opacityEasing };
    translateY.value = withSpring(visible ? 0 : hiddenY, floatSpring);
    scale.value = withSpring(visible ? tokens.scaleVisible : tokens.scaleOrigin, floatSpring);
    opacity.value = withTiming(
      visible ? tokens.opacityVisible : tokens.opacityHidden,
      opacityTiming,
    );
  }, [
    opacity,
    opacityEasing,
    reduceMotion,
    scale,
    tokens.enterTranslateY,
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

  const handlePressIn = () => {
    dwellPressIn();
  };

  const handlePressOut = () => {
    dwellPressOut();
  };

  const bar = (
    <EgEdsAnimaPress
      pressIntensity="md"
      pressScaleDirection="up"
      pressDragStretch
      accessibilityRole="none"
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.pressHost}
    >
      <EgToastBar mode={mode} variant={variant} content={content} a11y={a11y} testID={testID} />
    </EgEdsAnimaPress>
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
            bottom: bottomInset,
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
    maxWidth: '100%',
  },
  barHost: {
    position: 'relative',
    alignSelf: 'center',
    maxWidth: '100%',
    overflow: 'hidden',
    borderRadius: TOAST_RADIUS_FULL,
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
  },
  overlayDock: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});