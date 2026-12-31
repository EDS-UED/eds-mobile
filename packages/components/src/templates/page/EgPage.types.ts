import type { ReactNode, Ref } from 'react';
import type { ScrollViewProps, StyleProp, ViewStyle } from 'react-native';

/** `ScrollView` 实例 ref · 与 RN `scrollTo` 对齐（避免跨包 RN 类型分叉）。 */
export type EgPageScrollViewHandle = {
  scrollTo: (options: { x?: number; y?: number; animated?: boolean }) => void;
};

import type { ThemeMode } from '../../theme/index.js';
import type { EgSplitPageNavBar } from '../split-page/EgSplitPage.types.js';

/** 单页顶栏（与 `EgSplitPage` 顶栏同型 · 侧栏工具栏规则一致）。 */
export type EgPageNavBar = EgSplitPageNavBar;

/** 滚动条恒隐（`EG_SCROLL_INDICATOR_HIDDEN`）— 不开放指示条相关 props。 */
export type EgPageProps = Omit<
  ScrollViewProps,
  | 'children'
  | 'contentContainerStyle'
  | 'showsVerticalScrollIndicator'
  | 'showsHorizontalScrollIndicator'
  | 'scrollIndicatorInsets'
  | 'automaticallyAdjustsScrollIndicatorInsets'
> & {
  mode?: ThemeMode;
  /** 页内顶栏 · 横向宽屏时关闭 / 返回等入侧边工具栏（无须包 `EgSplitPage`）。 */
  navBar?: EgPageNavBar;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /**
   * RN 顶栏底边距（`egNavBarScrollContentReserve`）· 与 `contentInsetAdjustmentBehavior="never"` 联用。
   * iOS 26+ 系统栏场景传 0，`scrollTopInset` 亦为 0、`contentInsetAdjustmentBehavior` 为 `automatic`。
   */
  topInset?: number;
  /** 顶栏占位（不含 spacing-3）；`automatic` 时忽略，仅 `never` 时与 `topInset` 二选一参与计算。 */
  scrollTopInset?: number;
  contentInsetAdjustmentBehavior?: 'automatic' | 'never';
  /**
   * iOS 26+ 是否由本页滚动驱动系统 scroll edge（静止 `hidden` · 滚入 `soft`）。
   * 业务页根须用 `EgPage`（或等价的 `useEgNavBarScroll` + 首子 `ScrollView`，勿外包断链 `View`）。
   * 栈配 `egPageScreenOptions` 且未固定 `scrollEdgeEffect` 时保持默认 `true`；
   * 外层已固定 scroll edge 时传 `false`。
   */
  nativeScrollEdge?: boolean;
  /** 供外层 `scrollTo` 等 · 与 RN `ScrollView` ref 同型。 */
  scrollViewRef?: Ref<EgPageScrollViewHandle>;
  /**
   * 内容左右内边距（px）· 未传则用 spacing-5（20）。
   * `contentContainerStyle` 同字段后写时以业务为准。
   */
  contentPaddingHorizontal?: number;
  /**
   * 内容顶内边距（px）· 导航占位之后的间距；未传则默认 lg（12）。
   * 与 `scrollTopInset` / `topInset` 叠加逻辑见 `resolveEgPageScrollPaddingTop`。
   */
  contentPaddingTop?: number;
  /**
   * 内容底内边距（px）· 未传则 spacing-10（40）。
   * `contentContainerStyle` 同字段后写时以业务为准。
   */
  contentPaddingBottom?: number;
  /**
   * 推入页内容逐行波浪（与 `egPageScreenOptions({ contentWave })` 同语义）· 默认关。
   * 须对内容块包 `EgPageContentRevealRow`；`contentWaveBlockCount` 参与推算时钟总时长。
   */
  contentWave?: boolean;
  /** `contentWave` 为 true 时必填 · 参与波浪的块数。 */
  contentWaveBlockCount?: number;
  /**
   * 与 `egPageScreenOptions({ spring })` 同语义 · 默认开。
   * RN 栈推入 / 返回走 Semantic `page` 弹簧；`false` 改 timing、无回弹。iOS 26+ 系统转场忽略此项。
   */
  spring?: boolean;
  children?: ReactNode;
};