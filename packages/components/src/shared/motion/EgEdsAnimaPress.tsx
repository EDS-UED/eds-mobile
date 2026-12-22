import { useCallback, useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import type { MotionPressIntensity, MotionPressScaleDirection } from '../themeScalars.js';
import { useMotionPressScale, type MotionPressRecipe } from '../useMotionPressScale.js';
import { useMotionPressDragStretch } from './useMotionPressDragStretch.js';
import { shouldFirePressOnQuickTap } from './pressQuickTap.js';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** 按住拖拽与纯点击区分 — 超出视为拖拽，松手不触发 `onPress`（EgGlassCapsule 等）。 */
const PRESS_DRAG_TAP_SLOP_PX = 10;

export type EgEdsAnimaPressProps = {
  children: ReactNode | ((state: { pressed: boolean }) => ReactNode);
  disabled?: boolean;
  onPress?: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  testID?: string;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'link' | 'none';
  /** 点按放大强度 — 默认 `sm`。 */
  pressIntensity?: MotionPressIntensity;
  /** 缩放方向 — 默认 `up`（放大）；`down` 为对称缩小。 */
  pressScaleDirection?: MotionPressScaleDirection;
  /** `glass` — `motion-glass-scale-press-*` + `glass-press`；与 `EgGlassCapsule` RN 栈一致。 */
  pressRecipe?: MotionPressRecipe;
  /** 关闭 scale，仅保留 `pressed` 态（链接等文案反馈）。 @default true */
  enablePressScale?: boolean;
  /**
   * 按住后手指划出仍保持 `pressed` / scale，直至抬手（Responder 跟踪整段触摸）。
   * @default true
   */
  retainPressUntilTouchEnd?: boolean;
  /**
   * 按住并拖拽时全向橡皮筋形变（与 EgMenu 拉伸独立 · 复用同类 ratio / release spring）。
   * @default false
   */
  pressDragStretch?: boolean;
  /** 仅短按松手触发 `onPress` · 长按不触发业务回调。 */
  pressOnQuickTapOnly?: boolean;
  /** 仅短按松手触发缩放回弹 · 长按不放大；常配合 `pressOnQuickTapOnly`。 */
  pressScaleOnQuickTapOnly?: boolean;
};

function resolveStaticStyle(
  style: EgEdsAnimaPressProps['style'],
  pressed: boolean,
): ViewStyle | undefined {
  const resolved = typeof style === 'function' ? style({ pressed }) : style;
  return StyleSheet.flatten(resolved) as ViewStyle | undefined;
}

export function EgEdsAnimaPress({
  children,
  disabled,
  onPress,
  onPressIn,
  onPressOut,
  style,
  testID,
  accessibilityLabel,
  accessibilityRole = 'button',
  pressIntensity = 'sm',
  pressScaleDirection = 'up',
  pressRecipe = 'tap',
  enablePressScale = true,
  retainPressUntilTouchEnd = true,
  pressDragStretch = false,
  pressOnQuickTapOnly = false,
  pressScaleOnQuickTapOnly = false,
}: EgEdsAnimaPressProps) {
  const {
    animatedStyle,
    onPressIn: scalePressIn,
    onPressOut: scalePressOut,
    runQuickTapBounce,
    pressing,
  } = useMotionPressScale({
      pressRecipe,
      pressIntensity,
      pressScaleDirection,
      enabled: enablePressScale,
    });
  const {
    stretchAnimatedStyle,
    onLayout: onStretchLayout,
    onStretchBegin,
    onStretchMove,
    onStretchEnd,
  } = useMotionPressDragStretch({ enabled: pressDragStretch });
  const touchActiveRef = useRef(false);
  const touchOriginRef = useRef({ x: 0, y: 0 });
  const dragPastTapSlopRef = useRef(false);
  const pressStartedAtMsRef = useRef(0);

  const beginPress = useCallback(
    (event?: { nativeEvent: { pageX: number; pageY: number } }) => {
      if (disabled || touchActiveRef.current) {
        return;
      }
      if (event) {
        touchOriginRef.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
      }
      dragPastTapSlopRef.current = false;
      touchActiveRef.current = true;
      pressStartedAtMsRef.current = Date.now();
      if (!pressScaleOnQuickTapOnly) {
        scalePressIn();
      }
      onStretchBegin();
      onPressIn?.();
    },
    [disabled, onPressIn, onStretchBegin, pressScaleOnQuickTapOnly, scalePressIn],
  );

  const finalizePress = useCallback(
    (quickTap: boolean) => {
      if (!touchActiveRef.current) {
        return;
      }
      touchActiveRef.current = false;
      if (pressScaleOnQuickTapOnly) {
        if (quickTap) {
          runQuickTapBounce();
        }
      } else {
        scalePressOut();
      }
      onStretchEnd();
      onPressOut?.();
    },
    [onPressOut, onStretchEnd, pressScaleOnQuickTapOnly, runQuickTapBounce, scalePressOut],
  );

  const endPress = useCallback(() => {
    const quickTap = shouldFirePressOnQuickTap(pressStartedAtMsRef.current);
    finalizePress(quickTap);
  }, [finalizePress]);

  const handlePressOutLegacy = useCallback(() => {
    endPress();
  }, [endPress]);

  const handlePressInLegacy = useCallback(() => {
    beginPress();
  }, [beginPress]);

  const firePressIfAllowed = useCallback(() => {
    if (disabled) {
      return;
    }
    if (pressDragStretch && dragPastTapSlopRef.current) {
      return;
    }
    if (pressOnQuickTapOnly && !shouldFirePressOnQuickTap(pressStartedAtMsRef.current)) {
      return;
    }
    onPress?.();
  }, [disabled, onPress, pressDragStretch, pressOnQuickTapOnly]);

  const handleResponderRelease = useCallback(() => {
    const quickTap = shouldFirePressOnQuickTap(pressStartedAtMsRef.current);
    finalizePress(quickTap);
    firePressIfAllowed();
  }, [finalizePress, firePressIfAllowed]);

  const handleResponderGrant = useCallback(
    (event: { nativeEvent: { pageX: number; pageY: number } }) => {
      beginPress(event);
    },
    [beginPress],
  );

  const handleResponderMove = useCallback(
    (event: { nativeEvent: { pageX: number; pageY: number } }) => {
      if (!touchActiveRef.current || !pressDragStretch) {
        return;
      }
      const { pageX, pageY } = event.nativeEvent;
      const origin = touchOriginRef.current;
      const dx = pageX - origin.x;
      const dy = pageY - origin.y;
      if (Math.hypot(dx, dy) > PRESS_DRAG_TAP_SLOP_PX) {
        dragPastTapSlopRef.current = true;
      }
      onStretchMove(dx, dy);
    },
    [onStretchMove, pressDragStretch],
  );

  const handleResponderTerminationRequest = useCallback(() => {
    return !touchActiveRef.current;
  }, []);

  const staticStyle = resolveStaticStyle(style, pressing);
  const body =
    typeof children === 'function' ? children({ pressed: pressing }) : children;
  const useResponder = retainPressUntilTouchEnd || pressDragStretch;

  const container = (
    <Animated.View style={[staticStyle, animatedStyle]} onLayout={pressDragStretch ? onStretchLayout : undefined}>
      {body}
    </Animated.View>
  );

  const shell =
    pressDragStretch ? (
      <Animated.View style={stretchAnimatedStyle}>{container}</Animated.View>
    ) : (
      container
    );

  if (useResponder) {
    return (
      <Animated.View
        collapsable={false}
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole}
        accessibilityState={{ disabled: disabled === true }}
        onStartShouldSetResponder={() => !disabled}
        onMoveShouldSetResponder={() => touchActiveRef.current}
        onMoveShouldSetResponderCapture={() => touchActiveRef.current}
        onResponderTerminationRequest={handleResponderTerminationRequest}
        onResponderGrant={handleResponderGrant}
        onResponderMove={handleResponderMove}
        onResponderRelease={handleResponderRelease}
        onResponderTerminate={() => {
          const quickTap = shouldFirePressOnQuickTap(pressStartedAtMsRef.current);
          finalizePress(quickTap);
        }}
      >
        {shell}
      </Animated.View>
    );
  }

  const handleLegacyPress = useCallback(() => {
    firePressIfAllowed();
  }, [firePressIfAllowed]);

  return (
    <AnimatedPressable
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      disabled={disabled}
      onPress={pressOnQuickTapOnly ? handleLegacyPress : onPress}
      onPressIn={handlePressInLegacy}
      onPressOut={handlePressOutLegacy}
    >
      {shell}
    </AnimatedPressable>
  );
}