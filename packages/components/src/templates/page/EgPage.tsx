import type { ComponentProps } from 'react';
import { createContext, useCallback, useContext } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useEgSplitPagePane } from '../split-page/EgSplitPage.js';
import { EgPageNavChrome } from '../_shared/EgPageNavChrome.js';

import { EgInputControlAccessoryScreenHost } from '../../molecules/button/link/input-control/egInputControlAccessoryOutlet.js';
import { useEgNavBarScroll } from '../../organisms/tab-bar/nav-bar/useEgNavBarScroll.js';
import { EG_SCROLL_INDICATOR_HIDDEN } from '../../shared/scrollIndicator.js';
import { getThemeColors } from '../../theme/index.js';
import { EgPageChromeInsetProvider } from '../_shared/egPageChromeInset.js';
import {
  EG_PAGE_CONTENT_PADDING_BOTTOM,
  EG_PAGE_CONTENT_PADDING_HORIZONTAL,
  EG_PAGE_CONTENT_PADDING_TOP,
  resolveEgPageNavContentInsetTop,
  resolveEgPageScrollContentStyle,
  resolveEgPageScrollPaddingTop,
} from '../_shared/egPageContentLayout.js';
import {
  EgPageContentWaveProvider,
} from '../../shared/motion/EgPageContentReveal.js';
import { PAGE_CONTENT_REVEAL_STAGGER_CAP } from '../../shared/motion/contentRevealWaveMotion.js';
import type { EgPageProps } from './EgPage.types.js';

/** 与 `egPageScreenOptions({ spring })` 同语义 · 默认开。栈转场读 `egPageScreenOptions`，本 context 供页内读取。 */
export const EgPageSpringContext = createContext(true);

/**
 * Templates · 页面本体（motion-page 叠在导航栈上，业务只维护本组件内的内容）。
 *
 * 默认边距：左右 spacing-5 · 顶 lg 12px（+ 顶栏占位）· 底 spacing-10 40px。
 * 业务传 `contentPadding*` 或 `contentContainerStyle` 时以业务为准（后者同键后写覆盖）。
 */
export function EgPage({
  mode = 'light',
  navBar,
  children,
  style,
  contentContainerStyle,
  topInset = 0,
  scrollTopInset,
  contentInsetAdjustmentBehavior = 'automatic',
  nativeScrollEdge = true,
  onScroll,
  scrollEventThrottle,
  scrollViewRef,
  contentPaddingHorizontal,
  contentPaddingTop,
  contentPaddingBottom,
  contentWave = false,
  contentWaveBlockCount,
  spring = true,
  scrollEnabled = true,
  testID,
  ...rest
}: EgPageProps) {
  const colors = getThemeColors(mode);
  const navScroll = useEgNavBarScroll({ nativeScrollEdge });
  const inSplitPane = useEgSplitPagePane() != null;
  const usePageNavChrome = navBar != null && !inSplitPane;

  const renderPageBody = ({
    paddingTop,
    rootStyle,
    contentStyle,
    handleScroll,
    insetBehavior,
    throttle,
    navContentInsetTop,
  }: {
    paddingTop: number;
    rootStyle: StyleProp<ViewStyle>;
    contentStyle: StyleProp<ViewStyle>;
    handleScroll: ComponentProps<typeof ScrollView>['onScroll'];
    insetBehavior: 'automatic' | 'never';
    throttle: number | undefined;
    navContentInsetTop: number;
  }) => {
    const resolvedWaveBlocks =
      contentWaveBlockCount ?? PAGE_CONTENT_REVEAL_STAGGER_CAP + 1;
    const waveActive = contentWave && resolvedWaveBlocks > 0;
    const waved = waveActive ? (
      <EgPageContentWaveProvider enabled blockCount={resolvedWaveBlocks}>
        {children}
      </EgPageContentWaveProvider>
    ) : (
      children
    );
    const inner = <EgPageSpringContext.Provider value={spring}>{waved}</EgPageSpringContext.Provider>;
    const body = (
      <EgPageChromeInsetProvider value={{ navContentInsetTop }}>{inner}</EgPageChromeInsetProvider>
    );

    if (scrollEnabled === false) {
      return (
        <View style={rootStyle}>
          <View style={[contentStyle, { flex: 1 }] as StyleProp<ViewStyle>}>{body}</View>
        </View>
      );
    }

    return (
      <ScrollView
        ref={scrollViewRef as ComponentProps<typeof ScrollView>['ref']}
        style={rootStyle}
        contentContainerStyle={contentStyle}
        contentInsetAdjustmentBehavior={insetBehavior}
        onScroll={handleScroll}
        scrollEventThrottle={throttle ?? navScroll.scrollEventThrottle}
        scrollEnabled={scrollEnabled}
        {...rest}
        {...EG_SCROLL_INDICATOR_HIDDEN}
      >
        {body}
      </ScrollView>
    );
  };

  if (usePageNavChrome && navBar) {
    return (
      <EgPageNavChrome navBar={navBar} mode={mode} nativeScrollEdge={nativeScrollEdge} testID={testID}>
        {(chrome) => {
          const resolvedTop = contentPaddingTop ?? EG_PAGE_CONTENT_PADDING_TOP;
          /**
           * 显式 `scrollTopInset`（含 0）表示业务自己排顶距 — 不再把导航栏高度垫进内容。
           * 未传则仍用顶栏占位（状态栏 + 栏高）。
           */
          const pageReserve =
            scrollTopInset !== undefined ? scrollTopInset : chrome.navContentInsetTop;
          const insetBehavior =
            scrollTopInset !== undefined
              ? contentInsetAdjustmentBehavior
              : chrome.contentInsetAdjustmentBehavior;
          const paddingTop = resolveEgPageScrollPaddingTop({
            contentInsetAdjustmentBehavior: insetBehavior,
            topInset: 0,
            scrollTopInset: pageReserve,
            contentPaddingTop: resolvedTop,
          });
          const appliedNavInset = resolveEgPageNavContentInsetTop({
            contentInsetAdjustmentBehavior: insetBehavior,
            scrollTopInset: pageReserve,
          });
          const rootStyle = [
            { flex: 1, backgroundColor: colors['box-page'] as string },
            style,
            chrome.contentSideStyle,
          ] as StyleProp<ViewStyle>;
          const contentStyle = [
            resolveEgPageScrollContentStyle({
              contentPaddingHorizontal:
                contentPaddingHorizontal ?? EG_PAGE_CONTENT_PADDING_HORIZONTAL,
              contentPaddingBottom: contentPaddingBottom ?? EG_PAGE_CONTENT_PADDING_BOTTOM,
            }),
            { paddingTop },
            contentContainerStyle,
          ] as StyleProp<ViewStyle>;
          const handleScroll: ComponentProps<typeof ScrollView>['onScroll'] = (event) => {
            chrome.onScroll(event);
            onScroll?.(event);
          };
          /**
           * iOS 26+ 且 `nativeScrollEdge` 时，页内顶栏把内容放进 `GlassMaskScrollEdgeHost` 的 ScreenStack。
           * 附加条必须和 TextInput 同屏，出口在栈外时 `didMoveToWindow` 绑不上，
           * 密码框会露出系统 Passwords 条，逐字 `reloadInputViews` 还会闪。
           */
          return (
            <EgInputControlAccessoryScreenHost>
              {renderPageBody({
                paddingTop,
                rootStyle,
                contentStyle,
                handleScroll,
                insetBehavior,
                throttle: chrome.scrollEventThrottle,
                navContentInsetTop: appliedNavInset,
              })}
            </EgInputControlAccessoryScreenHost>
          );
        }}
      </EgPageNavChrome>
    );
  }

  const handleScroll = useCallback(
    (event: Parameters<NonNullable<EgPageProps['onScroll']>>[0]) => {
      navScroll.onScroll(event);
      onScroll?.(event);
    },
    [navScroll.onScroll, onScroll],
  );
  const resolvedTop = contentPaddingTop ?? EG_PAGE_CONTENT_PADDING_TOP;
  const paddingTop = resolveEgPageScrollPaddingTop({
    contentInsetAdjustmentBehavior,
    topInset,
    scrollTopInset,
    contentPaddingTop: resolvedTop,
  });

  const safeArea = useContext(SafeAreaInsetsContext);
  const sideInsets: ViewStyle = inSplitPane
    ? {}
    : { marginLeft: safeArea?.left ?? 0, marginRight: safeArea?.right ?? 0 };
  const rootStyle = [
    { flex: 1, backgroundColor: colors['box-page'] as string },
    style,
    sideInsets,
  ] as StyleProp<ViewStyle>;
  const contentStyle = [
    resolveEgPageScrollContentStyle({
      contentPaddingHorizontal:
        contentPaddingHorizontal ?? EG_PAGE_CONTENT_PADDING_HORIZONTAL,
      contentPaddingBottom: contentPaddingBottom ?? EG_PAGE_CONTENT_PADDING_BOTTOM,
    }),
    { paddingTop },
    contentContainerStyle,
  ] as StyleProp<ViewStyle>;
  const navContentInsetTop = resolveEgPageNavContentInsetTop({
    contentInsetAdjustmentBehavior,
    topInset,
    scrollTopInset,
  });

  return (
    <EgInputControlAccessoryScreenHost>
      {renderPageBody({
        paddingTop,
        rootStyle,
        contentStyle,
        handleScroll,
        insetBehavior: contentInsetAdjustmentBehavior,
        throttle: scrollEventThrottle,
        navContentInsetTop,
      })}
    </EgInputControlAccessoryScreenHost>
  );
}