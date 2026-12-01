import { useEffect, useMemo } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { sceneStatusSuccess } from './sceneColors.js';
import {
  DONE_TICK_DASH_NORM,
  DONE_TICK_DRAW_MS,
  DONE_TICK_PATH,
  DONE_TICK_PATH_GEOM_LENGTH,
  DONE_TICK_SIZE,
  DONE_TICK_VIEWBOX,
} from './sceneTiming.js';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** `eds-done-tick-draw` 键值在 pathLength=100 空间；换算到 RN 真实路径长度。 */
const DONE_TICK_DASH_UNIT = DONE_TICK_PATH_GEOM_LENGTH / DONE_TICK_DASH_NORM;
/** Desktop 终帧 · `pathLength=100` 空间。单段 timing 直接至此，不再有 81.82%→100% 第二段补画。 */
const DONE_TICK_DASH_END = 70;
const DONE_TICK_OFFSET_END = 20;

function doneTickDash(norm: number): number {
  'worklet';
  return norm * DONE_TICK_DASH_UNIT;
}

export type EgDoneTickProps = {
  color?: string;
  /** 描边动画延迟（ms）· 默认 0。 */
  delayMs?: number;
  size?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function EgDoneTick({
  color = sceneStatusSuccess(),
  delayMs = 0,
  size = DONE_TICK_SIZE,
  style,
  testID = 'eg-done-tick',
}: EgDoneTickProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    const drawEasing = Easing.bezier(0.4, 0, 0.2, 1);
    progress.value = withDelay(
      delayMs,
      withTiming(1, { duration: DONE_TICK_DRAW_MS, easing: drawEasing }),
    );
  }, [delayMs, progress, reduceMotion]);

  const animatedProps = useAnimatedProps(() => {
    'worklet';
    const segment = Math.min(Math.max(progress.value, 0), 1);
    const dashArray = `${doneTickDash(DONE_TICK_DASH_END * segment)} ${doneTickDash(DONE_TICK_DASH_NORM)}`;
    const dashOffset = -doneTickDash(DONE_TICK_OFFSET_END * segment);
    return {
      strokeDasharray: dashArray,
      strokeDashoffset: dashOffset,
    };
  });

  const pathProps = useMemo(
    () => ({
      d: DONE_TICK_PATH,
      fill: 'none' as const,
      stroke: color,
      strokeWidth: 6.865,
      strokeLinecap: 'round' as const,
      strokeLinejoin: 'round' as const,
    }),
    [color],
  );

  return (
    <Animated.View
      accessibilityLabel="成功"
      accessibilityRole="image"
      testID={testID}
      style={[styles.root, { width: size, height: size }, style]}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${DONE_TICK_VIEWBOX} ${DONE_TICK_VIEWBOX}`}>
        <AnimatedPath animatedProps={animatedProps} {...pathProps} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});