import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Dimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { triggerGlassPressHaptic } from '../../atoms/glass/glassPressHaptic.js';
import {
  mixSheetsFrame,
  resolveSheetsDetentIndex,
  sheetsDetentSpringConfig,
  sheetsDismissTimingConfig,
  sheetsExpandSpringConfig,
  sheetsFrameForSheet,
  sheetsFrameTokens,
  type SheetsFrame,
  sheetsPageFade,
  sheetsPageScaleAdvance,
  sheetsPageScaleRecede,
  sheetsPageSpringConfig,
  type SheetsPageFadeTiming,
  sheetsPresentSpringConfig,
  sheetsTopOffset,
} from '../../shared/motion/sheetsMotion.js';
import { EgEdsAnimaOverlayModal } from '../../shared/motion/overlayModal.js';
import { pageTimingDurationMs } from '../../shared/motion/pageMotion.js';
import { isIos26OrLater } from '../../shared/iosVersion.js';
import { EG_SCROLL_INDICATOR_HIDDEN } from '../../shared/scrollIndicator.js';
import { getThemeColors, mobileTheme } from '../../theme/index.js';
import { EG_GLASS_SHEETS_BOX, EgGlass } from '../../atoms/glass/EgGlass.js';
import { GlassBlurBackdrop, GlassBlurScope } from '../../atoms/glass/GlassBlurScope.js';
import {
  GlassMaskScrollEdgeHost,
  GlassMaskScrollEdgeScope,
} from '../../atoms/glass/GlassMaskScrollEdge.js';
import { SmoothCornerView } from '../../shared/smoothCorner/SmoothCornerView.js';
import { EgBrandButton } from '../../molecules/button/brand-button/EgBrandButton.js';
import { EgNavBar, shouldUseEgNavBarNativeStack } from '../tab-bar/nav-bar/EgNavBar.js';
import type { EgNavBarAction } from '../tab-bar/nav-bar/EgNavBar.types.js';
import { getEgNavBarChromeFade } from '../tab-bar/nav-bar/egNavBarChromeFade.js';
import { useEgNavBarScroll } from '../tab-bar/nav-bar/useEgNavBarScroll.js';
import type { EgNavBarScrollEdgeEffect } from '../tab-bar/nav-bar/EgNavBar.types.js';
import { EG_NAV_BAR_NATIVE_SCROLL_EDGE_HIDE_MS } from '../tab-bar/nav-bar/egNavBarNativeScrollEdge.js';
import {
  egSheetsChromeHeight,
  egSheetsContentTopInset,
  egSheetsNavBarContentHeight,
  SHEETS_CHROME_PADDING,
  SHEETS_CHROME_PADDING_BOTTOM,
  SHEETS_GRABBER_BAR_HEIGHT,
  SHEETS_GRABBER_BAR_WIDTH,
  SHEETS_GRABBER_PADDING_TOP,
  SHEETS_MAX_WIDTH,
} from './egSheetsChromeMetrics.js';
import type { EgSheetsDetent, EgSheetsProps } from './EgSheets.types.js';
import { EgSheetsContext, type EgSheetsContextValue } from './egSheetsContext.js';
import {
  EgSheetsPageStack,
  useEgSheetsPageStack,
  type EgSheetsStackPage,
} from './EgSheetsPageStack.js';
import { EgSheetsNativeStack } from './EgSheetsNativeStack.js';
import {
  allocateSheetsId,
  coverSheetsBelow,
  dismissSheetsLayer,
  hasPresentedSheets,
  presentSheetsLayer,
  sheetsLayerBelow,
  sheetsStackRootId,
  type SheetsGeometry,
  type SheetsLayer,
} from './sheetsStack.js';
import { setSheetsGuest, useSheetsGuests } from './sheetsPortal.js';

const DETENT_ORDER: readonly EgSheetsDetent[] = ['small', 'medium', 'adaptive', 'large'];
const DETENT_FRACTION = { small: 0.28, medium: 0.5 } as const;
const DEFAULT_DETENTS: readonly EgSheetsDetent[] = ['medium', 'large'];
/** 下级 Sheet（叠在已有 Sheet 之上）未指定 `detents` 时的默认档位。 */
const STACKED_DETENTS: readonly EgSheetsDetent[] = ['adaptive'];
/** 低于最小档继续下拉超过该比例即收起。 */
const DISMISS_DRAG_RATIO = 0.3;
const DISMISS_VELOCITY = 800;
/** 超出最高档 / 不可收起时低于最小档的橡皮筋阻尼。 */
const RUBBER_BAND = 0.25;
/** 纵向位移超过该值才激活拖拽，点按顶栏按钮不会误触发档位吸附。 */
const DRAG_ACTIVATION_PX = 8;
/** 与最高档的距离在该值内视为已到最高档（内容区可滚动）。 */
const TOP_DETENT_EPSILON_PX = 2;
/** 可滚动档：内容区长按该时长后由滚动转为拖拽容器（iOS 长按手势同档）。 */
const CONTENT_LONG_PRESS_MS = 350;
/** 停顶判定 · 与 page-shot 停顶 1px 同轨。滚动中顶底仍走系统橡皮筋；仅新手势停顶下拉才交给 Sheet。 */
const CONTENT_SCROLL_AT_TOP_Y = 1;
/** 超过最高档的橡皮筋余量（裁切层 / 面板固定高度预留）。 */
const RUBBER_HEADROOM_PX = 160;
/** Reduce Motion · sheets → fade（与 motion-duration-fade 同档）。 */
const REDUCED_MOTION_FADE_MS = 180;
/** 内容插槽 / 底部 action · 距卡片左右边 spacing-5（恒定，不随档位变化）。 */
const SHEETS_CONTENT_PADDING = mobileTheme.spacing['spacing-5'] as number;
/** 内容插槽 ScrollView · 距卡片底边 spacing-10（恒定，不随档位变化；与 action 底边距独立）。 */
const SHEETS_CONTENT_PADDING_BOTTOM = mobileTheme.spacing['spacing-10'] as number;
const NATIVE_EDGE_REVEAL_TIMEOUT_MS = 600;

function resolveSheetsScrollEdgeEffect(
  active: boolean,
  scrollable: boolean,
  whenActive: EgNavBarScrollEdgeEffect,
): EgNavBarScrollEdgeEffect {
  return scrollable && active ? whenActive : 'hidden';
}
/**
 * iOS 26+ 上下级各在独立 `transparentModal`（RN `Modal` 宿主则寄放同一 Modal，见 `sheetsPortal`），两张卡片的显隐无法保证同帧提交：
 * 先显示接手的卡片，隔两帧再隐藏交出的卡片，交接期间始终至少一张不透明卡片（不透出遮罩）。
 */
const SHEETS_PAGE_HANDOFF_MS = 34;
/**
 * 上下级淡出终点留下限，交出的整页改移出屏幕而非 opacity 0。
 */
const SHEETS_PAGE_FADED_OPACITY = 0.02;
const SHEETS_PAGE_PARKED_OFFSET = 100000;
function sheetsPageFadeTo(
  target: number,
  timing: SheetsPageFadeTiming,
  callback?: (finished?: boolean) => void,
) {
  'worklet';
  const animation = withTiming(
    target,
    { duration: timing.duration, easing: timing.easing },
    callback,
  );
  return timing.delay > 0 ? withDelay(timing.delay, animation) : animation;
}
function normalizeDetents(detents: readonly EgSheetsDetent[] | undefined): EgSheetsDetent[] {
  const picked = DETENT_ORDER.filter((detent) => (detents ?? DEFAULT_DETENTS).includes(detent));
  return picked.length > 0 ? picked : [...DEFAULT_DETENTS];
}

/**
 * Sheets · EdsSemanticAnima('sheets') — iOS 27 Sheet：
 * 自底部滑入 → 部分档悬浮卡片（四周 inset · 四角圆角）→ large 档贴边（顶边距系统条 motion-offset-sheets-top）；
 * 卡片 `EgGlass` · `glass-sheets-box`（细描边 `stroke-same-black-shallow` · 无 Liquid 左右黑边 / 上下光）；遮罩浅 `effect-sheets-background-shallow`、深 `effect-sheets-background-deep`；
 * 顶部 EgNavBar 悬浮于内容之上（边距 + 内容定高；可选拖拽指示条），`background="auto"`（内容滚入栏下才显现背景与 scroll edge）。
 * 小 / 中档内容区不滚动、整张可拖拽；最高档内容区滚动，顶栏拖拽或长按内容区拖拽。
 * 顶栏：左侧返回（默认隐藏）；右侧默认关闭，可由 `rightAction` 覆盖（如文本 `EgGlassCapsule`）。
 * 顶栏按钮 / 内容插槽 / action 距卡片边恒定，不随档位变化。
 * 下级 Sheet：已有 Sheet 呈现时再呈现的 `EgSheets` — 视觉上始终一张卡片（Recipe sheets-page）：
 * 上下级同进度把卡片外形自上级档位伸缩到下级档位，内容层以卡片底边中点缩放 + 交叉淡化，卡片底不做透明度；
 * 下级不另叠遮罩（沿用上级），收起时反向伸缩回上级档位。
 */
export function EgSheets({
  visible,
  onDismiss,
  detents: detentsProp,
  initialDetent,
  detent,
  onDetentChange,
  title,
  titleContent,
  titleContentCenter,
  showTitle = true,
  titleAlign = 'leading',
  showLeft: showLeftProp,
  onBack: onBackProp,
  showRight = true,
  rightAction: rightActionProp,
  dismissible = true,
  showDragIndicator = false,
  scrollEdgeEffect = 'soft',
  mode = 'light',
  contentStyle,
  children,
  actions,
  showActions = true,
  actionsBlankCompensation,
  flushToEdges = false,
  testID,
}: EgSheetsProps) {
  const sheetsIdRef = useRef(0);
  if (sheetsIdRef.current === 0) {
    sheetsIdRef.current = allocateSheetsId();
  }
  const sheetsId = sheetsIdRef.current;
  /** 是否为下级 Sheet · 每次呈现（visible 变为 true）时判定，呈现期间不变。 */
  const stackedRef = useRef(false);
  /** `stackedRef` 的 UI 线程副本 · 下拉收起时判定走「回到上级」伸缩。 */
  const stackedSV = useSharedValue(false);
  const wasVisibleRef = useRef(false);
  if (visible && !wasVisibleRef.current) {
    stackedRef.current = hasPresentedSheets(sheetsId);
  }
  wasVisibleRef.current = visible;
  const stacked = stackedRef.current;
  const showLeft = showLeftProp ?? stacked;
  const colors = getThemeColors(mode);
  const reduceMotion = useReducedMotion();
  const nativeSheetsStack = shouldUseEgNavBarNativeStack();
  const pageStack = useEgSheetsPageStack(reduceMotion, false, nativeSheetsStack);
  /** 末页 pop 时先卸 ScreenStackItem、暂留 ScreenStack，避免系统 pop 动画被整栈卸载截断。 */
  const [nativeStackHold, setNativeStackHold] = useState(false);
  const nativeStackHoldRef = useRef(false);
  const safeArea = useSafeAreaInsets();
  const [containerHeight, setContainerHeight] = useState(() => Dimensions.get('window').height);
  const [containerWidth, setContainerWidth] = useState(() => Dimensions.get('window').width);
  /**
   * 宽屏（宿主宽于 Form Sheet 上限）：居中浮动卡片，任何档位都不贴边；
   * 上下外边距取浮动 inset 与安全区较大值，大档高度扣除两端外边距。
   */
  const wideLayout = containerWidth > SHEETS_MAX_WIDTH + 2 * sheetsFrameTokens.inset;
  const flushEffective = flushToEdges && !wideLayout;
  const flushToEdgesSV = useSharedValue(flushEffective);
  useEffect(() => {
    flushToEdgesSV.value = flushEffective;
  }, [flushEffective, flushToEdgesSV]);
  const sheetLayoutInset = flushEffective ? 0 : sheetsFrameTokens.inset;
  const wideTopMargin = Math.max(sheetsFrameTokens.inset, safeArea.top + sheetsTopOffset);
  const wideBottomMargin = Math.max(sheetsFrameTokens.inset, safeArea.bottom);
  /** 宽屏底边在 frame.inset 之外再上抬的距离（让出底部安全区）。 */
  const sheetBottomLift = wideLayout ? wideBottomMargin - sheetsFrameTokens.inset : 0;
  const sheetBottomLiftSV = useSharedValue(sheetBottomLift);
  useEffect(() => {
    sheetBottomLiftSV.value = sheetBottomLift;
  }, [sheetBottomLift, sheetBottomLiftSV]);

  /** 内容「展开更多」后本次呈现补上 large（`detents` 本不含 large 时）。 */
  const [expandedLarge, setExpandedLarge] = useState(false);
  const baseDetents = detentsProp ?? (stacked ? STACKED_DETENTS : undefined);
  const detentKey = normalizeDetents(
    expandedLarge ? [...(baseDetents ?? DEFAULT_DETENTS), 'large'] : baseDetents,
  ).join(',');
  const detentNames = useMemo(() => detentKey.split(',') as EgSheetsDetent[], [detentKey]);
  const largeHeight = Math.round(
    wideLayout
      ? containerHeight - wideTopMargin - wideBottomMargin
      : containerHeight - safeArea.top - sheetsTopOffset,
  );
  /** 贴边过渡终点 · 宽屏恒浮动（attach 恒 0）。 */
  const attachTo = wideLayout ? Number.MAX_SAFE_INTEGER : largeHeight;
  const mediumHeight = Math.round(containerHeight * DETENT_FRACTION.medium);
  const [measuredContentHeight, setMeasuredContentHeight] = useState(0);
  const measuredContentHeightRef = useRef(0);
  measuredContentHeightRef.current = measuredContentHeight;
  /**
   * 自适应档测高 · 与滚动溢出测高分开。
   * 离开 adaptive 后冻结，展开更多后内容变高不得把 adaptive / attachFrom 撑到接近 large。
   */
  const [adaptiveMeasuredHeight, setAdaptiveMeasuredHeight] = useState(0);
  const adaptiveFrozenRef = useRef(false);
  const hasActions = showActions;
  const [actionsHeight, setActionsHeight] = useState(0);
  const actionsHeightSV = useSharedValue(0);
  useEffect(() => {
    if (!hasActions) {
      setActionsHeight(0);
      actionsHeightSV.value = 0;
    }
  }, [actionsHeightSV, hasActions]);
  const onActionsLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const height = Math.round(event.nativeEvent.layout.height);
      actionsHeightSV.value = height;
      setActionsHeight((prev) => (prev === height ? prev : height));
    },
    [actionsHeightSV],
  );
  const chromeHeight = egSheetsChromeHeight();
  const navBarContentHeight = egSheetsNavBarContentHeight();
  /**
   * iOS 26+ · RNS 在原生栈挂载时会把首个 ScrollView 的 `never` 改成 `automatic`
   * （外层为 TabsScreen 时），系统栏显隐随之增减内容 inset，打开时内容上下跳动。
   * 每次呈现先以 `automatic` 挂载（RNS 仅改写 `never`），原生栈回传栏高后切回 `never`，
   * 切换并归零滚动前内容区透明。
   */
  const [nativeScrollInsetLocked, setNativeScrollInsetLocked] = useState(
    () => !isIos26OrLater(),
  );
  const [contentRevealed, setContentRevealed] = useState(() => !isIos26OrLater());
  const onNativeEdgeHeight = useCallback((_height: number) => {
    setNativeScrollInsetLocked(true);
  }, []);
  const contentTopInset = egSheetsContentTopInset();
  const actionsBlankCompensationPx = useMemo(() => {
    if (!hasActions || actionsBlankCompensation == null) {
      return 0;
    }
    const value = mobileTheme.spacing[actionsBlankCompensation];
    return typeof value === 'number' ? value : 0;
  }, [actionsBlankCompensation, hasActions]);
  const resolveAdaptiveHeight = useCallback(
    (contentHeight: number) => {
      const scrollPadBottom = SHEETS_CONTENT_PADDING_BOTTOM;
      const minBody = contentTopInset + scrollPadBottom;
      /**
       * 仅 adaptive 档位：ScrollView contentSize 已含顶栏 inset + 插槽 + 底 padding（及 Action 预留）。
       * 勿再 `contentTopInset + contentHeight` 叠高。Action 留白 / `actionsBlankCompensation` 逻辑不变。
       */
      if (!hasActions) {
        const trimmed = Math.max(minBody, contentHeight - actionsBlankCompensationPx);
        return Math.min(largeHeight, Math.round(trimmed));
      }
      const body = Math.max(minBody, contentTopInset + contentHeight);
      const trimmed = Math.max(minBody, body - actionsBlankCompensationPx);
      return Math.min(largeHeight, Math.round(trimmed));
    },
    [actionsBlankCompensationPx, contentTopInset, hasActions, largeHeight],
  );

  const detentHeightsKey = detentNames
    .map((name) => {
      if (name === 'large') {
        return largeHeight;
      }
      if (name === 'adaptive') {
        return resolveAdaptiveHeight(adaptiveMeasuredHeight);
      }
      return Math.round(containerHeight * DETENT_FRACTION[name]);
    })
    .join(',');
  /**
   * 仅档位数值变化才换引用 — Action / 内容高度变化（贴边时折行）不改中 / 大档，
   * 不得据此重新落位，否则会打断进行中的档位弹簧与拖拽手势。
   */
  const detentHeights = useMemo(
    () => detentHeightsKey.split(',').map(Number),
    [detentHeightsKey],
  );
  const minHeight = Math.min(...detentHeights);
  const maxHeight = Math.max(...detentHeights);
  const floatingHeights = detentHeights.filter((_, index) => detentNames[index] !== 'large');
  const attachFrom = floatingHeights.length > 0 ? Math.max(...floatingHeights) : mediumHeight;
  const hiddenOffset = maxHeight + sheetLayoutInset + sheetBottomLift + safeArea.bottom;
  const initialDetentName = detent ?? initialDetent ?? 'medium';
  const initialIndex = Math.max(0, detentNames.indexOf(initialDetentName));
  const topIndex = useMemo(() => {
    let best = 0;
    let bestHeight = 0;
    for (let i = 0; i < detentHeights.length; i += 1) {
      const height = detentHeights[i]!;
      const isLarge = detentNames[i] === 'large';
      if (height > bestHeight || (height === bestHeight && isLarge)) {
        bestHeight = height;
        best = i;
      }
    }
    return best;
  }, [detentHeights, detentNames]);

  const [mounted, setMounted] = useState(visible);
  /** RN `Modal` 宿主下叠在已有 Sheet 之上 → 寄放进栈底 Sheet 的 Modal（见 `sheetsPortal`）；iOS 26+ 恒为 null。 */
  const [portalHostId, setPortalHostId] = useState<number | null>(null);
  const guests = useSheetsGuests(sheetsId);
  const [contentScrollEnabled, setContentScrollEnabled] = useState(initialIndex === topIndex);
  /** 顶栏背景 `auto`：内容滚入栏下时显现（同 EgNavBar 页面态）。 */
  const navScroll = useEgNavBarScroll({ nativeScrollEdge: false });
  /** 内容滚入顶栏下才显示 iOS 26+ scroll edge（同 RN mask `background="auto"`）。 */
  const [scrollEdgeActive, setScrollEdgeActive] = useState(false);
  useAnimatedReaction(
    () => navScroll.scrollOffset.value > 0,
    (under, prev) => {
      if (under !== prev) scheduleOnRN(setScrollEdgeActive, under);
    },
  );
  useEffect(() => {
    if (!contentScrollEnabled) {
      setScrollEdgeActive(false);
      navScroll.scrollOffset.value = 0;
    }
  }, [contentScrollEnabled, navScroll.scrollOffset]);
  /** 可滚动档长按 / 停顶下拉拖拽容器期间暂停滚动。 */
  const [contentDragLocked, setContentDragLocked] = useState(false);
  const scrollAtTopSv = useSharedValue(true);
  const gestureStartedAtTopSv = useSharedValue(true);
  const pullOriginX = useSharedValue(0);
  const pullOriginY = useSharedValue(0);
  const pullDecidedSv = useSharedValue(false);
  const scrollRef = useRef<{ scrollTo: (options: { y: number; animated?: boolean }) => void } | null>(
    null,
  );
  const pendingContentHeightRef = useRef<number | null>(null);
  const closingRef = useRef(false);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const onDetentChangeRef = useRef(onDetentChange);
  onDetentChangeRef.current = onDetentChange;

  const sheetHeight = useSharedValue(detentHeights[initialIndex]!);
  /** 纵向位移：呈现 / 收起滑动 · 低于最小档继续下拉。 */
  const offsetY = useSharedValue(hiddenOffset);
  /** 收起终点 = 当前可视高度（刚好出屏，先快后慢的慢段落在屏内）；遮罩从起点值连续淡到 0。 */
  const exitDistance = useSharedValue(hiddenOffset);
  const exitFrom = useSharedValue(0);
  const exitDimFrom = useSharedValue(1);
  /** 透明度 · 仅 Reduce Motion 下 fade 呈现 / 收起。 */
  const presence = useSharedValue(1);
  const dragStartVisible = useSharedValue(0);
  const currentIndex = useSharedValue(initialIndex);
  /** 1 = 收起动画进行中：手势与档位吸附不得覆盖 offsetY 的收起弹簧。 */
  const closing = useSharedValue(0);
  /** 拖拽进行中冻结滚动态：避免跨档时重建内容区手势而中断当前拖拽。 */
  const dragging = useSharedValue(false);
  /** 上下级切换 · 内容层缩放 / 透明度（Recipe sheets-page · 卡片底不参与）。 */
  const contentScale = useSharedValue(1);
  const contentOpacity = useSharedValue(1);
  /** 整张显隐 · 仅瞬时切换（被下级接手外形后隐藏）。 */
  const sheetVisible = useSharedValue(1);
  /** 卡片底显隐 · 仅瞬时切换（上下级交叉期间由上级卡片承载外形，下级卡片底保持隐藏）。 */
  const glassVisible = useSharedValue(1);
  /** 卡片外形伸缩：非 null 时外形取 from → to 按 morphProgress 插值，不由自身档位推导。 */
  const morph = useSharedValue<{ from: SheetsFrame; to: SheetsFrame } | null>(null);
  const morphProgress = useSharedValue(1);
  /** 自身遮罩 · 下级 Sheet 为 0（沿用上级遮罩）。 */
  const ownDim = useSharedValue(1);
  const stackEnterPendingRef = useRef(false);
  const [stackEnterTick, setStackEnterTick] = useState(0);
  /**
   * 被下级覆盖期间不随档位 / 容器变化重新落位。
   * 仅 ref：切换起步帧不得触发本层整树重渲染（会卡住 UI 线程、伸缩首帧跳变）；触摸由下级全屏 Modal 承接。
   */
  const coveredRef = useRef(false);

  const resolveFrame = (height: number): SheetsFrame => {
    'worklet';
    const pending = morph.value;
    if (pending !== null) {
      return mixSheetsFrame(pending.from, pending.to, morphProgress.value);
    }
    return sheetsFrameForSheet(height, attachFrom, attachTo, sheetsFrameTokens, flushToEdgesSV.value);
  };
  const readGeometry = (): SheetsGeometry => {
    const height = sheetHeight.value;
    return { height, frame: resolveFrame(height), offsetY: offsetY.value };
  };
  const restingGeometry = (): SheetsGeometry => {
    const height = detentHeights[Math.min(currentIndex.value, detentHeights.length - 1)]!;
    return {
      height,
      frame: sheetsFrameForSheet(height, attachFrom, attachTo, sheetsFrameTokens, flushEffective),
      offsetY: 0,
    };
  };
  /** 卡片外形 from → to：高度与外形插值同一 spring（线性弹簧归一化轨迹一致 → 上下级逐帧同形）。 */
  const startMorph = (
    from: SheetsGeometry,
    to: SheetsGeometry,
    onSettled?: (finished?: boolean) => void,
  ) => {
    morph.value = { from: from.frame, to: to.frame };
    morphProgress.value = 0;
    sheetHeight.value = from.height;
    offsetY.value = from.offsetY;
    if (reduceMotion) {
      sheetHeight.value = withTiming(to.height, { duration: REDUCED_MOTION_FADE_MS });
      offsetY.value = withTiming(to.offsetY, { duration: REDUCED_MOTION_FADE_MS });
      morphProgress.value = withTiming(1, { duration: REDUCED_MOTION_FADE_MS }, onSettled);
      return;
    }
    sheetHeight.value = withSpring(to.height, sheetsPageSpringConfig);
    if (from.offsetY !== to.offsetY) {
      offsetY.value = withSpring(to.offsetY, sheetsPageSpringConfig);
    }
    morphProgress.value = withSpring(1, sheetsPageSpringConfig, onSettled);
  };
  const motionRef = useRef({ readGeometry, restingGeometry, startMorph });
  motionRef.current = { readGeometry, restingGeometry, startMorph };

  const layerImplRef = useRef<SheetsLayer | null>(null);
  layerImplRef.current = {
    geometry: readGeometry,
    restingGeometry,
    cover: (to) => {
      coveredRef.current = true;
      startMorph(readGeometry(), to, (finished) => {
        'worklet';
        if (finished) {
          sheetVisible.value = withDelay(SHEETS_PAGE_HANDOFF_MS, withTiming(0, { duration: 0 }));
        }
      });
      if (!reduceMotion) {
        contentScale.value = withSpring(sheetsPageScaleAdvance, sheetsPageSpringConfig);
      }
      contentOpacity.value = sheetsPageFadeTo(SHEETS_PAGE_FADED_OPACITY, sheetsPageFade.forward.out);
    },
    reveal: (from) => {
      coveredRef.current = false;
      sheetVisible.value = 1;
      startMorph(from ?? readGeometry(), restingGeometry(), (finished) => {
        'worklet';
        if (finished) {
          morph.value = null;
        }
      });
      if (!reduceMotion) {
        contentScale.value = withSpring(1, sheetsPageSpringConfig);
      }
      contentOpacity.value = sheetsPageFadeTo(1, sheetsPageFade.back.in);
    },
    unstack: () => {
      stackedRef.current = false;
      stackedSV.value = false;
      glassVisible.value = 1;
      ownDim.value = withTiming(1, sheetsPageFade.forward.in);
    },
  };
  const sheetsLayer = useMemo(
    (): SheetsLayer => ({
      geometry: () => layerImplRef.current!.geometry(),
      restingGeometry: () => layerImplRef.current!.restingGeometry(),
      cover: (to) => layerImplRef.current!.cover(to),
      reveal: (from) => layerImplRef.current!.reveal(from),
      unstack: () => layerImplRef.current!.unstack(),
    }),
    [],
  );

  const onRootLayout = useCallback((event: LayoutChangeEvent) => {
    const next = Math.round(event.nativeEvent.layout.height);
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    setContainerHeight((prev) => (prev === next || next <= 0 ? prev : next));
    setContainerWidth((prev) => (prev === nextWidth || nextWidth <= 0 ? prev : nextWidth));
  }, []);

  const freezeAdaptiveMeasure = useCallback(() => {
    adaptiveFrozenRef.current = true;
  }, []);
  const unfreezeAdaptiveMeasure = useCallback(() => {
    /** 只解冻，等收起后的 contentSize 再提交；立刻抄 live 会把展开高度写回 adaptive。 */
    adaptiveFrozenRef.current = false;
  }, []);
  const resetContentMeasures = useCallback(() => {
    pendingContentHeightRef.current = null;
    measuredContentHeightRef.current = 0;
    adaptiveFrozenRef.current = false;
    setMeasuredContentHeight(0);
    setAdaptiveMeasuredHeight(0);
  }, []);

  const finishClose = useCallback(() => {
    closingRef.current = false;
    dismissSheetsLayer(sheetsId);
    setMounted(false);
    setExpandedLarge(false);
    pageStack.reset();
    resetContentMeasures();
    onDismissRef.current();
  }, [pageStack.reset, resetContentMeasures, sheetsId]);

  const markClosing = useCallback(() => {
    closingRef.current = true;
    dismissSheetsLayer(sheetsId);
  }, [sheetsId]);
  useEffect(() => () => dismissSheetsLayer(sheetsId), [sheetsId]);

  const [activeDetent, setActiveDetent] = useState<EgSheetsDetent>(
    () => detentNames[initialIndex] ?? 'medium',
  );
  const onDetentSettled = useCallback(
    (index: number) => {
      const next = detentNames[index]!;
      setActiveDetent(next);
      if (next === 'adaptive') {
        unfreezeAdaptiveMeasure();
      } else {
        freezeAdaptiveMeasure();
      }
      triggerGlassPressHaptic();
      onDetentChangeRef.current?.(next);
    },
    [detentNames, freezeAdaptiveMeasure, unfreezeAdaptiveMeasure],
  );

  const applyScrollEnabled = useCallback((enabled: boolean) => {
    setContentScrollEnabled(enabled);
    if (!enabled) {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      navScroll.scrollOffset.value = 0;
    }
  }, [navScroll.scrollOffset]);

  useAnimatedReaction(
    () => {
      if (dragging.value || morph.value !== null) {
        return -1;
      }
      return sheetHeight.value >= maxHeight - TOP_DETENT_EPSILON_PX ? 1 : 0;
    },
    (state, prev) => {
      if (state !== -1 && state !== prev) {
        scheduleOnRN(applyScrollEnabled, state === 1);
      }
    },
    [maxHeight],
  );

  const animateOut = useCallback(() => {
    if (closingRef.current) {
      return;
    }
    closingRef.current = true;
    stackEnterPendingRef.current = false;
    closing.value = 1;
    const done = (finished?: boolean) => {
      'worklet';
      if (finished) {
        scheduleOnRN(finishClose);
      }
    };
    if (stackedRef.current) {
      const motion = motionRef.current;
      const from = motion.readGeometry();
      const to = sheetsLayerBelow(sheetsId)?.restingGeometry() ?? from;
      dismissSheetsLayer(sheetsId, from);
      /** 上级已接手显示；立刻藏下级卡片底，双方内容才能在同一张卡片上反向交叉。 */
      glassVisible.value = 0;
      /** 内容淡出早于伸缩落定；卸载 Modal 较重，待上级伸缩落定后再卸载，避免伸缩中途掉帧。 */
      motion.startMorph(from, to, done);
      if (!reduceMotion) {
        contentScale.value = withSpring(sheetsPageScaleRecede, sheetsPageSpringConfig);
      }
      contentOpacity.value = sheetsPageFadeTo(SHEETS_PAGE_FADED_OPACITY, sheetsPageFade.back.out);
      return;
    }
    dismissSheetsLayer(sheetsId);
    const target = sheetHeight.value + sheetLayoutInset + sheetBottomLiftSV.value;
    exitFrom.value = offsetY.value;
    exitDimFrom.value = 1;
    exitDistance.value = target;
    if (reduceMotion) {
      presence.value = withTiming(0, { duration: REDUCED_MOTION_FADE_MS }, done);
      return;
    }
    offsetY.value = withTiming(target, sheetsDismissTimingConfig, done);
  }, [
    closing,
    exitDimFrom,
    exitDistance,
    exitFrom,
    finishClose,
    contentOpacity,
    contentScale,
    glassVisible,
    offsetY,
    presence,
    reduceMotion,
    sheetHeight,
    sheetLayoutInset,
    sheetsId,
  ]);

  useEffect(() => {
    if (!visible) {
      if (mounted) {
        animateOut();
      }
      return;
    }
    closingRef.current = false;
    closing.value = 0;
    const presentDetent = detent ?? initialDetent ?? 'medium';
    const presentIndex = Math.max(0, detentNames.indexOf(presentDetent));
    const presentDetentName = detentNames[presentIndex] ?? presentDetent;
    resetContentMeasures();
    /** 仅以实际落位档位判定（下级仅 adaptive 时 presentDetent 可能仍是默认 medium）。 */
    adaptiveFrozenRef.current = presentDetentName !== 'adaptive';
    setContentDragLocked(false);
    sheetHeight.value = detentHeights[presentIndex]!;
    currentIndex.value = presentIndex;
    offsetY.value = 0;
    setActiveDetent(detentNames[presentIndex] ?? 'medium');
    applyScrollEnabled(presentIndex === topIndex);
    navScroll.scrollOffset.value = 0;
    scrollAtTopSv.value = true;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    if (isIos26OrLater()) {
      setNativeScrollInsetLocked(false);
      setContentRevealed(false);
    }
    pageStack.reset();
    setMounted(true);
    coveredRef.current = false;
    morph.value = null;
    morphProgress.value = 1;
    sheetVisible.value = 1;
    stackedRef.current = presentSheetsLayer(sheetsId, sheetsLayer);
    stackedSV.value = stackedRef.current;
    setPortalHostId(stackedRef.current && !isIos26OrLater() ? (sheetsStackRootId(sheetsId) ?? null) : null);
    ownDim.value = stackedRef.current ? 0 : 1;
    if (stackedRef.current) {
      presence.value = 1;
      offsetY.value = 0;
      glassVisible.value = 0;
      contentScale.value = reduceMotion ? 1 : sheetsPageScaleRecede;
      contentOpacity.value = SHEETS_PAGE_FADED_OPACITY;
      stackEnterPendingRef.current = true;
      setStackEnterTick((tick) => tick + 1);
      return;
    }
    glassVisible.value = 1;
    contentScale.value = 1;
    contentOpacity.value = 1;
    if (reduceMotion) {
      offsetY.value = 0;
      presence.value = 0;
      presence.value = withTiming(1, { duration: REDUCED_MOTION_FADE_MS });
      return;
    }
    presence.value = 1;
    offsetY.value = hiddenOffset;
    offsetY.value = withSpring(0, sheetsPresentSpringConfig);
    // 仅在 visible 切换时呈现 / 收起。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  /** 下级 Sheet 入场 · 待自适应高度量得、内容区显现后起步，避免入场中卡片高度跳变 / 内容后出。 */
  useEffect(() => {
    if (!stackEnterPendingRef.current || !mounted || !contentRevealed) {
      return;
    }
    if (detentNames[currentIndex.value] === 'adaptive' && measuredContentHeight <= 0) {
      return;
    }
    /** 量得高度后再隔两帧起步（期间高度再变则重新计时），伸缩终点即落定高度，不在入场末尾跳变。 */
    const start = () => {
      if (!stackEnterPendingRef.current) {
        return;
      }
      stackEnterPendingRef.current = false;
      const to = restingGeometry();
      const from = sheetsLayerBelow(sheetsId)?.geometry() ?? to;
      coverSheetsBelow(sheetsId, to);
      /**
       * 交叉淡化期间由上级不透明卡片托底：下级卡片底保持隐藏，
       * 上级内容才能膨胀淡出、下级内容才能叠在同一张卡片上淡入。
       * 伸缩落定后再铺下级卡片底，随后上级才移出屏幕。
       */
      startMorph(from, to, (finished) => {
        'worklet';
        if (finished) {
          morph.value = null;
        }
        glassVisible.value = 1;
      });
      if (!reduceMotion) {
        contentScale.value = withSpring(1, sheetsPageSpringConfig);
      }
      contentOpacity.value = sheetsPageFadeTo(1, sheetsPageFade.forward.in);
    };
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(start);
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
    // 仅在入场待定条件变化时检查。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stackEnterTick, mounted, contentRevealed, measuredContentHeight, detentHeights]);
  const stackDepthRef = useRef(0);
  useEffect(() => {
    if (stackDepthRef.current === pageStack.depth) {
      return;
    }
    stackDepthRef.current = pageStack.depth;
    resetContentMeasures();
    navScroll.scrollOffset.value = 0;
    scrollAtTopSv.value = true;
    /**
     * 新栈顶 ScrollView 会再被 RNS 把 `never` 改回 `automatic`，叠一层系统栏 inset。
     * 与呈现时同一套：先 automatic，宿主回传栏高后再锁 never。
     */
    /**
     * 新栈顶 ScrollView 会再被 RNS 把 `never` 改回 `automatic`，叠一层系统栏 inset。
     * 与呈现时同一套：先 automatic，宿主回传栏高后再锁 never。
     */
    if (isIos26OrLater()) {
      setNativeScrollInsetLocked(false);
    }
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [nativeSheetsStack, navScroll.scrollOffset, pageStack.depth, resetContentMeasures, scrollAtTopSv]);
  useEffect(() => {
    if (!nativeSheetsStack) {
      nativeStackHoldRef.current = false;
      setNativeStackHold(false);
      return;
    }
    if (pageStack.pages.length > 0) {
      nativeStackHoldRef.current = true;
      setNativeStackHold(true);
      return;
    }
    if (!nativeStackHoldRef.current) {
      return;
    }
    const timer = setTimeout(() => {
      nativeStackHoldRef.current = false;
      setNativeStackHold(false);
    }, pageTimingDurationMs + 80);
    return () => clearTimeout(timer);
  }, [nativeSheetsStack, pageStack.pages.length]);
  useEffect(() => {
    if (!mounted) {
      return;
    }
    if (!nativeScrollInsetLocked) {
      /** 原生栈未回传栏高时兜底；栈内换页时内容已显现，仍须锁回 never。 */
      const timer = setTimeout(() => setNativeScrollInsetLocked(true), NATIVE_EDGE_REVEAL_TIMEOUT_MS);
      return () => clearTimeout(timer);
    }
    /** 等 `never` 生效、顶栏按栏高重排后归零滚动；已显现的栈页也要归零，避免 automatic 残留把内容顶上去。 */
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
        if (!contentRevealed) {
          setContentRevealed(true);
        }
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [contentRevealed, mounted, nativeScrollInsetLocked]);

  useEffect(() => {
    if (!detent || !mounted || closingRef.current) {
      return;
    }
    const index = detentNames.indexOf(detent);
    if (index < 0) {
      return;
    }
    setActiveDetent(detent);
    if (detent === 'adaptive') {
      unfreezeAdaptiveMeasure();
    } else {
      freezeAdaptiveMeasure();
    }
    if (index === currentIndex.value) {
      return;
    }
    currentIndex.value = index;
    sheetHeight.value = withSpring(detentHeights[index]!, sheetsDetentSpringConfig);
    offsetY.value = withSpring(0, sheetsDetentSpringConfig);
    // 仅响应受控档位变化。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detent]);

  const laidOutHeightsRef = useRef(detentHeights);
  useEffect(() => {
    const prevHeights = laidOutHeightsRef.current;
    laidOutHeightsRef.current = detentHeights;
    if (!mounted || closingRef.current || coveredRef.current) {
      return;
    }
    const index = Math.min(currentIndex.value, topIndex);
    /** 自适应档由下方弹簧跟随；当前档高度未变（仅其它档 / 补上 large）不得打断进行中的弹簧。 */
    if (detentNames[index] === 'adaptive' || prevHeights[index] === detentHeights[index]) {
      return;
    }
    sheetHeight.value = detentHeights[index]!;
    // 容器尺寸（旋转 / Android 沉浸）变化后重新落位当前档。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detentHeights]);

  useEffect(() => {
    if (!mounted || closingRef.current || coveredRef.current) {
      return;
    }
    if (detentNames[currentIndex.value] !== 'adaptive' || adaptiveFrozenRef.current) {
      return;
    }
    const next = detentHeights[currentIndex.value];
    if (next == null) {
      return;
    }
    if (stackEnterPendingRef.current) {
      sheetHeight.value = next;
      return;
    }
    sheetHeight.value = withSpring(next, sheetsDetentSpringConfig);
    // 自适应档：内容高度变化时更新 Sheet 高度。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adaptiveMeasuredHeight, detentHeights]);

  /** 内容「展开更多」→ large · EdsSemanticAnima('sheets')（spring.sheets-present）。 */
  const animateToLarge = useCallback(
    (index: number) => {
      freezeAdaptiveMeasure();
      currentIndex.value = index;
      setActiveDetent('large');
      if (reduceMotion) {
        sheetHeight.value = withTiming(detentHeights[index]!, { duration: REDUCED_MOTION_FADE_MS });
      } else {
        sheetHeight.value = withSpring(detentHeights[index]!, sheetsExpandSpringConfig);
        offsetY.value = withSpring(0, sheetsExpandSpringConfig);
      }
      onDetentChangeRef.current?.('large');
    },
    [currentIndex, detentHeights, freezeAdaptiveMeasure, offsetY, reduceMotion, sheetHeight],
  );
  const expandPendingRef = useRef(false);
  const expand = useCallback(() => {
    if (!mounted || closingRef.current || coveredRef.current || morph.value !== null) {
      return;
    }
    const index = detentNames.indexOf('large');
    if (index < 0) {
      expandPendingRef.current = true;
      setExpandedLarge(true);
      return;
    }
    if (index !== currentIndex.value) {
      animateToLarge(index);
    }
  }, [animateToLarge, currentIndex, detentNames, morph, mounted]);
  useEffect(() => {
    if (!expandPendingRef.current) {
      return;
    }
    const index = detentNames.indexOf('large');
    if (index < 0) {
      return;
    }
    expandPendingRef.current = false;
    if (mounted && !closingRef.current) {
      animateToLarge(index);
    }
  }, [animateToLarge, detentNames, mounted]);
  const sheetsContext = useMemo<EgSheetsContextValue>(
    () => ({
      expand,
      detent: activeDetent,
      hosted: true,
      contentScrollOffset: navScroll.scrollOffset,
      pushPage: pageStack.pushPage,
      popPage: () => {
        pageStack.popPage();
      },
      stackDepth: pageStack.depth,
    }),
    [activeDetent, expand, navScroll.scrollOffset, pageStack.depth, pageStack.popPage, pageStack.pushPage],
  );

  const requestDismiss = useCallback(() => {
    if (dismissible) {
      animateOut();
    }
  }, [animateOut, dismissible]);
  const onHostRequestClose = useCallback(() => {
    const top = guests[guests.length - 1];
    if (top) {
      top.requestClose();
      return;
    }
    if (pageStack.popPage()) {
      return;
    }
    requestDismiss();
  }, [guests, pageStack.popPage, requestDismiss]);

  const beginLongPressDrag = useCallback(() => {
    triggerGlassPressHaptic();
    setContentDragLocked(true);
  }, []);

  const beginContentPullDrag = useCallback(() => {
    setContentDragLocked(true);
  }, []);

  const endLongPressDrag = useCallback(() => {
    setContentDragLocked(false);
  }, []);

  const bindSheetDrag = useCallback(
    (pan: ReturnType<typeof Gesture.Pan>, lockScroll: boolean, hapticOnLock = lockScroll) =>
      pan
        .onStart(() => {
          'worklet';
          dragging.value = true;
          dragStartVisible.value = sheetHeight.value - offsetY.value;
          if (lockScroll) {
            scheduleOnRN(hapticOnLock ? beginLongPressDrag : beginContentPullDrag);
          }
        })
        .onFinalize(() => {
          'worklet';
          dragging.value = false;
          if (lockScroll) {
            scheduleOnRN(endLongPressDrag);
          }
        })
        .onUpdate((event) => {
          'worklet';
          if (closing.value) {
            return;
          }
          const shown = dragStartVisible.value - event.translationY;
          if (shown >= minHeight) {
            offsetY.value = 0;
            sheetHeight.value = shown > maxHeight ? maxHeight + (shown - maxHeight) * RUBBER_BAND : shown;
            return;
          }
          sheetHeight.value = minHeight;
          offsetY.value = (minHeight - shown) * (dismissible ? 1 : RUBBER_BAND);
        })
        .onEnd((event) => {
          'worklet';
          if (closing.value) {
            return;
          }
          const pulledBelowMin = offsetY.value;
          if (
            dismissible &&
            (pulledBelowMin > minHeight * DISMISS_DRAG_RATIO ||
              (pulledBelowMin > 0 && event.velocityY > DISMISS_VELOCITY))
          ) {
            if (stackedSV.value) {
              /** 下级：与返回同一伸缩回到上级，上级自当前下拉位移接手。 */
              scheduleOnRN(animateOut);
              return;
            }
            closing.value = 1;
            scheduleOnRN(markClosing);
            const layoutInset = flushToEdgesSV.value ? 0 : sheetsFrameTokens.inset;
            const target = Math.max(
              offsetY.value,
              sheetHeight.value + layoutInset + sheetBottomLiftSV.value,
            );
            exitFrom.value = offsetY.value;
            exitDimFrom.value = 1 - Math.min(1, Math.max(0, offsetY.value / hiddenOffset));
            exitDistance.value = target;
            offsetY.value = withTiming(
              target,
              sheetsDismissTimingConfig,
              (finished?: boolean) => {
                'worklet';
                if (finished) {
                  scheduleOnRN(finishClose);
                }
              },
            );
            return;
          }
          const index = resolveSheetsDetentIndex(sheetHeight.value, event.velocityY, detentHeights);
          const targetHeight = detentHeights[index]!;
          if (Math.abs(sheetHeight.value - targetHeight) > TOP_DETENT_EPSILON_PX) {
            sheetHeight.value = withSpring(targetHeight, {
              ...sheetsDetentSpringConfig,
              velocity: -event.velocityY,
            });
          } else {
            sheetHeight.value = targetHeight;
          }
          if (Math.abs(offsetY.value) > TOP_DETENT_EPSILON_PX) {
            offsetY.value = withSpring(0, sheetsDetentSpringConfig);
          } else {
            offsetY.value = 0;
          }
          if (index !== currentIndex.value) {
            currentIndex.value = index;
            scheduleOnRN(onDetentSettled, index);
          }
        }),
    [
      animateOut,
      beginLongPressDrag,
      closing,
      currentIndex,
      detentHeights,
      dismissible,
      dragStartVisible,
      dragging,
      beginContentPullDrag,
      endLongPressDrag,
      exitDimFrom,
      exitDistance,
      exitFrom,
      finishClose,
      markClosing,
      maxHeight,
      minHeight,
      offsetY,
      onDetentSettled,
      sheetHeight,
    ],
  );

  const buildPan = useCallback(
    (longPress: boolean) => {
      const pan = Gesture.Pan();
      if (longPress) {
        pan
          .activateAfterLongPress(CONTENT_LONG_PRESS_MS)
          .failOffsetX([-DRAG_ACTIVATION_PX, DRAG_ACTIVATION_PX])
          .failOffsetY([-DRAG_ACTIVATION_PX, DRAG_ACTIVATION_PX]);
      } else {
        pan.activeOffsetY([-DRAG_ACTIVATION_PX, DRAG_ACTIVATION_PX]);
      }
      return bindSheetDrag(pan, longPress);
    },
    [bindSheetDrag],
  );

  const chromePan = useMemo(() => buildPan(false), [buildPan]);
  const actionsPan = useMemo(() => buildPan(false), [buildPan]);

  const dimPresence = (dragOffset: number, progress: number) => {
    'worklet';
    const dragged =
      closing.value === 1
        ? exitDimFrom.value *
          (1 -
            Math.min(
              1,
              Math.max(0, (dragOffset - exitFrom.value) / Math.max(1, exitDistance.value - exitFrom.value)),
            ))
        : 1 - Math.min(1, Math.max(0, dragOffset / hiddenOffset));
    return dragged * Math.min(1, Math.max(0, progress));
  };

  /** 最高档可视高度 · 内容视口固定为此值，档位切换不改布局。 */
  const viewportHeight = Math.round(maxHeight);
  /** 裁切层固定高度 · 含橡皮筋余量与一个圆角，避免超拉时顶角被裁、各层多余圆角切入可视区。 */
  const clipHeight =
    viewportHeight +
    sheetLayoutInset +
    RUBBER_HEADROOM_PX +
    Math.max(sheetsFrameTokens.floatingRadius, sheetsFrameTokens.attachedRadius);
  /** 宽屏居中浮层 · 卡片可视宽 = SHEETS_MAX_WIDTH（列宽含两侧浮动 inset），遮罩仍全屏。 */
  const sheetColumnWidth = wideLayout ? SHEETS_MAX_WIDTH + 2 * sheetsFrameTokens.inset : containerWidth;
  const sheetColumnLeft = Math.max(0, Math.round((containerWidth - sheetColumnWidth) / 2));
  const clipSize = useMemo(
    () => ({ width: sheetColumnWidth, height: clipHeight }),
    [clipHeight, sheetColumnWidth],
  );
  /** 最高档且插槽内容超出视口才滚动；未溢出时内容区与小 / 中档一样直接拖拽容器。 */
  const contentScrollable =
    contentScrollEnabled && measuredContentHeight > viewportHeight + TOP_DETENT_EPSILON_PX;
  /** 拖拽条叠色 — 静止 material-base-quaternary · 滚动 effect-sheets-background-deep（EdsSemanticAnima fade）。 */
  const grabberMaterialRest = colors['material-base-quaternary'] as string;
  const grabberMaterialScroll = colors['effect-sheets-background-deep'] as string;
  const grabberMaterialFade = useMemo(() => getEgNavBarChromeFade(), []);
  const grabberMaterialProgress = useSharedValue(0);
  useAnimatedReaction(
    () => {
      'worklet';
      if (!contentScrollable) {
        return 0;
      }
      return navScroll.scrollOffset.value > 0 ? 1 : 0;
    },
    (next, prev) => {
      'worklet';
      if (next === prev) {
        return;
      }
      grabberMaterialProgress.value = withTiming(next, grabberMaterialFade);
    },
    [contentScrollable, grabberMaterialFade, grabberMaterialProgress, navScroll.scrollOffset],
  );
  useEffect(() => {
    if (contentScrollable) {
      return;
    }
    grabberMaterialProgress.value = withTiming(0, grabberMaterialFade);
  }, [contentScrollable, grabberMaterialFade, grabberMaterialProgress]);
  const grabberMaterialRestStyle = useAnimatedStyle(() => ({
    opacity: 1 - grabberMaterialProgress.value,
  }));
  const grabberMaterialScrollStyle = useAnimatedStyle(() => ({
    opacity: grabberMaterialProgress.value,
  }));
  /** 上下级共用 — 静止 `hidden` · 滚入栏下 `scrollEdgeEffect`（同 EgNavBar）。 */
  const resolvedScrollEdgeEffect = useMemo(
    () => resolveSheetsScrollEdgeEffect(scrollEdgeActive, contentScrollable, scrollEdgeEffect),
    [contentScrollable, scrollEdgeActive, scrollEdgeEffect],
  );
  /** iOS 26+ 系统栏常显，仅切 scroll edge；收顶延迟下发 `hidden`（同 `useEgNavBarScroll`）。 */
  const [nativeScrollEdgeEffect, setNativeScrollEdgeEffect] =
    useState<EgNavBarScrollEdgeEffect>('hidden');
  useEffect(() => {
    if (resolvedScrollEdgeEffect !== 'hidden') {
      setNativeScrollEdgeEffect(resolvedScrollEdgeEffect);
      return undefined;
    }
    const timer = setTimeout(
      () => setNativeScrollEdgeEffect('hidden'),
      EG_NAV_BAR_NATIVE_SCROLL_EDGE_HIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [resolvedScrollEdgeEffect]);
  const scrollNative = useMemo(() => Gesture.Native(), []);
  /**
   * 停顶后的新手势再下拉 → 拖 Sheet。
   * 本段滚动中途撞顶不接手，顶向橡皮筋仍由 ScrollView 完成。
   */
  const contentTopPullPan = useMemo(() => {
    const pan = Gesture.Pan()
      .enabled(contentScrollable)
      .manualActivation(true)
      .simultaneousWithExternalGesture(scrollNative)
      .onTouchesDown((event, state) => {
        'worklet';
        const touch = event.allTouches[0];
        if (!touch) {
          return;
        }
        pullOriginX.value = touch.x;
        pullOriginY.value = touch.y;
        gestureStartedAtTopSv.value = scrollAtTopSv.value;
        if (!scrollAtTopSv.value || dragging.value) {
          pullDecidedSv.value = true;
          state.fail();
          return;
        }
        pullDecidedSv.value = false;
      })
      .onTouchesMove((event, state) => {
        'worklet';
        if (pullDecidedSv.value) {
          return;
        }
        if (dragging.value) {
          pullDecidedSv.value = true;
          state.fail();
          return;
        }
        const touch = event.allTouches[0];
        if (!touch) {
          return;
        }
        const dx = touch.x - pullOriginX.value;
        const dy = touch.y - pullOriginY.value;
        if (Math.abs(dx) < DRAG_ACTIVATION_PX && Math.abs(dy) < DRAG_ACTIVATION_PX) {
          return;
        }
        if (
          !gestureStartedAtTopSv.value ||
          !scrollAtTopSv.value ||
          dy <= 0 ||
          Math.abs(dx) > Math.abs(dy)
        ) {
          pullDecidedSv.value = true;
          state.fail();
          return;
        }
        pullDecidedSv.value = true;
        state.activate();
      });
    return bindSheetDrag(pan, true, false);
  }, [
    bindSheetDrag,
    contentScrollable,
    dragging,
    gestureStartedAtTopSv,
    pullDecidedSv,
    pullOriginX,
    pullOriginY,
    scrollAtTopSv,
    scrollNative,
  ]);
  const contentGesture = useMemo(() => {
    if (!contentScrollable) {
      return buildPan(false);
    }
    const longPress = buildPan(true).simultaneousWithExternalGesture(scrollNative);
    /** 与长按并行：停顶后新手势下拉立刻拖 Sheet，不必等 Exclusive 让出。 */
    return Gesture.Simultaneous(scrollNative, longPress, contentTopPullPan);
  }, [buildPan, contentScrollable, contentTopPullPan, scrollNative]);

  /*
   * 卡片外形 = 四层全宽裁切的交集，每层只负责一个角，全部 transform（无布局属性）：
   * 左下（底边 · 左边）→ 右下（右边）→ 左上（顶边 · 左边）→ 右上（右边 · 底色）。
   * 每层四角同半径：iOS 仅在四角一致时 `borderCurve: continuous` 生效；其余三角错位落在可视区外。
   * Android 13+ 由每层内的 `SmoothCornerView` 跟随该层动画圆角做 squircle 裁切。
   * 浮动 ↔ 贴边的左右 inset 变化不触发重排，内容宽度固定为浮动卡片宽。
   */
  const clipBottomLeftStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    const bottomEdge = frame.inset + sheetBottomLiftSV.value;
    return {
      borderRadius: frame.bottomRadius,
      opacity: presence.value,
      transform: [{ translateX: frame.inset }, { translateY: offsetY.value - bottomEdge }],
    };
  });

  const clipBottomRightStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    return {
      borderRadius: frame.bottomRadius,
      transform: [{ translateX: -2 * frame.inset }],
    };
  });

  /** 顶边随档位高度移动。 */
  const clipTopLeftStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    return {
      borderRadius: frame.topRadius,
      transform: [{ translateX: 2 * frame.inset }, { translateY: -sheetHeight.value }],
    };
  });

  const clipTopRightStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    return {
      borderRadius: frame.topRadius,
      transform: [{ translateX: -2 * frame.inset }],
    };
  });

  /** 内容层回到屏幕原点（全宽）。 */
  const sheetFrameBodyStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    return {
      transform: [{ translateX: frame.inset }],
    };
  });
  /** 上下级切换 · 内容层（NavBar + 正文 + action）以卡片底边中点缩放 + 淡化。缩放留在内容层，避免整层 frameBody 的 transformOrigin 让点按错位。 */
  const sheetContentMotionStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ scale: contentScale.value }],
    transformOrigin: ['50%', sheetHeight.value, 0],
  }));
  /** 拖拽条只交叉淡化，不跟内容缩放。 */
  const sheetChromeMotionStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));
  const glassStyle = useAnimatedStyle(() => ({ opacity: glassVisible.value }));

  /*
   * 内容插槽 / action 与顶栏按钮同一逻辑：始终距卡片边固定（spacing-5）。
   * 卡片宽度在浮动 ↔ 贴边间变化 16px，内容宽度随之逐帧变化（同 iOS 原生 sheet）。
   */
  const contentFrameStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    return { marginHorizontal: frame.inset };
  });

  /*
   * 收边过渡中内容高度会连续回报；暂存，待贴边 / 浮动稳定后一次性提交，避免每帧 JS 重渲染。
   */
  const attachSettledSV = useSharedValue(1);
  const commitContentHeight = useCallback((height: number) => {
    setMeasuredContentHeight((prev) => (prev === height ? prev : height));
    if (!adaptiveFrozenRef.current) {
      setAdaptiveMeasuredHeight((prev) => (prev === height ? prev : height));
    }
  }, []);
  const flushContentHeight = useCallback(() => {
    const pending = pendingContentHeightRef.current;
    pendingContentHeightRef.current = null;
    if (pending != null) {
      commitContentHeight(pending);
    }
  }, [commitContentHeight]);
  useAnimatedReaction(
    () => {
      /** 宽屏恒浮动：attachTo 为 MAX_SAFE_INTEGER，attach 为极小正数永不落到 0 → 视为恒稳定，否则内容高度永不提交、无法滚动。 */
      if (wideLayout) {
        return 1;
      }
      const attach = resolveFrame(sheetHeight.value).attach;
      return attach <= 0 || attach >= 1 ? 1 : 0;
    },
    (settled, prev) => {
      attachSettledSV.value = settled;
      if (settled === 1 && prev === 0) {
        scheduleOnRN(flushContentHeight);
      }
    },
    [attachFrom, attachTo, wideLayout],
  );
  const onContentSizeChange = useCallback(
    (_: number, height: number) => {
      const next = Math.round(height);
      if (attachSettledSV.value === 1) {
        pendingContentHeightRef.current = null;
        commitContentHeight(next);
      } else {
        pendingContentHeightRef.current = next;
      }
    },
    [attachSettledSV, commitContentHeight],
  );

  /** 顶栏左右按钮随贴边外扩，始终距卡片边固定（仅 transform）。 */
  const chromeEdgeShift = useDerivedValue(() => {
    const frame = resolveFrame(sheetHeight.value);
    return flushToEdgesSV.value ? 0 : sheetsFrameTokens.inset - frame.inset;
  });

  /** 底部 action：底边贴当前档位可视底（不补安全区）；左右 / 底 spacing-5 · 上 0。 */
  const actionsStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    return {
      paddingHorizontal: SHEETS_CONTENT_PADDING + frame.inset,
      transform: [{ translateY: sheetHeight.value - actionsHeightSV.value }],
    };
  });
  const dimFloatingStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    return { opacity: (1 - frame.attach) * ownDim.value * dimPresence(offsetY.value, presence.value) };
  });

  const dimAttachedStyle = useAnimatedStyle(() => {
    const frame = resolveFrame(sheetHeight.value);
    return { opacity: frame.attach * ownDim.value * dimPresence(offsetY.value, presence.value) };
  });

  const pageStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetVisible.value > 0 ? 0 : SHEETS_PAGE_PARKED_OFFSET }],
  }));

  const backAction: EgNavBarAction = {
    kind: 'icon',
    icon: 'eds-arrow-left-ios',
    accessibilityLabel: '返回',
    onPress: onBackProp ?? (stacked ? animateOut : undefined),
    size: 'md',
  };
  const stackBackAction: EgNavBarAction = {
    kind: 'icon',
    icon: 'eds-arrow-left-ios',
    accessibilityLabel: '返回',
    onPress: () => {
      pageStack.popPage();
    },
    size: 'md',
  };
  const defaultCloseAction: EgNavBarAction = {
    kind: 'icon',
    icon: 'eds-close',
    accessibilityLabel: '关闭',
    onPress: animateOut,
    size: 'md',
  };
  const rightAction = useMemo((): EgNavBarAction => {
    const base = rightActionProp ?? defaultCloseAction;
    return { ...base, size: base.size ?? 'md' };
  }, [rightActionProp, animateOut]);

  const syncContentScrollAtTop = useCallback(
    (offsetY: number) => {
      scrollAtTopSv.value = offsetY <= CONTENT_SCROLL_AT_TOP_Y;
    },
    [scrollAtTopSv],
  );

  const onScrollContent = useCallback(
    (event: Parameters<typeof navScroll.onScroll>[0]) => {
      if (!contentScrollable) {
        navScroll.scrollOffset.value = 0;
        scrollAtTopSv.value = true;
        return;
      }
      navScroll.onScroll(event);
      syncContentScrollAtTop(event.nativeEvent.contentOffset.y);
    },
    [contentScrollable, navScroll, scrollAtTopSv, syncContentScrollAtTop],
  );

  const rootInteractive = pageStack.depth === 0;
  const scrollBody = (
    <Animated.View style={styles.scroll}>
      {rootInteractive ? (
        <GestureDetector gesture={contentGesture}>
          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={StyleSheet.flatten([
              styles.scrollContent,
              { paddingTop: contentTopInset },
              contentStyle,
            ])}
            contentInsetAdjustmentBehavior={nativeScrollInsetLocked ? 'never' : 'automatic'}
            scrollEnabled={contentScrollable && !contentDragLocked}
            bounces={contentScrollable}
            overScrollMode={contentScrollable ? 'always' : 'never'}
            onScroll={onScrollContent}
            scrollEventThrottle={navScroll.scrollEventThrottle}
            onContentSizeChange={onContentSizeChange}
            {...EG_SCROLL_INDICATOR_HIDDEN}
          >
            <View style={{ paddingBottom: actionsHeight, opacity: contentRevealed ? 1 : 0 }}>
              {children}
            </View>
          </ScrollView>
        </GestureDetector>
      ) : (
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={StyleSheet.flatten([
            styles.scrollContent,
            { paddingTop: contentTopInset },
            contentStyle,
          ])}
          contentInsetAdjustmentBehavior={nativeScrollInsetLocked ? 'never' : 'automatic'}
          scrollEnabled={false}
          bounces={false}
          overScrollMode="never"
          {...EG_SCROLL_INDICATOR_HIDDEN}
        >
          <View style={{ paddingBottom: actionsHeight, opacity: contentRevealed ? 1 : 0 }}>
            {children}
          </View>
        </ScrollView>
      )}
    </Animated.View>
  );

  const renderNativeStackPageBody = (page: EgSheetsStackPage, isTop: boolean) => {
    const scroll = (
      <ScrollView
        ref={isTop ? scrollRef : undefined}
        style={styles.scroll}
        contentContainerStyle={StyleSheet.flatten([
          styles.scrollContent,
          { paddingTop: contentTopInset },
          contentStyle,
        ])}
        contentInsetAdjustmentBehavior={nativeScrollInsetLocked ? 'never' : 'automatic'}
        scrollEnabled={isTop && contentScrollable && !contentDragLocked}
        bounces={isTop && contentScrollable}
        overScrollMode={isTop && contentScrollable ? 'always' : 'never'}
        onScroll={isTop ? onScrollContent : undefined}
        scrollEventThrottle={navScroll.scrollEventThrottle}
        onContentSizeChange={isTop ? onContentSizeChange : undefined}
        {...EG_SCROLL_INDICATOR_HIDDEN}
      >
        <View style={{ paddingBottom: actionsHeight, opacity: contentRevealed ? 1 : 0 }}>
          {page.children}
        </View>
      </ScrollView>
    );
    return (
      <GlassBlurBackdrop style={styles.sheetBlurBackdrop}>
        <Animated.View style={[styles.scroll, contentFrameStyle]}>
          {isTop ? <GestureDetector gesture={contentGesture}>{scroll}</GestureDetector> : scroll}
        </Animated.View>
      </GlassBlurBackdrop>
    );
  };

  const renderStackPageBody = (page: EgSheetsStackPage, isTop: boolean) => {
    const scroll = (
      <ScrollView
        ref={isTop ? scrollRef : undefined}
        style={styles.scroll}
        contentContainerStyle={StyleSheet.flatten([
          styles.scrollContent,
          { paddingTop: contentTopInset },
          contentStyle,
        ])}
        contentInsetAdjustmentBehavior={nativeScrollInsetLocked ? 'never' : 'automatic'}
        scrollEnabled={isTop && contentScrollable && !contentDragLocked}
        bounces={isTop && contentScrollable}
        overScrollMode={isTop && contentScrollable ? 'always' : 'never'}
        onScroll={isTop ? onScrollContent : undefined}
        scrollEventThrottle={navScroll.scrollEventThrottle}
        onContentSizeChange={isTop ? onContentSizeChange : undefined}
        {...EG_SCROLL_INDICATOR_HIDDEN}
      >
        <View style={{ paddingBottom: actionsHeight, opacity: contentRevealed ? 1 : 0 }}>
          {page.children}
        </View>
      </ScrollView>
    );
    return (
      <>
        <GlassBlurBackdrop style={styles.sheetBlurBackdrop}>
          <Animated.View style={[styles.scroll, contentFrameStyle]}>
            <GlassMaskScrollEdgeHost
              mode={mode}
              edgeEffect={isTop ? nativeScrollEdgeEffect : 'hidden'}
              onEdgeHeightChange={isTop ? onNativeEdgeHeight : undefined}
            >
              <Animated.View style={styles.scroll}>
                {isTop ? <GestureDetector gesture={contentGesture}>{scroll}</GestureDetector> : scroll}
              </Animated.View>
            </GlassMaskScrollEdgeHost>
          </Animated.View>
        </GlassBlurBackdrop>
        <View
          pointerEvents={isTop ? 'box-none' : 'none'}
          style={[styles.sheetChrome, { height: navBarContentHeight }]}
        >
          {isTop ? (
            <GestureDetector gesture={chromePan}>
              <Animated.View style={StyleSheet.absoluteFill} />
            </GestureDetector>
          ) : null}
          <EgNavBar
            chromeContext="overlay"
            mode={mode}
            title={page.title ?? title}
            showTitle={showTitle}
            titleAlign={titleAlign}
            leadingTitleInset={mobileTheme.spacing['spacing-1'] as number}
            leadingTitleGap={mobileTheme.spacing['spacing-3'] as number}
            contentPaddingHorizontal={SHEETS_CHROME_PADDING + sheetLayoutInset}
            edgeShift={chromeEdgeShift}
            contentPaddingTop={SHEETS_CHROME_PADDING}
            contentPaddingBottom={SHEETS_CHROME_PADDING_BOTTOM}
            left={stackBackAction}
            right={rightAction}
            showLeft
            showRight={showRight}
            slotTransition="fade"
            background="auto"
            scrollEdgeEffect={resolvedScrollEdgeEffect}
            scrollOffset={navScroll.scrollOffset}
            topInset={0}
            manageStatusBar={false}
            style={styles.navBar}
          />
        </View>
      </>
    );
  };

  const renderStackRoot = () => (
    <>
      <GlassBlurBackdrop style={styles.sheetBlurBackdrop}>
        <Animated.View style={[styles.scroll, contentFrameStyle]}>
          <GlassMaskScrollEdgeHost
            mode={mode}
            edgeEffect={rootInteractive ? nativeScrollEdgeEffect : 'hidden'}
            onEdgeHeightChange={rootInteractive ? onNativeEdgeHeight : undefined}
          >
            {scrollBody}
          </GlassMaskScrollEdgeHost>
        </Animated.View>
      </GlassBlurBackdrop>
      {rootInteractive ? (
        <GestureDetector gesture={chromePan}>
          <Animated.View
            style={[
              styles.sheetChrome,
              { height: navBarContentHeight },
            ]}
          >
            <EgNavBar
              chromeContext="overlay"
              mode={mode}
              title={title}
              titleContent={titleContent}
              titleContentCenter={titleContentCenter}
              showTitle={showTitle}
              titleAlign={titleAlign}
              leadingTitleInset={mobileTheme.spacing['spacing-1'] as number}
              leadingTitleGap={mobileTheme.spacing['spacing-3'] as number}
              contentPaddingHorizontal={SHEETS_CHROME_PADDING + sheetLayoutInset}
              edgeShift={chromeEdgeShift}
              contentPaddingTop={SHEETS_CHROME_PADDING}
              contentPaddingBottom={SHEETS_CHROME_PADDING_BOTTOM}
              left={backAction}
              right={rightAction}
              showLeft={showLeft}
              showRight={showRight}
              slotTransition="layout"
              background="auto"
              scrollEdgeEffect={resolvedScrollEdgeEffect}
              scrollOffset={navScroll.scrollOffset}
              topInset={0}
              manageStatusBar={false}
              style={styles.navBar}
            />
          </Animated.View>
        </GestureDetector>
      ) : (
        <View
          pointerEvents="none"
          style={[styles.sheetChrome, { height: navBarContentHeight }]}
        >
          <EgNavBar
            chromeContext="overlay"
            mode={mode}
            title={title}
            titleContent={titleContent}
            titleContentCenter={titleContentCenter}
            showTitle={showTitle}
            titleAlign={titleAlign}
            leadingTitleInset={mobileTheme.spacing['spacing-1'] as number}
            leadingTitleGap={mobileTheme.spacing['spacing-3'] as number}
            contentPaddingHorizontal={SHEETS_CHROME_PADDING + sheetLayoutInset}
            edgeShift={chromeEdgeShift}
            contentPaddingTop={SHEETS_CHROME_PADDING}
            contentPaddingBottom={SHEETS_CHROME_PADDING_BOTTOM}
            left={backAction}
            right={rightAction}
            showLeft={showLeft}
            showRight={showRight}
            slotTransition="layout"
            background="auto"
            scrollEdgeEffect={resolvedScrollEdgeEffect}
            scrollOffset={navScroll.scrollOffset}
            topInset={0}
            manageStatusBar={false}
            style={styles.navBar}
          />
        </View>
      )}
    </>
  );

  const body = (
      <GestureHandlerRootView style={styles.root} onLayout={onRootLayout}>
        {Platform.OS === 'android' ? (
          <StatusBar
            translucent
            backgroundColor="transparent"
            barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
          />
        ) : null}
        <View style={styles.dim}>
          <Animated.View
            style={[
              styles.dimLayer,
              { backgroundColor: colors['effect-sheets-background-shallow'] as string },
              dimFloatingStyle,
            ]}
          />
          <Animated.View
            style={[
              styles.dimLayer,
              { backgroundColor: colors['effect-sheets-background-deep'] as string },
              dimAttachedStyle,
            ]}
          />
          <Pressable style={StyleSheet.absoluteFill} onPress={requestDismiss} accessibilityLabel="关闭" />
        </View>
        <Animated.View
          style={[styles.page, pageStyle]}
          pointerEvents="box-none"
        >
        <Animated.View
          style={[
            styles.sheetClip,
            clipSize,
            { left: sheetColumnLeft },
            clipBottomLeftStyle,
          ]}
          pointerEvents="box-none"
          testID={testID}
        >
        <SmoothCornerView style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <Animated.View
          style={[styles.clipLayer, clipSize, clipBottomRightStyle]}
          pointerEvents="box-none"
        >
        <SmoothCornerView style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {/* 顶边以裁切层底为基准（top = 层高，与层高同次布局提交）：层高随自适应档变化时顶边不跳帧。 */}
        <Animated.View style={[styles.clipLayer, clipSize, { top: clipHeight }, clipTopLeftStyle]}>
        <SmoothCornerView style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Animated.View style={[styles.clipLayer, clipSize, clipTopRightStyle]}>
          <SmoothCornerView style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, glassStyle]}>
            <View
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { backgroundColor: colors['box-flotation'] as string }]}
            />
            <EgGlass box={EG_GLASS_SHEETS_BOX} mode={mode} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <Animated.View style={[styles.frameBody, clipSize, sheetFrameBodyStyle]}>
          <GlassBlurScope>
            <GlassMaskScrollEdgeScope>
            <EgSheetsContext.Provider value={sheetsContext}>
            <View style={[styles.sheetBody, { height: viewportHeight }]}>
              <Animated.View
                pointerEvents="box-none"
                style={[styles.contentMotion, sheetContentMotionStyle]}
              >
              {nativeSheetsStack ? (
              <View style={styles.pageStackHost} pointerEvents="box-none">
                <View
                  style={StyleSheet.absoluteFill}
                  pointerEvents={pageStack.depth === 0 && !nativeStackHold ? 'auto' : 'none'}
                >
                {renderStackRoot()}
                </View>
                {/* 占位根先挂上，根页推进第一层才走系统 push，与后续层一致。 */}
                <EgSheetsNativeStack
                  mode={mode}
                  pages={pageStack.pages}
                  background={colors['box-flotation'] as string}
                  backAction={stackBackAction}
                  closeAction={rightAction}
                  showClose={showRight}
                  showTitle={showTitle}
                  scrollEdgeEffect={nativeScrollEdgeEffect}
                  chromeInsetHorizontal={sheetLayoutInset}
                  edgeShift={chromeEdgeShift}
                  pointerEvents={pageStack.depth > 0 || nativeStackHold ? 'box-none' : 'none'}
                  onDismissed={pageStack.dismissNative}
                  onHeaderHeightChange={onNativeEdgeHeight}
                  renderPage={renderNativeStackPageBody}
                />
              </View>
              ) : (
              <EgSheetsPageStack
                width={sheetColumnWidth}
                reduceMotion={reduceMotion}
                background={colors['box-flotation'] as string}
                dimColor={colors['material-same-black'] as string}
                progress={pageStack.progress}
                leaving={pageStack.leaving}
                none={pageStack.none}
                covered={pageStack.covered}
                pages={pageStack.pages}
                finishSwipe={pageStack.finishSwipe}
                beginSwipe={pageStack.beginSwipe}
                renderRoot={renderStackRoot}
                renderPage={renderStackPageBody}
              />
              )}
              {hasActions ? (
                <GestureDetector gesture={actionsPan}>
                  <Animated.View
                    onLayout={onActionsLayout}
                    style={[
                      styles.actions,
                      { backgroundColor: colors['box-flotation'] as string },
                      actionsStyle,
                    ]}
                  >
                    {actions ?? (
                      <EgBrandButton
                        label="确认"
                        mode={mode}
                        style={styles.defaultAction}
                        onPress={animateOut}
                      />
                    )}
                  </Animated.View>
                </GestureDetector>
              ) : null}
              </Animated.View>
              {showDragIndicator ? (
                <Animated.View
                  style={[styles.grabberOverlay, sheetChromeMotionStyle]}
                  pointerEvents="none"
                >
                  <View
                    style={[
                      styles.grabberBar,
                      {
                        width: SHEETS_GRABBER_BAR_WIDTH,
                        height: SHEETS_GRABBER_BAR_HEIGHT,
                      },
                    ]}
                  >
                    <EgGlass
                      box="glass-mask-box"
                      mode={mode}
                      forceBackdropBlur
                      style={StyleSheet.absoluteFill}
                      testID="eg-sheets-grabber-glass"
                    />
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        StyleSheet.absoluteFill,
                        { backgroundColor: grabberMaterialRest },
                        grabberMaterialRestStyle,
                      ]}
                    />
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        StyleSheet.absoluteFill,
                        { backgroundColor: grabberMaterialScroll },
                        grabberMaterialScrollStyle,
                      ]}
                    />
                  </View>
                </Animated.View>
              ) : null}
            </View>
            </EgSheetsContext.Provider>
            </GlassMaskScrollEdgeScope>
          </GlassBlurScope>
          </Animated.View>
          </SmoothCornerView>
          </Animated.View>
        </SmoothCornerView>
        </Animated.View>
        </SmoothCornerView>
        </Animated.View>
        </SmoothCornerView>
        </Animated.View>
        </Animated.View>
        {guests.map((guest) => (
          <View key={guest.id} style={StyleSheet.absoluteFill} pointerEvents="box-none">
            {guest.node}
          </View>
        ))}
      </GestureHandlerRootView>
  );

  useLayoutEffect(() => {
    if (portalHostId !== null) {
      setSheetsGuest(
        portalHostId,
        sheetsId,
        mounted ? { id: sheetsId, node: body, requestClose: requestDismiss } : null,
      );
    }
  });
  useEffect(() => {
    if (portalHostId === null) {
      return undefined;
    }
    return () => setSheetsGuest(portalHostId, sheetsId, null);
  }, [portalHostId, sheetsId]);

  if (portalHostId !== null) {
    return null;
  }
  return (
    <SheetsModalHost visible={mounted} presentationKey={sheetsId} onRequestClose={onHostRequestClose}>
      {body}
    </SheetsModalHost>
  );
}

/**
 * iOS 26+ 用 `transparentModal` 承载，避免与页面栈抢同一 RN `Modal` 触摸层。
 */
function SheetsModalHost({
  visible,
  presentationKey,
  onRequestClose,
  children,
}: {
  visible: boolean;
  presentationKey: number;
  onRequestClose: () => void;
  children: ReactNode;
}) {
  if (isIos26OrLater()) {
    return (
      <EgEdsAnimaOverlayModal visible={visible} presentationKey={presentationKey}>
        {children}
      </EgEdsAnimaOverlayModal>
    );
  }
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onRequestClose}
      statusBarTranslucent={Platform.OS === 'android'}
    >
      {children}
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  dim: {
    ...StyleSheet.absoluteFill,
  },
  dimLayer: {
    ...StyleSheet.absoluteFill,
  },
  page: {
    ...StyleSheet.absoluteFill,
  },
  sheetClip: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  clipLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  frameBody: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  contentMotion: {
    ...StyleSheet.absoluteFill,
  },
  pageStackHost: {
    ...StyleSheet.absoluteFill,
  },
  sheetBody: {},
  actions: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    gap: mobileTheme.spacing['spacing-3'] as number,
    paddingTop: 0,
    paddingBottom: SHEETS_CONTENT_PADDING,
  },
  defaultAction: {
    alignSelf: 'stretch',
  },
  sheetBlurBackdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetChrome: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  navBar: {
    position: 'relative',
  },
  grabberOverlay: {
    position: 'absolute',
    top: SHEETS_GRABBER_PADDING_TOP,
    left: 0,
    right: 0,
    zIndex: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grabberBar: {
    overflow: 'hidden',
    borderRadius: mobileTheme.spacing['radius-full'] as number,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SHEETS_CONTENT_PADDING,
    paddingBottom: SHEETS_CONTENT_PADDING_BOTTOM,
  },
});
