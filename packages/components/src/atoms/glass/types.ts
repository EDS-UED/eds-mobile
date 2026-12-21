import type { ReactNode } from 'react';
import type { ThemeMode } from '../../theme/index.js';
import type { ViewStyle } from 'react-native';
import type { EgGlassPressLightTier } from './glassRnPressLight.js';
import type { EgGlassPressScaleTier } from './egGlassPressScale.js';

export type GlassVariant = 'regular' | 'prominent' | 'clear';

export type GlassShape = 'capsule' | 'small' | 'medium' | 'large' | 'circle';

export type ResolvedGlassVariant = {
  surfaceOpacity: number;
  tintOpacity: number;
  borderOpacity: number;
  highlightOpacity: number;
  innerHighlightOpacity: number;
  refraction: number;
  blur: number;
  saturation: number;
};

export type GlassSurfaceProps = {
  variant?: GlassVariant;
  shape?: GlassShape;
  adaptiveContrast?: boolean;
  /** Web：`attachLiquidGlass` 透镜；默认开启，与 liquid-glass 栈一致。 */
  enhancedRefraction?: boolean;
  mode?: ThemeMode;
  style?: ViewStyle;
  testID?: string;
  children?: ReactNode;
};

export type GlassViewProps = GlassSurfaceProps;

export type GlassInteractionProps = {
  press?: boolean;
  /** RN 点按缩放 — `none` / `xs`–`lg`；默认 `sm` · Semantic `press`。 */
  pressScaleTier?: EgGlassPressScaleTier;
  /** RN 整壳按压提亮 — 高 / 中 / 低（iOS 26+ 原生 `isInteractive` 不读）。 */
  pressLightTier?: EgGlassPressLightTier;
  shimmer?: boolean;
  lightResponse?: boolean;
  deformation?: boolean;
  haptic?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  testID?: string;
  accessibilityLabel?: string;
  style?: ViewStyle;
  /** 按住拖拽橡皮筋 · @default false */
  pressDragStretch?: boolean;
  /**
   * 默认 `true`（Responder 跟手）。键盘附加条须 `false`，改走 Pressable，避免抢走 TextInput 焦点。
   * @default true
   */
  retainPressUntilTouchEnd?: boolean;
  /** 仅短按松手触发 `onPress`。 */
  pressOnQuickTapOnly?: boolean;
  children: ReactNode;
};

export type GlassContainerProps = {
  morph?: boolean;
  style?: ViewStyle;
  testID?: string;
  children: ReactNode;
};

export type GlassControlShape = 'capsule' | 'circle';

/** `toolbar` — UIKit 工具栏默认几何（spacing-5 等）；`component` — Eg* 仅设外框，内边距由 iOS 26 系统玻璃承担（勿叠 RN padding）。 */
export type GlassControlShellLayout = 'toolbar' | 'component';

export type GlassControlShellProps = {
  shape: GlassControlShape;
  /** @default 'toolbar' */
  shellLayout?: GlassControlShellLayout;
  variant?: GlassVariant;
  mode?: ThemeMode;
  haptic?: boolean;
  /** RN fallback — 与 `EgGlassCapsule` 同档。 */
  pressScaleTier?: EgGlassPressScaleTier;
  disabled?: boolean;
  onPress?: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  testID?: string;
  accessibilityLabel?: string;
  style?: ViewStyle;
  /** Pressable 热区；`shellLayout="component"` 时不写 RN padding（避免与原生 inset 相加）。 */
  contentStyle?: ViewStyle;
  /** 按住拖拽橡皮筋（RN `GlassInteraction` 栈）· `EgGlassCapsule` 默认开。 */
  pressDragStretch?: boolean;
  pressOnQuickTapOnly?: boolean;
  children: ReactNode;
};
