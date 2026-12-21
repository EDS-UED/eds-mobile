import {
  egNavBarNativeStackOptions,
  egNavBarScrollContentReserve,
  shouldUseEgNavBarNativeStack,
  useEgNavBarScroll,
  type EgNavBarAction,
} from '@eds/mobile-components';
import { useNavigation } from 'expo-router';
import { useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { showcaseRnHiddenStackHeaderOptions } from '@/navigation/showcaseEgNavBarDefaults';
import { ShowcaseRnEgNavBarOverlay } from '@/navigation/ShowcaseRnEgNavBarOverlay';
import { showcasePageBackgroundColor } from '@/views/shared/showcaseTheme';
import { useShowcaseThemeContext } from '@/theme/ShowcaseThemeProvider';

export type UseShowcaseStackNavOptions = {
  right?: EgNavBarAction;
  showRight?: boolean;
  /** 与 Tab 首页同构 — 内容区 display 大标题，栏内标题随滚动 `scrollEdgeActive` 显隐。 */
  inlineLargeTitle?: boolean;
  /** 显式 `false` 时栏内不显示标题（如 EgVerify 全屏页）。 */
  showNavTitle?: boolean;
  /** 覆盖默认返回箭头（如 `egVerifyDismissNavAction`）。 */
  leftNavAction?: EgNavBarAction;
};

/**
 * 内层 Stack — iOS 26+ 系统栏（`auto` 静止 hidden · 滚入 soft）；其余 RN `EgNavBar` + `onScroll`。
 */
export function useShowcaseStackNav(title: string, navExtras?: UseShowcaseStackNavOptions) {
  const colors = useShowcaseColors();
  const { colorTheme } = useShowcaseThemeContext();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const native = shouldUseEgNavBarNativeStack();
  /**
   * iOS 26+ scroll edge 写进 `Stack.Screen`（静止 hidden · 滚入 soft）。
   * `nativeScrollEdge: false` — 勿再 `setOptions`，避免和本 options 抢成 automatic/hard。
   */
  const { scrollOffset, onScroll, scrollEventThrottle, scrollEdgeActive } = useEgNavBarScroll({
    nativeScrollEdge: false,
  });
  const showRight = navExtras?.showRight ?? false;
  const right = navExtras?.right;
  const inlineLargeTitle = navExtras?.inlineLargeTitle ?? false;
  const defaultBackAction = useMemo(
    () =>
      ({
        kind: 'icon',
        icon: 'eds-arrow-left-ios',
        accessibilityLabel: '返回',
        onPress: () => navigation.goBack(),
      }) satisfies EgNavBarAction,
    [navigation],
  );
  const leftNavAction = navExtras?.leftNavAction ?? defaultBackAction;
  const showNavTitle =
    navExtras?.showNavTitle === false
      ? false
      : inlineLargeTitle
        ? scrollEdgeActive
        : navExtras?.showNavTitle ?? true;
  const pageBackground = showcasePageBackgroundColor(colors);

  const stackScreenOptions = useMemo(() => {
    if (native) {
      /** 默认返回走栈级 `egNavBarNativeStackScreenOptions`（`canGoBack`）；仅 `leftNavAction` 覆盖时传 `left`。 */
      return ({ navigation: stackNav }: { navigation: { goBack: () => void } }) => ({
        ...egNavBarNativeStackOptions({
          title,
          showLeft: true,
          showRight,
          showTitle: showNavTitle,
          background: 'auto',
          scrollEdgeActive,
          deferScrollEdgeToScrollHandler: false,
          mode: colorTheme,
          left: navExtras?.leftNavAction
            ? {
                ...navExtras.leftNavAction,
                onPress: navExtras.leftNavAction.onPress ?? (() => stackNav.goBack()),
              }
            : undefined,
          right,
        }),
        contentStyle: { backgroundColor: pageBackground },
      });
    }

    return {
      ...showcaseRnHiddenStackHeaderOptions,
      contentStyle: { backgroundColor: pageBackground },
    };
  }, [
    colorTheme,
    native,
    navExtras?.leftNavAction,
    pageBackground,
    right,
    scrollEdgeActive,
    showNavTitle,
    showRight,
    title,
  ]);

  const rnNavBar = useMemo(
    () =>
      native ? null : (
        <ShowcaseRnEgNavBarOverlay
          title={title}
          mode={colorTheme}
          scrollOffset={scrollOffset}
          showTitle={showNavTitle}
          showLeft
          showRight={showRight}
          right={right}
          leftNavAction={leftNavAction}
          onBack={() => navigation.goBack()}
        />
      ),
    [
      colorTheme,
      leftNavAction,
      native,
      navigation,
      right,
      scrollOffset,
      showNavTitle,
      showRight,
      title,
    ],
  );

  const rnScrollPaddingTop = native ? 0 : egNavBarScrollContentReserve(insets.top);

  return {
    onScroll,
    scrollEventThrottle,
    stackScreenOptions: stackScreenOptions as never,
    nativeStackNav: native,
    rnNavBar,
    rnScrollPaddingTop,
  };
}