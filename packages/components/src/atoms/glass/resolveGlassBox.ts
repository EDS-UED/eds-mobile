import { mobileTheme } from '../../theme/index.js';
import type { ThemeMode } from '../../theme/index.js';
import type { ViewStyle } from 'react-native';
import { rnGlassBoxOuterShadowHostStyle } from './glassBoxRnStyle.js';

export const EG_GLASS_BOX = 'glass-box' as const;

export type GlassBoxClassName =
  | typeof EG_GLASS_BOX
  | 'glass-sheets-box'
  | 'glass-mask-box'
  | 'glass-gray-box';

export type EgGlassShadowTier = 'none' | 'shallow' | 'deep';
export type EgGlassFaceTier = 'gradient' | 'fill';
export type EgGlassBlurTier = 'none' | 'shallow' | 'deep';

export type ResolveGlassBoxOptions = {
  glassShadow?: EgGlassShadowTier;
  glassFace?: EgGlassFaceTier;
  glassBlur?: EgGlassBlurTier;
};

export type GlassBoxShadowLayer = {
  offsetX: number;
  offsetY: number;
  blurRadius: number;
  spread: number;
  color: string;
  inset: boolean;
};

export type GlassBoxLayer =
  | { kind: 'fill'; color: string }
  | {
      kind: 'overlayGradient';
      angleDeg: number;
      stops: { color: string; position: number }[];
    };

export type GlassBoxComposition = {
  borderRadius?: number;
  border?: { width: number; color: string };
  layers: GlassBoxLayer[];
  shadows: GlassBoxShadowLayer[];
  backdropBlur?: { css: string; radiusPx: number; nativeIntensity: number };
  viewStyle: ViewStyle;
};

type GlassBoxTierThemeSlice = {
  shadows?: GlassBoxShadowLayer[];
  layers?: GlassBoxLayer[];
  backdropBlur?: GlassBoxComposition['backdropBlur'];
};

type GlassBoxTiersTheme = {
  shadow?: Record<
    EgGlassShadowTier,
    { light?: GlassBoxTierThemeSlice; dark?: GlassBoxTierThemeSlice }
  >;
  face?: Record<
    EgGlassFaceTier,
    { light?: GlassBoxTierThemeSlice; dark?: GlassBoxTierThemeSlice }
  >;
  blur?: Record<
    EgGlassBlurTier,
    { light?: GlassBoxTierThemeSlice; dark?: GlassBoxTierThemeSlice }
  >;
};

const MISSING_GLASS_BOX_COMPOSITION: GlassBoxComposition = {
  layers: [{ kind: 'fill', color: '#ffffff99' }],
  shadows: [],
  viewStyle: { overflow: 'hidden', backgroundColor: 'transparent' },
};

function resolveGlassBoxEntry(className: GlassBoxClassName, mode: ThemeMode): GlassBoxComposition {
  const boxes = mobileTheme.glass?.boxes as Record<string, unknown> | undefined;
  const entry = boxes?.[className] as
    | { light: GlassBoxComposition; dark: GlassBoxComposition }
    | undefined;
  if (!entry) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn(
        `[EDS] mobileTheme.glass.boxes["${className}"] missing — run pnpm build:tokens`,
      );
    }
    return MISSING_GLASS_BOX_COMPOSITION;
  }
  const resolved = (mode === 'dark' ? entry.dark : entry.light) as GlassBoxComposition;
  return {
    ...resolved,
    layers: [...resolved.layers],
    shadows: [...resolved.shadows],
    viewStyle: { ...resolved.viewStyle },
  };
}

function glassBoxTiersTheme(): GlassBoxTiersTheme | undefined {
  return (mobileTheme.glass as { glassBoxTiers?: GlassBoxTiersTheme } | undefined)?.glassBoxTiers;
}

function applyGlassBoxTierViewStyle(composition: GlassBoxComposition): void {
  const fill = composition.layers.find((layer) => layer.kind === 'fill');
  const outerShadows = composition.shadows.filter((layer) => !layer.inset);
  const primaryOuter = rnGlassBoxOuterShadowHostStyle(outerShadows);
  composition.viewStyle = {
    ...composition.viewStyle,
    ...(fill?.kind === 'fill' ? { backgroundColor: fill.color } : null),
    ...primaryOuter,
  };
}

function mergeGlassBoxTiers(
  base: GlassBoxComposition,
  mode: ThemeMode,
  options?: ResolveGlassBoxOptions,
): GlassBoxComposition {
  const shadowTier = options?.glassShadow ?? 'none';
  const faceTier = options?.glassFace ?? 'gradient';
  const blurTier = options?.glassBlur ?? 'none';
  if (shadowTier === 'none' && faceTier === 'gradient' && blurTier === 'none') {
    return base;
  }

  const tiers = glassBoxTiersTheme();
  if (!tiers) {
    return base;
  }

  const merged = { ...base, layers: [...base.layers], shadows: [...base.shadows], viewStyle: { ...base.viewStyle } };

  if (shadowTier !== 'none') {
    const extra = tiers.shadow?.[shadowTier]?.[mode]?.shadows ?? [];
    merged.shadows = [...merged.shadows, ...extra];
  }

  if (faceTier === 'fill') {
    const faceLayers = tiers.face?.fill?.[mode]?.layers;
    if (faceLayers?.length) {
      merged.layers = [...faceLayers];
    }
  }

  if (blurTier !== 'none') {
    const blurSlice = tiers.blur?.[blurTier]?.[mode];
    merged.backdropBlur = blurSlice?.backdropBlur ?? merged.backdropBlur;
  } else {
    merged.backdropBlur = undefined;
  }

  applyGlassBoxTierViewStyle(merged);
  return merged;
}

export function resolveGlassBoxComposition(
  className: GlassBoxClassName,
  mode: ThemeMode = 'light',
  options?: ResolveGlassBoxOptions,
): GlassBoxComposition {
  const base = resolveGlassBoxEntry(className, mode);
  if (className !== EG_GLASS_BOX) {
    return base;
  }
  return mergeGlassBoxTiers(base, mode, options);
}

export function glassBoxViewStyle(
  className: GlassBoxClassName,
  mode: ThemeMode = 'light',
  options?: ResolveGlassBoxOptions,
): ViewStyle {
  return { ...resolveGlassBoxComposition(className, mode, options).viewStyle };
}

export function glassBoxNativeBlurIntensity(
  className: GlassBoxClassName,
  mode: ThemeMode = 'light',
  options?: ResolveGlassBoxOptions,
): number {
  return resolveGlassBoxComposition(className, mode, options).backdropBlur?.nativeIntensity ?? 64;
}