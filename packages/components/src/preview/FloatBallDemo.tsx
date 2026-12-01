import { EdsSemanticAnima } from '@eds/mobile-animations';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import {
  reanimatedBezierFromCss,
  resolveFloatMotionTokens,
} from '../shared/motion/floatMotionTokens.js';
import { cloneSpringConfig } from '../shared/slideMotion.js';
import { getThemeColors, mobileTheme, type ThemeMode } from '../theme/index.js';

const FLOAT_TRAVEL = resolveFloatMotionTokens().enterTranslateY;

const floatSpring = cloneSpringConfig(EdsSemanticAnima('float').springConfig);

/** 演示球 · `spacing-10`（40px）。 */
const BALL_SIZE = mobileTheme.spacing['spacing-10'] as number;
const STAGE_MIN_HEIGHT = (mobileTheme.spacing['spacing-20'] as number) * 2;
const STAGE_PADDING = mobileTheme.spacing['spacing-5'] as number;

export type FloatBallDemoDirection = 'up' | 'down' | 'left' | 'right' | 'center';

function hiddenOffsetForDirection(direction: FloatBallDemoDirection): { x: number; y: number } {
  switch (direction) {
    case 'center':
      return { x: 0, y: 0 };
    case 'up':
      return { x: 0, y: FLOAT_TRAVEL };
    case 'down':
      return { x: 0, y: -FLOAT_TRAVEL };
    case 'left':
      return { x: FLOAT_TRAVEL, y: 0 };
    case 'right':
      return { x: -FLOAT_TRAVEL, y: 0 };
    default:
      return { x: 0, y: FLOAT_TRAVEL };
  }
}

type FloatBallDemoProps = {
  mode: ThemeMode;
  direction?: FloatBallDemoDirection;
};

/**
 * motion-float · EdsSemanticAnima('float')
 * 点按切换显隐 · spring.float 位移 + scale 0.5↔1 · opacity timing。
 */
export function FloatBallDemo({ mode, direction = 'up' }: FloatBallDemoProps) {
  const colors = getThemeColors(mode);
  const floatTokens = useMemo(() => resolveFloatMotionTokens(), []);
  const opacityEasing = useMemo(
    () => reanimatedBezierFromCss(floatTokens.opacityEasing),
    [floatTokens.opacityEasing],
  );
  const [visible, setVisible] = useState(true);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(floatTokens.scaleVisible);
  const opacity = useSharedValue(floatTokens.opacityVisible);
  const raster = useSharedValue(false);
  const skipMotion = useRef(true);

  const hidden = useMemo(() => hiddenOffsetForDirection(direction), [direction]);

  useEffect(() => {
    skipMotion.current = true;
    setVisible(true);
    raster.value = false;
    translateX.value = 0;
    translateY.value = 0;
    scale.value = floatTokens.scaleVisible;
    opacity.value = floatTokens.opacityVisible;
  }, [
    direction,
    floatTokens.opacityVisible,
    floatTokens.scaleVisible,
    opacity,
    raster,
    scale,
    translateX,
    translateY,
  ]);

  useEffect(() => {
    if (skipMotion.current) {
      skipMotion.current = false;
      return;
    }
    const offset = visible ? { x: 0, y: 0 } : hidden;
    const nextScale = visible ? floatTokens.scaleVisible : floatTokens.scaleOrigin;
    const opacityTiming = { duration: floatTokens.opacityDurationMs, easing: opacityEasing };
    raster.value = true;
    translateX.value = withSpring(offset.x, floatSpring, (finished) => {
      if (finished) raster.value = false;
    });
    translateY.value = withSpring(offset.y, floatSpring);
    scale.value = withSpring(nextScale, floatSpring);
    opacity.value = withTiming(
      visible ? floatTokens.opacityVisible : floatTokens.opacityHidden,
      opacityTiming,
    );
  }, [
    floatTokens.opacityDurationMs,
    floatTokens.opacityHidden,
    floatTokens.opacityVisible,
    floatTokens.scaleOrigin,
    floatTokens.scaleVisible,
    hidden,
    opacity,
    opacityEasing,
    raster,
    scale,
    translateX,
    translateY,
    visible,
  ]);

  const ballStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    shouldRasterizeIOS: raster.value,
    renderToHardwareTextureAndroid: raster.value,
  }));

  const ballColor = colors['material-brand'] as string;

  return (
    <View style={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="切换 float 浮入浮出"
        onPress={() => setVisible((value) => !value)}
        style={styles.pressable}
      >
        <View style={styles.stage}>
          <Animated.View
            collapsable={false}
            style={[
              styles.ball,
              {
                width: BALL_SIZE,
                height: BALL_SIZE,
                borderRadius: BALL_SIZE / 2,
                backgroundColor: ballColor,
              },
              ballStyle,
            ]}
          />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    alignSelf: 'stretch',
  },
  pressable: {
    alignSelf: 'stretch',
  },
  stage: {
    alignSelf: 'stretch',
    minHeight: STAGE_MIN_HEIGHT,
    padding: STAGE_PADDING,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ball: {
    overflow: 'hidden',
  },
});