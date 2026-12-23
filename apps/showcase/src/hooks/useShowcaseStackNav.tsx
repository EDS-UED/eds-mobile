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
      /**
       * `<Stack.Screen options>` 须为对象（与 Tab 首页同构）。
       * 函数 options 不会写入系统栏，内页会落回路由名 / 空标题，scroll edge 也不再跟 hidden→soft。
       * 页级须带 `left`：`showLeft` 且无 `left` 时会把 `headerBackVisible` 写成 true，叠上系统返回。
       */
      return {
        ...egNavBarNativeStackOptions({
          title,
          showLeft: true,
          showRight,
          showTitle: showNavTitle,
          background: 'auto',
          scrollEdgeActive,
          deferScrollEdgeToScrollHandler: false,
          mode: colorTheme,
          left: {
            ...leftNavAction,
            onPress: leftNavAction.onPress ?? (() => navigation.goBack()),
          },
          right,
        }),
        contentStyle: { backgroundColor: pageBackground },
      };
    }

    return {
      ...showcaseRnHiddenStackHeaderOptions,
      contentStyle: { backgroundColor: pageBackground },
    };
  }, [
    colorTheme,
    leftNavAction,
    native,
    navigation,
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