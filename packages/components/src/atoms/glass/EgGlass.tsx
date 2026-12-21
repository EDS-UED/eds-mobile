import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  LayoutChangeEvent,
  PixelRatio,
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { EgDivider } from '../divider/divider/EgDivider.js';
import { GlassBoxEffectLayers } from './GlassBoxEffectLayers.js';
import {
  GlassBoxEdgeInsetLayers,
  GlassBoxEdgeOuterLayers,
  isGlassBoxEdgeInsetLayer,
  isGlassBoxEdgeOuterLayer,
} from './GlassBoxEdgeLayers.js';
import { resolveGlassBoxSmoothCurve } from './glassBoxSmoothPath.js';
import { GlassBoxInsetHighlightOverlay } from './GlassBoxInsetHighlightOverlay.js';
import { GlassRnPressLightVeil } from './GlassRnPressLightVeil.js';
import { rnGlassBoxOuterShadowHostStyle } from './glassBoxRnStyle.js';
import {
  capGlassBoxBorderRadius,
  glassBoxCornerStyle,
  glassBoxRadiusStyle,
} from './resolveGlassBoxGeometry.js';
import {
  resolveGlassBoxComposition,
  type EgGlassBlurTier,
  type EgGlassFaceTier,
  type EgGlassShadowTier,
  type GlassBoxClassName,
} from './resolveGlassBox.js';
import { isIos26OrLater } from '../../shared/iosVersion.js';
import { getThemeColors, type ThemeMode } from '../../theme/index.js';
import {
  isAndroidSmoothCornerAvailable,
  SmoothCornerView,
} from '../../shared/smoothCorner/SmoothCornerView.js';
import { rnColorFromHex } from './glassBoxRnStyle.js';
import { formatRgba, parseHexColor } from './glassBoxColorUtils.js';
import { useGlassMaskNativeEdge } from './GlassMaskScrollEdge.js';
import { getBlurTargetView } from './nativeBlur.js';
import { GlassInteraction } from './GlassInteraction.js';
import type { EgGlassPressLightTier } from './glassRnPressLight.js';
import type { EgGlassPressScaleTier } from './egGlassPressScale.js';
import { getNativeGlassView } from './nativeLiquidGlass.js';
import { shouldUseEgGlassNativeStack } from './resolveEgGlassStack.js';

const HOST_RADIUS_KEYS = [
  'borderRadius',
  'borderCurve',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
  'borderTopStartRadius',
  'borderTopEndRadius',
  'borderBottomStartRadius',
  'borderBottomEndRadius',
] as const;

/**
 * 宿主圆角由 EgGlass 统一下发：`style.borderRadius` 视为该盒圆角（如胶囊 `radius-full`），
 * 本体 / RN 阴影 / 平滑边缘层同一半径；外部圆角键不得单独作用于宿主，否则阴影与本体错位。
 */
function splitGlassHostStyle(style: StyleProp<ViewStyle> | undefined): {
  hostStyle: ViewStyle;
  styleRadius?: number;
} {
  const flat: Record<string, unknown> = { ...((style ? StyleSheet.flatten(style) : null) ?? {}) };
  const styleRadius = typeof flat.borderRadius === 'number' ? flat.borderRadius : undefined;
  for (const key of HOST_RADIUS_KEYS) {
    delete flat[key];
  }
  return { hostStyle: flat as ViewStyle, styleRadius };
}

/** Sheets 卡片 · Effect `glass-sheets-box`（`radius-2xl` · `box-flotation` · `stroke-xs` + `stroke-same-black-shallow` · shallow 阴影）。 */
export const EG_GLASS_SHEETS_BOX = 'glass-sheets-box' as const satisfies GlassBoxClassName;

export type EgGlassProps = {
  /** Effect 场景 class — 与 Figma Glass Box / `resolveGlassBoxComposition` 一致。 */
  box: GlassBoxClassName;
  mode?: ThemeMode;
  style?: StyleProp<ViewStyle>;
  /**
   * Showcase / 详情 preview：置于 blur 背后的色块（须填满玻璃裁切区），
   * 保证 iOS `BlurView` 在同一 subtree 内采样到背衬；Android 用内置 `BlurTargetView` + `previewBackdrop` 作采样源（页面级 `GlassBlurBackdrop` 内嵌时 scope target 无效）。
   */
  previewBackdrop?: ReactNode;
  children?: ReactNode;
  testID?: string;
  /** `glass-mask-box` module 底线 — 仅 Android · iOS ≤25 RN 遮罩（hard）；iOS 26+ 由系统 scroll edge 承载。 */
  maskModuleDivider?: boolean;
  /**
   * iOS 26+ 处于 `GlassMaskScrollEdgeScope` 时默认不绘 RN `glass-mask-box`。
   * 设为 `true` 仍绘制 `eds-blur-glass`（如 EgSheets 拖拽条）。
   */
  forceBackdropBlur?: boolean;
  /** 覆盖组合层圆角（如 Toast 胶囊 `radius-full`）。 */
  borderRadiusOverride?: number;
  /** 仅 `glass-box` — 室外投影档位（场景组件内 preset，如 `EG_GLASS_BOX_CAPSULE`）。 */
  glassShadow?: EgGlassShadowTier;
  /** 仅 `glass-box` — 填充面：`gradient`（Menu 渐变）· `fill`（Button `glass-face-button`）。 */
  glassFace?: EgGlassFaceTier;
  /** 仅 `glass-box` — 背衬模糊：`none` 关 · `shallow` / `deep` 开（同为 `eds-blur-glass`）。 */
  glassBlur?: EgGlassBlurTier;
  /** iOS 26+ `GlassView` 样式 · 菜单 / 面板常用 `clear`（默认 `regular`）。 */
  nativeLiquidGlassStyle?: 'clear' | 'regular';
  /**
   * iOS 26+ `glass-box` · 外层 `GlassView` `isInteractive`（按压 / 形变对齐系统，同 `GlassControlShell`）。
   * Android / iOS ≤25 不读此 prop — 按压由 `GlassInteraction` 或 `EgGlassBoxFieldCapsule` 兜底。
   */
  interactive?: boolean;
  /** 仅 RN 按压提亮 veil · `interactive` / `GlassInteraction` 栈；默认 `high`。 */
  pressLightTier?: EgGlassPressLightTier;
  /** RN 点按缩放 · `interactive` + `GlassInteraction` / field press；默认 `sm`。 */
  pressScaleTier?: EgGlassPressScaleTier;
  /**
   * 键盘附加条等：子节点 `box-none` 直触圆钮 · iOS 26+ 条体走原生 `GlassView isInteractive`；RN 栈壳层 `GlassInteraction`（`pressLightTier` / `pressScaleTier`）。
   */
  interactivePassthroughChildren?: boolean;
};

/**
 * Effect Glass Box — **iOS 26+** 液态玻璃盒（`GlassView` · button / menu / tabbar / gray）；
 * **Android · iOS ≤25** · **`glass-sheets-box`** 各端 expo-blur + token 叠色 / `boxShadow`。
 * `glass-mask-box` scroll edge。
 *
 * ## `glass-mask-box`（置顶遮罩 · Mask Box）
 *
 * 与 `glass-button-box` 等同属 Glass Box，但语义为**滚动缘 / 顶栏遮罩**；叠色对齐 `eds-scroll-edge-effect`，模糊走 **遮罩深** `eds-blur-glass`（BlurGlass）。
 *
 * ### 选用顺序（`GlassMaskBackdrop` · NavBar 等）
 *
 * 1. **原生** — iOS 26+：系统 `scrollEdgeEffectStyle`；静止 `hidden`，内容滚入栏下 `soft`。不绘 RN。
 * 2. **遮罩浅** — iOS 26 以下：`EgScrollEdgeEffect`（RN 栈默认）。
 * 3. **遮罩深** — Android：强制本 `box`（毛玻璃 · `eds-blur-glass`）；背衬模糊需 `GlassBlurScope` + `GlassBlurBackdrop`。
 *
 * ### 兜底逻辑（遮罩深 · 本 `box`）
 *
 * iOS 26 以下遮罩浅用不了（`expo-blur` / `expo-linear-gradient` 原生模块未链接）时，`GlassMaskBackdrop` 自动改绘 `EgGlass box="glass-mask-box"`（BlurGlass 深模糊）。
 *
 * 在原生区内单独 `EgGlass box="glass-mask-box"` 时仅返回 children（系统已承载 scroll edge）。
 */
export function EgGlass({
  box,
  mode = 'light',
  style,
  previewBackdrop,
  children,
  testID,
  maskModuleDivider = false,
  forceBackdropBlur = false,
  borderRadiusOverride,
  glassShadow,
  glassFace,
  glassBlur,
  nativeLiquidGlassStyle = 'regular',
  interactive = false,
  pressLightTier = 'high',
  pressScaleTier = 'sm',
  interactivePassthroughChildren = false,
}: EgGlassProps) {
  const composition = useMemo(
    () => resolveGlassBoxComposition(box, mode, { glassShadow, glassFace, glassBlur }),
    [box, glassBlur, glassFace, glassShadow, mode],
  );
  const colors = getThemeColors(mode);
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const previewBlurTargetRef = useRef<ComponentRef<typeof View>>(null);
  const PreviewBlurTargetView = Platform.OS === 'android' && previewBackdrop ? getBlurTargetView() : null;

  const maskBox = box === 'glass-mask-box';
  const nativeMaskEdge = useGlassMaskNativeEdge();
  const { hostStyle, styleRadius } = useMemo(() => splitGlassHostStyle(style), [style]);
  const compositionRadius = borderRadiusOverride ?? styleRadius ?? composition.borderRadius;
  const radiusStyle = glassBoxRadiusStyle(box, compositionRadius);
  const borderWidth = maskBox ? 0 : (composition.border?.width ?? 0);
  const baseRadius =
    typeof radiusStyle.borderRadius === 'number' ? radiusStyle.borderRadius : 0;
  const borderRadius = capGlassBoxBorderRadius(baseRadius, layout.width, layout.height);
  const cornerStyle = glassBoxCornerStyle(borderRadius, layout.width, layout.height);

  const borderHex = composition.border?.color ?? (colors['stroke-base-quaternary'] as string);
  /** 亚像素描边（如 stroke-xs 0.2）在弯角处抗锯齿后断线 → 至少 1 物理像素，透明度按宽度比补偿，视觉深浅不变。 */
  const minStrokeWidth = 1 / PixelRatio.get();
  const strokeWidth = borderWidth > 0 ? Math.max(borderWidth, minStrokeWidth) : 0;
  const borderRgb = parseHexColor(borderHex);
  const borderColor =
    borderRgb && strokeWidth > borderWidth
      ? formatRgba({ ...borderRgb, a: borderRgb.a * (borderWidth / strokeWidth) })
      : rnColorFromHex(borderHex);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
  }, []);

  const outerShadows = maskBox ? [] : composition.shadows;
  const smoothCurve = resolveGlassBoxSmoothCurve(layout.width, layout.height, borderRadius);
  const edgeOuterShadows = smoothCurve ? outerShadows.filter(isGlassBoxEdgeOuterLayer) : [];
  const edgeInsetShadows = smoothCurve ? outerShadows.filter(isGlassBoxEdgeInsetLayer) : [];
  const rnShadows = smoothCurve
    ? outerShadows.filter((layer) => !isGlassBoxEdgeOuterLayer(layer) && !isGlassBoxEdgeInsetLayer(layer))
    : outerShadows;

  const shadowHostStyle: ViewStyle = {
    ...cornerStyle,
    backgroundColor: 'transparent',
    overflow: 'visible',
    ...rnGlassBoxOuterShadowHostStyle(rnShadows),
  };

  if (maskBox && nativeMaskEdge && !forceBackdropBlur) {
    return (
      <View style={StyleSheet.flatten([styles.shadowHost, style])} testID={testID}>
        {children}
      </View>
    );
  }

  const useNativeLiquid = shouldUseEgGlassNativeStack(box);
  const NativeGlassView = useNativeLiquid ? getNativeGlassView() : null;

  if (useNativeLiquid && NativeGlassView) {
    /** 系统玻璃自带边缘环 / 侧边；spec 中 0 模糊外阴影是 RN 栈对它的复刻，叠加会画两遍。 */
    const nativeShadowLayers = interactive
      ? []
      : outerShadows.filter((layer) => layer.blurRadius > 0);
    const nativeShadowHostStyle: ViewStyle = {
      ...cornerStyle,
      backgroundColor: 'transparent',
      overflow: 'visible',
      ...rnGlassBoxOuterShadowHostStyle(nativeShadowLayers),
    };

    if (interactive) {
      /** 子节点在 `GlassView` 内承接触摸形变；`previewBackdrop` 与静止态相同，绘在玻璃层背后（Showcase 色轮须被模糊采到）。 */
      const interactiveHostStyle = StyleSheet.flatten([
        styles.shadowHost,
        styles.nativeInteractiveShell,
        hostStyle,
        cornerStyle,
        nativeShadowHostStyle,
      ]) as ViewStyle;
      /** 勿 `absoluteFill` — 须随子节点撑高（如 Input Control 条）；形态仍由 `cornerStyle` 裁剪。 */
      const interactiveGlassStyle: ViewStyle = {
        alignSelf: 'stretch',
        width: '100%',
        ...cornerStyle,
      };

      return (
        <View
          style={StyleSheet.flatten([
            interactiveHostStyle,
            interactivePassthroughChildren ? styles.passthroughHost : null,
          ]) as ViewStyle}
          onLayout={onLayout}
          testID={testID}
        >
          {previewBackdrop ? (
            <View pointerEvents="none" style={styles.previewBackdrop}>
              {previewBackdrop}
            </View>
          ) : null}
          {interactivePassthroughChildren ? (
            /** iOS 26+ 原生 `isInteractive`；子节点 `box-none` 直触（Input Control 圆钮 · 勿叠 RN `GlassInteraction`）。 */
            <NativeGlassView
              isInteractive
              glassEffectStyle={nativeLiquidGlassStyle}
              colorScheme={mode === 'dark' ? 'dark' : 'light'}
              style={interactiveGlassStyle}
            >
              <View pointerEvents="box-none" style={styles.passthroughChildren}>
                {children}
              </View>
            </NativeGlassView>
          ) : (
            <NativeGlassView
              isInteractive
              glassEffectStyle={nativeLiquidGlassStyle}
              colorScheme={mode === 'dark' ? 'dark' : 'light'}
              style={interactiveGlassStyle}
            >
              {children}
            </NativeGlassView>
          )}
        </View>
      );
    }

    const nativeGlassStyle: ViewStyle = {
      ...StyleSheet.absoluteFill,
      ...cornerStyle,
    };

    return (
      <View
        style={StyleSheet.flatten([styles.shadowHost, hostStyle, nativeShadowHostStyle]) as ViewStyle}
        onLayout={onLayout}
        testID={testID}
      >
        {previewBackdrop ? (
          <View pointerEvents="none" style={styles.previewBackdrop}>
            {previewBackdrop}
          </View>
        ) : null}
        <NativeGlassView
          pointerEvents="none"
          isInteractive={false}
          glassEffectStyle={nativeLiquidGlassStyle}
          colorScheme={mode === 'dark' ? 'dark' : 'light'}
          style={nativeGlassStyle}
        />
        {children}
      </View>
    );
  }

  const nativeSmoothCorner = isAndroidSmoothCornerAvailable();
  const rnBorder = borderWidth > 0 && !nativeSmoothCorner;
  const clipStyle: ViewStyle = {
    ...StyleSheet.absoluteFill,
    ...cornerStyle,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  };
  /** 描边独立叠在玻璃层之上 — 画在裁切层自身时，continuous 拐角会被内部 blur / 叠色盖住（看似断线）。 */
  const strokeStyle: ViewStyle = {
    ...StyleSheet.absoluteFill,
    ...cornerStyle,
    borderStyle: 'solid',
    borderWidth: strokeWidth,
    borderColor,
    /** iOS 仅在裁切时交给 CALayer 画边（随 `borderCurve`）；否则 RN 自绘圆弧，与平滑本体错位。 */
    overflow: 'hidden',
  };

  const rnHostStyle = StyleSheet.flatten([
    styles.shadowHost,
    interactive ? styles.rnInteractiveHost : null,
    hostStyle,
    shadowHostStyle,
  ]) as ViewStyle;

  const maskModuleDividerNode =
    maskBox && maskModuleDivider && !isIos26OrLater() ? (
      <View style={styles.maskModuleDivider} pointerEvents="none" collapsable={false}>
        <EgDivider variant="module" mode={mode} orientation="horizontal" />
      </View>
    ) : null;

  const rnChromeLayers = (
    <>
      {smoothCurve ? (
        <GlassBoxEdgeOuterLayers
          layers={edgeOuterShadows}
          curve={smoothCurve}
          width={layout.width}
          height={layout.height}
          radius={borderRadius}
        />
      ) : null}
      <SmoothCornerView
        style={clipStyle}
        pointerEvents="none"
        radius={borderRadius}
        strokeWidth={nativeSmoothCorner ? strokeWidth : undefined}
        strokeColor={nativeSmoothCorner && borderWidth > 0 ? borderColor : undefined}
      >
        {previewBackdrop ? (
          PreviewBlurTargetView ? (
            <PreviewBlurTargetView
              ref={previewBlurTargetRef}
              pointerEvents="none"
              style={styles.previewBackdrop}
            >
              {previewBackdrop}
            </PreviewBlurTargetView>
          ) : (
            <View pointerEvents="none" style={styles.previewBackdrop}>
              {previewBackdrop}
            </View>
          )
        ) : null}
        <GlassBoxEffectLayers
          mode={mode}
          composition={composition}
          blurTargetRefOverride={PreviewBlurTargetView ? previewBlurTargetRef : undefined}
        />
        <GlassBoxInsetHighlightOverlay shadows={rnShadows} cornerStyle={cornerStyle} />
        {interactive ? <GlassRnPressLightVeil mode={mode} cornerStyle={cornerStyle} /> : null}
        {smoothCurve ? (
          <GlassBoxEdgeInsetLayers
            layers={edgeInsetShadows}
            curve={smoothCurve}
            width={layout.width}
            height={layout.height}
            radius={borderRadius}
          />
        ) : null}
      </SmoothCornerView>
      {rnBorder ? <View pointerEvents="none" style={strokeStyle} /> : null}
      {maskModuleDividerNode}
    </>
  );

  /** 键盘附加条：子钮直触 · 壳层仍 `GlassInteraction` 按压缩放/提亮，勿包进 Pressable 抢输入焦点。 */
  if (interactive && interactivePassthroughChildren) {
    const interactiveHitStyle = StyleSheet.flatten([
      styles.passthroughPressHost,
      hostStyle,
    ]) as ViewStyle;
    return (
      <View style={[rnHostStyle, styles.passthroughHost]} onLayout={onLayout} testID={testID}>
        <GlassInteraction
          press
          pressScaleTier={pressScaleTier}
          pressLightTier={pressLightTier}
          haptic
          retainPressUntilTouchEnd={false}
          testID={testID ? `${testID}-press` : undefined}
          style={interactiveHitStyle}
        >
          <View pointerEvents="none" style={styles.passthroughChromeUnderlay}>
            {rnChromeLayers}
          </View>
          <View pointerEvents="box-none" style={styles.passthroughChildren}>
            {children}
          </View>
        </GlassInteraction>
      </View>
    );
  }

  const rnTree = (
    <View style={rnHostStyle} onLayout={onLayout} testID={interactive ? undefined : testID}>
      {rnChromeLayers}
      {children}
    </View>
  );

  if (interactive) {
    const interactiveHitStyle = StyleSheet.flatten([styles.rnInteractiveHit, hostStyle]) as ViewStyle;
    return (
      <GlassInteraction
        press
        pressScaleTier={pressScaleTier}
        pressLightTier={pressLightTier}
        haptic
        testID={testID}
        style={interactiveHitStyle}
      >
        {rnTree}
      </GlassInteraction>
    );
  }

  return rnTree;
}

const styles = StyleSheet.create({
  shadowHost: {
    position: 'relative',
  },
  previewBackdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  /** 勿 `overflow: 'hidden'` — 会裁切 `isInteractive` 按压形变（对齐 `GlassControlShell`）。 */
  nativeInteractiveShell: {
    overflow: 'visible',
  },
  rnInteractiveHost: {
    overflow: 'visible',
  },
  /** RN `interactive` 按压壳 — 尺寸由内层 `hostStyle`（`style` 宽高）决定，勿 `absoluteFill` 脱离预览盒。 */
  rnInteractiveHit: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  passthroughHost: {
    position: 'relative',
  },
  passthroughPressHost: {
    alignSelf: 'stretch',
    width: '100%',
  },
  passthroughChromeUnderlay: {
    ...StyleSheet.absoluteFill,
  },
  passthroughChildren: {
    alignSelf: 'stretch',
    width: '100%',
  },
  maskModuleDivider: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    zIndex: 10,
    elevation: 10,
  },
});
