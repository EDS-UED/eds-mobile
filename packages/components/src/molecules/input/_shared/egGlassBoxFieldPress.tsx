import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';

import {
  GlassRnPressLightProvider,
  useGlassRnPressLightController,
  type EgGlassPressLightTier,
} from '../../../atoms/glass/glassRnPressLight.js';
import {
  resolveEgGlassPressScale,
  type EgGlassPressScaleTier,
} from '../../../atoms/glass/egGlassPressScale.js';
import { triggerGlassPressHaptic } from '../../../atoms/glass/glassPressHaptic.js';
import { shouldUseEgGlassNativePressStack } from '../../../atoms/glass/glassBoxInteractive.js';
import { useMotionPressScale } from '../../../shared/useMotionPressScale.js';

type FieldPressBindings = {
  onPressIn?: () => void;
  onPressOut?: () => void;
};

const EgGlassBoxFieldPressContext = createContext<FieldPressBindings | null>(null);

/** Search / Input 条内控件 — 挂到 `TextInput`、清除钮等，与字段壳 RN 按压联动（Glass / Gray Box）。iOS 26+ 原生档为 no-op。 */
export function useEgGlassBoxFieldPress(): FieldPressBindings {
  return useContext(EgGlassBoxFieldPressContext) ?? {};
}

export function EgGlassBoxFieldPressLayer({
  enabled,
  pressScaleTier = 'sm',
  pressLightTier = 'high',
  children,
}: {
  enabled: boolean;
  pressScaleTier?: EgGlassPressScaleTier;
  pressLightTier?: EgGlassPressLightTier;
  children: (layer: {
    fieldPressScale?: ReturnType<typeof useMotionPressScale>;
    bindings: FieldPressBindings;
  }) => ReactNode;
}) {
  const useNativePress = shouldUseEgGlassNativePressStack();
  const rnPress = enabled && !useNativePress;
  const pressScale = resolveEgGlassPressScale(pressScaleTier);
  const rnLight = useGlassRnPressLightController(rnPress);
  const fieldPressScale = useMotionPressScale({
    pressRecipe: 'glass',
    pressIntensity: pressScale.pressIntensity,
    enabled: rnPress && pressScale.enabled,
  });
  const depthRef = useRef(0);

  const onPressIn = useCallback(() => {
    if (!rnPress) {
      return;
    }
    if (depthRef.current === 0) {
      triggerGlassPressHaptic();
      fieldPressScale.onPressIn();
      rnLight.onPressIn();
    }
    depthRef.current += 1;
  }, [fieldPressScale, rnLight, rnPress]);

  const onPressOut = useCallback(() => {
    if (!rnPress) {
      return;
    }
    depthRef.current = Math.max(0, depthRef.current - 1);
    if (depthRef.current === 0) {
      fieldPressScale.onPressOut();
      rnLight.onPressOut();
    }
  }, [fieldPressScale, rnLight, rnPress]);

  const bindings = useMemo<FieldPressBindings>(
    () => (rnPress ? { onPressIn, onPressOut } : {}),
    [onPressIn, onPressOut, rnPress],
  );

  const node = children({
    fieldPressScale: rnPress ? fieldPressScale : undefined,
    bindings,
  });

  return (
    <GlassRnPressLightProvider pressLight={rnLight.pressLight} pressLightTier={pressLightTier}>
      <EgGlassBoxFieldPressContext.Provider value={bindings}>{node}</EgGlassBoxFieldPressContext.Provider>
    </GlassRnPressLightProvider>
  );
}