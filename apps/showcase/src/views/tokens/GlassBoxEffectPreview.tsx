import {
  EgGlass,
  type EgGlassBlurTier,
  type EgGlassFaceTier,
  type EgGlassProps,
  type EgGlassShadowTier,
  type GlassBoxClassName,
} from '@eds/mobile-components';
import { StyleSheet, View } from 'react-native';

import type { ShowcaseColorMap } from '@/hooks/useShowcaseColors';
import type { EffectPreviewThemeMode } from '@/views/tokens/effectTokenPreviewStyle';
import { GlassBoxPreviewBackdropGradient } from '@/views/tokens/glassBoxPreviewBackdrop';
import {
  GLASS_BOX_PREVIEW_SIZE_PX,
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
};

export function GlassBoxEffectPreview({
  className,
  mode,
  colors,
  glassFace,
  glassShadow,
  glassBlur,
}: GlassBoxEffectPreviewProps) {
  const tiers =
    className === 'glass-box' ? { glassFace, glassShadow, glassBlur } : undefined;
  const previewSize = glassBoxPreviewSizePx();
  const shadowBleed = glassBoxPreviewShadowBleed(className, mode, tiers);
  const composition = resolveGlassBoxPreviewComposition(className, mode, tiers);
  const radiusStyle = glassBoxPreviewRadiusStyle(className, composition.borderRadius);
  const orb = <GlassBoxPreviewBackdropGradient colors={colors} />;

  const glassStyle = {
    ...radiusStyle,
    width: previewSize,
    height: previewSize,
    zIndex: 2,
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
    zIndex: 2,
    overflow: 'visible',
  },
});
