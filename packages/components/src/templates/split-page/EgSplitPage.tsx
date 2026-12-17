import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { egDividerStrokeLayoutThickness } from '../../atoms/divider/divider/egDividerMetrics.js';
import { GlassMaskScrollEdgeHost, GlassMaskScrollEdgeScope } from '../../atoms/glass/GlassMaskScrollEdge.js';
import { isIos26OrLater } from '../../shared/iosVersion.js';
import { EgNavBar } from '../../organisms/tab-bar/nav-bar/EgNavBar.js';
import type { EgNavBarAction } from '../../organisms/tab-bar/nav-bar/EgNavBar.types.js';
import { EgNavBarActionView } from '../../organisms/tab-bar/nav-bar/EgNavBarActionView.js';
import {
  EG_NAV_BAR_TITLE_GAP,
  egNavBarContentHeight,
  egNavBarScrollContentReserve,
} from '../../organisms/tab-bar/nav-bar/egNavBarMetrics.js';
import { EgSideToolbarColumn } from '../../shared/EgSideToolbarColumn.js';
import { EG_SCROLL_INDICATOR_HIDDEN } from '../../shared/scrollIndicator.js';
import {
  EgSplitAuxiliaryFocusContext,
  type EgSplitAuxiliaryFocusStore,
} from '../../shared/splitAuxiliaryFocus.js';
import { EgSideToolbarContext, type EgSideToolbarHost } from '../../shared/sideToolbar.js';
import { presetDisplay, presetHeadline, presetTitle } from '../../shared/typographyStyles.js';
import { useEgNavBarScroll } from '../../organisms/tab-bar/nav-bar/useEgNavBarScroll.js';
import { shouldUseEgTabBarNativeStack } from '../../organisms/tab-bar/_shared/resolveEgTabBarStack.js';
import { EgTabBarRn } from '../../organisms/tab-bar/tab-bar/EgTabBarRn.js';
import { EgSplitPageRailTabBar } from './EgSplitPageRailTabBar.js';
import { getThemeColors, mobileTheme, type ThemeMode } from '../../theme/index.js';
import type {
  EgSplitPageOverlayFrame,
  EgSplitPagePane,
  EgSplitPagePaneFrame,
  EgSplitPageResolvedLayout,
} from './egSplitPageLayout.js';
import type {
  EgSplitPageNavBar,
  EgSplitPageNavBarSlot,
  EgSplitPageNavBarSystemAction,
  EgSplitPageNavBarTitleAlign,
  EgSplitPageNavBarTitleSize,
  EgSplitPagePaneBaseContext,
  EgSplitPagePaneContext,
  EgSplitPageProps,
  EgSplitPageSlot,
  EgSplitPageSurface,
} from './EgSplitPage.types.js';
import { useEgSplitPageLayout } from './useEgSplitPageLayout.js';

/** 栏内顶栏组内 / 组间距。 */
const BAR_GROUP_GAP = mobileTheme.spacing['spacing-2'] as number;
/** 分栏栏内顶栏左右内边距 — 距栏边 / 屏幕边 20。 */
const PANE_NAV_BAR_PADDING_HORIZONTAL = mobileTheme.spacing['spacing-5'] as number;
/** iOS 26+ 系统栏未回传栏高时兜底切回 `never`（ms）。 */
const NATIVE_EDGE_INSET_LOCK_TIMEOUT_MS = 500;

const EgSplitPagePaneReactContext = createContext<EgSplitPagePaneContext | null>(null);

/** 栏内读取当前栏上下文（单列 / 分栏 / 叠放 · 内容宽高 · 待让位内距 · 滚动挂载）；栏外为 null。 */
export function useEgSplitPagePane(): EgSplitPagePaneContext | null {
  return useContext(EgSplitPagePaneReactContext);
}

function surfaceColor(mode: ThemeMode, surface: EgSplitPageSurface): string {
  return surface === 'transparent' ? 'transparent' : (getThemeColors(mode)[surface] as string);
}

function resolveNavBar(slot: EgSplitPageNavBarSlot | undefined, context: EgSplitPagePaneBaseContext) {
  if (slot == null) return null;
  return (typeof slot === 'function' ? slot(context) : slot) ?? null;
}

/** 图标操作可入侧边工具栏；文字操作留在横排顶栏（HIG：带文字的按钮保持水平栏）。 */
function isRailAction(action: EgNavBarAction): boolean {
  return (action.kind ?? 'icon') === 'icon';
}

function systemAction(
  action: EgSplitPageNavBarSystemAction | undefined,
  icon: string,
  label: string,
): EgNavBarAction | null {
  if (!action) return null;
  return {
    kind: 'icon',
    icon,
    accessibilityLabel: action.accessibilityLabel ?? label,
    disabled: action.disabled,
    onPress: action.onPress,
  };
}

type NavBarSlots = {
  toolbar: EgNavBarAction[];
  leading: EgNavBarAction[];
  center: EgNavBarAction[];
  trailing: EgNavBarAction[];
};

const EMPTY_SLOTS: NavBarSlots = { toolbar: [], leading: [], center: [], trailing: [] };

/**
 * 顶栏操作分流 — 有工具栏时：返回 → 关闭 → `toolbar` 操作依次入工具栏（顺序固定）；
 * 无工具栏时：返回栏内最前、关闭栏内最后、`toolbar` 操作落栏内右侧。
 */
function resolveNavBarSlots(nav: EgSplitPageNavBar | null, inRail: boolean): NavBarSlots {
  if (!nav) return EMPTY_SLOTS;
  const slots: NavBarSlots = { toolbar: [], leading: [], center: [], trailing: [] };
  const back = systemAction(nav.back, 'eds-arrow-left-ios', '返回');
  const close = systemAction(nav.close, 'eds-close', '关闭');
  if (back) (inRail ? slots.toolbar : slots.leading).push(back);
  if (close && inRail) slots.toolbar.push(close);
  for (const { placement = 'toolbar', ...action } of nav.actions ?? []) {
    if (placement === 'leading') slots.leading.push(action);
    else if (placement === 'center') slots.center.push(action);
    else if (placement === 'trailing') slots.trailing.push(action);
    else if (inRail && isRailAction(action)) slots.toolbar.push(action);
    else slots.trailing.push(action);
  }
  if (close && !inRail) slots.trailing.push(close);
  return slots;
}

const TITLE_PRESETS: Record<EgSplitPageNavBarTitleSize, () => TextStyle> = {
  title: presetTitle,
  headline: presetHeadline,
  display: presetDisplay,
};

/** 栏顶栏内容行 — 左 / 中 / 右三组；有中组时左右等分以保证中组几何居中。 */
function PaneNavBarContent({
  title,
  titleAlign,
  titleStyle,
  slots,
  mode,
  testID,
}: {
  title?: string;
  titleAlign: EgSplitPageNavBarTitleAlign;
  titleStyle: TextStyle;
  slots: NavBarSlots;
  mode: ThemeMode;
  testID?: string;
}) {
  const titleNode =
    title && titleAlign !== 'none' ? (
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[titleStyle, styles.barTitle, { color: getThemeColors(mode)['text-base-primary'] as string }]}
      >
        {title}
      </Text>
    ) : null;
  const actions = (list: EgNavBarAction[], group: string) =>
    list.map((action, index) => (
      <EgNavBarActionView
        key={`${group}-${index}`}
        action={action}
        mode={mode}
        testID={testID ? `${testID}-${group}-${index}` : undefined}
      />
    ));
  const hasCenter = slots.center.length > 0 || (titleNode != null && titleAlign === 'center');
  const trailingTitle = !hasCenter && titleNode != null && titleAlign === 'trailing';
  return (
    <View style={styles.barRow} pointerEvents="box-none">
      <View style={[styles.barGroup, hasCenter || !trailingTitle ? styles.barGroupFill : null]} pointerEvents="box-none">
        {actions(slots.leading, 'leading')}
        {titleAlign === 'leading' ? titleNode : null}
      </View>
      {hasCenter ? (
        <View style={styles.barGroup} pointerEvents="box-none">
          {titleAlign === 'center' ? titleNode : null}
          {actions(slots.center, 'center')}
        </View>
      ) : null}
      <View
        style={[styles.barGroup, styles.barGroupEnd, hasCenter || trailingTitle ? styles.barGroupFill : null]}
        pointerEvents="box-none"
      >
        {titleAlign === 'trailing' ? titleNode : null}
        {actions(slots.trailing, 'trailing')}
      </View>
    </View>
  );
}

type PaneProps = {
  baseContext: EgSplitPagePaneBaseContext;
  frame: EgSplitPagePaneFrame;
  layout: EgSplitPageResolvedLayout;
  /** `fill` 占满剩余；`sized` 按分栏方向定宽 / 定高；`floating` 叠放浮层。 */
  sizing: 'fill' | 'sized' | 'floating';
  overlay: EgSplitPageOverlayFrame | null;
  background: string;
  navBar: EgSplitPageNavBar | null;
  /** 本栏顶栏操作分流结果（工具栏项由 EgSplitPage 统一渲染）。 */
  navSlots: NavBarSlots;
  actionsInRail: boolean;
  slot: EgSplitPageSlot;
  themeMode: ThemeMode;
  accessibilityLabel: string;
  testID?: string;
};

function EgSplitPagePaneView({
  baseContext,
  frame,
  layout,
  sizing,
  overlay,
  background,
  navBar,
  navSlots,
  actionsInRail,
  slot,
  themeMode,
  accessibilityLabel,
  testID,
}: PaneProps) {
  const navScroll = useEgNavBarScroll({ nativeScrollEdge: false });
  const { scrollEventThrottle } = navScroll;
  const navScrollHandler = navScroll.onScroll;
  /** 原始纵向偏移 — 不常驻顶栏随之移出；不取 `scrollOffset`（iOS 26+ inset 锁定前后静止位会变）。 */
  const scrollY = useSharedValue(0);
  const onScroll = useCallback(
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      scrollY.value = event.nativeEvent.contentOffset.y;
      navScrollHandler(event);
    },
    [navScrollHandler, scrollY],
  );
  /**
   * iOS 26+ 顶栏 scroll edge 由 `GlassMaskScrollEdgeHost` 系统栏承载（静止隐藏 · 滚入栏下 soft）。
   * RNS 挂载时会把栏内首个 ScrollView 的 `never` 改写为 `automatic` — 先以 `automatic` 挂载，测得栏高后切回 `never`。
   */
  const nativeEdge = isIos26OrLater();
  const [insetLocked, setInsetLocked] = useState(!nativeEdge);
  const lockInset = useCallback(() => setInsetLocked(true), []);
  /** 系统栏实测高（含系统顶留白，如 iPhone Duo 横向）— RN 顶栏底边与之对齐，使位置与 scroll edge 同系统栏。 */
  const [nativeEdgeHeight, setNativeEdgeHeight] = useState(0);
  const onNativeEdgeHeight = useCallback(
    (height: number) => {
      setNativeEdgeHeight(height);
      lockInset();
    },
    [lockInset],
  );
  useEffect(() => {
    if (insetLocked) return;
    const timer = setTimeout(lockInset, NATIVE_EDGE_INSET_LOCK_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [insetLocked, lockInset]);
  const contentInsetAdjustmentBehavior = insetLocked ? ('never' as const) : ('automatic' as const);
  const rawTop = baseContext.contentInsets.top;
  const navTop = Math.max(rawTop, nativeEdgeHeight - egNavBarContentHeight());
  const contentTop = navBar ? egNavBarScrollContentReserve(navTop) : rawTop;
  const contentInsets = useMemo(
    () => ({ ...baseContext.contentInsets, top: contentTop }),
    [baseContext.contentInsets, contentTop],
  );
  const context = useMemo<EgSplitPagePaneContext>(
    () => ({
      ...baseContext,
      contentInsets,
      actionsInRail,
      scroll: { onScroll, scrollEventThrottle, contentInsetAdjustmentBehavior, ...EG_SCROLL_INDICATOR_HIDDEN },
    }),
    [baseContext, contentInsets, actionsInRail, onScroll, scrollEventThrottle, contentInsetAdjustmentBehavior],
  );
  const { visible } = baseContext;
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const auxiliaryFocus = useMemo<EgSplitAuxiliaryFocusStore | null>(
    () =>
      baseContext.pane === 'auxiliary' && baseContext.mode !== 'single'
        ? { focusedKey, focus: setFocusedKey }
        : null,
    [baseContext.pane, baseContext.mode, focusedKey],
  );
  const isAuxiliary = baseContext.pane === 'auxiliary';
  /** 单列保持 Title；分栏 / 叠放按 `titleSize`（辅 Title · 主 Display）。 */
  const titleStyle =
    TITLE_PRESETS[
      baseContext.mode === 'single' ? 'title' : (navBar?.titleSize ?? (isAuxiliary ? 'title' : 'display'))
    ]();
  /** 默认：辅视图常驻；主视图仅单列（只显示主视图）常驻，与辅视图同屏（分栏 / 叠放）时不常驻。 */
  const pinned = navBar?.pinned ?? (isAuxiliary || baseContext.mode === 'single');
  const navTravel = navTop + egNavBarContentHeight();
  const navFollowStyle = useAnimatedStyle(() =>
    pinned ? {} : { transform: [{ translateY: -Math.min(Math.max(scrollY.value, 0), navTravel) }] },
  );

  const sizeStyle: ViewStyle =
    sizing === 'fill'
      ? styles.fill
      : sizing === 'sized'
        ? layout.axis === 'horizontal'
          ? { width: frame.width }
          : { height: frame.height }
        : {
            position: 'absolute',
            zIndex: 1,
            left: overlay?.left ?? 0,
            bottom: overlay?.bottom ?? 0,
            width: frame.width,
            height: frame.height,
            borderRadius: overlay?.radius ?? 0,
            borderCurve: 'continuous',
          };
  const paneStyle = [
    styles.pane,
    sizeStyle,
    {
      backgroundColor: background,
      paddingTop: frame.appliedInsets.top,
      paddingBottom: frame.appliedInsets.bottom,
      paddingLeft: frame.appliedInsets.left,
      paddingRight: frame.appliedInsets.right,
    },
    visible ? null : styles.hidden,
  ] as StyleProp<ViewStyle>;

  return (
    <View
      style={paneStyle}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      testID={testID ? `${testID}-${baseContext.pane}` : undefined}
    >
      <View style={styles.paneInner}>
        <GlassMaskScrollEdgeHost
          mode={themeMode}
          edgeEffect="soft"
          active={navBar != null && pinned && navScroll.scrollEdgeActive}
          onEdgeHeightChange={onNativeEdgeHeight}
        >
          <EgSplitPagePaneReactContext.Provider value={context}>
            <EgSplitAuxiliaryFocusContext.Provider value={auxiliaryFocus}>
              {typeof slot === 'function' ? slot(context) : slot}
            </EgSplitAuxiliaryFocusContext.Provider>
          </EgSplitPagePaneReactContext.Provider>
        </GlassMaskScrollEdgeHost>
        {navBar ? (
          <Animated.View style={[styles.navFollow, navFollowStyle]} pointerEvents="box-none">
          <GlassMaskScrollEdgeScope>
          <EgNavBar
            chromeContext="overlay"
            mode={themeMode}
            title={navBar.title}
            titleAlign="leading"
            leadingTitleInset={0}
            contentPaddingHorizontal={PANE_NAV_BAR_PADDING_HORIZONTAL}
            showLeft={false}
            showRight={false}
            titleContent={
              <PaneNavBarContent
                title={navBar.title}
                titleAlign={navBar.titleAlign ?? 'leading'}
                titleStyle={titleStyle}
                slots={navSlots}
                mode={themeMode}
                testID={testID ? `${testID}-${baseContext.pane}-nav-bar` : undefined}
              />
            }
            background={navBar.background ?? (pinned ? 'auto' : 'hidden')}
            scrollEdgeEffect="soft"
            scrollOffset={navScroll.scrollOffset}
            topInset={navTop}
            manageStatusBar={false}
            testID={testID ? `${testID}-${baseContext.pane}-nav-bar` : undefined}
          />
          </GlassMaskScrollEdgeScope>
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

/**
 * Templates · 主视图 / 辅视图分栏页（iPhone Duo 内屏 · Android 折叠屏展开 · 平板）。
 *
 * 只管断点、两栏几何、背景、顶栏与侧边控制栏，不管栏内内容与导航容器。强制规则：
 * - 顶栏固定于各栏顶部（`pinned` 默认：辅视图常驻；主视图单列常驻、与辅视图同屏时不常驻），各栏独立滚动（栏内滚动容器展开 `ctx.scroll`）；scroll edge 静止隐藏、滚入栏下 soft，
 *   iOS 26+ 由系统栏承载，其余平台 RN 绘制。
 * - 横向出现侧边工具栏时（HIG iPhone Duo Vertical controls）：返回 / 关闭恒入工具栏，其他操作默认入工具栏、
 *   可经 `placement` 放栏内左 / 中 / 右；分栏时辅视图在前、主视图在后。工具栏位置、顺序、间距对齐系统，业务不可改。
 * - 标题默认靠左，`titleAlign` 左 / 中 / 右 / 空四档；分栏 / 叠放 `titleSize` 可调，单列恒 Title。
 * - TabBar：横向恒在侧边工具栏（RN 由本组件绘制；iOS 26+ 系统 Tab 由 `EgTabBarNative*` 承载并禁止收起）。
 * - 栏内滚动容器展开 `ctx.scroll` 即隐藏滚动条。
 * - 主背景贯穿全屏含侧边控制栏；主视图背景默认关闭（即主背景），辅视图背景默认开启。
 */
export function EgSplitPage({
  mode = 'light',
  auxiliary,
  primary,
  auxiliaryNavBar,
  primaryNavBar,
  layout: layoutProp = 'automatic',
  arrangement,
  splitAxes,
  posture,
  overlayPane,
  overlayCollapsed,
  overlayMaxWidth,
  overlayHeightRatio,
  overlayBackground = 'box-flotation',
  expandedMinWidth,
  requireLandscape,
  singlePane = 'auxiliary',
  keepInactivePaneMounted = true,
  auxiliaryWidth,
  auxiliaryWidthPercent,
  auxiliaryMinWidth,
  auxiliaryIdealWidth,
  auxiliaryMaxWidth,
  auxiliaryMaxRatio,
  primaryMinWidth,
  centerGap,
  background,
  auxiliaryBackground = true,
  primaryBackground = false,
  showDivider = false,
  safeAreaEdges,
  safeAreaInsets,
  tabBar,
  onLayoutModeChange,
  onLayoutResolved,
  auxiliaryAccessibilityLabel = '辅视图',
  primaryAccessibilityLabel = '主视图',
  testID,
  style,
}: EgSplitPageProps) {
  /** iOS 26+ 系统 Tab 由外层宿主承载（系统自动侧置）；其余平台本组件绘制。 */
  const rnTabs = tabBar != null && (tabBar.forceRnImplementation === true || !shouldUseEgTabBarNativeStack());
  const { layout, onContainerLayout } = useEgSplitPageLayout({
    layout: layoutProp,
    arrangement,
    splitAxes,
    posture,
    overlayPane,
    overlayCollapsed,
    overlayMaxWidth,
    overlayHeightRatio,
    expandedMinWidth,
    requireLandscape,
    auxiliaryWidth,
    auxiliaryWidthPercent,
    auxiliaryMinWidth,
    auxiliaryIdealWidth,
    auxiliaryMaxWidth,
    auxiliaryMaxRatio,
    primaryMinWidth,
    centerGap,
    safeAreaEdges,
    safeAreaInsets,
    tabBar: tabBar != null,
    tabBarNative: !rnTabs,
  });

  const callbacksRef = useRef({ onLayoutModeChange, onLayoutResolved });
  callbacksRef.current = { onLayoutModeChange, onLayoutResolved };
  const lastModeRef = useRef(layout.mode);
  useEffect(() => {
    callbacksRef.current.onLayoutResolved?.(layout);
    if (lastModeRef.current !== layout.mode) {
      lastModeRef.current = layout.mode;
      callbacksRef.current.onLayoutModeChange?.(layout.mode, layout);
    }
  }, [layout]);

  const split = layout.mode === 'split';
  const overlay = layout.mode === 'overlay' ? layout.overlay : null;
  const vertical = split && layout.axis === 'vertical';
  const dividerThickness = egDividerStrokeLayoutThickness();
  /** 贴控制栏的栏 — 分栏主视图 · 单列显示栏 · 叠放铺满栏。 */
  const edgePane: EgSplitPagePane = split
    ? 'primary'
    : overlay
      ? overlay.pane === 'primary'
        ? 'auxiliary'
        : 'primary'
      : singlePane;

  const paneState = (pane: EgSplitPagePane) => {
    const paneOn = pane === 'auxiliary' ? auxiliaryBackground : primaryBackground;
    const paneSurface: EgSplitPageSurface = paneOn ? 'box-page-card' : 'transparent';
    if (overlay) {
      const isFloating = overlay.pane === pane;
      return {
        visible: !(isFloating && overlay.collapsed),
        floating: isFloating,
        sizing: isFloating ? ('floating' as const) : ('fill' as const),
        background: surfaceColor(mode, isFloating ? overlayBackground : paneSurface),
      };
    }
    if (split) {
      return {
        visible: true,
        floating: false,
        sizing: pane === 'auxiliary' ? ('sized' as const) : ('fill' as const),
        background: surfaceColor(mode, paneSurface),
      };
    }
    return { visible: singlePane === pane, floating: false, sizing: 'fill' as const, background: 'transparent' };
  };
  const auxState = paneState('auxiliary');
  const primaryState = paneState('primary');

  const baseContextOf = (pane: EgSplitPagePane, state: { visible: boolean; floating: boolean }) => {
    const frame = pane === 'auxiliary' ? layout.auxiliary : layout.primary;
    return {
      pane,
      mode: layout.mode,
      axis: layout.axis,
      floating: state.floating,
      visible: state.visible,
      contentWidth: frame.contentWidth,
      contentHeight: frame.contentHeight,
      contentInsets: frame.contentInsets,
    };
  };
  const auxBase = useStableContext(baseContextOf('auxiliary', auxState));
  const primaryBase = useStableContext(baseContextOf('primary', primaryState));
  const auxNav = resolveNavBar(auxiliaryNavBar, auxBase);
  const primaryNav = resolveNavBar(primaryNavBar, primaryBase);

  const rail = layout.rail;
  /** 出现工具栏时：分栏两栏均入工具栏（辅视图在前）；单列 / 叠放仅贴边栏。 */
  const railPanes: EgSplitPagePane[] = rail ? (split ? ['auxiliary', 'primary'] : [edgePane]) : [];
  const auxSlots = resolveNavBarSlots(auxNav, railPanes.includes('auxiliary'));
  const primarySlots = resolveNavBarSlots(primaryNav, railPanes.includes('primary'));
  /** 全屏浮层（page-shot）接管工具栏期间计数 — 隐藏本页工具栏操作，TabBar 保留。 */
  const [coverCount, setCoverCount] = useState(0);
  const cover = useCallback(() => {
    setCoverCount((count) => count + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      setCoverCount((count) => count - 1);
    };
  }, []);
  const railActions = coverCount > 0 ? [] : [...auxSlots.toolbar, ...primarySlots.toolbar];
  const toolbarHost = useMemo<EgSideToolbarHost | null>(
    () =>
      rail
        ? {
            edge: rail.edge === 'left' ? 'left' : 'right',
            width: rail.width,
            insets: { top: rail.insets.top, bottom: rail.insets.bottom },
            cover,
          }
        : null,
    [cover, rail],
  );
  const dividerOffset =
    (vertical ? layout.auxiliary.height : layout.auxiliary.width) + layout.centerGap / 2 - dividerThickness / 2;

  const railView = rail ? (
    <EgSideToolbarColumn
      edge={rail.edge === 'left' ? 'left' : 'right'}
      width={rail.width}
      insets={rail.insets}
      actions={railActions}
      footer={
        rnTabs && tabBar ? (
          <EgSplitPageRailTabBar tabBar={tabBar} mode={mode} testID={testID ? `${testID}-tab-bar` : undefined} />
        ) : null
      }
      mode={mode}
      testID={testID ? `${testID}-rail` : undefined}
    />
  ) : null;
  const bottomTabBar =
    !rail && rnTabs && tabBar ? (
      <View pointerEvents="box-none" style={styles.bottomTabBar}>
        <EgTabBarRn {...tabBar} mode={mode} testID={testID ? `${testID}-tab-bar` : undefined} />
      </View>
    ) : null;

  return (
    <EgSideToolbarContext.Provider value={toolbarHost}>
    <View
      style={
        [
          styles.root,
          { backgroundColor: background == null ? surfaceColor(mode, 'box-page') : 'transparent' },
          style,
        ] as StyleProp<ViewStyle>
      }
      onLayout={onContainerLayout}
      testID={testID}
    >
      {background != null ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {background}
        </View>
      ) : null}
      {rail?.side === 'leading' ? railView : null}
      <View style={[styles.content, { flexDirection: vertical ? 'column' : 'row' }]}>
        {auxState.visible || keepInactivePaneMounted ? (
          <EgSplitPagePaneView
            baseContext={auxBase}
            frame={layout.auxiliary}
            layout={layout}
            overlay={overlay}
            sizing={auxState.sizing}
            background={auxState.background}
            navBar={auxNav}
            navSlots={auxSlots}
            actionsInRail={railPanes.includes('auxiliary')}
            slot={auxiliary}
            themeMode={mode}
            accessibilityLabel={auxiliaryAccessibilityLabel}
            testID={testID}
          />
        ) : null}
        {split && layout.centerGap > 0 ? (
          <View style={vertical ? { height: layout.centerGap } : { width: layout.centerGap }} />
        ) : null}
        {primaryState.visible || keepInactivePaneMounted ? (
          <EgSplitPagePaneView
            baseContext={primaryBase}
            frame={layout.primary}
            layout={layout}
            overlay={overlay}
            sizing={primaryState.sizing}
            background={primaryState.background}
            navBar={primaryNav}
            navSlots={primarySlots}
            actionsInRail={railPanes.includes('primary')}
            slot={primary}
            themeMode={mode}
            accessibilityLabel={primaryAccessibilityLabel}
            testID={testID}
          />
        ) : null}
        {split && showDivider ? (
          <View
            pointerEvents="none"
            importantForAccessibility="no"
            style={
              [
                styles.divider,
                vertical
                  ? { top: dividerOffset, left: 0, right: 0, height: dividerThickness }
                  : { start: dividerOffset, top: 0, bottom: 0, width: dividerThickness },
                { backgroundColor: getThemeColors(mode)['stroke-divider-deep'] as string },
              ] as StyleProp<ViewStyle>
            }
          />
        ) : null}
      </View>
      {rail?.side === 'trailing' ? railView : null}
      {bottomTabBar}
    </View>
    </EgSideToolbarContext.Provider>
  );
}

/** 字段值不变时复用同一对象 — 避免栏上下文每次渲染换引用。 */
function useStableContext(next: EgSplitPagePaneBaseContext): EgSplitPagePaneBaseContext {
  const ref = useRef(next);
  const prev = ref.current;
  if (
    prev.pane !== next.pane ||
    prev.mode !== next.mode ||
    prev.axis !== next.axis ||
    prev.floating !== next.floating ||
    prev.visible !== next.visible ||
    prev.contentWidth !== next.contentWidth ||
    prev.contentHeight !== next.contentHeight ||
    prev.contentInsets !== next.contentInsets
  ) {
    ref.current = next;
  }
  return ref.current;
}

const styles = StyleSheet.create({
  navFollow: { ...StyleSheet.absoluteFill },
  root: {
    flex: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    overflow: 'hidden',
  },
  pane: {
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  paneInner: {
    flex: 1,
  },
  fill: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
  divider: {
    position: 'absolute',
  },
  bottomTabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
  },
  /** 抵消 EgNavBar 标题区右侧 `EG_NAV_BAR_TITLE_GAP`，右组贴齐行内边距。 */
  barRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: BAR_GROUP_GAP,
    marginRight: -EG_NAV_BAR_TITLE_GAP,
  },
  barGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: BAR_GROUP_GAP,
    minWidth: 0,
  },
  barGroupFill: {
    flex: 1,
  },
  barGroupEnd: {
    justifyContent: 'flex-end',
  },
  barTitle: {
    flexShrink: 1,
  },
});
