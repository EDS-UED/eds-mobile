import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useEgSheets } from '../../organisms/sheets/egSheetsContext.js';
import { resolveDeformMotionTokens } from './deformMotionTokens.js';
import { sheetsExpandSpringConfig } from './sheetsMotion.js';

function reanimatedBezierFromCss(cubicBezier: string) {
  const match = /cubic-bezier\(\s*([^)]+)\s*\)/.exec(cubicBezier);
  const parts = match?.[1]?.split(',').map((part) => Number.parseFloat(part.trim()));
  if (parts && parts.length === 4 && parts.every((value) => Number.isFinite(value))) {
    return Easing.bezier(parts[0], parts[1], parts[2], parts[3]);
  }
  return Easing.bezier(0.42, 0, 0.58, 1);
}

function toTimingConfig(durationMs: number, easingCss: string) {
  return { duration: durationMs, easing: reanimatedBezierFromCss(easingCss) };
}

export type EgEdsAnimaDeformSwapFlowMeasure = 'from' | 'active';

export type EgEdsAnimaDeformSwapProps = Pick<ViewProps, 'testID'> & {
  /** `false` → `from` · `true` → `to`。 */
  active: boolean;
  from: ReactNode;
  to: ReactNode;
  style?: StyleProp<ViewStyle>;
  /**
   * 流式占位高度（父级 ScrollView / EgSheets `adaptive` 测高）。
   * - `from`：占位始终按摘要高度。
   * - `active`：占位随 `active` 切换（EgSheets expand：lg 下展开内容可滚动；自适应测高由 Sheet 冻结）。
   */
  flowMeasure?: EgEdsAnimaDeformSwapFlowMeasure;
  reduceMotion?: boolean;
};

/**
 * Semantic deform「元素」· EdsSemanticAnima('deform') 几何 + deform-opacity 交叉淡化。
 * Showcase `DeformDemo` kind=`swap`；配 EgSheets「展开更多」插槽（`useEgSheets`）。
 */
export function EgEdsAnimaDeformSwap({
  active,
  from,
  to,
  style,
  flowMeasure = 'from',
  reduceMotion: reduceMotionProp,
  testID,
}: EgEdsAnimaDeformSwapProps) {
  const tokens = useMemo(() => resolveDeformMotionTokens(), []);
  const { hosted: hostedInSheets } = useEgSheets();
  const geometryTiming = useMemo(
    () => toTimingConfig(tokens.geometryDurationMs, tokens.geometryEasing),
    [tokens.geometryDurationMs, tokens.geometryEasing],
  );
  const opacityTiming = useMemo(
    () => toTimingConfig(tokens.opacityDurationMs, tokens.opacityEasing),
    [tokens.opacityDurationMs, tokens.opacityEasing],
  );

  const [fromHeight, setFromHeight] = useState(0);
  const [toHeight, setToHeight] = useState(0);
  const [reduceMotionSystem, setReduceMotionSystem] = useState(false);
  const settledRef = useRef(false);

  const shellHeight = useSharedValue(0);
  const opacityFrom = useSharedValue(active ? tokens.opacityHidden : tokens.opacityVisible);
  const opacityTo = useSharedValue(active ? tokens.opacityVisible : tokens.opacityHidden);

  const reduceMotion = reduceMotionProp ?? reduceMotionSystem;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setReduceMotionSystem(enabled);
        }
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduceMotionSystem);
    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  useEffect(() => {
    const target = active ? toHeight : fromHeight;
    if (target <= 0) {
      return;
    }
    const nextFrom = active ? tokens.opacityHidden : tokens.opacityVisible;
    const nextTo = active ? tokens.opacityVisible : tokens.opacityHidden;
    if (!settledRef.current || reduceMotion) {
      settledRef.current = true;
      shellHeight.value = target;
      opacityFrom.value = nextFrom;
      opacityTo.value = nextTo;
      return;
    }
    if (hostedInSheets) {
      shellHeight.value = withSpring(target, sheetsExpandSpringConfig);
    } else {
      shellHeight.value = withTiming(target, geometryTiming);
    }
    opacityFrom.value = withTiming(nextFrom, opacityTiming);
    opacityTo.value = withTiming(nextTo, opacityTiming);
  }, [
    active,
    fromHeight,
    geometryTiming,
    hostedInSheets,
    opacityFrom,
    opacityTiming,
    opacityTo,
    reduceMotion,
    shellHeight,
    toHeight,
    tokens.opacityHidden,
    tokens.opacityVisible,
  ]);

  const shellStyle = useAnimatedStyle(() =>
    shellHeight.value > 0 ? { height: shellHeight.value } : { bottom: 0 },
  );
  const fromLayerStyle = useAnimatedStyle(() => ({ opacity: opacityFrom.value }));
  const toLayerStyle = useAnimatedStyle(() => ({ opacity: opacityTo.value }));

  const measureFrom = (event: LayoutChangeEvent) => {
    const next = Math.round(event.nativeEvent.layout.height);
    setFromHeight((prev) => (prev === next ? prev : next));
  };
  const measureTo = (event: LayoutChangeEvent) => {
    const next = Math.round(event.nativeEvent.layout.height);
    setToHeight((prev) => (prev === next ? prev : next));
  };

  const flowNode = flowMeasure === 'from' ? from : active ? to : from;

  return (
    <View style={style} testID={testID}>
      <View style={styles.sizer} pointerEvents="none" accessibilityElementsHidden>
        {flowNode}
      </View>
      <View style={styles.measure} pointerEvents="none" accessibilityElementsHidden>
        <View onLayout={measureFrom}>{from}</View>
        <View onLayout={measureTo}>{to}</View>
      </View>
      <Animated.View style={[styles.shell, shellStyle]}>
        <Animated.View
          style={[styles.layer, fromLayerStyle]}
          pointerEvents={active ? 'none' : 'auto'}
          accessibilityElementsHidden={active}
        >
          {from}
        </Animated.View>
        <Animated.View
          style={[styles.layer, toLayerStyle]}
          pointerEvents={active ? 'auto' : 'none'}
          accessibilityElementsHidden={!active}
        >
          {to}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  sizer: {
    alignSelf: 'stretch',
    opacity: 0,
  },
  measure: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
  shell: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});