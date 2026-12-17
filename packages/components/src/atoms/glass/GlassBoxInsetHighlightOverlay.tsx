import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { getNativeLinearGradient } from './nativeLinearGradient.js';
import { formatRgba, parseHexColor } from './glassBoxColorUtils.js';
import { rnColorFromHex, rnGlassBoxInsetShadowClipStyle } from './glassBoxRnStyle.js';
import type { GlassBoxShadowLayer } from './resolveGlassBox.js';
const ANDROID_INSET_BOX_SHADOW_MIN_SDK = 29;

function androidApiLevel(): number {
  if (Platform.OS !== 'android') {
    return ANDROID_INSET_BOX_SHADOW_MIN_SDK;
  }
  const version = (Platform as unknown as { Version: number | string }).Version;
  return typeof version === 'number' ? version : Number.parseInt(String(version), 10) || 0;
}

function transparentFromHex(hex: string): string {
  const parsed = parseHexColor(hex);
  return parsed ? formatRgba({ ...parsed, a: 0 }) : 'rgba(0,0,0,0)';
}

type GlassBoxInsetHighlightOverlayProps = {
  shadows: GlassBoxShadowLayer[];
  /** 与宿主 clip 同一圆角样式（含 `borderCurve`），见 `glassBoxCornerStyle`。 */
  cornerStyle: ViewStyle;
};

/**
 * Inset box-shadow 在 RN 上属于 View background，若与 fill/gradient 同层会被子节点盖住（Android 尤其明显）。
 * 单独叠在最上层，对齐 Figma 内层 Inner Shadow（`glass-specular` / `glass-highlight-top` / `glass-highlight-bottom`）。
 */
export function GlassBoxInsetHighlightOverlay({
  shadows,
  cornerStyle,
}: GlassBoxInsetHighlightOverlayProps) {
  const insetLayers = shadows.filter((layer) => layer.inset);
  const insetStyle = rnGlassBoxInsetShadowClipStyle(shadows);
  const LinearGradient = getNativeLinearGradient();

  const needsGradientFallback =
    Platform.OS === 'android' &&
    androidApiLevel() < ANDROID_INSET_BOX_SHADOW_MIN_SDK &&
    insetLayers.length > 0 &&
    LinearGradient != null;

  if (!insetStyle.boxShadow && !needsGradientFallback) {
    return null;
  }

  if (needsGradientFallback && insetLayers.length > 0) {
    // CSS inset：offsetY > 0 光带在上沿，< 0 在下沿。
    const topLayer = insetLayers.find((layer) => layer.offsetY > 0) ?? insetLayers[0];
    const bottomLayer =
      insetLayers.find((layer) => layer.offsetY < 0) ??
      (insetLayers.length > 1 ? insetLayers[insetLayers.length - 1] : undefined);
    const top = rnColorFromHex(topLayer.color);
    const transparent = transparentFromHex(topLayer.color);

    if (bottomLayer && bottomLayer !== topLayer) {
      const bottom = rnColorFromHex(bottomLayer.color);
      return (
        <LinearGradient
          pointerEvents="none"
          colors={[top, transparent, transparent, bottom]}
          locations={[0, 0.14, 0.86, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[styles.overlay, cornerStyle]}
        />
      );
    }

    return (
      <LinearGradient
        pointerEvents="none"
        colors={[top, transparent]}
        locations={[0, 0.28]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.overlay, cornerStyle]}
      />
    );
  }

  return (
    <View
      pointerEvents="none"
      style={[styles.overlay, cornerStyle, insetStyle]}
    />
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
    zIndex: 3,
    elevation: 3,
  },
});