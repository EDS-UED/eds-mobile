import {
  resolveGlassBoxComposition,
  type EgGlassBlurTier,
  type EgGlassFaceTier,
  type EgGlassShadowTier,
  type GlassBoxClassName,
  type GlassBoxComposition,
  type GlassBoxLayer,
  type GlassBoxShadowLayer,
} from '@eds/mobile-components';

export type { GlassBoxClassName, GlassBoxComposition, GlassBoxLayer, GlassBoxShadowLayer };

export function resolveGlassBoxPreviewComposition(
  className: GlassBoxClassName,
  mode: 'light' | 'dark',
  tiers?: {
    glassFace?: EgGlassFaceTier;
    glassShadow?: EgGlassShadowTier;
    glassBlur?: EgGlassBlurTier;
  },
): GlassBoxComposition {
  return resolveGlassBoxComposition(className, mode, {
    glassFace: tiers?.glassFace,
    glassShadow: tiers?.glassShadow,
    glassBlur: tiers?.glassBlur,
  });
}
