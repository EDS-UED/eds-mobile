import {
  EgGlass,
  type EgGlassBlurTier,
  type EgGlassFaceTier,
  type EgGlassPressLightTier,
  type EgGlassPressScaleTier,
  type EgGlassProps,
  type EgGlassShadowTier,
  type GlassBoxClassName,
} from '@eds/mobile-components';
import { StyleSheet, View } from 'react-native';

import type { ShowcaseColorMap } from '@/hooks/useShowcaseColors';
import type { EffectPreviewThemeMode } from '@/views/tokens/effectTokenPreviewStyle';
import { GlassBoxPreviewBackdropGradient } from '@/views/tokens/glassBoxPreviewBackdrop';
import type { GlassBoxRadiusToken } from '@/data/tokens/glassEffectCustomizeModel';
import {
  GLASS_BOX_PREVIEW_SIZE_PX,
  glassBoxCustomizeRadiusStyle,
  glassBoxPreviewRadiusStyle,
  glassBoxPreviewShadowBleed,
  glassBoxPreviewSizePx,
} from '@/views/tokens/glassBoxPreviewMetrics';
import { resolveGlassBoxPreviewComposition } from '@/views/tokens/glassBoxPreviewTypes';

type GlassBoxEffectPreviewProps = {
  className: GlassBoxClassName;
  mode: EffectPreviewThemeMode;
  colors: ShowcaseColorMap;
  glassFace?: EgGlassFaceTier;
  glassShadow?: EgGlassShadowTier;
  glassBlur?: EgGlassBlurTier;
  nativeLiquidGlassStyle?: EgGlassProps['nativeLiquidGlassStyle'];
  interactive?: EgGlassProps['interactive'];
  pressLightTier?: EgGlassPressLightTier;
  pressScaleTier?: EgGlassPressScaleTier;
  glassBoxRadius?: GlassBoxRadiusToken;
};

export function GlassBoxEffectPreview({
  className,
  mode,
  colors,
  glassFace,
  glassShadow,
  glassBlur,
  nativeLiquidGlassStyle,
  interactive,
  pressLightTier,
  pressScaleTier,
  glassBoxRadius,
}: GlassBoxEffectPreviewProps) {
  const tiers =
    className === 'glass-box' ? { glassFace, glassShadow, glassBlur } : undefined;
  const previewSize = glassBoxPreviewSizePx();
  const shadowBleed = glassBoxPreviewShadowBleed(className, mode, tiers);
  const composition = resolveGlassBoxPreviewComposition(className, mode, tiers);
  const radiusStyle =
    className === 'glass-box' && glassBoxRadius != null
      ? glassBoxCustomizeRadiusStyle(glassBoxRadius)
      : glassBoxPreviewRadiusStyle(className, composition.borderRadius);
  const orb = <GlassBoxPreviewBackdropGradient colors={colors} />;

  const glassStyle = {
    ...radiusStyle,
    width: previewSize,
    height: previewSize,
  } satisfies EgGlassProps['style'];

  return (
    <View style={[styles.previewStack, { paddingBottom: shadowBleed }]}>
      <View style={[styles.glassPanelShell, { width: previewSize, height: previewSize }]}>
        <EgGlass
          box={className}
          mode={mode}
          glassFace={className === 'glass-box' ? glassFace : undefined}
          glassShadow={className === 'glass-box' ? glassShadow : undefined}
          glassBlur={className === 'glass-box' ? glassBlur : undefined}
          nativeLiquidGlassStyle={nativeLiquidGlassStyle}
          interactive={interactive}
          pressLightTier={pressLightTier}
          pressScaleTier={pressScaleTier}
          style={glassStyle}
          previewBackdrop={orb}
          maskModuleDivider={className === 'glass-mask-box'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  previewStack: {
    position: 'relative',
    width: GLASS_BOX_PREVIEW_SIZE_PX,
    minHeight: GLASS_BOX_PREVIEW_SIZE_PX,
    alignSelf: 'center',
    alignItems: 'center',
    overflow: 'visible',
  },
  glassPanelShell: {
    overflow: 'visible',
  },
});