import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { EgNavBarAction, EgNavBarBackground } from '../../organisms/tab-bar/nav-bar/EgNavBar.types.js';
import type { EG_SCROLL_INDICATOR_HIDDEN } from '../../shared/scrollIndicator.js';
import type { useEgNavBarScroll } from '../../organisms/tab-bar/nav-bar/useEgNavBarScroll.js';
import type { EgTabBarProps } from '../../organisms/tab-bar/tab-bar/EgTabBar.types.js';
import type { ThemeMode } from '../../theme/index.js';
import type {
  EgSplitPageArrangement,
  EgSplitPageAuxiliaryWidth,
  EgSplitPageAxis,
  EgSplitPageEdge,
  EgSplitPageInsets,
  EgSplitPageLayout,
  EgSplitPageLayoutMode,
  EgSplitPagePane,
  EgSplitPagePosture,
  EgSplitPageResolvedLayout,
  EgSplitPageSplitAxes,
} from './egSplitPageLayout.js';

/** 叠放浮层背景 — 页面级 surface token。 */
export type EgSplitPageSurface = 'box-page' | 'box-page-card' | 'box-flotation' | 'transparent';

/** 每栏渲染上下文（插槽函数参数 · `useEgSplitPagePane()`）。 */
export type EgSplitPagePaneContext = {
  pane: EgSplitPagePane;
  mode: EgSplitPageLayoutMode;
  /** 分栏方向（`split` 有效）。 */
  axis: EgSplitPageAxis;
  /** 叠放时当前栏为浮层。 */
  floating: boolean;
  /** 单列时当前栏是否为显示栏；叠放收起时浮层为 false；并排时恒为 true。 */
  visible: boolean;
  /** 栏内容宽（已扣除壳层贴边内距）。 */
  contentWidth: number;
  /** 栏内容高（已扣除壳层贴边内距）。 */
  contentHeight: number;
  /**
   * 栏内滚动内容需自行让位的内距 — 有顶栏时 `top` 已含顶栏占位（`egNavBarScrollContentReserve`）；
   * `bottom` 含 Tab / 安全区。
   */
  contentInsets: EgSplitPageInsets;
  /** 本栏顶栏图标操作已移入侧边控制栏（横向出现控制栏时 · 分栏两栏均移入）。 */
  actionsInRail: boolean;
  /**
   * 本栏滚动容器须整体展开挂载 — 驱动本栏顶栏 scroll edge；各栏独立。
   * `contentInsetAdjustmentBehavior`：iOS 26+ 本栏 scroll edge 由系统栏承载，挂载期须 `automatic`、测得栏高后切 `never`。
   * 滚动条恒隐（`EG_SCROLL_INDICATOR_HIDDEN`）— 展开即生效。
   */
  scroll: Pick<ReturnType<typeof useEgNavBarScroll>, 'onScroll' | 'scrollEventThrottle'> & {
    contentInsetAdjustmentBehavior: 'automatic' | 'never';
  } & typeof EG_SCROLL_INDICATOR_HIDDEN;
};

/** 顶栏 / 控制栏解析前的栏上下文（无 `contentInsets` 顶栏占位与 `scroll`）。 */
export type EgSplitPagePaneBaseContext = Omit<EgSplitPagePaneContext, 'scroll' | 'actionsInRail'>;

/** 标题位置 — `none` 不显示标题（仍作栏无障碍标签）。 */
export type EgSplitPageNavBarTitleAlign = 'leading' | 'center' | 'trailing' | 'none';

/**
 * 标题字号 — 分栏 / 叠放时生效：`title` Title 21（默认）· `headline` Headline 26 · `display` Display 34。
 * 单列恒 `title`。
 */
export type EgSplitPageNavBarTitleSize = 'title' | 'headline' | 'display';

/**
 * 操作位置 — `toolbar` 侧边工具栏（默认）；`leading` / `center` / `trailing` 栏内顶栏左 / 中 / 右。
 * 无侧边工具栏（竖向）或文字操作时，`toolbar` 落到栏内顶栏右侧。
 */
export type EgSplitPageNavBarActionPlacement = 'toolbar' | 'leading' | 'center' | 'trailing';

export type EgSplitPageNavBarAction = EgNavBarAction & { placement?: EgSplitPageNavBarActionPlacement };

/** 返回 / 关闭 — 图标与位置由 EDS 固定（有侧边工具栏时恒在工具栏），业务只给行为。 */
export type EgSplitPageNavBarSystemAction = {
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/**
 * 栏顶栏（EgNavBar · RN overlay 栏）— 由 EgSplitPage 固定在栏顶、绑定本栏滚动。
 * 横向出现侧边工具栏时：`back` / `close` 恒入工具栏；`actions` 默认入工具栏，可放栏内左 / 中 / 右。
 * 工具栏排列顺序、间距与位置由 EDS 对齐系统，业务不可改。
 */
export type EgSplitPageNavBar = {
  title?: string;
  /** 标题位置。默认 `leading`。 */
  titleAlign?: EgSplitPageNavBarTitleAlign;
  /** 分栏 / 叠放时标题字号。默认辅视图 `title` · 主视图 `display`；单列恒 `title`。 */
  titleSize?: EgSplitPageNavBarTitleSize;
  /** 常驻 — 页面滚动时置顶；关 = 随页面滚动移出。默认辅视图开；主视图单列（只显示主视图）开、与辅视图同屏（分栏 / 叠放）关。 */
  pinned?: boolean;
  /** 返回（`eds-arrow-left-ios`）。无工具栏时在栏内最前。 */
  back?: EgSplitPageNavBarSystemAction;
  /** 关闭（`eds-close`）。无工具栏时：仅关闭在栏左；与返回同屏时在栏右。 */
  close?: EgSplitPageNavBarSystemAction;
  /** 其他操作（保存 / 更多 …）。 */
  actions?: EgSplitPageNavBarAction[];
  /** 背景显隐。默认 `auto`（内容滚入栏下显现）。 */
  background?: EgNavBarBackground;
};

/** 常驻 Tab — 数据 / 选中与 EgTabBar 同源。 */
export type EgSplitPageTabBar = Pick<
  EgTabBarProps,
  'items' | 'selectedIndex' | 'defaultSelectedIndex' | 'onSelectedIndexChange' | 'disabled' | 'selectionAccent'
> & {
  /** iOS 26+ 仍由本组件绘制 RN Tab（文档缩放预览等无系统 Tab 宿主的场景）。默认 false。 */
  forceRnImplementation?: boolean;
};

/** 静态配置或按栏上下文返回（如单列时才给主视图返回钮）；`null` 不渲染顶栏。 */
export type EgSplitPageNavBarSlot =
  | EgSplitPageNavBar
  | null
  | ((context: EgSplitPagePaneBaseContext) => EgSplitPageNavBar | null | undefined);

export type EgSplitPageSlot = ReactNode | ((context: EgSplitPagePaneContext) => ReactNode);

export type EgSplitPageProps = {
  mode?: ThemeMode;
  /** 辅视图（前缘 · 列表 / 菜单 · Master）。 */
  auxiliary: EgSplitPageSlot;
  /** 主视图（后缘 · 内容详情 · Detail）。 */
  primary: EgSplitPageSlot;

  /** 布局 — `automatic` 按断点；`split` / `single` 强制。默认 `automatic`。 */
  layout?: EgSplitPageLayout;
  /**
   * 排列（HIG Arrangement views）— `split` 分区并排；`overlay` 一栏铺满、另一栏底部对齐浮层叠放
   * （地图 + 详情类）。默认 `split`。
   */
  arrangement?: EgSplitPageArrangement;
  /** 分栏方向 — `horizontal` 左右；`vertical` 上下（高 > 宽时）；`both` 随宽高自动。默认 `horizontal`。 */
  splitAxes?: EgSplitPageSplitAxes;
  /**
   * 设备姿态（业务从折叠状态源传入，如 Jetpack WindowManager / 系统姿态 API）—
   * `halfOpened` 时沿折痕 50% 分区（横持左右 · 竖持上下），叠放拆为两侧，`centerGap` 作折痕避让。默认 `flat`。
   */
  posture?: EgSplitPagePosture;
  /** 叠放时浮在上层的栏。默认 `primary`。 */
  overlayPane?: EgSplitPagePane;
  /** 叠放时收起浮层栏（仅留铺满栏）。默认 false。 */
  overlayCollapsed?: boolean;
  /** 叠放浮层最大宽。默认 580（同 EgSheets）。 */
  overlayMaxWidth?: number;
  /** 叠放浮层高占容器高比例。默认 0.5。 */
  overlayHeightRatio?: number;
  /** 叠放浮层背景。默认 `box-flotation`。 */
  overlayBackground?: EgSplitPageSurface;
  /** 并排断点（分栏方向上的容器边长 ≥ 该值）。默认 840；Compact / Medium 单列。 */
  expandedMinWidth?: number;
  /** 并排须横向（宽 > 高）。默认 true — 折叠屏展开竖持仍单列。 */
  requireLandscape?: boolean;
  /** 单列时显示哪一栏（受控）。默认 `auxiliary`。 */
  singlePane?: EgSplitPagePane;
  /** 单列时隐藏栏保持挂载（折叠 / 展开切换不丢滚动与状态）。默认 true。 */
  keepInactivePaneMounted?: boolean;

  /** 辅视图宽度档 — `standard` 计算宽 · `half` 50% 平分 · `custom` 按 `auxiliaryWidthPercent`。默认 `standard`。 */
  auxiliaryWidth?: EgSplitPageAuxiliaryWidth;
  /** custom 档 · 辅视图占可用宽百分比（0–100，扣除贴边内距与 centerGap）。默认 40。 */
  auxiliaryWidthPercent?: number;
  /** standard 档 · 辅视图最小内容宽。默认 240。 */
  auxiliaryMinWidth?: number;
  /** standard 档 · 辅视图理想内容宽。默认 360。 */
  auxiliaryIdealWidth?: number;
  /** standard 档 · 辅视图最大内容宽。默认 440。 */
  auxiliaryMaxWidth?: number;
  /** standard 档 · 辅视图占可用宽上限比例。默认 0.36（iPhone Duo 内屏横向 ≈ 312）。 */
  auxiliaryMaxRatio?: number;
  /** 主视图最小内容宽，不足时 automatic 回落单列。默认 400。 */
  primaryMinWidth?: number;
  /** 两栏之间保留带（折痕 / 铰链避让）。默认 0。 */
  centerGap?: number;

  /** 辅视图顶栏 — 恒在辅视图顶部横排（控件贴近所属内容）。 */
  auxiliaryNavBar?: EgSplitPageNavBarSlot;
  /** 主视图顶栏 — 横向时操作移入侧边控制栏。 */
  primaryNavBar?: EgSplitPageNavBarSlot;
  /**
   * 主背景 — 贯穿全屏（含侧边控制栏与单列）。未传为 `box-page`；
   * 传入节点（渐变等）即为自定义，铺满底层、以业务为准。
   */
  background?: ReactNode;
  /** 辅视图背景（分栏 / 叠放铺满时）— 开 `box-page-card` · 关 = 主背景。默认开。 */
  auxiliaryBackground?: boolean;
  /** 主视图背景（分栏 / 叠放铺满时）— 开 `box-page-card` · 关 = 主背景。默认关。 */
  primaryBackground?: boolean;
  /** 两栏分割线 `stroke-divider-deep`。默认 false（以栏底色区分）。 */
  showDivider?: boolean;

  /**
   * 壳层吃掉的安全区边 — 左右为摄像头、横屏刘海所在边，由贴边栏 padding 让位；
   * 上下交给栏内滚动（`contentInsets`）。横向时控制区所在边由侧边控制栏承接。默认 `['left', 'right']`。
   */
  safeAreaEdges?: EgSplitPageEdge[];
  /** 覆盖系统安全区（嵌入非全屏容器 / 预览）。默认读 `SafeAreaProvider`。 */
  safeAreaInsets?: Partial<EgSplitPageInsets>;
  /**
   * 常驻 EgTabBar — 横向：侧边控制栏底部竖排；竖向：页面底部横排（`contentInsets.bottom` 含 Tab 占位）。
   * iOS 26+ 系统 Tab 由外层 `EgTabBarNativeView` / `EgTabBarNativeLayout` 承载（系统自动侧置），本组件只让位。
   */
  tabBar?: EgSplitPageTabBar;

  /** 单列 / 分栏 / 叠放切换回调。 */
  onLayoutModeChange?: (mode: EgSplitPageLayoutMode, layout: EgSplitPageResolvedLayout) => void;
  /** 每次布局解算回调（宽度变化含在内）。 */
  onLayoutResolved?: (layout: EgSplitPageResolvedLayout) => void;

  /** 辅视图无障碍标签。默认「辅视图」。 */
  auxiliaryAccessibilityLabel?: string;
  /** 主视图无障碍标签。默认「主视图」。 */
  primaryAccessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};
