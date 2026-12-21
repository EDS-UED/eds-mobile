import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { Easing, type SharedValue, withTiming } from 'react-native-reanimated';
import { useSharedValue } from 'react-native-reanimated';

import { mobileTheme } from '../../theme/index.js';
import { shouldUseEgGlassBoxNativePressStack } from './glassBoxInteractive.js';
import type { ThemeMode } from '../../theme/index.js';

/** RN 整壳按压提亮档位 · 高 = `surface.container.morphIntensity` 真源。 */
export type EgGlassPressLightTier = 'high' | 'medium' | 'low';

const PRESS_LIGHT_TIER_SCALE: Record<EgGlassPressLightTier, number> = {
  high: 1,
  medium: 0.5,
  low: 0.28,
};

type GlassSurfaceContainerSpec = {
  morphDuration?: number | string;
  morphIntensity?: number | string;
};

function readGlassSurfaceContainer(): GlassSurfaceContainerSpec | undefined {
  return (
    mobileTheme.glass as { surface?: { container?: GlassSurfaceContainerSpec } } | undefined
  )?.surface?.container;
}

function parseMorphMs(raw: number | string | undefined, fallbackMs: number): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }
  const text = String(raw ?? `${fallbackMs}ms`);
  const match = text.match(/([\d.]+)\s*ms/i);
  if (match) {
    const parsed = Number.parseFloat(match[1]);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallbackMs;
}

/** `spec/liquid-glass/surface.json` · `container.morphDuration` — RN 按压变亮时长。 */
export function resolveGlassRnPressLightMorphMs(): number {
  return parseMorphMs(readGlassSurfaceContainer()?.morphDuration, 420);
}

function resolveGlassRnPressLightMorphIntensityBase(): number {
  const raw = readGlassSurfaceContainer()?.morphIntensity;
  const parsed = typeof raw === 'number' ? raw : Number.parseFloat(String(raw ?? '0.08'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0.08;
}

/** `spec/liquid-glass/surface.json` · `container.morphIntensity` × 档位 — 整壳提亮峰值（非改色 token）。 */
export function resolveGlassRnPressLightBoost(tier: EgGlassPressLightTier = 'high'): number {
  return resolveGlassRnPressLightMorphIntensityBase() * PRESS_LIGHT_TIER_SCALE[tier];
}

const GlassRnPressLightBoostContext = createContext<number | null>(null);

export function useGlassRnPressLightBoost(): number {
  const override = useContext(GlassRnPressLightBoostContext);
  return override ?? resolveGlassRnPressLightBoost('high');
}

const morphMs = resolveGlassRnPressLightMorphMs();

/** 液态按压 — 缓入缓出，避免与 scale 共用短 spring。 */
const glassPressLightEase = Easing.bezier(0.32, 0, 0.2, 1);

const pressLightInTiming = {
  duration: Math.round(morphMs * 0.55),
  easing: glassPressLightEase,
};

const pressLightOutTiming = {
  duration: morphMs,
  easing: glassPressLightEase,
};

const GlassRnPressLightContext = createContext<SharedValue<number> | null>(null);

export function useGlassRnPressLight(): SharedValue<number> | null {
  return useContext(GlassRnPressLightContext);
}

export function GlassRnPressLightProvider({
  pressLight,
  pressLightTier = 'high',
  children,
}: {
  pressLight: SharedValue<number>;
  pressLightTier?: EgGlassPressLightTier;
  children: ReactNode;
}) {
  const value = useMemo(() => pressLight, [pressLight]);
  const boost = useMemo(() => resolveGlassRnPressLightBoost(pressLightTier), [pressLightTier]);
  return (
    <GlassRnPressLightBoostContext.Provider value={boost}>
      <GlassRnPressLightContext.Provider value={value}>{children}</GlassRnPressLightContext.Provider>
    </GlassRnPressLightBoostContext.Provider>
  );
}

/** RN 玻璃按压整壳提亮 · iOS 26+ 原生 `isInteractive` 禁用。 */
export function useGlassRnPressLightController(enabled: boolean) {
  const pressLight = useSharedValue(0);
  const active = enabled && !shouldUseEgGlassBoxNativePressStack();
  const onPressIn = useCallback(() => {
    if (!active) {
      return;
    }
    pressLight.value = withTiming(1, pressLightInTiming);
  }, [active, pressLight]);

  const onPressOut = useCallback(() => {
    if (!active) {
      return;
    }
    pressLight.value = withTiming(0, pressLightOutTiming);
  }, [active, pressLight]);

  return { pressLight, onPressIn, onPressOut, active };
}

/** 浅色玻璃底更透 — 按压提亮系数高于深色（`morphIntensity` 不变）。 */
/** 默认 `morphIntensity` 0.08 → 满按 peak ≈ 0.92。 */
const PRESS_LIGHT_PEAK_LIGHT = 11.5;
const PRESS_LIGHT_PEAK_DARK = 2.55 * 0.82;

export function resolveGlassRnPressLightVeilPeakOpacity(mode: ThemeMode, boost: number): number {
  const factor = mode === 'dark' ? PRESS_LIGHT_PEAK_DARK : PRESS_LIGHT_PEAK_LIGHT;
  return Math.min(1, boost * factor);
}