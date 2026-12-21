import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassMaskScrollEdgeHost, GlassMaskScrollEdgeScope } from '../../atoms/glass/GlassMaskScrollEdge.js';
import { EgNavBar } from '../../organisms/tab-bar/nav-bar/EgNavBar.js';
import {
  egNavBarContentHeight,
  egNavBarScrollContentReserve,
} from '../../organisms/tab-bar/nav-bar/egNavBarMetrics.js';
import { useEgNavBarScroll } from '../../organisms/tab-bar/nav-bar/useEgNavBarScroll.js';
import { isIos26OrLater } from '../../shared/iosVersion.js';
import { EgSideToolbarColumn } from '../../shared/EgSideToolbarColumn.js';
import { EgSideToolbarContext, type EgSideToolbarHost } from '../../shared/sideToolbar.js';
import { presetTitle } from '../../shared/typographyStyles.js';
import { mobileTheme, type ThemeMode } from '../../theme/index.js';
import type { EgSplitPageNavBar } from '../split-page/EgSplitPage.types.js';
import type { EgSplitPageInsets } from '../split-page/egSplitPageLayout.js';
import { EgPageNavBarContent, egPageNavBarUiStyles } from './egPageNavBarUi.js';
import { resolveEgPageNavBarSlots } from './egPageNavBarSlots.js';
import { resolveEgPageSideToolbarRail } from './resolveEgPageSideToolbarRail.js';

const PANE_NAV_BAR_PADDING_HORIZONTAL = mobileTheme.spacing['spacing-5'] as number;
const NATIVE_EDGE_INSET_LOCK_TIMEOUT_MS = 500;

export type EgPageNavChromeBindings = {
  /** 顶栏滚动占位（`egNavBarScrollContentReserve`）· 不含 `contentPaddingTop`。 */
  navContentInsetTop: number;
  /** 内容列左右让位（侧边工具栏 / 安全区）。 */
  contentSideStyle: StyleProp<ViewStyle>;
  onScroll: (event: { nativeEvent: { contentOffset: { y: number } } }) => void;
  scrollEventThrottle: number;
  contentInsetAdjustmentBehavior: 'automatic' | 'never';
};

export type EgPageNavChromeProps = {
  navBar: EgSplitPageNavBar;
  mode: ThemeMode;
  nativeScrollEdge?: boolean;
  testID?: string;
  children: (bindings: EgPageNavChromeBindings) => ReactNode;
};

/**
 * 单页顶栏 + 横向侧边工具栏（与 `EgSplitPage` 同规则）· 不在分栏壳内时使用。
 */
export function EgPageNavChrome({
  navBar,
  mode,
  nativeScrollEdge = true,
  testID,
  children,
}: EgPageNavChromeProps) {
  const safeArea = useSafeAreaInsets();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const chromeInsets: EgSplitPageInsets = useMemo(
    () => ({
      top: safeArea.top,
      bottom: safeArea.bottom,
      left: safeArea.left,
      right: safeArea.right,
    }),
    [safeArea.bottom, safeArea.left, safeArea.right, safeArea.top],
  );
  const rail =
    size.width > 0 && size.height > 0
      ? resolveEgPageSideToolbarRail(size.width, size.height, chromeInsets)
      : null;
  const inRail = rail != null;
  const slots = resolveEgPageNavBarSlots(navBar, inRail);
  const toolbarHost = useMemo<EgSideToolbarHost | null>(
    () =>
      rail
        ? {
            edge: rail.edge === 'left' ? 'left' : 'right',
            width: rail.width,
            insets: { top: rail.insets.top, bottom: rail.insets.bottom },
            cover: () => () => {},
          }
        : null,
    [rail],
  );

  const navScroll = useEgNavBarScroll({ nativeScrollEdge });
  const { scrollEventThrottle } = navScroll;
  const navScrollHandler = navScroll.onScroll;
  const scrollY = useSharedValue(0);
  const onScroll = useCallback(
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      scrollY.value = event.nativeEvent.contentOffset.y;
      navScrollHandler(event);
    },
    [navScrollHandler, scrollY],
  );

  const nativeEdge = isIos26OrLater();
  const [insetLocked, setInsetLocked] = useState(!nativeEdge);
  const lockInset = useCallback(() => setInsetLocked(true), []);
  const [nativeEdgeHeight, setNativeEdgeHeight] = useState(0);
  const onNativeEdgeHeight = useCallback(
    (height: number) => {
      setNativeEdgeHeight(height);
      lockInset();
    },
    [lockInset],
  );
  const contentInsetAdjustmentBehavior = insetLocked ? ('never' as const) : ('automatic' as const);
  useEffect(() => {
    if (insetLocked) return;
    const timer = setTimeout(lockInset, NATIVE_EDGE_INSET_LOCK_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [insetLocked, lockInset]);

  const rawTop = rail ? rail.insets.top : safeArea.top;
  const navTop = Math.max(rawTop, nativeEdgeHeight - egNavBarContentHeight());
  const navContentInsetTop = egNavBarScrollContentReserve(navTop);
  const contentSideStyle: ViewStyle = rail
    ? { marginLeft: rail.insets.left, marginRight: rail.insets.right }
    : { marginLeft: safeArea.left, marginRight: safeArea.right };

  const pinned = navBar.pinned ?? true;
  const navTravel = navTop + egNavBarContentHeight();
  const navFollowStyle = useAnimatedStyle(() =>
    pinned ? {} : { transform: [{ translateY: -Math.min(Math.max(scrollY.value, 0), navTravel) }] },
  );
  const titleStyle = presetTitle();

  const bindings: EgPageNavChromeBindings = {
    navContentInsetTop,
    contentSideStyle,
    onScroll,
    scrollEventThrottle,
    contentInsetAdjustmentBehavior,
  };

  const railView =
    rail != null ? (
      <EgSideToolbarColumn
        edge={rail.edge === 'left' ? 'left' : 'right'}
        width={rail.width}
        insets={rail.insets}
        actions={slots.toolbar}
        mode={mode}
        testID={testID ? `${testID}-rail` : undefined}
      />
    ) : null;

  const styles = egPageNavBarUiStyles;

  return (
    <EgSideToolbarContext.Provider value={toolbarHost}>
      <View
        style={styles.chromeRoot}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setSize({ width, height });
        }}
        testID={testID}
      >
        {rail?.side === 'leading' ? railView : null}
        <View style={styles.chromeMain}>
          <View style={styles.chromeInner}>
            <GlassMaskScrollEdgeHost
              mode={mode}
              edgeEffect="soft"
              active={pinned && navScroll.scrollEdgeActive}
              onEdgeHeightChange={onNativeEdgeHeight}
            >
              {children(bindings)}
            </GlassMaskScrollEdgeHost>
            <Animated.View style={[styles.navFollow, navFollowStyle]} pointerEvents="box-none">
              <GlassMaskScrollEdgeScope>
                <EgNavBar
                  chromeContext="overlay"
                  mode={mode}
                  title={navBar.title}
                  titleAlign="leading"
                  leadingTitleInset={0}
                  contentPaddingHorizontal={PANE_NAV_BAR_PADDING_HORIZONTAL}
                  showLeft={false}
                  showRight={false}
                  titleContent={
                    <EgPageNavBarContent
                      title={navBar.title}
                      titleAlign={navBar.titleAlign ?? 'leading'}
                      titleStyle={titleStyle}
                      slots={slots}
                      mode={mode}
                      testID={testID ? `${testID}-nav-bar` : undefined}
                    />
                  }
                  background={navBar.background ?? (pinned ? 'auto' : 'hidden')}
                  scrollEdgeEffect="soft"
                  scrollOffset={navScroll.scrollOffset}
                  topInset={navTop}
                  manageStatusBar={false}
                  testID={testID ? `${testID}-nav-bar` : undefined}
                />
              </GlassMaskScrollEdgeScope>
            </Animated.View>
          </View>
        </View>
        {rail?.side === 'trailing' ? railView : null}
      </View>
    </EgSideToolbarContext.Provider>
  );
}