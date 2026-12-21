import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import type { ThemeMode } from '../../theme/index.js';
import {
  resolveGlassRnPressLightVeilPeakOpacity,
  useGlassRnPressLight,
  useGlassRnPressLightBoost,
} from './glassRnPressLight.js';

type GlassRnPressLightVeilProps = {
  mode: ThemeMode;
  cornerStyle: ViewStyle;
};

/** RN · 整壳均匀提亮（对齐原生液态按压，非顶栏高光、非 color token 变量）。 */
export function GlassRnPressLightVeil({ mode, cornerStyle }: GlassRnPressLightVeilProps) {
  const pressLight = useGlassRnPressLight();
  const boost = useGlassRnPressLightBoost();
  const peak = resolveGlassRnPressLightVeilPeakOpacity(mode, boost);

  const animatedStyle = useAnimatedStyle(() => {
    if (!pressLight) {
      return { opacity: 0 };
    }
    return {
      opacity: pressLight.value * peak,
    };
  }, [peak, pressLight]);

  if (!pressLight) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.veil,
        cornerStyle,
        { backgroundColor: 'rgba(255,255,255,1)' },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  veil: {
    ...StyleSheet.absoluteFill,
    zIndex: 5,
    elevation: 5,
  },
});