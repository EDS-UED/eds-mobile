import { useCallback, useContext, useMemo, useState } from 'react';
import { I18nManager, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { shouldUseEgTabBarNativeStack } from '../../organisms/tab-bar/_shared/resolveEgTabBarStack.js';
import { egTabBarScrollContentReserveWithSafeArea } from '../../organisms/tab-bar/_shared/tabBarMetrics.js';
import {
  EG_SPLIT_PAGE_ZERO_INSETS,
  resolveEgSplitPageLayout,
  type EgSplitPageEdge,
  type EgSplitPageInsets,
  type EgSplitPageLayoutInput,
  type EgSplitPageResolvedLayout,
} from './egSplitPageLayout.js';

const DEFAULT_SAFE_AREA_EDGES: EgSplitPageEdge[] = ['left', 'right'];

export type UseEgSplitPageLayoutOptions = Omit<
  EgSplitPageLayoutInput,
  'containerWidth' | 'containerHeight' | 'chromeInsets' | 'appliedEdges' | 'isRTL'
> & {
  safeAreaEdges?: EgSplitPageEdge[];
  safeAreaInsets?: Partial<EgSplitPageInsets>;
  controlInsets?: Partial<EgSplitPageInsets>;
  /** 页面常驻 Tab — 竖向时底部让位，横向时由侧边控制栏承载。 */
  tabBar?: boolean;
  tabBarNative?: boolean;
};

/**
 * 合并安全区 + 控制区四边内距（系统侧栏 Tab / 工具条 / 摄像头 / 顶底栏）；
 * `tabBar` 时底部取 EgTabBar 占位。哪些边由壳层应用见 `safeAreaEdges`。
 */
export function resolveEgSplitPageChromeInsets({
  safeArea,
  controlInsets,
  tabBar = false,
  tabBarNative = shouldUseEgTabBarNativeStack(),
}: {
  safeArea: EgSplitPageInsets;
  controlInsets?: Partial<EgSplitPageInsets>;
  /** 底部横排 Tab（横向 Tab 在侧边控制栏，不占底部）。 */
  tabBar?: boolean;
  /** Tab 由系统绘制（占位已含于安全区）。 */
  tabBarNative?: boolean;
}): EgSplitPageInsets {
  const edge = (key: EgSplitPageEdge) => safeArea[key] + (controlInsets?.[key] ?? 0);
  const tabBarBottom = tabBarNative
    ? safeArea.bottom
    : egTabBarScrollContentReserveWithSafeArea(safeArea.bottom);
  const bottom = tabBar ? Math.max(safeArea.bottom, tabBarBottom) + (controlInsets?.bottom ?? 0) : edge('bottom');
  return { top: edge('top'), bottom, left: edge('left'), right: edge('right') };
}

/** 测量容器 + 解算 EgSplitPage 布局（业务自建分栏壳亦可单用）。 */
export function useEgSplitPageLayout({
  safeAreaEdges,
  safeAreaInsets,
  controlInsets,
  tabBar,
  tabBarNative,
  ...layoutOptions
}: UseEgSplitPageLayoutOptions): {
  layout: EgSplitPageResolvedLayout;
  onContainerLayout: (event: LayoutChangeEvent) => void;
} {
  const window = useWindowDimensions();
  const providerInsets = useContext(SafeAreaInsetsContext);
  const [measured, setMeasured] = useState<{ width: number; height: number } | null>(null);

  const onContainerLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setMeasured((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
  }, []);

  const containerWidth = measured?.width ?? window.width;
  const containerHeight = measured?.height ?? window.height;
  const merged = resolveEgSplitPageChromeInsets({
    safeArea: { ...EG_SPLIT_PAGE_ZERO_INSETS, ...(providerInsets ?? {}), ...(safeAreaInsets ?? {}) },
    controlInsets,
    tabBar: tabBar === true && !(containerWidth > containerHeight),
    tabBarNative,
  });
  const edges = safeAreaEdges ?? DEFAULT_SAFE_AREA_EDGES;
  const edgesKey = (['top', 'bottom', 'left', 'right'] as const).filter((edge) => edges.includes(edge)).join(',');
  const appliedEdges = useMemo(
    () => (edgesKey ? (edgesKey.split(',') as EgSplitPageEdge[]) : []),
    [edgesKey],
  );
  const chromeInsets = useMemo<EgSplitPageInsets>(
    () => ({ top: merged.top, bottom: merged.bottom, left: merged.left, right: merged.right }),
    [merged.top, merged.bottom, merged.left, merged.right],
  );

  const {
    layout: layoutMode,
    expandedMinWidth,
    requireLandscape,
    auxiliaryWidth,
    auxiliaryMinWidth,
    auxiliaryIdealWidth,
    auxiliaryMaxWidth,
    auxiliaryMaxRatio,
    primaryMinWidth,
    centerGap,
    arrangement,
    splitAxes,
    posture,
    overlayPane,
    overlayCollapsed,
    overlayMaxWidth,
    overlayHeightRatio,
  } = layoutOptions;

  const layout = useMemo(
    () =>
      resolveEgSplitPageLayout({
        containerWidth,
        containerHeight,
        chromeInsets,
        appliedEdges,
        isRTL: I18nManager.isRTL,
        layout: layoutMode,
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
        auxiliaryMinWidth,
        auxiliaryIdealWidth,
        auxiliaryMaxWidth,
        auxiliaryMaxRatio,
        primaryMinWidth,
        centerGap,
      }),
    [
      containerWidth,
      containerHeight,
      chromeInsets,
      appliedEdges,
      layoutMode,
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
      auxiliaryMinWidth,
      auxiliaryIdealWidth,
      auxiliaryMaxWidth,
      auxiliaryMaxRatio,
      primaryMinWidth,
      centerGap,
    ],
  );

  return { layout, onContainerLayout };
}
