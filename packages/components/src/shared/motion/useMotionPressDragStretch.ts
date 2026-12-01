import { useCallback, useEffect } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { menuStretchReleaseSpringConfig } from './menuMotion.js';
import { pressDragStretchAmount, pressDragStretchTransform } from './pressDragStretchMotion.js';

export type UseMotionPressDragStretchOptions = {
  /** @default false — 与 EgMenu 拉伸独立，默认关闭。 */
  enabled?: boolean;
};

export function useMotionPressDragStretch(options: UseMotionPressDragStretchOptions = {}) {
  const { enabled = false } = options;
  const reduceMotion = useReducedMotion();
  const active = enabled && !reduceMotion;
  const stretchActive = useSharedValue(active ? 1 : 0);

  const amountX = useSharedValue(0);
  const amountY = useSharedValue(0);
  const dirX = useSharedValue(1);
  const dirY = useSharedValue(1);
  const width = useSharedValue(1);
  const height = useSharedValue(1);
  const baseX = useSharedValue(0);
  const baseY = useSharedValue(0);

  useEffect(() => {
    stretchActive.value = active ? 1 : 0;
    if (!active) {
      cancelAnimation(amountX);
      cancelAnimation(amountY);
      amountX.value = 0;
      amountY.value = 0;
    }
  }, [active, amountX, amountY, stretchActive]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width: w, height: h } = event.nativeEvent.layout;
      if (w > 0) {
        width.value = w;
      }
      if (h > 0) {
        height.value = h;
      }
    },
    [height, width],
  );

  const onStretchBegin = useCallback(() => {
    if (!active) {
      return;
    }
    cancelAnimation(amountX);
    cancelAnimation(amountY);
    baseX.value = amountX.value;
    baseY.value = amountY.value;
  }, [active, amountX, amountY, baseX, baseY]);

  const onStretchMove = useCallback(
    (translationX: number, translationY: number) => {
      if (!active) {
        return;
      }
      const w = width.value;
      const h = height.value;
      if (Math.abs(translationX) > 0.5) {
        dirX.value = Math.sign(translationX) || dirX.value;
      }
      if (Math.abs(translationY) > 0.5) {
        dirY.value = Math.sign(translationY) || dirY.value;
      }
      amountX.value = baseX.value + pressDragStretchAmount(translationX, w, 'x');
      amountY.value = baseY.value + pressDragStretchAmount(translationY, h, 'y');
    },
    [active, amountX, amountY, baseX, baseY, dirX, dirY, height, width],
  );

  const onStretchEnd = useCallback(() => {
    if (!active) {
      cancelAnimation(amountX);
      cancelAnimation(amountY);
      amountX.value = 0;
      amountY.value = 0;
      return;
    }
    amountX.value = withSpring(0, menuStretchReleaseSpringConfig);
    amountY.value = withSpring(0, menuStretchReleaseSpringConfig);
  }, [active, amountX, amountY]);

  const stretchAnimatedStyle = useAnimatedStyle(() => {
    if (stretchActive.value === 0) {
      return {};
    }
    return pressDragStretchTransform(
      amountX.value,
      amountY.value,
      dirX.value,
      dirY.value,
      width.value,
      height.value,
    );
  });

  return {
    stretchAnimatedStyle,
    onLayout,
    onStretchBegin,
    onStretchMove,
    onStretchEnd,
  };
}