import type { ReactElement, ReactNode } from 'react';
import { Platform } from 'react-native';
import { EgNavBarActionView } from './EgNavBarActionView.js';
import { edsFontStyle } from '../../../shared/fontFamily.js';
import { presetBodyMediumStrong } from '../../../shared/typographyStyles.js';
import { getThemeColors } from '../../../theme/index.js';
import type {
  EgNavBarAction,
  EgNavBarBackground,
  EgNavBarProps,
  EgNavBarScrollEdgeEffect as ScrollEdgeEffect,
} from './EgNavBar.types.js';

/** expo-router `Stack.Screen options` / native-stack `screenOptions` 子集。 */
export type EgNavBarNativeStackOptions = {
  headerShown: true;
  headerTransparent: true;
  headerShadowVisible: false;
  title: string;
  headerTitleAlign: 'center';
  headerTitleStyle: {
    fontSize: number;
    fontFamily?: string;
    fontWeight?: '600';
    color: string;
  };
  headerBackVisible: boolean;
  /** iOS 26+ 自定义栏须走 `unstable_header*Items`；legacy 槽勿塞 `EgGlassCapsule`。 */
  headerLeft?: () => ReactNode;
  headerRight?: () => ReactNode;
  unstable_headerLeftItems?: () => ReturnType<typeof egNavBarNativeStackHeaderGlassItem>[];
  unstable_headerRightItems?: () => ReturnType<typeof egNavBarNativeStackHeaderGlassItem>[];
  /** 顶栏 scroll edge；`defer` 的单页 `options` 可省略，由栈级 `screenOptions` 初值 + `useEgNavBarScroll` 接管。 */
  scrollEdgeEffects?: EgNavBarNativeScrollEdgeEffects;
};

/** iOS 26+ RNS — 四边显式 `hidden`，避免只改 `top` 时其它边落回 `automatic`（hard 分割线闪一下）。 */
export type EgNavBarNativeScrollEdgeEffects = {
  top: ScrollEdgeEffect;
  bottom: ScrollEdgeEffect;
  left: ScrollEdgeEffect;
  right: ScrollEdgeEffect;
};

export function egNavBarNativeScrollEdgeEffects(top: ScrollEdgeEffect): EgNavBarNativeScrollEdgeEffects {
  return { top, bottom: 'hidden', left: 'hidden', right: 'hidden' };
}

export type EgNavBarNativeStackOptionsInput = Pick<
  EgNavBarProps,
  | 'title'
  | 'left'
  | 'right'
  | 'showLeft'
  | 'showTitle'
  | 'showRight'
  | 'background'
  | 'scrollEdgeEffect'
  | 'mode'
> & {
  /** `background="auto"` — 内容已滚入栏下（`useEgNavBarScroll().scrollEdgeActive`）；静止 `hidden` · 滚入 `soft`。 */
  scrollEdgeActive?: boolean;
  /**
   * iOS 26+ scroll edge 由 `useEgNavBarScroll` `setOptions` 单源驱动时设为 `true` —
   * 本函数不写入 `scrollEdgeEffects`（避免静态 options 与 `useEgNavBarScroll` `setOptions` 争抢）；初值 hidden 由 focus / `useLayoutEffect`（EgPage 挂载）下发。
   */
  deferScrollEdgeToScrollHandler?: boolean;
};

/** 系统栏 scroll edge（iOS 26+ 页面）：`auto` 静止 `hidden`、滚入栏下 `soft`；`visible` 常显 `soft`；`hidden` 常隐。 */
export function resolveEgNavBarScrollEdge(
  background: EgNavBarBackground,
  scrollEdgeActive = false,
): ScrollEdgeEffect {
  if (background === 'visible') return 'soft';
  if (background === 'hidden') return 'hidden';
  return scrollEdgeActive ? 'soft' : 'hidden';
}

/** iOS 26+ 页面 native stack 顶栏 — 禁止向 RNS 下发 `automatic`（易呈 hard 分割线）。 */
export function resolveEgNavBarNativeScrollEdgeTop(
  scrollEdgeEffect: ScrollEdgeEffect | undefined,
  background: EgNavBarBackground,
  scrollEdgeActive: boolean,
): Extract<ScrollEdgeEffect, 'soft' | 'hard' | 'hidden'> {
  const resolved = scrollEdgeEffect ?? resolveEgNavBarScrollEdge(background, scrollEdgeActive);
  if (resolved === 'automatic') return 'soft';
  return resolved;
}

/** `background="auto"` 且未固定 `scrollEdgeEffect`（含 `'automatic'` 视同缺省）— 单页 `options` 不写 `scrollEdgeEffects`。 */
export function shouldDeferEgNavBarNativeScrollEdge(
  background: EgNavBarBackground = 'auto',
  scrollEdgeEffect?: EgNavBarProps['scrollEdgeEffect'],
  deferScrollEdgeToScrollHandler?: boolean,
): boolean {
  if (deferScrollEdgeToScrollHandler != null) return deferScrollEdgeToScrollHandler;
  return background === 'auto' && (scrollEdgeEffect == null || scrollEdgeEffect === 'automatic');
}

/**
 * iOS 26+ 系统栏 scroll edge 依赖非空 `title`；`showTitle: false` 时仍须保留文案并透明隐藏。
 * 未传或全空白时用单空格占位（勿下发 `''`）。
 */
export function resolveEgNavBarNativeStackTitle(title: string | undefined): string {
  const trimmed = title?.trim();
  return trimmed ? trimmed : ' ';
}

function NativeBarItem({ action, mode }: { action: EgNavBarAction; mode: EgNavBarProps['mode'] }) {
  return <EgNavBarActionView action={action} mode={mode} />;
}

/** iOS 26+ — 单颗栏项；须配合 `unstable_header*Items` + `hidesSharedBackground`（勿用 legacy `headerLeft` 叠 GlassView）。 */
export function egNavBarNativeStackHeaderGlassItem(
  element: ReactElement,
): {
  type: 'custom';
  element: ReactElement;
  hidesSharedBackground: true;
} {
  return { type: 'custom', element, hidesSharedBackground: true };
}

/**
 * iOS 26+ — 导航栏交给系统 `UINavigationBar`（Liquid Glass + scroll edge effect）。
 * 自定义栏项：`EgNavBarActionView`（`EgGlassCapsule`）+ `unstable_header*Items`（`egNavBarNativeStackHeaderGlassItem`）。
 *
 * `<Stack.Screen options={egNavBarNativeStackOptions({ title: '详情' })} />`
 */
export function egNavBarNativeStackOptions(input: EgNavBarNativeStackOptionsInput): EgNavBarNativeStackOptions {
  const {
    title,
    left,
    right,
    showLeft = true,
    showTitle = true,
    showRight = true,
    background = 'auto',
    scrollEdgeEffect,
    scrollEdgeActive = false,
    deferScrollEdgeToScrollHandler,
    mode = 'light',
  } = input;
  const deferScrollEdge = shouldDeferEgNavBarNativeScrollEdge(
    background,
    scrollEdgeEffect,
    deferScrollEdgeToScrollHandler,
  );
  const edgeActiveForOptions = deferScrollEdge ? false : scrollEdgeActive;
  const scrollEdgeEffects = deferScrollEdge
    ? undefined
    : egNavBarNativeScrollEdgeEffects(
        resolveEgNavBarNativeScrollEdgeTop(scrollEdgeEffect, background, edgeActiveForOptions),
      );
  const color = getThemeColors(mode)['text-base-primary'] as string;
  const titlePreset = presetBodyMediumStrong();
  const nativeTitle = resolveEgNavBarNativeStackTitle(title);
  const titleFont: { fontWeight?: '600'; fontFamily?: string } =
    Platform.OS === 'ios'
      ? { fontWeight: '600' }
      : (edsFontStyle('600') as { fontFamily?: string });

  const options: EgNavBarNativeStackOptions = {
    headerShown: true,
    headerTransparent: true,
    headerShadowVisible: false,
    title: nativeTitle,
    headerTitleAlign: 'center',
    headerTitleStyle: {
      fontSize: titlePreset.fontSize as number,
      ...titleFont,
      color: showTitle ? color : 'transparent',
    },
    headerBackVisible: showLeft && left == null,
    headerLeft: undefined,
    headerRight: undefined,
    ...(scrollEdgeEffects ? { scrollEdgeEffects } : null),
  };

  if (showLeft && left) {
    options.unstable_headerLeftItems = () => [
      egNavBarNativeStackHeaderGlassItem(<NativeBarItem action={left} mode={mode} />),
    ];
  } else if (!showLeft) {
    options.unstable_headerLeftItems = () => [];
  }
  /** `showLeft && !left` — 不写 `unstable_headerLeftItems`，保留栈级 `egNavBarNativeStackScreenOptions` 的 `canGoBack` 返回钮。 */

  if (showRight && right) {
    options.unstable_headerRightItems = () => [
      egNavBarNativeStackHeaderGlassItem(<NativeBarItem action={right} mode={mode} />),
    ];
  }

  return options;
}

export type EgNavBarNativeStackScreenOptionsInput = Pick<
  EgNavBarProps,
  'background' | 'scrollEdgeEffect' | 'mode'
> & {
  /** 返回动作（Stack `screenOptions` 回调里的 `navigation.goBack`）。 */
  onBack: () => void;
  /** 返回钮无障碍文案（默认「返回」）。 */
  backAccessibilityLabel?: string;
};

/**
 * iOS 26+ — 整个 Stack 的 `screenOptions`：系统 `UINavigationBar` + EDS 标题 / 返回。
 * 标题由各路由 `title` / `<Stack.Title>` 提供；栈底页无返回。
 */
export function egNavBarNativeStackScreenOptions({
  onBack,
  background = 'auto',
  scrollEdgeEffect,
  mode = 'light',
  backAccessibilityLabel = '返回',
}: EgNavBarNativeStackScreenOptionsInput) {
  const deferScrollEdge = shouldDeferEgNavBarNativeScrollEdge(background, scrollEdgeEffect);
  const { title: _title, headerLeft: _left, headerRight: _right, ...base } = egNavBarNativeStackOptions({
    background,
    scrollEdgeEffect,
    mode,
    deferScrollEdgeToScrollHandler: deferScrollEdge,
  });
  const back: EgNavBarAction = {
    kind: 'icon',
    icon: 'eds-arrow-left-ios',
    accessibilityLabel: backAccessibilityLabel,
    onPress: onBack,
  };

  return {
    ...base,
    headerLargeTitleEnabled: false,
    headerBackVisible: false,
    headerLeft: undefined,
    unstable_headerLeftItems: ({ canGoBack }: { canGoBack?: boolean }) =>
      canGoBack
        ? [egNavBarNativeStackHeaderGlassItem(<NativeBarItem action={back} mode={mode} />)]
        : [],
  };
}

