import { EdsSemanticAnima } from '@eds/mobile-animations';
import { EgDoneTick } from '../../../shared/animations/egDoneTick.js';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type ViewProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { getNativeBlurView, nativeBlurIntensity, resolveAndroidBlurMethod } from '../../../atoms/glass/nativeBlur.js';
import { glassBoxCornerStyle } from '../../../atoms/glass/resolveGlassBoxGeometry.js';
import { EdsSansText } from '../../../shared/EdsSansText.js';
import { resolveColor } from '../../../shared/resolveColor.js';
import {
  reanimatedBezierFromCss,
  resolveFloatMotionTokens,
} from '../../../shared/motion/floatMotionTokens.js';
import { cloneSpringConfig } from '../../../shared/slideMotion.js';
import { presetBodyLargeHeavy } from '../../../shared/typographyStyles.js';
import { getThemeColors } from '../../../theme/index.js';
import { useEgToastDwell } from '../toast/useEgToastDwell.js';
import {
  EG_STATUS_CARD_BLUR_PX,
  EG_STATUS_CARD_CONTENT_GAP,
  EG_STATUS_CARD_DEFAULT_DWELL_MS,
  EG_STATUS_CARD_DEFAULT_LABEL,
  EG_STATUS_CARD_OVERLAY_Y_PERCENT,
  EG_STATUS_CARD_PAD,
  EG_STATUS_CARD_RADIUS,
  EG_STATUS_CARD_SIZE,
  EG_STATUS_CARD_TICK_SIZE,
} from './egStatusCardMetrics.js';
import type { EgStatusCardProps } from './EgStatusCard.types.js';

const floatSpring = cloneSpringConfig(EdsSemanticAnima('float').springConfig);
const textPreset = presetBodyLargeHeavy();
const cardCornerShell = glassBoxCornerStyle(
  EG_STATUS_CARD_RADIUS,
  EG_STATUS_CARD_SIZE,
  EG_STATUS_CARD_SIZE,
);

function EgStatusCardSurface({
  mode,
  content,
  a11y,
  testID,
  tickPlayKey,
}: {
  mode: EgStatusCardProps['mode'];
  content: ReactNode;
  a11y: string;
  testID?: string;
  tickPlayKey: number;
}) {
  const colors = getThemeColors(mode ?? 'light');
  const effectPrompt = resolveColor(colors, 'effect-prompt');
  const tickColor = resolveColor(colors, 'status-success');
  const textColor = resolveColor(colors, 'text-same-white');
  const BlurView = getNativeBlurView();
  const blurTint = mode === 'dark' ? 'dark' : 'light';
  const blurIntensity = nativeBlurIntensity(EG_STATUS_CARD_BLUR_PX);
  const androidBlurMethod = resolveAndroidBlurMethod();

  return (
    <View
      testID={testID ?? 'feedback-status-card'}
      accessibilityLabel={a11y}
      accessibilityRole="text"
      style={[styles.cardSize, cardCornerShell, styles.cardClip]}
    >
      <View pointerEvents="none" style={[styles.backdropHost, cardCornerShell, styles.cardClip]}>
        {BlurView ? (
          <BlurView
            style={StyleSheet.absoluteFill}
            intensity={blurIntensity}
            tint={blurTint}
            blurMethod={Platform.OS === 'android' ? androidBlurMethod : undefined}
            blurReductionFactor={Platform.OS === 'android' ? 2 : undefined}
          />
        ) : null}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: effectPrompt }]} />
      </View>
      <View style={styles.content}>
        <View style={styles.tickHost}>
          <EgDoneTick key={tickPlayKey} color={tickColor} size={EG_STATUS_CARD_TICK_SIZE} />
        </View>
        {typeof content === 'string' ? (
          <EdsSansText style={[textPreset, styles.label, { color: textColor }]}>{content}</EdsSansText>
        ) : (
          content
        )}
      </View>
    </View>
  );
}

/** Status Card · `effect-prompt` + `eds-blur-glass` · 居中 float · 默认 2s 自动收起。 */
export function EgStatusCard(props: EgStatusCardProps & Pick<ViewProps, 'style'>) {
  const {
    label,
    children,
    mode = 'light',
    overlay = true,
    overlayVerticalPercent = EG_STATUS_CARD_OVERLAY_Y_PERCENT,
    visible = true,
    testID,
    accessibilityLabel,
    dwellDurationMs = EG_STATUS_CARD_DEFAULT_DWELL_MS,
    onDwellEnd,
    style,
  } = props;

  const content = children ?? label ?? EG_STATUS_CARD_DEFAULT_LABEL;
  const a11y = accessibilityLabel ?? (typeof content === 'string' ? content : 'Status Card');
  const tokens = useMemo(() => resolveFloatMotionTokens(), []);
  const opacityEasing = useMemo(
    () => reanimatedBezierFromCss(tokens.opacityEasing),
    [tokens.opacityEasing],
  );
  const [reduceMotion, setReduceMotion] = useState(false);
  const [tickPlayKey, setTickPlayKey] = useState(0);
  const wasVisibleRef = useRef(visible);
  const scale = useSharedValue(visible ? tokens.scaleVisible : tokens.scaleOrigin);
  const opacity = useSharedValue(visible ? tokens.opacityVisible : tokens.opacityHidden);

  useEgToastDwell({ visible, dwellDurationMs, onDwellEnd });

  useEffect(() => {
    if (visible && !wasVisibleRef.current) {
      setTickPlayKey((key) => key + 1);
    }
    wasVisibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      scale.value = visible ? tokens.scaleVisible : tokens.scaleOrigin;
      opacity.value = visible ? tokens.opacityVisible : tokens.opacityHidden;
      return;
    }
    const opacityTiming = { duration: tokens.opacityDurationMs, easing: opacityEasing };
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
    tokens.opacityDurationMs,
    tokens.opacityHidden,
    tokens.opacityVisible,
    tokens.scaleOrigin,
    tokens.scaleVisible,
    visible,
  ]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const card = (
    <EgStatusCardSurface
      mode={mode}
      content={content}
      a11y={a11y}
      testID={testID}
      tickPlayKey={tickPlayKey}
    />
  );

  if (!overlay) {
    return (
      <View style={StyleSheet.flatten([styles.inlineHost, style])} pointerEvents={visible ? 'auto' : 'none'}>
        <Animated.View style={animatedStyle}>{card}</Animated.View>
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
            top: `${overlayVerticalPercent}%`,
            marginTop: -EG_STATUS_CARD_SIZE / 2,
          },
          animatedStyle,
        ]}
      >
        {card}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  inlineHost: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  overlayRoot: {
    ...StyleSheet.absoluteFill,
  },
  overlayDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  cardSize: {
    width: EG_STATUS_CARD_SIZE,
    height: EG_STATUS_CARD_SIZE,
  },
  cardClip: {
    overflow: 'hidden',
  },
  backdropHost: {
    ...StyleSheet.absoluteFill,
  },
  content: {
    flex: 1,
    padding: EG_STATUS_CARD_PAD,
    alignItems: 'center',
    justifyContent: 'center',
    gap: EG_STATUS_CARD_CONTENT_GAP,
  },
  tickHost: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    textAlign: 'center',
  },
});